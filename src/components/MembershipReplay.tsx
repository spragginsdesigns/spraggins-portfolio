"use client";

import { useState } from "react";
import { replay, sequences } from "@/lib/membership-replay";
import styles from "./MembershipReplay.module.css";

export default function MembershipReplay() {
	const [scenario, setScenario] = useState(0);
	const [index, setIndex] = useState(sequences[0].notices.length - 1);
	const steps = replay(sequences[scenario].notices);
	const { notice, current, reason } = steps[index];
	return (
		<div className={styles.replay}>
			<div className={styles.controls}>
				<label htmlFor="billing-example">Try a sample subscription</label>
				<select id="billing-example" value={scenario} onChange={event => {
					const next = Number(event.target.value);
					setScenario(next);
					setIndex(sequences[next].notices.length - 1);
				}}>
					{sequences.map(({ name }, i) => <option key={name} value={i}>{name}</option>)}
				</select>
			</div>
			<div className={styles.body}>
				<ol aria-label="Updates in arrival order">
					{steps.map(({ notice: item }, i) => (
						<li key={item.label}>
							<button type="button" aria-pressed={index === i} onClick={() => setIndex(i)}>
								<span>{i + 1}</span>{item.label}
							</button>
						</li>
					))}
				</ol>
				<div className={styles.outcome} aria-live="polite" aria-atomic="true">
					<p>Step {index + 1} of {steps.length} · {notice.label}</p>
					<dl>
						<div><dt>Last arrival wins</dt><dd>{notice.plan}</dd></div>
						<div><dt>With the fix</dt><dd>{current.plan}</dd></div>
					</dl>
					<p>{reason}</p>
				</div>
			</div>
			<p className={styles.note}>Choose a step to see the plan at that point. All events are examples. No account or payment is involved.</p>
		</div>
	);
}
