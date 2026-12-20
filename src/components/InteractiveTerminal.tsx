"use client";

import { trackPortfolioEvent } from "@/components/PortfolioAnalytics";

import { currentArticle, navigationOrder, readingPosition } from "./ask/reading";

import dynamic from "next/dynamic";
import {
	Activity,
	ArrowDown,
	ArrowLeft,
	ArrowUpRight,
	BarChart3,
	BookOpen,
	ArrowUp,
	ArrowRight,
	SquarePen,
	Sparkles,
	ChevronDown,
	FileText,
	Gamepad2,
	FolderGit2,
	Loader2,
	Maximize2,
	Minimize2,
	Newspaper,
	RotateCcw,
	Search,
	Square,
	Terminal,
	Wrench,
	X,
	type LucideIcon
} from "lucide-react";
import { FormEvent, useEffect, useRef, useState } from "react";

import { profiles, relatedProjects } from "@/lib/ask/explore";
import { Explore, TourPicker } from "./ask/Explore";
import { Dictate, ReadAloud } from "./ask/Voice";
import AnswerMarkdown, { CopyButton } from "./ask/AnswerMarkdown";
import { isPlace, tours, validTour, placeForHref, type Directory, type Place } from "@/lib/ask/guide";
import { resolveNavigation } from "@/lib/ask/navigation";
import type { Launch } from "./ask/Guide";
import styles from "./ask/Guide.module.css";
import { useRouter, usePathname } from "next/navigation";

const PortfolioShell = dynamic(() => import("./PortfolioShell"), {
	loading: () => <p className="p-5 text-sm text-slate-400" role="status">Opening the shell...</p>,
});

const MAX_QUESTION_LENGTH = 500;
/** Completed turns sent back so follow-ups keep their context. */
const HISTORY_TURNS = 6;

const TOOL_ICONS: Record<string, LucideIcon> = {
	find_destination: ArrowUpRight,
	search_portfolio: Search,
	get_case_study: FileText,
	get_engineering_stats: BarChart3,
	get_work_log: Activity,
	list_blog_posts: Newspaper,
	read_blog_post: BookOpen,
	list_github_repos: FolderGit2,
	get_github_repo: FolderGit2,
	get_steam_listing: Gamepad2,
	get_sureword_releases: Newspaper,
	find_engineering_stories: BookOpen,
	get_decisions_and_lessons: FileText,
	get_career_timeline: Activity,
	get_skill_evidence: Search,
	get_project_facts: BarChart3,
};

type AnswerStatus = "waiting" | "writing" | "complete" | "stopped" | "error";
interface Source { label: string; href: string; }
interface ToolCall {
	id: string;
	name: string;
	label: string;
	detail: string;
	status: "running" | "done" | "failed";
	summary?: string;
	ms?: number;
}
interface Answer {
	context?: Place;
	id: number;
	question: string;
	text: string;
	tools: ToolCall[];
	sources: Source[];
	status: AnswerStatus;
	startedAt: number;
	elapsedMs?: number;
	error?: string;
	stops?: Place[];
	navigation?: boolean;
	usage?: { model: string; tokens?: number; cost?: number; rounds: number };
}

// Citations come from the server's tool results. Never render model-supplied HTML.
function readSources(value: unknown): Source[] {
	if (!Array.isArray(value)) return [];
	return value.filter((source): source is Source => {
		if (!source || typeof source.label !== "string" || typeof source.href !== "string") return false;
		return /^\/(?!\/)/.test(source.href) || /^https:\/\//i.test(source.href);
	});
}

function formatDuration(ms: number): string {
	if (ms < 1000) return `${Math.max(1, Math.round(ms))}ms`;
	return `${(ms / 1000).toFixed(ms < 10_000 ? 1 : 0)}s`;
}

function WorkingLine({ startedAt, label }: { startedAt: number; label: string }) {
	const [seconds, setSeconds] = useState(0);
	useEffect(() => {
		const tick = () => setSeconds(Math.floor((Date.now() - startedAt) / 1000));
		tick();
		const interval = setInterval(tick, 1000);
		return () => clearInterval(interval);
	}, [startedAt]);
	return (
		<p className="flex items-center gap-2.5 pl-1 text-[13px] text-primary">
			<span aria-hidden="true" className="animate-pulse font-mono text-primary motion-reduce:animate-none">✻</span>
			{label}
			<span className="font-mono text-[11px] tabular-nums text-slate-500">{seconds}s</span>
		</p>
	);
}

function ToolRow({ tool }: { tool: ToolCall }) {
	const Icon = TOOL_ICONS[tool.name] ?? Wrench;
	const failed = tool.status === "failed";
	return (
		<li className="flex min-h-10 min-w-0 items-center gap-2.5 px-2.5 py-1.5">
			<span aria-hidden="true" className={`flex size-7 shrink-0 items-center justify-center rounded-md border ${failed ? "border-rose-400/30 bg-rose-400/10 text-rose-300" : "border-white/[0.07] bg-white/[0.04] text-slate-400"}`}>
				<Icon size={14} strokeWidth={1.75} />
			</span>
			<span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-0.5">
				<span className="shrink-0 text-[13px] font-medium text-slate-200">{tool.label}</span>
				{tool.detail ? <span className="min-w-0 max-w-full truncate rounded bg-white/[0.05] px-1.5 py-px font-mono text-[12px] text-slate-400">{tool.detail}</span> : null}
			</span>
			<span className="flex shrink-0 items-center gap-2 font-mono text-[11px] tabular-nums text-slate-500">
				{tool.status === "running" ? <><span className="sr-only">Running</span><Loader2 size={13} aria-hidden="true" className="animate-spin text-primary motion-reduce:animate-none" /></> : null}
				{tool.status === "done" ? <><span className="hidden text-slate-400 sm:inline">{tool.summary}</span>{typeof tool.ms === "number" ? <span>{formatDuration(tool.ms)}</span> : null}<span aria-hidden="true" className="text-primary">✓</span></> : null}
				{failed ? <span className="rounded-full bg-rose-400/10 px-1.5 py-0.5 font-sans font-medium text-rose-300">{tool.summary ?? "Failed"}</span> : null}
			</span>
		</li>
	);
}

function TourArt({ index }: { index: number }) {
	return <svg aria-hidden="true" viewBox="0 0 100 54" fill="none" stroke="currentColor" strokeWidth="1.2">
		{index === 0 ? [12, 6, 0].map(y => <path key={y} transform={`translate(0 ${y})`} d="M21 21 50 6 79 21 50 36Z" fill="var(--surface)"/>) :
			index === 1 ? <>
				{[0, 60, 120].map(angle => <ellipse key={angle} cx="50" cy="27" rx="26" ry="10" transform={`rotate(${angle} 50 27)`}/>)}
				<circle cx="50" cy="27" r="3" fill="currentColor"/>
			</> : <g transform="rotate(28 50 27)">
				{[8, 16, 22].map(rx => <ellipse key={rx} cx="50" cy="27" rx={rx} ry="22"/>)}
				<path d="M28 27h44M31 16h38M31 38h38"/>
			</g>}
	</svg>;
}

interface Props {
	directory: Directory;
	open: boolean;
	launch: Launch;
	current?: Place;
	tourProgress?: string;
	close: () => void;
	visit: (id: Place) => Promise<boolean>;
	start: (stops: Place[]) => void;
}

export default function InteractiveTerminal({ directory: places, open, launch, current, tourProgress, close, visit, start }: Props) {
	const router = useRouter();
	const panel = useRef<HTMLDivElement>(null);
	const handled = useRef<Launch>();
	const [question, setQuestion] = useState("");
	const [answers, setAnswers] = useState<Answer[]>([]);
	const [isBusy, setIsBusy] = useState(false);
	const [shellOpen, setShellOpen] = useState(false);
	const [expanded, setExpanded] = useState(false);
	const backToGuide = () => {
		setShellOpen(false);
		requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
	};
	const [hasMoreBelow, setHasMoreBelow] = useState(false);
	const [announcement, setAnnouncement] = useState("");
	const controllerRef = useRef<AbortController | null>(null);
	const requestIdRef = useRef(0);
	const answersRef = useRef<Answer[]>([]);
	const outputRef = useRef<HTMLDivElement>(null);
	const followOutputRef = useRef(true);
	const inputRef = useRef<HTMLTextAreaElement>(null);



	useEffect(() => () => {
		requestIdRef.current += 1;
		controllerRef.current?.abort();
	}, []);

	// Scroll only the transcript, and only while the reader is following the end.
	useEffect(() => {
		answersRef.current = answers;
		const output = outputRef.current;
		if (!output || !open || !answers.length) return;
		const turn = output.lastElementChild;
		if (turn && followOutputRef.current) {
			// Stop at the question so a long answer never scrolls past its first line.
			const start = output.scrollTop + turn.getBoundingClientRect().top - output.getBoundingClientRect().top - 20;
			output.scrollTop = Math.max(0, start);
		}
		setHasMoreBelow(output.scrollHeight - output.scrollTop - output.clientHeight > 40);
	}, [answers, open, shellOpen, expanded]);

	const ask = async (rawQuestion: string, retry?: Answer) => {
		const nextQuestion = rawQuestion.trim();
		if (!nextQuestion || controllerRef.current) return;
		// The terminal is a view of this panel, not a page or a command to run.
		if (!retry && /^(?:(?:can|could|would) you |please )?(?:open|show me|switch to|go to) (?:the )?(?:portfolio )?(?:shell|terminal|\/#terminal)(?: please)?[.!?]*$/i.test(nextQuestion)) {
			setQuestion("");
			setShellOpen(true);
			return;
		}
		trackPortfolioEvent("ask");
		const controller = new AbortController();
		const requestId = ++requestIdRef.current;
		const answer: Answer = {
			id: requestId,
			question: nextQuestion,
			context: current,
			text: "",
			tools: [],
			sources: [],
			status: "waiting",
			startedAt: Date.now(),
		};
		// A retry keeps only the turns that came before the one being retried.
		const prior = answersRef.current;
		const earlier = retry ? prior.slice(0, prior.findIndex((item) => item.id === retry.id)) : prior;
		const completedTurns = earlier
			.filter((item) => item.status === "complete" && item.text.trim())
			.slice(-HISTORY_TURNS);
		const history = completedTurns.map(item => ({ question: item.question, answer: item.text.slice(0, 1800) }));
		const previous = completedTurns.at(-1);
		const references = previous?.stops ?? previous?.sources
			.map(source => placeForHref(source.href, source.label, places))
			.filter((id): id is Place => !!id).slice(0, 5);
		const order = tourProgress ? undefined : navigationOrder(nextQuestion, places);
		const navigation = resolveNavigation(nextQuestion, places, { current, previous: history.at(-1), references, order });

		controllerRef.current = controller;
		followOutputRef.current = true;
		setIsBusy(true);
		setAnnouncement("Looking up Austin's public work.");
		setAnswers((current) => retry ? current.map((item) => item.id === retry.id ? answer : item) : [...current.slice(-9), answer]);
		if (!retry) setQuestion("");
		inputRef.current?.focus({ preventScroll: true });

		let text = "";
		let tools: ToolCall[] = [];
		let completed = false;
		let withheld = false;
		let approved: Place | undefined;
		const update = (patch: Partial<Answer>) => {
			if (requestIdRef.current !== requestId) return;
			setAnswers((current) => current.map((item) => item.id === answer.id ? { ...item, ...patch } : item));
		};
		// Anything still spinning when the answer ends did not finish.
		const settledTools = () => tools.map((tool) => tool.status === "running" ? { ...tool, status: "failed" as const, summary: "Interrupted" } : tool);
		let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;
		try {
			const response = await fetch("/api/ask-ai", {
				method: "POST",
				headers: { "Content-Type": "application/json", Accept: "application/x-ndjson" },
				body: JSON.stringify({ question: nextQuestion, history, current, references, order: navigation ? order : undefined,
					article: tourProgress ? undefined : readingPosition(), format: "ndjson" }),
				signal: controller.signal,
			});
			if (!response.ok) {
				const data = await response.json().catch(() => null);
				throw new Error(typeof data?.error === "string" ? data.error : "The answer couldn't be loaded. Please try again.");
			}
			if (!response.headers.get("content-type")?.includes("application/x-ndjson")) {
				throw new Error("The answer service returned an unexpected response. Please try again.");
			}
			reader = response.body?.getReader();
			if (!reader) throw new Error("The answer was empty. Please try again.");
			const decoder = new TextDecoder();
			let buffer = "";
			const consume = (line: string) => {
				if (!line.trim()) return;
				const record = JSON.parse(line);
				if (record.type === "tool_start" && typeof record.id === "string" && typeof record.name === "string") {
					tools = [...tools, {
						id: record.id,
						name: record.name,
						label: typeof record.label === "string" ? record.label : record.name,
						detail: typeof record.detail === "string" ? record.detail : "",
						status: "running",
					}];
					update({ tools });
					setAnnouncement(`${typeof record.label === "string" ? record.label : "Running a lookup"}.`);
				}
				if (record.type === "tool_end" && typeof record.id === "string") {
					tools = tools.map((tool) => tool.id === record.id ? {
						...tool,
						status: record.ok === false ? "failed" as const : "done" as const,
						summary: typeof record.summary === "string" ? record.summary : undefined,
						ms: typeof record.ms === "number" ? record.ms : undefined,
					} : tool);
					update({ tools });
				}
				if (record.type === "delta" && typeof record.text === "string") {
					if (!text) setAnnouncement("Writing the answer.");
					text += record.text;
					update({ text, status: "writing" });
				}
				// The server withdrew what it had streamed and sent this in its place.
				if (record.type === "replace" && typeof record.text === "string") {
					withheld = true;
					text = record.text;
					update({ text, status: "writing" });
				}
				if (record.type === "usage") update({ usage: record });
				if (record.type === "proposal" && (validTour(record.stops, places) || (Array.isArray(record.stops) && record.stops.length === 1 && isPlace(record.stops[0], places)))) {
					approved = record.direct === true && record.stops.length === 1 ? record.stops[0] : undefined;
					update({ stops: record.stops });
				}
				if (record.type === "sources") update({ sources: readSources(record.sources) });
				if (record.type === "error") throw new Error(typeof record.error === "string" ? record.error : "The connection ended early. Please try again.");
				if (record.type === "done") completed = true;
			};
			while (!completed) {
				const { done, value } = await reader.read();
				if (controller.signal.aborted) throw new DOMException("Stopped", "AbortError");
				buffer += decoder.decode(value, { stream: !done });
				const lines = buffer.split("\n");
				buffer = lines.pop() || "";
				lines.forEach(consume);
				if (done) {
					if (buffer.trim()) consume(buffer);
					break;
				}
			}
			if (!completed || !text.trim()) throw new Error("The connection ended before the answer finished. Please try again.");
			update({ status: "complete", tools: settledTools(), navigation: !!navigation && !withheld, elapsedMs: Date.now() - answer.startedAt });
			if (requestIdRef.current === requestId) {
				setAnnouncement("Answer complete. Source links follow the answer.");
				const id = navigation?.length === 1 ? navigation[0] : undefined;
				if (id && id === approved && !controller.signal.aborted && !retry && !withheld) void visit(id);
			}
		} catch (error) {
			if (requestIdRef.current !== requestId) return;
			if (controller.signal.aborted) {
				update({ status: "stopped", tools: settledTools() });
				setAnnouncement("Answer stopped. You can retry or ask another question.");
			} else {
				update({ status: "error", tools: settledTools(), error: error instanceof Error ? error.message : "Couldn't connect. Please try again." });
				setAnnouncement("The answer couldn't finish. A retry button is available.");
			}
		} finally {
			void reader?.cancel().catch(() => undefined);
			if (requestIdRef.current === requestId) {
				controllerRef.current = null;
				setIsBusy(false);
			}
		}
	};

	const clearConversation = () => {
		requestIdRef.current += 1;
		controllerRef.current?.abort();
		controllerRef.current = null;
		setAnswers([]);
		setQuote("");
		outputRef.current?.scrollTo({ top: 0 });
		setQuestion("");
		setIsBusy(false);
		setHasMoreBelow(false);
		setAnnouncement("Conversation cleared.");
		inputRef.current?.focus({ preventScroll: true });
	};

	const submit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		void ask(question);
	};

	// Launch requests are consumed once, even when a route changes during a stream.
	useEffect(() => {
		if (!open) { controllerRef.current?.abort(); return; }
		if (handled.current === launch) return;
		setShellOpen(!!launch.shell);
		// A Strict Mode mount can be cleaned up before paint. Only consume a
		// launch once the panel survives that cleanup and can own the request.
		const frame = requestAnimationFrame(() => {
			handled.current = launch;
			if (launch.question) void ask(launch.question);
			if (!launch.shell) inputRef.current?.focus({ preventScroll: true });
		});
		return () => cancelAnimationFrame(frame);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [open, launch]);

	useEffect(() => {
		if (!open || !panel.current) return;
		const mobile = window.matchMedia("(max-width: 640px)");
		const sync = () => {
			if (panel.current) {
				panel.current.ariaModal = String(mobile.matches);
				const viewport = window.visualViewport;
				panel.current.style.height = mobile.matches && viewport ? viewport.height + "px" : "";
				panel.current.style.top = mobile.matches && viewport ? viewport.offsetTop + "px" : "";
			}
			document.body.toggleAttribute("data-guide-modal", mobile.matches);
		};
		sync();
		mobile.addEventListener("change", sync);
		window.visualViewport?.addEventListener("resize", sync);
		window.visualViewport?.addEventListener("scroll", sync);
		return () => {
			document.body.removeAttribute("data-guide-modal");
			mobile.removeEventListener("change", sync);
			window.visualViewport?.removeEventListener("resize", sync);
			window.visualViewport?.removeEventListener("scroll", sync);
		};
	}, [open]);

	const [quote, setQuote] = useState("");
	useEffect(() => {
		if (!open || shellOpen) { setQuote(""); return; }
		const select = () => {
			const selection = window.getSelection();
			const block = selection?.anchorNode?.parentElement?.closest("[data-answer]");
			const valid = block && outputRef.current?.contains(block) && block.contains(selection?.focusNode ?? null);
			setQuote(valid ? selection?.toString().trim().slice(0, 320) ?? "" : "");
		};
		document.addEventListener("selectionchange", select);
		return () => document.removeEventListener("selectionchange", select);
	}, [open, shellOpen]);
	const append = (text: string) => {
		setQuestion(old => [old.trim(), text].filter(Boolean).join(" ").slice(0, MAX_QUESTION_LENGTH));
		inputRef.current?.focus({ preventScroll: true });
	};

	const pathname = usePathname();
	const [articleTitle, setArticleTitle] = useState<string>();
	useEffect(() => {
		setArticleTitle(open && !tourProgress ? currentArticle()?.title : undefined);
	}, [pathname, open, tourProgress]);
	const selected = relatedProjects("this", current)[0];
	const suggestions = articleTitle ? [
		"What is this article about?",
		"Explain this section.",
		"What did Austin learn in this post?",
		"Show me the table of contents"
	] : pathname === "/blog" || pathname?.startsWith("/blog/category/") ? [
		"Open the first post",
		"Show me all projects",
		"What did Austin personally build?",
		"How does Austin work with agents?"
	] : [
		current ? "Tell me more about " + places[current].label : "What did Austin personally build?",
		selected ? profiles[selected].question : "When did Austin decide to use less AI?",
		selected && selected !== "linecrush" && selected !== "sureword" ? "Compare this project with LineCrush" : "Compare LineCrush and SureWord",
		"Tell me about a mistake Austin made."
	];
	return <div ref={panel} hidden={!open} tabIndex={-1} role="dialog" aria-label="Austin’s portfolio guide" className={`${styles.panel} ${shellOpen ? styles.terminalPanel : ""} ${expanded ? styles.expanded : ""}`}
		onKeyDown={event => {
			if (event.key !== "Tab" || !panel.current || !window.matchMedia("(max-width: 640px)").matches) return;
			const fields = Array.from(panel.current.querySelectorAll<HTMLElement>("a,button:not(:disabled),textarea,input,summary,[tabindex='0']")).filter(el => el.getClientRects().length);
			if (event.shiftKey && document.activeElement === fields[0]) { event.preventDefault(); fields.at(-1)?.focus(); }
			else if (!event.shiftKey && document.activeElement === fields.at(-1)) { event.preventDefault(); fields[0]?.focus(); }
		}}
		onClick={event => {
			const href = (event.target as HTMLElement).closest("a")?.getAttribute("href");
			if (!href?.startsWith("/") || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
			event.preventDefault();
			const id = placeForHref(href, (event.target as HTMLElement).closest("a")?.textContent ?? "", places);
			if (id) void visit(id);
			else if (/^\/(?![\\/])/.test(href)) { close(); router.push(href); }
		}}>
		<header className={styles.bar}>
			{!shellOpen && <span className={styles.mark}><Sparkles size={20}/></span>}
			<div><strong>{shellOpen ? "Terminal" : "Ask about Austin"}</strong>
				<small title={articleTitle}>{shellOpen ? "Portfolio shell" : articleTitle ? "Reading · " + articleTitle : "AI guide" + (current ? " · " + places[current].label : "")}</small>
			</div>
			{!shellOpen && answers.length > 0 && <button title="New chat" aria-label="New chat" onClick={clearConversation}><SquarePen size={17}/></button>}
			<button className={styles.expandButton} aria-label={(expanded ? "Restore " : "Expand ") + (shellOpen ? "terminal" : "guide")} onClick={() => setExpanded(!expanded)}>
				{expanded ? <Minimize2 size={17}/> : <Maximize2 size={17}/>}
			</button>
			<button title={shellOpen ? "Back to guide" : "Open terminal"} aria-label={shellOpen ? "Back to guide" : "Open terminal"} disabled={isBusy} onClick={() => shellOpen ? backToGuide() : setShellOpen(true)}><Terminal size={17}/></button>
			<button aria-label="Close guide" onClick={close}><X size={20}/></button>
		</header>
		{shellOpen ? (open && <PortfolioShell directory={places} current={current} close={close} guide={backToGuide} visit={visit} start={start}/>) : <>
			{tourProgress && <button className={styles.resumeTour} onClick={close}>
				<ArrowLeft size={15}/> Back to tour <span>{tourProgress}</span>
			</button>}
			<div ref={outputRef} className={styles.thread} onScroll={event => {
				if (!answers.length) return;
				const el = event.currentTarget;
				followOutputRef.current = el.scrollHeight - el.clientHeight - el.scrollTop < 45;
				setHasMoreBelow(!followOutputRef.current);
			}}>
				{!answers.length && <>
					<h2>{tourProgress && current ? places[current].label : "Chat about Austin’s work"}</h2>
					<p className="mb-5">{tourProgress ? "Ask about this stop or pick up another topic. Your tour is paused." : "Ask a question, open any page or section by name, or start a tour."}</p>
					{!tourProgress && <div className={styles.choices}>{tours.map((t, i) => <button key={t.label} onClick={() => start(t.stops)}>
						<TourArt index={i}/><span>{t.label}</span>{t.stops.length} stops
					</button>)}</div>}
					{!tourProgress && <TourPicker start={start}/>}
					<small>Suggested questions</small>
					{suggestions.map(q => <button className={styles.prompt} key={q} onClick={() => void ask(q)}>{q}<ArrowRight size={16}/></button>)}
				</>}
				{answers.map(answer => <article key={answer.id}>
					<div className={styles.bubble}>{answer.question}</div>
					<div className={styles.author}><Sparkles size={16}/> Portfolio guide</div>
					{answer.status === "waiting" && <WorkingLine startedAt={answer.startedAt} label={answer.tools.at(-1)?.label ?? "Checking public work"}/>}
					{answer.text && !(answer.navigation && answer.sources.length === 1) && <div data-answer><AnswerMarkdown text={answer.text} streaming={answer.status === "writing"} links={answer.sources.map(s => s.href)}/></div>}
					{answer.status === "complete" && !answer.navigation && (answer.sources.length > 0 || answer.stops) &&
						<Explore directory={places} question={answer.question} current={answer.context} stops={answer.stops} visit={visit} start={start}
							story={answer.tools.some(t => t.id === "curated-story" && t.status === "done") ? answer.text : undefined}
							ask={ask} latest={!isBusy && answer === answers.at(-1)}/>}
					<div className={styles.sources}>{answer.sources.map(s => <a href={s.href} key={s.href} {...(s.href.startsWith("https:") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{s.label}<ArrowUpRight size={12}/></a>)}</div>
					{answer.status === "complete" && !answer.navigation && <div className={styles.info}>
						<details><summary>Details <ChevronDown size={14}/></summary>
							<p>{answer.usage?.model ?? "Portfolio facts"} · {formatDuration(answer.elapsedMs ?? 0)}</p>
							{answer.usage?.rounds ? <p>{answer.usage.rounds} model calls · {answer.usage.tokens ?? "Unknown"} tokens {typeof answer.usage.cost === "number" && " · $" + answer.usage.cost.toFixed(5)}</p> : <p>Using published portfolio text. Live AI is unavailable.</p>}
							<ul>{answer.tools.map(tool => <ToolRow key={tool.id} tool={tool}/>)}</ul>
						</details>{open && <ReadAloud text={answer.text}/>}<CopyButton text={answer.text} label="Copy answer"/>
					</div>}
					{(answer.status === "error" || answer.status === "stopped") && <p role="alert">{answer.error || "Stopped."} <button disabled={isBusy} className="text-primary" onClick={() => void ask(answer.question, answer)}><RotateCcw className="inline" size={14}/> Retry</button></p>}
				</article>)}
			</div>
			{hasMoreBelow && <button className={styles.latest} onClick={() => outputRef.current?.scrollTo({ top: outputRef.current.scrollHeight })}>Latest <ArrowDown size={13}/></button>}
			{quote && <button className={styles.quote} onMouseDown={e => e.preventDefault()} onClick={() => {
				append("Explain this in more detail: “" + quote + "”");
				window.getSelection()?.removeAllRanges();
				setQuote("");
			}}>Ask about selection <ArrowUpRight size={14}/></button>}
			<form onSubmit={submit} className={styles.composer}>
				<div><textarea id="portfolio-question" aria-label="Ask a question about Austin" ref={inputRef} rows={1} maxLength={MAX_QUESTION_LENGTH}
					value={question} onChange={e => setQuestion(e.target.value)}
					onKeyDown={e => {
						if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
							e.preventDefault();
							if (!isBusy) void ask(question);
						}
					}} placeholder={answers.length ? "Ask a follow-up…" : "Ask about Austin’s work…"}/>
					{open && !isBusy && <Dictate key={answers.length} append={append}/>}
					{isBusy ? <button type="button" aria-label="Stop answer" onClick={() => controllerRef.current?.abort()}><Square size={16}/></button>
						: <button type="submit" aria-label="Send question" disabled={!question.trim()}><ArrowUp size={20}/></button>}
				</div>
				<p>AI can make mistakes. Keep private details out. <a href="/privacy">Privacy</a></p>
			</form>
			<span className="sr-only" role="status">{announcement}</span>
		</>}
	</div>;
}
