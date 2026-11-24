import type { HealthState } from "@/types";
import { executionModeLabel } from "@/utils/format";

interface StatusBadgeProps {
  state: HealthState;
}

export default function StatusBadge({ state }: StatusBadgeProps) {
  if (state.kind === "loading") {
    return (
      <span className="badge badge-muted">
        <span className="dot" /> Checking…
      </span>
    );
  }
  if (state.kind === "not_configured") {
    return (
      <span
        className="badge badge-warn"
        title="VITE_API_BASE_URL is not set for this deployment"
      >
        <span className="dot" /> Backend not configured
      </span>
    );
  }
  if (state.kind === "offline") {
    return (
      <span className="badge badge-danger" title={state.message}>
        <span className="dot" /> Backend not connected yet
      </span>
    );
  }
  const exec = state.data.execution;
  const execClass = exec.mode === "live" ? "badge-warn" : "badge-ok";
  return (
    <>
      <span className="badge badge-ok" title={`Backend ${state.data.status}`}>
        <span className="dot" /> API online
      </span>
      <span
        className={`badge ${execClass}`}
        title="Hard execution safeguard"
      >
        <span className="dot" /> {executionModeLabel(exec.mode)}
      </span>
    </>
  );
}
