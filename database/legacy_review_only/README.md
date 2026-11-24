# legacy_review_only/

**Review-only copies of any prior or legacy SQL. These files are NEVER executed,
never placed in `../migrations/`, and never used by the application.**

They exist solely so legacy migrations (e.g. `0001_init.sql`, `0002_rls_hardening.sql`)
can be read, audited, and compared before any future, separately-approved
migration is written. SHA-256 checksums of any preserved legacy file are
recorded in `docs/PHASE1_REPORT.md` (Part A).

## Phase 1 status

**Empty.** At the Phase 1 restart, the referenced legacy artifacts were **not
present** in the workspace:

- `ELGOODIE-AI-TRADER.zip`
- prior Phase 1.2 / 1.2.1 reports
- `backend/app/core/config.py`, `backend/app/core/logging.py`
- `backend/migrations/0001_init.sql`, `backend/migrations/0002_rls_hardening.sql`
- `apply.py`
- `scripts/preflight.py`, `scripts/preflight_v2.py`

`upload/` was empty and the git tree contained only `.env`, `.gitignore`, and
`download/README.md`. A broad filesystem search found none of the above.
Therefore there were **no originals to preserve** and **no SHA-256 checksums to
record**. This is recorded honestly as an outstanding issue in
`docs/PHASE1_REPORT.md` rather than fabricated.

If the legacy artifacts are provided later, drop verbatim copies here, record
their SHA-256 checksums in the Phase 1 report, and **do not** execute them.
