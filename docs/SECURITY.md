# Security

Phase 1 security posture. The guiding rule: **secrets stay server-side, the
frontend is non-secret, and nothing that can place real orders is enabled.**

## 1. Secrets and environment

- `.env` is git-ignored and **never committed or included in any ZIP**. Only
  `.env.example` (placeholders) is versioned.
- The `secrets_scan.sh` repo helper scans for accidentally committed secrets and
  `.env` files; it must pass before any release.
- **Frontend receives only non-secret values**: anything prefixed `VITE_` is
  baked into the browser bundle, so only public URLs and feature flags use it.
  Supabase service-role keys, DB URLs, and any `[SERVER-ONLY]` value are never
  imported by frontend code.
- Supabase credentials belong to a **dedicated project, separate from G-MedHub**.
  G-MedHub URLs, service-role keys, and credentials are never reused or referenced.

## 2. Database connection roles

Three separate roles, declared in `.env.example` and `core/config.py`:

| Role | Env var | Privilege | Used by |
| --- | --- | --- | --- |
| `APP` | `DATABASE_APP_URL` | Least privilege; routine CRUD; **never a PostgreSQL superuser** | Running application |
| `MIGRATION` | `DATABASE_MIGRATION_URL` | Schema DDL only | Migrator only (not the app) |
| `AUDIT` | `DATABASE_AUDIT_URL` | Read-only on audit tables | Audit/reporting only |

Routine application operations never use a superuser. Migration and audit work
use separate connections so a compromised app role cannot alter schema or read
audit trails.

**Phase 1**: all three are blank. The application starts without any DB
connection and runs no migrations. Providing a value does **not** trigger a
connection in Phase 1.

## 3. Row Level Security

- **RLS is the baseline and is never weakened.** Policies live in
  `database/policies/` and are versioned with migrations.
- Application access uses the `APP` role scoped by RLS; audit reads use the
  read-only `AUDIT` role.
- No policy changes are made in Phase 1.

## 4. SECURITY DEFINER functions and `current_user` semantics

This is a high-risk area and is reviewed carefully even though no legacy SQL is
present in Phase 1 (see Part A of `PHASE1_REPORT.md`). The contract for any
future `SECURITY DEFINER` function:

1. **Never trust implicit identity.** Do not rely on `current_user`/`session_user`
   to mean the application end-user — under `SECURITY DEFINER` those reflect the
   function owner, not the caller. The caller's identity must be derived from an
   explicit, authenticated argument (e.g. a validated JWT `auth.uid()` or a
   request-scoped `app.current_user_id` setting set by the authenticated
   request), not from session variables that the caller can set.
2. **Set `search_path` explicitly** on every `SECURITY DEFINER` function to a
   schema-locked value, preventing search-path hijacking.
3. **Least privilege owner.** The function owner is a dedicated role with only
   the privileges the function needs — never a superuser, never the `APP` role
   if avoidable.
4. **Validate inputs and authorize per-row.** Re-check RLS-equivalent conditions
   inside the function body; do not assume the caller can reach only their rows.
5. **Audit the call.** SECURITY DEFINER entry points write an audit record with
   the derived caller identity and a UTC timestamp.

Any legacy `SECURITY DEFINER` function that relies on `current_user` to identify
the end-user is treated as **unsafe and rejected** until reworked to the contract
above. This is recorded so it is not silently carried forward.

## 5. Execution safeguard (demo / paper only)

- `ENABLE_LIVE_EXECUTION=false` is a **hard safeguard**: order routing is refused
  regardless of any other flag or strategy state.
- The `execution` module produces only demo/paper fills, and even that engine is
  not implemented in Phase 1. No broker or exchange is connected.
- The health endpoint surfaces `execution.mode` (`demo`/`live`) so the safeguard
  state is visible in the UI.

## 6. Time and money

- All timestamps are UTC (API serialization and logs).
- Financial values (prices, balances, PnL, quantities) use decimal-safe
  representations; binary floats are never used for money. Target precision is
  documented via `FINANCIAL_DECIMAL_PRECISION`.

## 7. CORS and transport

- CORS allows only origins in `CORS_ALLOWED_ORIGINS` (dev: the Vite origin).
- Production uses HTTPS. The frontend talks to a single, explicit backend base
  URL.

## 8. Phase 1 verification of secrets handling

- No `.env` file exists in the project (only `.env.example`).
- `secrets_scan.sh` is run as part of Phase 1 verification (see `PHASE1_REPORT.md`
  Part F) and must report zero findings.
- The Phase 1 ZIP excludes `.env`, `node_modules`, `dist`, venvs, and any secrets.
