"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Search, X } from "lucide-react";
import { Si1Password, SiMeta, SiPerplexity, SiSteamdeck } from "react-icons/si";
import { filterWork, searchLimit, workAreas, workUrl, type WorkArea, type WorkEntry } from "@/lib/work-index";
import { AreaMark, WorkMark } from "./WorkMarks";
import styles from "./index.module.css";

const brandIcons = {
	"1password": Si1Password,
	meta: SiMeta,
	perplexity: SiPerplexity,
	steamdeck: SiSteamdeck
};

function ProjectIcon({ icon }: Pick<WorkEntry, "icon">) {
	if (typeof icon === "string") {
		return <Image src={icon} width={44} height={44} unoptimized alt="" />;
	}
	const Mark = brandIcons[icon.brand];
	return <Mark size={26} focusable="false" />;
}

function ProjectLinks({ entry }: { entry: WorkEntry }) {
	return (
		<div className={styles.links}>
			{entry.links.map(({ label, href }) => {
				const external = href.startsWith("https://") || href.endsWith(".json");
				const Arrow = external ? ArrowUpRight : ArrowRight;
				const content = <>
					<WorkMark name={label} type="action" />
					<span>{label}<span className="sr-only"> for {entry.name}</span></span>
					<Arrow className={styles.arrow} size={14} aria-hidden />
				</>;
				return external || href.startsWith("/#tour=")
					? <a key={href} href={href}>{content}</a>
					: <Link key={href} href={href} prefetch={false}>{content}</Link>;
			})}
		</div>
	);
}

function Project({ entry }: { entry: WorkEntry }) {
	return (
		<article id={entry.id} aria-labelledby={entry.id + "-title"} className={entry.image ? styles.feature : styles.row}>
			{entry.image && (
				<div className={styles.cover} data-project={entry.id}>
					{entry.id === "sureword" ? <>
						<Image src={entry.image} width={720} height={1565} alt="" sizes="(max-width: 640px) 40vw, 180px" />
						<Image src="/images/work/sureword-reader.webp" width={600} height={1304} alt="" sizes="(max-width: 640px) 40vw, 180px" />
					</> : <Image src={entry.image} fill alt="" sizes="(max-width: 640px) 91vw, (max-width: 940px) 40vw, 410px" />}
				</div>
			)}
			<div className={styles.identity}>
				<span className={styles.icon} data-project-icon={entry.id} aria-hidden="true">
					<ProjectIcon icon={entry.icon} />
				</span>
				<div>
					<p>{entry.kind}</p>
					<h2 id={entry.id + "-title"}>{entry.name}</h2>
				</div>
			</div>
			<div className={styles.description}>
				<p>{entry.summary}</p>
				<ul className={styles.technology} aria-label="Technologies">
					{entry.technology.split(" · ").map(name => (
						<li key={name}><WorkMark name={name} type="technology" />{name}</li>
					))}
				</ul>
				{entry.story && <Link href={entry.story.href} prefetch={false}>
					<WorkMark name={entry.story.label} type="action" />
					<span>{entry.story.label}</span>
					<ArrowRight className={styles.arrow} size={15} aria-hidden />
				</Link>}
			</div>
			<ProjectLinks entry={entry} />
		</article>
	);
}

export default function WorkExplorer({ initialArea, initialQuery }: { initialArea: WorkArea; initialQuery: string }) {
	const [area, setArea] = useState(initialArea);
	const [query, setQuery] = useState(initialQuery);
	const input = useRef<HTMLInputElement>(null);
	const count = useRef<HTMLParagraphElement>(null);
	const results = filterWork(area, query);
	const features = results.filter(item => item.image);
	const rows = results.filter(item => !item.image);
	const active = area !== "all" || query.length > 0;

	function update(nextArea: WorkArea, nextQuery: string) {
		setArea(nextArea);
		setQuery(nextQuery);
		window.history.replaceState(null, "", workUrl(nextArea, nextQuery));
	}

	return (
		<>
			<form method="get" action="/work" role="search" className={styles.controls}
				onSubmit={event => { event.preventDefault(); update(area, query); count.current?.focus(); }}>
				<div className={styles.search}>
					<Search aria-hidden size={20} />
					<input ref={input} aria-label="Search projects" type="search" name="q" autoComplete="off" maxLength={searchLimit}
						value={query} placeholder="Project or technology" onChange={event => setQuery(event.target.value)}
						onBlur={() => update(area, query)} />
					<button type="submit">Search</button>
				</div>
				<div className={styles.filters} role="group" aria-label="Filter projects">
					{(Object.keys(workAreas) as WorkArea[]).map(key => (
						<a key={key} href={workUrl(key, query)} aria-current={key === area ? "true" : undefined}
							onClick={event => {
								if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
								event.preventDefault();
								update(key, query);
							}}>
							<AreaMark area={key} />{workAreas[key]}
						</a>
					))}
				</div>
				{area !== "all" && <input type="hidden" name="area" value={area} />}
			</form>
			<div className={styles.count}>
				<p role="status" ref={count} tabIndex={-1} aria-atomic="true">{results.length} {results.length === 1 ? "project" : "projects"}</p>
				{active && <a href="/work" onClick={event => {
					event.preventDefault();
					update("all", "");
					input.current?.focus();
				}}><X size={15} aria-hidden /> Clear filters</a>}
			</div>
			{features.length > 0 && <div className={styles.features}>
				{features.map(entry => <Project key={entry.id} entry={entry} />)}
			</div>}
			{rows.map(entry => <Project key={entry.id} entry={entry} />)}
			{!results.length && (
				<div className={styles.empty}>
					<h2>No projects match those filters.</h2>
					<p>Try a project name like Tab Sweep or a technology like Kotlin.</p>
					<a href="/work"><AreaMark area="all" />Show all projects <ArrowRight size={17} aria-hidden /></a>
				</div>
			)}
		</>
	);
}
