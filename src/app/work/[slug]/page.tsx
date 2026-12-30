import type { Metadata } from "next";
import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
	ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, BriefcaseBusiness, CalendarDays,
	Eraser, ListChecks, Rocket, TextCursorInput
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import C2Gallery from "@/components/C2Gallery";
import MembershipReplay from "@/components/MembershipReplay";
import { BrandIcon, StoreBadge } from "@/components/BrandIcon";
import { caseStudies, caseStudySlugs, isCaseStudySlug } from "@/lib/case-studies";
import { getEngineeringPage } from "@/lib/engineering-pages";
import { slugifyHeading } from "@/lib/article-headings";
import { projects } from "@/lib/projects";
import { NavigationIcon } from "@/components/NavigationIcon";
import { ProjectIcon } from "@/components/ProjectIcon";
import { TechnologyList } from "@/components/WorkMarks";
import { ChapterIcon } from "./ChapterIcon";
import styles from "./work.module.css";

const BASE_URL = "https://www.spragginsdesigns.xyz";
const relatedEngineering = {
	linecrush: ["/engineering/ai-agents", "/engineering/mobile", "/engineering/infrastructure"],
	sureword: ["/engineering/mobile", "/services/ai-agent-development", "/services/api-integration"],
	"game-development": ["/engineering/infrastructure", "/services/custom-software"],
	independent: ["/services/custom-software", "/services/web-development", "/fresno-web-design"]
};
type PageProps = { params: { slug: string } };

export function generateStaticParams() {
	return caseStudySlugs.map((slug) => ({ slug }));
}

export function generateMetadata({ params }: PageProps): Metadata {
	if (!isCaseStudySlug(params.slug)) return {};
	const study = caseStudies[params.slug];
	const title = params.slug === "linecrush" ? "LineCrush: Product Engineering, Native Apps & C2 | Austin Spraggins" : `${study.name} case study | Austin Spraggins`;
	const url = `${BASE_URL}/work/${params.slug}`;
	const images = [{ url: study.cover, width: 1536, height: 1024, alt: `${study.name} case study cover` }];

	return {
		title,
		description: study.description,
		alternates: { canonical: url },
		openGraph: {
			title,
			description: study.description,
			url,
			siteName: "Austin Spraggins",
			type: "article",
			publishedTime: study.published,
			modifiedTime: study.updated,
			locale: "en_US",
			images
		},
		twitter: {
			card: "summary_large_image",
			title,
			description: study.description,
			creator: "@spragginsdesign",
			images
		}
	};
}

function GalleryIcon({ label }: { label?: string }) {
	const Icon = label === "Review" ? ListChecks : label === "Rename" ? TextCursorInput : Eraser;
	return <Icon size={15} aria-hidden="true" />;
}

function IndependentProjects() {
	return (
		<nav id="featured-independent" className={styles.showcase} aria-label="Featured independent projects">
			{([
				{ href: "#tab-sweep", icon: "tab-sweep", src: projects.tabs.image, label: "Tab Sweep" },
				{ href: "#filesteward", icon: "filesteward", src: "/images/work/filesteward-review.webp", label: "FileSteward AI" },
				{ href: "#client-delivery", icon: "two-cities", src: projects.cities.image, label: "Two Cities Off Road" }
			] as const).map(({ href, src, label, icon }) => (
				<a key={href} href={href}>
					<span className={styles.showcaseImage}><Image src={src} alt="" fill priority sizes="(max-width: 800px) 54vw, 340px" /></span>
					<ProjectIcon id={icon} />{label} <ArrowDown size={15} aria-hidden="true" />
				</a>
			))}
		</nav>
	);
}

function StudyLink({ href, label }: { href: string; label: string }) {
	if (href.startsWith("/")) {
		return <Link href={href}><BrandIcon href={href} size={18} />{label}<ArrowRight size={14} aria-hidden="true" /></Link>;
	}

	return <a href={href}><BrandIcon href={href} size={18} />{label}<ArrowUpRight size={14} aria-hidden="true" /></a>;
}

export default function CaseStudyPage({ params }: PageProps) {
	if (!isCaseStudySlug(params.slug)) notFound();
	const slug = params.slug;
	const study = caseStudies[slug];
	const webLinks = study.links.filter((link) => !link.badgeProduct);
	const storeLinks = study.links.filter((link) => link.badgeProduct);
	const url = `${BASE_URL}/work/${slug}`;
	const jsonLd = {
		"@context": "https://schema.org",
		"@graph": [
			{
				"@type": "Article",
				"@id": `${url}#article`,
				headline: `${study.name} | ${study.title}`,
				datePublished: study.published,
				dateModified: study.updated ?? "2026-11-18",
				description: study.description,
				url,
				mainEntityOfPage: url,
				image: `${BASE_URL}${study.cover}`,
				author: { "@type": "Person", name: "Austin Spraggins", url: BASE_URL }
			},
			{
				"@type": "BreadcrumbList",
				itemListElement: [
					{ "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
					{ "@type": "ListItem", position: 2, name: `${study.name} case study`, item: url }
				]
			}
		]
	};

	return (
		<div className={styles.page}>
			<a href="#case-study" className={styles.skipLink}>Skip to case study</a>
			<Header />
			<main id="case-study" className={styles.main}>
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
				/>
				<div className={styles.container}>
					<Link href="/work" className={styles.backLink}>
						<ArrowLeft size={15} aria-hidden="true" /> All projects
					</Link>
					<article>
						<header className={styles.hero}>
							<div className={styles.heroCopy}>
								<p className={styles.eyebrow}><BrandIcon href={`/work/${slug}`} size={30} />{study.name}</p>
								<h1>{study.title}</h1>
								<p className={styles.intro}>{study.intro}</p>
								<div className={styles.links}>
									{webLinks.map((link) => <StudyLink key={link.href} {...link} />)}
									{storeLinks.length > 0 && (
										<div className={styles.storeLinks}>
											{storeLinks.map((link) => (
												<StoreBadge key={link.href} href={link.href} product={link.badgeProduct ?? study.name} className={styles.storeBadge} />
											))}
										</div>
									)}
								</div>
							</div>
							{slug === "independent" ? <IndependentProjects /> : <figure className={styles.cover}>
								<div className={styles.coverFrame}>
									<Image src={study.cover} alt="" fill priority sizes="(max-width: 800px) calc(100vw - 36px), (max-width: 1250px) 50vw, 620px" />
								</div>
							</figure>}
						</header>
						<dl className={styles.facts}>
							<div><dt><BriefcaseBusiness size={15} aria-hidden="true" />Role</dt><dd>{study.role}</dd></div>
							<div><dt><Rocket size={15} aria-hidden="true" />Shipped</dt><dd>{study.result}</dd></div>
							<div><dt><CalendarDays size={15} aria-hidden="true" />Timeline</dt><dd>{study.period}</dd></div>
						</dl>

						<div className={styles.readingLayout}>
							<aside className={styles.rail}>
								<nav id="chapters" aria-labelledby="chapter-nav-title">
									<p className={styles.eyebrow} id="chapter-nav-title">In this case study</p>
									<ul>
										<li><a href="#milestones"><ChapterIcon id="milestones" />Milestones <ArrowDown size={13} aria-hidden="true" /></a></li>
										{study.sections.map(({ id, label }) => (
											<li key={id}><a href={`#${id}`}><ChapterIcon id={id} />{label} <ArrowDown size={13} aria-hidden="true" /></a></li>
										))}
									</ul>
								</nav>
							</aside>

							<div className={styles.story}>
								<section id="milestones" className={styles.storySection} aria-labelledby="milestones-title">
									<h2 id="milestones-title" className={styles.milestonesTitle}><ChapterIcon id="milestones" />Milestones</h2>
									<ol className={styles.timeline}>
										{study.timeline.map(({ date, event }) => (
											<li key={date}><span>{date}</span><p>{event}</p></li>
										))}
									</ol>
								</section>
								{study.sections.map((section) => (
									<section key={section.id} id={section.id} className={styles.storySection} aria-labelledby={`${section.id}-title`}>
										<p className={styles.eyebrow}><ChapterIcon id={section.id} />{section.featured ?? section.label}</p>
										<h2 id={`${section.id}-title`}>{section.title}</h2>
										{section.featured && section.proof && (
											<div className={styles.featureLinks}>
												{section.proof.slice(0, 2).map(link => <StudyLink key={link.href} {...link} />)}
											</div>
										)}
										<div className={styles.prose}>
											{section.paragraphs.slice(0, section.introLength ?? (section.featured ? 1 : undefined)).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
										</div>
										{slug === "linecrush" && section.id === "c2" && <C2Gallery />}
										{slug === "sureword" && section.id === "membership" && <MembershipReplay />}
										{section.media?.[0]?.shape === "storeScreenshot" ? (
											<fieldset className={styles.gallery}>
												<legend className="sr-only">{section.label} screenshots</legend>
												{section.media.map(({ src, label, alt, caption }, index) => (
													<Fragment key={src}>
														<input className="sr-only" type="radio" name={section.id} id={section.id + index} defaultChecked={index === 0} />
														<label htmlFor={section.id + index}><GalleryIcon label={label} />{label}</label>
														<figure id={section.id + "-" + slugifyHeading(label ?? String(index))} data-gallery-panel className={styles.figure}>
															<a href={src} aria-label={`View full-size ${label} screenshot`}>
																<Image src={src} alt={alt} width={1280} height={800} sizes="(max-width: 800px) 92vw, 900px" />
															</a>
															<figcaption>{caption}</figcaption>
														</figure>
													</Fragment>
												))}
											</fieldset>
										) : section.media && (
											<div className={section.media.length > 1 ? styles.mediaGrid : styles.mediaSingle}>
												{section.media.map(({ src, alt, caption, shape }) => (
													<figure key={src} className={styles.figure}>
														<div className={`${styles.imageFrame} ${styles[shape]}`}>
															<Image src={src} alt={alt} fill sizes={shape === "phone" ? "300px" : shape === "portrait" ? "(max-width: 500px) 42vw, 250px" : "(max-width: 800px) 92vw, 840px"} />
														</div>
														<figcaption>{caption}</figcaption>
													</figure>
												))}
											</div>
										)}
										{(section.featured || section.introLength) && (
											<div className={styles.prose}>
												{section.paragraphs.slice(section.introLength ?? 1).map(paragraph => <p key={paragraph}>{paragraph}</p>)}
											</div>
										)}
										{section.steps && (
											<ol className={styles.steps} aria-label="Workflow">
												{section.steps.map((step) => <li key={step}>{step}</li>)}
											</ol>
										)}
										{section.metrics && (
											<div className={styles.metricBand}>
												<dl className={styles.metrics}>
													{section.metrics.map(({ label, value }) => (
														<div key={label}><dt>{label}</dt><dd>{value}</dd></div>
													))}
												</dl>
												<p className={styles.metricNote}>{section.metricNote}</p>
											</div>
										)}
										{section.proof && (
											<div className={styles.proofLinks}>
												{section.proof.slice(section.featured ? 2 : 0).map((link) => <StudyLink key={link.href} {...link} />)}
											</div>
										)}
									</section>
								))}
								<TechnologyList id="technologies" className={styles.stack} label="Technologies used" items={study.stack} />
							</div>
						</div>
					</article>

					<section className="mt-12 border-t border-border pt-8" aria-labelledby="engineering-links-title">
						<h2 id="engineering-links-title" className="font-heading text-2xl font-semibold">Related engineering and services</h2>
						<ul className="mt-4 flex flex-wrap gap-x-6 gap-y-3">{relatedEngineering[slug].map(path => <li key={path}><Link href={path} className="inline-flex min-h-11 items-center gap-2 text-primary underline underline-offset-4"><NavigationIcon href={path} />{getEngineeringPage(path)?.label}<ArrowRight size={15} aria-hidden="true" /></Link></li>)}</ul>
					</section>
					<section className={styles.moreWork} aria-labelledby="more-work-title">
						<h2 id="more-work-title">More case studies</h2>
						<ul>
							{caseStudySlugs.filter((otherSlug) => otherSlug !== slug).map((otherSlug) => {
								const other = caseStudies[otherSlug];
								return (
									<li key={otherSlug}>
										<Link href={`/work/${otherSlug}`}>
											<span className={styles.thumbnail}>
												<Image src={other.cover} alt="" fill sizes="(max-width: 500px) 96px, (max-width: 1250px) 30vw, 390px" />
											</span>
											<span className={styles.cardTitle}>
												<span className="inline-flex items-center gap-2"><BrandIcon href={`/work/${otherSlug}`} size={18} />{other.name}</span>
												<ArrowRight size={17} aria-hidden="true" />
											</span>
										</Link>
									</li>
								);
							})}
						</ul>
					</section>
				</div>
			</main>
			<Footer />
		</div>
	);
}
