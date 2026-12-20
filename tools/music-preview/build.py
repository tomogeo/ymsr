#!/usr/bin/env python3
"""打包試聽頁：把 src/game/08-music.js（整個 SND 模組）塞進 template.html，輸出單一 index.html。
甩尾錄音（assets/skid-pcm.js，17 萬字）不包，換成 3 個樣本的假 buffer（試聽頁不播甩尾聲）。
用法：python3 tools/music-preview/build.py"""
import os, re
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
src = open(os.path.join(ROOT, 'src/game/08-music.js'), encoding='utf-8').read()
STUB = "  var SKID_SR = 24000, SKID_MK = 1, SKID_B64 = 'AAAAAAAA';   // 試聽頁：假的空 buffer，不帶甩尾錄音\n"
src, n = re.subn(r'^\s*//@include assets/skid-pcm\.js\s*$', STUB.rstrip('\n'), src, flags=re.M)
assert n == 1, 'skid include 找不到'
assert '</script' not in src
import sys
TPL = sys.argv[1] if len(sys.argv) > 1 else 'template.html'; OUT = sys.argv[2] if len(sys.argv) > 2 else 'index.html'
tpl = open(os.path.join(HERE, TPL), encoding='utf-8').read()
assert tpl.count('/*@@SND@@*/') == 1
out = tpl.replace('/*@@SND@@*/', src)
open(os.path.join(HERE, OUT), 'w', encoding='utf-8').write(out)
print('music-preview/' + OUT, len(out.encode('utf-8')), 'bytes')
