# Database Schema (target design)

**Status: design only.** No schema is created and no migrations are executed in
Phase 1. This document describes the intended schema for the dedicated Supabase
project (separate from G-MedHub) so later phases can implement against it.

## Conventions

- **Timestamps**: `timestamptz`, always UTC. Columns named `created_at`,
  `updated_at`, `closed_at` default to `now()`.
- **Money / prices / quantities**: `numeric(precision, scale)`, never
  `double precision`/float. Target significant digits from
  `FINANCIAL_DECIMAL_PRECISION` (default 18).
- **Identifiers**: `uuid` (or `bigint` with sequence for high-volume logs),
  generated server-side.
- **Soft deletes**: prefer immutable audit rows over destructive deletes.
- **RLS**: enabled on every table holding user or tenant-scoped data. Baseline is
  deny; policies explicitly allow.

## Roles (see SECURITY.md)

`APP` (least privilege CRUD), `MIGRATION` (DDL), `AUDIT` (read-only on audit
tables). No role used for routine application work is a superuser.

## Target tables (indicative)

| Area | Tables (indicative) | Notes |
| --- | --- | --- |
| users | `users`, `user_preferences` | identity + settings; multi-user ready |
| market_data | `instruments`, `bars`, `quotes`, `ticks` | normalized across asset classes |
| analysis | `indicator_values`, `features` | quant layer outputs |
| strategies | `strategies`, `strategy_params` | parameterized rules |
| ai_intelligence | `model_runs`, `explanations` | later phase |
| risk | `risk_limits`, `risk_events` | per-strategy/position limits |
| execution | `orders`, `fills` | demo/paper; live blocked by safeguard |
| portfolio | `positions`, `cash_balances`, `realized_pnl` | decimal-safe |
| backtesting | `backtests`, `backtest_trades`, `backtest_metrics` | replay results |
| trade_journal | `journal_entries`, `tags`, `entry_tags` | manual + auto |
| notifications | `alerts`, `notification_channels` | alerts + delivery |
| monitoring | `health_checks`, `metrics` | observability |
| audit | `audit_log` | SECURITY DEFINER calls, auth events; AUDIT role read-only |

## SECURITY DEFINER functions

Any `SECURITY DEFINER` function follows the contract in `SECURITY.md` §4:
explicit `search_path`, least-privilege owner, caller identity derived from a
validated argument (not `current_user`), per-row authorization, and an audit
record. None exist in Phase 1.

## Migration discipline

- Migrations live in `database/migrations/`, ordered, approved, and applied with
  the `MIGRATION` role only.
- Legacy SQL stays in `database/legacy_review_only/` and is **never** executed
  until separately approved. Phase 1 has none to review (see Part A).
