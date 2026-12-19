// Client-safe: no fs. Writing rules for each category are in docs/blog-categories.md.
export const BLOG_CATEGORIES = {
	engineering: {
		label: "Engineering",
		title: "Engineering notes",
		intro: "Notes from building LineCrush, directing AI agents, and shipping software."
	},
	interviews: {
		label: "Interviews",
		title: "Interview notes",
		intro: "What each interview process asked of me, what I did, and what I learned. Companies and people stay unnamed."
	},
	"by-hand": {
		label: "By hand",
		title: "Coding by hand",
		intro: "Code I wrote by hand, with the reasoning behind each part."
	}
} as const;

export type BlogCategory = keyof typeof BLOG_CATEGORIES;

export const DEFAULT_BLOG_CATEGORY: BlogCategory = "engineering";

export function isBlogCategory(value: unknown): value is BlogCategory {
	return typeof value === "string" && Object.hasOwn(BLOG_CATEGORIES, value);
}

// Engineering posts keep their first tag as the card and section label, as before categories existed.
export function postSectionLabel(post: { category: BlogCategory; tags: string[] }): string {
	return post.category === DEFAULT_BLOG_CATEGORY ? post.tags[0] ?? BLOG_CATEGORIES.engineering.label : BLOG_CATEGORIES[post.category].label;
}
