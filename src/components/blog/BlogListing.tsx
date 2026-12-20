import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, LayoutGrid, Mail, Rss } from "lucide-react";
import type { BlogPostMeta } from "@/lib/blog";
import { BLOG_CATEGORIES, type BlogCategory } from "@/lib/blog-categories";
import Footer from "@/components/Footer";
import CategoryIcon from "./CategoryIcon";
import ArticleGallery from "./ArticleGallery";
import styles from "./ArticleGallery.module.css";

interface Props {
	title: string;
	intro: string;
	posts: BlogPostMeta[];
	/** Categories with their own page; empty hides the filter row. */
	categories: BlogCategory[];
	/** The category this page lists, or undefined on /blog. */
	current?: BlogCategory;
}

export default function BlogListing({ title, intro, posts, categories, current }: Props) {
	return (
		<>
			<nav className={styles.nav} aria-label="Blog navigation">
				<Link href="/"><Image src="/favicon.svg" alt="" width={23} height={23} unoptimized />Austin Spraggins</Link>
				<Link href="/"><ArrowLeft size={15} aria-hidden="true" /> Portfolio</Link>
			</nav>
			<section className={styles.wrap} aria-labelledby="writing-title">
				<header className={styles.top}>
					<div>
						<h1 id="writing-title">{title}</h1>
						<p>{intro}</p>
					</div>
					<a id="rss-feed" href="/feed.xml" className={styles.action}><Rss size={16} aria-hidden="true" /> RSS feed</a>
				</header>
				{categories.length > 0 && (
					<nav className={styles.filters} aria-label="Post categories">
						<Link href="/blog" aria-current={current ? undefined : "page"}><LayoutGrid size={16} aria-hidden="true" />All</Link>
						{categories.map((category) => (
							<Link key={category} href={`/blog/category/${category}`} aria-current={current === category ? "page" : undefined}>
								<CategoryIcon category={category} />{BLOG_CATEGORIES[category].label}
							</Link>
						))}
					</nav>
				)}
				{posts.length ? <ArticleGallery posts={posts} /> : <p>No posts yet. Check back soon.</p>}
				<div className="mt-16 border-t border-border pt-6"><Link href="/#contact" className="inline-flex items-center gap-2 text-sm text-primary hover:underline"><Mail size={16} aria-hidden="true" />Work with me <ArrowUpRight size={15} aria-hidden="true" /></Link></div>
			</section>
			<Footer />
		</>
	);
}
