import { projects, type Project } from "../projects";
import { destinations, places, type Place } from "./guide";
import { GUNMETAL_ORBIT } from "../stats";

interface Profile {
	stop: Place;
	preview: Place;
	match: RegExp;
	stack: string;
	work: string;
	links: [string, string][];
	steps: [string, string, string];
	question: string;
}

export const profiles: Record<Project, Profile> = {
	linecrush: {
		stop: "linecrush", preview: "preview-linecrush", match: /line\s?crush/i,
		stack: "Next.js, Python, SwiftUI, Kotlin",
		work: "Austin coded most of the first version in 2024, started both native apps and built the coding fleet he runs with Jay.",
		links: [["App Store", projects.linecrush.appStoreUrl], ["Google Play", projects.linecrush.playStoreUrl]],
		steps: ["Apple saw an error the demo account missed.", "Austin reproduced it on an iPad simulator with a new account that had no history.", "He fixed the empty state and added a fresh account to release testing."],
		question: "What went wrong during LineCrush App Review?"
	},
	c2: {
		stop: "c2", preview: "preview-c2", match: /\bc2\b/i,
		stack: "Python, TypeScript, PostgreSQL",
		work: "Austin built C2 and the engineering fleet. He and Jay use C2 to follow an issue through testing, code review and release.",
		links: [["View C2 gallery", projects.c2.href]],
		steps: ["LineCrush had about 19,000 issues in Linear.", "Austin gave agents a common way to pick up work and report results before switching trackers.", "The move took 12 days. Issue numbers stayed the same and work continued throughout."],
		question: "How did Austin move from Linear to C2?"
	},
	sureword: {
		stop: "sureword", preview: "preview-sureword", match: /sure\s?word/i,
		stack: "SwiftUI, React Native, Next.js, pgvector",
		work: "Austin built a daily devotional around each reader’s questions, Bible reading and notes. Readers can also dictate a verse note on Apple Watch or Wear OS.",
		links: [["Web", "https://sureword.app"], ["Release journal", "https://sureword.app/whats-new"], ["App Store", projects.sureword.appStoreUrl], ["Google Play", projects.sureword.playStoreUrl]],
		steps: ["A second AI review slowed replies and sometimes blocked an answer.", "Austin changed the model’s job to explaining a passage and identifying the reference.", "The server inserts the exact verse from the stored Bible."],
		question: "How does SureWord quote Scripture accurately?"
	},
	gunmetal: {
		stop: "games", preview: "preview-games", match: /gunmetal|steam deck/i,
		stack: "Godot, Steam Deck",
		work: "Austin shipped Gunmetal Orbit on Steam in 67 days, then brought it to iPhone and iPad with touch controls.",
		links: [["Steam", GUNMETAL_ORBIT.steamUrl], ["App Store", GUNMETAL_ORBIT.appStoreUrl]],
		steps: ["The shop had a controller navigation bug.", "Austin reproduced it on his Steam Deck.", "He fixed navigation and added a test that drives the shop with controller input."],
		question: "What broke on Steam Deck in Gunmetal Orbit?"
	},
	tabs: {
		stop: "tools", preview: "preview-tools", match: /\b(?:tab[ -]?sweep|tab groups?)\b/i,
		stack: "Chrome extension APIs, optional Mac and Windows helpers",
		work: "Austin built Tab Sweep, a free Chrome extension that lets you rename open groups, delete several at once or automatically remove groups by name when they close.",
		links: [["Chrome Web Store", projects.tabs.storeUrl], ["Source", projects.tabs.sourceUrl], ["Privacy", "/privacy/tab-sweep"]],
		steps: ["Chrome keeps saved groups after their windows close.", "With closed group cleanup enabled, Tab Sweep uses Chrome’s Recently closed list to briefly reopen and delete a group.", "It can do this automatically for matching names. An optional desktop helper can clear older groups in bulk."],
		question: "How does Tab Sweep handle closed groups?"
	},
	cities: {
		stop: "clients", preview: "preview-clients", match: /two cities/i,
		stack: "Product catalog, photo editor, publishing",
		work: "Austin built the catalog, fabrication gallery, inquiry form and editor for Two Cities Off Road.",
		links: [["Live site", "https://twocitiesoffroad.com/"]],
		steps: ["The owner needed to update products and photos.", "Austin separated saving edits from publishing them.", "The editor checks the deployed version so the owner knows when changes are live."],
		question: "How does Two Cities publish changes?"
	},
	gievs: {
		stop: "gievs", preview: "preview-gievs", match: /\bgievs\b/i,
		stack: "Website delivery, intake and checkout",
		work: "The fleet built much of the intake and checkout flow. Austin fixed shared sales notifications.",
		links: [],
		steps: ["Only one person got the alert for a shared assignment.", "Austin looked up all assigned recipients and removed duplicates.", "Each recipient is included once and delivery failures are recorded separately."],
		question: "What notification bug did Austin fix in Gievs?"
	}
};

export const projectIds = Object.keys(profiles) as Project[];
export const comparing = /compare|versus|\bvs\b|difference/i;

export function relatedProjects(question: string, current?: Place): Project[] {
	const named = projectIds.filter(id => profiles[id].match.test(question))
		.sort((a,b) => question.search(profiles[a].match) - question.search(profiles[b].match));
	const active = projectIds.find(id => profiles[id].preview === current || profiles[id].stop === current);
	if (comparing.test(question) && named.length === 1 && active && active !== named[0]) named.unshift(active);
	if (named.length) return named.slice(0, comparing.test(question) ? 2 : 1);
	const topic = destinations(question)[0] ?? (/\b(this|it|here|that|more|these)\b/i.test(question) ? current : undefined);
	if (!topic) return [];
	const exact = projectIds.find(id => profiles[id].preview === topic || profiles[id].stop === topic);
	if (exact) return [exact];
	if (["grounding", "memory", "delivery", "membership"].includes(topic)) return ["sureword"];
	if (["mobile", "backend", "operations"].includes(topic)) return ["linecrush"];
	return [];
}

export function projectAnswer(id: Project) {
	const profile = profiles[id];
	return { text: profile.steps.join(" "), sources: [{label: projects[id].name, href: places[profile.stop].href}] };
}
