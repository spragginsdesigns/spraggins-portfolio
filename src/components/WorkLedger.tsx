"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Activity } from "lucide-react";
import { Card } from "@/components/ui/card";
import snapshotJson from "@/data/work-ledger.json";
import {
	WORK_LEDGER_URL,
	addDays,
	formatClock,
	formatHours,
	formatInt,
	formatLongDate,
	formatRelative,
	formatShortDate,
	formatUpdatedAt,
	hasPresence,
	indexLedger,
	isNewerLedger,
	isWorkLedger,
	recentDays,
	summarize,
	type LedgerIndex,
	type WorkLedger as WorkLedgerData
} from "@/lib/work-ledger";
import { HeroStats, SecondaryStats, buildSecondaryTiles } from "@/components/work-ledger/StatTiles";
import YearHeatmap from "@/components/work-ledger/YearHeatmap";
import RecentDaysChart from "@/components/work-ledger/RecentDaysChart";
import BucketBreakdown from "@/components/work-ledger/BucketBreakdown";
import WorkScale from "@/components/work-ledger/WorkScale";

const EMPTY_LEDGER: WorkLedgerData = {
	version: 1,
	generatedAt: "1970-01-01T00:00:00Z",
	timezone: "America/Los_Angeles",
	dayStartHour: 4,
	idleGapMinutes: 30,
	agentTrackingSince: "1970-01-01",
	buckets: ["LineCrush", "LineCrush Games", "SureWord", "Client sites", "Personal & tooling"],
	days: []
};

// The bundled snapshot is what the static HTML renders; a malformed file must
// never take the homepage down, so it degrades to the empty state.
const SNAPSHOT: WorkLedgerData = isWorkLedger(snapshotJson) ? snapshotJson : EMPTY_LEDGER;

const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

function machinesPhrase(machines: number | undefined): string {
	if (machines === undefined || machines < 2 || !Number.isInteger(machines)) return "my machines";
	return `my ${NUMBER_WORDS[machines] ?? formatInt(machines)} machines`;
}

const panel = "bg-card/30 backdrop-blur-sm border-border/50";

const rise = (delay: number) => ({
	initial: { opacity: 0, y: 20 },
	whileInView: { opacity: 1, y: 0 },
	transition: { duration: 0.5, delay },
	viewport: { once: true }
});

const DataTable: React.FC<{
	index: LedgerIndex;
	end: string;
	agentTrackingSince: string;
	presenceSince: string | null;
}> = ({ index, end, agentTrackingSince, presenceSince }) => {
	const rows = useMemo(() => recentDays(index, end, 30).reverse(), [index, end]);
	const heads = [
		"First prompt",
		"Last prompt",
		"First to last, hours",
		"At the computer, hours",
		"Active prompting, hours",
		"Prompts",
		"Agent hours",
		"Peak agents",
		"Agent actions",
		"Contributions"
	];
	return (
		<details id="work-table" className="rounded-xl border border-border/50 bg-card/20 text-sm">
			<summary className="cursor-pointer select-none rounded-xl px-5 py-3.5 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
				Show the last 30 days as a table
			</summary>
			<div className="overflow-x-auto px-5 pb-5">
				<table className="w-full min-w-[1040px] text-left tabular-nums">
					<caption className="sr-only">Daily work log, last 30 days, newest first</caption>
					<thead className="text-xs text-muted-foreground">
						<tr className="border-b border-border/50">
							<th scope="col" className="py-2 pr-4 font-medium">
								Date
							</th>
							{heads.map((h) => (
								<th key={h} scope="col" className="py-2 pl-4 text-right font-medium">
									{h}
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{rows.map((day) => {
							const tracked = day.date >= agentTrackingSince;
							const cells = [
								formatClock(day.start) || "n/a",
								formatClock(day.end) || "n/a",
								formatHours(day.span),
								hasPresence(day.date, presenceSince) ? formatHours(day.active) : "n/a",
								formatHours(day.hours),
								formatInt(day.prompts),
								tracked ? formatHours(day.agentHours) : "n/a",
								tracked ? formatInt(day.peakAgents) : "n/a",
								tracked ? formatInt(day.toolCalls) : "n/a",
								formatInt(day.contributions)
							];
							return (
								<tr key={day.date} className="border-b border-border/20 last:border-0">
									<th scope="row" className="py-1.5 pr-4 font-normal text-foreground">
										{formatLongDate(day.date)}
									</th>
									{cells.map((value, i) => (
										<td key={heads[i]} className="py-1.5 pl-4 text-right">
											{value}
										</td>
									))}
								</tr>
							);
						})}
					</tbody>
				</table>
			</div>
		</details>
	);
};

const WorkLedger: React.FC = () => {
	const [ledger, setLedger] = useState<WorkLedgerData>(SNAPSHOT);
	const [now, setNow] = useState<number | null>(null);

	useEffect(() => {
		const controller = new AbortController();
		fetch(WORK_LEDGER_URL, { signal: controller.signal })
			.then((res): Promise<unknown> | null => (res.ok ? res.json() : null))
			.then((data) => {
				if (isWorkLedger(data)) {
					setLedger((current) => (isNewerLedger(data, current) ? data : current));
				}
			})
			// The bundled snapshot is a complete fallback, so a failed refresh is silent.
			.catch(() => undefined);
		return () => controller.abort();
	}, []);

	// The relative "updated" text reads the clock, so it only appears after
	// hydration; the server and first client render share the absolute time.
	useEffect(() => {
		setNow(Date.now());
		const timer = window.setInterval(() => setNow(Date.now()), 60_000);
		return () => window.clearInterval(timer);
	}, []);

	const index = useMemo(() => indexLedger(ledger), [ledger]);
	const summary = useMemo(() => summarize(ledger, index, now), [ledger, index, now]);
	const updatedAbsolute = formatUpdatedAt(ledger.generatedAt, ledger.timezone);
	const presenceSince = ledger.presenceSince ?? null;

	return (
		<section id="work-log" className="relative overflow-hidden bg-background py-24 text-foreground">
			<div
				aria-hidden="true"
				className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[min(900px,100%)] -translate-x-1/2 rounded-full bg-primary/[0.06] blur-3xl"
			/>
			<div className="container relative mx-auto px-4">
				<motion.div {...rise(0)} className="mb-12 text-center md:mb-14">
					{summary !== null && updatedAbsolute ? (
						<p className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/[0.06] px-3.5 py-1.5 text-xs text-muted-foreground">
							<span className="relative flex h-2 w-2" aria-hidden="true">
								<span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
								<span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
							</span>
							<span>
								Measured hourly, updated{" "}
								{/* ICU builds differ in the space before AM/PM, so server and browser text may not match byte for byte. */}
								<time dateTime={ledger.generatedAt} title={updatedAbsolute} suppressHydrationWarning>
									{now !== null ? formatRelative(ledger.generatedAt, now) : updatedAbsolute}
								</time>
							</span>
						</p>
					) : null}
					<h2 className="mb-4 font-heading text-4xl font-bold md:text-5xl">Daily Work Log</h2>
					<p className="mx-auto max-w-2xl text-lg text-muted-foreground">
						Measured from real activity across {machinesPhrase(ledger.machines)} and updated through the day:
						when each day starts and ends, how much of it I spend actively prompting my coding agents, and
						what ships.
					</p>
				</motion.div>

				{summary === null ? (
					<Card className={`${panel} mx-auto max-w-xl p-8 text-center`}>
						<Activity className="mx-auto mb-3 h-8 w-8 text-primary" aria-hidden="true" />
						<h3 className="mb-2 text-xl font-bold">Collecting data</h3>
						<p className="text-sm text-muted-foreground">
							The log is warming up. Daily hours, prompts and contributions will show up here as soon as the
							first day is recorded.
						</p>
					</Card>
				) : (
					<div className="space-y-6">
						<HeroStats summary={summary} index={index} />

						<SecondaryStats tiles={buildSecondaryTiles(summary, ledger.agentTrackingSince)} />

						<motion.div id="heatmap" {...rise(0.1)}>
							<Card className="rounded-2xl border-primary/15 bg-card/40 p-5 shadow-[0_0_80px_-30px_hsl(var(--primary)/0.35)] backdrop-blur-sm md:p-8">
								<YearHeatmap
									index={index}
									end={summary.latestDate}
									agentTrackingSince={ledger.agentTrackingSince}
									presenceSince={presenceSince}
								/>
							</Card>
						</motion.div>

						<div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
							<motion.div id="recent-days" {...rise(0.1)} className="lg:col-span-3">
								<Card className={`${panel} h-full rounded-2xl p-5 md:p-7`}>
									<RecentDaysChart
										index={index}
										end={summary.latestDate}
										buckets={ledger.buckets}
										agentTrackingSince={ledger.agentTrackingSince}
										presenceSince={presenceSince}
										idleGapMinutes={ledger.idleGapMinutes}
									/>
								</Card>
							</motion.div>
							<motion.div id="breakdown" {...rise(0.15)} className="lg:col-span-2">
								<Card className={`${panel} h-full rounded-2xl p-5 md:p-7`}>
									<BucketBreakdown index={index} end={summary.latestDate} buckets={ledger.buckets} />
									<p className="mt-4 text-xs text-muted-foreground">
										{formatShortDate(addDays(summary.latestDate, -29))} to {formatShortDate(summary.latestDate)}
									</p>
								</Card>
							</motion.div>
						</div>

						<DataTable
							index={index}
							end={summary.latestDate}
							agentTrackingSince={ledger.agentTrackingSince}
							presenceSince={presenceSince}
						/>
					</div>
				)}

				<details id="measurement" className="mt-4 text-sm text-muted-foreground">
					<summary className="w-fit cursor-pointer rounded px-2 py-2 hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
						How the work log is measured
					</summary>
					<p className="max-w-2xl px-2 pb-2 text-sm leading-relaxed">
						First to last prompt is clock time: when I sent the day&apos;s first prompt and when I sent
						its last, breaks included. It is not hours worked. Active prompting only counts the time
						between prompts sent up to {ledger.idleGapMinutes} minutes apart, so a long agent run, a
						review, testing or a call falls outside it and the number reads low. My real working time
						sits between the two.
						{presenceSince
							? ` Time at the computer, measured from keyboard and mouse input with games excluded, fills that gap from ${formatShortDate(addDays(presenceSince, 1))} on.`
							: ""}{" "}
						Agent runtime and GitHub contributions are tracked separately.
					</p>
				</details>
				<WorkScale />
			</div>
		</section>
	);
};

export default WorkLedger;
