# ELGOODIE AI TRADER — Frontend API Requirements

**Status:** Backend contract derived from the completed frontend · **Date (UTC):** 2026-12-22 · **Audience:** backend implementer (Claude)

This is what the finished frontend needs from the backend. Endpoint shapes mirror the existing frontend types exactly (`frontend/src/types/`, `frontend/src/stores/`). Money/quantity values MUST be decimal-safe strings in API payloads (the UI formats them; floats are display-only in fixtures). All timestamps UTC ISO-8601. All routes under `/api/v1`. All authenticated routes require `Authorization: Bearer <JWT>` (Supabase Auth JWT; verification per Phase 2 security architecture §5.2 — JWKS primary, HS256 fallback, algorithm allowlist, issuer/expiry checks).

**Authority rule:** roles come from the server-side session record (`app.profiles`), never from the client. Every endpoint enforces its role server-side; every private row is protected by RLS keyed on `app.current_user_id`. The frontend hides unauthorized UI but the backend must assume a hostile client.

---

## 1. Platform / health (public)

| Endpoint | Auth | Notes |
| --- | --- | --- |
| `GET /health` | Public (allowlisted) | Existing Phase 1 shape: `status, app, version, phase, timestamp, execution{live_execution_enabled,mode}, database{configured,connected,provider,latency_ms,note}`. Provider detail redacted for unauthenticated callers. `mode` must be `"demo"` until live trading is owner-approved. |
| `GET /system` | Public (allowlisted) | `app, version, phase, environment, execution_mode, api_prefix` (+ provider detail for authenticated callers). |

**Public allowlist is exhaustive:** only `/health` and `/system`. Every other route requires auth **by default** (router-level `require_auth`; new routers inherit it unless explicitly allowlisted).

## 2. Auth & session

| Endpoint | Method | Auth | Purpose / notes |
| --- | --- | --- | --- |
| `/auth/login` (Supabase) | POST | Public (Supabase Auth) | Email+password. **Signup endpoint must be disabled/absent** in this release. |
| `/auth/refresh`, `/auth/logout` | POST | Public/session | Supabase Auth token rotation; frontend uses SDK. |
| `GET /profile` | GET | any authenticated | Current user: `id, email, displayName, role, status, createdAt, lastSeenAt`. Role read from `app.profiles` (server-side truth). |
| `PUT /profile` | PUT | any authenticated | `displayName, timezone`, UI preferences. RLS: own row only. |
| `POST /auth/signout` | POST | session | Revoke refresh token; frontend clears state. |

**Sign-in authorization:** after Supabase Auth succeeds, the backend (or the profile lookup) returns the authorized `role` + `status`. Accounts with `status: invited|suspended|revoked` must be rejected at sign-in (frontend demo mirrors these messages). A brand-new authorized user defaults to the role the Owner assigned at invitation time.

## 3. Market data

| Endpoint | Auth | Maps to frontend |
| --- | --- | --- |
| `GET /instruments?query&assetClass&watchlistId` | any authenticated | `dataSource.listInstruments(filter)` → `Instrument[]` (`id,symbol,name,assetClass,exchange,quoteCurrency,priceScale,providers,source`) |
| `GET /instruments/{symbol}` | any authenticated | `getInstrument` |
| `GET /market/bars?symbol&timeframe&count` | any authenticated | `getBars` → `Bar[]` (`time` epoch-sec bucket open, `open/high/low/close`, `volume` **nullable** — forex/indices `null`, never 0) |
| `GET /market/quote?symbol` (REST) + `WS /stream/quotes` | any authenticated | `getQuote` / tape → `Quote` (`price,change,changePct,bid,ask,volume\|null,dayHigh,dayLow,ts,source`) |

`source` values the backend must emit: `delayed` for real-but-delayed feeds; `unavailable` for absent fields. **Never emit `live` in this release** (indices EOD/delayed per provider licensing; demo-only restriction preserved).

**Real-time subscriptions (required):**
- `quotes:{symbol}` — last-value-wins quote ticks for the user's open charts/watchlist.
- `signals` — new/updated signals (filtered by user's notification prefs min-strength).
- `orders:{userId}` — paper fill/working/cancelled events for the user's own orders (RLS-scoped payload).
- Transport: WebSocket with the Phase 2 security architecture ticket auth (short-lived single-use ticket via `POST /stream/ticket`; JWT never in query strings).

## 4. Watchlists (per-user)

| Endpoint | Method | Notes |
| --- | --- | --- |
| `/watchlists` | GET | `Watchlist[]` (`id,name,symbols[]`) — own rows only |
| `/watchlists` | POST | `{name}` |
| `/watchlists/{id}` | PUT | rename / `symbols[]` replace |
| `/watchlists/{id}` | DELETE | cascade symbols |

## 5. Signals & analysis

| Endpoint | Auth | Maps to frontend |
| --- | --- | --- |
| `GET /signals?assetClass&direction&status&minStrength&symbol` | any authenticated | `TradingSignal[]` (`id,symbol,assetClass,timeframe,direction,status,strength1-5,entry,stop,targets[],createdAt,expiresAt,rationale,tags[],source`) — signals are platform-shared (generated from market data), reading is per licensing |
| `POST /analysis` | any authenticated | body `{symbol,timeframe,horizon,focus?,notes?,run}` → `AnalysisResult` (`bias,confidence0-100,factors[{name,impact,weight,detail}],support[],resistance[],summary,mode,source`) — Phase 2 backend: deterministic indicators; ML later; response shape must match, `mode:"simulated"` until real ML ships |
| `GET /analysis/history?limit` | any authenticated | own runs, newest first (UI keeps 50) |
| `DELETE /analysis/{id}` | owner of run | optional; UI has local clearing |

## 6. Paper trading (Trader+; Analysts get 403)

**Engine & strategy**
| Endpoint | Method | Notes |
| --- | --- | --- |
| `/strategies` | GET/POST | per-user `StrategyConfig` (`id,name,template∈{breakout,mean-reversion,trend-follow,momentum},symbol,timeframe,riskPerTradePct,maxOpenPositions,maxDailyLossPct,status,updatedAt`) |
| `/strategies/{id}` | PUT/DELETE | RLS: own rows |
| `/engine/start` `POST` / `/engine/stop` `POST` | Trader+ | backend runs the paper engine loop for the user's strategy against the demo tape; emits `orders:{userId}` events; **paper only** |
| `/engine/status` | GET | `running, strategyId, startedAt, dailyPnlPct` |

**Orders & positions**
| Endpoint | Method | Validation (mirror the UI's rules) |
| --- | --- | --- |
| `POST /orders` | Trader+ | `{symbol,side∈{buy,sell},type∈{market,limit},size>0,limitPrice? (required>0 for limit),stopLoss?,takeProfit?,note?}` — SL/TP sanity vs reference price per side (buy: stop<ref<target; sell: target<ref<stop); returns order (`status: filled|pending`, `filledPrice?`) |
| `GET /orders?status&limit` | Trader+ | own blotter |
| `POST /orders/{id}/cancel` | Trader+ | pending only |
| `GET /positions` | Trader+ | own open positions with live marks |
| `POST /positions/{id}/close` | Trader+ | market close at current paper price; returns realized P&L; updates balance |
| `GET /account` | Trader+ | `AccountSummary` (`currency,balance,equity,marginUsed,freeMargin,unrealizedPnl,realizedPnlToday,source:"simulated"`) |

**Portfolio**
| Endpoint | Method | Notes |
| --- | --- | --- |
| `GET /portfolio?range∈{1W,1M,3M,1Y}` | Trader+ | `equityCurve[]` (`t` epoch-sec, `equity`), positions with weights, asset-class exposure, metrics (periodReturn, winDaysPct, profitFactor, maxDrawdownPct, bestDay, worstDay) — computed from the user's paper account |
| `GET /portfolio/metrics` | Trader+ | `PerformanceMetrics` shape (totalTrades, wins, losses, winRatePct, profitFactor, bestTrade, worstTrade, maxDrawdownPct, avgWin, avgLoss, expectancy) |

**Backtesting (Trader+)**
| Endpoint | Method | Notes |
| --- | --- | --- |
| `POST /backtests` | Trader+ | `{symbol,timeframe,bars≤3000,initialCapital,riskPerTradePct,template}` → job id; server-side run over provider data within rate limits; same `BacktestRun` shape (`status,progress,equityCurve,trades[],metrics{...,netProfit,finalEquity}`) |
| `GET /backtests/{id}` | Trader+ | poll status/progress (or WS event) |
| `GET /backtests?limit` | Trader+ | own history (UI keeps 30) |

## 7. User management (Admin to view/manage; Owner for roles/revoke)

| Endpoint | Method | Auth rules |
| --- | --- | --- |
| `GET /admin/users` | GET | Admin+ — `AuthorizedUser[]` (`id,email,displayName,role,status∈{active,invited,suspended,revoked},createdAt,lastSeenAt,authorizedBy`) |
| `POST /admin/users` | POST | Admin+ — invite `{email,displayName,role∈{admin,trader,analyst}}`; sends signed invitation email; provisions `auth.users` entry + `app.profiles` row `status:"invited"`; **must reject `role:"owner"`** (single Owner); write audit event |
| `POST /admin/users/{id}/status` | POST | Admin+ — `{status∈{active,suspended,revoked}}`; **suspend/revoke: Owner only**; audit event |
| `POST /admin/users/{id}/role` | POST | **Owner only** — `{role}`; audit event; Owner account immutable |
| `GET /admin/audit?limit` | GET | Admin+ — `AuditEvent[]` (`ts,actor,action,detail,level,source`) |

**Audit logging is mandatory** for: user.invited, user.activated/suspended/revoked, user.role_changed, failed admin attempts, engine start/stop, future registration changes. Writes go through a SECURITY DEFINER function; APP role never writes audit rows directly (Phase 2 DB design §2.4 permissions).

**Future public registration (design now, activate later):**
- `POST /auth/register` (public when enabled): email verification → provisioning with **default role `trader`** → audit. Never admin/owner regardless of client input.
- Abuse prevention: per-IP signup rate limits, disposable-domain denial, verification-token TTL, honeypot/checks — backend responsibilities.
- Feature flag in platform config (`registration.enabled=false` in this release).

## 8. Journal (Trader+; per-user)

| Endpoint | Method | Notes |
| --- | --- | --- |
| `/journal?query&outcome` | GET | own entries, newest first |
| `/journal` | POST | validate: `instrument` non-empty, `entryPrice>0`, `size>0`; optional `exitPrice,pnl,rMultiple,rating1-5,tags[],setup,notes,mistakes,closedAt` |
| `/journal/{id}` | PUT/DELETE | own rows only |

## 9. Notifications

| Endpoint | Method | Notes |
| --- | --- | --- |
| `GET /notifications?unread&kind` | GET | own feed (server-generated events: signals, fills, engine, system) |
| `POST /notifications/{id}/read` | POST | `{read:bool}` |
| `POST /notifications/read-all` · `DELETE /notifications` | — | feed hygiene |
| `GET/PUT /notifications/preferences` | GET/PUT | `NotificationPreferences` shape (channels, 7 event toggles, thresholds `{priceAlertPct,minSignalStrength}`, quietHours `{enabled,fromUtc,toUtc}` HH:MM) — validate HH:MM format; backend honors quiet hours + thresholds when emitting events |
| `POST /notifications/test` | any authenticated | deliver through configured channels (email/webhook require SMTP/webhook sender) |

## 10. Data model (entities & fields the backend must own)

All private tables carry `user_id uuid NOT NULL` + RLS. Schemas/naming may differ, but every UI field below must exist.

| Entity | Fields (frontend shape) | Table (proposed) |
| --- | --- | --- |
| Profile | id, email, displayName, role, status, createdAt, lastSeenAt | `app.profiles` (Phase 2 DB design §4) |
| UserSettings | displayName, timezone, defaultTimeframe, defaultAssetClass, defaultOrderSize, defaultRiskPct, confirmOrders | `app.user_settings` (§5) |
| Watchlist | id, name, symbols[] | `app.watchlists` + `app.watchlist_symbols` (§6) |
| StrategyConfig | id, name, template, symbol, timeframe, riskPerTradePct, maxOpenPositions, maxDailyLossPct, status, updatedAt | `app.strategies` |
| PaperOrder | id, symbol, side, type, size, limitPrice?, stopLoss?, takeProfit?, status, filledPrice?, createdAt, note?, mode:"paper" | `app.paper_orders` |
| PaperPosition | id, symbol, side, size, entryPrice, currentPrice (derived), openedAt, stopLoss?, takeProfit? | `app.paper_positions` |
| PaperAccount | balance, currency (per user, engine-mutated) | `app.paper_accounts` |
| JournalEntry | id, instrument, direction, entryPrice, exitPrice?, size, openedAt, closedAt?, outcome, pnl?, rMultiple?, rating, tags[], setup, notes, mistakes?, createdAt, updatedAt | `app.journal_entries` |
| AnalysisResult | id, symbol, timeframe, bias, confidence, horizon, summary, factors(jsonb), support[], resistance[], createdAt | `app.analysis_runs` |
| BacktestRun | id, config(jsonb), status, progress, startedAt, completedAt?, metrics(jsonb), equityCurve(jsonb), trades(jsonb) | `app.backtest_runs` |
| Notification | id, kind, title, body, createdAt, read, level, source | `app.notifications` |
| NotificationPrefs | channels, events, thresholds, quietHours (jsonb) | `app.notification_prefs` (§9 DB design) |
| AuthorizedUser | (see §7) | `app.profiles` |
| AuditEvent | id, ts, actor, action, detail, level, source | `app.audit_log` (§7 DB design) |
| RevokedSession | — | `app.revoked_sessions` (§8 DB design) |

Market-data tables (`market_data.*`), RLS policy matrix, migration permissions and role provisioning are specified in `PHASE2_DATABASE_DESIGN.md` §2.4/§18/§22 — the frontend requires nothing beyond those.

## 11. Auth & RLS requirements (restated as acceptance criteria)

1. JWT verification per security architecture §5.2 (active signing-key config; alg allowlist; issuer/expiry; revocation check).
2. `require_auth` default on all routers; public allowlist = `/health`, `/system` only.
3. Role checks per section table above, enforced server-side (`get_current_user` + `require_role`).
4. RLS on every private table; helper GUCs `app.current_user_id` / `app.current_role` set via parameterized `set_config(..., true)` **inside the same transaction** as the queries (security architecture §6.1).
5. Cross-user access attempts return 404/403 and are audit-logged.
6. Session revocation honored within the revocation-check cadence (≤60s).
7. No client-supplied userId/role is ever trusted for authorization decisions.

## 12. Market-data provider requirements

- Normalized OHLCV + quotes across forex/crypto/stocks/indices (Phase 2 provider review §8 defines the free-tier set; Binance keyless, OANDA practice, Twelve Data, CoinGecko demo).
- Forex/indices volume: emit `null` (UI shows UNAVAILABLE) — never 0.
- Index data EOD/delayed with honest `source:"delayed"` labeling (licensing).
- Provider keys server-side only; quota monitoring endpoint for the Owner (`GET /admin/providers/usage`) aligns with the UI's data-source panel.

## 13. Validation & business rules (must match the UI)

- Order: size>0; limit requires limitPrice>0; SL/TP side sanity; market orders fill at current paper price, limits become `pending` until touched.
- Strategy: risk 0.1–5%, maxPositions 1–10, maxDailyLoss 1–20%.
- Backtest: bars 200–3000, capital>0.
- Journal: instrument/entry/size required; outcome win/loss/breakeven/open.
- Quiet hours `HH:MM`–`HH:MM` UTC; thresholds price 0.5–10%, strength 1–5.
- Invite email RFC-5322 basic shape; duplicate emails rejected; no `role:"owner"` invites.
- Risk gate: engine pauses the UTC day when maxDailyLossPct is breached (emits notification + audit).

## 14. Migration from frontend localStorage

When the backend lands, migrate or re-link (shapes are identical, so a straight POST per entity works): watchlists → `/watchlists`; journal → `/journal`; strategies/trader state → `/strategies` + `/account` reset to backend-provisioned paper balance; analysis/backtest history → server lists; notification prefs → `/notifications/preferences`; **sessions/demo registry are NOT migrated** (replaced by real auth). The frontend swap points are `services/auth.ts` (real Supabase Auth), `services/datasource.ts` (`ApiDataSource`), and per-store hydrate/save calls — no page changes required.
