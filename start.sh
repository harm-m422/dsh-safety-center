#!/usr/bin/env bash
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
HOME_DIR="${DSH_HOME:-$HOME/.dsh}"
PORT="${SAFETY_PORT:-8766}"
if [ -z "${NODE_EXTRA_CA_CERTS:-}" ] && [ -f "$HOME_DIR/kaspersky-ca.pem" ]; then
  export NODE_EXTRA_CA_CERTS="$HOME_DIR/kaspersky-ca.pem"
fi
ARGS=(--home "$HOME_DIR" --port "$PORT")
if [ -n "${DSH_PROFILE:-}" ]; then ARGS+=(--profile "$DSH_PROFILE"); fi
exec node "$HERE/adapters/server.mjs" "${ARGS[@]}"
