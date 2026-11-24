#!/usr/bin/env bash
# Scan the repository for accidentally committed secrets / credentials.
# Excludes build artifacts. Reports findings and exits non-zero on a hit.
#
# Usage: bash scripts/secrets_scan.sh [root]

set -euo pipefail

ROOT="${1:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"

# Patterns that indicate a real (non-placeholder) secret value.
PATTERNS=(
  'SUPABASE_SERVICE_ROLE_KEY=[A-Za-z0-9._-]{20,}'
  'DATABASE_(APP|MIGRATION|AUDIT)_URL=postgres(ql)?://[^[:space:]]+@'
  '-----BEGIN [A-Z ]*PRIVATE KEY-----'
  '(api_key|apikey|secret|password|token)=[\"'\'']?[A-Za-z0-9/_+=-]{16,}'
)

EXCLUDES=(
  --exclude-dir=node_modules
  --exclude-dir=dist
  --exclude-dir=.vite
  --exclude-dir=__pycache__
  --exclude-dir=.git
  --exclude-dir=.venv
  --exclude=.env.example
  --exclude=secrets_scan.sh
)

echo "Scanning ${ROOT} for secrets..."
hits=0
for pat in "${PATTERNS[@]}"; do
  # shellcheck disable=SC2086
  found=$(grep -rInE "${pat}" ${EXCLUDES[*]} "${ROOT}" 2>/dev/null || true)
  if [ -n "${found}" ]; then
    echo "POTENTIAL SECRET (${pat}):"
    echo "${found}"
    hits=$((hits + 1))
  fi
done

# Also flag any committed .env files (other than .env.example).
env_files=$(find "${ROOT}" -type f \( -name ".env" -o -name ".env.*" \) \
  -not -name ".env.example" \
  -not -path "*/node_modules/*" -not -path "*/.git/*" 2>/dev/null || true)
if [ -n "${env_files}" ]; then
  echo "COMMITTED .env FILE(S) FOUND:"
  echo "${env_files}"
  hits=$((hits + 1))
fi

if [ "${hits}" -eq 0 ]; then
  echo "OK: no secrets or committed .env files detected."
  exit 0
else
  echo "FAIL: ${hits} potential issue(s) detected."
  exit 1
fi
