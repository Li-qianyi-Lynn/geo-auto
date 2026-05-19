#!/bin/bash
# GEO Dashboard — start all services in separate Terminal tabs

DIR="$(cd "$(dirname "$0")" && pwd)"

osascript \
  -e 'tell application "Terminal"' \
  -e '  activate' \
  -e "  do script \"echo '── Backend ──' && cd '$DIR/backend' && uvicorn main:app --reload --port 8000\"" \
  -e "  do script \"echo '── Frontend ──' && cd '$DIR/frontend' && npm run dev\"" \
  -e "  do script \"echo '── Gego ──' && /Users/lynnli/Desktop/gego/gego api --port 8989\"" \
  -e 'end tell'

echo "✓ Opening 3 Terminal tabs:"
echo "  Backend  → http://localhost:8000"
echo "  Frontend → http://localhost:3000"
echo "  Gego     → http://localhost:8989"
