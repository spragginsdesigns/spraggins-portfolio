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
