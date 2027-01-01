import Image from "next/image";
import type { ReactElement } from "react";
import {
	Activity, AppWindow, Bell, BookOpen, BookOpenText, Bot, Braces, BriefcaseBusiness, Bug,
	CalendarCheck, CalendarDays, CalendarPlus, ChartNoAxesCombined, CirclePlay, ClipboardCheck,
	Clock, Cpu, Database, DatabaseZap, DraftingCompass, FileImage, Gamepad2, GitBranch,
	GitPullRequest, Glasses, Globe, Goal, Hand, History, Images, Languages, Layers, LayoutGrid,
	ListChecks, LogIn, MessagesSquare, Mic, MonitorPlay, MousePointerClick, Network,
	PanelTop, Rocket, Route, ScanText, SearchCode, Smartphone, Sparkles, SquareCode,
	SquareTerminal, Users, Webhook, Workflow, Wrench, Zap
} from "lucide-react";
import {
	SiAnthropic, SiApple, SiCss3, SiExpo, SiGithub, SiHtml5, SiItchdotio, SiJetpackcompose, SiMarkdown,
	SiLinux, SiMeta, SiNear, SiNextdotjs, SiOpenai, SiPaypal, SiPerplexity, SiReact,
	SiRubyonrails, SiRust, SiShadcnui, SiSpotify, SiSteam, SiSteamdeck, SiSvg, SiTailwindcss,
	SiUnrealengine, SiVercel, SiVuedotjs, SiWindows
} from "react-icons/si";
import { FaCreativeCommonsZero } from "react-icons/fa6";
import type { WorkArea } from "@/lib/work-index";
import styles from "./WorkMarks.module.css";

// The color marks are local SVGs from Iconify's Logos (CC0) and Simple Icons
// (MCP and Convex, CC0). External SVGs keep gradient IDs isolated per image.
type Mark = string | ReactElement;
const technologies: Record<string, Mark> = {
	"Next.js": <SiNextdotjs />,
	"Next.js 15": <SiNextdotjs />,
	"Node.js": "nodejs",
	"shadcn/ui": <SiShadcnui />,
	Redis: "redis",
	Vercel: <SiVercel />,
	"AI SDK": <SiVercel />,
	Expo: <SiExpo />,
	Codex: "codex",
	Claude: "claude",
	"Claude Code": "claude-code",
	Anthropic: <SiAnthropic />,
	Gemini: "gemini",
	Perplexity: <SiPerplexity color="#8bdbdf" />,
	Docker: "docker",
	"Ubuntu VPS": "ubuntu",
	AWS: "aws",
	"AWS S3": "aws-s3",
	"AWS SES": "aws-ses",
	CloudFront: "aws-cloudfront",
	"Real-time Systems": <Activity color="#69dccc" />,
	Caching: <Zap color="#ffcc77" />,
	"Data Pipelines": <Network color="#9cc5ff" />,
	"CI/CD": <GitBranch color="#80deae" />,
	CTO: <BriefcaseBusiness color="#f6c781" />,
	Architecture: <Layers color="#89cbff" />,
	"Product Strategy": <Goal color="#efa6ac" />,
	"Agent Operations": <Bot color="#c5adff" />,
	"Code Review": <GitPullRequest color="#80deae" />,
	"Web Scraping": <SearchCode color="#89cbff" />,
	ETL: <Workflow color="#69dccc" />,
	NLP: <Languages color="#c5adff" />,
	Automation: <Bot color="#ebba88" />,
	"Cron Jobs": <Clock color="#f6c781" />,
	APIs: <Braces color="#ebd57a" />,
	"REST APIs": <Braces color="#ebd57a" />,
	"Production operations": <Activity color="#69dccc" />,
	SQL: <Database color="#87c5ff" />,
	Vue: <SiVuedotjs color="#42d392" />,
	"Ruby on Rails": <SiRubyonrails color="#ff6868" />,
	"Steam Deck": <SiSteamdeck color="#8bbcff" />,
	Linux: <SiLinux color="#ffda5c" />,
	"Game Development": <Gamepad2 color="#8bbcff" />,
	Agents: <Bot color="#c5adff" />,
	Career: <BriefcaseBusiness color="#f6c781" />,
	Engineering: <SquareCode color="#89cbff" />,
	"Software Engineering": <SquareCode color="#89cbff" />,
	Testing: <ClipboardCheck color="#80deae" />,
	Interviewing: <MessagesSquare color="#92dbcd" />,
	Product: <Goal color="#efa6ac" />,
	Refactoring: <GitBranch color="#80deae" />,
	Startups: <Rocket color="#ffb493" />,
	Workflow: <Workflow color="#69dccc" />,
	Python: "python",
	SwiftUI: "swift",
	Kotlin: "kotlin",
	AI: <Sparkles color="#cbabff" />,
	"React Native": <SiReact color="#68daf9" />,
	pgvector: <DatabaseZap color="#8bceee" />,
	Godot: "godot",
	GDScript: <SquareCode color="#7cc7f4" />,
	Steamworks: <SiSteam color="#9bd9ff" />,
	TypeScript: "typescript",
	PostgreSQL: "postgresql",
	"AI agents": <Bot color="#c5adff" />,
	Chrome: "chrome",
	Firefox: "firefox",
	JavaScript: "javascript",
	"Chrome extensions": "chrome",
	"Chrome Extensions": "chrome",
	"Jetpack Compose": <SiJetpackcompose color="#65dfae" />,
	Room: <Database color="#87dfb7" />,
	OCR: <ScanText color="#a2d5ff" />,
	"Cloudflare Workers": "cloudflare-workers",
	D1: <Database color="#ffad56" />,
	"AWS Lambda": "aws-lambda",
	Webhooks: <Webhook color="#ffa3bd" />,
	"Web applications": <AppWindow color="#8ed4fd" />,
	Notifications: <Bell color="#ffd079" />,
	Rust: <SiRust color="#ffb493" />,
	Terminal: <SquareTerminal color="#a4edb4" />,
	OpenRouter: "openrouter",
	WebMCP: "mcp",
	React: <SiReact color="#68daf9" />,
	SVG: <SiSvg color="#ffbf51" />,
	MCP: "mcp",
	Convex: "convex",
	PayPal: <SiPaypal color="#57b9ff" />,
	"Unreal Engine": <SiUnrealengine />,
	"C++": "cpp",
	Windows: <SiWindows color="#60bdff" />,
	Hardware: <Cpu color="#69dccc" />,
	Checklists: <ListChecks color="#80deae" />,
	PowerShell: <SquareTerminal color="#60bdff" />,
	macOS: <SiApple />,
	Swift: "swift",
	OpenXR: <Glasses color="#c2b5ff" />,
	"Meta Quest": <SiMeta color="#68b9ff" />,
	"Hand tracking": <Hand color="#f4c28e" />,
	iOS: <SiApple />,
	Voice: <Mic color="#e4afff" />,
	NEAR: <SiNear />,
	"NEAR testnet": <SiNear />,
	"AI evaluation": <ListChecks color="#c6adff" />,
	"Tailwind CSS": <SiTailwindcss color="#45cdf9" />,
	CSS: <SiCss3 color="#7ebeff" />,
	"Web design": <DraftingCompass color="#e7affe" />,
	"Booking inquiries": <CalendarPlus color="#88deba" />,
	OpenAI: <SiOpenai />,
	Bun: "bun",
	Markdown: <SiMarkdown />,
	HTML: <SiHtml5 color="#ff805b" />,
	JSON: <Braces color="#ebd57a" />,
	"Perplexity API": <SiPerplexity color="#8bdbdf" />,
	Tkinter: <PanelTop color="#8fbff8" />,
	Spotify: <SiSpotify color="#1ed760" />,
	PNG: <FileImage color="#96cefb" />,
	CC0: <FaCreativeCommonsZero />,
	Events: <CalendarDays color="#ffa6ae" />,
	RSVP: <CalendarCheck color="#89e6be" />
};

const actions: Record<string, Mark> = {
	"Why my SQL fix never ran": <Bug />,
	"View C2 gallery": <Images />,
	"Replay a refund reversal": <History />,
	"How 27 broken scripts got through": <Rocket />,
	"Case study": <BookOpen />,
	"Visit site": <Globe />,
	"App Store": "app-store",
	"Google Play": "google-play",
	Gameplay: <Gamepad2 />,
	Steam: <SiSteam />,
	"Follow a release": <GitBranch />,
	"How it works": <BookOpenText />,
	Chrome: "chrome",
	Firefox: "firefox",
	"Add to Chrome": "chrome",
	Source: <SiGithub />,
	"Android build": "android",
	"Review tests": <ClipboardCheck />,
	"Follow a booking": <CalendarCheck />,
	"Pull requests": <GitPullRequest />,
	"Relative path fix": <GitBranch />,
	"Take a tour": <Route />,
	"Browser tools": <AppWindow />,
	npm: "npm",
	"Watch demo": "youtube",
	"itch.io": <SiItchdotio color="#ff7276" />,
	"Studio preview": <MonitorPlay />,
	"Team work": <Users />,
	"Open replay": <History />,
	"Open demo": <CirclePlay />,
	"Verdict board": <ChartNoAxesCombined />,
	"Sign in": <LogIn />,
	"View demo": <MonitorPlay />,
	"Try it": <MousePointerClick />,
	"Open tool": <Wrench />,
	"Browse the icons": <Images />
};

const filters: Record<WorkArea, ReactElement> = {
	all: <LayoutGrid />, mobile: <Smartphone />, web: <Globe />,
	ai: <Sparkles />, tools: <SquareTerminal />, client: <BriefcaseBusiness />,
	games: <Gamepad2 />, source: <SiGithub />, demos: <CirclePlay />
};

export function AreaMark({ area }: { area: WorkArea }) {
	return <span className={styles.mark} aria-hidden="true">{filters[area]}</span>;
}

export function WorkMark({ name, type }: { name: string; type: "technology" | "action" }) {
	const marks = type === "technology" ? technologies : actions;
	const mark = Object.hasOwn(marks, name) ? marks[name] : null;
	return (
		<span className={styles.mark} aria-hidden="true" data-work-mark={mark ? name : "fallback"}>
			{typeof mark === "string"
				? <Image src={`/images/tech/${mark}.svg`} width={18} height={18} alt="" unoptimized />
				: mark ?? <SquareCode />}
		</span>
	);
}

export function TechnologyList({ items, id, label = "Technologies", className = "" }: {
	items: readonly string[];
	id?: string;
	label?: string;
	className?: string;
}) {
	return (
		<ul id={id} className={`${styles.technology} ${className}`.trim()} aria-label={label}>
			{items.map(name => (
				<li key={name}><WorkMark name={name} type="technology" />{name}</li>
			))}
		</ul>
	);
}
