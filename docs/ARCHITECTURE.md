# Architecture

## Overview

ELGOODIE AI TRADER is a cloud-based, premium institutional trading intelligence
terminal. Phase 1 delivers the foundation: a modular-monolith backend
(Python + FastAPI), a React + TypeScript + Vite frontend shell, and a dedicated
Supabase database (separate from G-MedHub) that is **intentionally not connected**
in Phase 1. Trading is demo / paper only, enforced by a hard execution safeguard.

## Topology

```
            ┌────────────────────────┐
            │   Frontend (React/Vite) │  static, served via nginx / CDN
            │   dark green + charcoal │
            └───────────┬────────────┘
                        │ HTTPS (public, non-secret VITE_ config only)
                        ▼
            ┌────────────────────────┐
            │  Backend (FastAPI)      │  modular monolith
            │  /api/v1/* + /health    │
            └─────┬──────────────┬────┘
       APP role   │              │  (future) providers
                  ▼              ▼
        ┌──────────────┐   ┌──────────────┐
        │  Supabase     │   │  Market data │  (not connected in Phase 1)
        │  (dedicated,  │   │  providers   │
        │  not G-MedHub)│   │  brokers/EX  │
        └──────────────┘   └──────────────┘
```

The backend is the only component that holds credentials. The frontend receives
only a public base URL (`VITE_API_BASE_URL`) and non-secret feature flags.

## Hybrid AI pipeline (target)

```
market_data → analysis (quant) → strategies (signal intent)
        → risk_management (gate) → execution (demo/paper) → portfolio
                                  ↘ ai_intelligence (ML + explanations)
                                  ↘ trade_journal / notifications / monitoring
```

- **Layer 1 — quantitative analysis**: deterministic, backtestable indicators
  and features. Implemented first.
- **Layer 2 — ML + AI explanations**: model inference and human-readable
  reasoning. Added in a later phase; never fabricates predictions.
- Signal intent always flows through `risk_management` before `execution`. No
  strategy places orders directly.

## Backend layers

- **`core`** — configuration (pydantic-settings), structured UTC logging, version.
- **`db`** — pluggable `DatabaseBackend` protocol; default `UnconfiguredDatabase`
  reports `configured: false` honestly. A future phase swaps in a real driver.
- **`middleware`** — CORS from an allow-list.
- **`api`** — versioned routers (`v1`), dependency providers, websocket entrypoint
  (reserved). Health and system routers are live in Phase 1.
- **`schemas`** — Pydantic DTOs (`HealthResponse`).
- **`modules`** — 12 business modules (see `PROJECT_STRUCTURE.md`). Each is a
  namespace today; each becomes an internally cohesive package as it is built.
- **`workers`** — background workers (reserved).

## Frontend layers

- **`components/layout`** — responsive shell: sidebar (collapses to a drawer on
  mobile), top bar with a real health badge, content outlet.
- **`pages`** — 10 routes. Overview shows real app/health/execution/database
  status and the module roadmap. The other nine show honest placeholders; none
  fabricate data.
- **`services` / `hooks`** — `apiGet` fetch client and `useHealth` poller. The
  health poller reports `offline` honestly when the backend is not running.
- **`stores`** — canonical nav registry; a dedicated store lands later.

## Cross-cutting conventions

- **UTC everywhere**: API timestamps and logs are UTC ISO-8601.
- **Decimal-safe money**: monetary and price fields use decimal types, never
  binary floats. `FINANCIAL_DECIMAL_PRECISION` documents the target precision.
- **Honest empty states**: absent data is shown as absent, never as zero or as
  fabricated values.
- **Demo safeguard**: `ENABLE_LIVE_EXECUTION=false` blocks order routing
  regardless of any other flag.

## Deployment model

Cloud-hosted backend (containerized) + static frontend (nginx/CDN), with the
managed dedicated Supabase project as the database. Designed for one user now,
multi-user later. No infrastructure is deployed in Phase 1.
