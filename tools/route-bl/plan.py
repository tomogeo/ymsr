import re,base64,json,math,numpy as np
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from matplotlib.collections import LineCollection
plt.rcParams['font.family']='Noto Sans CJK TC'
src=open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','..','assets','route-bl.js')).read()
def getb(k): return np.frombuffer(base64.b64decode(re.search(k+r":'([^']+)'",src).group(1)),dtype='<i2').astype(float)
K=getb('K')/1e5;E=getb('E10')/10
TH0=float(re.search(r'TH0:([-\d.e]+)',src).group(1))
M=json.loads(re.search(r'M:(\{[^}]*\})',src).group(1));HP=json.loads(re.search(r'HP:(\[\[.*?\]\])\}',src).group(1))
N=len(K);x=z=0;th=TH0;PX=[];PZ=[];PY=[]
for i in range(N):
    PX.append(x);PZ.append(z);f=i*2/10;j=min(len(E)-2,int(f));f=min(1,f-j);PY.append(E[j]*(1-f)+E[j+1]*f)
    x+=math.cos(th)*2;z+=math.sin(th)*2;th+=K[i]*2
PX=np.array(PX);PN=-np.array(PZ);PY=np.array(PY)   # 北向 = -z
L=(N-1)*2
LAT0,LON0=25.1805,121.5365
def ll(lat,lon): return ((lon-LON0)*111320*math.cos(math.radians(25.19)),(lat-LAT0)*110574)
CP=[('1 起點：陽金公路路口',25.1805,121.5365,'start'),('2 百拉卡鞍部（最高點）',25.1830,121.5300,'saddle'),('3 二子坪遊客服務站',25.1800,121.5230,'erzi'),
    ('4 大屯自然公園',25.1855,121.5160,'datun'),('5 于右任牌坊',25.1930,121.5090,'arch'),('7 十八彎古道口',25.2030,121.5000,'h1end'),
    ('8 第二組髮夾彎終點',25.2120,121.4900,'h2end'),('9 終點：北新莊（海景直線）',25.2160,121.4920,'finish')]
fig=plt.figure(figsize=(13,15.5),dpi=100)
ax=fig.add_axes([.06,.27,.9,.7])
pts=np.array([PX,PN]).T.reshape(-1,1,2);seg=np.concatenate([pts[:-1],pts[1:]],1)
lc=LineCollection(seg,cmap='viridis_r',linewidths=3.2);lc.set_array(PY[:-1]);lc.set_clim(100,830);ax.add_collection(lc)
cb=fig.colorbar(lc,ax=ax,fraction=.025,pad=.01);cb.set_label('海拔 (m)')
ax.set_aspect('equal');ax.set_xlim(PX.min()-350,PX.max()+700);ax.set_ylim(PN.min()-250,PN.max()+300)
ax.grid(alpha=.25);ax.set_xlabel('東向 (m，以起點為原點)');ax.set_ylabel('北向 (m)')
ax.set_title('巴拉卡公路下山：賽道俯視平面圖（遊戲內實際路線，全長 %.2f km，海拔 %d → %d m）'%(L/1000,round(PY[0]),round(PY[-1])),fontsize=15,fontweight='bold')
# km ticks
for km in range(1,int(L//1000)+1):
    i=km*1000//2;ax.plot(PX[i],PN[i],'o',ms=5,color='k');ax.annotate('%d km'%km,(PX[i],PN[i]),textcoords='offset points',xytext=(9,-3),fontsize=8,color='#333')
# hairpins
grp=[('第一組',HP[:4]),('第二組',HP[4:])]
for gname,hh in grp:
    for n,(a,b) in enumerate(hh):
        i=(a+b)//4;ax.plot(PX[i],PN[i],'o',ms=15,mfc='#ff3b30',mec='w',mew=1.5,zorder=5)
        ax.text(PX[i],PN[i],str(n+1),color='w',fontsize=8,ha='center',va='center',fontweight='bold',zorder=6)
# control points: target and actual
offs={'start':(14,-26),'saddle':(-6,18),'erzi':(-20,-34),'datun':(14,10),'arch':(16,6),'h1end':(18,2),'h2end':(-250,-4),'finish':(18,6)}
for name,lat,lon,key in CP:
    tx,ty=ll(lat,lon);ax.plot(tx,ty,'s',ms=9,mfc='none',mec='#d32f2f',mew=2,zorder=7)
    s=M[key] if key in M else 0;i=min(N-1,s//2);ax.plot(PX[i],PN[i],'*',ms=11,color='k',zorder=8)
    ax.annotate(name,(tx,ty),textcoords='offset points',xytext=offs[key],fontsize=10.5,color='#b71c1c',fontweight='bold',
      bbox=dict(boxstyle='round,pad=.2',fc='w',ec='#d32f2f',alpha=.9),zorder=9)
ax.text(PX.min()-300,PN.min()-200,'紅框＝控制點（照經緯度換算）　黑星＝賽道上最近點　紅圓＝髮夾彎（組內編號）　黑點＝每公里',fontsize=9.5,color='#444')
nx_,ny_=PX.max()+450,PN.max()-150
ax.annotate('',(nx_,ny_),(nx_,ny_-450),arrowprops=dict(arrowstyle='-|>',lw=2.5));ax.text(nx_,ny_+40,'N',ha='center',fontsize=15,fontweight='bold')
Kr=K
info=['髮夾彎一覽（里程 m／轉角／半徑）']
for gi,(gname,hh) in enumerate(grp):
    for n,(a_,b_) in enumerate(hh):
        seg=Kr[a_//2:b_//2+1];ang=abs(sum(seg))*2*180/math.pi
        info.append('%s %d：%d m　%d°　R≈%.0f m'%(gname,n+1,(a_+b_)//2,round(ang),1/np.abs(seg).max()))
ax.text(PX.max()+650,PN.max()-650,'\n'.join(info),ha='right',va='top',fontsize=9.5,bbox=dict(boxstyle='round',fc='#fff8e1',ec='#999'))
ax.plot([PX.min()-300,PX.min()+700],[PN.max()+150]*2,'k-',lw=3);ax.text(PX.min()+200,PN.max()+185,'1 km',ha='center',fontsize=10)
# elevation profile
ax2=fig.add_axes([.06,.05,.9,.17]);s=np.arange(N)*2
ax2.fill_between(s,PY,0,color='#cfd8dc');ax2.plot(s,PY,'k-',lw=1.5)
ax2.set_xlim(0,L);ax2.set_ylim(0,900);ax2.set_xlabel('里程 (m)');ax2.set_ylabel('海拔 (m)');ax2.grid(alpha=.3)
for name,lat,lon,key in CP:
    s0=M[key];ax2.plot(s0,PY[min(N-1,s0//2)],'ro',ms=5);ax2.annotate({'start':'起點','saddle':'鞍部','erzi':'二子坪','datun':'大屯自然公園','arch':'牌坊','h1end':'十八彎古道口','h2end':'第二組髮夾彎終點','finish':'終點北新莊'}[key],(s0,PY[min(N-1,s0//2)]),textcoords='offset points',xytext=(2,8),fontsize=8,rotation=35)
for a,b in HP:
    ax2.axvspan(a,b,color='#ff3b30',alpha=.45)
gr=np.abs(np.diff(PY))/2;ax2.set_title('高度剖面（紅帶＝髮夾彎；最大坡度 %.1f%%）'%(gr.max()*100),fontsize=11)
fig.savefig((__import__('sys').argv[1] if len(__import__('sys').argv)>1 else 'bl_plan.png'));print('saved',L,gr.max())
