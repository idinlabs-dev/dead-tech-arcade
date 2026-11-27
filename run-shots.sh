#!/bin/bash
# Jalankan capture headless untuk Dead Tech Arcade.
# Pakai: bash run-shots.sh
# Chrome dihidupkan via launch-chrome.sh (policy all-origins -> WebGL jalan di file://).
# Setelah capture, Chrome dimatikan lagi via fuser (port 9222).
set -u
DIR="$(cd "$(dirname "$0")" && pwd)"
bash "$DIR/launch-chrome.sh" || exit 1
node "$DIR/capture.mjs" "file://$DIR/index.html" "$DIR/shots"
RC=$?
fuser -k 9222/tcp 2>/dev/null
exit $RC
