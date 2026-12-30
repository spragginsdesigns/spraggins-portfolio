// Server only. The guide reads a page the way a visitor does: from the HTML
// this site serves. Paths come from the destination registry, never from a
// visitor or the model, and the origin is this deployment's own.
import { SITE_URL } from "../engineering-pages";
import type { PortfolioSource } from "../portfolio-answers";
import { isPlace, placeForHref, type Place } from "./guide";
import { findDeniedTerm } from "./output-guard";
import { siteDirectory as places } from "./site-directory";

type Block = { ids: string[]; level?: number; text: string };
export type PageText = { title: string; description: string; blocks: Block[] };

const FETCH_TIMEOUT_MS = 4000;
const CACHE_MS = 10 * 60 * 1000;
const CONTEXT_CHARS = 3500;
const PASSAGE_CHARS = 1400;

const VOID = new Set("area base br col embed hr img input link meta source track wbr".split(" "));
// Controls, menus and decoration repeat on every page and say nothing about it.
const SKIPPED = new Set("script style svg noscript template button select textarea nav form iframe video audio".split(" "));
const INLINE = new Set("a abbr b bdi bdo cite code data dfn em i kbd mark q s samp small span strong sub sup time u var".split(" "));
const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", nbsp: " " };

function decode(text: string) {
	return text.replace(/&(?:#x([0-9a-f]+)|#(\d+)|([a-z]+));/gi, (entity, hex, decimal, name) =>
		hex ? String.fromCodePoint(parseInt(hex, 16)) : decimal ? String.fromCodePoint(Number(decimal)) : ENTITIES[name.toLowerCase()] ?? entity);
}

/** Readable text of the main element, with the IDs of the elements around each block. */
export function parsePage(html: string): PageText | undefined {
	const start = html.search(/<main\b/i);
	if (start < 0) return;
	const blocks: Block[] = [];
	const stack: { tag: string; id?: string; skip: boolean }[] = [];
	let buffer = "";
	let linked = 0;
	const flush = (level?: number) => {
		const text = buffer.replace(/\s+/g, " ").trim();
		// "View résumé" and other link-only lines are navigation, not content.
		const link = !level && linked >= buffer.replace(/\s+/g, "").length;
		buffer = "";
		linked = 0;
		// A private term never reaches the model, even from a published page.
		if (text && !link && !findDeniedTerm(text, "")) blocks.push({ ids: stack.flatMap(item => item.id ? [item.id] : []), level, text });
	};
	const tags = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g;
	tags.lastIndex = start;
	let last = start;
	for (let match = tags.exec(html); match; match = tags.exec(html)) {
		if (!stack.some(item => item.skip)) {
			const text = decode(html.slice(last, match.index));
			buffer += text;
			if (stack.some(item => item.tag === "a")) linked += text.replace(/\s+/g, "").length;
		}
		last = tags.lastIndex;
		const [, closing, name, attributes] = match;
		if (!name) continue;
		const tag = name.toLowerCase();
		if (VOID.has(tag) || attributes.endsWith("/")) {
			if (tag === "br") buffer += " ";
		} else if (!closing) {
			if (!INLINE.has(tag)) flush();
			stack.push({
				tag, id: /\sid="([^"]+)"/.exec(attributes)?.[1],
				skip: SKIPPED.has(tag) || /\s(?:hidden(?:=""|(?=\s|$))|aria-hidden="true")/.test(attributes)
			});
		} else {
			const open = stack.findLastIndex(item => item.tag === tag);
			if (open < 0) continue;
			if (!INLINE.has(tag)) flush(/^h[1-6]$/.test(tag) ? Number(tag[1]) : undefined);
			stack.length = open;
			if (tag === "main") break;
		}
	}
	if (!blocks.length) return;
	return {
		title: decode(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "").trim(),
		description: decode(/<meta\s+name="description"\s+content="([^"]*)"/i.exec(html)?.[1] ?? "").trim(),
		blocks
	};
}

/** Production reads the public site. Elsewhere only this deployment or the local server. */
export function siteOrigin() {
	if (process.env.VERCEL_ENV === "production") return SITE_URL;
	if (process.env.VERCEL_URL) return "https://" + process.env.VERCEL_URL;
	const local = process.env.__NEXT_PRIVATE_ORIGIN;
	return local && /^http:\/\/(?:localhost|127\.0\.0\.1|\[::1\]):\d+$/.test(local) ? local : undefined;
}

const cache = new Map<string, { at: number; page: Promise<PageText | undefined> }>();

/** `path` must be the page part of a registered destination. Resolves to undefined when the page can't be read. */
export function readPage(path: string, signal: AbortSignal, origin = siteOrigin()) {
	if (!origin || !placeForHref(path, undefined, places)) return Promise.resolve(undefined);
	const key = origin + path;
	const hit = cache.get(key);
	if (hit && Date.now() - hit.at < CACHE_MS) return hit.page;
	// A protected preview answers its own server only with the bypass secret Vercel sets for the project.
	const bypass = origin !== SITE_URL && process.env.VERCEL_URL ? process.env.VERCEL_AUTOMATION_BYPASS_SECRET : undefined;
	const page = fetch(origin + path, {
		signal: AbortSignal.any([signal, AbortSignal.timeout(FETCH_TIMEOUT_MS)]), redirect: "error",
		...(bypass && { headers: { "x-vercel-protection-bypass": bypass } })
	})
		.then(async response => {
			if (!response.ok || !response.headers.get("content-type")?.includes("text/html")) {
				await response.body?.cancel();
				return undefined;
			}
			return parsePage(await response.text());
		})
		.catch(() => undefined)
		.then(result => {
			// A missed read is retried on the next question.
			if (!result && cache.get(key)?.page === page) cache.delete(key);
			return result;
		});
	cache.set(key, { at: Date.now(), page });
	return page;
}

function sectionBlocks(page: PageText, anchor: string) {
	const head = page.blocks.findIndex(block => block.level && block.ids.at(-1) === anchor);
	if (head < 0) return page.blocks.filter(block => block.ids.includes(anchor));
	const end = page.blocks.findIndex((block, i) => i > head && block.level && block.level <= page.blocks[head].level!);
	return page.blocks.slice(head, end < 0 ? undefined : end);
}

function join(blocks: Block[], limit: number) {
	let text = "";
	for (const block of blocks) {
		const line = (block.level ? "\n" : "") + block.text;
		if (text.length + line.length > limit) return text ? text.trim() + " …" : line.slice(0, limit) + "…";
		text += line + "\n";
	}
	return text.trim();
}

function plain(text: string) {
	return text.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

const ABOUT_HERE = /\b(?:this|the|current) (?:page|section|part|screen|policy|guide)\b|\b(?:here|on screen|looking at)\b|\b(?:summari[sz]e|explain|what is|what['’]?s|tell me (?:more )?about) (?:this|it)\b/i;

/** What the visitor has open, for the model and for answers when the model is offline. */
export async function pageBrief(id: Place | undefined, question: string, signal: AbortSignal, origin = siteOrigin()) {
	if (!isPlace(id, places)) return;
	const { href, label } = places[id];
	const [path, anchor] = href.split("#");
	const page = await readPage(path, signal, origin);
	if (!page) return;
	const section = anchor && anchor !== "footer" ? sectionBlocks(page, anchor) : [];
	// A link or an empty landmark has no text of its own: describe its page.
	const focused = section.some(block => !block.level && block.text.length > 40);
	const body = focused ? section : page.blocks;
	const heading = focused ? section.find(block => block.level)?.text ?? label : page.blocks.find(block => block.level === 1)?.text ?? label;
	// Sentences only. Labels, tickers and link rows make a poor summary.
	const lead = join(body.filter(block => !block.level && block.text !== page.description
		&& /[a-z][.!?]$/.test(block.text) && block.text.split(" ").length > 8).slice(0, 2), 700);
	const named = plain(label).length > 3 && (" " + plain(question) + " ").includes(" " + plain(label) + " ");
	return {
		context: {
			label, href, title: page.title, description: page.description,
			headings: page.blocks.filter(block => block.level && block.level <= 3).map(block => block.text).slice(0, 30),
			...(focused && { visibleSection: heading }),
			text: join(body, CONTEXT_CHARS)
		},
		source: { label, href } as PortfolioSource,
		here: ABOUT_HERE.test(question),
		specific: named || ABOUT_HERE.test(question),
		fallback: [heading, ...(focused ? [] : [page.description]), lead && "Austin writes, “" + lead.replace(/\n+/g, " ") + "”"].filter(Boolean).join("\n\n")
	};
}
export type PageBrief = NonNullable<Awaited<ReturnType<typeof pageBrief>>>;

// Case studies, posts and the project index are searched from their own data.
const searched = Array.from(new Set(Object.values(places).map(place => place.href.split(/[?#]/)[0])))
	.filter(path => path !== "/" && !/^\/(?:work|blog)(?:\/|$)/.test(path));

export type PagePassage = { id: string; title: string; text: string; source: PortfolioSource };
let passages: { at: number; list: Promise<PagePassage[]> } | undefined;

/** Sections of the pages that have no structured source, for portfolio search. */
export function pagePassages(signal: AbortSignal, origin = siteOrigin()): Promise<PagePassage[]> {
	if (!origin) return Promise.resolve([]);
	if (passages && Date.now() - passages.at < CACHE_MS) return passages.list;
	const list = Promise.all(searched.map(async path => {
		const page = await readPage(path, signal, origin);
		const name = places[placeForHref(path, undefined, places)!].label;
		const found: PagePassage[] = [];
		let group: Block[] = [];
		const close = () => {
			const text = join(group, PASSAGE_CHARS);
			const anchor = group.flatMap(block => block.ids).findLast(id => placeForHref(path + "#" + id, undefined, places));
			const heading = group.find(block => block.level)?.text;
			if (text.length > 80) found.push({
				id: "page:" + path + "#" + found.length,
				title: heading && heading !== name ? name + ": " + heading : name,
				text, source: { label: name, href: anchor ? path + "#" + anchor : path }
			});
			group = [];
		};
		for (const block of page?.blocks ?? []) {
			if (block.level && block.level <= 3 && group.some(item => !item.level)) close();
			group.push(block);
		}
		close();
		return found;
	})).then(pages => {
		const all = pages.flat();
		if (!all.length && passages?.list === list) passages = undefined;
		return all;
	});
	passages = { at: Date.now(), list };
	return list;
}
