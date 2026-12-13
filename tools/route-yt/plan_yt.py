import json,math,numpy as np,sys
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
from matplotlib.collections import LineCollection
plt.rcParams['font.family']='Noto Sans CJK TC'
from yt import LM,XY,ll,K,E,P,N,L,M
d=json.load(open('yt_stats.json'));HP=d['HP']
PX,PN=P[:,0],P[:,1]
fig=plt.figure(figsize=(13,15.5),dpi=100);ax=fig.add_axes([.06,.27,.9,.7])
pts=np.array([PX,PN]).T.reshape(-1,1,2);seg=np.concatenate([pts[:-1],pts[1:]],1)
lc=LineCollection(seg,cmap='viridis_r',linewidths=3.4);lc.set_array(E[:-1]);lc.set_clim(40,640);ax.add_collection(lc)
cb=fig.colorbar(lc,ax=ax,fraction=.025,pad=.01);cb.set_label('海拔 (m)')
ax.set_aspect('equal');ax.set_xlim(PX.min()-1300,PX.max()+700);ax.set_ylim(PN.min()-1300,PN.max()+400)
ax.grid(alpha=.25);ax.set_xlabel('東向 (m，以起點為原點)');ax.set_ylabel('北向 (m)')
ax.set_title('第四章 陽投公路下山：賽道俯視圖（示意彎道，全長 %.2f km，海拔 %d → %d m）'%(L/1000,round(E[0]),round(E[-1])),fontsize=15,fontweight='bold')
for km in range(1,int(L//1000)+1):
    i=km*500;ax.plot(PX[i],PN[i],'o',ms=5,color='k');ax.annotate('%d km'%km,(PX[i],PN[i]),textcoords='offset points',xytext=(8,-3),fontsize=8,color='#333')
for n,(a,b) in enumerate(HP):
    i=(a+b)//4;ax.plot(PX[i],PN[i],'o',ms=15,mfc='#ff3b30',mec='w',mew=1.5,zorder=5)
    ax.text(PX[i],PN[i],str(n+1),color='w',fontsize=8,ha='center',va='center',fontweight='bold',zorder=6)
off={'start':(14,8),'dinghu':(-10,16),'fengwei':(14,8),'shibafen':(14,-4),'quanyuan':(16,4),'sulfur':(-150,-24),'villa':(14,10),'finish':(-60,22)}
for k,nm,a,b,h in LM:
    tx,ty=XY[k];ax.plot(tx,ty,'s',ms=9,mfc='none',mec='#d32f2f',mew=2,zorder=7)
    ax.annotate(nm+'  %d m'%h,(tx,ty),textcoords='offset points',xytext=off[k],fontsize=10.5,color='#b71c1c',fontweight='bold',bbox=dict(boxstyle='round,pad=.2',fc='w',ec='#d32f2f',alpha=.92),zorder=9)
# 路旁景點
side=[('龍鳳谷（白煙）',25.1445,121.5190,'#8d6e63'),('竹子湖海芋田',25.1712,121.5350,'#2e7d32'),('北投溫泉街',25.1368,121.5065,'#c62828')]
for nm,a,b,c in side:
    x,y=ll(a,b);ax.plot(x,y,'D',ms=10,mfc=c,mec='w',zorder=7);ax.annotate(nm,(x,y),textcoords='offset points',xytext=(10,-14),fontsize=10,color=c,fontweight='bold')
# 白煙區
for nm,a,b,r in [('硫磺谷',25.1437,121.5132,180),('龍鳳谷',25.1445,121.5190,130)]:
    x,y=ll(a,b);ax.add_patch(plt.Circle((x,y),r,color='#ffeb3b',alpha=.25,zorder=1))
# 遠景方向箭頭
x0,y0=PX[-1],PN[-1]
for nm,a,b,c in [('台北101（東南約 13 km）',25.0340,121.5645,'#1565c0'),('關渡平原・淡水河（西南）',25.120,121.465,'#00838f'),('觀音山（西南約 11 km）',25.135,121.420,'#6a1b9a')]:
    tx,ty=ll(a,b);v=np.array([tx-x0,ty-y0]);v=v/np.hypot(*v)
    ax.annotate('',(x0+v[0]*900,y0+v[1]*900),(x0+v[0]*120,y0+v[1]*120),arrowprops=dict(arrowstyle='-|>',lw=2.5,color=c))
    ax.text(x0+v[0]*1050,y0+v[1]*1050-60,nm,color=c,fontsize=10,fontweight='bold',ha='center',va='center',bbox=dict(fc='w',ec=c,alpha=.9,boxstyle='round,pad=.2'))
ax.text(PX.min()-1250,PN.min()-1250,'紅框＝控制點（照經緯度）　紅圓＝髮夾彎　黃圈＝白煙地熱區　箭頭＝夜景燈海／遠山方向　黑點＝每公里',fontsize=9.5,color='#444')
nx_,ny_=PX.max()+500,PN.max()-100
ax.annotate('',(nx_,ny_),(nx_,ny_-450),arrowprops=dict(arrowstyle='-|>',lw=2.5));ax.text(nx_,ny_+40,'N',ha='center',fontsize=15,fontweight='bold')
info=['髮夾彎一覽（里程 m／轉角／半徑）']
for n,(a,b) in enumerate(HP):
    sg=K[a//2:b//2+1];ang=abs(K[max(0,a//2-25):b//2+25].sum())*2*180/math.pi
    info.append('%d：%d m　%d°　R≈%.0f m'%(n+1,(a+b)//2,round(ang),1/np.abs(sg).max()))
ax.text(PX.max()+650,PN.min()-1200,'\n'.join(info),ha='right',va='bottom',fontsize=9.5,bbox=dict(boxstyle='round',fc='#fff8e1',ec='#999'))
ax2=fig.add_axes([.06,.05,.9,.17]);s=np.arange(N)*2
ax2.fill_between(s,E,0,color='#cfd8dc');ax2.plot(s,E,'k-',lw=1.5);ax2.set_xlim(0,L);ax2.set_ylim(0,700)
ax2.set_xlabel('里程 (m)');ax2.set_ylabel('海拔 (m)');ax2.grid(alpha=.3)
short={'start':'竹子湖','dinghu':'頂湖','fengwei':'風尾','shibafen':'十八份','quanyuan':'泉源國小','sulfur':'硫磺谷','villa':'新民中學','finish':'新北投'}
for k,*_ in LM:
    s0=M[k][0];ax2.plot(s0,E[min(N-1,s0//2)],'ro',ms=5);ax2.annotate(short[k],(s0,E[min(N-1,s0//2)]),textcoords='offset points',xytext=(4,8),fontsize=9)
for a,b in HP: ax2.axvspan(a,b,color='#ff3b30',alpha=.45)
gr=np.abs(np.diff(E))/2;ax2.set_title('高度剖面（紅帶＝髮夾彎；最大坡度 %.1f%%、平均 %.1f%%）'%(gr.max()*100,(E[0]-E[-1])/L*100),fontsize=11)
fig.savefig(sys.argv[1] if len(sys.argv)>1 else 'yt_plan.png');print('saved')
