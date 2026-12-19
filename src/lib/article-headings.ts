import type { TocHeading } from "@/components/TableOfContents";

export function slugifyHeading(text: string): string {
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

export function articleSections(content: string) {
	const body = content.replace(/```[\s\S]*?```/g, "");
	const matches = Array.from(body.matchAll(/^(#{2,3})\s+(.+)$/gm));
	return matches.map((match, i) => {
		const text = stripInlineMarkdown(match[2]);
		const heading: TocHeading = { id: slugifyHeading(text), text, level: match[1].length === 2 ? 2 : 3 };
		return { heading, body: body.slice(match.index! + match[0].length, matches[i + 1]?.index) };
	});
}
