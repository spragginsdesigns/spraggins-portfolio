import Image from "next/image";
import { ArrowUpRight, ArrowRight, Monitor, Smartphone, Globe, Puzzle, ChevronDown } from "lucide-react";
import { projects, type Project } from "@/lib/projects";
import { profiles, relatedProjects } from "@/lib/ask/explore";
import { audienceTour, type Directory, type Place } from "@/lib/ask/guide";
import css from "./Explore.module.css";

const platforms = {
	linecrush: [Globe, Smartphone], c2: [Globe], sureword: [Globe, Smartphone, Monitor],
	gunmetal: [Monitor], cities: [Globe], tabs: [Puzzle], gievs: [Globe]
};

function Card({id, visit}: {id: Project; visit: (id: Place) => void}) {
	const project = projects[id];
	const profile = profiles[id];
	return <section className={css.card} aria-label={project.name}>
		<button className={css.cover} onClick={() => visit(profile.preview)} aria-label={"Preview " + project.name}>
			<Image src={project.image} alt={id === "c2" ? "C2 command center mockup" : project.name + " screenshot"} fill sizes="(max-width: 640px) 94vw, 500px" />
			<ArrowUpRight size={16}/>
		</button>
		<div className={css.body}>
			<h3>{project.name}</h3>
			<div className={css.category}>{platforms[id].map((Icon,i) => <Icon key={i} size={13} aria-hidden/>)}{project.category}</div>
			<strong>{project.role}</strong>
			<p>{profile.work}</p>
			<details><summary>Engineering story <ChevronDown size={14}/></summary>
				<ol>{profile.steps.map((step,i) => <li key={step}><strong>{["Problem", "Decision", "Result"][i]}</strong>{step}</li>)}</ol>
				<p>{profile.stack}</p>
			</details>
			<button className={css.open} onClick={() => visit(profile.stop)}>Case study <ArrowRight size={14}/></button>
			<div className={css.links}>{profile.links.map(([label,url]) => <a key={url} href={url} target="_blank" rel="noopener noreferrer">{label} <ArrowUpRight size={12}/></a>)}</div>
		</div>
	</section>;
}

export function TourPicker({start}: {start: (ids: Place[]) => void}) {
	return <details className={css.picker}>
		<summary>Choose a tour by role <ChevronDown size={14}/></summary>
		{["Recruiter", "Engineering manager", "Potential client"].map(role => {
			const stops = audienceTour(role);
			return stops && <button key={role} onClick={() => start(stops)}>{role}<ArrowRight size={14}/></button>;
		})}
	</details>;
}

interface Props {
	directory: Directory;
	story?: string;
	question: string;
	current?: Place;
	stops?: Place[];
	visit: (id: Place) => void;
	start: (ids: Place[]) => void;
	ask: (q: string) => void;
	latest: boolean;
}

export function Explore({directory: places,question,current,stops,story,visit,start,ask,latest}: Props) {
	const ids = relatedProjects(question,current);
	const timeline = story?.split("\n\n");
	const mistake = /mistake|own bug/i.test(question);
	const tour = stops ? (stops.length > 1 ? stops : undefined) : audienceTour(question);
	const target = stops?.[0];
	const suggestions = mistake ? ["What went wrong during LineCrush App Review?", "What broke on Steam Deck in Gunmetal Orbit?"] : ids.length ? [
		...ids.map(id => profiles[id].question),
		"Compare " + projects[ids[0]].name + " and " + (ids[0] === "sureword" ? "LineCrush" : "SureWord"),
		"What did Austin personally build?"
	] : tour?.includes("clients") ? ["How does Two Cities publish changes?", "What notification bug did Austin fix in Gievs?"]
		: tour ? ["What did Austin personally build?", "Tell me about a mistake Austin made.", "How does Austin work with agents?"]
		: ["What did Austin personally build?", "How does Austin work with agents?", "Tell me about a mistake Austin made."];
	return <>
		{timeline && timeline.length >= 4 && <details className={css.incident}>
			<summary>{timeline[0]}</summary>
			<ol>{timeline.slice(1,4).map((part,i) => <li key={i}>{part}</li>)}</ol>
		</details>}
		{mistake && !ids.length && <details className={css.incident}>
			<summary>Account linking · May 20, 2026</summary>
			<ol>
				<li>Discord sign-in failed before it reached the SQL that had worked when run by hand.</li>
				<li>He merged the accounts in one transaction and removed the duplicate before assigning the ID.</li>
				<li>The fix was checked through the real Discord sign-in. Database fixes now have to pass through the real handler.</li>
			</ol>
		</details>}
		{tour ? <section className={css.route} aria-label="Suggested tour">
			{tour.map((id,i) => <button key={id} onClick={() => visit(id)}><span>0{i+1}</span>{places[id].label}<ArrowUpRight size={15}/></button>)}
			<button onClick={() => start(tour)}>Start {tour.length}-stop tour <ArrowRight size={16}/></button>
		</section> : <>
			{ids.length > 0 && <div className={css.grid}>{ids.map(id => <Card key={id} id={id} visit={visit}/>)}</div>}
			{target && target !== current && !ids.some(id => profiles[id].stop === target || profiles[id].preview === target) &&
				<button className={css.open} onClick={() => visit(target)}>Show {places[target].label} <ArrowUpRight size={14}/></button>}
		</>}
		{latest && <div className={css.follow}>{suggestions.filter(q => q !== question && !(ids.length > 1 && q.startsWith("Compare"))).slice(0,2).map(q =>
			<button key={q} onClick={() => ask(q)}>{q}<ArrowRight size={14}/></button>)}</div>}
	</>;
}
