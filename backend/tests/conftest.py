"""Shared pytest fixtures.

Ensures the `app` package is importable when tests run from `backend/`.
"""

from __future__ import annotations

import os
import sys
from pathlib import Path

# Make `app` importable when running from the backend directory.
_BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(_BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(_BACKEND_DIR))

# Force a clean, demo-only test environment. No real credentials.
os.environ.setdefault("APP_ENV", "test")
os.environ.setdefault("ENABLE_LIVE_EXECUTION", "false")
os.environ.setdefault("DATABASE_APP_URL", "")
