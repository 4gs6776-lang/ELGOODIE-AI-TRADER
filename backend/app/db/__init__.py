"""Database connection interface.

See `base.py` for the backend protocol and the default unconfigured backend.
"""

from app.db.base import DatabaseBackend, UnconfiguredDatabase, configure_database, get_database

__all__ = ["DatabaseBackend", "UnconfiguredDatabase", "get_database", "configure_database"]
