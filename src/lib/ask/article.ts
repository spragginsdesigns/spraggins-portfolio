import { getAllPosts, getPostBySlug } from "../blog";
import { articleSections } from "../article-headings";
import { findDeniedTerm } from "./output-guard";
import { stripMdx } from "./tools";

export function resolveArticle(value: unknown, question: string) {
	if (!value || typeof value !== "object" || !("slug" in value) || typeof value.slug !== "string") return;
	// Only a catalog slug may reach the file reader. Never trust client-supplied prose.
	const meta = getAllPosts().find(item => item.slug === value.slug);
	const post = meta && getPostBySlug(meta.slug);
	if (!post) return;
	const sections = articleSections(post.content);
	const active = "heading" in value ? sections.find(s => s.heading.id === value.heading) : undefined;
	const section = active ? stripMdx(active.body) : "";
	const local = /\b(section|paragraph|passage|part|here|on screen|looking at|reading now)\b/i.test(question);
	const specific = /\b(this|that|current|here|above|it|reading|on screen|looking at|the (?:article|post|section))\b/i.test(question)
		&& !/\b(latest|newest|most recent|other posts)\b/i.test(question);
	const href = "/blog/" + post.slug;
	const source = local && active ? { label: active.heading.text, href: href + "#" + active.heading.id }
		: { label: post.title, href };
	const context = {
		slug: post.slug, title: post.title, href, description: post.description,
		headings: sections.map(s => s.heading.text), visibleHeading: active?.heading.text, visibleExcerpt: section.slice(0, 3500)
	};
	const excerpt = section.split(/\n\s*\n/).filter(Boolean).slice(0, 2).join("\n\n");
	const fallback = local && active && excerpt ? active.heading.text + "\n\nAustin writes, “" + excerpt.slice(0, 1200) + (excerpt.length > 1200 ? "…" : "") + "”"
		: post.title + "\n\nAustin writes, “" + post.description + "”";
	return { context, source, specific, fallback: findDeniedTerm(fallback, "") ? post.title : fallback };
}
export type ArticleContext = NonNullable<ReturnType<typeof resolveArticle>>;
