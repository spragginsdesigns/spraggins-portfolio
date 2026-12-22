"use client";

import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUp, ArrowRight, ArrowLeft, X, Share2, Check, Route } from "lucide-react";
import { track } from "@vercel/analytics";
import { buildDirectory, isPlace, placeForHref, tours, validTour, type DirectoryData, type Place } from "@/lib/ask/guide";
import { usePortfolioWebMcp } from "./usePortfolioWebMcp";
import styles from "./Guide.module.css";

const Panel = dynamic(() => import("../InteractiveTerminal"), { ssr: false });
export type Launch = { question?: string; shell?: boolean; stops?: Place[] };

export function openGuide(detail: Launch = {}) {
	window.dispatchEvent(new CustomEvent("portfolio-guide", { detail }));
}

function Mark() {
	return <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
		<path d="M10 3Q10 12 2 13Q10 14 10 22Q11 14 19 13Q11 12 10 3Z" fill="currentColor"/>
		<path d="M19 2v7m-3.5-3.5h7" />
	</svg>;
}

export function HeroAsk() {
	return <div className={styles.heroAsk}>
		<form onSubmit={event => {
			event.preventDefault();
			const input = event.currentTarget.elements.namedItem("question") as HTMLInputElement;
			openGuide({ question: input.value.trim() });
			input.value = "";
		}}>
			<Mark />
			<input name="question" aria-label="Ask about Austin" placeholder="Ask about Austin’s work…" maxLength={500} autoComplete="off"/>
			<button aria-label="Ask the portfolio guide"><ArrowUp size={19}/></button>
		</form>
		<div className={styles.links}>
			<button onClick={() => openGuide({ stops: tours[2].stops })}><Route size={15}/> Take a guided tour</button>
			<button onClick={() => openGuide({ stops: tours[1].stops })}>Explore my AI work <ArrowRight size={14}/></button>
		</div>
	</div>;
}

type Tour = { stops: Place[]; index: number };

export default function Guide({ data }: { data: DirectoryData }) {
	const places = useMemo(() => buildDirectory(data), [data]);
	const router = useRouter();
	const pathname = usePathname();
	const ids = useMemo(() => Object.keys(places) as Place[], [places]);
	const renderedPath = useRef(pathname);
	useEffect(() => { renderedPath.current = pathname; }, [pathname]);
	const [launch, setLaunch] = useState<Launch>();
	const [open, setOpen] = useState(false);
	const [current, setCurrent] = useState<Place>();
	const [tour, setTour] = useState<Tour>();
	const [status, setStatus] = useState("");
	const [copied, setCopied] = useState(false);
	const [moving, setMoving] = useState(false);
	const [heroAskVisible, setHeroAskVisible] = useState(pathname === "/");
	const opener = useRef<HTMLElement | null>(null);
	const navigation = useRef<AbortController>();
	const marked = useRef<HTMLElement>();
	const clearMark = useCallback(() => {
		marked.current?.removeAttribute("data-guide-highlight");
		marked.current = undefined;
	}, []);

	const cancel = useCallback(() => {
		navigation.current?.abort();
		setMoving(false);
		setStatus("");
		clearMark();
	}, [clearMark]);

	const close = useCallback(() => {
		cancel();
		setOpen(false);
		requestAnimationFrame(() => {
			const launcher = document.querySelector<HTMLElement>("[data-guide-launch], [aria-label='Guided tour'] input");
			const target = opener.current?.isConnected ? opener.current : launcher;
			target?.focus({ preventScroll: true });
			// The launcher can't take focus while the hero ask form stands in for it.
			if (target && document.activeElement !== target) document.querySelector<HTMLElement>("#terminal input")?.focus({ preventScroll: true });
		});
	}, [cancel]);

	const visit = useCallback(async (id: Place, signal?: AbortSignal) => {
		if (signal?.aborted || !isPlace(id, places)) return false;
		cancel();
		const abort = new AbortController();
		navigation.current = abort;
		const dest = places[id];
		const { pathname: path, search, hash } = new URL(dest.href, location.origin);
		const anchor = hash.slice(1);
		const keepFilters = path === "/work" && location.pathname === path && !!anchor && !!document.getElementById(anchor);
		const atTarget = () => location.pathname === path && location.hash === hash &&
			(path !== "/work" || keepFilters || location.search === search);
		setMoving(true);
		setOpen(false);
		if (!atTarget()) {
			if (keepFilters) window.history.pushState(null, "", hash);
			else router.push(dest.href, { scroll: false });
		}
		const until = performance.now() + 12000;
		while (!abort.signal.aborted && !signal?.aborted && performance.now() < until) {
			const section = anchor ? document.getElementById(anchor) : document.querySelector<HTMLElement>("main");
			if (atTarget() && renderedPath.current === path && section) {
				// The case-study gallery uses radio buttons to reveal its figures.
				if (section.hasAttribute("data-gallery-panel")) {
					const label = section.previousElementSibling;
					const input = label instanceof HTMLLabelElement ? label.control : null;
					if (input instanceof HTMLInputElement && input.type === "radio" && !input.form) input.checked = true;
				}
				if (dest.preview && section.dataset.preview !== dest.preview) {
					window.dispatchEvent(new CustomEvent("portfolio-preview", { detail: dest.preview }));
				} else if (section.getClientRects().length) {
					if (section instanceof HTMLDetailsElement) section.open = true;
					if (anchor === "contents") {
						const contents = section.querySelector("details");
						if (contents?.getClientRects().length) contents.open = true;
					}
					section.setAttribute("data-guide-highlight", "");
					section.scrollIntoView({ block: "start", behavior: "instant" });
					marked.current = section;
					const rect = section.getBoundingClientRect();
					if (rect.bottom <= 0 || rect.top >= window.innerHeight) {
						await new Promise(resolve => setTimeout(resolve, 50));
						continue;
					}
					if (section.tabIndex < 0 && !section.hasAttribute("tabindex")) section.tabIndex = -1;
					section.focus({ preventScroll: true });
					setCurrent(id);
					setMoving(false);
					setStatus("Showing " + dest.label);
					track("guide_destination", { id });
					return true;
				}
			}
			await new Promise(resolve => setTimeout(resolve, 50));
		}
		if (!abort.signal.aborted) {
			setMoving(false);
			setTour(undefined);
			if (!signal?.aborted) setStatus("Couldn’t open " + dest.label + ". Try again.");
		}
		return false;
	}, [cancel, router, places]);
	const showExample = useCallback((id: Place, signal?: AbortSignal) => {
		setTour(undefined);
		return visit(id, signal);
	}, [visit]);
	usePortfolioWebMcp(showExample, places);

	const start = useCallback((stops: Place[], index = 0) => {
		if (!validTour(stops, places) || !stops[index]) return;
		setTour({ stops, index });
		setCopied(false);
		void visit(stops[index]);
	}, [visit, places]);

	const show = useCallback((options: Launch = {}) => {
		if (options.stops) return start(options.stops);
		if (document.activeElement instanceof HTMLElement) opener.current = document.activeElement;
		cancel();
		setLaunch(options);
		setOpen(true);
	}, [start, cancel]);

	useEffect(() => {
		const launchGuide = (event: Event) => show((event as CustomEvent<Launch>).detail);
		const readLink = () => {
			const hash = location.hash;
			if (hash === "#terminal") show({ shell: true });
			else if (hash.startsWith("#tour=")) {
				const stops = hash.slice(6).split(",");
				if (validTour(stops, places)) start(stops);
			}
		};
		readLink();
		window.addEventListener("portfolio-guide", launchGuide);
		window.addEventListener("hashchange", readLink);
		return () => {
			window.removeEventListener("portfolio-guide", launchGuide);
			window.removeEventListener("hashchange", readLink);
		};
	}, [show, start, places]);

	useEffect(() => {
		const activePreview = () => {
			const selected = document.getElementById("releases")?.dataset.preview;
			return ids.find(id => selected && places[id].preview === selected);
		};
		const update = () => {
			const path = location.pathname;
			const target = placeForHref(path + location.search + location.hash, undefined, places)
				?? placeForHref(path + location.hash, undefined, places) ?? placeForHref(path, undefined, places);
			setCurrent(location.hash === "#releases" || (!location.hash && !window.scrollY) ? activePreview() ?? target : target);
		};
		update();
		const observer = new IntersectionObserver(entries => {
			for (const entry of entries) {
				const id = placeForHref(location.pathname + "#" + entry.target.id, undefined, places);
				if (id && entry.isIntersecting) setCurrent(entry.target.id === "releases" ? activePreview() : id);
			}
		}, { rootMargin: "-15% 0px -65% 0px" });
		for (const id of ids) {
			const [path, anchor] = places[id].href.split("#");
			const section = anchor && path === pathname && document.getElementById(anchor);
			// File links are explicit destinations. Scrolling past a download or
			// the RSS button shouldn't switch the guide's current page.
			if (section && !section.matches("a, button")) observer.observe(section);
		}
		const preview = document.getElementById("releases");
		const tabs = new MutationObserver(() => setCurrent(activePreview()));
		if (preview) tabs.observe(preview, { attributes: true, attributeFilter: ["data-preview"] });
		window.addEventListener("hashchange", update);
		return () => { observer.disconnect(); tabs.disconnect(); window.removeEventListener("hashchange", update); };
	}, [pathname, ids, places]);

	// The hero ask form does the launcher's job, and on phones the two overlap.
	useEffect(() => {
		const form = document.querySelector("#terminal form");
		if (!form) return setHeroAskVisible(false);
		const observer = new IntersectionObserver(([entry]) => setHeroAskVisible(entry.isIntersecting), { rootMargin: "-64px 0px 0px" });
		observer.observe(form);
		return () => observer.disconnect();
	}, [pathname]);

	const end = useCallback(() => { cancel(); setTour(undefined); }, [cancel]);
	useEffect(() => {
		const escape = (e: KeyboardEvent) => {
			if (e.key === "Escape") open ? close() : end();
		};
		window.addEventListener("keydown", escape);
		window.addEventListener("popstate", end);
		return () => {
			window.removeEventListener("keydown", escape);
			window.removeEventListener("popstate", end);
		};
	}, [open, end, close]);
	useEffect(() => () => navigation.current?.abort(), []);
	useEffect(() => {
		if (!status || tour) return;
		const timer = setTimeout(cancel, 4800);
		return () => clearTimeout(timer);
	}, [status, tour, cancel]);
	const stop = tour && places[tour.stops[tour.index]];
	return <>
		{launch && <Panel directory={places} open={open} launch={launch} current={tour ? tour.stops[tour.index] : current}
			tourProgress={tour && `Stop ${tour.index + 1} of ${tour.stops.length}`} close={close} visit={showExample} start={start}/>}
		{!open && (tour && stop ? <aside className={styles.tour} aria-label="Guided tour">
			<div className={styles.row}>
				<span>STOP {tour.index + 1} / {tour.stops.length}</span>
				<button aria-label="Copy tour link" onClick={async () => {
					const link = location.origin + "/#tour=" + tour.stops.join(",");
					try { await navigator.clipboard.writeText(link); setCopied(true); }
					catch { window.prompt("Copy this tour link", link); }
				}}>{copied ? <Check size={16}/> : <Share2 size={16}/>} {copied ? "Copied" : "Share"}</button>
				<button onClick={end} aria-label="End tour"><X size={18}/></button>
			</div>
			<div aria-live="polite"><strong>{stop.label}</strong>{(moving || stop.note) && <p>{moving ? "Opening this stop…" : stop.note}</p>}</div>
			<form key={tour.stops[tour.index]} onSubmit={event => {
				event.preventDefault();
				const input = event.currentTarget.elements.namedItem("question") as HTMLInputElement;
				show({ question: input.value.trim() });
			}}>
				<input name="question" aria-label={"Ask about " + stop.label} placeholder="Ask about this stop…" maxLength={500} autoComplete="off" disabled={moving}/>
				<button disabled={moving} aria-label="Send question"><ArrowUp size={18}/></button>
			</form>
			<div className={styles.row}>
				<button disabled={!tour.index || moving} onClick={() => start(tour.stops, tour.index - 1)}><ArrowLeft size={14}/> Back</button>
				<button disabled={moving} onClick={() => show()}><Mark/> Open chat</button>
				<button disabled={moving} className={styles.next} onClick={() => {
					if (tour.index + 1 < tour.stops.length) start(tour.stops, tour.index + 1);
					else { track("guide_completed", { stops: tour.stops.length }); end(); }
				}}>{tour.index + 1 === tour.stops.length ? "Finish" : "Next"} <ArrowRight size={14}/></button>
			</div>
		</aside> : <div className={styles.dock} data-directory={pathname === "/work" || undefined} data-hero-ask={heroAskVisible || undefined}>
			{(status || moving) && <div role="status">{moving ? "Opening…" : status}<button aria-label="Dismiss" onClick={end}><X size={16}/></button></div>}
			<button data-guide-launch className={styles.launch} onClick={() => show()} aria-label="Ask about Austin"><Mark/><span>Ask about Austin</span></button>
		</div>)}
	</>;
}
