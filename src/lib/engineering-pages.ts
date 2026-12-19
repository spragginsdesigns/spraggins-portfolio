/** Public service and engineering pages. Product claims link back to published evidence. */
export type EvidenceLink = { label: string; href: string };
export type EngineeringPage = {
	path: string;
	kind: "service" | "engineering";
	label: string;
	updated?: string;
	title: string;
	description: string;
	intro: string;
	image: string;
	imageAlt: string;
	scope: string[];
	sections: { id: string; title: string; paragraphs: string[]; links: EvidenceLink[] }[];
	checkTitle: string;
	checks: string[];
	contact: string;
	related: string[];
};

export const SITE_URL = "https://www.spragginsdesigns.xyz";
const walkthroughs = "https://github.com/spragginsdesigns/spragginsdesigns/tree/Spraggins-Designs/engineering";

export const engineeringPages: EngineeringPage[] = [
	{
		path: "/services/ai-agent-development", kind: "service", label: "AI agent development",
		title: "AI agents that can finish useful work.",
		description: "AI agent development by Austin Spraggins in Fresno. Engineering workflows, grounded answers, MCP integrations and production evidence from LineCrush and SureWord.",
		intro: "I build AI features and agents around a job someone needs done. That can be finding an answer in your own material, connecting a model to a tool, or carrying engineering work through a release. The useful part is being able to check what happened afterward.",
		image: "/images/work/c2-sunburst-26.webp", imageAlt: "Illustration of the LineCrush engineering fleet",
		scope: ["Agents for a defined business workflow", "Source-grounded search and Q&A", "MCP and browser tool integrations", "Evaluations and release verification"],
		sections: [
			{ id: "delivery", title: "Engineering work with a result you can inspect", paragraphs: ["I built LineCrush's Claude Code and Codex fleet and C2, the tracker my co-founder Jay and I use to follow the work. The fleet takes work through investigation, implementation, product verification, review and release. I designed it to sustain and improve itself, so routine work rarely needs human intervention.", "The public walkthrough follows a change into a shipped iOS release. That is the level of evidence I want behind an agent demo: the original problem, what changed and where someone can see the result. The production implementation stays private."], links: [{ label: "LineCrush fleet and C2 case study", href: "/work/linecrush#c2" }, { label: "Public issue-to-release walkthrough", href: `${walkthroughs}/linecrush-agent-fleet` }] },
			{ id: "grounding", title: "Give the model a bounded job", paragraphs: ["In SureWord, the model explains a Bible passage while the server supplies the stored verse text. That keeps an exact quotation tied to a known reference. The reader can open the verse in its chapter and decide whether the explanation makes sense.", "For a new project, I would start with the material the answer is allowed to use, the tools it needs and the actions that require your approval. Those choices affect both the user experience and how we test it."], links: [{ label: "SureWord Scripture retrieval", href: "/work/sureword#grounding" }] },
			{ id: "tools", title: "Connect to the workflow people already use", paragraphs: ["I've published MCP servers for Neon Postgres and Perplexity, and built LineCrush's hosted ChatGPT integration and browser tools. A tool should describe what it accepts, return a useful result and give the caller enough context to handle a failure.", "You can start with a read-only assistant, then add actions when there is a clear reason to do so. A small workflow with real examples is enough to work out whether an agent is helping."], links: [{ label: "Public Neon MCP server", href: "https://github.com/spragginsdesigns/neon-pg-mcp-server" }, { label: "Public Perplexity MCP server", href: "https://github.com/spragginsdesigns/perplexity-mcp-server" }] }
		],
		checkTitle: "What I would prove before expanding an agent",
		checks: ["It finishes a representative task with a result the user can verify.", "Missing sources or failed tools produce a useful explanation.", "The same evaluation examples can be run after a model or prompt change."],
		contact: "Tell me what the agent needs to do, which systems it can use and how you check the work today.",
		related: ["/engineering/ai-agents", "/services/api-integration", "/services/custom-software"]
	},
	{
		path: "/services/mobile-app-development", updated: "2026-12-19", kind: "service", label: "Mobile app development",
		title: "Mobile apps, from the first screen to store release.",
		description: "iOS and Android app development in Fresno by Austin Spraggins. SwiftUI, Kotlin, React Native, shared backends, subscriptions and App Store and Google Play releases.",
		intro: "I build mobile experiences and the backend they depend on. My work includes native SwiftUI and Kotlin apps at LineCrush, and my own SureWord apps across Android, iPhone, iPad and Mac, with Apple Watch and Wear OS companions. A release has to work for someone opening it for the first time.",
		image: "/images/work/linecrush-research.webp", imageAlt: "LineCrush research interface in its released iPhone app",
		scope: ["SwiftUI iPhone, iPad and Mac apps", "Kotlin and Jetpack Compose Android apps", "Expo and React Native development", "Account, billing and store release integration"],
		sections: [
			{ id: "native", title: "Choose the client around the product", paragraphs: ["I started LineCrush's SwiftUI and Kotlin apps from scratch and wrote their first month. The iOS work included swipeable research cards and charts. On Android I built the typed API client, native sign-in, guest entry and swipe deck.", "The fleet I designed has written most of their feature code since that first month. I own releases and store review for both. Those are separate responsibilities, and both affect whether a feature reaches users."], links: [{ label: "LineCrush native app work", href: "/work/linecrush#native-apps" }, { label: "LineCrush on Google Play", href: "https://play.google.com/store/apps/details?id=com.linecrush.android" }] },
			{ id: "shared-backend", title: "Keep account state consistent across devices", paragraphs: ["I built SureWord's web app and backend, its Expo and React Native Android client and its SwiftUI Apple apps. They share Scripture, chat, notes and study context, while the reader and navigation fit each device.", "Its subscriptions come through Stripe, Apple and Google Play. A refund reversal or a delayed billing event has to leave the app showing the correct current membership. The public membership walkthrough includes runnable examples of those cases."], links: [{ label: "SureWord release and reliability case study", href: "/work/sureword#delivery" }, { label: "Runnable membership examples", href: `${walkthroughs}/sureword-membership` }] },
			{ id: "first-launch", title: "Test the account with nothing in it", paragraphs: ["During LineCrush App Review, a new user with no history reached an error that the demo account hadn't exposed. I traced the review requests, reproduced it with an empty account and fixed the empty state.", "That experience changed the release check. Fresh accounts, interrupted requests, keyboard behavior and readable text belong alongside the main feature. If you already have an app, the first step can be reproducing the journey where users get stuck."], links: [{ label: "Read the release story", href: "/work/linecrush#native-apps" }, { label: "SureWord accessibility examples", href: "/work/sureword#notes-accessibility" }] }
		],
		checkTitle: "A useful first mobile milestone",
		checks: ["One complete journey on the intended phone, including a fresh account.", "The app and backend agree about saved data and access.", "A signed build can reach the correct store testing track."],
		contact: "Tell me who will use the app, what they need to do and whether a backend or existing app is already in place.",
		related: ["/engineering/mobile", "/services/api-integration", "/services/custom-software"]
	},
	{
		path: "/services/custom-software", kind: "service", label: "Custom software development",
		title: "Software for the work your business actually does.",
		description: "Custom software development in Fresno: internal tools, customer accounts, booking workflows and subscription products. See Austin Spraggins's shipped engineering work.",
		intro: "I build software around a real workflow, including the parts that happen after someone submits the form. My work ranges from course registration and editable catalogs to subscription products used on the web and mobile.",
		image: "/images/work/linecrush-web-live.webp", imageAlt: "The live LineCrush web application",
		scope: ["Internal tools and customer portals", "Registration and workflow automation", "Subscription web applications", "Existing product improvements and fixes"],
		sections: [
			{ id: "workflow", title: "Start with the handoff that keeps breaking", paragraphs: ["For SaveALife CPR, a portal change broke an existing booking-to-registration flow. I rebuilt the integration in AWS Lambda to verify a booking, find the course, update registration and report the result.", "A workflow like that has more than a success path. The wrong booking needs to be rejected, a missing course needs a useful result and the operator needs to know what happened. The published walkthrough explains the work without exposing client credentials or private records."], links: [{ label: "Client work case study", href: "/work/independent#client-delivery" }, { label: "Registration engineering walkthrough", href: `${walkthroughs}/savealife-registration` }] },
			{ id: "product", title: "Build the account and billing behavior with the feature", paragraphs: ["I started the LineCrush web codebase and built account access, Stripe subscriptions and scheduled reports as the product became a paid sports research service. Jay and I built out the business together.", "A customer-facing feature often crosses several systems. A plan change needs to reach the screen showing access. A report needs to complete after the browser closes. Those are product requirements to settle alongside the interface."], links: [{ label: "LineCrush founding and platform work", href: "/work/linecrush#ownership" }, { label: "Platform engineering examples", href: "/work/linecrush#platform" }] },
			{ id: "scope", title: "Choose the smallest complete piece of work", paragraphs: ["Two Cities Off Road needed a site with a product catalog, fabrication gallery and content its owner could edit. That is a different project from a brochure site and a different project again from a mobile app.", "For your project, the starting point is who uses it, what they must finish and what you already have. We can use one complete workflow to work out the screens, integrations and maintenance involved. Custom work is quoted separately from the small business website package."], links: [{ label: "Two Cities Off Road", href: "https://twocitiesoffroad.com/" }, { label: "Small business website package", href: "/local-websites" }] }
		],
		checkTitle: "What defines a complete workflow",
		checks: ["The user can finish the task and return to the saved result.", "Invalid input and downstream failures have a clear outcome.", "The person operating the system can tell what needs attention."],
		contact: "Describe the work, who does it today and where the current process loses time or information.",
		related: ["/services/web-development", "/services/api-integration", "/engineering/infrastructure"]
	},
	{
		path: "/services/web-development", kind: "service", label: "Web development",
		title: "Websites and web apps people can use.",
		description: "Web development in Fresno by Austin Spraggins. Next.js and React websites, editable catalogs, customer workflows, accessibility and measured performance work.",
		intro: "I build sites that explain what you do and web applications that help people do the work. That includes a clear mobile contact path for a local business, an owner-editable catalog or an application with accounts and billing.",
		image: "/images/work/linecrush-web-live.webp", imageAlt: "LineCrush's web research experience with cards and statistics",
		scope: ["Next.js and React applications", "Business websites and editable content", "Accounts, forms and billing", "Performance and accessibility improvements"],
		sections: [
			{ id: "business", title: "Put the customer's next step on the page", paragraphs: ["My client work includes Two Cities Off Road's catalog and fabrication gallery, Gelateria Del Centro's Fresno web application and Constrong's contractor site with Jay. The websites support different decisions: browse a product, inspect past work or make contact.", "The right starting point is the action a visitor needs to take. Pages, navigation and forms should make that action understandable on a phone. A content editor matters when the owner needs to keep the information current."], links: [{ label: "Client websites and workflows", href: "/work/independent" }, { label: "Two Cities Off Road", href: "https://twocitiesoffroad.com/" }] },
			{ id: "performance", title: "Find what the browser is spending time on", paragraphs: ["When LineCrush's Picks interface felt sluggish, I profiled it in DevTools. Hundreds of elements were paying for the same blur effect. I reduced GPU compositing layers from 360 to 80 and moved code only needed after interaction out of the initial load.", "I also reduced an example player headshot from about 238 KB to 3 KB. These are specific changes from that product, rather than a promised score for every site. A performance project starts by measuring the page and device that are causing trouble."], links: [{ label: "Published performance work", href: "/work/linecrush#platform" }] },
			{ id: "fit", title: "Match the build to the job", paragraphs: ["A small business site can focus on services, examples, hours and contact. A web application may need permissions, saved records, subscriptions or integrations. Those are different scopes and should have different estimates.", "Spraggins Designs has a fixed small business website package, with its current price and hosting terms on the offer page. Custom applications are quoted separately. If you are comparing those options, the Fresno guide walks through what changes the scope."], links: [{ label: "Fresno website project guide", href: "/fresno-web-design" }, { label: "Current website package and terms", href: "/local-websites" }] }
		],
		checkTitle: "What to check before a website goes live",
		checks: ["The main customer journey works at a narrow phone width.", "Forms preserve useful feedback when a submission fails.", "Page titles, descriptions, links and business facts match the visible content."],
		contact: "Send the current site or a description of what you need visitors to do. Include any account, catalog or integration requirements.",
		related: ["/fresno-web-design", "/services/custom-software", "/engineering/infrastructure"]
	},
	{
		path: "/services/api-integration", kind: "service", label: "API integration",
		title: "Connect your systems without losing the result.",
		description: "API integration and backend development in Fresno. Booking automation, Stripe and app-store membership, shared mobile backends and MCP tools by Austin Spraggins.",
		intro: "An API connection is useful when the business can trust what happened on the other side. I work on the request, the stored result and the screen or workflow that depends on it, including failures and events arriving late.",
		image: "/images/work/sureword-sunburst-26.webp", imageAlt: "SureWord product illustration",
		scope: ["Business system and booking integrations", "Stripe, Apple and Google Play membership", "Typed APIs for web and mobile clients", "MCP tools and background processing"],
		sections: [
			{ id: "registration", title: "Turn a booking into a completed registration", paragraphs: ["For SaveALife CPR, I rebuilt a booking integration after the destination portal changed. The AWS Lambda workflow verifies the booking, looks up the course, updates registration and reports the outcome.", "I verified the production login and read-only course lookup and checked rejection of invalid bookings. The public engineering write-up separates those checks from a full production registration, so the evidence says exactly what was exercised."], links: [{ label: "SaveALife registration walkthrough", href: `${walkthroughs}/savealife-registration` }, { label: "Client integration experience", href: "/work/independent" }] },
			{ id: "events", title: "Make late billing events leave the right membership", paragraphs: ["SureWord has a free plan and optional Pro across web and the stores. I built its shared entitlement behavior for Stripe, Apple and Google Play. A refund reversal must restore access for the current transaction without letting an older event overwrite a newer state.", "The public membership examples cover transaction ordering and a consistent membership snapshot. This is the kind of integration behavior worth testing before a customer discovers it through an access problem."], links: [{ label: "Run the membership examples", href: `${walkthroughs}/sureword-membership` }, { label: "SureWord delivery case study", href: "/work/sureword#delivery" }] },
			{ id: "clients", title: "Give every caller a clear contract", paragraphs: ["I built shared backends for mobile and web clients, public MCP servers and LineCrush's hosted ChatGPT integration. A browser, a phone and an agent need different interfaces, but each needs a clear result and enough context to handle an error.", "For a new connection, we can map who owns each record, which service is authoritative and how to recover if a request is repeated or interrupted. That helps define the implementation before work begins."], links: [{ label: "LineCrush integration work", href: "/work/linecrush#integrations" }, { label: "Neon MCP server source", href: "https://github.com/spragginsdesigns/neon-pg-mcp-server" }] }
		],
		checkTitle: "Integration cases to agree on first",
		checks: ["The request succeeds but the caller loses the response.", "The same event is delivered twice or an older event arrives late.", "The destination is unavailable and an operator needs to recover the work."],
		contact: "Name the systems you need connected, what should move between them and which part of the workflow currently needs manual work.",
		related: ["/services/custom-software", "/services/ai-agent-development", "/engineering/infrastructure"]
	},
	{
		path: "/fresno-web-design", kind: "service", label: "Fresno web design guide",
		title: "What does your Fresno business need from a website?",
		description: "A practical Fresno web design guide from Austin Spraggins: compare a business website, editable catalog and custom web app, with real local work and clear next steps.",
		intro: "I'm Austin Spraggins, a software engineer based in Fresno. Before choosing pages or a framework, work out what a customer needs to do and who will keep the information current. That determines whether you need a small site, an editable catalog or a custom application.",
		image: "/images/work/walters-associates-preview.webp", imageAlt: "A Spraggins Designs sample website for a Fresno law office",
		scope: ["A service business that needs calls and inquiries", "A catalog or gallery the owner can update", "A booking or customer account workflow", "An existing site that needs a specific repair"],
		sections: [
			{ id: "small-site", title: "When a small business website is enough", paragraphs: ["If customers need your services, hours, past work and a way to contact you, keep that journey simple. Someone on a phone should be able to check that you do the work they need and reach you without searching through several pages.", "The Spraggins Designs website package has a defined build price, monthly hosting terms and an intake form on its own page. Start there for the current offer. This guide is for deciding whether that scope fits your business."], links: [{ label: "Website package, pricing and intake", href: "/local-websites" }] },
			{ id: "editable", title: "When the owner needs to change the content", paragraphs: ["A gallery or catalog brings a different requirement: someone needs to keep it current. Two Cities Off Road is a live example of my work with a product catalog, fabrication gallery and owner-editable content.", "Before building an editor, list what actually changes. Products, photos and opening hours may need different controls. Decide who can publish a change and what a visitor should see if a photo or product is missing."], links: [{ label: "Two Cities Off Road live site", href: "https://twocitiesoffroad.com/" }, { label: "Client work case study", href: "/work/independent" }] },
			{ id: "application", title: "When a website becomes an application", paragraphs: ["Class registration, saved customer records or a subscription are workflows that continue after a page is viewed. My SaveALife CPR work connects bookings to course registration. My LineCrush work includes account access, billing and scheduled reports.", "If that is closer to your project, bring a description of one complete customer journey. We can identify the records, integrations and failure cases involved. Custom software is quoted separately from the small website package, so the scope needs to be clear first."], links: [{ label: "Custom software development", href: "/services/custom-software" }, { label: "Booking integration example", href: `${walkthroughs}/savealife-registration` }] }
		],
		checkTitle: "Bring these details to a website conversation",
		checks: ["Your current domain, business listing and examples of the work you want to show.", "The action a visitor should finish: contact, browse, book, buy or sign in.", "The information your team changes and any existing system it must connect to."],
		contact: "Send your business name and current site, if you have one. Tell me what a customer should be able to do when the project is finished.",
		related: ["/services/web-development", "/services/custom-software", "/services/api-integration"]
	},
	{
		path: "/engineering/ai-agents", updated: "2026-12-19", kind: "engineering", label: "AI engineering",
		title: "From an agent run to evidence of a shipped result.",
		description: "Austin Spraggins's AI engineering examples: the LineCrush fleet and C2, source-grounded Scripture responses in SureWord, and public MCP server code.",
		intro: "I use AI in two places: inside the products people use and inside the engineering process that ships them. In both cases, I want to follow an output back to something I can check. These examples link to shipped work and public code.",
		image: "/images/work/c2-sunburst-26.webp", imageAlt: "Illustration representing the LineCrush AI engineering fleet",
		scope: ["Delivery evidence", "Source-grounded output", "Explicit tool contracts", "Repeatable evaluation cases"],
		sections: [
			{ id: "fleet", title: "LineCrush: follow an issue into a release", paragraphs: ["I built the self-sustaining, self-improving Claude Code and Codex fleet used at LineCrush. I also built C2 and moved roughly 19,000 historical issues from Linear while active work continued. Jay and I oversee the fleet together.", "The public engineering walkthrough follows agent work into LineCrush iOS 2.9.0. Its purpose is to connect an issue to the change and the released behavior. It demonstrates the delivery pattern while keeping the production system's internal implementation private."], links: [{ label: "Public fleet walkthrough", href: `${walkthroughs}/linecrush-agent-fleet` }, { label: "Fleet and C2 case study", href: "/work/linecrush#c2" }, { label: "Published delivery essay", href: "/blog/2026-08-08-no-humans-in-the-merge-loop" }] },
			{ id: "scripture", title: "SureWord: separate explanation from exact quotation", paragraphs: ["SureWord is an AI Bible study companion built around a reader's daily walk with God. It uses reading, questions and saved context for continuity. An explanation can be personal while the quoted Scripture still needs to be exact.", "I replaced a separate model review with reference lookup inside the streamed answer. The model emits a reference; the server inserts the stored verse. Search combines semantic and keyword matches, and the keyword path can still return passages when vector search fails."], links: [{ label: "Scripture retrieval case study", href: "/work/sureword#grounding" }, { label: "SureWord study app", href: "https://sureword.app" }] },
			{
				id: "mcp", title: "Public MCP code you can inspect",
				paragraphs: [
					"I wanted to ask about a database without pasting table definitions into every conversation. I published an MCP server for Neon Postgres that gives an assistant a way to list tables, inspect columns and run a query.",
					"The Perplexity server is a smaller example. It gives the assistant a way to search the web. At LineCrush I also built the hosted ChatGPT integration for public sports research."
				],
				links: [{ label: "Neon Postgres MCP source", href: "https://github.com/spragginsdesigns/neon-pg-mcp-server" }, { label: "Perplexity MCP source", href: "https://github.com/spragginsdesigns/perplexity-mcp-server" }, { label: "LineCrush integrations", href: "/work/linecrush#integrations" }]
			},
			{
				id: "webmcp", title: "What a browser agent can do on this page",
				paragraphs: [
					"Suppose you want to know whether I’ve shipped anything in SwiftUI. A browser agent can ask this page for the related projects, then open the SureWord case study. The first call returns links. The second moves the page to the example you asked for.",
					"This site publishes 35 WebMCP examples for compatible browsers. My favorite part is what can stay in the tab. You can compare a role’s requirements with my public work without sending the job description to my server.",
					"The same idea fits very different products. SureWord can look up a verse in context without opening anyone’s private notes. The games site can find patch notes about controller support. LineCrush can return a public schedule."
				],
				links: [
					{ label: "Portfolio examples", href: "https://www.spragginsdesigns.xyz/webmcp-examples.json" },
					{ label: "SureWord examples", href: "https://sureword.app/webmcp-examples.json" },
					{ label: "Game examples", href: "https://games.linecrush.com/webmcp-examples.json" },
					{ label: "LineCrush examples", href: "https://www.linecrush.com/webmcp-examples.json" }
				]
			}
		],
		checkTitle: "Questions to ask of an AI engineering demo",
		checks: ["Can you trace the claimed outcome to a release, stored result or source?", "Which text is generated, which facts are retrieved and how can the reader tell?", "Can the same examples reveal a regression after the system changes?"],
		contact: "If you're evaluating me for a role or project, tell me which part you want to go deeper on. The linked case studies give the public evidence.",
		related: ["/services/ai-agent-development", "/engineering/infrastructure", "/engineering/mobile"]
	},
	{
		path: "/engineering/mobile", updated: "2026-12-19", kind: "engineering", label: "Mobile engineering",
		title: "Mobile engineering includes what happens after launch.",
		description: "Mobile engineering examples from LineCrush and SureWord: SwiftUI, Kotlin, React Native, fresh-account failures, accessible notes and subscription event ordering.",
		intro: "The shipped app is the place to judge the work. These examples cover the client, the shared backend and the release process, with store links and a runnable membership walkthrough where the code can be public.",
		image: "/images/work/sureword-reader.webp", imageAlt: "SureWord Bible reader in its iPhone app",
		scope: ["Native and cross-platform clients", "Fresh-account behavior", "State across devices", "Store delivery and billing"],
		sections: [
			{ id: "ownership", title: "Two products, different ownership stories", paragraphs: ["I started LineCrush's SwiftUI iOS app and Kotlin and Jetpack Compose Android app from scratch in June 2026. I wrote their first month and took them through store release. The fleet I designed has written most feature code since then; I own the releases and store review.", "SureWord's apps are my own build. Its Android client uses Expo and React Native, while the iPhone, iPad and Mac clients use SwiftUI. They share the Next.js backend for study, notes and account state. The watch companions let readers dictate a thought and keep it attached to the verse they were reading."], links: [{ label: "LineCrush native work", href: "/work/linecrush#native-apps" }, { label: "SureWord cross-platform delivery", href: "/work/sureword#delivery" }] },
			{ id: "state", title: "Protect the reader's work while requests finish", paragraphs: ["In SureWord, a late AI response could overwrite a newer note edit. I changed the editor so the reader could keep writing while the response was in progress. I also made line breaks and formatting survive across editors.", "The published release checks include recovery of a saved AI edit after closing and reopening a note, a narrow web layout with doubled text and Android at twice the system text size. Those are bounded checks. They describe the cases exercised rather than claiming accessibility has no remaining edge cases."], links: [{ label: "Notes and accessibility case study", href: "/work/sureword#notes-accessibility" }, { label: "SureWord on the App Store", href: "https://apps.apple.com/us/app/sureword-ai-bible-study-guide/id6820260211" }] },
			{ id: "membership", title: "A renewal must leave every screen on the same plan", paragraphs: ["I built SureWord's shared entitlement behavior across Stripe, Apple and Google Play. An Apple refund reversal restores access for the latest transaction; an older transaction arriving late must not replace the current plan.", "On Google Play I made the plan and usage allowance read the same membership snapshot after renewal. The public walkthrough includes runnable refund and membership examples. It gives reviewers something more concrete than a list of payment providers."], links: [{ label: "Try the refund replay", href: "/work/sureword#membership" }, { label: "Runnable SureWord membership examples", href: `${walkthroughs}/sureword-membership` }, { label: "SureWord on Google Play", href: "https://play.google.com/store/apps/details?id=com.spragginsdesigns.sureword" }] }
		],
		checkTitle: "A release review beyond the main screen",
		checks: ["Open the app as a new user with no saved data.", "Edit content while an earlier request is still finishing.", "Check account access after an out-of-order billing event."],
		contact: "Tell me whether you need a new app, a release owner or help tracing a problem across the client and backend.",
		related: ["/services/mobile-app-development", "/services/api-integration", "/engineering/infrastructure"]
	},
	{
		path: "/engineering/infrastructure", kind: "engineering", label: "Infrastructure engineering",
		title: "A production change needs proof from the running system.",
		description: "Infrastructure engineering examples from Austin Spraggins: account migration, measured database traffic reductions, tested restores and background work at LineCrush.",
		intro: "Infrastructure work becomes concrete when a customer keeps their account, a scheduled refresh finishes or a restore produces the files you needed. These are examples from the published LineCrush case study, with the limits of each check kept visible.",
		image: "/images/work/linecrush-sunburst-26.webp", imageAlt: "LineCrush platform illustration",
		scope: ["Live migrations", "Measured performance changes", "Recovery verification", "Background jobs and integrations"],
		sections: [
			{ id: "migration", title: "Keep identity stable through an account migration", paragraphs: ["I moved LineCrush from Auth0 to Clerk while the product was live. Existing account identifiers had to stay stable so saved data and subscriptions could still resolve to the right owner.", "The work included a compatibility layer for existing endpoints, a rehearsed import, result checks and native client updates for the new sessions. The useful outcome was continuity for existing users. Changing the login screen alone would not have established that."], links: [{ label: "Published account migration story", href: "/work/linecrush#platform" }] },
			{ id: "measurement", title: "Measure a bounded replay, then watch production", paragraphs: ["A November 2026 outbound traffic alert led to a production audit. We traced traffic to individual workloads and compared a database writer change against the existing one. On a bounded replay of 12 players, it sent about 36% fewer bytes to PostgreSQL with matching stored results.", "After deployment, we watched a scheduled production refresh complete. The 36% result belongs to that replay. It is useful evidence for the change, but it is not a promise about every workload or the full service bill."], links: [{ label: "Production operations case study", href: "/work/linecrush#production" }] },
			{ id: "restore", title: "A backup is useful when you can restore it", paragraphs: ["I built off-host backups and checked recovery. An October 2026 restore recovered six selected production artifacts byte for byte. A restored Git checkout passed its integrity check and preserved six commits that had never been pushed.", "A later audit found a backup could produce a snapshot without passing verification. We fixed the recovery behavior, verified a new encrypted snapshot and compared restored sample configuration and schema files with the originals. That describes tested samples, rather than claiming a full disaster recovery rehearsal."], links: [{ label: "Restore evidence and limitations", href: "/work/linecrush#production" }, { label: "Background integration work", href: "/work/linecrush#integrations" }] }
		],
		checkTitle: "What I want a production change to answer",
		checks: ["What did the baseline measure, and how comparable is the new run?", "Which user data or stored result establishes that behavior stayed correct?", "What recovery path was exercised, and what remains untested?"],
		contact: "Describe the service, the symptom and the evidence you have so far. A reproducible failure or a measured baseline is a useful place to begin.",
		related: ["/services/custom-software", "/services/api-integration", "/engineering/ai-agents"]
	}
];

export function getEngineeringPage(path: string) {
	return engineeringPages.find(page => page.path === path);
}

export function engineeringJsonLd(page: EngineeringPage) {
	const url = SITE_URL + page.path;
	const author = { "@type": "Person", name: "Austin Spraggins", url: SITE_URL };
	return {
		"@context": "https://schema.org",
		"@graph": [
			{
				"@type": page.kind === "service" ? "WebPage" : "Article",
				"@id": `${url}#page`, url, name: page.title, headline: page.title,
				description: page.description, image: SITE_URL + page.image, author,
				inLanguage: "en-US", datePublished: "2026-12-12", dateModified: page.updated ?? "2026-12-12",
				...(page.kind === "service" ? { mainEntity: { "@id": `${url}#service` } } : { mainEntityOfPage: url }),
				citation: Array.from(new Set(page.sections.flatMap(section => section.links.map(link => link.href.startsWith("/") ? SITE_URL + link.href : link.href))))
			},
			...(page.kind === "service" ? [{
				"@type": "Service", "@id": `${url}#service`, name: page.label,
				serviceType: page.label, description: page.description, url,
				provider: { "@type": "ProfessionalService", name: "Spraggins Designs", url: SITE_URL + "/local-websites", founder: author, address: { "@type": "PostalAddress", addressLocality: "Fresno", addressRegion: "CA", addressCountry: "US" } }
			}] : []),
			{
				"@type": "BreadcrumbList", itemListElement: [
					{ "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
					{ "@type": "ListItem", position: 2, name: page.label, item: url }
				]
			}
		]
	};
}
