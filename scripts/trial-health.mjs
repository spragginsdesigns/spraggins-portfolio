// Production health probe. Read only the canonical public document, with no session.
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

const sites = [
  "https://sureword.app",
  "https://www.spragginsdesigns.xyz",
  "https://www.linecrush.com",
  "https://games.linecrush.com",
];

export function checkTrial(html, origin, now = Date.now()) {
  const tags = [...html.matchAll(/<meta\b[^>]*http-equiv="origin-trial"[^>]*>/gi)];
  const matches = tags.flatMap(([tag]) => {
    const value = tag.match(/content="([^"]+)"/)?.[1];
    if (!value) return [];
    const raw = Buffer.from(value, "base64");
    // Chrome v2/v3 tokens carry a version, signature and big-endian JSON length.
    if (![2, 3].includes(raw[0]) || raw.length < 69 || raw.readUInt32BE(65) !== raw.length - 69) return [];
    const token = JSON.parse(raw.subarray(69).toString());
    return token.feature === "WebMCP" ? [token] : [];
  });
  assert.equal(matches.length, 1, "Expected exactly one WebMCP trial");
  const [token] = matches;
  assert.equal(token.origin, origin + ":443", "Wrong trial origin");
  assert(!token.isSubdomain && !token.isThirdParty, "Unexpected wildcard or third-party access");
  assert(Number.isSafeInteger(token.expiry), "Missing expiry");
  const days = Math.floor((token.expiry * 1000 - now) / 86400000);
  assert(days > 30, "Review WebMCP enrollment. Remaining full days: " + days);
  return days;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const site of sites) {
    try {
      const response = await fetch(site, { redirect: "error", credentials: "omit", signal: AbortSignal.timeout(20000) });
      assert.equal(response.status, 200);
      const days = checkTrial(await response.text(), site);
      console.log(site, days, "full trial days left");
    } catch (error) {
      console.error(site, error.message);
      process.exitCode = 1;
    }
  }
}
