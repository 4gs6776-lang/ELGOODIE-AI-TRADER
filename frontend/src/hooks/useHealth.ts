import { useCallback, useEffect, useState } from "react";
import { getHealth } from "@/services/health";
import type { HealthState } from "@/types";

/**
 * Polls the backend `/health` endpoint. When the backend is unreachable (e.g.
 * not running in dev), the state is honestly reported as `offline` — no fake
 * "healthy" status is ever displayed.
 */
export function useHealth(autoRefreshMs?: number) {
  const [state, setState] = useState<HealthState>({ kind: "loading" });

  const probe = useCallback(async () => {
    try {
      const data = await getHealth();
      setState({ kind: "ok", data });
    } catch (err) {
      setState({ kind: "offline", message: (err as Error).message });
    }
  }, []);

  useEffect(() => {
    let active = true;
    const run = async () => {
      try {
        const data = await getHealth();
        if (active) setState({ kind: "ok", data });
      } catch (err) {
        if (active) setState({ kind: "offline", message: (err as Error).message });
      }
    };
    void run();
    let id: number | undefined;
    if (autoRefreshMs && autoRefreshMs > 0) {
      id = window.setInterval(() => void run(), autoRefreshMs);
    }
    return () => {
      active = false;
      if (id) window.clearInterval(id);
    };
  }, [autoRefreshMs]);

  return { state, refresh: probe };
}
