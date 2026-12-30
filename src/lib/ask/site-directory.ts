// Server only. Build the browser's allowlist from the same content as the
// pages. Only public titles, aliases and routes cross the layout boundary.
import { articleSections, slugifyHeading } from "../article-headings";
import { getActiveCategories, getAllPosts, getPostBySlug } from "../blog";
import { BLOG_CATEGORIES } from "../blog-categories";
import { caseStudies, caseStudySlugs } from "../case-studies";
import { engineeringPages } from "../engineering-pages";
import { chapters } from "../journey";
import { FAQ_ITEMS } from "../local-websites";
import { DARK_RESUME_URL, RESUME_URL } from "../resume";
import { workAreas, workIndex, workUrl, type WorkArea } from "../work-index";
import { buildDirectory, placeForHref, type DirectoryData, type Place } from "./guide";

function publishedDirectoryData(): DirectoryData {
	const links: DirectoryData["links"] = [];
	function add(href: string, label: string, ...aliases: string[]) {
		links.push([href, label, ...aliases]);
	}

	add("/", "Home", "/#main-content", "/#", "landing page");
	add("/#projects", "Selected work", "featured work", "portfolio", "featured projects", "case studies");
	add("/#about", "About", "work history", "career timeline", "experience", "From the road to building products");
	add("/#values", "What matters to me", "values", "A father. A believer. A builder.");
	add("/#consistency", "Showing up", "consistency", "commit days");
	for (const chapter of chapters) add("/#" + chapter.id, chapter.label, chapter.alias, chapter.title, chapter.footnote);
	add("/#contact", "Contact", "contact page", "get in touch", "reach Austin", "email Austin", "contact info");
	add("/#work-log", "Work log", "ledger", "recent work");
	add("/work", "Projects", "work", "project directory", "project list", "project index", "project catalog", "projects page");
	add("/work/linecrush#c2", "Agent fleet", "AI fleet", "the fleet", "agents", "LineCrush agents", "AI agents", "LineCrush fleet");
	add("/work/linecrush#c2-gallery", "C2 walkthrough", "Inside C2", "C2 mockups", "C2 screens", "C2 gallery");
	add("/work/linecrush#native-apps", "Native apps", "mobile", "iOS apps", "Android apps", "LineCrush mobile apps", "Swift", "Kotlin");
	add("/work/linecrush#platform", "Backend", "web performance");
	add("/work/linecrush#production", "Reliability", "backups");
	add("/work/sureword#membership", "SureWord billing", "SureWord refunds", "refund replay");
	add("/work/sureword#notes-accessibility", "SureWord accessibility", "SureWord notes");
	add("/work/independent#dashboard", "Job search dashboard", "Job Finder");
	add("/resume", "CV", "Austin's résumé");
	add("/#linecrush", "LineCrush spotlight", "homepage LineCrush");
	add("/#sureword", "SureWord spotlight", "homepage SureWord");
	add("/#ai-systems", "Engineering fleet spotlight", "homepage C2", "AI systems");
	add("/#game-spotlight", "Gunmetal Orbit spotlight", "game spotlight");
	add("/#tab-sweep", "Tab Sweep spotlight", "homepage Tab Sweep");
	add("/#local-websites", "Paid client work", "homepage client work");
	add("/#open-source", "Open source spotlight", "homepage open source");
	add("/#blog", "Latest writing", "blog preview", "homepage blog");
	add("/#stats", "LineCrush stats", "engineering stats", "statistics");
	for (const title of ["Agentic AI Engineering", "Full-Stack Architecture", "System Design", "DevOps & Infrastructure", "Technical Leadership", "Data Engineering"]) {
		add("/#" + slugifyHeading(title), title);
	}
	add("/#coding-activity", "Coding activity", "WakaTime");
	add("/#tech-stack", "Core tech stack", "technology stack", "tech stack", "technologies");
	add("/#heatmap", "The last year, day by day", "heatmap", "work heatmap");
	add("/#recent-days", "Last 14 days", "recent days chart");
	add("/#breakdown", "Where the prompting time went", "project breakdown", "prompting time");
	add("/#work-table", "Last 30 days as a table", "work log table");
	add("/#measurement", "How the work log is measured", "work log methodology");
	add("/#fleet-output", "C2 and the LineCrush agent fleet", "fleet output");
	add("/#contributions", "Contribution activity", "GitHub contributions");
	add("/#contact-form", "Contact form", "message form");
	add("/faith", "Faith", "/#faith", "/faith#faith", "/faith#main-content");
	add("/faith#my-testimony", "My testimony", "testimony", "Austin's testimony", "A new life. A daily walk.", "/#my-testimony");
	add("/faith#practice", "Faith, put into practice");
	add("/resume#resume-pdf", "Résumé PDF", "PDF résumé", "PDF preview", RESUME_URL);
	add("/resume#dark-resume-pdf", "Dark résumé PDF", "dark résumé", "dark PDF", DARK_RESUME_URL);
	for (const title of ["Product engineering", "Applied AI", "Cross-platform delivery"]) {
		add("/resume#" + slugifyHeading(title), title);
	}
	add("/games#gunmetal-orbit", "Gunmetal Orbit on the games page", "Gunmetal Orbit showcase", "Gunmetal Orbit");
	add("/games#controls", "From a controller to a touchscreen", "touch controls");
	add("/games#glovr", "GLOVR studio preview", "GLOVR preview", "GLOVR");
	add("/games#roster", "Other studio projects", "game roster");
	add("/games#play", "Play Gunmetal Orbit", "game stores");
	add("/local-websites#what-i-build", "What I build", "development services");
	add("/local-websites#software", "Software people use");
	add("/local-websites#websites", "Small business websites", "website pricing", "pricing", "website package");
	add("/local-websites#demos", "Explore two demo sites", "demo sites", "website demos");
	add("/local-websites#process", "How the website package works", "website process");
	add("/local-websites#faq", "Common questions", "FAQ", "FAQs", "frequently asked questions");
	for (const { title } of FAQ_ITEMS) add("/local-websites#" + slugifyHeading(title), title);
	add("/local-websites#get-started", "Tell me about your project", "get started", "project intake", "intake form", "project form");
	for (const [path, headings] of Object.entries({
		"/privacy": ["Information we collect", "Portfolio analytics", "Portfolio guide", "Text messaging (SMS)", "Opting out", "Contact"],
		"/privacy/tab-sweep": ["What the extension reads", "What it stores", "What it can change", "The optional desktop helper", "Your controls"],
		"/terms": ["Echo SMS program", "Message frequency, cost, and help", "Website"]
	})) {
		for (const heading of headings) add(path + "#" + slugifyHeading(heading), heading);
	}
	add("/terms#opt-in", "How consent (opt-in) is collected", "opt in");

	for (const page of engineeringPages) {
		add(page.path, page.label, page.title, page.path.split("/").at(-1)!, page.path + "#page-content", ...(page.kind === "service" ? [page.label + " service"] : []));
		add(page.path + "#contents", "On this page", "table of contents", "section menu");
		add(page.path + "#scope-list", page.kind === "service" ? "Project scope" : "Topics");
		for (const section of page.sections) add(page.path + "#" + section.id, section.title, section.id);
		add(page.path + "#checks-title", page.checkTitle, "checklist");
		add(page.path + "#related-title", "Related work and services");
		add(page.path + "#contact-title", page.kind === "service" ? "Start with what you need to get done" : "Want to go deeper on the work?");
	}
	for (const slug of caseStudySlugs) {
		const study = caseStudies[slug];
		const path = "/work/" + slug;
		add(path, study.name + " case study", study.title, slug + " case study", path + "#case-study", ...(slug === "independent" || slug === "game-development" ? [slug, study.name] : []));
		if (slug === "independent") add(path + "#featured-independent", "Featured independent projects");
		add(path + "#chapters", "In this case study", "chapters", "chapter navigation", "table of contents");
		add(path + "#milestones", "Milestones", "timeline");
		for (const section of study.sections) {
			add(path + "#" + section.id, section.label, section.id, section.title);
			for (const image of section.media ?? []) {
				if (image.shape !== "storeScreenshot" || !image.label) continue;
				const label = section.label + " " + image.label;
				add(path + "#" + section.id + "-" + slugifyHeading(image.label), label + " screenshot", label, image.label + " screenshot", image.src);
			}
		}
		add(path + "#technologies", "Technologies used", "tech stack");
		add(path + "#engineering-links-title", "Related engineering and services");
		add(path + "#more-work-title", "More case studies");
	}
	for (const entry of workIndex) {
		add("/work#" + entry.id, entry.name, entry.id, entry.name + " project", ...(entry.image || entry.id === "c2" ? [] : entry.aliases ?? []));
	}
	for (const area of Object.keys(workAreas) as WorkArea[]) {
		if (area !== "all") add(workUrl(area, ""), workAreas[area] + " projects", area + " projects", workAreas[area] + " filter");
	}

	const posts = getAllPosts();
	add("/blog#rss-feed", "RSS feed", "RSS", "/feed.xml");
	for (const category of getActiveCategories(posts)) {
		const { label, title } = BLOG_CATEGORIES[category];
		add("/blog/category/" + category, label, title, label + " posts", label + " category", label + " articles", ...(category === "interviews" ? ["interview", "interview category", "interview posts", "interview articles"] : []));
	}
	const articles = posts.map(({ slug, title, category }) => {
		const post = getPostBySlug(slug)!;
		if (post.feature) add("/blog/" + slug + "#introduction", "Article introduction", post.feature.lead);
		const headings = articleSections(post.content).map(({ heading }) => [heading.id, heading.text] as [string, string]);
		return { slug, title, category, reference: post.scripture.reference, headings };
	});
	return { links, posts: articles };
}

export const directoryData = publishedDirectoryData();
export const siteDirectory = buildDirectory(directoryData);

// "Milestones" alone isn't useful when four case studies have that heading.
export function destinationSources(ids: Place[]) {
	return ids.map(id => {
		const { label, href } = siteDirectory[id];
		const parent = placeForHref(href.split(/[?#]/)[0], undefined, siteDirectory);
		const repeated = ids.some(other => other !== id && siteDirectory[other].label === label);
		return { label: repeated && parent ? label + " · " + siteDirectory[parent].label : label, href };
	});
}
