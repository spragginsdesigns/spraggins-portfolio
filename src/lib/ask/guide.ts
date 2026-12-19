// Shared by the guide, WebMCP and server. Only these IDs can change the page.
export interface Destination {
	label: string;
	href: string;
	note: string;
	preview?: import("../projects").Project;
}

export const places = {
	work: { label: "Selected work", href: "/#projects", note: "Start with LineCrush, the sports research product Austin founded with Jay. Scroll down for his independent projects." },
	catalog: { label: "All projects", href: "/work", note: "Browse apps, games, open-source tools and client work. Search by project or technology to find a release, a demo or the source code." },
	files: { label: "FileSteward AI", href: "/work/independent#filesteward", note: "See how FileSteward reviews proposed file changes and rechecks a moved file on Android." },
	story: { label: "Austin’s story", href: "/#about", note: "Austin drove trucks, went back to school and taught web development before starting LineCrush with Jay." },
	linecrush: { label: "LineCrush", href: "/work/linecrush#ownership", note: "Austin started the codebase. He and Jay grew it from an athlete search into a paid sports research platform." },
	c2: { label: "AI fleet & C2", href: "/work/linecrush#c2", note: "Austin built the agent fleet and the tracker that replaced Linear. He and Jay run it together. Follow one change all the way to the App Store." },
	mobile: { label: "Native iOS & Android", href: "/work/linecrush#native-apps", note: "Austin wrote the first month of both LineCrush apps. His fleet now writes most feature code, and he owns releases and store review." },
	backend: { label: "Platform engineering", href: "/work/linecrush#platform", note: "See how Austin tracked a sluggish interface to GPU compositing and measured the result on the live site." },
	operations: { label: "Production reliability", href: "/work/linecrush#production", note: "A backup completed. Could it be restored? Austin checked the actual files and repository to find out." },
	sureword: { label: "SureWord", href: "/work/sureword#product", note: "Austin built SureWord to personalize daily Bible study around your questions, reading and walk with God." },
	grounding: { label: "Exact Scripture quotations", href: "/work/sureword#grounding", note: "A second model used to review quotations. Austin replaced that step with a lookup. The model explains the passage and the server supplies the exact text." },
	memory: { label: "Reader-controlled memory", href: "/work/sureword#memory", note: "Readers can choose what SureWord remembers and what it uses to personalize future study." },
	membership: { label: "SureWord membership", href: "/work/sureword#membership", note: "Austin fixed a case where a refund reversal left a paying reader on Free. The replay shows why a late decision for an older purchase has to leave this month’s plan alone." },
	delivery: { label: "SureWord across devices", href: "/work/sureword#delivery", note: "Austin shipped SureWord on the web, Android, iPhone, iPad and Mac, with Apple Watch and Wear OS companions." },
	games: { label: "Gunmetal Orbit", href: "/work/game-development#gunmetal-orbit", note: "Austin built Gunmetal Orbit for Steam Deck first, then brought it to iPhone and iPad. See how he adapted flight and combat to touch." },
	clients: { label: "Client projects", href: "/work/independent#client-delivery", note: "See how Austin adapted software to real client workflows, including a changing registration portal." },
	tools: { label: "Tab Sweep", href: "/work/independent#tab-sweep", note: "Austin built a free Chrome extension that can automatically delete saved groups when their names match a rule." },
	opensource: { label: "Open source", href: "/work/independent#tty7", note: "Review Austin’s contributions to tty7, including a fix for keyboard input reaching a session that had exited." },
	log: { label: "Daily work log", href: "/#work-log", note: "Explore the measured activity by day. These are recorded signals, not a timesheet." },
	blog: { label: "Writing", href: "/blog", note: "Read Austin’s own accounts of shipping products, directing agents and working through mistakes." },
	services: { label: "Services", href: "/local-websites", note: "Austin builds websites and custom software for businesses. This page explains the options." },
	resume: { label: "Résumé", href: "/resume", note: "Read Austin’s engineering résumé or download the PDF here." },
	contact: { label: "Contact Austin", href: "/#contact", note: "Austin is open to full-time roles, contracts and consulting. Send him a message directly here." },
	faith: { label: "Faith", href: "/faith", note: "Austin shares his testimony in his own words." },
	gievs: { label: "Gievs", href: "/work/linecrush#founder-operations", note: "Austin fixed a notification that reached only one person when several callers shared the assignment." },
	"preview-tools": { label: "Tab Sweep preview", href: "/#releases", preview: "tabs", note: "See how Tab Sweep manages saved Chrome groups." },
	"preview-clients": { label: "Two Cities Off Road preview", href: "/#releases", preview: "cities", note: "Explore the catalog and fabrication gallery Austin built for Two Cities Off Road." },
	"preview-gievs": { label: "Gievs preview", href: "/#releases", preview: "gievs", note: "See the website delivery product Austin worked on with the fleet." },
	"preview-linecrush": { label: "LineCrush preview", href: "/#releases", preview: "linecrush", note: "See LineCrush running on a native client." },
	"preview-sureword": { label: "SureWord preview", href: "/#releases", preview: "sureword", note: "See a personalized Bible study on iPad." },
	"preview-games": { label: "Gunmetal Orbit preview", href: "/#releases", preview: "gunmetal", note: "See Gunmetal Orbit in action." }
} satisfies Record<string, Destination>;

export type Place = keyof typeof places;
export const ids = Object.keys(places) as Place[];
export const isPlace = (id: unknown): id is Place => typeof id === "string" && Object.hasOwn(places, id);
export const tours: { label: string; stops: Place[] }[] = [
	{ label: "Hiring Austin", stops: ["linecrush", "mobile", "c2", "contact"] },
	{ label: "AI engineering", stops: ["c2", "grounding", "memory"] },
	{ label: "Explore everything", stops: ["linecrush", "sureword", "games", "opensource", "clients"] }
];

export function validTour(stops: unknown): stops is Place[] {
	return Array.isArray(stops) && stops.length >= 3 && stops.length <= 5 &&
		stops.every(isPlace) && new Set(stops).size === stops.length;
}

// Direct navigation is authorized by a visitor's own command. Model proposals always need a click.
const topics: [RegExp, Place][] = [
	[/résumé|resume|\bcv\b/i, "resume"], [/contact|email|reach (him|austin)/i, "contact"],
	[/gievs/i, "gievs"], [/\btab[ -]?sweep\b/i, "tools"], [/open source|tty7/i, "opensource"], [/blog|writing/i, "blog"],
	[/work log|ledger|recent work/i, "log"], [/services|local website/i, "services"],
	[/\bsure\s?word\b.*\b(?:refunds?|membership|billing)\b|\b(?:refunds?|membership|billing)\b.*\bsure\s?word\b|refund replay/i, "membership"],
	[/memory|personaliz/i, "memory"], [/ground|scripture|hallucinat|quotation|less ai/i, "grounding"],
	[/sure\s?word/i, "sureword"], [/\bios\b|android|swift|kotlin|mobile|native app/i, "mobile"],
	[/fleet|agents?|\bc2\b|\bai\b/i, "c2"], [/reliability|backup|production/i, "operations"],
	[/backend|platform|performance/i, "backend"], [/line\s?crush/i, "linecrush"],
	[/gunmetal|games?|steam/i, "games"], [/two cities|client work|client projects/i, "clients"],
	[/faith|testimony/i, "faith"], [/\bstory\b|journey|background/i, "story"], [/projects|selected work|portfolio/i, "work"]
];

export function destinations(text: string): Place[] {
	if (/\bfile\s?steward\b/i.test(text)) {
		const rest = text.replace(/\bfile\s?steward(?: ai)?\b/gi, "");
		return ["files", ...topics.filter(([re]) => re.test(rest)).map(([, id]) => id)];
	}
	if (/\b(?:all (?:his |your |austin['’]s )?projects|project (?:index|catalog|directory))\b/i.test(text)) {
		return ["catalog", ...topics.filter(([re, id]) => id !== "work" && re.test(text)).map(([, id]) => id)];
	}
	return topics.filter(([re]) => re.test(text)).map(([, id]) => id);
}

export function directRequest(text: string): Place | undefined {
	if (!/^(?:(?:can|could|would) you |please )?(?:take me to|show me|jump to|open|navigate to|go to|scroll to|preview|switch to)\s/i.test(text)
		|| /[\n:/]|\b(tour|compare|and|or|how|why|when|what|which|who|whether|examples?|explain|more|details?|evidence|about)\b/i.test(text)) return;
	const matches = destinations(text);
	if (matches[0] === "membership" && matches.length === 2 && matches[1] === "sureword") return "membership";
	if (matches.length > 1 && ["mobile", "grounding", "memory", "c2", "backend", "operations"].includes(matches[0]) &&
		matches.slice(1).every(id => ["linecrush", "sureword", "work"].includes(id))) return matches[0];
	if (matches.length !== 1) return;
	const id = matches[0];
	const preview = "preview-" + id;
	return /preview|switch to|screenshot/i.test(text) && isPlace(preview) ? preview : id;
}

export function audienceTour(text: string): Place[] | undefined {
	if (/\b(potential client|prospective client|client tour|tour for (?:a )?clients?|business owner|freelanc\w*|contractor|need a website|build me a website)\b/i.test(text))
		return ["clients", "gievs", "services", "contact"];
	if (/engineering manager|technical lead|tech lead/i.test(text)) return ["backend", "mobile", "operations", "c2"];
	if (/\b(hiring|hire|recruit\w*|interview|candidate)\b/i.test(text))
		return /\bai\b|agent/i.test(text) ? ["c2", "grounding", "mobile", "resume"] : tours[0].stops;
}

export function requestedTour(text: string): Place[] | undefined {
	if (!/\btour\b/i.test(text) || /\b(?:about|during|on|in|this|that) (?:the )?tour\b/i.test(text)) return;
	const base = tours[/hir|recruit|role/i.test(text) ? 0 : /\bai\b|agents?/i.test(text) ? 1 : 2];
	return Array.from(new Set([...destinations(text), ...(audienceTour(text) ?? base.stops)])).slice(0, 5);
}

export function placeForHref(href: string, label?: string) {
	return ids.find(id => places[id].href === href && (href !== "/#releases" || !label || places[id].label === label));
}
