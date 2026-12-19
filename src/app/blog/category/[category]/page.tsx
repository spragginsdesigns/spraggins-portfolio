import { getActiveCategories, getAllPosts } from "@/lib/blog";
import { BLOG_CATEGORIES, isBlogCategory } from "@/lib/blog-categories";
import { sierraImage } from "@/lib/social-images";
import BlogListing from "@/components/blog/BlogListing";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

const SITE_URL = "https://www.spragginsdesigns.xyz";

interface Props {
	params: Promise<{ category: string }>;
}

// Only categories returned here exist as pages; see getActiveCategories.
export const dynamicParams = false;

export function generateStaticParams() {
	return getActiveCategories().map((category) => ({ category }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { category } = await params;
	if (!isBlogCategory(category)) return { title: "Category Not Found" };

	const { title, intro } = BLOG_CATEGORIES[category];
	const url = `${SITE_URL}/blog/category/${category}`;

	return {
		title: `${title} | Austin Spraggins`,
		description: intro,
		alternates: {
			canonical: url,
			types: { "application/rss+xml": `${SITE_URL}/feed.xml` }
		},
		openGraph: {
			images: [sierraImage],
			title: `${title} | Austin Spraggins`,
			description: intro,
			url,
			siteName: "Austin Spraggins - Senior Software Engineer",
			locale: "en_US",
			type: "website"
		},
		twitter: {
			images: [sierraImage],
			card: "summary_large_image",
			title: `${title} | Austin Spraggins`,
			description: intro,
			creator: "@spragginsdesign",
			site: "@spragginsdesign"
		}
	};
}

export default async function BlogCategoryPage({ params }: Props) {
	const { category } = await params;
	const allPosts = getAllPosts();
	const categories = getActiveCategories(allPosts);
	if (!isBlogCategory(category) || !categories.includes(category)) notFound();

	const { title, intro } = BLOG_CATEGORIES[category];
	const posts = allPosts.filter((post) => post.category === category);
	const url = `${SITE_URL}/blog/category/${category}`;

	const collectionJsonLd = {
		"@context": "https://schema.org",
		"@type": "CollectionPage",
		"@id": url,
		name: `${title} - Austin Spraggins`,
		description: intro,
		url,
		inLanguage: "en-US",
		isPartOf: { "@type": "Blog", "@id": `${SITE_URL}/blog`, name: "Austin Spraggins - Dev Blog" },
		author: { "@type": "Person", name: "Austin Spraggins", url: SITE_URL },
		hasPart: posts.map((post) => ({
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
			{ "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
			{ "@type": "ListItem", position: 3, name: title, item: url }
		]
	};

	return (
		<main className="min-h-screen bg-background relative overflow-hidden">
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
			/>
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
			/>
			<BlogListing title={title} intro={intro} posts={posts} categories={categories} current={category} />
		</main>
	);
}
