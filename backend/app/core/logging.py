"""Structured logging setup.

Configures stdlib logging with UTC ISO-8601 timestamps and a consistent
single-line format. UTC is enforced in the formatter regardless of host TZ so
that log times align with the UTC timestamps serialized in API responses.

Usage:
    from app.core.logging import setup_logging, get_logger
    setup_logging()
    log = get_logger(__name__)
    log.info("health check ok")
"""

from __future__ import annotations

import logging
from datetime import datetime, timezone

_FORMAT = "%(asctime)s | %(levelname)-8s | %(name)s | %(message)s"


class _UTCFormatter(logging.Formatter):
    """Formatter that always renders timestamps in UTC."""

    def formatTime(self, record: logging.LogRecord, datefmt: str | None = None) -> str:
        dt = datetime.fromtimestamp(record.created, tz=timezone.utc)
        return dt.isoformat(timespec="seconds")


def setup_logging(level: str = "INFO") -> None:
    """Configure root logging once."""
    root = logging.getLogger()
    if getattr(setup_logging, "_done", False):
        return
    handler = logging.StreamHandler()
    handler.setFormatter(_UTCFormatter(_FORMAT))
    root.addHandler(handler)
    root.setLevel(level.upper())
    setup_logging._done = True  # type: ignore[attr-defined]


def get_logger(name: str) -> logging.Logger:
    """Return a module logger."""
    return logging.getLogger(name)
