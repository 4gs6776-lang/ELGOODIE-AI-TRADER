"""Application configuration.

Centralized, validated settings loaded from environment variables and an
optional `.env` file at the project root. The settings object is the single
source of truth for runtime configuration.

Phase 1 security posture enforced here:
  * `ENABLE_LIVE_EXECUTION` defaults to False (demo / paper trading only).
  * Three database roles are declared (APP / MIGRATION / AUDIT). The application
    uses only the APP role for routine work and never a PostgreSQL superuser.
  * Database URLs are optional and, when absent, the application starts WITHOUT
    attempting any database connection. Filling them in does NOT trigger a
    connection or migration in Phase 1.
  * All timestamps are UTC (`APP_TIMEZONE` is documented; serialization uses UTC).
"""

from __future__ import annotations

from functools import lru_cache
from pathlib import Path
from typing import List

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

# backend/app/core/config.py -> parents[3] is the monorepo root (ELGOODIE-AI-TRADER).
_PROJECT_ROOT = Path(__file__).resolve().parents[3]
_ENV_FILE = _PROJECT_ROOT / ".env"


class Settings(BaseSettings):
    """Strongly-typed application settings."""

    model_config = SettingsConfigDict(
        env_file=str(_ENV_FILE),
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",  # ignore VITE_* and unrelated env vars
    )

    # ---- Application ----
    app_name: str = Field(default="ELGOODIE AI TRADER")
    app_env: str = Field(default="development")
    app_log_level: str = Field(default="INFO")
    app_timezone: str = Field(default="UTC")

    # ---- Hard execution safeguard (demo / paper trading only) ----
    enable_live_execution: bool = Field(default=False)

    # ---- API server ----
    api_host: str = Field(default="0.0.0.0")
    api_port: int = Field(default=8000)
    api_prefix: str = Field(default="/api/v1")
    cors_allowed_origins: str = Field(default="http://localhost:5173,http://127.0.0.1:5173")

    # ---- Database roles (dedicated Supabase project; NOT G-MedHub) ----
    # All optional. Absent = no connection attempted in Phase 1.
    database_app_url: str = Field(default="")
    database_migration_url: str = Field(default="")
    database_audit_url: str = Field(default="")
    supabase_project_ref: str = Field(default="")
    supabase_service_role_key: str = Field(default="", repr=False)

    # ---- Financial representation ----
    financial_decimal_precision: int = Field(default=18)

    # ---- Convenience properties ----
    @property
    def cors_origins(self) -> List[str]:
        """CORS origins parsed from the comma-separated env value."""
        return [o.strip() for o in self.cors_allowed_origins.split(",") if o.strip()]

    @property
    def database_configured(self) -> bool:
        """True only when a routine application DB URL is provided.

        Note: in Phase 1 this being True does NOT cause a connection — it only
        signals that a URL is present. The application still does not connect.
        """
        return bool(self.database_app_url)

    @property
    def execution_mode(self) -> str:
        """Human-readable execution mode."""
        return "live" if self.enable_live_execution else "demo"


@lru_cache
def get_settings() -> Settings:
    """Return a cached Settings instance (override in tests by clearing cache)."""
    return Settings()
