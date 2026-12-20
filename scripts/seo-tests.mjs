// Offline registry checks. Set SEO_BASE_URL to additionally verify rendered pages.
import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { resolve } from "node:path";
import { engineeringPages, engineeringJsonLd, SITE_URL } from "../src/lib/engineering-pages.ts";

registerHooks({ resolve(specifier, context, next) {
	if (context.parentURL?.includes("/src/lib/") && ["./stats", "./projects"].includes(specifier)) specifier += ".ts";
	return next(specifier, context);
} });
const { caseStudies } = await import("../src/lib/case-studies.ts");
const { workIndex } = await import("../src/lib/work-index.ts");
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
	async function renderedPage(path) {
		const response = await fetch(new URL(path, process.env.SEO_BASE_URL));
		assert.equal(response.status, 200, path);
		const html = (await response.text()).replace(/<script\b[^]*?<\/script>/g, "");
		assert.ok(!html.includes('data-work-mark="fallback"'), path + " has a missing icon");
		for (const [, tag, file] of html.matchAll(/(<img\b[^>]*src="(\/images\/(?:tech|brands)\/[^"]+)"[^>]*>)/g)) {
			assert.ok(existsSync(resolve("public", file.slice(1))), file);
			assert.ok(tag.includes('alt=""'), file + " would repeat a visible label");
		}
		return html;
	}

	function technologyLabels(html) {
		return [...html.matchAll(/<li><span\b[^>]*aria-hidden="true"[^>]*data-work-mark="([^"]+)"[^>]*><(?:img|svg)\b[^]*?<\/span>([^<]+)<\/li>/g)]
			.map(([, name, label]) => {
				assert.equal(name, label);
				return name;
			});
	}

	test("homepage skills, the core stack and featured projects retain their own marks", async () => {
		const home = await renderedPage("/");
		const groups = [...home.matchAll(/<ul\b[^>]*aria-label="[^"]+ (?:skills|technologies)"[^>]*>([^]*?)<\/ul>/g)];
		assert.equal(groups.length, 10);
		for (const [, list] of groups) {
			const labels = technologyLabels(list);
			assert.ok(labels.length > 0);
			assert.equal(labels.length, list.match(/<li>/g).length);
		}
		for (const brand of ["typescript", "chrome", "codex", "claude", "gemini", "redis", "docker"]) {
			assert.ok(home.includes('src="/images/tech/' + brand + '.svg"'), brand);
		}
		const selected = home.split('id="projects"')[1].split('id="about"')[0];
		const featured = ["linecrush", "sureword", "c2", "gunmetal-orbit", "tab-sweep"];
		assert.deepEqual(technologyLabels(selected), featured.flatMap(id => workIndex.find(entry => entry.id === id).technology.split(" · ")));
		for (const id of featured) {
			assert.ok(selected.includes('data-project-icon="' + id + '" aria-hidden="true"'), id);
		}
	});

	for (const [slug, study] of Object.entries(caseStudies)) test("case study icons and destinations: " + slug, async () => {
		const html = await renderedPage("/work/" + slug);
		assert.match(html, /<ul\b[^>]*id="technologies"/);
		assert.deepEqual(technologyLabels(html), study.stack);
		const rail = html.match(/<nav\b[^>]*aria-labelledby="chapter-nav-title"[^>]*>([^]*?)<\/nav>/)[1];
		const links = [...rail.matchAll(/<a href="#([^"]+)">(<(?:span|svg)\b[^>]*>)/g)];
		assert.deepEqual(links.map(match => match[1]), ["milestones", ...study.sections.map(section => section.id)]);
		for (const [, id, icon] of links) assert.ok(icon.includes('aria-hidden="true"'), id);
		// The mark must lead the link. A trailing external-link arrow alone doesn't count.
		const destinations = new Set([...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>(?:<span\b[^>]*>)?<(?:img|svg)\b/g)]
			.map(match => match[1].replaceAll("&amp;", "&")));
		for (const { href } of [...study.links, ...study.sections.flatMap(section => section.proof ?? [])]) {
			assert.ok(destinations.has(href), href);
		}
		if (slug === "independent" || slug === "linecrush") {
			assert.match(html, /href="https:\/\/chromewebstore.google.com[^"]*"><img[^>]*src="\/images\/tech\/chrome.svg"/);
		}
	});

	test("blog topics, the résumé and games share the portfolio's marks", async () => {
		const post = await renderedPage("/blog/2026-12-19-writing-code-by-hand-again");
		assert.match(post, /<ul\b[^>]*id="tags"/);
		assert.ok(technologyLabels(post).includes("TypeScript"));
		assert.ok(technologyLabels(await renderedPage("/resume")).includes("Python"));
		const games = await renderedPage("/games");
		for (const id of ["gunmetal-orbit", "glovr"]) assert.ok(games.includes('data-project-icon="' + id + '"'));
	});

	test("rendered project directory and shareable searches work without client scripts", async () => {
		const get = async path => {
			const response = await fetch(new URL(path, process.env.SEO_BASE_URL));
			assert.equal(response.status, 200, path);
			return response.text();
		};
		const index = await get("/work");
		const visibleIds = html => [...html.matchAll(/<article\b[^>]*\bid="([^"]+)"/g)].map(match => match[1]);
		const iconIds = html => [...html.matchAll(/<span\b[^>]*data-project-icon="([^"]+)"[^>]*aria-hidden="true"[^>]*><(?:img|svg)\b/g)].map(match => match[1]);
		assert.deepEqual(visibleIds(index), workIndex.map(entry => entry.id));
		assert.deepEqual(iconIds(index), visibleIds(index));
		const labels = html => [...html.matchAll(/data-work-mark="([^"]+)"/g)].map(match => match[1]);
		const expected = entry => [
			...entry.technology.split(" · "),
			...(entry.story ? [entry.story.label] : []),
			...entry.links.map(link => link.label)
		];
		assert.deepEqual(labels(index), workIndex.flatMap(expected), "Every technology and project action needs a matching icon");
		for (const name of ["chrome", "typescript", "firefox", "app-store", "google-play"]) {
			assert.ok(index.includes(`src="/images/tech/${name}.svg"`), name);
		}
		const images = new Set([...index.matchAll(/src="(\/images\/tech\/[^"]+\.svg)"/g)].map(match => match[1]));
		for (const file of images) assert.ok(existsSync(resolve("public", file.slice(1))), file);
		assert.ok(index.includes(`href="${SITE_URL}/work"`));
		const scripts = [...index.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(match => JSON.parse(match[1]));
		const list = scripts.find(script => script["@type"] === "ItemList");
		assert.deepEqual(list.itemListElement.map(item => item.url), workIndex.map(entry => `${SITE_URL}/work#${entry.id}`));
		assert.ok((await get("/sitemap.xml")).includes(`<loc>${SITE_URL}/work</loc>`));
		const mobile = await get("/work?area=mobile&q=File+Steward");
		assert.deepEqual(visibleIds(mobile), ["filesteward"]);
		assert.deepEqual(iconIds(mobile), visibleIds(mobile));
		assert.deepEqual(labels(mobile), expected(workIndex.find(entry => entry.id === "filesteward")));
		const mcp = await get("/work?q=perplexity+mcp");
		assert.deepEqual(iconIds(mcp), ["perplexity-mcp"]);
		assert.deepEqual(labels(mcp), ["TypeScript", "MCP", "Source"]);
		assert.ok(mobile.includes("noindex"));
		assert.deepEqual(visibleIds(await get("/work?area=games&q=C%2B%2B")), ["cut-loose"]);
		const empty = await get("/work?area=client&q=Steamworks");
		assert.deepEqual(visibleIds(empty), []);
		assert.ok(empty.includes("No projects match those filters"));
	});

	test("store links, release evidence and the membership example reach rendered pages", async () => {
		for (const [path, snippets] of [
			["/", ['href="/work"', 'href="https://apps.apple.com/app/id6835639113"']],
			["/games", ['id="glovr"', "Desktop preview with simulated hands", "https://apps.apple.com/app/id6835639113"]],
			["/work/game-development", ['id="export-testing"', "November 30, 2026"]],
			["/work/linecrush", ['id="account-linking"', "Scout for Firefox"]],
			["/work/sureword", ['id="membership"', 'id="billing-example"', "Last arrival wins", "With the fix"]],
			["/engineering/ai-agents", ['id="webmcp"', "https://games.linecrush.com/webmcp-examples.json"]]
		]) {
			const response = await fetch(new URL(path, process.env.SEO_BASE_URL));
			assert.equal(response.status, 200, path);
			const html = await response.text();
			for (const snippet of snippets) assert.ok(html.includes(snippet), `${path} missing ${snippet}`);
		}
	});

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
