import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { BLOG_CATEGORIES, DEFAULT_BLOG_CATEGORY, isBlogCategory, type BlogCategory } from "./blog-categories";

interface ArticleDesign {
	image?: string;
	headline: string[];
	lead: string;
	quote: string;
	figures?: { caption: string; items: { value: string; label: string }[] };
}

interface Scripture {
	reference: string;
	text: string;
	url: string;
}

// SureWord's public KJV pages use chapter URLs and a verse fragment.
function readScripture(value: Pick<Scripture, "reference" | "text"> | undefined, slug: string): Scripture {
	const match = value?.reference?.match(/^((?:[1-3] )?[A-Za-z]+(?: [A-Za-z]+)*) ([1-9]\d*):([1-9]\d*)$/);
	if (!match || !value?.text?.trim()) {
		throw new Error(`Missing or invalid KJV scripture for ${slug}. Include a reference like "Psalm 4:8" and its text.`);
	}
	const [, book, chapter, verse] = match;
	const bookSlug = book === "Psalm" ? "psalms" : book.toLowerCase().replaceAll(" ", "-");
	return {
		reference: value.reference,
		text: value.text,
		url: `https://sureword.app/kjv/${bookSlug}/${chapter}#v${verse}`
	};
}

function readCategory(value: unknown, slug: string): BlogCategory {
	if (value === undefined) return DEFAULT_BLOG_CATEGORY;
	if (!isBlogCategory(value)) {
		throw new Error(`Unknown blog category "${String(value)}" in ${slug}. Use one of: ${Object.keys(BLOG_CATEGORIES).join(", ")}.`);
	}
	return value;
}

export interface BlogPost {
	feature?: ArticleDesign;
	scripture: Scripture;
	slug: string;
	title: string;
	description: string;
	date: string;
	updated?: string;
	category: BlogCategory;
	tags: string[];
	readTime: string;
	cover?: string;
	featured: boolean;
	content: string;
}

export interface BlogPostMeta {
	slug: string;
	title: string;
	description: string;
	date: string;
	updated?: string;
	category: BlogCategory;
	tags: string[];
	readTime: string;
	cover?: string;
	featured: boolean;
}

const BLOG_DIR = path.join(process.cwd(), "src/content/blog");

export function getAllPosts(): BlogPostMeta[] {
	if (!fs.existsSync(BLOG_DIR)) {
		return [];
	}

	const files = fs.readdirSync(BLOG_DIR);
	const posts = files
		.filter((file) => file.endsWith(".mdx"))
		.map((file) => {
			const filePath = path.join(BLOG_DIR, file);
			const fileContent = fs.readFileSync(filePath, "utf-8");
			const { data } = matter(fileContent);

			const slug = file.replace(/\.mdx$/, "");
			const cover = data.feature?.image ?? data.cover;

			return {
				slug,
				title: data.title || "Untitled",
				description: data.description || "",
				date: data.date || new Date().toISOString().split("T")[0],
				...(data.updated && { updated: String(data.updated) }),
				category: readCategory(data.category, slug),
				tags: data.tags || [],
				readTime: data.readTime || "5 min",
				cover: typeof cover === "string" ? cover : undefined,
				featured: data.featured || false
			};
		})
		.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

	return posts;
}

export function getPostBySlug(slug: string): BlogPost | null {
	const filePath = path.join(BLOG_DIR, `${slug}.mdx`);

	if (!fs.existsSync(filePath)) {
		return null;
	}

	const fileContent = fs.readFileSync(filePath, "utf-8");
	const { data, content } = matter(fileContent);

	return {
		slug,
		title: data.title || "Untitled",
		description: data.description || "",
		date: data.date || new Date().toISOString().split("T")[0],
		...(data.updated && { updated: String(data.updated) }),
		category: readCategory(data.category, slug),
		tags: data.tags || [],
		readTime: data.readTime || "5 min",
		cover: typeof data.cover === "string" ? data.cover : undefined,
		featured: data.featured || false,
		feature: data.feature,
		scripture: readScripture(data.scripture, slug),
		content
	};
}

// Categories that get their own page and a filter link. Empty until a second category has a post,
// so /blog never links to a page that only repeats it.
export function getActiveCategories(posts: BlogPostMeta[] = getAllPosts()): BlogCategory[] {
	const active = (Object.keys(BLOG_CATEGORIES) as BlogCategory[]).filter((category) => posts.some((post) => post.category === category));
	return active.length > 1 ? active : [];
}

export { formatDate } from "./format-date";
