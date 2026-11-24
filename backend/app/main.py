"""FastAPI application factory.

Creates and configures the ELGOODIE AI TRADER backend app:
  * structured UTC logging
  * CORS from allow-listed origins
  * the v1 API router mounted at the configured prefix
  * a root info endpoint

Phase 1: foundation only. No database connection, no broker/exchange, no live
execution. `ENABLE_LIVE_EXECUTION` is False by default.
"""

from __future__ import annotations

from fastapi import FastAPI

from app.api.v1.router import api_router
from app.core.config import get_settings
from app.core.logging import get_logger, setup_logging
from app.core.version import APP_VERSION, PHASE
from app.middleware.cors import setup_cors


def create_app() -> FastAPI:
    settings = get_settings()
    setup_logging(level=settings.app_log_level)
    log = get_logger("app.main")

    app = FastAPI(
        title=settings.app_name,
        version=APP_VERSION,
        description=(
            "Premium institutional trading intelligence terminal. "
            "Phase 1 foundation — demo / paper trading only."
        ),
    )

    setup_cors(app, settings)
    app.include_router(api_router, prefix=settings.api_prefix)

    @app.get("/", include_in_schema=False)
    async def root() -> dict:
        return {
            "app": settings.app_name,
            "version": APP_VERSION,
            "phase": PHASE,
            "environment": settings.app_env,
            "execution_mode": settings.execution_mode,
            "docs": "/docs",
            "health": f"{settings.api_prefix}/health",
        }

    log.info(
        "application starting | env=%s | execution_mode=%s | db_configured=%s",
        settings.app_env,
        settings.execution_mode,
        settings.database_configured,
    )
    return app


app = create_app()
