/* ---------- 車（精緻程序模型） ---------- */
var BS=.06,BT=.1,AGAP=.05,CG={},WG={};
// 10 種車身：0 小掀背 1 電動跨界 2 方正硬派休旅 3 小型跨界休旅 4 稜角中型休旅 5 豪華跨界休旅 6～9 v14 高級車（見下）
// sh：車身側面輪廓（由車尾下方往上、往前、到車頭下方），cab：座艙玻璃輪廓（後下、後上、前上、前下）
var TYPES=[
 {Ln:3.9,W:1.74,R:.31,ww:.21,wf:1.22,wr:-1.18,cl:.24,tF:.12,tR:.08,tk:.06,ck:.10,sp:5,rim:0xd6d9de,cal:0x8f959e,flare:.03,
  sh:[[-1.95,.24,0],[-1.95,.64,.10],[-1.93,.88,.10],[-1.70,.94,.12],[.62,.94,.06],[1.40,.86,.55],[1.95,.74,.16],[1.95,.24,0]],
  cab:[[-1.68,.94,0],[-1.24,1.43,.28],[.10,1.45,.32],[.78,.94,0]]},
 {Ln:4.6,W:1.86,R:.36,ww:.25,wf:1.48,wr:-1.40,cl:.29,tF:.14,tR:.08,tk:.07,ck:.12,sp:10,rim:0xc9ccd4,cal:0xd81e28,flare:.03,
  sh:[[-2.3,.29,0],[-2.3,.71,.12],[-2.26,1.05,.16],[-1.2,1.08,.3],[.9,1.06,.1],[1.75,.91,.7],[2.3,.71,.26],[2.3,.29,0]],
  cab:[[-2.16,1.05,0],[-1.40,1.60,.8],[-.20,1.67,.5],[.92,1.07,0]]},
 {Ln:4.6,W:1.86,R:.37,ww:.26,wf:1.50,wr:-1.42,cl:.28,tF:.05,tR:.04,tk:.04,ck:.06,sp:6,rim:0x9aa0aa,cal:0x6d737d,flare:.1,
  sh:[[-2.3,.28,0],[-2.3,.72,.08],[-2.28,1.12,.10],[.86,1.12,.06],[1.45,1.06,.12],[2.26,1.0,.14],[2.3,.80,.1],[2.3,.28,0]],
  cab:[[-2.12,1.12,0],[-2.0,1.78,.14],[.45,1.80,.14],[.98,1.12,0]]},
 {Ln:4.4,W:1.8,R:.35,ww:.24,wf:1.40,wr:-1.32,cl:.26,tF:.09,tR:.06,tk:.05,ck:.08,sp:5,rim:0x2b2e34,cal:0x7a808a,flare:.07,
  sh:[[-2.2,.26,0],[-2.2,.68,.10],[-2.18,1.04,.12],[-1.0,1.06,.2],[.80,1.05,.1],[1.35,.98,.3],[2.12,.92,.2],[2.2,.70,.1],[2.2,.26,0]],
  cab:[[-2.0,1.06,0],[-1.58,1.58,.3],[.22,1.61,.3],[.92,1.06,0]]},
 {Ln:4.6,W:1.86,R:.37,ww:.26,wf:1.48,wr:-1.40,cl:.27,tF:.04,tR:.03,tk:.04,ck:.07,sp:7,rim:0xcfd2d8,cal:0x7a2fb8,flare:.08,
  sh:[[-2.3,.27,0],[-2.3,.74,.04],[-2.26,1.10,.05],[.92,1.10,.04],[1.36,1.09,.04],[2.28,.96,.05],[2.3,.74,.04],[2.3,.27,0]],
  cab:[[-2.06,1.10,0],[-1.76,1.66,.04],[.28,1.69,.04],[.96,1.10,0]]},
 {Ln:4.7,W:1.86,R:.37,ww:.26,wf:1.52,wr:-1.44,cl:.26,tF:.10,tR:.07,tk:.06,ck:.10,sp:8,rim:0xb08d2a,cal:0xd4a017,flare:.05,
  sh:[[-2.35,.26,0],[-2.35,.72,.12],[-2.30,1.04,.14],[-1.1,1.07,.3],[1.0,1.06,.1],[1.55,1.0,.4],[2.34,.92,.22],[2.35,.70,.12],[2.35,.26,0]],
  cab:[[-2.15,1.06,0],[-1.35,1.58,.7],[.25,1.63,.4],[1.0,1.07,0]]},
 // v14 高級車：6 P92（後置後驅跑車）7 R36（四驅性能車）8 V12S（中置超跑）9 RD28（電動超跑）。sh／cab 來自設計圖；
 // 為了前輪拱不穿出引擎蓋，P92／V12S／RD28 的前葉子板高度各調高約 .02～.08。dr＝兩扇門的前後門縫 x；spk＝輪輻樣式；gl＝玻璃色
 {Ln:4.52,W:1.85,R:.35,ww:.27,wf:1.31,wr:-1.14,cl:.11,tF:.10,tR:.06,tk:.08,ck:.14,sp:10,spk:'twin',rim:0xd8dbe0,cal:0xc8202a,flare:.04,dr:[.86,-.42],met:.62,rgh:.28,rt:.86,rb:.94,rF:.38,rR:.34,bF:.03,bR:.09,rf:.76,fh:.05,fx0:1.1,fx1:2.2,yp:.6,
  sh:[[-2.26,.30,0],[-2.26,.72,.08],[-2.21,.95,.08],[-2.10,1.00,.05],[-1.60,1.0,.25],[.70,.98,.10],[1.55,.88,.30],[2.12,.73,.25],[2.26,.52,.15],[2.26,.30,0]],
  cab:[[-2.02,.98,0],[-.95,1.27,1.1],[.05,1.30,.45],[.78,.98,0]]},
 {Ln:4.71,W:1.90,R:.36,ww:.28,wf:1.365,wr:-1.415,cl:.12,tF:.06,tR:.03,tk:.04,ck:.10,sp:6,rim:0x5e4a36,cal:0xc8202a,flare:.07,dr:[.90,-.40],rt:.88,rb:.95,rF:.30,rR:.28,bF:.05,bR:.07,rf:.78,yp:.6,
  sh:[[-2.355,.30,0],[-2.355,.80,.06],[-2.31,1.03,.06],[-2.20,1.06,.04],[-1.62,1.06,.05],[.95,1.0,.08],[1.85,.90,.35],[2.30,.74,.18],[2.355,.55,.12],[2.355,.30,0]],
  cab:[[-1.62,1.06,0],[-.72,1.36,.35],[.15,1.38,.3],[.98,1.0,0]]},
 {Ln:4.55,W:1.95,R:.36,ww:.29,wf:1.275,wr:-1.345,cl:.10,tF:.12,tR:.10,tk:.10,ck:.22,sp:5,spk:'Y',rim:0x1c1c1c,cal:0xf2c200,flare:.05,dr:[.80,-.42],rt:.80,rb:.93,rF:.45,rR:.36,bF:.03,bR:.07,rf:.70,yp:.5,
  sh:[[-2.275,.28,0],[-2.26,.64,.05],[-2.18,.88,.1],[-2.05,.95,.06],[-1.35,.99,.05],[.95,.95,.05],[1.45,.93,.12],[1.80,.74,.15],[2.20,.52,.10],[2.275,.38,.06],[2.275,.28,0]],
  cab:[[-1.35,1.0,0],[-.55,1.17,.5],[-.10,1.18,.4],[.95,.86,0]]},
 {Ln:4.40,W:1.95,R:.35,ww:.28,wf:1.30,wr:-1.35,cl:.10,tF:.04,tR:.04,tk:.08,ck:.20,sp:12,rim:0x9aa0a8,cal:0x1a1a1a,flare:.04,dr:[.80,-.40],gl:0xffc41f,rt:.82,rb:.96,rF:.5,rR:.42,bF:.02,bR:.05,rf:.72,lin:1,yp:.5,
  sh:[[-2.20,.28,0],[-2.11,.64,.02],[-2.02,.92,.02],[-1.9,.97,0],[-1.30,.98,.02],[.85,.94,.02],[1.40,.90,.02],[1.80,.74,.03],[2.02,.62,.02],[2.20,.52,.02],[2.20,.28,0]],
  cab:[[-1.30,.98,0],[-.45,1.15,.12],[0.0,1.16,.12],[.85,.88,0]]}
];
function rpoly(pts,div){
  var out=[],n=pts.length,i,k;
  for(i=0;i<n;i++){var p=pts[i],a=pts[(i+n-1)%n],b=pts[(i+1)%n],r=p[2]||0;
    if(r<=0){out.push([p[0],p[1]]);continue;}
    var ax=a[0]-p[0],ay=a[1]-p[1],bx=b[0]-p[0],by=b[1]-p[1],la=Math.hypot(ax,ay),lb=Math.hypot(bx,by);
    r=Math.min(r,la*.5,lb*.5);
    var x1=p[0]+ax/la*r,y1=p[1]+ay/la*r,x2=p[0]+bx/lb*r,y2=p[1]+by/lb*r;
    for(k=0;k<=div;k++){var t=k/div,u=1-t;out.push([u*u*x1+2*u*t*p[0]+t*t*x2,u*u*y1+2*u*t*p[1]+t*t*y2]);}}
  var res=[];out.forEach(function(q){var l=res[res.length-1];if(!l||Math.abs(l[0]-q[0])+Math.abs(l[1]-q[1])>1e-4)res.push(q);});
  var f=res[0],l2=res[res.length-1];if(res.length>2&&Math.abs(f[0]-l2[0])+Math.abs(f[1]-l2[1])<1e-4)res.pop();
  return res;}
function shp(poly){return new THREE.Shape(poly.map(function(q){return new THREE.Vector2(q[0],q[1]);}));}
function edgeX(poly,y,front){var best=front?-99:99,n=poly.length;
  for(var i=0;i<n;i++){var a=poly[i],b=poly[(i+1)%n];if(a[1]!==b[1]&&(a[1]-y)*(b[1]-y)<=0){var t=(y-a[1])/(b[1]-a[1]),x=a[0]+(b[0]-a[0])*t;if(front?x>best:x<best)best=x;}}
  return best;}
function clipAbove(poly,y0){var out=[],n=poly.length;
  for(var i=0;i<n;i++){var a=poly[i],b=poly[(i+1)%n],ia=a[1]>=y0,ib=b[1]>=y0;
    if(ia)out.push(a);
    if(ia!==ib){var t=(y0-a[1])/(b[1]-a[1]);out.push([a[0]+(b[0]-a[0])*t,y0]);}}
  return out;}
// 合併幾何：it=[幾何, 矩陣, 頂點色(可省略)]；全部都有 uv 時保留 uv；有任何一件指定顏色就輸出頂點色（其餘白色）
function mergeG(list){
  var P=[],Nn=[],U=[],Cc=[],tot=0,allUv=true,anyCol=false;
  list.forEach(function(it){var g=it[0].index?it[0].toNonIndexed():it[0].clone();if(it[1])g.applyMatrix4(it[1]);
    P.push(g.attributes.position.array);Nn.push(g.attributes.normal.array);U.push(g.attributes.uv?g.attributes.uv.array:null);Cc.push(it[2]||null);
    if(!g.attributes.uv)allUv=false;if(it[2])anyCol=true;tot+=g.attributes.position.array.length;});
  var pa=new Float32Array(tot),na=new Float32Array(tot),ua=allUv?new Float32Array(tot/3*2):null,ca=anyCol?new Float32Array(tot):null,o=0;
  for(var i=0;i<P.length;i++){pa.set(P[i],o);na.set(Nn[i],o);if(ua)ua.set(U[i],o/3*2);
    if(ca){var cc=Cc[i]||[1,1,1];for(var q=o;q<o+P[i].length;q+=3){ca[q]=cc[0];ca[q+1]=cc[1];ca[q+2]=cc[2];}}o+=P[i].length;}
  var g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.BufferAttribute(pa,3));g2.setAttribute('normal',new THREE.BufferAttribute(na,3));
  if(ua)g2.setAttribute('uv',new THREE.BufferAttribute(ua,2));if(ca)g2.setAttribute('color',new THREE.BufferAttribute(ca,3));return g2;}
// 把平面法線依角度門檻平滑（圓角看起來圓、硬邊保持銳利；側面大平面不受影響）
function capFlags(g,zc){var p=g.attributes.position.array,f=new Uint8Array(p.length/3);for(var q=0;q<f.length;q++)f[q]=Math.abs(Math.abs(p[q*3+2])-zc)<1e-4?1:0;return f;}
function smoothG(geo,cosT,fl,tilt){
  geo.computeVertexNormals();
  var p=geo.attributes.position.array,n=geo.attributes.normal.array,cnt=p.length/3,map={},i,k;
  for(i=0;i<cnt;i++){k=Math.round(p[i*3]*500)+','+Math.round(p[i*3+1]*500)+','+Math.round(p[i*3+2]*500);(map[k]||(map[k]=[])).push(i);}
  var wA=new Float32Array(cnt);if(!geo.index)for(i=0;i<cnt;i+=3){var ax=p[i*3+3]-p[i*3],ay=p[i*3+4]-p[i*3+1],az=p[i*3+5]-p[i*3+2],bx2=p[i*3+6]-p[i*3],by2=p[i*3+7]-p[i*3+1],bz2=p[i*3+8]-p[i*3+2],ar=Math.hypot(ay*bz2-az*by2,az*bx2-ax*bz2,ax*by2-ay*bx2)+1e-9;wA[i]=wA[i+1]=wA[i+2]=ar;}else wA.fill(1);
  var out=new Float32Array(n.length),tl=Math.hypot(tilt,1);
  for(k in map){var a=map[k];for(var u=0;u<a.length;u++){var i0=a[u],nx=n[i0*3],ny=n[i0*3+1],nz=n[i0*3+2],sx=0,sy=0,sz=0;
    if(fl[i0]){var sg=p[i0*3+2]>0?1:-1;sx=0;sy=tilt/tl;sz=sg/tl;}
    else for(var v=0;v<a.length;v++){var j=a[v];if(fl[j])continue;var mx=n[j*3],my=n[j*3+1],mz=n[j*3+2];if(mx*nx+my*ny+mz*nz>cosT){var wj=wA[j];sx+=mx*wj;sy+=my*wj;sz+=mz*wj;}}
    var l=Math.hypot(sx,sy,sz)||1;out[i0*3]=sx/l;out[i0*3+1]=sy/l;out[i0*3+2]=sz/l;}}
  geo.attributes.normal.array.set(out);geo.attributes.normal.needsUpdate=true;return geo;}

// v14b：把幾何依「邊長超過 me 就在中點切開」細分（整條邊全域一起切，不會有 T 接縫），只保留位置；高級車車身用，之後才能逐點改形
function tessG(g,me){g=g.index?g.toNonIndexed():g;var pa=g.attributes.position.array,V=[],map={},ids=[],i,k;
  function vid(x,y,z){var key=Math.round(x*2e4)+','+Math.round(y*2e4)+','+Math.round(z*2e4),r=map[key];if(r===undefined){r=V.length/3;V.push(x,y,z);map[key]=r;}return r;}
  for(i=0;i<pa.length;i+=3)ids.push(vid(pa[i],pa[i+1],pa[i+2]));
  var T3=[];for(i=0;i<ids.length;i+=3)T3.push([ids[i],ids[i+1],ids[i+2]]);
  for(var pass=0;pass<9;pass++){var mid={},any=false,len=function(a,b){return Math.hypot(V[a*3]-V[b*3],V[a*3+1]-V[b*3+1],V[a*3+2]-V[b*3+2]);};
    function mk(a,b){var key=a<b?a+'_'+b:b+'_'+a;if(mid[key]===undefined){if(len(a,b)<=me)mid[key]=-1;else{mid[key]=V.length/3;V.push((V[a*3]+V[b*3])/2,(V[a*3+1]+V[b*3+1])/2,(V[a*3+2]+V[b*3+2])/2);any=true;}}return mid[key];}
    var out=[];
    T3.forEach(function(t){var m0=mk(t[0],t[1]),m1=mk(t[1],t[2]),m2=mk(t[2],t[0]),c=(m0>=0?1:0)+(m1>=0?2:0)+(m2>=0?4:0),a=t[0],b=t[1],d=t[2];
      if(!c){out.push(t);return;}
      // 轉成「未切的邊在最後」的標準位置
      var n=(c&(c-1))===0?1:(c===7?3:2);
      if(n===1){if(c===1)out.push([a,m0,d],[m0,b,d]);else if(c===2)out.push([b,m1,a],[m1,d,a]);else out.push([d,m2,b],[m2,a,b]);}
      else if(n===3){out.push([a,m0,m2],[m0,b,m1],[m2,m1,d],[m0,m1,m2]);}
      else{ if(c===3){out.push([m0,b,m1],[a,m0,m1],[a,m1,d]);}
        else if(c===6){out.push([m1,d,m2],[b,m1,m2],[b,m2,a]);}
        else{out.push([m2,a,m0],[d,m2,m0],[d,m0,b]);}}});
    T3=out;if(!any)break;}
  var np=new Float32Array(T3.length*9);T3.forEach(function(t,j){for(var q=0;q<3;q++){np[j*9+q*3]=V[t[q]*3];np[j*9+q*3+1]=V[t[q]*3+1];np[j*9+q*3+2]=V[t[q]*3+2];}});
  var g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.BufferAttribute(np,3));return g2;}
function wheelParts(R,ww,nsp,low){
  var key=[R,ww,nsp,low].join('_');if(WG[key])return WG[key];
  var seg=low?14:28,pr=[[.62,-.44],[.78,-.5],[.94,-.47],[1,-.3],[1,.3],[.94,.47],[.78,.5],[.62,.44]].map(function(q){return new THREE.Vector2(q[0]*R,q[1]*ww);});
  var tire=new THREE.LatheGeometry(pr,seg);tire.rotateX(Math.PI/2);
  var barrel=new THREE.CylinderGeometry(.63*R,.63*R,ww*.8,seg,1,true);barrel.rotateX(Math.PI/2);
  var disc=new THREE.CylinderGeometry(.6*R,.6*R,.02,seg);disc.rotateX(Math.PI/2);disc.translate(0,0,.02);
  var rl=[],sw=nsp<=6?.17*R:(nsp<=8?.12*R:.085*R);
  for(var k=0;k<nsp;k++){var sg=new THREE.BoxGeometry(.56*R,sw,.03);sg.translate(.36*R,0,0);sg.rotateZ(k*Math.PI*2/nsp);sg.translate(0,0,.078);rl.push([sg,null]);}
  var hub=new THREE.CylinderGeometry(.13*R,.13*R,.035,12);hub.rotateX(Math.PI/2);hub.translate(0,0,.09);rl.push([hub,null]);
  var lip=new THREE.TorusGeometry(.63*R,.024*R,5,seg);lip.translate(0,0,.092);rl.push([lip,null]);
  function cal(a){var c=new THREE.BoxGeometry(.2*R,.46*R,.04);c.rotateZ(a+Math.PI/2);c.translate(Math.cos(a)*.42*R,Math.sin(a)*.42*R,.05);return c;}
  return WG[key]={tire:tire,barrel:barrel,disc:disc,rim:mergeG(rl),calR:cal(.6),calL:cal(Math.PI-.6)};}
// v8 精緻輪胎貼圖：胎面橫向溝紋（v 0.30～0.70）＋胎壁凸起字樣帶（v 0.86～0.94，原創方塊字，沒有品牌）
var tireTex=null;
function getTireTex(){if(tireTex)return tireTex;
  tireTex=cvs(1024,128,function(g,w,h){g.fillStyle='rgb(15,15,16)';g.fillRect(0,0,w,h);
    var vy=function(v){return (1-v)*h;},y0=vy(.70),y1=vy(.30),i,k;
    g.fillStyle='rgb(21,21,23)';g.fillRect(0,y0,w,y1-y0);   // 胎面稍亮（磨過的橡膠）
    g.fillStyle='rgb(5,5,6)';
    for(i=0;i<56;i++){var x=i*w/56;   // 交錯的橫向溝：兩排錯開＋斜角
      g.save();g.translate(x,0);g.transform(1,0,-.18,1,0,0);g.fillRect(0,y0,5,(y1-y0)*.48);g.fillRect(w/112,y0+(y1-y0)*.52,5,(y1-y0)*.48);g.restore();}
    var b0=vy(.94),b1=vy(.86),bh=b1-b0;
    g.fillStyle='rgb(26,26,28)';g.fillRect(0,b0,w,bh);
    g.fillStyle='rgb(70,71,74)';
    [[.04,14],[.29,7],[.54,14],[.79,7]].forEach(function(wd){var x=wd[0]*w;   // 兩組「字」＋兩組小字
      for(k=0;k<wd[1];k++){var gw=7+Math.floor(hash(k*3.7+wd[0]*91)*6),gh=bh*(wd[1]>8?.72:.5);
        g.fillRect(x,b0+(bh-gh)/2,gw,gh);g.fillStyle='rgb(26,26,28)';if(hash(k*5.1+wd[0]*13)<.5)g.fillRect(x+2,b0+(bh-gh)/2+gh*.4,gw-4,gh*.2);else g.fillRect(x+gw*.4,b0+(bh-gh)/2+2,gw*.22,gh*.4);
        g.fillStyle='rgb(70,71,74)';x+=gw+3+(k%4===3?8:0);}});
    g.fillRect(0,b0,w,1.5);g.fillRect(0,b1-1.5,w,1.5);});
  tireTex.wrapS=THREE.RepeatWrapping;return tireTex;}
// v8 精緻輪子：胎面溝＋胎壁凸起字樣帶、立體斜面輪輻（碟形深度）、打孔／劃線碟盤（不轉，跟卡鉗合併成頂點色一個網格）
function wheelPartsHQ(R,ww,nsp,hi,ti){
  var key=[R,ww,nsp,hi,ti,'hq'].join('_');if(WG[key])return WG[key];
  var seg=hi?28:22,pts=[],vv=[];
  function pp(r,z,v){pts.push(new THREE.Vector2(r*R,z*ww));vv.push(v);}
  // 內側胎壁（看不到，少點）
  if(hi){pp(.62,-.44,.05);pp(.80,-.5,.12);pp(.95,-.45,.2);}else{pp(.62,-.44,.05);pp(.86,-.5,.15);}
  pp(1,-.3,.30);
  // 胎面：凹槽（hi 2 條、mid 1 條；橫向溝用貼圖）
  var gr=hi?[-.12,.12]:[0],gw=.035;
  gr.forEach(function(z){pp(1,z-gw,.5+z*.66-.01);pp(.965,z-gw*.7,.5+z*.66);pp(.965,z+gw*.7,.5+z*.66);pp(1,z+gw,.5+z*.66+.01);});
  pp(1,.3,.70);if(hi){pp(.95,.45,.80);pp(.88,.5,.84);}else pp(.92,.48,.82);
  // 外側胎壁：凸起字樣帶
  pp(.845,.522,.86);pp(.765,.522,.94);if(hi)pp(.72,.5,.97);pp(.62,.44,.99);
  var tire=new THREE.LatheGeometry(pts,seg);
  var uv=tire.attributes.uv.array,np=pts.length;for(var i=0;i<=seg;i++)for(var j=0;j<np;j++)uv[(i*np+j)*2+1]=vv[j];
  tire.rotateX(Math.PI/2);
  var barrel=new THREE.CylinderGeometry(.63*R,.63*R,ww*.8,seg,1,true);barrel.rotateX(Math.PI/2);var bu=barrel.attributes.uv.array;for(i=1;i<bu.length;i+=2)bu[i]=.05;
  // 輪框：斜面輪輻＋碟形深度
  var rl=[],sw=nsp<=6?.17*R:(nsp<=8?.12*R:.085*R),r0=.15*R,r1=.62*R,w0=sw*.42,w1=sw*.6;
  var spk=new THREE.Shape([new THREE.Vector2(r0,-w0),new THREE.Vector2(r1,-w1),new THREE.Vector2(r1,w1),new THREE.Vector2(r0,w0)]);
  var sg0=new THREE.ExtrudeGeometry(spk,{depth:.016,bevelEnabled:true,bevelThickness:.006,bevelSize:.005,bevelSegments:1,steps:1});
  (function(){var p=sg0.attributes.position.array;for(var q=0;q<p.length;q+=3){var r=Math.hypot(p[q],p[q+1]);p[q+2]+=.072+.022*(1-clamp((r-r0)/(r1-.08*R-r0),0,1));}})();
  sg0.computeVertexNormals();
  var spkS=TYPES[ti].spk;
  function dish(g){var p=g.attributes.position.array;for(var q=0;q<p.length;q+=3){var r=Math.hypot(p[q],p[q+1]);p[q+2]+=.072+.022*(1-clamp((r-r0)/(r1-.08*R-r0),0,1));}g.computeVertexNormals();return g;}
  function spkPoly(pts,a){var c=Math.cos(a),sn=Math.sin(a);return pts.map(function(q){return new THREE.Vector2(q[0]*c-q[1]*sn,q[0]*sn+q[1]*c);});}
  function spkG(pts,a){var g=new THREE.ExtrudeGeometry(new THREE.Shape(spkPoly(pts,a)),{depth:.016,bevelEnabled:true,bevelThickness:.006,bevelSize:.005,bevelSegments:1,steps:1});return dish(g);}
  if(spkS==='twin'){   // v14 P92：5 組雙爪（每組兩支細輻，朝外微微張開）
    for(var k=0;k<5;k++)[-1,1].forEach(function(sg2){var a=k*Math.PI*2/5+sg2*.115,w=.05*R;rl.push([spkG([[r0,-w*.8],[r1,-w],[r1,w],[r0,w*.8]],a),null]);});}
  else if(spkS==='Y'){   // v14 V12S：5 支 Y 輻（主幹到 .42R 後分兩岔）
    var rm=.40*R;for(var k=0;k<5;k++){var a0=k*Math.PI*2/5;
      rl.push([spkG([[r0,-.075*R],[rm,-.06*R],[rm,.06*R],[r0,.075*R]],a0),null]);
      [-1,1].forEach(function(sg2){var ph=sg2*.33,cp=Math.cos(ph),sp2=Math.sin(ph),L=r1-rm+.02*R,w=.052*R;
        var loc=[[0,-w],[L,-w*1.15],[L,w*1.15],[0,w]].map(function(q){return [rm-.01*R+q[0]*cp-q[1]*sp2,q[0]*sp2+q[1]*cp];});
        rl.push([spkG(loc,a0),null]);});}}
  else for(var k=0;k<nsp;k++){var s1=sg0.clone();s1.rotateZ(k*Math.PI*2/nsp);rl.push([s1,null]);}
  var hub=new THREE.CylinderGeometry(.17*R,.18*R,.03,hi?18:12);hub.rotateX(Math.PI/2);hub.translate(0,0,.103);rl.push([hub,null]);
  var cap=new THREE.CylinderGeometry(.075*R,.085*R,.012,hi?16:10);cap.rotateX(Math.PI/2);cap.translate(0,0,.123);rl.push([cap,null]);
  if(hi)for(k=0;k<5;k++){var a=k*Math.PI*2/5+.3,lg=new THREE.CylinderGeometry(.022*R,.022*R,.014,6);lg.rotateX(Math.PI/2);lg.translate(Math.cos(a)*.125*R,Math.sin(a)*.125*R,.121);rl.push([lg,null]);}
  var rs=hi?24:18,lip=new THREE.TorusGeometry(.63*R,.024*R,4,rs);lip.translate(0,0,.092);rl.push([lip,null]);
  // 輪框外緣斜面（輪框邊到輪輻之間的錐面）
  var fl=new THREE.LatheGeometry([new THREE.Vector2(.64*R,.088),new THREE.Vector2(.60*R,.084),new THREE.Vector2(.56*R,.068)],rs);fl.rotateX(Math.PI/2);rl.push([fl,null]);
  // 碟盤（打孔＋劃線）＋卡鉗；頂點色：碟盤灰、孔黑、碟心深灰、卡鉗用車型色
  function cal(a,col){var L2=[],cd=[.42,.43,.45],ch=[.16,.16,.17],dk=[.02,.02,.02];
    var dr=new THREE.LatheGeometry([new THREE.Vector2(.30*R,-.01),new THREE.Vector2(.58*R,-.01),new THREE.Vector2(.58*R,.012),new THREE.Vector2(.30*R,.012)],hi?24:18);dr.rotateX(Math.PI/2);dr.translate(0,0,.012);L2.push([dr,null,cd]);
    var hat=new THREE.CylinderGeometry(.30*R,.30*R,.03,12,1,true);hat.rotateX(Math.PI/2);hat.translate(0,0,.02);L2.push([hat,null,ch]);
    var nh=hi?12:8;for(var q=0;q<nh;q++){var aa=q*Math.PI*2/nh;
      if(hi)for(var rr=0;rr<3;rr++){var ho=new THREE.PlaneGeometry(.035*R,.035*R),ar=aa+rr*.09,rd=(.37+rr*.07)*R;ho.rotateZ(ar+.785);ho.translate(Math.cos(ar)*rd,Math.sin(ar)*rd,.0255);L2.push([ho,null,dk]);}
      var sl=new THREE.PlaneGeometry(.2*R,.014*R);sl.translate(.1*R,0,0);sl.rotateZ(.5);sl.translate(.34*R,0,0);sl.rotateZ(aa+Math.PI/nh);sl.translate(0,0,.0252);L2.push([sl,null,dk]);}
    // 卡鉗：包住碟盤外緣的弧形塊（不跟著轉）
    var cs=new THREE.Shape();cs.absarc(0,0,.61*R,-.42,.42,false);cs.absarc(0,0,.38*R,.42,-.42,true);
    var cg=new THREE.ExtrudeGeometry(cs,{depth:.03,bevelEnabled:true,bevelThickness:.006,bevelSize:.006,bevelSegments:1,curveSegments:hi?5:3,steps:1});
    cg.rotateZ(a);cg.translate(0,0,.029);L2.push([cg,null,col]);
    return mergeG(L2);}
  var cc=new THREE.Color(TYPES[ti].cal).convertSRGBToLinear(),ccol=[cc.r,cc.g,cc.b];
  return WG[key]={tire:mergeG([[tire,null],[barrel,null]]),rim:mergeG(rl),calR:cal(.6,ccol),calL:cal(Math.PI-.6,ccol)};}
function buildCarGeo(ti,lvl){
  if(ti>=6)return buildLux(ti,lvl);   // v14r3：高級車改用多斷面曲面（06b-lux.js）
  var low=lvl===0,md=lvl>=1,hi=lvl===2;   // v8：0＝低（同 v7.1）1＝中 2＝高
  var T=TYPES[ti],Ln=T.Ln,W=T.W,R=T.R,cl=T.cl,i;
  var P={body:[],roof:[],black:[],glass:[],trim:[],head:[],beam:[],tail:[],tire:[],rim:[],cal:[],chrome:[],lens:[],red:[],mesh:[],ti:[]},nw=ti>=6;   // nw＝v14 高級車（有自己的燈組與細節）
  var ER=new THREE.Euler(),M4=new THREE.Matrix4();
  function add(k,geo,x,y,z,rx,ry,rz){ER.set(rx||0,ry||0,rz||0);M4.makeRotationFromEuler(ER);M4.setPosition(x,y,z);P[k].push([geo,M4.clone()]);}
  function bx(k,w,h,d,x,y,z,rz,ry){add(k,new THREE.BoxGeometry(w,h,d),x,y,z,0,ry||0,rz||0);}
  function exX(pts,d){var g=new THREE.ExtrudeGeometry(shp(pts.map(function(q){return [-q[0],q[1]];})),{depth:d,bevelEnabled:false});g.rotateY(Math.PI/2);return g;}   // 輪廓以 (z,y) 給，沿 +X 擠出
  function both(fn){fn(1);fn(-1);}
  // ---- 車身殼 ----
  var sh=T.sh.map(function(p,i,a){var x=p[0],y=p[1],end=(i===0||i===a.length-1);if(Math.abs(x)>=Ln/2-.001)x-=(x>0?BS:-BS);return [x,end?y+BS:y-BS,p[2]];});
  var ytop=0;T.sh.forEach(function(p){ytop=Math.max(ytop,p[1]);});
  var div=low?3:(hi?8:6),poly=rpoly(sh,div),clb=cl+BS,rp=R+AGAP+BS,xb=Math.sqrt(rp*rp-(R-clb)*(R-clb)),a0=Math.atan2(clb-R,xb),na=low?7:(hi?18:14);
  [T.wf,T.wr].forEach(function(wc){for(var k=0;k<=na;k++){var a=a0+(Math.PI-2*a0)*k/na;poly.push([wc+rp*Math.cos(a),R+rp*Math.sin(a)]);}});
  var Lh=Ln/2-BS,yr=ytop-cl;
  function taper(x){var u=Math.abs(x)/Lh-.55;return u<=0?0:(x>0?T.tF:T.tR)*Math.pow(Math.min(1,u/.45),2);}
  // v14b 高級車的斷面／俯視形狀：fyW＝高度方向（腰線 pk 最寬，往上收到車頂 rt，往下略收 rb）；planW＝俯視端部圓角；bump＝輪拱鼓起
  var pkY=T.yp||.58,YTn=ytop,fyW=function(y){return y>=pkY?1-(1-T.rt)*Math.pow(clamp((y-pkY)/(YTn-pkY),0,1),T.lin?1:1.15):1-(1-T.rb)*Math.pow(clamp((pkY-y)/(pkY-cl),0,1),2);},
    planW=function(x){var ax=Math.abs(x),r=x>0?T.rF:T.rR,x0=Ln/2-r;if(ax<=x0)return W/2;var d=Math.min(ax-x0,r*.999);return T.lin?W/2-r*.55*(d/r):W/2-r+Math.sqrt(r*r-d*d);},
    bump=function(x,y){var m=clamp((.95-y)/.35,0,1)*clamp((y-.12)/.15,0,1);return (T.bR*Math.exp(-Math.pow((x-T.wr)/.6,2))+T.bF*Math.exp(-Math.pow((x-T.wf)/.5,2)))*m;},
    hwz=function(x,y){return planW(x)*fyW(y)+bump(x,y);};
  function halfW(x,y){return nw?hwz(x,y):W/2*(1-taper(x))*(1-T.tk*clamp((y-cl)/yr,0,1));}
  var segs=low?1:(hi?5:3),body=new THREE.ExtrudeGeometry(shp(poly),{depth:W-2*BT,bevelEnabled:true,bevelThickness:BT,bevelSize:BS,bevelSegments:segs,steps:1});
  body.translate(0,0,-(W-2*BT)/2);
  if(nw)body=tessG(body,low?.2:(hi?.085:.115));
  var bflag=nw?new Uint8Array(body.attributes.position.count):capFlags(body,W/2);
  if(nw){   // 高級車：先在「未變形」的平整幾何上算平滑法線（沒有雜訊），再逐點變形，法線用雅可比反轉置矩陣跟著轉
    var topTab=[],tx;for(tx=-Ln/2-.1;tx<=Ln/2+.1;tx+=.02){var tp0=-9;for(var j=0;j<poly.length;j++){var a1=poly[j],b1=poly[(j+1)%poly.length];if((a1[0]-tx)*(b1[0]-tx)<=0&&a1[0]!==b1[0]){var yy=a1[1]+(b1[1]-a1[1])*(tx-a1[0])/(b1[0]-a1[0]);if(yy>tp0)tp0=yy;}}topTab.push(tp0<-8?0:tp0);}
    var topLk=function(x){var f=(x+Ln/2+.1)/.02,i0=clamp(Math.floor(f),0,topTab.length-2);return topTab[i0]+(topTab[i0+1]-topTab[i0])*clamp(f-i0,0,1);},FO=[0,0,0];
    var defo=function(x,y,z){var zn=z/(W/2),y2=y;
      if(T.fh){var bx0=clamp((x-T.fx0)/(T.fx1-T.fx0),0,1);y2+=T.fh*Math.sin(bx0*Math.PI)*Math.pow(Math.min(1,Math.abs(zn)),2.2)*clamp((y-(topLk(x)-.16))/.16,0,1);}   // P92：前葉子板（青蛙眼）隆起，引擎蓋中間較低
      FO[0]=x;FO[1]=y2;FO[2]=zn*hwz(x,y);};
    smoothG(body,Math.cos(ti===9?.3:.62),bflag,0);
    var pa=body.attributes.position.array,na2=body.attributes.normal.array,e=.012,c0=[0,0,0],c1=[0,0,0],c2=[0,0,0];
    for(var q=0;q<pa.length;q+=3){var x=pa[q],y=pa[q+1],z=pa[q+2];
      defo(x+e,y,z);var xp=FO.slice();defo(x-e,y,z);var xm=FO.slice();defo(x,y+e,z);var yp=FO.slice();defo(x,y-e,z);var ym=FO.slice();defo(x,y,z+e);var zp=FO.slice();defo(x,y,z-e);var zm=FO.slice();
      var J=[(xp[0]-xm[0])/(2*e),(yp[0]-ym[0])/(2*e),(zp[0]-zm[0])/(2*e), (xp[1]-xm[1])/(2*e),(yp[1]-ym[1])/(2*e),(zp[1]-zm[1])/(2*e), (xp[2]-xm[2])/(2*e),(yp[2]-ym[2])/(2*e),(zp[2]-zm[2])/(2*e)];
      var cf=[J[4]*J[8]-J[5]*J[7],J[5]*J[6]-J[3]*J[8],J[3]*J[7]-J[4]*J[6], J[2]*J[7]-J[1]*J[8],J[0]*J[8]-J[2]*J[6],J[1]*J[6]-J[0]*J[7], J[1]*J[5]-J[2]*J[4],J[2]*J[3]-J[0]*J[5],J[0]*J[4]-J[1]*J[3]];
      var nx=na2[q],ny=na2[q+1],nz=na2[q+2],ox=cf[0]*nx+cf[1]*ny+cf[2]*nz,oy=cf[3]*nx+cf[4]*ny+cf[5]*nz,oz=cf[6]*nx+cf[7]*ny+cf[8]*nz,ol=Math.hypot(ox,oy,oz)||1;
      defo(x,y,z);pa[q]=FO[0];pa[q+1]=FO[1];pa[q+2]=FO[2];na2[q]=ox/ol;na2[q+1]=oy/ol;na2[q+2]=oz/ol;}
    P.body.push([body,null]);
  }else{
    (function(){var p=body.attributes.position.array;for(var q=0;q<p.length;q+=3)p[q+2]*=(1-T.tk*clamp((p[q+1]-cl)/yr,0,1))*(1-taper(p[q]));})();
    smoothG(body,Math.cos(low?.9:.65),bflag,W/2*T.tk/yr);P.body.push([body,null]);}
  var sideZ=nw?function(y,x){return hwz(x||0,y);}:function(y){return W/2*(1-T.tk*clamp((y-cl)/yr,0,1));};
  var fxs=function(y){return edgeX(poly,y,true)+BS;},rxs=function(y){return edgeX(poly,y,false)-BS;};
  // ---- 座艙（車身色）＋玻璃板 ----
  var cb=T.cab,belt=cb[0][1],roofY=Math.max(cb[1][1],cb[2][1]),Wc=nw?W*fyW(belt)-.14:W-.22,BT2=.045,BS2=.03;
  var cpoly=rpoly(cb.map(function(p,j){return [p[0],j===1||j===2?p[1]-BS2:p[1],p[2]];}),low?3:6);
  var cab=new THREE.ExtrudeGeometry(shp(cpoly),{depth:Wc-2*BT2,bevelEnabled:true,bevelThickness:BT2,bevelSize:BS2,bevelSegments:low?1:(hi?3:2),steps:1});
  cab.translate(0,0,-(Wc-2*BT2)/2);var cflag=capFlags(cab,Wc/2);
  var CK=nw?clamp(1-T.rf*W/Wc,0,.3):T.ck;
  function ckf(y){return 1-CK*clamp((y-belt)/(roofY-belt),0,1);}
  function defCk(g){var p=g.attributes.position.array;for(var q=0;q<p.length;q+=3)p[q+2]*=ckf(p[q+1]);}
  defCk(cab);smoothG(cab,Math.cos(ti===9?.35:.7),cflag,Wc/2*CK/(roofY-belt));P.roof.push([cab,null]);
  var rb=cb[0],rt=cb[1],ft=cb[2],fb=cb[3];
  function cz(y){return Wc/2*ckf(y);}
  var car2=0;for(i=0;i<cpoly.length;i++){var ca=cpoly[i],cc=cpoly[(i+1)%cpoly.length];car2+=ca[0]*cc[1]-cc[0]*ca[1];}
  var sgn=car2>0?1:-1;
  function inset(pl,d){var n=pl.length,out=[];for(var j=0;j<n;j++){var a1=pl[(j+n-1)%n],c1=pl[j],b1=pl[(j+1)%n];
    var d1x=c1[0]-a1[0],d1y=c1[1]-a1[1],l1=Math.hypot(d1x,d1y)||1,d2x=b1[0]-c1[0],d2y=b1[1]-c1[1],l2=Math.hypot(d2x,d2y)||1;
    var n1x=-sgn*d1y/l1,n1y=sgn*d1x/l1,n2x=-sgn*d2y/l2,n2y=sgn*d2x/l2,k=d/(1+n1x*n2x+n1y*n2y);out.push([c1[0]+(n1x+n2x)*k,c1[1]+(n1y+n2y)*k]);}return out;}
  function ext(a,b,dy){var t=dy/(b[1]-a[1]);return [a[0]+(a[0]-b[0])*t,a[1]+(a[1]-b[1])*t,a[2]];}
  var wsrc=cb.map(function(p,j){return j===0?ext(rb,rt,.07):(j===3?ext(fb,ft,.07):[p[0],p[1]-BS2,p[2]]);});
  var wpoly=clipAbove(inset(rpoly(wsrc,low?3:6),.1),belt+.035);
  function clipHalf(pl,nx,ny,d){var o=[],n=pl.length;for(var j=0;j<n;j++){var a1=pl[j],b1=pl[(j+1)%n],va=nx*a1[0]+ny*a1[1]-d,vb=nx*b1[0]+ny*b1[1]-d;
    if(va>=0)o.push(a1);if((va>=0)!==(vb>=0)){var t=va/(va-vb);o.push([a1[0]+(b1[0]-a1[0])*t,a1[1]+(b1[1]-a1[1])*t]);}}return o;}
  var wins=[];
  if(ti===0||nw)wins.push(wpoly);
  else{var bxp=(fb[0]+rb[0])*.5+.02;wins.push(clipHalf(wpoly,1,0,bxp+.04),clipHalf(wpoly,-1,0,-(bxp-.04)));}
  wins.forEach(function(wp){if(wp.length<3)return;[1,-1].forEach(function(s){
    var g=new THREE.ExtrudeGeometry(shp(wp),{depth:.016,bevelEnabled:false});g.translate(0,0,s>0?Wc/2-.008:-(Wc/2+.008));defCk(g);P.glass.push([g,null]);});});
  // 擋風玻璃／後窗：沿著座艙輪廓逐段貼玻璃條
  function glassStrip(i0,i1,trimStart,hin){if(hin===undefined)hin=.06;
    var pts=[];for(var j=i0;j<=i1;j++)pts.push(cpoly[j]);
    if(trimStart){var u0=pts[0],u1=pts[1],l=Math.hypot(u1[0]-u0[0],u1[1]-u0[1]),f=Math.min(.45,trimStart/l);pts[0]=[u0[0]+(u1[0]-u0[0])*f,u0[1]+(u1[1]-u0[1])*f];}
    for(var j2=0;j2<pts.length-1;j2++){var a1=pts[j2],b1=pts[j2+1],dx=b1[0]-a1[0],dy=b1[1]-a1[1],L=Math.hypot(dx,dy);if(L<.01)continue;
      var nx=sgn*dy/L,ny=-sgn*dx/L,hz0=cz(a1[1])-hin,hz1=cz(b1[1])-hin,g=new THREE.BoxGeometry(L+.004,.014,1),pp=g.attributes.position.array;
      for(var q=0;q<pp.length;q+=3){var t=pp[q]/(L+.004)+.5;pp[q+2]*=2*(hz0+(hz1-hz0)*t);}
      add('glass',g,(a1[0]+b1[0])/2+nx*(BS2+.005),(a1[1]+b1[1])/2+ny*(BS2+.005),0,0,0,Math.atan2(dy,dx));}}
  var kk=low?3:6,nr=cpoly.length,ke=1;
  glassStrip(0,ke,.1);
  glassStrip(nr-1-ke,nr-1,0);
  // v8：窗框＋B 柱塗黑（一整片黑框挖出車窗）；YP5 全景玻璃車頂
  if(md){var fo=clipAbove(inset(rpoly(wsrc,low?3:6),.068),belt+.02),fsh=shp(fo);
    wins.forEach(function(wp){if(wp.length<3)return;fsh.holes.push(new THREE.Path(inset(wp,.016).map(function(q){return new THREE.Vector2(q[0],q[1]);})));});
    var fgeo=new THREE.ExtrudeGeometry(fsh,{depth:.012,bevelEnabled:false});
    [1,-1].forEach(function(s){var g=fgeo.clone();g.translate(0,0,s>0?Wc/2-.002:-(Wc/2+.010));defCk(g);P.black.push([g,null]);});
    if(ti===1)glassStrip(ke,nr-1-ke,0,.15);}
  // 車窗下緣飾條（用 trim 色）
  if(!nw)both(function(s){bx('trim',fb[0]-rb[0]-.5,.022,.014,(fb[0]+rb[0])/2+.05,belt-.07,s*(sideZ(belt-.07)+.003));});
  // 後視鏡
  if(!low)both(function(s){var mx=fb[0]-.2,my=belt-.03,sz0=sideZ(belt-.06);bx('black',.06,.03,.1,mx,my,s*(sz0+.03));
    if(!md)bx('body',.13,.075,.085,mx,my+.005,s*(sz0+.1),0,s*.12);
    else{var mg=new THREE.SphereGeometry(1,hi?12:9,hi?7:5,0,Math.PI*2,0,Math.PI);mg.scale(.075,.044,.062);add('body',mg,mx,my+.01,s*(sz0+.1),0,s*.12,0);   // v8：圓潤後視鏡殼＋黑色鏡面
      var mgl=new THREE.CircleGeometry(1,hi?12:9);mgl.scale(.04,.034,1);mgl.rotateY(-Math.PI/2);add("black",mgl,mx-.078,my+.01,s*(sz0+.1),0,s*.12,0);}});
  // 門縫與門把
  function dline(x,y0,y1){var ym=(y0+y1)/2;both(function(s){bx('black',.008,y1-y0,.024,x,ym,s*(sideZ(ym)-.004));});}
  function handle(x,y){both(function(s){bx(md&&ti===5?'chrome':'black',.14,.02,.016,x,y,s*(sideZ(y)+.002));});}
  var dtop=belt-.09,dbot=cl+.16;
  if(ti===0){dline(.32,dbot,dtop);handle(.02,belt-.14);}
  else if(nw){dline(T.dr[0],dbot,dtop);dline(T.dr[1],dbot,dtop);handle(T.dr[1]+.2,belt-.14);}
  else{dline((fb[0]+rb[0])*.5+.02,dbot,dtop);dline(fb[0]-.95,dbot,dtop);dline(rb[0]+.55,dbot,dtop);handle(fb[0]-.55,belt-.14);handle(rb[0]+.9,belt-.14);handle((fb[0]+rb[0])*.5+.45,belt-.14);}
  // 車頂行李架（休旅）
  if(ti===2||ti===3||ti===4){var rx0=rt[0]+.16,rx1=ft[0]-.18,rz=.62;both(function(s){bx('black',rx1-rx0,.035,.045,(rx0+rx1)/2,roofY+.05,s*rz);bx('black',.05,.05,.07,rx0+.05,roofY+.025,s*rz);bx('black',.05,.05,.07,rx1-.05,roofY+.025,s*rz);bx('black',.05,.05,.07,(rx0+rx1)/2,roofY+.025,s*rz);});}
  // ---- 輪拱飾板、門檻、保險桿 ----
  var xbo=Math.sqrt(Math.pow(rp-BS,2)-Math.pow(R-cl,2));
  [T.wf,T.wr].forEach(function(wc){
    var fl=T.flare,ro=R+AGAP+fl+.005,ri=R+AGAP-.004,pts=[],a1=Math.atan2(cl-R,Math.sqrt(ro*ro-(R-cl)*(R-cl)));
    var xo=Math.sqrt(ro*ro-(R-cl)*(R-cl)),xi=Math.sqrt(ri*ri-(R-cl)*(R-cl)),ai=Math.atan2(cl-R,xi),m=low?8:(hi?20:16);
    pts.push([wc+xo,cl]);for(var k=0;k<=m;k++){var a=a1+(Math.PI-2*a1)*k/m;pts.push([wc+ro*Math.cos(a),R+ro*Math.sin(a)]);}
    pts.push([wc-xo,cl]);pts.push([wc-xi,cl]);for(var k2=m;k2>=0;k2--){var b=ai+(Math.PI-2*ai)*k2/m;pts.push([wc+ri*Math.cos(b),R+ri*Math.sin(b)]);}pts.push([wc+xi,cl]);
    var fg=new THREE.ExtrudeGeometry(shp(pts),{depth:.04,bevelEnabled:false});
    if(md){var fp=fg.attributes.position.array,ff=new Uint8Array(fp.length/3);for(var q=0;q<ff.length;q++)ff[q]=(Math.abs(fp[q*3+2])<1e-4||Math.abs(fp[q*3+2]-.04)<1e-4)?1:0;smoothG(fg,Math.cos(.6),ff,0);}   // v8：輪拱飾板弧面平滑
    both(function(s){add('black',fg,0,0,s===1?sideZ(R+.2,wc)-.03:-(sideZ(R+.2,wc)+.012),0,0,0);});
    // 輪拱內黑色（從側面看進去不會露出車身色）
    var ri2=R+AGAP-.003,ia=Math.atan2(cl-R,Math.sqrt(ri2*ri2-(R-cl)*(R-cl))),ip=[];
    for(var k3=0;k3<=m;k3++){var c3=ia+(Math.PI-2*ia)*k3/m;ip.push([ri2*Math.cos(c3),ri2*Math.sin(c3)]);}
    var ig=new THREE.ExtrudeGeometry(shp(ip),{depth:W-.56,bevelEnabled:false});ig.translate(wc,R,-(W-.56)/2);P.black.push([ig,null]);
    if(md){var bp=ip.concat(ip.slice().reverse().map(function(q){var l=Math.hypot(q[0],q[1]);return [q[0]/l*(l+.055),q[1]/l*(l+.055)];}));   // v8：輪拱外段也貼黑色內襯（只是一圈弧帶，不擋輪子）
      var lg=new THREE.ExtrudeGeometry(shp(bp),{depth:W/2-.3,bevelEnabled:false});both(function(s){add('black',lg,wc,R,s>0?.26:-(W/2-.04),0,0,0);});}});
  var sx0=T.wr+rp+.05,sx1=T.wf-rp-.05;
  both(function(s){bx('black',sx1-sx0,.1,.05,(sx0+sx1)/2,cl+.06,s*(sideZ(cl+.06)-.008));});
  // 前後保險桿下緣黑色
  var fxl=fxs(cl+.12),rxl=rxs(cl+.12),fwb=halfW(fxl,cl+.12),rwb=halfW(rxl,cl+.12);
  if(!nw){bx('black',.05,.17,(fwb-BT)*2,fxl-.012,cl+.115,0);bx('black',.05,.17,(rwb-BT)*2,rxl+.012,cl+.115,0);}
  // ---- 前臉、尾燈 ----
  var hy,hyf=[.0],tailW;
  var hg=[],tg=[],hw=function(y){return halfW(fxs(y),y);},tw=function(y){return halfW(rxs(y),y);};
  function grow(pts,d){var cx=0,cy=0;pts.forEach(function(q){cx+=q[0];cy+=q[1];});cx/=pts.length;cy/=pts.length;
    return pts.map(function(q){var dx=q[0]-cx,dy=q[1]-cy,l=Math.hypot(dx,dy)||1;return [q[0]+dx/l*d,q[1]+dy/l*d];});}
  function mir(pts,s){return pts.map(function(q){return [q[0]*s,q[1]];});}
  // ---- v8L 車燈：用射線貼合車身曲面，做成平貼、分層的燈組（燈殼 → 鍍鉻反射 → 投射燈 → LED 導光條 → 透明燈罩） ----
  var bodyRay=new THREE.Mesh(body,new THREE.MeshBasicMaterial({side:THREE.DoubleSide})),RC=new THREE.Raycaster(),SC={},rO=new THREE.Vector3(),rD=new THREE.Vector3(),
    bpA=body.attributes.position,bnA=body.attributes.normal,tA=new THREE.Vector3(),tB=new THREE.Vector3(),tC=new THREE.Vector3(),BCY=new THREE.Vector3(),nT=new THREE.Vector3();
  bodyRay.updateMatrixWorld(true);
  function surf(y,z,rear){z=Math.abs(z);var k=(rear?'r':'f')+Math.round(y*2000)+'_'+Math.round(z*2000);if(SC[k])return SC[k];
    var zz=z,res=null;
    for(var tr=0;tr<8&&!res;tr++){rO.set(rear?-Ln:Ln,y,zz);rD.set(rear?1:-1,0,0);RC.set(rO,rD);var hs=RC.intersectObject(bodyRay,false);
      if(hs.length){var h=hs[0],f=h.face;tA.fromBufferAttribute(bpA,f.a);tB.fromBufferAttribute(bpA,f.b);tC.fromBufferAttribute(bpA,f.c);THREE.Triangle.getBarycoord(h.point,tA,tB,tC,BCY);
        nT.set(0,0,0);tA.fromBufferAttribute(bnA,f.a);nT.addScaledVector(tA,BCY.x);tA.fromBufferAttribute(bnA,f.b);nT.addScaledVector(tA,BCY.y);tA.fromBufferAttribute(bnA,f.c);nT.addScaledVector(tA,BCY.z);nT.normalize();
        if((rear?-1:1)*nT.x<.05){nT.set(rear?-1:1,0,0);}
        res={x:h.point.x,nx:nT.x,ny:nT.y,nz:nT.z};}else zz-=.01;}
    if(!res)res={x:rear?rxs(y):fxs(y),nx:rear?-1:1,ny:0,nz:0};
    return SC[k]=res;}
  function subdiv(a,me){   // 最長邊二分：細長燈條只沿長度方向切
    for(var it=0;it<4;it++){var o=[],sp=false;
      for(var i=0;i<a.length;i+=6){var P0=[a[i],a[i+1]],P1=[a[i+2],a[i+3]],P2=[a[i+4],a[i+5]],l0=Math.hypot(P0[0]-P1[0],P0[1]-P1[1]),l1=Math.hypot(P1[0]-P2[0],P1[1]-P2[1]),l2=Math.hypot(P2[0]-P0[0],P2[1]-P0[1]);
        var lm=Math.max(l0,l1,l2),ar=Math.abs((P1[0]-P0[0])*(P2[1]-P0[1])-(P2[0]-P0[0])*(P1[1]-P0[1]));
        if(lm<=me){o.push(P0[0],P0[1],P1[0],P1[1],P2[0],P2[1]);continue;}sp=true;
        if(l0>=l1&&l0>=l2){var m=[(P0[0]+P1[0])/2,(P0[1]+P1[1])/2];o.push(P0[0],P0[1],m[0],m[1],P2[0],P2[1],m[0],m[1],P1[0],P1[1],P2[0],P2[1]);}
        else if(l1>=l2){var m1=[(P1[0]+P2[0])/2,(P1[1]+P2[1])/2];o.push(P0[0],P0[1],P1[0],P1[1],m1[0],m1[1],P0[0],P0[1],m1[0],m1[1],P2[0],P2[1]);}
        else{var m2=[(P2[0]+P0[0])/2,(P2[1]+P0[1])/2];o.push(P0[0],P0[1],P1[0],P1[1],m2[0],m2[1],m2[0],m2[1],P1[0],P1[1],P2[0],P2[1]);}}
      a=o;if(!sp)break;}return a;}
  // 貼合板：shape 以 (z,y) 給（右側），off＝沿表面法線往外的距離；左右鏡像
  function plate(key,shape,off,rear,ms){
    var me=ms||(low?.1:(hi?.04:.055));
    function rs(pts){var o=[],n=pts.length;for(var q=0;q<n;q++){var A=pts[q],B=pts[(q+1)%n],k=Math.max(1,Math.ceil(A.distanceTo(B)/me));for(var u=0;u<k;u++)o.push(new THREE.Vector2(A.x+(B.x-A.x)*u/k,A.y+(B.y-A.y)*u/k));}return o;}   // 外框先加密，再三角化
    var sh2=new THREE.Shape(rs(shape.getPoints()));shape.holes.forEach(function(hh){sh2.holes.push(new THREE.Path(rs(hh.getPoints())));});
    var g=new THREE.ShapeGeometry(sh2),pp=g.attributes.position.array,ix=g.index?g.index.array:null,a=[],n=ix?ix.length:pp.length/3,i;
    for(i=0;i<n;i++){var v=ix?ix[i]:i;a.push(pp[v*3],pp[v*3+1]);}
    a=subdiv(a,low?.2:(hi?.07:.1));emit(key,a,off,rear);}
  function emit(key,a,off,rear){
    both(function(s){var N3=a.length/2,pos=new Float32Array(N3*3),nor=new Float32Array(N3*3);
      for(var j=0;j<N3;j++){var z=a[j*2],y=a[j*2+1],S=surf(y,z,rear);
        pos[j*3]=S.x+S.nx*off;pos[j*3+1]=y+S.ny*off;pos[j*3+2]=s*(Math.abs(z)+S.nz*off)*(z<0?-1:1);nor[j*3]=S.nx;nor[j*3+1]=S.ny;nor[j*3+2]=s*S.nz*(z<0?-1:1);}
      for(j=0;j<pos.length;j+=9){var ux=pos[j+3]-pos[j],uy=pos[j+4]-pos[j+1],uz=pos[j+5]-pos[j+2],vx=pos[j+6]-pos[j],vy=pos[j+7]-pos[j+1],vz=pos[j+8]-pos[j+2];
        var cx=uy*vz-uz*vy,cy=uz*vx-ux*vz,cz=ux*vy-uy*vx;
        if(cx*nor[j]+cy*nor[j+1]+cz*nor[j+2]<0)for(var q=0;q<3;q++){var t=pos[j+3+q];pos[j+3+q]=pos[j+6+q];pos[j+6+q]=t;t=nor[j+3+q];nor[j+3+q]=nor[j+6+q];nor[j+6+q]=t;}}
      var bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(pos,3));bg.setAttribute('normal',new THREE.BufferAttribute(nor,3));P[key].push([bg,null]);});}
  function pS(pts){return shp(pts);}
  // 沿折線直接做四邊形帶（細長燈條不用 earcut，避免細長三角形）
  function plateStrip(key,pl,w,off,rear){var me=low?.1:(hi?.035:.055),q=[pl[0]];
    for(var i=1;i<pl.length;i++){var A=pl[i-1],B=pl[i],k=Math.max(1,Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1])/me));for(var u=1;u<=k;u++)q.push([A[0]+(B[0]-A[0])*u/k,A[1]+(B[1]-A[1])*u/k]);}
    var sp=stripPts(q,w),n=q.length,a=[];
    for(i=0;i<n-1;i++){var l0=sp[i],l1=sp[i+1],r0=sp[2*n-1-i],r1=sp[2*n-2-i];a.push(l0[0],l0[1],r0[0],r0[1],l1[0],l1[1], l1[0],l1[1],r0[0],r0[1],r1[0],r1[1]);}
    emit(key,a,off,rear);}
  function stripPts(pl,w){var L1=[],R1=[],n=pl.length;for(var i=0;i<n;i++){var a=pl[Math.max(0,i-1)],c=pl[Math.min(n-1,i+1)],dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,m=1;
      if(i>0&&i<n-1){var d1x=pl[i][0]-a[0],d1y=pl[i][1]-a[1],l1=Math.hypot(d1x,d1y)||1;m=1/Math.max(.35,Math.abs((-d1y/l1)*nx+(d1x/l1)*ny));}
      L1.push([pl[i][0]+nx*w/2*m,pl[i][1]+ny*w/2*m]);R1.push([pl[i][0]-nx*w/2*m,pl[i][1]-ny*w/2*m]);}return L1.concat(R1.reverse());}
  function circ(z,y,r,n){var o=[];n=n||(hi?14:10);for(var i=0;i<n;i++){var t=i/n*Math.PI*2;o.push([z+Math.cos(t)*r,y+Math.sin(t)*r]);}return o;}
  function ringS(z,y,r0,r1,n){var sh=shp(circ(z,y,r1,n));sh.holes.push(new THREE.Path(circ(z,y,r0,n).reverse().map(function(q){return new THREE.Vector2(q[0],q[1]);})));return sh;}
  // 一組燈：O＝外框（燈罩範圍）；fill＝燈殼底色 key；items 依序疊上
  var LO={hous:.002,refl:.0048,red:.0045,ring:.0058,pdark:.0064,core:.0072,led:.0082,lens:.0118};
  function lampUnit(O,rear,fill,items,glow){var SO=O.strip?O:null;
    function lay(key,gr,off){if(SO)plateStrip(key,SO.strip,SO.w+gr*2,off,rear);else plate(key,pS(gr?grow(O,gr):O),off,rear,key==='lens'?(hi?.04:.055):0);}
    if(low){if(rear)lay('tail',0,.004);else{lay('black',0,.004);   // v14：低畫質前燈＝深色燈殼＋LED 線（白天）＋投射燈（夜晚才亮），不再整片白
      items.forEach(function(it){if(it[0]==='led')plateStrip('head',it[1],it[2],.006,false);else if(it[0]==='proj')plate('beam',pS(circ(it[1],it[2],it[3]*.5,8)),.006,false);});}}
    else{lay('black',.003,LO.hous);lay(fill,0,fill==='red'?LO.red:LO.hous+.0008);
      items.forEach(function(it){var t=it[0];
        if(t==='led')plateStrip(rear?'tail':'head',it[1],it[2],LO.led,rear);
        else if(t==='poly')plate(it[1],pS(it[2]),it[3]||LO.refl,rear);
        else if(t==='proj'){var z=it[1],y=it[2],r=it[3];plate('chrome',ringS(z,y,r*.62,r),LO.ring,rear);plate('black',pS(circ(z,y,r*.64)),LO.pdark,rear);plate(rear?'tail':'beam',pS(circ(z,y,r*.24,hi?10:8)),LO.core,rear);}
        else if(t==='bowl')plate('chrome',pS(circ(it[1],it[2],it[3])),LO.refl,rear);
        else if(t==='ring')plate(it[1],ringS(it[2],it[3],it[4],it[5],it[7]),it[6]||LO.ring,rear);});
      lay('lens',.007,LO.lens);}
    if(glow){var S=surf(glow[1],glow[0],rear);(rear?tg:hg).push([S.x+(rear?-.07:.07),glow[1],glow[0]]);}}
  function line(a,b,n){var o=[];for(var i=0;i<=n;i++)o.push([a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]);return o;}
  function inPoly(pl,x,y){var c=false;for(var a=0,b=pl.length-1;a<pl.length;b=a++){var p1=pl[a],p2=pl[b];if((p1[1]>y)!==(p2[1]>y)&&x<(p2[0]-p1[0])*(y-p1[1])/(p2[1]-p1[1])+p1[0])c=!c;}return c;}
  var studG=null;
  function grille(pts,y0,y1,slats,frame){var y=(y0+y1)/2,f=fxs(y);
    add('black',exX(pts,.06),f-.03,0,0);
    if(frame){var out=pts.map(function(q){var cx=0,cy=y;var dx=q[0]-cx,dy=q[1]-cy,l=Math.hypot(dx,dy)||1;return [q[0]+dx/l*.03,q[1]+dy/l*.03];});add('trim',exX(out,.05),f-.04,0,0);}
    if(md&&ti===5)slats=0;
    var sy=[];for(var k=1;k<=slats;k++){var yy=y0+(y1-y0)*k/(slats+1),zw=pts.reduce(function(m,q){return Math.max(m,Math.abs(q[0]));},0)*.86;sy.push(yy);bx('trim',.03,.018,zw*2,f+.03,yy,0);}
    if(md&&slats>0){   // v8：有橫條的水箱罩 → 加細直條成格柵
      var zm2=pts.reduce(function(m,q){return Math.max(m,Math.abs(q[0]));},0),nv=Math.floor(zm2*2/(hi?.06:.085));
      for(var v=1;v<nv;v++){var zv=-zm2+zm2*2*v/nv,ya=null,yb=null;for(var t2=0;t2<=24;t2++){var yt=y0+(y1-y0)*t2/24;if(inPoly(pts,zv,yt)){if(ya===null)ya=yt;yb=yt;}}
        if(ya!==null&&yb-ya>.04)bx('trim',.02,yb-ya-.02,.012,f+.026,(ya+yb)/2,zv);}}
    else if(md){   // v8L：平的菱形網格（兩組斜線，凹在黑色底板裡，不會有尖刺輪廓）＋黑色外唇
      var sp=hi?.058:.07,zm=pts.reduce(function(m,q){return Math.max(m,Math.abs(q[0]));},0),inset2=grow(pts,-.012);
      [1,-1].forEach(function(d){for(var c=-zm-(y1-y0);c<=zm+(y1-y0);c+=sp){var run=null,ns=Math.max(8,Math.round((y1-y0)/.008));
        for(var t3=0;t3<=ns+1;t3++){var yy3=y0+(y1-y0)*t3/ns,zz3=c+d*(yy3-y0),inside=t3<=ns&&inPoly(inset2,zz3,yy3);
          if(inside){if(!run)run=[zz3,yy3];run[2]=zz3;run[3]=yy3;}
          else if(run){var dz=run[2]-run[0],dy=run[3]-run[1],L3=Math.hypot(dz,dy);if(L3>.01){var bgm=new THREE.PlaneGeometry(L3+.004,hi?.009:.011);bgm.rotateY(Math.PI/2);add('mesh',bgm,f+.037,(run[1]+run[3])/2,(run[0]+run[2])/2,Math.atan2(-dy,dz),0,0);}run=null;}}}});
      if(!frame){var lp=new THREE.Shape(grow(pts,.022).map(function(q){return new THREE.Vector2(-q[0],q[1]);}));lp.holes.push(new THREE.Path(pts.map(function(q){return new THREE.Vector2(-q[0],q[1]);})));
        var lg2=new THREE.ExtrudeGeometry(lp,{depth:.082,bevelEnabled:false});lg2.rotateY(Math.PI/2);add('black',lg2,f-.03,0,0);}}}
  function rr(z0,y0,z1,y1,r,n){n=n||3;var o=[],cs=[[z1-r,y1-r,0],[z0+r,y1-r,Math.PI/2],[z0+r,y0+r,Math.PI],[z1-r,y0+r,Math.PI*1.5]];   // 圓角矩形（z,y），逆時針
    cs.forEach(function(c){for(var k=0;k<=n;k++){var a=c[2]+k/n*Math.PI/2;o.push([c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r]);}});return o;}
  var E,Et,o,LW=hi?.0115:.013;
  switch(ti){
  case 0:   // Z33S：細長後掠燈＋側向「<」字日行燈；尾燈分左右、立體分層＋內側 LED 線
    E=hw(.57)-.035;
    lampUnit([[.30,.515],[E-.012,.543],[E,.585],[E-.045,.626],[.36,.602],[.30,.566]],false,'black',
      [['bowl',E-.10,.583,.034],['proj',E-.10,.583,.024],['poly','chrome',[[.33,.528],[E-.03,.552],[E-.03,.558],[.33,.534]]],
       ['led',[[E-.022,.612],[.375,.582],[E-.022,.553]],LW]],[E-.10,.583]);
    grille([[-.5,.26],[.5,.26],[.42,.42],[-.42,.42]],.26,.42,0,false);grille([[-.24,.5],[.24,.5],[.24,.575],[-.24,.575]],.5,.575,0,false);
    Et=tw(.58)-.03;
    lampUnit([[.44,.515],[Et,.525],[Et,.655],[.50,.642]],true,'red',
      [['led',[[.50,.626],[Et-.022,.634],[Et-.022,.545],[.62,.538]],LW],['led',line([.47,.575],[Et-.07,.582],2),LW*.8],
       ['poly','chrome',[[.47,.555],[Et-.05,.560],[Et-.05,.564],[.47,.559]],LO.red+.001]],[Et-.08,.59]);
    bx('black',.05,.12,.56,rxs(.4)+.012,.40,0);break;
  case 1:   // YP5：超細整條眉形日行燈＋下方小點投射燈；C 形環抱尾燈
    E=hw(.62)-.03;
    lampUnit({strip:[[.27,.594],[E-.03,.628],[E-.008,.636]],w:.042},false,'black',
      [['led',line([.29,.604],[E-.022,.640],3),LW*.85],['proj',.48,.597,.014],['proj',.58,.606,.014],['proj',.68,.616,.014]],[.58,.606]);
    bx('black',.05,.06,(hw(.3)-BT-.02)*2,fxs(.30)-.012,.275,0);
    Et=tw(.73)-.025;
    lampUnit([[.30,.69],[Et,.682],[Et,.768],[.32,.758]],true,'red',
      [['led',[[.36,.744],[Et-.02,.748],[Et-.02,.703],[.44,.700]],LW],['led',line([.34,.722],[Et-.06,.725],2),LW*.6]],[Et-.1,.725]);
    bx('black',.08,.13,(tw(.32)-BT-.1)*2,rxs(.32)+.0,.31,0);
    break;
  case 2:   // XR60：方正燈組＋包住投射燈的 C 形日行燈；尾燈橫向分層＋多排 LED
    E=hw(.87)-.03;
    lampUnit([[.60,.80],[E,.80],[E,.952],[.60,.952]],false,'black',
      [['poly','chrome',[[.635,.848],[E-.04,.848],[E-.04,.898],[.635,.898]]],['proj',.69,.873,.02],['proj',.775,.873,.02],
       ['led',[[.625,.93],[E-.025,.93],[E-.025,.822],[.625,.822]],LW]],[.73,.872]);
    grille([[-.5,.54],[.5,.54],[.54,.90],[-.54,.90]],.54,.9,4,true);
    Et=tw(.92)-.03;
    lampUnit([[Et-.34,.84],[Et,.84],[Et,.99],[Et-.34,.99]],true,'red',
      [['led',line([Et-.31,.95],[Et-.02,.95],2),LW],['led',line([Et-.31,.915],[Et-.02,.915],2),LW],['led',line([Et-.31,.88],[Et-.02,.88],2),LW],
       ['led',[[Et-.02,.97],[Et-.02,.86]],LW]],[Et-.15,.915]);
    bx('black',.05,.2,(tw(.4)-BT-.02)*2,rxs(.4)+.012,.40,0);break;
  case 3:   // Corolla Cross 風：「ㄑ」字分離式燈＋上方 LED 箭頭
    E=hw(.84)-.03;
    lampUnit([[.56,.836],[E,.872],[E-.006,.902],[.555,.86]],false,'black',
      [['led',line([.575,.85],[E-.02,.884],3),LW]],null);
    lampUnit([[.58,.792],[E-.01,.756],[E,.842],[.62,.824]],false,'black',
      [['poly','chrome',[[.64,.786],[E-.03,.77],[E-.03,.822],[.66,.818]]],['proj',E-.07,.796,.019],['proj',E-.13,.802,.019],['led',[[.605,.814],[.635,.79],[E-.02,.765]],LW*.9]],[E-.10,.80]);
    grille([[-.46,.5],[.46,.5],[.52,.8],[-.52,.8]],.5,.8,3,true);
    Et=tw(.84)-.03;
    lampUnit([[.40,.79],[Et,.785],[Et,.905],[.46,.892]],true,'red',
      [['led',[[.46,.875],[Et-.02,.882],[Et-.02,.81]],LW],['led',[[.44,.81],[.60,.83],[Et-.06,.83]],LW*.8]],[Et-.1,.85]);
    bx('black',.05,.18,(tw(.4)-BT-.02)*2,rxs(.4)+.012,.40,0);break;
  case 4:   // Territory 風：車頭整條燈條＋下方分離主燈；尾部整條燈條
    E=hw(.9)-.03;
    lampUnit({strip:line([0,.901],[E-.008,.901],1),w:.03},false,'black',[['led',line([0,.901],[E-.02,.901],3),LW]],null);
    var Em=hw(.6)-.035;
    lampUnit([[.745,.535],[Em,.535],[Em,.665],[.765,.665]],false,'black',
      [['bowl',.79,.60,.032],['bowl',Em-.045,.60,.032],['proj',.79,.60,.022],['proj',Em-.045,.60,.022],['led',[[.76,.652],[Em-.015,.652]],LW*.9]],[(Em+.745)/2,.60]);
    grille([[-.64,.46],[.64,.46],[.78,.80],[-.78,.80]],.46,.8,4,true);
    Et=tw(.86)-.03;
    lampUnit([[.55,.80],[Et,.80],[Et,.905],[.58,.895]],true,'red',
      [['led',[[.60,.878],[Et-.02,.882],[Et-.02,.82]],LW],['led',line([.58,.845],[Et-.06,.848],2),LW*.7]],[Et-.1,.85]);
    lampUnit({strip:line([0,.86],[.56,.86],1),w:.03},true,'red',[['led',line([0,.86],[.55,.86],3),LW*.9]],null);
    bx('black',.05,.18,(tw(.4)-BT-.02)*2,rxs(.4)+.012,.40,0);break;
  case 5:   // NX 風：細長主燈＋一排三顆小投射燈、L 形日行燈；L 形尾燈＋細長連貫燈條
    E=hw(.85)-.03;
    lampUnit([[.56,.805],[E-.01,.835],[E,.858],[E-.02,.89],[.60,.855]],false,'black',
      [['poly','chrome',[[.60,.83],[E-.03,.852],[E-.03,.87],[.62,.848]]],['proj',.635,.838,.014],['proj',.675,.847,.014],['proj',.715,.856,.014]],[.675,.847]);
    lampUnit({strip:[[E-.012,.82],[E-.02,.70],[.62,.685]],w:.028},false,'black',[['led',[[E-.012,.815],[E-.02,.70],[.63,.686]],LW]],null);
    grille([[-.42,.40],[.42,.40],[.34,.47],[.27,.56],[.34,.68],[.5,.80],[-.5,.80],[-.34,.68],[-.27,.56],[-.34,.47]],.4,.8,4,true);
    bx('black',.04,.1,.26,fxs(.40)-.012,.36,.55);bx('black',.04,.1,.26,fxs(.40)-.012,.36,-.55);
    Et=tw(.86)-.03;
    lampUnit({strip:[[.42,.862],[Et-.015,.862],[Et-.015,.77]],w:.045},true,'red',[['led',[[.42,.862],[Et-.015,.862],[Et-.015,.775]],LW]],[Et-.06,.84]);
    lampUnit({strip:line([0,.862],[.43,.862],1),w:.02},true,'red',[['led',line([0,.862],[.42,.862],3),LW*.8]],null);
    bx('black',.05,.16,(tw(.4)-BT-.02)*2,rxs(.4)+.012,.40,0);break;
  case 6:   // P92：圓形大燈（燈裡 4 點 LED）；車尾整條細紅燈條；下保桿三個進氣口
    var lo0={},lk2;for(lk2 in LO){lo0[lk2]=LO[lk2];LO[lk2]*=2.4;}   // 圓燈座落在前葉子板的彎面上，各層拉開一點才不會互相穿插
    lampUnit(circ(.64,.665,.108,hi?22:16),false,'black',
      [['bowl',.64,.665,.088],['poly','black',circ(.64,.665,.072,hi?20:14),LO.refl*1.08],['proj',.64,.665,.034],
       ['poly','head',circ(.64+.042,.665+.042,.0135,8),LO.led],['poly','head',circ(.64-.042,.665+.042,.0135,8),LO.led],
       ['poly','head',circ(.64+.042,.665-.042,.0135,8),LO.led],['poly','head',circ(.64-.042,.665-.042,.0135,8),LO.led]],[.64,.665]);
    for(lk2 in lo0)LO[lk2]=lo0[lk2];
    plate('black',pS(rr(0,.385,.2,.49,.04)),LO.hous+.001,false);plate('black',pS(rr(.40,.385,.76,.49,.04)),LO.hous+.001,false);
    Et=tw(.885)-.06;
    for(lk2 in LO)LO[lk2]*=2.4;   // 燈條墊高一點，看起來有厚度
    lampUnit({strip:line([0,.885],[Et-.03,.885],1),w:.07},true,'red',[['led',line([0,.885],[Et-.045,.885],4),LW*1.5]],[Et-.1,.885]);
    for(lk2 in lo0)LO[lk2]=lo0[lk2];
    break;
  case 7:   // R36：迴力鏢形大燈＋大開口水箱罩；車尾 4 顆圓尾燈（招牌）
    E=hw(.78)-.035;
    lampUnit([[.46,.84],[E,.89],[E,.70],[.54,.68]],false,'black',
      [['poly','chrome',[[.50,.80],[E-.03,.845],[E-.03,.725],[.58,.70]]],['proj',.70,.765,.034],['proj',E-.10,.79,.03],
       ['led',[[E-.025,.875],[.60,.80],[E-.05,.715]],LW*1.1]],[.74,.78]);
    grille([[-.46,.66],[.46,.66],[.38,.40],[-.38,.40]],.40,.66,0,true);
    [.34,.58].forEach(function(z){lampUnit(circ(z,.855,.092,hi?20:12),true,'red',
      [['poly','black',circ(z,.855,.074,hi?18:12),LO.refl],['ring','tail',z,.855,.034,.056,LO.core],['poly','black',circ(z,.855,.02,8),LO.led],['ring','chrome',z,.855,.074,.092,LO.lens-.001]],[z,.855]);});
    break;
  case 8:   // V12S：Y 字日行燈＋六角元素；車尾 Y 字尾燈；前下大進氣口
    E=hw(.64)-.04;
    lampUnit([[.44,.675],[E,.725],[E-.01,.585],[.50,.565]],false,'black',
      [['poly','chrome',[[.47,.655],[E-.04,.70],[E-.045,.61],[.52,.595]]],
       ['led',[[E-.02,.705],[.72,.645]],LW*1.7],['led',[[E-.025,.60],[.72,.645]],LW*1.7],['led',[[.72,.645],[.50,.63]],LW*1.7],
       ['ring','chrome',.62,.598,.012,.026,LO.ring,6]],[.66,.65]);
    plate('black',pS([[.26,.35],[.80,.46],[.78,.35]]),LO.hous+.001,false);plate('black',pS(rr(0,.345,.2,.40,.02)),LO.hous+.001,false);
    Et=tw(.80)-.13;
    lampUnit([[.36,.90],[Et,.93],[Et,.64],[.46,.69]],true,'red',
      [['led',[[Et-.03,.905],[.74,.785]],LW*2.4],['led',[[Et-.03,.665],[.74,.785]],LW*2.4],['led',[[.74,.785],[.40,.785]],LW*2.4]],[Et-.12,.785]);
    break;
  case 9:   // RD28：前面整條細長白燈條＋四角隱藏小燈；車尾整條紅燈條
    E=hw(.5)-.025;
    lampUnit({strip:line([0,.47],[E,.47],1),w:.06},false,'black',[['led',line([0,.47],[E-.01,.47],5),LW*1.8]],null);
    lampUnit([[E-.16,.60],[E-.005,.60],[E-.005,.555],[E-.16,.555]],false,'black',[['led',[[E-.03,.578],[E-.14,.578]],LW*.9]],null);
    plate('black',pS(rr(0,.33,.72,.40,.01,1)),LO.hous+.001,false);
    Et=tw(.80)-.07;
    lampUnit({strip:line([0,.80],[Et-.02,.80],1),w:.085},true,'red',[['led',line([0,.80],[Et-.03,.80],5),LW*2.2]],[Et-.1,.80]);
    break;}
  // ---- v8 細節（中、高畫質）：腰線、側裙、前後保險桿立體化、擾流／霧燈、雙出排氣、第三煞車燈、鯊魚鰭天線 ----
  if(md){
    var cyl=function(r1,r2,h,n,open){var g=new THREE.CylinderGeometry(r1,r2,h,n,1,!!open);g.rotateZ(Math.PI/2);return g;};   // 軸向 x
    // 腰線（車身色的折線，頂面接光）— v14 高級車沒有
    if(!nw){
    var yA=2*R+AGAP+T.flare+.06,yc=yA+(belt-yA)*.5,cx0=T.wr-.05,cx1=T.wf+.2,slp=(ti===0||ti===1||ti===5)?.045:0,nS=5;
    var topAt=function(x){var ty=-9;for(var j=0;j<poly.length;j++){var a1=poly[j],b1=poly[(j+1)%poly.length];if((a1[0]-x)*(b1[0]-x)<=0&&a1[0]!==b1[0]){var yy=a1[1]+(b1[1]-a1[1])*(x-a1[0])/(b1[0]-a1[0]);if(yy>ty)ty=yy;}}return ty;};
    while(cx1>T.wf-.3&&topAt(cx1)-.06<yc)cx1-=.04;while(cx0<T.wr+.3&&topAt(cx0)-.06<yc+slp)cx0+=.04;
    both(function(s){for(var k=0;k<nS;k++){var xa=cx0+(cx1-cx0)*k/nS,xb2=cx0+(cx1-cx0)*(k+1)/nS,ya=yc+slp*(cx1-xa)/(cx1-cx0),yb=yc+slp*(cx1-xb2)/(cx1-cx0),xm=(xa+xb2)/2,ym=(ya+yb)/2;
      var g=new THREE.BoxGeometry(Math.hypot(xb2-xa,yb-ya)+.004,.014,.014);add('body',g,xm,ym,s*(halfW(xm,ym)+.003),s*.35,0,Math.atan2(yb-ya,xb2-xa));}});
    }
    // 側裙下唇
    both(function(s){bx('black',sx1-sx0,.03,.045,(sx0+sx1)/2,cl+.018,s*(sideZ(cl+.06)+.008));
      if(ti===2||ti===5)bx('trim',(sx1-sx0)*.92,.02,.012,(sx0+sx1)/2,cl+.15,s*(sideZ(cl+.15)+.004));});
    // 前下巴：擾流唇（XR60 用銀色護板）
    if(nw){}else if(ti===2){bx('trim',.09,.035,(fwb-BT)*1.3,fxl+.0,cl+.05,0);bx('black',.1,.02,(fwb-BT)*2-.06,fxl-.03,cl+.022,0);}
    else bx('black',.1,.022,(fwb-BT)*2-.06,fxl-.02,cl+.03,0);
    // 前角導風口
    if(ti===3||ti===0)both(function(s){var yv=cl+(ti===0?.2:.3),fv=fxs(yv);bx('black',.03,.11,.15,fv-.006,yv,s*(halfW(fv,yv)-.15));bx('black',.012,.008,.13,fv+.01,yv,s*(halfW(fv,yv)-.15));});
    // 霧燈：黑框＋鍍鉻反射杯＋小燈泡
    if(ti!==1&&ti!==5&&!nw)both(function(s){var yf=cl+.12,ff=Math.max(fxs(yf),fxl+.013),zf=fwb-.2;
      add('black',cyl(.06,.066,.03,hi?14:10),ff,yf,s*zf);add('chrome',cyl(.045,.045,.012,hi?14:10),ff+.012,yf,s*zf);add('beam',cyl(.018,.018,.01,8),ff+.018,yf,s*zf);
      add('lens',cyl(.05,.05,.016,hi?14:10),ff+.016,yf,s*zf);});
    // 後擴散器＋導流鰭
    if(!nw){bx('black',.14,.03,(rwb-BT)*2-.14,rxl+.0,cl+.025,0);
    for(var kf=-2;kf<=2;kf++)bx('black',.11,.075,.014,rxl-.015,cl+.07,kf*.15);}
    // 雙出排氣（電動車 YP5 沒有）
    if(ti!==1&&!nw){var ez=ti===0?[-(rwb-.36),-(rwb-.36)+.1]:[-(rwb-.3),rwb-.3],ey=cl+.07;
      ez.forEach(function(z){add('chrome',cyl(.036,.04,.09,hi?14:10,true),rxl-.025,ey,z);add('black',cyl(.032,.032,.006,10),rxl-.045,ey,z);add('chrome',cyl(.045,.045,.006,hi?14:10),rxl+.015,ey,z);});}
    // 第三煞車燈：後窗上緣
    if(!nw)(function(){var dx=rt[0]-rb[0],dy=rt[1]-rb[1],L2=Math.hypot(dx,dy),ux=dx/L2,uy=dy/L2,nx=-uy,ny=ux;if(nx>0){nx=-nx;ny=-ny;}
      var px=rt[0]-ux*.1+nx*(BS2+.03),py=rt[1]-uy*.1+ny*(BS2+.03);if(ti===0){px=rt[0]-.13;py=rt[1]-.065;}
      bx('tail',.03,.022,ti===0?.34:.46,px,py,0,Math.atan2(dy,dx));bx('black',.034,.03,ti===0?.36:.48,px+.004,py,0,Math.atan2(dy,dx));})();
    // 鯊魚鰭天線
    if(!nw)(function(){var fx0=rt[0]+.32,ty=-9;for(var j=0;j<cpoly.length;j++){var a1=cpoly[j],b1=cpoly[(j+1)%cpoly.length];if((a1[0]-fx0)*(b1[0]-fx0)<=0&&a1[0]!==b1[0]){var yy=a1[1]+(b1[1]-a1[1])*(fx0-a1[0])/(b1[0]-a1[0]);if(yy>ty)ty=yy;}}
      var fs=new THREE.Shape([new THREE.Vector2(.09,0),new THREE.Vector2(-.08,0),new THREE.Vector2(-.085,.06),new THREE.Vector2(-.06,.068)]);
      var fg=new THREE.ExtrudeGeometry(fs,{depth:.04,bevelEnabled:false});fg.translate(0,0,-.02);add('black',fg,fx0,ty+BS2-.01,0);})();
  }
  // 尾翼
  if(ti===0)bx('body',.16,.035,Wc*.86,rt[0]-.05,rt[1]-.035,0,-.12);
  if(ti===1)bx('body',.16,.035,W*.7,rb[0]-.04,rb[1]-.0,0,-.12);
  if(ti===4)bx('body',.2,.035,Wc*.8,rt[0]-.04,rt[1]-.02,0,-.12);
  if(ti===5)bx('body',.2,.035,Wc*.8,rt[0]-.0,rt[1]-.04,0,-.2);
  // ---- v14 高級車細節（P92／R36／V12S／RD28）：尾翼、排氣、進氣口、擴散器、側面折線 ----
  var noz=[],aw=null;
  if(nw){
    var yb0=T.sh[0][1]+BS,cylx=function(r1,r2,h,n,open){var g=new THREE.CylinderGeometry(r1,r2,h,n,1,!!open);g.rotateZ(Math.PI/2);return g;},
      exZ=function(pts,span){var g=new THREE.ExtrudeGeometry(shp(pts),{depth:span,bevelEnabled:false});g.translate(0,0,-span/2);return g;},
      xr0=function(y){return rxs(y);},
      topOf=function(x){var ty=-9;for(var j=0;j<poly.length;j++){var a1=poly[j],b1=poly[(j+1)%poly.length];if((a1[0]-x)*(b1[0]-x)<=0&&a1[0]!==b1[0]){var yy=a1[1]+(b1[1]-a1[1])*(x-a1[0])/(b1[0]-a1[0]);if(yy>ty)ty=yy;}}return ty;},
      // 貼在車側的薄板（pts 為 (x,y)；每個頂點依車身側面傾斜補 z，才不會一邊陷進去一邊浮出來）
      sidePlate=function(key,pts,out){var g0=new THREE.ExtrudeGeometry(shp(pts),{depth:.03,bevelEnabled:false}),ym=0;pts.forEach(function(q){ym+=q[1];});ym/=pts.length;var xm0=0;pts.forEach(function(q){xm0+=q[0];});xm0/=pts.length;var z0=sideZ(ym,xm0)+(out||.004);
        g0=g0.index?g0.toNonIndexed():g0;
        both(function(sd){var g=g0.clone(),pp=g.attributes.position.array;for(var q=0;q<pp.length;q+=3){var zz=pp[q+2]+z0-.02+(sideZ(pp[q+1],pp[q])-sideZ(ym,xm0));pp[q+2]=sd>0?zz:-zz;}
          if(sd<0)for(var t=0;t<pp.length;t+=9)for(var c=0;c<3;c++){var tmp=pp[t+3+c];pp[t+3+c]=pp[t+6+c];pp[t+6+c]=tmp;}   // 鏡像後翻轉三角形繞向
          g.computeVertexNormals();add(key,g,0,0,0);});},
      // 前分流板、後擴散器（以車頭／車尾下緣 yb0 為準）
      splitter=function(w){bx('black',.13,.024,w*2,Ln/2-.02,yb0+.002,0);};
    splitter(hw(yb0+.05)-.08);
    var rwn=tw(yb0+.06)-.07;
    bx('black',.24,.022,rwn*2,-Ln/2+.12,yb0-.012,0);
    for(var kf=-3;kf<=3;kf++)bx('black',.22,.075,.013,-Ln/2+.12,yb0-.03,kf*(rwn-.06)/3);
    if(ti===6){
      // 鴨尾擾流＋後窗下方引擎蓋直條格柵
      bx('body',.2,.032,W*.80,-2.12,1.017,0,-.2);
      if(md)for(var gk=0;gk<9;gk++)bx('black',.17,.012,.02,-1.96,1.005,-.32+gk*.08);
      // 中央雙出橢圓排氣
      [-1,1].forEach(function(sz){var yx=.43,x0=xr0(yx),og=cylx(.05,.054,.1,hi?16:10,true);og.scale(1,.72,1.5);add('chrome',og,x0-.035,yx,sz*.15);
        var ig=cylx(.046,.046,.004,10);ig.scale(1,.72,1.5);add('black',ig,x0-.07,yx,sz*.15);});
    }
    if(ti===7){
      // 高支架大尾翼（z −2.02、y 1.27、弦長 .36）：兩支支架＋翼面＋兩側端板
      add('black',exZ([[.18,0],[.18,.014],[-.06,.034],[-.18,.024],[-.18,.004],[-.04,-.008]],1.6),-2.02,1.27,0,0,0,-.08);
      both(function(sd){bx('black',.42,.13,.016,-2.02,1.275,sd*.80,-.08);bx('black',.05,.25,.034,-2.0,1.16,sd*.5,0,0);bx('trim',.36,.008,.018,-2.02,1.34,sd*.80,-.08);});
      plate('black',pS(rr(0,.345,.66,.50,.03)),LO.hous+.001,true);   // 車尾下方黑色擴散器面板
      // 四出鈦色排氣
      [-.58,-.42,.42,.58].forEach(function(zz){var yx=yb0+.055,x0=xr0(yx);add('ti',cylx(.05,.054,.12,hi?16:10,true),x0-.045,yx,zz);add('black',cylx(.044,.044,.004,10),x0-.085,yx,zz);});
      // 前葉子板散熱孔（輪拱後方）
      if(md){sidePlate('black',[[.56,.70],[.94,.68],[.94,.80],[.56,.82]]);
        both(function(sd){for(var vk=0;vk<4;vk++)bx('mesh',.36,.007,.01,.75,.715+vk*.028,sd*(sideZ(.75,.75)+.012),.025);});}
    }
    if(ti===8){
      // 車側大進氣口（斜切三角塊＋斜格柵）
      sidePlate('black',[[-.28,.88],[-.88,.72],[-.92,.40],[-.28,.44]]);
      both(function(sd){bx('body',.66,.035,.07,-.6,.835,sd*(sideZ(.8,-.6)+.012),.245);});   // 進氣口上緣的凸唇，讓開口看起來凹進去
      if(md)both(function(sd){for(var ik=0;ik<4;ik++)bx('mesh',.5,.012,.012,-.58,.50+ik*.085,sd*(sideZ(.62,-.6)+.014),.245);});
      // 引擎蓋百葉（後引擎蓋）
      bx('black',.62,.01,.9,-1.72,1.003,0);
      for(var lk=0;lk<6;lk++)bx('mesh',.03,.014,.86,-1.46-.1*lk,1.012,0,-.3);
      // 前引擎蓋兩條導風凹槽
      if(md)both(function(sd){bx('black',.34,.006,.05,1.35,topOf(1.35)+BS+.002,sd*.36,-.2);});
      // 鴨尾小翹
      bx('body',.12,.028,W*.78,-2.1,1.0,0,-.16);
      // 中央高位六角雙出排氣
      plate('black',pS(rr(0,.455,.25,.645,.035)),LO.hous+.001,true);
      [-1,1].forEach(function(sz){var yx=.55,x0=xr0(yx);add('ti',cylx(.075,.08,.1,6,true),x0-.04,yx,sz*.125);add('black',cylx(.068,.068,.004,6),x0-.075,yx,sz*.125);});
    }
    if(ti===9){
      // V 字引擎蓋折線（引擎蓋表面兩條暗線，沿車頭中央往擋風玻璃兩側張開）
      both(function(sd){var N=7;for(var vk=0;vk<N;vk++){var t0=vk/N,t1=(vk+1)/N,xa=2.08-1.18*t0,xb3=2.08-1.18*t1,za=.62*t0,zb=.62*t1,ya=topOf(xa)+BS+.003,yb=topOf(xb3)+BS+.003,dx=xb3-xa,dz=zb-za,dy=yb-ya,L=Math.hypot(dx,dz,dy);
        add('black',new THREE.BoxGeometry(L+.004,.008,.03),(xa+xb3)/2,(ya+yb)/2,sd*(za+zb)/2,0,Math.atan2(sd*dz,dx)*-1,Math.atan2(dy,Math.hypot(dx,dz)));}});
      // 車側切面折線
      both(function(sd){var pl=[[-1.9,.70],[1.6,.62],[1.95,.545]];for(var q=0;q<pl.length-1;q++){var a1=pl[q],b1=pl[q+1],xm=(a1[0]+b1[0])/2,ym=(a1[1]+b1[1])/2;
        bx('trim',Math.hypot(b1[0]-a1[0],b1[1]-a1[1])+.004,.012,.012,xm,ym,sd*(halfW(xm,ym)+.004),0,0,Math.atan2(b1[1]-a1[1],b1[0]-a1[0]));}});
      // 尾部 4 個橫排圓形推進器噴口（沒有排氣管）
      plate('black',pS(rr(0,.35,.70,.51,.02,1)),LO.hous+.001,true);
      [-.48,-.16,.16,.48].forEach(function(zz){var yx=.43,x0=xr0(yx);add('mesh',cylx(.074,.084,.1,hi?18:12,true),x0-.04,yx,zz);add('black',cylx(.068,.068,.004,12),x0-.015,yx,zz);
        add('ti',cylx(.046,.046,.006,12),x0-.022,yx,zz);add('black',cylx(.03,.03,.008,10),x0-.03,yx,zz);noz.push([x0-.1,yx,zz]);});
      // 主動尾翼：單支柱＋翼面，原點在車尾上蓋（x −1.95、y .975）；高度由 userData.wh（0 收平～1 升起）決定
      aw={x:-1.95,y0:.975,blade:exZ([[.23,0],[.23,.014],[-.05,.034],[-.23,.022],[-.23,.0],[-.06,-.01]],1.74),stem:(function(){var g=new THREE.BoxGeometry(.07,1,.11);g.translate(0,.5,0);return g;})()};
    }
  }
  // ---- 輪胎：每種車只建一組輪子幾何（依材質合併），再複製成 4 顆可轉動／轉向的輪子 ----
  var wp=low?wheelParts(R,T.ww,T.sp,low):wheelPartsHQ(R,T.ww,T.sp,hi,ti),wz=W/2-.03-T.ww/2,wzF=wz+(nw?T.bF*.85:0),wzR=wz+(nw?T.bR*.85:0);
  var WH={tire:low?mergeG([[wp.tire,null],[wp.barrel,null],[wp.disc,null]]):wp.tire,rim:wp.rim,calR:low?null:wp.calR,calL:low?null:wp.calL,R:R,hq:!low,
    pos:[[T.wf,1],[T.wf,-1],[T.wr,1],[T.wr,-1]].map(function(w){return [w[0],R,w[1]*(w[0]>0?wzF:wzR),w[1]];})};
  var G={p:{},Ln:Ln,W:W,hg:hg,tg:tg,wh:WH,noz:noz,aw:aw};
  for(var k in P)if(P[k].length)G.p[k]=mergeG(P[k]);
  return G;}
function makeCar(c,target,sil){   // sil＝true：黑色剪影（車庫裡還沒解鎖的車）
  var T=TYPES[c.type],lvl=save.quality==='low'?0:(save.quality==='mid'?1:2),low=lvl===0,key=c.type+'LMH'[lvl],G=CG[key]||(CG[key]=buildCarGeo(c.type,lvl)),g=new THREE.Group();
  var rcol=(c.type===0)?0x101114:c.color;
  // v8 烤漆：高＝清漆層（clearcoat）＋金屬粒子感；中＝調過的標準材質；低＝跟 v7.1 一樣
  var T0m=TYPES[c.type],bc=new THREE.Color(c.color),lum=.3*bc.r+.59*bc.g+.11*bc.b,met=T0m.met!==undefined?T0m.met:(lum>.7?.12:(lum<.12?.5:.42));
  var bodyM=lvl===2?new THREE.MeshPhysicalMaterial({color:C(c.color),roughness:T0m.rgh||(lum<.12?.3:.36),metalness:met,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:1.25}):
    lvl===1?new THREE.MeshStandardMaterial({color:C(c.color),roughness:.24,metalness:met,envMapIntensity:1.2}):
    new THREE.MeshStandardMaterial({color:C(c.color),roughness:.3,metalness:.35});
  var M={body:bodyM,
    glass:T.gl?new THREE.MeshStandardMaterial({color:C(0xa8741c),emissive:C(0x3a2a12),roughness:.06,metalness:1,envMapIntensity:low?1.4:2.2}):   // v14.2e RD28 鍍金膜鏡面（老師選 A）：拿掉亮金自發光（以前整片芥末黃），金色靠反光，晚上古銅金
    (low?new THREE.MeshStandardMaterial({color:C(0x10161e),roughness:.08,metalness:.7}):new THREE.MeshStandardMaterial({color:C(0x0a0d12),roughness:.03,metalness:.25,envMapIntensity:2.2})),
    black:new THREE.MeshStandardMaterial({color:C(0x121316),roughness:low?.55:.45,metalness:.1}),
    trim:new THREE.MeshStandardMaterial({color:C(c.trim),roughness:.35,metalness:.5}),
    tire:low?new THREE.MeshLambertMaterial({color:C(0x0d0d0e),side:THREE.DoubleSide}):new THREE.MeshLambertMaterial({color:0xffffff,map:getTireTex(),side:THREE.DoubleSide}),
    rim:new THREE.MeshStandardMaterial({color:C(T.rim),roughness:.25,metalness:.9,side:low?THREE.FrontSide:THREE.DoubleSide}),
    cal:low?new THREE.MeshStandardMaterial({color:C(T.cal),roughness:.4,metalness:.4}):new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.38,metalness:.55,side:THREE.DoubleSide}),
    head:new THREE.MeshBasicMaterial({color:new THREE.Color(3.2,3,2.4)}),
    beam:new THREE.MeshBasicMaterial({color:new THREE.Color(.05,.055,.06)}),   // v14r3：主燈（投射燈）白天是深色玻璃，夜晚才亮
    tail:new THREE.MeshBasicMaterial({color:new THREE.Color(1.7,.06,.05)}),
    chrome:new THREE.MeshStandardMaterial({color:C(0xd2d6dc),roughness:.2,metalness:1}),
    mesh:new THREE.MeshStandardMaterial({color:C(0x5a5e66),roughness:.32,metalness:.75,envMapIntensity:1.4}),
    ti:new THREE.MeshStandardMaterial({color:C(0xb7a07a),roughness:.28,metalness:.95,envMapIntensity:1.5}),
    red:new THREE.MeshStandardMaterial({color:C(0x5a0508),emissive:C(0x1a0000),roughness:.14,metalness:.15,envMapIntensity:1.6}),
    lens:new THREE.MeshStandardMaterial({color:0x000000,roughness:.035,metalness:0,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,envMapIntensity:2.4})};   // v8L：燈罩只加反光（加法混合），不會把燈蓋暗
  var sm=null,silTail=null,silHead=null;
  if(sil){sm=new THREE.MeshLambertMaterial({color:0x000000});for(var mk in M)M[mk]=sm;silTail=new THREE.MeshBasicMaterial({color:0x000000});silHead=new THREE.MeshBasicMaterial({color:0x000000});M.tail=silTail;M.head=silHead;M.beam=silHead;}   // v14：剪影＝全部換成同一個黑色、不反光的材質
  M.roof=sil?sm:c.type===0?new THREE.MeshStandardMaterial({color:C(0x111216),roughness:low?.3:.18,metalness:.3,envMapIntensity:low?1:1.3}):M.body;
  var cast={body:1,roof:1,glass:1,black:1,tire:1};
  // 結構：g（放在路面）→ body（懸吊的俯仰／側傾）＋ 4 顆輪子（貼地）
  var piv=T.R+.12,body=new THREE.Group(),bin=new THREE.Group();body.position.y=piv;bin.position.y=-piv;body.add(bin);g.add(body);
  for(var k in G.p){var m=new THREE.Mesh(G.p[k],M[k]);m.castShadow=!!cast[k];bin.add(m);}
  // v14 RD28 主動尾翼：獨立群組放進 userData.wing，每幀由 carPose 依過彎／煞車調整高度
  var wingO=null;
  if(G.aw){var wgp=new THREE.Group(),wst=new THREE.Mesh(G.aw.stem,M.black),wbl=new THREE.Mesh(G.aw.blade,M.black);wst.castShadow=true;wbl.castShadow=true;wgp.position.set(G.aw.x,G.aw.y0,0);wgp.add(wst);wgp.add(wbl);bin.add(wgp);wingO={g:wgp,stem:wst,blade:wbl,y0:G.aw.y0};}
  var WH=G.wh,wheels=[];
  WH.pos.forEach(function(w){var s=w[3],wg=new THREE.Group(),mg=new THREE.Group(),sp=new THREE.Group();
    wg.position.set(w[0],w[1],w[2]);mg.rotation.y=s>0?0:Math.PI;wg.add(mg);mg.add(sp);
    var ti=new THREE.Mesh(WH.tire,M.tire);ti.castShadow=true;sp.add(ti);sp.add(new THREE.Mesh(WH.rim,M.rim));
    var cg=s>0?WH.calR:WH.calL;if(cg)mg.add(new THREE.Mesh(cg,M.cal));   // 卡鉗不跟著轉
    g.add(wg);wheels.push({g:wg,sp:sp,s:s,front:w[0]>0});});
  var Ln=G.Ln,W=G.W,hg=[],tg=[];
  G.hg.forEach(function(p){[-1,1].forEach(function(sd){var a=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xfff0c0,transparent:true,opacity:.85,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));a.position.set(p[0],p[1],sd*p[2]);a.scale.set(.9,.9,1);bin.add(a);hg.push(a);});});
  G.tg.forEach(function(p){[-1,1].forEach(function(sd){var b=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xff2418,transparent:true,opacity:.7,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));b.position.set(p[0],p[1],sd*p[2]);b.scale.set(.34,.34,1);bin.add(b);tg.push(b);});});
  var sh=new THREE.Mesh(new THREE.PlaneGeometry(Ln+1.1,W+.9),new THREE.MeshBasicMaterial({map:glowTex,color:0,transparent:true,opacity:.75,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.04;g.add(sh);
  g.rotation.order='YZX';body.rotation.order='YZX';g.userData={tail:M.tail,head:M.head,beam:sil?null:M.beam,tk:1.7,len:Ln,hg:hg,tg:tg,body:body,bin:bin,piv:piv,wheels:wheels,R:WH.R,bl:0,wing:wingO,wh:0,noz:G.noz&&G.noz.length?G.noz:null};
  if(sil){hg.concat(tg).forEach(function(q){q.visible=false;});}
  if(wingO)wingSet(g);
  if(g.userData.noz&&!jets.length)jetInit();
  (target||scene).add(g);carGlow(g);if(sil){g.userData.hg.concat(g.userData.tg).forEach(function(q){q.visible=false;q.material.opacity=0;});}return g;}
// 夜晚：頭燈／尾燈材質更亮、光暈更大（白天維持 v7.1 亮度）
function carGlow(g){if(!g)return;var u=g.userData;u.hg.forEach(function(s){s.visible=night;s.scale.set(night?1.1:.9,night?1.1:.9,1);});u.tg.forEach(function(s){s.visible=night;});
  if(u.head)u.head.color.setRGB(night?4.4:3.2,night?4.15:3,night?3.3:2.4);if(u.beam)u.beam.color.setRGB(night?4.4:.05,night?4.15:.055,night?3.3:.06);u.tk=night?2.4:1.25;if(u.tail)u.tail.color.setRGB(u.tk,u.tk*.02,u.tk*.018);}
var pCar=null,rCar=null;
function place(mesh,o,yaw,slope,roll){mesh.position.set(o.x,o.y,o.z);mesh.rotation.y=-yaw;mesh.rotation.z=slope;mesh.rotation.x=roll||0;}
// 視覺懸吊（只影響畫面）：車身俯仰／側傾／下沉，輪子滾動距離與前輪轉向角
// v11a：對手前輪角度（甩尾時反打）
function rivWA(Q){var w=clamp(Q.dv*.05,-.3,.3)+clamp(samp(T,Q.s)*6,-.3,.3),k=clamp(Math.abs(Q.slip)/.25,0,1);return w*(1-k)+clamp(-Q.slip*1.1,-.5,.5)*k;}
// v14 RD28 主動尾翼：u.wh（0 收平～1 升起）。平常貼著車尾（y .975），過彎（轉向角或甩尾角大）或煞車時升起到 y 1.12，指數平滑
function wingSet(g){var u=g.userData,w=u.wing,h=u.wh;if(!w)return;var hh=.145*h;w.blade.position.y=.012+hh;w.blade.rotation.z=-.02-.24*h;
  w.stem.scale.y=Math.max(.001,hh+.012);w.stem.visible=h>.04;}
function wingStep(g,sus,steerA){var u=g.userData,now=performance.now(),dt=u.wt?Math.min(.1,Math.max(0,(now-u.wt)/1000)):0;u.wt=now;
  var v=sus&&sus.v!==undefined?sus.v:0;if(u.pv===undefined)u.pv=v;var dec=dt>0?(u.pv-v)/dt:0;u.pv=v;
  var cor=Math.max(Math.abs(steerA||0)/.1,Math.abs((sus&&sus.slip)||0)/.1),brk=(u.bl>.35||dec>4)?1:0,tg=Math.min(1,Math.max(cor,brk));
  u.wh+=(tg-u.wh)*(1-Math.exp(-dt*7));wingSet(g);}
// v14 RD28 推進器白氣（只有視覺）：起步（車速 <15 m/s）或出彎全油門（彎中記憶 1.2 秒、現在已出彎、車速上升），4 個噴口噴白色霧氣
var jets=[],jetI=0;
function jetInit(){for(var i=0;i<110;i++){var q=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xffffff,transparent:true,opacity:0,depthWrite:false}));q.userData={life:0,max:.5,vx:0,vy:0,vz:0};q.visible=false;scene.add(q);jets.push(q);}}
function jetStep(g,P,steerA,thr,dt,yaw){var u=g.userData;if(!u.noz||!jets.length||dt<=0)return;
  var v=P.v||0,dv=u.jv===undefined?0:(v-u.jv)/dt;u.jv=v;
  var cor=Math.max(Math.abs(steerA||0)/.1,Math.abs(P.slip||0)/.1);u.cn=Math.max((u.cn||0)-dt/1.2,cor>.5?1:0);
  var on=thr===null?dv>.6:thr,go=on&&(v<15||(u.cn>.02&&cor<.3&&dv>.4));
  u.jt=(u.jt||0)-dt;if(!go||u.jt>0)return;var nb=Math.min(4,Math.max(1,Math.floor(dt/.045)));u.jt=.045;   // 畫面很慢時一次補噴幾批，沿車尾軌跡往後排
  var hx=Math.cos(yaw),hz=Math.sin(yaw);g.updateMatrixWorld(true);
  for(var b=0;b<nb;b++)for(var i=0;i<u.noz.length;i++){var n=u.noz[i];jv3.set(n[0],n[1],n[2]);u.bin.localToWorld(jv3);
    var q=jets[jetI++%jets.length],U=q.userData;q.position.set(jv3.x-hx*v*.045*b,jv3.y,jv3.z-hz*v*.045*b);U.life=U.max=.6+Math.random()*.25;U.vx=-hx*(3+v*.12)+(Math.random()-.5)*.8;U.vz=-hz*(3+v*.12)+(Math.random()-.5)*.8;U.vy=.5+Math.random()*.7;
    q.material.color.setHex(night?0xb8c4dc:0xffffff);q.scale.set(.45,.45,1);q.material.opacity=.8;q.visible=true;}}
var jv3=new THREE.Vector3();
function jetUpd(dt){for(var i=0;i<jets.length;i++){var q=jets[i],U=q.userData;if(U.life>0){U.life-=dt;var l=Math.max(0,U.life/U.max),k=Math.exp(-dt*1.6);U.vx*=k;U.vz*=k;
  q.position.x+=U.vx*dt;q.position.y+=U.vy*dt;q.position.z+=U.vz*dt;var sc=.45+(1-l)*2.0;q.scale.set(sc,sc,1);q.material.opacity=.8*l*Math.min(1,(1-l)*8+.4);if(U.life<=0)q.visible=false;}}}
function carPose(g,sus,dist,steerA){var u=g.userData,b=u.body;if(!b)return;
  if(u.wing)wingStep(g,sus,steerA);
  b.rotation.z=sus?sus.p:0;b.rotation.x=sus?sus.r:0;b.position.y=u.piv+(sus?sus.y:0);
  for(var i=0;i<u.wheels.length;i++){var w=u.wheels[i];w.sp.rotation.z=-w.s*dist/u.R;w.g.rotation.y=w.front?-steerA:0;}}


