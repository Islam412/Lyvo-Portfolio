#!/usr/bin/env sh
# Cross-platform launcher for Linux, macOS and Android (Termux).
# On Windows use start.bat instead (both run the same Node.js script).
set -e

cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] Node.js was not found. Please install Node.js 20+ first."
  exit 1
fi

exec node "$(pwd)/start.mjs" "$@"
