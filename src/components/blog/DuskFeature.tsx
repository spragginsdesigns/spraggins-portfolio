import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ChevronDown, Terminal } from "lucide-react";
import type { BlogPost } from "@/lib/blog";
import { formatDate } from "@/lib/format-date";
import type { TocHeading } from "@/components/TableOfContents";
import styles from "./DuskFeature.module.css";

export const DUSK_ARTICLE = "2026-11-19-linecrush-doesnt-need-me-full-time-anymore";
export const DUSK_COVER = "/images/blog/stepping-back/dusk-workstation.webp";

export function DuskFeature({ post, headings, children }: {
	post: BlogPost;
	headings: TocHeading[];
	children: ReactNode;
}) {
	const leadEnd = post.description.indexOf(". ") + 1;
	const opening = post.description.slice(0, leadEnd);
	const introduction = post.description.slice(leadEnd).trim();
	const sections = <ol>{headings.map(({ id, text }) => <li key={id}><a href={`#${id}`}>{text}</a></li>)}</ol>;

	return (
		<article className={styles.feature}>
			<header className={styles.hero}>
				<div className={styles.photo}>
					<Image src={DUSK_COVER} fill priority sizes="100vw" alt="" />
				</div>
				<nav className={styles.mast} aria-label="Article navigation">
					<Link href="/" className={styles.author}>Austin Spraggins</Link>
					<span className={styles.publication}><Terminal aria-hidden="true" /> Engineering notes</span>
					<Link href="/blog" className={styles.back}><ArrowLeft size={17} aria-hidden="true" /> All writing</Link>
				</nav>
				<div className={styles.titleBlock}>
					<h1>LineCrush Doesn’t<br /> Need Me <em>Full Time</em><br /> Anymore</h1>
					<p>{opening}</p>
				</div>
				<div className={styles.byline}>
					<Link href="/">Austin Spraggins</Link>
					<time dateTime={post.date}>{formatDate(post.date)}</time>
					<span>{post.readTime} read</span>
				</div>
			</header>
			<div className={styles.page}>
				<div className={styles.deck}>
					<p className={styles.pull}>“The point of the fleet was that I didn’t have to watch every change.”</p>
					<div><h2>{opening}</h2><p>{introduction}</p></div>
				</div>
				<div className={styles.reading}>
					<aside className={styles.rail}>
						<nav aria-label="Article sections"><p>In this article</p>{sections}</nav>
						{post.updated && <small>Updated <time dateTime={post.updated}>{formatDate(post.updated)}</time></small>}
					</aside>
					<div className={styles.column}>
						<details className={styles.mobileContents}><summary>In this article <ChevronDown size={16} aria-hidden="true" /></summary><nav aria-label="Article sections">{sections}</nav></details>
						<div className={styles.body}>{children}</div>
						{post.updated && <p className={styles.mobileDate}>Updated <time dateTime={post.updated}>{formatDate(post.updated)}</time></p>}
						<ul className={styles.tags} aria-label="Topics">{post.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
					</div>
				</div>
			</div>
		</article>
	);
}
