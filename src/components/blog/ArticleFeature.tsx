import { Fragment, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, ChevronDown } from "lucide-react";
import type { BlogPost } from "@/lib/blog";
import { BLOG_CATEGORIES } from "@/lib/blog-categories";
import { formatDate } from "@/lib/format-date";
import TableOfContents, { type TocHeading } from "@/components/TableOfContents";
import { TechnologyList } from "../WorkMarks";
import CategoryIcon from "./CategoryIcon";
import styles from "./ArticleFeature.module.css";

export function ArticleFeature({ post, headings, children }: {
	post: BlogPost;
	headings: TocHeading[];
	children: ReactNode;
}) {
	const { feature, scripture } = post;
	const image = feature?.image ?? post.cover;
	const context = feature && post.description.startsWith(feature.lead)
		? post.description.slice(feature.lead.length).trim()
		: post.description;

	return (
		<article className={styles.feature}>
			<header className={styles.hero}>
				{image && (
					<div className={styles.photo} data-mobile-art={feature?.image ? "panorama" : undefined}>
						<Image src={image} fill priority sizes={feature?.image ? "(max-width: 760px) 200vw, 100vw" : "100vw"} alt="" />
					</div>
				)}
				<nav className={styles.mast} aria-label="Article navigation">
					<Link href="/" className={styles.author}><Image src="/favicon.svg" alt="" width={22} height={22} unoptimized />Austin Spraggins</Link>
					<span className={styles.publication}><CategoryIcon category={post.category} /> {BLOG_CATEGORIES[post.category].title}</span>
					<Link href="/blog" className={styles.back}><ArrowLeft size={17} aria-hidden="true" /> All writing</Link>
				</nav>
				<div className={styles.titleBlock}>
					<h1>{feature ? feature.headline.map((line, i) => (
						<Fragment key={line}>
							{i > 0 && <> <br /></>}
							{line.split(/(\*[^*]+\*)/).map((part, j) => part.startsWith("*")
								? <em key={j}>{part.slice(1, -1)}</em> : part)}
						</Fragment>
					)) : post.title}</h1>
					<p>{feature?.lead ?? post.description}</p>
				</div>
				<div className={styles.byline}>
					<Link href="/">Austin Spraggins</Link>
					<time dateTime={post.date}>{formatDate(post.date)}</time>
					<span>{post.readTime} read</span>
				</div>
			</header>
			<div className={styles.page}>
				{feature && (
					<div id="introduction" className={styles.deck}>
						<p className={styles.pull}>“{feature.quote}”</p>
						{feature.figures ? (
							<figure className={styles.facts}>
								<figcaption>{feature.figures.caption}</figcaption>
								<dl>{feature.figures.items.map(({ label, value }) => (
									<div key={label}><dt>{label}</dt><dd>{value}</dd></div>
								))}</dl>
							</figure>
						) : <div><h2>{feature.lead}</h2>{context && <p>{context}</p>}</div>}
					</div>
				)}
				<div id="contents" className={styles.reading}>
					<aside className={styles.rail}>
						{headings.length > 0 && <><p>In this article</p><TableOfContents headings={headings} /></>}
						{post.updated && <small>Updated <time dateTime={post.updated}>{formatDate(post.updated)}</time></small>}
					</aside>
					<div className={styles.column}>
						{headings.length > 0 && (
							<details className={styles.mobileContents}>
								<summary>In this article <ChevronDown size={16} aria-hidden="true" /></summary>
								<TableOfContents headings={headings} />
							</details>
						)}
						<div className={styles.body}>{children}</div>
						<a
							id="verse" className={styles.scripture}
							href={scripture.url}
							target="_blank"
							rel="noopener noreferrer"
						>
							<p className={styles.reference}>{scripture.reference} <span>KJV</span></p>
							<blockquote cite={scripture.url}>“{scripture.text}”</blockquote>
							<p>Provided by <strong>SureWord <ArrowUpRight aria-hidden="true" size={15} /></strong>
								<span className="sr-only"> (opens in a new tab)</span>
							</p>
						</a>
						{post.updated && <p className={styles.mobileDate}>Updated <time dateTime={post.updated}>{formatDate(post.updated)}</time></p>}
						<TechnologyList id="tags" items={post.tags} className={styles.tags} label="Topics" />
					</div>
				</div>
			</div>
		</article>
	);
}
