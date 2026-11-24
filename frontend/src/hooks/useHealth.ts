import { useCallback, useEffect, useState } from "react";
import { getHealth } from "@/services/health";
import { API_CONFIGURED } from "@/services/api";
import type { HealthState } from "@/types";

/**
 * Shared, ref-counted health polling.
 *
 * Multiple components call `useHealth(15000)` (e.g. the app shell AND the
 * Overview page). To avoid N independent intervals each hitting `/health`, all
 * callers share one module-level state and a single interval:
 *   * the first caller to mount triggers one immediate fetch and starts the
 *     interval (when autoRefreshMs > 0);
 *   * subsequent callers reuse the same state through a listener set;
 *   * the last caller to unmount clears the interval.
 *
 * When the backend is unreachable the state is honestly reported as `offline`;
 * no fake "healthy" status is ever displayed.
 *
 * When the API is not configured (production build with no VITE_API_BASE_URL),
 * the state is `not_configured` immediately and NO fetch is attempted —
 * production never silently falls back to localhost.
 */

type Listener = (state: HealthState) => void;

let sharedState: HealthState = API_CONFIGURED
  ? { kind: "loading" }
  : { kind: "not_configured" };
let intervalId: number | undefined;
let refCount = 0;
const listeners = new Set<Listener>();

function emit(): void {
  for (const l of listeners) l(sharedState);
}

async function probe(): Promise<void> {
  if (!API_CONFIGURED) {
    sharedState = { kind: "not_configured" };
    emit();
    return;
  }
  try {
    const data = await getHealth();
    sharedState = { kind: "ok", data };
  } catch (err) {
    sharedState = { kind: "offline", message: (err as Error).message };
  }
  emit();
}

function startInterval(ms: number): void {
  if (intervalId !== undefined) return;
  intervalId = window.setInterval(() => void probe(), ms);
}

function stopInterval(): void {
  if (intervalId !== undefined) {
    window.clearInterval(intervalId);
    intervalId = undefined;
  }
}

export function useHealth(autoRefreshMs?: number) {
  const [state, setState] = useState<HealthState>(sharedState);

  useEffect(() => {
    listeners.add(setState);
    setState(sharedState); // sync this caller to the current shared state
    refCount += 1;

    if (refCount === 1) {
      // First caller owns the single poller. probe() short-circuits (and starts
      // no interval work) when the API is not configured.
      void probe();
      if (API_CONFIGURED && autoRefreshMs && autoRefreshMs > 0) {
        startInterval(autoRefreshMs);
      }
    }

    return () => {
      listeners.delete(setState);
      refCount -= 1;
      if (refCount === 0) {
        stopInterval();
        // reset for a fresh session; stay not_configured if the API is unset
        sharedState = API_CONFIGURED
          ? { kind: "loading" }
          : { kind: "not_configured" };
      }
    };
  }, [autoRefreshMs]);

  const refresh = useCallback(() => {
    void probe();
  }, []);

  return { state, refresh };
}
