/* ---------- 賽道（v9：改成可切換的賽道資料） ---------- */
function samp(arr,s){var f=clamp(s/DS,0,N-1.001),i=f|0;f-=i;return arr[i]*(1-f)+arr[i+1]*f;}
function clamp(v,a,b){return v<a?a:v>b?b:v}
function hash(n){var x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x);}
// 陽金公路（v8 原樣：路段 [長度m, 轉角度(右為正), 標記]）
function mkYJ(){
  var SEGS=[[160,0,'小油坑'],[90,35],[90,-35],[60,0],[110,50],[70,0],[110,-50],[120,0],
   [88,180],[140,0],[70,-40],[70,40],[60,0],[88,-180],
   [180,0,'馬槽橋'],[100,60],[100,-60],[80,0],[82,180],[120,0],[82,-180],[120,0],[82,180],
   [100,0],[120,-70,'八煙'],[120,50],[100,-60],[150,0],[120,-60],[120,50],[140,-30],
   [300,0,'金山']];
  var L=0,marks=[];SEGS.forEach(function(s){if(s[2])marks.push({s:L,name:s[2]});L+=s[0];});
  // 坡度：最後 300m 由 7% 平順過渡到 3%（約 80m 漸變，總落差不變）
  function slopeAt(s){var u=(s-(L-300-40))/80;u=u<0?0:u>1?1:u;u=u*u*(3-2*u);return .07+(.03-.07)*u;}
  var N=Math.floor(L/DS)+1,T=new Float32Array(N),TH=new Float32Array(N),PX=new Float32Array(N),PZ=new Float32Array(N),PY=new Float32Array(N);
  (function(){
    var i=0,acc=0;
    SEGS.forEach(function(s){var end=acc+s[0],c=s[1]*Math.PI/180/s[0];for(;i<N&&i*DS<end;i++)T[i]=c;acc=end;});
    for(var pass=0;pass<2;pass++){var t2=new Float32Array(N);for(i=0;i<N;i++){var sum=0,n=0;for(var j=-7;j<=7;j++){var q=i+j;if(q>=0&&q<N){sum+=T[q];n++;}}t2[i]=sum/n;}T=t2;}
    var x=0,z=0,y=0,th=0;
    for(i=0;i<N;i++){TH[i]=th;PX[i]=x;PZ[i]=z;PY[i]=y;
      var sl=slopeAt(i*DS+DS/2);
      x+=Math.cos(th)*DS;z+=Math.sin(th)*DS;y-=sl*DS;th+=T[i]*DS;}
  })();
  var t={id:'yj',name:'陽金公路',L:L,N:N,T:T,TH:TH,PX:PX,PZ:PZ,PY:PY,marks:marks,slope:slopeAt};
  t.BR0=marks[1].s+20;t.BR1=marks[1].s+160;t.FIN=L-60;t.SEA_S=marks[3].s;
  t.zoneOf=function(s){return s<marks[1].s-560?0:s<marks[2].s?1:s<t.SEA_S?2:3;};
  t.onBridge=function(s){return s>t.BR0&&s<t.BR1;};
  t.groundY=function(i,lat){
    var s=i*DS,al=Math.abs(lat),side=lat<0?-1:1,o=Math.max(0,al-6);
    if(t.onBridge(s))return PY[i]-(o>0?34:0);
    var up=-Math.cos(TH[i])*side,k=0.6*up;if(s>t.SEA_S)k*=0.25;
    return PY[i]+k*o+(hash(i*3.1+Math.round(al)*17.3)-.5)*o*0.22;};
  return t;}
// 仰德大道：真實路線（OpenStreetMap 路線＋單車 GPX 高度），水平等比縮 0.8 → 約 7.2 km、平均坡度約 6%
//@include assets/route-yd.js
function b64i16(s){var b=atob(s),n=b.length>>1,o=new Int16Array(n);for(var i=0;i<n;i++){var u=b.charCodeAt(2*i)|(b.charCodeAt(2*i+1)<<8);o[i]=u>=32768?u-65536:u;}return o;}
function smoothstep(a,b,x){var u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u);}
function vnoise(x,z,seed){var xi=Math.floor(x),zi=Math.floor(z),xf=x-xi,zf=z-zi;xf=xf*xf*(3-2*xf);zf=zf*zf*(3-2*zf);
  function h(a,b){return hash(a*57.13+b*311.7+seed*13.7);}
  var a=h(xi,zi),b=h(xi+1,zi),c=h(xi,zi+1),d=h(xi+1,zi+1);return (a+(b-a)*xf)+((c+(d-c)*xf)-(a+(b-a)*xf))*zf;}
function mkYD(){
  var K=b64i16(YD.K),E=b64i16(YD.E10),N=K.length,i,j;
  var T=new Float32Array(N),TH=new Float32Array(N),PX=new Float32Array(N),PZ=new Float32Array(N),PY=new Float32Array(N),SL=new Float32Array(N);
  for(i=0;i<N;i++)T[i]=K[i]/1e5;
  var x=0,z=0,th=YD.TH0;
  for(i=0;i<N;i++){TH[i]=th;PX[i]=x;PZ[i]=z;var f=i*DS/10;j=Math.min(E.length-2,f|0);f=Math.min(1,f-j);PY[i]=(E[j]*(1-f)+E[j+1]*f)/10;
    x+=Math.cos(th)*DS;z+=Math.sin(th)*DS;th+=T[i]*DS;}
  for(i=0;i<N;i++){var a=Math.max(0,i-3),b=Math.min(N-1,i+3);SL[i]=(PY[a]-PY[b])/((b-a)*DS);}
  var L=(N-1)*DS;
  function slopeAt(s){var f=clamp(s/DS,0,N-1.001),k=f|0;f-=k;return SL[k]*(1-f)+SL[k+1]*f;}
  var marks=[{s:0,name:'陽明山'},{s:366,name:'前山公園',np:1},{s:1828,name:'菁山路口',np:1},{s:1958,name:'文化大學'},{s:4228,name:'永公路口',np:1},{s:4474,name:'嶺頭'},{s:6650,name:'華興中學'}];
  var t={id:'yd',name:'仰德大道',L:L,N:N,T:T,TH:TH,PX:PX,PZ:PZ,PY:PY,marks:marks,slope:slopeAt,BR0:-1,BR1:-1,FIN:L-60,SEA_S:L+1e4};
  t.zoneOf=function(s){return s<1700?0:s<2700?1:s<5800?2:s<6600?3:4;};
  t.onBridge=function(){return false;};
  t.far={t101:[1476.9,10484.3],shamao:[-995.9,682.4],datun:[-1906.3,-2060.1],guanyin:[-9704.1,1396.6],wuzhi:[3574.9,4195.3],nangang:[3532.9,11006.7],yuanshan:[-1884.3,6449.7],guandi:[-1206.7,5193.7],summit:[189.9,-1334.2],basin:[-1304.2,8174.8]};
  // ---- 區域地形高度場（25 m 格點）：大趨勢平面＋山頭＋雜訊，並限制「離路越近越不能高過路面」 ----
  var x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(i=0;i<N;i++){x0=Math.min(x0,PX[i]);x1=Math.max(x1,PX[i]);z0=Math.min(z0,PZ[i]);z1=Math.max(z1,PZ[i]);}
  x0-=1400;x1+=1400;z0-=1600;z1+=1100;var G=30,nx=Math.ceil((x1-x0)/G)+1,nz=Math.ceil((z1-z0)/G)+1,H=new Float32Array(nx*nz),Dm=new Float32Array(nx*nz);
  // 趨勢平面（最小平方法：y = a + b x + c z）
  var S0=0,Sx=0,Sz=0,Sxx=0,Sxz=0,Szz=0,Sy=0,Sxy=0,Szy=0;
  for(i=0;i<N;i+=5){var X=PX[i],Z=PZ[i],Y=PY[i];S0++;Sx+=X;Sz+=Z;Sxx+=X*X;Sxz+=X*Z;Szz+=Z*Z;Sy+=Y;Sxy+=X*Y;Szy+=Z*Y;}
  var M=[[S0,Sx,Sz],[Sx,Sxx,Sxz],[Sz,Sxz,Szz]],V=[Sy,Sxy,Szy];
  function det3(m){return m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]);}
  var dM=det3(M),cf=[0,1,2].map(function(c){var m2=M.map(function(r,ri){return r.map(function(v,ci){return ci===c?V[ri]:v;});});return det3(m2)/dM;});
  // 南北向的大趨勢：依路面高度對 z 分段平均（北邊再往上爬、南邊很快降到盆地）
  var ZB=100,zmn=1e9,zmx=-1e9;for(i=0;i<N;i++){zmn=Math.min(zmn,PZ[i]);zmx=Math.max(zmx,PZ[i]);}
  var nb=Math.ceil((zmx-zmn)/ZB)+1,bs=new Float32Array(nb),bc=new Float32Array(nb);for(i=0;i<N;i++){var bi=Math.round((PZ[i]-zmn)/ZB);bs[bi]+=PY[i];bc[bi]++;}
  var lastv=PY[0];for(i=0;i<nb;i++){if(bc[i])lastv=bs[i]/bc[i];bs[i]=lastv;}
  function trendZ(z){if(z<zmn)return bs[0]+(zmn-z)*.14;if(z>zmx)return Math.max(5,bs[nb-1]-(z-zmx)*.12);var f=(z-zmn)/ZB,k=Math.min(nb-2,f|0);f=Math.min(1,f-k);return bs[k]*(1-f)+bs[k+1]*f;}
  var CS=100,hsh={};for(i=0;i<N;i+=4){var kk=Math.floor(PX[i]/CS)+','+Math.floor(PZ[i]/CS);(hsh[kk]||(hsh[kk]=[])).push(i);}
  var BUMPS=[[t.far.summit,1100,700],[t.far.shamao,600,300],[t.far.datun,1050,800]];
  for(var r=0;r<nz;r++)for(var c=0;c<nx;c++){var gx=x0+c*G,gz=z0+r*G;
    var tr=trendZ(gz);
    BUMPS.forEach(function(b){var dx=gx-b[0][0],dz=gz-b[0][1],w=Math.exp(-(dx*dx+dz*dz)/(2*b[2]*b[2]));tr+=Math.max(0,b[1]-tr)*w;});
    var nz2=vnoise(gx/620,gz/620,1)*70+vnoise(gx/240,gz/240,2)*30+vnoise(gx/90,gz/90,3)*9-55;
    var U=1e9,Lo=-1e9,dmin=1e9,cxi=Math.floor(gx/CS),czi=Math.floor(gz/CS);
    for(var a2=-4;a2<=4;a2++)for(var b2=-4;b2<=4;b2++){var arr=hsh[(cxi+a2)+','+(czi+b2)];if(!arr)continue;
      for(var q=0;q<arr.length;q++){var k3=arr[q],dx2=gx-PX[k3],dz2=gz-PZ[k3],d=Math.sqrt(dx2*dx2+dz2*dz2);if(d>380)continue;
        if(d<dmin)dmin=d;var e=Math.max(0,d-10);U=Math.min(U,PY[k3]-1.6+.42*e);Lo=Math.max(Lo,PY[k3]-2.5-.55*e);}}
    var h=tr+nz2*smoothstep(30,260,dmin)*smoothstep(5,80,tr);   // 盆地（趨勢≈5 m）保持平坦
    if(h<4)h=4;h=Math.max(h,Lo);h=Math.min(h,U);
    H[r*nx+c]=h;Dm[r*nx+c]=dmin;}
  // 路面底下的地形網格點一律壓低（三角形內插不會穿出路面／護欄）
  for(i=0;i<N;i++)for(var lt=-8;lt<=8.01;lt+=1.6){var qx=PX[i]-Math.sin(TH[i])*lt,qz=PZ[i]+Math.cos(TH[i])*lt,fx2=clamp((qx-x0)/G,0,nx-1.001),fz2=clamp((qz-z0)/G,0,nz-1.001),c2=fx2|0,r2=fz2|0,lim=PY[i]-.6;
    fx2-=c2;fz2-=r2;var vv=fx2>=fz2?[r2*nx+c2,r2*nx+c2+1,(r2+1)*nx+c2+1]:[r2*nx+c2,(r2+1)*nx+c2,(r2+1)*nx+c2+1];
    for(var q2=0;q2<3;q2++)if(H[vv[q2]]>lim)H[vv[q2]]=lim;}
  t.hf={x0:x0,z0:z0,G:G,nx:nx,nz:nz,H:H,D:Dm};
  function sampleH(px,pz){var fx=clamp((px-x0)/G,0,nx-1.001),fz=clamp((pz-z0)/G,0,nz-1.001),c=fx|0,r=fz|0;fx-=c;fz-=r;
    var a=H[r*nx+c],b=H[r*nx+c+1],cc=H[(r+1)*nx+c],d=H[(r+1)*nx+c+1];
    // 跟地形網格三角形一樣的內插（網格列反向建立 → 對角線為 (0,0)–(1,1)）
    if(fx>=fz)return a+(b-a)*fx+(d-b)*fz;return a+(cc-a)*fz+(d-cc)*fx;}
  t.sampleH=sampleH;
  t.groundY=function(i,lat){var al=Math.abs(lat);if(al<=HALF)return PY[i];
    if(al<=6.5)return PY[i]-.15*(al-HALF)/1.5;
    var px=PX[i]-Math.sin(TH[i])*lat,pz=PZ[i]+Math.cos(TH[i])*lat,h=sampleH(px,pz);
    if(al<13){var w=(al-6.5)/6.5;return (PY[i]-.15)*(1-w)+(h-.35)*w;}return h-.2;};
  return t;}
// 巴拉卡公路：路線離線設計（tools/route-bl 產生；地標位置照經緯度換算、彎道形狀為示意），格式同 YD；總長約 9.2 km、高度 820→110 m
//@include assets/route-bl.js
function mkBL(){var g=mkBLg(),r;while(!(r=g.next()).done);return r.value;}
// v13.3：巴拉卡賽道資料改成可分段計算（讀取畫面不卡）；同步版用上面 mkBL
function* mkBLg(){
  var K=b64i16(BL.K),E=b64i16(BL.E10),N=K.length,i,j;
  var T=new Float32Array(N),TH=new Float32Array(N),PX=new Float32Array(N),PZ=new Float32Array(N),PY=new Float32Array(N),SL=new Float32Array(N);
  for(i=0;i<N;i++)T[i]=K[i]/1e5;
  var x=0,z=0,th=BL.TH0;
  for(i=0;i<N;i++){TH[i]=th;PX[i]=x;PZ[i]=z;var f=i*DS/10;j=Math.min(E.length-2,f|0);f=Math.min(1,f-j);PY[i]=(E[j]*(1-f)+E[j+1]*f)/10;
    x+=Math.cos(th)*DS;z+=Math.sin(th)*DS;th+=T[i]*DS;}
  for(i=0;i<N;i++){var a=Math.max(0,i-3),b=Math.min(N-1,i+3);SL[i]=(PY[a]-PY[b])/((b-a)*DS);}
  var L=(N-1)*DS,M=BL.M,HP=BL.HP;
  function slopeAt(s){var f=clamp(s/DS,0,N-1.001),k=f|0;f-=k;return SL[k]*(1-f)+SL[k+1]*f;}
  var marks=[{s:0,name:'陽金公路口',np:1},{s:M.saddle,name:'百拉卡鞍部'},{s:M.erzi,name:'二子坪',np:1},{s:M.datun,name:'大屯自然公園'},{s:M.arch,name:'于右任牌坊',np:1},
    {s:HP[0][0]-60,name:'第一組髮夾彎',np:1},{s:M.h1end,name:'十八彎古道口'},{s:HP[4][0]-60,name:'第二組髮夾彎',np:1},{s:M.h2end+80,name:'北新莊'}];
  var t={id:'bl',name:'巴拉卡公路',L:L,N:N,T:T,TH:TH,PX:PX,PZ:PZ,PY:PY,marks:marks,slope:slopeAt,BR0:-1,BR1:-1,FIN:L-60,SEA_S:L+1e4};
  t.zoneOf=function(s){return s<M.arch?0:s<M.h1end?1:s<M.h2end?2:3;};
  t.onBridge=function(){return false;};
  t.far={};
  // ---- 區域地形高度場（30 m 格點）：以路面高度為錨的趨勢＋雜訊，並限制「離路越近越不能高過／低過路面」 ----
  var x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(i=0;i<N;i++){x0=Math.min(x0,PX[i]);x1=Math.max(x1,PX[i]);z0=Math.min(z0,PZ[i]);z1=Math.max(z1,PZ[i]);}
  x0-=1800;x1+=1800;z0-=1800;z1+=1800;var G=30,nx=Math.ceil((x1-x0)/G)+1,nz=Math.ceil((z1-z0)/G)+1,H=new Float32Array(nx*nz),Dm=new Float32Array(nx*nz);
  // 趨勢平面（最小平方法：y = a + b x + c z）
  var S0=0,Sx=0,Sz=0,Sxx=0,Sxz=0,Szz=0,Sy=0,Sxy=0,Szy=0;
  for(i=0;i<N;i+=5){var X=PX[i],Z=PZ[i],Y=PY[i];S0++;Sx+=X;Sz+=Z;Sxx+=X*X;Sxz+=X*Z;Szz+=Z*Z;Sy+=Y;Sxy+=X*Y;Szy+=Z*Y;}
  var Mx=[[S0,Sx,Sz],[Sx,Sxx,Sxz],[Sz,Sxz,Szz]],V=[Sy,Sxy,Szy];
  function det3(m){return m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]);}
  var dM=det3(Mx),cf=[0,1,2].map(function(c){var m2=Mx.map(function(r,ri){return r.map(function(v,ci){return ci===c?V[ri]:v;});});return det3(m2)/dM;});
  // 趨勢：附近路面高度（加上平面坡度外推）的距離反比加權平均；離路很遠時回到整體平面
  var CA=200,hsa={};for(i=0;i<N;i+=16){var ka=Math.floor(PX[i]/CA)+','+Math.floor(PZ[i]/CA);(hsa[ka]||(hsa[ka]=[])).push(i);}
  var W0=1/Math.pow(900*900+3600,2);
  function trendAt(gx,gz){var num=0,den=0,c0=Math.floor(gx/CA),c1=Math.floor(gz/CA);
    for(var a2=-4;a2<=4;a2++)for(var b2=-4;b2<=4;b2++){var arr=hsa[(c0+a2)+','+(c1+b2)];if(!arr)continue;
      for(var q=0;q<arr.length;q++){var k3=arr[q],dx=gx-PX[k3],dz=gz-PZ[k3],d2=dx*dx+dz*dz;if(d2>640000)continue;var w=1/((d2+3600)*(d2+3600));num+=w*(PY[k3]+cf[1]*dx+cf[2]*dz);den+=w;}}
    var pl=cf[0]+cf[1]*gx+cf[2]*gz;return (num+W0*pl)/(den+W0);}
  var CS=100,hsh={};for(i=0;i<N;i+=4){var kk=Math.floor(PX[i]/CS)+','+Math.floor(PZ[i]/CS);(hsh[kk]||(hsh[kk]=[])).push(i);}
  for(var r=0;r<nz;r++){if((r&3)===0)yield r/nz;for(var c=0;c<nx;c++){var gx=x0+c*G,gz=z0+r*G;
    var tr=trendAt(gx,gz);
    var nz2=vnoise(gx/620,gz/620,5)*70+vnoise(gx/240,gz/240,6)*30+vnoise(gx/90,gz/90,7)*9-55;
    var U=1e9,Lo=-1e9,dmin=1e9,cxi=Math.floor(gx/CS),czi=Math.floor(gz/CS);
    for(var a3=-4;a3<=4;a3++)for(var b3=-4;b3<=4;b3++){var arr2=hsh[(cxi+a3)+','+(czi+b3)];if(!arr2)continue;
      for(var q2=0;q2<arr2.length;q2++){var k4=arr2[q2],dx2=gx-PX[k4],dz2=gz-PZ[k4],d=Math.sqrt(dx2*dx2+dz2*dz2);if(d>380)continue;
        if(d<dmin)dmin=d;var e=Math.max(0,d-10);U=Math.min(U,PY[k4]-1.6+.5*e);Lo=Math.max(Lo,PY[k4]-2.5-.65*e);}}
    var h=tr+nz2*smoothstep(30,260,dmin)*smoothstep(5,80,tr);
    if(h<4)h=4;h=Math.max(h,Lo);h=Math.min(h,U);
    H[r*nx+c]=h;Dm[r*nx+c]=dmin;}}
  // 路面底下的地形網格點一律壓低（三角形內插不會穿出路面／護欄）
  for(i=0;i<N;i++)for(var lt=-8;lt<=8.01;lt+=1.6){var qx=PX[i]-Math.sin(TH[i])*lt,qz=PZ[i]+Math.cos(TH[i])*lt,fx2=clamp((qx-x0)/G,0,nx-1.001),fz2=clamp((qz-z0)/G,0,nz-1.001),c2=fx2|0,r2=fz2|0,lim=PY[i]-.6;
    fx2-=c2;fz2-=r2;var vv=fx2>=fz2?[r2*nx+c2,r2*nx+c2+1,(r2+1)*nx+c2+1]:[r2*nx+c2,(r2+1)*nx+c2,(r2+1)*nx+c2+1];
    for(var q3=0;q3<3;q3++)if(H[vv[q3]]>lim)H[vv[q3]]=lim;}
  t.hf={x0:x0,z0:z0,G:G,nx:nx,nz:nz,H:H,D:Dm};
  function sampleH(px,pz){var fx=clamp((px-x0)/G,0,nx-1.001),fz=clamp((pz-z0)/G,0,nz-1.001),c=fx|0,r=fz|0;fx-=c;fz-=r;
    var a=H[r*nx+c],b=H[r*nx+c+1],cc=H[(r+1)*nx+c],d=H[(r+1)*nx+c+1];
    if(fx>=fz)return a+(b-a)*fx+(d-b)*fz;return a+(cc-a)*fz+(d-cc)*fx;}
  t.sampleH=sampleH;
  t.groundY=function(i,lat){var al=Math.abs(lat);if(al<=HALF)return PY[i];
    if(al<=6.5)return PY[i]-.15*(al-HALF)/1.5;
    var px=PX[i]-Math.sin(TH[i])*lat,pz=PZ[i]+Math.cos(TH[i])*lat,h=sampleH(px,pz);
    if(al<13){var w=(al-6.5)/6.5;return (PY[i]-.15)*(1-w)+(h-.35)*w;}return h-.2;};
  return t;}
// v15 第四章 陽投公路（竹子湖→新北投）：路線資料由 tools/route-yt/export.py 產生（目前是示意路線，之後整份換成真實道路幾何即可）；總長約 7.73 km、高度 619→57 m（真實道路，hybrid.py）
//@include assets/route-yt.js
function runG(g){var r;while(!(r=g.next()).done);return r.value;}
function mkYT(){return runG(mkYTg());}
// v13.3：陽投公路賽道資料改成可分段計算（讀取畫面不卡）；同步版用上面 mkYT
// v17c：陽投／第五章 qj／第六章 zs 共用 mkRealG（真實道路資料 D＝{K,E10,TH0,M,HP[,W10]}）。o.marks(M)＝地名、o.hw(N)＝每點半寬、o.zone(M)＝zoneOf、o.basin(h,gx,gz,PX,PZ,N,XMN)＝遠處地形修正（可省略）
// 陽投的運算順序跟 v15c 的 mkYTg 完全一樣（輸出逐位不變）
function mkYTg(){return mkRealG(YT,'yt','陽投公路',{
  marks:function(M){return [{s:0,name:'竹子湖',np:1},{s:M.leiyin,name:'雷隱橋'},{s:M.fengwei,name:'風尾'},{s:M.shibafen,name:'十八份'},{s:M.sulfur,name:'硫磺谷'},{s:M.finish-60,name:'新北投'}];},
  // v15b：農路段（猴崁產業道路 0～2600 m）路寬 7 m（半寬 3.5），2600～2700 m 漸變回 10 m
  hw:function(N){var HW=new Float32Array(N),FARM_S=2600,FARM_E=2700,HW_F=3.5;for(var i=0;i<N;i++)HW[i]=HW_F+(HALF-HW_F)*smoothstep(FARM_S,FARM_E,i*DS);return HW;},farmS:2600,farmE:2700,
  zone:function(M){return function(s){return s<M.leiyin?0:s<M.shibafen?1:s<M.sulfur?2:3;};},
  basin:function(h,gx,gz,PX,PZ,N,XMN){return h-(h+45)*Math.max(smoothstep(PZ[N-1]-360,PZ[N-1]+740,gz),(1-smoothstep(XMN-1700,XMN+100,gx))*smoothstep(2400,3300,gz));}});}   // v15c：終點南邊、西南邊的地面往台北盆地一路降到 −45 m（燈海才看得到；只影響遠處地形，路旁 Lo／U 限制照舊）
// v17c：W10（半寬×100，每 10 m 一點）→ 每個取樣點的半寬
function hwW10(D){return function(N){var W=b64i16(D.W10),HW=new Float32Array(N);for(var i=0;i<N;i++){var f=i*DS/10,j=Math.min(W.length-2,f|0);f=Math.min(1,f-j);HW[i]=(W[j]*(1-f)+W[j+1]*f)/100;}return HW;};}
function* mkRealG(D,id,name,o){
  var K=b64i16(D.K),E=b64i16(D.E10),N=K.length,i,j;
  var T=new Float32Array(N),TH=new Float32Array(N),PX=new Float32Array(N),PZ=new Float32Array(N),PY=new Float32Array(N),SL=new Float32Array(N);
  for(i=0;i<N;i++)T[i]=K[i]/1e5;
  var x=0,z=0,th=D.TH0;
  for(i=0;i<N;i++){TH[i]=th;PX[i]=x;PZ[i]=z;var f=i*DS/10;j=Math.min(E.length-2,f|0);f=Math.min(1,f-j);PY[i]=(E[j]*(1-f)+E[j+1]*f)/10;
    x+=Math.cos(th)*DS;z+=Math.sin(th)*DS;th+=T[i]*DS;}
  for(i=0;i<N;i++){var a=Math.max(0,i-3),b=Math.min(N-1,i+3);SL[i]=(PY[a]-PY[b])/((b-a)*DS);}
  var L=(N-1)*DS,M=D.M,HP=D.HP;
  function slopeAt(s){var f=clamp(s/DS,0,N-1.001),k=f|0;f-=k;return SL[k]*(1-f)+SL[k+1]*f;}
  var marks=o.marks(M);
  var t={id:id,name:name,L:L,N:N,T:T,TH:TH,PX:PX,PZ:PZ,PY:PY,marks:marks,slope:slopeAt,BR0:-1,BR1:-1,FIN:L-60,SEA_S:L+1e4};
  // t.hw＝每個取樣點的半寬（yt／qj／zs 有；yj／yd／bl 沒有這個陣列 → 一律用常數 HALF／WALL／RAIL）
  var HW=o.hw(N);
  t.hw=HW;if(o.farmS!=null){t.farmS=o.farmS;t.farmE=o.farmE;}
  t.zoneOf=o.zone(M);
  t.onBridge=function(){return false;};
  t.far={};
  // ---- 區域地形高度場（30 m 格點）：以路面高度為錨的趨勢＋雜訊，並限制「離路越近越不能高過／低過路面」 ----
  var x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(i=0;i<N;i++){x0=Math.min(x0,PX[i]);x1=Math.max(x1,PX[i]);z0=Math.min(z0,PZ[i]);z1=Math.max(z1,PZ[i]);}
  var XMN=x0;x0-=1800;x1+=1800;z0-=1800;z1+=1800;var G=30,nx=Math.ceil((x1-x0)/G)+1,nz=Math.ceil((z1-z0)/G)+1,H=new Float32Array(nx*nz),Dm=new Float32Array(nx*nz);
  // 趨勢平面（最小平方法：y = a + b x + c z）
  var S0=0,Sx=0,Sz=0,Sxx=0,Sxz=0,Szz=0,Sy=0,Sxy=0,Szy=0;
  for(i=0;i<N;i+=5){var X=PX[i],Z=PZ[i],Y=PY[i];S0++;Sx+=X;Sz+=Z;Sxx+=X*X;Sxz+=X*Z;Szz+=Z*Z;Sy+=Y;Sxy+=X*Y;Szy+=Z*Y;}
  var Mx=[[S0,Sx,Sz],[Sx,Sxx,Sxz],[Sz,Sxz,Szz]],V=[Sy,Sxy,Szy];
  function det3(m){return m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]);}
  var dM=det3(Mx),cf=[0,1,2].map(function(c){var m2=Mx.map(function(r,ri){return r.map(function(v,ci){return ci===c?V[ri]:v;});});return det3(m2)/dM;});
  // 趨勢：附近路面高度（加上平面坡度外推）的距離反比加權平均；離路很遠時回到整體平面
  var CA=200,hsa={};for(i=0;i<N;i+=16){var ka=Math.floor(PX[i]/CA)+','+Math.floor(PZ[i]/CA);(hsa[ka]||(hsa[ka]=[])).push(i);}
  var W0=1/Math.pow(900*900+3600,2);
  function trendAt(gx,gz){var num=0,den=0,c0=Math.floor(gx/CA),c1=Math.floor(gz/CA);
    for(var a2=-4;a2<=4;a2++)for(var b2=-4;b2<=4;b2++){var arr=hsa[(c0+a2)+','+(c1+b2)];if(!arr)continue;
      for(var q=0;q<arr.length;q++){var k3=arr[q],dx=gx-PX[k3],dz=gz-PZ[k3],d2=dx*dx+dz*dz;if(d2>640000)continue;var w=1/((d2+3600)*(d2+3600));num+=w*(PY[k3]+cf[1]*dx+cf[2]*dz);den+=w;}}
    var pl=cf[0]+cf[1]*gx+cf[2]*gz;return (num+W0*pl)/(den+W0);}
  var CS=100,hsh={};for(i=0;i<N;i+=4){var kk=Math.floor(PX[i]/CS)+','+Math.floor(PZ[i]/CS);(hsh[kk]||(hsh[kk]=[])).push(i);}
  for(var r=0;r<nz;r++){if((r&3)===0)yield r/nz;for(var c=0;c<nx;c++){var gx=x0+c*G,gz=z0+r*G;
    var tr=trendAt(gx,gz);
    var nz2=vnoise(gx/620,gz/620,5)*70+vnoise(gx/240,gz/240,6)*30+vnoise(gx/90,gz/90,7)*9-55;
    var U=1e9,Lo=-1e9,dmin=1e9,kn=-1,cxi=Math.floor(gx/CS),czi=Math.floor(gz/CS);
    for(var a3=-4;a3<=4;a3++)for(var b3=-4;b3<=4;b3++){var arr2=hsh[(cxi+a3)+','+(czi+b3)];if(!arr2)continue;
      for(var q2=0;q2<arr2.length;q2++){var k4=arr2[q2],dx2=gx-PX[k4],dz2=gz-PZ[k4],d=Math.sqrt(dx2*dx2+dz2*dz2);if(d>380)continue;
        if(d<dmin){dmin=d;kn=k4;}var e=Math.max(0,d-10);U=Math.min(U,PY[k4]-1.6+.5*e);Lo=Math.max(Lo,PY[k4]-2.5-.65*e);}}
    var h=tr+nz2*smoothstep(30,260,dmin)*smoothstep(5,80,tr);
    if(h<4)h=4;
    if(o.basin)h=o.basin(h,gx,gz,PX,PZ,N,XMN,kn,dmin,TH,PY);
    h=Math.max(h,Lo);h=Math.min(h,U);
    H[r*nx+c]=h;Dm[r*nx+c]=dmin;}}
  // 路面底下的地形網格點一律壓低（三角形內插不會穿出路面／護欄）
  for(i=0;i<N;i++)for(var lt=-8;lt<=8.01;lt+=1.6){var qx=PX[i]-Math.sin(TH[i])*lt,qz=PZ[i]+Math.cos(TH[i])*lt,fx2=clamp((qx-x0)/G,0,nx-1.001),fz2=clamp((qz-z0)/G,0,nz-1.001),c2=fx2|0,r2=fz2|0,lim=PY[i]-.6;
    fx2-=c2;fz2-=r2;var vv=fx2>=fz2?[r2*nx+c2,r2*nx+c2+1,(r2+1)*nx+c2+1]:[r2*nx+c2,(r2+1)*nx+c2,(r2+1)*nx+c2+1];
    for(var q3=0;q3<3;q3++)if(H[vv[q3]]>lim)H[vv[q3]]=lim;}
  t.hf={x0:x0,z0:z0,G:G,nx:nx,nz:nz,H:H,D:Dm};
  function sampleH(px,pz){var fx=clamp((px-x0)/G,0,nx-1.001),fz=clamp((pz-z0)/G,0,nz-1.001),c=fx|0,r=fz|0;fx-=c;fz-=r;
    var a=H[r*nx+c],b=H[r*nx+c+1],cc=H[(r+1)*nx+c],d=H[(r+1)*nx+c+1];
    if(fx>=fz)return a+(b-a)*fx+(d-b)*fz;return a+(cc-a)*fz+(d-cc)*fx;}
  t.sampleH=sampleH;
  t.groundY=function(i,lat){var al=Math.abs(lat),h0=HW[i],e0=h0+1.5;if(al<=h0)return PY[i];
    if(al<=e0)return PY[i]-.15*(al-h0)/1.5;
    var px=PX[i]-Math.sin(TH[i])*lat,pz=PZ[i]+Math.cos(TH[i])*lat,h=sampleH(px,pz);
    if(al<e0+6.5){var w=(al-e0)/6.5;return (PY[i]-.15)*(1-w)+(h-.35)*w;}return h-.2;};
  return t;}
// v17c 第五章 菁山路・平菁街（擎天崗→平等國小）：tools/route-qz/gen.py 產生；10.3 km、759→407 m、半寬 4.0（0～7670 m）／3.5（平菁街 7790 m 起）
//@include assets/route-qj.js
function mkQJg(){return mkRealG(QJ,'qj','菁山路・平菁街',{
  marks:function(M){return [{s:0,name:'擎天崗',np:1},{s:M.lsk,name:'冷水坑'},{s:M.sat,name:'衛星站'},{s:M.pjj,name:'平菁街'},{s:M.sakura,name:'平等里'}];},
  hw:hwW10(QJ),zone:function(M){return function(s){return s<M.lsk?0:s<M.sat?1:s<M.pjj?2:3;};}});}
// v17c 第六章 至善路71巷（平等國小→故宮）：7.3 km、405→23 m、半寬 3.5／3.25（71巷 約 1910～4650 m）／5.0（至善路 4808 m 起）
//@include assets/route-zs.js
function mkZSg(){return mkRealG(ZS,'zs','至善路71巷',{
  marks:function(M){return [{s:0,name:'平等國小',np:1},{s:M.xs,name:'溪山'},{s:M.hp71,name:'71巷'},{s:M.zsr,name:'外雙溪'},{s:M.gg-60,name:'故宮'}];},
  hw:hwW10(ZS),zone:function(M){return function(s){return s<M.h71?0:s<M.hp71?1:s<M.zsr?2:3;};},
  // 終點故宮在外雙溪谷底，南邊是台北盆地（士林）：終點南方 1 km 外的遠處地形慢慢降到約 8 m（路旁 Lo／U 限制照舊，不會穿幫）
  basin:function(h,gx,gz,PX,PZ,N,XMN,kn,dm,TH,PY){
    // v17.1：至善路段（約 4600 m 起）做成外雙溪谷地：北側（店家、故宮那側）45 m 外往上升成山坡（故宮附近 150 m 外才升）；南側溪床 60 m 外升成對岸山坡
    if(kn>=0&&dm<420){var sK=kn*DS,wv=smoothstep(4500,4800,sK);if(wv>0){var dx=gx-PX[kn],dz=gz-PZ[kn],lt=-dx*Math.sin(TH[kn])+dz*Math.cos(TH[kn]),south=lt*Math.cos(TH[kn])>0;
      var add=south?95*smoothstep(55,300,dm):120*smoothstep(sK>6850?150:45,sK>6850?400:310,dm);h=Math.max(h,Math.min(h+add*wv,PY[kn]+add*wv));}}
    var w=smoothstep(PZ[N-1]+300,PZ[N-1]+1400,gz);return h>8?h-(h-8)*w:h;}});}
// 生成器表：讀取畫面分段計算用（trackGen）
var TRKG={bl:function(){return mkBLg();},yt:mkYTg,qj:mkQJg,zs:mkZSg};
var TRS={},CT=null,L=0,N=0,T=null,TH=null,PX=null,PZ=null,PY=null,marks=[],BR0=0,BR1=0,FIN=0,SEA_S=0;
function getTrack(id){return TRS[id]||(TRS[id]=(id==='qj'||id==='zs'?runG(TRKG[id]()):id==='yt'?mkYT():id==='bl'?mkBL():id==='yd'?mkYD():mkYJ()));}
// v15b 依里程的路寬：HWA＝目前賽道的半寬陣列（yt／qj／zs 有）。沒有陣列 → 直接回傳原本常數（舊賽道不多做任何浮點運算）
var HWA=null;
function hwAt(s){var f=clamp(s/DS,0,N-1.001),i=f|0;f-=i;return HWA[i]*(1-f)+HWA[i+1]*f;}   // 只在 HWA 存在時呼叫
function halfAt(s){return HWA?hwAt(s):HALF;}
function wallAt(s){return HWA?WALL+(hwAt(s)-HALF):WALL;}   // 車子中心離中心線最遠（護欄推回）
function railAt(s){return HWA?RAIL+(hwAt(s)-HALF):RAIL;}   // 護欄內面（車身四角碰撞）
function setTrackData(t){HWA=t.hw||null;CT=t;L=t.L;N=t.N;T=t.T;TH=t.TH;PX=t.PX;PZ=t.PZ;PY=t.PY;marks=t.marks;BR0=t.BR0;BR1=t.BR1;FIN=t.FIN;SEA_S=t.SEA_S;}
function slopeAt(s){return CT.slope(s);}
function wpos(s,d,out){var th=samp(TH,s);out.x=samp(PX,s)-Math.sin(th)*d;out.z=samp(PZ,s)+Math.cos(th)*d;out.y=samp(PY,s);out.th=th;return out;}
function zoneOf(s){return CT.zoneOf(s);}
function onBridge(s){return CT.onBridge(s);}
function groundY(i,lat){return CT.groundY(i,lat);}
function profile(grip,vmax){var vp=new Float32Array(N),i;
  for(i=0;i<N;i++){var c=Math.abs(T[i]);vp[i]=c>1e-4?Math.min(vmax,Math.sqrt(grip/c)):vmax;}
  for(i=N-2;i>=0;i--)vp[i]=Math.min(vp[i],Math.sqrt(vp[i+1]*vp[i+1]+2*13*DS));
  return vp;}
function lapTime(vp){var t=0;for(var i=5;i<FIN/DS;i++)t+=DS/vp[i];return t;}
setTrackData(getTrack('yj'));
window.__dbg={L:L,times:RIVALS.slice(0,3).map(function(r){return lapTime(profile(r.grip,r.vmax))}),ideal:CARS.map(function(c){return lapTime(profile(c.grip,c.vmax))})};


