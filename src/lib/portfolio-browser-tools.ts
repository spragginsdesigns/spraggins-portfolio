// Browser-local tools. Keep this graph free of fetch, analytics, storage and
// server imports: job requirements and project briefs never leave the tab.
import { caseStudies, caseStudySlugs } from "./case-studies";
import { ENGINEERING_SERVICES, FAQ_ITEMS, HOW_IT_LANDS, LOCAL_SITES, SAMPLE_SITES, WHAT_YOU_GET } from "./local-websites";
import { portfolioEvidence } from "./portfolio-answers";
import { PROFILES } from "./profiles";
import { RESUME_URL } from "./resume";
import { workIndex } from "./work-index";

const ORIGIN = "https://www.spragginsdesigns.xyz";
const canonical = (href: string) => href.startsWith("/") ? ORIGIN + href : href;
const source = (label: string, href: string) => ({ label, href: canonical(href) });
const serviceSource = source("Spraggins Designs services and website offer", LOCAL_SITES.pageUrl);
const resumeSource = source("Public engineering resume", "/resume");
type Field = { type: "string"; description: string; minLength: number; maxLength: number; enum?: readonly string[] }
	| { type: "integer"; description: string; minimum: number; maximum: number }
	| { type: "array"; description: string; minItems: number; maxItems: number; uniqueItems: true; items: Field };
type Args = Record<string, unknown>;
export interface BrowserTool {
	name: string;
	description: string;
	inputSchema: { type: "object"; properties: Record<string, Field>; required: readonly string[]; additionalProperties: false };
	annotations: { readOnlyHint: true; untrustedContentHint: boolean; consequentialHint: false };
	execute: (input: unknown, context: { signal: AbortSignal }) => Promise<string>;
}
const str = (description: string, maxLength = 300): Field => ({ type: "string", description, minLength: 1, maxLength });
const choice = (description: string, values: readonly string[]): Field => ({ ...str(description, 80) as Extract<Field, { type: "string" }>, enum: values });
const list = (description: string, maxItems = 12, maxLength = 300): Field => ({ type: "array", description, minItems: 1, maxItems, uniqueItems: true, items: str("One item.", maxLength) });
const integer = (description: string, minimum: number, maximum: number): Field => ({ type: "integer", description, minimum, maximum });

function validate(value: unknown, field: Field, path: string): void {
	if (field.type === "string") {
		if (typeof value !== "string" || value.trim().length < field.minLength || value.length > field.maxLength || (field.enum && !field.enum.includes(value))) throw Error(`Invalid ${path}: provide ${field.enum?.join(", ") ?? `1 to ${field.maxLength} characters`}.`);
	} else if (field.type === "integer") {
		if (typeof value !== "number" || !Number.isInteger(value) || value < field.minimum || value > field.maximum) throw Error(`Invalid ${path}: provide an integer from ${field.minimum} to ${field.maximum}.`);
	} else {
		if (!Array.isArray(value) || value.length < field.minItems || value.length > field.maxItems || new Set(value).size !== value.length) throw Error(`Invalid ${path}: provide ${field.minItems} to ${field.maxItems} distinct items.`);
		value.forEach((item, index) => validate(item, field.items, `${path}[${index}]`));
	}
}
function tool(name: string, description: string, properties: Record<string, Field>, required: readonly string[], run: (args: Args) => unknown, untrusted = false): BrowserTool {
	return {
		name, description,
		inputSchema: { type: "object", properties, required, additionalProperties: false },
		annotations: { readOnlyHint: true, untrustedContentHint: untrusted, consequentialHint: false },
		execute: async (input, { signal }) => {
			signal.throwIfAborted();
			try {
				if (typeof input !== "object" || input === null || Array.isArray(input)) throw Error("Provide a JSON object.");
				const args = input as Args;
				if (Object.keys(args).some(key => !Object.hasOwn(properties, key))) throw Error("Unknown input field. Use the published input schema.");
				for (const key of required) if (!Object.hasOwn(args, key)) throw Error(`Missing ${key}.`);
				for (const [key, value] of Object.entries(args)) validate(value, properties[key], key);
				return JSON.stringify({ ok: true, result: run(args), processing: "browser-local" });
			} catch (error) {
				return JSON.stringify({ ok: false, error: error instanceof Error ? error.message : "Invalid input." });
			}
		}
	};
}

const STOP = new Set("a an and are as at be been build building built by can candidate develop development engineer engineering experience experienced for from full hands has have in is it job knowledge me must my of on or our product products project projects required requirements role senior should skills software some strong systems team that the their this to use using want we with work working years you your".split(" "));
function terms(text: string): string[] {
	const normalized = text.toLowerCase().replace(/next\.?js/g, "nextjs").replace(/react[ -]native/g, "reactnative").replace(/postgresql/g, "postgres").replace(/node\.?js/g, "nodejs").replace(/\b(?:ios|iphone|ipad)\b/g, "swiftui").replace(/\b(?:android|compose)\b/g, "kotlin");
	return Array.from(new Set(normalized.split(/[^a-z0-9+#]+/).filter(token => token.length > 1 && /[a-z]/.test(token) && !STOP.has(token))));
}
const evidence = portfolioEvidence.filter(item => !["faith-and-family", "work-metrics", "overview"].includes(item.id)).map(item => ({ id: item.id, text: item.answer, sources: item.sources.map(item => source(item.label, item.href)) }));
function rank<T>(items: T[], query: string, text: (item: T) => string, limit = 4): T[] {
	const wanted = terms(query);
	if (!wanted.length) return [];
	return items.map(item => {
		const words = new Set(terms(text(item)));
		return { item, score: wanted.reduce((score, token) => score + Number(words.has(token)), 0) };
	}).filter(item => item.score > 0).sort((a, b) => b.score - a.score).slice(0, limit).map(item => item.item);
}
function requirementMatches(requirements: string[]) {
	return requirements.map(requirement => {
		const matches = rank(evidence, requirement, item => item.text, 2);
		return { requirement, status: matches.length ? "related_public_evidence" : "not_established_in_public_record", evidence: matches, caveat: "Keyword evidence is a starting point for review. It does not establish every qualification, required duration, degree or certification." };
	});
}
const projectChoices = ["all", ...caseStudySlugs];
function projectRows(project = "all") {
	return caseStudySlugs.filter(slug => project === "all" || project === slug).map(slug => {
		const study = caseStudies[slug];
		return { id: slug, name: study.name, summary: study.description, role: study.role, outcome: study.result, period: study.period, published: study.published, stack: study.stack, sources: [source(study.name, `/work/${slug}`)], attribution: slug === "linecrush" ? "Shared product with Jay. Austin designed the fleet and C2, wrote the native foundations, and handled releases. The fleet wrote most later mobile feature code." : "See the case study for work and authorship attribution." };
	});
}
const caseRows = projectRows();
const indexedProjects = [
	...caseRows,
	...workIndex.filter(entry => !caseRows.some(row => row.id === entry.id)).map(entry => ({
		id: entry.id, name: entry.name, summary: entry.summary, stack: entry.technology.split(" · "),
		attribution: entry.kind, sources: [source(entry.name, "/work#" + entry.id), ...entry.links.map(link => source(link.label, link.href))]
	}))
];
const sections = caseStudySlugs.flatMap(slug => caseStudies[slug].sections.map(section => ({ project: slug, id: section.id, title: section.title, paragraphs: section.paragraphs, published: caseStudies[slug].published, sources: [source(section.title, `/work/${slug}#${section.id}`)] })));
const serviceIds = ["mobile-apps", "web-applications", "ai-automation", "backend-apis", "website-design"] as const;
const servicePatterns = [/\b(ios|iphone|android|mobile|app store|swift|kotlin)\b/i, /\b(accounts?|registration|catalog|dashboard|web app|customer portal)\b/i, /\b(ai|automation|automate|search|q&a|chatbot|repetitive)\b/i, /\b(api|backend|database|integrat\w*|connect\w*)\b/i, /\b(website|site|pages?|contact|business listing|local business)\b/i];
const services = ENGINEERING_SERVICES.map((item, index) => ({ id: serviceIds[index], ...item, pricing: "Quoted separately based on scope.", sources: [serviceSource] }));
const websitePackage = { id: "small-business-website", title: "Small business website package", buildUsd: Number(LOCAL_SITES.buildPriceValue), monthlyUsd: Number(LOCAL_SITES.hostingPriceValue), currency: "USD", includes: WHAT_YOU_GET, terms: FAQ_ITEMS.filter(item => /package cost|cancel hosting|hours or services/i.test(item.title)), sources: [serviceSource] };
function serviceMatches(needs: string) {
	return services.filter((_, index) => servicePatterns[index].test(needs));
}
const features = ["contact-form", "accounts", "payments", "ecommerce", "custom-integrations", "mobile-app"];
function estimate(args: Args) {
	const months = (args.months as number | undefined) ?? 12;
	const requested = (args.features as string[] | undefined) ?? [];
	const custom = args.scope === "custom-software" || requested.some(item => item !== "contact-form");
	return custom
		? { status: "custom_quote_required", currency: "USD", totalUsd: null, reason: "Custom features, platforms and integrations are quoted separately. The fixed package covers a small business website.", sources: [serviceSource] }
		: { status: "published_package_calculation", buildUsd: websitePackage.buildUsd, monthlyUsd: websitePackage.monthlyUsd, months, recurringSubtotalUsd: months * websitePackage.monthlyUsd, totalUsd: websitePackage.buildUsd + months * websitePackage.monthlyUsd, currency: "USD", calculation: "One build plus the selected number of hosting months.", terms: "Hosting is month to month. Bigger changes receive a separate price before work starts. This calculation is not a binding custom quote.", sources: [serviceSource] };
}

export const PORTFOLIO_BROWSER_TOOLS: readonly BrowserTool[] = [
	tool("match_job_requirements", "Compare up to twelve job requirements with cited public work, separating related evidence from requirements the record does not establish. Computed in this tab.", { requirements: list("Individual job requirements to compare.") }, ["requirements"], args => ({ matches: requirementMatches(args.requirements as string[]), method: "Deterministic keyword lookup over published evidence. No hiring score or inferred years of experience." }), true),
	tool("find_relevant_projects", "Find relevant projects in the public index with links to releases, source code and case studies.", { query: str("Role, technology or problem.", 500), limit: integer("Maximum projects.", 1, 4) }, ["query"], args => ({ projects: rank(indexedProjects, args.query as string, item => `${item.name} ${item.summary} ${item.stack.join(" ")}`, (args.limit as number | undefined) ?? 4), method: "Keyword relevance over published project summaries and stacks." })),
	tool("get_verified_achievements", "Read published project outcomes and dated evidence. Verification means the portfolio has a source, rather than an independent audit or live metric.", { project: choice("Published project, or all.", projectChoices) }, [], args => ({ achievements: projectRows(args.project as string | undefined), verification: "Source-backed public claims. Publication dates are not live measurement dates. No private user or revenue figures are exposed." })),
	tool("get_architecture_examples", "Read cited public architecture decisions for backend, native, retrieval and delivery systems.", { topic: str("Architecture topic to match.", 200) }, ["topic"], args => ({ examples: rank(sections.filter(item => ["platform", "c2", "grounding", "memory", "delivery", "trading-infrastructure", "native-apps", "membership", "export-testing", "account-linking", "notes-accessibility"].includes(item.id)), args.topic as string, item => `${item.title} ${item.paragraphs.join(" ")}`, 3) })),
	tool("get_production_experience", "Read released product experience, ownership and cited production operations examples for a named project.", { project: choice("Published project, or all.", projectChoices) }, [], args => ({ projects: projectRows(args.project as string | undefined), examples: sections.filter(item => ((args.project ?? "all") === "all" || item.project === args.project) && ["production", "native-apps", "delivery", "gunmetal-orbit", "client-delivery"].includes(item.id)).slice(0, 5), caveat: "The independent case study includes prototypes and pre-release work. A project summary does not establish that every example is in production." })),
	tool("get_public_resume", "Return the canonical public resume page and PDF link without opening or downloading it.", {}, [], () => ({ name: "Austin Spraggins", page: canonical("/resume"), pdf: canonical(RESUME_URL), sources: [resumeSource] })),
	tool("build_candidate_summary", "Assemble a cited candidate evidence packet for a role, including related requirements and explicit public-record gaps. Computed in this tab.", { role: str("Role title.", 120), requirements: list("Individual qualifications to review.") }, ["role", "requirements"], args => ({ role: args.role, summary: "Austin Spraggins is a Fresno-based software engineer and LineCrush co-founder with shipped web, mobile, applied AI and game work.", projects: rank(projectRows(), `${args.role} ${(args.requirements as string[]).join(" ")}`, item => `${item.summary} ${item.stack.join(" ")}`, 3), requirements: requirementMatches(args.requirements as string[]), resume: canonical("/resume"), caveat: "An evidence packet for a human reviewer, not a hiring decision. Related keyword matches do not establish all listed qualifications.", sources: [resumeSource] }), true),
	tool("get_contact_options", "Return published email, contact form and LinkedIn options; local business inquiries also get the published call and text links. Does not contact anyone.", { purpose: choice("Reason for getting in touch.", ["hiring", "project", "local-website"]) }, [], args => ({ email: LOCAL_SITES.email, form: canonical("/#contact"), linkedin: PROFILES.linkedin, ...(args.purpose === "local-website" ? { phone: LOCAL_SITES.phoneDisplay, call: LOCAL_SITES.phoneTel, text: LOCAL_SITES.phoneSms } : {}), sources: [source("Contact Austin", "/#contact"), ...(args.purpose === "local-website" ? [serviceSource] : [])] })),
	tool("get_service_catalog", "Read the published engineering service catalog and the separate fixed small business website package.", {}, [], () => ({ services, websitePackage })),
	tool("estimate_website_cost", "Calculate the published small business website build and hosting price for a bounded number of months. Custom features return quote required.", { scope: choice("Project scope.", ["small-business-website", "custom-software"]), months: integer("Hosting months for the published package calculation.", 1, 36), features: { ...list("Requested features.", 6, 80) as Extract<Field, { type: "array" }>, items: choice("Feature.", features) } }, ["scope"], estimate),
	tool("check_service_area", "Check whether a city is explicitly listed in the published local website service area. Other places require a conversation.", { city: str("City to check.", 100) }, ["city"], args => ({ city: args.city, status: LOCAL_SITES.serviceAreas.some(city => city.toLowerCase() === (args.city as string).trim().toLowerCase()) ? "listed_service_area" : "not_listed_contact_to_confirm", publishedAreas: LOCAL_SITES.serviceAreas, sources: [serviceSource] }), true),
	tool("match_business_to_service", "Match a business need to the published service catalog using explicit keywords. Returns no match when needs are unclear.", { businessType: str("Business type for context.", 120), needs: str("Business needs or features.", 1200) }, ["businessType", "needs"], args => ({ businessType: args.businessType, services: serviceMatches(args.needs as string), pricing: "Custom work is quoted separately. The fixed package covers a small business website.", method: "Keyword suggestions from the stated needs, subject to scope review.", sources: [serviceSource] }), true),
	tool("get_sample_websites", "Return published demonstration websites with their descriptions and original links. Samples are demonstrations, not a claim of client engagement.", { query: str("Optional sample topic, such as law or eye care.", 200) }, [], args => ({ samples: (args.query ? rank([...SAMPLE_SITES], args.query as string, item => `${item.name} ${item.note}`, 2) : SAMPLE_SITES).map(item => ({ name: item.name, description: item.note, url: item.url, kind: "demonstration", sources: [serviceSource] })) })),
	tool("compare_service_options", "Compare two published service options by scope and pricing, including the small business website package.", { first: choice("First service ID.", [...serviceIds, "small-business-website"]), second: choice("Second service ID.", [...serviceIds, "small-business-website"]) }, ["first", "second"], args => {
		if (args.first === args.second) throw Error("Choose two different service options.");
		return { options: [args.first, args.second].map(id => id === websitePackage.id ? websitePackage : services.find(item => item.id === id)), sources: [serviceSource] };
	}),
	tool("prepare_project_brief", "Organize a project brief locally for the visitor to review and copy. Returns an unsent draft with scope questions; sends and stores nothing.", { projectName: str("Project name.", 120), businessType: str("Business context.", 120), goals: list("Desired outcomes.", 8, 300), features: list("Requested features.", 12, 200), timeline: str("Desired timeline, if known.", 160) }, ["projectName", "goals", "features"], args => ({ draft: args, status: "unsent_draft", suggestedServices: serviceMatches((args.features as string[]).join(" ")), questions: ["Who will use this and what must the first version do?", "Which existing systems or accounts need to connect?", "What budget and launch date should be considered?"], nextStep: "Review the draft and choose whether to contact Austin yourself.", sources: [serviceSource] }), true),
	tool("get_engagement_process", "Read the published small business website review and launch steps, or the published guidance for starting custom work.", { scope: choice("Project scope.", ["small-business-website", "custom-software"]) }, ["scope"], args => ({ scope: args.scope, steps: args.scope === "small-business-website" ? HOW_IT_LANDS : FAQ_ITEMS.filter(item => /idea for an app|software I already|custom project cost/i.test(item.title)), timing: args.scope === "small-business-website" ? "Most sites can go live within a day after approval. This is not a guaranteed deadline." : "Scope, cost and schedule require a conversation.", sources: [serviceSource] }))
];
