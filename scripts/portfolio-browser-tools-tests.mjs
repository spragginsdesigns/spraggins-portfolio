// Node 24, offline. Exercise the actual shipped functions without a DOM mock.
import assert from "node:assert/strict";
import { test } from "node:test";
import { registerHooks } from "node:module";
registerHooks({
	resolve(specifier, ctx, next) {
		if (specifier.startsWith(".") && ctx.parentURL?.includes("/src/") && !/\.(ts|json)$/.test(specifier)) specifier += ".ts";
		return next(specifier, ctx);
	}
});
const { PORTFOLIO_BROWSER_TOOLS: tools } = await import("../src/lib/portfolio-browser-tools.ts");
const call = async (name, args = {}, signal = new AbortController().signal) => JSON.parse(await tools.find(tool => tool.name === name).execute(args, { signal }));
export const samples = {
	match_job_requirements: { requirements: ["SwiftUI iOS app releases", "Kubernetes certification"] },
	find_relevant_projects: { query: "SwiftUI Kotlin mobile", limit: 2 },
	get_verified_achievements: { project: "linecrush" },
	get_architecture_examples: { topic: "PostgreSQL backend" },
	get_production_experience: { project: "sureword" },
	get_public_resume: {},
	build_candidate_summary: { role: "Mobile engineer", requirements: ["SwiftUI", "Kubernetes certification"] },
	get_contact_options: { purpose: "hiring" },
	get_service_catalog: {},
	estimate_website_cost: { scope: "small-business-website", months: 12, features: ["contact-form"] },
	check_service_area: { city: "Fresno" },
	match_business_to_service: { businessType: "Law office", needs: "A website with a contact form" },
	get_sample_websites: { query: "law" },
	compare_service_options: { first: "small-business-website", second: "web-applications" },
	prepare_project_brief: { projectName: "Law office website", businessType: "Law office", goals: ["Help visitors get in touch"], features: ["website", "contact form"], timeline: "Next month" },
	get_engagement_process: { scope: "small-business-website" }
};
test("all sixteen dedicated tools execute with bounded schemas and no network", async () => {
	assert.equal(tools.length, 16);
	assert.equal(new Set(tools.map(tool => tool.name)).size, 16);
	const originalFetch = globalThis.fetch;
	globalThis.fetch = () => { throw Error("Tool unexpectedly used network"); };
	try {
		for (const tool of tools) {
			assert.equal(tool.annotations.readOnlyHint, true);
			assert.equal(tool.inputSchema.additionalProperties, false);
			const result = await call(tool.name, samples[tool.name]);
			assert.equal(result.ok, true, JSON.stringify({ name: tool.name, result }));
			assert.equal(result.processing, "browser-local");
			assert.ok(JSON.stringify(result.result).length > 20);
		}
	} finally { globalThis.fetch = originalFetch; }
});
test("all tools reject invalid object shape, unknown fields and cancelled execution", async () => {
	for (const tool of tools) {
		for (const input of [null, [], "test", { ...samples[tool.name], transmit: true }]) assert.equal((await call(tool.name, input)).ok, false, tool.name);
		await assert.rejects(call(tool.name, samples[tool.name], AbortSignal.abort()));
		for (const required of tool.inputSchema.required) {
			const args = { ...samples[tool.name] };
			delete args[required];
			assert.equal((await call(tool.name, args)).ok, false, `${tool.name}.${required}`);
		}
	}
});
test("job evidence never promotes an unsupported requirement to a qualification", async () => {
	const { result } = await call("match_job_requirements", samples.match_job_requirements);
	assert.equal(result.matches[0].status, "related_public_evidence");
	assert.equal(result.matches[1].status, "not_established_in_public_record");
	assert.deepEqual(result.matches[1].evidence, []);
	const negative = await call("match_job_requirements", { requirements: ["10 years COBOL mainframe", "build software with experience"] });
	assert.ok(negative.result.matches.every(item => item.status === "not_established_in_public_record"));
	assert.equal((await call("find_relevant_projects", { query: "COBOL mainframe" })).result.projects.length, 0);
	assert.equal((await call("get_architecture_examples", { topic: "COBOL mainframe" })).result.examples.length, 0);
	assert.equal((await call("match_job_requirements", { requirements: ["SwiftUI", "SwiftUI"] })).ok, false);
	assert.equal((await call("match_job_requirements", { requirements: Array.from({ length: 13 }, (_, n) => `Need ${n}`) })).ok, false);
	assert.equal((await call("find_relevant_projects", { query: "a".repeat(501) })).ok, false);
});
test("the project lookup covers individual tools alongside the flagship case studies", async () => {
	const find = async query => (await call("find_relevant_projects", { query })).result.projects;
	assert.ok((await find("LineCrush")).some(row => row.id === "linecrush" && row.role && row.period));
	assert.ok((await find("FileSteward")).some(row => row.sources.some(link => link.href.endsWith("/work#filesteward"))));
	assert.ok((await find("Spotify playlists")).some(row => row.id === "spotlistmd"));
	const billing = await call("get_architecture_examples", { topic: "refund reversal" });
	assert.ok(billing.result.examples.some(row => row.id === "membership"));
});
test("published price arithmetic and custom quote boundaries", async () => {
	const { result } = await call("estimate_website_cost", samples.estimate_website_cost);
	assert.equal(result.buildUsd, 299);
	assert.equal(result.monthlyUsd, 19);
	assert.equal(result.totalUsd, 527);
	assert.equal(result.recurringSubtotalUsd, 228);
	for (const args of [{ scope: "custom-software" }, { scope: "small-business-website", features: ["payments"] }]) {
		const { result } = await call("estimate_website_cost", args);
		assert.equal(result.status, "custom_quote_required");
		assert.equal(result.totalUsd, null);
	}
	for (const months of [0, 37, 1.5, "12"]) assert.equal((await call("estimate_website_cost", { scope: "small-business-website", months })).ok, false);
	assert.equal((await call("estimate_website_cost", { scope: "small-business-website", features: ["magic"] })).ok, false);
});
test("public links, literal service area, demonstration labels and unsent briefs", async () => {
	const resume = (await call("get_public_resume")).result;
	assert.equal(resume.pdf, "https://www.spragginsdesigns.xyz/resume/Austin_Spraggins_Resume_2026.pdf");
	assert.equal((await call("check_service_area", { city: " Fresno " })).result.status, "listed_service_area");
	assert.equal((await call("check_service_area", { city: "New York" })).result.status, "not_listed_contact_to_confirm");
	assert.equal((await call("get_sample_websites", { query: "law" })).result.samples[0].kind, "demonstration");
	assert.equal((await call("get_sample_websites", { query: "COBOL mainframe" })).result.samples.length, 0);
	assert.equal((await call("match_business_to_service", { businessType: "Mystery", needs: "Quux flobble" })).result.services.length, 0);
	assert.equal((await call("prepare_project_brief", samples.prepare_project_brief)).result.status, "unsent_draft");
	assert.equal((await call("compare_service_options", { first: "web-applications", second: "web-applications" })).ok, false);
	assert.equal((await call("get_verified_achievements", { project: "https://evil.example" })).ok, false);
});
