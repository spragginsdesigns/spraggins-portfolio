import type { NextApiRequest, NextApiResponse } from "next";
import { allowed, authorized, record, report } from "@/lib/engagement";

export const config = { api: { bodyParser: { sizeLimit: "1kb" } } };

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
	res.setHeader("Cache-Control", "private, no-store");
	try {
		if (req.method === "GET") {
			if (!authorized(req.headers.authorization)) return res.status(401).end();
			return res.json(await report());
		}
		if (req.method !== "POST") return res.status(405).end();
		if (!req.headers["content-type"]?.startsWith("application/json")) return res.status(415).end();
		const origin = req.headers.origin;
		if (!origin || origin !== (process.env.NODE_ENV === "production" ?
			"https://www.spragginsdesigns.xyz" : "http://" + req.headers.host)) return res.status(403).end();
		if (!allowed(req)) return res.status(204).end();
		return res.status(await record(req)).end();
	} catch {
		return res.status(503).end();
	}
}
