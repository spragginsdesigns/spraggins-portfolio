import { directRequest, isPlace, placeForHref, type Directory, type Place } from "./guide";

export type NavigationContext = {
	current?: Place;
	previous?: { question: string; answer: string };
	references?: Place[];
	order?: Place[];
};

function normalize(text: string) {
	return text.normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f'’]/g, "")
		.replace(/&/g, " and ").replace(/\btwelve\b/g, "12").replace(/\bten\b/g, "10")
		.replace(/[^a-z0-9]+/g, " ").trim();
}

function pageOf(href: string) {
	return href.split(/[?#]/)[0];
}

function indexDirectory(directory: Directory) {
	return (Object.keys(directory) as Place[]).map(id => {
		const { href, label, aliases = [], category } = directory[id];
		const path = pageOf(href);
		const names = Array.from(new Set([label, ...aliases].filter(name => !name.startsWith("/"))
			.flatMap(name => [normalize(name), cleanQuery(name)]))).filter(Boolean);
		return { id, href, path, names, category };
	});
}

const indexes = new WeakMap<Directory, ReturnType<typeof indexDirectory>>();
function entries(directory: Directory) {
	if (!indexes.has(directory)) indexes.set(directory, indexDirectory(directory));
	return indexes.get(directory)!;
}

function unique(ids: Place[]) {
	return Array.from(new Set(ids));
}

function pageContext(directory: Directory, current?: Place) {
	return isPlace(current, directory) ? pageOf(directory[current].href) : undefined;
}

// A chapter name can occur in several articles or case studies. Prefer the
// current page for an unqualified heading, otherwise keep the alternatives.
function preferPage(matches: Place[], directory: Directory, path?: string) {
	const local = matches.filter(id => pageOf(directory[id].href) === path);
	return local.length ? local : matches;
}

function cleanQuery(text: string) {
	return normalize(text).replace(/^(?:the )?page with (?:all of )?/, "")
		.replace(/^(?:all )?(?:the |his |your |my |austins )+/, "")
		.replace(/^(?:(?:blog )?(?:post|article|story|section|page|chapter|project|one) (?:called |titled |on |about )?)(?:the )?/, "")
		.replace(/ (?:blog post|post|article|section|page|chapter|one|please|for me)$/, "");
}

function search(text: string, directory: Directory, current?: Place) {
	const query = cleanQuery(text);
	const raw = normalize(text);
	if (!raw) return { ids: [] };
	const path = pageContext(directory, current);
	const all = entries(directory);
	const category = /^(?:(?:a|an|the) )?(interviews?|engineering|by hand) (?:blog )?(?:post|article)$/.exec(raw);
	if (category) return { ids: all.filter(row => row.category === categorySlug(category[1])).map(row => row.id), exact: true };
	const postsOnly = /\b(?:post|article) (?:called |titled |about |on )|\b(?:post|article)$/.test(raw) || /^the one about /.test(raw);
	const candidates = postsOnly ? all.filter(row => row.category || row.names.includes(raw)) : all;
	const exact = candidates.filter(row => row.names.includes(raw) || row.names.includes(query));
	if (exact.length) {
		// Preserve the long-standing case-study shortcuts when the directory
		// also has a project card with the same name.
		const local = preferPage(exact.map(row => row.id), directory, path);
		const shortcut = local.find(id => !id.startsWith("site-"));
		const labels = local.filter(id => normalize(directory[id].label) === raw);
		return { ids: shortcut ? [shortcut] : labels.length ? labels : local, exact: true };
	}
	if (!query) return { ids: [] };
	const qualified: Place[] = [];
	for (const page of candidates.filter(item => item.href === item.path)) {
		const names = [...page.names, normalize(page.path.split("/").at(-1)!)];
		for (const name of names) {
			if (!name || !(" " + query + " ").includes(" " + name + " ")) continue;
			const rest = cleanQuery((" " + query + " ").replace(" " + name + " ", " ").trim()
				.replace(/ (?:of|in|on|from|for)(?: the)?$/, ""));
			if (!rest) continue;
			for (const section of all) {
				if (section.path === page.path && section.href !== page.href && section.names.includes(rest)) {
					qualified.push(section.id);
				}
			}
		}
	}
	if (qualified.length) return { ids: unique(qualified), exact: true };
	const terms = query.split(" ").filter(word => !/^(?:a|an|the|of|for|in|on|to|about|and)$/.test(word));
	if (!terms.length) return { ids: [] };
	const partial = candidates.filter(row => row.names.some(name => terms.every(word => name.split(" ").includes(word))));
	if (postsOnly && !partial.length) {
		// A reader can remember the subject of a chapter but not its title.
		const pages = new Set(all.filter(row => row.path.startsWith("/blog/") && row.href.includes("#") &&
			row.names.some(name => terms.every(word => name.split(" ").includes(word)))).map(row => row.path));
		return { ids: candidates.filter(row => row.category && pages.has(row.path)).map(row => row.id) };
	}
	return { ids: preferPage(partial.map(row => row.id), directory, path) };
}

/** Public names only. Never use a model-supplied URL as a destination. */
export function findDestinations(text: string, directory: Directory, current?: Place) {
	return search(text, directory, current).ids;
}

const ordinalWords = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"];

function categorySlug(filter: string) {
	return filter.replace(/^interview$/, "interviews").replace(" ", "-");
}

function relativeTarget(query: string, directory: Directory, context: NavigationContext) {
	const path = pageContext(directory, context.current);
	if (path && /^(?:top|top of (?:the |this )?page|beginning|start)$/.test(query)) return placeForHref(path, undefined, directory);
	const position = /^(?:(?:number )?(\d+)(?:st|nd|rd|th)?|(\w+))(?: (interviews?|engineering|by hand))?(?: (?:blog )?(post|article|one|link|result|section|project))?$/.exec(query);
	if (!position) return;
	const [, number, word, filter, kind] = position;
	let index = number ? Number(number) - 1 : ordinalWords.indexOf(word);
	const last = word === "last" || word === "oldest";
	const latest = word === "latest" || word === "newest";
	const step = ["next", "older"].includes(word) ? 1 : ["previous", "newer"].includes(word) ? -1 : 0;
	if (index < 0 && !last && !latest && !step) return;
	const card = kind === "project" || (path === "/work" && (!kind || kind === "one" || kind === "result") && (context.references?.length ?? 0) <= 1);
	if (kind === "section" || card) {
		const parent = card ? "/work" : path;
		if (!parent) return;
		const ids = path === parent && context.order ? context.order : entries(directory).map(row => row.id);
		const sections = ids.filter(id => isPlace(id, directory) && directory[id].href.startsWith(parent + "#") &&
			!/#(?:contents|footer|tags|share|author|more-posts|consulting|verse)$/.test(directory[id].href));
		if (step) index = sections.findIndex(id => id === context.current) + step;
		return sections[last ? sections.length - 1 : index] ?? null;
	}
	if (!latest && !step && !filter && (!kind || /^(one|link|result)$/.test(kind)) && context.references?.length &&
		(kind === "link" || context.references.length > 1 || !path?.startsWith("/blog"))) {
		const id = context.references[last ? context.references.length - 1 : index];
		return isPlace(id, directory) ? id : null;
	}
	if (!filter && !kind && !path?.startsWith("/blog")) return;
	if (kind === "one" && !filter && !path?.startsWith("/blog")) return;
	if (kind === "link" || kind === "result") return;
	const category = filter ? categorySlug(filter)
		: path?.startsWith("/blog/category/") ? path.slice("/blog/category/".length) : undefined;
	const posts = entries(directory).filter(row => row.category && (!category || row.category === category));
	if (step) index = posts.findIndex(row => row.path === path) + step;
	return posts[latest ? 0 : last ? posts.length - 1 : index]?.id ?? null;
}

// The visitor supplies the verb. A previous turn can identify an object,
// but can never authorize navigation or supply a URL to the router.
function mentioned(text: string, directory: Directory) {
	const phrase = " " + normalize(text) + " ";
	const hits = entries(directory).filter(row => row.names.some(name =>
		(name === "c2" || name.length >= 3) && !/^(?:about|the|my|what|when|this|how)$/.test(name)
		&& phrase.includes(" " + name + " ")));
	const posts = hits.filter(row => row.category);
	if (posts.length) return posts.map(row => row.id);
	return hits.filter(row => !hits.some(other => other !== row && other.names.some(name =>
		phrase.includes(" " + name + " ") && row.names.some(n => n !== name && (" " + name + " ").includes(" " + n + " "))
	))).map(row => row.id);
}

/** A question can identify a post for a later visit without moving the page. */
export function discussedPost(question: string, directory: Directory, current?: Place) {
	const named = mentioned(question, directory).filter(id => directory[id].category);
	if (named.length) return named.length === 1 ? named[0] : undefined;
	const recent = /\b(?:latest|newest|oldest|first) (?:(?:interviews?|engineering|by hand) )?(?:blog )?(?:article|post)\b/.exec(normalize(question));
	if (recent) return relativeTarget(recent[0], directory, { current });
}

function referent(prefix: string, directory: Directory, context: NavigationContext) {
	if (prefix) {
		const implied = discussedPost(prefix, directory, context.current);
		if (implied) return [implied];
		const ids = mentioned(prefix, directory);
		if (ids.length) {
			const shortcuts = ids.filter(id => !id.startsWith("site-"));
			return shortcuts.length === 1 && ids.every(id => directory[id].label === directory[shortcuts[0]].label) ? shortcuts : ids;
		}
	}
	const { previous } = context;
	const references = unique((context.references ?? []).filter(id => isPlace(id, directory)));
	if (previous) {
		const asked = mentioned(previous.question, directory);
		const shown = mentioned(previous.answer, directory);
		const requestedPosts = asked.filter(id => directory[id].category);
		if (requestedPosts.length) return requestedPosts;
		const namedPosts = shown.filter(id => directory[id].category);
		if (namedPosts.length) return namedPosts;
		const cited = references.filter(id => asked.includes(id) || shown.includes(id));
		if (cited.length) return cited;
		if (!references.length) return asked.length ? asked : shown;
	}
	return references;
}

const command = /(?:^|[.!?,;]\s+)(?:(?:can|could|would|will) you (?:please )?|(?:can|could|may) i |please |(?:id like|i['’]d like|i want) to )?(open(?: up)?|take me (?:back )?to|take me|show(?: me)?|pull up|bring up|bring me to|jump to|navigate (?:me )?to|go (?:back )?to|go(?: back)?(?= home\b)|scroll to|preview|switch to|read|see)\s+(.+)$/i;
const trailingCommand = /\s+(?:can|could|would|will) you (?:please )?(open|show me|take me to|take me|pull up) ((?:it|that|this|there)\b.*)$/i;

/** Undefined means conversation. Multiple results are choices, never a tour. */
export function resolveNavigation(question: string, directory: Directory, context: NavigationContext = {}): Place[] | undefined {
	const text = question.trim();
	if (/[\r\n\\]|\b(?:do not|dont|don['’]t|instead of|ignore|avoid|without opening)\b/i.test(text)) return;
	const match = trailingCommand.exec(text) ?? command.exec(text);
	if (!match) return;
	const [, verb, object] = match;
	const target = object.replace(/[.!?]+$/, "").replace(/(?:,? (?:please|for me|thanks|thank you))+$/i, "").trim();
	const prefix = text.slice(0, match.index);
	if (/(?:https?:|\/\/|@|javascript:|data:)|\b(?:how|why|when|whether|if)\s*$/i.test(prefix)) return;
	const path = pageContext(directory, context.current);
	if (/[/#]/.test(target)) {
		const href = target.startsWith("#") && path ? path + target : target.replace(/^https:\/\/(?:www\.)?spragginsdesigns\.xyz(?=\/)/i, "");
		const id = placeForHref(href, undefined, directory);
		return id ? [id] : undefined;
	}
	if (/@|:\/|[a-z]+\.[a-z]{2,}\b/i.test(target) || /\b(?:compare|versus|vs|tour)\b/i.test(target)) return;
	const query = cleanQuery(target);
	if (path && /^this (?:article|post|page)$/.test(normalize(target))) {
		const page = placeForHref(path, undefined, directory);
		if (page && (directory[page].category || /\bpage$/i.test(target))) return [page];
	}
	if (/^(?:it|there|that|this|(?:this|that|the) (?:one|post|article|link|page|project|section)|that one for me)$/.test(normalize(target))) {
		return referent(prefix, directory, context);
	}
	const relative = relativeTarget(normalize(target).replace(/^(?:the|his|your|austins) /, "").replace(/ on this page$/, ""), directory, context);
	if (relative === null) return [];
	if (relative) return [relative];
	if (/preview|switch to/i.test(verb) || /\b(?:preview|screenshot)\b/i.test(target)) {
		const name = query.replace(/ (preview|screenshot)$/, "");
		const preview = entries(directory).find(row => directory[row.id].preview && row.names.includes(name + " preview"));
		if (preview) return [preview.id];
	}
	const { ids: matches, exact } = search(target, directory, context.current);
	if (exact) return matches;
	if (/\b(?:and|or|how|why|when|what|which|who|whether|examples?|explain|more|details?|evidence)\b/i.test(query) || /\bwork on\b/i.test(target)) return;
	if (matches.length === 1) return matches;
	if (!/\b(?:article|post)\b/i.test(target) && /^(?:(?:line ?crush|sure ?word) )?(?:ios|android|native|mobile|swift|kotlin|agent|fleet|c2|backend|production|grounding|memory|membership|billing|refunds?)(?: apps?| development| work)?$/.test(query)) {
		const shortcut = directRequest("Open " + query);
		if (shortcut) return [shortcut];
	}
	if (matches.length && !/^show me$/i.test(verb)) return matches.slice(0, 5);
}
