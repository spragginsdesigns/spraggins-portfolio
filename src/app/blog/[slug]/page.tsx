import { getPostBySlug, getAllPosts } from "@/lib/blog";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
	ArrowLeft,
	ArrowRight,
	Briefcase
} from "lucide-react";
import type { Metadata } from "next";
import type { ReactNode, ComponentPropsWithoutRef } from "react";
import { isValidElement } from "react";
import { MDXRemote, type MDXRemoteProps } from "next-mdx-remote/rsc";
import rehypePrettyCode from "rehype-pretty-code";
import { ArticleFeature } from "@/components/blog/ArticleFeature";
import { FleetResults, WorkerHandoff, ResumeReplay } from "@/components/blog/EngineeringFigures";
import { InterviewBoardDemo } from "@/components/blog/InterviewBoardDemo";
import ReadingProgress from "@/components/ReadingProgress";
import type { TocHeading } from "@/components/TableOfContents";
import CopyLinkButton from "@/components/CopyLinkButton";
import Footer from "@/components/Footer";
import { BrandIcon } from "@/components/BrandIcon";
import { PROFILES, PROFILE_SAME_AS } from "@/lib/profiles";

const SITE_URL = "https://www.spragginsdesigns.xyz";

interface Props {
	params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
	const posts = getAllPosts();
	return posts.map((post) => ({
		slug: post.slug
	}));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { slug } = await params;
	const post = getPostBySlug(slug);

	if (!post) {
		return {
			title: "Post Not Found"
		};
	}

	const url = `${SITE_URL}/blog/${slug}`;

	return {
		title: `${post.title} | Austin Spraggins`,
		description: post.description,
		keywords: [
			...post.tags,
			"Austin Spraggins",
			"LineCrush",
			"CTO",
			"Software Engineering",
			"Dev Blog"
		],
		alternates: {
			canonical: url
		},
		authors: [{ name: "Austin Spraggins", url: SITE_URL }],
		creator: "Austin Spraggins",
		category: post.tags[0],
		openGraph: {
			title: post.title,
			description: post.description,
			type: "article",
			publishedTime: post.date,
			modifiedTime: post.updated ?? post.date,
			url,
			siteName: "Austin Spraggins - Senior Software Engineer",
			locale: "en_US",
			authors: ["Austin Spraggins"],
			section: post.tags[0],
			tags: post.tags
			// og:image comes from the file-based opengraph-image.tsx next to this
			// page, which renders a unique card per post.
		},
		twitter: {
			card: "summary_large_image",
			title: post.title,
			description: post.description,
			creator: "@spragginsdesign",
			site: "@spragginsdesign"
		}
	};
}

const mdxOptions: NonNullable<MDXRemoteProps["options"]>["mdxOptions"] = {
	rehypePlugins: [
		[
			rehypePrettyCode,
			{
				theme: "github-dark",
				keepBackground: true
			}
		]
	]
};

// --- Heading anchors + table of contents -----------------------------------

function slugifyHeading(text: string): string {
	return text
		.toLowerCase()
		.replace(/[^a-z0-9\s-]/g, "")
		.trim()
		.replace(/\s+/g, "-");
}

// Strip inline markdown (links, bold, italics, code) down to plain text so the
// regex-extracted TOC entries match what the rendered headings display.
function stripInlineMarkdown(text: string): string {
	return text
		.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
		.replace(/[*_`~]/g, "")
		.trim();
}

function extractHeadings(content: string): TocHeading[] {
	const withoutCodeBlocks = content.replace(/```[\s\S]*?```/g, "");
	const headings: TocHeading[] = [];
	const headingRegex = /^(#{2,3})\s+(.+)$/gm;
	let match: RegExpExecArray | null;

	while ((match = headingRegex.exec(withoutCodeBlocks)) !== null) {
		const text = stripInlineMarkdown(match[2]);
		headings.push({
			id: slugifyHeading(text),
			text,
			level: match[1].length === 2 ? 2 : 3
		});
	}

	return headings;
}

function nodeToText(node: ReactNode): string {
	if (typeof node === "string" || typeof node === "number") {
		return String(node);
	}
	if (Array.isArray(node)) {
		return node.map(nodeToText).join("");
	}
	if (isValidElement<{ children?: ReactNode }>(node)) {
		return nodeToText(node.props.children);
	}
	return "";
}

interface PostFigureProps {
	src: string;
	alt: string;
	caption?: string;
	width?: number;
	height?: number;
	priority?: boolean;
}

// h2/h3 get stable ids (matching the TOC) and scroll offset for the sticky bar
const mdxComponents = {
	pre: (props: ComponentPropsWithoutRef<"pre">) => <pre tabIndex={0} {...props} />,
	h2: (props: ComponentPropsWithoutRef<"h2">) => (
		<h2
			id={slugifyHeading(nodeToText(props.children))}
			className="scroll-mt-28"
			{...props}
		/>
	),
	h3: (props: ComponentPropsWithoutRef<"h3">) => (
		<h3
			id={slugifyHeading(nodeToText(props.children))}
			className="scroll-mt-28"
			{...props}
		/>
	),
	// Block illustration for posts: <Figure src alt caption />. Written as JSX
	// in the MDX because a Markdown image would nest the figure inside a <p>.
	Figure: ({ src, alt, caption, width = 1536, height = 1024, priority = false }: PostFigureProps) => (
		<figure className="not-prose my-10">
			<Image
				src={src}
				alt={alt}
				width={width}
				height={height}
				priority={priority}
				sizes="(min-width: 768px) 720px, 100vw"
				className="w-full h-auto rounded-xl border border-border/50"
			/>
			{caption ? (
				<figcaption className="mt-3 text-center text-sm text-muted-foreground">
					{caption}
				</figcaption>
			) : null}
		</figure>
	)
};

export default async function BlogPostPage({ params }: Props) {
	const { slug } = await params;
	const post = getPostBySlug(slug);

	if (!post) {
		notFound();
	}

	const url = `${SITE_URL}/blog/${slug}`;
	const headings = extractHeadings(post.content);
	const wordCount = post.content.split(/\s+/).filter(Boolean).length;
	const readMinutes = parseInt(post.readTime, 10);

	const allPosts = getAllPosts();
	const postIndex = allPosts.findIndex((p) => p.slug === slug);
	const newerPost = postIndex > 0 ? allPosts[postIndex - 1] : null;
	const olderPost =
		postIndex >= 0 && postIndex < allPosts.length - 1
			? allPosts[postIndex + 1]
			: null;

	const blogPostJsonLd = {
		"@context": "https://schema.org",
		"@type": "BlogPosting",
		headline: post.title,
		description: post.description,
		datePublished: post.date,
		dateModified: post.updated ?? post.date,
		keywords: post.tags.join(", "),
		articleSection: post.tags[0],
		wordCount,
		...(Number.isFinite(readMinutes) && {
			timeRequired: `PT${readMinutes}M`
		}),
		inLanguage: "en-US",
		url,
		image: `${SITE_URL}${post.feature?.image ?? post.cover ?? "/og-image.png"}`,
		author: {
			"@type": "Person",
			name: "Austin Spraggins",
			url: SITE_URL,
			jobTitle: "Co-Founder & Chief Technology Officer",
			sameAs: PROFILE_SAME_AS
		},
		publisher: {
			"@type": "Person",
			name: "Austin Spraggins",
			url: SITE_URL
		},
		isPartOf: {
			"@type": "Blog",
			"@id": `${SITE_URL}/blog`,
			name: "Austin Spraggins - Dev Blog"
		},
		mainEntityOfPage: {
			"@type": "WebPage",
			"@id": url
		}
	};

	const breadcrumbJsonLd = {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: [
			{
				"@type": "ListItem",
				position: 1,
				name: "Home",
				item: SITE_URL
			},
			{
				"@type": "ListItem",
				position: 2,
				name: "Blog",
				item: `${SITE_URL}/blog`
			},
			{
				"@type": "ListItem",
				position: 3,
				name: post.title,
				item: url
			}
		]
	};

	return (
		<main className="min-h-screen bg-background relative">
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostJsonLd) }}
			/>
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
			/>

			{/* Reading Progress Bar */}
			<ReadingProgress />

			<ArticleFeature post={post} headings={headings}>
				<MDXRemote source={post.content} components={{ ...mdxComponents, WorkerHandoff, ResumeReplay, FleetResults, InterviewBoardDemo }} options={{ mdxOptions }} />
			</ArticleFeature>

			{/* Divider */}
			<div className="max-w-3xl mx-auto px-6 sm:px-8">
				<div className="h-px bg-gradient-to-r from-transparent via-border/50 to-transparent" />
			</div>

			{/* Footer */}
			<footer className="relative">
				<div className="max-w-3xl mx-auto px-6 sm:px-8 py-14 sm:py-20">
					{/* Share section */}
					<div className="text-center mb-14">
						<p className="text-sm text-muted-foreground mb-4">
							Enjoyed this post? Share it with others.
						</p>
						<div className="flex flex-wrap items-center justify-center gap-3">
							<a
								href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(url)}`}
								target="_blank"
								rel="noopener noreferrer"
								className="p-3 rounded-full bg-card/50 border border-border/30 text-muted-foreground hover:text-primary hover:border-primary/50 transition-all"
								aria-label="Share on X"
							>
								<BrandIcon href="https://x.com" />
							</a>
							<a
								href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
								target="_blank"
								rel="noopener noreferrer"
								className="p-3 rounded-full bg-card/50 border border-border/30 text-muted-foreground hover:text-primary hover:border-primary/50 transition-all"
								aria-label="Share on LinkedIn"
							>
								<BrandIcon href="https://www.linkedin.com" />
							</a>
							<CopyLinkButton url={url} />
						</div>
					</div>

					{/* Previous / next posts */}
					{(newerPost || olderPost) && (
						<nav
							aria-label="More posts"
							className="grid sm:grid-cols-2 gap-4 mb-14"
						>
							{newerPost ? (
								<Link
									href={`/blog/${newerPost.slug}`}
									className="group p-5 rounded-xl bg-card/30 border border-border/30 hover:border-primary/40 hover:bg-card/50 transition-all"
								>
									<span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">
										<ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
										Newer post
									</span>
									<p className="font-medium text-foreground group-hover:text-primary transition-colors leading-snug">
										{newerPost.title}
									</p>
								</Link>
							) : (
								<div className="hidden sm:block" />
							)}
							{olderPost && (
								<Link
									href={`/blog/${olderPost.slug}`}
									className="group p-5 rounded-xl bg-card/30 border border-border/30 hover:border-primary/40 hover:bg-card/50 transition-all sm:text-right"
								>
									<span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">
										Older post
										<ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
									</span>
									<p className="font-medium text-foreground group-hover:text-primary transition-colors leading-snug">
										{olderPost.title}
									</p>
								</Link>
							)}
						</nav>
					)}

					{/* Author card */}
					<div className="p-6 sm:p-8 rounded-2xl bg-card/30 border border-border/30 backdrop-blur-sm">
						<div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
							<Link href="/" className="relative shrink-0">
								<div className="w-20 h-20 rounded-full overflow-hidden ring-2 ring-primary/20">
									<Image
										src="/images/profile_pic_main2_lessthan1MB.png"
										alt="Austin Spraggins"
										width={80}
										height={80}
										className="object-cover"
									/>
								</div>
							</Link>
							<div className="flex-1">
								<Link href="/" className="inline-block">
									<h3 className="text-lg font-semibold text-foreground hover:text-primary transition-colors mb-1">
										Austin Spraggins
									</h3>
								</Link>
								<p className="text-sm text-muted-foreground mb-4 leading-relaxed">
									Co-Founder &amp; CTO at LineCrush, building AI-powered sports
									analytics and an autonomous engineering agent fleet. Former
									web development instructor at Bitwise Industries and Geekwise
									Academy. Based in Fresno, CA.
								</p>
								<div className="flex items-center justify-center sm:justify-start gap-3">
									<a
										href={PROFILES.github}
										target="_blank"
										rel="noopener noreferrer"
										className="text-muted-foreground hover:text-primary transition-colors"
										aria-label="GitHub"
									>
										<BrandIcon href="https://github.com" />
									</a>
									<a
										href={PROFILES.twitter}
										target="_blank"
										rel="noopener noreferrer"
										className="text-muted-foreground hover:text-primary transition-colors"
										aria-label="X (Twitter)"
									>
										<BrandIcon href="https://x.com" />
									</a>
									<a
										href={PROFILES.linkedin}
										target="_blank"
										rel="noopener noreferrer"
										className="text-muted-foreground hover:text-primary transition-colors"
										aria-label="LinkedIn"
									>
										<BrandIcon href="https://www.linkedin.com" />
									</a>
									<a
										href={PROFILES.gitwork}
										target="_blank"
										rel="noopener noreferrer"
										className="text-muted-foreground hover:text-primary transition-colors"
										aria-label="Gitwork"
									>
										<BrandIcon href={PROFILES.gitwork} />
									</a>
								</div>
							</div>
						</div>
					</div>

					{/* Consulting CTA */}
					<div className="mt-6 p-6 sm:p-8 rounded-2xl border border-primary/20 bg-primary/5 backdrop-blur-sm">
						<div className="flex flex-col sm:flex-row items-center justify-between gap-5 text-center sm:text-left">
							<div className="flex items-start gap-4">
								<div className="hidden sm:flex p-2.5 rounded-lg bg-primary/10 border border-primary/20 shrink-0">
									<Briefcase className="w-5 h-5 text-primary" />
								</div>
								<div>
									<h3 className="font-semibold text-foreground mb-1">
										Have a project in mind?
									</h3>
									<p className="text-sm text-muted-foreground">
										I&apos;m open to full-time roles, contracts &amp; consulting - AI systems,
										full-stack products, and agentic engineering.
									</p>
								</div>
							</div>
							<Link
								href="/#contact"
								className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary/10 border border-primary/30 text-primary font-medium text-sm hover:bg-primary/20 transition-all group"
							>
								Get in touch
								<ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
							</Link>
						</div>
					</div>

					{/* Back to blog */}
					<div className="mt-10 text-center">
						<Link
							href="/blog"
							className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-card/50 border border-border/30 text-foreground hover:border-primary/50 hover:text-primary transition-all group"
						>
							<ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
							Back to all posts
						</Link>
					</div>
				</div>
			</footer>
			<Footer />
		</main>
	);
}
