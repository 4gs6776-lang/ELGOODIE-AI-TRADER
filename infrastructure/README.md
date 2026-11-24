# Infrastructure

Docker, deployment, monitoring, and operational scripts.

- `docker/` — Dockerfiles and image build notes (service Dockerfiles live with
  each app: `backend/Dockerfile`, `frontend/Dockerfile`).
- `deployment/` — deployment manifests / notes (cloud target; Phase 1: outlines only).
- `monitoring/` — metrics, logging and alerting configuration (Phase 1: outlines).
- `scripts/` — operational scripts (backups, restore drills, migrations runner —
  the migrator is intentionally NOT run in Phase 1).

Phase 1: no infrastructure is deployed.
