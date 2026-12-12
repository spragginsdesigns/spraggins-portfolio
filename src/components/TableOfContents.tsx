"use client";

import { useEffect, useState } from "react";

export interface TocHeading {
	id: string;
	text: string;
	level: 2 | 3;
}

export default function TableOfContents({
	headings
}: {
	headings: TocHeading[];
}) {
	const [activeId, setActiveId] = useState<string>("");

	useEffect(() => {
		// Track which heading is closest above the reading line
		const observer = new IntersectionObserver(
			(entries) => {
				const visible = entries.filter((entry) => entry.isIntersecting);
				if (visible.length > 0) {
					setActiveId(visible[0].target.id);
				}
			},
			{ rootMargin: "-96px 0px -66% 0px", threshold: 0 }
		);

		headings.forEach((heading) => {
			const el = document.getElementById(heading.id);
			if (el) observer.observe(el);
		});

		return () => observer.disconnect();
	}, [headings]);

	return (
		<nav aria-label="Article sections">
			<ol>{headings.map(({ id, text, level }) => (
				<li key={id} data-level={level}>
					<a href={`#${id}`} aria-current={activeId === id ? "location" : undefined}>{text}</a>
				</li>
			))}</ol>
		</nav>
	);
}
