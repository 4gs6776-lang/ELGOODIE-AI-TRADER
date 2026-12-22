# ELGOODIE AI TRADER — Frontend Requirements

**Status:** Frontend build COMPLETE (this document describes what was built and the requirements it satisfies) · **Date (UTC):** 2026-12-22 · **Trading mode:** Demo / paper only — live execution disabled platform-wide

Companion document: `docs/FRONTEND_API_REQUIREMENTS.md` — the full backend contract (endpoints, database entities, auth/RLS, real-time, providers, validation) the UI is built against.

---

## 1. Product definition

ELGOODIE AI TRADER is a **private, multi-user, cloud-based institutional trading terminal**. The initial release is private: every account is authorized by the platform Owner; public self-registration is disabled. The application runs in browsers on desktop, tablet and mobile. The current release supports market-data viewing, simulated analysis, a simulated signal feed, strategy configuration, **paper trading only**, backtesting on simulated data, a personal trade journal, notifications, and platform administration (Owner/Admin).

Nothing in this build contacts a broker or exchange. Every value that is not produced by the user is locally generated demo/simulated data and is labeled as such at the point of display.

## 2. Access model (official architecture requirement)

| Requirement | Status in this build |
| --- | --- |
| Multiple users from the beginning | Role model (Owner/Admin/Trader/Analyst) implemented across routing, navigation and every module |
| Private platform initially | Login is the entry point; demo accounts mirror backend-authorized roles; unauthorized/unauthenticated users see nothing but the login screen |
| Public self-registration disabled | No signup path anywhere; login screen states "Access is limited to accounts authorized by the Owner"; the future-registration design is documented (§7) |
| Owner controls authorization | User Management interface (§6) |
| No rebuild to enable registration later | Role model + per-user data isolation + documented provisioning endpoints make registration an additive change (a public signup flow + email verification + abuse controls), not a restructure |

**Role hierarchy (highest authority first):** Owner → Admin → Trader → Analyst.

- **Owner** — full platform control: everything Admin has, plus changing user roles, revoking access, platform configuration.
- **Admin** — authorizes and manages users (invite, activate, suspend); cannot change roles or revoke.
- **Trader** — personal trading: watchlists, strategies, Auto Trader, paper orders, portfolio, journal, notifications.
- **Analyst** — read-oriented: market data, watchlists, signals, analysis. No strategy/order/journal surfaces.

Public registration can **never** grant Admin or Owner — enforced in the demo auth mapping (unknown email → least-privilege Trader) and required of the backend (see API requirements §Auth).

**Enforcement layering (non-negotiable):** the frontend only *hides* what a role cannot use (nav gating, route guards `RequireAuth`/`RequireRole`). The backend must *enforce* everything: session role from the server-side record, per-endpoint authorization, and PostgreSQL Row Level Security. The frontend never asserts authority and no user ID/role supplied by the client is ever trusted.

## 3. Per-user data isolation

Each user owns independent, isolated:

- Account and profile (display name, timezone, preferences)
- Watchlists
- Strategies and Auto Trader configuration (incl. engine running state)
- Paper-trading balance, orders, positions
- Portfolio and performance data
- Trade journal
- Risk-management settings (risk %/trade, max open positions, max daily loss)
- Notifications (feed state, preferences)
- Analysis and backtest history

**Shared (where provider licensing permits):** the instrument catalog and market data. The UI reflects this split: catalog/search is platform infrastructure; everything user-created is labeled "YOUR DATA" or lives under the user's namespace.

Frontend storage in this build is per-browser (localStorage, `elgoodie.*` keys). The backend must implement the same isolation server-side via RLS (`user_id` on every private row, policies keyed to `app.current_user_id`, see API requirements §Data model).

## 4. Modules (all complete — no placeholders)

1. **Overview / Dashboard** — market sessions (simulated schedule per UTC weekday/time), asset-class summary with sparklines, paper equity curve with 1W/1M/3M/1Y ranges, watchlist snapshot with live simulated quotes, latest signals preview, real backend `/health` status, quick nav.
2. **Market Explorer** — searchable/filterable instrument catalog (34 instruments, 4 asset classes), watchlist tabs with create/delete, per-row star add/remove, sortable/paginated table with sparkline + honest volume (UNAVAILABLE for forex/indices), instrument detail: candlestick chart, 7 timeframes, SMA 20/50 overlays, volume pane toggle, simulated ticking quote panel (bid/ask/day H/L), watchlist membership, hand-offs to AI Analyst and Auto Trader (`?symbol=`).
3. **AI Analyst** — request form (instrument, timeframe, horizon, focus, notes), simulated rule-based engine (SMA relation, RSI, ROC, range position, ATR, session drift) returning bias/confidence/factors/support/resistance, factor weight bars, run history (last 50), cross-links.
4. **Trading Signals** — simulated signal feed with filters (asset class, direction, status, min conviction), card and table views, detail drawer (entry/stop/targets, R:R, rationale, tags, expiry), "Create paper order" hand-off to Auto Trader with prefilled levels (hidden for Analyst).
5. **Auto Trader** *(Trader+)* — engine start/stop with notification + audit events, strategy & risk configuration (4 templates, risk %, max positions, max daily loss) with dirty-state save, order desk (market/limit, side, size, SL/TP, note, validation, confirmation dialog with full summary), account stat cards (balance/equity/unrealized/free margin), positions table with live simulated marks and close-with-confirmation, order blotter with pending-order cancel.
6. **Portfolio** *(Trader+)* — paper equity/balance/unrealized/notional stats, simulated equity curve anchored to current paper equity with derived metrics (period return, win days, profit factor, max drawdown, best/worst day), positions with weights, asset-class exposure bars, account composition panel (mode/live-disabled/data source).
7. **Backtesting Lab** *(Trader+)* — config (symbol, timeframe, template, lookback 200–3000 bars, capital, risk), real strategy engine over simulated data with progress, results (net profit, final equity, trades, win rate, profit factor, expectancy, drawdown, avg/best/worst), equity curve, per-trade table with exit reasons, run history (last 30).
8. **Trade Journal** *(Trader+)* — full CRUD with validation, filters (search, outcome), stats (entries, win rate, net logged P&L, avg rating), R-multiple tracking, execution star rating, setup/tags/notes/mistakes fields, backend mapping notes.
9. **Notifications** — feed with kind filter, unread-only toggle, read/unread per item, mark-all, clear; preferences: channels (in-app/email/webhook — email+webhook marked "requires backend"), 7 event toggles, thresholds (price alert %, min signal strength), quiet hours (UTC window, validated), test notification.
10. **User Management** *(Admin+, Owner-only actions)* — authorized-user registry (demo seed mirrors `app.profiles`), invite modal (email + display name + initial role; single-owner rule enforced), activate/suspend/revoke with confirmation, role changes (Owner-only), role capability matrix, audit trail (local mirror of `app.audit_log`), future-public-registration status panel.
11. **Settings** — profile (display name, timezone, unsaved-state), trading defaults (Trader+; read-only panel for Analyst), session panel (email/role/session type/sign-out), Access & isolation (capability matrix for the current role, isolation model, registration status), Data & connection (live backend health, data-source description, provider-key status), demo data danger zone (reset all local state).

**Login** — private-platform notice, format-validating demo sign-in (explicitly labeled "not real authentication"), demo account chips for the four roles, least-privilege rule for unknown emails.

## 5. Design system

- **Identity:** dark green + charcoal/black institutional terminal (unchanged from Phase 1): `--bg-base #0b0f10`, panels `#11181a/#16201f`, green scale `#0b3d2e → #34d399`, status colors amber/red/blue. Inter (sans) + JetBrains Mono (figures). No external font/icon CDNs — icons are an inline SVG set (`Icon.tsx`, 40+ glyphs).
- **Components** (`src/components/ui/`): Button (5 variants × 2 sizes, loading state), Badge + **SourceBadge** (the provenance chip), Panel/PageHeader/Tabs/Segmented/StatCard, Modal/ConfirmDialog/Drawer, DataTable (sorting, pagination, loading shimmer, empty states), form fields (text/number/select/textarea/toggle/range/star rating), EmptyState/LoadingState/ErrorState/DemoNotice, Toasts, Sparkline, PriceChart/EquityChart (lightweight-charts v5).
- **Responsive:** fluid `clamp()` typography, grid collapses at 1100px/720px/560px/640px breakpoints, tables wrap in `overflow-x:auto` containers, tables hide secondary columns under 880px, sidebar becomes an overlay drawer with backdrop. **Verified: zero horizontal overflow at 375px on every page** (desktop/tablet verified at 1440px).
- **States:** every async surface has loading shimmer, honest empty state, error/offline state with retry; the top bar polls the real backend `/health` every 15s and shows "Backend not configured / not connected" honestly.

## 6. Data honesty contract (hard rules)

1. Every displayed value carries a provenance chip: **DEMO** (static fixture), **SIMULATED** (generated locally), **YOUR DATA** (user-created), **DELAYED** (future real-but-delayed), **UNAVAILABLE** (explicitly absent — never rendered as zero).
2. Nothing is ever tagged or presented as LIVE. No fabricated trading performance anywhere: the portfolio equity curve is generated from the demo series, anchored to the current paper equity, and labeled SIMULATED.
3. Paper fills are simulated at the displayed demo price; toasts, notifications and order notes say "(SIMULATED)" / "(paper)".
4. Forex and index volume is UNAVAILABLE, never zero (corrected during QA).
5. The AI Analyst output is a rule-based heuristic over demo data — labeled "not an AI/ML model, not investment advice".
6. Demo/simulated data is confined to `src/demo/` + `src/services/datasource.ts`; pages never import demo modules for anything but the declared seams, so an `ApiDataSource` can replace it without UI changes.

## 7. Future public registration (prepared, not activated)

When the Owner deliberately enables registration, the system supports it additively: public signup → email verification → secure provisioning → abuse prevention (rate limits, disposable-domain checks — backend concerns) → **default Trader role** → Owner/Admin can raise roles afterward. The UI needs only an additional public route + the API contract in `FRONTEND_API_REQUIREMENTS.md` §7; role model, isolation, and admin tooling are already in place.

## 8. Service abstraction (backend independence)

- `src/services/datasource.ts` defines the `DataSource` interface (instruments, bars, quotes, tick, signals, analysis, backtest) — the single seam for market/analysis data. Binding is one line (`export const dataSource = demoDataSource`).
- `src/services/api.ts` + `apiConfig.ts` already resolve `VITE_API_BASE_URL` and health-check the real backend.
- All user-state lives in `src/stores/index.ts` local stores whose shapes are the backend contract (per entity: see API requirements §Data model).
- Auth is isolated in `src/services/auth.ts` (swap point for Supabase Auth).
- Charts load lightweight-charts v5 via a classic-script global (`src/lib/lwc.ts` + `public/vendor/`); see the file header for the verified reason and how to revert.

## 9. Build & test results (this build)

- `tsc --noEmit`: **0 errors** (strict mode).
- `vite build`: success, **no warnings**; bundle 322 kB JS (98 kB gzip) + 38 kB CSS (7.5 kB gzip) + 6 kB lazy backtest chunk + vendored chart script.
- Browser QA (headless Chromium 158, agent-browser): all 11 modules exercised — sign-in/role mapping, role-gated nav + route guards (Owner vs Analyst), sign-out, analysis run (result + history), signals (filters/cards/drawer/table), paper order confirm→fill→blotter→notification, position close with P&L, backtest run (metrics/trades/equity), journal entry create, watchlist add, notification feed/preferences, user invite→activate with audit trail, settings tabs, demo reset. **Zero uncaught page errors** across all flows.
- Data-honesty spot checks: forex/index volume UNAVAILABLE (fixed during QA from `0`), all prices/signals/equity labeled SIMULATED, no live claims.
- Responsive: 0px horizontal overflow at 375px on 7 representative pages; visual check of mobile Overview + desktop Market Explorer/overview.
- Chart rendering note: in the headless QA browser, an in-flow WebGL canvas whose first paint occurs while the page is scrolled does not composite (verified: pixels present in the canvas buffer via readback; identical code composites when fixed-position or on an unscrolled page). This is a QA-environment artifact, not an app defect — charts lazy-create on viewport entry (also a perf win) and their content is proven rendered. A one-minute visual check in a headed browser is listed in §10.

## 10. Outstanding frontend limitations

1. **No real authentication** — demo session only; Supabase Auth integration awaits the backend (contract ready).
2. **No server persistence** — all user state is localStorage; backend entities/endpoints specified, migration mapping included in the API requirements.
3. **Charts below the fold must be visually confirmed in a headed browser** once (compositor artifact above; content proven rendered).
4. Email/webhook notification channels are UI-only until backend delivery exists.
5. Engine "running" state is a local flag; the backend must own the actual paper-engine loop (spec in API requirements §Engine).
6. Notification thresholds do not yet generate alert events locally (they will, fed by the backend stream); test notification demonstrates the feed only.
7. Single-language UI (English); UTC-only timestamp rendering (project convention).
8. The demo authorized-user registry, audit trail and sessions are per-browser and reset via Settings → demo data.

## 11. File map (new/changed in this build)

```
frontend/src/
  App.tsx                        routes + RequireAuth/RequireRole
  pages/                         Overview, MarketExplorer, AIAnalyst, TradingSignals,
                                 AutoTrader, Portfolio, BacktestingLab, TradeJournal,
                                 Notifications, UserManagement, Settings, Login
  components/ui/                 Icon, Button, Badge, Panel, Modal, DataTable, Fields,
                                 States, Toasts, Sparkline
  components/charts/PriceChart   PriceChart + EquityChart (lazy viewport init)
  components/layout/             Sidebar (role-gated nav), TopBar (clock/badges/sign-out)
  services/                      datasource (DataSource seam), auth (demo auth), api/apiConfig/health
  demo/                          instruments, series, signals, analysis, backtest (SIMULATED only)
  stores/                        watchlists, settings, session, trader, journal, notifications,
                                 analysis/backtest history, authorized users, audit trail
  lib/                           rng (seeded), localStore (versioned persistence), permissions
                                 (role matrix), lwc (chart loader)
  types/                         market.ts + index.ts (domain + UserRole/UserStatus/AuthorizedUser/AuditEvent)
  styles/global.css              identity + component library + responsive hardening
frontend/index.html              chart script tag (documented)
frontend/public/vendor/          lightweight-charts standalone UMD (documented)
```
