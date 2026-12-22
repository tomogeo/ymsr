/* ---------- v14r3 高級車（type 6～9）：多斷面曲面（loft）車身＋嵌入式燈組 ----------
   buildCarGeo(ti>=6) 直接交給 buildLux(ti,lvl)。做法：
   1. LUX[ti].S＝沿車長 x 的斷面表（每列 12 個數字，欄位見 LXK），斷面之間用單調三次 Hermite 平滑插值
   2. 每個斷面用固定點數取樣（下底→輪拱→車側→肩→車窗／蓋面→車頂中央），左右鏡像成一圈，相鄰斷面縫成網格；
      輪拱區把車側下緣抬到拱高、內側做黑色輪拱內襯；頭尾用「內縮圓角斷面＋平面封口」收尾
   3. 車窗、窗框、下底、輪拱內襯都是同一張曲面依區段指定材質（沒有疊貼、不會 z-fighting）
   4. lxRecess()：在曲面上沿投影方向挖洞（只重新三角化跟洞相交的那幾片），做出凹進去的燈窩／進氣口
      （深色燈殼＋側壁→鍍鉻反射杯／投射燈→LED 線→跟車身齊平的透明燈罩）。之後套到舊 6 台時沿用 lxRecess 的規格格式 */
var LXK=['x','yB','w','yW','tk','wS','yS','rS','wR','yR','rR','yT'];
// 斷面欄位：x 位置｜yB 下緣高｜w 腰線（最寬處）半寬｜yW 腰線高｜tk 下緣內收｜wS,yS 肩角（座艙段＝窗台腰線；引擎蓋段＝翼子板頂稜）｜rS 肩圓角
//          ｜wR,yR 第二角（座艙段＝車窗上緣／車頂側緣；蓋面段＝蓋面上的轉折）｜rR 圓角｜yT 中央頂高
// 其他：rL 下緣圓角、rW 腰線圓角、rE[後,前] 頭尾圓角、ws 擋風玻璃 x 範圍、rw 後窗、sw 側窗、ac 輪拱間隙、arch 'hex'＝六角輪拱、bs 黑色門檻
var LUX={
 6:{ // P92：圓溜背、蛙眼大燈、寬後臀、鴨尾
  rL:.07,rW:.32,rE:[.16,.13],ac:.075,bs:1,ws:[.06,.78],rw:[-1.80,-.62],sw:[-1.30,.78],
  S:[[-2.26,.30,.80,.56,.05,.70,.86,.12,.44,.95,.20,.975],
     [-1.98,.21,.89,.60,.06,.78,.93,.15,.50,1.02,.18,1.035],
     [-1.55,.12,.925,.62,.07,.76,.96,.17,.53,1.08,.16,1.11],
     [-1.10,.12,.925,.62,.07,.75,.98,.14,.57,1.165,.11,1.21],
     [-.40,.12,.895,.60,.07,.79,.99,.07,.61,1.25,.09,1.30],
     [.10,.12,.885,.58,.07,.815,.985,.05,.64,1.245,.09,1.295],
     [.78,.12,.895,.58,.07,.835,.97,.05,.74,.985,.04,.975],
     [1.31,.12,.905,.56,.07,.83,.905,.10,.60,.885,.10,.85],
     [1.85,.18,.88,.52,.06,.78,.80,.13,.50,.76,.12,.725],
     [2.26,.24,.76,.42,.05,.64,.58,.12,.40,.54,.12,.52]]},
 7:{ // R36：方正肌肉、長引擎蓋、C 柱鯊魚鰭、車尾 4 圓燈＋大尾翼
  rL:.05,rW:.22,rE:[.06,.07],ac:.08,bs:1,ws:[.13,.98],rw:[-1.50,-.74],sw:[-1.02,.98],
  S:[[-2.355,.28,.90,.62,.05,.87,1.0,.05,.70,1.045,.05,1.055],
     [-1.95,.20,.945,.64,.06,.90,1.02,.06,.70,1.06,.06,1.065],
     [-1.415,.13,.95,.64,.07,.885,1.03,.06,.66,1.12,.06,1.15],
     [-.74,.13,.935,.62,.07,.84,1.04,.05,.64,1.33,.07,1.36],
     [.13,.13,.925,.60,.07,.85,1.02,.05,.66,1.35,.07,1.38],
     [.98,.13,.94,.60,.07,.88,.99,.05,.78,1.0,.04,1.01],
     [1.365,.13,.95,.60,.07,.89,.955,.06,.70,.96,.05,.965],
     [1.90,.18,.935,.57,.06,.87,.90,.07,.66,.905,.06,.91],
     [2.355,.22,.87,.52,.05,.81,.81,.07,.60,.815,.06,.82]]},
 8:{ // V12S：現代藍寶堅尼風，極低極寬楔形、稜線銳利、六角輪拱
  rL:.035,rW:.12,rE:[.05,.05],ac:.07,arch:'hex',bs:1,ws:[-.16,.90],rw:[-1.10,-.70],sw:[-.70,.90],
  S:[[-2.275,.27,.90,.52,.04,.87,.90,.02,.60,.945,.03,.955],
     [-1.90,.20,.962,.56,.05,.915,.93,.022,.60,.975,.03,.985],
     [-1.345,.12,.975,.58,.06,.90,.955,.025,.59,1.005,.03,1.015],
     [-.80,.11,.925,.48,.08,.80,.935,.02,.56,1.10,.05,1.125],
     [-.36,.11,.915,.46,.08,.785,.905,.018,.55,1.125,.06,1.15],
     [.14,.11,.93,.46,.08,.805,.88,.018,.61,1.05,.05,1.08],
     [.90,.11,.955,.52,.06,.87,.86,.018,.73,.858,.02,.855],
     [1.275,.11,.975,.52,.06,.90,.86,.018,.60,.795,.03,.78],
     [1.80,.17,.95,.45,.06,.86,.71,.018,.54,.665,.03,.65],
     [2.275,.17,.80,.31,.04,.74,.445,.018,.48,.43,.02,.425]]},
 9:{ // RD28：戰機切面、金色座艙（含車頂玻璃）、主動尾翼、4 噴口
  rL:.02,rW:.05,rE:[.05,.05],ac:.075,bs:1,ws:[-.48,.85],rw:[-1.26,-.48],sw:[-1.0,.85],
  S:[[-2.20,.27,.88,.55,.10,.84,.90,.015,.60,.95,.015,.96],
     [-1.85,.19,.95,.58,.11,.90,.93,.015,.60,.97,.015,.975],
     [-1.35,.11,.975,.60,.12,.88,.95,.015,.58,.98,.015,.985],
     [-.45,.11,.93,.55,.12,.80,.92,.015,.52,1.12,.02,1.15],
     [0,.11,.93,.55,.12,.80,.91,.015,.54,1.13,.02,1.16],
     [.85,.11,.95,.55,.12,.86,.86,.015,.70,.88,.015,.88],
     [1.30,.11,.975,.52,.12,.90,.845,.015,.62,.80,.015,.80],
     [1.80,.17,.95,.46,.10,.86,.70,.015,.56,.68,.015,.70],
     [2.20,.17,.84,.36,.06,.78,.52,.015,.52,.54,.015,.55]]}
};
// 單調三次 Hermite（Fritsch–Carlson）：斷面表 → f(x) 回傳整列參數，不會過衝
function lxInterp(S){var n=S.length,xs=S.map(function(r){return r[0];}),M=[],i,c;
  for(c=1;c<LXK.length;c++){var ys=S.map(function(r){return r[c];}),d=[],t=[];
    for(i=0;i<n-1;i++)d.push((ys[i+1]-ys[i])/(xs[i+1]-xs[i]));
    t[0]=d[0];t[n-1]=d[n-2];for(i=1;i<n-1;i++)t[i]=d[i-1]*d[i]<=0?0:(d[i-1]+d[i])/2;
    for(i=0;i<n-1;i++){if(d[i]===0){t[i]=t[i+1]=0;continue;}var a=t[i]/d[i],b=t[i+1]/d[i],s=a*a+b*b;if(s>9){var k=3/Math.sqrt(s);t[i]=k*a*d[i];t[i+1]=k*b*d[i];}}
    M.push([ys,t]);}
  return function(x){x=clamp(x,xs[0],xs[n-1]);var i=0;while(i<n-2&&x>xs[i+1])i++;var h=xs[i+1]-xs[i],u=(x-xs[i])/h,u2=u*u,u3=u2*u,
    h00=2*u3-3*u2+1,h10=u3-2*u2+u,h01=-2*u3+3*u2,h11=u3-u2,o=[x];
    for(var c=0;c<M.length;c++){var ys=M[c][0],t=M[c][1];o.push(h00*ys[i]+h10*h*t[i]+h01*ys[i+1]+h11*h*t[i+1]);}return o;};}
// 圓角折線：每個角用二次貝茲（div 段），回傳密點＋每個角的中點索引
function lxRound(P,rad,div){var d=[P[0]],mid=[],n=P.length;
  for(var i=1;i<n-1;i++){var p=P[i],a=P[i-1],b=P[i+1],ax=a[0]-p[0],ay=a[1]-p[1],bx=b[0]-p[0],by=b[1]-p[1],la=Math.hypot(ax,ay)||1e-9,lb=Math.hypot(bx,by)||1e-9,r=Math.min(rad[i],la*.49,lb*.49);
    var x1=p[0]+ax/la*r,y1=p[1]+ay/la*r,x2=p[0]+bx/lb*r,y2=p[1]+by/lb*r;
    for(var k=0;k<=div;k++){var t=k/div,u=1-t;if(k*2===div)mid[i]=d.length;d.push([u*u*x1+2*u*t*p[0]+t*t*x2,u*u*y1+2*u*t*p[1]+t*t*y2]);}}
  d.push(P[n-1]);return {d:d,mid:mid};}
// 依「長度＋轉角」平均取樣 n 段（轉角處自動多放點，稜線才會利）
function lxResamp(pl,n,lam,out){var m=[0],L=pl.length,i,tn=[0];
  for(i=1;i<L-1;i++){var ax=pl[i][0]-pl[i-1][0],ay=pl[i][1]-pl[i-1][1],bx=pl[i+1][0]-pl[i][0],by=pl[i+1][1]-pl[i][1],la=Math.hypot(ax,ay),lb=Math.hypot(bx,by);
    tn.push(la>1e-7&&lb>1e-7?Math.acos(clamp((ax*bx+ay*by)/(la*lb),-1,1)):0);}tn.push(0);
  for(i=1;i<L;i++)m.push(m[i-1]+Math.hypot(pl[i][0]-pl[i-1][0],pl[i][1]-pl[i-1][1])+lam*(tn[i-1]+tn[i])*.5);
  var tot=m[L-1],j=1;
  for(var k=1;k<=n;k++){var tm=tot*k/n;if(k===n){out.push(pl[L-1].slice());break;}while(j<L-1&&m[j]<tm)j++;var f=(tm-m[j-1])/((m[j]-m[j-1])||1);out.push([pl[j-1][0]+(pl[j][0]-pl[j-1][0])*f,pl[j-1][1]+(pl[j][1]-pl[j-1][1])*f]);}}
// 一個斷面（右半，(z,y)）：下底 A、輪拱內壁 B、輪拱頂 C、車側 D1、肩 D2、車窗／蓋面 E、車頂 F
function lxSec(p,yA,zIn,L,C){var yB=p[1],w=p[2],tk=p[4],wS=Math.min(p[5],w-.002),yS=p[6],rS=p[7],wR=Math.min(p[8],wS-.01),yR=p[9],rR=p[10],yT=p[11],yW=clamp(p[3],yB+.03,yS-.03);
  var zA=Math.min(zIn,w-tk-L.rL*1.05);
  var R=lxRound([[zA,yB],[w-tk,yB],[w,yW],[wS,yS],[wR,yR],[wR*.42,yT],[0,yT]],[0,L.rL,L.rW,rS,rR,wR*.4,0],8),d=R.d,iB=R.mid[3],iR=R.mid[4];
  var yf=yS-rS-.035,yAc=Math.min(yA,yf-.02),k0=1,S0=d[0];
  if(yAc>yB+1e-4){while(k0<iB&&d[k0][1]<yAc)k0++;var f=(yAc-d[k0-1][1])/((d[k0][1]-d[k0-1][1])||1);S0=[d[k0-1][0]+(d[k0][0]-d[k0-1][0])*f,yAc];}else yAc=yB;
  var kF=k0;while(kF<iB&&d[kF][1]<yf)kF++;var g=(yf-d[kF-1][1])/((d[kF][1]-d[kF-1][1])||1),F=kF>k0?[d[kF-1][0]+(d[kF][0]-d[kF-1][0])*g,yf]:S0;
  var out=[[0,yB],[zA,yB],[zA,yAc],S0.slice()],lam=.07;
  lxResamp([S0].concat(d.slice(k0,kF)).concat([F]),C.n1,lam,out);
  lxResamp([F].concat(d.slice(kF,iB+1)),C.n2,lam,out);
  lxResamp(d.slice(iB,iR+1),C.nG,lam,out);
  lxResamp(d.slice(iR),C.nT,lam*.5,out);
  return out;}
function buildLux(ti,lvl){var T0=performance.now(),TT=[];function tk(n){TT.push(n+':'+Math.round(performance.now()-T0));}
  var T=TYPES[ti],L=LUX[ti],low=lvl===0,md=lvl>=1,hi=lvl===2,Ln=T.Ln,W=T.W,R=T.R,i,j,k;
  var C=[{n1:2,n2:1,nG:2,nT:3,ds:.46,na:4,nE:1},{n1:4,n2:2,nG:3,nT:4,ds:.22,na:6,nE:2},{n1:6,n2:3,nG:4,nT:7,ds:.13,na:9,nE:3}][lvl];
  var Jh=3+C.n1+C.n2+C.nG+C.nT,J2=2*Jh,F=lxInterp(L.S),S=L.S,x0=S[0][0],x1=S[S.length-1][0],ra=R+L.ac,FW=.035;
  var wz=W/2-.03-T.ww/2,zIn=wz-T.ww/2*Math.cos(.5)-R*Math.sin(.5)-.035;
  var P={body:[],black:[],glass:[],trim:[],head:[],beam:[],tail:[],red:[],chrome:[],lens:[],mesh:[],ti:[],tire:[],rim:[],cal:[]};
  // ---- 輪拱高度 yA(x)：圓拱或六角拱（都保證包住輪胎＋轉向間隙）
  function archY(x,yB){var best=yB;[T.wf,T.wr].forEach(function(wc){var dx=Math.abs(x-wc),y;if(dx>=ra*1.25)return;
      if(L.arch==='hex'){var yt=R+ra*.96,k2=(yt-(R-.06))/(ra*.62);y=Math.min(yt,yt-(dx-ra*.42)*k2);var rc=R+.045;if(dx<rc)y=Math.max(y,R+Math.sqrt(rc*rc-dx*dx));}
      else y=dx<ra?R+Math.sqrt(ra*ra-dx*dx):-1;
      if(y>best)best=y;});return best;}
  // ---- 斷面位置
  var xs=[],xa=x0+L.rE[0],xb=x1-L.rE[1];function ad(x){if(x>=xa-1e-6&&x<=xb+1e-6)xs.push(x);}
  S.forEach(function(r){ad(r[0]);});ad(xa);ad(xb);
  [L.ws,L.rw,L.sw].forEach(function(g){if(g){ad(g[0]);ad(g[1]);ad(g[0]+FW);ad(g[1]-FW);}});
  [T.wf,T.wr].forEach(function(wc){var yB=F(wc)[1],xe=0;for(var t=0;t<=1.3;t+=.0025)if(archY(wc+t*ra,yB)>yB+1e-4)xe=t*ra;
    for(k=0;k<=C.na;k++){var th=Math.PI*k/C.na;ad(wc+xe*Math.cos(th));}
    if(L.arch==='hex'){ad(wc+ra*.42);ad(wc-ra*.42);}});
  xs.sort(function(a,b){return a-b;});var xs2=[];xs.forEach(function(x){if(!xs2.length||x-xs2[xs2.length-1]>.009)xs2.push(x);});
  var xs3=[];for(i=0;i<xs2.length;i++){if(i){var g2=xs2[i]-xs2[i-1],nf=Math.floor(g2/C.ds);for(k=1;k<=nf;k++)xs3.push(xs2[i-1]+g2*k/(nf+1));}xs3.push(xs2[i]);}
  // ---- 每個斷面 → 一圈 3D 點（j 0..Jh 右半：下中央→頂中央；Jh+1..J2-1 左半鏡像）
  var rings=[],rx=[],nend=[];
  function inset(p,d){var q=p.slice();q[1]+=d;q[2]-=d;q[5]-=d;q[6]-=d;q[8]-=d;q[9]-=d;q[11]-=d;q[7]=Math.max(.004,q[7]-d*.6);q[10]=Math.max(.004,q[10]-d*.6);return q;}
  function ring(x,p,yA){var h=lxSec(p,yA,zIn,L,C),r=[];for(j=0;j<=Jh;j++)r.push([x,h[j][1],h[j][0]]);for(j=Jh+1;j<J2;j++){var m=h[J2-j];r.push([x,m[1],-m[0]]);}return r;}
  var pR=F(xa),pF=F(xb);
  for(k=C.nE;k>=1;k--){var th=Math.PI/2*k/C.nE;rings.push(ring(xa-L.rE[0]*Math.sin(th),inset(pR,L.rE[0]*(1-Math.cos(th))),0));}
  xs3.forEach(function(x){var p=F(x);rings.push(ring(x,p,archY(x,p[1])));});
  for(k=1;k<=C.nE;k++){var th2=Math.PI/2*k/C.nE;rings.push(ring(xb+L.rE[1]*Math.sin(th2),inset(pF,L.rE[1]*(1-Math.cos(th2))),0));}
  var NS=rings.length;tk('rings');
  // ---- 網格頂點與法線（中央差分；頭尾封口那圈＝±x）
  var VP=[],VN=[],TR=[],TM=[],RID=[],CUTT={};   // RID[i][j]＝頂點編號（同一圈重合的點共用一個，拓撲才乾淨）
  for(i=0;i<NS;i++){RID.push([]);for(j=0;j<J2;j++){var a=rings[i][j],pv=j?rings[i][j-1]:null;
    if(pv&&Math.abs(pv[1]-a[1])+Math.abs(pv[2]-a[2])<1e-6){RID[i].push(RID[i][j-1]);continue;}
    if(j===J2-1){var f0=rings[i][0];if(Math.abs(f0[1]-a[1])+Math.abs(f0[2]-a[2])<1e-6){RID[i].push(RID[i][0]);continue;}}
    RID[i].push(VP.length/3);VP.push(a[0],a[1],a[2]);
    var jp=rings[i][(j+1)%J2],jm=rings[i][(j+J2-1)%J2],e=2;while(Math.hypot(jp[1]-jm[1],jp[2]-jm[2])<1e-5&&e<5){jp=rings[i][(j+e)%J2];jm=rings[i][(j+J2-e)%J2];e++;}
    var ip=rings[Math.min(NS-1,i+1)][j],im=rings[Math.max(0,i-1)][j],dix=ip[0]-im[0],diy=ip[1]-im[1],diz=ip[2]-im[2],djx=jp[0]-jm[0],djy=jp[1]-jm[1],djz=jp[2]-jm[2];
    var nx=diy*djz-diz*djy,ny=diz*djx-dix*djz,nz=dix*djy-diy*djx,nl=Math.hypot(nx,ny,nz);
    if(i===0||i===NS-1||nl<1e-9){nx=i<NS/2?-1:1;ny=0;nz=0;nl=1;}VN.push(nx/nl,ny/nl,nz/nl);}}
  function sMat(s,xm){if(s<3)return 'black';var e=s-3;
    if(e<C.n1)return (L.bs&&e===0&&C.n1>=4&&xm>T.wr+ra&&xm<T.wf-ra)?'black':'body';e-=C.n1;if(e<C.n2)return 'body';e-=C.n2;
    function inR(g){return g&&xm>g[0]&&xm<g[1];}function nE(g){return xm<g[0]+FW||xm>g[1]-FW;}
    if(e<C.nG){if(inR(L.sw))return ((C.nG>=3&&(e===0||e===C.nG-1))||nE(L.sw))?'black':'glass';return 'body';}e-=C.nG;
    var gg=inR(L.ws)?L.ws:(inR(L.rw)?L.rw:null);if(gg)return (e===0||nE(gg))?'black':'glass';return 'body';}
  function vp(id){return [VP[id*3],VP[id*3+1],VP[id*3+2]];}
  function tri(a,b,c,m,want){if(a===b||b===c||a===c)return;var A=vp(a),B=vp(b),Cc=vp(c),fx=(B[1]-A[1])*(Cc[2]-A[2])-(B[2]-A[2])*(Cc[1]-A[1]),fy=(B[2]-A[2])*(Cc[0]-A[0])-(B[0]-A[0])*(Cc[2]-A[2]),fz=(B[0]-A[0])*(Cc[1]-A[1])-(B[1]-A[1])*(Cc[0]-A[0]);
    if(Math.hypot(fx,fy,fz)<1e-11)return;if(want&&fx*want<0){var t=b;b=c;c=t;}TR.push(a,b,c);TM.push(m);}
  for(i=0;i<NS-1;i++){var xm=(rings[i][0][0]+rings[i+1][0][0])/2;for(j=0;j<J2;j++){var s=j<Jh?j:J2-1-j,m2=sMat(s,xm),j1=(j+1)%J2,A=RID[i][j],B=RID[i+1][j],Cc=RID[i+1][j1],D=RID[i][j1];tri(A,B,Cc,m2);tri(A,Cc,D,m2);}}
  // 頭尾平面封口（只用最後一圈的點，跟曲面共點，不會有縫）
  [0,NS-1].forEach(function(ri){var ids=[],pts=[];for(j=0;j<J2;j++){var id=RID[ri][j];if(ids.length&&ids[ids.length-1]===id)continue;ids.push(id);pts.push(new THREE.Vector2(VP[id*3+2],VP[id*3+1]));}
    if(ids.length>1&&ids[0]===ids[ids.length-1]){ids.pop();pts.pop();}
    THREE.ShapeUtils.triangulateShape(pts,[]).forEach(function(f){tri(ids[f[0]],ids[f[1]],ids[f[2]],'body',ri?1:-1);});});
  var alive=[];for(i=0;i<TM.length;i++)alive.push(1);
  function fnrm(t){var a=TR[t*3],b=TR[t*3+1],c=TR[t*3+2],ax=VP[b*3]-VP[a*3],ay=VP[b*3+1]-VP[a*3+1],az=VP[b*3+2]-VP[a*3+2],bx=VP[c*3]-VP[a*3],by=VP[c*3+1]-VP[a*3+1],bz=VP[c*3+2]-VP[a*3+2];
    return [ay*bz-az*by,az*bx-ax*bz,ax*by-ay*bx];}
  // ---- 投影軸：o＝朝外方向、u／v＝平面座標
  var AX={f:{o:[1,0,0],u:[0,0,1],v:[0,1,0],r:function(c){return c[0]>.2;}},r:{o:[-1,0,0],u:[0,0,1],v:[0,1,0],r:function(c){return c[0]<-.2;}},
    s:{o:[0,0,1],u:[1,0,0],v:[0,1,0],r:function(c){return c[2]>.15;}},sl:{o:[0,0,-1],u:[1,0,0],v:[0,1,0],r:function(c){return c[2]<-.15;}},
    t:{o:[0,1,0],u:[1,0,0],v:[0,0,1],r:function(c){return c[1]>.45;}}};
  function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
  function proj(ax,id){var x=VP[id*3],y=VP[id*3+1],z=VP[id*3+2];return [x*ax.u[0]+y*ax.u[1]+z*ax.u[2],x*ax.v[0]+y*ax.v[1]+z*ax.v[2]];}
  function bary(p,a,b,c){var v0x=b[0]-a[0],v0y=b[1]-a[1],v1x=c[0]-a[0],v1y=c[1]-a[1],v2x=p[0]-a[0],v2y=p[1]-a[1],den=v0x*v1y-v1x*v0y;if(Math.abs(den)<1e-14)return null;
    var v=(v2x*v1y-v1x*v2y)/den,w=(v0x*v2y-v2x*v0y)/den;return [1-v-w,v,w];}
  function inPl(pl,x,y){var c=false;for(var a=0,b=pl.length-1;a<pl.length;b=a++){var p1=pl[a],p2=pl[b];if((p1[1]>y)!==(p2[1]>y)&&x<(p2[0]-p1[0])*(y-p1[1])/(p2[1]-p1[1])+p1[0])c=!c;}return c;}
  function segX(a,b,c,d){function o(p,q,r){return (q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);}var d1=o(c,d,a),d2=o(c,d,b),d3=o(a,b,c),d4=o(a,b,d);return ((d1>0)!==(d2>0))&&((d3>0)!==(d4>0));}
  // 曲面上找點：沿 ax 方向看過去最外面那片（給細節定位用）
  var QC={};
  function qsurf(an,u,v){var ax=AX[an],c=QC[an];
    if(!c){c=QC[an]={};for(var t=0;t<TM.length;t++){if(!alive[t])continue;var fn=fnrm(t),l=Math.hypot(fn[0],fn[1],fn[2]);if(l<1e-12||dot(fn,ax.o)/l<.02)continue;var ids=[TR[t*3],TR[t*3+1],TR[t*3+2]],ctr=vp(ids[0]);if(!ax.r(ctr))continue;
      var e0={ids:ids,q:ids.map(function(id){return proj(ax,id);})},u0=Math.floor(Math.min(e0.q[0][0],e0.q[1][0],e0.q[2][0])*10),u1=Math.floor(Math.max(e0.q[0][0],e0.q[1][0],e0.q[2][0])*10),v0=Math.floor(Math.min(e0.q[0][1],e0.q[1][1],e0.q[2][1])*10),v1=Math.floor(Math.max(e0.q[0][1],e0.q[1][1],e0.q[2][1])*10);
      for(var cu=u0;cu<=u1;cu++)for(var cv=v0;cv<=v1;cv++)(c[cu+'_'+cv]||(c[cu+'_'+cv]=[])).push(e0);}}   // 0.1 m 格子桶，查詢只看同一格
    c=c[Math.floor(u*10)+'_'+Math.floor(v*10)]||[];
    var best=null,bd=-1e9;for(var k=0;k<c.length;k++){var e=c[k],b=bary([u,v],e.q[0],e.q[1],e.q[2]);if(!b||b[0]<-1e-6||b[1]<-1e-6||b[2]<-1e-6)continue;
      var p=[0,0,0],n=[0,0,0];for(var q=0;q<3;q++)for(var a=0;a<3;a++){p[a]+=VP[e.ids[q]*3+a]*b[q];n[a]+=VN[e.ids[q]*3+a]*b[q];}var dd=dot(p,ax.o);if(dd>bd){bd=dd;var nl=Math.hypot(n[0],n[1],n[2])||1;best={p:p,n:[n[0]/nl,n[1]/nl,n[2]/nl]};}}
    return best;}
  // ---- 挖洞：只把跟輪廓相交的三角形拿掉，外圈邊界＋輪廓（洞）重新三角化；回傳洞內的貼面函式 lift(u,v)
  function cut(an,OLS){var ax=AX[an],nV=VP.length/3,U=[],k,t;QC={};   // OLS＝同一投影軸的所有輪廓，一次挖
    for(k=0;k<nV;k++)U.push(proj(ax,k));
    var pat=[],inP={},BB=OLS.map(function(ol){var bb=[1e9,1e9,-1e9,-1e9];ol.forEach(function(q){bb[0]=Math.min(bb[0],q[0]);bb[1]=Math.min(bb[1],q[1]);bb[2]=Math.max(bb[2],q[0]);bb[3]=Math.max(bb[3],q[1]);});return bb;});
    var FC=[];function facing(t){if(FC[t]!==undefined)return FC[t];if(TM[t]!=='body')return FC[t]=false;var fn=fnrm(t),l=Math.hypot(fn[0],fn[1],fn[2]),i0=TR[t*3];return FC[t]=l>1e-12&&(fn[0]*ax.o[0]+fn[1]*ax.o[1]+fn[2]*ax.o[2])/l>.03&&ax.r([VP[i0*3],VP[i0*3+1],VP[i0*3+2]]);}
    for(t=0;t<TM.length;t++){if(!alive[t]||!facing(t))continue;var a=U[TR[t*3]],b=U[TR[t*3+1]],c=U[TR[t*3+2]],hit=false;
      for(var oi=0;oi<OLS.length&&!hit;oi++){var ol=OLS[oi],bb=BB[oi];
        if(Math.max(a[0],b[0],c[0])<bb[0]||Math.min(a[0],b[0],c[0])>bb[2]||Math.max(a[1],b[1],c[1])<bb[1]||Math.min(a[1],b[1],c[1])>bb[3])continue;
        hit=inPl(ol,a[0],a[1])||inPl(ol,b[0],b[1])||inPl(ol,c[0],c[1]);
        for(k=0;!hit&&k<ol.length;k++){var bc=bary(ol[k],a,b,c);if(bc&&bc[0]>=0&&bc[1]>=0&&bc[2]>=0)hit=true;var o1=ol[k],o2=ol[(k+1)%ol.length];if(segX(o1,o2,a,b)||segX(o1,o2,b,c)||segX(o1,o2,c,a))hit=true;}}
      if(hit){pat.push(t);inP[t]=1;}}
    if(!pat.length)return null;
    var pinch;
    function loops(){var nx={},cnt={};pinch={};pat.forEach(function(t){for(var e=0;e<3;e++){cnt[TR[t*3+e]+'_'+TR[t*3+(e+1)%3]]=1;}});
      pat.forEach(function(t){for(var e=0;e<3;e++){var a=TR[t*3+e],b=TR[t*3+(e+1)%3];if(!cnt[b+'_'+a]){if(nx[a]!==undefined)pinch[a]=1;nx[a]=b;}}});
      var used={},out=[];for(var s in nx){s=+s;if(used[s])continue;var lp=[],v=s,g=0;while(!used[v]&&g++<5000){used[v]=1;lp.push(v);v=nx[v];if(v===undefined)break;}if(lp.length>2)out.push(lp);}return out;}
    function area(lp){var s=0;for(var q=0;q<lp.length;q++){var a=U[lp[q]],b=U[lp[(q+1)%lp.length]];s+=a[0]*b[1]-b[0]*a[1];}return Math.abs(s);}
    var lps=loops();
    for(var it=0;it<6&&Object.keys(pinch).length;it++){   // 頂點夾擠（兩塊只靠一點相連）：把那點周圍的三角形也納進來
      for(t=0;t<TM.length;t++){if(!alive[t]||inP[t]||!facing(t))continue;if(pinch[TR[t*3]]||pinch[TR[t*3+1]]||pinch[TR[t*3+2]]){pat.push(t);inP[t]=1;}}lps=loops();}
    if(Object.keys(pinch).length){if(window.__luxDbg)console.warn('lux cut: pinch',ti,an);return null;}
    // 洞內貼面資料（拿掉前先記下原本的三角形）
    var PT=pat.map(function(t){var ids=[TR[t*3],TR[t*3+1],TR[t*3+2]];return {q:ids.map(function(id){return U[id];}),p:ids.map(vp),n:ids.map(function(id){return [VN[id*3],VN[id*3+1],VN[id*3+2]];}),m:TM[t]};});
    var PB={};PT.forEach(function(e){var u0=Math.floor(Math.min(e.q[0][0],e.q[1][0],e.q[2][0])*20),u1=Math.floor(Math.max(e.q[0][0],e.q[1][0],e.q[2][0])*20),v0=Math.floor(Math.min(e.q[0][1],e.q[1][1],e.q[2][1])*20),v1=Math.floor(Math.max(e.q[0][1],e.q[1][1],e.q[2][1])*20);
      for(var cu=u0;cu<=u1;cu++)for(var cv=v0;cv<=v1;cv++)(PB[cu+'_'+cv]||(PB[cu+'_'+cv]=[])).push(e);});
    function find(u,v){var L4=PB[Math.floor(u*20)+'_'+Math.floor(v*20)]||PT,best=null,bs=-1e9;for(var pass=0;pass<2;pass++){for(var k=0;k<L4.length;k++){var e=L4[k],b=bary([u,v],e.q[0],e.q[1],e.q[2]);if(!b)continue;var mn=Math.min(b[0],b[1],b[2]);if(mn>bs){bs=mn;best=[e,b];}if(mn>=-1e-7)return best;}L4=PT;}return best;}
    function lift(u,v){var f=find(u,v);if(!f)return null;var e=f[0],b=f[1];if(Math.min(b[0],b[1],b[2])<0){b=b.map(function(x){return Math.max(0,x);});var s=b[0]+b[1]+b[2];b=b.map(function(x){return x/s;});}
      var p=[0,0,0],n=[0,0,0];for(var q=0;q<3;q++)for(var a=0;a<3;a++){p[a]+=e.p[q][a]*b[q];n[a]+=e.n[q][a]*b[q];}var nl=Math.hypot(n[0],n[1],n[2])||1;return {p:p,n:[n[0]/nl,n[1]/nl,n[2]/nl],m:e.m};}
    // 外圈／內圈分類：外圈＝不在別圈裡；內圈（原本就有的洞或不能動的小片）當洞保留
    lps.sort(function(a,b){return area(b)-area(a);});
    var LP=lps.map(function(l){return l.map(function(id){return U[id];});}),par=lps.map(function(l,i){for(var j=i-1;j>=0;j--){var q=U[l[0]];if(inPl(LP[j],q[0],q[1]))return j;}return -1;});
    var okO=[];
    lps.forEach(function(lp,i){if(par[i]>=0&&par[par[i]]<0)return;if(par[i]>=0)return;   // 只處理最外圈
      var inner=lps.filter(function(l2,j){return par[j]===i;}),hs=OLS.filter(function(ol){return okO.indexOf(ol)<0&&inPl(LP[i],ol[0][0],ol[0][1]);});
      var ids=lp.slice(),pts=lp.map(function(id){return U[id];}),holes=[];
      hs.forEach(function(ol){var h=[];ol.forEach(function(q){var L2=lift(q[0],q[1]);ids.push(VP.length/3);pts.push(q);VP.push(L2.p[0],L2.p[1],L2.p[2]);VN.push(L2.n[0],L2.n[1],L2.n[2]);h.push(new THREE.Vector2(q[0],q[1]));});holes.push(h);});
      inner.forEach(function(l2){var h=[];l2.forEach(function(id){ids.push(id);pts.push(U[id]);h.push(new THREE.Vector2(U[id][0],U[id][1]));});holes.push(h);});
      var fs=THREE.ShapeUtils.triangulateShape(lp.map(function(id){return new THREE.Vector2(U[id][0],U[id][1]);}),holes);
      fs.forEach(function(f){var I=[ids[f[0]],ids[f[1]],ids[f[2]]],a=vp(I[0]),b=vp(I[1]),c=vp(I[2]),fn=[(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])];
        if(dot(fn,ax.o)<0){var tq=I[1];I[1]=I[2];I[2]=tq;}var q0=[pts[f[0]],pts[f[1]],pts[f[2]]],L3=lift((q0[0][0]+q0[1][0]+q0[2][0])/3,(q0[0][1]+q0[1][1]+q0[2][1])/3);
        TR.push(I[0],I[1],I[2]);TM.push(L3?L3.m:'body');alive.push(1);CUTT[TM.length-1]=1;});
      okO=okO.concat(hs);});
    // 拿掉被取代的三角形（被當內圈保留的小片不在 pat 裡，不受影響）
    pat.forEach(function(t){alive[t]=0;});
    lift.ok=function(ol){return okO.indexOf(ol)>=0;};
    if(window.__luxDbg)console.warn('lux cut',ti,an,'outlines',OLS.length,'ok',okO.length,'loops',lps.length,'pat',pat.length,OLS.filter(function(o){return okO.indexOf(o)<0;}).map(function(o){return JSON.stringify(o[0]);}).join(' '));
    return lift;}
  // ---- 原始三角形輸出（燈組零件）
  var RAW={};
  function rawT(key,a,b,c,na,nb,nc,want){var fx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),fy=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),fz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    if(Math.hypot(fx,fy,fz)<1e-12)return;if(want&&fx*want[0]+fy*want[1]+fz*want[2]<0){var t=b;b=c;c=t;t=nb;nb=nc;nc=t;}
    var r=RAW[key]||(RAW[key]={p:[],n:[]});r.p.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);
    if(!na){var l=Math.hypot(fx,fy,fz),s=want&&fx*want[0]+fy*want[1]+fz*want[2]<0?-1:1;na=nb=nc=[fx/l*s,fy/l*s,fz/l*s];}
    r.n.push(na[0],na[1],na[2],nb[0],nb[1],nb[2],nc[0],nc[1],nc[2]);}
  function sub2(tris,me){for(var it=0;it<5;it++){var o=[],sp=false;for(var q=0;q<tris.length;q++){var t=tris[q],l0=Math.hypot(t[0][0]-t[1][0],t[0][1]-t[1][1]),l1=Math.hypot(t[1][0]-t[2][0],t[1][1]-t[2][1]),l2=Math.hypot(t[2][0]-t[0][0],t[2][1]-t[0][1]),lm=Math.max(l0,l1,l2);
      if(lm<=me){o.push(t);continue;}sp=true;var A=t[0],B=t[1],Cc=t[2];
      if(l0===lm){var m=[(A[0]+B[0])/2,(A[1]+B[1])/2];o.push([A,m,Cc],[m,B,Cc]);}else if(l1===lm){var m1=[(B[0]+Cc[0])/2,(B[1]+Cc[1])/2];o.push([A,B,m1],[A,m1,Cc]);}else{var m2=[(Cc[0]+A[0])/2,(Cc[1]+A[1])/2];o.push([A,B,m2],[m2,B,Cc]);}}
    tris=o;if(!sp)break;}return tris;}
  // 平面多邊形（可帶洞）→ 貼在曲面上、往內 dep
  function plate(lift,ax,key,poly,dep,holes,me){var cont=poly.map(function(q){return new THREE.Vector2(q[0],q[1]);}),hs=(holes||[]).map(function(h){return h.map(function(q){return new THREE.Vector2(q[0],q[1]);});});
    var all=poly.concat.apply(poly,holes||[]),fs=THREE.ShapeUtils.triangulateShape(cont,hs),tris=fs.map(function(f){return [all[f[0]],all[f[1]],all[f[2]]];});
    tris=sub2(tris,me||(low?.2:(hi?.06:.09)));
    tris.forEach(function(t){var L3=t.map(function(q){return lift(q[0],q[1]);});if(!L3[0]||!L3[1]||!L3[2])return;
      var pp=L3.map(function(l){return [l.p[0]-ax.o[0]*dep,l.p[1]-ax.o[1]*dep,l.p[2]-ax.o[2]*dep];}),nn=[(L3[0].n[0]+L3[1].n[0]+L3[2].n[0]),(L3[0].n[1]+L3[1].n[1]+L3[2].n[1]),(L3[0].n[2]+L3[1].n[2]+L3[2].n[2])];
      rawT(key,pp[0],pp[1],pp[2],L3[0].n,L3[1].n,L3[2].n,nn);});}
  function stripPl(pl,w){var Lf=[],Rt=[],n=pl.length;for(var i=0;i<n;i++){var a=pl[Math.max(0,i-1)],c=pl[Math.min(n-1,i+1)],dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;Lf.push([pl[i][0]+nx*w/2,pl[i][1]+ny*w/2]);Rt.push([pl[i][0]-nx*w/2,pl[i][1]-ny*w/2]);}return Lf.concat(Rt.reverse());}
  function strip(lift,ax,key,pl,w,dep){var me=low?.12:(hi?.035:.05),q=[pl[0]];
    for(var i=1;i<pl.length;i++){var A=pl[i-1],B=pl[i],n=Math.max(1,Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1])/me));for(var u=1;u<=n;u++)q.push([A[0]+(B[0]-A[0])*u/n,A[1]+(B[1]-A[1])*u/n]);}
    var n2=q.length,sp=stripPl(q,w);for(i=0;i<n2-1;i++){var a=[sp[i],sp[i+1],sp[2*n2-2-i],sp[2*n2-1-i]].map(function(z){return lift(z[0],z[1]);});if(a.some(function(z){return !z;}))continue;
      var pp=a.map(function(l){return [l.p[0]-ax.o[0]*dep,l.p[1]-ax.o[1]*dep,l.p[2]-ax.o[2]*dep];});rawT(key,pp[0],pp[1],pp[2],a[0].n,a[1].n,a[2].n,a[0].n);rawT(key,pp[0],pp[2],pp[3],a[0].n,a[2].n,a[3].n,a[0].n);}}
  function circ(u,v,r,n,ry){var o=[];n=n||(low?8:(hi?18:12));for(var i=0;i<n;i++){var t=i/n*Math.PI*2;o.push([u+Math.cos(t)*r,v+Math.sin(t)*(ry||r)]);}return o;}
  function grow(pts,d){var n=pts.length,A=0,o=[];for(var i=0;i<n;i++){var a=pts[i],b=pts[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1];}var sg=A>0?1:-1;
    for(i=0;i<n;i++){var p0=pts[(i+n-1)%n],p1=pts[i],p2=pts[(i+1)%n],d1x=p1[0]-p0[0],d1y=p1[1]-p0[1],l1=Math.hypot(d1x,d1y)||1,d2x=p2[0]-p1[0],d2y=p2[1]-p1[1],l2=Math.hypot(d2x,d2y)||1;
      var n1x=sg*d1y/l1,n1y=-sg*d1x/l1,n2x=sg*d2y/l2,n2y=-sg*d2x/l2,k=d/Math.max(.35,1+n1x*n2x+n1y*n2y);o.push([p1[0]+(n1x+n2x)*k,p1[1]+(n1y+n2y)*k]);}return o;}
  var hg=[],tg=[],NOZ=[];
  // ==== 嵌入式燈組／凹槽 ====
  // e＝{ax:'f'|'r'|'s'|'t', ol:[[u,v]..]（右側；前後 u＝z、v＝y；側面 u＝x、v＝y）, c:1＝置中不鏡像, dep 深度, hs 燈殼材質（black／red）,
  //     lens:1 透明燈罩, glow:[u,v] 夜間光暈, it:[ ['led',折線,寬]｜['beam',u,v,r]｜['bowl',u,v,r]｜['ring',材質,u,v,r0,r1,深度,邊數]｜['poly',材質,點,深度]｜['slat',條數,材質]｜['hex',材質,大小] ] }
  var REC=[];
  function lxRecess(e){var sides=e.c?[1]:[1,-1];   // 第一步：登記（之後同軸的一起挖）
    sides.forEach(function(sd){var an=e.ax,ol=e.ol;
      if(sd<0){if(an==='s')an='sl';else if(an==='t')ol=ol.map(function(q){return [q[0],-q[1]];}).reverse();else ol=ol.map(function(q){return [-q[0],q[1]];}).reverse();}
      REC.push({e:e,sd:sd,an:an,ol:ol});});}
  function lxRecessBuild(){var byA={};REC.forEach(function(r){(byA[r.an]||(byA[r.an]=[])).push(r);});
   ['f','r','t','s','sl'].forEach(function(an2){var list=byA[an2];if(!list)return;var lift=cut(an2,list.map(function(r){return r.ol;}));if(!lift)return;
    list.forEach(function(r){if(!lift.ok(r.ol))return;var e=r.e,sd=r.sd,an=r.an,ol=r.ol;
      var ax=AX[an],mu=function(q){return sd<0&&an!=='sl'?(an==='t'?[q[0],-q[1]]:[-q[0],q[1]]):q;},mp=function(pl){return pl.map(mu);};
      var dep=e.dep||.03,hs=e.hs||'black',n=ol.length,A=0;for(var i=0;i<n;i++){var a=ol[i],b=ol[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1];}var sg=A>0?1:-1;
      // 側壁（往內）
      var top=ol.map(function(q){return lift(q[0],q[1]);});
      for(i=0;i<n;i++){var i2=(i+1)%n,ta=top[i].p,tb=top[i2].p,ba=[ta[0]-ax.o[0]*dep,ta[1]-ax.o[1]*dep,ta[2]-ax.o[2]*dep],bb=[tb[0]-ax.o[0]*dep,tb[1]-ax.o[1]*dep,tb[2]-ax.o[2]*dep];
        var du=ol[i2][0]-ol[i][0],dv=ol[i2][1]-ol[i][1],iw=[(ax.u[0]*-dv+ax.v[0]*du)*sg,(ax.u[1]*-dv+ax.v[1]*du)*sg,(ax.u[2]*-dv+ax.v[2]*du)*sg];
        rawT(hs==='red'?'black':hs,ta,tb,bb,null,null,null,iw);rawT(hs==='red'?'black':hs,ta,bb,ba,null,null,null,iw);}
      plate(lift,ax,hs,ol,dep);
      (e.it||[]).forEach(function(it){var k=it[0];
        if(k==='led'&&!low)strip(lift,ax,e.ax==='r'?'tail':'head',mp(it[1]),it[2],.006);
        else if(k==='led')strip(lift,ax,e.ax==='r'?'tail':'head',mp(it[1]),it[2]*1.3,.004);
        else if(k==='beam'){var q=mu([it[1],it[2]]);if(!low)plate(lift,ax,'chrome',circ(q[0],q[1],it[3]),.013,[circ(q[0],q[1],it[3]*.66).reverse()]);plate(lift,ax,'beam',circ(q[0],q[1],it[3]*(low?.8:.68)),.016);}
        else if(k==='bowl'&&!low){var q2=mu([it[1],it[2]]);plate(lift,ax,'chrome',circ(q2[0],q2[1],it[3]),dep*.72);}
        else if(k==='ring'&&!low){var q3=mu([it[2],it[3]]);plate(lift,ax,it[1],circ(q3[0],q3[1],it[5],it[7]),it[6],[circ(q3[0],q3[1],it[4],it[7]).reverse()]);}
        else if(k==='poly'&&(!low||it[4])){var pl=mp(it[2]);if(sd<0)pl.reverse();plate(lift,ax,it[1],pl,it[3]);}
        else if(k==='slat'&&!low){var vs=ol.map(function(q){return q[1];}),v0=Math.min.apply(null,vs),v1=Math.max.apply(null,vs);
          for(var s=1;s<=it[1];s++){var vv=v0+(v1-v0)*s/(it[1]+1),xsx=[];for(var q4=0;q4<n;q4++){var p1=ol[q4],p2=ol[(q4+1)%n];if((p1[1]>vv)!==(p2[1]>vv))xsx.push(p1[0]+(p2[0]-p1[0])*(vv-p1[1])/(p2[1]-p1[1]));}
            xsx.sort(function(a,b){return a-b;});for(var q5=0;q5+1<xsx.length;q5+=2)strip(lift,ax,it[2]||'mesh',[[xsx[q5]+.004,vv],[xsx[q5+1]-.004,vv]],it[3]||.012,dep*.45);}}
        else if(k==='pipe'){var q6=mu([it[1],it[2]]),L6=lift(q6[0],q6[1]);if(L6){var len=dep*.9+.012,cg=new THREE.CylinderGeometry(it[3],it[3]*1.04,len,low?6:(it[5]||(hi?16:10)),1,true);
            if(an==='t'){}else if(an==='s'||an==='sl')cg.rotateX(Math.PI/2);else cg.rotateZ(Math.PI/2);if(it[5]===6)cg.rotateX(Math.PI/6);
            var cx2=L6.p[0]+ax.o[0]*(.012-len/2),cy2=L6.p[1]+ax.o[1]*(.012-len/2),cz2=L6.p[2]+ax.o[2]*(.012-len/2);cg.translate(cx2,cy2,cz2);P[it[4]||'chrome'].push([cg,null]);
            if(!low){var dg=new THREE.CircleGeometry(it[3]*.92,it[5]||(hi?16:10));if(an==='s')dg.rotateY(0);else if(an==='sl')dg.rotateY(Math.PI);else if(an==='t')dg.rotateX(-Math.PI/2);else dg.rotateY(ax.o[0]>0?Math.PI/2:-Math.PI/2);if(it[5]===6)dg.rotateX(Math.PI/6);
              dg.translate(L6.p[0]-ax.o[0]*.03,L6.p[1]-ax.o[1]*.03,L6.p[2]-ax.o[2]*.03);P.black.push([dg,null]);}
            if(e.noz&&sd>0||e.noz&&e.c)NOZ.push([L6.p[0]-ax.o[0]*.03+ax.o[0]*.07,L6.p[1],L6.p[2]]);}}
        else if(k==='hex'&&!low){var hsz=it[2],us=ol.map(function(q){return q[0];}),vs2=ol.map(function(q){return q[1];}),u0=Math.min.apply(null,us),u1=Math.max.apply(null,us),va=Math.min.apply(null,vs2),vb=Math.max.apply(null,vs2),row=0;
          for(var vv2=va+hsz;vv2<vb;vv2+=hsz*.9,row++)for(var uu=u0+hsz*(row%2?1:.5);uu<u1;uu+=hsz*1.05){if(!inPl(ol,uu,vv2))continue;var hx=circ(uu,vv2,hsz*.42,6);if(hx.every(function(q){return inPl(ol,q[0],q[1]);})){var Lc=lift(uu,vv2);if(!Lc)continue;var cp=[Lc.p[0]-ax.o[0]*dep*.5,Lc.p[1]-ax.o[1]*dep*.5,Lc.p[2]-ax.o[2]*dep*.5],hp=hx.map(function(q){var d0=[(q[0]-uu),(q[1]-vv2)];return [cp[0]+ax.u[0]*d0[0]+ax.v[0]*d0[1],cp[1]+ax.u[1]*d0[0]+ax.v[1]*d0[1],cp[2]+ax.u[2]*d0[0]+ax.v[2]*d0[1]];});
              for(var h6=0;h6<6;h6++)rawT(it[1],cp,hp[h6],hp[(h6+1)%6],Lc.n,Lc.n,Lc.n,Lc.n);}}}});
      if(e.lens&&!low)plate(lift,ax,'lens',grow(ol,-.003),0,null,hi?.05:.08);
      if(e.glow&&sd>0){var g=lift.apply(null,e.glow);if(g)(e.ax==='r'?tg:hg).push([g.p[0]+ax.o[0]*.06,g.p[1],Math.abs(g.p[2])]);}});});}
  var EL=LUX_EL[ti](function(an,u,v){return qsurf(an,u,v);},{W:W,Ln:Ln,R:R,T:T,F:F});
  tk('grid');EL.forEach(function(e){if(e.ax)lxRecess(e);});lxRecessBuild();tk('recess');
  // ---- 輸出車身網格（依材質）
  // 法線：每個角取「跟這片夾角 < 46° 的相鄰面」面積加權平均（稜線保持利、圓角平滑；輪拱邊緣不會出現暗紋）
  var FN=[],adj={},cT=Math.cos(46*Math.PI/180);
  for(var t2=0;t2<TM.length;t2++){if(!alive[t2]){FN.push(null);continue;}var f2=fnrm(t2);FN.push(f2);for(var q=0;q<3;q++){var id=TR[t2*3+q];(adj[id]||(adj[id]=[])).push(t2);}}
  var FIX={};for(var tc in CUTT){if(alive[tc])for(q=0;q<3;q++)FIX[TR[tc*3+q]]=1;}   // 挖洞重排的那幾片用原曲面法線（大三角形不會出現皺紋）
  var BG={};for(t2=0;t2<TM.length;t2++){if(!alive[t2])continue;var m3=TM[t2],r=BG[m3]||(BG[m3]={p:[],n:[]}),f0=FN[t2],l0=Math.hypot(f0[0],f0[1],f0[2])||1;
    for(q=0;q<3;q++){var id2=TR[t2*3+q],sx=0,sy=0,sz=0,A2=adj[id2];for(var u2=0;u2<A2.length;u2++){var g=FN[A2[u2]],lg=Math.hypot(g[0],g[1],g[2])||1;if((g[0]*f0[0]+g[1]*f0[1]+g[2]*f0[2])/(lg*l0)>cT){sx+=g[0];sy+=g[1];sz+=g[2];}}
      if(FIX[id2]){sx=VN[id2*3];sy=VN[id2*3+1];sz=VN[id2*3+2];}var sl=Math.hypot(sx,sy,sz)||1;r.p.push(VP[id2*3],VP[id2*3+1],VP[id2*3+2]);r.n.push(sx/sl,sy/sl,sz/sl);}}
  function toG(r){var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(r.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(r.n,3));return g;}
  for(var key in BG)P[key].push([toG(BG[key]),null]);tk('normals');
  for(key in RAW)P[key].push([toG(RAW[key]),null]);
  // ---- 細節（後視鏡、門縫、尾翼、排氣…）
  var ER=new THREE.Euler(),M4=new THREE.Matrix4();
  function add(k,geo,x,y,z,rx,ry,rz){ER.set(rx||0,ry||0,rz||0);M4.makeRotationFromEuler(ER);M4.setPosition(x,y,z);P[k].push([geo,M4.clone()]);}
  function bx(k,w,h,d,x,y,z,rz,ry){add(k,new THREE.BoxGeometry(w,h,d),x,y,z,0,ry||0,rz||0);}
  var D={P:P,add:add,bx:bx,q:qsurf,low:low,md:md,hi:hi,F:F,L:L,T:T,W:W,Ln:Ln,R:R,
    // 貼在曲面上的細線（門縫、折線）：pl 為 (u,v)，沿 an 軸投影；左右鏡像
    line:function(an,key,pl,w,off,mir){[1,-1].forEach(function(sd){if(sd<0&&mir===false)return;var a2=an==='s'&&sd<0?'sl':an,me=low?.15:.05,q=[pl[0]];
      var pl2=sd<0&&an!=='s'?pl.map(function(p){return an==='t'?[p[0],-p[1]]:[-p[0],p[1]];}):pl;q=[pl2[0]];
      for(var i=1;i<pl2.length;i++){var A=pl2[i-1],B=pl2[i],n=Math.max(1,Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1])/me));for(var u=1;u<=n;u++)q.push([A[0]+(B[0]-A[0])*u/n,A[1]+(B[1]-A[1])*u/n]);}
      var sp=stripPl(q,w),n2=q.length,lf=function(z){var s=qsurf(a2,z[0],z[1]);if(!s)return null;return {p:[s.p[0]+s.n[0]*off,s.p[1]+s.n[1]*off,s.p[2]+s.n[2]*off],n:s.n};};
      for(i=0;i<n2-1;i++){var a=[sp[i],sp[i+1],sp[2*n2-2-i],sp[2*n2-1-i]].map(lf);if(a.some(function(z){return !z;}))continue;
        rawT2(key,a);}});},
    noz:NOZ,aw:null,
    exZ:function(pts,span){var g=new THREE.ExtrudeGeometry(shp(pts),{depth:span,bevelEnabled:false});g.translate(0,0,-span/2);return g;}};
  var RAW2={};function rawT2(key,a){var r=RAW2[key]||(RAW2[key]={p:[],n:[]});[[0,1,2],[0,2,3]].forEach(function(tt){var A=a[tt[0]].p,B=a[tt[1]].p,Cc=a[tt[2]].p,fx=(B[1]-A[1])*(Cc[2]-A[2])-(B[2]-A[2])*(Cc[1]-A[1]),fy=(B[2]-A[2])*(Cc[0]-A[0])-(B[0]-A[0])*(Cc[2]-A[2]),fz=(B[0]-A[0])*(Cc[1]-A[1])-(B[1]-A[1])*(Cc[0]-A[0]),nn=a[0].n,o=tt;
    if(fx*nn[0]+fy*nn[1]+fz*nn[2]<0)o=[tt[0],tt[2],tt[1]];o.forEach(function(ii){r.p.push(a[ii].p[0],a[ii].p[1],a[ii].p[2]);r.n.push(a[ii].n[0],a[ii].n[1],a[ii].n[2]);});});}
  EL.forEach(function(e){if(e.fn)e.fn(D);});
  for(key in RAW2)P[key].push([toG(RAW2[key]),null]);tk('details');
  // ---- 輪子（沿用 v8 精緻輪子）
  var wp=low?wheelParts(R,T.ww,T.sp,low):wheelPartsHQ(R,T.ww,T.sp,hi,ti),wzF=wz+(L.wo?L.wo[0]:0),wzR=wz+(L.wo?L.wo[1]:0);
  var WH={tire:low?mergeG([[wp.tire,null],[wp.barrel,null],[wp.disc,null]]):wp.tire,rim:wp.rim,calR:low?null:wp.calR,calL:low?null:wp.calL,R:R,hq:!low,
    pos:[[T.wf,1],[T.wf,-1],[T.wr,1],[T.wr,-1]].map(function(w){return [w[0],R,w[1]*(w[0]>0?wzF:wzR),w[1]];})};
  var G={p:{},Ln:Ln,W:W,hg:hg,tg:tg,wh:WH,noz:D.noz,aw:D.aw};
  tk('wheels');for(k in P)if(P[k].length)G.p[k]=mergeG(P[k]);tk('merge');if(window.__luxDbg)console.warn('luxT',ti,lvl,TT.join(' '));
  return G;}
// ==== 各車的燈組、進氣口與細節（LUX_EL[ti](q,I) 回傳清單：有 ax 的是嵌入式凹槽 lxRecess 規格，有 fn 的是細節函式） ====
// 共用細節：後視鏡、門縫、門把、前下巴、後擴散器鰭片
function luxCommon(D,o){var L=D.L,T=D.T,F=D.F,low=D.low;
  // 後視鏡（擋風玻璃下緣後方、窗台上）
  if(!low){var mx=L.ws[1]-.16,p=F(mx),my=p[6]+.035,mz=p[5]+.085;[1,-1].forEach(function(s){
    D.bx('black',.05,.03,.11,mx+.01,my-.015,s*(mz-.06));
    var mg=new THREE.SphereGeometry(1,D.hi?12:8,D.hi?7:5);mg.scale(.085,.045,.07);D.add('body',mg,mx,my+.01,s*mz,0,s*.1,0);
    var mgl=new THREE.CircleGeometry(1,D.hi?12:8);mgl.scale(.042,.036,1);mgl.rotateY(-Math.PI/2);D.add('black',mgl,mx-.084,my+.01,s*mz,0,s*.1,0);});}
  // 門縫、門把
  if(D.md){o.dr.forEach(function(x){var p=F(x);D.line('s','black',[[x,p[1]+.17],[x+(o.ds||0),p[6]-.06]],.009,.006);});
    var hx=o.dr[1]+.22,hp=F(hx);D.line('s','black',[[hx-.07,hp[6]-.11],[hx+.07,hp[6]-.11]],.018,.007);}
  // 前下巴（黑色分流板）、後擴散器鰭片
  var pf=F(D.Ln/2-.25),pr=F(-D.Ln/2+.2);
  D.bx('black',.16,.022,(pf[2]-.16)*2,D.Ln/2-.16,pf[1]+.006,0);
}
var LUX_EL={
 6:function(){return [   // P92
  {ax:'f',ol:[[.475,.62],[.50,.672],[.56,.70],[.63,.70],[.685,.672],[.70,.62],[.685,.572],[.63,.545],[.56,.545],[.50,.572]],dep:.035,lens:1,glow:[.59,.62],
   it:[['bowl',.59,.622,.07],['beam',.59,.622,.03],['poly','head',[[.545,.668],[.565,.668],[.565,.676],[.545,.676]],.006],['poly','head',[[.615,.668],[.635,.668],[.635,.676],[.615,.676]],.006],
       ['poly','head',[[.545,.567],[.565,.567],[.565,.575],[.545,.575]],.006],['poly','head',[[.615,.567],[.635,.567],[.635,.575],[.615,.575]],.006]]},
  {ax:'f',c:1,ol:[[-.20,.365],[.20,.365],[.21,.435],[-.21,.435]],dep:.05,it:[['slat',2]]},
  {ax:'f',ol:[[.40,.375],[.60,.375],[.58,.44],[.42,.44]],dep:.05,it:[['slat',2]]},
  {ax:'r',c:1,ol:[[-.66,.855],[.66,.855],[.68,.885],[-.68,.885]],dep:.025,hs:'red',lens:1,glow:[.5,.87],it:[['led',[[-.65,.87],[.65,.87]],.012]]},
  {ax:'r',c:1,ol:[[-.50,.40],[.50,.40],[.52,.50],[-.52,.50]],dep:.05,it:[['pipe',.15,.45,.042,'chrome'],['pipe',-.15,.45,.042,'chrome']]},
  {fn:function(D){luxCommon(D,{dr:[.84,-.44]});
    var dk=D.q('t',-2.10,0);if(dk)D.bx('body',.16,.03,1.30,-2.12,dk.p[1]+.012,0,-.22);   // 鴨尾
    if(D.md){var gg=D.q('t',-1.93,0);if(gg)for(var k=0;k<9;k++)D.bx('black',.16,.008,.022,-1.93,gg.p[1]+.002,-.32+k*.08);}}}]; },
 7:function(){return [   // R36
  {ax:'f',ol:[[.47,.705],[.83,.725],[.85,.68],[.63,.645],[.57,.58],[.50,.595]],dep:.035,lens:1,glow:[.70,.68],
   it:[['poly','chrome',[[.60,.695],[.82,.708],[.82,.67],[.64,.66]],.024],['beam',.72,.682,.028],['beam',.645,.668,.024],['led',[[.83,.705],[.60,.685],[.535,.605]],.012]]},
  {ax:'f',c:1,ol:[[-.46,.33],[.46,.33],[.50,.57],[-.50,.57]],dep:.07,it:[['hex','mesh',.05]]},
  {ax:'f',ol:[[.58,.35],[.75,.35],[.75,.47],[.64,.455]],dep:.06,it:[['slat',3]]},
  {ax:'r',ol:[[.26,.84],[.287,.904],[.35,.93],[.413,.904],[.44,.84],[.413,.776],[.35,.75],[.287,.776]],dep:.03,hs:'red',lens:1,glow:[.35,.84],
   it:[['ring','tail',.35,.84,.036,.058,.008,14],['ring','chrome',.35,.84,.07,.088,.02,14]]},
  {ax:'r',ol:[[.52,.84],[.547,.904],[.61,.93],[.673,.904],[.70,.84],[.673,.776],[.61,.75],[.547,.776]],dep:.03,hs:'red',lens:1,glow:[.61,.84],
   it:[['ring','tail',.61,.84,.036,.058,.008,14],['ring','chrome',.61,.84,.07,.088,.02,14]]},
  {ax:'r',c:1,ol:[[-.64,.40],[.64,.40],[.67,.55],[-.67,.55]],dep:.06,it:[['pipe',.40,.47,.046,'ti'],['pipe',.55,.47,.046,'ti'],['pipe',-.40,.47,.046,'ti'],['pipe',-.55,.47,.046,'ti']]},
  {ax:'s',ol:[[1.72,.62],[2.02,.60],[2.02,.70],[1.74,.72]],dep:.03,it:[['slat',3]]},
  {fn:function(D){luxCommon(D,{dr:[.90,-.40]});
    // 高支架大尾翼（翼面＋端板＋兩支支架）
    D.add('black',D.exZ([[.18,0],[.18,.014],[-.06,.034],[-.18,.024],[-.18,.004],[-.04,-.008]],1.6),-2.02,1.27,0,0,0,-.08);
    [1,-1].forEach(function(s){D.bx('black',.42,.13,.016,-2.02,1.275,s*.80,-.08);D.bx('black',.05,.22,.034,-2.0,1.17,s*.5);});}}]; },
 8:function(){return [   // V12S
  {ax:'f',ol:[[.50,.50],[.80,.548],[.875,.535],[.87,.505],[.80,.49],[.56,.468]],dep:.03,lens:1,glow:[.68,.505],
   it:[['beam',.64,.488,.016],['led',[[.865,.532],[.76,.512]],.01],['led',[[.86,.502],[.76,.512]],.01],['led',[[.76,.512],[.56,.486]],.01]]},
  {ax:'f',ol:[[.42,.25],[.73,.25],[.73,.39]],dep:.07,it:[['hex','mesh',.055]]},
  {ax:'f',c:1,ol:[[-.30,.225],[.30,.225],[.27,.30],[-.27,.30]],dep:.06,it:[['slat',2]]},
  {ax:'s',ol:[[-.20,.83],[-.86,.70],[-.90,.50],[-.36,.49]],dep:.08,it:[['slat',4]]},
  {ax:'r',ol:[[.30,.755],[.70,.755],[.78,.722],[.80,.738],[.74,.77],[.80,.802],[.78,.818],[.70,.785],[.30,.785]],dep:.025,hs:'red',lens:1,glow:[.6,.77],
   it:[['led',[[.31,.77],[.71,.77]],.011],['led',[[.71,.77],[.785,.733]],.011],['led',[[.71,.77],[.785,.807]],.011]]},
  {ax:'r',c:1,ol:[[-.80,.40],[.80,.40],[.80,.70],[-.80,.70]],dep:.08,it:[['hex','mesh',.075],['pipe',.13,.56,.07,'ti',6],['pipe',-.13,.56,.07,'ti',6]]},
  {ax:'t',c:1,ol:[[-1.90,-.30],[-1.25,-.38],[-1.20,.38],[-1.90,.30]],dep:.03,it:[['hex','mesh',.085]]},
  {fn:function(D){luxCommon(D,{dr:[.80,-.30],ds:-.12});
    var dk=D.q('t',-2.22,0);if(dk)D.bx('body',.10,.025,1.55,-2.22,dk.p[1]+.008,0,-.18);
    if(D.md)for(var k=-3;k<=3;k++)D.bx('black',.22,.10,.012,-2.17,.30,k*.24);}}]; },
 9:function(){return [   // RD28
  {ax:'f',c:1,ol:[[-.74,.458],[.74,.458],[.76,.49],[-.76,.49]],dep:.02,lens:1,glow:[.6,.474],it:[['led',[[-.73,.474],[.73,.474]],.012]]},
  {ax:'f',ol:[[.58,.39],[.76,.39],[.76,.425],[.58,.425]],dep:.025,lens:1,it:[['beam',.63,.4075,.014],['beam',.70,.4075,.014]]},
  {ax:'f',c:1,ol:[[-.60,.24],[.60,.24],[.64,.34],[-.64,.34]],dep:.06,it:[['slat',2]]},
  {ax:'r',c:1,ol:[[-.80,.78],[.80,.78],[.80,.815],[-.80,.815]],dep:.02,hs:'red',lens:1,glow:[.6,.80],it:[['led',[[-.79,.797],[.79,.797]],.013]]},
  {ax:'r',c:1,noz:1,ol:[[-.66,.36],[.66,.36],[.68,.53],[-.68,.53]],dep:.07,it:[['pipe',.16,.435,.072,'mesh'],['pipe',.48,.435,.072,'mesh'],['pipe',-.16,.435,.072,'mesh'],['pipe',-.48,.435,.072,'mesh']]},
  {fn:function(D){luxCommon(D,{dr:[.80,-.40]});
    if(D.md){D.line('t','black',[[2.06,.02],[.92,.60]],.012,.006);D.line('s','trim',[[-1.9,.70],[1.6,.62],[1.95,.545]],.011,.006);}
    var dk=D.q('t',-1.95,0),y0=dk?dk.p[1]:.975;
    D.aw={x:-1.95,y0:y0,blade:D.exZ([[.23,0],[.23,.014],[-.05,.034],[-.23,.022],[-.23,.0],[-.06,-.01]],1.74),stem:(function(){var g=new THREE.BoxGeometry(.07,1,.11);g.translate(0,.5,0);return g;})()};}}]; }
};
