/* ================= v18.2 台灣街景房子（六章共用） =================
   hsNew()          → 一組房子收集器（每 100 列一塊）：k.kit(i)＝{m:主體, n:近處小東西, s:招牌}
   hsHouse(K,B,o)   → 蓋一棟。B：{x,z,w,d,rot,f}（f＝正面在局部 b 軸的方向 ±1）；o：{base,lo,fl,shop,seed,style,hf}
   hsFin(set,G,put) → 產生網格；近處小東西由 hsFrame() 依距離開關
   牆面、磁磚、窗戶、店面、屋內都在 hsMat 裡用公式畫（不加面數），陽台／冷氣／鐵窗／招牌才是立體的。
   幾何屬性：aH＝(沿牆公尺 u, 高度公尺 v, 牆寬, 牆高)、aK＝(種類, 亂數, 飾面, 陽台排列)
   種類：0 素色 1 正面牆＋窗 2 側面牆 3 一樓門面 4 水泥頂 5 浪板 6 人行道磚 7 磚牆無窗 8 欄杆 9 瓦 10 冷氣 11 鐵窗格 12 塑膠透明板 */
var HS={pos:{},M:null,SMs:{},tk:'yd',g:null,list:[],near:62};
var HSNS={
 yd:['草山手作麵','雲頂藥局','日光早餐','小坡水果行','晴山眼鏡','霧裡咖啡','阿坡滷味','大彎機車行','芒草書局','青苔五金','嶺上茶飲','半山便當','松風理髮','月見洗衣','櫻坡花坊','陽光影印','老街豆花','山腰牙醫','晨光便利店','綠蔭寵物','風櫃文具','石階小吃','夜燈豆漿','山嵐烘焙','鐵馬單車','暖陽雞湯','野薑花冰店','雲海茶行'],
 zs:['溪畔小館','山水茶坊','雙溪客棧','至善食堂','晨光便利店','楓林餐廳','外雙溪活魚','竹影民宿','聽濤咖啡','溪口小吃','雲嶺茶莊','故宮紀念品','山城雜貨','青山民宿','溪石咖啡','翠玉麵館','古墨文房','山蘇野菜','水岸早餐','釣蝦小棧','螢火茶屋','石橋便當','白鷺書店','綠竹筍攤','藍鵲民宿','雨後甜點','老樹麵攤','溪風藥局'],
 yt:['湯霧旅館','泉月湯宿','松濤溫泉','石泉別館','暖湯閣','霧隱湯屋','櫻湯旅館','琥珀溫泉','山月會館','白煙湯宿','泉鄉大飯店','竹葉湯屋','硫泉旅社','星湯行館','泉源早餐','海芋花坊','湯圓老店','晨光便利店','溫泉拉麵','青苔五金','月見洗衣','半山便當','阿坡滷味','松風理髮','芒草書局','嶺上茶飲','日光早餐','老街豆花'],
 yj:['金港海產','漁火小吃','浪花冰店','磺溪早餐','晨光便利店','老漁村麵','海風民宿','甘藷伯','石花凍舖','潮汐咖啡','金山機車行','順風五金','鯖魚飯堂','燭台書店','海角藥局','岬灣水果','鹽風理髮','白浪洗衣','鴨肉小館','跳石茶行','漁港雜貨','海堤便當','星沙文具','東風釣具','暖流溫泉','貝殼花坊','夜泊豆漿','藍海眼鏡']};
function hsNm(){return HSNS[HS.tk]||HSNS.yd;}
function hsHotel(S){return (S.hn=(S.hn||0)+1)%14;}   // 陽投章前 14 個是旅館名
function hsId(n){var k=hsNm().indexOf(n);return k<0?0:k;}
var HSC=[['#b3261e','#fff4d8'],['#f2f0e6','#1f7a4a'],['#f0b429','#7a1f12'],['#2f7d4f','#fff8dc'],['#f4f4f0','#1f4f9a'],['#2e2620','#f0d8b0'],['#8a2a14','#ffeec0'],['#1f4f8f','#ffffff'],['#4a5a34','#f6efcf'],['#f0ead8','#b3261e'],['#256b6b','#f4fbf4'],['#e8742c','#fffbe8'],['#f6f4ee','#3a3a3a'],['#3f77b5','#ffffff']];
// 招牌圖集 2048×1024：上面 4×7 橫式（512×96），下面 28 個直式（72×320）
function hsSignMat(){var tk=HSNS[HS.tk]?HS.tk:'yd';if(HS.SMs[tk])return HS.SMs[tk];var HSN=HSNS[tk],F='"Noto Sans TC","Microsoft JhengHei","PingFang TC",sans-serif',tex=cvs(2048,1024,function(g){g.fillStyle='#222';g.fillRect(0,0,2048,1024);g.textAlign='center';g.textBaseline='middle';
    HSN.forEach(function(n,i){var c=HSC[i%14],x=(i%4)*512,y=Math.floor(i/4)*96,k;g.fillStyle=c[0];g.fillRect(x,y,512,96);var gr=g.createLinearGradient(0,y,0,y+96);gr.addColorStop(0,'rgba(255,255,255,.16)');gr.addColorStop(.5,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(0,0,0,.18)');g.fillStyle=gr;g.fillRect(x,y,512,96);
      g.fillStyle=c[1];g.font='900 58px '+F;g.fillText(n,x+(i%3===0?276:256),y+(i%3===1?42:50),440);if(i%3===0){g.beginPath();g.arc(x+44,y+48,26,0,7);g.fill();g.fillStyle=c[0];g.font='900 34px '+F;g.fillText(n[0],x+44,y+50);}if(i%3===1){g.font='700 17px '+F;g.fillText('歡迎光臨　電話 二八六一・'+['一二','三五','七七','零八'][i%4],x+256,y+80,420);}
      g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=4;g.strokeRect(x+2,y+2,508,92);
      var X=i*73,Y=690;g.fillStyle=c[0];g.fillRect(X,Y,72,320);g.fillStyle=c[1];var fs=Math.min(54,290/n.length);g.font='900 '+fs+'px '+F;for(k=0;k<n.length;k++)g.fillText(n[k],X+36,Y+18+(284/n.length)*(k+.5));g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=3;g.strokeRect(X+3,Y+3,66,314);});});
  return HS.SMs[tk]=new THREE.MeshBasicMaterial({map:tex});}
// 換日夜／換賽道時呼叫；別條賽道的招牌貼圖先從顯示卡放掉（要用會自動再上傳）
function hsNight(n){for(var k in HS.SMs){HS.SMs[k].color.setScalar(n?.70:.74);if(CT&&k!==(HSNS[CT.id]?CT.id:'yd'))HS.SMs[k].map.dispose();}}

var HS_FN='float hH(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}\n'+
 'float hN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hH(i),hH(i+vec2(1,0)),f.x),mix(hH(i+vec2(0,1)),hH(i+vec2(1,1)),f.x),f.y);}\n';
var HS_VS='attribute vec4 aH;attribute vec4 aK;varying vec4 vH;varying vec4 vK;varying vec3 vHP;varying vec3 vHN;\n';
var HS_FS='varying vec4 vH;varying vec4 vK;varying vec3 vHP;varying vec3 vHN;uniform float uNt;uniform vec3 uSkT;uniform vec3 uSkH;uniform vec3 uTrC;uniform vec3 uHC;\n'+
HS_FN+
 'float aS1(float d,float w){return clamp(d/max(w,1e-4)+.5,0.0,1.0);}\n'+
 'float bx2(vec2 p,vec2 a,vec2 b,vec2 w){return aS1(p.x-a.x,w.x)*aS1(b.x-p.x,w.x)*aS1(p.y-a.y,w.y)*aS1(b.y-p.y,w.y);}\n'+
 // 磁磚：格子 tb，fw＝一個像素跨幾格；太遠就淡掉（以前會出現一圈圈波紋）
 'float tileG(vec2 tb,float gw,vec2 fw){vec2 f=abs(fract(tb)-.5);float k=1.0-smoothstep(.22,.6,max(fw.x,fw.y));return mix(1.0-gw*1.3,smoothstep(.5,.5-gw-fw.x,f.x)*smoothstep(.5,.5-gw*1.8-fw.y,f.y),k);}\n'+
 // 屋內：從窗口往裡面看，算視線打到後牆、側牆、地板或天花板的位置（不用真的蓋房間）
 'vec3 room(vec2 p,vec3 d,vec3 sz,float rn,float shop,out float lum){vec3 t=vec3(((d.x>0.0?sz.x:0.0)-p.x)/(abs(d.x)<1e-3?1e-3:d.x),((d.y>0.0?sz.y:0.0)-p.y)/(abs(d.y)<1e-3?1e-3:d.y),sz.z/max(d.z,1e-3));float m=min(t.x,min(t.y,t.z));vec3 h=vec3(p,0.0)+d*m;float dp=h.z/sz.z;\n'+
 'vec3 wc=mix(vec3(.62,.56,.46),vec3(.55,.60,.62),step(.5,rn));vec3 c=wc;lum=1.0;\n'+
 'if(shop>.5&&m!=t.y){vec2 g=(m==t.z?h.xy:h.zy)/vec2(.42,.46);vec2 gi=floor(g),gf=fract(g);float r=hH(gi+rn*31.0);vec3 it=mix(vec3(.75,.2,.12),mix(vec3(.85,.7,.25),mix(vec3(.2,.45,.3),vec3(.25,.4,.7),step(.75,r)),step(.5,r)),step(.25,r));c=mix(wc*1.05,it*.8,step(.1,gf.x)*step(gf.y,.35+.5*hH(gi+7.0))*step(h.y,2.3)*step(.35,h.y));c=mix(c,vec3(.30,.27,.23),step(gf.y,.1)*step(h.y,2.35));if(m!=t.z)c*=.85;}\n'+
 'else if(m==t.z){vec2 pc=vec2(sz.x*(.3+.4*rn),1.55);c=mix(c,vec3(.25,.2,.16)+.3*hH(vec2(rn,3.0)),bx2(h.xy,pc-vec2(.45,.3),pc+vec2(.45,.3),vec2(.03)));c*=mix(1.0,.55,step(h.y,.9)*step(.3,rn));}\n'+
 'else if(m==t.y){c=d.y>0.0?vec3(.8,.8,.76):vec3(.34,.25,.17);if(d.y>0.0){float lx=abs(h.x-sz.x*.5);lum=1.0+2.6*step(lx,shop>.5?.12:.28)*step(abs(fract(h.z*(shop>.5?.7:.33))-.5),shop>.5?.38:.12);}}\n'+
 'else c*=.82;c*=mix(1.0,.6,dp);return c;}\n';
var HS_RF='vec3 hRef(vec3 vd,vec3 n,float far,out float frn){vec3 Rf=reflect(vd,n);vec3 sky=mix(uSkH,uSkT,smoothstep(.0,.6,Rf.y));float az=atan(Rf.z,Rf.x);float tl=.16+(far>.5?.02:.12*hN(vec2(az*14.0,1.0)));sky=mix(uTrC*1.6+uSkH*.06,sky,smoothstep(tl-.03,tl+.03,Rf.y));float f=1.0-clamp(-dot(vd,n),0.0,1.0);frn=.05+.95*f*f*f*f*f;return sky;}\n';HS_FS+=HS_RF;
var HS_COLOR='#include <color_fragment>\n'+
 'float hG=0.0,hB=0.0,hR=.82,hMt=0.0;vec3 hE=vec3(0.0);{int ty=int(vK.x+.5);float sd=floor(vK.y*255.0+.5)/255.0,u=vH.x,v=vH.y,W=vH.z,Hh=vH.w;int fin=int(vK.z+.5);vec3 n=normalize(vHN);vec2 px=vec2(fwidth(u),fwidth(v));float pm=max(px.x,px.y);vec3 col=diffuseColor.rgb;\n'+
 // ---- 牆面飾材 ----
 'if(ty==1||ty==2||ty==7||ty==3){float tone=0.0;\n'+
 ' if(fin==0){vec2 tb=vec2(u/.235+.5*step(.5,fract(v/.136)),v/.068);vec2 fw=vec2(px.x/.235,px.y/.068);float g=tileG(tb,.05,fw);float k=1.0-smoothstep(.25,.7,fw.y);col*=mix(.93,1.0,g)*mix(1.0,.86+.28*hH(floor(tb)),k);col=mix(vec3(dot(col,vec3(.4)))*.9,col,g);hB+=.004*g*k;hR=.5;}\n'+
 ' else if(fin==1){vec2 tb=vec2(u,v)/.05;vec2 fw=px/.05;float g=tileG(tb,.07,fw),k=1.0-smoothstep(.25,.7,max(fw.x,fw.y));col*=mix(1.0,.78+.44*hH(floor(tb)),k)*mix(.9,1.0,g);hB+=.002*g*k;hR=.42;}\n'+
 ' else if(fin==2){float k=1.0-smoothstep(.01,.05,pm);float pn=hH(floor(vec2(u,v)*70.0));col*=mix(1.0,.72+.5*pn,k);float jt=min(abs(fract(v/1.55+.5)-.5)*1.55,abs(fract(u/2.4+.5)-.5)*2.4);col*=1.0-.34*aS1(.012-jt,pm)*(1.0-smoothstep(.03,.12,pm));hR=.92;}\n'+
 ' else if(fin==4){vec2 tb=vec2(u/.9+.5*step(.5,fract(v/1.2)),v/.6);vec2 fw=vec2(px.x/.9,px.y/.6);float g=tileG(tb,.012,fw);col*=mix(.7,1.0,g)*(.9+.2*hH(floor(tb)))*(.93+.14*hN(vec2(u*2.0+sd*9.0,v*7.0)));hB+=.006*g;hR=.38;}\n'+
 ' else if(fin==5){vec2 tb=vec2(u/.24+.5*step(.5,fract(v/.15)),v/.075);vec2 fw=vec2(px.x/.24,px.y/.075);float g=tileG(tb,.07,fw);float k=1.0-smoothstep(.25,.7,fw.y);col*=mix(1.0,.74+.5*hH(floor(tb)),k);col=mix(vec3(.30,.28,.25),col,g);hB+=.006*g*k;hR=.9;}\n'+
 ' else{col*=.95+.1*hN(vec2(u,v)*2.3);hR=.9;}\n'+
 // 大範圍深淺、雨水痕、牆腳髒、樓板線
 ' col*=.88+.24*hN(vec2(u*.35+sd*37.0,v*.3));float st=hN(vec2(u*2.1+sd*53.0+.35*sin(v*.7),v*.12));st*=st*1.15;col*=1.0-(fin==4?.10:.30)*smoothstep(.22,.95,st)*(.35+.65*smoothstep(Hh-5.0,Hh,v));col*=.74+.26*smoothstep(-.1,1.3,v+(ty==1?3.0:0.0));\n'+
 ' if(ty!=7&&ty!=3){float bd=abs(fract(v/3.1+.5)-.5)*3.1;float bl=aS1(.13-bd,px.y);col=mix(col,mix(col*1.12,vec3(.46,.45,.42),fin>=2?.55:.25),bl);hB+=.02*bl;}}\n'+
 'vec3 fcol=sd<.33?vec3(.50,.52,.53):(sd<.62?vec3(.10,.085,.07):(sd<.8?vec3(.66,.66,.63):vec3(.16,.22,.19)));\n'+
 // ---- 樓上的窗 ----
 'if(ty==1||ty==2){float nb=max(1.0,floor(W/3.1+.35)),bw=W/nb,b=floor(u/bw),x=u-b*bw,fl=floor(v/3.1),y=v-fl*3.1;int pt=int(vK.w+.5);bool bal=ty==1&&(pt==1||(pt==2&&mod(b,2.0)<.5)||(pt==3&&b==floor(nb*.5)));float rn=hH(vec2(b+sd*71.0,fl+sd*13.0));\n'+
 ' float ww=min(bw*.58,2.1),y0=.95,y1=2.35;if(bal){ww=min(bw*.74,2.7);y0=.12;y1=2.35;}if(ty==2){ww=rn<.4?.7:1.25;y0=rn<.4?1.45:1.0;y1=rn<.4?2.05:2.2;}\n'+
 ' float show=1.0;if(ty==2&&hH(vec2(b,sd*17.0))<.45)show=0.0;if(v<.2&&ty==2)show=0.0;if(fl*3.1+2.4>Hh)show=0.0;vec2 a=vec2(bw*.5-ww*.5,y0),c=vec2(bw*.5+ww*.5,y1);\n'+
 ' if(show>.5){float op=bx2(vec2(x,y),a,c,px),fr=bx2(vec2(x,y),a-.07,c+.07,px);\n'+
 '  col=mix(col,mix(col,vec3(.52,.51,.48),.75)*.95,(fr-op));float si=bx2(vec2(x,y),vec2(a.x-.12,y0-.16),vec2(c.x+.12,y0-.05),px)*(bal?0.0:1.0);col=mix(col,vec3(.50,.49,.46),si);hB+=.03*si;col*=1.0-.35*bx2(vec2(x,y),vec2(a.x-.05,y0-.75),vec2(c.x+.05,y0-.16),vec2(.25,.5))*hN(vec2(u*11.0,sd*9.0))*(bal?0.0:1.0);\n'+
 '  if(op>.01){vec3 vd=normalize(vHP-uHC),tg=normalize(vec3(n.z,0.0,-n.x)+1e-5);vec3 dw=vec3(dot(vd,tg),vd.y,max(.02,-dot(vd,n)));float farW=step(.075,pm),frn;vec3 sky=hRef(vd,n,farW,frn);vec2 q=(vec2(x,y)-a)/(c-a);float np=ww>1.9?3.0:2.0;float gx=abs(fract(q.x*np+.5)-.5)/np*ww,ex=min(min(x-a.x,c.x-x),min(y-a.y,c.y-y));float bar=max(aS1(.028-gx,px.x),aS1(.05-ex,pm));if(!bal)bar=max(bar,aS1(.022-abs(y-(y1-.42)),px.y)*step(.5,sd));\n'+
 '   vec2 pi=vec2(x,y)+dw.xy/dw.z*.10;float jam=1.0-bx2(pi,a,c,px);float lu=1.0;vec3 rm=vec3(.45,.42,.36);if(farW<.5)rm=room(vec2(x,y),dw,vec3(bw,3.0,3.4),rn,0.0,lu);\n'+
 '   float cr=hH(vec2(b*3.1+7.0,fl+sd*41.0)),ca=cr<.3?1.0:(cr<.75?.34:.0);float cx=min(q.x,1.0-q.x)*2.0;float cu=cr<.3?1.0:step(cx,ca);vec3 cc=mix(vec3(.62,.58,.50),mix(vec3(.50,.40,.30),vec3(.42,.50,.52),step(.6,rn)),step(.4,rn))*(.72+.28*sin(x*46.0)*(1.0-smoothstep(.02,.09,px.x))+.12);\n'+
 '   float lit=step(hH(vec2(b+3.0,fl*1.7+sd*91.0)),.46);vec3 lc=mix(vec3(1.0,.66,.34),vec3(.86,.93,1.0),step(.68,rn));\n'+
 '   vec3 day=mix(rm*lu*.10,cc*.34,cu),ngt=mix(rm*lu*lc*.62,cc*lc*.50,cu)*lit*(.6+.5*rn)+vec3(.004,.006,.012);vec3 ins=mix(day,ngt,uNt);ins*=1.0-.7*jam*(1.0-cu*.5);\n'+
 '   float k=clamp(.16+frn,0.0,1.0)*(1.0-.25*jam);vec3 gl=ins*(1.0-k)+sky*k*mix(.85,1.0,uNt);hE=mix(hE,gl,op*(1.0-bar));hG=op*(1.0-bar);col=mix(col,fcol,op*bar);hR=mix(hR,.4,op*bar);}}}\n'+
 // ---- 一樓門面：fin 之外用 vK.w：0＝店面 1＝住家 ----
 'else if(ty==3){float nb=max(1.0,floor(W/3.6+.4)),bw=W/nb,b=floor(u/bw),x=u-b*bw,y=v;float rn=hH(vec2(b+sd*19.0,sd*7.0));vec2 a=vec2(.28,.0),c=vec2(bw-.28,2.95);bool res=vK.w>.5&&vK.w<1.5;float hd=0.0;\n'+
 ' float kind=vK.w>2.5?(b==floor(nb*.5)?3.0:4.0):res?(rn<.45?0.0:(rn<.75?3.0:4.0)):(vK.w>1.5?2.0:(rn<.16?0.0:(rn<.34?1.0:2.0)));if(kind==4.0){a=vec2(bw*.5-.9,.95);c=vec2(bw*.5+.9,2.3);}\n'+
 ' float op=bx2(vec2(x,y),a,c,px);if(op>.01){float sh=kind==0.0?1.0:(kind==1.0?step(1.55,y):(kind==2.0?step(2.7,y):0.0));\n'+
 '  vec3 shc=mix(vec3(.42,.44,.45),mix(vec3(.24,.34,.30),vec3(.45,.43,.38),step(.6,rn)),step(.4,rn));float rb=fract(y/.09);float rk=1.0-smoothstep(.02,.07,px.y);shc*=mix(.82,.62+.4*smoothstep(0.0,.6,rb),rk)*(.9+.2*hN(vec2(u*3.0,y*.6)));\n'+
 '  if(kind==3.0){vec2 dq=abs(vec2(x-bw*.5,y-1.1))-vec2(.62,1.1);shc=mix(vec3(.45,.43,.40),vec3(.34,.055,.04)*(.85+.3*step(.06,abs(fract((x-bw*.5)/.31)-.5)*.31)),aS1(-max(dq.x,dq.y),pm));sh=1.0;}\n'+
 '  if(sh>.5&&kind!=4.0){col=mix(col,shc,op);hR=.5;hMt=0.0;}\n'+
 '  else{vec3 vd=normalize(vHP-uHC),tg=normalize(vec3(n.z,0.0,-n.x)+1e-5);vec3 dw=vec3(dot(vd,tg),vd.y,max(.02,-dot(vd,n)));float farW=step(.075,pm),frn;vec3 sky=hRef(vd,n,farW,frn);float lu=1.0;vec3 rm=vec3(.6,.55,.47);if(farW<.5)rm=room(vec2(x,y),dw,vec3(bw,2.95,4.6),rn,kind==4.0?0.0:1.0,lu);float gx=abs(fract((x-a.x)/((c.x-a.x)/3.0)+.5)-.5)*((c.x-a.x)/3.0),ex=min(min(x-a.x,c.x-x),c.y-y);float open=kind==1.0?1.0:0.0;float bar=max(aS1(.035-gx,px.x),max(aS1(.05-ex,pm),aS1(.18-y,px.y)))*(1.0-open);\n'+
 '   float post=(1.0-open)*step(.45,hH(vec2(floor((x-a.x)/((c.x-a.x)/3.0)),rn*9.0)))*bx2(vec2(fract((x-a.x)/((c.x-a.x)/3.0)),y),vec2(.2,1.15),vec2(.8,1.95),vec2(.03));vec3 pc=mix(vec3(.75,.18,.1),vec3(.85,.72,.3),step(.5,rn));\n'+
 '   vec3 lc=mix(vec3(1.0,.86,.66),vec3(.92,.97,1.0),step(.4,rn));vec3 ins=rm*lu*lc*mix(.50,1.0,uNt*(kind==4.0?.6:1.0));ins=mix(ins,pc*mix(.42,.5,uNt),post);float k=open>.5?0.0:clamp(.10+frn,0.0,1.0);hE=mix(hE,ins*(1.0-k)+sky*k*.8,op*(1.0-bar));hG=op*(1.0-bar);col=mix(col,vec3(.36,.37,.37),op*bar);}}\n'+
 ' col*=1.0-.25*aS1(y-3.05,px.y);}\n'+
 'else if(ty==4){col*=.8+.35*hN(vHP.xz*.5)*1.0;}\n'+
 'else if(ty==5){float k=1.0-smoothstep(.05,.14,px.x);col*=mix(.92,.74+.36*(.5+.5*sin(u*33.0)),k);col=mix(col,vec3(.19,.085,.04),.6*smoothstep(.62,.86,hN(vec2(u*1.3+sd*30.0,v*.7)))*step(.35,sd));hR=.5;}\n'+
 'else if(ty==6){vec2 tb=vec2(u,v)/.3;float g=tileG(tb,.03,px/.3);col*=mix(.84,1.0,g)*(.86+.2*hH(floor(tb)))*(.85+.25*hN(vHP.xz*.6));hR=.9;hE=vec3(1.0,.82,.58)*col*vK.w*uNt*1.5*exp(-vK.z*vK.z*3.0);hG=0.0;}\n'+
 'else if(ty==8){float k=1.0-smoothstep(.05,.11,px.x);float br=aS1(.014-abs(fract(u/.12+.5)-.5)*.12,px.x);float rl=max(aS1(.05-abs(v-Hh+.05),px.y),aS1(.04-abs(v-.06),px.y));if(max(br*k,rl)<.4)discard;hR=.45;}\n'+
 'else if(ty==11){float k=1.0-smoothstep(.035,.075,px.x);float br=max(aS1(.011-abs(fract(u/.13+.5)-.5)*.13,px.x*.8),aS1(.013-abs(fract(v/.62+.5)-.5)*.62,px.y));if(br*k<.35)discard;hR=.45;}\n'+
 'else if(ty==9){float k=1.0-smoothstep(.06,.2,px.x);col*=mix(.9,.68+.42*sqrt(abs(sin(u*12.5))),k);col*=mix(1.0,.82+.18*step(.12,fract(v/.34)),1.0-smoothstep(.1,.3,px.y))*(.85+.3*hN(vHP.xz*.9))*.80;hR=.6;}\n'+
 'else if(ty==10){vec2 p2=vec2(u-W*.36,v-Hh*.5);float r=length(p2);float ds=aS1(Hh*.41-r,pm);col=mix(col,vec3(.05)+.10*step(.5,fract(r*22.0))*(1.0-smoothstep(.01,.03,pm)),ds*.85);col*=1.0-.3*aS1(.02-abs(u-W*.76),px.x);}\n'+
 'else if(ty==13){float l1=hN(vec2(u,v)*26.0+sd*50.0),l2=hN(vec2(u,v)*9.0+sd*20.0);vec2 e=min(vec2(u,v),vec2(W-u,Hh-v))/vec2(W,Hh);if(pm<.06&&l1*.6+l2*.6<.62-min(e.x,e.y*1.3)*3.2)discard;col*=.35+1.35*l1*(.4+.8*v/max(Hh,.1));hR=.9;}\n'+
 'else if(ty==12){hE=vec3(0.0);col*=.9+.2*step(.5,fract(u*6.0));hR=.3;}\n'+
 'diffuseColor.rgb=col*.76*(1.0-hG)*(1.0-.32*uNt);}\n';
function hsMat(){if(HS.M)return HS.M;var m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,metalness:0,side:THREE.DoubleSide});m.extensions={derivatives:true};
  v10setup(m,'v18hs',function(s){s.uniforms.uNt=CENV.uNt;s.uniforms.uSkT=CENV.uSkT;s.uniforms.uSkH=CENV.uSkH;s.uniforms.uTrC=CENV.uTrC;s.uniforms.uHC=NLU.cw;
    s.vertexShader=HS_VS+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvH=aH*.01;vK=vec4(aK.x,aK.y/255.0,aK.z/32.0,aK.w);vHP=(modelMatrix*vec4(transformed,1.0)).xyz;vHN=normalize(mat3(modelMatrix)*objectNormal);');
    s.fragmentShader=HS_FS+s.fragmentShader.replace('#include <color_fragment>',HS_COLOR)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=hR;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=hE*(int(vK.x+.5)==6?1.0:hG);')
      .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n{float sk=hR>.55?.12:.45;reflectedLight.indirectSpecular*=sk;reflectedLight.directSpecular*=sk;}')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 dh=clamp(vec2(dFdx(hB),dFdy(hB)),-.02,.02);vec3 hr1=cross(q1,normal),hr2=cross(normal,q0);float fd=dot(q0,hr1);vec3 gv=sign(fd)*(dh.x*hr1+dh.y*hr2);normal=normalize(abs(fd)*normal-gv*1.2);}');});
  HS.M=m;return m;}

// ---------- 網格寫入器（局部座標：a＝沿正面、o＝往正面外的距離、y＝高度） ----------
function hsKit(){var Ix=[],P=[],Nn=[],Cc=[],H=[],K=[];
  function quad(p,n,col,ty,sd,fin,pt,vb,uo,W,Hh){   // p：4 個世界座標點（繞一圈）
    var tx=n[2],tz=-n[0],l=Math.hypot(tx,tz),i,us=[],um=1e9,ux=-1e9,vm=1e9,vx=-1e9;if(l<.2){tx=1;tz=0;}else{tx/=l;tz/=l;}
    for(i=0;i<4;i++){var uu=p[i][0]*tx+p[i][2]*tz;us.push(uu);um=Math.min(um,uu);ux=Math.max(ux,uu);vm=Math.min(vm,p[i][1]);vx=Math.max(vx,p[i][1]);}
    if(W===undefined)W=ux-um;sd=Math.round((sd||0)*256)/256;if(vb===undefined||vb===null)vb=vm;if(Hh===undefined)Hh=vx-vb;
    var ax=p[1][0]-p[0][0],ay=p[1][1]-p[0][1],az=p[1][2]-p[0][2],bx=p[2][0]-p[0][0],by=p[2][1]-p[0][1],bz=p[2][2]-p[0][2],d=(ay*bz-az*by)*n[0]+(az*bx-ax*bz)*n[1]+(ax*by-ay*bx)*n[2];
    var v0=P.length/3;(d>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]).forEach(function(k){Ix.push(v0+k);});var X0=Math.floor(p[0][0]/90)*90,Z0=Math.floor(p[0][2]/90)*90;[0,1,2,3].forEach(function(k){P.push(p[k][0],p[k][1],p[k][2]);Nn.push(n[0]*127,n[1]*127,n[2]*127,0);Cc.push(col[0]*255,col[1]*255,col[2]*255,255);
      if(l<.2)H.push((p[k][0]-X0)*100,(p[k][2]-Z0)*100,W*100,Hh*100);else H.push((us[k]-um+(uo||0))*100,(p[k][1]-vb)*100,W*100,Hh*100);K.push(ty,(sd||0)*255,((fin&&fin.length?fin[k]:fin)||0)*32,pt||0);});}
  function geo(sg){if(!P.length)return null;var g=new THREE.BufferGeometry(),F=THREE.Float32BufferAttribute;g.setAttribute('position',new F(P,3));var BA=THREE.BufferAttribute,rnd9=function(a){for(var u=0;u<a.length;u++)a[u]=Math.round(a[u]);return a;};   // 壓縮：法線、顏色、種類用 1 位元組，牆面座標用公分（2 位元組），頂點共用 → 記憶體約剩三分之一
    g.setAttribute('normal',new BA(new Int8Array(rnd9(Nn)),4,true));g.setAttribute('color',new BA(new Uint8Array(rnd9(Cc)),4,true));g.setAttribute('aH',new BA(new Int16Array(rnd9(H)),4));g.setAttribute('aK',new BA(new Uint8Array(rnd9(K)),4));g.setIndex(new BA(P.length/3>65535?new Uint32Array(Ix):new Uint16Array(Ix),1));P=Nn=Cc=H=K=Ix=[];g.computeBoundingSphere();return g;}
  return {quad:quad,geo:geo,get n(){return P.length/3;}};}
function hsSKit(){var P=[],U=[],Nn=[];return {add:function(p,n,uv){var ax=p[1][0]-p[0][0],ay=p[1][1]-p[0][1],az=p[1][2]-p[0][2],bx=p[2][0]-p[0][0],by=p[2][1]-p[0][1],bz=p[2][2]-p[0][2],d=(ay*bz-az*by)*n[0]+(az*bx-ax*bz)*n[1]+(ax*by-ay*bx)*n[2];(d>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]).forEach(function(k){P.push(p[k][0],p[k][1],p[k][2]);U.push(uv[k][0],uv[k][1]);Nn.push(n[0],n[1],n[2]);});},
  geo:function(){if(!P.length)return null;var g=new THREE.BufferGeometry(),F=THREE.Float32BufferAttribute;g.setAttribute('position',new F(P,3));g.setAttribute('uv',new F(U,2));g.setAttribute('normal',new F(Nn,3));g.computeBoundingSphere();return g;}};}
function hsNew(){var C={};return {C:C,kit:function(i){var c=Math.floor(i/100);return C[c]||(C[c]={m:hsKit(),n:hsKit(),s:hsSKit(),pads:[]});},n:0,sn:0};}
// 依序發店名（28 個輪完才會重複；便利商店保留給固定那幾間）
function hsNext(S){var k,c=hsId('晨光便利店');do{k=(S.sn*11+3)%28;S.sn++;}while(k===c);return k;}

var HSW=null;function hsPal(){if(HSW)return HSW;function c(h,k){var q=new THREE.Color(h).convertSRGBToLinear();k=k||1;return [q.r*k,q.g*k,q.b*k];}
  HSW={c:c,tile:['#b9a27c','#8f5a45','#8c9a86','#94918a','#b7a893','#a98873','#7b6a58','#a8a492','#6f7d84','#b08c6a','#9c6f58'].map(function(h){return c(h);}),   // 二丁掛
    mos:['#aebdb4','#b9b6a6','#9fb0b8','#c0b49a','#b5a5a0','#8fa79a'].map(function(h){return c(h);}),peb:['#a19c90','#8f8b82','#a89f8d','#9a958a'].map(function(h){return c(h);}),
    pai:['#c2b89c','#b7b7ae','#bda58c','#a7b3a3','#c4bfae'].map(function(h){return c(h);}),sto:['#a89d8a','#8d8a84','#b3a893','#9a8c78'].map(function(h){return c(h);}),
    bri:['#8a4531','#7d3d2c','#94503a'].map(function(h){return c(h);}),
    tin:['#4f7f66','#5b7f9c','#9a4a3a','#8c9294','#6b8a72'].map(function(h){return c(h);}),con:c('#8b8880'),grey:c('#77787a'),dark:c('#2b2c2e'),steel:c('#b9bdbf'),white:c('#c9c9c4'),pave:c('#8d877e'),pot:c('#8a4a30'),leaf:c('#3f6a2c')};return HSW;}
/* 蓋一棟房子 */
function hsHouse(S,i,B,o){var C=hsPal(),Q=S.kit(i),K=Q.m,Kn=o.far?{quad:function(){}}:Q.n,c=Math.cos(B.rot),s=Math.sin(B.rot),f=B.f,sd=o.seed,W=B.w,D=B.d,q=0;S.n++;(HS.pos[HS.tk]||(HS.pos[HS.tk]=[])).push(Math.round(i*DS));
  function r(){return hash(sd*917.3+(++q)*3.71);}
  function pt(a,out,y){var b=f*(D/2+out);return [B.x+a*c-b*s,y,B.z+a*s+b*c];}   // out＝離正面牆的距離（負的＝往屋內）
  var NF=[-s*f,0,c*f],NB=[s*f,0,-c*f],NR=[c,0,s],NL=[-c,0,-s],UPV=[0,1,0],DN=[0,-1,0];
  // 盒子：a 中心、寬 w；o0～o1 前後；y0 高 h。fc＝正面種類
  function box(k,a,w,o0,o1,y0,h,col,ty,e){e=e||{};var a0=a-w/2,a1=a+w/2,y1=y0+h,fi=e.fin,z=e.sd===undefined?sd:e.sd;
    if(!e.nf)k.quad([pt(a0,o1,y0),pt(a1,o1,y0),pt(a1,o1,y1),pt(a0,o1,y1)],NF,col,e.ft===undefined?ty:e.ft,z,fi,e.pt);
    if(e.back)k.quad([pt(a0,o0,y0),pt(a1,o0,y0),pt(a1,o0,y1),pt(a0,o0,y1)],NB,col,ty,z,fi);
    k.quad([pt(a1,o0,y0),pt(a1,o1,y0),pt(a1,o1,y1),pt(a1,o0,y1)],NR,col,e.st===undefined?ty:e.st,z,fi);k.quad([pt(a0,o0,y0),pt(a0,o1,y0),pt(a0,o1,y1),pt(a0,o0,y1)],NL,col,e.st===undefined?ty:e.st,z,fi);
    if(!e.nt)k.quad([pt(a0,o0,y1),pt(a1,o0,y1),pt(a1,o1,y1),pt(a0,o1,y1)],UPV,e.ct||col,e.tt===undefined?0:e.tt,z,fi);if(e.bot)k.quad([pt(a0,o0,y0),pt(a1,o0,y0),pt(a1,o1,y0),pt(a0,o1,y0)],DN,col,0,z,fi);}
  var y=o.base,fl=o.fl,shop=!!o.shop,gh=shop?4.25:3.1,up=fl-1,fh=3.1,hh=gh+up*fh,st=o.style||0;
  // 飾面：二丁掛最多，其次馬賽克、洗石子、油漆；style 1＝石材大樓（故宮附近）
  if(o.fin!==undefined)r();var x=o.fin!==undefined?0:r(),fin=o.fin!==undefined?o.fin:st===1?(x<.6?4:0):(x<.42?0:x<.62?1:x<.82?2:3),pal=[C.tile,C.mos,C.peb,C.pai,C.sto,C.bri][fin],wc=o.wc?C.c(o.wc):pal[Math.floor(r()*pal.length)],z2=r(),wa=z2<.5?wc:[wc[0]*.72,wc[1]*.72,wc[2]*.72];
  if(o.lo<y-.15)box(K,0,W,-D,0,o.lo-.6,y-o.lo+.6,C.con,7,{fin:2,nt:1,back:1});
  var nb=Math.max(1,Math.floor(W/3.1+.35)),bw=W/nb,pr=r(),pat=up<1?0:o.pat!==undefined?o.pat:(pr<.28?0:pr<.5?1:pr<.8?2:3),bi=function(b){return pat===1||(pat===2&&b%2===0)||(pat===3&&b===Math.floor(nb/2));};
  // 主體四面
  function wall(p0,p1,n,y0,h,ty,fi,pp,vb,Hh){K.quad([[p0[0],y0,p0[2]],[p1[0],y0,p1[2]],[p1[0],y0+h,p1[2]],[p0[0],y0+h,p0[2]]],n,wc,ty,sd,fi,pp,vb,0,undefined,Hh);}
  var A=pt(-W/2,0,0),E=pt(W/2,0,0),A2=pt(-W/2,-D,0),E2=pt(W/2,-D,0);
  wall(A,E,NF,y,gh,3,fin,o.cvs?2:shop?0:(up<1||st===2)?3:1);if(up>0)wall(A,E,NF,y+gh,up*fh,1,fin,pat);wall(A2,E2,NB,y+gh-fh,up*fh+fh,1,fin,0);
  wall(A,A2,NL,y,hh,2,fin,0,y+gh-fh,hh-(gh-fh));wall(E,E2,NR,y,hh,2,fin,0,y+gh-fh,hh-(gh-fh));
  // 女兒牆＋屋頂
  var top=y+hh,rf=o.roof;if(rf)hsRoof();else{box(K,0,W+.16,-D-.08,.08,top,.95,wa,7,{fin:fin,ct:C.con,tt:4,back:1});
  // 頂樓：樓梯間、水塔、鐵皮
  var sa=(r()-.5)*(W-3.6);if(!o.cvs)box(K,sa,3.0,-D+.6,-D+3.8,top+.95,2.5,wc,7,{fin:fin,ct:C.con,tt:4,back:1});
  var tr=r();if(st!==1&&tr<.33){var tc=C.tin[Math.floor(r()*C.tin.length)],tw=W*.62,ta=(r()<.5?-1:1)*(W-tw)*.42,d0=-D*.72,d1=-.5,yt=top+.95;box(K,ta,tw,d0,d1,yt,2.1,tc,5,{nt:1,back:1});
    var am=ta-tw/2-.3,ap=ta+tw/2+.3,ym=yt+2.95,dm=(d0+d1)/2;K.quad([pt(am,d1+.4,yt+2.0),pt(ap,d1+.4,yt+2.0),pt(ap,dm,ym),pt(am,dm,ym)],[NF[0]*.4,.9,NF[2]*.4],tc,5,sd);K.quad([pt(am,d0-.4,yt+2.0),pt(ap,d0-.4,yt+2.0),pt(ap,dm,ym),pt(am,dm,ym)],[NB[0]*.4,.9,NB[2]*.4],tc,5,sd);
    K.quad([pt(am+.3,d0,yt+2.1),pt(am+.3,d1,yt+2.1),pt(am+.3,dm,ym-.05),pt(am+.3,dm,ym-.05)],NL,tc,5,sd);K.quad([pt(ap-.3,d0,yt+2.1),pt(ap-.3,d1,yt+2.1),pt(ap-.3,dm,ym-.05),pt(ap-.3,dm,ym-.05)],NR,tc,5,sd);}
  else if(tr<.85){var wx=sa>0?-W*.28:W*.28,wy=top+.95+.7,wd=-1.9-r()*1.2,wr=.72,m;[[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]].forEach(function(e){box(Kn,wx+e[0],.08,wd+e[1]-.04,wd+e[1]+.04,top+.95,.75,C.grey,0,{nt:1,back:1});});
    for(m=0;m<8;m++){var g0=m/8*6.2832,g1=(m+1)/8*6.2832,gm=(g0+g1)/2,cs=[Math.cos(g0)*wr,Math.sin(g0)*wr],ce=[Math.cos(g1)*wr,Math.sin(g1)*wr],nn=[c*Math.cos(gm)-s*f*Math.sin(gm),0,s*Math.cos(gm)+c*f*Math.sin(gm)];
      K.quad([pt(wx+cs[0],wd+cs[1],wy),pt(wx+ce[0],wd+ce[1],wy),pt(wx+ce[0],wd+ce[1],wy+1.5),pt(wx+cs[0],wd+cs[1],wy+1.5)],nn,C.steel,0,0);K.quad([pt(wx+cs[0],wd+cs[1],wy+1.5),pt(wx+ce[0],wd+ce[1],wy+1.5),pt(wx,wd,wy+1.85),pt(wx,wd,wy+1.85)],[nn[0]*.4,.9,nn[2]*.4],C.steel,0,0);}}
  }
  function hsRoof(){var e=o.eave===undefined?.7:o.eave,h=o.rh||2.1,rc2=o.rc?C.c(o.rc):C.c('#7d4032'),hw=W/2+e,dd=(D/2+e),mid=-D/2,q4=function(a5,t,yy){return pt(a5,mid+t,yy);},hx=rf==='hip'?Math.max(.3,hw-dd):hw,k5=h/dd,nn=Math.hypot(1,k5);
    K.quad([q4(-hw,dd,top-.12),q4(hw,dd,top-.12),q4(hx,0,top+h),q4(-hx,0,top+h)],[NF[0]*k5/nn,1/nn,NF[2]*k5/nn],rc2,o.rtin?5:9,sd,0,0,null,0,2*hw,undefined);K.quad([q4(-hw,-dd,top-.12),q4(hw,-dd,top-.12),q4(hx,0,top+h),q4(-hx,0,top+h)],[NB[0]*k5/nn,1/nn,NB[2]*k5/nn],rc2,o.rtin?5:9,sd);
    [-1,1].forEach(function(g){var nr=g>0?NR:NL,k6=h/Math.max(.4,hw-hx),n6=Math.hypot(1,k6);if(rf==='hip')K.quad([q4(g*hw,-dd,top-.12),q4(g*hw,dd,top-.12),q4(g*hx,0,top+h),q4(g*hx,0,top+h)],[nr[0]*k6/n6,1/n6,nr[2]*k6/n6],rc2,o.rtin?5:9,sd);
      else K.quad([q4(g*W/2,-D/2,top-.05),q4(g*W/2,D/2,top-.05),q4(g*W/2,0,top+h-.25),q4(g*W/2,0,top+h-.25)],nr,wc,7,sd,fin);});
    K.quad([q4(-hw,-dd,top-.14),q4(hw,-dd,top-.14),q4(hw,dd,top-.14),q4(-hw,dd,top-.14)],DN,C.grey,0,0);K.quad([q4(-hw,dd,top-.3),q4(hw,dd,top-.3),q4(hw,dd,top-.1),q4(-hw,dd,top-.1)],NF,C.dark,0,0);
    box(K,0,2*hx+.2,mid-.14,mid+.14,top+h-.1,.22,[rc2[0]*.7,rc2[1]*.7,rc2[2]*.7],0,{back:1});}
  // 陽台、鐵窗、冷氣、雨遮
  var bty=st===2?.2:r(),cage=st?0:.3,ac=st?.12:.34;
  for(var lv=0;lv<up;lv++)for(var b=0;b<nb;b++){var a=-W/2+(b+.5)*bw,ys=y+gh+lv*fh;
    // 著色器的 u 從哪一邊起算跟 a 的方向可能相反 → 陽台排列用「同一個 b」
    var bb=(NF[2]*c-NF[0]*s)>0?b:nb-1-b;
    if(bi(bb)){var w2=Math.min(bw-.12,bw*.94),dp=1.05;box(K,a,w2,0,dp,ys-.14,.2,C.con,7,{fin:2,bot:1});
      if(bty<.5)box(K,a,w2,dp-.12,dp,ys+.06,.95,wa,7,{fin:fin,back:1});else{K.quad([pt(a-w2/2,dp-.04,ys+.06),pt(a+w2/2,dp-.04,ys+.06),pt(a+w2/2,dp-.04,ys+1.08),pt(a-w2/2,dp-.04,ys+1.08)],NF,bty<.75?C.dark:C.steel,8,sd);}
      [-1,1].forEach(function(e){var x0=a+e*(w2/2-.05);if(bty<.5)box(K,x0,.1,0,dp-.1,ys+.06,.95,wa,7,{fin:fin,nf:1});else K.quad([pt(x0,0,ys+.06),pt(x0,dp,ys+.06),pt(x0,dp,ys+1.08),pt(x0,0,ys+1.08)],e>0?NR:NL,bty<.75?C.dark:C.steel,8,sd);});
      if(r()<.45){var pa=a+(r()-.5)*(w2-.8);box(Kn,pa,.62,dp-.02,dp+.2,ys+.62,.2,C.pot,0,{bot:1});box(Kn,pa,.7,dp-.06,dp+.26,ys+.8,.26,C.leaf,13);}
      if(r()<ac){box(Kn,a+w2*.3,.82,.08,.4,ys+.1,.6,C.white,0,{ft:10});}}
    else{var ww=Math.min(bw*.58,2.1),cg=r();if(cg<cage){var cw=ww+.3,cy=ys+.72,ch=1.8,cd=.5,gc=r()<.6?C.steel:C.white;
        box(Kn,a,cw,0,cd,cy,.05,gc,0,{bot:1});box(Kn,a,cw+.1,0,cd+.08,cy+ch,.05,gc,0,{bot:1});Kn.quad([pt(a-cw/2,cd,cy),pt(a+cw/2,cd,cy),pt(a+cw/2,cd,cy+ch),pt(a-cw/2,cd,cy+ch)],NF,gc,11,sd);
        [-1,1].forEach(function(e){var x0=a+e*cw/2;Kn.quad([pt(x0,0,cy),pt(x0,cd,cy),pt(x0,cd,cy+ch),pt(x0,0,cy+ch)],e>0?NR:NL,gc,11,sd);box(Kn,x0,.05,cd-.05,cd,cy,ch,gc,0,{nt:1});});
        if(r()<.5)box(Kn,a+(r()-.5)*.6,cw*.5,.08,cd-.08,cy+.05,.3,C.leaf,13);}
      else if(cg<cage+.22&&st!==1){var hc=r()<.5?C.tin[0]:C.tin[3],x1=ww/2+.2;K.quad([pt(a-x1,0,ys+2.62),pt(a+x1,0,ys+2.62),pt(a+x1,.62,ys+2.42),pt(a-x1,.62,ys+2.42)],[NF[0]*.3,.95,NF[2]*.3],hc,5,.1);K.quad([pt(a-x1,.62,ys+2.36),pt(a+x1,.62,ys+2.36),pt(a+x1,.62,ys+2.44),pt(a-x1,.62,ys+2.44)],NF,hc,0,0);}
      if(r()<ac){var xa=a+(r()<.5?-1:1)*ww*.22;box(Kn,xa,.84,.12,.46,ys+.14,.6,C.white,0,{ft:10,bot:1});box(Kn,xa,.9,0,.46,ys+.08,.05,C.grey,0,{bot:1});}}}
  // 落水管
  [r()*.3-.48,.5-r()*.12].forEach(function(e,n){if(n&&W<9)return;var xp=Math.round((e*W+W/2)/bw)*bw-W/2;xp=clamp(xp,-W/2+.1,W/2-.1);box(Kn,xp,.1,0,.1,y+(shop?gh:0),hh-(shop?gh:0)+.2,r()<.5?C.white:C.grey,0,{nt:1});});
  // 一樓：店家雨遮＋招牌；住家小雨遮
  if(shop){r();var ns=o.name!==undefined?1:Math.max(1,Math.round(W/7.5)),tcol=C.tin[Math.floor(r()*C.tin.length)];
    if(o.cvs)[0,1,2].forEach(function(k7){box(K,0,W+.3,0,.3,y+3.0+k7*.42,.42,C.c(o.cvs[k7]),0,{bot:1,nt:k7<2});});if(o.cvs)ns=1;for(var k=0;k<ns;k++){var sw=o.cvs?6.5:W/ns,sa2=o.cvs?0:-W/2+(k+.5)*sw,id=o.name!==undefined?o.name:hsNext(S),hw=Math.min(sw*.9,6.4),h2=hw*.19,ysn=y+3.08,col=id%4,row=Math.floor(id/4),u0=(col*512+2)/2048,u1=(col*512+510)/2048,v0=1-(row*96+94)/1024,v1=1-(row*96+2)/1024;h2=clamp(h2,.8,1.15);
      box(K,sa2,hw+.12,0,.34,ysn-.05,h2+.1,C.dark,0,{bot:1});var q0=pt(sa2-hw/2,.36,ysn),q1=pt(sa2+hw/2,.36,ysn);
      // 從路上看，字要由左到右：看著正面時左邊＝(up×n) 的反方向
      var lr=((q1[0]-q0[0])*NF[2]-(q1[2]-q0[2])*NF[0])>0;Q.s.add([[q0[0],ysn,q0[2]],[q1[0],ysn,q1[2]],[q1[0],ysn+h2,q1[2]],[q0[0],ysn+h2,q0[2]]],NF,lr?[[u0,v0],[u1,v0],[u1,v1],[u0,v1]]:[[u1,v0],[u0,v0],[u0,v1],[u1,v1]]);
      if(up>0&&!o.novert&&(k===0?r()<.8:r()<.4)){var va=sa2+(k?1:-1)*(sw/2-.25),vh=2.9,vw=.66,vy=y+gh+.7,X0=(id*73+1)/2048,X1=(id*73+71)/2048,Y0=1-1009/1024,Y1=1-691/1024,oo=.25;box(K,va,.16,oo,oo+vw+.06,vy-.04,vh+.08,C.dark,0,{bot:1});box(K,va,.08,0,oo,vy+.4,.08,C.dark,0);box(K,va,.08,0,oo,vy+vh-.5,.08,C.dark,0);
        [[1,NR],[-1,NL]].forEach(function(e){var xx=va+e[0]*.09,p0=pt(xx,oo+.03,0),p1=pt(xx,oo+.03+vw,0),lr2=((p1[0]-p0[0])*e[1][2]-(p1[2]-p0[2])*e[1][0])>0;Q.s.add([[p0[0],vy,p0[2]],[p1[0],vy,p1[2]],[p1[0],vy+vh,p1[2]],[p0[0],vy+vh,p0[2]]],e[1],lr2?[[X0,Y0],[X1,Y0],[X1,Y1],[X0,Y1]]:[[X1,Y0],[X0,Y0],[X0,Y1],[X1,Y1]]);});}}
    if(o.room===undefined||o.room>1.4){var aw=Math.min(1.35,(o.room||3)-.3);K.quad([pt(-W/2,.3,y+3.02),pt(W/2,.3,y+3.02),pt(W/2,aw,y+2.62),pt(-W/2,aw,y+2.62)],[NF[0]*.3,.95,NF[2]*.3],o.cvs?C.white:tcol,o.cvs?0:5,.1);K.quad([pt(-W/2,aw,y+2.44),pt(W/2,aw,y+2.44),pt(W/2,aw,y+2.64),pt(-W/2,aw,y+2.64)],NF,tcol,5,.1);}}
  else{K.quad([pt(-W*.3,0,y+2.95),pt(W*.3,0,y+2.95),pt(W*.3,.9,y+2.72),pt(-W*.3,.9,y+2.72)],[NF[0]*.3,.95,NF[2]*.3],C.tin[3],5,.1);}
  // 門前鋪面（貼著地形）＋機車、盆栽、矮牆
  var rm=Math.min(o.room===undefined?2.4:o.room,st===2?6:shop?4.6:3.4),gy=o.hf;if(gy&&rm>.5){var na=Math.max(2,Math.ceil(W/2.2)),no=Math.max(2,Math.ceil(rm/1.0)),ia,io,pw=W+(shop?.4:0);
    function gp(ia,io){var a3=-pw/2+pw*ia/na,o3=rm*io/no,p=pt(a3,o3,0),t=io/no;p[1]=Math.max(gy(p[0],p[2]),o.lift===undefined?-1e9:o.lift)+.13;return p;}
    for(ia=0;ia<na;ia++)for(io=0;io<no;io++)K.quad([gp(ia,io),gp(ia+1,io),gp(ia+1,io+1),gp(ia,io+1)],UPV,C.pave,6,sd,[io/no,io/no,(io+1)/no,(io+1)/no],shop?1:0);
    Q.pads.push({x:B.x,z:B.z,c:c,s:s,f:f,w:pw/2+.5,d:D/2,r:rm+.4});
    function gyA(a3,o3){var p=pt(a3,o3,0);return gy(p[0],p[2])+.13;}
    if(shop){var ns2=Math.floor(r()*Math.min(4,W/2.2));for(k=0;k<ns2&&rm>2.3;k++)hsScooter(Kn,-W/2+1+r()*(W*.4)+k*.75,rm-1.1,gyA(-W/2+1+k*.75,rm-1.1),r());}
    for(k=0;k<(shop?2:3);k++)if(r()<.6){var xa2=(k-.8)*W*.32+r()*.6,yp=gyA(xa2,.45);var ps=.75+r()*.5;box(Kn,xa2,.36*ps,.27,.27+.36*ps,yp-.1,.38,C.pot,0);for(var pq=0;pq<3;pq++){var p7=ps*(.62-.13*pq);box(Kn,xa2+(r()-.5)*.12,p7,.45-p7/2,.45+p7/2,yp+.24+pq*.26*ps,.34*ps,C.leaf,13,{back:1,sd:r()});}}
    if(st===2&&rm>1.0){var gw2=3.0,ga2=(r()-.5)*(W-4)*.6,wy=-1e9;for(k=0;k<=4;k++)wy=Math.max(wy,gyA(-W/2+W*k/4,rm));var wh=wy+1.9,sto=C.sto[Math.floor(r()*C.sto.length)];[[-W/2-2.2,ga2-gw2/2],[ga2+gw2/2,W/2+2.2]].forEach(function(e){if(e[1]-e[0]<.5)return;var lo9=Math.min(gyA(e[0],rm),gyA(e[1],rm))-.5;box(K,(e[0]+e[1])/2,e[1]-e[0],rm-.3,rm,lo9,wh-lo9,sto,7,{fin:4,back:1});box(K,(e[0]+e[1])/2,e[1]-e[0]+.12,rm-.38,rm+.08,wh,.14,C.con,0,{back:1});box(Kn,(e[0]+e[1])/2,e[1]-e[0]-.3,rm-1.1,rm-.4,wh-.9,1.6,C.leaf,13,{back:1});});
      [-1,1].forEach(function(e){box(K,ga2+e*(gw2/2+.2),.5,rm-.42,rm+.1,wy-.6,3.1,sto,7,{fin:4,back:1});});box(K,ga2,gw2+1.3,rm-.75,rm+.4,wy+2.5,.2,C.c('#5a3a2c'),0,{bot:1,back:1});var gd=r()<.5?C.c('#4a1713'):C.c('#2f3432');box(K,ga2,gw2,rm-.2,rm-.12,wy-.1,2.45,gd,0,{back:1});for(k=0;k<7;k++)box(Kn,ga2+(k-3)*gw2/7,.06,rm-.12,rm-.07,wy,2.3,C.c('#6d5a34'),0);}
    else if(!shop&&rm>1.7&&r()<.7&&Math.abs(gyA(-W/2,rm)-gyA(W/2,rm))<.7){var gw=1.7,ga=(r()-.5)*W*.4,yb=1e9;for(k=0;k<=4;k++)yb=Math.min(yb,gyA(-W/2+W*k/4,rm));[[-W/2,ga-gw/2],[ga+gw/2,W/2]].forEach(function(e){if(e[1]-e[0]>.6){var ym2=Math.min(gyA(e[0],rm),gyA(e[1],rm))-.4;box(K,(e[0]+e[1])/2,e[1]-e[0],rm-.18,rm,ym2,1.55,wa,7,{fin:fin===4?4:2,back:1,ct:C.con});}});}}
  // 機車：側面輪廓拉出厚度＋兩個八角輪
  function hsScooter(k2,a4,o4,y4,h){var bc=[C.c('#8a1f1c'),C.c('#26323f'),C.c('#b9b9b4'),C.c('#2f5a86'),C.c('#3a3a3c')][Math.floor(h*4.99)];
    function ext(pts,w,cc,x0){var n=pts.length,cx=0,cy=0;pts.forEach(function(p){cx+=p[0]/n;cy+=p[1]/n;});for(var u=0;u<n;u++){var p=pts[u],q2=pts[(u+1)%n],dx=q2[0]-p[0],dy=q2[1]-p[1],l=Math.hypot(dx,dy),nx=dy/l,ny=-dx/l;if((p[0]-cx)*nx+(p[1]-cy)*ny<0){nx=-nx;ny=-ny;}
        [1,-1].forEach(function(g){var A9=pt(x0+g*w/2,o4+p[0],y4+p[1]),B9=pt(x0+g*w/2,o4+q2[0],y4+q2[1]),M9=pt(x0+g*w/2,o4+cx,y4+cy);k2.quad([A9,B9,M9,M9],g>0?NR:NL,cc,0,0);});
        k2.quad([pt(x0-w/2,o4+p[0],y4+p[1]),pt(x0+w/2,o4+p[0],y4+p[1]),pt(x0+w/2,o4+q2[0],y4+q2[1]),pt(x0-w/2,o4+q2[0],y4+q2[1])],[NF[0]*nx,ny,NF[2]*nx],cc,0,0);}}
    function wheel(o5){var P9=[];for(var u=0;u<8;u++)P9.push([o5+Math.cos(u*.7854)*.25,.25+Math.sin(u*.7854)*.25]);ext(P9,.1,C.dark,a4);}
    wheel(-.6);wheel(.62);ext([[-.86,.52],[-.8,.78],[-.1,.74],[-.02,.36],[-.42,.34]],.3,bc,a4);ext([[-.1,.36],[-.1,.26],[.46,.26],[.42,.36]],.3,bc,a4);ext([[.3,.36],[.44,.98],[.56,1.0],[.78,.55],[.5,.3]],.26,bc,a4);
    ext([[-.84,.78],[-.8,.88],[-.12,.86],[-.08,.74]],.27,C.dark,a4);box(k2,a4,.62,o4+.4,o4+.46,y4+1.0,.05,C.dark,0,{back:1});box(k2,a4,.16,o4-.9,o4-.86,y4+.5,.14,C.c('#c9c9c4'),0,{back:1});}
  return true;}
// 把門前鋪面上的草、灌木、小樹拿掉（事後拿，不影響亂數順序）
function hsSweep(pads,meshes){if(!pads.length)return;var M=new THREE.Matrix4(),L=new THREE.Matrix4(),cc=new THREE.Color();meshes.forEach(function(o){for(var n=0;n<o.count;n++){o.getMatrixAt(n,M);var x=M.elements[12],z=M.elements[14],hit=false;for(var k=0;k<pads.length&&!hit;k++){var p=pads[k],dx=x-p.x,dz=z-p.z,a=dx*p.c+dz*p.s,b=(-dx*p.s+dz*p.c)*p.f-p.d;hit=Math.abs(a)<p.w&&b>-p.d*2-.5&&b<p.r;}
    if(hit){var q=o.count-1;o.getMatrixAt(q,L);o.setMatrixAt(n,L);if(o.instanceColor){o.getColorAt(q,cc);o.setColorAt(n,cc);}o.count--;n--;}}o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;});}
function hsFinK(Q,par){var R=[],g=Q.m.geo();if(g){var m=new THREE.Mesh(g,hsMat());m.castShadow=m.receiveShadow=true;par.add(m);R.push(m);}
  g=Q.n.geo();if(g){m=new THREE.Mesh(g,hsMat());m.receiveShadow=true;m.visible=false;par.add(m);HS.list.push({o:m,G:null});m.userData.hsn=1;}
  g=Q.s.geo();if(g){m=new THREE.Mesh(g,hsSignMat());par.add(m);m.userData.hss=1;}return R;}
function hsFin(S,par){for(var c in S.C)hsFinK(S.C[c],par);}
function hsFrame(){var L=HS.list,p=cam.position,lo=save.quality==='low'?20:HS.near;for(var i=0;i<L.length;i++){var o=L[i].o,s=o.geometry.boundingSphere;o.visible=s.center.distanceTo(p)-s.radius<lo;}}

/* 地標檔用的簡單介面：B＝{x,z,rot,w,d,lo,hi,i,lat 或 side}，正面朝路 */
function hsLM(B,o,hf){o.base=o.base===undefined?B.hi:o.base;o.lo=B.lo;o.seed=o.seed===undefined?hash(B.x*.173+B.z*.311):o.seed;var f=o.f||-(B.side||(B.lat>=0?1:-1));if(o.room===undefined){var la=Math.abs(-(B.x-PX[B.i])*Math.sin(TH[B.i])+(B.z-PZ[B.i])*Math.cos(TH[B.i]))-B.d/2,hw=CT.hw?CT.hw[B.i]:5;o.room=Math.max(0,Math.min(la-hw-1.7,4));}
  o.hf=hf;return hsHouse(HS.g,B.i,{x:B.x,z:B.z,w:B.w,d:B.d,rot:B.rot,f:f},o);}
// 在正面外 out 公尺、高 y 處掛一塊橫招牌
function hsPutSign(S,B,f,id,a,out,y,w,h){var Q=S.kit(B.i),c=Math.cos(B.rot),s=Math.sin(B.rot),b=f*(B.d/2+out),N3=[-s*f,0,c*f],P0=[a-w/2,a+w/2].map(function(q){return [B.x+q*c-b*s,B.z+q*s+b*c];}),col=id%4,row=Math.floor(id/4),u0=(col*512+2)/2048,u1=(col*512+510)/2048,v0=1-(row*96+94)/1024,v1=1-(row*96+2)/1024,lr=((P0[1][0]-P0[0][0])*N3[2]-(P0[1][1]-P0[0][1])*N3[0])>0;
  Q.s.add([[P0[0][0],y,P0[0][1]],[P0[1][0],y,P0[1][1]],[P0[1][0],y+h,P0[1][1]],[P0[0][0],y+h,P0[0][1]]],N3,lr?[[u0,v0],[u1,v0],[u1,v1],[u0,v1]]:[[u1,v0],[u0,v0],[u0,v1],[u1,v1]]);
  var bk=[N3[0]*-.12,N3[2]*-.12],D=hsPal().dark;Q.m.quad([[P0[0][0]+bk[0],y-.06,P0[0][1]+bk[1]],[P0[1][0]+bk[0],y-.06,P0[1][1]+bk[1]],[P0[1][0]+bk[0],y+h+.06,P0[1][1]+bk[1]],[P0[0][0]+bk[0],y+h+.06,P0[0][1]+bk[1]]],N3,D,0,0);}
function hsEnd(G){var S=HS.g;if(!S)return;HS.g=null;hsFin(S,G);var pads=[],vg=[];for(var c in S.C)pads=pads.concat(S.C[c].pads);if(!pads.length)return;G.traverse(function(o){if(o.isInstancedMesh&&/^v10(w|cw|g)/.test(v18Key(o.material)))vg.push(o);});hsSweep(pads,vg);}
