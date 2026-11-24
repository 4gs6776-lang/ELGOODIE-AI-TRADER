"""Health endpoint.

Returns an honest snapshot of application health: version, phase, UTC timestamp,
the execution safeguard state, and a real database status (configured=False in
Phase 1). Nothing is fabricated — `database.connected` is only ever True after a
real round-trip succeeds.
"""

from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Depends

from app.api.dependencies import get_app_settings
from app.core.config import Settings
from app.core.version import APP_VERSION, PHASE
from app.db import get_database
from app.schemas.health import ExecutionStatus, HealthResponse

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
async def health(settings: Settings = Depends(get_app_settings)) -> HealthResponse:
    db_status = await get_database().ping()
    return HealthResponse(
        status="ok",
        app=settings.app_name,
        version=APP_VERSION,
        phase=PHASE,
        timestamp=datetime.now(timezone.utc).isoformat(timespec="seconds"),
        execution=ExecutionStatus(
            live_execution_enabled=settings.enable_live_execution,
            mode=settings.execution_mode,
        ),
        database=db_status,
    )
