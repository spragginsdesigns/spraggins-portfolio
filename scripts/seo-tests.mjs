// Offline registry checks. Set SEO_BASE_URL to additionally verify rendered pages.
import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { resolve } from "node:path";
import { engineeringPages, engineeringJsonLd, SITE_URL } from "../src/lib/engineering-pages.ts";

registerHooks({ resolve(specifier, context, next) {
	if (context.parentURL?.endsWith("/src/lib/case-studies.ts") && ["./stats", "./projects"].includes(specifier)) specifier += ".ts";
	return next(specifier, context);
} });
const { caseStudies } = await import("../src/lib/case-studies.ts");
const expectedPaths = ["/services/ai-agent-development", "/services/mobile-app-development", "/services/custom-software", "/services/web-development", "/services/api-integration", "/fresno-web-design", "/engineering/ai-agents", "/engineering/mobile", "/engineering/infrastructure"];

test("all requested pages have distinct content and stable routes", () => {
	assert.deepEqual(engineeringPages.map(page => page.path).sort(), expectedPaths.sort());
	for (const key of ["path", "title", "description", "intro"]) assert.equal(new Set(engineeringPages.map(page => page[key])).size, engineeringPages.length, `duplicate ${key}`);
	for (const page of engineeringPages) {
		const body = [page.intro, ...page.sections.flatMap(section => section.paragraphs)].join(" ");
		assert.ok(body.split(/\s+/).length >= 250, `${page.path} lacks substantive text`);
		assert.ok(!body.includes("\u2014"));
		assert.ok(existsSync(resolve("public", page.image.slice(1))), page.image);
		assert.equal(new Set(page.sections.map(section => section.id)).size, page.sections.length);
	}
});

test("every internal evidence link and related route resolves, including case study anchors", () => {
	for (const page of engineeringPages) {
		for (const href of [...page.related, ...page.sections.flatMap(section => section.links.map(link => link.href))]) {
			if (!href.startsWith("/")) { assert.equal(new URL(href).protocol, "https:"); continue; }
			const [path, hash] = href.split("#");
			if (engineeringPages.some(other => other.path === path)) continue;
			if (path.startsWith("/work/")) {
				const study = caseStudies[path.slice(6)];
				assert.ok(study, href);
				if (hash) assert.ok(study.sections.some(section => section.id === hash), href);
			} else if (path.startsWith("/blog/")) {
				assert.ok(existsSync(resolve("src/content/blog", path.slice(6) + ".mdx")), href);
			} else assert.ok(existsSync(resolve("src/app", path.slice(1), "page.tsx")), href);
		}
	}
});

test("structured data connects each page, service and breadcrumb to its canonical URL", () => {
	for (const page of engineeringPages) {
		const json = JSON.parse(JSON.stringify(engineeringJsonLd(page)));
		assert.equal(json["@context"], "https://schema.org");
		const canonical = SITE_URL + page.path;
		const entity = json["@graph"][0];
		assert.equal(entity.url, canonical);
		assert.equal(entity.headline, page.title);
		assert.equal(entity["@type"], page.kind === "service" ? "WebPage" : "Article");
		assert.ok(entity.citation.length > 0);
		if (page.kind === "service") {
			const service = json["@graph"].find(item => item["@type"] === "Service");
			assert.equal(entity.mainEntity["@id"], service["@id"]);
			assert.equal(service.url, canonical);
			assert.equal(service.provider.name, "Spraggins Designs");
		}
		const breadcrumbs = json["@graph"].find(item => item["@type"] === "BreadcrumbList");
		assert.equal(breadcrumbs.itemListElement.at(-1).item, canonical);
	}
});

test("all pages are discoverable in llms and share the sitemap and visible footer registry", () => {
	const llms = readFileSync("public/llms.txt", "utf8");
	for (const page of engineeringPages) assert.ok(llms.includes(SITE_URL + page.path), page.path);
	assert.equal((llms.match(/^## Live products$/gm) || []).length, 1);
	for (const filename of ["src/app/sitemap.ts", "src/components/Footer.tsx"]) assert.ok(readFileSync(filename, "utf8").includes("engineeringPages"), filename);
});

if (process.env.SEO_BASE_URL) {
	for (const page of engineeringPages) test(`rendered SEO and visible evidence: ${page.path}`, async () => {
		const response = await fetch(new URL(page.path, process.env.SEO_BASE_URL));
		assert.equal(response.status, 200);
		const html = await response.text();
		assert.equal((html.match(/<h1[ >]/g) || []).length, 1);
		const canonical = [...html.matchAll(/<link\b[^>]*>/g)].find(([tag]) => tag.includes('rel="canonical"'))?.[0];
		assert.ok(canonical?.includes(`href="${SITE_URL + page.path}"`));
		const scripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(match => JSON.parse(match[1]));
		assert.ok(scripts.some(script => script["@graph"]?.some(entity => entity.url === SITE_URL + page.path)));
		for (const section of page.sections) assert.ok(html.includes(`id="${section.id}"`));
		for (const path of page.related) assert.ok(html.includes(`href="${path}"`));
		assert.ok(html.includes('href="/#contact"'));
	});
}
