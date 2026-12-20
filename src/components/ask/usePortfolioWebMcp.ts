"use client";

import { isPlace, type Directory, type Place } from "@/lib/ask/guide";
import { measureTool } from "@/lib/measure-webmcp";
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

export function usePortfolioWebMcp(show: (id: Place, signal: AbortSignal) => Promise<boolean>, directory: Directory) {
	useEffect(() => {
		const context = (document as Document & { modelContext?: ModelContext }).modelContext
			?? (navigator as Navigator & { modelContext?: ModelContext }).modelContext;
		if (!context?.registerTool || !window.isSecureContext || window.top !== window) return;
		const lifecycle = new AbortController();
		// Lazy-load public evidence only in browsers with WebMCP. The dedicated
		// hiring and business tools compute locally, so their inputs never reach
		// the HTTP lookup endpoint, chat provider, analytics or browser storage.
		const localPending = import("@/lib/portfolio-browser-tools")
			.then(({ PORTFOLIO_BROWSER_TOOLS }) => Promise.all(PORTFOLIO_BROWSER_TOOLS.map(async tool => {
				if (lifecycle.signal.aborted) return;
				try {
					await context.registerTool({
						...tool,
						execute: (input, { signal }) => measureTool(tool.name, () => tool.execute(input, { signal: AbortSignal.any([signal, lifecycle.signal]) }))
					}, { signal: lifecycle.signal });
				} catch { /* Unsupported runtime: ordinary navigation still works. */ }
			})))
			.catch(() => undefined);
		try {
			void Promise.resolve(context.registerTool({
				name: "show_work_example",
				description: "Open a public page, article, project or section in this tab using an ID from find_destination.",
				inputSchema: { type: "object", properties: { id: { type: "string", enum: Object.keys(directory) } }, required: ["id"], additionalProperties: false },
				annotations: { readOnlyHint: false, untrustedContentHint: false, consequentialHint: false },
				execute: (input, { signal }) => measureTool("show_work_example", async () => {
					if (!input || typeof input !== "object" || Array.isArray(input) || Object.keys(input).length !== 1 || !Object.hasOwn(input, "id")) return JSON.stringify({ shown: false });
					const id = (input as { id?: unknown }).id;
					return JSON.stringify({ shown: isPlace(id, directory) && await show(id, AbortSignal.any([signal, lifecycle.signal])) });
				})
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
							execute: (input, { signal }) => measureTool(tool.name, async () => {
								const response = await fetch(ENDPOINT, {
									method: "POST",
									credentials: "omit",
									redirect: "error",
									headers: { "Content-Type": "application/json" },
									body: JSON.stringify({ name: tool.name, arguments: input }),
									signal: AbortSignal.any([signal, lifecycle.signal])
								});
								return JSON.stringify(await response.json());
							})
						}, { signal: lifecycle.signal });
					} catch {
						// Unsupported runtime: the page works as usual.
					}
				}));
			})
			.catch(() => undefined);
		try { context.waitForToolsUntil?.(Promise.all([pending, localPending])); } catch { /* Optional in Chrome 160+. */ }

		return () => lifecycle.abort();
	}, [show, directory]);
}
