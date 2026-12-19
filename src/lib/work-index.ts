import { projects, scout } from "./projects";
import { GUNMETAL_ORBIT, STATS, STUDIO } from "./stats";

export const workAreas = {
	all: "All projects",
	mobile: "Mobile",
	web: "Web",
	ai: "AI & automation",
	tools: "Developer tools",
	client: "Client work",
	games: "Games",
	source: "Public code",
	demos: "Demos"
} as const;

export type WorkArea = keyof typeof workAreas;
type Destination = { label: string; href: string };
export type WorkEntry = {
	id: string;
	name: string;
	kind: string;
	icon: `/${string}` | { brand: "steamdeck" | "perplexity" | "meta" | "1password" };
	summary: string;
	technology: string;
	areas: Exclude<WorkArea, "all">[];
	links: [Destination, ...Destination[]];
	image?: string;
	story?: Destination;
	aliases?: string[];
};

const source = (repo: string): Destination => ({
	label: "Source",
	href: "https://github.com/spragginsdesigns/" + repo
});
const study = (href: string): Destination => ({ label: "Case study", href });
const site = (href: string): Destination => ({ label: "Visit site", href });
const stores = (project: { appStoreUrl: string; playStoreUrl: string }): Destination[] => [
	{ label: "App Store", href: project.appStoreUrl }, { label: "Google Play", href: project.playStoreUrl }
];
const walkthroughs = "https://github.com/spragginsdesigns/spragginsdesigns/tree/Spraggins-Designs/engineering";

// Public links only. The order keeps the three flagship products first.
export const workIndex: WorkEntry[] = [
	{
		id: "linecrush", name: "LineCrush", kind: "Co-founder & CTO",
		icon: "/images/brands/linecrush.webp",
		aliases: ["iPhone", "iPad", "C2", "App Store", "Google Play", "Clerk", "PostgreSQL", "WebSockets"],
		summary: "I started the codebase and built the sports research platform with Jay. I wrote the first month of the iOS and Android apps and built the fleet that now delivers most of their features.",
		technology: "Next.js · Python · SwiftUI · Kotlin · AI", areas: ["web", "mobile", "ai"],
		image: "/images/work/linecrush-web-live.webp",
		story: { label: "Why my SQL fix never ran", href: "/work/linecrush#account-linking" },
		links: [study(projects.linecrush.href), site("https://www.linecrush.com"), ...stores(projects.linecrush)]
	},
	{
		id: "sureword", name: "SureWord", kind: "Personal product",
		icon: "/images/brands/sureword.webp",
		aliases: ["accessibility", "TalkBack", "screen reader", "PostgreSQL", "Wear OS", "App Store", "Google Play", "Stripe"],
		summary: "I built a Bible reader, AI chat and daily devotional for web, Android, iPhone, iPad and Mac. You can also dictate verse notes on Apple Watch and Wear OS.",
		technology: "SwiftUI · React Native · Kotlin · Next.js · pgvector", areas: ["web", "mobile", "ai"],
		image: "/images/work/sureword-study.webp",
		story: { label: "Replay a refund reversal", href: "/work/sureword#membership" },
		links: [study(projects.sureword.href), site("https://sureword.app"), ...stores(projects.sureword)]
	},
	{
		id: "gunmetal-orbit", name: GUNMETAL_ORBIT.name, kind: "Commercial game",
		icon: "/images/brands/gunmetal-orbit.webp",
		summary: `I took this mining roguelite from the first playable build to Steam in ${STATS.firstGameToSteamDays} days. I designed it for Steam Deck first, then adapted the controls for iPhone and iPad.`,
		technology: "Godot · GDScript · Steamworks", areas: ["games", "mobile"],
		image: projects.gunmetal.image,
		story: { label: "How 27 broken scripts got through", href: "/work/game-development#export-testing" },
		links: [study("/work/game-development"), { label: "Gameplay", href: "/games" }, { label: "Steam", href: GUNMETAL_ORBIT.steamUrl }, { label: "App Store", href: GUNMETAL_ORBIT.appStoreUrl }]
	},
	{
		id: "c2", name: "C2 and the engineering fleet", kind: "Internal system",
		icon: "/images/brands/c2.svg",
		aliases: ["Claude Code", "Codex"],
		summary: "I replaced Linear while the fleet kept working. We moved about 19,000 issues and preserved the links between requests, code changes and release checks.",
		technology: "Python · TypeScript · PostgreSQL · AI agents", areas: ["ai", "tools", "web"],
		links: [study("/work/linecrush#c2"), { label: "Follow a release", href: walkthroughs + "/linecrush-agent-fleet" }]
	},
	{
		id: "scout", name: "LineCrush Scout", kind: "Browser extension",
		icon: "/images/brands/scout.webp",
		summary: "I built the first Chrome version so readers could highlight a player’s name and look them up without leaving an article. Both stores list it as ContextPro Scout.",
		technology: "Chrome · Firefox", areas: ["web"],
		links: [{ label: "How it works", href: scout.site }, { label: "Chrome", href: scout.chrome }, { label: "Firefox", href: scout.firefox }]
	},
	{
		id: "tab-sweep", name: projects.tabs.name, kind: "Chrome extension",
		icon: "/images/brands/tab-sweep.webp",
		summary: "I wrote a Chrome extension to clean up the saved tab groups my coding agents left behind. You can rename open groups or set a cleanup rule by name.",
		technology: "JavaScript · Chrome extensions", areas: ["tools", "source"],
		links: [{ label: "Add to Chrome", href: projects.tabs.storeUrl }, study(projects.tabs.href), { label: "Source", href: projects.tabs.sourceUrl }]
	},
	{
		id: "filesteward", name: "FileSteward AI", kind: "Android early access",
		icon: "/images/brands/filesteward.svg",
		aliases: ["FileSteward", "File Steward"],
		summary: "An Android file manager that lets you review suggested names and destinations. It checks the file again just before applying a change.",
		technology: "Kotlin · Jetpack Compose · Room · OCR", areas: ["mobile", "ai"],
		links: [{ label: "Android build", href: "https://filesteward-ai.vercel.app/" }, study("/work/independent#filesteward"), { label: "Review tests", href: walkthroughs + "/filesteward-file-review" }]
	},
	{
		id: "two-cities", name: projects.cities.name, kind: "Client site",
		icon: "/images/brands/two-cities.webp",
		summary: "I built a fabrication gallery and parts catalog with an editor that checks which changes customers can actually see after the owner publishes.",
		technology: "Next.js · Cloudflare Workers · D1", areas: ["client", "web"],
		links: [site("https://twocitiesoffroad.com/"), study(projects.cities.href)]
	},
	{
		id: "savealife", name: "SaveALife CPR", kind: "Client integration",
		icon: "/images/brands/savealife.webp",
		aliases: ["Save a Life CPR", "SaveALife"],
		summary: "I connected Bookeo bookings to Canadian Red Cross rosters. Matching the location keeps a student out of the wrong class when two sites teach the same course on the same day.",
		technology: "Python · AWS Lambda · Webhooks", areas: ["client", "ai"],
		links: [{ label: "Follow a booking", href: walkthroughs + "/savealife-registration" }, study("/work/independent#client-delivery")]
	},
	{
		id: "gievs", name: "Gievs", kind: "Team product",
		icon: "/images/brands/gievs.webp",
		summary: "The fleet built much of the intake and checkout flow for custom websites. I fixed a notification bug that left people off shared sales assignments.",
		technology: "Web applications · Notifications", areas: ["web"],
		links: [site("https://gievs.com/"), study(projects.gievs.href)]
	},
	{
		id: "tty7", name: "tty7", kind: "Upstream contributions",
		icon: "/images/brands/tty7.svg",
		summary: "My merged changes include Kimi Code support, a shortcut to the longest-waiting agent and fixes for terminal input, relative file links and update checks.",
		technology: "Rust · Terminal", areas: ["tools", "source"],
		links: [{ label: "Pull requests", href: "/work/independent#tty7" }, { label: "Relative path fix", href: "https://github.com/l0ng-ai/tty7/pull/1361/files" }]
	},
	{
		id: "portfolio-guide", name: "Ask about Austin", kind: "Portfolio guide",
		icon: "/favicon.svg",
		summary: "I built the guide on this site so you can ask about a project, compare two of them or jump to a specific example. The published facts and tours also work without a model.",
		technology: "TypeScript · AI · OpenRouter · WebMCP", areas: ["ai", "web", "source"],
		links: [{ label: "Take a tour", href: "/#tour=linecrush,mobile,c2,contact" }, { label: "Browser tools", href: "/engineering/ai-agents#webmcp" }, source("spraggins-portfolio")]
	},
	{
		id: "react-steam-deck", name: "react-steam-deck", kind: "npm package",
		icon: { brand: "steamdeck" },
		summary: "I drew a Steam Deck in SVG and made the screen a React component. You can put a running app or video inside it without adding a runtime dependency.",
		technology: "React · TypeScript · SVG", areas: ["tools", "web", "games", "source"],
		links: [{ label: "npm", href: "https://www.npmjs.com/package/react-steam-deck" }, source("react-steam-deck")]
	},
	{
		id: "perplexity-mcp", name: "Perplexity MCP server", kind: "Developer tool",
		icon: { brand: "perplexity" },
		summary: "I connected assistants that speak Model Context Protocol to web search through the Perplexity API.",
		technology: "TypeScript · MCP", areas: ["tools", "ai", "source"],
		links: [source("perplexity-mcp-server")]
	},
	{
		id: "neon-mcp", name: "Neon Postgres MCP server", kind: "Developer tool",
		icon: "/images/brands/neon.svg",
		summary: "An assistant can inspect tables, look up column types and run SQL against a connected Neon database.",
		technology: "PostgreSQL · JavaScript · MCP", areas: ["tools", "ai", "source"],
		links: [source("neon-pg-mcp-server")]
	},
	{
		id: "formup", name: "FormUp", kind: "Team management",
		icon: "/images/brands/formup.webp",
		summary: "I built an assessment and roster app for youth soccer coaches. Players and parents get a read-only view of the team.",
		technology: "Next.js · Convex · TypeScript", areas: ["web", "source"],
		links: [site("https://soccer-team-management-umber.vercel.app/"), source("soccer-team-management")]
	},
	{
		id: "sideline", name: "Sideline", kind: "PayPal sandbox demo",
		icon: "/images/brands/sideline.svg",
		summary: "I directed a prototype for a volunteer team treasurer. A fictional team shows how dues, family credits and invoices fit together, with a read-only assistant for questions.",
		technology: "TypeScript · PayPal · Webhooks", areas: ["ai", "web", "demos", "source"],
		links: [{ label: "Watch demo", href: "https://www.youtube.com/watch?v=fvb8oSl9lVQ" }, source("sideline")]
	},
	{
		id: "cut-loose", name: "Cut Loose", kind: "Solo game jam",
		icon: "/images/brands/cut-loose.webp",
		summary: "I directed a four-day Unreal build around one move. Slow time, cut through the scenery and use what falls to get away.",
		technology: "Unreal Engine · C++ · Windows", areas: ["games", "demos"],
		links: [{ label: "itch.io", href: "https://spragginsdesigns.itch.io/cut-loose" }, study("/work/game-development#cut-loose")]
	},
	{
		id: "seven-days", name: "Seven Days", kind: "Quest competition build",
		icon: { brand: "meta" },
		summary: "A hands-only VR creation garden. I checked the interaction flow in the XR simulator and uploaded a private competition build.",
		technology: "Godot · OpenXR · Meta Quest", areas: ["games"],
		links: [study("/work/game-development#seven-days")]
	},
	{
		id: "glovr", name: "GLOVR", kind: "Studio preview",
		icon: "/images/brands/glovr.webp",
		summary: "Jay’s VR competition entry for LineCrush Games teaches LED gloving tricks on Meta Quest. The desktop preview uses simulated hands.",
		technology: "Godot · OpenXR · Hand tracking", areas: ["games", "demos"],
		links: [{ label: "Studio preview", href: STUDIO.glovr.url }, { label: "Watch demo", href: STUDIO.glovr.video }]
	},
	{
		id: "litrpg", name: "LitRPG: Choice Adventure", kind: "LineCrush team release",
		icon: "/images/brands/litrpg.webp",
		aliases: ["LitRPG", "Choice Adventure"],
		summary: "Our team brought a narrated adventure to iPhone. Say a choice out loud to change the direction of the story.",
		technology: "iOS · SwiftUI · Voice", areas: ["games", "mobile"],
		links: [{ label: "App Store", href: "https://apps.apple.com/app/id6822390514" }, { label: "Team work", href: "/work/linecrush#integrations" }]
	},
	{
		id: "ghostcount", name: "Ghostcount", kind: "Historical replay",
		icon: "/images/brands/ghostcount.svg",
		summary: "I compared ledger balances with the assets backing them. A replay of a past incident showed a gap almost 40 hours before it was identified.",
		technology: "Rust · JavaScript · NEAR", areas: ["demos", "source"],
		links: [{ label: "Open replay", href: "https://spragginsdesigns.github.io/ghostcount/" }, source("ghostcount")]
	},
	{
		id: "proof-market", name: "Proof Market", kind: "Testnet demo",
		icon: "/images/brands/proof-market.svg",
		summary: "I built a demo where agents follow a repository’s README and report which steps work. A scripted dispute shows what happens when a second run contradicts the first.",
		technology: "NEAR testnet · JavaScript", areas: ["demos", "ai", "source"],
		links: [{ label: "Open demo", href: "https://spragginsdesigns.github.io/proof-market/" }, source("proof-market")]
	},
	{
		id: "jury-swarm", name: "Jury Swarm", kind: "Testnet demo",
		icon: "/images/brands/jury-swarm.svg",
		summary: "A verdict board compares AI reviewers’ rankings of hackathon entries. The demo lets you replay recorded decisions.",
		technology: "NEAR testnet · AI evaluation", areas: ["ai", "demos"],
		links: [{ label: "Verdict board", href: "https://spragginsdesigns.github.io/jury-swarm/" }]
	},
	{
		id: "constrong", name: "Constrong", kind: "Client site",
		icon: "/images/brands/constrong.webp",
		summary: "Jay and I built a concrete contractor’s website with a project gallery, service pages and a customer inquiry flow.",
		technology: "Next.js · Tailwind CSS", areas: ["web", "client", "source"],
		links: [site("https://constrong.vercel.app/"), source("constrong")]
	},
	{
		id: "gelateria", name: "Gelateria Del Centro", kind: "Client site",
		icon: "/images/brands/gelateria.webp",
		summary: "I built and maintained the Fresno gelato shop’s site, including responsive layouts, content updates and search visibility.",
		technology: "React · JavaScript · CSS", areas: ["web", "client", "source"],
		links: [source("Gelateria-Del-Centro-WebApp")]
	},
	{
		id: "hoe-ink", name: "H.O.E INK", kind: "Studio website",
		icon: "/images/brands/hoe-ink.png",
		summary: "A henna and body art site that helps visitors choose a service and put together a booking inquiry by email.",
		technology: "Web design · Booking inquiries", areas: ["web", "client"],
		links: [site("https://hoeink.vercel.app/")]
	},
	{
		id: "study-buddy", name: "Study Buddy", kind: "AI tutor",
		icon: "/images/brands/study-buddy.webp",
		aliases: ["AI Tutor"],
		summary: "I made a tutor that breaks a problem into smaller questions so a student can work through the answer.",
		technology: "TypeScript · Next.js · OpenAI", areas: ["web", "ai", "source"],
		links: [source("ai-tutor-webapp"), { label: "Sign in", href: "https://ai-tutor-webapp.vercel.app/" }]
	},
	{
		id: "clearline", name: "Clearline", kind: "Generated data demo",
		icon: "/images/brands/clearline.svg",
		summary: "A public health dashboard prototype for browsing sample results by region. All results in the demo are fictional.",
		technology: "Next.js · TypeScript · Bun", areas: ["web", "demos", "source"],
		links: [{ label: "View demo", href: "https://clearline-eight-ebon.vercel.app/" }, source("clearline")]
	},
	{
		id: "docs-digest", name: "AI Docs Digest", kind: "Developer tool",
		icon: "/images/brands/docs-digest.webp",
		summary: "Arrange documentation in sections, preview the combined Markdown, then copy or download the result.",
		technology: "JavaScript · Markdown", areas: ["web", "tools", "source"],
		links: [{ label: "Try it", href: "https://ai-docs-digest.vercel.app/" }, source("ai-docs-digest")]
	},
	{
		id: "docmagic", name: "DocMagic", kind: "Document conversion",
		icon: "/images/brands/docmagic.webp",
		summary: "Paste text, convert it into Markdown, check the preview and export either Markdown or HTML.",
		technology: "TypeScript · Markdown · HTML", areas: ["web", "tools", "ai", "source"],
		links: [{ label: "Try it", href: "https://doc-magic.vercel.app/" }, source("doc-magic")]
	},
	{
		id: "prompt-perfector", name: "AI Prompt Perfector", kind: "Browser tool",
		icon: "/images/brands/prompt-perfector.webp",
		summary: "Rewrite a prompt, choose an output format and save it to a personal prompt library. The tool uses your own API key.",
		technology: "JavaScript · OpenAI · JSON · Markdown", areas: ["ai", "web", "tools", "source"],
		links: [{ label: "Open tool", href: "https://spragginsdesigns.github.io/AI-Prompt-Perfector/" }, source("AI-Prompt-Perfector")]
	},
	{
		id: "perplexity-cli", name: "Perplexity CLI", kind: "Terminal tool",
		icon: { brand: "perplexity" },
		summary: "Ask a question from the command line and read the formatted Markdown response without leaving the terminal.",
		technology: "Python · Markdown · Perplexity API", areas: ["tools", "ai", "source"],
		links: [source("perplexity-cli-tool")]
	},
	{
		id: "treemapmd", name: "TreeMapMD", kind: "Desktop utility",
		icon: "/images/brands/treemapmd.webp",
		summary: "Choose a folder, leave out directories you don’t want to share and preview the file tree as Markdown before exporting.",
		technology: "Rust · Markdown", areas: ["tools", "source"],
		links: [source("treemap_md")]
	},
	{
		id: "spotlistmd", name: "SpotlistMD", kind: "Desktop utility",
		icon: "/images/brands/spotlistmd.webp",
		summary: "I made a desktop app to export Spotify playlists to Markdown, including track names, artists and albums.",
		technology: "Python · Tkinter · Spotify", areas: ["source"],
		links: [source("SpotlistMD")]
	},
	{
		id: "item-icons", name: "Item icons for 1Password", kind: "Community resource",
		icon: { brand: "1password" },
		aliases: ["1Password icons"],
		summary: "I published an unofficial set of 26 matching, AI-generated icons for 1Password items and developer secrets. The PNGs are public domain.",
		technology: "PNG · CC0", areas: ["tools"],
		links: [{ label: "Browse the icons", href: "https://github.com/spragginsdesigns/item-icons-for-1password" }]
	},
	{
		id: "bluffstuff", name: "BluffStuff", kind: "Community site",
		icon: "/images/brands/bluffstuff.webp",
		summary: "I built a calendar for Woodward Bluffs residents to find events, RSVP and send ideas to the activities committee.",
		technology: "TypeScript · Events · RSVP", areas: ["web", "source"],
		links: [site("https://bluffstuff.vercel.app/"), source("bluffstuff")]
	}
];

export function isWorkArea(value: unknown): value is WorkArea {
	return typeof value === "string" && Object.hasOwn(workAreas, value);
}

export const searchLimit = 80;

export function workUrl(area: WorkArea, query: string) {
	const params = new URLSearchParams();
	if (area !== "all") params.set("area", area);
	if (query.trim()) params.set("q", query.trim());
	return params.size ? "/work?" + params.toString() : "/work";
}

function words(value: string) {
	return value.toLowerCase().replace(/next\.js/g, "nextjs")
		.replace(/open[ -]source/g, "public code").match(/[a-z0-9]+\+*/g) ?? [];
}

const index = workIndex.map(entry => {
	const text = [entry.id, entry.name, entry.kind, entry.summary, entry.technology, entry.story?.label, ...(entry.aliases ?? []), ...entry.links.map(link => link.label),
		...entry.areas.map(area => area === "ai" ? "automation" : workAreas[area])].join(" ");
	const terms = new Set<string>(words(text));
	for (const part of words(entry.name.replace(/([a-z])([A-Z])/g, "$1 $2"))) terms.add(part);
	terms.add(words(entry.name).join(""));
	if (terms.has("swiftui") || terms.has("iphone")) terms.add("ios");
	if (terms.has("swiftui")) terms.add("swift");
	if (terms.has("javascript")) terms.add("js");
	if (terms.has("typescript")) terms.add("ts");
	if (terms.has("postgresql")) terms.add("postgres");
	if (terms.has("nextjs")) terms.add("react");
	return { entry, terms: Array.from(terms) };
});

// Only project names are specific enough to answer directly. Technology and
// category keywords still go through the guide's normal evidence search.
export function namedWork(question: string) {
	const text = " " + words(question).join(" ") + " ";
	return workIndex.find(entry => {
		if (entry.image || ["c2", "tty7", "tab-sweep", "two-cities", "gievs"].includes(entry.id)) return false;
		const names = [entry.name, entry.id];
		if (entry.id === "filesteward") names.push("File Steward");
		return names.some(name => text.includes(" " + words(name).join(" ") + " "));
	});
}

export function filterWork(area: WorkArea, query: string): WorkEntry[] {
	const wanted = words(query.slice(0, searchLimit));
	if (query.trim() && !wanted.length) return [];
	return index.filter(({ entry, terms }) =>
		(area === "all" || entry.areas.includes(area)) &&
		wanted.every(word => terms.some(term => term.startsWith(word)))
	).map(({ entry }) => entry);
}
