#!/bin/bash
# Launcher Chrome headless CDP untuk Dead Tech Arcade.
# WebGL di sandbox ini hanya diizinkan untuk domain di policy file (example.com).
# --host-resolver-rules memetakan example.com -> 127.0.0.1 supaya game yang
# diserve python http.server di :8123 punya origin example.com (diizinkan WebGL).
# Pakai: bash launch-chrome.sh   (lalu di shell lain: node capture.mjs ...)
# Hentikan: kill $(cat /tmp/dta-chrome.pid)
set -u
POLICY="$HOME/workspace/.tmp/webgl-policy-all.txt"
SHA="$(sha256sum "$POLICY" | cut -d' ' -f1)"
PROFILE="$HOME/workspace/.tmp/chrome-profile-dta"
rm -rf "$PROFILE"
mkdir -p "$PROFILE"
nohup /opt/meta-chromium/chrome --headless=new --no-sandbox --disable-dev-shm-usage \
  --disable-gpu-sandbox --enable-unsafe-swiftshader --use-gl=angle --use-angle=swiftshader \
  --disable-features=LocalNetworkAccessChecks \
  --remote-debugging-port=9222 --remote-allow-origins='*' \
  --allow-file-access-from-files \
  --host-resolver-rules="MAP example.com 127.0.0.1" \
  --hatch-webgl-allowed-domains-file="$POLICY" \
  --hatch-webgl-allowed-domains-sha256="$SHA" \
  --user-data-dir="$PROFILE" --window-size=1280,800 about:blank \
  >/tmp/dta-chrome.log 2>&1 &
echo $! > /tmp/dta-chrome.pid
for i in $(seq 1 30); do
  curl -s http://127.0.0.1:9222/json/version >/dev/null 2>&1 && { echo "CDP UP pid $(cat /tmp/dta-chrome.pid)"; exit 0; }
  sleep 0.5
done
echo "CDP GAGAL NAIK"; tail -5 /tmp/dta-chrome.log; exit 1
