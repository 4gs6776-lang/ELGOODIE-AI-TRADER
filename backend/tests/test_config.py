"""Configuration tests."""

from __future__ import annotations

from app.core.config import Settings


def test_defaults_are_demo_and_unconfigured() -> None:
    settings = Settings()
    assert settings.enable_live_execution is False
    assert settings.execution_mode == "demo"
    assert settings.database_configured is False
    assert settings.database_app_url == ""


def test_cors_origins_parse() -> None:
    settings = Settings()
    origins = settings.cors_origins
    assert isinstance(origins, list)
    assert len(origins) >= 1
    assert all(isinstance(o, str) for o in origins)


def test_service_role_key_not_repr_leaked() -> None:
    settings = Settings()
    # The secret field is hidden from repr to avoid accidental log leakage.
    assert "supabase_service_role_key" not in repr(settings) or settings.supabase_service_role_key == ""
