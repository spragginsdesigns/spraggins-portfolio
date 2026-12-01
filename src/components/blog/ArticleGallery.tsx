import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { BlogPostMeta } from "@/lib/blog";
import { formatDate } from "@/lib/format-date";
import styles from "./ArticleGallery.module.css";

export default function ArticleGallery({ posts, heading = "h2" }: { posts: BlogPostMeta[]; heading?: "h2" | "h3" }) {
	const Heading = heading;
	return (
		<ul className={styles.grid}>
			{posts.map((post) => (
				<li key={post.slug}>
					<article className={styles.card}>
						<Link href={`/blog/${post.slug}`} className={styles.link} aria-label={post.title}>
							<div className={styles.image}>
								<Image src={post.cover ?? "/images/blog/covers/component-study.webp"} alt="" fill sizes="(min-width: 1280px) 390px, (min-width: 920px) 30vw, (min-width: 600px) 45vw, 90vw" />
								<span className={styles.arrow}><ArrowUpRight size={20} aria-hidden="true" /></span>
							</div>
							<p className={styles.category}>{post.tags[0]}</p>
							<Heading>{post.title}</Heading>
							<p className={styles.excerpt}>{post.description}</p>
							<div className={styles.meta}><time dateTime={post.date}>{formatDate(post.date, "short")}</time><span>{post.readTime} read</span></div>
						</Link>
					</article>
				</li>
			))}
		</ul>
	);
}
