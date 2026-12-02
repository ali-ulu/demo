#!/bin/sh
# Serve this folder over HTTP. Usage: ./tools/serve.sh [port]
cd "$(dirname "$0")/.." || exit 1
exec python3 -m http.server "${1:-12000}"
