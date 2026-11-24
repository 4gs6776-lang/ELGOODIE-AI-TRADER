/** Shared TypeScript types for the ELGOODIE AI TRADER frontend. */

/** Canonical navigation entry. */
export interface NavItem {
  /** Route path. */
  path: string;
  /** Short label shown in the sidebar and top bar. */
  label: string;
  /** Single-character or short emoji-free glyph for the sidebar. */
  icon: string;
}

/** Shape of the backend `/health` response (mirrors backend HealthResponse). */
export interface HealthResponse {
  status: string;
  app: string;
  version: string;
  phase: string;
  timestamp: string;
  execution: {
    live_execution_enabled: boolean;
    mode: "demo" | "live";
  };
  database: {
    configured: boolean;
    connected: boolean;
    provider: string;
    latency_ms: number | null;
    note?: string;
  };
}

/** UI state for a health probe. */
export type HealthState =
  | { kind: "loading" }
  | { kind: "ok"; data: HealthResponse }
  | { kind: "offline"; message: string }
  | { kind: "not_configured" };
