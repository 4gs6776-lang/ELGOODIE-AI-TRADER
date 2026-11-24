/**
 * Pure API base-URL resolver.
 *
 * Extracted from api.ts so the resolution logic is deterministic and
 * unit-testable without a Vite/Vercel runtime. The ONLY place that touches
 * `import.meta.env` is api.ts, which feeds the env into this function.
 *
 * Rules (see docs/PHASE1.2_VERCEL_READINESS_REPORT.md):
 *  - If VITE_API_BASE_URL is a non-empty string, it is used (trailing slashes
 *    trimmed) and the API is "configured".
 *  - Otherwise, in development the local backend default
 *    http://localhost:8000/api/v1 is used (configured = true).
 *  - Otherwise (production with no URL), the API is "not configured": baseUrl
 *    is empty and the UI must show a backend-not-configured state. Production
 *    NEVER silently falls back to localhost.
 *
 * This module must stay side-effect free and must not read import.meta.env so
 * it can be transpiled and tested in plain Node.
 */

export interface ApiEnv {
  /** Public backend base URL, e.g. https://api.example.com/api/v1. */
  VITE_API_BASE_URL?: string;
  /** True for a production build (import.meta.env.PROD). */
  PROD?: boolean;
}

export type ApiSource = "env" | "dev-default" | "not-configured";

export interface ApiConfig {
  /** Normalized base URL (no trailing slash). Empty when not configured. */
  baseUrl: string;
  /** Whether a real backend target is known. */
  configured: boolean;
  /** Where the value came from, for diagnostics. */
  source: ApiSource;
}

const DEV_DEFAULT = "http://localhost:8000/api/v1";

export function resolveApiConfig(env: ApiEnv | undefined): ApiConfig {
  const raw = (env?.VITE_API_BASE_URL ?? "").trim();
  if (raw.length > 0) {
    const baseUrl = raw.replace(/\/+$/, "");
    return { baseUrl, configured: true, source: "env" };
  }
  if (env?.PROD) {
    return { baseUrl: "", configured: false, source: "not-configured" };
  }
  return { baseUrl: DEV_DEFAULT, configured: true, source: "dev-default" };
}
