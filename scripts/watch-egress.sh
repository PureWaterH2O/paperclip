#!/usr/bin/env bash
# Samples outbound TCP connections of all paperclip dev processes for N seconds.
set -euo pipefail
DURATION="${1:-180}"
OUT="${2:-/tmp/paperclip-egress.log}"
: > "$OUT"
END=$((SECONDS + DURATION))
while [ $SECONDS -lt $END ]; do
  PIDS=$(pgrep -f "paperclip|dev-runner|tsx src/index.ts" | tr '\n' ',' | sed 's/,$//')
  if [ -n "$PIDS" ]; then
    lsof -i TCP -a -p "$PIDS" -P -n 2>/dev/null | grep ESTABLISHED >> "$OUT" || true
  fi
  sleep 5
done
REMOTE=$(sort -u "$OUT" | awk '{print $9}' | grep -v '127.0.0.1\|\[::1\]' | sort -u || true)
if [ -n "$REMOTE" ]; then echo "$REMOTE"; else echo "(no non-local connections observed)"; fi
echo "--- full log: $OUT"
