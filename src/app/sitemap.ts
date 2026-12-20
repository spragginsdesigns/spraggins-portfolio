import type { MetadataRoute } from "next";
import { getActiveCategories, getAllPosts } from "@/lib/blog";
import { caseStudies, caseStudySlugs } from "@/lib/case-studies";
import { engineeringPages } from "@/lib/engineering-pages";

export default function sitemap(): MetadataRoute.Sitemap {
	const baseUrl = "https://www.spragginsdesigns.xyz";
	const posts = getAllPosts();

	const postEntries: MetadataRoute.Sitemap = posts.map((post) => ({
		url: `${baseUrl}/blog/${post.slug}`,
		lastModified: new Date(post.updated ?? post.date),
		changeFrequency: "yearly",
		priority: 0.7
	}));

	return [
		{
			url: baseUrl,
			lastModified: new Date(),
			changeFrequency: "weekly",
			priority: 1
		},
		{
			url: `${baseUrl}/games`,
			lastModified: new Date(),
			changeFrequency: "weekly",
			priority: 0.9
		},
		{
			url: `${baseUrl}/resume`,
			changeFrequency: "monthly",
			priority: 0.9
		},
		{
			url: `${baseUrl}/faith`,
			changeFrequency: "yearly",
			priority: 0.5
		},
		{ url: `${baseUrl}/work`, changeFrequency: "weekly", priority: 0.9 },
		...caseStudySlugs.map((slug) => ({ url: `${baseUrl}/work/${slug}`, lastModified: new Date(caseStudies[slug].updated ?? caseStudies[slug].published) })),
		...engineeringPages.map(page => ({ url: `${baseUrl}${page.path}`, lastModified: new Date(page.updated ?? "2026-12-12"), changeFrequency: "monthly" as const, priority: page.kind === "service" ? 0.8 : 0.7 })),
		{
			url: `${baseUrl}/local-websites`,
			lastModified: new Date(),
			changeFrequency: "monthly",
			priority: 0.9
		},
		{
			url: `${baseUrl}/blog`,
			lastModified: posts.length ? new Date(posts[0].date) : new Date(),
			changeFrequency: "weekly",
			priority: 0.8
		},
		...getActiveCategories(posts).map((category) => ({
			url: `${baseUrl}/blog/category/${category}`,
			changeFrequency: "weekly" as const,
			priority: 0.6
		})),
		...postEntries
	];
}
