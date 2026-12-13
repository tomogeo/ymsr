"""陽投公路（第四章）路線輸出：python3 tools/route-yt/export.py → 重寫 assets/route-yt.js。
先在本資料夾跑 hybrid.py（讀 yt_real_osrm.json）產生 yt_hybrid.npz／yt_hybrid.json（真實道路路形；舊的示意路線 yt.py 作廢）。
格式同 route-bl.js：var YT={N,TH0,K,E10,M,HP}。"""
import base64,json,os,math,numpy as np
D=os.path.dirname(os.path.abspath(__file__))
d=np.load(os.path.join(D,'yt_hybrid.npz'));K=d['K'];E=d['E'];th0=float(d['TH0'])
st=json.load(open(os.path.join(D,'yt_hybrid.json')))
Ls=len(K)*2
KG=np.round(-K*1e5).astype(np.int16)   # 遊戲座標：右轉為正
E10=np.round(np.interp(np.arange(0,Ls+30,10.0),np.arange(len(E))*2.0,E)*10).astype(np.int16)
def b64(a): return base64.b64encode(a.astype('<i2').tobytes()).decode()
# 髮夾彎（同 route-bl/export.py 的 arcs 判斷：|k|>1/50 連續區間、轉角>=95°）
arcs=[];inarc=False
for i,k in enumerate(K):
    if abs(k)>1/50:
        if not inarc: st0=i;inarc=True;acc=0
        acc+=k*2
    else:
        if inarc:
            seg=K[st0:i];ar=1/max(abs(seg));arcs.append((int(st0*2),int(i*2),round(math.degrees(acc)),round(ar,1)));inarc=False
hp=[a for a in arcs if abs(a[2])>=95]
print('hairpins(arcs)',hp)
HPJ=[[a[0],a[1]] for a in hp]   # 髮夾彎用 arcs 規則（同巴拉卡 export.py）
mk={k:int(st['M'][k]) for k in ['start','leiyin','fengwei','shibafen','sulfur','finish']}
js='var YT={N:%d,TH0:%.12f,K:\'%s\',E10:\'%s\',M:%s,HP:%s};\n'%(len(KG),-th0,b64(KG),b64(E10),json.dumps(mk),json.dumps(HPJ))
open(os.path.join(D,'..','..','assets','route-yt.js'),'w').write(js)
print('N',len(KG),'L',Ls,'E10',len(E10),'bytes',len(js))
