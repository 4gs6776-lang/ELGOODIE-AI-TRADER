"""Aggregated API v1 router.

All v1 feature routers are mounted here. Phase 1 includes `health` and `system`
only; module routers are added in later phases.
"""

from __future__ import annotations

from fastapi import APIRouter

from app.api.v1.routers import health, system

api_router = APIRouter()
api_router.include_router(health.router, tags=["health"])
api_router.include_router(system.router, tags=["system"])

__all__ = ["api_router"]
