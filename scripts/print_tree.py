#!/usr/bin/env python3
"""Print the ELGOODIE-AI-TRADER project tree, excluding build artifacts.

Usage: python scripts/print_tree.py [root]
"""

from __future__ import annotations

import os
import sys
from pathlib import Path

SKIP_DIRS = {".git", "node_modules", "dist", ".vite", "__pycache__", ".venv", ".pytest_cache", ".mypy_cache", ".ruff_cache", "htmlcov"}


def walk(root: Path, prefix: str = "") -> list[str]:
    lines: list[str] = []
    try:
        entries = sorted(root.iterdir(), key=lambda p: (not p.is_dir(), p.name.lower()))
    except PermissionError:
        return lines
    entries = [e for e in entries if e.name not in SKIP_DIRS]
    for i, entry in enumerate(entries):
        last = i == len(entries) - 1
        connector = "└── " if last else "├── "
        lines.append(f"{prefix}{connector}{entry.name}/" if entry.is_dir() else f"{prefix}{connector}{entry.name}")
        if entry.is_dir():
            extension = "    " if last else "│   "
            lines.extend(walk(entry, prefix + extension))
    return lines


def main() -> int:
    root = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else Path(__file__).resolve().parents[1]
    print(root.name + "/")
    for line in walk(root):
        print(line)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
