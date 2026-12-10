#!/usr/bin/env python3
"""打包：src/index.html 裡的 <!--@include 路徑--> 和 JS 檔裡的 //@include 路徑（整行）
換成該檔內容，輸出單一 index.html（純文字貼上，不壓縮、不改寫）。
用法：python3 build.py [--check]   --check＝只比對，不寫檔"""
import hashlib,os,re,sys
ROOT=os.path.dirname(os.path.abspath(__file__))
PAT=re.compile(r'^\s*(?:<!--@include (\S+)-->|//@include (\S+))\s*$')
def expand(rel,depth=0):
    assert depth<5,'include 太多層：'+rel
    out=[]
    with open(os.path.join(ROOT,rel),encoding='utf-8',newline='') as f:
        for line in f:
            m=PAT.match(line.rstrip('\n'))
            out.append(expand(m.group(1) or m.group(2),depth+1) if m else line)
    return ''.join(out)
html=expand('src/index.html').encode('utf-8')
dst=os.path.join(ROOT,'index.html')
old=open(dst,'rb').read() if os.path.exists(dst) else b''
h=hashlib.sha256(html).hexdigest()
print('bytes',len(html),'sha256',h[:16],'(跟現有 index.html 相同)' if html==old else '(有變更)')
if '--check' not in sys.argv and html!=old:
    open(dst,'wb').write(html); print('已寫入 index.html')
