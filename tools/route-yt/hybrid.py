# v15：陽投公路混合路線＝新北投→泉源路→東昇路（OSRM 真實）＋東昇路頂（風尾）→頂湖→竹子湖（示意）
import sys,os,math,json,numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','route-bl'))
import gen as G
LAT0,LON0=25.1700,121.5385
def ll(lat,lon): return np.array(((lon-LON0)*111320*math.cos(math.radians(25.16)),(lat-LAT0)*110574))
d=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'yt_real_osrm.json')))
C=np.array(d['routes'][0]['geometry']['coordinates']);R=np.array([ll(la,lo) for lo,la in C])  # 新北投→竹子湖
s=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(R,axis=0).T))])
SFARM_=2600
CUT=5430.0   # 東昇路頂（風尾）里程（OSRM steps：1192+346+422+534+718+2218）；v15 老師選整條照真實（含雷隱橋、猴崁產業道路）
REAL=R[::-1].copy()  # 竹子湖→新北投
FWXY=np.array([np.interp(CUT,s,R[:,0]),np.interp(CUT,s,R[:,1])])
ZZ=REAL[0];DH=ll(25.1688,121.5318);FW=FWXY
PP=REAL.copy()
# 去掉 OSRM 路口的折返尖刺：某點前後方向夾角 > 150° 就刪掉，重複到沒有
nspk=0
while True:
    v1=PP[1:-1]-PP[:-2];v2=PP[2:]-PP[1:-1]
    c=(v1*v2).sum(1)/np.maximum(np.hypot(*v1.T)*np.hypot(*v2.T),1e-9)
    bad=np.where(c<math.cos(math.radians(150)))[0]
    if not len(bad): break
    PP=np.delete(PP,bad[0]+1,axis=0);nspk+=1
print('spikes removed',nspk)
# 合併成密點，2 m 重取樣
ss=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(PP,axis=0).T))])
keep=np.concatenate([[True],np.diff(ss)>1e-6]);PP=PP[keep];ss=ss[keep]
Lt=ss[-1];S2=np.arange(0,Lt,2.0);X=np.interp(S2,ss,PP[:,0]);Y=np.interp(S2,ss,PP[:,1])
def tri(a,hw):
    w=np.concatenate([np.arange(1,hw+1),[hw+1],np.arange(hw,0,-1)]).astype(float);w/=w.sum()
    return np.convolve(np.concatenate([np.full(hw,a[0]),a,np.full(hw,a[-1])]),w,'valid')
def resamp(X,Y,step=2.0):
    q=np.concatenate([[0],np.cumsum(np.hypot(np.diff(X),np.diff(Y)))]);t=np.arange(0,q[-1],step);return np.interp(t,q,X),np.interp(t,q,Y)
def curv(X,Y):
    h=np.unwrap(np.arctan2(np.diff(Y),np.diff(X)));return h,np.diff(h)/2.0
# 位置平滑：每輪 6 m 三角窗、重取樣，直到最小半徑 >= 17 m（去掉 OSRM 路口的折返尖刺）
for it in range(int(os.environ.get('XYIT','0'))):
    h,Kc=curv(X,Y)
    if np.abs(Kc).max()<1/17.: break
    X,Y=tri(X,3),tri(Y,3);X,Y=resamp(X,Y)
print('xy smooth iters',os.environ.get('XYIT'))
h,K=curv(X,Y);hs=h
# v15a.1：OSRM 折線的小抖動會變成整條都在轉彎（智慧油門一直限速在 80 km/h）→ 航向依路段平滑：農路段輕、其他路段重
HWF=int(os.environ.get('HWF','6'));HWR=int(os.environ.get('HWR','12'))
hsm=np.empty_like(h);sidx=np.arange(len(h))*2
hf=tri(h,HWF);hr=tri(h,HWR);wb=np.clip((sidx-(SFARM_-150))/300.,0,1)
hsm=hf*(1-wb)+hr*wb
K=np.diff(hsm)/2.0;hs=hsm
RFARM=float(os.environ.get('RFARM','10'));SFARM=SFARM_   # 農路段（竹子湖→雷隱橋）可以比較急
Rlim=np.where(np.arange(len(K))*2<SFARM,RFARM,16.0)
for it2 in range(800):   # 只在超過半徑限制的地方附近做三角窗平滑（窗內總轉角不變）
    over=np.abs(K)>1/Rlim
    if not over.any(): break
    for i0 in np.where(over)[0][::3]:
        a0=max(0,i0-4);b0=min(len(K),i0+5);seg=K[a0:b0].copy();tot=seg.sum()
        sm=tri(seg,2);sm+= (tot-sm.sum())/len(sm);K[a0:b0]=sm
print('K smooth iters',it2)
# 漂移修正：每 300 m 一段，依序把該段弦方向轉到跟真實路一樣（加在 K 上，平滑分配），修正累積偏移
X0,Y0=X[:len(K)+1],Y[:len(K)+1]
for rnd in range(int(os.environ.get('DRC','0'))):
    SEGN=150
    for a0 in range(0,len(K),SEGN):
        b0=min(len(K),a0+SEGN)
        if b0-a0<20: break
        Pc,_=G.integrate(K,hs[0],2.0)
        tr=math.atan2(Y0[b0]-Y0[a0],X0[b0]-X0[a0]) if b0<len(X0) else None
        if tr is None or b0>=len(Pc): continue
        tg=math.atan2(Pc[b0,1]-Pc[a0,1],Pc[b0,0]-Pc[a0,0]);dd=(tr-tg+math.pi)%(2*math.pi)-math.pi
        w=np.sin(np.linspace(0,math.pi,b0-a0));w/=w.sum()
        K[a0:b0]+=dd*2*w/2.0
P,_=G.integrate(K,hs[0],2.0);N=len(K);L=(N-1)*2
drift=np.hypot(P[-1,0]-Y[-1]*0-X[-1],P[-1,1]-Y[-1]);
LMK=[('start','竹子湖',ZZ,620),('fengwei','風尾（東昇路頂）',FW,480),
     ('shibafen','十八份（約略）',None,400),('sulfur','硫磺谷',ll(25.1415,121.5126),195),('finish','新北投',ll(25.1372,121.5040),55)]
M={}
for key,nm,xy,hh in LMK:
    if xy is None: continue
    dd=np.hypot(X[:N]-xy[0],Y[:N]-xy[1]);i=int(dd.argmin());M[key]=i*2   # 用真實路（平滑後）找里程
M['leiyin']=max(0,M['fengwei']-200)
M['shibafen']=int((M['fengwei']+M['sulfur'])/2/2)*2
sk=[M[k] for k,*_ in LMK];hk=[h_ for *_,h_ in LMK]
order=np.argsort(sk);sk=np.array(sk)[order];hk=np.array(hk)[order];sk[-1]=max(sk[-1],L-100)
e=np.interp(np.arange(N)*2.,sk,hk);E=tri(e,40)
r=1/np.maximum(np.abs(K),1e-9)
hp=[];i=0
while i<N:
    if r[i]<30:
        j=i
        while j<N and r[j]<50: j+=1
        a=abs(K[max(0,i-15):j+15].sum())*2*180/math.pi
        if a>110: hp.append([i*2,j*2,round(a)])
        i=j
    else:i+=1
np.savez('yt_hybrid.npz',K=K,E=E,P=P,TH0=hs[0],X=X,Y=Y)
PG=P;P=np.array([X[:N],Y[:N]]).T   # 畫圖用真實路形；遊戲用 PG（積分 K）
json.dump(dict(L=L,M=M,HP=hp),open('yt_hybrid.json','w'),ensure_ascii=False)
print('L %.0f N %d drift-to-real-end %.1f m  Rmin %.1f  hairpins %d  maxgrade %.1f%%'%(L,N,np.hypot(P[-1,0]-X[-1],P[-1,1]-Y[-1]),r.min(),len(hp),np.abs(np.diff(E)).max()/2*100))
print(M);print(hp)
