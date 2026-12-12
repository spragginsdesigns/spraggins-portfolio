import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createHmac, randomUUID } from "node:crypto";
import type { NextApiRequest } from "next";

// One atomic admission per request across all function instances. A crashed
// function can't hold the lease past its deadline or release a newer lease.
export const admitScript = `
local burst, daily, total, lease = unpack(KEYS)
local now, minute, day, ceiling = tonumber(ARGV[1]), tonumber(ARGV[2]), tonumber(ARGV[3]), tonumber(ARGV[4])
redis.call("ZREMRANGEBYSCORE", burst, "-inf", now - 60000)
if redis.call("ZCARD", burst) >= minute then return "minute" end
redis.call("ZADD", burst, now, ARGV[5])
redis.call("EXPIRE", burst, 61)
if redis.call("EXISTS", lease) == 1 then return "busy" end
if tonumber(redis.call("GET", daily) or "0") >= day then return "day" end
if ceiling > 0 then
  if tonumber(redis.call("GET", total) or "0") >= ceiling then return "site" end
  redis.call("SET", lease, ARGV[5], "EX", 65)
  redis.call("INCR", total)
  redis.call("EXPIRE", total, 93600)
end
redis.call("INCR", daily)
redis.call("EXPIRE", daily, 93600)
return "ok"`;

const releaseScript = `
if redis.call("GET", KEYS[1]) == ARGV[1] then return redis.call("DEL", KEYS[1]) end
return 0`;

async function evalRedis(script: string, keys: string[], args: string[]) {
	const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
	const token = process.env.UPSTASH_REDIS_REST_URL ? process.env.UPSTASH_REDIS_REST_TOKEN : process.env.KV_REST_API_TOKEN;
	if (!url?.startsWith("https://") || !token) throw new Error("Missing Redis configuration");
	const res = await fetch(url, {
		method: "POST", cache: "no-store", signal: AbortSignal.timeout(1800),
		headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
		body: JSON.stringify(["EVAL", script, keys.length, ...keys, ...args])
	});
	if (!res.ok) throw new Error("Counter unavailable");
	return (await res.json()).result;
}

export function clientKey(req: NextApiRequest) {
	const forwarded = process.env.VERCEL === "1" && (req.headers["x-vercel-forwarded-for"] ?? req.headers["x-real-ip"]);
	const ip = typeof forwarded === "string" ? forwarded.split(",")[0].trim() : req.socket.remoteAddress || "unknown";
	return createHmac("sha256", process.env.ASK_HASH_SECRET || process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "local")
		.update(pacificDay() + ":" + ip).digest("hex").slice(0, 32);
}

function pacificDay() {
	return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(new Date());
}

export function dailyCeiling() {
	const configured = Number(process.env.ASK_DAILY_ANSWER_CEILING);
	return Number.isInteger(configured) && configured > 0 ? Math.min(20, configured) : 20;
}

// Atomic slots survive hot reloads and multiple local Next workers. Never store chat text.
export async function claimLocalMessage(directory: string, day = pacificDay()): Promise<boolean> {
	await mkdir(directory, { recursive: true });
	for (let slot = 0; slot < dailyCeiling(); slot++) {
		try {
			await writeFile(join(directory, day + "-" + slot), "", { flag: "wx" });
			return true;
		} catch (error) {
			if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
		}
	}
	return false;
}

type Verdict = "minute" | "busy" | "day" | "site" | "ok" | "offline";
export async function admit(scope: "ask" | "tools", client: string, rate: {perMinute: number; perDay: number}):
	Promise<{ verdict: Verdict; release?: () => Promise<void> }> {
	const key = "guide:" + (process.env.VERCEL_ENV || "local") + ":" + scope + ":";
	const id = randomUUID();
	const day = pacificDay();
	const ceiling = scope === "ask" ? dailyCeiling() : 0;
	const lease = key + client + ":lease";
	try {
		const result = await evalRedis(admitScript, [key + client + ":burst", key + client + ":day", key + day, lease],
			[Date.now(), rate.perMinute, rate.perDay, ceiling, id].map(String));
		if (result === "ok") return { verdict: "ok", release: ceiling ? async () => {
			await evalRedis(releaseScript, [lease], [id]).catch(() => undefined);
		} : undefined };
		if (["minute", "busy", "day", "site"].includes(result)) return { verdict: result };
	} catch { /* No paid requests on counter failure. */ }
	return { verdict: "offline" };
}

export function retrySeconds(verdict: string) {
	if (verdict === "busy") return 5;
	if (verdict !== "day") return 60;
	const today = pacificDay();
	let seconds = 60;
	const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" });
	while (seconds < 26 * 3600 && fmt.format(Date.now() + seconds * 1000) === today) seconds += 60;
	return seconds;
}
