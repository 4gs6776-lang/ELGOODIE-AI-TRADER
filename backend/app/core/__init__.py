"""Application core: configuration, logging, and version metadata."""

from app.core.config import Settings, get_settings
from app.core.version import APP_VERSION, PHASE

__all__ = ["Settings", "get_settings", "APP_VERSION", "PHASE"]
