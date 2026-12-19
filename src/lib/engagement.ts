import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import type { NextApiRequest } from "next";
import { clientKey } from "./ask/budget";
import { isCaseStudySlug } from "./case-studies";

const events = new Set(["visit", "resume_view", "resume_download", "case_view", "github", "linkedin", "ask"]);
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const ttl = 90 * 86400;
const limit = 12000;
const key = "portfolio:engagement:v1";

export function allowed(req: NextApiRequest) {
	const h = req.headers;
	return h.dnt !== "1" && h["sec-gpc"] !== "1" && !!h["user-agent"] &&
		!/bot|crawler|spider|slurp|headless|preview|facebookexternalhit|lighthouse/i.test(h["user-agent"]);
}

function secret() {
	const value = process.env.PORTFOLIO_REPORT_KEY?.trim();
	if (!value || value.length < 32) throw new Error("Reporting disabled");
	return value;
}

export function authorized(header?: string) {
	if (!header || !process.env.PORTFOLIO_REPORT_KEY?.trim() || process.env.PORTFOLIO_REPORT_KEY.trim().length < 32) return false;
	const expected = Buffer.from("Bearer " + secret());
	const supplied = Buffer.from(header);
	return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

async function redis(...args: (string | number)[]) {
	const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
	const token = process.env.UPSTASH_REDIS_REST_URL ? process.env.UPSTASH_REDIS_REST_TOKEN : process.env.KV_REST_API_TOKEN;
	if (!url?.startsWith("https://") || !token) throw new Error("Reporting unavailable");
	const response = await fetch(url, {
		method: "POST", cache: "no-store", signal: AbortSignal.timeout(3000),
		headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
		body: JSON.stringify(args),
	});
	const data = await response.json();
	if (!response.ok || data.error) throw new Error("Reporting unavailable");
	return data.result;
}

// The action may arrive before the visit beacon. Create that session's visit
// once, regardless of request order. Keep both storage and report size bounded.
const append = `
if redis.call("INCR",KEYS[2]) == 1 then redis.call("EXPIRE",KEYS[2],60) end
if tonumber(redis.call("GET",KEYS[2])) > 90 then return 0 end
if redis.call("SET",KEYS[3],"1","NX","EX",ARGV[2]) then
  redis.call("ZADD",KEYS[1],ARGV[1],ARGV[4])
end
if ARGV[5] ~= "" then redis.call("ZADD",KEYS[1],ARGV[1],ARGV[5]) end
redis.call("ZREMRANGEBYSCORE",KEYS[1],"-inf",ARGV[1]-ARGV[2]*1000)
redis.call("ZREMRANGEBYRANK",KEYS[1],0,-tonumber(ARGV[3])-1)
redis.call("EXPIRE",KEYS[1],ARGV[2])
return 1`;

export async function record(req: NextApiRequest, contact = false) {
	const body = contact ? req.body?.engagement : req.body;
	if (!body || typeof body !== "object") return 400;
	const { visitor, session, ref, project } = body;
	const event = contact ? "contact" : body.event;
	if ((!contact && !events.has(event)) || typeof visitor !== "string" || !uuid.test(visitor) ||
		typeof session !== "string" || !uuid.test(session) || typeof ref !== "string" ||
		(ref !== "" && !/^[a-f0-9]{24}$/.test(ref)) ||
		(event === "case_view" ? !isCaseStudySlug(project) : project !== undefined)) return 400;
	const hash = (id: string) => createHmac("sha256", secret()).update(id).digest("hex").slice(0, 24);
	const at = Date.now();
	const base = { at, ref, visitor: hash(visitor), session: hash(visitor + session + ref) };
	const action = event === "visit" ? "" : JSON.stringify({ ...base, event, project, id: randomUUID() });
	const result = await redis("EVAL", append, 3, key, key + ":rate:" + clientKey(req), key + ":seen:" + base.session,
		at, ttl, limit, JSON.stringify({ ...base, event: "visit" }), action);
	return result === 1 ? 204 : 429;
}

export async function report() {
	const rows: string[] = await redis("ZREVRANGEBYSCORE", key, "+inf", Date.now() - ttl * 1000, "LIMIT", 0, limit);
	return { events: rows.map(row => JSON.parse(row)), truncated: rows.length >= limit };
}
