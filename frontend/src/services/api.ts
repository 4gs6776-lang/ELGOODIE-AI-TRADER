/**
 * Backend API client.
 *
 * Only non-secret configuration reaches the frontend: `VITE_API_BASE_URL` is a
 * public base URL (no keys, no service-role secrets). All Supabase/secret
 * credentials remain server-side and are never imported here.
 */

const BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000/api/v1";

export const API_BASE_URL = BASE_URL;

export async function apiGet<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: { Accept: "application/json", ...(init?.headers ?? {}) },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText}`);
  }
  return (await res.json()) as T;
}
