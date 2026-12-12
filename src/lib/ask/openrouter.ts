// Default to a provider dollar ceiling. The explicit message policy requires Redis admission.
// Cache its policy briefly per function. OpenRouter enforces remaining credit.
let verified: { key: string; messageLimit: boolean; until: number } | undefined;
export async function verifyKey(key: string, signal: AbortSignal) {
	const messageLimit = process.env.ASK_KEY_POLICY === "message-limit";
	if (verified?.key === key && verified.messageLimit === messageLimit && verified.until > Date.now()) return;
	const response = await fetch("https://openrouter.ai/api/v1/key", {
		headers: { Authorization: "Bearer " + key }, cache: "no-store",
		signal: AbortSignal.any([signal, AbortSignal.timeout(3500)])
	});
	if (!response.ok) throw new Error("Key unavailable");
	const { data } = await response.json();
	const uncapped = messageLimit && data?.is_management_key === false && data.limit === null;
	if (!uncapped && (data?.limit_reset !== "daily" || typeof data.limit !== "number" || data.limit <= 0 || data.limit > 1 ||
		typeof data.limit_remaining !== "number" || data.limit_remaining <= 0)) throw new Error("Daily credit unavailable");
	verified = { key, messageLimit, until: Date.now() + 60000 };
}

// The provider stream is server-only. Never forward raw tool parameters,
// upstream error bodies or private reasoning to the browser.
export interface ToolCall {
	id: string;
	type: "function";
	function: { name: string; arguments: string };
}

interface ProviderDelta {
	content?: string;
	tool_calls?: { index: number; id?: string; function?: { name?: string; arguments?: string } }[];
}

export async function* readTurn(response: Response) {
	if (!response.ok || !response.body) throw new Error("Model unavailable");
	const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
	const calls: ToolCall[] = [];
	let tokens: number | undefined;
	let cost: number | undefined;
	let buffer = "";
	let finish: string | undefined;
	let size = 0;
	try {
		while (true) {
			const { done, value } = await reader.read();
			buffer += value ?? "";
			size += value?.length ?? 0;
			if (size > 2_000_000) throw new Error("Oversized response");
			const lines = buffer.split("\n");
			buffer = done ? "" : lines.pop() ?? "";
			for (const line of lines) {
				if (!line.startsWith("data:")) continue;
				const data = line.slice(5).trim();
				if (!data) continue;
				if (data === "[DONE]") {
					if (finish !== "stop" && finish !== "tool_calls") throw new Error("Incomplete answer");
					if (Array.from(calls).some(c => !c?.id || !c.function.name) ||
						new Set(calls.map(c => c.id)).size !== calls.length || (finish === "tool_calls" && !calls.length)) throw new Error("Incomplete tool call");
					return { calls, tokens, cost };
				}
				const event = JSON.parse(data);
				if (event.error) throw new Error("Model error");
				if (typeof event.usage?.total_tokens === "number") tokens = event.usage.total_tokens;
				if (typeof event.usage?.cost === "number") cost = event.usage.cost;
				const choice = event.choices?.[0];
				if (!choice) continue;
				if (choice.finish_reason) finish = choice.finish_reason;
				const delta: ProviderDelta = choice.delta ?? {};
				if (typeof delta.content === "string" && delta.content) yield delta.content;
				for (const part of delta.tool_calls ?? []) {
					if (!Number.isInteger(part.index) || part.index < 0 || part.index >= 10) throw new Error("Invalid call index");
					const call = calls[part.index] ??= { type: "function", id: "", function: { name: "", arguments: "" } };
					call.id += part.id ?? "";
					call.function.name += part.function?.name ?? "";
					call.function.arguments += part.function?.arguments ?? "";
					if (call.function.arguments.length > 4096 || call.id.length > 200 || call.function.name.length > 80) throw new Error("Oversized tool call");
				}
			}
			if (done) throw new Error("Incomplete stream");
		}
	} finally {
		await reader.cancel().catch(() => undefined);
	}
}
