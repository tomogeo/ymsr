"""v17 第五章（qj 擎天崗→平等國小）／第六章（zs 平等國小→故宮）路線產生器。
讀 qz_real_osrm.json（Duet 抓的 OSRM＋SRTM 高度，全長約 17.69 km），在平等國小切成兩條，
做法同 tools/route-yt/hybrid.py：去尖刺 → 2 m 重取樣 → 航向平滑（窄路輕、寬路重）→ 半徑限制 → 積分。
輸出 assets/route-qj.js、assets/route-zs.js：var QJ/ZS={N,TH0,K,E10,W10,M,HP}
  K＝曲率×1e5（右轉正，每 2 m）、E10＝高度×10（每 10 m）、W10＝半寬×100（每 10 m）、M＝地標里程、HP＝髮夾彎區間
用法：cd tools/route-qz && python3 gen.py [plan]   （plan＝另畫俯視圖 qz_plan.png）"""
import sys,os,math,json,base64,numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','route-bl'))
import gen as G
D=os.path.dirname(os.path.abspath(__file__))
LAT0,LON0=25.13,121.56
def ll(lon,lat): return np.array(((lon-LON0)*111320*math.cos(math.radians(25.13)),(lat-LAT0)*110574))
d=json.load(open(os.path.join(D,'qz_real_osrm.json')))
R=np.array([ll(*p) for p in d['routes'][0]['geometry']['coordinates']])
EL=np.array(d['elev'],float)
def tri(a,hw):
    w=np.concatenate([np.arange(1,hw+1),[hw+1],np.arange(hw,0,-1)]).astype(float);w/=w.sum()
    return np.convolve(np.concatenate([np.full(hw,a[0]),a,np.full(hw,a[-1])]),w,'valid')
# 去尖刺
PP=R.copy();n=0
while True:
    v1=PP[1:-1]-PP[:-2];v2=PP[2:]-PP[1:-1]
    c=(v1*v2).sum(1)/np.maximum(np.hypot(*v1.T)*np.hypot(*v2.T),1e-9)
    bad=np.where(c<math.cos(math.radians(150)))[0]
    if not len(bad): break
    PP=np.delete(PP,bad[0]+1,axis=0);n+=1
ss=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(PP,axis=0).T))])
keep=np.concatenate([[True],np.diff(ss)>1e-6]);PP=PP[keep];ss=ss[keep]
LT=ss[-1];print('spikes',n,'total %.0f m'%LT)
def sOf(lon,lat):
    q=ll(lon,lat);return float(ss[np.hypot(*(PP-q).T).argmin()])
SPLIT=sOf(121.576529,25.129688)   # 平等國小（Duet 中間點）
# 地標（名稱、經緯度或全程里程 m；全程里程用路線圖 artifact 的里程）
LMALL={'qtg':0,'lsk':sOf(121.563481,25.165954),'zz':3300,'sat':sOf(121.564779,25.144792),'pjj':7730,'sakura':9600,
       'pd':SPLIT,'h71':sOf(121.570592,25.118765),'xs':sOf(121.573491,25.11932),'hp71':14300,'zsr':15050,'gg':LT}
# 半寬（全程里程 → 半寬 m）：擎天崗管制道路＋菁山路101巷 8 m、菁山路 8 m、平菁街 7 m、71巷 6.5 m、至善路 10 m（比照真實路寬）
def hwAll(s):
    pts=[(0,4.0),(LMALL['pjj']-60,4.0),(LMALL['pjj']+60,3.5),(LMALL['h71']-60,3.5),(LMALL['h71']+60,3.25),(LMALL['zsr']-80,3.25),(LMALL['zsr']+80,5.0),(LT+100,5.0)]
    return np.interp(s,[p[0] for p in pts],[p[1] for p in pts])
TR={'qj':dict(a=0,b=SPLIT,keys=['qtg','lsk','zz','sat','pjj','sakura','pd'],var='QJ'),
    'zs':dict(a=SPLIT,b=LT,keys=['pd','h71','xs','hp71','zsr','gg'],var='ZS')}
def build(tid):
    T=TR[tid];a,b=T['a'],T['b']
    S2=np.arange(a,b,2.0);X=np.interp(S2,ss,PP[:,0]);Y=np.interp(S2,ss,PP[:,1])
    h=np.unwrap(np.arctan2(np.diff(Y),np.diff(X)))
    hwv=hwAll(S2[:-1]);wb=np.clip((hwv-3.5)/1.0,0,1)    # 窄路（≤3.5）輕平滑、寬路重平滑
    hs=tri(h,6)*(1-wb)+tri(h,12)*wb
    K=np.diff(hs)/2.0
    Rlim=np.where(hwAll(S2[:-2])<=3.6,10.0,14.0)
    for it in range(800):
        over=np.abs(K)>1/Rlim
        if not over.any(): break
        for i0 in np.where(over)[0][::3]:
            a0=max(0,i0-4);b0=min(len(K),i0+5);seg=K[a0:b0].copy();tot=seg.sum()
            sm=tri(seg,2);sm+=(tot-sm.sum())/len(sm);K[a0:b0]=sm
    P,_=G.integrate(K,hs[0],2.0);N=len(K);L=(N-1)*2
    sl=np.arange(N)*2.0+a
    E=tri(tri(np.interp(sl,EL[:,0],EL[:,1]),40),40)   # SRTM 每 50 m，平滑掉林冠／邊坡雜訊
    M={k:int(round((min(max(LMALL[k],a),b)-a)/2))*2 for k in T['keys']};M[T['keys'][-1]]=min(M[T['keys'][-1]],L)
    arcs=[];inarc=False
    for i,k in enumerate(K):
        if abs(k)>1/50:
            if not inarc: st0=i;inarc=True;acc=0
            acc+=k*2
        elif inarc:
            arcs.append((st0*2,i*2,round(math.degrees(acc)),round(1/max(abs(K[st0:i])),1)));inarc=False
    hp=[[x[0],x[1]] for x in arcs if abs(x[2])>=95]
    Ls=N*2;KG=np.round(-K*1e5).astype(np.int16)
    s10=np.arange(0,Ls+30,10.0)
    E10=np.round(np.interp(s10,np.arange(N)*2.0,E)*10).astype(np.int16)
    W10=np.round(hwAll(s10+a)*100).astype(np.int16)
    b64=lambda v: base64.b64encode(v.astype('<i2').tobytes()).decode()
    js='var %s={N:%d,TH0:%.12f,K:\'%s\',E10:\'%s\',W10:\'%s\',M:%s,HP:%s};\n'%(T['var'],N,-hs[0],b64(KG),b64(E10),b64(W10),json.dumps(M),json.dumps(hp))
    open(os.path.join(D,'..','..','assets','route-%s.js'%tid),'w').write(js)
    r=1/np.maximum(np.abs(K),1e-9)
    st=dict(L=L,N=N,E0=round(float(E[0])),E1=round(float(E[-1])),Rmin=round(float(r.min()),1),hairpins=len(hp),M=M,HP=hp,
            drift=round(float(np.hypot(P[-1,0]-X[N-1]+X[0]-P[0,0],P[-1,1]-Y[N-1]+Y[0]-P[0,1])),1),maxgrade=round(float(np.abs(np.diff(E)).max()/2*100),1))
    json.dump(st,open(os.path.join(D,'%s_stats.json'%tid),'w'),ensure_ascii=False)
    print(tid,st,'bytes',len(js))
    return P,X,Y,M
OUT={t:build(t) for t in TR}
if len(sys.argv)>1 and sys.argv[1]=='plan':
    import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
    fig,ax=plt.subplots(1,2,figsize=(12,12))
    for k,(tid,(P,X,Y,M)) in enumerate(OUT.items()):
        A=ax[k];A.plot(X,Y,color='#bbb',lw=5,label='real');A.plot(P[:,0]+X[0]-P[0,0],P[:,1]+Y[0]-P[0,1],color='r',lw=1.2,label='game')
        for key,m in M.items():
            i=min(len(P)-1,m//2);A.plot(P[i,0]+X[0]-P[0,0],P[i,1]+Y[0]-P[0,1],'ko');A.annotate(key,(P[i,0]+X[0]-P[0,0],P[i,1]+Y[0]-P[0,1]),fontsize=10)
        A.set_aspect('equal');A.set_title(tid);A.legend()
    plt.savefig(os.path.join(D,'qz_plan.png'),dpi=70)
