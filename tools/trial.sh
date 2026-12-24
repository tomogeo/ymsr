#!/bin/bash
# v14.2d：從 index.html 產生「試作版」：全部關卡、車子都打開（不寫進存檔），片頭加「試作・全解鎖」
# 用法：python3 build.py && bash tools/trial.sh  → 輸出 /home/claude/pub/trial.html（發到試作 artifact 用）
set -e
cd "$(dirname "$0")/.."
mkdir -p /home/claude/pub
python3 - <<'PY'
s=open('index.html',encoding='utf-8').read()
a='var UNLOCK_ALL=false;'
assert s.count(a)==1, 'UNLOCK_ALL 找不到'
s=s.replace(a,'var UNLOCK_ALL=true;')
import re
n=len(re.findall(r'VER 1[0-9.]+[a-z]?<',s));assert n>=1,'VER 找不到'
s=re.sub(r'(VER 1[0-9.]+[a-z]?)<',r'\1 試作・全解鎖<',s)
open('/home/claude/pub/trial.html','w',encoding='utf-8').write(s)
print('已寫入 /home/claude/pub/trial.html')
PY
sha256sum /home/claude/pub/trial.html | cut -c1-16
