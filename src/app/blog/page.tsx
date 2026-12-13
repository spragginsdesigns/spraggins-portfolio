import { getAllPosts } from "@/lib/blog";
import { sierraImage } from "@/lib/social-images";
import Link from "next/link";
import { ArrowLeft, Rss } from "lucide-react";
import ArticleGallery from "@/components/blog/ArticleGallery";
import styles from "@/components/blog/ArticleGallery.module.css";
import type { Metadata } from "next";
import Footer from "@/components/Footer";

const SITE_URL = "https://www.spragginsdesigns.xyz";

export const metadata: Metadata = {
	title: "Dev Blog | Austin Spraggins",
	description:
		"Engineering notes from Austin Spraggins, Co-Founder & CTO at LineCrush: autonomous AI agent fleets, full-stack development, game dev, and startup life.",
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

			<nav className={styles.nav} aria-label="Blog navigation">
				<Link href="/">Austin Spraggins</Link>
				<Link href="/"><ArrowLeft size={15} aria-hidden="true" /> Portfolio</Link>
			</nav>
			<section className={styles.wrap} aria-labelledby="writing-title">
				<header className={styles.top}>
					<div>
						<h1 id="writing-title">Engineering notes</h1>
						<p>Notes from building LineCrush, directing AI agents, and shipping software.</p>
					</div>
					<a href="/feed.xml" className={styles.action}><Rss size={16} aria-hidden="true" /> RSS feed</a>
				</header>
				{posts.length ? <ArticleGallery posts={posts} /> : <p>No posts yet. Check back soon.</p>}
				<div className="mt-16 border-t border-border pt-6"><Link href="/#contact" className="text-sm text-primary hover:underline">Work with me ↗</Link></div>
			</section>
			<Footer />
		</main>
	);
}
