"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, ArrowUpRight, Search, X } from "lucide-react";
import { ProjectIcon } from "@/components/ProjectIcon";
import { filterWork, isWorkArea, searchLimit, workAreas, workUrl, type WorkArea, type WorkEntry } from "@/lib/work-index";
import { AreaMark, TechnologyList, WorkMark } from "@/components/WorkMarks";
import styles from "./index.module.css";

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
					</> : <Image src={entry.image} fill
						alt={entry.id === "c2" ? "C2 command center mockup with active jobs, decisions and releases" : ""}
						sizes="(max-width: 640px) 94vw, (max-width: 1328px) 42vw, 512px" />}
				</div>
			)}
			<div className={styles.identity}>
				<ProjectIcon id={entry.id} />
				<div>
					<p>{entry.kind}</p>
					<h2 id={entry.id + "-title"}>{entry.name}</h2>
				</div>
			</div>
			<div className={styles.description}>
				<p>{entry.summary}</p>
				<TechnologyList items={entry.technology.split(" · ")} className={styles.technology} />
				{entry.story && <Link href={entry.story.href} prefetch={false} className={entry.id === "c2" ? styles.galleryLink : undefined}>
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
	const params = useSearchParams();
	// A guide visit or Back can reuse this component after a local filter
	// changed the URL with replaceState. Reveal the requested card again.
	useEffect(() => {
		const nextArea = params?.get("area");
		setArea(isWorkArea(nextArea) ? nextArea : "all");
		setQuery(params?.get("q")?.slice(0, searchLimit) ?? "");
	}, [params]);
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
					<input ref={input} aria-label="Search projects" type="search" name="q" autoComplete="off" maxLength={searchLimit}
						value={query} placeholder="Project or technology" onChange={event => setQuery(event.target.value)}
						onBlur={() => update(area, query)} />
					<button type="submit"><Search aria-hidden size={16} />Search</button>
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
