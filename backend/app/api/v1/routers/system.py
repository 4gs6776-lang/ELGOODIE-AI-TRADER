"""System / build-info endpoint."""

from __future__ import annotations

from typing import Dict, Any

from fastapi import APIRouter, Depends

from app.api.dependencies import get_app_settings
from app.core.config import Settings
from app.core.version import APP_VERSION, PHASE

router = APIRouter()


@router.get("/system")
async def system_info(settings: Settings = Depends(get_app_settings)) -> Dict[str, Any]:
    return {
        "app": settings.app_name,
        "version": APP_VERSION,
        "phase": PHASE,
        "environment": settings.app_env,
        "execution_mode": settings.execution_mode,
        "api_prefix": settings.api_prefix,
    }
