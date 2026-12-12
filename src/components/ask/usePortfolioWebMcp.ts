"use client";

import { ids, isPlace, type Place } from "@/lib/ask/guide";
import { useEffect } from "react";

// WebMCP: when the visitor's browser exposes document.modelContext, register
// the portfolio's read-only tools so their own agent can look up Austin's
// work directly. Browsers without it skip this entirely, including the fetch.

interface ToolDescriptor {
	name: string;
	description: string;
	inputSchema: Record<string, unknown>;
}

interface PageTool extends ToolDescriptor {
	annotations: { readOnlyHint: boolean; untrustedContentHint: boolean; consequentialHint: boolean };
	execute: (input: unknown, context: { signal: AbortSignal }) => Promise<string>;
}

interface ModelContext {
	waitForToolsUntil?(pending: Promise<unknown>): void;
	registerTool(tool: PageTool, options: { signal: AbortSignal }): void | Promise<void>;
}

const ENDPOINT = "/api/portfolio-tools";

function isDescriptor(value: unknown): value is ToolDescriptor {
	if (typeof value !== "object" || value === null) return false;
	const tool = value as Record<string, unknown>;
	return typeof tool.name === "string" && typeof tool.description === "string" && typeof tool.inputSchema === "object" && tool.inputSchema !== null;
}

export function usePortfolioWebMcp(show: (id: Place, signal: AbortSignal) => Promise<boolean>) {
	useEffect(() => {
		const context = (document as Document & { modelContext?: ModelContext }).modelContext
			?? (navigator as Navigator & { modelContext?: ModelContext }).modelContext;
		if (!context?.registerTool) return;
		const lifecycle = new AbortController();
		try {
			void Promise.resolve(context.registerTool({
				name: "show_work_example",
				description: "Show a public portfolio example in this tab by its destination ID.",
				inputSchema: { type: "object", properties: { id: { type: "string", enum: ids } }, required: ["id"], additionalProperties: false },
				annotations: { readOnlyHint: false, untrustedContentHint: false, consequentialHint: false },
				execute: async (input, { signal }) => {
					const id = (input as { id?: unknown } | null)?.id;
					return JSON.stringify({ shown: isPlace(id) && await show(id, AbortSignal.any([signal, lifecycle.signal])) });
				}
			}, { signal: lifecycle.signal })).catch(() => undefined);
		} catch { /* Older implementations may support lookups only. */ }

		const pending = fetch(ENDPOINT, { credentials: "omit", redirect: "error", signal: lifecycle.signal })
			.then((response) => response.ok ? response.json() : null)
			.then((body: { tools?: unknown } | null) => {
				const tools = Array.isArray(body?.tools) ? body.tools.filter(isDescriptor) : [];
				return Promise.all(tools.map(async (tool) => {
					try {
						await context.registerTool({
							...tool,
							// GitHub READMEs and store text pass through these results.
							annotations: { readOnlyHint: true, untrustedContentHint: true, consequentialHint: false },
							execute: async (input, { signal }) => {
								const response = await fetch(ENDPOINT, {
									method: "POST",
									credentials: "omit",
									redirect: "error",
									headers: { "Content-Type": "application/json" },
									body: JSON.stringify({ name: tool.name, arguments: input }),
									signal: AbortSignal.any([signal, lifecycle.signal])
								});
								return JSON.stringify(await response.json());
							}
						}, { signal: lifecycle.signal });
					} catch {
						// Unsupported runtime: the page works as usual.
					}
				}));
			})
			.catch(() => undefined);
		try { context.waitForToolsUntil?.(pending); } catch { /* Optional in Chrome 160+. */ }

		return () => lifecycle.abort();
	}, [show]);
}
