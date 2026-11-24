# ELGOODIE AI TRADER

A premium, institutional-grade trading intelligence terminal. Phase 1 establishes
a clean, professional, maintainable monorepo foundation — **demo / paper trading
only** — that we can confidently build upon.

> **Status:** Phase 1 (Foundation). No broker, exchange, or Supabase connection.
> `ENABLE_LIVE_EXECUTION=false`. No fabricated market data, balances, signals or
> performance figures anywhere in the codebase.

## Project decisions (Phase 1)

| Area | Decision |
| --- | --- |
| Deployment | Cloud-based, accessible anywhere; personal use first, multi-user ready |
| Markets | Forex, cryptocurrency, stocks and indices |
| Trading mode | Demo / paper trading only (hard safeguard) |
| AI approach | Hybrid: quantitative analysis first, ML and AI explanations later |
| Frontend | React + TypeScript + Vite |
| Backend | Python + FastAPI (modular monolith) |
| Database | Dedicated Supabase project, separate from G-MedHub |
| Theme | Premium institutional terminal, dark green + charcoal/black |

## Monorepo layout

```
ELGOODIE-AI-TRADER/
├── frontend/        React + TS + Vite dashboard shell
├── backend/         FastAPI app (core, api, db, middleware, modules, workers, schemas)
├── database/        migrations, seeds, functions, policies, documentation, legacy_review_only
├── infrastructure/  docker, deployment, monitoring, scripts
├── docs/            ARCHITECTURE, DATABASE_SCHEMA, API_SPECIFICATION, SECURITY, roadmap, Phase 1 report
├── scripts/         repo helpers (tree print, secrets scan)
├── .env.example     non-secret template (copy to .env; never commit .env)
├── docker-compose.yml
└── README.md / CHANGELOG.md
```

See [`docs/PROJECT_STRUCTURE.md`](docs/PROJECT_STRUCTURE.md) for the full tree and
the purpose of every module, and [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
for the system design.

## Quick start (local)

### Backend
```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp ../.env.example ../.env        # optional; defaults work without a DB
uvicorn app.main:app --reload --port 8000
# Health: http://localhost:8000/api/v1/health
```

### Frontend
```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
npm run build      # production build -> dist/
```

## Security posture (summary)

- `.env` and real credentials are never committed or included in any ZIP.
- Supabase service role keys are **server-side only**; only non-secret `VITE_`
  values reach the frontend bundle.
- Three separate DB roles: **APP** (routine, least privilege, no superuser),
  **MIGRATION** (DDL only), **AUDIT** (read-only). Routine app ops never use a
  PostgreSQL superuser.
- Row Level Security is the baseline; Phase 1 documents hardening and does **not**
  weaken RLS.
- `ENABLE_LIVE_EXECUTION=false` is a hard safeguard; order routing is refused
  regardless of other flags.
- All timestamps are UTC; financial values use decimal-safe representations.
- The G-MedHub database and its credentials are never used.

See [`docs/SECURITY.md`](docs/SECURITY.md) for the full security model.

## Phase 1 boundaries (strict)

- ✅ Project structure and foundation established and verified.
- ❌ No Supabase connection. No SQL migration creation (`0003`) or execution.
- ❌ No broker / exchange connection. No live trading.
- ❌ No invented or completed features.

See [`docs/PHASE1_REPORT.md`](docs/PHASE1_REPORT.md) for verification results and
outstanding issues.

## License

Proprietary — personal use. All rights reserved.
