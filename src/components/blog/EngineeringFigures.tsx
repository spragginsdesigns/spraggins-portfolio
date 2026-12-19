import { ArrowRight, GitBranch, Terminal, Workflow } from "lucide-react";
import styles from "./ArticleFeature.module.css";

export function FleetResults() {
	const worked = 4426;
	const measures = [
		["Issues worked", worked],
		["Issues completed", 4206],
		["Runs that shipped commits", 2730]
	] as const;
	return (
		<figure className={styles.evidence}>
			<figcaption><GitBranch size={17} aria-hidden="true" /> June 23 to August 8, 2026</figcaption>
			<div className={styles.measures}>
				{measures.map(([label, count]) => (
					<div key={label}>
						<span>{label}</span>
						<strong>{count.toLocaleString("en-US")}</strong>
						<meter aria-label={label} min={0} max={worked} value={count} />
					</div>
				))}
			</div>
		</figure>
	);
}

export function WorkerHandoff() {
	return (
		<figure className={styles.evidence}>
			<figcaption><Workflow size={17} aria-hidden="true" /> Deploying a new worker</figcaption>
			<div className={styles.comparison}>
				<div><span>Waiting for an empty queue</span><strong>29–43 <small>min</small></strong><p>Three pickup gaps recorded July 3.</p></div>
				<ArrowRight size={22} aria-hidden="true" />
				<div><span>Starting a successor</span><strong>~8 <small>sec</small></strong><p>Running jobs stay with their original worker.</p></div>
			</div>
		</figure>
	);
}

export function ResumeReplay() {
	return (
		<figure className={styles.evidence}>
			<figcaption><GitBranch size={17} aria-hidden="true" /> What the resumed worker found</figcaption>
			<table className={styles.results}>
				<thead><tr><th scope="col">Checkout</th><th scope="col">Local commit</th><th scope="col">Test log</th></tr></thead>
				<tbody>
					<tr><th scope="row">Fresh clone</th><td>Missing</td><td>Missing</td></tr>
					<tr><th scope="row">Retained checkout</th><td>Recovered</td><td>Recovered</td></tr>
				</tbody>
			</table>
			<details className={styles.transcript}>
				<summary><Terminal size={15} aria-hidden="true" /> Show replay output</summary>
				<pre tabIndex={0}><code>{`$ python3 replay_resume.py
Before the fix: remembered commit = False, test log = False
After the fix: remembered commit = True, test log = True`}</code></pre>
			</details>
		</figure>
	);
}
