import { FMT, GUNMETAL_ORBIT, STATS } from "./stats";
import { projects, scout } from "./projects";

export const caseStudySlugs = ["linecrush", "sureword", "game-development", "independent"] as const;
export type CaseStudySlug = (typeof caseStudySlugs)[number];

type StudyLink = { label: string; href: string; badgeProduct?: string };
type StudyImage = { src: string; alt: string; caption: string; shape: "portrait" | "landscape" | "storeScreenshot" | "phone"; label?: string };
type StudyMetric = { label: string; value: string };

type CaseStudySection = {
	id: string;
	label: string;
	title: string;
	paragraphs: string[];
	media?: StudyImage[];
	introLength?: number;
	featured?: string;
	steps?: string[];
	metrics?: StudyMetric[];
	metricNote?: string;
	proof?: StudyLink[];
};

type CaseStudy = {
	name: string;
	title: string;
	intro: string;
	description: string;
	role: string;
	result: string;
	period: string;
	published: string;
	updated?: string;
	cover: string;
	stack: string[];
	links: StudyLink[];
	timeline: { date: string; event: string }[];
	sections: CaseStudySection[];
};

const publicEngineering = "https://github.com/spragginsdesigns/spragginsdesigns/tree/Spraggins-Designs/engineering";
const lineCrushWeb = { label: "LineCrush web app", href: "https://www.linecrush.com" };
const lineCrushApple = { label: "LineCrush on the App Store", href: projects.linecrush.appStoreUrl };
const lineCrushPlay = { label: "LineCrush on Google Play", href: projects.linecrush.playStoreUrl };
const lineCrushChangelog = { label: "Mobile release history", href: "https://www.linecrush.com/changelog" };
const sureWordWeb = { label: "SureWord web app", href: "https://sureword.app" };
const sureWordApple = { label: "SureWord on the App Store", href: projects.sureword.appStoreUrl };
const sureWordPlay = { label: "SureWord on Google Play", href: projects.sureword.playStoreUrl };
const steam = { label: "Gunmetal Orbit on Steam", href: GUNMETAL_ORBIT.steamUrl };
const orbitApple = { label: "Gunmetal Orbit for iPhone and iPad", href: GUNMETAL_ORBIT.appStoreUrl };
const cutLoose = { label: "Cut Loose on itch.io", href: "https://spragginsdesigns.itch.io/cut-loose" };
const twoCities = { label: "Two Cities Off Road", href: "https://twocitiesoffroad.com/" };
const github = { label: "Austin's GitHub", href: "https://github.com/spragginsdesigns" };

export const caseStudies: Record<CaseStudySlug, CaseStudy> = {
	linecrush: {
		name: "LineCrush",
		title: "LineCrush: product engineering from slow queries to app stores.",
		intro: "My co-founder Jay Raynor believed in the “vibes meta.” Going into a game, he cared more about what a player was saying and how they were feeling than what their stats showed. That’s why we built LineCrush together. I started the Next.js and Python codebase, built the first player search and profiles, and later started both native apps.",
		description: "How Austin Spraggins fixed slow search and duplicate Stripe customers at LineCrush, built its job queue and real-time delivery, and shipped both native apps.",
		role: "Co-founder. Senior Software Engineer, then CTO",
		result: "Operating subscription business · Web, iOS and Android",
		period: "April 2024 to December 2026",
		published: "2026-11-17",
		updated: "2026-12-27",
		cover: "/images/work/linecrush-sunburst-26.webp",
		stack: ["Next.js", "TypeScript", "Python", "PostgreSQL", "Redis", "SwiftUI", "Kotlin", "Claude Code", "Codex"],
		links: [{ ...lineCrushWeb, label: "Web app" }, { ...lineCrushApple, badgeProduct: "LineCrush" }, { ...lineCrushPlay, badgeProduct: "LineCrush" }],
		timeline: [
			{ date: "April 2024", event: "Joined as Senior Software Engineer." },
			{ date: "May 2024", event: "Started the athlete research codebase and built the first search, profiles and summaries." },
			{ date: "October 2024", event: "Became CTO and stayed hands-on." },
			{ date: "Fall 2024", event: "Launched the research product after building account access, subscriptions and scheduled reports." },
			{ date: "2025", event: "Built out reports, live research and integrations with Jay. We adopted the LineCrush name in October." },
			{ date: "June 2026", event: "Started the SwiftUI and Kotlin apps and the engineering agent fleet." },
			{ date: "Fall 2026", event: "Shipped both apps, published a ChatGPT integration and moved engineering work into C2." },
			{ date: "December 2026", event: "The team and fleet continued shipping both apps, including local game times on Android and more ways to compare available lines on iOS." }
		],
		sections: [
			{
				id: "slow-search", label: "Slow search", title: "A join that rescanned the players table",
				paragraphs: [
					"I traced a slow search to a join that rescanned the players table for every result.",
					"I moved the enrichment out of SQL and into two batched lookups. Running locally against the production database, one search went from 1.6 seconds to 0.7."
				],
				metrics: [
					{ label: "One search before", value: "1.6 s" },
					{ label: "Same search after", value: "0.7 s" }
				]
			},
			{
				id: "stripe-customers", label: "Stripe customers", title: "One person, more than one Stripe customer",
				paragraphs: [
					"I found duplicate Stripe customers coming from separate checkout paths. Each one could create a customer before the user row had a saved customer ID.",
					"I routed all six checkout paths through one resolver. It locks the user row while it decides, checks any saved customer first, and uses an idempotency key to make retries safer."
				]
			},
			{
				id: "job-queue", label: "Job queue", title: "Retry the failed post without rerunning the model",
				paragraphs: [
					"Slow bot analysis was tying up the Discord bot. I moved it onto a PostgreSQL queue with leases, idempotency keys and a saved-response state. If the Discord post fails, the worker retries the post with the answer it already has.",
					"After rollout I found a difference in how replies were delivered. I fixed it, and the follow-up passed all 39 database assertions across seven scenarios.",
					"I also fixed a race between two generation jobs with a partial unique index and one transaction. When a second service repeated the work the next day, I added per-item cooldowns and a retry limit."
				]
			},
			{
				id: "platform", label: "Real-time & migration", title: "Live updates, and a sign-in migration on a running product",
				paragraphs: [
					"I started the Next.js and TypeScript web app and the Python backend. I built the real-time delivery on PostgreSQL LISTEN/NOTIFY, which carries research updates to the web app over WebSockets and to Telegram and Discord. A listener that is down misses the event, so web clients also refetch. My work also covered data ingestion, search, reports, PostgreSQL, caching, and background jobs.",
					"Early on, I wired billing updates into the cached account views so a plan change would show up across the site.",
					"One of my hardest infrastructure changes was moving a live product from Auth0 to Clerk. I kept existing account IDs so saved data and subscriptions could still resolve to their owners, and the import failed closed on duplicate emails. I built a compatibility layer for existing endpoints, rehearsed the import, checked the results, and updated the native clients to work with the new sessions.",
					"I added health monitoring for scheduled jobs and automated backend deploys. When Picks felt sluggish, I profiled it in DevTools and found hundreds of elements paying for the same blur effect. In a local profile I cut GPU compositing layers from 360 to 80. I also got an example player headshot from about 238 KB down to 3 KB, and moved code people only needed after interacting off the initial load. On March 16, 2026, Vercel recorded a desktop production Real Experience Score of 100."
				]
			},
			{
				id: "account-linking", label: "Debugging", title: "The SQL worked. The app never got to it.",
				paragraphs: [
					"I changed the SQL that carried information over when two accounts merged. It worked when it was run by hand on test rows, so it shipped. People still couldn’t link their Discord accounts.",
					"The sign-in handler was trying to put the same Discord ID on two accounts at once. PostgreSQL rejected that write before it got to the part I’d fixed.",
					"I put the merge in one transaction and changed the order so the old account gave up the ID before the other one claimed it. The fix was then checked through the real Discord sign-in, including the linked account. That test should’ve run the first time, so now a sign-in fix needs proof through the real flow."
				]
			},
			{
				id: "native-apps", label: "iOS & Android", title: "I started and shipped both native apps",
				paragraphs: [
					"Jay and I decided to move from a Capacitor wrapper to platform-native apps so we could build the research experience around how people use each phone. I started both native apps from scratch in June 2026. In SwiftUI, I built the swipeable research cards, stats and insights on their reverse faces, and a chart fed by line history. In Kotlin and Jetpack Compose, I built the typed API client, native sign-in and guest entry, and the swipe deck with rewind and cart.",
					"I stayed hands-on after launch. I updated the research cards across web, iOS, and Android so the player's name and matchup stayed visible when a card flipped to its stats. I also moved answer narration on-device in the iOS app.",
					"App Review hit a case the demo account had missed. A fresh user with no history got an error. I traced the review requests, reproduced the failure with an empty account on an iPad simulator, and fixed the empty state. It made the new-account journey part of what a release had to prove.",
					"I shipped Android to Google Play in August 2026 and iOS to the App Store in September. I built release automation for signed test builds, store submissions, and staged rollouts. The fleet I designed wrote most of the apps' later feature code. I handled releases and store review for both."
				],
				media: [
					{ src: "/images/work/linecrush-research.webp", alt: "LineCrush iPhone research card with player data and a chart", caption: "Player research · App Store screenshot", shape: "portrait" },
					{ src: "/images/work/linecrush-native.webp", alt: "A second screen from the released LineCrush mobile app", caption: "LineCrush mobile · App Store screenshot", shape: "portrait" }
				],
				proof: [lineCrushChangelog, lineCrushApple, lineCrushPlay]
			},
			{
				id: "c2", label: "AI fleet & C2", title: "How the fleet keeps shipping",
				paragraphs: [
					"I built the fleet in June 2026 so Jay and I could assign dozens of jobs at once and still have each agent follow my engineering workflow. At the /prove-it step, I want evidence from the product. If a customer reports a bug, can the agent reproduce it, fix it and show that the same steps now work?",
					"I wanted to be able to look at my phone and answer a simple question. Did the change actually reach the person who asked for it? I built C2, our AI-native replacement for Linear, to keep the request, the run, the code change and the release together.",
					"We had about 19,000 issues in Linear and agents were still picking up work. I gave the workers a common way to claim issues and report results before switching the tracker over. That let us move the history without changing issue numbers or stopping active work. We made the switch in 12 days.",
					"The failures taught me the most. Agents started killing each other because a cleanup command matched full command lines, and other agents' prompts were sitting in theirs. I moved the prompt to stdin, and a worker that dies from a signal gets its attempt back.",
					"I also removed a global deploy lock after measuring that jobs waited about 20 minutes for a 4-minute hold.",
					"On November 9 a subscriber asked for first-quarter NFL stats. The team and fleet updated the API and the web, iOS and Android apps. Look for version 2.9.0 in the release history. That’s where you’ll see the passing, rushing and receiving leaders show up in Signals."
				],
				steps: ["Investigate", "Implement", "Verify the product", "Review", "Ship", "Check the release"],
				introLength: 2,
				metrics: [
					{ label: "Completed fleet jobs", value: FMT.fleetCompletedJobs },
					{ label: "Completed jobs with a recorded commit URL", value: FMT.fleetJobsWithCommitLinks },
					{ label: "Admitted jobs completed", value: FMT.fleetCompletion }
				],
				metricNote: `Fleet ledger as of ${FMT.fleetDate}. The fleet averaged ${STATS.fleet.issuesPerDay} new jobs a day over the previous 30 days. Completed means closed in the ledger. A job can be an investigation, a documentation change or an implementation. Multiple jobs can link to the same commit.`,
				proof: [{ label: "Trace an agent fix into a release", href: `${publicEngineering}/linecrush-agent-fleet` }, { ...lineCrushChangelog, label: "LineCrush mobile release history" }, { label: "Published fleet walkthrough", href: "/blog/2026-08-08-no-humans-in-the-merge-loop" }]
			},
			{
				id: "production", label: "Production operations", title: "Measure the problem on the running service",
				paragraphs: [
					"When an outbound traffic alert fired in November 2026, I directed a production audit to find what was driving it and keep sports data current. We traced the traffic to individual workloads, then tested a change to the database writer against the existing one. On a bounded replay of 12 players, it sent about 36% fewer bytes to PostgreSQL with matching stored results. After deploy, we watched a scheduled production refresh complete.",
					"I built off-host backups and tested what I could actually get back. In October 2026 the restore recovered six selected production artifacts that matched byte for byte. A restored Git checkout also passed its integrity check and kept six commits that had never been pushed.",
					"The November audit found that a backup run could produce a snapshot without passing verification. We fixed its recovery behavior, verified a new encrypted snapshot, and restored a sample of configuration and schema files to check against the originals."
				]
			},
			{
				id: "integrations", label: "Integrations", title: "Put research where people already work",
				paragraphs: [
					"I built the first version of Scout for Chrome. If you’re reading an article and want to look up a player, you can highlight the name and pull up the research right there. We added Firefox support too. Both stores still list it under our old name, ContextPro Scout.",
					"In October 2026 I built the hosted ChatGPT MCP integration. It exposes a bounded set of read-only public research tools that return structured results with source context. I also built WebMCP tools for the browser. Jay and I also delivered a paid real-time sports news API with Stripe billing.",
					"Jay wanted to take our narrated adventures out of the browser. Our team used the fleet to build LitRPG: Choice Adventure. On iPhone you can listen to the narrator and say the letter of your choice to decide what happens next."
				],
				proof: [
					{ label: "How Scout works", href: scout.site },
					{ label: "Scout for Chrome", href: scout.chrome },
					{ label: "Scout for Firefox", href: scout.firefox },
					{ label: "LineCrush in ChatGPT", href: "https://chatgpt.com/plugins/plugin_asdk_app_6ad6200f5d308191826093af74536aa2" },
					{ label: "LitRPG for iPhone", href: "https://apps.apple.com/app/id6822390514" }
				]
			},
			{
				id: "product-decisions", label: "Product decisions", title: "Help readers get to the evidence faster",
				paragraphs: [
					"In 2025 I changed how LineCrushBot presented research in a stream. The answer could still be arriving when the summary appeared, so I let the answer finish before showing the summary. Jay refined the summary itself. We were working on the same reader experience from two sides.",
					"I found a different problem using the product myself in 2026. I asked about that night's main event and got research for another day. I built a Today card that explained the key point and the main risk in plain language, with sources the reader could open. I also changed the research experience so an open-ended event question got event context and showed what the assistant was checking."
				],
				media: [{ src: "/images/work/linecrush-web-live.webp", alt: "LineCrush's web research deck with a tutorial card between matchup and player statistics", caption: "LineCrush Vibes · Live web app", shape: "landscape" }],
				proof: [
					{ label: "Explore Vibes", href: "https://www.linecrush.com/vibes" },
					{ label: "Try LineCrushBot", href: "https://www.linecrush.com/linecrushbot" }
				]
			},
			{
				id: "sonar", label: "Sonar search & alerts", title: "Follow a story back to its source",
				paragraphs: [
					"My Sonar work covered search and alerts across sports quotes, podcast clips and social posts. The feature brought those sources into one feed so readers could follow a player or topic, open the source and keep the context behind an update.",
					"Readers could set alerts for lineup changes, injuries and other updates they wanted to follow. Search helped them look back through the available history, while alerts helped them keep up with what changed next."
				]
			},
			{
				id: "trading-infrastructure", label: "Trading infrastructure", title: "From paper trading to live execution",
				paragraphs: [
					"I built the first paper-trading engine so we could test order handling against live prices without moving money. I extended it to live execution across multiple venues. A partial fill is still a position, and a lost response can mean an order already went through. I built order tracking and reconciliation around those cases to protect against duplicate orders.",
					"I also built a way to type an order in plain English. The model proposes the order, and a person reviews and approves it before the system submits it."
				]
			},
			{
				id: "ownership", label: "Founding & ownership", title: "From athlete search to a paid research product",
				paragraphs: [
					"I took the Gelateria Del Centro job because I wanted to build software full time. After I built their site, an introduction through that work led to the project that became LineCrush and to meeting Jay Raynor. He brought deep sports research expertise. I started the original Next.js, TypeScript and Python codebase in May 2024.",
					"The first player search, profiles and AI summaries answered a practical question: what's changed about an athlete since the last time you looked? I added source-linked quotes and reports, then built account access, Stripe subscriptions and scheduled processing so people could use it every day.",
					"Jay and I built out the product together. My work included the swipeable Picks experience, matchup and player research, LineCrushBot, and Sonar search and alerts. We connected those surfaces to the data and services behind them so readers could move from a current story to the quote, the matchup and the numbers in context.",
					"In 2025 the LineCrush repository recorded a non-merge commit under my Git identity on 355 of 365 days. That was before the fleet launched. The count measures days with recorded Git activity."
				],
				proof: [{ label: "LineCrush founders and launch video", href: "https://www.linecrush.com/about-us" }, { label: "See Sonar overview", href: "/work/linecrush#sonar" }, { label: "Read the daily work log", href: "/#work-log" }]
			},
			{
				id: "founder-operations", label: "Founder operations", title: "Build tools the business can make decisions with",
				paragraphs: [
					"I built our acquisition dashboard from the reporting integrations through the database and API to the founder view. I wanted us to see how signups and paid outcomes tracked by campaign. A signup with ambiguous attribution stayed ambiguous, and missing reporting stayed unknown. That mattered when we used the numbers to make decisions.",
					"I also worked on Gievs, our website delivery product. The fleet built much of the intake and checkout flow. I fixed a sales notification that reached only one person when multiple callers shared the assignment. The change finds the assigned recipients, removes duplicates, and records delivery failures separately."
				],
				proof: [{ label: "Gievs website", href: "https://gievs.com/" }]
			},
			{
				id: "lessons", label: "What I learned", title: "Build it so the next release is easier to run",
				paragraphs: [
					"LineCrush taught me how to own everything from the first web app to a production service with paying customers. I learned native app development, server operations and release engineering as the company needed them, then turned the repeated parts into checks and tools Jay and I could use again.",
					"I'm proud of the company and products we built together. Today a release can move through a process the team can follow and inspect. I still like getting into the code, tracing a failure and putting the fix in people's hands. Building a company gave me more ways to do that."
				]
			}
		]
	},
	sureword: {
		name: "SureWord",
		title: "A personal devotional for your daily walk with God.",
		intro: "I built SureWord to help you apply God’s Word to what you’re facing today. I designed the AI to answer as a saved believer in Jesus Christ. Your Bible reading, questions and notes shape a daily devotional called Pick Up Your Cross. It gives you a passage, explains why it connects to your life and leaves you with a question to carry into the day.",
		description: "Austin Spraggins built SureWord, an AI Bible study companion that turns your reading, questions and notes into a personal devotional for your daily walk with God.",
		role: "Creator & product engineer",
		result: "Web, Android, iPhone, iPad and Mac with Apple Watch and Wear OS companions",
		period: "July 2024 to present",
		published: "2026-11-17",
		updated: "2026-12-19",
		cover: "/images/work/sureword-sunburst-26.webp",
		stack: ["Next.js", "AI SDK", "PostgreSQL", "pgvector", "Expo", "React Native", "SwiftUI"],
		links: [{ ...sureWordWeb, label: "Web app" }, { ...sureWordApple, badgeProduct: "SureWord" }, { ...sureWordPlay, badgeProduct: "SureWord" }],
		timeline: [
			{ date: "2024 to 2025", event: "Started the web app and prototyped Bible study on mobile." },
			{ date: "August 2026", event: "Built the Expo Android client and began the SwiftUI client." },
			{ date: "October to November 2026", event: "Took the iPhone, iPad, and Mac apps through App Store release and shipped Android on Google Play." },
			{ date: "December 2026", event: "Added Pick Up Your Cross and dictated verse notes to Apple Watch and Wear OS." }
		],
		sections: [
			{
				id: "product", label: "Study experience", title: "Give a reader a place to return to",
				paragraphs: [
					"The first version was a small Bible question-and-answer app. I tried an early Kotlin prototype and a separate Expo experiment before building the store clients. I expanded the product into a place to read a passage, follow a cross-reference, ask about a verse and save what you learned. It now includes an offline KJV reader, highlights, notes, reading plans, word study and audio.",
					"I built the reader and the conversational experience to work together. A citation can open the actual passage in context. A reader can return to their notes or reading plan when they come back, and choose whether their saved context shapes study suggestions and devotionals."
				],
				media: [
					{ src: "/images/work/sureword-study.webp", alt: "SureWord study conversation with Scripture citations", caption: "Study conversation · App Store screenshot", shape: "portrait" },
					{ src: "/images/work/sureword-reader.webp", alt: "SureWord's Bible reading experience on iPhone", caption: "Bible reader · App Store screenshot", shape: "portrait" }
				],
				proof: [sureWordApple]
			},
			{
				id: "grounding", label: "Scripture retrieval", title: "The server supplies the verse text",
				paragraphs: [
					"People often remember the meaning of a passage more clearly than its words. I built Bible search to combine semantic matches and keyword hits. If the vector search fails, the keyword path can still return useful passages.",
					"I replaced a separate model review with Scripture lookup inside the streamed answer. When the model cites a verse, the server inserts the stored Bible text. The model explains the passage, and the reader can open the verse in its chapter."
				],
				steps: ["Find passages by meaning or words", "Resolve the reference", "Stream the stored verse", "Open it in context"]
			},
			{
				id: "memory", label: "Personalization", title: "Carry forward what a reader chooses to share",
				paragraphs: [
					"I added tools for saved context and a server-side preference that controls whether it participates in future study. The server scopes memory reads and changes to the signed-in owner. A reader can see, add, correct or delete memories and turn the feature off.",
					"Study context can include what someone is reading, questions they have been exploring and what they choose to share about their beliefs or circumstances. That lets a devotional or suggested question begin where the reader is in their study."
				],
				proof: [sureWordApple, sureWordPlay]
			},
			{
				id: "notes-accessibility", label: "Notes & accessibility", title: "Keep the work a reader already did",
				paragraphs: [
					"I wanted people to be able to write their own notes while the AI was working. I changed the editor so a late AI response couldn't overwrite a newer edit, and made line breaks and formatting survive across editors. The Android release check recovered a saved AI edit after the note was closed and reopened right away.",
					"I also built text scaling across web and native clients. The release checks covered a 320-pixel-wide web layout with doubled text and Android at twice the system text size. They checked draft text and keyboard focus on web, and selection and formatting in the Apple editors.",
					"One Android widget looked right after sign-out. It said to sign in. TalkBack was still reading the previous account’s verse out loud. Android had reused the widget and the spoken description was still there. I directed the fix so each update replaces both the visible text and what the screen reader announces.",
					"Voice input had a different problem. A long timeout could pick up room noise after someone stopped trying to ask a question. A short one could cut somebody off halfway through. We limited the wait for speech to start, then let the person finish talking."
				],
				proof: [{ label: "Voice and accessibility guide", href: "https://sureword.app/features/bible-app-for-the-blind" }, sureWordApple, sureWordPlay]
			},
			{
				id: "membership", label: "Subscription billing", title: "What if Apple reverses a refund?",
				paragraphs: [
					"A reader paid for Pro, got a refund and then had that refund reversed. SureWord could leave them on the free plan until their next renewal. Just turning Pro back on for every reversal would create the opposite bug. A reversal from last month could undo a valid refund this month.",
					"I made the update depend on which purchase it belonged to and whether there was a newer decision for that purchase. Stripe, Apple and Google Play all feed one membership. The example below starts after verification and shows just the ordering problem."
				],
				proof: [{ label: "Run the membership tests", href: `${publicEngineering}/sureword-membership` }]
			},
			{
				id: "delivery", label: "Release & reliability", title: "From a watch note to the rest of your study",
				paragraphs: [
					"I built the web app and backend in Next.js, the Android app in Expo and React Native, and the iPhone, iPad, and Mac apps in SwiftUI. I took the mobile and Mac apps through store review and release. They share the backend for Scripture, chat, notes, and study context, with navigation and reader controls built for each device.",
					"I traced incomplete chat responses through the stream, persisted answer and tool side effects, then checked combinations of account tiers and study modes. I also changed answer-ready notifications to generic notices so a private study question would stay inside the app.",
					"On Google Play I made the plan and usage allowance read from the same membership snapshot so they agreed after a renewal.",
					"On Android the same build can move through test tracks into production. On Apple I maintained separate build and signing paths for iPhone, iPad and Mac. I kept release notes with the code so we could check what changed against the actual build.",
					"I wanted someone reading Pick Up Your Cross on a watch to be able to save a thought without losing the verse. Each note keeps its original verse, date and ID. If the watch loses its connection and sends the note twice, the phone can tell it’s the same note. Signing out clears the saved reading and pending notes from the watch.",
					"On Apple Watch you can dictate a note, check it and send it to your iPhone. On Wear OS, trying to sync in the background could leave the phone stuck on the opening screen. I turned off background sync on Android in 1.164.2. The note syncs when you open SureWord on your phone.",
					"SureWord has a free plan and optional paid Pro."
				],
				proof: [{ label: "SureWord release journal", href: "https://sureword.app/whats-new" }, { label: "Watch sync fix", href: "https://sureword.app/whats-new/1.164.2" }, sureWordWeb, sureWordApple, sureWordPlay]
			}
		]
	},
	"game-development": {
		name: "Game development",
		title: "From Steam Deck to iPhone.",
		intro: `I designed Gunmetal Orbit around the controller on my Steam Deck. It took ${STATS.firstGameToSteamDays} days to go from the first playable build to a paid Steam release. Then I had to figure out how to fly, mine and fight on a touchscreen without covering up the action.`,
		description: `How Austin Spraggins shipped Gunmetal Orbit on Steam in ${STATS.firstGameToSteamDays} days, brought it to iPhone and iPad and changed how he tests the exported game.`,
		role: "Game developer & release owner",
		result: "Steam and App Store releases, Windows jam build and Quest competition build",
		period: "July to November 2026",
		published: "2026-11-18",
		updated: "2026-12-19",
		cover: "/images/work/games-sunburst-26.webp",
		stack: ["Godot", "GDScript", "Steamworks", "Unreal Engine", "C++", "OpenXR"],
		links: [{ ...steam, badgeProduct: "Gunmetal Orbit" }, { ...orbitApple, badgeProduct: "Gunmetal Orbit" }, { ...cutLoose, badgeProduct: "Cut Loose" }, { label: "LineCrush Games", href: "/games" }],
		timeline: [
			{ date: "July 2026", event: "Started the Godot project, built the first playable mining loop and launched the studio site." },
			{ date: GUNMETAL_ORBIT.releaseDateDisplay, event: "Launched Gunmetal Orbit on Steam for Windows and Linux, including Steam Deck." },
			{ date: "October 2026", event: "Released a signed and notarized macOS build on Steam." },
			{ date: "November 2026", event: "Uploaded the Seven Days Quest competition build and released Cut Loose on itch.io." },
			{ date: GUNMETAL_ORBIT.appStoreRelease, event: "Released Gunmetal Orbit 2.17 on the App Store for iPhone and iPad." }
		],
		sections: [
			{
				id: "gunmetal-orbit", label: "Commercial release", title: "Make mining part of the combat decision",
				paragraphs: [
					"Gunmetal Orbit started with a loop I could play on a Steam Deck: crack asteroids, carry ore, dodge enemies and decide when to bank the haul. I grew that loop into a commercial space roguelite with weapon builds, wave bosses, a station that fights alongside you and controller-first menus.",
					"I owned gameplay direction, the Godot project, playtesting and the Steam release, using AI tools during development. I took the game through Valve's store and build reviews and launched it on September 10, 2026. Steam credits me as developer and LineCrush Games as publisher.",
					"After launch I found a shop bug on my Steam Deck that made two slots unreachable with a controller. I fixed the focus navigation and added a regression test that drives the shop with controller input. I built release checks that run the exported game through mining, combat, banking ore and starting the next round.",
					`I set up Steam Cloud and ${GUNMETAL_ORBIT.steamAchievements} achievements, and built a release pipeline that stages and checks builds before they go live. The changelog records over 100 post-launch Steam-channel version entries.`,
					"The Windows and Linux builds shipped first. I added a signed and notarized build for Apple silicon Macs in October. On iPhone and iPad, you drag to fly and tap three buttons for Dash, Ultimate and Tether. You can still use a gamepad. If you leave the app in the middle of a wave, the game pauses and saves your run."
				],
				media: [{ src: "/images/games/gunmetal-orbit/screenshot-v2-1.jpg", alt: "Gunmetal Orbit boss fight next to the mining station", caption: "Gunmetal Orbit · Released gameplay", shape: "landscape" }],
				proof: [steam, orbitApple, { label: "Public changelog", href: GUNMETAL_ORBIT.changelog }, { label: "Gameplay and screenshots", href: "/games" }]
			},
			{
				id: "export-testing", label: "Release testing", title: "The game launched with 27 broken scripts",
				paragraphs: [
					"On October 12 I shipped version 2.03. Godot finished the export and the game opened. An export plugin had rewritten the scripts, though, and 27 of them failed to parse. The exit code and the log I checked both missed it.",
					"I disabled the plugin and shipped 2.04 that day. Now I check the exported build for script errors and have an automated player run the game from its packaged files. It has to launch, mine, fight, sell ore, level up and make it into the next round."
				],
				proof: [{ label: "October 12 patch notes", href: GUNMETAL_ORBIT.changelog + "#v2.04" }]
			},
			{
				id: "studio", label: "Studio launch", title: "Give the game a home outside the storefront",
				paragraphs: [
					"I launched the LineCrush Games site in July 2026. I built the product pages, support and press materials, and a place to read the manual. I connected the public patch notes to the game's changelog so players could follow fixes and updates after the Steam release.",
					"I also published the React Steam Deck frame used to show game and app previews. It draws the device in SVG and takes the live preview as a React child."
				],
				proof: [
					{ label: "LineCrush Games studio", href: "https://games.linecrush.com/" },
					{ label: "Steam Deck frame package", href: "https://www.npmjs.com/package/react-steam-deck" }
				]
			},
			{
				id: "cut-loose", label: "Epic AI MegaJam", title: "Ship an Unreal prototype people can play",
				paragraphs: [
					"I entered Cut Loose solo and directed the agents that built the Unreal C++ gameplay and stages. I picked one move to build the game around. Aim a cut while time slows, then use what falls or opens up to change your route.",
					"I went from scaffold to a Windows jam release in four days. After 85 tests passed, my first full playthrough found four problems the tests missed. I kept playing the packaged builds and used what I found to decide what needed fixing before submission."
				],
				proof: [cutLoose]
			},
			{
				id: "seven-days", label: "Virtual reality", title: "Design a garden you can tend with your hands",
				paragraphs: [
					"I designed Seven Days as a seated VR experience for Meta Quest 3 and 3S. You use your hands to shape creatures and tend a garden that’s still there when you come back. I wanted someone to be able to replay a creation day without losing the world they’d already made.",
					"I exercised the interaction flow in the XR simulator, checked replay and export, and uploaded a signed build to the private Quest Competition channel."
				]
			}
		]
	},
	independent: {
		name: "Client work & public tools",
		title: "The tools I use and the sites I’ve shipped",
		intro: "I got tired of deleting the tab groups my coding agents left behind, so I made a Chrome extension. I also built an Android file manager, a parts catalog for a fabrication shop and a way to get CPR students onto the right class roster.",
		description: "Austin Spraggins’s Tab Sweep Chrome extension, FileSteward AI for Android, client sites, course registration automation and merged contributions to Uncaged and tty7.",
		role: "Developer and open-source contributor",
		result: "Chrome extension, Android early access, client sites and npm package",
		period: "Late 2023 to January 2027",
		published: "2026-11-18",
		updated: "2027-01-01",
		cover: "/images/work/independent-sunburst-26.webp",
		stack: ["Chrome Extensions", "Kotlin", "Python", "AWS Lambda", "Next.js", "TypeScript", "Rust", "MCP"],
		links: [twoCities, github, { label: "react-steam-deck on npm", href: "https://www.npmjs.com/package/react-steam-deck" }],
		timeline: [
			{ date: "January 1, 2027", event: "Released Tab Sweep 2.2 with a redesigned dashboard and filters for open and closed groups." },
			{ date: "December 31, 2026", event: "Five Uncaged pull requests merged, covering slash commands, menu rendering, Windows folders, model labels and tab restoration." },
			{ date: "December 2026", event: "Released Tab Sweep 2.0 with automatic cleanup, shipped FileSteward 0.19.3 and had two more fixes merged into tty7." },
			{ date: "July to October 2026", event: "Published react-steam-deck on npm, launched Two Cities Off Road and had my first three tty7 contributions merged." },
			{ date: "2025", event: "Rebuilt SaveALife CPR’s course registration integration after the Canadian Red Cross changed its portal." },
			{ date: "2023 to 2024", event: "Worked on Gelateria Del Centro’s Fresno site and built a community site for Woodward Bluffs." }
		],
		sections: [
			{
				id: "tab-sweep", label: "Tab Sweep", title: "Tab Sweep for Chrome", featured: "Version 2.2.0 · Free and open source",
				paragraphs: [
					"Claude and Codex would open a bunch of tabs to test something. I’d close the windows and still have a bookmarks bar full of saved groups. I built Tab Sweep so I could rename the ones I wanted to keep and delete the rest in one click.",
					"You can give it a rule like “delete groups with Codex in the name when they close.” Chrome only lets an extension delete an open group, so Tab Sweep uses Recently closed to bring the group back for a moment and remove it.",
					"Once you enable closed group cleanup, Tab Sweep remembers groups on your device. It works in desktop Chrome on Windows, macOS, Linux and ChromeOS. For older groups missing from Recently closed, reopen them from the Tab groups menu or use the optional Mac or Windows helper.",
					"Version 2.2.0 is a full redesign. Tab Sweep is now a dark dashboard that counts your groups and tabs, and you can filter the list to open or closed groups. Delete only touches the groups you can see. It can also list saved groups that synced from another computer once you let it read Chrome’s saved group files.",
					"Tab Sweep is free and open source. There’s no account or tracking. If you sync tab groups in Chrome, deletions carry over to your other devices."
				],
				media: [
					{ label: "Review", src: "/images/work/tab-sweep-review.jpg", shape: "storeScreenshot", alt: "Two recently closed groups are checked for deletion. The two open groups are unchecked.", caption: "Pick which groups to remove. You can keep the tabs open when you delete a group." },
					{ label: "Rename", src: "/images/work/tab-sweep-rename.jpg", shape: "storeScreenshot", alt: "A Claude Code group is being renamed to Checkout · Release checklist.", caption: "Give an open group a name you’ll recognize when you come back." },
					{ label: "Auto cleanup", src: "/images/work/tab-sweep-automatic.jpg", shape: "storeScreenshot", alt: "An automatic cleanup rule matches groups named Claude, Codex or OpenCode.", caption: "Only groups matching the names in this rule get deleted when they close." }
				],
				proof: [
					{ label: "Add to Chrome", href: projects.tabs.storeUrl },
					{ label: "Source and install guide", href: projects.tabs.sourceUrl },
					{ label: "Release notes and downloads", href: projects.tabs.sourceUrl + "/releases/latest" },
					{ label: "Optional Mac and Windows helper", href: projects.tabs.sourceUrl + "#desktop-helper-for-an-old-backlog" },
					{ label: "Tab Sweep privacy", href: "/privacy/tab-sweep" }
				]
			},
			{
				id: "filesteward", label: "FileSteward AI", title: "FileSteward AI for Android", featured: "Early access · Android 13 and up",
				paragraphs: [
					"I built FileSteward in Kotlin because I wanted AI to organize the photos, downloads and documents on my phone. I can ask it to sort a folder of receipts, review the names and folders it suggests, and approve just the changes I want. It runs on Android 13 and up. You bring your own AI provider key.",
					"What happens if you leave the review open and another app changes a file? I check the whole batch before the first change and each file again right before I write to it. If the third file changes after the first two have moved, you can see what finished and what got skipped.",
					"In 0.19.3, Recheck can find a file that moved or got renamed after the suggestion. If the app can verify it’s the same file, you can approve the change at its new location. Otherwise you can search for the file yourself."
				],
				media: [{ src: "/images/work/filesteward-review.webp", shape: "phone", alt: "FileSteward review showing clearer names for a receipt photo and a utility bill.", caption: "Example rename review in FileSteward AI." }],
				proof: [
					{ label: "Get the Android early access build", href: "https://filesteward-ai.vercel.app/" },
					{ label: "Run the file review tests", href: `${publicEngineering}/filesteward-file-review` },
					{ label: "0.19.3 release notes and checksum", href: "https://github.com/spragginsdesigns/filesteward-ai-releases/releases/tag/v0.19.3" }
				]
			},
			{
				id: "client-delivery", label: "Client work", title: "Two Cities Off Road and SaveALife CPR",
				paragraphs: [
					"I built the fabrication gallery, parts catalog and inquiry form for Two Cities Off Road. The owner can edit products and photos, save a draft and publish it later. The editor checks the version on the public site so he knows when customers can actually see the change.",
					"At SaveALife CPR, a student books a class through Bookeo and the instructor needs that student on the right Canadian Red Cross roster. Two locations can run the same class on the same Saturday. My Python worker on AWS Lambda checks the course, date and location before registering anyone through the Canadian Red Cross REST API. A misspelled name broke a lookup, so I switched to email, the registry’s only unique field.",
					"I rebuilt that integration when the Red Cross changed its portal. I verified the production login and course lookup without changing a roster, and checked that invalid bookings were rejected.",
					"I worked on Gelateria Del Centro's Fresno web application and built the Constrong contractor site with Jay. Constrong paired a responsive project gallery with a contact flow and local search metadata. For H.O.E INK, I built a studio landing page with service information and a booking inquiry that prepares an email."
				],
				media: [{ src: "/images/work/two-cities-live.webp", alt: "Two Cities Off Road homepage showing an off-road buggy and a link to browse fabrication builds", caption: "Two Cities Off Road · Live client site", shape: "landscape" }],
				proof: [
					{ label: "How SaveALife course registration works", href: `${publicEngineering}/savealife-registration` },
					twoCities,
					{ label: "Live content version", href: "https://twocitiesoffroad.com/build.json" },
					{ label: "Constrong site", href: "https://constrong.vercel.app/" },
					{ label: "Constrong source", href: "https://github.com/spragginsdesigns/constrong" },
					{ label: "H.O.E INK site", href: "https://hoeink.vercel.app/" }
				]
			},
			{
				id: "uncaged", label: "Uncaged contributions", title: "Five changes merged into Uncaged",
				paragraphs: [
					"I clicked Themes in the Uncaged terminal on Windows and nothing happened. Workflows and Launch configs did the same thing. All three ran open -R, a macOS command, and threw away the error. I switched them to the file manager action the workspace already used. Then I tried all three again on Windows 11 and checked that Explorer opened the right folder each time.",
					"I’d picked DeepSeek through OpenRouter. The footer showed DeepSeek, but Profiles and Edit Profile both said “auto (cost-efficient).” I pointed the connection at a local test endpoint so I could see which model the app actually requested. It was DeepSeek. Both screens were reading a different setting. I changed them to use the engine’s model and verified they both updated when I switched models with the editor still open.",
					"I could pick a skill from the slash menu, but the model never got the instructions or my question. I changed what the engine sends so it includes the skill, its arguments and the attached references. The same turn now survives a restart.",
					"Restarting also turned my blank Agent tabs into terminals. My first fix could make the opposite mistake when Agent was the default. I used the saved conversation ID to tell the two kinds of tabs apart. I also fixed a rendering bug that let a text field show through a menu.",
					"All five pull requests merged on December 31, 2026, Pacific time."
				],
				proof: [
					{ label: "Merged #191 · Open folders on Windows", href: "https://github.com/getuncaged/uncaged/pull/191" },
					{ label: "Merged #192 · Show the active model in both profile views", href: "https://github.com/getuncaged/uncaged/pull/192" },
					{ label: "Merged #193 · Restore blank Agent tabs", href: "https://github.com/getuncaged/uncaged/pull/193" },
					{ label: "Merged #190 · Keep nested menus visible", href: "https://github.com/getuncaged/uncaged/pull/190" },
					{ label: "Merged #148 · Send slash-command skills to the model", href: "https://github.com/getuncaged/uncaged/pull/148" }
				]
			},
			{
				id: "tty7", label: "tty7 contributions", title: "Five changes merged into tty7",
				paragraphs: [
					"I use tty7, a Rust terminal for coding agents, on Windows and Mac. My MacBook could check for updates while the PC on the same network kept getting a 403. GitHub gives everything behind one router the same 60 anonymous requests an hour, and other tools on my network were using them up within minutes. I changed the updater to use the same GitHub sign-in tty7 already had.",
					"I also fixed a link that went nowhere when an agent printed a path relative to a different folder. The search now runs off the UI thread. My earlier changes added Kimi Code support, fixed input leaking into the next terminal prompt and added a shortcut to jump to the agent that’s been waiting longest.",
					"As of December 19, 2026, five more pull requests are open, including one draft."
				],
				proof: [
					{ label: "Merged #1371 · Update checks", href: "https://github.com/l0ng-ai/tty7/pull/1371" },
					{ label: "Merged #1361 · Relative file links", href: "https://github.com/l0ng-ai/tty7/pull/1361" },
					{ label: "Merged #694 · Kimi Code support", href: "https://github.com/l0ng-ai/tty7/pull/694" },
					{ label: "Merged #877 · Terminal session-exit fix", href: "https://github.com/l0ng-ai/tty7/pull/877" },
					{ label: "Merged #1164 · Jump to the agent waiting longest", href: "https://github.com/l0ng-ai/tty7/pull/1164" },
					{ label: "Open #1163 · Theme catalog", href: "https://github.com/l0ng-ai/tty7/pull/1163" },
					{ label: "Open #1165 · Agent settings", href: "https://github.com/l0ng-ai/tty7/pull/1165" },
					{ label: "Open #1166 · Pane names and title strips", href: "https://github.com/l0ng-ai/tty7/pull/1166" },
					{ label: "Open #1167 · Reply to a waiting agent on mobile", href: "https://github.com/l0ng-ai/tty7/pull/1167" },
					{ label: "Open draft #1174 · Mobile Projects launcher", href: "https://github.com/l0ng-ai/tty7/pull/1174" }
				]
			},
			{
				id: "developer-tools", label: "Developer tools", title: "A React component, two MCP servers and documentation tools",
				paragraphs: [
					"I published react-steam-deck so you can put a running React app inside a Steam Deck illustration. The package has no runtime dependencies and includes a standalone SVG.",
					"I also open-sourced MCP servers for Perplexity search and Neon Postgres. AI Docs Digest lets you put documentation sections in order, preview the combined Markdown and copy or download it. DocMagic is another documentation project I built."
				],
				proof: [
					{ label: "react-steam-deck source", href: "https://github.com/spragginsdesigns/react-steam-deck" },
					{ label: "Try AI Docs Digest", href: "https://ai-docs-digest.vercel.app/" },
					{ label: "Perplexity MCP source", href: "https://github.com/spragginsdesigns/perplexity-mcp-server" },
					{ label: "Neon Postgres MCP source", href: "https://github.com/spragginsdesigns/neon-pg-mcp-server" },
					{ label: "react-steam-deck on npm", href: "https://www.npmjs.com/package/react-steam-deck" },
					{ label: "AI Docs Digest source", href: "https://github.com/spragginsdesigns/ai-docs-digest" },
					{ label: "DocMagic source", href: "https://github.com/spragginsdesigns/doc-magic" }
				]
			},
			{
				id: "dashboard", label: "Job Hunter AI", title: "Keeping a job search dashboard in sync",
				paragraphs: [
					"I built Job Hunter AI to keep my entire search in one place. I can have an agent find a role and track everything from the first conversation through interview prep on the same board. An open reminder can mean work is underway or waiting on a reply. The board keeps that distinction when it syncs, even after someone reopens a completed task.",
					"The Mac and PC can each discover listings the other machine hasn’t seen. A partial import used to make missing listings disappear. Now a listing needs an explicit reason to drop off the board. A background refresh also preserves the version an edit started from, so an older draft can’t silently overwrite a newer change."
				]
			},
			{
				id: "security-lab", label: "Security Lab", title: "What my own devices teach me about security",
				paragraphs: [
					"I practice penetration testing with my own equipment, including a collection of Hak5 devices. I like seeing how Windows, macOS and Linux handle the same piece of hardware.",
					"When I build software, that experience changes the questions I ask. What should the app be allowed to read? What should happen if someone takes that permission away halfway through a task?"
				]
			},
			{
				id: "investing-os", label: "Investing OS", title: "A monthly check on my investing plan",
				paragraphs: [
					"I wanted a way to tell whether I was following the plan I had already made. I wrote down my rules, kept a log of contributions and put the questions I needed to answer each month into a checklist.",
					"I can check whether a contribution went through without reopening the whole question of what to invest in."
				]
			},
			{
				id: "pc-manager", label: "PC Manager", title: "What changed on my Windows PC?",
				paragraphs: [
					"Before I install hardware, I want to know what’s already in the machine. When something breaks, I want to see which drivers or applications changed. PC Manager keeps that inventory and a history of updates.",
					"I also use it to find junk files and write PowerShell scripts for recurring tasks. When I automate an update, I check the installed version afterward so I know what actually changed."
				]
			},
			{
				id: "macbook-manager", label: "MacBook Manager", title: "Checking my Mac before I automate a fix",
				paragraphs: [
					"On my MacBook I wanted a quick way to answer questions like which developer tools are installed and how much storage is left. I wrote a Swift command line tool that checks the machine and saves the results locally.",
					"The inventory is read-only. I use it to diagnose problems and decide what to automate in a separate script."
				]
			},
			{
				id: "experiments", label: "Evaluation & prototypes", title: "FormUp, hackathon demos and historical replays",
				paragraphs: [
					"I built Ghostcount as a retrospective ledger-backing replay with a Rust attestation component and a public dashboard. The committed replay shows a gap almost 40 hours before the identification timestamp in the incident record. That timing comes from a historical replay.",
					"For Jury Swarm, I built a testnet demo that compares AI reviewers and records how they rank hackathon entries. The public demo includes a replay of recorded outputs. I also directed an agent-assisted PayPal sandbox prototype for team treasurers, with recorded receipts and a read-only assistant.",
					"I built FormUp for a friend and his youth soccer team. The coaches needed to track each player's progress and keep families up to date on the roster and schedule. Coaches approve team roles, and players and parents have read-only portals. The Next.js and Convex web app is live, and the repo includes an Expo companion app in development.",
					"I also built an AI tutor that guides students through a problem and Clearline, a public-health dashboard demo built with generated sample data."
				],
				proof: [
					{ label: "Ghostcount replay", href: "https://spragginsdesigns.github.io/ghostcount/" },
					{ label: "Jury Swarm demo", href: "https://spragginsdesigns.github.io/jury-swarm/" },
					{ label: "Sideline source", href: "https://github.com/spragginsdesigns/sideline" },
					{ label: "FormUp source", href: "https://github.com/spragginsdesigns/soccer-team-management" },
					{ label: "FormUp web app", href: "https://soccer-team-management-umber.vercel.app/" },
					{ label: "AI Tutor source", href: "https://github.com/spragginsdesigns/ai-tutor-webapp" },
					{ label: "Clearline source", href: "https://github.com/spragginsdesigns/clearline" }
				]
			},
			{
				id: "earlier-builds", label: "Earlier builds", title: "Community sites, desktop tools and browser experiments",
				paragraphs: [
					"I built BluffStuff for the Woodward Bluffs activities committee. Residents can check the calendar, RSVP to an event and suggest something for the next get-together. I also published TreeMapMD, a Rust desktop tool that exports directory trees as Markdown, and a Windows log viewer that searches large text files with PowerShell.",
					"I experimented with AI as a practical interface in a few smaller apps: SmartShell for Windows command suggestions, Prompt Perfector for prompt editing, and AI Favicon Creator for generating site icons."
				],
				proof: [
					{ label: "Visit BluffStuff", href: "https://bluffstuff.vercel.app/" },
					{ label: "Try Prompt Perfector", href: "https://spragginsdesigns.github.io/AI-Prompt-Perfector/" },
					{ label: "Woodward Bluffs source", href: "https://github.com/spragginsdesigns/bluffstuff" },
					{ label: "TreeMapMD source", href: "https://github.com/spragginsdesigns/treemap_md" },
					{ label: "Windows Log Search source", href: "https://github.com/spragginsdesigns/Log-Search-Tool-Windows" },
					{ label: "SmartShell source", href: "https://github.com/spragginsdesigns/SmartShell" },
					{ label: "Prompt Perfector source", href: "https://github.com/spragginsdesigns/AI-Prompt-Perfector" },
					{ label: "AI Favicon Creator source", href: "https://github.com/spragginsdesigns/AI-Favicon-Creator" }
				]
			}
		]
	}
};

export function isCaseStudySlug(slug: string): slug is CaseStudySlug {
	return caseStudySlugs.some((value) => value === slug);
}
