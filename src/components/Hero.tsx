import { HeroAsk } from "./ask/Guide";
import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, FileText, MapPin } from "lucide-react";
import { PROFILES } from "@/lib/profiles";
import { BrandIcon } from "./BrandIcon";
import styles from "./Portfolio.module.css";
import { NavigationIcon } from "./NavigationIcon";
import ProjectDeck from "./ProjectDeck";

export default function Hero() {
	return (
		<section className={styles.hero} aria-labelledby="portfolio-title">
			<div className={styles.wrap}>
				<div className={styles.heroGrid}>
					<div className={styles.heroCopy}>
						<div className={styles.identity}>
							<Image
								src="/images/work/austin-spraggins.webp"
								alt=""
								width={52}
								height={52}
								className={styles.portrait}
							/>
							<div>
								<h1 id="portfolio-title">Austin Spraggins</h1>
								<span><MapPin size={12} aria-hidden="true" /> Fresno, California</span>
							</div>
						</div>
						<p className={styles.heroHeadline}>Senior Software Engineer<br /><span>Full-Stack &amp; Applied&nbsp;AI</span></p>
						<p className={styles.role}>TypeScript, Python, React, PostgreSQL<br />Co-Founder at LineCrush</p>
						<p className={styles.intro}>
							I build, run and debug production software across web, native mobile, real-time data and billing.
							I joined LineCrush as Senior Software Engineer, became CTO and stayed hands-on.
						</p>
						<p className={styles.intro}>
							<strong>I’m looking for a full-time engineering job on a team.</strong>{" "}
							Remote in the US, local to Fresno, or relocating to Texas.
						</p>
						<div className={styles.actions}>
							<Link href="/resume" className={styles.primaryAction}>
								<FileText size={17} aria-hidden="true" /> View résumé
							</Link>
							<a href={PROFILES.github} className={styles.secondaryAction}>
								<BrandIcon href={PROFILES.github} size={17} /> GitHub
							</a>
							<a href={PROFILES.linkedin} className={styles.secondaryAction}>
								<BrandIcon href={PROFILES.linkedin} size={17} /> LinkedIn
							</a>
							<a href="#projects" className={styles.textAction}>
								See selected work <ArrowDownRight size={17} aria-hidden="true" />
							</a>
						</div>
						<div id="terminal"><HeroAsk /></div>
						<Link href="/faith" className={styles.faithLink}><NavigationIcon href="/faith" size={13} />Saved by grace through faith in Jesus Christ</Link>
					</div>
					<ProjectDeck />
				</div>
			</div>
		</section>
	);
}
