import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, FileText } from "lucide-react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { isWorkArea, searchLimit, workIndex } from "@/lib/work-index";
import WorkExplorer from "./WorkExplorer";
import styles from "./index.module.css";

const url = "https://www.spragginsdesigns.xyz/work";
const title = "Projects | Austin Spraggins";
const description = "Browse Austin Spraggins’s apps, games, client work and open-source tools. Find a release, read the code or see how a production issue was fixed.";
type Props = { searchParams: { area?: string | string[]; q?: string | string[] } };

export function generateMetadata({ searchParams }: Props): Metadata {
	return {
		title, description,
		alternates: { canonical: url },
		robots: searchParams.q || searchParams.area ? { index: false, follow: true } : undefined,
		openGraph: { title, description, url, type: "website", images: ["/images/work/austin-social.jpg"] },
		twitter: { title, description, card: "summary_large_image", images: ["/images/work/austin-social.jpg"] }
	};
}

const projectList = {
	"@context": "https://schema.org",
	"@type": "ItemList",
	name: title,
	url,
	numberOfItems: workIndex.length,
	itemListElement: workIndex.map(({ name, id }, position) => ({
		"@type": "ListItem", position: position + 1, name, url: url + "#" + id
	}))
};

export default function WorkPage({ searchParams }: Props) {
	const area = isWorkArea(searchParams.area) ? searchParams.area : "all";
	const query = typeof searchParams.q === "string" ? searchParams.q.slice(0, searchLimit) : "";
	return (
		<>
			<Header />
			<main className={styles.main} id="project-index">
				{area === "all" && !query && <script type="application/ld+json"
					dangerouslySetInnerHTML={{ __html: JSON.stringify(projectList).replace(/</g, "\\u003c") }} />}
				<div className={styles.intro}>
					<div>
						<h1>Projects</h1>
						<p>From the first LineCrush research cards to the Chrome extension I wrote to clean up after my coding agents.</p>
					</div>
					<Link href="/resume"><FileText aria-hidden size={17} />Résumé <ArrowUpRight aria-hidden size={15} /></Link>
				</div>
				<WorkExplorer key={JSON.stringify([area, query])} initialArea={area} initialQuery={query} />
			</main>
			<Footer />
		</>
	);
}
