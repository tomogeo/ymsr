#!/bin/bash
# 新對話第一件事：bash tools/setup.sh（約 30 秒）
# 沙盒連不到 cdnjs／jsdelivr，所以用 npm 抓同版本函式庫，測試時由 lib.js 攔截 CDN 網址換成本機檔。
set -e
cd "$(dirname "$0")"; mkdir -p .cache; cd .cache
get(){ # get 套件@版本 目錄名
  [ -d "$2" ] && return 0
  f=$(npm pack "$1" -q 2>/dev/null | tail -1); mkdir -p "$2"; tar xzf "$f" -C "$2" --strip-components=1; rm -f "$f"; }
get three@0.128.0 three
get peerjs@1.5.4 peerjs
get mqtt@5.16.1 mqtt
if ! node -e "require('/opt/npm-tools/node_modules/playwright')" 2>/dev/null && ! node -e "require('playwright')" 2>/dev/null; then
  npm i -q --no-save playwright && npx -y playwright install chromium; fi
ls three/build/three.min.js peerjs/dist/peerjs.min.js mqtt/dist/mqtt.min.js >/dev/null && echo "setup OK"
