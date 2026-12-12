
// Local fallback for free responses when shared counters are unavailable.
interface Entry {
	count: number;
	resetTime: number;
	dailyCount: number;
	day: string;
}

export interface RateLimit {
	perMinute: number;
	perDay: number;
}

const MINUTE = 60 * 1000;
const calendar = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" });
const stores = new Map<string, Map<string, Entry>>();
let checks = 0;

function sweep(day: string) {
	stores.forEach((store) => {
		const expired: string[] = [];
		store.forEach((entry, key) => {
			if (day !== entry.day) expired.push(key);
		});
		expired.forEach((key) => store.delete(key));
	});
}

/** Each scope ("ask", "tools") keeps its own counters for the same client. */
export function checkRateLimit(scope: string, key: string, limit: RateLimit): { allowed: boolean; daily?: boolean; message?: string } {
	const now = Date.now();
	const day = calendar.format(now);
	if (++checks % 100 === 0) sweep(day);

	let store = stores.get(scope);
	if (!store) {
		store = new Map();
		stores.set(scope, store);
	}

	const entry = store.get(key);
	if (!entry) {
		store.set(key, { count: 1, resetTime: now + MINUTE, dailyCount: 1, day });
		return { allowed: true };
	}
	if (now > entry.resetTime) {
		entry.count = 0;
		entry.resetTime = now + MINUTE;
	}
	if (day !== entry.day) {
		entry.dailyCount = 0;
		entry.day = day;
	}
	if (entry.dailyCount >= limit.perDay) {
		return { allowed: false, daily: true, message: "Daily limit reached. Please try again tomorrow." };
	}
	if (entry.count >= limit.perMinute) {
		return { allowed: false, message: "Too many requests. Please wait a minute before asking again." };
	}
	entry.count++;
	entry.dailyCount++;
	return { allowed: true };
}
