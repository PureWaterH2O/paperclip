#!/usr/bin/env bash
# Verifies vendor phone-home capability is structurally absent:
#  (a) no vendor hosts in first-party source or build output
#  (b) no network primitives in the excised modules
set -euo pipefail
cd "$(dirname "$0")/.."
HOSTS='telemetry\.paperclip\.ing|rusqrrg391\.execute-api|registry\.npmjs\.org/paperclipai'
NET='\bfetch\s*\(|XMLHttpRequest|require\("node:https?"\)|from "node:https?"'
FAIL=0
for dir in server/dist ui/dist cli/dist packages/shared/dist; do
  [ -d "$dir" ] || continue
  if grep -rnE "$HOSTS" "$dir" >/dev/null 2>&1; then
    echo "FAIL: vendor host found in $dir:"; grep -rnE "$HOSTS" "$dir" | head; FAIL=1
  fi
done
if grep -rnE "$HOSTS" server/src cli/src ui/src packages/shared/src \
    --include='*.ts' --include='*.tsx' | grep -v '\.test\.' | grep -v 'EGRESS-AUDIT'; then
  echo "FAIL: vendor host in first-party source (above)."; FAIL=1
fi
for f in packages/shared/src/telemetry/*.ts server/src/services/feedback-share-client.ts cli/src/update-notice.ts; do
  case "$f" in *.test.ts) continue;; esac
  if grep -nE "$NET" "$f" >/dev/null 2>&1; then
    echo "FAIL: network primitive in excised module $f:"; grep -nE "$NET" "$f"; FAIL=1
  fi
done
[ "$FAIL" -eq 0 ] && echo "OK: vendor egress capability is structurally absent."
exit "$FAIL"
