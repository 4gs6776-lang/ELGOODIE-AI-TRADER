# Database

All SQL and schema artifacts for the **dedicated** ELGOODIE AI TRADER Supabase
project — which is **separate from G-MedHub**.

## Phase 1 boundaries (strict)

- **No migrations are created or executed.** No `0003` migration. No `apply.py`
  run. The application does not connect to Supabase.
- **No existing SQL is assumed approved.** Any future legacy SQL is reviewed
  under `legacy_review_only/` and never placed in the active execution path
  (`migrations/`) until explicitly approved.
- Three separate connection roles are used (see `docs/SECURITY.md`):
  - `APP` — routine application operations, least privilege, **never a superuser**.
  - `MIGRATION` — schema DDL only; not used by the running application.
  - `AUDIT` — read-only access to audit tables.

## Layout

| Directory | Purpose |
| --- | --- |
| `migrations/` | Approved, ordered SQL migrations (executed by a later-phase migrator). Empty in Phase 1. |
| `seeds/` | Reference/seed data (instruments, enums). Empty in Phase 1. |
| `functions/` | SQL functions (e.g. SECURITY DEFINER helpers). Empty in Phase 1. |
| `policies/` | Row Level Security policies. Baseline = RLS on; never weakened. Empty in Phase 1. |
| `documentation/` | Schema diagrams, ER notes, role/privilege matrices. |
| `legacy_review_only/` | **Review-only** copies of any prior/legacy SQL. Never executed. |

See `docs/DATABASE_SCHEMA.md` for the target schema design and
`docs/SECURITY.md` for the connection-role and RLS model.
