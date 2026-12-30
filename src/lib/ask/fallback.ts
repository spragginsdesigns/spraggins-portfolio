import { comparing, projectAnswer, profiles, relatedProjects } from "./explore";
import { projects as deck } from "../projects";
import { findDeniedTerm } from "./output-guard";
import { audienceTour, destinations, directRequest, isPlace, requestedTour, type Place } from "./guide";
import { siteDirectory as places } from "./site-directory";
import { discussedPost } from "./navigation";
import { getAllPosts } from "../blog";
import { caseStudies, caseStudySlugs } from "../case-studies";
import { selectPortfolioEvidence, type PortfolioSource } from "../portfolio-answers";
import { namedWork } from "../work-index";

export function privateQuestion(question: string) {
	return !!findDeniedTerm(question, "") || /sportsbooks?|data sources|guardrails?|models? routed|system prompt|private repo|kids.? names|children.?s names|difficult period|salary|customer names/i.test(question);
}

export function fallbackSources(question: string, previousQuestion: string, current?: Place, plain = false) {
	if (privateQuestion(question)) return { text: /kids|children|difficult period/i.test(question) ? "Austin describes a difficult period in his public testimony. The personal details are private." : "Those details are not public. I can answer questions about Austin’s published work and the decisions he’s written about.", sources: [] };
	const tour = requestedTour(question);
	const matches = destinations(question);
	const id = directRequest(question) ?? matches[0] ?? (isPlace(current, places) && /this|here|tell me more/i.test(question) ? current : undefined);
	if (tour) return {
		text: "Here’s a route through Austin’s work. " + tour.map(stop => places[stop].label).join(" → ") + ".",
		sources: tour.map(stop => ({ label: places[stop].label, href: places[stop].href }))
	};
	const article = discussedPost(question, places, current);
	if (article) {
		const { label, href } = places[article];
		const post = getAllPosts().find(item => href === "/blog/" + item.slug);
		if (post && !findDeniedTerm(post.description, "")) {
			return { text: label + "\n\nAustin writes, “" + post.description + "”", sources: [{ label, href }] };
		}
	}
	const cards = relatedProjects(question, current);
	if (comparing.test(question)) {
		if (cards.length === 2 && cards.some(key => ["c2", "tabs", "gievs", "cities"].includes(key))) {
			return {
				text: cards.map(key => deck[key].name + ". " + profiles[key].work).join("\n\n"),
				sources: cards.map(key => ({ label: deck[key].name, href: places[profiles[key].stop].href }))
			};
		}
		if (cards.length === 2) matches.push(...cards.map(key => profiles[key].stop));
		const projects = caseStudySlugs.filter(slug => matches.some(stop => places[stop].href.startsWith("/work/" + slug)));
		if (projects.length >= 2) {
			const [a, b] = projects.map(slug => caseStudies[slug]);
			const rows = [["Role", a.role, b.role], ["Stack", a.stack.join(", "), b.stack.join(", ")], ["Result", a.result, b.result]];
			return {
				text: plain ? [a, b].map(p => p.name + ". " + p.role + ". " + p.result).join("\n\n")
					: [["Project", a.name, b.name], ["---", "---", "---"], ...rows].map(row => "| " + row.join(" | ") + " |").join("\n"),
				sources: projects.slice(0, 2).map(slug => ({ label: caseStudies[slug].name, href: "/work/" + slug }))
			};
		}
	}
	if (!comparing.test(question) && !directRequest(question)) {
		const entry = namedWork(question);
		if (entry) return {
			text: entry.name + ". " + entry.summary,
			sources: [{ label: entry.name, href: "/work#" + entry.id }, ...entry.links.slice(0, 2)]
		};
	}
	const card = cards[0];
	if (!card && /\b(?:chrome|browser) extensions?\b/i.test(question)) {
		return {
			text: "Austin built the first Chrome version of Scout for player research and published Tab Sweep to clean up saved tab groups. Scout is listed as ContextPro Scout in Chrome and Firefox.",
			sources: [{ label: "LineCrush Scout", href: "/work#scout" }, { label: "Tab Sweep", href: "/work#tab-sweep" }]
		};
	}
	if (card && !directRequest(question)) {
		const profile = profiles[card];
		if (question === profile.question) return projectAnswer(card);
		if (id !== "membership" && (["cities", "tabs", "gievs"].includes(card) || (!matches.length && current))) {
			return { text: profile.work, sources: [{ label: deck[card].name, href: places[profile.stop].href }] };
		}
	}
	if (/mistake|own bug/i.test(question)) return {
		text: "A database fix worked when its SQL was run by hand on test rows, so it shipped. People still couldn't link their Discord accounts.\n\nOn May 20, 2026, Austin found out why. The sign-in code tried to save the same ID on two accounts, so the database rejected the change before it ever reached his fix. He changed the order of the merge, and the fix was then checked through the real Discord sign-in, including the linked account. Now a database fix has to pass through the code that actually runs it.",
		sources: [{ label: "Discord account linking", href: "/work/linecrush#account-linking" }]
	};
	if (id === "grounding" && /when|less ai/i.test(question)) return {
		text: "On November 13, 2026, Austin removed a second AI check from SureWord. It slowed down replies and sometimes blocked the whole answer.\n\nNow the model explains the passage and gives the verse reference. The server looks up the verse in the stored Bible and puts the exact words into the reply.",
		sources: [{ label: places.grounding.label, href: places.grounding.href }]
	};
	if (id && (directRequest(question) || ["catalog", "files", "grounding", "memory", "membership", "tools", "backend", "operations"].includes(id) || /this page|here/i.test(question))) {
		const { note, label, href } = places[id];
		return { text: note ?? label, sources: [{ label, href }] };
	}
	const audience = audienceTour(question);
	if (audience && (!matches.length || /hiring|interview|recruit/i.test(question))) return {
		text: places[audience[0]].note ?? places[audience[0]].label,
		sources: audience.map(stop => ({ label: places[stop].label, href: places[stop].href }))
	};
	const evidence = selectPortfolioEvidence(question, previousQuestion || undefined);
	const sources = new Map<string, PortfolioSource>();
	evidence.forEach(item => item.sources.forEach(source => sources.set(source.href, source)));
	if (!evidence.length && id) return { text: places[id].note ?? places[id].label, sources: [{ label: places[id].label, href: places[id].href }] };
	return {
		text: evidence.map(item => item.answer).join("\n\n") || "I can show you Austin’s projects, experience and published work. Try asking about C2 or SureWord.",
		sources: Array.from(sources.values()).slice(0, 3)
	};
}
