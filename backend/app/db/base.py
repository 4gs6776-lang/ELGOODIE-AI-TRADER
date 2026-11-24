"""Pluggable database connection interface.

Phase 1 deliberately does NOT import a database driver and does NOT connect to
Supabase. This module defines a minimal backend protocol and a default
"unconfigured" backend so the rest of the application (and the health endpoint)
can depend on a stable interface without any live connection.

When a later phase wires up the dedicated Supabase project, a concrete backend
(e.g. asyncpg-based) implementing `DatabaseBackend` is registered here. The
application role used for routine work is the least-privilege APP role — never a
PostgreSQL superuser. Migration and audit roles are kept separate (see
`core/config.py`).
"""

from __future__ import annotations

from typing import Any, Dict, Protocol, runtime_checkable


@runtime_checkable
class DatabaseBackend(Protocol):
    """Minimal contract for a database backend."""

    async def ping(self) -> Dict[str, Any]:
        """Return a health snapshot: configured, connected, provider, latency_ms.

        Implementations MUST be honest: `connected` is True only after a real
        round-trip succeeds. No fabricated success.
        """
        ...


class UnconfiguredDatabase:
    """Default backend used when no DATABASE_APP_URL is provided.

    Reports honestly that no database is configured. Performs no network IO.
    """

    @property
    def provider(self) -> str:
        return "none"

    async def ping(self) -> Dict[str, Any]:
        return {
            "configured": False,
            "connected": False,
            "provider": self.provider,
            "latency_ms": None,
            "note": "No DATABASE_APP_URL configured. Phase 1 does not connect to a database.",
        }


_backend: DatabaseBackend = UnconfiguredDatabase()


def get_database() -> DatabaseBackend:
    """Return the active database backend singleton.

    In Phase 1 this is always the unconfigured backend. A later phase may call
    `configure_database(...)` to swap in a real driver implementation.
    """
    return _backend


def configure_database(backend: DatabaseBackend) -> None:
    """Register a concrete database backend (used by future phases only)."""
    global _backend
    _backend = backend
