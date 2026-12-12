"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import ReleaseFrame, { lineCrushRelease } from "./ReleaseFrame";
import styles from "./ProjectDeck.module.css";

const projects = {
	linecrush: { name: "LineCrush", category: "Sports research", role: "Co-founder & CTO", image: lineCrushRelease.image, href: "/work/linecrush", color: "#57baff", ink: "#043988" },
	sureword: { name: "SureWord", category: "Bible study", role: "Creator & developer", image: "/images/work/editorial-sureword.webp", href: "/work/sureword", color: "#ffd68d", ink: "#4f3017" },
	gunmetal: { name: "Gunmetal Orbit", category: "Space mining", role: "Game developer", image: "/images/games/gunmetal-orbit/screenshot-v2-1.jpg", href: "/games", color: "#ffaf89", ink: "#502b62" },
	tabs: { name: "Tab Sweep", category: "Chrome extension", role: "Creator & developer", image: "/images/work/tab-sweep.webp", href: "/work/independent#tab-sweep", color: "#70efff", ink: "#125163" },
	cities: { name: "Two Cities Off Road", category: "Client website", role: "Web developer", image: "/images/work/two-cities-live.webp", href: "/work/independent#client-delivery", color: "#ffb66c", ink: "#843714" },
	gievs: { name: "Gievs", category: "Website delivery", role: "Product engineering", image: "/images/work/gievs-preview.webp", href: "/work/linecrush#founder-operations", color: "#8df7bd", ink: "#134d40" }
};
type Project = keyof typeof projects;
const home = Object.keys(projects) as Project[];
const services: Project[] = ["cities", "gievs", ...home.filter(id => id !== "cities" && id !== "gievs")];
const spring = { stiffness: 340, damping: 26 };
const number = (value: number) => String(value).padStart(2, "0");

function Cover({ id, lifted, selected }: { id: Project; lifted: boolean; selected: boolean }) {
	const project = projects[id];
	return (
		<span className={styles.face} data-project={id} data-lifted={lifted}
			style={{ "--foil": project.color, "--ink": project.ink } as CSSProperties}>
			<span className={styles.serial}>✦　 {number(home.indexOf(id) + 1)}</span>
			<strong>{project.name}</strong>
			<span className={styles.category}>{project.category}</span>
			<span className={styles.art}>
				<Image src={project.image} fill alt="" sizes="(max-width: 480px) 56vw, 245px"
					priority={selected} draggable={false} />
			</span>
			<span className={styles.signature}>Spraggins Designs　✦</span>
		</span>
	);
}

export default function ProjectDeck({ local = false }: { local?: boolean }) {
	const order = local ? services : home;
	const count = order.length;
	const [index, setIndex] = useState(0);
	const [hover, setHover] = useState<number | null>(null);
	const reduce = useReducedMotion();
	const start = useRef<{ x: number; y: number; horizontal: boolean }>();
	const moved = useRef(false);
	const drag = useMotionValue(0);
	const follow = useSpring(drag, spring);
	const stage = useRef<HTMLDivElement>(null);
	const half = Math.floor(count / 2);
	const slotFor = (i: number) => (i - index + count + half) % count - half;
	const current = order[index];
	const shown = order[hover ?? index];

	useEffect(() => {
		if (local) return;
		function select(event: Event) {
			const next = order.indexOf((event as CustomEvent).detail);
			if (next >= 0) {
				setHover(null);
				setIndex(next);
			}
		}
		window.addEventListener("portfolio-preview", select);
		return () => window.removeEventListener("portfolio-preview", select);
	}, [local, order]);

	function change(next: number) {
		setHover(null);
		setIndex((next + count) % count);
	}

	function move(event: PointerEvent<HTMLDivElement>) {
		if (!event.isPrimary) return;
		const origin = start.current;
		if (origin) {
			const dx = event.clientX - origin.x;
			const dy = event.clientY - origin.y;
			if (!origin.horizontal && Math.max(Math.abs(dx), Math.abs(dy)) > 7) {
				moved.current = true;
				if (Math.abs(dx) <= Math.abs(dy)) return;
				origin.horizontal = true;
				event.currentTarget.setPointerCapture(event.pointerId);
				setHover(null);
			}
			if (origin.horizontal && !reduce) drag.set(Math.sign(dx) * Math.min(event.currentTarget.clientWidth * .055, Math.abs(dx) * .48));
			return;
		}
		if (event.pointerType !== "mouse" || event.buttons) return;
		const target = (event.target as HTMLElement).closest<HTMLElement>("[data-index]");
		if (!target) return setHover(null);
		setHover(Number(target.dataset.index));
		if (reduce) return;
		const face = target.querySelector<HTMLElement>("[data-project]")!;
		const rect = target.getBoundingClientRect();
		const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
		const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
		face.style.setProperty("--rx", (0.5 - y) * 18 + "deg");
		face.style.setProperty("--ry", (x - 0.5) * 20 + "deg");
		face.style.setProperty("--x", x * 100 + "%");
		face.style.setProperty("--y", y * 100 + "%");
	}

	function finish(event: PointerEvent<HTMLDivElement>) {
		if (!event.isPrimary) return;
		if (event.type === "pointerup" && start.current?.horizontal) {
			const distance = event.clientX - start.current.x;
			if (Math.abs(distance) >= 36) change(index - Math.sign(distance));
		}
		start.current = undefined;
		drag.set(0);
	}

	return (
		<section className={styles.deck} aria-label="Featured projects" id={local ? undefined : "releases"}
			data-preview={current} onKeyDown={event => {
				const next = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: count - 1 }[event.key];
				if (next === undefined) return;
				event.preventDefault();
				change(next);
				if (stage.current?.contains(event.target as Node)) {
					requestAnimationFrame(() => stage.current?.querySelector<HTMLElement>(`[data-index="${(next + count) % count}"]`)?.focus({ preventScroll: true }));
				}
			}}>
			<div className={styles.stage} ref={stage}
				onDragStart={event => event.preventDefault()}
				onPointerDown={event => {
					if (!event.isPrimary || event.button !== 0) return;
					moved.current = false;
					start.current = { x: event.clientX, y: event.clientY, horizontal: false };
				}}
				onLostPointerCapture={event => { if (event.target === event.currentTarget) finish(event); }}
				onPointerMove={move} onPointerUp={finish} onPointerCancel={finish}
				onPointerLeave={() => { setHover(null); if (!start.current?.horizontal) start.current = undefined; }}
				onClickCapture={event => { if (moved.current && event.detail) event.preventDefault(); }}>
				{!local && <div aria-hidden="true" className={styles.transfer} data-linecrush-source>
					<ReleaseFrame {...lineCrushRelease} />
				</div>}
				<motion.div className={styles.hand} style={{ x: follow }}>
					{order.map((id, i) => {
						const slot = slotFor(i);
						const distance = Math.abs(slot);
						const lifted = hover === i && !reduce;
						const spread = hover === null || lifted || reduce ? 0 : Math.sign(slot - slotFor(hover)) * 5;
						return (
							<Link key={id} href={projects[id].href} aria-label={projects[id].name}
								className={styles.slot} data-index={i} data-distance={distance} data-active={lifted}
								tabIndex={slot === 0 ? 0 : -1} aria-hidden={distance > 2}
								style={{ "--slot": slot, zIndex: lifted ? 6 : 4 - distance } as CSSProperties}>
								<motion.span initial={false} className={styles.card}
									whileTap={reduce ? undefined : { scale: .97, y: -9 }}
									animate={{ rotate: lifted ? 0 : slot * 8, y: lifted ? -40 : distance * distance * 10,
										x: spread + "%", scale: lifted ? 1.08 : 1 }}
									transition={reduce ? { duration: 0 } : { type: "spring", ...spring }}>
									<Cover id={id} lifted={lifted} selected={slot === 0} />
								</motion.span>
							</Link>
						);
					})}
				</motion.div>
			</div>
			<div className={styles.controls}>
				<button type="button" aria-label="Previous project" onClick={() => change(index - 1)}><ArrowLeft /></button>
				<Link href={projects[shown].href} aria-live="polite" aria-atomic="true">
					<b>{projects[shown].name} <ArrowUpRight size={15} /></b>
					<span>{number((hover ?? index) + 1)} / {number(count)}　 {projects[shown].role}</span>
				</Link>
				<button type="button" aria-label="Next project" onClick={() => change(index + 1)}><ArrowRight /></button>
			</div>
		</section>
	);
}
