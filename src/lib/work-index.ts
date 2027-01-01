import { projectIcons, projects, scout, type ProjectId } from "./projects";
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
	id: ProjectId;
	name: string;
	kind: string;
	icon: (typeof projectIcons)[ProjectId];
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

export const c2Gallery = {
	image: projects.c2.image,
	story: { label: "View C2 gallery", href: projects.c2.href }
};

// Public links only. Keep the featured projects in homepage order.
const entries: Omit<WorkEntry, "icon">[] = [
	{
		id: "linecrush", name: "LineCrush", kind: "Co-founder & engineer",
		aliases: ["billing", "search", "real-time delivery", "fleet", "sports research", "swipe cards", "native apps", "Android", "iPhone", "iPad", "C2", "App Store", "Google Play", "Clerk", "PostgreSQL", "WebSockets"],
		summary: "Jay Raynor and I built LineCrush because Jay believed in the “vibes meta.” He thought what players said and how they felt going into a game mattered more than their stats.",
		technology: "Next.js · Python · SwiftUI · Kotlin · AI", areas: ["web", "mobile", "ai"],
		image: "/images/work/linecrush-web-live.webp",
		story: { label: "Why my SQL fix never ran", href: "/work/linecrush#account-linking" },
		links: [study(projects.linecrush.href), site("https://www.linecrush.com"), ...stores(projects.linecrush)]
	},
	{
		id: "c2", name: "C2 and the engineering fleet", kind: "AI-native command & control center",
		aliases: ["engineering fleet", "command and control center", "release checks", "Claude Code", "Codex"],
		summary: "I built C2 to replace Linear at LineCrush and connected it to my fleet of coding agents. We can assign dozens of jobs at once. Each agent follows my workflow step by step and uses /prove-it to show the fix works in the product.",
		technology: "Python · TypeScript · PostgreSQL · AI agents", areas: ["ai", "tools", "web"],
		...c2Gallery,
		links: [study("/work/linecrush#c2"), { label: "Follow a release", href: walkthroughs + "/linecrush-agent-fleet" }]
	},
	{
		id: "sureword", name: "SureWord", kind: "Personal product",
		aliases: ["Apple Watch", "iPhone", "iPad", "Mac", "Android", "daily devotional", "verse notes", "accessibility", "TalkBack", "screen reader", "PostgreSQL", "Wear OS", "App Store", "Google Play", "Stripe"],
		summary: "I built SureWord because even the best AI models aren't Christians. I designed SureWord AI to speak and act as a Christian saved by Jesus Christ. With memory on, it can remember what you share and what you've been studying so it gets to know you and your walk with God.",
		technology: "SwiftUI · React Native · Kotlin · Next.js · AI SDK · pgvector", areas: ["web", "mobile", "ai"],
		image: "/images/work/sureword-study.webp",
		story: { label: "Replay a refund reversal", href: "/work/sureword#membership" },
		links: [study(projects.sureword.href), site("https://sureword.app"), ...stores(projects.sureword)]
	},
	{
		id: "gunmetal-orbit", name: GUNMETAL_ORBIT.name, kind: "Commercial game",
		aliases: ["iPhone", "iPad", "mining roguelite"],
		summary: `I wanted a game for my Steam Deck that kept me asking, “Do I mine one more asteroid or head back with the ore I've got?” I shipped it on Steam in ${STATS.firstGameToSteamDays} days.`,
		technology: "Godot · GDScript · Steamworks", areas: ["games", "mobile"],
		image: projects.gunmetal.image,
		story: { label: "How 27 broken scripts got through", href: "/work/game-development#export-testing" },
		links: [study("/work/game-development"), { label: "Gameplay", href: "/games" }, { label: "Steam", href: GUNMETAL_ORBIT.steamUrl }, { label: "App Store", href: GUNMETAL_ORBIT.appStoreUrl }]
	},
	{
		id: "scout", name: "LineCrush Scout", kind: "Browser extension",
		summary: "I built the first Chrome version so you could highlight a player's name and check their stats without leaving the article. It's listed as ContextPro Scout.",
		technology: "Chrome · Firefox", areas: ["web"],
		links: [{ label: "How it works", href: scout.site }, { label: "Chrome", href: scout.chrome }, { label: "Firefox", href: scout.firefox }]
	},
	{
		id: "tab-sweep", name: projects.tabs.name, kind: "Chrome extension",
		aliases: ["automatic cleanup", "rename"],
		summary: "I'd close every tab Claude and Codex opened, but the saved groups kept piling up in Chrome. I built Tab Sweep to clear them in one click.",
		technology: "JavaScript · Chrome extensions", areas: ["tools", "source"],
		links: [{ label: "Add to Chrome", href: projects.tabs.storeUrl }, study(projects.tabs.href), { label: "Source", href: projects.tabs.sourceUrl }]
	},
	{
		id: "filesteward", name: "FileSteward AI", kind: "Android early access",
		aliases: ["file manager", "FileSteward", "File Steward"],
		summary: "I built FileSteward so AI could organize the photos, downloads and other files on my Android phone. I can review the names and folders it suggests before anything moves.",
		technology: "Kotlin · Jetpack Compose · Room · OCR", areas: ["mobile", "ai"],
		links: [{ label: "Android build", href: "https://filesteward-ai.vercel.app/" }, study("/work/independent#filesteward"), { label: "Review tests", href: walkthroughs + "/filesteward-file-review" }]
	},
	{
		id: "two-cities", name: projects.cities.name, kind: "Client site",
		summary: "The shop owner needed to update his own parts catalog and build gallery. I built him an editor that checks the live site so he knows when customers can see the changes.",
		technology: "Next.js · Cloudflare Workers · D1", areas: ["client", "web"],
		links: [site("https://twocitiesoffroad.com/"), study(projects.cities.href)]
	},
	{
		id: "savealife", name: "SaveALife CPR", kind: "Client integration",
		aliases: ["Save a Life CPR", "SaveALife"],
		summary: "Two locations can teach the same CPR class on the same day. I rebuilt the Bookeo integration to check the location before adding anyone to a Canadian Red Cross roster.",
		technology: "Python · AWS Lambda · Webhooks", areas: ["client", "ai"],
		links: [{ label: "Follow a booking", href: walkthroughs + "/savealife-registration" }, study("/work/independent#client-delivery")]
	},
	{
		id: "gievs", name: "Gievs", kind: "Team product",
		summary: "When several people shared a sales lead at Gievs, only one got the notification. I fixed it so everyone assigned to the lead hears about it once.",
		technology: "Web applications · Notifications", areas: ["web"],
		links: [site("https://gievs.com/"), study(projects.gievs.href)]
	},
	{
		id: "uncaged", name: "Uncaged", kind: "Upstream contributions",
		aliases: ["OpenRouter", "DeepSeek", "Windows Explorer", "profiles"],
		summary: "I fixed a slash command that dropped my question and a restart bug that turned blank Agent tabs into terminals. All five of my Uncaged pull requests merged.",
		technology: "Rust · Terminal", areas: ["tools", "source", "ai"],
		links: [{ label: "Pull requests", href: "/work/independent#uncaged" }, { label: "Model display fix", href: "https://github.com/getuncaged/uncaged/pull/192/files" }]
	},
	{
		id: "tty7", name: "tty7", kind: "Upstream contributions",
		aliases: ["Kimi Code", "relative file links", "terminal input", "update checks"],
		summary: "I love terminals and wanted to give back to an open source project I use on Windows and Mac. I added a shortcut to tty7 that jumps to the coding agent that's been waiting on me the longest.",
		technology: "Rust · Terminal", areas: ["tools", "source"],
		links: [{ label: "Pull requests", href: "/work/independent#tty7" }, { label: "Relative path fix", href: "https://github.com/l0ng-ai/tty7/pull/1361/files" }]
	},
	{
		id: "portfolio-guide", name: "Ask about Austin", kind: "Portfolio guide",
		aliases: ["tour", "compare"],
		summary: "I wanted you to be able to ask what I've built for Android and go straight to the projects. That's why I added a guide to my portfolio.",
		technology: "TypeScript · AI · OpenRouter · WebMCP", areas: ["ai", "web", "source"],
		links: [{ label: "Take a tour", href: "/#tour=linecrush,mobile,c2,contact" }, { label: "Browser tools", href: "/engineering/ai-agents#webmcp" }, source("spraggins-portfolio")]
	},
	{
		id: "react-steam-deck", name: "react-steam-deck", kind: "npm package",
		summary: "I wanted people to see how a game looks on a Steam Deck. I drew the device in SVG and made the screen a React component so you can put a live demo inside it.",
		technology: "React · TypeScript · SVG", areas: ["tools", "web", "games", "source"],
		links: [{ label: "npm", href: "https://www.npmjs.com/package/react-steam-deck" }, source("react-steam-deck")]
	},
	{
		id: "perplexity-mcp", name: "Perplexity MCP server", kind: "Developer tool",
		aliases: ["Model Context Protocol"],
		summary: "I built my MCP server in January 2025, before Perplexity released its own. I wanted my coding assistant to search the web without me copying answers between chats.",
		technology: "TypeScript · MCP", areas: ["tools", "ai", "source"],
		links: [source("perplexity-mcp-server")]
	},
	{
		id: "neon-mcp", name: "Neon Postgres MCP server", kind: "Developer tool",
		aliases: ["inspect tables", "column types"],
		summary: "I built my own Neon MCP server so my AI assistant could check the actual column names before writing SQL. Every result tells me which database it came from.",
		technology: "PostgreSQL · JavaScript · MCP", areas: ["tools", "ai", "source"],
		links: [source("neon-pg-mcp-server")]
	},
	{
		id: "formup", name: "FormUp", kind: "Team management",
		aliases: ["assessment", "players"],
		summary: "I built FormUp for a friend and his youth soccer team so the coaches could track each kid's progress and share the roster with parents.",
		technology: "Next.js · Convex · TypeScript", areas: ["web", "source"],
		links: [site("https://soccer-team-management-umber.vercel.app/"), source("soccer-team-management")]
	},
	{
		id: "sideline", name: "Sideline", kind: "PayPal sandbox demo",
		summary: "After you apply a credit, how much does a family still owe the team? I directed this PayPal sandbox demo with a fictional team to help a volunteer treasurer answer that question.",
		technology: "TypeScript · PayPal · Webhooks", areas: ["ai", "web", "demos", "source"],
		links: [{ label: "Watch demo", href: "https://www.youtube.com/watch?v=fvb8oSl9lVQ" }, source("sideline")]
	},
	{
		id: "cut-loose", name: "Cut Loose", kind: "Solo game jam",
		summary: "Could one move carry a whole chase game? I directed this four-day Unreal game jam project around a blade you can use to cut a path ahead or drop the floor behind you.",
		technology: "Unreal Engine · C++ · Windows", areas: ["games", "demos"],
		links: [{ label: "itch.io", href: "https://spragginsdesigns.itch.io/cut-loose" }, study("/work/game-development#cut-loose")]
	},
	{
		id: "seven-days", name: "Seven Days", kind: "Quest competition build",
		aliases: ["XR simulator", "hand tracking"],
		summary: "I wanted you to experience the seven days of creation in Genesis with your own hands. I built a VR garden for Quest where each day starts with a gesture.",
		technology: "Godot · OpenXR · Meta Quest", areas: ["games"],
		links: [study("/work/game-development#seven-days")]
	},
	{
		id: "glovr", name: "GLOVR", kind: "Studio preview",
		summary: "LED gloving tricks happen fast. Jay Raynor built GLOVR so you can slow them down in VR and follow along. The desktop preview uses simulated hands.",
		technology: "Godot · OpenXR · Hand tracking", areas: ["games", "demos"],
		links: [{ label: "Studio preview", href: STUDIO.glovr.url }, { label: "Watch demo", href: STUDIO.glovr.video }]
	},
	{
		id: "litrpg", name: "LitRPG: Choice Adventure", kind: "LineCrush team release",
		aliases: ["LitRPG", "Choice Adventure"],
		summary: "Jay wanted to take our narrated adventures beyond the browser. Our team built an iPhone game where you can listen to the story and say what you want to do next.",
		technology: "iOS · SwiftUI · Voice", areas: ["games", "mobile"],
		links: [{ label: "App Store", href: "https://apps.apple.com/app/id6822390514" }, { label: "Team work", href: "/work/linecrush#integrations" }]
	},
	{
		id: "ghostcount", name: "Ghostcount", kind: "Historical replay",
		summary: "I wanted to know how early we could spot a balance the assets didn't cover. When I replayed a past incident, the gap showed up almost 40 hours before anyone flagged it.",
		technology: "Rust · JavaScript · NEAR", areas: ["demos", "source"],
		links: [{ label: "Open replay", href: "https://spragginsdesigns.github.io/ghostcount/" }, source("ghostcount")]
	},
	{
		id: "proof-market", name: "Proof Market", kind: "Testnet demo",
		summary: "I built this demo to see if two coding agents could follow the same README and get the same result. A scripted dispute shows what happens when they disagree.",
		technology: "NEAR testnet · JavaScript", areas: ["demos", "ai", "source"],
		links: [{ label: "Open demo", href: "https://spragginsdesigns.github.io/proof-market/" }, source("proof-market")]
	},
	{
		id: "jury-swarm", name: "Jury Swarm", kind: "Testnet demo",
		summary: "I wanted to see where AI judges disagreed on the same hackathon entries. The board lets you replay their reviews and compare rankings.",
		technology: "NEAR testnet · AI evaluation", areas: ["ai", "demos"],
		links: [{ label: "Verdict board", href: "https://spragginsdesigns.github.io/jury-swarm/" }]
	},
	{
		id: "constrong", name: "Constrong", kind: "Client site",
		summary: "People hiring a concrete contractor want to see a job like theirs. Jay and I built a gallery so customers could browse past work and get in touch about their own project.",
		technology: "Next.js · Tailwind CSS", areas: ["web", "client", "source"],
		links: [site("https://constrong.vercel.app/"), source("constrong")]
	},
	{
		id: "gelateria", name: "Gelateria Del Centro", kind: "Client site",
		summary: "I wanted people searching for gelato in Fresno to find Gelateria Del Centro on their phones. I built the site's mobile layout and worked on how it showed up in search.",
		technology: "React · JavaScript · CSS", areas: ["web", "client"],
		links: [study("/work/independent#client-delivery")]
	},
	{
		id: "hoe-ink", name: "H.O.E INK", kind: "Studio website",
		summary: "I built the henna studio's site so you could pick a service and have a booking email ready to send without figuring out what to write.",
		technology: "Web design · Booking inquiries", areas: ["web", "client"],
		links: [site("https://hoeink.vercel.app/")]
	},
	{
		id: "study-buddy", name: "Study Buddy", kind: "AI tutor",
		aliases: ["AI Tutor"],
		summary: "Getting the answer doesn't mean you know how to solve the next problem. I built Study Buddy to ask smaller questions and let the student work it out.",
		technology: "TypeScript · Next.js · OpenAI", areas: ["web", "ai", "source"],
		links: [source("ai-tutor-webapp"), { label: "Sign in", href: "https://ai-tutor-webapp.vercel.app/" }]
	},
	{
		id: "clearline", name: "Clearline", kind: "Generated data demo",
		summary: "I wanted people to be able to check what turned up in drug samples in their area, even on a basic phone. I built this dashboard prototype with fictional results.",
		technology: "Next.js · TypeScript · Bun", areas: ["web", "demos", "source"],
		links: [{ label: "View demo", href: "https://clearline-eight-ebon.vercel.app/" }, source("clearline")]
	},
	{
		id: "docs-digest", name: "AI Docs Digest", kind: "Developer tool",
		summary: "I built AI Docs Digest so I could give a custom GPT one organized Markdown file when the documentation I needed was spread across several pages.",
		technology: "JavaScript · Markdown", areas: ["web", "tools", "source"],
		links: [{ label: "Try it", href: "https://ai-docs-digest.vercel.app/" }, source("ai-docs-digest")]
	},
	{
		id: "docmagic", name: "DocMagic", kind: "Document conversion",
		summary: "I wanted to format a document once and use it in Markdown or HTML. I built DocMagic so I could paste in the text and check the result before exporting it.",
		technology: "TypeScript · Markdown · HTML", areas: ["web", "tools", "ai", "source"],
		links: [{ label: "Try it", href: "https://doc-magic.vercel.app/" }, source("doc-magic")]
	},
	{
		id: "prompt-perfector", name: "AI Prompt Perfector", kind: "Browser tool",
		summary: "I didn't want to rewrite the same instructions every time I needed an answer in a specific format. I built a prompt library so I could save what worked.",
		technology: "JavaScript · OpenAI · JSON · Markdown", areas: ["ai", "web", "tools", "source"],
		links: [{ label: "Open tool", href: "https://spragginsdesigns.github.io/AI-Prompt-Perfector/" }, source("AI-Prompt-Perfector")]
	},
	{
		id: "perplexity-cli", name: "Perplexity CLI", kind: "Terminal tool",
		summary: "I built this so I could ask Perplexity a question while I was coding and read the formatted answer without leaving my terminal.",
		technology: "Python · Markdown · Perplexity API", areas: ["tools", "ai", "source"],
		links: [source("perplexity-cli-tool")]
	},
	{
		id: "treemapmd", name: "TreeMapMD", kind: "Desktop utility",
		summary: "Sometimes I want to show someone how a project is organized without sharing every folder name. I built TreeMapMD so I can leave folders out and preview what I'm sending.",
		technology: "Rust · Markdown", areas: ["tools", "source"],
		links: [source("treemap_md")]
	},
	{
		id: "spotlistmd", name: "SpotlistMD", kind: "Desktop utility",
		summary: "I wanted a copy of my Spotify playlists I could read outside Spotify. I made a desktop app that saves the song titles, artists and albums in Markdown.",
		technology: "Python · Tkinter · Spotify", areas: ["source"],
		links: [source("SpotlistMD")]
	},
	{
		id: "item-icons", name: "Item icons for 1Password", kind: "Community resource",
		aliases: ["1Password icons"],
		summary: "I wanted to tell my saved items apart at a glance, including API keys and database logins. I published 26 matching AI-generated icons as a free, unofficial set for 1Password.",
		technology: "PNG · CC0", areas: ["tools"],
		links: [{ label: "Browse the icons", href: "https://github.com/spragginsdesigns/item-icons-for-1password" }]
	},
	{
		id: "bluffstuff", name: "BluffStuff", kind: "Community site",
		summary: "I built BluffStuff so Woodward Bluffs residents could see what's coming up, RSVP and tell the activities committee what they'd like to do next.",
		technology: "TypeScript · Events · RSVP", areas: ["web", "source"],
		links: [site("https://bluffstuff.vercel.app/"), source("bluffstuff")]
	},
	{
		id: "security-lab", name: "Security Lab", kind: "Personal lab",
		aliases: ["pentesting", "pentester"],
		summary: "I practice penetration testing because I'm curious about how things break. I've collected a lot of Hak5 gear, and testing my own devices helps me write more secure software.",
		technology: "Hardware · Linux · Windows", areas: ["tools"],
		links: [study("/work/independent#security-lab")]
	},
	{
		id: "job-hunter", name: "Job Hunter AI", kind: "Private dashboard",
		aliases: ["job hunting", "applications", "follow-ups"],
		summary: "I wanted an AI-native job search where I could track everything in one place. I built Job Hunter AI so I can see who I talked to, where we left off and what I need to prep for the next interview.",
		technology: "Next.js · Bun · PostgreSQL · AI", areas: ["ai", "web"],
		links: [study("/work/independent#dashboard")]
	},
	{
		id: "investing-os", name: "Investing OS", kind: "Personal workflow",
		summary: "I wanted to stick to an investing plan without rethinking it every month. I wrote down my rules and made a simple routine for logging contributions and reviewing them.",
		technology: "Markdown · Checklists", areas: ["tools"],
		links: [study("/work/independent#investing-os")]
	},
	{
		id: "pc-manager", name: "PC Manager", kind: "Windows utility",
		summary: "I built PC Manager to help me install new hardware, find junk files and figure out what's wrong with my PC. When I keep doing the same fix, I turn it into a PowerShell script.",
		technology: "Windows · PowerShell · Automation", areas: ["tools", "ai"],
		links: [study("/work/independent#pc-manager")]
	},
	{
		id: "macbook-manager", name: "MacBook Manager", kind: "macOS utility",
		aliases: ["Mac"],
		summary: "I built MacBook Manager so I could check what's eating up storage and which developer tools are installed. I use that inventory to troubleshoot my Mac and write scripts for repeat tasks.",
		technology: "macOS · Swift · Terminal", areas: ["tools"],
		links: [study("/work/independent#macbook-manager")]
	}
];

export const workIndex: WorkEntry[] = entries.map(entry => ({ ...entry, icon: projectIcons[entry.id] }));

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
		if (entry.image || ["c2", "uncaged", "tty7", "tab-sweep", "two-cities", "gievs"].includes(entry.id)) return false;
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
