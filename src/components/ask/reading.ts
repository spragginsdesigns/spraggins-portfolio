import { placeForHref, type Directory, type Place } from "@/lib/ask/guide";

// Sample at send time, including after scroll restoration and client navigation.
// Never submit DOM prose, query parameters or a visitor-supplied hash.
export function currentArticle() {
	const article = document.querySelector<HTMLElement>("main[data-post]");
	const slug = article?.dataset.post;
	if (!article || !slug || location.pathname.replace(/\/$/, "") !== "/blog/" + slug) return;
	return { slug, title: article.dataset.postTitle, article };
}

export function readingPosition() {
	const page = currentArticle();
	if (!page) return;
	const { article, slug } = page;
	const line = window.innerHeight * 0.35;
	let heading: string | undefined;
	for (const el of Array.from(article.querySelectorAll<HTMLElement>("article h2[id], article h3[id]"))) {
		if (el.getBoundingClientRect().top > line) break;
		heading = el.id;
	}
	return { slug, heading };
}

// Only registered IDs in rendered order. Never send filter text, URLs from
// the page, form values or arbitrary DOM content with a positional request.
export function navigationOrder(question: string, directory: Directory) {
	if (!/\b(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|next|previous|last|\d+(?:st|nd|rd|th)?)\b/i.test(question)) return;
	const projects = location.pathname === "/work";
	if (!projects && !/\bsection\b/i.test(question)) return;
	const selector = projects ? "main article[id]" : currentArticle() ? "main article h2[id], main article h3[id]" : "main [id]";
	const ids: Place[] = [];
	for (const element of Array.from(document.querySelectorAll<HTMLElement>(selector))) {
		const id = placeForHref(location.pathname + "#" + element.id, undefined, directory);
		if (id && !directory[id].preview && element.getClientRects().length) ids.push(id);
	}
	return ids.slice(0, 100);
}
