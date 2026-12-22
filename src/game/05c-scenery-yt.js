/* ---------- v15：第四章 陽投公路 暫用景物（由 sceneryBL 精簡而來：保留路面／路肩／護欄／地形／樹林／芒草／路燈／導標／路牌／終點拱門；拿掉巴拉卡專屬的海岸、大屯山塔、湖、牌坊、遊客服務站、農舍、霧區與遠景。燈海、硫磺白煙、溫泉街之後再做） ---------- */
function* sceneryYT(G){   // generator（讀取時分段做，yield 的數字＝大約進度 0～1）
  var t=CT,hf=t.hf,F=t.far,M=YT.M,i,j,k,s,q,a,b;var T0=performance.now();
  var cx=(PX[0]+PX[N-1])/2,cz=(PZ[0]+PZ[N-1])/2,minY=PY[N-1];
  var seed=0;function rnd(){return v10hash(++seed*.917+.31);}
  var hb=t.sampleH,q3={},q4={};
  // v15b：依里程的路寬。WO(i)＝這一列的半寬比標準 5 m 少多少（農路段 −1.5）→ 路旁斷面整個往內移；FM(i)＝農路段（0～2600 m：矮水泥牆、舊路面、沒有黃線）
  var HWr=t.hw,FS=t.farmS;function WO(i){return HWr[i]-HALF;}function FM(i){return i*DS<FS;}
  function lat0f(i,ty){return (FM(i)?5.62:(ty==='s'?7.2:(ty==='g'?6.25:5.62)))+WO(i);}   // 路旁斷面網格的起點（農路段兩側都從矮牆外緣開始）

  yield .03;
  // ---------- 空間索引（每列） ----------
  var HS={},CS=40;for(i=0;i<N;i++){var kk=Math.floor(PX[i]/CS)+','+Math.floor(PZ[i]/CS);(HS[kk]||(HS[kk]=[])).push(i);}
  function rowsNear(x,z,rad){var out=[],c0=Math.floor(x/CS),c1=Math.floor(z/CS),rr=Math.ceil(rad/CS);
    for(var a=-rr;a<=rr;a++)for(var b=-rr;b<=rr;b++){var arr=HS[(c0+a)+','+(c1+b)];if(arr)for(var q=0;q<arr.length;q++)out.push(arr[q]);}return out;}
  function latOf(j,x,z){var th=TH[j];return -(x-PX[j])*Math.sin(th)+(z-PZ[j])*Math.cos(th);}
  function nearRoad(x,z,i0,rad){var c=rowsNear(x,z,rad+CS);for(var q=0;q<c.length;q++){var j=c[q];if(Math.abs(j-i0)<3)continue;if(Math.hypot(x-PX[j],z-PZ[j])<rad)return true;}return false;}
  function distRoad(x,z,rad){var c=rowsNear(x,z,rad),d=1e9;for(var q=0;q<c.length;q++){var j=c[q],e=Math.hypot(x-PX[j],z-PZ[j]);if(e<d)d=e;}return d;}
  yield .05;
  // ---------- 每列兩側的地勢（用 30 m 區域地形判斷上坡／下坡） ----------
  var UP=[new Float32Array(N),new Float32Array(N)];
  (function(){var raw=[new Float32Array(N),new Float32Array(N)];for(i=0;i<N;i++)for(var sd=0;sd<2;sd++){P(i,(sd?1:-1)*45,0,q3);raw[sd][i]=(hb(q3.x,q3.z)-PY[i])/22;}
    for(var sd2=0;sd2<2;sd2++)for(i=0;i<N;i++){var su=0,n=0;for(j=Math.max(0,i-8);j<=Math.min(N-1,i+8);j++){su+=raw[sd2][j];n++;}UP[sd2][i]=clamp(su/n,-1,1);}})();
  function upv(i,sd){return UP[sd>0?1:0][i];}
  var SIDE=[];for(i=0;i<N;i++){var ua=upv(i,1),ub=upv(i,-1);SIDE.push(ua>.2&&ua>ub+.15?1:(ub>.2&&ub>ua+.15?-1:0));}
  function isUp(i,sd){return SIDE[i]===sd;}
  var TOWN=1e9;   // 巴拉卡：沒有市區路段
  function sideType(i,sd){var s=i*DS;if(s>TOWN)return 's';return isUp(i,sd)?'g':'r';}
  var RWALL=[],WH=[new Float32Array(N),new Float32Array(N)];
  yield .07;
  // --- 擋土牆：上坡側（排水溝側）幾段 ---
  (function(){var run=null;for(i=10;i<N-10;i++){var s1=i*DS,want=SIDE[i]!==0&&(s1>1500||(s1>80&&s1<FS))&&vnoise(s1/90,SIDE[i]*3.1,77)>(s1<FS?.45:.52);if(want&&run&&run.sd===SIDE[i])run.i1=i;else{if(run&&run.i1-run.i0>12)RWALL.push(run);run=want?{sd:SIDE[i],i0:i,i1:i}:null;}}if(run&&run.i1-run.i0>12)RWALL.push(run);RWALL.forEach(function(W,n){W.h=2.2+1.6*v10hash(n*3.7+.2);for(var r=W.i0;r<=W.i1;r++)WH[W.sd>0?1:0][r]=W.h;});})();
  function wallH(i,sd){return WH[sd>0?1:0][i];}
  // ---------- 平台（洋房草坪、觀景台、便利商店等）：own() 與 H() 都套用，路旁網格與外圍地形一致 ----------
  var FLAT=[];
  function padApply(x,z,h){for(var p=0;p<FLAT.length;p++){var Fp=FLAT[p],dx=x-Fp.x,dz=z-Fp.z;if(Math.abs(dx)>Fp.r+Fp.bl||Math.abs(dz)>Fp.r+Fp.bl)continue;var fd=Math.sqrt(dx*dx+dz*dz);if(fd<Fp.r+Fp.bl){var fw=1-smoothstep(Fp.r,Fp.r+Fp.bl,fd);h=h*(1-fw)+Fp.lv*fw;}}return h;}
  function inPad(x,z,m){for(var p=0;p<FLAT.length;p++){var Fp=FLAT[p];if(Math.hypot(x-Fp.x,z-Fp.z)<Fp.r+(m||0))return Fp;}return null;}
  // ---------- 斷面高度 ----------
  function own0(i,lat){var sd=lat<0?-1:1,al0=Math.abs(lat),al=al0-WO(i),u=upv(i,sd);P(i,lat,0,q3);
    var nz=(vnoise(q3.x/22,q3.z/22,41)-.5)*2+(vnoise(q3.x/7,q3.z/7,42)-.5)*.6,y,tn=i*DS>TOWN-200?.45:1;
    if(u>.12){var o=Math.max(0,al-6.25),uu=Math.min(1,u*1.4)*tn;y=PY[i]+.16+uu*(.95*Math.min(o,7)+.6*Math.max(0,Math.min(o,40)-7)+.22*Math.max(0,o-40))+nz*Math.min(o,8)*.2;var wh=WH[sd>0?1:0][i],ow=FM(i)?al0-HWr[i]-.25:o;if(wh>0&&ow>.45)y=Math.max(y,PY[i]+wh+.05+Math.max(0,ow-.6)*.12);}   /* 農路段擋土牆（山壁）緊貼路邊 */
    else{var o2=Math.max(0,al-6.3),dd=Math.max(.2,-u)*tn;y=PY[i]-.1-(.3*Math.min(o2,2.5)+.62*Math.max(0,o2-2.5))*dd+nz*Math.min(o2,10)*.15;}
    var w=smoothstep(26,110,al);if(w>0)y=y*(1-w)+hb(q3.x,q3.z)*w;
    return y;}
  function own(i,lat){var y=own0(i,lat);return FLAT.length?padApply(q3.x,q3.z,y):y;}
  // ---------- 世界高度場 ----------
  var HJ=0,HD=0;
  function refine(x,z,j){var bj=j,bd=1e18;for(var t2=Math.max(0,j-3);t2<=Math.min(N-1,j+3);t2++){var dx=x-PX[t2],dz=z-PZ[t2],d=dx*dx+dz*dz;if(d<bd){bd=d;bj=t2;}}return [bj,bd];}
  function refine4(x,z,j){var bj=j,bd=1e18;for(var t2=Math.max(0,j-4);t2<=Math.min(N-1,j+4);t2++){var dx=x-PX[t2],dz=z-PZ[t2],d=dx*dx+dz*dz;if(d<bd){bd=d;bj=t2;}}return [bj,bd];}
  var _lg=[0,0,0,0],_ld=[0,0,0,0];
  function Hq(x,z,cands){var d1=1e18,j1=-1,i0,j,d,dx,dz,n=0,k2;for(i0=0;i0<cands.length;i0++){j=cands[i0];dx=x-PX[j];dz=z-PZ[j];d=dx*dx+dz*dz;if(d<d1){d1=d;j1=j;}}
    if(j1<0||d1>190*190){HJ=j1<0?0:j1;HD=j1<0?1e9:Math.sqrt(d1);return hb(x,z);}
    var rf=refine4(x,z,j1);j1=rf[0];d1=Math.sqrt(rf[1]);HJ=j1;HD=d1;_lg[0]=j1;_ld[0]=d1;n=1;
    for(var pass=0;pass<3;pass++){var bd=1e18,bj=-1;for(i0=0;i0<cands.length;i0++){j=cands[i0];var ok=true;for(k2=0;k2<n;k2++)if(Math.abs(j-_lg[k2])<35){ok=false;break;}if(!ok)continue;dx=x-PX[j];dz=z-PZ[j];d=dx*dx+dz*dz;if(d<bd){bd=d;bj=j;}}
      if(bj<0)break;rf=refine4(x,z,bj);var dd=Math.sqrt(rf[1]);if(dd>d1+260)break;_lg[n]=rf[0];_ld[n]=dd;n++;}
    var sw=0,sh=0;for(k2=0;k2<n;k2++){var w=(1/(Math.pow(_ld[k2],3)+8))*(k2===0?1:1-smoothstep(d1+120,d1+260,_ld[k2]));sw+=w;sh+=w*own0(_lg[k2],latOf(_lg[k2],x,z));}
    var h=sh/sw;if(FLAT.length)h=padApply(x,z,h);
    var fw=smoothstep(110,180,d1);if(fw>0)h=h*(1-fw)+hb(x,z)*fw;
    if(d1<20){var nr=rowsNear(x,z,12);for(i0=0;i0<nr.length;i0++){j=nr[i0];dx=x-PX[j];dz=z-PZ[j];d=Math.sqrt(dx*dx+dz*dz);var dw=d-WO(j);if(dw<10){var lim=PY[j]-.65-.3*Math.max(0,dw-6.5);if(h>lim)h=lim;}}}
    return h;}
  function sub4(a){var o=[];for(var t2=0;t2<a.length;t2++)if(a[t2]%4===0)o.push(a[t2]);return o;}
  function nearest(x,z){var c=rowsNear(x,z,40),bd=1e18,bj=-1;for(var q=0;q<c.length;q++){var j=c[q],dx=x-PX[j],dz=z-PZ[j],d=dx*dx+dz*dz;if(d<bd){bd=d;bj=j;}}if(bj<0){HJ=0;HD=1e9;return;}var rf=refine(x,z,bj);HJ=rf[0];HD=Math.sqrt(rf[1]);}
  function sub3(a){var o=[];for(var t2=0;t2<a.length;t2++)if(a[t2]%3===0)o.push(a[t2]);return o;}
  function H(x,z){return Hq(x,z,sub3(rowsNear(x,z,300)));}
  function Ht(x,z,cands){var h=Hq(x,z,cands),hj=HJ,hd=HD;if(hd<17.5)h-=(17.5-hd)*.3;
    if(hd<24){var rr=rowsNear(x,z,20),seen=[hj];for(var q=0;q<rr.length;q++){var j=rr[q],ok=true;for(var k2=0;k2<seen.length;k2++)if(Math.abs(j-seen[k2])<20){ok=false;break;}if(!ok)continue;
      var rf=refine(x,z,j);j=rf[0];var d=Math.sqrt(rf[1]);if(d>=17.5)continue;seen.push(j);h=Math.min(h,own(j,latOf(j,x,z))-.3-(17.5-d)*.1);}}
    HJ=hj;HD=hd;return h;}   // v10c 修正：任何一段路的路旁網格範圍內，外圍高度場都壓在網格底下
  yield .09;
  // 每列兩側斷面網格的外緣（髮夾彎內側不超過曲率半徑的 0.8）
  var OUT=[new Float32Array(N),new Float32Array(N)];
  for(i=0;i<N;i++)for(var sd0=0;sd0<2;sd0++){var lim0=17.5;for(j=Math.max(0,i-10);j<=Math.min(N-1,i+10);j+=2){var c0=T[j];if(Math.abs(c0)>1e-4&&((c0>0)===(sd0===1)))lim0=Math.min(lim0,.8/Math.abs(c0));}OUT[sd0][i]=Math.max(9,lim0);}
  (function(){var t1={};for(var i2=0;i2<N;i2++)for(var e=0;e<2;e++){var sd=e?1:-1;for(var la=7;la<=OUT[e][i2];la+=1){P(i2,sd*la,0,t1);var c=rowsNear(t1.x,t1.z,24),bad=false;for(var q=0;q<c.length;q++){var j=c[q];if(Math.abs(j-i2)<12)continue;if(Math.hypot(t1.x-PX[j],t1.z-PZ[j])<la+.5){bad=true;break;}}if(bad){OUT[e][i2]=Math.max(9,la-1);break;}}}})();   // v10c 修正：兩段路靠近處只延伸到中線
  function outLat(i,sd){return OUT[sd>0?1:0][i];}

  yield .1;
  // ================= 規劃：建築與平台位置（先決定，地形才會整平） =================
  var BLD=[],AMH=[],SHOPS=[],SHELT=[];
  var OCC={};function occK(x,z){return Math.floor(x/6)+','+Math.floor(z/6);}
  function occSet(x,z,w,d,rot){var c=Math.cos(rot),sn=Math.sin(rot);for(var a=-w/2;a<=w/2;a+=3)for(var b=-d/2;b<=d/2;b+=3)OCC[occK(x+a*c-b*sn,z+a*sn+b*c)]=1;}
  function occ(x,z){return !!OCC[occK(x,z)];}
  var OCCV={};function occSetV(x,z,w,d,rot){var c=Math.cos(rot),sn=Math.sin(rot);for(var a=-w/2;a<=w/2;a+=3)for(var b=-d/2;b<=d/2;b+=3)OCCV[occK(x+a*c-b*sn,z+a*sn+b*c)]=1;}   // v12b-4：只禁植物（不把地面塗成鋪面色）
  function occV(x,z){var k=occK(x,z);return !!(OCC[k]||OCCV[k]);}
  function at(s,lat,ry){var i=Math.round(clamp(s,0,L)/DS);P(i,lat,0,q4);return {x:q4.x,z:q4.z,rot:TH[i]+(ry||0),i:i};}
  // 暫用：沒有觀景台；樹林避讓函式留空（之後做燈海觀景台時再填）
  var VIEW=null;function inViewCone(){return false;}
  function geoBroadFar(){var G2=[{g:v10cyl(.12,.2,2.8,1.4,3),col:BARK}];[[0,3.45,0,1.8],[.1,4.3,.15,1.1]].forEach(function(b){G2.push({g:v10ico(b[3],b),blob:true,c:b,col:leafCol([lin(.27),lin(.38),lin(.17)],2.0,5.2)});});return v10merge(G2);}
  function geoCedarFar(){var G2=[{g:v10cyl(.09,.17,2.2,1.1,3),col:BARK}];[[1.15,2.7,2.4],[.85,2.4,4.0],[.45,1.8,5.8]].forEach(function(l){G2.push({g:v10cone(l[0],l[1],l[2],5),col:leafCol([lin(.16),lin(.30),lin(.17)],1.2,7.2)});});return v10merge(G2);}
  var VC=null,ARCHP=null,LAKE=null,PAV=null,FARMS=[],LAKESEL=null;   // 暫用景物沒有這些地標（保留變數名稱，統計表用）
  yield .22;
  // ================= 材質 =================
  var VM=v10mats(),terMat=VM.terMat,terMatT=VM.terMatT,roadMatP=VM.roadMatP,RLEN=VM.RLEN,concMat=VM.concMat,concMatV=VM.concMatV,railMat=VM.railMat,postMat=VM.postMat,reflM=VM.reflM,dlMat=VM.dlMat,poleM=VM.poleM,wireM=VM.wireM,
    MB=VM.MB,MCd=VM.MCd,MS=VM.MS,MG=VM.MG,MBB=VM.MBB,GB=VM.GB,GC=VM.GC,GSh=VM.GSh,GSu=VM.GSu,GBB=VM.GBB,poleG=VM.poleG,boxG=VM.boxG,postG=VM.postG,reflG=VM.reflG,dlG=VM.dlG,rockC=VM.rockC,rockN=VM.rockN;
  function leafM2(k,amp,H,side){var m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0,side:side||THREE.FrontSide});m.envMapIntensity=.6;return windMat(m,H,amp,k,true);}
  var GBF=geoBroadFar(),GCF=geoCedarFar(),GHe=geoHedge(),GLp=geoStreetLamp(),GCam=geoSpeedCam();
  var bldM=v10cBldMat();
  var lampLens=new THREE.MeshBasicMaterial({color:new THREE.Color(.6,.6,.58)}),lensG=new THREE.BoxGeometry(.3,.04,.62).translate(0,7.83,-2.85);
  var glowM=new THREE.MeshBasicMaterial({map:puffTex,color:new THREE.Color(.55,.36,.17),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,toneMapped:false});v18Pool(glowM);
  var swM=new THREE.MeshStandardMaterial({color:C(0xa8a6a0),roughness:.9,map:VM.concMat.map,side:THREE.DoubleSide}),wallM2=VM.concMatV.clone();wallM2.side=THREE.DoubleSide;   // 人行道
  // ---------- 地表顏色（路旁網格、外圍高度場、30 m 區域地形共用 → 接縫看不出來） ----------
  function terCol(x,z,h,d,dn,o){var n=vnoise(x/40,z/40,44),dry=Math.max(0,Math.min(1,(n-.35)*2))*.5;
    var tr=.9+.1*n,tg=.94,tb=.8;tr+=dry*.24;tg+=dry*.05;tb-=dry*.12;
    var up=smoothstep(250,420,h);tr*=1-.08*up;tb*=1+.04*up;
    if(d>30){var f=smoothstep(30,80,d)*(dn?1:.75);tr*=1-.5*f;tg*=1-.38*f;tb*=1-.5*f;}
    if(h>760){var u=smoothstep(760,900,h);tr+=(1.15-tr)*u;tg+=(1.08-tg)*u;tb+=(.72-tb)*u;}
    var ub=1-smoothstep(12,45,h);if(ub>0&&d>40){tr+=(.8-tr)*ub;tg+=(.78-tg)*ub;tb+=(.72-tb)*ub;}
    var pd=FLAT.length?inPad(x,z,1):null;if(pd){if(pd.lawn){tr=.78;tg=1.12;tb=.62;}else if(pd.paved){tr=tg=tb=.62;}}
    o.r=lin(Math.min(1.25,tr)*.86);o.g=lin(Math.min(1.25,tg)*.86);o.b=lin(Math.min(1.25,tb)*.86);}

  yield .25;var T05=performance.now();
  // ================= 外圍高度場（7.5 m，對齊區域地形 30 m 格點；每塊 300 m） =================
  var TS_=300,GS=7.5,NC=TS_/GS,MAR=185,TMAX=MAR+TS_*.71;
  var x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(i=0;i<N;i++){x0=Math.min(x0,PX[i]);x1=Math.max(x1,PX[i]);z0=Math.min(z0,PZ[i]);z1=Math.max(z1,PZ[i]);}
  x0=hf.x0+Math.floor((x0-TMAX-hf.x0)/TS_)*TS_;z0=hf.z0+Math.floor((z0-TMAX-hf.z0)/TS_)*TS_;x1+=TMAX;z1+=TMAX;
  var TX=Math.ceil((x1-x0)/TS_),TZ=Math.ceil((z1-z0)/TS_),GX=TX*NC+1,GZ=TZ*NC+1,GH=new Float32Array(GX*GZ),GD=new Float32Array(GX*GZ),GJ=new Int32Array(GX*GZ),GU=new Uint8Array(GX*GZ),TCOV=new Uint8Array(TX*TZ);
  function hfD(x,z){var fx=clamp((x-hf.x0)/hf.G,0,hf.nx-1.001),fz=clamp((z-hf.z0)/hf.G,0,hf.nz-1.001),c=fx|0,r=fz|0;fx-=c;fz-=r;var D=hf.D,nx=hf.nx;
    return Math.min(D[r*nx+c],D[r*nx+c+1],D[(r+1)*nx+c],D[(r+1)*nx+c+1]);}
  for(var tzi=0;tzi<TZ;tzi++)for(var txi=0;txi<TX;txi++){yield .25+.15*(tzi*TX+txi)/(TX*TZ);var txx=x0+txi*TS_,tzz=z0+tzi*TS_,ccx0=txx+TS_/2,ccz0=tzz+TS_/2;
    var cr=rowsNear(ccx0,ccz0,TMAX+40),dmin=1e9;for(q=0;q<cr.length;q+=2){var dq=Math.hypot(ccx0-PX[cr[q]],ccz0-PZ[cr[q]]);if(dq<dmin)dmin=dq;}if(dmin>TMAX)continue;TCOV[tzi*TX+txi]=1;
    var cl=sub4(rowsNear(ccx0,ccz0,TS_*.71+200)),c0=txi*NC,r0z=tzi*NC;
    for(a=0;a<=NC;a++)for(b=0;b<=NC;b++){var gi=(r0z+a)*GX+(c0+b);if(GU[gi])continue;var px=x0+(c0+b)*GS,pz=z0+(r0z+a)*GS;
      if(hfD(px,pz)>205){GH[gi]=hb(px,pz);GD[gi]=999;GJ[gi]=-1;}else{GH[gi]=Ht(px,pz,cl);GD[gi]=HD;GJ[gi]=HJ;}GU[gi]=1;}}
  for(var it=0;it<3;it++){yield .4+.02*it;var GH2=GH.slice();for(var gz=1;gz<GZ-1;gz++)for(var gx=1;gx<GX-1;gx++){var gi2=gz*GX+gx;if(!GU[gi2]||GD[gi2]<24||GD[gi2]>175)continue;
      if(!GU[gi2-1]||!GU[gi2+1]||!GU[gi2-GX]||!GU[gi2+GX]||!GU[gi2-GX-1]||!GU[gi2-GX+1]||!GU[gi2+GX-1]||!GU[gi2+GX+1])continue;
      var w=Math.min(1,(GD[gi2]-24)/30)*(1-smoothstep(120,175,GD[gi2])),av=(GH[gi2-1]+GH[gi2+1]+GH[gi2-GX]+GH[gi2+GX]+GH[gi2-GX-1]+GH[gi2-GX+1]+GH[gi2+GX-1]+GH[gi2+GX+1]+GH[gi2]*2)/10;
      if(FLAT.length&&inPad(x0+gx*GS,z0+gz*GS,4))w=0;GH2[gi2]=GH[gi2]*(1-w)+av*w;}GH=GH2;}
  function gridY(x,z){var fx=(x-x0)/GS,fz=(z-z0)/GS,c=Math.floor(fx),r=Math.floor(fz);if(c<0||r<0||c>=GX-1||r>=GZ-1)return hb(x,z);fx-=c;fz-=r;var k=r*GX+c;
    if(!GU[k]||!GU[k+1]||!GU[k+GX]||!GU[k+GX+1])return H(x,z);if(fx+fz<=1)return GH[k]+(GH[k+1]-GH[k])*fx+(GH[k+GX]-GH[k])*fz;return GH[k+GX+1]+(GH[k+GX]-GH[k+GX+1])*(1-fx)+(GH[k+1]-GH[k+GX+1])*(1-fz);   /* v10c：跟地形網格三角形一致 */}
  // 看得到的地表高度（物件擺放用）
  // v10c 修正：地表高度＝實際畫出來的網格（路旁斷面依欄位線性內插、前後兩列內插；外面用高度場）
  var _gq={},CLST=[0,.7,1.6,2.8,4.4,6.6,9.4,11.25];
  function colY(i,sd,lat0,sc,c){var L=lat0+CLST[c]*sc,ty=sideType(i,sd);if(c===0)return ty==='r'?PY[i]-.08:PY[i]+.15;P(i,sd*L,0,_gq);if(c===CLST.length-1)return Hq(_gq.x,_gq.z,sub3(rowsNear(_gq.x,_gq.z,120)));return own(i,sd*L);}
  function gY(i,sd,lat,x,z){var ty=sideType(i,sd),lat0=lat0f(i,ty),ol=outLat(i,sd),sc=(ol-lat0)/11.25;if(lat<lat0)return ty==='r'?PY[i]-.08:PY[i]+.15;if(lat>ol)return gridY(x,z);   /* 巴拉卡：髮夾彎內側 OUT 很窄，原本 surfY↔gY 會互相呼叫到爆堆疊 */
    var o=(lat-lat0)/sc,c=0;while(c<CLST.length-2&&CLST[c+1]<o)c++;var f=Math.max(0,Math.min(1,(o-CLST[c])/(CLST[c+1]-CLST[c])));return colY(i,sd,lat0,sc,c)*(1-f)+colY(i,sd,lat0,sc,c+1)*f;}
  function surfY(x,z){nearest(x,z);if(HD<17.5){var j=HJ,lt=latOf(j,x,z),sd=lt<0?-1:1,al=Math.abs(lt);if(al<=outLat(j,sd)){var th=TH[j],u=(x-PX[j])*Math.cos(th)+(z-PZ[j])*Math.sin(th),j2=clamp(j+(u>=0?1:-1),0,N-1),w=Math.min(1,Math.abs(u)/DS);
      var y1=gY(j,sd,al,x,z),lt2=latOf(j2,x,z);if(w<.02||(lt2<0?-1:1)!==sd)return y1;return y1*(1-w)+gY(j2,sd,Math.abs(lt2),x,z)*w;}}return gridY(x,z);}
  yield .46;var T1=performance.now();

  // ================= 沿路區塊 =================
  function geoFor(base,sph){var g2=new THREE.BufferGeometry();for(var a in base.attributes)g2.setAttribute(a,base.attributes[a]);if(base.index)g2.setIndex(base.index);g2.boundingSphere=sph.clone();g2.boundingBox=null;return g2;}
  var CHUNKS=[],TILES=[],ALL={tri:0,inst:0,bld:0};
  function inst(geo,mat,cap,sph,cast){var m=new THREE.InstancedMesh(geoFor(geo,sph),mat,cap);m.count=0;m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3);m.castShadow=!!cast;m.receiveShadow=true;m.frustumCulled=true;return m;}
  function put(M,x,y,z,sx,sy,ry,cr,cg,cb){if(M.count>=M.instanceMatrix.count)return false;dummy.position.set(x,y,z);dummy.rotation.set(0,ry,0);dummy.scale.set(sx,sy,Math.abs(sx));dummy.updateMatrix();
    M.setMatrixAt(M.count,dummy.matrix);tmpC.setRGB(cr,cg,cb);M.setColorAt(M.count,tmpC);M.count++;return true;}
  function fin(M,Gc){if(!M.count)return;M.instanceMatrix.needsUpdate=true;M.instanceColor.needsUpdate=true;Gc.add(M);ALL.inst+=M.count;}
  function curv(i){var m=0;for(var j=Math.max(0,i-12);j<=Math.min(N-1,i+20);j+=2)if(Math.abs(T[j])>Math.abs(m))m=T[j];return m;}
  var CHR=100,LST=[0,.7,1.6,2.8,4.4,6.6,9.4,11.25];
  // 路燈位置（下坡側、護欄後；山上 42 m、嶺頭以下 30 m 一支）
  var LAMPS=[];for(s=30;s<L-10;){var il=Math.round(s/DS),sdl=SIDE[il]?-SIDE[il]:(LAMPS.length%2?1:-1);LAMPS.push({i:il,sd:sdl});s+=s<FS?84:(s<4400?42:30);}
  // 測速照相桿：四段格致國中前、三段陽明山國小前、二段 29 巷下坡彎
  var SCAM=[];
  var BLDC={};BLD.forEach(function(B){var c=Math.floor(B.i/CHR);(BLDC[c]||(BLDC[c]=[])).push(B);});
  var KIT0=v10cKit();
  var WALLC=['#968f82','#a39c8d','#8b867b','#ada796','#9c8b74','#7f868c','#a39886','#94856f','#b0aa9b','#8a7d6f','#a08678','#939888','#b39c8a','#8c9a90'].map(function(h){return KIT0.lc(h);});
  var TILEC=['#908b80','#7c8483','#a0987f','#8a7a68','#a8a293','#977d72','#7e8892','#b59c96','#8f9f8a'].map(function(h){return KIT0.lc(h);});
  function house(K,B,cast){var y0=Math.min(surfY(B.x,B.z),PY[B.i]-.2),c=Math.cos(B.rot),sn=Math.sin(B.rot),lo=1e9,hi=-1e9;
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(p){var X=B.x+p[0]*B.w/2*c-p[1]*B.d/2*sn,Z=B.z+p[0]*B.w/2*sn+p[1]*B.d/2*c,h=surfY(X,Z);lo=Math.min(lo,h);hi=Math.max(hi,h);});
    if(hi-lo>7)return false;var ext=(B.town||B.i*DS>4100)?1.9:.6,okc=true;[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(p){var X=B.x+p[0]*B.w/2*c-p[1]*(B.d/2+ext)*sn,Z=B.z+p[0]*B.w/2*sn+p[1]*(B.d/2+ext)*c;if(distRoad(X,Z,30)<6.8)okc=false;});if(!okc)return false;var base=Math.max(lo,Math.min(hi,PY[B.i]+.15))-.1,fh=3.1,hh=B.fl*fh,r=v10hash(B.x*.13+B.z*.71),wc=WALLC[Math.floor(r*WALLC.length)],tile=r>.45;
    if(tile)wc=TILEC[Math.floor(r*37)%TILEC.length];
    if(lo<base-.2)K.box(B.x,lo-.5,B.z,B.w,base-lo+.5,B.d,B.rot,KIT0.lc('#8d8b86'),0,null,5,base,true);   // 下坡側露出的基礎
    var shop=B.town||(B.i*DS>4100&&r<.35);K.box(B.x,base,B.z,B.w,hh,B.d,B.rot,wc,shop?2:1,KIT0.lc('#8f8c86'),5,base);
    K.box(B.x,base+hh,B.z,B.w+.1,.9,B.d+.1,B.rot,wc,0,KIT0.lc('#77756f'),5,base+hh);   // 女兒牆
    var r2=v10hash(B.x*.37+1.3);
    if(r2<.45){var aw=B.w*(.5+.3*r2),ad=B.d*.6;K.box(B.x+(r2-.2)*2*c,base+hh+.9,B.z+(r2-.2)*2*sn,aw,2.5,ad,B.rot,KIT0.lc(r2<.2?'#7f8a90':'#a3a9ab'),0,KIT0.lc(r2<.2?'#3f6f8f':'#8c9294'),5,base+hh+.9);}   // 頂樓加蓋（鐵皮）
    else if(r2<.75){K.gable(B.x,base+hh+.9,B.z,B.w*.95,B.d*.95,1.8,B.rot,KIT0.lc(r2<.6?'#9a4a36':'#4d5560'),5,.3);}
    var tk=v10hash(B.z*.53+2.1);if(tk<.7){var tx=B.x+(tk-.35)*B.w*.8*c,tz=B.z+(tk-.35)*B.w*.8*sn;K.cyl(tx,base+hh+.9,tz,.65,1.3,8,KIT0.lc(tk<.35?'#d8d8d4':'#5c86a8'),0);}   // 水塔
    if(!B.town&&r<.5){var ad2=-B.sd;K.box(B.x+ad2*(-sn)*(B.d/2+.25),base+2.2,B.z+ad2*c*(B.d/2+.25),.9,.5,.5,B.rot,KIT0.lc('#e8e8e4'),0,null,5,base);}   // 冷氣室外機
    if(B.town||shop){var ad3=-B.sd;K.box(B.x+ad3*(-sn)*(B.d/2+.9),base+2.9,B.z+ad3*c*(B.d/2+.9),B.w,.12,1.8,B.rot,KIT0.lc(r<.3?'#6f8a6e':'#8c7f70'),0,null,5,base);}   // 騎樓遮雨棚
    ALL.bld++;return true;}
  for(var r0=0;r0<N-1;r0+=CHR){yield .46+.3*r0/N;var r1=Math.min(N-1,r0+CHR),Gc=new THREE.Group(),rows=[];for(i=r0;i<=r1;i++)rows.push(i);var ci=r0/CHR;
    var bx=0,bz=0,by=0;rows.forEach(function(i){bx+=PX[i];bz+=PZ[i];by+=PY[i];});bx/=rows.length;bz/=rows.length;by/=rows.length;var rad=0;rows.forEach(function(i){rad=Math.max(rad,Math.hypot(PX[i]-bx,PZ[i]-bz));});
    var sph=new THREE.Sphere(new THREE.Vector3(bx,by,bz),rad+70);
    // 路面
    // v15b：路面依半寬縮放；農路段（FM）用舊路面材質、兩側延伸到矮牆底下
    var fRows=[],nRows=[];for(i=r0;i<r1;i++)(FM(i)?fRows:nRows).push(i);if(fRows.length)fRows.push(fRows[fRows.length-1]+1);if(nRows.length)nRows.push(nRows[nRows.length-1]+1);
    if(nRows.length){var road=new THREE.Mesh(v10grid(nRows,[0,1,2,3,4],function(i,c,o){var tl=[-5,-2.5,0,2.5,5][c],L2=tl*HWr[i]/HALF;if(c===0&&sideType(i,-1)==='r'){tl=-5.62;L2=-HWr[i]-.62;}if(c===4&&sideType(i,1)==='r'){tl=5.62;L2=HWr[i]+.62;}P(i,L2,0,o);o.u=(tl+5)/10.62;o.v=i*DS/RLEN;}),roadMatP);
      road.receiveShadow=true;road.userData.road=1;Gc.add(road);}
    if(fRows.length){var FMt=farmMats(),froad=new THREE.Mesh(v10grid(fRows,[0,1,2,3,4,5,6],function(i,c,o){var e=HWr[i]+.62,L2=[-e,-HWr[i],-HWr[i]*.5,0,HWr[i]*.5,HWr[i],e][c];P(i,L2,0,o);o.u=(L2+e)/(2*e);o.v=i*DS/FMt.RLEN;}),FMt.road);
      froad.receiveShadow=true;froad.userData.road=1;Gc.add(froad);}
    var STR=[],GUT=[],RAI=[],SWK=[],WAL=[];
    [-1,1].forEach(function(sd){STR.push(v10grid(rows,LST.map(function(v,c){return c;}),function(i,c,o){var ty=sideType(i,sd),up=ty!=='r',lat0=lat0f(i,ty),sc=(outLat(i,sd)-lat0)/11.25,al=lat0+LST[c]*sc,L=sd*al;P(i,L,0,o);
        var y=c===LST.length-1?Hq(o.x,o.z,sub3(rowsNear(o.x,o.z,120))):own(i,L);if(c===0)y=ty==='s'?PY[i]+.15:(up?PY[i]+.15:PY[i]-.08);
        o.y=y;var oo=Math.max(0,al-WO(i)-6.25);var bl=(ty==='g')?Math.min(1,Math.max(0,(1-smoothstep(4,11,oo))*(.75+.9*vnoise(o.x/9,o.z/9,43)))):0;if(wallH(i,sd)>0)bl*=.3;o.bl=bl;
        terCol(o.x,o.z,y,al,!up,o);if((i*DS>TOWN-40&&al<15)||occ(o.x,o.z)){var pv=.3+.04*vnoise(o.x/5,o.z/5,9);o.r=pv;o.g=pv*.98;o.b=pv*.93;o.bl=0;}o.v=(al+Math.abs(y-PY[i]))/3.4;o.u=i*DS/3.4;}));});
    [-1,1].forEach(function(sd){var runs=[],cur=[],ct=null;rows.forEach(function(i){var ty=sideType(i,sd)+(FM(i)?'f':'');if(ty!==ct){if(cur.length>1)runs.push([ct,cur]);cur=cur.length?[cur[cur.length-1]]:[];ct=ty;}cur.push(i);});if(cur.length>1)runs.push([ct,cur]);
      runs.forEach(function(rn){var ty=rn[0],rs=rn[1];
        if(ty.length>1){   // 農路段：約 0.6 m 高的矮水泥牆（擋土牆／山壁那幾列另外畫，不重複）
          var mkLW=function(r2){var LWP=[[.38,-.05],[.38,.56],[.42,.6],[.58,.6],[.62,.56],[.62,-.45]],LWU=[0,.3,.33,.41,.44,.95];WAL.push(v10grid(r2,LWP.map(function(p,j){return j;}),function(i,j,o){P(i,sd*(HWr[i]+LWP[j][0]),LWP[j][1],o);o.u=LWU[j];o.v=i*DS/2;}));};
          var lw=[],pv=-1;rs.forEach(function(i){if(wallH(i,sd)>0){if(lw.length){lw.push(i);mkLW(lw);}lw=[];}else{if(!lw.length&&pv>=0)lw.push(pv);lw.push(i);}pv=i;});if(lw.length>1)mkLW(lw);}   /* 跟山壁頭尾各重疊一格，不留縫 */
        else if(ty==='g'){var GP=[[5.0,0],[5.12,0],[5.16,-.38],[5.24,-.43],[5.86,-.43],[5.94,-.38],[5.98,.17],[6.25,.17]],gp=[0];for(k=1;k<GP.length;k++)gp.push(gp[k-1]+Math.hypot(GP[k][0]-GP[k-1][0],GP[k][1]-GP[k-1][1]));
          GUT.push(v10grid(rs,GP.map(function(p,j){return j;}),function(i,j,o){P(i,sd*(GP[j][0]+WO(i)),GP[j][1],o);o.u=gp[j]*1.4;o.v=i*DS/1.6;}));}
        else if(ty==='s'){var SP=[[5.0,0],[5.0,.16],[5.18,.18],[7.2,.18]];SWK.push(v10grid(rs,SP.map(function(p,j){return j;}),function(i,j,o){P(i,sd*SP[j][0],SP[j][1],o);o.u=SP[j][0]*.5+SP[j][1];o.v=i*DS/2;}));}
        else{var WP=[[.06,.46],[.0,.5],[-.05,.55],[-.03,.6],[-.01,.62],[-.03,.64],[-.05,.69],[0,.74],[.06,.78]];
          RAI.push(v10grid(rs,WP.map(function(p,j){return j;}),function(i,j,o){P(i,sd*(5.45+WO(i)+WP[j][0]),WP[j][1],o);o.u=j/8;o.v=i*DS;}));}});
      // 擋土牆（上坡側）
      var wr=[];rows.forEach(function(i){if(wallH(i,sd)>0)wr.push(i);else{if(wr.length>1)mkW(wr);wr=[];}});if(wr.length>1)mkW(wr);
      function mkW(rs){var WPp=[[6.63,.1],[6.65,1],[6.97,1],[6.99,.6]];WAL.push(v10grid(rs,WPp.map(function(p,j){return j;}),function(i,j,o){var hh=wallH(i,sd);P(i,sd*(WPp[j][0]+(FM(i)?HWr[i]-6.25:WO(i))),j===0?.1:(j===3?hh*.6:hh+.05),o);o.u=j===0?0:(j===1?hh/2:hh/2+.2);o.v=i*DS/2;}));}});
    [[STR,terMat,false],[GUT,concMat,false],[RAI,railMat,true],[SWK,swM,false],[WAL,wallM2,true]].forEach(function(e){var mg=v10mergeIdx(e[0]);if(!mg)return;var mm=new THREE.Mesh(mg,e[1]);mm.receiveShadow=true;mm.castShadow=e[2];Gc.add(mm);});
    // 立柱、反光片、導標、電線桿
    var WIRE=null,Gn=new THREE.Group();
    var posts=inst(postG,postMat,140,sph,true),refl=inst(reflG,reflM,90,sph,false),dl=inst(dlG,dlMat,24,sph,true),tpl=inst(poleG,poleM,8,sph,true),tops=[];
    for(i=r0;i<r1;i+=2){[-1,1].forEach(function(sd){var ty=sideType(i,sd),wo=WO(i);if(FM(i)){if(i%8===0&&wallH(i,sd)===0){P(i,sd*(HWr[i]+.5),.62,q3);put(refl,q3.x,q3.y,q3.z,.8,.7,-TH[i],1,1,1);}}   /* 農路段：矮牆頂上的小反光片 */
        else if(ty==='g'){if(i%12===6){P(i,sd*(6.12+wo),.17+.52,q3);put(dl,q3.x,q3.y,q3.z,1,1,-TH[i],1,1,1);P(i,sd*(6.06+wo),1.08,q3);put(refl,q3.x,q3.y,q3.z,1.1,1.6,-TH[i],1,1,1);}}
        else if(ty==='r'){P(i,sd*(5.6+wo),.38,q3);put(posts,q3.x,q3.y,q3.z,1,1,-TH[i],1,1,1);if(i%6===0){P(i,sd*(5.4+wo),.84,q3);put(refl,q3.x,q3.y,q3.z,1,1,-TH[i],1,1,1);}}});}
    for(i=r1;i<r1;i+=22){var sdp=SIDE[i]||1,lat=sdp*7.6;if(sideType(i,sdp)==='s')lat=sdp*7.0;P(i,lat,0,q3);var gy=(sideType(i,sdp)==='s'?PY[i]+.18:own(i,lat)-.3);put(tpl,q3.x,gy,q3.z,1,1,-TH[i]+Math.PI/2,1,1,1);
      var ax=Math.cos(TH[i]+Math.PI/2),az=Math.sin(TH[i]+Math.PI/2);tops.push([[q3.x-ax*.85,gy+8.95,q3.z-az*.85],[q3.x,gy+8.95,q3.z],[q3.x+ax*.85,gy+8.95,q3.z+az*.85]]);}
    if(tops.length>1){var wp=[];for(k=1;k<tops.length;k++){var dd=Math.hypot(tops[k][1][0]-tops[k-1][1][0],tops[k][1][2]-tops[k-1][1][2]);if(dd>70)continue;for(var w=0;w<3;w++){var aa=tops[k-1][w],bb=tops[k][w];for(q=0;q<12;q++)[q/12,(q+1)/12].forEach(function(t1){var sag=4*t1*(1-t1)*.9;wp.push(aa[0]+(bb[0]-aa[0])*t1,aa[1]+(bb[1]-aa[1])*t1-sag,aa[2]+(bb[2]-aa[2])*t1);});}}
      var wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(wp,3));wg.boundingSphere=sph.clone();WIRE=new THREE.LineSegments(wg,wireM);}
    // 路燈＋燈罩（夜晚發亮）＋路面假光暈（每區合併成一個網格）
    var LPm=inst(GLp,poleM,12,sph,true),LNm=inst(lensG,lampLens,12,sph,false),GW=[],GWu=[];
    LAMPS.forEach(function(Lp){if(Lp.i<r0||Lp.i>=r1)return;var ty=sideType(Lp.i,Lp.sd),lat=Lp.sd*((ty==='r'?6.45:(ty==='s'?6.9:6.7))+WO(Lp.i));P(Lp.i,lat,0,q3);var gy=ty==='r'?PY[Lp.i]-.15:(ty==='s'?PY[Lp.i]+.18:Math.min(own(Lp.i,lat),PY[Lp.i]+1.2));
      var ry=-TH[Lp.i]+(Lp.sd>0?0:Math.PI);put(LPm,q3.x,gy,q3.z,1,1,ry,1,1,1);put(LNm,q3.x,gy,q3.z,1,1,ry,1,1,1);
      var hwl=HWr[Lp.i],cl2=Lp.sd*3.4*hwl/HALF,la=Math.max(-hwl-.2,cl2-6.5),lb=Math.min(hwl+.2,cl2+6.5),ia=Math.max(0,Lp.i-4),ib=Math.min(N-1,Lp.i+4),u0=(la-cl2+6.5)/13,u1=(lb-cl2+6.5)/13;
      var pts=[[ia,la],[ib,la],[ib,lb],[ia,lb]].map(function(p){P(p[0],p[1],0,q4);return [q4.x,PY[p[0]]+.04,q4.z];});
      GWu.push([u0,0],[u0,1],[u1,1],[u0,0],[u1,1],[u1,0]);GW.push(pts[0],pts[1],pts[2],pts[0],pts[2],pts[3]);});
    var GLW=null;if(GW.length){var gp2=[],gu=[];GW.forEach(function(p,n){gp2.push(p[0],p[1],p[2]);gu.push(GWu[n][0],GWu[n][1]);});var gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(gp2,3));gg.setAttribute('uv',new THREE.Float32BufferAttribute(gu,2));gg.computeVertexNormals();gg.computeBoundingSphere();GLW=new THREE.Mesh(gg,glowM);GLW.renderOrder=2;GLW.visible=false;Gc.add(GLW);}
    // 測速照相桿
    var CAMm=inst(GCam,poleM,2,sph,true);SCAM.forEach(function(sc){var ic=Math.round(sc[0]/DS);if(ic<r0||ic>=r1)return;var ty=sideType(ic,sc[1]),lat=sc[1]*8.4;P(ic,lat,0,q3);put(CAMm,q3.x,own(ic,lat)-.2,q3.z,1,1,-TH[ic]+(sc[1]>0?0:Math.PI),1,1,1);});
    // ---- 近處 3D 植物（依路段分區） ----
    var TB=inst(GB,MB,170,sph,true),TC=inst(GC,MCd,170,sph,true),TS=inst(GSh,MS,200,sph,true),TG=inst(GSu,MG,300,sph,false);
    for(s=r0*DS+3;s<r1*DS;s+=1.1){i=Math.round(s/DS);var cu=curv(i);
      var zA=s<M.leiyin?0:s<M.shibafen?1:s<M.sulfur?2:3,pT=[.40,.45,.34,.14][zA],pG=[.22,.14,.12,.08][zA],pS=[.22,.26,.22,.12][zA],pC=[.5,.45,.4,.2][zA];
      for(var side=0;side<2;side++){var sd=side?1:-1,ty=sideType(i,sd),up=ty==='g',inside=(Math.abs(cu)>.004)&&((cu>0)===(sd>0)),lat,x,z,y,ol=outLat(i,sd);
        var wo=WO(i);if(rnd()<pG){lat=(up?7.2+Math.pow(rnd(),1.6)*20:7.2+Math.pow(rnd(),1.4)*14)+wo;if(lat>ol-.5&&lat<17.5)continue;P(i,sd*lat,0,q3);x=q3.x;z=q3.z;if(occV(x,z))continue;y=gY(i,sd,lat,x,z);var sc=.75+rnd()*.6;
          put(TG,x,y-.05,z,sc,sc*(.85+rnd()*.4),rnd()*6.28,.9+rnd()*.15,.9+rnd()*.1,.85);}
        if(rnd()<pS){lat=(up?7.5:7.8)+rnd()*14;if(ty==='s')lat+=2;if(inside&&lat<13)lat+=6;lat+=wo;P(i,sd*lat,0,q3);x=q3.x;z=q3.z;if(occV(x,z))continue;y=gY(i,sd,lat,x,z);var sc2=.8+rnd()*.8;put(TS,x,y-.15,z,sc2,sc2*(.8+rnd()*.4),rnd()*6.28,.8+rnd()*.3,.85+rnd()*.25,.8+rnd()*.2);}
        if(rnd()<pT){lat=(up?13:16)+Math.pow(rnd(),1.3)*(up?40:30);if(inside&&lat<20)lat+=8;lat+=wo;if(lat>ol&&lat<17.5)lat=17.6;P(i,sd*lat,0,q3);x=q3.x;z=q3.z;if(occV(x,z))continue;y=gY(i,sd,lat,x,z);
          if(up&&lat-wo<17)continue;if(nearRoad(x,z,i,9)||inViewCone(x,z))continue;
          var tc=rnd()<(up?.55:.4)*pC/.45?TC:TB,h=tc===TC?1.25+rnd()*.85:1.05+rnd()*.85,v=.78+rnd()*.35;put(tc,x,y-.3,z,h*(.85+rnd()*.3),h,rnd()*6.28,v*(tc===TC?.95:1),v*(1+rnd()*.15),v*.95);}
        // 山路旁零星楓香／山櫻都不屬於巴拉卡，已移除
      }}
    // ---- 建築（本區的民宅合併成一個網格） ----
    var K=v10cKit();(BLDC[ci]||[]).forEach(function(B){house(K,B);});
    var Gb=new THREE.Group(),bg=K.geo();if(bg){var bm=new THREE.Mesh(bg,bldM);bm.castShadow=true;bm.receiveShadow=true;Gb.add(bm);Gc.userData.bmesh=bm;}
    var Gv=new THREE.Group();[TB,TC,TS,tpl,LPm,LNm,CAMm,dl].forEach(function(M){fin(M,Gv);});if(WIRE)Gv.add(WIRE);[posts,refl].forEach(function(M){fin(M,Gn);});
    // v13.3：樹的遠近兩種模型。區塊離鏡頭夠遠 → 換成簡化版網格（共用同一份擺放位置與顏色，不多畫一次）
    var LOD=[],castL=[];[[TB,GBF,1],[TC,GCF,1]].forEach(function(p2){var M=p2[0];if(!M.count)return;
      var W=new THREE.InstancedMesh(geoFor(p2[1],sph),M.material,1);W.instanceMatrix=M.instanceMatrix;W.instanceColor=M.instanceColor;W.count=M.count;W.receiveShadow=true;W.visible=false;Gv.add(W);
      if(p2[2])castL.push(M);LOD.push([M,W,!!p2[3]]);});
    // 距離用「離本區路面最近的點」算（包圍球太大，會把整段 200 m 都當成近處）
    var RP=[];for(var rp=r0;rp<=r1;rp+=5)RP.push(PX[rp],PZ[rp]);
    var Gg=new THREE.Group();fin(TG,Gg);Gc.add(Gv,Gg,Gn,Gb);
    var cast=castL.concat([TS,posts,dl,tpl,LPm,CAMm]).concat(Gc.children.filter(function(o){return o.isMesh&&(o.material===railMat||o.material===wallM2);}));if(Gb.children[0])cast.push(Gb.children[0]);
    Gc.userData={veg:Gv,grass:Gg,near:Gn,bld:Gb,glow:GLW,sph:sph,cast:cast,x:[],lod:LOD,rp:RP};
    G.add(Gc);CHUNKS.push(Gc);}
  yield .76;var T2=performance.now();

  // ================= 外圍高度場網格（每塊 300 m）＋遠景片狀樹林 =================
  var n1=NC+1;
  for(var tzi2=0;tzi2<TZ;tzi2++)for(var txi2=0;txi2<TX;txi2++){if(!TCOV[tzi2*TX+txi2])continue;yield .76+.14*(tzi2*TX+txi2)/(TX*TZ);var tx=x0+txi2*TS_,tz=z0+tzi2*TS_;
    var pos=new Float32Array(n1*n1*3),uv=new Float32Array(n1*n1*2),col=new Float32Array(n1*n1*3),blA=new Float32Array(n1*n1),idx=[],o={},DN=new Float32Array(n1*n1);
    var cb0=txi2*NC,cr0=tzi2*NC;
    for(a=0;a<n1;a++)for(b=0;b<n1;b++){var gi3=(cr0+a)*GX+(cb0+b),px=tx+b*GS,pz=tz+a*GS,kk2=a*n1+b,hh=GH[gi3],dn2=GD[gi3],jn=GJ[gi3];DN[kk2]=dn2;
      pos[kk2*3]=px;pos[kk2*3+1]=hh;pos[kk2*3+2]=pz;uv[kk2*2]=px/3.4;uv[kk2*2+1]=pz/3.4;
      var dnh=jn>=0?upv(jn,latOf(jn,px,pz)<0?-1:1)<=.12:true;terCol(px,pz,hh,dn2,dnh,o);col[kk2*3]=o.r;col[kk2*3+1]=o.g;col[kk2*3+2]=o.b;}
    for(a=0;a<n1;a++)for(b=0;b<n1;b++){var k0=a*n1+b,hx=pos[(a*n1+Math.min(NC,b+1))*3+1]-pos[(a*n1+Math.max(0,b-1))*3+1],hz=pos[(Math.min(NC,a+1)*n1+b)*3+1]-pos[(Math.max(0,a-1)*n1+b)*3+1];
      var sl=Math.hypot(hx,hz)/(2*GS);blA[k0]=Math.min(1,Math.max(0,(sl-.75)*2.2));}
    for(a=0;a<NC;a++)for(b=0;b<NC;b++){var A0=a*n1+b,B0=A0+1,C0=A0+n1,D0=C0+1;idx.push(A0,C0,B0,B0,C0,D0);}
    var tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(pos,3));tg.setAttribute('uv',new THREE.BufferAttribute(uv,2));tg.setAttribute('color',new THREE.BufferAttribute(col,3));tg.setAttribute('bl',new THREE.BufferAttribute(blA,1));
    tg.setIndex(idx);tg.computeVertexNormals();tg.computeBoundingSphere();
    var Gt=new THREE.Group(),tm=new THREE.Mesh(tg,terMatT);tm.receiveShadow=true;Gt.add(tm);
    var bsph=tg.boundingSphere.clone();bsph.radius+=20;var BBm=inst(GBB,MBB,560,bsph,false);
    for(q=0;q<1000&&BBm.count<560;q++){var fx=tx+rnd()*TS_,fz=tz+rnd()*TS_,ia=Math.min(NC-1,Math.floor((fz-tz)/GS)),ib=Math.min(NC-1,Math.floor((fx-tx)/GS)),kk3=ia*n1+ib;
      if(DN[kk3]<36||blA[kk3]>.55||inViewCone(fx,fz))continue;var fy=pos[kk3*3+1];if(fy<40)continue;if(FLAT.length&&inPad(fx,fz,6))continue;
      var jn2=GJ[(cr0+ia)*GX+(cb0+ib)],ss=jn2>=0?jn2*DS:(fy>300?0:5000),pk=ss<M.leiyin?1:ss<M.sulfur?.8:.5;if(fy<90)pk*=.5;if(rnd()>pk)continue;
      var cedar=rnd()<(ss<M.leiyin?.5:.25),hh2=(cedar?9:7)+rnd()*6,vv=.72+rnd()*.4;put(BBm,fx,fy-.6,fz,(cedar?-1:1)*hh2*(cedar?.75:1.15),hh2,0,vv*.92,vv,vv*.9);}
    fin(BBm,Gt);Gt.userData.sph=bsph;G.add(Gt);TILES.push(Gt);}
  // ================= 30 m 區域地形（外圍更遠處；被 7.5 m 高度場蓋住的格子不畫） =================
  var RG=null,RBB=null;(function(){var nx=hf.nx,nz=hf.nz,Hh=hf.H,Dd=hf.D,n=nx*nz,pos=new Float32Array(n*3),col=new Float32Array(n*3),uv=new Float32Array(n*2),bl=new Float32Array(n),idx=[],o={};
    for(var r=0;r<nz;r++)for(var c=0;c<nx;c++){var kk=r*nx+c,x=hf.x0+c*hf.G,z=hf.z0+r*hf.G,h=Hh[kk];pos[kk*3]=x;pos[kk*3+1]=h;pos[kk*3+2]=z;terCol(x,z,h,Math.min(Dd[kk],2000),true,o);col[kk*3]=o.r;col[kk*3+1]=o.g;col[kk*3+2]=o.b;}
    for(r=0;r<nz;r++)for(c=0;c<nx;c++){var k0=r*nx+c,hx=Hh[r*nx+Math.min(nx-1,c+1)]-Hh[r*nx+Math.max(0,c-1)],hz=Hh[Math.min(nz-1,r+1)*nx+c]-Hh[Math.max(0,r-1)*nx+c];bl[k0]=Math.min(.3,Math.max(0,(Math.hypot(hx,hz)/(2*hf.G)-.75)*.7));}   // v12b-5：遠山坡不再露出灰色岩壁（岩石貼圖最多混 30%），整片是林地綠
    for(r=0;r<nz-1;r++)for(c=0;c<nx-1;c++){var xm=hf.x0+(c+.5)*hf.G,zm=hf.z0+(r+.5)*hf.G,ti=Math.floor((xm-x0)/TS_),tj=Math.floor((zm-z0)/TS_);if(ti>=0&&tj>=0&&ti<TX&&tj<TZ&&TCOV[tj*TX+ti])continue;
      var A0=r*nx+c,B0=A0+1,C0=A0+nx,D0=C0+1;idx.push(A0,C0,D0,A0,D0,B0);}   // 對角線 (0,0)–(1,1)，與 sampleH 內插一致
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('bl',new THREE.BufferAttribute(bl,1));
    g.setIndex(idx);g.computeVertexNormals();var nrm=g.attributes.normal;var up=0;for(var q2=0;q2<nrm.count;q2+=97)up+=nrm.getY(q2);
    if(up<0){var ia2=g.index.array;for(var q3i=0;q3i<ia2.length;q3i+=3){var tt=ia2[q3i+1];ia2[q3i+1]=ia2[q3i+2];ia2[q3i+2]=tt;}g.computeVertexNormals();}
    g.computeBoundingSphere();RG=new THREE.Mesh(g,terMatT);RG.receiveShadow=true;RG.frustumCulled=false;G.add(RG);
    // 遠山片狀樹林
    var cap=4200;RBB=new THREE.InstancedMesh(GBB,MBB,cap);RBB.count=0;RBB.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3);RBB.frustumCulled=false;
    for(var kq=0;kq<40000&&RBB.count<cap;kq++){var fx=hf.x0+v10hash(kq*1.13+.5)*(nx-1)*hf.G,fz=hf.z0+v10hash(kq*2.71+.3)*(nz-1)*hf.G,ti2=Math.floor((fx-x0)/TS_),tj2=Math.floor((fz-z0)/TS_);
      if(ti2>=0&&tj2>=0&&ti2<TX&&tj2<TZ&&TCOV[tj2*TX+ti2])continue;if(inViewCone(fx,fz))continue;var h0=hb(fx,fz);if(h0<60||h0>820)continue;var c0=Math.round((fx-hf.x0)/hf.G),r0=Math.round((fz-hf.z0)/hf.G);if(bl[r0*nx+c0]>.6)continue;
      var cedar=v10hash(kq*5.3)<.4,hh=(cedar?11:9)+v10hash(kq*7.7)*8,vv=.62+v10hash(kq*3.1)*.35;dummy.position.set(fx,h0-.8,fz);dummy.rotation.set(0,0,0);dummy.scale.set((cedar?-1:1)*hh*(cedar?.75:1.15),hh,hh);dummy.updateMatrix();
      RBB.setMatrixAt(RBB.count,dummy.matrix);tmpC.setRGB(vv*.9,vv,vv*.88);RBB.setColorAt(RBB.count++,tmpC);}
    RBB.instanceMatrix.needsUpdate=true;G.add(RBB);})();
  yield .9;var T3=performance.now();

  // ================= 地標與特色景物（合併成少數網格） =================
  var LM=new THREE.Group();G.add(LM);var LK=v10cKit(),lc=LK.lc,LMP=[],LMSIGN=[];
  var allSph=new THREE.Sphere(new THREE.Vector3(cx,PY[0]/2,cz),6000);
  var HE=inst(GHe,MS,260,allSph,true);
  function hedgeLine(x0_,z0_,x1_,z1_,y,h,wd){var L2=Math.hypot(x1_-x0_,z1_-z0_),n=Math.max(1,Math.round(L2/1.6)),ry=-Math.atan2(z1_-z0_,x1_-x0_);for(var k2=0;k2<n;k2++){var u=(k2+.5)/n;dummy.position.set(x0_+(x1_-x0_)*u,y,z0_+(z1_-z0_)*u);dummy.rotation.set(0,ry,0);dummy.scale.set(L2/n*1.08,h,wd);dummy.updateMatrix();
      if(HE.count<260){dummy.position.y=surfY(dummy.position.x,dummy.position.z)-.05;dummy.updateMatrix();HE.setMatrixAt(HE.count,dummy.matrix);tmpC.setRGB(.9+v10hash(k2+x0_)*.2,1,.9);HE.setColorAt(HE.count++,tmpC);}}}
  function loc(o,a,b){var c=Math.cos(o.rot),sn=Math.sin(o.rot);return [o.x+a*c-b*sn,o.z+a*sn+b*c];}
  [HE].forEach(function(M){fin(M,LM);});
  var lg=LK.geo();if(lg){var lmM=new THREE.Mesh(lg,bldM);lmM.castShadow=true;lmM.receiveShadow=true;LM.add(lmM);}
  // 招牌（大門架＋路邊綠牌，同 v9）
  var nC0=G.children.length;sign('竹子湖',34,'#1b6b3a',0,true,G,2.8);sign('終點',FIN,'#b3261e',0,true,G,2.8);   // v12b-4：大門架抬高（牌面中心約路面 +10.5 m），追車鏡頭不再被擋
  function sign2(text,s0,side){var tex=cvs(256,96,function(g){g.fillStyle='#1b6b3a';g.fillRect(0,0,256,96);g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(5,5,246,86);g.fillStyle='#fff';g.font='bold 52px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,128,50);});
    var i0=Math.round(s0/DS),lat=side*(8.6+WO(i0));P(i0,lat,0,q3);var gy=Math.max(PY[i0],gY(i0,side,Math.abs(lat),q3.x,q3.z)),cy=Math.max(PY[i0]+3.4,gy+2.4),m=new THREE.Mesh(new THREE.PlaneGeometry(5.6,2.1),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));   // 牌面底緣 ≥ 路面+2.35 m、≥ 地面+1.35 m，高於護欄頂
    m.position.set(q3.x,cy,q3.z);m.rotation.y=-TH[i0]-Math.PI/2;G.add(m);var h2=cy-1.05-gy+.3,pm=new THREE.Mesh(new THREE.BoxGeometry(.2,h2,.2),new THREE.MeshLambertMaterial({color:C(0x888888)}));pm.position.set(q3.x,gy-.3+h2/2,q3.z);G.add(pm);}
  sign2('雷隱橋',M.leiyin-20,1);sign2('風尾',M.fengwei-20,-1);sign2('十八份',M.shibafen-20,1);sign2('硫磺谷',M.sulfur-20,-1);
  var SIGNM=[];for(var sc0=nC0;sc0<G.children.length;sc0++){var so=G.children[sc0];so.traverse(function(o2){if(o2.material&&o2.material.isMeshBasicMaterial&&o2.material.map)SIGNM.push(o2.material);});}
  // 彎道導標
  var chev=[0,1].map(function(k2){var im=new THREE.InstancedMesh(new THREE.PlaneGeometry(1.5,1.5),new THREE.MeshBasicMaterial({map:chevTex[k2],side:THREE.DoubleSide}),320);im.count=0;G.add(im);return im;});
  for(var ic=0;ic<N;ic+=5){var c1=T[ic];if(Math.abs(c1)<0.016)continue;var k3=c1>0?0:1,im2=chev[k3];if(im2.count>=320)continue;P(ic,(c1>0?-1:1)*(7.35+WO(ic)),1.5,q3);dummy.position.set(q3.x,q3.y,q3.z);dummy.rotation.set(0,-TH[ic]-Math.PI/2,0);dummy.scale.set(1,1,1);dummy.updateMatrix();im2.setMatrixAt(im2.count++,dummy.matrix);}
  // 路燈光點（夜晚）、民宅窗戶光點（遠處也看得到）
  var lampPts=[];LAMPS.forEach(function(Lp){var ty=sideType(Lp.i,Lp.sd);P(Lp.i,Lp.sd*((ty==='r'?6.45:6.8)+WO(Lp.i))-Lp.sd*2.85,7.85,q3);lampPts.push(q3.x,q3.y+(ty==='r'?-.15:0),q3.z);});
  var lampGlow=points(lampPts,5,0xffa85a,true,G);

  (function(){var lg2=LK.geo();if(lg2){var lmM2=new THREE.Mesh(lg2,bldM);lmM2.castShadow=true;lmM2.receiveShadow=true;LM.add(lmM2);}})();   // 本段新增的建築（遊客服務站、牌坊、涼亭、農舍、電視塔）
  var LMK=yield* landmarksYT(G,{hf:hf,surfY:surfY,hb:hb,distRoad:distRoad,M:M,cx:cx,cz:cz});   // v15c：大景點全部在 05d-landmarks-yt.js
  v10bake(LM);v10cSweep(G,'yt');
  yield .95;var T4=performance.now();
  // ---------- 區塊距離裁切（視錐裁切交給 three，包圍球已設好） ----------
  var cpos=new THREE.Vector3(),QL={high:1,mid:.8,low:.6},ql=1;
  function cull(){cpos.copy(cam.position);var lim=(night?900:1650)*Math.max(.8,ql);
    for(var q2=0;q2<CHUNKS.length;q2++){var Cq=CHUNKS[q2],U=Cq.userData,sp=U.sph,dd=sp.center.distanceTo(cpos)-sp.radius;Cq.visible=dd<lim;if(!Cq.visible)continue;
      U.veg.visible=dd<(night?380:620)*ql;U.grass.visible=dd<240*ql;U.near.visible=dd<260;U.bld.visible=dd<1100;if(U.glow)U.glow.visible=night&&dd<420;var cs=dd<90;for(var t2=0;t2<U.cast.length;t2++)U.cast[t2].castShadow=cs;
      var thr=150*ql,far=dd>thr;if(!far){var rpa=U.rp,md=1e18;for(var k6=0;k6<rpa.length;k6+=2){var ex=rpa[k6]-cpos.x,ez=rpa[k6+1]-cpos.z,e2=ex*ex+ez*ez;if(e2<md)md=e2;}far=Math.sqrt(md)-60>thr;}
      for(t2=0;t2<U.lod.length;t2++){var LP=U.lod[t2],ok=!(LP[2]&&U.lo);LP[0].visible=ok&&!far;LP[1].visible=ok&&far;}}
    for(q2=0;q2<TILES.length;q2++){var sp2=TILES[q2].userData.sph;TILES[q2].visible=sp2.center.distanceTo(cpos)-sp2.radius<lim+200;}
  }
  // 選單空拍鏡頭用的地面高度改成新的地表
  t.groundY=function(i,lat){var al=Math.abs(lat);if(al<=HWr[i])return PY[i];if(al<=6.3+WO(i))return PY[i]-.1;if(al<=outLat(i,lat))return own(i,lat);P(i,lat,0,q4);return gridY(q4.x,q4.z);};
  var T5=performance.now();
  V10C_STATS={chunks:CHUNKS.length,tiles:TILES.length,inst:ALL.inst,houses:ALL.bld,lamps:LAMPS.length,walls:RWALL.length,pads:FLAT.length,
    regionalTris:RG?RG.geometry.index.count/3:0,farTrees:RBB?RBB.count:0,lm:LMP,
    ms:{plan:Math.round(T05-T0),hfield:Math.round(T1-T05),chunks:Math.round(T2-T1),tiles:Math.round(T3-T2),landmarks:Math.round(T4-T3),total:Math.round(T5-T0)}};
  // 夜空的橘色光暈方向＝路線終點方向（山下的城市；之後做燈海時再換成真正的盆地方位）
  var ex=PX[N-1]-PX[0],ez=PZ[N-1]-PZ[0],el=Math.hypot(ex,ez)||1;
  return {lamps:lampPts,quality:function(q2){ql=QL[q2]||1;RBB.visible=q2!=='low';LMK.quality(q2);var lo=q2==='low';CHUNKS.forEach(function(Cq){Cq.userData.lo=lo;(Cq.userData.x||[]).forEach(function(M2){M2.visible=!lo;});});},
    steam:LMK.steam,ENDX:LMK.ENDX,ENDZ:LMK.ENDZ,city:LMK.city,cx:cx,cz:cz,minY:minY,fog:[40,560,220,2600],H:H,
    frame:function(){v10U.time.value=performance.now()/1000;cull();LMK.frame();},
    sky:function(n){lampGlow.visible=n;V10C_BLDU.night.value=n?1:0;LMK.sky(n);
      setC(reflM.color,n?0xffb040:0xd08a1e);MBB.color.setScalar(n?.16:1);SIGNM.forEach(function(m){m.color.setScalar(n?.62:1);});LMSIGN.forEach(function(m){m.emissiveIntensity=n?.32:0;});
      lampLens.color.copy(n?new THREE.Color(4,2.9,1.5):new THREE.Color(.6,.6,.58));poleM.color.setScalar(n?.42:1);   // 夜晚電線桿／路燈桿被車燈照到會過亮，Bloom 會暈出淡方形光塊
      cull();}};
}

// v15b：農路段（猴崁產業道路）舊路面：柏油較暗、補丁與裂縫多、兩側青苔落葉、沒有黃色中線，只有很淡的斷續白邊線；橫向 8.24 m（半寬 3.5＋兩側矮牆底 0.62）
var FARMM=null;
function farmMats(){if(FARMM)return FARMM;var VM=v10mats(),RW=512,RH=2048,RLEN=40,W=8.24,ppm=RW/W,CX=RW/2,R0=v10hash;
  var c=document.createElement('canvas');c.width=RW;c.height=RH;var g=c.getContext('2d');g.fillStyle='#2a2b2c';g.fillRect(0,0,RW,RH);
  var tex=new THREE.CanvasTexture(c);tex.encoding=THREE.sRGBEncoding;tex.wrapS=THREE.ClampToEdgeWrapping;tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=MAXANI;
  v10img('asph_c',function(im){var x,y,jj,q;for(y=0;y<RH;y+=128)for(x=0;x<RW;x+=128)g.drawImage(im,x,y,128,128);
    g.fillStyle='rgba(16,16,14,.5)';g.fillRect(0,0,RW,RH);   // 整體較暗、較舊
    // 補丁（新舊不一：有的較黑、有的褪成灰）
    for(jj=0;jj<16;jj++){var pw=(.8+R0(jj*3.1+7)*2.6)*ppm,ph=(.8+R0(jj*5.7+7)*3.5)*RH/RLEN,px=R0(jj*7.3+7)*(RW-pw),py=R0(jj*9.1+7)*(RH-ph),dk=R0(jj*2.3+1)<.55;
      g.fillStyle=dk?'rgba(6,6,7,.2)':'rgba(110,108,100,.06)';g.fillRect(px,py,pw,ph);g.strokeStyle='rgba(10,10,10,.25)';g.lineWidth=1.3;g.strokeRect(px,py,pw,ph);}
    // 裂縫
    for(jj=0;jj<30;jj++){x=R0(jj*11.3+3)*RW;y=R0(jj*13.7+3)*RH;g.strokeStyle='rgba(8,8,9,.6)';g.lineWidth=1+R0(jj)*1.6;g.beginPath();g.moveTo(x,y);for(q=0;q<9;q++){x+=(R0(jj*17+q+3)-.5)*34;y+=8+R0(jj*19+q+3)*24;g.lineTo(x,y);}g.stroke();}
    // 兩側：青苔、泥土、落葉（越靠邊越多）
    [0,1].forEach(function(e){var x0=e?RW:0,dir=e?-1:1,gd=g.createLinearGradient(x0,0,x0+dir*1.3*ppm,0);gd.addColorStop(0,'rgba(58,66,34,.75)');gd.addColorStop(.45,'rgba(70,72,44,.35)');gd.addColorStop(1,'rgba(70,72,44,0)');g.fillStyle=gd;g.fillRect(e?RW-1.3*ppm:0,0,1.3*ppm,RH);
      for(jj=0;jj<260;jj++){var lx=x0+dir*Math.pow(R0(jj*2.1+e*9),1.8)*1.6*ppm,ly=R0(jj*3.3+e*5)*RH,cl=R0(jj*4.7+e);g.fillStyle=cl<.4?'rgba(70,56,36,.5)':(cl<.7?'rgba(52,62,32,.5)':'rgba(34,34,26,.45)');g.beginPath();g.ellipse(lx,ly,2+R0(jj)*5,2+R0(jj*1.7)*7,R0(jj*.3)*3,0,6.283);g.fill();}});
    // 輪跡（單線道：兩條磨亮的輪跡在中間附近）
    [-.85,.85].forEach(function(l){var cx=CX+l*ppm,gd=g.createLinearGradient(cx-26,0,cx+26,0);gd.addColorStop(0,'rgba(0,0,0,0)');gd.addColorStop(.5,'rgba(150,150,145,.08)');gd.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gd;g.fillRect(cx-26,0,52,RH);});
    // 很淡的斷續白邊線（路面邊緣內 0.15 m）
    [-1,1].forEach(function(e){var ex=CX+e*(3.5-.2)*ppm;for(y=0;y<RH;y+=4){if(vnoise(y/90,e*7,61)<.5)continue;g.fillStyle='rgba(200,200,190,'+(.05+R0(y*.71+e)*.07)+')';g.fillRect(ex-.05*ppm+(R0(y*.3)-.5)*2,y,.1*ppm,4);}});
    tex.needsUpdate=true;});
  var m=new THREE.MeshStandardMaterial({map:tex,roughness:.96,metalness:0,normalMap:VM.asphN,normalScale:new THREE.Vector2(1,1)}),ns=new THREE.Vector2(8*W/10.62,RLEN/1.25);
  v10setup(m,'v10roadF',function(s){s.uniforms.uNS={value:ns};s.fragmentShader='uniform vec2 uNS;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',chunk('normal_fragment_maps',['texture2D( normalMap, vUv )','texture2D( normalMap, vUv*uNS )']));});
  FARMM={road:m,RLEN:RLEN,W:W};return FARMM;}
