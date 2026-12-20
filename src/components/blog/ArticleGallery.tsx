"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Clock } from "lucide-react";
import type { BlogPostMeta } from "@/lib/blog";
import { postSectionLabel } from "@/lib/blog-categories";
import { formatDate } from "@/lib/format-date";
import CategoryIcon from "./CategoryIcon";
import styles from "./ArticleGallery.module.css";

export default function ArticleGallery({ posts, heading = "h2" }: { posts: BlogPostMeta[]; heading?: "h2" | "h3" }) {
	const Heading = heading;
	const gallery = useRef<HTMLUListElement>(null);

	useEffect(() => {
		const images = gallery.current?.querySelectorAll(`.${styles.image}`);
		if (!images) return;
		const observer = new IntersectionObserver(entries => {
			for (const entry of entries) {
				entry.target.toggleAttribute("data-visible", entry.intersectionRatio >= 0.35);
			}
		}, { threshold: 0.35 });
		images.forEach(image => observer.observe(image));
		return () => observer.disconnect();
	}, [posts]);
	return (
		<ul ref={gallery} className={styles.grid}>
			{posts.map((post) => (
				<li key={post.slug}>
					<article className={styles.card}>
						<Link href={`/blog/${post.slug}`} className={styles.link} aria-label={post.title}>
							<div className={styles.image}>
								<Image src={post.cover ?? "/images/blog/covers/component-study.webp"} alt="" fill sizes="(min-width: 1280px) 390px, (min-width: 920px) 30vw, (min-width: 600px) 45vw, 90vw" />
								<span className={styles.arrow}><ArrowUpRight size={20} aria-hidden="true" /></span>
							</div>
							<p className={styles.category}><CategoryIcon category={post.category} />{postSectionLabel(post)}</p>
							<Heading>{post.title}</Heading>
							<p className={styles.excerpt}>{post.description}</p>
							<div className={styles.meta}><time dateTime={post.date}><CalendarDays size={14} aria-hidden="true" />{formatDate(post.date, "short")}</time><span><Clock size={14} aria-hidden="true" />{post.readTime} read</span></div>
						</Link>
					</article>
				</li>
			))}
		</ul>
	);
}
