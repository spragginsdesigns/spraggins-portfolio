import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { BrandIcon } from "./BrandIcon";
import { NavigationIcon } from "./NavigationIcon";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { engineeringJsonLd, getEngineeringPage, SITE_URL, type EngineeringPage as PageContent } from "@/lib/engineering-pages";

export function engineeringMetadata(page: PageContent): Metadata {
	const title = `${page.label}${page.kind === "service" && page.path !== "/fresno-web-design" ? " in Fresno" : ""} | Austin Spraggins`;
	const url = SITE_URL + page.path;
	const images = [{ url: page.image, alt: page.imageAlt }];
	return {
		title, description: page.description, alternates: { canonical: url },
		openGraph: { title, description: page.description, url, type: page.kind === "engineering" ? "article" : "website", siteName: "Austin Spraggins", locale: "en_US", images },
		twitter: { card: "summary_large_image", title, description: page.description, images }
	};
}

export default function EngineeringPage({ page }: { page: PageContent }) {
	return (
		<div className="min-h-screen bg-background">
			<a href="#page-content" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-primary focus:p-3 focus:text-background">Skip to content</a>
			<Header />
			<main id="page-content" className="mx-auto max-w-[79.5rem] px-5 pt-28 pb-20 md:px-9">
				<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(engineeringJsonLd(page)).replace(/</g, "\\u003c") }} />
				<nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap gap-2 text-sm text-muted-foreground"><Link href="/" className="inline-flex items-center gap-1.5 hover:text-primary"><NavigationIcon href="/" />Home</Link><span aria-hidden="true">/</span><span>{page.label}</span></nav>
				<article>
					<header className="grid items-center gap-9 border-b border-border pb-12 lg:grid-cols-[1.2fr_1fr]">
						<div>
							<p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.16em] text-primary"><NavigationIcon href={page.path} size={20} />{page.label} · Austin Spraggins</p>
							<h1 className="mt-4 max-w-[18ch] font-heading text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">{page.title}</h1>
							<p className="mt-6 max-w-[64ch] leading-8 text-muted-foreground">{page.intro}</p>
							<div className="mt-7 flex flex-wrap gap-3"><Link href="/#contact" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-background"><NavigationIcon href="/#contact" />{page.kind === "service" ? "Discuss your project" : "Talk engineering"}<ArrowRight size={16} aria-hidden="true" /></Link><Link href="/resume" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-5 py-3 text-sm hover:border-primary"><NavigationIcon href="/resume" />View résumé</Link></div>
						</div>
						<figure className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-card"><Image src={page.image} alt={page.imageAlt} fill priority sizes="(max-width: 1024px) 90vw, 520px" className="object-contain" /></figure>
					</header>
					<div className="grid gap-12 py-12 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-20">
						<aside className="space-y-8">
							<nav id="contents" aria-label="On this page"><h2 className="text-xs font-semibold uppercase tracking-widest text-primary">On this page</h2><ul className="mt-3 space-y-3 text-sm leading-6 text-muted-foreground">{page.sections.map(section => <li key={section.id}><a href={`#${section.id}`} className="inline-flex items-start gap-2 hover:text-primary"><ArrowDown className="mt-1 shrink-0 text-primary" size={16} aria-hidden="true" />{section.title}</a></li>)}</ul></nav>
							<div id="scope-list"><h2 className="text-xs font-semibold uppercase tracking-widest text-primary">{page.kind === "service" ? "Project scope" : "Topics"}</h2><ul className="mt-3 space-y-3 text-sm leading-6 text-muted-foreground">{page.scope.map(item => <li key={item} className="flex items-start gap-2"><Check size={16} aria-hidden="true" className="mt-1 shrink-0 text-primary" />{item}</li>)}</ul></div>
						</aside>
						<div className="max-w-[76ch] space-y-14">
							{page.sections.map(section => (
								<section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`}>
									<h2 id={`${section.id}-title`} className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">{section.title}</h2>
									<div className="mt-5 space-y-4 leading-8 text-muted-foreground">
										{section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
									</div>
									<ul aria-label={`Evidence for ${section.title}`} className="mt-5 flex flex-wrap gap-x-5 gap-y-3">
										{section.links.map(link => {
											const Arrow = link.href.startsWith("/") ? ArrowRight : ArrowUpRight;
											return (
												<li key={link.href}>
													<Link href={link.href} className="inline-flex min-h-11 items-center gap-1.5 text-sm text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary">
														<BrandIcon href={link.href} size={18} />{link.label}
														<Arrow className="shrink-0" size={14} aria-hidden="true" />
													</Link>
												</li>
											);
										})}
									</ul>
								</section>
							))}
							<section className="rounded-xl border border-border bg-card/40 p-6 sm:p-8" aria-labelledby="checks-title"><h2 id="checks-title" className="font-heading text-xl font-semibold">{page.checkTitle}</h2><ol className="mt-5 list-decimal space-y-4 pl-5 leading-7 text-muted-foreground">{page.checks.map(check => <li key={check}>{check}</li>)}</ol></section>
						</div>
					</div>
				</article>
				<section className="border-t border-border pt-10" aria-labelledby="related-title"><h2 id="related-title" className="font-heading text-2xl font-semibold">Related work and services</h2><ul className="mt-5 grid gap-4 md:grid-cols-3">{page.related.map(path => { const related = getEngineeringPage(path); return related ? <li key={path}><Link href={path} className="flex h-full min-h-20 items-center justify-between gap-3 rounded-xl border border-border p-5 hover:border-primary"><span className="flex min-w-0 items-center gap-2 [overflow-wrap:anywhere]"><NavigationIcon href={path} size={19} />{related.label}</span><ArrowRight size={17} className="shrink-0 text-primary" aria-hidden="true" /></Link></li> : null; })}</ul></section>
				<section className="mt-12 rounded-xl border border-primary/25 bg-primary/5 p-7 sm:p-10" aria-labelledby="contact-title"><h2 id="contact-title" className="font-heading text-2xl font-semibold">{page.kind === "service" ? "Start with what you need to get done." : "Want to go deeper on the work?"}</h2><p className="mt-4 max-w-[72ch] leading-7 text-muted-foreground">{page.contact}</p><Link href="/#contact" className="mt-5 inline-flex min-h-11 items-center gap-2 text-primary underline underline-offset-4"><NavigationIcon href="/#contact" />Contact Austin<ArrowRight size={16} aria-hidden="true" /></Link></section>
			</main>
			<Footer />
		</div>
	);
}
