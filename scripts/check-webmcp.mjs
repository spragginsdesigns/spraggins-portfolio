// Public deployment check, no credentials or browser flags. Node 22+.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const examples = JSON.parse(readFileSync(new URL("../public/webmcp-examples.json", import.meta.url), "utf8"));
const origin = new URL(examples.page).origin;
async function read(url) {
  const response = await fetch(url, { redirect: "error", credentials: "omit", signal: AbortSignal.timeout(20000) });
  assert.equal(response.status, 200, url);
  return response.text();
}
const [html, publicExamples, llms, sitemap] = await Promise.all(
  [examples.page, origin + "/webmcp-examples.json", origin + "/llms.txt", origin + "/sitemap.xml"].map(read)
);
assert.deepEqual(JSON.parse(publicExamples), examples, "Example catalog drift");
assert(llms.includes("/webmcp-examples.json") && sitemap.includes("<loc>"), "Missing discovery links");
const tags = [...html.matchAll(/<meta\b[^>]*http-equiv="origin-trial"[^>]*>/gi)];
assert.equal(tags.length, 1, "Expected one origin trial");
const token = JSON.parse(Buffer.from(tags[0][0].match(/content="([^"]+)"/)[1], "base64").subarray(69).toString());
assert.equal(token.origin, origin + ":443");
assert.equal(token.feature, "WebMCP");
assert(!token.isSubdomain && !token.isThirdParty);
const markup = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
assert(markup.length > 0, "No JSON-LD on test page");
for (const [, json] of markup) assert(JSON.parse(json)["@context"], "Missing JSON-LD context");
const days = Math.floor((token.expiry * 1000 - Date.now()) / 86400000);
console.log(origin, Object.keys(examples.examples).length, "examples,", markup.length, "JSON-LD blocks,", days, "trial days remaining");
assert(days > 30, "Review WebMCP trial expiry");
