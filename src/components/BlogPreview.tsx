import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import type { BlogPostMeta } from "@/lib/blog";
import ArticleGallery from "./blog/ArticleGallery";
import styles from "./blog/ArticleGallery.module.css";

export default function BlogPreview({ posts }: { posts: BlogPostMeta[] }) {
	if (!posts.length) return null;
	return (
		<section id="blog" className={styles.section} aria-labelledby="latest-writing">
			<div className={styles.wrap}>
				<header className={styles.top}>
					<div><h2 id="latest-writing">Latest writing</h2><p>Notes from building LineCrush, directing AI agents, and shipping software.</p></div>
					<Link className={styles.action} href="/blog"><BookOpen size={16} aria-hidden="true" />All posts <ArrowRight size={16} aria-hidden="true" /></Link>
				</header>
				<ArticleGallery posts={posts.slice(0, 3)} heading="h3" />
			</div>
		</section>
	);
}
