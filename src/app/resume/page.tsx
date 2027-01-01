import type { Metadata } from "next";
import { portraitImage } from "@/lib/social-images";
import Link from "next/link";
import { ArrowLeft, Bot, BriefcaseBusiness, Download, FileText, GraduationCap, Layers, Mail, MonitorSmartphone } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { BrandIcon } from "@/components/BrandIcon";
import { TechnologyList } from "@/components/WorkMarks";
import { DARK_RESUME_URL, RESUME_URL } from "@/lib/resume";
import { slugifyHeading } from "@/lib/article-headings";
import { PROFILES } from "@/lib/profiles";

const pageUrl = "https://www.spragginsdesigns.xyz/resume";
const title = "Austin Spraggins Résumé | Software Engineer";
const description =
	"Austin Spraggins, software engineer in Fresno, CA. TypeScript, Python, React and PostgreSQL across web, native mobile, real-time data and billing. Read or download the résumé.";

export const metadata: Metadata = {
	title,
	description,
	alternates: { canonical: pageUrl },
	openGraph: {
		title,
		description,
		url: pageUrl,
		type: "profile",
		images: [portraitImage]
	},
	twitter: {
		card: "summary_large_image",
		title,
		description,
		images: [portraitImage]
	}
};

const capabilities = [
	{
		title: "Product engineering",
		icon: Layers,
		items: ["Next.js", "React", "TypeScript", "Node.js", "Python", "PostgreSQL", "Redis", "REST APIs", "Production operations"]
	},
	{
		title: "Applied AI",
		icon: Bot,
		copy: "Launched LineCrush’s ChatGPT integration with 5 read-only tools on a Node.js MCP server. Built a Claude Code and Codex platform with crash recovery, isolated work, tests and release checks."
	},
	{
		title: "Cross-platform delivery",
		icon: MonitorSmartphone,
		copy: "Started and shipped both native LineCrush apps in SwiftUI and Kotlin, stayed hands-on after launch, and managed releases and store review. Built SureWord for web, Android, iPhone, iPad and Mac with Apple Watch and Wear OS companions. Shipped Gunmetal Orbit on Steam and the App Store."
	}
];

const roles: { title: string; company: string; dates: string; intro?: string; points: string[] }[] = [
	{
		title: "Senior Software Engineer, then CTO",
		company: "LineCrush Inc. · Co-Founder",
		dates: "Apr 2024 - Dec 2026",
		intro: "I joined LineCrush as Senior Software Engineer in April 2024, started its Next.js and Python codebase, and became CTO that October. Jay Raynor and I are the co-founders, and I stayed hands-on across the stack.",
		points: [
			"Traced a slow search to a join that rescanned the players table for every result. Moved enrichment into two batched lookups and cut one search from 1.6 seconds to 0.7.",
			"Found duplicate Stripe customers coming from separate checkout paths. Routed all six through one resolver that locks the user row and uses an idempotency key.",
			"Moved slow bot analysis onto a Postgres queue with leases, idempotency keys and a saved-response state, so a failed Discord post retries without rerunning the model.",
			"Built real-time delivery on Postgres LISTEN/NOTIFY to WebSockets, Telegram and Discord. A listener that is down misses the event, so web clients also refetch.",
			"Led the Auth0 to Clerk migration across web, iOS and Android. Kept existing account IDs and failed closed on duplicate emails.",
			"Started both native apps in SwiftUI and Kotlin with Jetpack Compose, and automated signed builds, launch tests and store releases. Unit tests in GitHub Actions verify that the release monitor waits for both stores to go live.",
			"Built C2 to replace Linear and migrated about 19,000 issues in 12 days. Connected it to a fleet of Claude Code and Codex agents with isolated workspaces and crash recovery.",
			"Several agents exited with code 143 at the same time. One agent’s cleanup command was matching text in the other agents’ prompts and killing them too. I moved the prompts out of the command arguments and passed them through standard input."
		]
	},
	{
		title: "Full Stack Developer",
		company: "Gelateria Del Centro",
		dates: "Jul 2023 - Apr 2024",
		points: ["Built and maintained the business website, including content updates and search visibility."]
	},
	{
		title: "Web Development Instructor",
		company: "Bitwise Industries / Geekwise Academy",
		dates: "Jan 2022 - Jul 2023",
		points: ["Taught HTML, CSS, JavaScript and React."]
	},
	{
		title: "Web development",
		company: "Effycient and Clovis Community College",
		dates: "2021 - 2022",
		points: ["Built client sites and maintained college web pages."]
	}
];

export default function ResumePage() {
	return (
		<>
			<Header />
			<main className="min-h-screen bg-background text-foreground">
			<section className="mx-auto max-w-6xl px-4 pb-20 pt-24 md:px-8 md:pt-32">
				<Link
					href="/"
					className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
				>
					<ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to portfolio
				</Link>

				<div className="mt-5 rounded-2xl border border-border bg-card p-5 md:p-10">
					<h1 className="font-heading text-4xl font-bold tracking-tight md:text-6xl">Austin Spraggins</h1>
					<p className="mt-3 max-w-3xl text-xl font-semibold text-primary md:text-2xl">
						Software Engineer | Full-Stack &amp; Applied AI
					</p>
					<p className="mt-2 max-w-3xl text-sm text-muted-foreground md:text-base">
						TypeScript, Python, React, PostgreSQL · Co-Founder at LineCrush
					</p>
					<p className="mt-5 max-w-3xl leading-relaxed">
						I build web and mobile software with TypeScript, React, Python and PostgreSQL. My work at LineCrush
						ranged from system design for real-time sports data to debugging duplicate Stripe customers across
						six checkout paths.{" "}
						<Link
							href="/blog/2026-11-19-linecrush-doesnt-need-me-full-time-anymore"
							className="text-primary underline underline-offset-4"
						>
							LineCrush no longer needs me full time
						</Link>
						, so I&apos;m looking for my next full-time, hands-on engineering job, remote in the US or local to Fresno.
					</p>
					<div className="mt-5 flex flex-wrap gap-3">
						<a
							href={RESUME_URL}
							download
							className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 font-bold text-primary-foreground transition-opacity hover:opacity-90"
						>
							<Download className="h-5 w-5" aria-hidden="true" /> Download résumé PDF
						</a>
						<a
							id="dark-resume-pdf"
							href={DARK_RESUME_URL}
							download
							className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-3 font-semibold transition-colors hover:border-primary/60 hover:text-primary"
						>
							<Download className="h-5 w-5" aria-hidden="true" /> Dark résumé PDF
						</a>
						<a
							href="mailto:spragginsdesigns@gmail.com"
							className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-3 font-semibold transition-colors hover:border-primary/60 hover:text-primary"
						>
							<Mail className="h-5 w-5" aria-hidden="true" /> Get in touch
						</a>
						{([["GitHub", PROFILES.github], ["LinkedIn", PROFILES.linkedin]] as const).map(([label, href]) => (
							<a
								key={label}
								href={href}
								className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-3 font-semibold transition-colors hover:border-primary/60 hover:text-primary"
							>
								<BrandIcon href={href} size={20} /> {label}
							</a>
						))}
					</div>
					<p className="mt-5 text-sm text-muted-foreground">Fresno, California · Pacific Time · Remote in the US, hybrid or on-site around Fresno, or relocating to Texas</p>
				</div>

				<div className="mt-8 grid gap-4 md:grid-cols-3">
					{capabilities.map((capability) => (
						<div key={capability.title} id={slugifyHeading(capability.title)} className="rounded-2xl border border-border/50 bg-card/40 p-6">
							<h2 className="flex items-center gap-2 font-heading text-lg font-semibold">
								<capability.icon size={20} className="shrink-0 text-primary" aria-hidden="true" />
								{capability.title}
							</h2>
							{capability.items
								? <TechnologyList items={capability.items} className="mt-3" />
								: <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{capability.copy}</p>}
						</div>
					))}
				</div>

				<section aria-labelledby="experience" className="mt-12">
					<h2 id="experience" className="flex scroll-mt-24 items-center gap-3 font-heading text-2xl font-bold md:text-3xl">
						<BriefcaseBusiness size={24} className="shrink-0 text-primary" aria-hidden="true" /> Experience
					</h2>
					{roles.map(role => (
						<article key={role.company} className="mt-6 border-t border-border/60 pt-6 md:grid md:grid-cols-[220px_1fr] md:gap-8">
							<p className="text-sm text-muted-foreground md:pt-1">{role.dates}</p>
							<div>
								<h3 className="font-heading text-lg font-semibold">{role.title}</h3>
								<p className="text-sm text-primary">{role.company}</p>
								{role.intro && <p className="mt-3 max-w-3xl leading-relaxed">{role.intro}</p>}
								<ul className="mt-3 max-w-3xl list-disc space-y-2 pl-5 leading-relaxed text-muted-foreground">
									{role.points.map(point => <li key={point}>{point}</li>)}
								</ul>
							</div>
						</article>
					))}
				</section>

				<section aria-labelledby="open-source" className="mt-12">
					<h2 id="open-source" className="flex scroll-mt-24 items-center gap-3 font-heading text-2xl font-bold md:text-3xl">
						<Layers size={26} className="shrink-0 text-primary" aria-hidden="true" /> Open source
					</h2>
					<p className="mt-6 max-w-3xl leading-relaxed">
						I’ve had five pull requests merged into{" "}
						<Link className="text-primary underline underline-offset-4" href="/work/independent#uncaged">Uncaged</Link>{" "}
						and five into{" "}
						<Link className="text-primary underline underline-offset-4" href="/work/independent#tty7">tty7</Link>.
						In Uncaged, I fixed a Rust slash command that dropped the selected skill, arguments and references.
						In tty7, I added a shortcut to jump to the agent waiting longest for input.
					</p>
				</section>

				<section aria-labelledby="education" className="mt-12">
					<h2 id="education" className="flex scroll-mt-24 items-center gap-3 font-heading text-2xl font-bold md:text-3xl">
						<GraduationCap size={26} className="shrink-0 text-primary" aria-hidden="true" /> Education
					</h2>
					<div className="mt-6 border-t border-border/60 pt-6 md:grid md:grid-cols-[220px_1fr] md:gap-8">
						<p className="text-sm text-muted-foreground md:pt-1">2021</p>
						<div>
							<h3 className="font-heading text-lg font-semibold">A.S., Information Systems: Web Design</h3>
							<p className="text-sm text-primary">Clovis Community College</p>
						</div>
					</div>
				</section>

				<nav aria-label="Selected work" className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-primary">
					<Link className="inline-flex items-center gap-2 underline underline-offset-4" href="/work"><BrandIcon href="/work" size={18} /> Browse all projects</Link>
					<Link className="inline-flex items-center gap-2 underline underline-offset-4" href="/work/linecrush"><BrandIcon href="/work/linecrush" size={18} /> LineCrush case study</Link>
					<Link className="inline-flex items-center gap-2 underline underline-offset-4" href="/work/sureword"><BrandIcon href="/work/sureword" size={18} /> SureWord case study</Link>
					<Link className="inline-flex items-center gap-2 underline underline-offset-4" href="/work/game-development"><BrandIcon href="/work/game-development" size={18} /> Game development</Link>
					<Link className="inline-flex items-center gap-2 underline underline-offset-4" href="/work/independent"><BrandIcon href="/work/independent" size={18} /> Client work and public tools</Link>
				</nav>

				<div id="resume-pdf" className="mt-12 overflow-hidden rounded-2xl border border-border/60 bg-background">
					<object
						data={RESUME_URL}
						type="application/pdf"
						aria-label="Austin Spraggins engineering resume PDF preview"
						className="h-[70vh] min-h-[520px] w-full md:h-[900px]"
					>
						<p className="p-6 text-foreground">
							<a href={RESUME_URL} className="inline-flex items-center gap-2 underline"><FileText aria-hidden="true" size={16} />Open the résumé PDF</a>
						</p>
					</object>
				</div>
			</section>
			</main>
			<Footer />
		</>
	);
}
