import { getActiveCategories, getAllPosts } from "@/lib/blog";
import { BLOG_CATEGORIES } from "@/lib/blog-categories";
import { sierraImage } from "@/lib/social-images";
import BlogListing from "@/components/blog/BlogListing";
import type { Metadata } from "next";

const SITE_URL = "https://www.spragginsdesigns.xyz";

export const metadata: Metadata = {
	title: "Dev Blog | Austin Spraggins",
	description:
		"Engineering notes from Austin Spraggins, senior software engineer and LineCrush co-founder: full-stack development, applied AI, debugging, game dev and startup life.",
	keywords: [
		"Austin Spraggins",
		"Dev Blog",
		"AI Agents",
		"Autonomous Engineering",
		"LineCrush",
		"Full-Stack Development",
		"Godot",
		"Startups"
	],
	alternates: {
		canonical: `${SITE_URL}/blog`,
		types: { "application/rss+xml": `${SITE_URL}/feed.xml` }
	},
	openGraph: {
		images: [sierraImage],
		title: "Dev Blog | Austin Spraggins",
		description:
			"Engineering notes on autonomous AI agent fleets, full-stack development, game dev, and startup life at LineCrush.",
		url: `${SITE_URL}/blog`,
		siteName: "Austin Spraggins - Senior Software Engineer",
		locale: "en_US",
		type: "website"
	},
	twitter: {
		images: [sierraImage],
		card: "summary_large_image",
		title: "Dev Blog | Austin Spraggins",
		description:
			"Engineering notes on autonomous AI agent fleets, full-stack development, game dev, and startup life at LineCrush.",
		creator: "@spragginsdesign",
		site: "@spragginsdesign"
	}
};

export default function BlogPage() {
	const posts = getAllPosts();
	const categories = getActiveCategories(posts);

	const blogJsonLd = {
		"@context": "https://schema.org",
		"@type": "Blog",
		"@id": `${SITE_URL}/blog`,
		name: "Austin Spraggins - Dev Blog",
		description:
			"Engineering notes on autonomous AI agent fleets, full-stack development, game dev, and startup life at LineCrush.",
		url: `${SITE_URL}/blog`,
		inLanguage: "en-US",
		author: {
			"@type": "Person",
			name: "Austin Spraggins",
			url: SITE_URL
		},
		blogPost: posts.map((post) => ({
			"@type": "BlogPosting",
			headline: post.title,
			description: post.description,
			datePublished: post.date,
			url: `${SITE_URL}/blog/${post.slug}`
		}))
	};

	const breadcrumbJsonLd = {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: [
			{ "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
			{ "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` }
		]
	};

	return (
		<main className="min-h-screen bg-background relative overflow-hidden">
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: JSON.stringify(blogJsonLd) }}
			/>
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
			/>

			<BlogListing
				title={categories.length ? "Writing" : BLOG_CATEGORIES.engineering.title}
				intro={categories.length ? "Engineering notes, interview notes, and code I wrote by hand." : BLOG_CATEGORIES.engineering.intro}
				posts={posts}
				categories={categories}
			/>
		</main>
	);
}
