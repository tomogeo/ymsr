"""巴拉卡公路路線產生器（離線）：python3 tools/route-bl/export.py → 重寫 assets/route-bl.js。
地標經緯度→公尺平面（北向 N、東向 E），控制點之間用「直線＋圓弧倒角」的折線（par.py 調參），
髮夾彎＝折線頂點半徑 16–18 m；曲率三角窗平滑 8 m；高度＝地標海拔分段線性＋100 m 平滑（最大坡度 ≤12%）。"""
from elev import *
import base64,struct,json,os
exec(open('par.py').read())
par['tail']=tail;par['keepM']=keepM
V,R,K,P,TH,th0,bad=make(par)
assert not bad
if 'tail' in par:
    K=tail_K(K,TH[par['tail']['i0']],par['tail']);P,TH=integrate(K,th0,2.0)
Ls=len(K)*2;m=lm_s(P)
if 'keepM' in par:
    m={k:(v,0) for k,v in par['keepM'].items()};m['finish']=(Ls-52,0)
hs=[('start',800),('saddle',830),('erzi',800),('datun',790),('arch',700),('h1end',420),('h2end',140),('finish',112)]
sk=[m[k][0] for k,_ in hs]+[Ls];hk=[h for _,h in hs]+[110]
s,e=elevation(Ls,sk,hk)
E10=np.round(np.interp(np.arange(0,Ls+30,10.0),s,e)*10).astype(np.int16)
KG=np.round(-K*1e5).astype(np.int16)   # 遊戲座標：右轉為正
def b64(a): return base64.b64encode(a.astype('<i2').tobytes()).decode()
# hairpin corners
arcs=[];inarc=False
for i,k in enumerate(K):
    if abs(k)>1/50:
        if not inarc: st=i;inarc=True;acc=0
        acc+=k*2
    else:
        if inarc:
            seg=K[st:i];ar=1/max(abs(seg));arcs.append((int(st*2),int(i*2),round(math.degrees(acc)),round(ar,1)));inarc=False
hp=[a for a in arcs if abs(a[2])>=95]
print('hairpins',hp)
mk={k:m[k][0] for k in m}
js='var BL={N:%d,TH0:%.12f,K:\'%s\',E10:\'%s\',M:%s,HP:%s};\n'%(len(KG),-th0,b64(KG),b64(E10),json.dumps(mk),json.dumps([[a[0],a[1]] for a in hp]))
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','assets','route-bl.js'),'w').write(js)
print('N',len(KG),'L',Ls,'E10',len(E10),'bytes',len(js))
