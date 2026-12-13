import json,math,numpy as np,sys
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
from matplotlib.collections import LineCollection
plt.rcParams['font.family']='Noto Sans CJK TC'
from hybrid import ll,R,REAL,P,E,K,N,L,M,hp,CUT,s
# 合併相鄰的急彎片段（間隔 < 40 m 當同一個彎）
_m=[]
for a,b,g in hp:
    if _m and a-_m[-1][1]<40: _m[-1]=[_m[-1][0],b,max(_m[-1][2],g)]
    else: _m.append([a,b,g])
hp=_m
fig=plt.figure(figsize=(13,15),dpi=100);ax=fig.add_axes([.06,.27,.88,.69])
# 沒用到的真實路（雷隱橋→猴崁→竹子湖路）淡灰
pts=np.array([P[:,0],P[:,1]]).T.reshape(-1,1,2);sg=np.concatenate([pts[:-1],pts[1:]],1)
lc=LineCollection(sg,cmap='viridis_r',linewidths=4);lc.set_array(E[:-1]);lc.set_clim(40,640);ax.add_collection(lc)
FA=1300;ax.plot(P[:FA,0],P[:FA,1],'-',color='#795548',lw=11,alpha=.35,zorder=1,solid_capstyle='round',label='農路段（猴崁產業道路，路寬 7 m，急彎照真實）')
cb=fig.colorbar(lc,ax=ax,fraction=.025,pad=.01);cb.set_label('海拔 (m)')
for km in range(1,int(L//1000)+1):
    i=km*500;ax.plot(P[i,0],P[i,1],'o',ms=5,color='k',zorder=4);ax.annotate('%d km'%km,(P[i,0],P[i,1]),textcoords='offset points',xytext=(7,-10),fontsize=8,color='#333')
for n,(a,b,ang) in enumerate(hp):
    i=(a+b)//4;ax.plot(P[i,0],P[i,1],'o',ms=15,mfc='#ff3b30',mec='w',mew=1.5,zorder=6);ax.text(P[i,0],P[i,1],str(n+1),color='w',fontsize=8,ha='center',va='center',fontweight='bold',zorder=7)
# 路上地點
on=[('起點 竹子湖',M['start'],(10,6)),('雷隱橋',M['leiyin'],(12,0)),('風尾（東昇路頂）',M['fengwei'],(12,0)),('十八份',M['shibafen'],(12,-4)),('硫磺谷・彌陀寺',M['sulfur'],(-40,-26)),('終點 新北投',M['finish'],(10,-22))]
for nm,sm,of in on:
    i=min(N-1,sm//2);ax.plot(P[i,0],P[i,1],'s',ms=9,mfc='w',mec='#b71c1c',mew=2,zorder=8)
    ax.annotate(nm+'  %d m'%round(E[i]),(P[i,0],P[i,1]),textcoords='offset points',xytext=of,fontsize=10.5,color='#b71c1c',fontweight='bold',bbox=dict(boxstyle='round,pad=.2',fc='w',ec='#d32f2f',alpha=.92),zorder=9)
# 大景點（路旁）
spots=[('竹子湖海芋田',25.1712,121.5350,'#2e7d32','D',(-95,8)),('竹子湖觀景台',25.1672,121.5397,'#2e7d32','D',(10,-4)),('陽明書屋',25.1618,121.5389,'#5d4037','D',(10,-4)),
       ('龍鳳谷（白煙）',25.1445,121.5190,'#8d6e63','D',(10,-4)),('硫磺谷（白煙）',25.1432,121.5112,'#8d6e63','D',(-110,6)),('地熱谷',25.1376,121.5115,'#e65100','D',(10,-4)),
       ('北投溫泉博物館',25.1366,121.5072,'#c62828','D',(-40,-20)),('捷運新北投站',25.1369,121.5031,'#1565c0','D',(-60,14)),('陽明山遊客中心',25.1558,121.5481,'#5d4037','D',(10,-4))]
for nm,la,lo,c,mk,of in spots:
    x,y=ll(la,lo);ax.plot(x,y,mk,ms=9,mfc=c,mec='w',zorder=7);ax.annotate(nm,(x,y),textcoords='offset points',xytext=of,fontsize=9.5,color=c,fontweight='bold',zorder=7)
# 山
mts=[('七星山 1120 m',25.1717,121.5544),('大屯山 1092 m',25.1757,121.5225),('紗帽山 643 m',25.1497,121.5474),('中正山 646 m',25.1497,121.5137)]
for nm,la,lo in mts:
    x,y=ll(la,lo);ax.plot(x,y,'^',ms=14,mfc='#6d4c41',mec='w',zorder=5);ax.annotate(nm,(x,y),textcoords='offset points',xytext=(10,4),fontsize=10,color='#4e342e',fontweight='bold')
for nm,la,lo,r in [('硫磺谷',25.1432,121.5112,170),('龍鳳谷',25.1445,121.5190,120)]:
    x,y=ll(la,lo);ax.add_patch(plt.Circle((x,y),r,color='#ffeb3b',alpha=.3,zorder=1))
x0,y0=P[-1]
for nm,la,lo,c in [('台北101・盆地燈海（東南約 13 km）',25.0340,121.5645,'#1565c0'),('關渡平原・淡水河（西南）',25.120,121.465,'#00838f'),('觀音山（西南約 11 km）',25.135,121.420,'#6a1b9a')]:
    tx,ty=ll(la,lo);v=np.array([tx-x0,ty-y0]);v/=np.hypot(*v)
    ax.annotate('',(x0+v[0]*800,y0+v[1]*800),(x0+v[0]*100,y0+v[1]*100),arrowprops=dict(arrowstyle='-|>',lw=2.5,color=c))
    ax.text(x0+v[0]*900+(250 if v[1]>-0.2 else 0),y0+v[1]*900-(230 if v[1]>-0.2 else 50),nm,color=c,fontsize=10,fontweight='bold',ha='center',bbox=dict(fc='w',ec=c,alpha=.9,boxstyle='round,pad=.2'))
ax.set_aspect('equal');ax.set_xlim(-4500,1900);ax.set_ylim(-4800,950);ax.grid(alpha=.25)
ax.set_xlabel('東向 (m，竹子湖為原點)');ax.set_ylabel('北向 (m)')
ax.plot(R[:,0],R[:,1],'-',color='#d32f2f',lw=.8,alpha=.6,zorder=2,label='OSRM 原始道路（細紅線，對照用）');ax.legend(loc='upper left',fontsize=9.5)
ia=fig.add_axes([.60,.56,.22,.27]);ia.plot(R[:,0],R[:,1],'-',color='#ef9a9a',lw=5);ia.plot(P[:FA+40,0],P[:FA+40,1],'-',color='#3e2723',lw=1.6)
ia.set_xlim(-750,120);ia.set_ylim(-1300,120);ia.set_aspect('equal');ia.set_xticks([]);ia.set_yticks([]);ia.set_title('放大：農路段（粗紅＝真實，深線＝遊戲）',fontsize=9)
for n,(a,b,g) in enumerate(hp):
    i=(a+b)//4
    if a<2700: ia.plot(P[i,0],P[i,1],'o',ms=10,mfc='#ff3b30',mec='w',zorder=6);ia.text(P[i,0],P[i,1],str(n+1),color='w',fontsize=6.5,ha='center',va='center',fontweight='bold',zorder=7)
ax.set_title('第四章 陽投公路：整條照真實道路（猴崁產業道路→雷隱橋→東昇路→泉源路）（全長 %.2f km，%d → %d m）'%(L/1000,round(E[0]),round(E[-1])),fontsize=14.5,fontweight='bold')
ax.text(-4450,-4760,'◆＝大景點　▲＝山　紅圓＝髮夾彎　黃圈＝白煙地熱區　箭頭＝夜景與遠山方向　景點座標取自網路資料與估算，可能差到一兩百公尺',fontsize=9,color='#444')
nx,ny=1500,300;ax.annotate('',(nx,ny),(nx,ny-450),arrowprops=dict(arrowstyle='-|>',lw=2.5));ax.text(nx,ny+40,'N',ha='center',fontsize=15,fontweight='bold')
ax2=fig.add_axes([.06,.05,.88,.17]);ss=np.arange(N)*2
ax2.fill_between(ss,E,0,color='#cfd8dc');ax2.plot(ss,E,'k-',lw=1.5);ax2.set_xlim(0,L);ax2.set_ylim(0,700);ax2.grid(alpha=.3)
for nm,sm,of in on:
    i=min(N-1,sm//2);ax2.plot(sm,E[i],'ro',ms=5);ax2.annotate(nm.replace('起點 ','').replace('終點 ',''),(sm,E[i]),textcoords='offset points',xytext=(4,8),fontsize=9)
for a,b,_ in hp: ax2.axvspan(a,b,color='#ff3b30',alpha=.45)
ax2.set_xlabel('里程 (m)');ax2.set_ylabel('海拔 (m)')
ax2.set_title('高度剖面（全程真實道路；紅帶＝急彎；農路段 0～2.6 km；最大坡度 %.1f%%）'%(np.abs(np.diff(E)).max()/2*100),fontsize=11)
fig.savefig(sys.argv[1]);print('ok')
