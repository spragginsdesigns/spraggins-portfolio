import type { AgentEvent, AskTurn } from "./agent";
import { privateQuestion } from "./fallback";
import { findDeniedTerm } from "./output-guard";
import { findTool, runTool } from "./tools";

// A bounded public lookup still works when the model is offline or out of budget.
export async function storyFallback(question: string, history: AskTurn[], emit: (event: AgentEvent) => void) {
	const another = /^(?:give me |show me )?(?:another|one more|more)(?: example| story| like that)?[.!?]*$/i;
	const topic = another.test(question) ? history.findLast(turn => !another.test(turn.question))?.question : question;
	if (!topic || privateQuestion(topic) || /\b(?:mistake|compare|versus|tour|less AI|salary|employers?|applied|interviewing|emails?)\b/i.test(topic)) return;
	if (!/\b(?:job[ -]?(?:finder|hunter|search) dashboard|hardest (?:bugs?|problems?)|complex (?:issues?|problems?)|partial sync|optimistic (?:UI|updates?)|refetch|talkback|stale drafts?|race conditions?|debugging|pagination)\b/i.test(topic)
		&& !(/\b(?:C2|SureWord|LineCrush|Gunmetal Orbit)\b/i.test(topic) && /\b(?:bugs?|fix(?:ed)?|debugged|engineering stor(?:y|ies))\b/i.test(topic))) return;

	const name = "find_engineering_stories";
	const tool = findTool(name);
	if (!tool) return;
	const id = "curated-story";
	const start = Date.now();
	emit({ type: "tool_start", id, name, label: tool.label, detail: "" });
	const result = await runTool(name, { topic, theme: "any" }, AbortSignal.timeout(1000));
	emit({ type: "tool_end", id, ok: result.ok, summary: result.summary, ms: Date.now() - start });
	if (!result.ok) return;
	const { stories } = result.data as { stories: { title: string; situation: string; whatHeDid: string; result: string; when?: string; whoDidIt: string; href: string }[] };
	const story = stories.find(s => !another.test(question) || !history.some(turn => turn.answer.includes(s.title)));
	if (!story) return;
	const text = [story.title, story.situation, story.whatHeDid, story.result, [story.when, story.whoDidIt].filter(Boolean).join(". ")].join("\n\n");
	if (findDeniedTerm(text, "")) return;
	return { text, sources: result.sources.filter(source => source.href === story.href) };
}
