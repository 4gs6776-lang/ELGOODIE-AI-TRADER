"""FastAPI dependency providers.

Phase 1 exposes a settings dependency. Future phases add auth, request-id,
rate-limiting and the demo-execution guard here.
"""

from __future__ import annotations

from typing import Iterator

from app.core.config import Settings, get_settings


def get_app_settings() -> Iterator[Settings]:
    """Yield the cached Settings instance.

    Tests can override this dependency to inject alternative settings.
    """
    yield get_settings()
