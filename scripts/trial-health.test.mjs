import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkTrial } from "./trial-health.mjs";

test("published trial matches exactly and warns 30 days before expiration", () => {
  const source = readFileSync(new URL("../src/app/layout.tsx", import.meta.url), "utf8");
  const html = source.replaceAll("httpEquiv", "http-equiv");
  const host = "https://www.spragginsdesigns.xyz";
  const token = html.match(/http-equiv="origin-trial" content="([^"]+)"/)[1];
  const expiry = JSON.parse(Buffer.from(token, "base64").subarray(69).toString()).expiry * 1000;
  assert.equal(checkTrial(html, host, expiry - 31 * 86400000), 31);
  assert.throws(() => checkTrial(html, host, expiry - 30 * 86400000), /Review/);
  assert.throws(() => checkTrial(html, "https://example.invalid"), /Wrong trial origin/);
  assert.throws(() => checkTrial(html + html, host), /exactly one/);
  assert.throws(() => checkTrial("", host), /exactly one/);
});
