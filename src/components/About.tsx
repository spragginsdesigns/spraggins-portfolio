import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, GraduationCap, MapPin, Presentation, Store, Truck, Layers, Users, type LucideIcon } from "lucide-react";
import { BrandIcon } from "@/components/BrandIcon";
import { NavigationIcon } from "./NavigationIcon";
import { chapters } from "@/lib/journey";
import styles from "./About.module.css";

const journeyIcons: Record<string, LucideIcon> = {
	"Before tech": Truck,
	"2021": GraduationCap,
	"Jan 2022 - Jul 2023": Presentation,
	"2023 - 2024": Store,
	"2024 - today": Users,
	"2026": Layers
};

function JourneyIcon({ period }: { period: string }) {
	const Icon = journeyIcons[period] ?? Layers;
	return <Icon size={17} aria-hidden="true" />;
}

export default function About() {
	return (
			<section id="about" aria-labelledby="about-heading" className={styles.about}>
				<div className={styles.container}>
					<div className={styles.sectionLabel}>
						<span className={styles.location}><MapPin className="mr-2 inline" size={14} aria-hidden="true" />Fresno, California</span>
					</div>
					<header className={styles.header}>
						<h2 id="about-heading">From the road<br />to building <span>products.</span></h2>
						<p>
							I didn&apos;t take a straight path into software. I drove trucks,
							went back to college, taught web development, and started building
							products of my own. I&apos;m still learning every day.
						</p>
					</header>
					<Image
						src="/images/work/sierra.webp"
						alt=""
						width={2172}
						height={724}
						sizes="(max-width: 1422px) 90vw, 1280px"
						className={styles.panorama}
					/>
					<div className={styles.storyGrid}>
						<aside id="values" className={styles.context} aria-label="What matters to me">
							<div className={styles.personal}>
								<span className={styles.smallLabel}>The reason behind it</span>
								<h3>A father.<br />A believer.<br />A builder.</h3>
								<p>
									I&apos;m a father of two, and being there for my children matters
									more to me than any title. After a difficult period in my life,
									I found faith in Jesus Christ and a renewed purpose.
								</p>
								<p>
									I want to serve God, provide for my family, and build things
									that help people. That&apos;s what I&apos;m working toward.
								</p>
								<Link href="/faith" className={styles.personalLink}>
									<NavigationIcon href="/faith" />My faith and testimony <ArrowUpRight size={16} aria-hidden="true" />
								</Link>
							</div>
							<div id="consistency" className={styles.consistency}>
								<span className={styles.smallLabel}>Showing up / 2025</span>
								<p className={styles.commitDays}>355<span> / 365</span></p>
								<p>Days with a LineCrush commit under my name.</p>
								<p>During the build-out I remember some weeks going past 100 hours between engineering and running the business.</p>
								<p className={styles.measurementNote}>
									From the commit history, checked November 17, 2026. Commit
									timestamps show which days I was active.
								</p>
								<a href="#work-log" className={styles.textLink}>
									<NavigationIcon href="/#work-log" />See the measured work log <ArrowUpRight size={16} aria-hidden="true" />
								</a>
							</div>
						</aside>
						<ol className={styles.timeline}>
							{chapters.map((chapter) => (
								<li id={chapter.id} key={chapter.id} className={styles.chapter}>
									<div className={styles.chapterMeta}>
										<JourneyIcon period={chapter.period} /><span>{chapter.period}</span>
									</div>
									<h3>{chapter.title}</h3>
									<p>{chapter.text}</p>
									<div className={styles.chapterFooter}>
										<span>{chapter.footnote}</span>
										{chapter.href && (
											<Link href={chapter.href} className={styles.textLink}>
												<BrandIcon href={chapter.href} size={16} />
												{chapter.linkLabel} <ArrowUpRight size={15} aria-hidden="true" />
											</Link>
										)}
									</div>
								</li>
							))}
						</ol>
					</div>
				</div>
			</section>
	);
}
