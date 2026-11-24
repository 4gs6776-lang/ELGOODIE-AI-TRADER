import { resolveApiConfig } from "./apiConfig";

/**
 * Backend API client.
 *
 * Only non-secret configuration reaches the frontend: `VITE_API_BASE_URL` is a
 * public base URL (no keys, no service-role secrets). All Supabase/secret
 * credentials remain server-side and are never imported here.
 *
 * Resolution lives in ./apiConfig.ts (pure + unit-tested). In production, if
 * VITE_API_BASE_URL is not supplied the API is "not configured" — we NEVER
 * silently fall back to localhost. apiGet refuses to fetch in that state so the
 * UI shows a clear backend-not-configured message instead of hitting localhost.
 */

const config = resolveApiConfig({
  VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
  PROD: import.meta.env.PROD,
});

export const API_BASE_URL = config.baseUrl;
export const API_CONFIGURED = config.configured;

/** Thrown when apiGet is called while no backend URL is configured. */
export class ApiNotConfiguredError extends Error {
  constructor() {
    super("VITE_API_BASE_URL is not set for this deployment.");
    this.name = "ApiNotConfiguredError";
  }
}

export async function apiGet<T>(path: string, init?: RequestInit): Promise<T> {
  if (!API_CONFIGURED) {
    throw new ApiNotConfiguredError();
  }
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: { Accept: "application/json", ...(init?.headers ?? {}) },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText}`);
  }
  return (await res.json()) as T;
}
