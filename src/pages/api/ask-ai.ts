import { track } from "@vercel/analytics/server";
import type { NextApiRequest, NextApiResponse } from "next";
import { runPortfolioAgent, type AgentEvent, type AskTurn } from "@/lib/ask/agent";
import { verifyKey } from "@/lib/ask/openrouter";
import { admit, claimLocalMessage, clientKey, retrySeconds } from "@/lib/ask/budget";
import { OutputGuard, WITHHELD_ANSWER } from "@/lib/ask/output-guard";
import { checkRateLimit } from "@/lib/ask/rate-limit";
import { fallbackSources, privateQuestion } from "@/lib/ask/fallback";
import { resolveArticle } from "@/lib/ask/article";
import { pageBrief } from "@/lib/ask/page-text";
import { comparing } from "@/lib/ask/explore";
import { storyFallback } from "@/lib/ask/story-fallback";
import { requestedTour, isPlace, type Place } from "@/lib/ask/guide";
import { resolveNavigation } from "@/lib/ask/navigation";
import { destinationSources, siteDirectory } from "@/lib/ask/site-directory";
import { type PortfolioSource } from "@/lib/portfolio-answers";

export const config = { maxDuration: 60, api: { bodyParser: { sizeLimit: "64kb" } } };

const LIMITS = {
	rate: { perMinute: 8, perDay: 20 },
	navigation: { perMinute: 30, perDay: 400 },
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

type Outcome = "answered" | "curated" | "withheld" | "incomplete" | "abandoned";

const INCOMPLETE_ANSWER = "The response stopped early. Try the question again, or open the sources below.";
/** Plain-terminal sources are a footer, not a list of everything looked up. */
const PLAIN_TEXT_SOURCES = 2;
const WITHHELD_PLAIN = WITHHELD_ANSWER.replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 at $2");

function localChatKey(req: NextApiRequest) {
	if (process.env.NODE_ENV !== "development" || process.env.VERCEL) return;
	if (!["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(req.socket.remoteAddress ?? "")) return;
	if (!/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(req.headers.host ?? "")) return;
	if (req.headers.origin && req.headers.origin !== "http://" + req.headers.host) return;
	return process.env.ASK_LOCAL_OPENROUTER_KEY;
}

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
	if (process.env.NODE_ENV === "development") return;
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
	const structured = body?.format === "ndjson";
	const current = isPlace(body.current, siteDirectory) ? body.current : undefined;
	const history = readHistory(body?.history);
	const references: Place[] = Array.isArray(body.references)
		? body.references.slice(0, 5).filter((id: unknown) => isPlace(id, siteDirectory)) : [];
	const order: Place[] | undefined = Array.isArray(body.order)
		? body.order.slice(0, 100).filter((id: unknown) => isPlace(id, siteDirectory)) : undefined;
	const restricted = privateQuestion(question);
	const navigation = restricted ? undefined : resolveNavigation(question, siteDirectory, {
		current, previous: history.at(-1), references, order
	});
	const localKey = navigation || restricted ? undefined : localChatKey(req);
	const apiKey = navigation || restricted ? undefined : localKey || process.env.OPENROUTER_API_KEY;
	const budget = localKey || !apiKey ? { verdict: "offline", release: undefined }
		: await admit("ask", client, LIMITS.rate);
	if (budget.verdict === "offline") {
		const rate = navigation ? checkRateLimit("navigation", client, LIMITS.navigation) : checkRateLimit("ask", client, LIMITS.rate);
		if (!rate.allowed) budget.verdict = rate.daily ? "day" : "minute";
	}
	if (localKey && budget.verdict === "offline") {
		try {
			budget.verdict = await claimLocalMessage(".vercel/ask-budget") ? "ok" : "site";
		} catch {
			// Keep published answers available if the local counter cannot be written.
		}
	}
	if (budget.verdict !== "ok" && budget.verdict !== "offline") {
		const daily = budget.verdict === "site" || budget.verdict === "day";
		res.setHeader("Retry-After", retrySeconds(daily ? "day" : budget.verdict));
		const error = daily ? "Daily chat limit reached. Try again after midnight Pacific time."
			: budget.verdict === "busy" ? "An answer is already running. Please wait." : "Please wait a minute before asking again.";
		return res.status(429).json({ error });
	}
	const article = restricted || navigation ? undefined : resolveArticle(body.article, question);
	// Posts are read from their source. Every other page is read as published.
	const page = restricted || navigation || article ? undefined : await pageBrief(current, question, AbortSignal.timeout(4500));
	// The command-line shell sends no format and prints the stream as plain text.
	if (!structured && navigation?.length === 1) res.setHeader("X-Guide-Destination", navigation[0]);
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
	let stops: Place[] | undefined = navigation ? (navigation.length === 1 ? navigation : undefined) : requestedTour(question);
	const guard = new OutputGuard("");
	const release = (text: string) => { if (text) write({ type: "delta", text }); };

	const disconnected = new AbortController();
	const onClose = () => disconnected.abort();
	res.once("close", onClose);
	let failed = false;

	try {
		if (apiKey && budget.verdict === "ok") {
			const signal = AbortSignal.any([disconnected.signal, AbortSignal.timeout(LIMITS.answerTimeoutMs)]);
			if (!localKey) await verifyKey(apiKey, signal);
			for await (const event of runPortfolioAgent({ apiKey, question, history, current, article, page, plainText: !structured, signal })) {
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
	if (navigation) {
		outcome = "curated";
		const choices = destinationSources(navigation.slice(0, 5));
		const text = choices.length === 1 ? choices[0].label
			: choices.length ? "Which one would you like to open?" : "Which page, post or section would you like to open?";
		write({ type: "delta", text });
		write({ type: "sources", sources: choices });
	} else if (!sentAnswer) {
		// No key or the model failed before writing: answer from the curated facts.
		outcome = "curated";
		const passage = article?.specific && !stops ? { text: article.fallback, sources: [article.source] } : undefined;
		const story = restricted || stops || passage ? undefined : await storyFallback(question, history, event => {
			if (event.type === "tool_start") toolNames.push(event.name);
			write(event);
		});
		let fallback = passage ?? story ?? fallbackSources(question, history[history.length - 1]?.question ?? "", current, !structured);
		// A question about the open page gets that page's own words, unless a curated answer
		// already covers this section ("here") or this page (when the visitor names it).
		if (page?.specific && current && !passage && !story && !stops && !comparing.test(question)) {
			const { href } = page.source;
			const generic = [siteDirectory[current].note, siteDirectory[current].label].includes(fallback.text);
			const covered = page.here ? fallback.sources.some(source => source.href === href)
				: fallback.text.split(/[.\n]/)[0].includes(siteDirectory[current].label) || fallback.sources.some(source => source.href.split(/[?#]/)[0] === href.split(/[?#]/)[0]);
			if (generic || !covered) fallback = { text: page.fallback, sources: [page.source] };
		}
		write({ type: "delta", text: fallback.text });
		write({ type: "sources", sources: fallback.sources });
	}
	if (structured && !restricted && outcome !== "incomplete" && stops) write({ type: "proposal", stops, direct: navigation?.length === 1 });
	if (!structured && sources.length) {
		write({ type: "delta", text: `\n\n${sources.slice(0, PLAIN_TEXT_SOURCES).map(({ label, href }) => `${label}: ${href}`).join("\n")}` });
	}
	write({ type: "done" });
	res.end();
	return finish(outcome);
}
