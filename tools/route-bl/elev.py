from eval import *
def elevation(Ls,sk,hk,smooth=100.0):
    s=np.arange(0,Ls+1,2.0)
    e=np.interp(s,sk,hk)
    hw=int(smooth/2);w=np.concatenate([np.arange(1,hw+1),[hw+1],np.arange(hw,0,-1)]).astype(float);w/=w.sum()
    ep=np.concatenate([np.full(hw,e[0]),e,np.full(hw,e[-1])]);return s,np.convolve(ep,w,'valid')
