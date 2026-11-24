"""Health and system response schemas."""

from __future__ import annotations

from typing import Any, Dict

from pydantic import BaseModel, Field


class ExecutionStatus(BaseModel):
    live_execution_enabled: bool = Field(..., description="Hard safeguard flag.")
    mode: str = Field(..., description="'demo' or 'live'.")


class HealthResponse(BaseModel):
    status: str = Field(..., description="'ok' or 'degraded'.")
    app: str
    version: str
    phase: str
    timestamp: str = Field(..., description="UTC ISO-8601 timestamp.")
    execution: ExecutionStatus
    database: Dict[str, Any]
