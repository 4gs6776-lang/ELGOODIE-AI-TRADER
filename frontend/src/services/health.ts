import { apiGet } from "@/services/api";
import type { HealthResponse } from "@/types";

/** Fetch the backend health snapshot. */
export function getHealth(): Promise<HealthResponse> {
  return apiGet<HealthResponse>("/health");
}
