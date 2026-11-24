/** Small formatting helpers. All timestamps rendered as UTC. */

/** Format an ISO timestamp as a human-readable UTC string. */
export function formatUtc(iso: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toISOString().replace("T", " ").replace(/\.\d+Z$/, "Z");
}

/** Render a backend execution mode for display. */
export function executionModeLabel(mode: "demo" | "live"): string {
  return mode === "live" ? "LIVE" : "DEMO";
}
