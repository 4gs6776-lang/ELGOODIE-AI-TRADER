# migrations/

**Approved, ordered SQL migrations only.** Executed by a later-phase migrator
using the `MIGRATION` role (never the application role, never a superuser).

Phase 1: **empty**. No migrations are created (no `0003`) or executed.

Naming convention (future): `NNNN_description.sql` with a companion
`NNNN_description.down.sql` where reversible.
