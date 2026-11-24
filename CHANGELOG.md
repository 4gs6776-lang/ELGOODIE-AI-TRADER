# Changelog

All notable changes to ELGOODIE AI TRADER are documented here.
This project follows [Keep a Changelog](https://keepachangelog.com/) and uses
[Semantic Versioning](https://semver.org/). Dates are UTC.

## [0.1.0] — 2026-11-24 — Phase 1 Restart (Foundation)

### Added
- Re-established the project as a single GitHub monorepo with a modular-monolith
  layout: `frontend/`, `backend/`, `database/`, `infrastructure/`, `docs/`,
  `scripts/`.
- Backend foundation (Python + FastAPI): `app/main.py`, `core/config.py`
  (pydantic-settings, three DB roles: APP / MIGRATION / AUDIT, no superuser for
  routine ops), `core/logging.py` (UTC, structured), `core/version.py`, a pluggable
  database connection interface (`db/base.py`) that does NOT connect in Phase 1,
  CORS middleware, an API v1 router, and a working `/api/v1/health` endpoint.
- Frontend foundation (React + TypeScript + Vite): responsive dark green /
  charcoal dashboard shell with navigation placeholders for Overview, Market
  Explorer, AI Analyst, Trading Signals, Auto Trader, Portfolio, Backtesting Lab,
  Trade Journal, Notifications and Settings. Unimplemented pages show honest
  placeholder states; no prices, balances, signals or performance are fabricated.
- Root configuration: `.env.example`, `.gitignore`, `docker-compose.yml`,
  `README.md`, `CHANGELOG.md`.
- Documentation set: `ARCHITECTURE.md`, `DATABASE_SCHEMA.md`,
  `API_SPECIFICATION.md`, `SECURITY.md`, `DEVELOPMENT_ROADMAP.md`,
  `PROJECT_STRUCTURE.md`, `PHASE1_REPORT.md`.
- `database/legacy_review_only/` directory reserved for review-only legacy SQL.
- Backend tests (`tests/test_health.py`, `tests/test_config.py`) executed green.

### Security
- `ENABLE_LIVE_EXECUTION=false` hard safeguard; demo / paper trading only.
- Server-only credentials isolated; only non-secret `VITE_` values reach frontend.
- RLS hardening plan documented; no RLS weakening. No G-MedHub credentials used.

### Not performed (intentional Phase 1 boundaries)
- No Supabase connection. No SQL migration creation (no `0003`) or execution.
- No broker / exchange connection. No live trading. No feature implementation.

### Known issues / outstanding
- The legacy artifacts referenced at restart (ELGOODIE-AI-TRADER.zip, prior
  Phase 1.2 / 1.2.1 reports, `config.py`, `logging.py`, migrations `0001` / `0002`,
  `apply.py`, `preflight.py`, `preflight_v2.py`) were NOT present in the workspace
  at restart (`upload/` empty; git tree contained only `.env`, `.gitignore`,
  `download/README.md`). Therefore no originals were preserved, no SHA-256
  checksums recorded, and `database/legacy_review_only/` is empty. See
  `docs/PHASE1_REPORT.md` § Part A.
