"use client";

import { navigationOrder, readingPosition } from "./ask/reading";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { FMT, GUNMETAL_ORBIT, STUDIO } from "@/lib/stats";

import { actions, completions, help, parseCommand, searchHistory, shortcuts } from "@/lib/shell";
import { isPlace, tours, type Directory, type Place } from "@/lib/ask/guide";
import { resolveNavigation } from "@/lib/ask/navigation";

interface CommandOutput {
	type: "input" | "output" | "error" | "ascii" | "system";
	content: string | React.ReactNode;
}

// ASCII boxes are fixed-width; 61 cols shreds on a 375px phone, so every
// command takes a mobile flag and draws inside a ~30-col budget instead.
const box = (title: string, m = false): string => {
	const width = m ? 30 : 61;
	const pad = Math.max(0, width - title.length);
	const left = Math.floor(pad / 2);
	return [
		`╭${"─".repeat(width)}╮`,
		`│${" ".repeat(left)}${title}${" ".repeat(pad - left)}│`,
		`╰${"─".repeat(width)}╯`
	].join("\n");
};

const rule = (m = false): string => "─".repeat(m ? 30 : 61);

const STATIC_COMMANDS: Record<string, (m?: boolean) => string> = {
	help: () => help,

	about: (m = false) => `
${box("ABOUT AUSTIN SPRAGGINS", m)}

  I'm Austin. I'm a dad of two and a software engineer
  in Fresno, California. I used to drive trucks. I went
  back to school for web design and ended up teaching
  web development here in Fresno.

  Jay and I started LineCrush in 2024. I wrote the first
  version of the site and the first month of our iPhone
  and Android apps. The fleet I designed now writes most
  new features. I own releases and store review.

  My faith in Jesus Christ is why I built SureWord.
  I wanted to help people take what they're reading
  in the Bible and apply it to what they're going
  through that day.

  Type 'projects' to see what I've shipped or
  'experience' for more on my work at LineCrush.
`,

	skills: (m = false) =>
		m
			? `
${box("TECHNICAL SKILLS", m)}

  FRONTEND
  ${rule(m)}
  ■■■■■■■■■■ React/Next.js
  ■■■■■■■■■■ TypeScript
  ■■■■■■■■■■ Tailwind CSS
  ■■■■■■■■■░ Framer Motion

  BACKEND
  ${rule(m)}
  ■■■■■■■■■■ Python
  ■■■■■■■■■■ Node.js
  ■■■■■■■■■░ FastAPI
  ■■■■■■■■■■ REST APIs

  DATABASE
  ${rule(m)}
  ■■■■■■■■■■ PostgreSQL
  ■■■■■■■■■░ Redis
  ■■■■■■■■■░ MongoDB
  ■■■■■■■■■░ Neon

  AI/ML
  ${rule(m)}
  ■■■■■■■■■■ OpenAI GPT
  ■■■■■■■■■░ Anthropic Claude
  ■■■■■■■■■░ Google Vision
  ■■■■■■■■■░ Perplexity

  DEVOPS & TOOLS
  ${rule(m)}
  ■■■■■■■■■■ Git/GitHub
  ■■■■■■■■■░ Docker
  ■■■■■■■■■░ AWS (S3, SES, CF)
  ■■■■■■■■■■ Vercel
  ■■■■■■■■■░ Linux/Ubuntu
  ■■■■■■■■■░ CI/CD
`
			: `
${box("TECHNICAL SKILLS", m)}

  FRONTEND                        BACKEND
  ─────────────────────────────   ─────────────────────────────
  ■■■■■■■■■■ React/Next.js        ■■■■■■■■■■ Python
  ■■■■■■■■■■ TypeScript           ■■■■■■■■■■ Node.js
  ■■■■■■■■■■ Tailwind CSS         ■■■■■■■■■░ FastAPI
  ■■■■■■■■■░ Framer Motion        ■■■■■■■■■■ REST APIs

  DATABASE                        AI/ML
  ─────────────────────────────   ─────────────────────────────
  ■■■■■■■■■■ PostgreSQL           ■■■■■■■■■■ OpenAI GPT
  ■■■■■■■■■░ Redis                ■■■■■■■■■░ Anthropic Claude
  ■■■■■■■■■░ MongoDB              ■■■■■■■■■░ Google Vision
  ■■■■■■■■■░ Neon                 ■■■■■■■■■░ Perplexity

  DEVOPS & TOOLS
  ${rule(m)}
  ■■■■■■■■■■ Git/GitHub           ■■■■■■■■■░ Docker
  ■■■■■■■■■░ AWS (S3, SES, CF)    ■■■■■■■■■■ Vercel
  ■■■■■■■■■░ Linux/Ubuntu         ■■■■■■■■■░ CI/CD
`,

	experience: (m = false) => `
${box("WORK EXPERIENCE", m)}

  CO-FOUNDER & CTO
  LineCrush Inc. | 2024 - Present
  ${rule(m)}

  I started the codebase and built LineCrush with Jay.
  People use it to research sports on the web, on iOS
  and Android, and through our browser extension.

  I wrote the first month of both mobile apps myself.
  These days the coding agents I built write most of
  the new features. Jay and I run the fleet together.
  I still work on the apps and handle store review.

  Across the team and fleet as of ${FMT.repoDate}
  • ${FMT.commits} commits in the shared repository
  • ${FMT.tsxModules} TSX modules and ${FMT.apiHandlers} App Router API handlers
  • ${FMT.agentSkills} shared agent skills
  • ${FMT.fleetCompletedJobs} jobs completed by the fleet (${FMT.fleetCompletion} of admitted work)

  ${rule(m)}

  WEB DEVELOPMENT INSTRUCTOR
  Bitwise Industries / Geekwise Academy | Jan 2022 - Jul 2023
  ${rule(m)}

  I put together the curriculum and taught students
  HTML, CSS, JavaScript and React by building projects.
`,

	projects: (m = false) => `
${box("FEATURED PROJECTS", m)}

  ★ LINECRUSH
  ${rule(m)}
  Jay and I built LineCrush so people can research
  players and matchups. It has free and paid plans.
  Tech: Next.js, Python, PostgreSQL, Redis, AWS
  Systems: product AI | autonomous agents | ${FMT.productClients} clients
  URL: https://linecrush.com

  ★ GUNMETAL ORBIT (LineCrush Games)
  ${rule(m)}
  ${GUNMETAL_ORBIT.genre} - ${GUNMETAL_ORBIT.tagline}
  Steam: ${GUNMETAL_ORBIT.releaseDateDisplay} · Launch price ${GUNMETAL_ORBIT.price}
  Steam store: ${GUNMETAL_ORBIT.steamUrl}
  iPhone and iPad: ${GUNMETAL_ORBIT.appStoreUrl}
  Type 'games' for the full studio.

  ★ SUREWORD
  ${rule(m)}
  Your Bible reading, notes and questions help shape
  your daily devotional. You can use SureWord for free
  or upgrade to SureWord Pro.
  Clients: Web | Android (Expo) | iPhone, iPad, Mac
  Companions: Apple Watch and Wear OS
  Tech: Next.js, AI SDK, pgvector RAG, Neon, Clerk
  URL: https://sureword.app

  ◆ TAB SWEEP
  Free Chrome extension to clean up saved tab groups
  URL: /work/independent#tab-sweep

  ◆ FILESTEWARD AI
  Android file manager with reviewable AI suggestions
  URL: https://filesteward-ai.vercel.app/

  ◆ SAVEALIFE CPR
  ${rule(m)}
  Paid client project automating course registration

  ◆ AI TUTOR WEBAPP
  ${rule(m)}
  Educational AI assistant for students
  Tech: Next.js, OpenAI, Tailwind

  Type '/open catalog' for all projects or 'socials' for GitHub.
`,

	agents: (m = false) => `
${box("AUTONOMOUS DELIVERY SYSTEM", m)}

  C2 Issue
      ↓
  Investigate → Build → Prove → Review → Gate → Ship

  I built C2 so Jay and I can follow an issue from the
  original report to the fix. We can open the issue
  and see what changed and how the agent tested it.

  Fleet ledger from ${FMT.fleetSince} through ${FMT.fleetDate}
  ${FMT.fleetCompletedJobs} jobs completed · ${FMT.fleetCompletion} of admitted · ${FMT.fleetPerDay} admissions/day (last 30 days)

  ▶ Watch it in action: type 'agent run'
`,

	games: (m = false) => `
${box("LINECRUSH GAMES", m)}

  "${STUDIO.motto}" - ${STUDIO.location}

  ★ GUNMETAL ORBIT - the flagship
  ${rule(m)}
  ${GUNMETAL_ORBIT.genre}.
  Pilot exosuits with ${GUNMETAL_ORBIT.weaponSlots} auto-firing weapon
  slots from a ${GUNMETAL_ORBIT.weapons}-weapon arsenal. Mine ore
  while you fight and bank it to power your station.
  Steam: Windows, Linux, Steam Deck and Apple silicon Mac.
  App Store: iPhone and iPad, touch or gamepad.

  Steam:    ${GUNMETAL_ORBIT.releaseDateDisplay} · Launch price ${GUNMETAL_ORBIT.price}
  Steam store: ${GUNMETAL_ORBIT.steamUrl}
  iPhone and iPad: ${GUNMETAL_ORBIT.appStoreUrl}
  "${GUNMETAL_ORBIT.tagline}"
  Engine: ${GUNMETAL_ORBIT.engine} · Lead platform: Steam Deck

  ALSO IN THE HANGAR
  ${rule(m)}
  GLOVR         → Jay’s Quest preview with simulated hands
  MERIDIAN      → a story aboard a space station
  LAST CREW     → Jay’s mining and siege project, formerly RockHunter

  Studio pipeline:
  • Agent-controlled Godot scenes, scripts, and playtests
  • Generated concepts, rigged 3D models, UI art, and audio
  • Headless tests, captures, and repeatable native exports

  ▶ Full studio page: /games · ${STUDIO.url}
`,

	education: (m = false) => `
${box("EDUCATION", m)}

  🎓 A.S. IN INFORMATION SYSTEMS: WEB DESIGN
     Clovis Community College | 2021

     Consistently achieved high grades while working
     and supporting family. Focused on:
     • Web Development Fundamentals
     • Programming Languages
     • Database Design
     • Software Engineering Principles

  ${rule(m)}

  📚 CONTINUOUS LEARNING

     • Self-taught Python & AI/ML
     • Regular contributor to open source
     • Teaching web development reinforced expertise
`,

	contact: (m = false) => `
${box("GET IN TOUCH", m)}

  💼 OPEN TO FULL-TIME ROLES, CONTRACTS & CONSULTING

  ${rule(m)}

  📧 Email:    spragginsdesigns@gmail.com
  🐙 GitHub:   github.com/spragginsdesigns
  💼 LinkedIn: linkedin.com/in/spragginsdesigns
  🤝 Gitwork:  gitwork.dev/spragginsdesigns
  🐦 Twitter:  @spragginsdesign

  ${rule(m)}

  SERVICES OFFERED:

  • Full-stack application development
  • AI/ML integration & prompt engineering
  • System architecture & scalability consulting
  • Technical leadership & mentoring
  • Code review & optimization

  Scroll down to use the contact form, or reach out directly!
`,

	resume: (m = false) => `
${box("RESUME", m)}

  AUSTIN SPRAGGINS
  Senior Software Engineer | Full-Stack Product Engineering & Applied AI | Co-Founder at LineCrush
  Fresno, California

  ${rule(m)}

  SUMMARY
  ${rule(m)}
  Full-stack engineer shipping web and software work since 2021,
  with ${FMT.yearsInProduction} years running LineCrush in production.
  Expertise in React, Python, PostgreSQL,
  and AI/ML integration. Former educator, current CTO.

  TECHNICAL EXPERTISE
  ${rule(m)}
  Frontend:  React, Next.js, TypeScript, Tailwind CSS
  Backend:   Python, Node.js, FastAPI, REST APIs
  Database:  PostgreSQL, Redis, MongoDB
  AI/ML:     OpenAI, Anthropic, Google Vision, Perplexity
  DevOps:    AWS, Docker, Vercel, GitHub Actions

  KEY METRICS
  ${rule(m)}
  • ${FMT.commitsExact} monorepo commits (${FMT.commits2026} in 2026)
  • ${FMT.tsxModules} TSX modules · ${FMT.apiHandlers} App Router API handlers
  • ${FMT.postgresTables} table names in migrations · ${FMT.llmProviders} LLM providers
  • ${FMT.fleetCompletedJobs} jobs completed by the fleet
  • ${FMT.gameBuilds} shipped game builds incl. Steam
  • Taught web development at Bitwise and Geekwise

  📄 View the full résumé: /resume
`,

	socials: (m = false) => `
${box("SOCIAL LINKS", m)}

  🐙 GitHub
     https://github.com/spragginsdesigns
     Check out my open source projects and contributions

  💼 LinkedIn
     https://linkedin.com/in/spragginsdesigns
     Professional network and recommendations

  🤝 Gitwork
     https://gitwork.dev/spragginsdesigns
     Hiring profile, open to full-time work

  🐦 Twitter/X
     https://twitter.com/spragginsdesign
     Tech thoughts and updates

  🌐 Portfolio
     https://spragginsdesigns.xyz
     You're already here! 👋
`,

	ls: () => `
  about.txt     education/    projects/     socials.txt
  skills.txt    experience/   contact.txt   resume.pdf

  Type any filename or folder name to view contents.
`,

	pwd: () => `/home/visitor/austin-portfolio`,

	whoami: () => `visitor (guest user)

  Want to know who Austin is? Type 'about'`,

	date: () => new Date().toString(),

	uptime: () => `
  System uptime: 2+ years in production
  Portfolio uptime: since 2024
  Coffee consumed: ∞ cups
`,

	neofetch: (m = false) => `${
		m
			? `\n${box("SPRAGGINS OS", m)}`
			: `
  ███████╗██████╗ ██████╗  █████╗  ██████╗  ██████╗ ██╗███╗   ██╗███████╗
  ██╔════╝██╔══██╗██╔══██╗██╔══██╗██╔════╝ ██╔════╝ ██║████╗  ██║██╔════╝
  ███████╗██████╔╝██████╔╝███████║██║  ███╗██║  ███╗██║██╔██╗ ██║███████╗
  ╚════██║██╔═══╝ ██╔══██╗██╔══██║██║   ██║██║   ██║██║██║╚██╗██║╚════██║
  ███████║██║     ██║  ██║██║  ██║╚██████╔╝╚██████╔╝██║██║ ╚████║███████║
  ╚══════╝╚═╝     ╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝  ╚═════╝ ╚═╝╚═╝  ╚═══╝╚══════╝
                              ██████╗ ███████╗
                             ██╔═══██╗██╔════╝
                             ██║   ██║███████╗
                             ██║   ██║╚════██║
                             ╚██████╔╝███████║
                              ╚═════╝ ╚══════╝`
	}
  ${rule(m)}
  OS:        SpragginsOS v2.0 (Portfolio Edition)
  Host:      Austin Spraggins
  Role:      Co-Founder & CTO @ LineCrush
  Uptime:    ${FMT.yearsInProduction} years in production
  Shell:     bash 5.1.16
  Terminal:  visitor@austin-portfolio
  ${rule(m)}
  Commits:   ${FMT.commitsCompact} across the monorepo
  APIs:      ${FMT.apiHandlers} tracked handlers
  Agents:    ${FMT.agentSkills} shared skills
  Fleet:     ${FMT.fleetCompletedJobs} completed jobs at ${FMT.fleetCompletion}
  Clients:   Web + iOS + Android + extensions
  Games:     ${GUNMETAL_ORBIT.name} → Steam
  ${rule(m)}
`,

	"sudo hire austin": (m = false) => `
${box("🎉 SECRET UNLOCKED!", m)}

  [sudo] password for visitor: ************

  ✓ Authentication successful
  ✓ Opening Austin's contact details...

  ${rule(m)}

  🚀 TALK WITH AUSTIN 🚀

  ${rule(m)}

  Tell Austin what you're building or what you'd like to talk about.

  📧 Email him: spragginsdesigns@gmail.com
  💬 Or scroll down to the contact form!

  ${rule(m)}
`,
};

// One-line summaries for `man <command>`
const MAN_PAGES: Record<string, string> = {
	help: "Display the list of available commands.",
	about: "Display information about Austin Spraggins.",
	skills: "Show Austin's technical skills and proficiency.",
	experience: "View Austin's work history and roles.",
	projects: "List featured projects, including LineCrush.",
	agents: "Describe the autonomous AI delivery system.",
	games: "LineCrush Games studio - Gunmetal Orbit on Steam, plus the full roster. See /games.",
	education: "Show Austin's educational background.",
	contact: "Display contact information and services offered.",
	resume: "Print a condensed resume.",
	socials: "List social media and profile links.",
	ask: "ask <question> - Ask the AI assistant about Austin. Responses stream live.",
	agent: "agent run [issue] - Simulate the autonomous delivery loop. agent status - Show agent fleet status.",
	ls: "List files in the current directory.",
	pwd: "Print the current working directory.",
	whoami: "Print the current user.",
	cat: "cat <file> - Print file contents. Try 'ls' to see files.",
	cd: "cd <dir> - Change directory. Try 'ls' to see directories.",
	echo: "echo <message> - Print a message to the terminal.",
	history: "Show your command history for this session.",
	date: "Print the current date and time.",
	uptime: "Show system uptime.",
	neofetch: "Display system information with style.",
	clear: "Clear the terminal screen (shortcut: Ctrl+L).",
	man: "man <command> - Show the manual page for a command.",
	cowsay: "cowsay <message> - A cow says your message.",
};

// Virtual filesystem mappings for cat/cd
const CAT_FILES: Record<string, string> = {
	"about.txt": "about",
	"skills.txt": "skills",
	"contact.txt": "contact",
	"socials.txt": "socials",
	"resume.pdf": "resume",
};

const CD_DIRS: Record<string, string> = {
	projects: "projects",
	"projects/": "projects",
	education: "education",
	"education/": "education",
	experience: "experience",
	"experience/": "experience",
};

// Candidates for tab completion and typo suggestions
const COMPLETION_CANDIDATES = Object.keys(actions);
const tourNames = ["hiring", "ai", "all"];
const fixedArguments = {
	tour: Object.fromEntries(tours.map((tour, i) => [tourNames[i], tour.label])),
	cat: CAT_FILES,
	cd: CD_DIRS,
	man: MAN_PAGES,
	help: Object.fromEntries(Object.entries(actions).map(([name, hint]) => [name.trim(), hint]))
};

const SPINNER_FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];

interface AgentStep {
	phase: string;
	lines: { text: string; spinMs?: number }[];
}

interface AgentScenario {
	issue: string;
	title: string;
	lane: string;
	steps: AgentStep[];
	elapsed: string;
}

const AGENT_SCENARIOS: AgentScenario[] = [
	{
		issue: "LIN-1042",
		title: "Signal search returns stale results for live games",
		lane: "web",
		elapsed: "14m 32s",
		steps: [
			{
				phase: "INVESTIGATE",
				lines: [
					{ text: `Loading repo map + ${FMT.agentSkills} agent skills`, spinMs: 1200 },
					{ text: "Tracing signal-search data path", spinMs: 1600 },
					{ text: "Root cause: cache key ignores live-game state" },
				],
			},
			{
				phase: "BUILD",
				lines: [
					{ text: "Creating isolated workspace", spinMs: 900 },
					{ text: "Applying changes: 3 files, +42 −11", spinMs: 1400 },
					{ text: "Cache key now includes game state" },
				],
			},
			{
				phase: "PROVE",
				lines: [
					{ text: "Running build + type checks", spinMs: 1800 },
					{ text: "Product-path proof: live results refresh correctly" },
					{ text: "Evidence captured and attached" },
				],
			},
			{
				phase: "REVIEW",
				lines: [
					{ text: "Code-review gate", spinMs: 1500 },
					{ text: "2 style notes, 0 blockers → fixes applied" },
				],
			},
			{
				phase: "GATE",
				lines: [
					{ text: "Safety checks + evidence bundle verified", spinMs: 1000 },
				],
			},
			{
				phase: "SHIP",
				lines: [
					{ text: "PR merged · LIN-1042 closed with proof" },
				],
			},
		],
	},
	{
		issue: "LIN-2317",
		title: "iOS client: report view crashes on empty dataset",
		lane: "swiftui",
		elapsed: "11m 08s",
		steps: [
			{
				phase: "INVESTIGATE",
				lines: [
					{ text: "Loading repo map + SwiftUI lane skills", spinMs: 1100 },
					{ text: "Reproducing crash from issue evidence", spinMs: 1700 },
					{ text: "Root cause: force-unwrap on empty report payload" },
				],
			},
			{
				phase: "BUILD",
				lines: [
					{ text: "Creating isolated workspace", spinMs: 800 },
					{ text: "Applying changes: 2 files, +18 −6", spinMs: 1200 },
					{ text: "Added empty-state view + guarded optional" },
				],
			},
			{
				phase: "PROVE",
				lines: [
					{ text: "Building iOS target", spinMs: 2000 },
					{ text: "Simulator proof: empty dataset renders gracefully" },
				],
			},
			{
				phase: "REVIEW",
				lines: [
					{ text: "Code-review gate", spinMs: 1300 },
					{ text: "0 blockers → approved" },
				],
			},
			{
				phase: "GATE",
				lines: [
					{ text: "Safety checks + evidence bundle verified", spinMs: 900 },
				],
			},
			{
				phase: "SHIP",
				lines: [
					{ text: "PR merged · LIN-2317 closed with proof" },
				],
			},
		],
	},
	{
		issue: "LIN-3105",
		title: "Space Miner: drill audio desyncs on Steam Deck",
		lane: "godot",
		elapsed: "18m 47s",
		steps: [
			{
				phase: "INVESTIGATE",
				lines: [
					{ text: "Loading repo map + Godot lane skills", spinMs: 1200 },
					{ text: "Running headless playtest capture", spinMs: 2000 },
					{ text: "Root cause: audio stream not tied to physics tick" },
				],
			},
			{
				phase: "BUILD",
				lines: [
					{ text: "Creating isolated workspace", spinMs: 800 },
					{ text: "Applying changes: 1 scene, 2 scripts", spinMs: 1500 },
					{ text: "Drill audio now syncs with drill state machine" },
				],
			},
			{
				phase: "PROVE",
				lines: [
					{ text: "Headless test suite", spinMs: 1600 },
					{ text: "Native export: Windows, Linux and macOS builds", spinMs: 2200 },
					{ text: "Capture proof: audio locked to drill animation" },
				],
			},
			{
				phase: "REVIEW",
				lines: [
					{ text: "Code-review gate", spinMs: 1200 },
					{ text: "1 naming note → fixed" },
				],
			},
			{
				phase: "GATE",
				lines: [
					{ text: "Safety checks + evidence bundle verified", spinMs: 900 },
				],
			},
			{
				phase: "SHIP",
				lines: [
					{ text: "PR merged · LIN-3105 closed with proof" },
				],
			},
		],
	},
];

const VIM_SCREEN = `
  ~
  ~
  ~                VIM - Vi IMproved
  ~
  ~              version 9.1.portfolio
  ~
  ~         You are now trapped in vim.
  ~         Type ':q!' to escape.
  ~         (It's okay. Everyone googles it.)
  ~
  ~
`;

function buildCowsay(message: string): string {
	const words = message.split(/\s+/);
	const lines: string[] = [];
	let current = "";
	for (const word of words) {
		if ((current + " " + word).trim().length > 38) {
			lines.push(current.trim());
			current = word;
		} else {
			current = (current + " " + word).trim();
		}
	}
	if (current) lines.push(current);

	const width = Math.max(...lines.map((l) => l.length));
	const border = "─".repeat(width + 2);
	const bubble =
		lines.length === 1
			? `  < ${lines[0]} >`
			: lines
					.map((l, i) => {
						const padded = l.padEnd(width);
						if (i === 0) return `  / ${padded} \\`;
						if (i === lines.length - 1) return `  \\ ${padded} /`;
						return `  | ${padded} |`;
					})
					.join("\n");

	return `
   ${border}
${bubble}
   ${border}
          \\   ^__^
           \\  (oo)\\_______
              (__)\\       )\\/\\
                  ||----w |
                  ||     ||
`;
}

function levenshtein(a: string, b: string): number {
	const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
	for (let j = 0; j <= b.length; j++) dp[0][j] = j;
	for (let i = 1; i <= a.length; i++) {
		for (let j = 1; j <= b.length; j++) {
			dp[i][j] = Math.min(
				dp[i - 1][j] + 1,
				dp[i][j - 1] + 1,
				dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
			);
		}
	}
	return dp[a.length][b.length];
}

function suggestCommand(input: string): string | null {
	const names = COMPLETION_CANDIDATES.map((c) => c.trim());
	let best: string | null = null;
	let bestDist = 3; // only suggest when reasonably close
	for (const name of names) {
		const dist = levenshtein(input, name);
		if (dist < bestDist) {
			bestDist = dist;
			best = name;
		}
	}
	return best;
}

const KONAMI_SEQUENCE = [
	"ArrowUp",
	"ArrowUp",
	"ArrowDown",
	"ArrowDown",
	"ArrowLeft",
	"ArrowRight",
	"ArrowLeft",
	"ArrowRight",
	"b",
	"a",
];

const welcome = "Austin Spraggins  /  Portfolio CLI\nSenior Software Engineer · Fresno, CA\n\nType / to browse or /help to get started.\nTry /projects, /tour ai or /chat.\n\nLocal simulation · /ask uses the portfolio guide.";

const ASK_USAGE = `Usage: ask <question>

  Ask the AI anything about Austin Spraggins!

  Examples:
    ask What are Austin's main skills?
    ask Is Austin available for hire?
    ask Tell me about LineCrush
    ask What's Austin's tech stack?`;

const HISTORY_STORAGE_KEY = "spraggins-terminal-history";

interface ShellProps {
	directory: Directory;
	current?: Place;
	close: () => void;
	guide: () => void;
	visit: (id: Place) => Promise<boolean>;
	start: (stops: Place[]) => void;
}

const PortfolioShell = ({ directory, current, close, guide, visit, start }: ShellProps) => {
	const argumentsByName = React.useMemo(() => ({
		...fixedArguments,
		open: Object.fromEntries(Object.entries(directory).map(([id, place]) => [id, place.label]))
	}), [directory]);
	const [chat, setChat] = useState(false);
	const [picker, setPicker] = useState<"commands" | "history" | null>(null);
	const [selected, setSelected] = useState(0);
	const draft = useRef("");
	const turns = useRef<{question: string; answer: string}[]>([]);
	const optionsRef = useRef<HTMLDivElement>(null);
	const follow = useRef(true);
	const [below, setBelow] = useState(false);
	const [isMobile, setIsMobile] = useState(false);
	const [history, setHistory] = useState<CommandOutput[]>([]);
	const [currentInput, setCurrentInput] = useState("");
	const [commandHistory, setCommandHistory] = useState<string[]>([]);
	const [historyIndex, setHistoryIndex] = useState(-1);
	const [isTyping, setIsTyping] = useState(false);
	const [isInitialized, setIsInitialized] = useState(false);
	const [vimMode, setVimMode] = useState(false);
	const inputRef = useRef<HTMLInputElement>(null);
	const terminalRef = useRef<HTMLDivElement>(null);
	const cancelRef = useRef(false);
	const abortRef = useRef<AbortController | null>(null);
	const konamiRef = useRef<string[]>([]);
	const agentScenarioRef = useRef(0);

	// The guide can be narrow even on a wide monitor.
	useEffect(() => {
		const el = terminalRef.current!;
		const observer = new ResizeObserver(() => setIsMobile(el.clientWidth < 610));
		observer.observe(el);
		setHistory([{ type: "ascii", content: welcome }]);
		try {
			const saved: unknown = JSON.parse(sessionStorage.getItem(HISTORY_STORAGE_KEY) ?? "[]");
			if (Array.isArray(saved)) setCommandHistory(saved.filter(v => typeof v === "string" && v.length <= 520).slice(-50));
		} catch { /* Storage is optional. */ }
		setIsInitialized(true);
		const focus = requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
		return () => { observer.disconnect(); cancelAnimationFrame(focus); };
	}, []);

	// Persist command history for the session
	useEffect(() => {
		if (!isInitialized) return;
		try {
			sessionStorage.setItem(
				HISTORY_STORAGE_KEY,
				JSON.stringify(commandHistory.slice(-50))
			);
		} catch {
			// Ignore storage failures
		}
	}, [commandHistory, isInitialized]);

	// Auto-scroll to bottom
	useEffect(() => {
		if (terminalRef.current && follow.current) {
			terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
		}
	}, [history]);

	// Interrupt pending fetches and demonstration timers when the shell closes.
	useEffect(() => () => {
		cancelRef.current = true;
		abortRef.current?.abort();
	}, []);

	const appendLine = useCallback(
		(type: CommandOutput["type"], content: string | React.ReactNode) => {
			setHistory((prev) => [...prev, { type, content }]);
		},
		[]
	);

	const replaceLastLine = useCallback((content: string) => {
		setHistory((prev) => {
			if (prev.length === 0) return prev;
			const next = [...prev];
			next[next.length - 1] = { ...next[next.length - 1], content };
			return next;
		});
	}, []);

	const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

	// Static output is immediate. Only the demo and streamed answers run asynchronously.
	const typeOutput = useCallback((output: string) => {
		appendLine("output", output.trim());
	}, [appendLine]);

	// Animated spinner line that resolves to a checkmark
	const spinLine = useCallback(
		async (text: string, ms: number): Promise<boolean> => {
			appendLine("output", `  ⠋ ${text}`);
			const started = Date.now();
			let frame = 0;
			while (Date.now() - started < ms) {
				if (cancelRef.current) return false;
				await sleep(70);
				// Re-check after waking: Ctrl+C may have appended a ^C line that
				// replaceLastLine would otherwise overwrite
				if (cancelRef.current) return false;
				frame++;
				replaceLastLine(`  ${SPINNER_FRAMES[frame % SPINNER_FRAMES.length]} ${text}`);
			}
			replaceLastLine(`  ✓ ${text}`);
			return true;
		},
		[appendLine, replaceLastLine]
	);

	// Simulated autonomous agent delivery run
	const runAgentSimulation = useCallback(
		async (issueArg?: string) => {
			setIsTyping(true);
			cancelRef.current = false;

			const scenario =
				AGENT_SCENARIOS[agentScenarioRef.current % AGENT_SCENARIOS.length];
			agentScenarioRef.current++;
			const issue = issueArg?.toUpperCase() || scenario.issue;

			try {
				appendLine("system", `▸ Issue: ${issue} - "${scenario.title}"`);
				await sleep(300);
				if (cancelRef.current) return;
				appendLine(
					"system",
					`▸ Lane: ${scenario.lane} · Skills loaded: ${FMT.agentSkills} · Session: durable`
				);
				await sleep(500);

				for (let s = 0; s < scenario.steps.length; s++) {
					if (cancelRef.current) return;
					const step = scenario.steps[s];
					appendLine("ascii", `\n[${s + 1}/${scenario.steps.length}] ${step.phase}`);
					await sleep(250);

					for (const line of step.lines) {
						if (cancelRef.current) return;
						if (line.spinMs) {
							const finished = await spinLine(line.text, line.spinMs);
							if (!finished) return;
						} else {
							appendLine("output", `  ✓ ${line.text}`);
							await sleep(350);
						}
					}
				}

				if (cancelRef.current) return;
				await sleep(400);
				if (cancelRef.current) return;
				appendLine(
					"ascii",
					`\n── Delivery complete in ${scenario.elapsed} (simulated) ──────────`
				);
				appendLine(
					"output",
					`  This is a dramatization of the real autonomous delivery\n  loop running at LineCrush. Type 'agents' for how it works,\n  or 'agent run' again for a different issue.`
				);
			} finally {
				setIsTyping(false);
			}
		},
		[appendLine, spinLine]
	);

	// Matrix rain easter egg
	const runMatrix = useCallback(async () => {
		setIsTyping(true);
		cancelRef.current = false;
		const glyphs = "ﾊﾐﾋｰｳｼﾅﾓﾆｻﾜﾂｵﾘｱﾎﾃﾏｹﾒｴｶｷﾑﾕﾗｾﾈ0123456789";
		try {
			for (let i = 0; i < 9; i++) {
				if (cancelRef.current) return;
				let line = "  ";
				for (let j = 0; j < 48; j++) {
					line += Math.random() > 0.3 ? glyphs[Math.floor(Math.random() * glyphs.length)] : " ";
				}
				appendLine("ascii", line);
				await sleep(120);
			}
			if (cancelRef.current) return;
			await sleep(500);
			if (cancelRef.current) return;
			appendLine("system", "\n  Wake up, visitor...");
			await sleep(900);
			if (cancelRef.current) return;
			appendLine("system", "  The portfolio has you.");
			await sleep(900);
			if (cancelRef.current) return;
			appendLine("system", "  Follow the white rabbit. 🐇  (try 'sudo hire austin')");
		} finally {
			setIsTyping(false);
		}
	}, [appendLine]);

	// Streaming AI ask command
	const handleAskCommand = useCallback(
		async (question: string) => {
			const order = navigationOrder(question, directory);
			const navigation = resolveNavigation(question, directory, { current, previous: turns.current.at(-1), order });
			setIsTyping(true);
			cancelRef.current = false;
			abortRef.current = new AbortController();
			appendLine("system", "Asking the portfolio guide…");

			try {
				const response = await fetch("/api/ask-ai", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ question, current, order: navigation ? order : undefined, article: readingPosition(), history: turns.current }),
					signal: abortRef.current.signal,
				});

				if (cancelRef.current) return;
				const contentType = response.headers.get("content-type") || "";

				if (!response.ok || contentType.includes("application/json")) {
					const data = await response.json().catch(() => null);
					if (cancelRef.current) return;
					setHistory((prev) => prev.slice(0, -1));
					appendLine(
						"error",
						`Error: ${data?.error || "Failed to get response"}`
					);
					return;
				}

				// Remove the "Thinking..." message and stream into one entry
				setHistory((prev) => prev.slice(0, -1));
				appendLine("output", "");
				let text = "";

				const reader = response.body?.getReader();
				if (!reader) {
					appendLine("error", "Error: Empty response from AI.");
					return;
				}

				const decoder = new TextDecoder();
				while (true) {
					const { done, value } = await reader.read();
					if (cancelRef.current) return;
					if (done) break;
					text += decoder.decode(value, { stream: true });
					replaceLastLine(text);
				}
				text += decoder.decode();
				replaceLastLine(text || "No answer received. Try again.");
				if (text) turns.current = [...turns.current, { question, answer: text.slice(0, 1800) }].slice(-6);
				if (!cancelRef.current && navigation?.length === 1 && response.headers.get("X-Guide-Destination") === navigation[0]) void visit(navigation[0]);
			} catch (err) {
				if (cancelRef.current) return;
				setHistory((prev) =>
					prev[prev.length - 1]?.type === "system" ? prev.slice(0, -1) : prev
				);
				if (!(err instanceof DOMException && err.name === "AbortError")) {
					appendLine("error", "Error: Failed to connect to AI. Please try again.");
				}
			} finally {
				setIsTyping(false);
				abortRef.current = null;
			}
		},
		[appendLine, replaceLastLine, current, directory, visit]
	);

	// Handle command execution
	const executeCommand = useCallback(
		async (cmd: string) => {
			const input = cmd.trim();
			if (!input) return;
			const repeated = input === "!!" && !vimMode && !chat;
			const original = repeated ? commandHistory.at(-1) : input;
			if (!original) return appendLine("error", "No command to repeat.");
			const { slash, command: trimmed, name, args, rawArgs } = parseCommand(original);
			const lower = trimmed.toLowerCase();
			cancelRef.current = false;
			follow.current = true;
			setBelow(false);
			appendLine("input", (chat ? "› " : "$ ") + original);
			if (!vimMode && chat && !slash) {
				if (original.length > 500) return appendLine("error", "Keep questions to 500 characters.");
				return handleAskCommand(original);
			}
			if (!vimMode && name !== "ask" && name !== "new") {
				setCommandHistory(prev => [...prev, original].slice(-50));
			}

			// Vim trap intercepts everything until you escape
			if (vimMode) {
				if ([":q", ":q!", ":wq", ":x", "zz"].includes(lower)) {
					setVimMode(false);
					appendLine("output", "\n  You escaped vim. Not everyone makes it out. 🏆");
				} else if (lower === ":w") {
					appendLine("output", `  "portfolio.txt" written. Still trapped though.`);
				} else {
					appendLine("error", `  E492: Not an editor command: ${trimmed}`);
					appendLine("output", "  (hint: ':q!' gets you out)");
				}
				return;
			}

			// Full-string matches first (multi-word secrets & legacy combos)
			if (lower === "sudo hire austin") {
				await typeOutput(STATIC_COMMANDS["sudo hire austin"](isMobile));
				return;
			}
			if (lower === "sudo rm -rf /" || lower === "rm -rf /") {
				appendLine("error", "  rm: it would be a shame if something happened to this portfolio...");
				await sleep(600);
				appendLine("output", `  ✗ Permission denied: protected by ${FMT.commits} commits of backups`);
				appendLine("output", "  Nice try though. Austin appreciates the chaos energy. 😄");
				return;
			}

			switch (name) {
				case "":
				case "help":
					if (rawArgs) {
						const key = rawArgs.toLowerCase().replace(/^\//, "");
						const hint = Object.hasOwn(MAN_PAGES, key) ? MAN_PAGES[key] :
							Object.entries(actions).find(([k]) => k.trim() === key)?.[1];
						appendLine(hint ? "output" : "error", hint || "Unknown command. Type / to browse.");
					} else typeOutput(help);
					return;
				case "shortcuts":
					return typeOutput(shortcuts);
				case "chat":
					setChat(!chat);
					return appendLine("system", chat ? "Command mode." : "Chat mode · Type a question. Use /chat to return or /new to reset.");
				case "status":
					return appendLine("system", [chat ? "Chat mode" : "Command mode", commandHistory.length + " commands in this tab", turns.current.length + " follow-ups in context", "Simulated shell · No system access"].join("\n"));
				case "guide": return guide();
				case "open": {
					if (args.length === 1 && isPlace(args[0], directory)) { void visit(args[0]); return; }
					const matches = resolveNavigation("Open " + rawArgs, directory, { current, order: navigationOrder(rawArgs, directory) });
					if (matches?.length === 1) { void visit(matches[0]); return; }
					return typeOutput("Use /open <page, post or section>\n" + (matches ?? Object.keys(directory)).join("  "));
				}
				case "tour": {
					const tour = tours[tourNames.indexOf(args[0])];
					if (tour) return start(tour.stops);
					return typeOutput("Choose a tour with /tour hiring, /tour ai or /tour all.");
				}
				case "copy": {
					const result = [...history].reverse().find(row => row.type === "output" || row.type === "ascii");
					if (!result || typeof result.content !== "string") return appendLine("error", "No result to copy.");
					try {
						await navigator.clipboard.writeText(result.content);
						appendLine("system", "Copied last result.");
					} catch { appendLine("error", "Clipboard unavailable. Select the output to copy it."); }
					return;
				}
				case "new":
					turns.current = [];
					setCommandHistory([]);
					setChat(false);
					setHistory([{ type: "ascii", content: welcome }]);
					return;
				case "clear":
					setHistory([]);
					return;

				case "ask":
					if (rawArgs.length > 500) return appendLine("error", "Keep questions to 500 characters.");
					if (rawArgs) {
						await handleAskCommand(rawArgs);
					} else {
						appendLine("output", ASK_USAGE);
					}
					return;

				case "agent":
					if (args[0] === "run") {
						await runAgentSimulation(args[1]);
					} else if (args[0] === "status") {
						await typeOutput(`
  AGENT FLEET STATUS
  ─────────────────────────────────────────────
  Skills loaded:     ${FMT.agentSkills}
  Lanes:             web · python · swiftui · kotlin · godot · infra
  Sessions:          durable (provider-neutral)
  Review gate:       armed
  Evidence policy:   product-path proof required
  ─────────────────────────────────────────────
  Ledger since ${FMT.fleetSince}:
  Completed jobs:    ${FMT.fleetCompletedJobs} (${FMT.fleetCompletion} of admitted)
  Admitted/day (30d): ${FMT.fleetPerDay}
  Commit links:      ${FMT.fleetJobsWithCommitLinks} completed jobs

  All quiet. Type 'agent run' to watch a delivery.`);
					} else {
						appendLine(
							"output",
							"Usage: agent run [issue-id] | agent status\n\n  Try: 'agent run' to watch an autonomous delivery."
						);
					}
					return;

				case "echo":
					appendLine("output", rawArgs || "");
					return;

				case "man": {
					if (!args[0]) {
						await typeOutput(STATIC_COMMANDS.help(isMobile));
						return;
					}
					const page = Object.hasOwn(MAN_PAGES, args[0]) ? MAN_PAGES[args[0]] : undefined;
					if (page) {
						appendLine("output", `\n  ${args[0].toUpperCase()}(1)\n\n  ${page}\n`);
					} else {
						appendLine("error", `No manual entry for ${args[0]}`);
					}
					return;
				}

				case "cat": {
					if (!args[0]) {
						appendLine("output", "Usage: cat <filename>\n\n  Try: 'cat about.txt' or 'ls' to see files");
						return;
					}
					const target = Object.hasOwn(CAT_FILES, args[0]) ? CAT_FILES[args[0]] : undefined;
					if (target) {
						await typeOutput(STATIC_COMMANDS[target](isMobile));
					} else {
						appendLine("error", `cat: ${args[0]}: No such file or directory`);
					}
					return;
				}

				case "cd": {
					if (!args[0]) {
						appendLine(
							"output",
							"\n  This is a single-page portfolio terminal.\n  All content is accessible from the root directory.\n\n  Try: 'ls' to see what's here."
						);
						return;
					}
					const dir = Object.hasOwn(CD_DIRS, args[0]) ? CD_DIRS[args[0]] : undefined;
					if (dir) {
						await typeOutput(STATIC_COMMANDS[dir](isMobile));
					} else {
						appendLine("error", `cd: ${args[0]}: No such directory`);
					}
					return;
				}

				case "history": {
					const entries = commandHistory
						.slice(-20)
						.map((c, i) => `  ${String(i + 1).padStart(3)}  ${c}`)
						.join("\n");
					appendLine("output", entries || "  No commands yet this session.");
					return;
				}

				case "cowsay":
					appendLine(
						"output",
						buildCowsay(rawArgs || "Moo. Hire Austin. He builds agent systems.")
					);
					return;

				case "sudo":
					appendLine(
						"error",
						"visitor is not in the sudoers file. This incident will be reported."
					);
					appendLine("output", "  (well, except for one specific command... 🤫)");
					return;

				case "rm":
					appendLine("error", "rm: permission denied (this portfolio is load-bearing)");
					return;

				case "vim":
				case "vi":
				case "nano":
				case "emacs":
					setVimMode(true);
					appendLine("ascii", VIM_SCREEN);
					return;

				case "exit":
				case "logout":
				case "quit":
					return close();

				case "matrix":
					await runMatrix();
					return;

				case "--help":
				case "-h":
				case "?":
					await typeOutput(STATIC_COMMANDS.help(isMobile));
					return;
			}

			// Single-word static commands
			const handler = Object.hasOwn(STATIC_COMMANDS, lower) ? STATIC_COMMANDS[lower] : undefined;
			if (handler) {
				await typeOutput(handler(isMobile));
				return;
			}

			const suggestion = lower.length <= 32 ? suggestCommand(lower) : null;
			appendLine(
				"error",
				`Command not found: ${trimmed}.${
					suggestion ? ` Did you mean '${slash ? '/' : ''}${suggestion}'?` : ""
				} Type /help for commands.`
			);
		},
		[
			appendLine,
			commandHistory, chat, close, guide, history, start, visit, directory, current,
			handleAskCommand,
			isMobile,
			runAgentSimulation,
			runMatrix,
			typeOutput,
			vimMode,
		]
	);

	// Interrupt whatever is running (Ctrl+C)
	const interrupt = useCallback(() => {
		if (isTyping) {
			cancelRef.current = true;
			abortRef.current?.abort();
			appendLine("error", "^C");
			// Keep the command locked until its async task has observed cancellation.
		} else {
			appendLine("input", `$ ${currentInput}^C`);
			setCurrentInput("");
		}
	}, [appendLine, currentInput, isTyping]);

	const searching = picker === "history";
	const options = searching
		? searchHistory(commandHistory, currentInput).map(value => ({ value, label: "Recall" }))
		: picker === "commands" ? completions(currentInput, argumentsByName) : [];
	const active = options[selected];
	const showMenu = !isTyping && (searching || options.length > 0);

	useEffect(() => {
		if (showMenu) optionsRef.current?.children[selected]?.scrollIntoView({ block: "nearest" });
	}, [selected, showMenu, currentInput]);

	function update(value: string, show = false) {
		setCurrentInput(value);
		setHistoryIndex(-1);
		setSelected(0);
		setPicker(!vimMode && (show || value.trimStart().startsWith("/")) ? "commands" : null);
	}

	function recall(value: string) {
		setCurrentInput(value);
		setPicker(null);
		setSelected(0);
		inputRef.current?.focus();
	}

	function run(value: string) {
		if (isTyping || !value.trim()) return;
		update("");
		draft.current = "";
		inputRef.current?.focus({ preventScroll: true });
		void executeCommand(value);
	}

	function choose(value: string, completeOnly = false) {
		if (searching) return recall(value);
		if (completeOnly || value.endsWith(" ")) {
			update(value);
			if (!value.endsWith(" ") && value !== "/") setPicker(null);
			inputRef.current?.focus();
		} else run(value);
	}

	function submit() {
		if (showMenu && active) choose(active.value);
		else if (!searching) run(currentInput);
	}

	function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
		if (e.nativeEvent.isComposing) return;
		const key = e.key;
		const ctrl = e.ctrlKey ? key.toLowerCase() : "";
		if (key === "Escape" || ctrl === "c") {
			if (ctrl && (window.getSelection()?.toString() || e.currentTarget.selectionStart !== e.currentTarget.selectionEnd)) return;
			if (key === "Escape" && !isTyping && !picker && !currentInput && !vimMode) return;
			e.preventDefault();
			e.stopPropagation();
			if (isTyping) interrupt();
			else if (searching) recall(draft.current);
			else if (ctrl) { interrupt(); update(""); }
			else if (picker) setPicker(null);
			else if (vimMode) { setVimMode(false); update(""); }
			else update("");
			return;
		}
		if (isTyping) {
			if (key === "Enter") e.preventDefault();
			return;
		}
		if (ctrl === "l" || ctrl === "u") {
			e.preventDefault();
			if (ctrl === "l") setHistory([]);
			else update("");
			return;
		}
		if (ctrl === "r" && !vimMode) {
			e.preventDefault();
			if (!searching) {
				draft.current = currentInput;
				setCurrentInput("");
				setSelected(0);
				setPicker("history");
			} else if (options.length) setSelected((selected + 1) % options.length);
			return;
		}
		if (key === "Tab" && !e.shiftKey && active && showMenu) {
			e.preventDefault();
			e.stopPropagation();
			choose(active.value, true);
			return;
		}
		if (!vimMode && !searching && (ctrl === " " || (key === "Tab" && !e.shiftKey && currentInput && !chat))) {
			const matches = completions(currentInput, argumentsByName);
			if (!matches.length || (matches.length === 1 && matches[0].value === currentInput)) return;
			e.preventDefault();
			e.stopPropagation();
			if (matches.length === 1) choose(matches[0].value, true);
			else { setSelected(0); setPicker("commands"); }
			return;
		}
		if (key === "Enter") {
			e.preventDefault();
			submit();
			return;
		}
		if (!showMenu && !chat && !vimMode) {
			konamiRef.current = [...konamiRef.current, key].slice(-KONAMI_SEQUENCE.length);
			if (KONAMI_SEQUENCE.every((k, i) => k.toLowerCase() === konamiRef.current[i]?.toLowerCase())) {
				e.preventDefault();
				konamiRef.current = [];
				update("");
				appendLine("system", "Konami code accepted!");
				typeOutput(STATIC_COMMANDS["sudo hire austin"](isMobile));
				return;
			}
		}
		if (key !== "ArrowUp" && key !== "ArrowDown") return;
		e.preventDefault();
		const step = key === "ArrowUp" ? 1 : -1;
		if (showMenu) {
			if (options.length) setSelected((selected - step + options.length) % options.length);
			return;
		}
		if (chat || !commandHistory.length || (historyIndex === -1 && step < 0)) return;
		if (historyIndex === -1) draft.current = currentInput;
		const next = Math.min(commandHistory.length - 1, Math.max(-1, historyIndex + step));
		setHistoryIndex(next);
		recall(next < 0 ? draft.current : commandHistory[commandHistory.length - 1 - next]);
	}

	return (
		<div className="flex min-h-0 flex-1 flex-col bg-[#0b0c0b] font-mono">
			<div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-xs">
				<span className="text-primary">{vimMode ? "vim" : chat ? "guide / chat" : "visitor@portfolio:~"}</span>
				<span role="status" className="text-zinc-400">{isTyping ? "Working…" : "Simulated shell"}</span>
			</div>
			<div ref={terminalRef} tabIndex={0} role="log" aria-label="Shell command output" aria-busy={isTyping}
				onScroll={event => {
					const el = event.currentTarget;
					follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 36;
					setBelow(!follow.current);
				}}
				className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3 text-[13px] leading-relaxed [scrollbar-width:thin]">
				{history.map((item, index) => (
					<div key={index} className={`mb-2 whitespace-pre-wrap [overflow-wrap:anywhere] ${
						item.type === "input" ? "mt-4 font-semibold text-primary" :
						item.type === "error" ? "text-rose-300" :
						item.type === "ascii" ? "text-primary" :
						item.type === "system" ? "text-amber-200" : "text-zinc-200"
					}`}>{item.content}</div>
				))}
			</div>
			{below && <button className="py-1 text-xs text-primary" onClick={() => {
				const el = terminalRef.current!;
				el.scrollTop = el.scrollHeight;
				setBelow(false);
				follow.current = true;
			}}>↓ Latest output</button>}
			<div className="relative border-t border-white/15 bg-[#161715]">
				{showMenu && <div className="absolute inset-x-2 bottom-full mb-1 overflow-hidden rounded-xl border border-white/20 bg-[#1b1c19] shadow-2xl">
					<div className="flex justify-between px-3 py-2 text-xs text-zinc-400"><span>{searching ? "History search" : "Commands"} · {options.length}</span><span>↑↓ select · Esc cancel</span></div>
					<div ref={optionsRef} role="listbox" id="shell-options" aria-label={searching ? "History" : "Commands"} className="max-h-[min(32dvh,250px)] overflow-y-auto overscroll-contain">
						{options.map(({ value, label }, i) => (
							<button type="button" role="option" id={"shell-item-" + i} key={value} tabIndex={-1} aria-selected={selected === i}
								onMouseDown={e => e.preventDefault()} onClick={() => choose(value)}
								className={`flex min-h-10 w-full items-center justify-between gap-3 px-3 py-2 text-left hover:bg-white/10 ${selected === i ? "bg-primary/15 text-primary" : "text-white"}`}>
								<span className="min-w-0 truncate">{value}</span><span className="truncate text-xs text-zinc-300">{label}</span>
							</button>
						))}
						{!options.length && <p className="p-3 text-xs">No matching commands</p>}
					</div>
				</div>}
				<form onSubmit={e => { e.preventDefault(); submit(); }} className="flex items-center gap-2 px-3 py-2">
					<label htmlFor="portfolio-shell-command" className="text-primary">{searching ? "?" : chat ? "›" : "$"}<span className="sr-only"> Shell command</span></label>
					<input id="portfolio-shell-command" ref={inputRef} value={currentInput}
						role="combobox" aria-autocomplete="list" aria-expanded={showMenu}
						aria-controls={showMenu ? "shell-options" : undefined}
						aria-activedescendant={showMenu && active ? "shell-item-" + selected : undefined}
						onChange={event => {
							if (searching) { setCurrentInput(event.target.value); setSelected(0); }
							else update(event.target.value);
						}}
						onKeyDown={handleKeyDown}
						placeholder={searching ? "Search history" : vimMode ? ":q! to escape" : chat ? "Ask a follow-up…" : "Type / for commands"}
						className="min-h-11 min-w-0 flex-1 rounded-md bg-black/30 px-2 text-base text-white"
						spellCheck={false} autoComplete="off" autoCapitalize="none" autoCorrect="off" />
					{isTyping ? <button type="button" onClick={interrupt} className="min-h-11 px-3 text-rose-300">Stop</button> :
						<button type="submit" disabled={searching ? !active : !currentInput.trim() && !active} className="min-h-11 rounded-md bg-primary px-3 text-sm font-bold text-background disabled:opacity-40">{searching ? "Recall" : chat ? "Send" : "Run"}</button>}
				</form>
				<div className="flex items-center gap-1 overflow-x-auto px-2 pb-1 text-xs text-zinc-300">
					{(searching ? ["Cancel"] : vimMode ? [":q!"] : ["/", "/help", "/ask ", "/projects", "/tour ", "/clear"]).map(command =>
						<button key={command} type="button" disabled={isTyping} className="min-h-9 shrink-0 rounded-md px-2 hover:bg-white/10 hover:text-primary" onClick={() => {
							if (searching) recall(draft.current);
							else choose(command, command === "/");
						}}>{command}</button>
					)}
				</div>
				<p className="hidden border-t border-white/10 px-4 py-2 text-[11px] text-zinc-400 sm:block">Tab complete · ↑↓ history · Ctrl+R search · Esc stop</p>
			</div>
		</div>
	);
};

export default PortfolioShell;
