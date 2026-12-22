/* ================= v10b：陽金公路全線寫實場景 =================
   路面／排水溝／護欄：沿路分區（每 200 m 一區）；路旁 17.5 m 內用「沿路斷面」網格，
   更外面用「世界座標高度場」（每 300 m 一塊），兩者在 17.5 m 處取同一個高度接起來 → 沒有接縫、髮夾彎也不會折疊。
   看不到的區塊：靠正確的包圍球交給視錐裁切（陰影也一樣），再加距離裁切。 */
var V10_STATS=null;
function* sceneryYJ(G){   // v13.3：generator（見 sceneryBL）
  var i,j,k,s,q,minY=PY[N-1],minB=minY-14.5,cx=(PX[0]+PX[N-1])/2,cz=(PZ[0]+PZ[N-1])/2;
  var BRm=(BR0+BR1)/2,iBR=Math.round(BRm/DS),iB0=Math.floor(BR0/DS)-1,iB1=Math.ceil(BR1/DS)+1,S8=marks[2].s,MC=marks[1].s;
  function onBr(i){return i>=iB0&&i<=iB1;}
  function rnd1(n){return v10hash(n);}
  var seed=0;function rnd(){return v10hash(++seed*.917);}
  // ---------- 空間索引（每列） ----------
  var HS={},CS=40;for(i=0;i<N;i++){var kk=Math.floor(PX[i]/CS)+','+Math.floor(PZ[i]/CS);(HS[kk]||(HS[kk]=[])).push(i);}
  function rowsNear(x,z,rad){var out=[],c0=Math.floor(x/CS),c1=Math.floor(z/CS),rr=Math.ceil(rad/CS);
    for(var a=-rr;a<=rr;a++)for(var b=-rr;b<=rr;b++){var arr=HS[(c0+a)+','+(c1+b)];if(arr)for(var q=0;q<arr.length;q++)out.push(arr[q]);}return out;}
  var q3={};
  function latOf(j,x,z){var th=TH[j];return -(x-PX[j])*Math.sin(th)+(z-PZ[j])*Math.cos(th);}
  // ---------- 斷面高度（離路 lat 公尺） ----------
  function upv(i,sd){return -Math.cos(TH[i])*sd;}
  function own(i,lat){var sd=lat<0?-1:1,al=Math.abs(lat),u=upv(i,sd),s=i*DS;P(i,lat,0,q3);
    var f=s>SEA_S-80?1-.72*smoothstep(SEA_S-80,SEA_S+60,s):1;   // 金山端地勢變緩
    var nz=(vnoise(q3.x/22,q3.z/22,41)-.5)*2+(vnoise(q3.x/7,q3.z/7,42)-.5)*.6,y;
    if(u>0){var o=Math.max(0,al-6.25);y=PY[i]+.16*Math.min(1,u*4)+u*f*(.95*Math.min(o,7)+.6*Math.max(0,Math.min(o,40)-7)+.22*Math.max(0,o-40))+nz*Math.min(o,8)*.2*f;}
    else{var o2=Math.max(0,al-6.3);y=PY[i]-.1-(.3*Math.min(o2,2.5)+.62*Math.max(0,o2-2.5))*(-u)*f+nz*Math.min(o2,10)*.15*f;
      if(s>SEA_S-80)y=Math.max(y,minY-4-.04*Math.max(0,al-30));}   // 金山市區：平地
    return padYJ(q3.x,q3.z,y);}
  // v10c：溫泉會館平台只在很小範圍內整平（原本 22 m 漸變像整片台地），外圍用擋土牆；路旁斷面網格也一起套用
  function padYJ(x,z,h){if(!FLAT||!FLAT.length)return h;for(var fp=0;fp<FLAT.length;fp++){var F=FLAT[fp],dx=x-F.x,dz=z-F.z;if(Math.abs(dx)>F.r+7||Math.abs(dz)>F.r+7)continue;var fd=Math.sqrt(dx*dx+dz*dz);if(fd<F.r+7){var fw=1-smoothstep(F.r+.6,F.r+7,fd);h=h*(1-fw)+F.lv*fw;}}return h;}
  // ---------- 特殊地形：溪谷（馬槽橋）、八煙梯田、金山平地 ----------
  var bdx=Math.cos(TH[iBR]),bdz=Math.sin(TH[iBR]),bY=PY[iBR];
  // 溪谷只在橋的上下游各約 130 m 內，越遠越淺（不會切到別段路）
  function valley(x,z,h){var al=(x-PX[iBR])*bdx+(z-PZ[iBR])*bdz,lt=-(x-PX[iBR])*bdz+(z-PZ[iBR])*bdx;if(Math.abs(al)>140||Math.abs(lt)>135)return h;
    var bed=bY-36-.03*Math.abs(lt)+(vnoise(lt/30,1,51)-.5)*2,v=bed+Math.max(0,Math.abs(al)-14)*.85+(Math.abs(al)>14?(vnoise(x/14,z/14,52)-.5)*3:0),f=1-smoothstep(85,135,Math.abs(lt));
    return v<h?h+(v-h)*f:h;}
  var TER=[];   // 梯田：{x,z,ax,az,hl,hw,lv}
  (function(){var sd0=0,cnt=0;for(var s0=S8+40;s0<S8+520&&cnt<14;s0+=46){var i0=Math.round(s0/DS),u=upv(i0,1),sd=u<0?1:-1;
      for(var t=0;t<3&&cnt<14;t++){var lat=sd*(26+t*15);P(i0,lat,0,q3);if(nearRoad(q3.x,q3.z,i0,22))continue;var lv=own(i0,lat);TER.push({x:q3.x,z:q3.z,ax:Math.cos(TH[i0]),az:Math.sin(TH[i0]),hl:20,hw:6.5,lv:lv-.2,i:i0,lat:lat});cnt++;}}})();
  function inTer(x,z){for(var t=0;t<TER.length;t++){var T0=TER[t],dx=x-T0.x,dz=z-T0.z;if(Math.abs(dx*T0.ax+dz*T0.az)<T0.hl+4&&Math.abs(-dx*T0.az+dz*T0.ax)<T0.hw+4)return true;}return false;}
  function terrace(x,z,h){for(var t=0;t<TER.length;t++){var T0=TER[t],dx=x-T0.x,dz=z-T0.z,a=Math.abs(dx*T0.ax+dz*T0.az),b=Math.abs(-dx*T0.az+dz*T0.ax);
      if(a<T0.hl+5&&b<T0.hw+5){var w=Math.min(1,Math.max(0,Math.min(T0.hl+5-a,T0.hw+5-b)/5));h=h*(1-w)+T0.lv*w;}}return h;}
  // ---------- 世界高度場 H(x,z)：混合最近兩條路段的斷面，再壓在別段路面下 ----------
  var HJ=0,HD=0;   // 最近一次查詢的最近列與距離
  function refine(x,z,j){var bj=j,bd=1e18;for(var t=Math.max(0,j-3);t<=Math.min(N-1,j+3);t++){var dx=x-PX[t],dz=z-PZ[t],d=dx*dx+dz*dz;if(d<bd){bd=d;bj=t;}}return [bj,bd];}
  var _lg=[0,0,0,0],_ld=[0,0,0,0];
  function Hq(x,z,cands){var d1=1e18,j1=-1,i0,j,d,dx,dz,n=0,k2;for(i0=0;i0<cands.length;i0++){j=cands[i0];dx=x-PX[j];dz=z-PZ[j];d=dx*dx+dz*dz;if(d<d1){d1=d;j1=j;}}
    if(j1<0){HJ=0;HD=1e9;return minB;}var rf=refine(x,z,j1);j1=rf[0];d1=Math.sqrt(rf[1]);HJ=j1;HD=d1;_lg[0]=j1;_ld[0]=d1;n=1;
    // 其他路段（彼此相隔 >35 列）最多再取 3 條，距離權重＋平滑淡出 → 高度場連續、不會出現垂直斷崖
    for(var pass=0;pass<3;pass++){var bd=1e18,bj=-1;for(i0=0;i0<cands.length;i0++){j=cands[i0];var ok=true;for(k2=0;k2<n;k2++)if(Math.abs(j-_lg[k2])<35){ok=false;break;}if(!ok)continue;dx=x-PX[j];dz=z-PZ[j];d=dx*dx+dz*dz;if(d<bd){bd=d;bj=j;}}
      if(bj<0)break;rf=refine(x,z,bj);var dd=Math.sqrt(rf[1]);if(dd>d1+260)break;_lg[n]=rf[0];_ld[n]=dd;n++;}
    var sw=0,sh=0;for(k2=0;k2<n;k2++){var w=(1/(Math.pow(_ld[k2],3)+8))*(k2===0?1:1-smoothstep(d1+120,d1+260,_ld[k2]));sw+=w;sh+=w*own(_lg[k2],latOf(_lg[k2],x,z));}
    var h=sh/sw;
    h=valley(x,z,h);if(TER.length)h=terrace(x,z,h);h=padYJ(x,z,h);
    if(d1<20){var nr=rowsNear(x,z,12);for(i0=0;i0<nr.length;i0++){j=nr[i0];dx=x-PX[j];dz=z-PZ[j];d=Math.sqrt(dx*dx+dz*dz);if(onBr(j)){if(d<9.5){var limB=PY[j]-1.8-.4*Math.max(0,d-6.5);if(h>limB)h=limB;}continue;}   /* v11b.2：橋頭地形不得高過橋面（原本馬槽橋出口左側草地蓋到路上） */
      if(d<10){var lim=PY[j]-.65-.3*Math.max(0,d-6.5);if(h>lim)h=lim;}}}
    return Math.max(h,minB);}
  function sub3(a){var o=[];for(var t=0;t<a.length;t++)if(a[t]%3===0)o.push(a[t]);return o;}
  function H(x,z){return Hq(x,z,sub3(rowsNear(x,z,240)));}
  // 看得到的地表高度：在任一段路的 17.5 m 內，表面是那段路的斷面網格
  function surfY(x,z){var h=H(x,z);if(HD<17.5&&!onBr(HJ))return own(HJ,latOf(HJ,x,z));return gridY(x,z);}
  // 高度場（遠景）：在路旁 17.5 m 內壓低到斷面網格底下（避免兩層重疊閃爍），17.5 m 處兩者同高
  // v10c 修正：外圍高度場在「任何一段路」的路旁網格範圍內都壓到網格底下（髮夾彎兩段路之間，原本會從下段的網格穿出來）
  function Ht(x,z,cands){var h=Hq(x,z,cands),hj=HJ,hd=HD;if(hd<17.5&&!onBr(hj))h-=(17.5-hd)*.3+.0;
    if(hd<24){var rr=rowsNear(x,z,20),seen=[hj];for(var q=0;q<rr.length;q++){var j=rr[q];if(onBr(j))continue;var ok=true;for(var k2=0;k2<seen.length;k2++)if(Math.abs(j-seen[k2])<20){ok=false;break;}if(!ok)continue;
      var rf=refine(x,z,j);j=rf[0];var d=Math.sqrt(rf[1]);if(d>=17.5)continue;seen.push(j);var lt=latOf(j,x,z);h=Math.min(h,own(j,lt)-.3-(17.5-d)*.1);}}
    HJ=hj;HD=hd;return h;}

  // ---------- 材質（v10c：抽成 v10mats() 與仰德共用） ----------
  var VM=v10mats(),grassC=VM.grassC,grassN=VM.grassN,grassR=VM.grassR,rockC=VM.rockC,rockN=VM.rockN,rockR=VM.rockR,concC=VM.concC,concN=VM.concN,concR=VM.concR,asphN=VM.asphN,terMat=VM.terMat,terMatT=VM.terMatT,roadTexP=VM.roadTexP,roadRP=VM.roadRP,RLEN=VM.RLEN,roadMatP=VM.roadMatP,concMat=VM.concMat,concMatV=VM.concMatV,railMat=VM.railMat,postMat=VM.postMat,reflM=VM.reflM,dlMat=VM.dlMat,poleM=VM.poleM,wireM=VM.wireM,MB=VM.MB,MCd=VM.MCd,MS=VM.MS,MG=VM.MG,MBB=VM.MBB,GB=VM.GB,GC=VM.GC,GSh=VM.GSh,GSu=VM.GSu,GBB=VM.GBB,poleG=VM.poleG,boxG=VM.boxG,postG=VM.postG,reflG=VM.reflG,dlG=VM.dlG;

  // 每個區塊自己的包圍球（共用頂點資料、只換包圍球）→ 視錐與陰影都能正確裁切 InstancedMesh
  function geoFor(base,sph){var g2=new THREE.BufferGeometry();for(var a in base.attributes)g2.setAttribute(a,base.attributes[a]);if(base.index)g2.setIndex(base.index);g2.boundingSphere=sph.clone();g2.boundingBox=null;return g2;}
  var CHUNKS=[],TILES=[],ALL={tri:0,inst:0};
  function inst(geo,mat,cap,sph,cast){var m=new THREE.InstancedMesh(geoFor(geo,sph),mat,cap);m.count=0;m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3);m.castShadow=!!cast;m.receiveShadow=true;m.frustumCulled=true;return m;}
  function put(M,x,y,z,sx,sy,ry,cr,cg,cb){if(M.count>=M.instanceMatrix.count)return false;dummy.position.set(x,y,z);dummy.rotation.set(0,ry,0);dummy.scale.set(sx,sy,Math.abs(sx));dummy.updateMatrix();
    M.setMatrixAt(M.count,dummy.matrix);tmpC.setRGB(cr,cg,cb);M.setColorAt(M.count,tmpC);M.count++;return true;}
  function fin(M,Gc){if(!M.count)return;M.instanceMatrix.needsUpdate=true;M.instanceColor.needsUpdate=true;Gc.add(M);ALL.inst+=M.count;}

  // ---------- 每列的斷面型式：上坡側＝排水溝，其他＝護欄 ----------
  var SIDE=[];for(i=0;i<N;i++){var uu=0,nn=0;for(j=Math.max(0,i-6);j<=Math.min(N-1,i+6);j++){uu+=-Math.cos(TH[j]);nn++;}uu/=nn;SIDE.push(uu>.25?1:(uu<-.25?-1:0));}   // 1：sd=+1 是上坡
  function isUp(i,sd){return SIDE[i]===sd;}
  // 建築物的平台（溫泉會館：路旁稍低處整平，從路上看得到屋頂）
  var FLAT=[],LODGE=[];[[MC-245,21],[MC-212,25],[MC-178,20]].forEach(function(hs){var i0=Math.round(hs[0]/DS),sd=-(SIDE[i0]||1);P(i0,sd*hs[1],0,q3);
    if(nearRoad(q3.x,q3.z,i0,14))return;var lv0=Math.min(PY[i0]-2.4,H(q3.x,q3.z)+.6);FLAT.push({x:q3.x,z:q3.z,r:10,lv:lv0});LODGE.push([q3.x,lv0,q3.z,i0]);});
  function curv(i){var m=0;for(var j=Math.max(0,i-12);j<=Math.min(N-1,i+20);j+=2)if(Math.abs(T[j])>Math.abs(m))m=T[j];return m;}
  function zoneTint(x,z,i,al,dn,o){var n=vnoise(x/40,z/40,44),dry=Math.max(0,Math.min(1,(n-.35)*2)),zn=zoneOf(i*DS),s=i*DS;
    var tr=.95+.1*n,tg=1,tb=.85;var dk=zn===0?1:(zn===1?.82:(zn===2?.9:.95));dry*=zn===0?1:(zn===1?.35:.6);
    tr+=dry*.2;tg+=dry*.05;tb-=dry*.12;tr*=dk;tg*=dk;tb*=dk;
    var sf=sulfur(x,z);if(sf>0){tr+=(1.25-tr)*sf;tg+=(1.18-tg)*sf;tb+=(.78-tb)*sf;}
    if(al>30){var f=smoothstep(30,80,al)*(dn?1:.7);tr*=1-.5*f;tg*=1-.38*f;tb*=1-.5*f;}
    o.r=lin(Math.min(1.25,tr)*.86);o.g=lin(Math.min(1.25,tg)*.86);o.b=lin(Math.min(1.25,tb)*.86);}
  // 小油坑硫氣孔（上坡側坡面）
  var VENTS=[];[[60,24],[95,32],[140,20],[175,38],[230,28],[290,44],[330,26]].forEach(function(v){var i0=Math.round(v[0]/DS),sd=SIDE[i0]||(upv(i0,1)>0?1:-1);P(i0,sd*v[1],0,q3);VENTS.push({x:q3.x,z:q3.z,i:i0,lat:sd*v[1]});});
  function sulfur(x,z){var m=0;for(var t=0;t<VENTS.length;t++){var dx=x-VENTS[t].x,dz=z-VENTS[t].z,d=dx*dx+dz*dz;m=Math.max(m,Math.exp(-d/(2*17*17)));}return m>.08?Math.min(1,m*1.3):0;}

  var x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(i=0;i<N;i++){x0=Math.min(x0,PX[i]);x1=Math.max(x1,PX[i]);z0=Math.min(z0,PZ[i]);z1=Math.max(z1,PZ[i]);}
  var TS_=300,GS=7.5,NC=TS_/GS,MAR=380;x0=Math.floor((x0-MAR)/TS_)*TS_;z0=Math.floor((z0-MAR)/TS_)*TS_;x1+=MAR;z1+=MAR;
  // 全域高度場：先算整張，再把離路 24 m 以外的地方平滑幾次（自然山坡），最後切成 300 m 一塊
  var GX=Math.ceil((x1-x0)/TS_)*NC+1,GZ=Math.ceil((z1-z0)/TS_)*NC+1,GH=new Float32Array(GX*GZ),GD=new Float32Array(GX*GZ),GJ=new Int32Array(GX*GZ),GU=new Uint8Array(GX*GZ);
  yield .15;for(var tzz=z0;tzz<z1;tzz+=TS_)for(var txx=x0;txx<x1;txx+=TS_){yield .15+.25*(tzz-z0)/(z1-z0);var ccx0=txx+TS_/2,ccz0=tzz+TS_/2,cl=sub3(rowsNear(ccx0,ccz0,TS_*.71+MAR+60));if(!cl.length)continue;
    var c0=Math.round((txx-x0)/GS),r0z=Math.round((tzz-z0)/GS);for(var a=0;a<=NC;a++)for(var b=0;b<=NC;b++){var gi=(r0z+a)*GX+(c0+b);if(r0z+a>=GZ||c0+b>=GX||GU[gi])continue;var px=x0+(c0+b)*GS,pz=z0+(r0z+a)*GS;
      GH[gi]=Ht(px,pz,cl);GD[gi]=HD;GJ[gi]=HJ;GU[gi]=1;}}
  for(var it=0;it<3;it++){yield .4+.02*it;var GH2=GH.slice();for(var gz=1;gz<GZ-1;gz++)for(var gx=1;gx<GX-1;gx++){var gi2=gz*GX+gx;if(!GU[gi2]||GD[gi2]<24)continue;
      var w=Math.min(1,(GD[gi2]-24)/30),av=(GH[gi2-1]+GH[gi2+1]+GH[gi2-GX]+GH[gi2+GX]+GH[gi2-GX-1]+GH[gi2-GX+1]+GH[gi2+GX-1]+GH[gi2+GX+1]+GH[gi2]*2)/10;GH2[gi2]=Math.max(minB,GH[gi2]*(1-w)+av*w);}GH=GH2;}
  // 地表高度（與實際網格一致）：17.5 m 內＝斷面網格；外面＝平滑後的高度場（雙線性）
  function gridY(x,z){var fx=(x-x0)/GS,fz=(z-z0)/GS,c=Math.floor(fx),r=Math.floor(fz);if(c<0||r<0||c>=GX-1||r>=GZ-1)return H(x,z);fx-=c;fz-=r;var k=r*GX+c;
    if(!GU[k]||!GU[k+1]||!GU[k+GX]||!GU[k+GX+1])return H(x,z);if(fx+fz<=1)return GH[k]+(GH[k+1]-GH[k])*fx+(GH[k+GX]-GH[k])*fz;return GH[k+GX+1]+(GH[k+GX]-GH[k+GX+1])*(1-fx)+(GH[k+1]-GH[k+GX+1])*(1-fz);   /* v10c：跟地形網格三角形一致 */}
  // ================= 沿路區塊 =================
  var CHR=100;   // 每區 100 列 = 200 m
  var LST=[0,.7,1.6,2.8,4.4,6.6,9.4,11.25];   // 斷面網格（從內緣往外的距離）；最後一欄 = 17.5 m 接世界高度場
  var VSTEAM=[];
  // v10c 修正：髮夾彎／兩段路靠近處，路旁斷面網格只延伸到兩段路的中線（原本兩段網格互相疊在一起）
  var OUTJ=[new Float32Array(N),new Float32Array(N)];(function(){var t1={};for(var i=0;i<N;i++)for(var e=0;e<2;e++){var sd=e?1:-1,lim=17.5;
      for(var la=7;la<=17.5;la+=1){P(i,sd*la,0,t1);var c=rowsNear(t1.x,t1.z,24),bad=false;for(var q=0;q<c.length;q++){var j=c[q];if(Math.abs(j-i)<12)continue;if(Math.hypot(t1.x-PX[j],t1.z-PZ[j])<la+.5){bad=true;break;}}if(bad){lim=Math.max(7,la-1);break;}}OUTJ[e][i]=lim;}
    for(var e2=0;e2<2;e2++){var A=OUTJ[e2],B=A.slice();for(i=0;i<N;i++){var m=A[i];for(var j=Math.max(0,i-6);j<=Math.min(N-1,i+6);j++)m=Math.min(m,A[j]);B[i]=m;}OUTJ[e2]=B;}})();
  function stripSc(i,sd,lat0){return Math.min(1,(OUTJ[sd>0?1:0][i]-lat0)/11.25);}
  // v10c 修正：植物高度取「實際畫出來的地表」（路旁斷面網格依欄位線性內插、外面用高度場）→ 不再浮空
  var _gq={};function colY(i,sd,lat0,c){var L=lat0+LST[c]*stripSc(i,sd,lat0);if(c===0)return isUp(i,sd)?PY[i]+.15:PY[i]-.08;P(i,sd*L,0,_gq);if(c===LST.length-1)return H(_gq.x,_gq.z);return own(i,sd*L);}
  function gY(i,sd,lat,x,z){var up=isUp(i,sd),lat0=up?6.25:5.62,sc=stripSc(i,sd,lat0);if(lat>lat0+LST[LST.length-1]*sc||onBr(i)){H(x,z);var j=HJ,lt=latOf(j,x,z),sj=lt<0?-1:1,alj=Math.abs(lt),l0j=isUp(j,sj)?6.25:5.62;if(j!==i&&HD<17.5&&!onBr(j)&&alj<=l0j+LST[LST.length-1]*stripSc(j,sj,l0j))return gY(j,sj,alj,x,z);return gridY(x,z);}var o=(lat-lat0)/sc,c=0;while(c<LST.length-2&&LST[c+1]<o)c++;var f=Math.max(0,Math.min(1,(o-LST[c])/(LST[c+1]-LST[c])));return colY(i,sd,lat0,c)*(1-f)+colY(i,sd,lat0,c+1)*f;}
  yield .46;for(var r0=0;r0<N-1;r0+=CHR){yield .46+.3*r0/N;var r1=Math.min(N-1,r0+CHR),Gc=new THREE.Group(),rows=[],rowsB=[];for(i=r0;i<=r1;i++){rows.push(i);}
    // 包圍球
    var bx=0,bz=0,by=0;rows.forEach(function(i){bx+=PX[i];bz+=PZ[i];by+=PY[i];});bx/=rows.length;bz/=rows.length;by/=rows.length;var rad=0;rows.forEach(function(i){rad=Math.max(rad,Math.hypot(PX[i]-bx,PZ[i]-bz));});
    var sph=new THREE.Sphere(new THREE.Vector3(bx,by,bz),rad+70);
    // 路面（全區）
    var road=new THREE.Mesh(new THREE.BufferGeometry(),roadMatP);
    road.geometry=v10grid(rows,[0,1,2,3,4],function(i,c,o){var L2=[-5,-2.5,0,2.5,5][c];if(c===0&&!isUp(i,-1)&&!onBr(i))L2=-5.62;if(c===4&&!isUp(i,1)&&!onBr(i))L2=5.62;P(i,L2,0,o);o.u=(L2+5)/10.62;o.v=i*DS/RLEN;});
    road.receiveShadow=true;Gc.add(road);
    // 兩側斷面網格（不含橋上）；同材質合併成一個網格
    var STR=[],GUT=[],RAI=[];
    [-1,1].forEach(function(sd){var segs=[],cur=[];rows.forEach(function(i){if(onBr(i)){if(cur.length>1)segs.push(cur);cur=[];}else cur.push(i);});if(cur.length>1)segs.push(cur);
      segs.forEach(function(sr){STR.push(v10grid(sr,LST.map(function(v,c){return c;}),function(i,c,o){var up=isUp(i,sd),lat0=up?6.25:5.62,al=lat0+LST[c]*stripSc(i,sd,lat0),L=sd*al;P(i,L,0,o);
          var y=c===LST.length-1?H(o.x,o.z):own(i,L);if(c===0)y=up?PY[i]+.15:PY[i]-.08;
          o.y=y;var oo=Math.max(0,al-6.25);var b=up?Math.min(1,Math.max(0,(1-smoothstep(4,11,oo))*(.75+.9*vnoise(o.x/9,o.z/9,43)))):0;var sf=sulfur(o.x,o.z);b=Math.max(b,sf*.9);o.bl=b;
          zoneTint(o.x,o.z,i,al,!up,o);o.v=(al+Math.abs(y-PY[i]))/3.4;o.u=i*DS/3.4;}));});});
    // 排水溝（上坡側）與護欄（其他側），各自依連續段建立
    [-1,1].forEach(function(sd){var runs=[],cur=[],ct=null;rows.forEach(function(i){var t=onBr(i)?'b':(isUp(i,sd)?'g':'r');if(t!==ct){if(cur.length>1)runs.push([ct,cur]);cur=cur.length?[cur[cur.length-1]]:[];ct=t;}cur.push(i);});if(cur.length>1)runs.push([ct,cur]);
      runs.forEach(function(rn){var t=rn[0],rs=rn[1];if(t==='b')return;
        if(t==='g'){var GP=[[5.0,0],[5.12,0],[5.16,-.38],[5.24,-.43],[5.86,-.43],[5.94,-.38],[5.98,.17],[6.25,.17]],gp=[0];for(k=1;k<GP.length;k++)gp.push(gp[k-1]+Math.hypot(GP[k][0]-GP[k-1][0],GP[k][1]-GP[k-1][1]));
          GUT.push(v10grid(rs,GP.map(function(p,j){return j;}),function(i,j,o){P(i,sd*GP[j][0],GP[j][1],o);o.u=gp[j]*1.4;o.v=i*DS/1.6;}));}
        else{var WP=[[.06,.46],[.0,.5],[-.05,.55],[-.03,.6],[-.01,.62],[-.03,.64],[-.05,.69],[0,.74],[.06,.78]];
          RAI.push(v10grid(rs,WP.map(function(p,j){return j;}),function(i,j,o){P(i,sd*(5.45+WP[j][0]),WP[j][1],o);o.u=j/8;o.v=i*DS;}));}});});
    [[STR,terMat,false],[GUT,concMat,false],[RAI,railMat,true]].forEach(function(e){var mg=v10mergeIdx(e[0]);if(!mg)return;var mm=new THREE.Mesh(mg,e[1]);mm.receiveShadow=true;mm.castShadow=e[2];Gc.add(mm);});
    // 立柱、反光片、導標柱、電線桿
    var WIRE=null;
    var posts=inst(postG,postMat,140,sph,true),refl=inst(reflG,reflM,80,sph,false),dl=inst(dlG,dlMat,24,sph,true),tpl=inst(poleG,poleM,8,sph,true),tops=[];
    for(i=r0;i<r1;i+=2){if(onBr(i))continue;[-1,1].forEach(function(sd){if(isUp(i,sd)){if(i%12===6){P(i,sd*6.12,.17+.52,q3);put(dl,q3.x,q3.y,q3.z,1,1,-TH[i],1,1,1);P(i,sd*6.06,1.08,q3);put(refl,q3.x,q3.y,q3.z,1.1,1.6,-TH[i],1,1,1);}}
        else{P(i,sd*5.6,.38,q3);put(posts,q3.x,q3.y,q3.z,1,1,-TH[i],1,1,1);if(i%6===0){P(i,sd*5.4,.84,q3);put(refl,q3.x,q3.y,q3.z,1,1,-TH[i],1,1,1);}}});}
    for(i=r0+8;i<r1;i+=22){if(onBr(i)||i*DS>SEA_S+40)continue;var sdp=SIDE[i]||1,lat=sdp*7.6;P(i,lat,0,q3);var gy=own(i,lat)-.3;put(tpl,q3.x,gy,q3.z,1,1,-TH[i]+Math.PI/2,1,1,1);
      var ax=Math.cos(TH[i]+Math.PI/2),az=Math.sin(TH[i]+Math.PI/2);tops.push([[q3.x-ax*.85,gy+8.95,q3.z-az*.85],[q3.x,gy+8.95,q3.z],[q3.x+ax*.85,gy+8.95,q3.z+az*.85]]);}
    if(tops.length>1){var wp=[];for(k=1;k<tops.length;k++){var dd=Math.hypot(tops[k][1][0]-tops[k-1][1][0],tops[k][1][2]-tops[k-1][1][2]);if(dd>70)continue;for(var w=0;w<3;w++){var a=tops[k-1][w],b=tops[k][w];for(q=0;q<12;q++)[q/12,(q+1)/12].forEach(function(t){var sag=4*t*(1-t)*.9;wp.push(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag,a[2]+(b[2]-a[2])*t);});}}
      var wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(wp,3));wg.boundingSphere=sph.clone();var WIRE=new THREE.LineSegments(wg,wireM);}
    // 近處 3D 植物
    var TB=inst(GB,MB,170,sph,true),TC=inst(GC,MCd,150,sph,true),TS=inst(GSh,MS,200,sph,true),TG=inst(GSu,MG,520,sph,false);
    for(s=r0*DS+3;s<r1*DS;s+=1.1){i=Math.round(s/DS);if(onBr(i)||Math.abs(s-BRm)<90)continue;var cu=curv(i),zn=zoneOf(s);
      var town=s>SEA_S-20;var pT=zn===0?.30:(zn===1?.48:(zn===2?.34:.06)),pG=zn===0?.62:(zn===1?.22:(zn===2?.40:.12)),pS=zn===3?.08:.22;
      for(var side=0;side<2;side++){var sd=side?1:-1,up=isUp(i,sd),inside=(Math.abs(cu)>.004)&&((cu>0)===(sd>0)),lat,x,z,y;
        if(rnd()<pG){lat=up?7.2+Math.pow(rnd(),1.6)*24:7.2+Math.pow(rnd(),1.4)*16;P(i,sd*lat,0,q3);x=q3.x;z=q3.z;y=gY(i,sd,lat,x,z);var sc=.75+rnd()*.6;
          if(!(sulfur(x,z)>.5)&&!inTer(x,z))put(TG,x,y-.05,z,sc,sc*(.85+rnd()*.4),rnd()*6.28,.9+rnd()*.15,.9+rnd()*.1,.85);}
        if(rnd()<pS){lat=(up?7.5:7.8)+rnd()*14;if(inside&&lat<13)lat+=6;P(i,sd*lat,0,q3);x=q3.x;z=q3.z;y=gY(i,sd,lat,x,z);var sc2=.8+rnd()*.8;put(TS,x,y-.15,z,sc2,sc2*(.8+rnd()*.4),rnd()*6.28,.8+rnd()*.3,.85+rnd()*.25,.8+rnd()*.2);}
        if(!town&&rnd()<pT){lat=(up?13:16)+Math.pow(rnd(),1.3)*(up?40:30);if(inside&&lat<20)lat+=8;P(i,sd*lat,0,q3);x=q3.x;z=q3.z;y=gY(i,sd,lat,x,z);
          if(up&&lat<17)continue;if(sulfur(x,z)>.2||nearRoad(x,z,i,9)||y<=minB+1||inTer(x,z))continue;
          var tc=rnd()<(up?.55:.4)?TC:TB,h=tc===TC?1.25+rnd()*.85:1.05+rnd()*.85,v=.78+rnd()*.35;put(tc,x,y-.3,z,h*(.85+rnd()*.3),h,rnd()*6.28,v*(tc===TC?.95:1),v*(1+rnd()*.15),v*.95);}}}
    var Gv=new THREE.Group();[TB,TC,TS,posts,refl,dl,tpl].forEach(function(M){fin(M,Gv);});if(tops.length>1&&WIRE)Gv.add(WIRE);var Gg=new THREE.Group();fin(TG,Gg);Gc.add(Gv,Gg);Gc.userData.veg=Gv;Gc.userData.grass=Gg;Gc.userData.cast=[TB,TC,TS,posts,dl,tpl].concat(Gc.children.filter(function(o){return o.isMesh&&o.material===railMat;}));
    Gc.userData.sph=sph;G.add(Gc);CHUNKS.push(Gc);}

  function roadDist(x,z){var c=rowsNear(x,z,40),d=1e9;for(var q=0;q<c.length;q++){var j=c[q];d=Math.min(d,Math.hypot(x-PX[j],z-PZ[j]));}return d;}
  function nearRoad(x,z,i0,rad){var c=rowsNear(x,z,rad+CS);for(var q=0;q<c.length;q++){var j=c[q];if(Math.abs(j-i0)<3)continue;if(Math.hypot(x-PX[j],z-PZ[j])<rad)return true;}return false;}

  // ================= 世界高度場（每塊 300 m，格距 7.5 m） =================
  yield .76;for(var tx=x0;tx<x1;tx+=TS_)for(var tz=z0;tz<z1;tz+=TS_){yield .76+.14*(tx-x0)/(x1-x0);var ccx=tx+TS_/2,ccz=tz+TS_/2,cands=rowsNear(ccx,ccz,TS_*.71+MAR);if(!cands.length)continue;
    var dmin=1e9;cands.forEach(function(j){dmin=Math.min(dmin,Math.hypot(ccx-PX[j],ccz-PZ[j]));});if(dmin>MAR+TS_*.5)continue;
    var n1=NC+1,pos=new Float32Array(n1*n1*3),uv=new Float32Array(n1*n1*2),col=new Float32Array(n1*n1*3),blA=new Float32Array(n1*n1),idx=[],o={},DN=new Float32Array(n1*n1);
    var cb0=Math.round((tx-x0)/GS),cr0=Math.round((tz-z0)/GS);
    for(var a=0;a<n1;a++)for(var b=0;b<n1;b++){var gi3=(cr0+a)*GX+(cb0+b),px=tx+b*GS,pz=tz+a*GS,kk2=a*n1+b,hh=GH[gi3],dn2=GD[gi3],jn=GJ[gi3];DN[kk2]=dn2;
      pos[kk2*3]=px;pos[kk2*3+1]=hh;pos[kk2*3+2]=pz;uv[kk2*2]=px/3.4;uv[kk2*2+1]=pz/3.4;
      var lt=latOf(jn,px,pz),up2=upv(jn,lt<0?-1:1)>0;zoneTint(px,pz,jn,dn2,!up2,o);col[kk2*3]=o.r;col[kk2*3+1]=o.g;col[kk2*3+2]=o.b;}
    for(a=0;a<n1;a++)for(b=0;b<n1;b++){var k0=a*n1+b,hx=pos[(a*n1+Math.min(NC,b+1))*3+1]-pos[(a*n1+Math.max(0,b-1))*3+1],hz=pos[(Math.min(NC,a+1)*n1+b)*3+1]-pos[(Math.max(0,a-1)*n1+b)*3+1];
      var sl=Math.hypot(hx,hz)/(2*GS);blA[k0]=Math.min(1,Math.max(0,(sl-.75)*2.2))+sulfur(pos[k0*3],pos[k0*3+2])*.9;}
    for(a=0;a<NC;a++)for(b=0;b<NC;b++){var A0=a*n1+b,B0=A0+1,C0=A0+n1,D0=C0+1;idx.push(A0,C0,B0,B0,C0,D0);}
    var tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(pos,3));tg.setAttribute('uv',new THREE.BufferAttribute(uv,2));tg.setAttribute('color',new THREE.BufferAttribute(col,3));tg.setAttribute('bl',new THREE.BufferAttribute(blA,1));
    tg.setIndex(idx);tg.computeVertexNormals();tg.computeBoundingSphere();
    var Gt=new THREE.Group(),tm=new THREE.Mesh(tg,terMatT);tm.receiveShadow=true;Gt.add(tm);
    // 遠景片狀樹林（離路 36 m 以外；不在陡坡、梯田、海、硫磺坡、溪谷）
    var bsph=tg.boundingSphere.clone();bsph.radius+=20;var BBm=inst(GBB,MBB,650,bsph,false);
    for(q=0;q<1100&&BBm.count<650;q++){var fx=tx+rnd()*TS_,fz=tz+rnd()*TS_,ia=Math.min(NC-1,Math.floor((fz-tz)/GS)),ib=Math.min(NC-1,Math.floor((fx-tx)/GS)),kk3=ia*n1+ib;
      if(DN[kk3]<36||blA[kk3]>.55)continue;var fy=pos[kk3*3+1];if(fy<=minB+1)continue;
      var nr=rowsNear(fx,fz,60),js=-1,dd2=1e9;nr.forEach(function(j){var d=Math.hypot(fx-PX[j],fz-PZ[j]);if(d<dd2){dd2=d;js=j;}});
      var zs=js>=0?js*DS:(DN[kk3]>200?0:SEA_S+1);if(js>=0&&zs>SEA_S-60&&rnd()<.8)continue;if(Math.abs(((fx-PX[iBR])*bdx+(fz-PZ[iBR])*bdz))<30&&Math.hypot(fx-PX[iBR],fz-PZ[iBR])<260)continue;
      if(terrace(fx,fz,1e5)<1e5-1)continue;
      var cedar=rnd()<.38,hh2=(cedar?9:7)+rnd()*6,vv=.72+rnd()*.4;put(BBm,fx,fy-.6,fz,(cedar?-1:1)*hh2*(cedar?.75:1.15),hh2,0,vv*.92,vv,vv*.9);}
    fin(BBm,Gt);Gt.userData.sph=bsph;G.add(Gt);TILES.push(Gt);}

  // ================= 地標 =================
  var LM=new THREE.Group();G.add(LM);var LMP=[];
  // --- 小油坑：硫氣孔白煙（大）、黃白硫磺岩 ---
  function steamAt(x,y,z,n,k,ph){for(var q=0;q<n;q++){var sp=new THREE.Sprite(steamMat.clone());sp.userData={x:x,y:y,z:z,ph:q/n+ph,k:k};LM.add(sp);VSTEAM.push(sp);}}
  VENTS.forEach(function(v,t){var y=surfY(v.x,v.z);steamAt(v.x,y,v.z,7,1.8+.6*(t%3),t*.13);});
  // 七星山方向的大白煙（大油坑，遠景）
  (function(){var i0=Math.round(MC/DS)-60,sd=-(SIDE[i0]||1);P(i0,sd*-650,0,q3);steamAt(q3.x,PY[i0]+160,q3.z,8,9,.3);})();
  // --- 馬槽：溫泉會館（白牆深色屋頂）＋蒸氣、硫磺谷白煙 ---
  var wallM=new THREE.MeshStandardMaterial({color:C(0xe8e4da),roughness:.85}),roofM=new THREE.MeshStandardMaterial({color:C(0x3a3d42),roughness:.7}),woodM=new THREE.MeshStandardMaterial({color:C(0x6b4a30),roughness:.8});
  function house(x,y,z,w,d,h,ry,wm,rm,roofH){var g2=new THREE.Group();var b=new THREE.Mesh(boxG,wm);b.scale.set(w,h+8,d);b.position.y=(h-8)/2;g2.add(b);
    var rg=new THREE.ConeGeometry(Math.SQRT1_2,1,4,1);rg.rotateY(Math.PI/4);var r=new THREE.Mesh(rg,rm);r.scale.set(w*1.18,roofH||h*.45,d*1.18);r.position.y=h+(roofH||h*.45)/2;g2.add(r);
    g2.position.set(x,y,z);g2.rotation.y=ry;g2.traverse(function(o){if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});LM.add(g2);return g2;}
  var rwM=new THREE.MeshStandardMaterial({map:rockC,normalMap:rockN,color:C(0xa39d92),roughness:1,side:THREE.DoubleSide});
  LODGE.forEach(function(L0){var cg=new THREE.CylinderGeometry(10.35,10.7,6,28,1,true),uvw=cg.attributes.uv;for(var q5=0;q5<uvw.count;q5++)uvw.setXY(q5,uvw.getX(q5)*16,uvw.getY(q5)*2.4);
    var rw=new THREE.Mesh(cg,rwM);rw.position.set(L0[0],L0[1]+.45-3,L0[2]);rw.castShadow=true;rw.receiveShadow=true;LM.add(rw);
    var cap=new THREE.Mesh(new THREE.RingGeometry(10.1,10.6,28,1),new THREE.MeshStandardMaterial({color:C(0xb9b3a8),roughness:.9,side:THREE.DoubleSide}));cap.rotation.x=-Math.PI/2;cap.position.set(L0[0],L0[1]+.46,L0[2]);LM.add(cap);});
  LODGE.forEach(function(L0,t){house(L0[0],L0[1],L0[2],12+t*2,8,5.5+t,-TH[L0[3]],wallM,roofM);steamAt(L0[0]+3,L0[1]+4,L0[2]+2,5,.8,t*.2);LMP.push(['lodge',Math.round(L0[0]),Math.round(L0[1]),Math.round(L0[2])]);});
  (function(){var i0=Math.round((MC-420)/DS),sd=-(SIDE[i0]||1);for(var t=0;t<4;t++){P(i0+t*6,sd*(70+t*18),0,q3);steamAt(q3.x,H(q3.x,q3.z),q3.z,6,2.2,t*.21);}})();   // 硫磺谷
  // --- 馬槽橋：混凝土拱橋＋紅色欄杆＋溪流 ---
  (function(){var brR=[],i0;for(i0=iB0;i0<=iB1;i0++)brR.push(i0);
    var bridgeM=concMatV,redM=new THREE.MeshStandardMaterial({color:C(0xb23a2e),roughness:.55,metalness:.2}),redM2=new THREE.MeshStandardMaterial({color:C(0xb23a2e),roughness:.55,metalness:.2,side:THREE.DoubleSide});
    // 橋面板側面＋底面
    LM.add(new THREE.Mesh(v10grid(brR,[0,1,2,3],function(i,c,o){P(i,[-5.9,-5.9,5.9,5.9][c],[0,-1.5,-1.5,0][c],o);o.u=c*3;o.v=i*DS/3;}),concMat));
    // 護欄：混凝土矮牆＋紅色欄杆（立柱 2 m 一支）
    [-1,1].forEach(function(sd){LM.add(new THREE.Mesh(v10grid(brR,[0,1,2,3],function(i,c,o){P(i,sd*[5.55,5.55,5.9,5.9][c],[0,.55,.55,0][c],o);o.u=c;o.v=i*DS/3;}),concMat));
      LM.add(new THREE.Mesh(v10grid(brR,[0,1,2,3],function(i,c,o){P(i,sd*[5.66,5.66,5.84,5.84][c],[1.12,1.24,1.24,1.12][c],o);o.u=c;o.v=i*DS;}),redM2));
      var pp=new THREE.InstancedMesh(boxG,redM,brR.length);pp.count=0;brR.forEach(function(i){P(i,sd*5.75,.85,q3);dummy.position.set(q3.x,q3.y,q3.z);dummy.rotation.set(0,-TH[i],0);dummy.scale.set(.12,.62,.12);dummy.updateMatrix();pp.setMatrixAt(pp.count++,dummy.matrix);});LM.add(pp);});
    // 拱肋（兩條）＋立柱
    var sp=56,ribs=[];[-3.6,3.6].forEach(function(lt){var path=[];for(var t=0;t<=40;t++){var al=-sp+2*sp*t/40,f=1-(al/sp)*(al/sp),x=PX[iBR]+bdx*al-bdz*lt,z=PZ[iBR]+bdz*al+bdx*lt,y=bY-34+(34-2.2)*Math.pow(f,.85);path.push([x,y,z]);}ribs.push(path);
      var gq=[];for(var t2=0;t2<path.length-1;t2++){var a=path[t2],b=path[t2+1];var mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,mz=(a[2]+b[2])/2,len=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
        var mm=new THREE.Mesh(boxG,bridgeM);mm.position.set(mx,my,mz);mm.scale.set(len+.05,1.7,1.3);mm.rotation.order='YZX';mm.rotation.set(0,-Math.atan2(b[2]-a[2],b[0]-a[0]),Math.atan2(b[1]-a[1],Math.hypot(b[0]-a[0],b[2]-a[2])));mm.castShadow=true;mm.receiveShadow=true;LM.add(mm);}
      for(var al2=-sp+6;al2<sp-3;al2+=7){var f2=1-(al2/sp)*(al2/sp),y0=bY-34+(34-2.2)*Math.pow(f2,.85),x2=PX[iBR]+bdx*al2-bdz*lt,z2=PZ[iBR]+bdz*al2+bdx*lt,ytop=bY+al2*-.07-1.5;if(ytop-y0<.8)continue;
        var cm=new THREE.Mesh(boxG,bridgeM);cm.scale.set(.7,ytop-y0,.7);cm.position.set(x2,(ytop+y0)/2,z2);cm.castShadow=true;LM.add(cm);}});
    // 橋台
    [-1,1].forEach(function(e){var al=e*(sp+3),x=PX[iBR]+bdx*al,z=PZ[iBR]+bdz*al;var ab=new THREE.Mesh(boxG,bridgeM);ab.scale.set(8,16,13);ab.position.set(x,bY-8-al*.07-2,z);ab.rotation.y=-TH[iBR];ab.castShadow=true;ab.receiveShadow=true;LM.add(ab);});
    // 溪流（沿 lat 方向）＋巨石
    // v10c：溪流沿實際地表、蜿蜒、兩端漸窄收尾（不再直接斷掉），範圍延伸到整個溪谷
    var wM=new THREE.MeshStandardMaterial({color:C(0x1f3833),roughness:.22,metalness:.05,envMapIntensity:.55,transparent:true,opacity:.9,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),segs=140,wp=[],wi=[],LTM=136,SC=[];
    for(var t3=0;t3<=segs;t3++){var lt2=-LTM+2*LTM*t3/segs,alc=Math.sin(lt2/23)*2.2+Math.sin(lt2/9)*.6,hw=.25+3.9*(1-smoothstep(70,LTM-6,Math.abs(lt2)))*(.85+.15*Math.sin(lt2/7));
      var xc=PX[iBR]+bdx*alc-bdz*lt2,zc=PZ[iBR]+bdz*alc+bdx*lt2,yc=1e9;for(var e3=-1;e3<=1;e3++){var xe=xc+bdx*e3*hw,ze=zc+bdz*e3*hw;yc=Math.min(yc,gridY(xe,ze));}
      if(Math.abs(lt2)<85)yc=Math.min(yc,valley(xc,zc,1e5)+.45);yc+=.42;SC.push([xc,yc,zc,hw]);
      for(var e2=0;e2<2;e2++){var sg=e2?1:-1;wp.push(xc+bdx*sg*hw,yc,zc+bdz*sg*hw);}}
    for(t3=0;t3<segs;t3++){var a3=t3*2;wi.push(a3,a3+2,a3+1,a3+1,a3+2,a3+3);}var wgeo=new THREE.BufferGeometry();wgeo.setAttribute('position',new THREE.Float32BufferAttribute(wp,3));wgeo.setIndex(wi);wgeo.computeVertexNormals();
    var wmesh=new THREE.Mesh(wgeo,wM);wmesh.receiveShadow=true;LM.add(wmesh);
    var rkM=new THREE.MeshStandardMaterial({map:rockC,normalMap:rockN,color:C(0x9a958c),roughness:.9}),rk=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),rkM,90);rk.count=0;
    for(var t4=0;t4<90;t4++){var sc4=SC[Math.floor(rnd()*SC.length)],side4=rnd()<.5?-1:1,off=sc4[3]*(.6+rnd()*1.1)+rnd()*2.5,x4=sc4[0]+bdx*side4*off,z4=sc4[2]+bdz*side4*off,s4=.5+rnd()*(sc4[3]>2?2.2:1.1);
      dummy.position.set(x4,Math.min(gridY(x4,z4),sc4[1]+.4)+s4*.25-.15,z4);dummy.rotation.set(rnd()*3,rnd()*3,0);dummy.scale.set(s4,s4*.7,s4*1.1);dummy.updateMatrix();rk.setMatrixAt(rk.count++,dummy.matrix);}
    rk.castShadow=true;rk.receiveShadow=true;rk.frustumCulled=false;LM.add(rk);})();
  // --- 八煙：火山岩石砌屋、水梯田、魚路古道涼亭 ---
  var stoneM=new THREE.MeshStandardMaterial({map:rockC,normalMap:rockN,roughnessMap:rockR,color:C(0x8c8a86),roughness:1}),roof8=new THREE.MeshStandardMaterial({color:C(0x4a4038),roughness:.8});
  [[S8+70,1,22],[S8+95,1,34],[S8+130,-1,20],[S8+160,1,27],[S8+205,-1,30],[S8+240,1,24]].forEach(function(hs,t){var i0=Math.round(hs[0]/DS),sd=hs[1],lat=sd*hs[2];P(i0,lat,0,q3);if(nearRoad(q3.x,q3.z,i0,22))return;var bx8=q3.x,bz8=q3.z;H(bx8,bz8);if(HD<24)return;var y=gridY(bx8,bz8);
    house(bx8,y,bz8,9+t%2*2,6,3.4,-TH[i0]+(t%2)*.3,stoneM,roof8,2.2);});
  var paddyM=new THREE.MeshStandardMaterial({color:C(0x3f5a5e),roughness:.08,metalness:.0,envMapIntensity:1.0}),bundM=new THREE.MeshStandardMaterial({color:C(0x5d6a3a),roughness:.95});
  TER.forEach(function(T0){var wm=new THREE.Mesh(new THREE.PlaneGeometry(T0.hl*2,T0.hw*2),paddyM);wm.rotation.order='YXZ';wm.rotation.set(-Math.PI/2,-Math.atan2(T0.az,T0.ax),0);wm.position.set(T0.x,T0.lv+.12,T0.z);wm.receiveShadow=true;LM.add(wm);
    [[0,1],[0,-1],[1,0],[-1,0]].forEach(function(e){var bm=new THREE.Mesh(boxG,bundM),L=e[0]?T0.hw*2:T0.hl*2,ox=e[0]*T0.hl+(e[1]?0:0),oz=e[1]*T0.hw;var wx=T0.x+T0.ax*ox-T0.az*oz,wz=T0.z+T0.az*ox+T0.ax*oz;
      bm.scale.set(e[0]?.5:L,.5,e[0]?L:.5);bm.position.set(wx,T0.lv+.2,wz);bm.rotation.y=-Math.atan2(T0.az,T0.ax);LM.add(bm);});});
  (function(){var i0=Math.round((S8+180)/DS),sd=SIDE[i0]||-1,lat=sd*9.5;P(i0,lat,0,q3);var y=own(i0,lat),pv=new THREE.Group();
    [[-1.4,-1.4],[1.4,-1.4],[-1.4,1.4],[1.4,1.4]].forEach(function(p){var c=new THREE.Mesh(boxG,woodM);c.scale.set(.22,2.6,.22);c.position.set(p[0],1.3,p[1]);pv.add(c);});
    var rg=new THREE.ConeGeometry(2.6,1.3,4,1);rg.rotateY(Math.PI/4);var rf=new THREE.Mesh(rg,new THREE.MeshStandardMaterial({color:C(0x7a2e22),roughness:.7}));rf.position.y=3.2;pv.add(rf);
    var fl=new THREE.Mesh(boxG,stoneM);fl.scale.set(4,.4,4);fl.position.y=-.1;pv.add(fl);pv.position.set(q3.x,y,q3.z);pv.rotation.y=-TH[i0];pv.traverse(function(o){if(o.isMesh)o.castShadow=true;});LM.add(pv);
    sign('魚路古道',S8+174,'#5b3a1e',sd,false,LM);})();
  // --- 金山：市區屋頂、漁港、海面 ---
  var bMat=new THREE.MeshLambertMaterial({color:0xffffff,map:getFac(),emissive:0x000000,emissiveMap:winTex});
  var roofCols=[0xa0442e,0x6d6e70,0x3f6f8a,0x9a8f7c];
  var hb=new THREE.InstancedMesh(boxG,bMat,120),wallCols=[0xe8e2d4,0xd9d6cf,0xc9cfd4,0xe6d9c0,0xd4c8b0,0xf0efe8],hr=new THREE.InstancedMesh(new THREE.ConeGeometry(Math.SQRT1_2,1,4,1).rotateY(Math.PI/4).translate(0,.5,0),new THREE.MeshStandardMaterial({roughness:.7,color:0xffffff}),120);hb.count=hr.count=0;
  hr.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(120*3),3);hb.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(120*3),3);
  var TOWNH=[];   // v11b.2：記錄金山房子，夜晚燈火貼在房子牆面上（原本亂撒在半空中）
  for(var b=0;b<110;b++){var sb=SEA_S-10+rnd()*(L-SEA_S+10),ib=Math.min(N-1,Math.round(sb/DS)),latb=(rnd()<.5?1:-1)*(19+Math.pow(rnd(),1.5)*110);P(ib,latb,0,q3);if(nearRoad(q3.x,q3.z,ib,10))continue;var hx0=q3.x,hz0=q3.z;
    var fy2=surfY(hx0,hz0),hh3=5+rnd()*11,w3=6+rnd()*5,d3=6+rnd()*5,ry=-TH[ib]+(rnd()-.5)*.3;q3.x=hx0;q3.z=hz0;if(roadDist(hx0,hz0)<Math.hypot(w3,d3)/2+6.5)continue;   // v10c 修正：surfY 會改寫 q3，房子曾被放到路中間
    dummy.position.set(q3.x,fy2+hh3/2-1.5,q3.z);dummy.rotation.set(0,ry,0);dummy.scale.set(w3,hh3+3,d3);dummy.updateMatrix();var nr3=Math.abs(latb)<78;if(!nr3){hb.setMatrixAt(hb.count,dummy.matrix);setC(tmpC,wallCols[(b*5)%6]);hb.setColorAt(hb.count++,tmpC);}TOWNH.push([hx0,hz0,fy2,hh3,w3,d3,ry]);
    if(nr3){var rr3=hash(b*7.31+.2),lo3=1e9,hi3=-1e9;[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(p){var c3=Math.cos(-ry),s3=Math.sin(-ry),h3=surfY(hx0+p[0]*w3/2*c3-p[1]*d3/2*s3,hz0+p[0]*w3/2*s3+p[1]*d3/2*c3);lo3=Math.min(lo3,h3);hi3=Math.max(hi3,h3);});
      hsLM({x:hx0,z:hz0,w:w3,d:d3,rot:-ry,lo:lo3,hi:Math.max(lo3,Math.min(hi3,fy2+.3)),i:ib,side:latb>0?1:-1},{fl:clamp(Math.round(hh3/3.1),1,5),shop:Math.abs(latb)<34&&rr3<.75?1:0,far:Math.abs(latb)>44?1:0,seed:rr3},surfY);q3.x=hx0;q3.z=hz0;}
    if(rnd()<.35){dummy.position.set(q3.x,fy2+hh3-1.5,q3.z);dummy.scale.set(w3*1.08,1.6+rnd()*1.2,d3*1.08);dummy.updateMatrix();if(nr3)continue;hr.setMatrixAt(hr.count,dummy.matrix);setC(tmpC,roofCols[(b*7)%4]);hr.setColorAt(hr.count++,tmpC);}}
  hb.castShadow=hr.castShadow=true;hb.receiveShadow=hr.receiveShadow=true;LM.add(hb,hr);
  var ENDX=Math.cos(TH[N-1]),ENDZ=Math.sin(TH[N-1]);
  var baseTex=groundTex.clone();baseTex.needsUpdate=true;baseTex.repeat.set(300,300);
  var base=new THREE.Mesh(new THREE.PlaneGeometry(9000,9000),new THREE.MeshLambertMaterial({color:C(0x2c4a35),map:baseTex}));base.receiveShadow=true;base.rotation.x=-Math.PI/2;base.position.set(cx,minY-14,cz);G.add(base);
  var seaM=new THREE.MeshStandardMaterial({color:C(0x1f5f86),roughness:.12,metalness:.05,envMapIntensity:1.3});
  var sea=new THREE.Mesh(new THREE.PlaneGeometry(6000,3000),seaM);sea.rotation.x=-Math.PI/2;sea.position.set(cx,minY-13,PZ[N-1]+1750);G.add(sea);
  // 漁港：防波堤＋燈塔＋小漁船（沒有任何商標）
  var hbx=PX[N-1]+ENDX*120,hbz=PZ[N-1]+260,harbor=new THREE.Group();G.add(harbor);
  [[0,0,180,6,0],[95,40,8,90,0],[-80,60,8,70,.3]].forEach(function(w){var m=new THREE.Mesh(boxG,concMatV);m.scale.set(w[2],3,w[3]);m.position.set(hbx+w[0],minY-12,hbz+w[1]);m.rotation.y=w[4];m.castShadow=true;m.receiveShadow=true;harbor.add(m);});
  var lh=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.5,9,10),new THREE.MeshStandardMaterial({color:C(0xf2f2ee),roughness:.5}));lh.position.set(hbx+95,minY-6.5,hbz+82);harbor.add(lh);
  var lhLamp=new THREE.Mesh(new THREE.SphereGeometry(.8,10,8),new THREE.MeshBasicMaterial({color:new THREE.Color(3,2.2,1)}));lhLamp.position.set(hbx+95,minY-1.6,hbz+82);harbor.add(lhLamp);
  var hullM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.5}),boats=new THREE.InstancedMesh(boxG,hullM,26),cab=new THREE.InstancedMesh(boxG,hullM,26);boats.count=cab.count=0;boats.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(26*3),3);cab.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(26*3),3);
  for(var bt=0;bt<26;bt++){var bxp=hbx-70+rnd()*150,bzp=hbz+12+rnd()*55,ryb=(rnd()-.5)*.6;dummy.position.set(bxp,minY-12.6,bzp);dummy.rotation.set(0,ryb,0);dummy.scale.set(9+rnd()*5,1.4,3);dummy.updateMatrix();boats.setMatrixAt(boats.count,dummy.matrix);setC(tmpC,[0xe8eef2,0x2f6fa8,0xd9d2b8,0xb84a3a][bt%4]);boats.setColorAt(boats.count++,tmpC);
    dummy.position.set(bxp,minY-11.2,bzp);dummy.scale.set(3,1.6,2.2);dummy.updateMatrix();cab.setMatrixAt(cab.count,dummy.matrix);setC(tmpC,0xf2f2ee);cab.setColorAt(cab.count++,tmpC);}
  boats.castShadow=true;harbor.add(boats,cab);
  // 夜晚：市區、港口、海岸燈火
  var townArr=[];for(var t0=0;t0<380;t0++){var sb2=SEA_S+rnd()*(L-SEA_S),ib2=Math.min(N-1,Math.round(sb2/DS)),lb=(rnd()<.5?1:-1)*(10+rnd()*140);P(ib2,lb,0,q3);var gy0=H(q3.x,q3.z),hr0=rnd(),cx0=q3.x,cz0=q3.z,bh=null,bd=1e9;for(var hk=0;hk<TOWNH.length;hk++){var hd0=Math.hypot(TOWNH[hk][0]-cx0,TOWNH[hk][1]-cz0);if(hd0<bd){bd=hd0;bh=TOWNH[hk];}}if(!bh||bd>45||roadDist(bh[0],bh[1])<28)continue;var ang0=Math.atan2(cz0-bh[1],cx0-bh[0])+bh[6],lx0=Math.cos(ang0),lz0=Math.sin(ang0),sc0=1/Math.max(Math.abs(lx0)/(bh[4]/2+.35),Math.abs(lz0)/(bh[5]/2+.35));lx0*=sc0;lz0*=sc0;var cr=Math.cos(bh[6]),sr=Math.sin(bh[6]);townArr.push(bh[0]+lx0*cr+lz0*sr,bh[2]+.5+hr0*Math.max(1,bh[3]-2.5),bh[1]-lx0*sr+lz0*cr);}
  for(t0=0;t0<60;t0++)townArr.push(hbx-90+rnd()*200,minY-10+rnd()*2,hbz+rnd()*90);
  var townGlow=points(townArr,6,0xffcf8a,false,G);
  var farA=[],farB=[],farC=[];
  for(var f0=0;f0<1500;f0++){var fa=(hash(f0*1.3)-.5)*3000,fd=2100+hash(f0*2.1)*1100,fy=minY-3+Math.pow(hash(f0*3.7),2)*70;   // v10c：補回數量並抬高（v10b 時被金山平地與市區擋掉）
    var fx=PX[N-1]+ENDX*fd-ENDZ*fa,fz=PZ[N-1]+ENDZ*fd+ENDX*fa;(f0%5===0?farC:(f0%2?farA:farB)).push(fx,fy,fz);}
  var farGlowA=points(farA,34,0xffc27a,false,G),farGlowB=points(farB,26,0xffe3b0,false,G),farGlowC=points(farC,30,0xbcd6ff,false,G);
  // 海岸線燈火（v9 夜晚右側那排；沿海岸弧線）
  var coast=[];for(var c0=0;c0<760;c0++){var an=(c0/760-.5)*2.6,R=900+hash(c0*5.1)*60;coast.push(PX[N-1]+Math.cos(TH[N-1]+an)*R*1.0,minY-5+hash(c0*2.7)*7,PZ[N-1]+300+Math.abs(Math.sin(an))*-200+hash(c0*9.1)*30+Math.cos(an)*200);}
  var coastGlow=points(coast,14,0xffd59a,false,G);
  // 路燈（v9 原位置；燈桿移到路肩外）
  var lampPts=[],poles=new THREE.InstancedMesh(new THREE.CylinderGeometry(.09,.12,6.5,5),new THREE.MeshStandardMaterial({color:C(0x8a8f96),metalness:.5,roughness:.5}),80),pn=0;
  for(var s2=40;s2<L&&pn<80;s2+=70){var sd2=(pn%2)?1:-1,ii=Math.round(s2/DS),lb2=onBr(ii)?5.72:6.55;P(ii,sd2*lb2,onBr(ii)?3.75:3.2,q3);   /* v10c：橋上路燈立在護欄上（原本懸空在橋外） */dummy.position.set(q3.x,q3.y,q3.z);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);dummy.updateMatrix();poles.setMatrixAt(pn++,dummy.matrix);P(ii,sd2*(lb2-1.35),onBr(ii)?7.05:6.5,q3);lampPts.push(q3.x,q3.y,q3.z);}
  poles.count=pn;poles.castShadow=true;G.add(poles);
  var lampMat=new THREE.MeshBasicMaterial({color:new THREE.Color(4,2.9,1.5)}),heads=new THREE.InstancedMesh(new THREE.BoxGeometry(.8,.14,.5),lampMat,80);
  for(var lh2=0;lh2<lampPts.length/3;lh2++){dummy.position.set(lampPts[lh2*3],lampPts[lh2*3+1]-.05,lampPts[lh2*3+2]);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);dummy.updateMatrix();heads.setMatrixAt(lh2,dummy.matrix);}
  heads.count=lampPts.length/3;heads.frustumCulled=false;G.add(heads);var lampGlow=points(lampPts,3.2,0xffa85a,false,G);lampGlow.material.color.convertSRGBToLinear();   // v11a：原本 6 m、線性色被當成 sRGB → 近處變成一大團灰白光暈；改小、改成暖色
  // 招牌、彎道導標（v9 原樣）
  var nC0=G.children.length;sign('小油坑',34,'#1b6b3a',0,true,G);sign('終點 金山',FIN,'#b3261e',0,true,G);
  sign('馬槽橋',BR0-40,'#1b6b3a',1,false,G);sign('八煙',marks[2].s+10,'#1b6b3a',1,false,G);sign('金山',SEA_S+10,'#1b6b3a',1,false,G);var SIGNM=[];for(var sc0=nC0;sc0<G.children.length;sc0++){var so=G.children[sc0];if(so.material&&so.material.isMeshBasicMaterial&&so.material.map)SIGNM.push(so.material);}LM.traverse(function(o){if(o.material&&o.material.isMeshBasicMaterial&&o.material.map&&o.geometry&&o.geometry.type==='PlaneGeometry')SIGNM.push(o.material);});
  var chev=[0,1].map(function(k){var im=new THREE.InstancedMesh(new THREE.PlaneGeometry(1.5,1.5),new THREE.MeshBasicMaterial({map:chevTex[k],side:THREE.DoubleSide}),220);im.count=0;G.add(im);return im;});
  for(var ic=0;ic<N;ic+=5){var c1=T[ic];if(Math.abs(c1)<0.016)continue;var k2=c1>0?0:1,im2=chev[k2];if(im2.count>=220)continue;P(ic,(c1>0?-1:1)*7.35,1.5,q3);dummy.position.set(q3.x,q3.y,q3.z);dummy.rotation.set(0,-TH[ic]-Math.PI/2,0);dummy.scale.set(1,1,1);dummy.updateMatrix();im2.setMatrixAt(im2.count++,dummy.matrix);}
  // 遠山稜線（大氣透視）：海的方向壓到地平線下，不擋海岸燈火；七星山方向加主峰
  var ridgeL=[];[[1500,170,420,0x587270,0x070d18,0],[2150,250,640,0x7890a0,0x091121,.35],[2900,340,900,0x98adbc,0x0b1426,.6]].forEach(function(LY,li){
    var cols=220,pos=[],idx=[];
    for(var c=0;c<=cols;c++){var a=2*Math.PI*c/cols,ca=Math.cos(a),sa=Math.sin(a),nn=.55*vnoise(ca*1.4+li*5,sa*1.4,61+li)+.3*vnoise(ca*4+li*3,sa*4,62+li)+.15*vnoise(ca*11,sa*11,63+li),sea2=smoothstep(-.15,.4,sa);
      var pk=li===0?Math.exp(-Math.pow(Math.atan2(Math.sin(a-5.15),Math.cos(a-5.15))/.16,2))*520:0;   // 七星山
      var hgt=minY+(LY[1]+LY[2]*Math.pow(nn,1.5)+pk)*(1-sea2)-45*sea2;
      var x=cx+ca*LY[0],z=cz+sa*LY[0]*.85;pos.push(x,minY-60,z,x,minY-60+(hgt-minY+60)*.42,z,x,hgt,z);}
    for(c=0;c<cols;c++)for(var r=0;r<2;r++){var A=c*3+r,B=A+1,Cc=A+3,D=Cc+1;idx.push(A,Cc,B,B,Cc,D);}
    var g3=new THREE.BufferGeometry();g3.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g3.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(pos.length),3));g3.setIndex(idx);
    var m=new THREE.Mesh(g3,new THREE.MeshBasicMaterial({vertexColors:true,fog:false,toneMapped:false,side:THREE.DoubleSide}));m.frustumCulled=false;G.add(m);ridgeL.push({m:m,d:LY[3],n:LY[4],hz:LY[5]});});
  function ridgeColor(n){var hz=new THREE.Color(),cA=new THREE.Color(),cB=new THREE.Color();setC(hz,n?0x0e1830:0xcfe0ec);
    ridgeL.forEach(function(R){setC(cA,n?R.n:R.d);var col=R.m.geometry.attributes.color;for(var k=0;k<col.count;k++){var row=k%3,t=row===0?.95:row===1?.5+R.hz*.3:R.hz*.3;cB.copy(cA).lerp(hz,t);col.setXYZ(k,cB.r,cB.g,cB.b);}col.needsUpdate=true;});}

  v10bake(LM);v10bake(harbor);v10cSweep(G,'yj');
  // ---------- 區塊距離裁切（視錐裁切交給 three） ----------
  var cpos=new THREE.Vector3();
  function cull(){cpos.copy(cam.position);var lim=night?900:1650;
    for(var q=0;q<CHUNKS.length;q++){var Cq=CHUNKS[q],sp=Cq.userData.sph,dd=sp.center.distanceTo(cpos)-sp.radius;Cq.visible=dd<lim;
      Cq.userData.veg.visible=dd<(night?380:620);Cq.userData.grass.visible=dd<260;var cs=dd<90;for(var t=0;t<Cq.userData.cast.length;t++)Cq.userData.cast[t].castShadow=cs;}
    for(q=0;q<VSTEAM.length;q++){var vs=VSTEAM[q],dx2=vs.userData.x-cpos.x,dz2=vs.userData.z-cpos.z;vs.visible=(vs.userData.k||1)>=5||dx2*dx2+dz2*dz2<700*700;}
    for(q=0;q<TILES.length;q++){var sp2=TILES[q].userData.sph;TILES[q].visible=sp2.center.distanceTo(cpos)-sp2.radius<lim+200;}}
  // 八煙一帶霧濃一點（依目前畫面主角的位置）
  var fogBase=null;
  function zoneFog(){var who=(state==='menu'||state==='title')?(A.pl||pl):pl;var sp=who&&who.s!==undefined?who.s:0;
    var w=smoothstep(S8-220,S8+20,sp)*(1-smoothstep(SEA_S-200,SEA_S,sp));if(!scene.fog)return;
    var fg=night?[30,380]:[150,1500];scene.fog.near=fg[0]*(1-.45*w);scene.fog.far=fg[1]*(1-.45*w);FOGU.mist.value=(night?.25:.3)+.25*w;}
  V10_STATS={lm:LMP,chunks:CHUNKS.length,tiles:TILES.length,inst:ALL.inst,terraces:TER.length};
  return {lamps:lampPts,steam:VSTEAM,ENDX:ENDX,ENDZ:ENDZ,cx:cx,cz:cz,minY:minY,fog:[30,380,150,1500],hY:function(i,lat){return Math.abs(lat)>17?(P(i,lat,0,q3),H(q3.x,q3.z)):own(i,lat);},H:H,
    frame:function(){v10U.time.value=performance.now()/1000;cull();zoneFog();},
    sky:function(n){setC(base.material.color,n?0x0c1612:0x355a3e);setC(seaM.color,n?0x0a1c2e:0x1f5f86);ridgeColor(n);
      lampGlow.visible=townGlow.visible=farGlowA.visible=farGlowB.visible=farGlowC.visible=coastGlow.visible=heads.visible=n;lhLamp.visible=n;
      bMat.emissive.setHex(n?0xffffff:0);bMat.emissiveIntensity=n?1.5:1;setC(reflM.color,n?0xffb040:0xd08a1e);MBB.color.setScalar(n?.16:1);SIGNM.forEach(function(m){m.color.setScalar(n?.62:1);});
      VSTEAM.forEach(function(s){setC(s.material.color,n?0x66708a:0xffffff);});}};   // v11a：夜晚蒸氣再暗一點（原 0x8894aa 會像一團灰白光）
}

var smoke=[];for(var sm=0;sm<56;sm++){var ss=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xdddddd,transparent:true,opacity:0,depthWrite:false}));ss.userData={life:0};ss.visible=false;scene.add(ss);smoke.push(ss);}
// v11a：對手甩尾的胎煙＋胎嘯（依距離衰減、左右聲道）
var rSmokeT=0;function rivFx(r,o,dt,snd){var sl=r.slip||0,a=Math.abs(sl),yw=o.th+sl;
  rSmokeT-=dt;if(a>.14&&rSmokeT<=0){rSmokeT=.07*smk().iv/clamp(a/.35,.5,1.4);var hx=Math.cos(yw),hz=Math.sin(yw);var ws=smokeI&1?.72:-.72;puff(o.x-hx*1.45-hz*ws,o.y+.28,o.z-hz*1.45+hx*ws,0xd8d8d8,hx*(r.v||0)*.34,hz*(r.v||0)*.34);}
  if(!AC||!snd||quiet)return;var dx=o.x-cam.position.x,dz=o.z-cam.position.z,dist=Math.sqrt(dx*dx+dz*dz),cy=Math.cos(camYaw),sy=Math.sin(camYaw),
    side=(-dx*sy+dz*cy)/Math.max(1,dist),att=1/(1+Math.pow(dist/14,2)),g=a>.1?clamp((a-.1)/.3,0,1)*att*.9:0;
  SND.rivalSkid(g,clamp(side*.9,-.9,.9),.88+.15*clamp(r.v/45,0,1));}
// v14.2 胎煙變省（甩尾掉幀主因之一：大片半透明煙擋在鏡頭前，顯示卡同一點要重畫好幾次）：依畫質限制同時煙片數 n、噴煙間隔倍率 iv、大小倍率 sz
// v18.3 老師：甩尾的氣太多、甩尾會卡 → 片數、大小、濃度、壽命都降；只在輪胎邊一小團，不飄到鏡頭前
var SMK={high:{n:20,iv:1.9,sz:.62},mid:{n:14,iv:1.9,sz:.56},low:{n:9,iv:2.8,sz:.5}};function smk(){return SMK[save.quality]||SMK.high;}
// v18 煙團貼圖：很多小團疊成一朵，上亮下暗（四種）；數量跟以前一樣，但壽命長一點、會旋轉
var smokeTex=null;
function getSmokeTex(){if(smokeTex)return smokeTex;smokeTex=[0,1,2,3].map(function(k){return cvs(128,128,function(g){var i,h=function(n){return hash(n*3.17+k*41.3);};
  for(i=0;i<46;i++){var a=h(i)*6.283,r=Math.pow(h(i+99),.7)*34,x=64+Math.cos(a)*r,y=64+Math.sin(a)*r*.86,R=11+h(i+50)*17,l=Math.round(255*clamp(.98-(y-38)/190,.72,1)),al=.13+.10*h(i+7),gr=g.createRadialGradient(x,y,0,x,y,R);
    gr.addColorStop(0,'rgba('+l+','+l+','+Math.min(255,l+4)+','+al+')');gr.addColorStop(.55,'rgba('+l+','+l+','+l+','+al*.55+')');gr.addColorStop(1,'rgba('+l+','+l+','+l+',0)');g.fillStyle=gr;g.fillRect(x-R,y-R,R*2,R*2);}});});return smokeTex;}
var smokeI=0,_smkC=new THREE.Color();function puff(x,y,z,col,vx,vz){var s=smoke[smokeI++%smk().n],U=s.userData,m=s.material;s.position.set(x,y,z);U.life=U.max=.46+Math.random()*.14;U.spk=false;U.vx=(vx||0)+(Math.random()-.5)*.9;U.vz=(vz||0)+(Math.random()-.5)*.9;U.gy=y-.28;U.rv=(Math.random()-.5)*1.8;U.k=.8+Math.random()*.5;
  m.map=getSmokeTex()[smokeI&3];m.rotation=Math.random()*6.28;m.blending=THREE.NormalBlending;m.color.setHex(col===0xdddddd||col===0xd8d8d8||!col?0xf4f5f7:col);if(night){m.color.multiplyScalar(.13);if(!col||col===0xdddddd||col===0xd8d8d8){m.color.r+=.022;m.color.g+=.012;m.color.b+=.016;}}s.visible=true;}
// 火花：短命、加亮、往後飛並下墜
function spark(x,y,z,col,vx,vz){var s=smoke[smokeI++%smk().n],U=s.userData;s.position.set(x,y,z);U.life=U.max=.18+Math.random()*.1;U.spk=true;U.vx=vx+(Math.random()-.5)*3;U.vz=vz+(Math.random()-.5)*3;U.vy=1.5+Math.random()*2;
  s.material.map=glowTex;s.material.rotation=0;s.material.blending=THREE.AdditiveBlending;s.material.color.setHex(col);s.visible=true;}


