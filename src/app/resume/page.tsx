import type { Metadata } from "next";
import { portraitImage } from "@/lib/social-images";
import Link from "next/link";
import { ArrowLeft, Bot, Download, FileText, Layers, Mail, MonitorSmartphone } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { BrandIcon } from "@/components/BrandIcon";
import { TechnologyList } from "@/components/WorkMarks";
import { DARK_RESUME_URL, RESUME_URL } from "@/lib/resume";
import { slugifyHeading } from "@/lib/article-headings";

const pageUrl = "https://www.spragginsdesigns.xyz/resume";
const title = "Austin Spraggins Résumé | Senior Software Engineer";
const description =
	"Download Austin Spraggins's engineering résumé. Co-founder and former CTO at LineCrush with full-stack, native mobile, applied AI, and developer tooling experience.";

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
		items: ["Next.js", "React", "TypeScript", "Python", "PostgreSQL", "Redis", "APIs", "Production operations"]
	},
	{
		title: "Applied AI",
		icon: Bot,
		copy: "An autonomous Claude Code and Codex fleet, MCP servers, multi-provider features, retrieval, vision/OCR, model routing, and review gates."
	},
	{
		title: "Cross-platform delivery",
		icon: MonitorSmartphone,
		copy: "Started and shipped both native LineCrush apps, kept coding after launch, and managed releases and store review. Built SureWord for web, Android, iPhone, iPad and Mac with Apple Watch and Wear OS companions. Shipped Gunmetal Orbit on Steam and the App Store."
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
						Senior Software Engineer
					</p>
					<p className="mt-2 max-w-3xl text-sm text-muted-foreground md:text-base">
						Full-Stack Product Engineering · Applied AI · Co-Founder &amp; Former CTO at LineCrush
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
					</div>
					<p className="mt-5 text-sm text-muted-foreground">Fresno, California · Pacific Time · Open to remote, hybrid or in-office work, and to relocating</p>
					<p className="mt-3 max-w-3xl text-sm text-muted-foreground md:text-base">
						<Link
							href="/blog/2026-11-19-linecrush-doesnt-need-me-full-time-anymore"
							className="text-primary underline underline-offset-4"
						>
							LineCrush no longer needs me full time
						</Link>
						, so I&apos;m looking for my next full-time, hands-on engineering job.
					</p>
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

				<nav aria-label="Selected work" className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-primary">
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
