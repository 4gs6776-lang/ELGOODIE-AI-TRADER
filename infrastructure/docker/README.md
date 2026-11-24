# docker

Service Dockerfiles live with each application:
- `../../backend/Dockerfile`
- `../../frontend/Dockerfile`

The root `../../docker-compose.yml` composes backend + frontend. There is **no
local database service** — the project uses a dedicated, external Supabase
project, intentionally not connected in Phase 1.
