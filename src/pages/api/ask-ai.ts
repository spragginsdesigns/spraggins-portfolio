import { track } from "@vercel/analytics/server";
import type { NextApiRequest, NextApiResponse } from "next";
import { runPortfolioAgent, type AgentEvent, type AskTurn } from "@/lib/ask/agent";
import { verifyKey } from "@/lib/ask/openrouter";
import { admit, clientKey, retrySeconds } from "@/lib/ask/budget";
import { OutputGuard, WITHHELD_ANSWER } from "@/lib/ask/output-guard";
import { checkRateLimit } from "@/lib/ask/rate-limit";
import { fallbackSources, privateQuestion } from "@/lib/ask/fallback";
import { destinations, directRequest, requestedTour, isPlace, type Place } from "@/lib/ask/guide";
import { type PortfolioSource } from "@/lib/portfolio-answers";

export const config = { maxDuration: 60, api: { bodyParser: { sizeLimit: "64kb" } } };

const LIMITS = {
	rate: { perMinute: 8, perDay: 40 },
	questionLength: 500,
	historyTurns: 6,
	historyAnswerLength: 1800,
	answerTimeoutMs: 53_000
};

type AnswerEvent =
	| AgentEvent
	| { type: "replace"; text: string }
	| { type: "error"; error: string }
	| { type: "done" };

type Outcome = "answered" | "curated" | "site-ceiling" | "withheld" | "incomplete" | "abandoned";

const INCOMPLETE_ANSWER = "The response stopped early. Try the question again, or open the sources below.";
/** Plain-terminal sources are a footer, not a list of everything looked up. */
const PLAIN_TEXT_SOURCES = 2;
const WITHHELD_PLAIN = WITHHELD_ANSWER.replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 at $2");

// Local evaluation runs (scripts/ask-evals.mjs) ask more than a visitor may. Never honoured in production.
const evalMode = process.env.NODE_ENV === "development" && !process.env.VERCEL && process.env.ASK_EVAL === "1";

function readHistory(value: unknown): AskTurn[] {
	if (!Array.isArray(value)) return [];
	return value.flatMap((turn): AskTurn[] => {
		if (!turn || typeof turn.question !== "string" || typeof turn.answer !== "string") return [];
		const question = turn.question.trim().slice(0, LIMITS.questionLength);
		const answer = turn.answer.trim().slice(0, LIMITS.historyAnswerLength);
		return question && answer ? [{ question, answer }] : [];
	}).slice(-LIMITS.historyTurns);
}

// Only aggregate operational data leaves the request.
async function recordAsk(req: NextApiRequest, entry: { outcome: Outcome; tools: string[]; rounds: number; ms: number; words: number; structured: boolean }) {
	const record = { ...entry, tools: entry.tools.join(",") };
	console.log(`ask-ai: ${JSON.stringify(record)}`);
	if (evalMode) return;
	await track("ask_question", record, { request: req }).catch(() => undefined);
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
	if (req.method !== "POST") {
		res.setHeader("Allow", "POST");
		return res.status(405).json({ error: "Method not allowed." });
	}

	const body = req.body;
	const question = typeof body?.question === "string" ? body.question.trim() : "";
	if (!question) {
		return res.status(400).json({ error: "Enter a question about Austin." });
	}
	if (question.length > LIMITS.questionLength) {
		return res.status(400).json({ error: `Keep questions under ${LIMITS.questionLength} characters.` });
	}

	const client = clientKey(req);
	const command = body?.format === "ndjson" ? directRequest(question) : undefined;
	const restricted = privateQuestion(question);
	const apiKey = command || restricted ? undefined : process.env.OPENROUTER_API_KEY;
	const budget = evalMode ? { verdict: "ok", release: undefined } : apiKey
		? await admit("ask", client, LIMITS.rate) : { verdict: "offline", release: undefined };
	if (["day", "minute", "busy"].includes(budget.verdict) ||
		(budget.verdict === "offline" && !checkRateLimit("ask", client, LIMITS.rate).allowed)) {
		res.setHeader("Retry-After", retrySeconds(budget.verdict));
		return res.status(429).json({ error: budget.verdict === "busy" ? "An answer is already running. Please wait." : "Question limit reached. Please try again later." });
	}
	const current = isPlace(body.current) ? body.current : undefined;
	const history = readHistory(body?.history);
	// The command-line shell sends no format and prints the stream as plain text.
	const structured = body?.format === "ndjson";
	res.writeHead(200, {
		"Content-Type": structured ? "application/x-ndjson; charset=utf-8" : "text/plain; charset=utf-8",
		"Cache-Control": "no-store, no-transform",
		"X-Accel-Buffering": "no"
	});

	const started = Date.now();
	let sources: PortfolioSource[] = [];
	let sentText = "";
	let rounds = 0;
	const toolNames: string[] = [];
	const write = (event: AnswerEvent) => {
		if (res.destroyed) return;
		if (event.type === "sources") sources = event.sources;
		if (event.type === "delta") sentText += event.text;
		if (structured) res.write(`${JSON.stringify(event)}\n`);
		else if (event.type === "delta") res.write(event.text);
	};
	let stops: Place[] | undefined = requestedTour(question);
	const guard = new OutputGuard("");
	const release = (text: string) => { if (text) write({ type: "delta", text }); };

	const disconnected = new AbortController();
	const onClose = () => disconnected.abort();
	res.once("close", onClose);
	let failed = false;

	try {
		if (apiKey && budget.verdict === "ok") {
			const signal = AbortSignal.any([disconnected.signal, AbortSignal.timeout(LIMITS.answerTimeoutMs)]);
			await verifyKey(apiKey, signal);
			for await (const event of runPortfolioAgent({ apiKey, question, history, current, plainText: !structured, signal })) {
				if (event.type === "delta") {
					release(guard.push(event.text));
					// Leaving the loop closes the agent and its upstream request.
					if (guard.tripped) break;
					continue;
				}
				if (event.type === "proposal") {
					if (event.stops.length === 1 ? !stops : !!requestedTour(question)) stops = event.stops;
					continue;
				}
				if (event.type === "tool_start") toolNames.push(event.name);
				if (event.type === "usage") rounds = event.rounds;
				// The answer is complete once its sources arrive: send the held-back tail first.
				if (event.type === "sources") release(guard.flush());
				write(event);
			}
		}
	} catch {
		failed = !disconnected.signal.aborted;
		// Visitors get the curated fallback; the cause belongs in the function log.
		if (failed) console.error("ask-ai: provider unavailable");
	} finally {
		res.off("close", onClose);
		await budget.release?.();
	}

	const finish = (outcome: Outcome) => recordAsk(req, {
		outcome,
		tools: toolNames,
		rounds,
		ms: Date.now() - started,
		words: sentText.trim() ? sentText.trim().split(/\s+/).length : 0,
		structured
	});

	if (res.destroyed) return finish("abandoned");
	if (guard.tripped) {
		console.error("ask-ai: answer withheld");
		if (structured) {
			write({ type: "replace", text: WITHHELD_ANSWER });
			write({ type: "sources", sources: [] });
		} else {
			write({ type: "delta", text: `${sentText ? "\n\n" : ""}${WITHHELD_PLAIN}` });
		}
		write({ type: "done" });
		res.end();
		return finish("withheld");
	}

	release(guard.flush());
	const sentAnswer = Boolean(sentText.trim());
	let outcome: Outcome = "answered";
	if (failed && sentAnswer) {
		outcome = "incomplete";
		if (structured) {
			write({ type: "error", error: INCOMPLETE_ANSWER });
			res.end();
			return finish(outcome);
		}
		write({ type: "delta", text: `\n\n${INCOMPLETE_ANSWER}` });
	}
	if (!sentAnswer) {
		// No key, the daily ceiling, or the model failed before writing: answer from the curated facts.
		outcome = budget.verdict === "site" ? "site-ceiling" : "curated";
		const fallback = fallbackSources(question, history[history.length - 1]?.question ?? "", current, !structured);
		write({ type: "delta", text: fallback.text });
		write({ type: "sources", sources: fallback.sources });
	}
	if (structured && !restricted && outcome !== "incomplete") {
		const target = command ?? destinations(question)[0];
		if (!stops && target && !/compare|versus|\bvs\b/i.test(question)) stops = [target];
		if (stops) write({ type: "proposal", stops });
	}
	if (!structured && sources.length) {
		write({ type: "delta", text: `\n\n${sources.slice(0, PLAIN_TEXT_SOURCES).map(({ label, href }) => `${label}: ${href}`).join("\n")}` });
	}
	write({ type: "done" });
	res.end();
	return finish(outcome);
}
