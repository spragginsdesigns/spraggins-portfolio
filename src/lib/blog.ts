import fs from "fs";
import path from "path";
import matter from "gray-matter";

interface ArticleDesign {
	image?: string;
	headline: string[];
	lead: string;
	quote: string;
	figures?: { caption: string; items: { value: string; label: string }[] };
}

export interface BlogPost {
	feature?: ArticleDesign;
	slug: string;
	title: string;
	description: string;
	date: string;
	updated?: string;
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
		tags: data.tags || [],
		readTime: data.readTime || "5 min",
		cover: typeof data.cover === "string" ? data.cover : undefined,
		featured: data.featured || false,
		feature: data.feature,
		content
	};
}

export { formatDate } from "./format-date";
