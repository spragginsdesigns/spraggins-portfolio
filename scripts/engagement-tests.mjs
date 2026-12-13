import assert from "node:assert/strict";
import { test } from "node:test";
import { registerHooks } from "node:module";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { randomUUID } from "node:crypto";
import nodemailer from "nodemailer";

registerHooks({
	resolve(specifier, ctx, next) {
		if (specifier.startsWith("@/")) specifier = pathToFileURL(resolve("src", specifier.slice(2))).href;
		if ((specifier.startsWith("file:") || specifier.startsWith(".")) && ctx.parentURL?.includes("/src/") && !specifier.endsWith(".ts")) specifier += ".ts";
		return next(specifier, ctx);
	},
});
const { default: engage } = await import("../src/pages/api/engagement.ts");
const { default: mail } = await import("../src/pages/api/send-email.ts");
process.env.NODE_ENV = "production";
process.env.PORTFOLIO_REPORT_KEY = randomUUID();
process.env.UPSTASH_REDIS_REST_URL = "https://invalid.example";
process.env.UPSTASH_REDIS_REST_TOKEN = "test";
process.env.GMAIL_APP_PASSWORD = "test";
const context = { session: randomUUID(), visitor: randomUUID(), ref: "a".repeat(24) };
const headers = { "content-type": "application/json", origin: "https://www.spragginsdesigns.xyz", "user-agent": "Chrome" };
const writes = [];
globalThis.fetch = async (_, options) => {
	writes.push(options.body);
	return Response.json({ result: 1 });
};
async function run(handler, body, overrides = {}, method = "POST") {
	const res = { setHeader() {}, status(value) { this.value = value; return this; }, json() {}, end() {} };
	await handler({ method, body, headers: { ...headers, ...overrides }, socket: {} }, res);
	return res.value;
}

test("only bounded events, same-origin browser requests and private reads", async () => {
	const visit = { ...context, event: "visit" };
	assert.equal(await run(engage, null, {}, "GET"), 401);
	assert.equal(await run(engage, visit, { origin: "https://example.org" }), 403);
	assert.equal(await run(engage, visit, { "user-agent": "PreviewBot" }), 204);
	assert.equal(await run(engage, visit, { "sec-gpc": "1" }), 204);
	for (const patch of [{ ref: "private" }, { event: "contact" }, { event: "case_view", project: "private" }]) {
		assert.equal(await run(engage, { ...visit, ...patch }), 400);
	}
	assert.equal(writes.length, 0);
	assert.equal(await run(engage, { ...visit, event: "case_view", project: "sureword", email: "private" }), 204);
	assert.equal(writes.length, 1);
	assert.ok(!writes[0].includes(context.visitor) && !writes[0].includes("private"));
});

test("only accepted portfolio mail counts, independently of analytics availability", async () => {
	writes.length = 0;
	const body = { name: "Synthetic", email: "test@example.org", message: "Private text", engagement: context };
	nodemailer.createTransport = () => ({ sendMail: async () => { throw Error("simulated mail failure"); } });
	assert.equal(await run(mail, { ...body, website: "spam" }), 200);
	assert.equal(await run(mail, { ...body, email: "bad" }), 400);
	assert.equal(await run(mail, body), 500);
	nodemailer.createTransport = () => ({ sendMail: async () => ({}) });
	assert.equal(await run(mail, { ...body, source: "local-websites" }), 200);
	assert.equal(writes.length, 0);
	assert.equal(await run(mail, body), 200);
	assert.equal(writes.length, 1);
	assert.match(writes[0], /contact/);
	assert.doesNotMatch(writes[0], /Private text|test@example.org|Synthetic/);
	globalThis.fetch = async () => { throw Error("offline"); };
	assert.equal(await run(mail, body), 200);
});
