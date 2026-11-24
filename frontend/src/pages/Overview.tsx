import { useHealth } from "@/hooks/useHealth";
import { formatUtc, executionModeLabel } from "@/utils/format";

interface ModuleRow {
  name: string;
  market: string;
  status: "planned" | "namespace";
}

const MODULE_ROADMAP: ModuleRow[] = [
  { name: "market_data", market: "Forex · Crypto · Stocks · Indices", status: "namespace" },
  { name: "analysis", market: "Quantitative indicators", status: "namespace" },
  { name: "strategies", market: "Parameterized rules", status: "planned" },
  { name: "ai_intelligence", market: "ML + explanations (later)", status: "planned" },
  { name: "risk_management", market: "Pre-trade gates", status: "planned" },
  { name: "execution", market: "Demo / paper engine", status: "planned" },
  { name: "portfolio", market: "Holdings · PnL", status: "planned" },
  { name: "backtesting", market: "Historical replay", status: "planned" },
];

export default function Overview() {
  const { state } = useHealth(15000);

  return (
    <>
      <div className="page-header">
        <h1>Overview</h1>
        <p>
          ELGOODIE AI TRADER — premium institutional trading intelligence
          terminal. Phase 1 establishes the foundation only. The status below is
          real (sourced from the backend health endpoint); no market data,
          balances or signals are shown because none exist yet.
        </p>
      </div>

      <div className="grid-3">
        <div className="panel">
          <div className="panel-title">Application</div>
          {state.kind === "ok" ? (
            <>
              <div className="stat-label">Status</div>
              <div className="stat-value">{state.data.status.toUpperCase()}</div>
              <div className="muted" style={{ marginTop: "0.5rem" }}>
                {state.data.app} · v{state.data.version} · Phase {state.data.phase}
              </div>
              <div className="muted mono" style={{ marginTop: "0.25rem" }}>
                {formatUtc(state.data.timestamp)}
              </div>
            </>
          ) : state.kind === "not_configured" ? (
            <>
              <div className="stat-label">Backend</div>
              <div className="stat-value" style={{ color: "var(--status-warn)" }}>
                NOT CONFIGURED
              </div>
              <div className="muted" style={{ marginTop: "0.5rem" }}>
                No backend URL is set for this deployment.
              </div>
              <div className="muted">
                Set <code>VITE_API_BASE_URL</code> in your Vercel project
                environment variables to your backend URL, then redeploy.
              </div>
            </>
          ) : state.kind === "offline" ? (
            <>
              <div className="stat-label">Backend</div>
              <div className="stat-value" style={{ color: "var(--status-danger)" }}>
                OFFLINE
              </div>
              <div className="muted" style={{ marginTop: "0.5rem" }}>
                Backend not connected yet.
              </div>
              <div className="muted">
                {import.meta.env.DEV ? (
                  <>
                    Start the backend:{" "}
                    <code>uvicorn app.main:app --port 8000</code>
                  </>
                ) : (
                  <>
                    Could not reach the backend. Verify it is deployed and that{" "}
                    <code>VITE_API_BASE_URL</code> points to a reachable URL.
                  </>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="stat-label">Backend</div>
              <div className="stat-value muted">Checking…</div>
            </>
          )}
        </div>

        <div className="panel">
          <div className="panel-title">Execution Safeguard</div>
          <div className="stat-label">Mode</div>
          <div className="stat-value">
            {state.kind === "ok"
              ? executionModeLabel(state.data.execution.mode)
              : "DEMO"}
          </div>
          <div className="muted" style={{ marginTop: "0.5rem" }}>
            Live execution is blocked by a hard safeguard
            (<code>ENABLE_LIVE_EXECUTION=false</code>). Demo / paper trading only.
          </div>
        </div>

        <div className="panel">
          <div className="panel-title">Database</div>
          <div className="stat-label">Connection</div>
          <div className="stat-value">
            {state.kind === "ok"
              ? state.data.database.configured
                ? "CONFIGURED"
                : "NONE"
              : "—"}
          </div>
          <div className="muted" style={{ marginTop: "0.5rem" }}>
            Phase 1 does not connect to Supabase and runs no migrations. The
            dedicated Supabase project is separate from G-MedHub.
          </div>
        </div>
      </div>

      <div className="panel" style={{ marginTop: "1rem" }}>
        <div className="panel-title">Module Roadmap</div>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Module</th>
                <th>Scope</th>
                <th>Phase 1 state</th>
              </tr>
            </thead>
            <tbody>
              {MODULE_ROADMAP.map((m) => (
                <tr key={m.name}>
                  <td className="mono">{m.name}</td>
                  <td>{m.market}</td>
                  <td>
                    <span className="badge badge-muted">
                      {m.status === "namespace" ? "namespace reserved" : "planned"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="notice" style={{ marginTop: "0.75rem" }}>
          These are planned capabilities, not implemented features. No module
          produces or displays live or simulated data in Phase 1.
        </div>
      </div>
    </>
  );
}
