from route import *
def make(par,smooth=8.0):
    V,R=build(par);Rin=R[1:-1]
    th0,elems,turns,bad,tl=fillet_path(V,Rin)
    kf=kappa_fine(elems,0.25)
    # smoothing: triangular window half-width smooth m
    if smooth>0:
        hw=int(smooth/0.25);w=np.concatenate([np.arange(1,hw+1),[hw+1],np.arange(hw,0,-1)]).astype(float);w/=w.sum()
        kp=np.concatenate([np.full(hw,kf[0]),kf,np.full(hw,kf[-1])]);ks=np.convolve(kp,w,'valid')
    else: ks=kf
    # to DS=2 m: average 8 samples
    n=len(ks)//8;K=ks[:n*8].reshape(n,8).mean(1)
    P,TH=integrate(K,th0,2.0)
    return V,R,K,P,TH,th0,bad
def lm_s(P):
    out={}
    for k,(x,y) in LMXY.items():
        d=np.hypot(P[:,0]-x,P[:,1]-y);i=int(d.argmin());out[k]=(i*2,round(float(d[i]),1))
    return out
if __name__=='__main__':
    import run1
