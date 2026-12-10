import numpy as np, math, json, sys
# ---- 座標：E,N (公尺，起點為原點)；遊戲座標 x=E, z=-N ----
LAT0,LON0=25.1805,121.5365
def ll(lat,lon): return ((lon-LON0)*111320*math.cos(math.radians(25.19)), (lat-LAT0)*110574)
LM={ # 地標（經緯度）
 'start':(25.1805,121.5365),'saddle':(25.1830,121.5300),'erzi':(25.1800,121.5230),
 'datun':(25.1855,121.5160),'arch':(25.1930,121.5090),'h1end':(25.2030,121.5000),
 'h2end':(25.2120,121.4900),'finish':(25.2160,121.4920)}
LMXY={k:ll(*v) for k,v in LM.items()}

def fillet_path(V,R):
    """V: list of (E,N); R: radius for interior vertices (len(V)-2). returns list of segments (type,params) as fine curvature samples"""
    V=[np.array(v,float) for v in V]
    n=len(V)
    dirs=[];lens=[]
    for k in range(n-1):
        d=V[k+1]-V[k];lens.append(np.hypot(*d));dirs.append(math.atan2(d[1],d[0]))
    turns=[];tl=[]
    for k in range(1,n-1):
        dl=dirs[k]-dirs[k-1]
        while dl>math.pi: dl-=2*math.pi
        while dl<-math.pi: dl+=2*math.pi
        turns.append(dl);tl.append(R[k-1]*math.tan(abs(dl)/2))
    # check
    bad=[]
    for k in range(n-1):
        a=tl[k-1] if k>=1 else 0; b=tl[k] if k<n-2 else 0
        if a+b>lens[k]+1e-6: bad.append((k,round(lens[k]),round(a+b)))
    # build curvature profile (s, kappa) piecewise: straight/arc
    elems=[]  # (length, kappa)
    for k in range(n-1):
        a=tl[k-1] if k>=1 else 0; b=tl[k] if k<n-2 else 0
        elems.append((lens[k]-a-b,0.0))
        if k<n-2:
            dl=turns[k]; elems.append((abs(dl)*R[k], math.copysign(1.0/R[k],dl)))
    return dirs[0],elems,turns,bad,tl

def kappa_fine(elems,h=0.25):
    ks=[]
    for L,k in elems:
        m=max(1,int(round(L/h)))
        ks+= [k]*m
    return np.array(ks)

def integrate(K,th0,DS=2.0):
    x=y=0.0;th=th0;P=[];TH=[]
    for k in K:
        P.append((x,y));TH.append(th)
        x+=math.cos(th)*DS;y+=math.sin(th)*DS;th+=k*DS
    return np.array(P),np.array(TH)
