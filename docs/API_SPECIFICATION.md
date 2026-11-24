# API Specification (v1)

Base URL: configured via `VITE_API_BASE_URL` (frontend) / served at
`API_PREFIX` (default `/api/v1`). Phase 1 exposes health and system endpoints
only. All responses are JSON; timestamps are UTC ISO-8601.

## Live endpoints (Phase 1)

### `GET /`
Root info (not under the v1 prefix).

**200**
```json
{
  "app": "ELGOODIE AI TRADER",
  "version": "0.1.0",
  "phase": "1",
  "environment": "development",
  "execution_mode": "demo",
  "docs": "/docs",
  "health": "/api/v1/health"
}
```

### `GET /api/v1/health`
Application health snapshot. `database.connected` is only ever `true` after a
real round-trip succeeds — never fabricated.

**200** — `HealthResponse`
```json
{
  "status": "ok",
  "app": "ELGOODIE AI TRADER",
  "version": "0.1.0",
  "phase": "1",
  "timestamp": "2026-11-24T12:00:00+00:00",
  "execution": { "live_execution_enabled": false, "mode": "demo" },
  "database": {
    "configured": false,
    "connected": false,
    "provider": "none",
    "latency_ms": null,
    "note": "No DATABASE_APP_URL configured. Phase 1 does not connect to a database."
  }
}
```

### `GET /api/v1/system`
Build/runtime info.

**200**
```json
{
  "app": "ELGOODIE AI TRADER",
  "version": "0.1.0",
  "phase": "1",
  "environment": "development",
  "execution_mode": "demo",
  "api_prefix": "/api/v1"
}
```

## Frontend ↔ backend contract

The frontend `useHealth` hook polls `GET /api/v1/health` every 15s and renders
the result in the top bar. When the backend is unreachable, the UI shows
`Backend offline` honestly — no fake "healthy" state.

## Planned endpoints (later phases — not implemented)

| Group | Example routes | Notes |
| --- | --- | --- |
| market_data | `GET /instruments`, `GET /instruments/{id}/bars` | normalized catalog + OHLCV |
| analysis | `GET /analysis/{instrument}/indicators` | quant indicators |
| strategies | `GET/POST /strategies`, `POST /strategies/{id}/activate` | manage + activate |
| ai_intelligence | `POST /ai/explain` | explanations (later) |
| risk | `GET /risk/limits`, `POST /risk/check` | pre-trade gate |
| execution | `POST /orders` (demo only) | refused when safeguard off |
| portfolio | `GET /portfolio` | holdings, cash, PnL |
| backtesting | `POST /backtests`, `GET /backtests/{id}` | replay + metrics |
| trade_journal | `GET/POST /journal` | entries |
| notifications | `GET/POST /alerts` | alerts |
| monitoring | `GET /metrics`, `GET /healthz` | observability |

All write/exec endpoints enforce the `ENABLE_LIVE_EXECUTION` safeguard and risk
gate; none exist in Phase 1.
