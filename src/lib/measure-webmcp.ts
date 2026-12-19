// Local, per-document diagnostics. No query text, payloads, URLs or identities.
// Keep just the latest aggregate per registered name in the User Timing buffer.
type Outcome = "ok" | "rejected" | "partial" | "empty" | "failed" | "cancelled";

function outcomeOf(result: unknown): Outcome {
  if (typeof result === "string") {
    try { result = JSON.parse(result); } catch { return "ok"; }
  }
  if (!result || typeof result !== "object") return "ok";
  const data = result as Record<string, unknown>;
  if (data.status === "unavailable") return "failed";
  if (data.status === "partial" || data.status === "incomplete") return "partial";
  if (data.status === "empty" || (Array.isArray(data.results) && !data.results.length)) return "empty";
  if (data.error || data.ok === false || data.shown === false ||
      ["invalid_input", "unknown_team", "ambiguous", "state_changed", "locked"].includes(String(data.status))) return "rejected";
  return "ok";
}

const counts = new Map<string, Record<Outcome, number>>();

export async function measureTool<T>(name: string, run: () => Promise<T>): Promise<T> {
  const start = performance.now();
  let outcome: Outcome = "failed";
  try {
    const value = await run();
    outcome = outcomeOf(value);
    return value;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") outcome = "cancelled";
    throw error;
  } finally {
    try {
      const key = "webmcp:" + name;
      const totals = counts.get(key) ?? { ok: 0, rejected: 0, partial: 0, empty: 0, failed: 0, cancelled: 0 };
      totals[outcome]++;
      counts.set(key, totals);
      performance.clearMeasures(key);
      performance.measure(key, { start, detail: { outcome, ...totals } });
    } catch { /* Diagnostics must never block a result. */ }
  }
}
