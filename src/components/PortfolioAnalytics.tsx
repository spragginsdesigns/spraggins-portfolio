"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";
import { RESUME_URL } from "@/lib/resume";
import { isCaseStudySlug } from "@/lib/case-studies";

type Engagement = "visit" | "resume_view" | "resume_download" | "case_view" | "github" | "linkedin" | "ask";
type Context = { visitor: string; session: string; ref: string; active: number; visited?: boolean; route?: string };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const REF = /^[0-9a-f]{24}$/;
const SESSION_KEY = "portfolio_engagement_session";
const VISITOR_KEY = "portfolio_engagement_visitor";
const INACTIVE = 30 * 60 * 1000;
let memory: Context | undefined;

function permitted() {
	return navigator.doNotTrack !== "1" && (window as Window & { doNotTrack?: string }).doNotTrack !== "1"
		&& !(navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl
		&& !/bot|crawler|spider|slurp|headless|preview|facebookexternalhit|lighthouse/i.test(navigator.userAgent);
}

function read(storage: "localStorage" | "sessionStorage", key: string) {
	try { return JSON.parse(window[storage].getItem(key) || "null"); } catch { return null; }
}

function write(storage: "localStorage" | "sessionStorage", key: string, value: unknown) {
	try { window[storage].setItem(key, JSON.stringify(value)); } catch { /* Storage can be disabled. */ }
}

function context(): Context {
	const now = Date.now();
	const url = new URL(location.href);
	const queryRef = url.searchParams.get("ref");
	if (url.searchParams.has("ref")) {
		url.searchParams.delete("ref");
		history.replaceState(history.state, "", url.pathname + url.search + url.hash);
	}
	const incoming = queryRef && REF.test(queryRef) ? queryRef : undefined;
	let saved = memory ?? read("sessionStorage", SESSION_KEY);
	if (!saved || !UUID.test(saved.visitor) || !UUID.test(saved.session) || !(saved.ref === "" || REF.test(saved.ref))
		|| !Number.isFinite(saved.active) || now - saved.active >= INACTIVE || saved.active > now
		|| (incoming !== undefined && incoming !== saved.ref)) {
		const visitor = read("localStorage", VISITOR_KEY);
		const visitorId = visitor && UUID.test(visitor.id) && Number.isFinite(visitor.expires) && visitor.expires > now
			? visitor.id : crypto.randomUUID();
		if (visitorId !== visitor?.id) write("localStorage", VISITOR_KEY, { id: visitorId, expires: now + 90 * 86400000 });
		saved = { visitor: visitorId, session: crypto.randomUUID(), ref: incoming ?? "", active: now };
	}

	saved.active = now;
	memory = saved;
	write("sessionStorage", SESSION_KEY, saved);
	return saved;
}

export function portfolioContext() {
	try {
		if (!permitted()) return undefined;
		const { visitor, session, ref } = context();
		return { visitor, session, ref };
	} catch { return undefined; }
}

function send(event: Engagement, value: Context, project?: string) {
	void fetch("/api/engagement", {
		method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", keepalive: true,
		body: JSON.stringify({ event, ref: value.ref, visitor: value.visitor, session: value.session, ...(project ? { project } : {}) }),
	}).catch(() => {});
}

export function trackPortfolioEvent(event: Engagement, project?: string) {
	try {
		if (!permitted() || document.visibilityState !== "visible") return;
		if (event === "case_view" && (!project || !isCaseStudySlug(project))) return;
		if (event !== "case_view" && project) return;
		const value = context();
		if (!value.visited) {
			value.visited = true;
			write("sessionStorage", SESSION_KEY, value);
			send("visit", value);
		}
		if (event !== "visit") send(event, value, project);
	} catch { /* Analytics must never interrupt navigation or a form. */ }
}

export default function PortfolioAnalytics() {
	const pathname = usePathname();
	const search = useSearchParams();
	const [ready, setReady] = useState(false);
	useEffect(() => {
		const navigation = () => {
			try {
				// Remove referral tokens before loading third-party analytics, even when opted out.
				if (!permitted()) {
					const url = new URL(location.href);
					url.searchParams.delete("ref");
					history.replaceState(history.state, "", url.pathname + url.search + url.hash);
					return;
				}
				if (document.visibilityState !== "visible") return;
				const value = context();
				trackPortfolioEvent("visit");
				if (value.route !== location.pathname) {
					value.route = location.pathname;
					write("sessionStorage", SESSION_KEY, value);
					if (location.pathname === "/resume") trackPortfolioEvent("resume_view");
					const slug = /^\/work\/([a-z0-9-]+)\/?$/.exec(location.pathname)?.[1];
					if (slug && isCaseStudySlug(slug)) trackPortfolioEvent("case_view", slug);
				}
				setReady(true);
			} catch { /* No storage or crypto access must not affect the page. */ }
		};
		navigation();
		document.addEventListener("visibilitychange", navigation);
		window.addEventListener("popstate", navigation);
		return () => { document.removeEventListener("visibilitychange", navigation); window.removeEventListener("popstate", navigation); };
	}, [pathname, search]);
	useEffect(() => {
		let lastActivity = 0;
		const activity = (event: Event) => {
			if (!event.isTrusted || !permitted() || document.visibilityState !== "visible" || Date.now() - lastActivity < 10000) return;
			lastActivity = Date.now();
			trackPortfolioEvent("visit");
		};
		const click = (event: MouseEvent) => {
			if (!event.isTrusted || event.button > 1 || !(event.target instanceof Element)) return;
			const anchor = event.target.closest("a[href]");
			if (!anchor) return;
			const url = new URL(anchor.getAttribute("href")!, location.href);
			if (url.origin === location.origin && url.pathname === RESUME_URL) trackPortfolioEvent("resume_download");
			if (url.hostname === "github.com") trackPortfolioEvent("github");
			if (url.hostname === "linkedin.com" || url.hostname === "www.linkedin.com") trackPortfolioEvent("linkedin");
		};
		document.addEventListener("click", click, true);
		document.addEventListener("auxclick", click, true);
		document.addEventListener("pointerdown", activity, true);
		document.addEventListener("keydown", activity, true);
		return () => {
			document.removeEventListener("click", click, true); document.removeEventListener("auxclick", click, true);
			document.removeEventListener("pointerdown", activity, true); document.removeEventListener("keydown", activity, true);
		};
	}, []);
	return ready ? <Analytics beforeSend={event => {
		if (!permitted()) return null;
		const url = new URL(event.url, location.origin);
		url.searchParams.delete("ref");
		if (url.pathname === "/work") url.searchParams.delete("q");
		return { ...event, url: url.toString() };
	}} /> : null;
}
