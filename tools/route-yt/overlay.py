import json,math,numpy as np,sys
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
plt.rcParams['font.family']='Noto Sans CJK TC'
from yt import LM,XY,ll,P,L as Ls
d=json.load(open('yt_real_osrm.json'));C=np.array(d['routes'][0]['geometry']['coordinates'])[::-1]  # 竹子湖→新北投
R=np.array([ll(la,lo) for lo,la in C])
seg=np.hypot(*np.diff(R,axis=0).T);s=np.concatenate([[0],np.cumsum(seg)]);Lr=s[-1]
# 重新取樣 5 m，算方向變化找急彎
ss=np.arange(0,Lr,5.);X=np.interp(ss,s,R[:,0]);Y=np.interp(ss,s,R[:,1])
h=np.unwrap(np.arctan2(np.diff(Y),np.diff(X)))
# 30 m 視窗轉角
w=6;turn=np.degrees(np.abs(h[w:]-h[:-w]))
hp=[];i=0
while i<len(turn):
    if turn[i]>100:
        j=i
        while j<len(turn) and turn[j]>60: j+=1
        k=i+int(np.argmax(turn[i:j]));hp.append((ss[k+w//2],turn[k]));i=j+4
    else:i+=1
print('real L %.0f m, sharp turns(>100° in 30m): %d'%(Lr,len(hp)));print([(round(a),round(b)) for a,b in hp])
fig,ax=plt.subplots(figsize=(12,13),dpi=100)
ax.plot(R[:,0],R[:,1],'-',color='#d32f2f',lw=3,label='真實道路（OSRM／OpenStreetMap，%.2f km）'%(Lr/1000))
ax.plot(P[:,0],P[:,1],'--',color='#1565c0',lw=2,alpha=.8,label='目前示意路線（%.2f km）'%(Ls/1000))
for a,b in hp:
    k=int(a/5);ax.plot(X[k],Y[k],'o',ms=13,mfc='none',mec='#d32f2f',mew=2)
for k,nm,la,lo,hh in LM:
    x,y=XY[k];ax.plot(x,y,'s',ms=8,mfc='w',mec='k');ax.annotate(nm,(x,y),textcoords='offset points',xytext=(8,4),fontsize=9.5,bbox=dict(fc='w',ec='#999',alpha=.85,boxstyle='round,pad=.15'))
# 路名標示（依 step 距離，反向）
steps=[];acc=0
for lg in d['routes'][0]['legs']:
    for st in lg['steps']:
        steps.append((acc,acc+st['distance'],st['name']));acc+=st['distance']
tot=acc;shown=set()
for a,b,nm in steps:
    if not nm or nm in shown: continue
    shown.add(nm);m=tot-(a+b)/2;k=min(len(X)-1,int(m/5))
    ax.annotate(nm,(X[k],Y[k]),textcoords='offset points',xytext=(-70,-6),fontsize=10.5,color='#b71c1c',fontweight='bold')
ax.set_aspect('equal');ax.grid(alpha=.3);ax.legend(loc='lower right',fontsize=11)
ax.set_title('陽投公路：真實道路 vs 目前示意路線（紅圈＝真實急彎，30 m 內轉超過 100°）',fontsize=14,fontweight='bold')
ax.set_xlabel('東向 (m)');ax.set_ylabel('北向 (m)')
fig.savefig(sys.argv[1]);print('ok')
