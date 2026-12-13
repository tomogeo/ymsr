# v15 第四章 陽投公路（竹子湖→新北投）路線產生器：地標照經緯度，彎道示意（沿用 route-bl 的 fillet/積分）
import sys,os,math,json,numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','route-bl'))
import gen as G
LAT0,LON0=25.1700,121.5385
def ll(lat,lon): return ((lon-LON0)*111320*math.cos(math.radians(25.16)),(lat-LAT0)*110574)
# 名稱, 緯度, 經度, 海拔(m)
LM=[('start','竹子湖（湖田橋）',25.1700,121.5385,620),
    ('dinghu','頂湖',25.1688,121.5318,585),
    ('fengwei','風尾（東昇路）',25.1648,121.5262,520),
    ('shibafen','十八份',25.1582,121.5207,400),
    ('quanyuan','泉源國小／行義橋',25.1522,121.5196,320),
    ('sulfur','硫磺谷（彌陀寺）',25.1437,121.5132,195),
    ('villa','泉源別墅／新民中學',25.1402,121.5082,120),
    ('finish','終點：新北投溫泉街',25.1372,121.5040,55)]
XY={k:np.array(ll(a,b)) for k,n,a,b,h in LM}
def U(a,b): d=b-a;return d/np.hypot(*d)
def NRM(u): return np.array([-u[1],u[0]])
V=[];R=[]
def add(p,r): V.append(np.array(p,float));R.append(r)
def meander(a,b,amp,step,Rm,first_sign=1):
    A,B=XY[a],XY[b];u=U(A,B);n=NRM(u);L=np.hypot(*(B-A));m=max(1,int(L//step));sg=first_sign
    for k in range(1,m+1): add(A+u*k*L/(m+1)+n*amp*sg,Rm);sg=-sg
def switch(a,b,tips,W,Rh,Rl=20,lead=.18):
    A,B=XY[a],XY[b];u=U(A,B);n=NRM(u);L=np.hypot(*(B-A));sg=1
    p0=L*lead;dp=(L*(1-2*lead))/max(1,tips)
    add(A+u*p0+n*(-W),Rl)
    for k in range(tips): add(A+u*(p0+dp*(k+.5))+n*W*sg,Rh);sg=-sg
    add(A+u*(L-p0)+n*W*sg,Rl)
add(XY['start'],0)
meander('start','dinghu',75,200,70);add(XY['dinghu'],90)
meander('dinghu','fengwei',90,200,60,-1);add(XY['fengwei'],70)
switch('fengwei','shibafen',3,230,16);add(XY['shibafen'],80)        # 東昇路下切十八份：3 個髮夾
meander('shibafen','quanyuan',80,180,55);add(XY['quanyuan'],60)
switch('quanyuan','sulfur',3,250,17);add(XY['sulfur'],70)           # 泉源路下硫磺谷：4 個髮夾
meander('sulfur','villa',95,160,55);add(XY['villa'],70)
meander('villa','finish',60,170,60)
u=U(XY['villa'],XY['finish']);add(XY['finish']+u*70,0)
th0,el,turns,bad,tl=G.fillet_path(V,R[1:-1])
if bad: print('BAD legs',bad)
kf=G.kappa_fine(el,.25);hw=32;w=np.concatenate([np.arange(1,hw+1),[hw+1],np.arange(hw,0,-1)]).astype(float);w/=w.sum()
ks=np.convolve(np.concatenate([np.full(hw,kf[0]),kf,np.full(hw,kf[-1])]),w,'valid');n=len(ks)//8;K=ks[:n*8].reshape(n,8).mean(1)
P,TH=G.integrate(K,th0,2.0);N=len(K);L=(N-1)*2
M={};
for k,nm,a,b,h in LM:
    d=np.hypot(P[:,0]-XY[k][0],P[:,1]-XY[k][1]);i=int(d.argmin());M[k]=(i*2,float(d[i]))
sk=[M[k][0] for k,*_ in LM];hk=[h for *_,h in LM];sk[-1]=max(sk[-1],L-140)
s=np.arange(N)*2.;e=np.interp(s,sk,hk);hw=40;w=np.concatenate([np.arange(1,hw+1),[hw+1],np.arange(hw,0,-1)]).astype(float);w/=w.sum()
E=np.convolve(np.concatenate([np.full(hw,e[0]),e,np.full(hw,e[-1])]),w,'valid')
# 髮夾彎：曲率半徑 < 25 m 的連續區間
r=1/np.maximum(np.abs(K),1e-9);HP=[];i=0
while i<N:
    if r[i]<25:
        j=i
        while j<N and r[j]<40: j+=1
        a=abs(K[max(0,i-25):j+25].sum())*2*180/math.pi
        if a>120: HP.append([i*2,j*2])
        i=j
    else: i+=1
json.dump(dict(L=L,M={k:v[0] for k,v in M.items()},err={k:round(v[1]) for k,v in M.items()},HP=HP,rmin=float(r.min()),gmax=float(np.abs(np.diff(E)).max()/2)),open('yt_stats.json','w'),ensure_ascii=False)
np.savez('yt_route.npz',K=K,E=E,P=P,TH0=th0)
print('L=%.0f m  E %.0f->%.0f  hairpins %d  Rmin %.1f  maxgrade %.1f%%'%(L,E[0],E[-1],len(HP),r.min(),np.abs(np.diff(E)).max()/2*100))
print({k:(v[0],round(v[1])) for k,v in M.items()})
