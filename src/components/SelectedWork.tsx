import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Code2, GitPullRequest, Images, Search, Store } from "lucide-react";
import { BrandIcon } from "@/components/BrandIcon";
import { SiSteam, SiWakatime } from "react-icons/si";
import { NavigationIcon } from "./NavigationIcon";
import { ProjectIcon } from "./ProjectIcon";
import { TechnologyList, WorkMark } from "./WorkMarks";
import { projects, type ProjectId } from "@/lib/projects";
import { c2Gallery, workIndex } from "@/lib/work-index";
import { FMT, GUNMETAL_ORBIT, STATS } from "@/lib/stats";
import styles from "./Portfolio.module.css";
import ReleaseFrame, { lineCrushRelease } from "./ReleaseFrame";

const evidence = [
	{
		value: `${STATS.lineCrushEditorHours.toLocaleString("en-US")}+`,
		icon: SiWakatime,
		label: "WakaTime editor hours on LineCrush",
		href: "https://wakatime.com/badge/github/spragginsdesigns/Context-Pro-AI.svg"
	},
	{
		value: "1.6s to 0.7s",
		icon: Search,
		label: "A slow search, before and after",
		href: "/work/linecrush#slow-search"
	},
	{
		value: `${STATS.firstGameToSteamDays} days`,
		icon: SiSteam,
		label: "First playable build to Steam",
		href: "/#game-spotlight"
	}
];

function ProjectSummary({ project, role, id, children }: {
	project: ProjectId;
	role: string;
	id?: string;
	children: ReactNode;
}) {
	const entry = workIndex.find(item => item.id === project);
	if (!entry) throw new Error("Missing featured project " + project);
	return (
		<>
			<div className={styles.projectIdentity}>
				<ProjectIcon id={project} />
				<div>
					<p className={styles.projectRole}>{role}</p>
					<h3 id={id}>{entry.name}</h3>
				</div>
			</div>
			{children}
			<TechnologyList className={styles.projectStack} items={entry.technology.split(" · ")} />
		</>
	);
}

export default function SelectedWork() {
	return (
		<section id="projects" aria-labelledby="selected-work-title" className={styles.selected} tabIndex={-1}>
			<div className={styles.wrap}>
				<div className={styles.sectionHeading}>
					<h2 id="selected-work-title" className={styles.sectionTitle}>Selected work</h2>
					<Link href="/work" className={styles.textAction}><NavigationIcon href="/work" />Browse all projects <ArrowRight size={17} aria-hidden="true" /></Link>
				</div>
				<article id="linecrush" className={styles.leadCase} aria-labelledby="linecrush-lead-title">
					<div className={styles.leadCopy}>
						<ProjectSummary project="linecrush" id="linecrush-lead-title" role="Co-Founder &amp; Engineer">
							<p className={styles.projectTitle}>From the first codebase to a live research platform</p>
							<p className={styles.projectText}>
								I started the Next.js and Python codebase and built LineCrush with Jay. I traced a slow search to a join
								that rescanned the players table and cut one search from 1.6 seconds to 0.7. I also built real-time
								delivery and checkout, and started both native apps in SwiftUI and Kotlin.
							</p>
						</ProjectSummary>
						<Link className={styles.textAction} href="/work/linecrush">
							<WorkMark name="Case study" type="action" />Read the LineCrush case study <ArrowRight size={17} aria-hidden="true" />
						</Link>
					</div>
					<div className={styles.previewStage} data-linecrush-destination>
						<ReleaseFrame {...lineCrushRelease} />
					</div>
				</article>

				<dl className={styles.evidence}>
					{evidence.map(({ value, label, href, icon: Icon }) => (
						<div key={label}>
							<dt className={styles.evidenceLabel}><Icon size={15} aria-hidden="true" />{label}</dt>
							<dd>
								<a href={href} aria-label={`${value} ${label}`}>
									{value} <ArrowRight size={15} aria-hidden="true" />
								</a>
							</dd>
						</div>
					))}
				</dl>

				<section id="ai-systems" aria-labelledby="fleet-title">
					<Link href={c2Gallery.story.href} className={styles.fleet} aria-labelledby="fleet-action">
						<div className={styles.fleetPreview}>
							<Image src={c2Gallery.image} alt="C2 command center mockup showing active jobs, decisions and releases"
								width={2880} height={1800} sizes="(max-width: 900px) 92vw, (max-width: 1328px) 52vw, 680px" />
							<p className={styles.fleetFact}>
								<span><strong>{FMT.fleetJobsWithCommitLinks}</strong> completed fleet jobs with a recorded commit link</span>
								<time dateTime={STATS.verifiedDate}>As of {FMT.fleetDate}</time>
							</p>
						</div>
						<div>
							<ProjectSummary project="c2" id="fleet-title" role="LineCrush · Developer tooling">
								<p className={styles.projectText}>
									I built our engineering agent fleet and C2, the issue tracker we use in place of Linear.
									Jay and I can open an issue, see what the agent tested and check which change made it to production.
								</p>
							</ProjectSummary>
							<span className={styles.primaryAction} id="fleet-action">
								<Images size={17} aria-hidden="true" />{c2Gallery.story.label} <ArrowRight size={17} aria-hidden="true" />
							</span>
						</div>
					</Link>
				</section>

				<article id="sureword" className={styles.project} data-project="sureword">
					<div className={styles.projectCopy}>
						<ProjectSummary project="sureword" role="Creator &amp; Engineer">
							<p className={styles.projectTitle}>A personal devotional for your daily walk with God</p>
							<p className={styles.projectText}>
								I built SureWord to help you apply Scripture to what you’re facing today. Its AI draws on your Bible reading,
								questions and notes to prepare a devotional for you each day. You can read it on the web, iPhone, iPad, Mac and Android, or dictate a verse note on Apple Watch or a paired Wear OS watch.
							</p>
						</ProjectSummary>
						<Link className={styles.textAction} href="/work/sureword">
							<WorkMark name="Case study" type="action" />Explore SureWord <ArrowRight size={17} aria-hidden="true" />
						</Link>
					</div>
					<div className={styles.projectMedia}>
						<Image src="/images/work/sureword-study.webp" alt="SureWord on iPhone answering a study question with Scripture citations"
							width={720} height={1565} sizes="(max-width: 640px) 145px, 180px" />
					</div>
				</article>

				<article className={styles.game} id="game-spotlight">
					<div className={styles.gameMedia}>
						<Image src="/images/games/gunmetal-orbit/screenshot-v2-1.jpg" alt="Gunmetal Orbit gameplay: a final-wave boss fight around the mining station"
							fill sizes="(max-width: 760px) 100vw, 48vw" />
					</div>
					<div className={styles.gameCopy}>
						<ProjectSummary project="gunmetal-orbit" role="Commercial game · Steam and App Store">
							<p className={styles.projectText}>
								I designed and developed Gunmetal Orbit in Godot for Steam Deck first and took it from the first
								playable build to a paid Steam release in {STATS.firstGameToSteamDays} days. I added support for Apple silicon
								Macs, then brought the game to iPhone and iPad with touch controls and mid-wave saves.
							</p>
						</ProjectSummary>
						<div className={styles.actions}>
							<Link href="/work/game-development" className={styles.textAction}><WorkMark name="Case study" type="action" />Read the game development case study <ArrowRight size={17} aria-hidden="true" /></Link>
							<Link href="/games" className={styles.textAction}><WorkMark name="Gameplay" type="action" />Explore the game <ArrowRight size={17} aria-hidden="true" /></Link>
							<a href={GUNMETAL_ORBIT.steamUrl} className={styles.textAction}><WorkMark name="Steam" type="action" /> Steam <ArrowUpRight size={17} aria-hidden="true" /></a>
							<a href={GUNMETAL_ORBIT.appStoreUrl} className={styles.textAction}><WorkMark name="App Store" type="action" />iPhone and iPad <ArrowUpRight size={17} aria-hidden="true" /></a>
						</div>
					</div>
				</article>

				<article className={styles.game} id="tab-sweep" aria-labelledby="tab-sweep-title">
					<div className={styles.sweepArt}>
						<Image src={projects.tabs.banner} width={1400} height={560}
							alt="A black cat knocking browser tabs off a ledge"
							sizes="(max-width: 760px) 100vw, 48vw" />
					</div>
					<div className={styles.gameCopy}>
						<ProjectSummary project="tab-sweep" id="tab-sweep-title" role="Chrome Web Store · Free and open source">
							<p className={styles.projectText}>
								Claude and Codex kept leaving tab groups in my bookmarks bar even after I closed their
								windows. I got tired of deleting them one at a time, so I built Tab Sweep. You can
								rename the groups you want to keep, delete the rest in one click or set a rule to
								clear groups with “Codex” in the name as they close.
							</p>
						</ProjectSummary>
						<div className={styles.actions}>
							<a href={projects.tabs.storeUrl} className={styles.primaryAction}><WorkMark name="Add to Chrome" type="action" />Add to Chrome <ArrowUpRight size={16} aria-hidden="true" /></a>
							<Link href={projects.tabs.href} className={styles.textAction}><WorkMark name="How it works" type="action" />How it works <ArrowRight size={16} aria-hidden="true" /></Link>
							<a href={projects.tabs.sourceUrl} className={styles.textAction}><WorkMark name="Source" type="action" /> View source <ArrowUpRight size={16} aria-hidden="true" /></a>
						</div>
					</div>
				</article>

				<div className={styles.moreWork}>
					<div id="local-websites">
						<Store size={23} aria-hidden="true" />
						<h3>Paid client work</h3>
						<p>Automated course registration for SaveALife CPR and built a live catalog and inquiry site for Two Cities Off Road.</p>
						<Link href="/work/independent#client-delivery" className={styles.textAction}><NavigationIcon href="/work/independent" />Explore client work <ArrowRight size={16} aria-hidden="true" /></Link>
						<a href="https://twocitiesoffroad.com/" className={styles.textAction}><BrandIcon href="https://twocitiesoffroad.com/" /> Visit Two Cities Off Road <ArrowUpRight size={16} aria-hidden="true" /></a>
						<Link href="/local-websites" className={styles.textAction}><NavigationIcon href="/local-websites" />Mobile apps, websites and custom software <ArrowRight size={16} aria-hidden="true" /></Link>
					</div>
					<div id="open-source">
						<Code2 size={23} aria-hidden="true" />
						<h3>Open source</h3>
						<p>I’ve had five pull requests merged into Uncaged and five into tty7. One fixed a slash command that accepted my question but never sent it to the model. I published react-steam-deck on npm and open-sourced MCP servers for Neon Postgres and Perplexity.</p>
						<Link href="/work/independent#developer-tools" className={styles.textAction}><NavigationIcon href="/work/independent#developer-tools" />Explore public tools <ArrowRight size={16} aria-hidden="true" /></Link>
						<Link href="/work/independent#uncaged" className={styles.textAction}><GitPullRequest size={17} aria-hidden="true" />See the Uncaged pull requests <ArrowRight size={16} aria-hidden="true" /></Link>
						<Link href="/work/independent#tty7" className={styles.textAction}><GitPullRequest size={17} aria-hidden="true" />See the tty7 pull requests <ArrowRight size={16} aria-hidden="true" /></Link>
						<a href="https://www.npmjs.com/package/react-steam-deck" className={styles.textAction}><WorkMark name="npm" type="action" /> Find react-steam-deck on npm <ArrowUpRight size={16} aria-hidden="true" /></a>
					</div>
				</div>
			</div>
		</section>
	);
}
