# Project Structure

ELGOODIE AI TRADER is a single GitHub monorepo with a modular-monolith layout.
Phase 1 establishes the structure and foundation only.

## Full tree (build artifacts excluded)

```
ELGOODIE-AI-TRADER/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── dependencies/      # FastAPI dependency providers (settings, future auth)
│   │   │   ├── v1/routers/        # health.py, system.py
│   │   │   ├── v1/router.py       # aggregated v1 router
│   │   │   └── websocket/         # real-time stream entrypoint (reserved)
│   │   ├── core/                  # config.py, logging.py, version.py
│   │   ├── db/                    # pluggable DB interface (NOT connected in Phase 1)
│   │   ├── middleware/            # cors.py
│   │   ├── modules/               # 12 business modules (namespace + purpose)
│   │   ├── workers/               # background workers (reserved)
│   │   ├── schemas/               # Pydantic DTOs (health, system)
│   │   └── main.py                # FastAPI app factory
│   ├── tests/                     # test_health.py, test_config.py, conftest.py
│   ├── Dockerfile
│   ├── pytest.ini
│   └── requirements.txt
├── database/
│   ├── migrations/                # approved, ordered SQL (empty; none executed)
│   ├── seeds/                     # reference data (empty)
│   ├── functions/                 # SQL functions incl. SECURITY DEFINER review (empty)
│   ├── policies/                  # RLS policies (baseline = RLS on; empty)
│   ├── documentation/             # schema diagrams / role matrices
│   └── legacy_review_only/        # review-only legacy SQL (empty; see README)
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DATABASE_SCHEMA.md
│   ├── API_SPECIFICATION.md
│   ├── SECURITY.md
│   ├── DEVELOPMENT_ROADMAP.md
│   ├── PROJECT_STRUCTURE.md
│   ├── PHASE1_REPORT.md
│   └── legacy_reports/            # reserved for prior reports (empty)
├── frontend/
│   ├── public/                    # favicon.svg
│   ├── src/
│   │   ├── assets/                # static assets
│   │   ├── components/
│   │   │   ├── layout/            # AppLayout, Sidebar, TopBar
│   │   │   ├── common/            # Placeholder, StatusBadge
│   │   │   ├── dashboard/         # dashboard widgets (future)
│   │   │   ├── charts/            # chart components (future)
│   │   │   ├── trading/           # order/ticket components (future)
│   │   │   └── analysis/          # analysis view components (future)
│   │   ├── pages/                 # 10 nav pages (Overview + 9 placeholders)
│   │   ├── hooks/                 # useHealth
│   │   ├── services/              # api.ts, health.ts
│   │   ├── stores/                # nav registry (future: Zustand)
│   │   ├── types/                 # shared TS types
│   │   ├── utils/                 # format.ts
│   │   ├── styles/                # global.css
│   │   ├── App.tsx                # routes
│   │   └── main.tsx               # entry
│   ├── Dockerfile
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json / tsconfig.node.json
│   └── vite.config.ts
├── infrastructure/
│   ├── docker/ deployment/ monitoring/ scripts/   # outlines only
├── scripts/
│   ├── print_tree.py              # repo tree printer
│   └── secrets_scan.sh            # secrets / .env scanner
├── .env.example                   # non-secret template (copy to .env; never commit)
├── .gitignore
├── docker-compose.yml             # backend + frontend (no local DB)
├── README.md
└── CHANGELOG.md
```

## Backend module purpose

| Module | Purpose | Phase 1 state |
| --- | --- | --- |
| `users` | Identity, profiles, per-user preferences. Single user now; multi-user ready. | namespace |
| `market_data` | Normalized market data + instrument catalog (forex, crypto, stocks, indices). No provider connected. | namespace |
| `analysis` | Quantitative analysis: indicators, statistics, features. First layer of hybrid AI. | namespace |
| `strategies` | Parameterized, composable strategy rules emitting signal intent. | planned |
| `ai_intelligence` | ML inference + AI explanations. Second layer of hybrid AI (later). | planned |
| `risk_management` | Position sizing, exposure/drawdown limits, pre-trade risk gates. | planned |
| `execution` | Order routing + demo/paper engine. Live blocked by hard safeguard. | planned |
| `portfolio` | Holdings, cash, PnL, exposure. Decimal-safe monetary values. | planned |
| `backtesting` | Historical replay with deterministic fills + metrics. | planned |
| `trade_journal` | Trade log, tags, notes, review. UTC timestamps. | planned |
| `notifications` | Price/signal/risk/system alerts. No external channels yet. | planned |
| `monitoring` | App + strategy observability: metrics, health, drift. | planned |

`core`, `db`, `middleware`, `api`, `schemas`, `workers` are infrastructure
packages; see `ARCHITECTURE.md`.

## Frontend area purpose

| Area | Purpose | Phase 1 state |
| --- | --- | --- |
| `components/layout` | App shell: sidebar, top bar, layout outlet. | implemented |
| `components/common` | Reusable `Placeholder` + `StatusBadge`. | implemented |
| `components/dashboard` | Dashboard widgets (stat cards, tables). | reserved |
| `components/charts` | Chart components (price, equity, distribution). | reserved |
| `components/trading` | Order ticket / blotter components. | reserved |
| `components/analysis` | Analysis-view components. | reserved |
| `pages` | 10 nav pages; Overview shows real status; others show honest placeholders. | shell only |
| `hooks` | `useHealth` polls backend `/health`. | implemented |
| `services` | `api` (fetch client) + `health`. Only non-secret `VITE_` config used. | implemented |
| `stores` | Canonical nav registry; future Zustand store. | nav only |
| `types` / `utils` / `styles` | Shared types, formatters, global CSS. | implemented |

## Configuration files

| File | Purpose |
| --- | --- |
| `.env.example` | Non-secret env template (APP / API / 3 DB roles / public frontend vars). Copy to `.env`; never commit. |
| `.gitignore` | Ignores `.env`, `node_modules`, `dist`, `__pycache__`, venvs, secrets. |
| `docker-compose.yml` | Backend + frontend services; no local DB (external dedicated Supabase). |
| `backend/pytest.ini` | pytest config (asyncio_mode=auto). |
| `backend/requirements.txt` | Pinned backend deps; no DB driver in Phase 1. |
| `frontend/package.json` / `tsconfig*.json` / `vite.config.ts` | Vite + React + TS toolchain. |
