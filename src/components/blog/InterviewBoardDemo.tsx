"use client";

import { useState } from "react";
import { CalendarDays, Check, Circle, Clock3, LayoutDashboard, RotateCcw } from "lucide-react";
import styles from "./InterviewBoardDemo.module.css";

const tasks = [
	{ title: "Send take-home project", timing: "Due Friday" },
	{ title: "Practice the walkthrough", timing: "Target Friday" }
];

export function InterviewBoardDemo() {
	const [done, setDone] = useState<string[]>([]);
	const next = tasks.find(task => !done.includes(task.title));

	return (
		<figure className={styles.demo}>
			<figcaption>
				<LayoutDashboard size={17} aria-hidden="true" />
				Interview Board
				<span>Fictional example</span>
			</figcaption>
			<div className={styles.highlights}>
				<div aria-live="polite" aria-atomic="true">
					<span>Up next</span>
					<strong>{next?.title ?? "All caught up"}</strong>
					<small>{next?.timing ?? "Both tasks are done"}</small>
				</div>
				<div>
					<span>Next interview</span>
					<strong>Technical interview</strong>
					<small>Monday, 11 AM PT</small>
				</div>
			</div>
			<div className={styles.role}>
				<strong>Product engineer</strong>
				<button type="button" onClick={() => setDone([])} disabled={!done.length}>
					<RotateCcw size={14} aria-hidden="true" /> Reset
				</button>
			</div>
			{tasks.map(({ title, timing }) => {
				const checked = done.includes(title);
				const Icon = checked ? Check : Circle;
				return (
					<button className={styles.row} key={title} type="button" aria-pressed={checked}
						onClick={() => setDone(prev => prev.includes(title)
							? prev.filter(item => item !== title) : [...prev, title])}>
						<Icon aria-hidden="true" size={17} />
						<span>{title}</span>
						<small>{checked ? "Done" : timing}</small>
					</button>
				);
			})}
			<div className={styles.row}>
				<CalendarDays aria-hidden="true" size={17} />
				<span>Technical interview</span><small>Scheduled</small>
			</div>
			<div className={styles.row}>
				<Clock3 aria-hidden="true" size={17} />
				<span>Team call</span><small>Waiting on a time</small>
			</div>
		</figure>
	);
}
