# policies/

Row Level Security policies. **RLS is the baseline and is never weakened.**
Policies are versioned and reviewed alongside migrations. Application access
uses the least-privilege `APP` role; audit reads use a separate read-only
`AUDIT` role.

Phase 1: **empty** — no policies are created or modified.
