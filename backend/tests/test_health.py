"""Health endpoint tests."""

from __future__ import annotations

from fastapi.testclient import TestClient

from app.main import app


def test_health_ok() -> None:
    client = TestClient(app)
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["app"] == "ELGOODIE AI TRADER"
    assert body["phase"] == "1"
    # Hard safeguard must be off in Phase 1.
    assert body["execution"]["live_execution_enabled"] is False
    assert body["execution"]["mode"] == "demo"
    # Database must be honestly unconfigured in Phase 1.
    assert body["database"]["configured"] is False
    assert body["database"]["connected"] is False


def test_root_info() -> None:
    client = TestClient(app)
    response = client.get("/")
    assert response.status_code == 200
    body = response.json()
    assert body["execution_mode"] == "demo"
    assert body["health"] == "/api/v1/health"


def test_system_info() -> None:
    client = TestClient(app)
    response = client.get("/api/v1/system")
    assert response.status_code == 200
    assert response.json()["execution_mode"] == "demo"
