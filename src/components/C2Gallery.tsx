"use client";

import { useCallback, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Maximize2, X, ZoomIn, ZoomOut } from "lucide-react";
import styles from "./C2Gallery.module.css";

const screens = [
	{
		label: "Overview", file: "01-overview",
		alt: "C2 command center with running jobs, questions for the founders and recently shipped changes.",
		caption: "Jay and I can see what’s running, what needs an answer and what shipped. Follow DEMO-42, the first job in progress."
	},
	{
		label: "Fleet", file: "02-fleet",
		alt: "Sixteen fictional lanes working in parallel. Lane 01 is verifying a fix for filters that disappear on refresh.",
		caption: "All 16 lanes in this example are busy. One agent is checking the filter fix while others review code, deploy changes and check the live site."
	},
	{
		label: "Issue", file: "03-discussion",
		alt: "The agent reports that refreshing works, but switching accounts on a shared tablet exposes the previous selection.",
		caption: "The original bug is fixed. Then the agent signs in with a second account on the same tablet and sees the first person’s filter. That stops the release."
	},
	{
		label: "Run", file: "04-run",
		alt: "Run plan with four of six steps complete. The agent retested both accounts on desktop and mobile and started review.",
		caption: "I can open the run and see what the agent tried. After the second fix, all six checks pass and the code goes into review."
	},
	{
		label: "Activity", file: "05-activity",
		alt: "Issue history from the failed mobile check through the linked fix, retest, code review, deployment and live check.",
		caption: "The timeline shows where the mobile check failed, which change fixed it and when that change reached production."
	},
	{
		label: "Release", file: "06-release",
		alt: "The same commit appears in the code change and production deployment. The agent reports the live result.",
		caption: "The agent repeats the original steps on the live site. Refresh keeps the filter. Signing out clears it for the next person."
	}
];

export default function C2Gallery() {
	const [index, setIndex] = useState(0);
	const [zoom, setZoom] = useState(false);
	const dialog = useRef<HTMLDialogElement>(null);
	const screen = screens[index];
	const src = "/images/work/c2/" + screen.file + ".png";
	const move = (by: number) => setIndex(current => (current + by + screens.length) % screens.length);
	const positionImage = useCallback((pane: HTMLDivElement | null) => {
		if (!pane || !zoom) return;
		// Skip the left navigation when zooming in, keeping the full image scrollable.
		pane.scrollLeft = pane.scrollWidth * (230 / 1440);
	}, [zoom]);

	function navigate(event: KeyboardEvent, focusLabel = false) {
		const by = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
		if (!by || event.altKey || event.ctrlKey || event.metaKey || (zoom && event.target === event.currentTarget.querySelector("[data-zoom]"))) return;
		event.preventDefault();
		move(by);
		if (focusLabel) {
			const buttons = event.currentTarget.querySelectorAll("button");
			buttons[(index + by + screens.length) % screens.length].focus();
		}
	}

	return (
		<figure id="c2-gallery" className={styles.gallery} aria-label="C2 walkthrough">
			<div className={styles.heading}>
				<strong>Inside C2</strong>
				<span>Mockups with fictional data</span>
			</div>
			<div className={styles.choices} role="group" aria-label="Choose a C2 screen" onKeyDown={event => navigate(event, true)}>
				{screens.map(({ label }, i) => (
					<button key={label} type="button" aria-pressed={index === i} onClick={() => setIndex(i)}>{label}</button>
				))}
			</div>
			<a className={styles.preview} href={src} aria-label={`Expand ${screen.label} mockup`}
				onClick={event => {
					if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !dialog.current?.showModal) return;
					event.preventDefault();
					dialog.current.showModal();
					setZoom(window.matchMedia("(max-width: 680px) and (orientation: portrait)").matches);
				}}>
				<Image key={src} src={src} width={2880} height={1800} sizes="(max-width: 800px) 100vw, 1100px" alt={screen.alt} />
				<span><Maximize2 size={15} /> Expand</span>
			</a>
			<figcaption aria-live="polite">{screen.caption}</figcaption>
			<dialog ref={dialog} className={styles.viewer} aria-label="Expanded C2 mockups"
				onKeyDown={event => navigate(event)} onClose={() => setZoom(false)}>
				<div className={styles.controls}>
					<strong aria-live="polite">{index + 1} / {screens.length} &nbsp; {screen.label}</strong>
					<button type="button" aria-label="Previous screen" onClick={() => move(-1)}><ArrowLeft /></button>
					<button type="button" aria-label="Next screen" onClick={() => move(1)}><ArrowRight /></button>
					<button type="button" aria-label={zoom ? "Fit screen" : "Zoom in"} onClick={() => setZoom(!zoom)}>{zoom ? <ZoomOut /> : <ZoomIn />}</button>
					<button type="button" aria-label="Close viewer" onClick={() => dialog.current?.close()}><X /></button>
				</div>
				<div ref={positionImage} className={styles.canvas} key={src + zoom} data-zoom={zoom} tabIndex={zoom ? 0 : -1}>
					<Image src={src} width={2880} height={1800} alt={screen.alt} unoptimized />
				</div>
				<p>{screen.caption}</p>
			</dialog>
		</figure>
	);
}
