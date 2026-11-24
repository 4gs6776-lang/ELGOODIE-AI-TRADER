# Development Roadmap

High-level phasing. Each phase is gated by the previous one and by the security
posture in `SECURITY.md`. Demo / paper trading only until live execution is
explicitly, separately authorized.

## Phase 1 — Foundation (current)

- Monorepo structure; modular monolith backend; React + TS + Vite shell.
- Configuration, logging, pluggable DB interface (not connected), health API.
- Responsive dark green / charcoal dashboard shell with honest placeholders.
- Security posture established; `ENABLE_LIVE_EXECUTION=false`.
- **Exit gate**: structure verified, frontend builds, backend starts, health
  endpoint green, tests pass, secrets scan clean, no migrations executed.

## Phase 2 — Market data & analysis (quant layer)

- Wire a market-data provider behind the normalized schema (demo feed first).
- Implement the `analysis` quant engine (indicators, features).
- Market Explorer and AI Analyst views populate with real data.
- Still demo only; no execution.

## Phase 3 — Strategies, risk, and backtesting

- Strategy definitions and parameters; signal-intent pipeline.
- `risk_management` pre-trade gates; `backtesting` replay engine.
- Backtesting Lab and Trading Signals views go live with real computed data.

## Phase 4 — Demo execution & portfolio

- Demo / paper execution engine (safeguard still off for live).
- `portfolio` holdings, cash, PnL aggregation.
- Auto Trader (paper only) and Portfolio views go live.

## Phase 5 — AI intelligence (ML + explanations)

- ML inference layer and human-readable explanations.
- AI Analyst explanations powered by real model output.

## Phase 6 — Hardening & multi-user

- Auth, RBAC, sessions; per-user isolation under RLS.
- Notifications delivery channels; monitoring/alerting.
- Backup/restore drills; production deployment.

## Phase 7 — Live execution (separate authorization)

- Only after explicit authorization and full risk controls.
- Broker/exchange adapters behind the execution safeguard.
- `ENABLE_LIVE_EXECUTION` is the final, auditable switch.

## Recurring across all phases

- UTC timestamps and decimal-safe money everywhere.
- RLS baseline never weakened; three DB roles enforced.
- Secrets server-side only; `secrets_scan.sh` passes before every release.
- Honest empty states; no fabricated data.
