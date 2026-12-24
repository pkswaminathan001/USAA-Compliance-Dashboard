#!/usr/bin/env bash
set -e
cd "$(dirname "$(readlink -f "$0")")"
if [ ! -d node_modules ]; then
  echo "Installing dependencies..."
  npm install --legacy-peer-deps
fi
if [ ! -d dist ] || [ -z "$(ls -A dist 2>/dev/null)" ]; then
  echo "Building..."
  npx vite build
fi
if command -v electron >/dev/null 2>&1; then
  exec electron .
else
  echo "Electron not found — starting vite preview instead"
  exec npx vite preview --host 127.0.0.1 --port 8551
fi
