/* ---------- v12b：第三章 巴拉卡公路 暫用景物（由 sceneryYD 精簡而來：保留路面／路肩／護欄／地形／樹林／芒草／路燈／彎道導標；完整景觀之後再做） ---------- */
function* sceneryBL(G){   // v13.3：改成 generator，讀取時分很多小段做，畫面不會卡住（yield 的數字＝大約進度 0～1）
  var t=CT,hf=t.hf,F=t.far,M=BL.M,i,j,k,s,q,a,b;var T0=performance.now();
  var cx=(PX[0]+PX[N-1])/2,cz=(PZ[0]+PZ[N-1])/2,minY=PY[N-1];
  var seed=0;function rnd(){return v10hash(++seed*.917+.31);}
  var hb=t.sampleH,q3={},q4={};

  // ---------- v12b-2：區域地形改造（只動離路面 150 m 以外的格子；近路斷面與路面約束不變） ----------
  // 海岸線（遊戲座標，內陸在右手邊）：最後 1.5 km 的西北方是台灣海峽；大屯山主峰在賽道南側
  var COAST=[[-9500,3200],[-6560,900],[-6450,-2400],[-6200,-3700],[-5700,-4500],[-4900,-4750],[-3500,-4800],[0,-4700],[4500,-4600]],SEAY=2.0,COASTK=.09;
  function coastD(x,z){var bd=1e18,sg=1;for(var k=0;k<COAST.length-1;k++){var a=COAST[k],b=COAST[k+1],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz,u=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l2)),px=a[0]+dx*u,pz=a[1]+dz*u,d=Math.hypot(x-px,z-pz);
      if(d<bd){bd=d;sg=(dx*(z-a[1])-dz*(x-a[0]))>=0?1:-1;}}return bd*sg;}
  var PEAK={x:-4500,z:-1950,y:0},FZ={x:PX[N-1]-60,z:PZ[N-1]-120,r:760};
  (function(){var Hh=hf.H,nx=hf.nx,nz=hf.nz,G0=hf.G,hx0=hf.x0,hz0=hf.z0,BC=400,BK={},jj,r,c;
    for(jj=0;jj<N;jj+=8){var kq=Math.floor(PX[jj]/BC)+','+Math.floor(PZ[jj]/BC);(BK[kq]||(BK[kq]=[])).push(jj);}
    var nrJ=-1;
    function nrD(x,z){var cx0=Math.floor(x/BC),cz0=Math.floor(z/BC),bd=1e18,found=-1;nrJ=-1;
      for(var rg=0;rg<=5;rg++){if(found>=0&&rg>found+1)break;
        for(var a=-rg;a<=rg;a++)for(var b=-rg;b<=rg;b++){if(Math.max(Math.abs(a),Math.abs(b))!==rg)continue;var arr=BK[(cx0+a)+','+(cz0+b)];if(!arr)continue;
          for(var q=0;q<arr.length;q++){var j2=arr[q],dx=x-PX[j2],dz=z-PZ[j2],d=dx*dx+dz*dz;if(d<bd){bd=d;nrJ=j2;}}if(found<0)found=rg;}}
      return nrJ<0?1e9:Math.sqrt(bd);}
    // 山區壓平：趨勢平面往南一直升高到 1390 m，超過大屯山主峰（1092 m）→ 離路 250 m 以外的高處用 tanh 軟上限（只影響高於 880 m 的格子）
    for(r=0;r<nz;r++){var zc=hz0+r*G0;for(c=0;c<nx;c++){var kc=r*nx+c,hc=Hh[kc];if(hc<=880)continue;var wc2=smoothstep(250,500,nrD(hx0+c*G0,zc)),hn=880+150*Math.tanh((hc-880)/300);Hh[kc]=hc+(hn-hc)*wc2;}}
    // 西北海岸：往海邊降低（lam＝最後一段路附近才降；yc＝海岸坡面；邊緣再往下收到海平面）
    for(r=0;r<nz;r++){var z2=hz0+r*G0;for(c=0;c<nx;c++){var x2=hx0+c*G0,de=Math.min(x2-hx0,z2-hz0);if(!(z2<-2600||de<3400))continue;
        var k2=r*nx+c,h1=Hh[k2],dn=nrD(x2,z2),wn=smoothstep(150,550,dn);if(wn<=0)continue;
        var lam=nrJ<0?(z2<-3300?1:0):smoothstep(7900,8400,nrJ*DS),D=coastD(x2,z2),yc=D<0?Math.max(.3,3+.12*D):3+COASTK*D;
        if((z2<-2600||de<1700)&&h1>yc)h1+=(yc-h1)*wn*lam;
        if(de<3400){var ye=de<1700?3+.12*Math.max(0,de):207+.22*(de-1700);if(h1>ye)h1+=(ye-h1)*wn;}   // v12b-5：1700 m 以外不再直接截斷成平頂陡崖，改成斜率 22% 的緩坡一路接回原地形
        Hh[k2]=Math.max(.3,h1);}}
    // v12b-5：大屯山（塔山）搬到出霧後的髮夾彎段左側（離路約 800 m）：原地的山頭取消，改在這裡堆起 +320 m 的山頭（在海岸降低之後才堆，不會被截平）＋頂上壓平 70 m 圓台放塔
    var pk0=hb(PEAK.x,PEAK.z),PR_=650,PKA=320;PEAK.y=pk0+PKA;PEAK.gx=PEAK.x;PEAK.gz=PEAK.z;
    for(r=0;r<nz;r++){var zz=hz0+r*G0;if(Math.abs(zz-PEAK.z)>PR_*2.4)continue;for(c=0;c<nx;c++){var xx=hx0+c*G0,dd=Math.hypot(xx-PEAK.x,zz-PEAK.z);if(dd>PR_*2.4)continue;
        var g=Math.exp(-(dd/PR_)*(dd/PR_)),wv=smoothstep(250,520,nrD(xx,zz)),k=r*nx+c;Hh[k]+=PKA*g*wv;}}
    var pkL=hb(PEAK.x,PEAK.z);   // 頂部壓平：70 m 內拉到山頂高度（機房、塔腳不懸空）
    for(r=0;r<nz;r++){var zz2=hz0+r*G0;if(Math.abs(zz2-PEAK.z)>110)continue;for(c=0;c<nx;c++){var xx2=hx0+c*G0,d2=Math.hypot(xx2-PEAK.x,zz2-PEAK.z);if(d2>110)continue;var k4=r*nx+c;Hh[k4]+=(pkL-Hh[k4])*(1-smoothstep(45,110,d2));}}
  })();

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
  (function(){var run=null;for(i=10;i<N-10;i++){var s1=i*DS,want=SIDE[i]!==0&&(s1>1500)&&vnoise(s1/90,SIDE[i]*3.1,77)>.52;if(want&&run&&run.sd===SIDE[i])run.i1=i;else{if(run&&run.i1-run.i0>12)RWALL.push(run);run=want?{sd:SIDE[i],i0:i,i1:i}:null;}}if(run&&run.i1-run.i0>12)RWALL.push(run);RWALL.forEach(function(W,n){W.h=2.2+1.6*v10hash(n*3.7+.2);for(var r=W.i0;r<=W.i1;r++)WH[W.sd>0?1:0][r]=W.h;});})();
  function wallH(i,sd){return WH[sd>0?1:0][i];}
  // ---------- 平台（洋房草坪、觀景台、便利商店等）：own() 與 H() 都套用，路旁網格與外圍地形一致 ----------
  var FLAT=[];
  function padApply(x,z,h){for(var p=0;p<FLAT.length;p++){var Fp=FLAT[p],dx=x-Fp.x,dz=z-Fp.z;if(Math.abs(dx)>Fp.r+Fp.bl||Math.abs(dz)>Fp.r+Fp.bl)continue;var fd=Math.sqrt(dx*dx+dz*dz);if(fd<Fp.r+Fp.bl){var fw=1-smoothstep(Fp.r,Fp.r+Fp.bl,fd);h=h*(1-fw)+Fp.lv*fw;}}return h;}
  function inPad(x,z,m){for(var p=0;p<FLAT.length;p++){var Fp=FLAT[p];if(Math.hypot(x-Fp.x,z-Fp.z)<Fp.r+(m||0))return Fp;}return null;}
  // ---------- 斷面高度 ----------
  function own0(i,lat){var sd=lat<0?-1:1,al=Math.abs(lat),u=upv(i,sd);P(i,lat,0,q3);
    var nz=(vnoise(q3.x/22,q3.z/22,41)-.5)*2+(vnoise(q3.x/7,q3.z/7,42)-.5)*.6,y,tn=i*DS>TOWN-200?.45:1;
    if(u>.12){var o=Math.max(0,al-6.25),uu=Math.min(1,u*1.4)*tn;y=PY[i]+.16+uu*(.95*Math.min(o,7)+.6*Math.max(0,Math.min(o,40)-7)+.22*Math.max(0,o-40))+nz*Math.min(o,8)*.2;var wh=WH[sd>0?1:0][i];if(wh>0&&o>.45)y=Math.max(y,PY[i]+wh+.05+Math.max(0,o-.6)*.12);}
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
    if(d1<20){var nr=rowsNear(x,z,12);for(i0=0;i0<nr.length;i0++){j=nr[i0];dx=x-PX[j];dz=z-PZ[j];d=Math.sqrt(dx*dx+dz*dz);if(d<10){var lim=PY[j]-.65-.3*Math.max(0,d-6.5);if(h>lim)h=lim;}}}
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
  // 觀景台方向：朝台北盆地的那一側
  function basinSide(i){var bx=F.basin[0]-PX[i],bz=F.basin[1]-PZ[i];return (-Math.sin(TH[i])*bx+Math.cos(TH[i])*bz)>0?1:-1;}
  // --- 文化後山觀景台＋景觀餐廳（朝盆地側、路上看得到） ---
  var VIEW=null,VIEW_SC=1;
  // 觀景台往盆地的視線範圍內不種高樹（讓台北盆地燈海露出來）
  function inViewCone(x,z){if(!VIEW)return false;var dx=x-VIEW.ox,dz=z-VIEW.oz,d=Math.hypot(dx,dz);if(d>2200||d<5)return false;return (dx*VIEW.ux+dz*VIEW.uz)/d>.93;}

  // ---------- v12b-2 植物：綠色隧道用的傾斜闊葉大樹、竹叢（局部座標 +x ＝ 朝路中心） ----------
  var TUNB=6;
  function segCyl(p0,p1,r0,r1,sg){var dx=p1[0]-p0[0],dy=p1[1]-p0[1],dz=p1[2]-p0[2],len=Math.sqrt(dx*dx+dy*dy+dz*dz),g=new THREE.CylinderGeometry(r1,r0,len,sg||5,1,true),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(dx/len,dy/len,dz/len));
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(q));g.translate((p0[0]+p1[0])/2,(p0[1]+p1[1])/2,(p0[2]+p1[2])/2);return g;}
  function geoArchTree(){var G2=[],tr=new THREE.CylinderGeometry(.22,.48,9.2,6,1,true);tr.translate(0,4.6,0);tr.rotateZ(-.26);G2.push({g:tr,col:BARK});
    var B=[[2.4,10.8,0,3.5],[.2,10.1,2.3,2.5],[.5,10.2,-2.4,2.6],[4.8,11.6,1.1,2.4],[5.6,11.2,-1.2,2.1],[1.6,13.0,.2,2.7],[3.3,12.4,-1.8,2.2]];
    B.forEach(function(b,n){var base=n%2?[lin(.20),lin(.36),lin(.14)]:[lin(.15),lin(.30),lin(.13)];G2.push({g:v10ico(b[3],b,0),blob:true,c:b,col:leafCol(base,6,14.5)});});
    var g=v10merge(G2),p=g.attributes.position.array,mn=1e9;for(var k=0;k<p.length;k+=3)if(p[k]>2.6&&p[k+1]<mn)mn=p[k+1];TUNB=mn;return g;}
  function geoBamboo(){var G2=[],stem=function(){return [lin(.46),lin(.55),lin(.22)];},lf=leafCol([lin(.30),lin(.52),lin(.13)],4,13);
    var cul=[[0,0,9.6,1.7,.1],[.5,.3,11.5,2.1,-.2],[-.5,.4,10.2,2.4,.3],[.2,-.5,12.4,1.4,-.1],[-.3,-.4,8.8,1.9,.25],[.7,-.2,10.8,2.6,0],[-.6,.1,9.4,1.2,-.3]];
    cul.forEach(function(c){var h=c[2],pt=function(t){return [c[0]+c[3]*t*t,h*t,c[1]+c[4]*t*t];},a=pt(0),b=pt(.4),d=pt(.75),e=pt(1);
      G2.push({g:segCyl(a,b,.09,.075,5),col:stem},{g:segCyl(b,d,.075,.06,5),col:stem},{g:segCyl(d,e,.06,.04,5),col:stem});
      [[.68,1.25],[.88,1.1],[1,.95]].forEach(function(f){var q=pt(f[0]),cc=[q[0],q[1],q[2],f[1]];G2.push({g:v10ico(f[1],cc,0),blob:true,c:cc,col:lf});});});
    return v10merge(G2);}
  // v13.3：遠處（約 150 m 外）換成的簡化版樹，三角形大約剩 1/3～1/2；形狀、顏色跟近處版一樣
  function geoArchTreeFar(){var G2=[],tr=new THREE.CylinderGeometry(.22,.48,9.2,4,1,true);tr.translate(0,4.6,0);tr.rotateZ(-.26);G2.push({g:tr,col:BARK});
    [[2.4,10.8,0,3.7],[.2,10.1,2.3,2.7],[.5,10.2,-2.4,2.8],[4.2,11.8,.4,2.9],[1.6,13.0,.2,2.8]].forEach(function(b,n){var base=n%2?[lin(.20),lin(.36),lin(.14)]:[lin(.15),lin(.30),lin(.13)];G2.push({g:v10ico(b[3],b,0),blob:true,c:b,col:leafCol(base,6,14.5)});});
    return v10merge(G2);}
  function geoBambooFar(){var G2=[],stem=function(){return [lin(.46),lin(.55),lin(.22)];},lf=leafCol([lin(.30),lin(.52),lin(.13)],4,13);
    [[0,0,9.6,1.7,.1],[.5,.3,11.5,2.1,-.2],[-.5,.4,10.2,2.4,.3],[.2,-.5,12.4,1.4,-.1],[-.3,-.4,8.8,1.9,.25],[.7,-.2,10.8,2.6,0],[-.6,.1,9.4,1.2,-.3]].forEach(function(c){var h=c[2],pt=function(t){return [c[0]+c[3]*t*t,h*t,c[1]+c[4]*t*t];};
      G2.push({g:segCyl(pt(0),pt(.6),.085,.06,3),col:stem});var q=pt(.86),cc=[q[0],q[1],q[2],1.45];G2.push({g:v10ico(1.45,cc,0),blob:true,c:cc,col:lf});});
    return v10merge(G2);}
  function geoBroadFar(){var G2=[{g:v10cyl(.12,.2,2.8,1.4,3),col:BARK}];[[0,3.45,0,1.8],[.1,4.3,.15,1.1]].forEach(function(b){G2.push({g:v10ico(b[3],b),blob:true,c:b,col:leafCol([lin(.27),lin(.38),lin(.17)],2.0,5.2)});});return v10merge(G2);}
  function geoCedarFar(){var G2=[{g:v10cyl(.09,.17,2.2,1.1,3),col:BARK}];[[1.15,2.7,2.4],[.85,2.4,4.0],[.45,1.8,5.8]].forEach(function(l){G2.push({g:v10cone(l[0],l[1],l[2],5),col:leafCol([lin(.16),lin(.30),lin(.17)],1.2,7.2)});});return v10merge(G2);}
  // ================= v12b-2 規劃：二子坪遊客服務站＋停車場、于右任牌坊、大屯自然公園湖＋涼亭、北新莊農舍 =================
  var VC=null,ARCHP=null,LAKE=null,PAV=null,FARMS=[],LAKESEL=null;
  function dsite(s,sd,lat){var i0=Math.round(s/DS);P(i0,sd*lat,0,q3);return {i:i0,x:q3.x,z:q3.z,lat:lat,sd:sd};}
  function siteOK(p,ext){var d=distRoad(p.x,p.z,p.lat+60);return d>=p.lat-2.5&&d>=ext;}
  function downSd(i){return SIDE[i]?-SIDE[i]:1;}
  function padLv(i,sd,lat){var h=own0(i,sd*lat);return clamp(h+1.0,PY[i]-3.5,PY[i]+.12);}
  yield*(function*(){   // v13.3：改成 generator，讀取時可以分段
    // 二子坪遊客服務站：停車場在近路側、小建築在後方（下坡／平坦側）
    var s0=1520,i0=Math.round(s0/DS),sd=downSd(i0),lot=dsite(s0,sd,22),bld=dsite(s0+6,sd,37);
    if(siteOK(lot,14)&&siteOK(bld,12)){var lv=padLv(i0,sd,22);FLAT.push({x:lot.x,z:lot.z,r:10.5,bl:6,lv:lv,paved:1});FLAT.push({x:bld.x,z:bld.z,r:9,bl:6,lv:lv,lawn:1});
      VC={lot:lot,bld:bld,lv:lv,rot:TH[i0],sd:sd,i:i0};occSet(lot.x,lot.z,26,26,0);occSet(bld.x,bld.z,24,22,0);}
    // 于右任牌坊：路邊小廣場（鋪面），牌坊面向公路、不擋路
    var a0=M.arch+6,ia=Math.round(a0/DS),sa=downSd(ia),ap=dsite(a0,sa,18);
    if(siteOK(ap,11)){var lva=padLv(ia,sa,18);FLAT.push({x:ap.x,z:ap.z,r:9,bl:5,lv:lva,paved:1});ARCHP={x:ap.x,z:ap.z,lv:lva,rot:TH[ia],sd:sa,i:ia};occSet(ap.x,ap.z,24,14,TH[ia]);}
    // 大屯自然公園（v12b-4）：湖搬到路旁較平緩處（湖岸離中心線 ≥12 m、水面比路面低約 1.5 m，追車鏡頭看得到）；涼亭在公路與湖之間、靠岸邊
    yield*(function*(){var best=null,sdc,lat0,s1,k2,ang,rr,cl,hh;
      for(s1=M.datun+60;s1<=M.datun+440;s1+=10){yield .12+.08*(s1-M.datun-60)/380;var ic=Math.round(s1/DS);
        for(sdc=-1;sdc<=1;sdc+=2)for(lat0=58;lat0<=68;lat0+=2){var lkc=dsite(s1,sdc,lat0);if(!siteOK(lkc,55))continue;
          var hc=H(lkc.x,lkc.z),wyc=Math.min(hc-.7,PY[ic]-1.0),mn=1e9,mx=-1e9;
          ring:for(rr=0;rr<=48;rr+=12)for(k2=0;k2<(rr?16:1);k2++){ang=k2/16*6.2832;hh=H(lkc.x+Math.cos(ang)*rr,lkc.z+Math.sin(ang)*rr);if(hh<mn)mn=hh;if(hh>mx)mx=hh;if(mn<wyc-1.1||mx>wyc+14)break ring;}   // v13.3：一超出就停（結果相同、快很多）
          if(mn<wyc-1.1||mx>wyc+14)continue;   // 外圈不能比水面低太多（不然水面浮空）、也不能是陡坡
          var rd=0;for(cl=8;cl<=14;cl+=3){P(ic,sdc*cl,0,q3);rd=Math.max(rd,Math.abs(H(q3.x,q3.z)-PY[ic]));}
          if(rd>2.6)continue;   // 路與湖之間的草坡要平緩
          var sc=(mx-mn)+Math.abs(hc-(PY[ic]-.8))*1.2+rd*.8+Math.abs(s1-(M.datun+200))*.004+(lat0-58)*.12;
          if(!best||sc<best.sc)best={sc:sc,s:s1,sd:sdc,lat:lat0,hc:hc,i:ic};}}
      if(!best)return;
      var il=best.i,sl=best.sd,lk=dsite(best.s,sl,best.lat),hl=best.hc,lvl=Math.min(hl-2.4,PY[il]-2.7);FLAT.push({x:lk.x,z:lk.z,r:30,bl:18,lv:lvl,lawn:1});
      LAKE={x:lk.x,z:lk.z,wy:lvl+1.7,i:il,sd:sl,rot:TH[il]};occSetV(lk.x,lk.z,100,100,0);
      // 公路到湖之間的草坡不種樹（鏡頭才看得到湖）
      var cc=dsite(best.s-50,sl,(6.5+best.lat-42)/2+3);occSetV(cc.x,cc.z,220,Math.max(8,best.lat-42-6.5),TH[il]);
      var pv=dsite(best.s-34,sl,Math.max(12.5,best.lat-44-5));if(siteOK(pv,8)){var lvp=own0(pv.i,sl*pv.lat);FLAT.push({x:pv.x,z:pv.z,r:4.2,bl:4,lv:lvp,lawn:1});PAV={x:pv.x,z:pv.z,lv:lvp,rot:TH[pv.i],sd:sl};occSetV(pv.x,pv.z,12,12,0);}
      LAKESEL=best;
    })();
    // 北新莊農舍
    [[8770,1,27],[8850,-1,31],[8945,1,25],[9010,-1,35],[9075,1,31],[9140,-1,28],[9190,1,42],[8715,-1,46]].forEach(function(c,n){var p=dsite(c[0],c[1],c[2]);if(!siteOK(p,10))return;var lv=own0(p.i,c[1]*c[2]);if(Math.abs(lv-PY[p.i])>10)return;
      FLAT.push({x:p.x,z:p.z,r:8.5,bl:5,lv:lv,lawn:1});FARMS.push({x:p.x,z:p.z,lv:lv,rot:TH[p.i]+(n%3===2?Math.PI/2:0),sd:c[1],i:p.i,n:n});occSet(p.x,p.z,20,16,TH[p.i]);});
  })();

  yield .22;
  // ================= 材質 =================
  var VM=v10mats(),terMat=VM.terMat,terMatT=VM.terMatT,roadMatP=VM.roadMatP,RLEN=VM.RLEN,concMat=VM.concMat,concMatV=VM.concMatV,railMat=VM.railMat,postMat=VM.postMat,reflM=VM.reflM,dlMat=VM.dlMat,poleM=VM.poleM,wireM=VM.wireM,
    MB=VM.MB,MCd=VM.MCd,MS=VM.MS,MG=VM.MG,MBB=VM.MBB,GB=VM.GB,GC=VM.GC,GSh=VM.GSh,GSu=VM.GSu,GBB=VM.GBB,poleG=VM.poleG,boxG=VM.boxG,postG=VM.postG,reflG=VM.reflG,dlG=VM.dlG,rockC=VM.rockC,rockN=VM.rockN;
  function leafM2(k,amp,H,side){var m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0,side:side||THREE.FrontSide});m.envMapIntensity=.6;return windMat(m,H,amp,k,true);}
  var MTun=leafM2('bltun',.05,11),MBam=leafM2('blbam',.1,10,THREE.DoubleSide);
  var GTun=geoArchTree(),GBam=geoBamboo(),GTunF=geoArchTreeFar(),GBamF=geoBambooFar(),GBF=geoBroadFar(),GCF=geoCedarFar(),GHe=geoHedge(),GLp=geoStreetLamp(),GCam=geoSpeedCam();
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
    if(d>10){var fq=Math.hypot(x-FZ.x,z-FZ.z);if(fq<FZ.r){var fm=(1-smoothstep(FZ.r*.55,FZ.r,fq))*smoothstep(10,24,d),fn=vnoise(x/46,z/46,51),fs=vnoise(x/17,z/17,52),fr_,fg_,fb_;   // 北新莊的田（水稻、休耕、菜園、積水田）
      if(fn<.28){fr_=.5;fg_=.8;fb_=.28;}else if(fn<.46){fr_=.68;fg_=.88;fb_=.38;}else if(fn<.6){fr_=.78;fg_=.7;fb_=.44;}else if(fn<.78){fr_=.3;fg_=.56;fb_=.22;}else{fr_=.52;fg_=.6;fb_=.58;}
      var fk=.88+.24*fs;tr+=(fr_*fk-tr)*fm;tg+=(fg_*fk-tg)*fm;tb+=(fb_*fk-tb)*fm;}}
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
  function gY(i,sd,lat,x,z){var ty=sideType(i,sd),lat0=ty==='s'?7.2:(ty==='g'?6.25:5.62),ol=outLat(i,sd),sc=(ol-lat0)/11.25;if(lat<lat0)return ty==='r'?PY[i]-.08:PY[i]+.15;if(lat>ol)return gridY(x,z);   /* 巴拉卡：髮夾彎內側 OUT 很窄，原本 surfY↔gY 會互相呼叫到爆堆疊 */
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
  var LAMPS=[];for(s=30;s<L-10;){var il=Math.round(s/DS),sdl=SIDE[il]?-SIDE[il]:(LAMPS.length%2?1:-1);LAMPS.push({i:il,sd:sdl});s+=s<4400?42:30;}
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
    var road=new THREE.Mesh(v10grid(rows,[0,1,2,3,4],function(i,c,o){var L2=[-5,-2.5,0,2.5,5][c];if(c===0&&sideType(i,-1)==='r')L2=-5.62;if(c===4&&sideType(i,1)==='r')L2=5.62;P(i,L2,0,o);o.u=(L2+5)/10.62;o.v=i*DS/RLEN;}),roadMatP);
    road.receiveShadow=true;Gc.add(road);
    var STR=[],GUT=[],RAI=[],SWK=[],WAL=[];
    [-1,1].forEach(function(sd){STR.push(v10grid(rows,LST.map(function(v,c){return c;}),function(i,c,o){var ty=sideType(i,sd),up=ty!=='r',lat0=ty==='s'?7.2:(up?6.25:5.62),sc=(outLat(i,sd)-lat0)/11.25,al=lat0+LST[c]*sc,L=sd*al;P(i,L,0,o);
        var y=c===LST.length-1?Hq(o.x,o.z,sub3(rowsNear(o.x,o.z,120))):own(i,L);if(c===0)y=ty==='s'?PY[i]+.15:(up?PY[i]+.15:PY[i]-.08);
        o.y=y;var oo=Math.max(0,al-6.25);var bl=(ty==='g')?Math.min(1,Math.max(0,(1-smoothstep(4,11,oo))*(.75+.9*vnoise(o.x/9,o.z/9,43)))):0;if(wallH(i,sd)>0)bl*=.3;o.bl=bl;
        terCol(o.x,o.z,y,al,!up,o);if((i*DS>TOWN-40&&al<15)||occ(o.x,o.z)){var pv=.3+.04*vnoise(o.x/5,o.z/5,9);o.r=pv;o.g=pv*.98;o.b=pv*.93;o.bl=0;}o.v=(al+Math.abs(y-PY[i]))/3.4;o.u=i*DS/3.4;}));});
    [-1,1].forEach(function(sd){var runs=[],cur=[],ct=null;rows.forEach(function(i){var ty=sideType(i,sd);if(ty!==ct){if(cur.length>1)runs.push([ct,cur]);cur=cur.length?[cur[cur.length-1]]:[];ct=ty;}cur.push(i);});if(cur.length>1)runs.push([ct,cur]);
      runs.forEach(function(rn){var ty=rn[0],rs=rn[1];
        if(ty==='g'){var GP=[[5.0,0],[5.12,0],[5.16,-.38],[5.24,-.43],[5.86,-.43],[5.94,-.38],[5.98,.17],[6.25,.17]],gp=[0];for(k=1;k<GP.length;k++)gp.push(gp[k-1]+Math.hypot(GP[k][0]-GP[k-1][0],GP[k][1]-GP[k-1][1]));
          GUT.push(v10grid(rs,GP.map(function(p,j){return j;}),function(i,j,o){P(i,sd*GP[j][0],GP[j][1],o);o.u=gp[j]*1.4;o.v=i*DS/1.6;}));}
        else if(ty==='s'){var SP=[[5.0,0],[5.0,.16],[5.18,.18],[7.2,.18]];SWK.push(v10grid(rs,SP.map(function(p,j){return j;}),function(i,j,o){P(i,sd*SP[j][0],SP[j][1],o);o.u=SP[j][0]*.5+SP[j][1];o.v=i*DS/2;}));}
        else{var WP=[[.06,.46],[.0,.5],[-.05,.55],[-.03,.6],[-.01,.62],[-.03,.64],[-.05,.69],[0,.74],[.06,.78]];
          RAI.push(v10grid(rs,WP.map(function(p,j){return j;}),function(i,j,o){P(i,sd*(5.45+WP[j][0]),WP[j][1],o);o.u=j/8;o.v=i*DS;}));}});
      // 擋土牆（上坡側）
      var wr=[];rows.forEach(function(i){if(wallH(i,sd)>0)wr.push(i);else{if(wr.length>1)mkW(wr);wr=[];}});if(wr.length>1)mkW(wr);
      function mkW(rs){var WPp=[[6.63,.1],[6.65,1],[6.97,1],[6.99,.6]];WAL.push(v10grid(rs,WPp.map(function(p,j){return j;}),function(i,j,o){var hh=wallH(i,sd);P(i,sd*WPp[j][0],j===0?.1:(j===3?hh*.6:hh+.05),o);o.u=j===0?0:(j===1?hh/2:hh/2+.2);o.v=i*DS/2;}));}});
    [[STR,terMat,false],[GUT,concMat,false],[RAI,railMat,true],[SWK,swM,false],[WAL,wallM2,true]].forEach(function(e){var mg=v10mergeIdx(e[0]);if(!mg)return;var mm=new THREE.Mesh(mg,e[1]);mm.receiveShadow=true;mm.castShadow=e[2];Gc.add(mm);});
    // 立柱、反光片、導標、電線桿
    var WIRE=null,Gn=new THREE.Group();
    var posts=inst(postG,postMat,140,sph,true),refl=inst(reflG,reflM,90,sph,false),dl=inst(dlG,dlMat,24,sph,true),tpl=inst(poleG,poleM,8,sph,true),tops=[];
    for(i=r0;i<r1;i+=2){[-1,1].forEach(function(sd){var ty=sideType(i,sd);if(ty==='g'){if(i%12===6){P(i,sd*6.12,.17+.52,q3);put(dl,q3.x,q3.y,q3.z,1,1,-TH[i],1,1,1);P(i,sd*6.06,1.08,q3);put(refl,q3.x,q3.y,q3.z,1.1,1.6,-TH[i],1,1,1);}}
        else if(ty==='r'){P(i,sd*5.6,.38,q3);put(posts,q3.x,q3.y,q3.z,1,1,-TH[i],1,1,1);if(i%6===0){P(i,sd*5.4,.84,q3);put(refl,q3.x,q3.y,q3.z,1,1,-TH[i],1,1,1);}}});}
    for(i=r1;i<r1;i+=22){var sdp=SIDE[i]||1,lat=sdp*7.6;if(sideType(i,sdp)==='s')lat=sdp*7.0;P(i,lat,0,q3);var gy=(sideType(i,sdp)==='s'?PY[i]+.18:own(i,lat)-.3);put(tpl,q3.x,gy,q3.z,1,1,-TH[i]+Math.PI/2,1,1,1);
      var ax=Math.cos(TH[i]+Math.PI/2),az=Math.sin(TH[i]+Math.PI/2);tops.push([[q3.x-ax*.85,gy+8.95,q3.z-az*.85],[q3.x,gy+8.95,q3.z],[q3.x+ax*.85,gy+8.95,q3.z+az*.85]]);}
    if(tops.length>1){var wp=[];for(k=1;k<tops.length;k++){var dd=Math.hypot(tops[k][1][0]-tops[k-1][1][0],tops[k][1][2]-tops[k-1][1][2]);if(dd>70)continue;for(var w=0;w<3;w++){var aa=tops[k-1][w],bb=tops[k][w];for(q=0;q<12;q++)[q/12,(q+1)/12].forEach(function(t1){var sag=4*t1*(1-t1)*.9;wp.push(aa[0]+(bb[0]-aa[0])*t1,aa[1]+(bb[1]-aa[1])*t1-sag,aa[2]+(bb[2]-aa[2])*t1);});}}
      var wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(wp,3));wg.boundingSphere=sph.clone();WIRE=new THREE.LineSegments(wg,wireM);}
    // 路燈＋燈罩（夜晚發亮）＋路面假光暈（每區合併成一個網格）
    var LPm=inst(GLp,poleM,12,sph,true),LNm=inst(lensG,lampLens,12,sph,false),GW=[],GWu=[];
    LAMPS.forEach(function(Lp){if(Lp.i<r0||Lp.i>=r1)return;var ty=sideType(Lp.i,Lp.sd),lat=Lp.sd*(ty==='r'?6.45:(ty==='s'?6.9:6.7));P(Lp.i,lat,0,q3);var gy=ty==='r'?PY[Lp.i]-.15:(ty==='s'?PY[Lp.i]+.18:Math.min(own(Lp.i,lat),PY[Lp.i]+1.2));
      var ry=-TH[Lp.i]+(Lp.sd>0?0:Math.PI);put(LPm,q3.x,gy,q3.z,1,1,ry,1,1,1);put(LNm,q3.x,gy,q3.z,1,1,ry,1,1,1);
      var cl2=Lp.sd*3.4,la=Math.max(-5.2,cl2-6.5),lb=Math.min(5.2,cl2+6.5),ia=Math.max(0,Lp.i-4),ib=Math.min(N-1,Lp.i+4),u0=(la-cl2+6.5)/13,u1=(lb-cl2+6.5)/13;
      var pts=[[ia,la],[ib,la],[ib,lb],[ia,lb]].map(function(p){P(p[0],p[1],0,q4);return [q4.x,PY[p[0]]+.04,q4.z];});
      GWu.push([u0,0],[u0,1],[u1,1],[u0,0],[u1,1],[u1,0]);GW.push(pts[0],pts[1],pts[2],pts[0],pts[2],pts[3]);});
    var GLW=null;if(GW.length){var gp2=[],gu=[];GW.forEach(function(p,n){gp2.push(p[0],p[1],p[2]);gu.push(GWu[n][0],GWu[n][1]);});var gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(gp2,3));gg.setAttribute('uv',new THREE.Float32BufferAttribute(gu,2));gg.computeVertexNormals();gg.computeBoundingSphere();GLW=new THREE.Mesh(gg,glowM);GLW.renderOrder=2;GLW.visible=false;Gc.add(GLW);}
    // 測速照相桿
    var CAMm=inst(GCam,poleM,2,sph,true);SCAM.forEach(function(sc){var ic=Math.round(sc[0]/DS);if(ic<r0||ic>=r1)return;var ty=sideType(ic,sc[1]),lat=sc[1]*8.4;P(ic,lat,0,q3);put(CAMm,q3.x,own(ic,lat)-.2,q3.z,1,1,-TH[ic]+(sc[1]>0?0:Math.PI),1,1,1);});
    // ---- 近處 3D 植物（依路段分區） ----
    var TB=inst(GB,MB,170,sph,true),TC=inst(GC,MCd,170,sph,true),TS=inst(GSh,MS,200,sph,true),TG=inst(GSu,MG,300,sph,false),TT=inst(GTun,MTun,40,sph,true),TTx=inst(GTun,MTun,26,sph,false),TBm=inst(GBam,MBam,34,sph,false),TBx=inst(GBam,MBam,22,sph,false);
    for(s=r0*DS+3;s<r1*DS;s+=1.1){i=Math.round(s/DS);var cu=curv(i);
      var zA=s<M.arch?0:s<M.h1end?1:s<M.h2end?2:3,pT=[.40,.50,.36,.08][zA],pG=[.22,.12,.10,.06][zA],pS=[.22,.28,.22,.08][zA],pC=[.5,.45,.4,.15][zA];
      for(var side=0;side<2;side++){var sd=side?1:-1,ty=sideType(i,sd),up=ty==='g',inside=(Math.abs(cu)>.004)&&((cu>0)===(sd>0)),lat,x,z,y,ol=outLat(i,sd);
        if(rnd()<pG){lat=up?7.2+Math.pow(rnd(),1.6)*20:7.2+Math.pow(rnd(),1.4)*14;if(lat>ol-.5&&lat<17.5)continue;P(i,sd*lat,0,q3);x=q3.x;z=q3.z;if(occV(x,z))continue;y=gY(i,sd,lat,x,z);var sc=.75+rnd()*.6;
          put(TG,x,y-.05,z,sc,sc*(.85+rnd()*.4),rnd()*6.28,.9+rnd()*.15,.9+rnd()*.1,.85);}
        if(rnd()<pS){lat=(up?7.5:7.8)+rnd()*14;if(ty==='s')lat+=2;if(inside&&lat<13)lat+=6;P(i,sd*lat,0,q3);x=q3.x;z=q3.z;if(occV(x,z))continue;y=gY(i,sd,lat,x,z);var sc2=.8+rnd()*.8;put(TS,x,y-.15,z,sc2,sc2*(.8+rnd()*.4),rnd()*6.28,.8+rnd()*.3,.85+rnd()*.25,.8+rnd()*.2);}
        if(rnd()<pT){lat=(up?13:16)+Math.pow(rnd(),1.3)*(up?40:30);if(inside&&lat<20)lat+=8;if(lat>ol&&lat<17.5)lat=17.6;P(i,sd*lat,0,q3);x=q3.x;z=q3.z;if(occV(x,z))continue;y=gY(i,sd,lat,x,z);
          if(up&&lat<17)continue;if(nearRoad(x,z,i,9)||inViewCone(x,z))continue;
          var tc=rnd()<(up?.55:.4)*pC/.45?TC:TB,h=tc===TC?1.25+rnd()*.85:1.05+rnd()*.85,v=.78+rnd()*.35;put(tc,x,y-.3,z,h*(.85+rnd()*.3),h,rnd()*6.28,v*(tc===TC?.95:1),v*(1+rnd()*.15),v*.95);}
        // v12b-2：綠色隧道（牌坊～十八彎古道口）：高大闊葉樹樹冠往路中心傾斜（冠底離路面 7.5 m 以上）＋竹林
        if(s>M.arch-40&&s<M.h1end+40){var tz1=smoothstep(M.arch-40,M.arch+120,s)*(1-smoothstep(M.h1end-100,M.h1end+40,s));
          if(rnd()<.15*tz1){lat=9.8+rnd()*2.6;if(inside)lat+=.6;P(i,sd*lat,0,q3);x=q3.x;z=q3.z;
            if(!occV(x,z)&&!nearRoad(x,z,i,9.4)){y=gY(i,sd,lat,x,z);var dlt=y-PY[i],sy2=Math.max(1,(7.9-dlt)/TUNB);
              if(sy2<=2.1){var ryT=Math.atan2(sd*Math.cos(TH[i]),sd*Math.sin(TH[i]))+(rnd()-.5)*.5,vT=.8+rnd()*.4;put(rnd()<.6?TT:TTx,x,y-.4,z,1,sy2,ryT,vT*.9,vT,vT*.85);}}}
          var bp=vnoise(s/150,sd*2.7,63)>.36&&s>M.arch+200&&s<M.h1end-40?.13:.012;
          if(rnd()<bp){lat=11.6+rnd()*5;P(i,sd*lat,0,q3);x=q3.x;z=q3.z;if(!occV(x,z)&&!nearRoad(x,z,i,10.4)){y=gY(i,sd,lat,x,z);var ryB=Math.atan2(sd*Math.cos(TH[i]),sd*Math.sin(TH[i]))+(rnd()-.5)*1.2,sB=.85+rnd()*.4,vB=.85+rnd()*.3;put(rnd()<.6?TBm:TBx,x,y-.2,z,sB,sB*(.9+rnd()*.3),ryB,vB,vB*(.95+rnd()*.1),vB*.9);}}}
        // 山路旁零星楓香／山櫻都不屬於巴拉卡，已移除
      }}
    // ---- 建築（本區的民宅合併成一個網格） ----
    var K=v10cKit();(BLDC[ci]||[]).forEach(function(B){house(K,B);});
    var Gb=new THREE.Group(),bg=K.geo();if(bg){var bm=new THREE.Mesh(bg,bldM);bm.castShadow=true;bm.receiveShadow=true;Gb.add(bm);Gc.userData.bmesh=bm;}
    var Gv=new THREE.Group();[TB,TC,TS,TT,TTx,TBm,TBx,tpl,LPm,LNm,CAMm,dl].forEach(function(M){fin(M,Gv);});if(WIRE)Gv.add(WIRE);[posts,refl].forEach(function(M){fin(M,Gn);});
    // v13.3：樹的遠近兩種模型。區塊離鏡頭夠遠 → 換成簡化版網格（共用同一份擺放位置與顏色，不多畫一次）
    var LOD=[],castL=[];[[TB,GBF,1],[TC,GCF,1],[TT,GTunF,1],[TTx,GTunF,0,1],[TBm,GBamF,0],[TBx,GBamF,0,1]].forEach(function(p2){var M=p2[0];if(!M.count)return;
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
      var jn2=GJ[(cr0+ia)*GX+(cb0+ib)],ss=jn2>=0?jn2*DS:(fy>300?0:5000),pk=ss<M.arch?1:ss<M.h2end?.8:.3;if(fy<90)pk*=.5;if(rnd()>pk)continue;
      var cedar=rnd()<(ss<M.arch?.5:.25),hh2=(cedar?9:7)+rnd()*6,vv=.72+rnd()*.4;put(BBm,fx,fy-.6,fz,(cedar?-1:1)*hh2*(cedar?.75:1.15),hh2,0,vv*.92,vv,vv*.9);}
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
  var nC0=G.children.length;sign('巴拉卡',34,'#1b6b3a',0,true,G,2.8);sign('終點',FIN,'#b3261e',0,true,G,2.8);   // v12b-4：大門架抬高（牌面中心約路面 +10.5 m），追車鏡頭不再被擋
  function sign2(text,s0,side){var tex=cvs(256,96,function(g){g.fillStyle='#1b6b3a';g.fillRect(0,0,256,96);g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(5,5,246,86);g.fillStyle='#fff';g.font='bold 52px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,128,50);});
    var i0=Math.round(s0/DS),lat=side*8.6;P(i0,lat,0,q3);var gy=Math.max(PY[i0],gY(i0,side,Math.abs(lat),q3.x,q3.z)),cy=Math.max(PY[i0]+3.4,gy+2.4),m=new THREE.Mesh(new THREE.PlaneGeometry(5.6,2.1),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));   // 牌面底緣 ≥ 路面+2.35 m、≥ 地面+1.35 m，高於護欄頂
    m.position.set(q3.x,cy,q3.z);m.rotation.y=-TH[i0]-Math.PI/2;G.add(m);var h2=cy-1.05-gy+.3,pm=new THREE.Mesh(new THREE.BoxGeometry(.2,h2,.2),new THREE.MeshLambertMaterial({color:C(0x888888)}));pm.position.set(q3.x,gy-.3+h2/2,q3.z);G.add(pm);}
  sign2('鞍部',M.saddle-20,1);sign2('二子坪',M.erzi-20,-1);sign2('大屯公園',M.datun-20,1);sign2('牌坊',M.arch-20,-1);sign2('十八彎',M.h1end-20,1);
  var SIGNM=[];for(var sc0=nC0;sc0<G.children.length;sc0++){var so=G.children[sc0];so.traverse(function(o2){if(o2.material&&o2.material.isMeshBasicMaterial&&o2.material.map)SIGNM.push(o2.material);});}
  // 彎道導標
  var chev=[0,1].map(function(k2){var im=new THREE.InstancedMesh(new THREE.PlaneGeometry(1.5,1.5),new THREE.MeshBasicMaterial({map:chevTex[k2],side:THREE.DoubleSide}),320);im.count=0;G.add(im);return im;});
  for(var ic=0;ic<N;ic+=5){var c1=T[ic];if(Math.abs(c1)<0.016)continue;var k3=c1>0?0:1,im2=chev[k3];if(im2.count>=320)continue;P(ic,(c1>0?-1:1)*7.35,1.5,q3);dummy.position.set(q3.x,q3.y,q3.z);dummy.rotation.set(0,-TH[ic]-Math.PI/2,0);dummy.scale.set(1,1,1);dummy.updateMatrix();im2.setMatrixAt(im2.count++,dummy.matrix);}
  // 路燈光點（夜晚）、民宅窗戶光點（遠處也看得到）
  var lampPts=[];LAMPS.forEach(function(Lp){var ty=sideType(Lp.i,Lp.sd);P(Lp.i,Lp.sd*(ty==='r'?6.45:6.8)-Lp.sd*2.85,7.85,q3);lampPts.push(q3.x,q3.y+(ty==='r'?-.15:0),q3.z);});
  var lampGlow=points(lampPts,5,0xffa85a,true,G);

  // ---------- v12b-2 地標：二子坪遊客服務站、于右任牌坊、涼亭、北新莊農舍、大屯山電視轉播塔 ----------
  function loc2(o,a,b){var c=Math.cos(o.rot),sn=Math.sin(o.rot);return [o.x+a*c-b*sn,o.z+a*sn+b*c];}
  function plaque(text,w,h,bg,fg,x,y,z,faceX,faceZ){var tex=cvs(256,Math.round(256*h/w),function(g,ww,hh){g.fillStyle=bg;g.fillRect(0,0,ww,hh);g.strokeStyle=fg;g.lineWidth=4;g.strokeRect(4,4,ww-8,hh-8);g.fillStyle=fg;g.font='bold '+Math.round(hh*.52)+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,ww/2,hh/2+2);});
    var m=new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}),mm=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);mm.position.set(x,y,z);mm.rotation.y=Math.atan2(faceX,faceZ);G.add(mm);SIGNM.push(m);return mm;}
  var WALLP=['#e8e2d0','#d9c9a8','#c9d3c4','#e5cfc7','#dcd6c4','#cfd8dc'];
  if(VC){(function(){var vo={x:VC.bld.x,z:VC.bld.z,rot:VC.rot},vy=VC.lv,sd=VC.sd,tn=[-Math.sin(VC.rot),Math.cos(VC.rot)];
    LK.box(vo.x,vy-.3,vo.z,17,3.9,8.4,vo.rot,lc('#ebe6d8'),3,lc('#8a8478'),5,vy-.3,true);
    LK.gable(vo.x,vy+3.6,vo.z,17,8.4,2.3,vo.rot,lc('#5d7a5e'),5,.7,lc('#ebe6d8'));
    var cp=loc2(vo,0,-sd*4.9);LK.box(cp[0],vy+2.75,cp[1],6.2,.28,3.4,vo.rot,lc('#7a5a3c'),0,null,5,vy+2.75);
    [-2.6,2.6].forEach(function(a){var pp=loc2(vo,a,-sd*6.3);LK.box(pp[0],vy,pp[1],.28,2.75,.28,vo.rot,lc('#7a5a3c'),0,null,5,vy);});
    var ps=loc2(vo,0,-sd*4.3);plaque('二子坪遊客服務站',5.2,1.0,'#2e4a3a','#f2efe2',ps[0],vy+3.1,ps[1],-sd*tn[0],-sd*tn[1]);
    var wc=loc2(vo,13.5,sd*1.5);LK.box(wc[0],vy-.3,wc[1],4.6,3.1,3.4,vo.rot,lc('#d5d0c2'),0,lc('#6b6660'),5,vy-.3,true);LK.gable(wc[0],vy+2.8,wc[1],4.6,3.4,1.2,vo.rot,lc('#6b7a70'),5,.4,lc('#d5d0c2'));
    // 停車場：幾台停著的車
    var CC=['#c8c8c4','#2a3f5f','#8a2a2a','#e0dcd0','#3c4a3c','#5a5a60'];
    for(var k=0;k<7;k++){var ro=k<4?0:1,pa=-7.5+(k%4)*3.4+ro*1.7,pb=(ro?-1:1)*4.4;var cpz=loc2({x:VC.lot.x,z:VC.lot.z,rot:vo.rot},pa,pb);if(k===3||k===6)continue;
      var cr=vo.rot+Math.PI/2,col=lc(CC[k%CC.length]);LK.box(cpz[0],vy+.25,cpz[1],4.3,.75,1.8,cr,col,0,null,5,vy);LK.box(cpz[0],vy+1.0,cpz[1],2.3,.7,1.6,cr,lc('#20282f'),0,col,5,vy);}
  })();}
  if(ARCHP){(function(){var o={x:ARCHP.x,z:ARCHP.z,rot:ARCHP.rot},y=ARCHP.lv,st=lc('#a9a69b'),st2=lc('#8f8c82'),rf=lc('#27604a'),dk=lc('#40464a'),tn=[-Math.sin(ARCHP.rot),Math.cos(ARCHP.rot)],fd=-ARCHP.sd;
    function B(a,b,y0,w,h,d,c,t){var p=loc2(o,a,b);LK.box(p[0],y0,p[1],w,h,d,o.rot,c,t||0,null,5,y);}
    B(0,0,y-.05,14,.35,3.6,st2,0);
    [-5.4,-1.9,1.9,5.4].forEach(function(a,k){B(a,0,y+.3,.95,(k===1||k===2)?6.8:5.0,.95,st,0);B(a,0,y+.15,1.4,.35,1.4,st2,0);});
    B(0,0,y+6.2,4.8,.85,1.1,st,0);B(-3.65,0,y+4.4,3.3,.7,1.0,st,0);B(3.65,0,y+4.4,3.3,.7,1.0,st,0);
    B(0,0,y+5.25,2.8,.9,.3,dk,0);   // 中門匾額（素面）
    var pc=loc2(o,0,0);LK.gable(pc[0],y+7.05,pc[1],7.2,3.4,1.45,o.rot,rf,7,.5,st);
    [-3.65,3.65].forEach(function(a){var pp=loc2(o,a,0);LK.gable(pp[0],y+5.1,pp[1],5.0,2.8,1.0,o.rot,rf,7,.4,st);});
    // 兩側矮石欄
    [-1,1].forEach(function(sg){B(sg*8.6,0,y+.3,3.2,.9,.4,st2,0);});
  })();}
  if(PAV){(function(){var o={x:PAV.x,z:PAV.z,rot:PAV.rot},y=PAV.lv;
    // v12b-4：柱子與台基落地——台基底與四根柱腳都往下延伸到實際地表（取四角與中心的最低點）
    var gm=surfY(o.x,o.z);[[-2,-2],[2,-2],[2,2],[-2,2]].forEach(function(c){var p=loc2(o,c[0]*1.15,c[1]*1.15);gm=Math.min(gm,surfY(p[0],p[1]));});gm=Math.min(gm,y-.1)-.35;
    LK.box(o.x,gm,o.z,5.2,y+.3-gm,5.2,o.rot,lc('#b9b2a2'),0,null,5,gm,true);
    [[-2,-2],[2,-2],[2,2],[-2,2]].forEach(function(c){var p=loc2(o,c[0],c[1]);LK.box(p[0],y+.3,p[1],.3,2.6,.3,o.rot,lc('#8a3a2a'),0,null,5,y);});
    LK.hip(o.x,y+2.85,o.z,6.0,6.0,1.7,o.rot,lc('#2f5a45'),7,.3);
    var b1=loc2(o,0,1.7);LK.box(b1[0],y+.3,b1[1],3.2,.12,.5,o.rot,lc('#8a6a4a'),0,null,5,y);
  })();}
  FARMS.forEach(function(Fm){var o={x:Fm.x,z:Fm.z,rot:Fm.rot},y=Fm.lv,r=v10hash(Fm.n*7.3+2.1),wc=lc(WALLP[Math.floor(r*WALLP.length)%WALLP.length]),w=9+r*3.5,d=6.2+r*1.2;
    LK.box(o.x,y-.4,o.z,w,3.5,d,o.rot,wc,1,lc('#8a8478'),5,y-.4,true);
    LK.gable(o.x,y+3.1,o.z,w,d,1.9+r*.4,o.rot,lc(r<.5?'#a5412f':'#8a4a3a'),7,.45,wc);
    var an=loc2(o,w/2+1.4,-Fm.sd*(d/2-1.6));LK.box(an[0],y-.3,an[1],3.2,2.6,3.0,o.rot,lc(WALLP[(Math.floor(r*9)+2)%WALLP.length]),1,lc('#8a8478'),5,y-.3,true);
    var tk=loc2(o,-w/2+1.5,0);LK.cyl(tk[0],y+3.3,tk[1],.7,1.5,8,lc('#d8d8d4'),0);
    var fr=loc2(o,0,-Fm.sd*(d/2+.12));LK.box(fr[0],y+.9,fr[1],1.1,2.1,.12,o.rot,lc('#6a4a32'),0,null,5,y);
  });
  // ---- 大屯山主峰：電視轉播塔（紅白相間鐵塔）＋機房＋雷達罩；夜晚頂端紅色閃燈 ----
  var TWR={x:PEAK.gx,z:PEAK.gz,y:hb(PEAK.gx,PEAK.gz),sc:3.2};   // v13.2：塔再放大到 3.2 倍（約 225 m）、霧只蓋一半（v12b-5 是 2.3 倍，遠看還是太淡）
  var TK=v10cKit();
  (function(){var y=TWR.y,sc=TWR.sc,ws=sc*2.2,wd=1.4*ws,tx=TWR.x,tz=TWR.z;   // 高度放大 sc 倍；塔腳寬度放大 2.2*sc 倍（手機小畫面上才看得到塔身）
    for(var k=0;k<7;k++){var y0=y+k*10*sc,cl=lc(k%2?'#f2f0ea':'#d23a2a');
      [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(c){TK.box(tx+c[0]*wd,y0,tz+c[1]*wd,.42*ws,10.1*sc,.42*ws,0,cl,0,null,5,y0);});
      [[0,-1,5.6,0],[0,1,5.6,0],[-1,0,0,1],[1,0,0,1]].forEach(function(c){TK.box(tx+c[0]*wd,y0+4.6*sc,tz+c[1]*wd,c[3]?.3*ws:2.9*ws,.5*sc,c[3]?2.9*ws:.3*ws,0,cl,0,null,5,y0);});}
    TK.box(tx,y+70*sc,tz,1.0*ws,3.0*sc,1.0*ws,0,lc('#e8e6e0'),0,null,5,y+70*sc);
    LK.box(tx+14*sc,y-.5,tz-6*sc,13*1.8,5.2*1.8,8.5*1.8,.35,lc('#dcdad2'),0,lc('#a8a69e'),5,y-.5,true);
    LK.box(tx-12*sc,y-.5,tz+9*sc,7*1.8,4.2*1.8,6*1.8,-.2,lc('#d4d2ca'),0,lc('#a8a69e'),5,y-.5,true);
    var dome=new THREE.Mesh(new THREE.IcosahedronGeometry(4.6*1.8,1),new THREE.MeshStandardMaterial({color:C(0xe8e8e4),roughness:.7,metalness:0,flatShading:true}));dome.position.set(tx+14*sc,y+7.2*1.8,tz-6*sc);dome.castShadow=false;LM.add(dome);})();
  (function(){var tg=TK.geo();if(!tg)return;var tm=v10setup(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,metalness:0}),'twrfog',function(s2){s2.fragmentShader=s2.fragmentShader.replace('#include <fog_fragment>',chunk('fog_fragment',['fogC, fogFactor );','fogC, fogFactor * 0.55 );']));});
    var tme=new THREE.Mesh(tg,tm);tme.castShadow=true;tme.receiveShadow=true;LM.add(tme);})();   // 電視塔自己一個材質：霧只蓋 55%，遠遠就看得到紅白塔身
  (function(){var lg2=LK.geo();if(lg2){var lmM2=new THREE.Mesh(lg2,bldM);lmM2.castShadow=true;lmM2.receiveShadow=true;LM.add(lmM2);}})();   // 本段新增的建築（遊客服務站、牌坊、涼亭、農舍、電視塔）
  v10bake(LM);v10cSweep(G,'bl');
  yield .95;var T4=performance.now();
  // ---- 遠景山稜與海平面（整組以相機為中心等比縮小，不寫深度、最先畫；完整景觀下一段再做） ----
  // ---- v12b-2 遠景：海面（真實座標）、遠方山稜、觀音山／淡水對岸（整組以相機為中心等比縮小，不寫深度、最先畫） ----
  var CITY=new THREE.Group();G.add(CITY);var OF={fog:false,depthTest:false,depthWrite:false};
  function ofm(M2,o){var m=new M2(Object.assign({},OF,o||{}));return m;}
  var flM=ofm(THREE.MeshBasicMaterial,{color:C(0x86a3b8),toneMapped:false}),fl=new THREE.Mesh(new THREE.PlaneGeometry(60000,60000),flM);fl.rotation.x=-Math.PI/2;fl.position.set(cx,SEAY,cz);fl.renderOrder=-9.6;fl.frustumCulled=false;CITY.add(fl);
  var FCX=PX[N-1],FCZ=PZ[N-1];
  function azPos(c0,az,R,y){return [c0[0]+Math.sin(az)*R,y,c0[1]-Math.cos(az)*R];}
  var CTOP=new THREE.Color(),CBOT=new THREE.Color();
  // 山稜／對岸：一條繞著中心的垂直布幕（頂點色：底＝霧色、頂＝山色）
  function curtain(az0,az1,R,hfn,seg,c0){var pos=[],idx=[],hh=[];for(var k=0;k<=seg;k++){var u=k/seg,az=az0+(az1-az0)*u,h=hfn(u,az),a=azPos(c0,az,R,0),b=azPos(c0,az,R,h);pos.push(a[0],-30,a[2],b[0],b[1],b[2]);hh.push(0,1);if(k<seg){var i2=k*2;idx.push(i2,i2+2,i2+1,i2+1,i2+2,i2+3);}}
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(pos.length),3));g.setIndex(idx);g.userData.t=hh;g.userData.R=R;
    var m=new THREE.Mesh(g,ofm(THREE.MeshBasicMaterial,{vertexColors:true,side:THREE.DoubleSide,toneMapped:false}));m.frustumCulled=false;m.renderOrder=-9.55;CITY.add(m);return m;}
  function paint(m,top,bot,pw){var g=m.geometry,c=g.attributes.color.array,t=g.userData.t;for(var k=0;k<t.length;k++){var f=Math.pow(t[k],pw||.7);c[k*3]=bot.r+(top.r-bot.r)*f;c[k*3+1]=bot.g+(top.g-bot.g)*f;c[k*3+2]=bot.b+(top.b-bot.b)*f;}g.attributes.color.needsUpdate=true;}
  // 內陸山稜（東～南～西南；海那一側壓低）。v12b-5：改成兩層起伏的林地稜線（遠層偏藍綠、近層深綠；多個頻率的雜訊疊加，山頂有高低起伏、不會平頂，邊緣是緩降不是陡崖）
  var RDG=curtain(0,Math.PI*2,9800,function(u,az){var d=az*180/Math.PI,m=smoothstep(5,105,d)*smoothstep(285,205,d);return m*(150+330*Math.pow(vnoise(d*.07,1,81),1.4)+150*vnoise(d*.31,2,82)+90*vnoise(d*.9,3,84)+45*vnoise(d*2.3,4,85));},260,[cx,cz]);
  var RDG2=curtain(0,Math.PI*2,7600,function(u,az){var d=az*180/Math.PI,m=smoothstep(20,120,d)*smoothstep(270,215,d);return m*(70+190*Math.pow(vnoise(d*.11,5,86),1.2)+80*vnoise(d*.5,6,87)+40*vnoise(d*1.7,7,88)+20*vnoise(d*4.1,8,89));},260,[cx,cz]);RDG2.renderOrder=-9.52;
  // 觀音山（側臥佛像山形）＋淡水河口兩岸：照真實方位放在西南（方位角 235°＝從終點北新莊看出去左前方；淡水河口＋八里＋觀音山）。正西北～北是開闊的台灣海峽，不放任何陸地
  var GYP=[[0,30],[.07,60],[.15,110],[.21,150],[.26,330],[.30,470],[.33,500],[.36,455],[.385,505],[.42,430],[.455,375],[.49,500],[.55,640],[.62,770],[.68,870],[.74,780],[.80,520],[.86,300],[.92,150],[1,50]];
  function gyH(u){for(var k=1;k<GYP.length;k++)if(u<=GYP[k][0]){var a=GYP[k-1],b=GYP[k],f=(u-a[0])/(b[0]-a[0]);f=f*f*(3-2*f);return (a[1]+(b[1]-a[1])*f)*(.96+.08*vnoise(u*40,3,83));}return 50;}
  var GYAZ=[235-24,235+24].map(function(d){return d*Math.PI/180;}),GYR=6200,GYC=[FCX,FCZ];
  var GUAN=curtain(GYAZ[0],GYAZ[1],GYR,function(u){return gyH(u);},140,GYC);GUAN.renderOrder=-9.5;
  // 夜晚：對岸（淡水、八里）成片燈火＋近岸（三芝一帶）燈火；高度只放在山坡上，避免被前景海面蓋掉
  function lightsPts(arr,col,px,real){var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(arr.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(arr.c,3));
    var m=new THREE.PointsMaterial({map:glowTex,size:px,sizeAttenuation:false,vertexColors:true,transparent:!!real,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:!!real,fog:false}),p=new THREE.Points(g,m);p.frustumCulled=false;return p;}
  function lcol(r){return r<.55?[1,.62,.28]:(r<.8?[1,.85,.55]:(r<.92?[.8,.9,1]:[1,.4,.25]));}
  var farL={p:[],c:[]};(function(){for(var k=0;k<2600;k++){var cl=v10hash(k*1.9+.3),u=cl<.62?.02+Math.pow(v10hash(k*3.7+1.1),1.5)*.34:.3+v10hash(k*5.1+.7)*.68,az=GYAZ[0]+(GYAZ[1]-GYAZ[0])*u,hy=gyH(u),y=12+Math.pow(v10hash(k*7.7+2.2),1.25)*Math.min(hy*.85,300),p=azPos(GYC,az,GYR-20,y),cc=lcol(v10hash(k*2.3));farL.p.push(p[0],p[1],p[2]);farL.c.push(cc[0]*1.15,cc[1]*1.15,cc[2]*1.15);}})();
  var farPts=lightsPts(farL,0,4.6,false);farPts.renderOrder=-9.45;CITY.add(farPts);
  var nearL={p:[],c:[]};(function(){var segs=[[2,3],[3,4],[4,5],[5,6]],n=0;for(var k=0;k<340;k++){var sg=segs[Math.floor(v10hash(k*1.3+.2)*segs.length)],a=COAST[sg[0]],b=COAST[sg[1]],u=v10hash(k*2.9+.5),cl=Math.floor(u*9)/9+.05,uu=v10hash(k*4.3+.9)<.6?cl+(v10hash(k*6.1)-.5)*.08:u;
      var px=a[0]+(b[0]-a[0])*uu,pz=a[1]+(b[1]-a[1])*uu,dx=b[0]-a[0],dz=b[1]-a[1],L2=Math.hypot(dx,dz),nx=-dz/L2,nz=dx/L2,off=90+v10hash(k*8.1+.4)*(v10hash(k*3.3)<.5?160:520);   // 內陸＝右手邊（z 向下）
      var X=px+(-dz/L2)*off,Z=pz+(dx/L2)*off;
      var y=hb(X,Z);if(y<SEAY+2.5)continue;var cc=lcol(v10hash(k*9.9));nearL.p.push(X,y+5,Z);nearL.c.push(cc[0]*.8,cc[1]*.8,cc[2]*.8);}})();
  var nearPts=lightsPts(nearL,0,2.6,true);nearPts.visible=false;G.add(nearPts);
  // ---- 水面（海／湖）：自己的 shader（有霧、天空倒影、夜晚燈火倒影） ----
  var WATERS=[],WU={t:{value:0}};
  var WATER_VS='varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){vec4 wp=modelMatrix*vec4(position,1.0);vW=wp.xyz;vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}';
  var WATER_FS='uniform vec3 uDeep;uniform vec3 uShal;uniform vec3 uSky;uniform float uT;uniform float uNight;uniform float uGl;uniform float uRf;uniform vec4 uL[5];uniform vec3 uLc;varying vec3 vW;\n#define NO_NL 1\n#include <fog_pars_fragment>\n'+
    'float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\n'+
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h21(i),h21(i+vec2(1.0,0.0)),f.x),mix(h21(i+vec2(0.0,1.0)),h21(i+vec2(1.0,1.0)),f.x),f.y);}\n'+
    'void main(){vec3 V=vW-cameraPosition;float dist=length(V);vec3 vd=V/dist;float fr=pow(1.0-clamp(-vd.y,0.0,1.0),4.0);vec2 p=vW.xz;\n'+
    'float n1=vn(p*.035+vec2(uT*.04,uT*.025)),n2=vn(p*.16+vec2(-uT*.09,uT*.06)),n3=vn(p*.9+vec2(uT*.3,-uT*.2));float wv=n1*.5+n2*.35+n3*.15;\n'+
    'vec3 col=mix(uDeep,uShal,wv*.7+.15);col=mix(col,uSky,clamp(fr*uRf+.06,0.0,1.0));\n'+
    'float az=atan(vd.x,-vd.z),gs=0.0;for(int k=0;k<5;k++){float d=az-uL[k].x;d=atan(sin(d),cos(d));float g=exp(-pow(d/max(uL[k].y,.001),2.0));float fk=1.0+float(k)*.3;'+
    'float br=vn(vec2(d*140.0*fk,dist*.012+uT*.35))*.7+vn(vec2(d*500.0,dist*.04-uT*.5))*.5;gs+=g*uL[k].z*br*smoothstep(0.0,1.0,br*1.6);}\n'+
    'col+=uLc*gs*uGl*(.35+.65*fr)*exp(-dist/9000.0);\n'+
    'float sp=pow(vn(p*1.8+uT*.7),14.0)*(1.0-smoothstep(150.0,900.0,dist));col+=vec3(.9,.95,1.0)*sp*(1.0-uNight)*.5*(.4+fr);\n'+
    'gl_FragColor=vec4(col,1.0);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n#include <fog_fragment>\n}';
  function mkWater(geo,lake){var u=THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{uRf:{value:lake?.55:.9},uDeep:{value:new THREE.Color()},uShal:{value:new THREE.Color()},uSky:{value:new THREE.Color()},uT:WU.t,uNight:{value:0},uGl:{value:0},uL:{value:[0,1,2,3,4].map(function(){return new THREE.Vector4(0,.1,0,0);})},uLc:{value:new THREE.Color(1,.62,.3)}}]);
    var m=new THREE.ShaderMaterial({uniforms:u,vertexShader:WATER_VS,fragmentShader:WATER_FS,fog:true,transparent:false}),mesh=new THREE.Mesh(geo,m);mesh.userData.lake=lake;mesh.receiveShadow=false;WATERS.push(mesh);return mesh;}
  // 海：海岸線以西北的區域（真實座標，海平面 y=SEAY）；地形在海岸外自然降到水面下
  var SEA=(function(){var sh=new THREE.Shape(),pts=COAST.map(function(p){return [p[0],-p[1]];}).concat([[12000,5000],[12000,40000],[-40000,40000],[-40000,-3200]]);sh.moveTo(pts[0][0],pts[0][1]);for(var k=1;k<pts.length;k++)sh.lineTo(pts[k][0],pts[k][1]);sh.closePath();
    var g=new THREE.ShapeGeometry(sh);g.rotateX(-Math.PI/2);g.translate(0,SEAY,0);var m=mkWater(g,false);m.renderOrder=0;G.add(m);return m;})();
  if(LAKE){var lg=new THREE.CircleGeometry(50,64);lg.rotateX(-Math.PI/2);var lm=mkWater(lg,true);lm.position.set(LAKE.x,LAKE.wy,LAKE.z);G.add(lm);}
  // ---- v12b-3：大屯自然公園湖邊水草：岸邊一圈芒草＋水生植物（香蒲、燈心草），風吹沿用芒草的 windMat ----
  //      座標先定（自己的雜湊亂數，不動上面 rnd() 的用量）→ 再查實際繪製地表 surfY；離路 < 9 m、涼亭旁不放
  var LAKEG=null,LAKEN=[],LAKEST=null;
  function geoReed(rush){var Pp=[],Cc=[],Uu=[],Nn=[],r_=0,b,f;function rr(){return hash(++r_*2.3+(rush?9.1:4.4));}
    function quad(a,b2,c,d,ua,cl){[a,b2,c,b2,d,c].forEach(function(p,k){Pp.push(p[0],p[1],p[2]);Nn.push(0,1,0);Cc.push(cl[0],cl[1],cl[2]);var q=[[0,0],[1,0],[0,1],[1,0],[1,1],[0,1]][k];Uu.push(ua[0]+q[0]*(ua[1]-ua[0]),q[1]);});}
    var nb=rush?24:16;
    for(b=0;b<nb;b++){var a=b/nb*6.283+rr()*.5,lean=(rush?.45:.16)+rr()*(rush?.5:.28),h=rush?.75+rr()*.6:1.3+rr()*.8,w=rush?.02:.03,cx=Math.cos(a),cz=Math.sin(a),px=-cz*w,pz=cx*w,rd=rr()*(rush?.26:.16),bx=cx*rd,bz=cz*rd;
      var p1=[bx+cx*lean*.3*h,h*.55,bz+cz*lean*.3*h],p2=[bx+cx*lean*h,h*.98,bz+cz*lean*h],g1=[lin(.26+.08*rr()),lin(.44),lin(.2)],g2=[lin(.4),lin(.54),lin(.26)];
      quad([bx-px,0,bz-pz],[bx+px,0,bz+pz],[p1[0]-px*.8,p1[1],p1[2]-pz*.8],[p1[0]+px*.8,p1[1],p1[2]+pz*.8],[0,.45],g1);
      quad([p1[0]-px*.8,p1[1],p1[2]-pz*.8],[p1[0]+px*.8,p1[1],p1[2]+pz*.8],[p2[0],p2[1],p2[2]],[p2[0]+px*.1,p2[1],p2[2]+pz*.1],[0,.45],g2);}
    if(!rush)for(f=0;f<4;f++){var a2=f/4*6.283+.5,l2=.05+rr()*.12,hs=1.55+rr()*.5,c2=Math.cos(a2),s2=Math.sin(a2),tb=[c2*.08,0,s2*.08],tt=[c2*(.08+l2),hs,s2*(.08+l2)],sw=.012,pw=.05;
      quad([tb[0]-s2*sw,0,tb[2]+c2*sw],[tb[0]+s2*sw,0,tb[2]-c2*sw],[tt[0]-s2*sw,tt[1],tt[2]+c2*sw],[tt[0]+s2*sw,tt[1],tt[2]-c2*sw],[0,.45],[lin(.3),lin(.42),lin(.2)]);
      [0,1.57].forEach(function(r){var qx=Math.cos(a2+r)*pw,qz=Math.sin(a2+r)*pw;   // 褐色穗（兩片交叉）
        quad([tt[0]-qx,tt[1]-.02,tt[2]-qz],[tt[0]+qx,tt[1]-.02,tt[2]+qz],[tt[0]-qx*.8,tt[1]+.32,tt[2]-qz*.8],[tt[0]+qx*.8,tt[1]+.32,tt[2]+qz*.8],[0,.45],[lin(.2),lin(.1),lin(.05)]);});}
    var G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(Pp,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));
    G.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(Uu,2));G.computeBoundingSphere();return G;}
  (function(){if(!LAKE)return;
    var lr=0;function lrnd(){return v10hash(++lr*1.7311+77.3);}
    var cx0=LAKE.x,cz0=LAKE.z,wy=LAKE.wy,NA=96,rs=[],k,r,a;
    for(k=0;k<NA;k++){a=k/NA*6.2832;var rf=-1;for(r=6;r<=70;r+=.5){if(surfY(cx0+Math.cos(a)*r,cz0+Math.sin(a)*r)>=wy){rf=r;break;}}rs.push(rf);}
    var rv=rs.filter(function(v){return v>0;}),ok=rv.length>=24,vi=[];rs.forEach(function(v,i){if(v>0)vi.push(i);});   // vi＝真的有岸的方位（湖的下坡側地面比水面低，沒有岸，不種）
    if(!ok){LAKEST={fail:rv.length,rs:rs.filter(function(v,i){return i%8===0;}),h0:surfY(cx0,cz0),wy:wy};return;}
    var rm=rv.slice().sort(function(p2,q2){return p2-q2;})[rv.length>>1];
    rs=rs.map(function(v){return v>0?Math.min(v,52):rm;});rs=rs.map(function(v,i){return (rs[(i+NA-1)%NA]+v*2+rs[(i+1)%NA])/4;});   // 岸線半徑（平滑）
    function shore(an){var f=an/6.2832*NA,i0=Math.floor(f),t=f-i0;return rs[((i0%NA)+NA)%NA]*(1-t)+rs[(((i0+1)%NA)+NA)%NA]*t;}
    var sph=new THREE.Sphere(new THREE.Vector3(cx0,wy+1,cz0),66);
    var MRd=windMat(new THREE.MeshStandardMaterial({vertexColors:true,map:getSusukiTex(),alphaTest:.45,side:THREE.DoubleSide,roughness:.8}),2.4,.2,'blrd');
    var MS_=inst(GSu,MG,300,sph,false),MC_=inst(geoReed(false),MRd,140,sph,false),MR_=inst(geoReed(true),MRd,120,sph,false);
    var minD=1e9,nSkip=0;
    function pickA(){return (vi[Math.floor(lrnd()*vi.length)]+lrnd())/NA*6.2832;}
    function plant(M,rmin,rmax,an,sc0,sc1,dry,col){var rr=shore(an)+rmin+lrnd()*(rmax-rmin),x=cx0+Math.cos(an)*rr,z=cz0+Math.sin(an)*rr;
      var d=distRoad(x,z,16);if(d<9||(PAV&&Math.hypot(x-PAV.x,z-PAV.z)<6.5)){nSkip++;return;}
      var y=surfY(x,z);if(dry?y<wy-.08:(y<wy-1.1||y>wy+.5)){nSkip++;return;}   // 芒草在岸上；水生植物在水深 ≤1.1 m 的淺水到岸緣
      if(d<minD)minD=d;var sc=sc0+lrnd()*(sc1-sc0),v=.88+lrnd()*.24;put(M,x,y-.04,z,sc,sc*(.85+lrnd()*.35),lrnd()*6.28,col[0]*v,col[1]*(.95+lrnd()*.1),col[2]*v);}
    var i;
    for(i=0;i<170;i++)plant(MS_,-.2,1.3,pickA(),1.0,1.6,true,[.95,.95,.85]);    // 岸邊第一排芒草
    for(i=0;i<100;i++)plant(MS_,1.4,4.2,pickA(),.8,1.3,true,[.9,.92,.8]);       // 第二排（稍疏、稍矮）
    for(k=0;k<13;k++){var ca=pickA();for(i=0;i<9;i++)plant(i%3===2?MR_:MC_,-2.4,-.1,ca+(lrnd()-.5)*.34,.9,1.5,false,[.85,.95,.8]);}   // 水生植物：九叢，每叢香蒲為主、夾燈心草
    for(i=0;i<30;i++)plant(i%2?MR_:MC_,-1.6,.1,pickA(),.8,1.2,false,[.85,.95,.8]);
    LAKEG=new THREE.Group();LAKEG.userData.sph=sph;[MS_,MC_,MR_].forEach(function(M){LAKEN.push([M,M.count]);fin(M,LAKEG);});G.add(LAKEG);
    LAKEST={shoreMin:Math.min.apply(null,rs),shoreMax:Math.max.apply(null,rs),susuki:MS_.count,cattail:MC_.count,rush:MR_.count,skipped:nSkip,minRoadDist:minD,wy:wy};
  })();
  var CR=[-16000,-16000,16000,16000],CF=1;
  function cityFrame(){var p=cam.position,dm=0;[[CR[0],CR[1]],[CR[2],CR[1]],[CR[0],CR[3]],[CR[2],CR[3]]].forEach(function(q){dm=Math.max(dm,Math.hypot(q[0]-p.x,q[1]-p.z));});
    var f=Math.min(1,5200/dm);CF=f;CITY.scale.setScalar(f);CITY.position.set(p.x*(1-f),p.y*(1-f),p.z*(1-f));CITY.updateMatrixWorld(true);}

  // ---------- 區塊距離裁切（視錐裁切交給 three，包圍球已設好） ----------
  var cpos=new THREE.Vector3(),QL={high:1,mid:.8,low:.6},ql=1;
  function cull(){cpos.copy(cam.position);var lim=(night?900:1650)*Math.max(.8,ql);
    for(var q2=0;q2<CHUNKS.length;q2++){var Cq=CHUNKS[q2],U=Cq.userData,sp=U.sph,dd=sp.center.distanceTo(cpos)-sp.radius;Cq.visible=dd<lim;if(!Cq.visible)continue;
      U.veg.visible=dd<(night?380:620)*ql;U.grass.visible=dd<240*ql;U.near.visible=dd<260;U.bld.visible=dd<1100;if(U.glow)U.glow.visible=night&&dd<420;var cs=dd<90;for(var t2=0;t2<U.cast.length;t2++)U.cast[t2].castShadow=cs;
      var thr=150*ql,far=dd>thr;if(!far){var rpa=U.rp,md=1e18;for(var k6=0;k6<rpa.length;k6+=2){var ex=rpa[k6]-cpos.x,ez=rpa[k6+1]-cpos.z,e2=ex*ex+ez*ez;if(e2<md)md=e2;}far=Math.sqrt(md)-60>thr;}
      for(t2=0;t2<U.lod.length;t2++){var LP=U.lod[t2],ok=!(LP[2]&&U.lo);LP[0].visible=ok&&!far;LP[1].visible=ok&&far;}}
    if(LAKEG)LAKEG.visible=LAKEG.userData.sph.center.distanceTo(cpos)-66<(night?380:620)*Math.max(.8,ql);
    for(q2=0;q2<TILES.length;q2++){var sp2=TILES[q2].userData.sph;TILES[q2].visible=sp2.center.distanceTo(cpos)-sp2.radius<lim+200;}
  }
  // 選單空拍鏡頭用的地面高度改成新的地表
  t.groundY=function(i,lat){var al=Math.abs(lat);if(al<=HALF)return PY[i];if(al<=6.3)return PY[i]-.1;if(al<=outLat(i,lat))return own(i,lat);P(i,lat,0,q4);return gridY(q4.x,q4.z);};
  // ---- v12b-2 起霧區（鞍部～大屯自然公園）、夜晚車燈光錐、大屯山紅色塔燈 ----
  var VEIL=new THREE.Mesh(new THREE.SphereGeometry(3300,20,10),new THREE.ShaderMaterial({uniforms:{c:{value:scene.fog.color},o:{value:0}},side:THREE.BackSide,transparent:false,depthTest:false,depthWrite:false,fog:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
    vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'uniform vec3 c;uniform float o;void main(){gl_FragColor=vec4(c,o);}'}));
  VEIL.renderOrder=-9;VEIL.frustumCulled=false;VEIL.visible=false;G.add(VEIL);   // 蓋住天空與遠景（它們都先畫），不蓋近處景物（近處靠 scene.fog）
  var CONEG=(function(){var pos=[0,0,0],col=[1,1,1],idx=[],n=20,k;for(k=0;k<n;k++){var a=k/n*Math.PI*2;pos.push(Math.cos(a),Math.sin(a),1);col.push(0,0,0);}
    for(k=0;k<n;k++)idx.push(0,1+k,1+(k+1)%n);var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);return g;})();
  var CONES=[];for(var kc=0;kc<8;kc++){var cs=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTex,color:0xffe9c0,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));cs.userData.u=(kc+1)/8;cs.visible=false;cs.renderOrder=3;G.add(cs);CONES.push(cs);}   // 車燈光柱：沿光束排一串柔邊光暈（霧中才明顯）
  var TL=[[TWR.x,TWR.y+72.5*TWR.sc,TWR.z,300],[TWR.x,TWR.y+36*TWR.sc,TWR.z,150],[TWR.x+14*TWR.sc,TWR.y+13*TWR.sc,TWR.z-6*TWR.sc,90]].map(function(p){var s2=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xff1808,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));s2.position.set(p[0],p[1],p[2]);var ps=p[3]*TWR.sc/2.3;s2.scale.set(ps,ps,1);s2.visible=false;s2.material.toneMapped=false;G.add(s2);return s2;});
  var TLC=TL.map(function(o2){var c2=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xff2010,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,toneMapped:false}));c2.position.copy(o2.position);c2.scale.set(o2.scale.x*.34,o2.scale.y*.34,1);c2.visible=false;G.add(c2);return c2;});   // 紅色小亮點（核心），平時微亮、閃的時候最亮
  var FOGC_D=new THREE.Color(),FOGC_N=new THREE.Color();setC(FOGC_D,0xc9cdd0);setC(FOGC_N,0x0b1525);
  var LGR=[[azPos(GYC,GYAZ[0]+(GYAZ[1]-GYAZ[0])*.12,GYR,0),.07,.95],[azPos(GYC,GYAZ[0]+(GYAZ[1]-GYAZ[0])*.4,GYR,0),.13,.5],[[-4400,0,-5250],.1,.7],[[-6350,0,-3200],.09,.55]];
  var wNow=0,_fwd=new THREE.Vector3(),_tw=new THREE.Vector3();
  function blFrame(){var tm=performance.now()/1000,n=night,K=n?SKYC.n:SKYC.d;v10U.time.value=tm;WU.t.value=tm;cull();cityFrame();
    var who=(state==='menu'||state==='title')?(A.pl||pl):pl,sp=who&&who.s!==undefined?who.s:0;
    var w=smoothstep(380,820,sp)*(1-smoothstep(2250,2950,sp));w*=.94+.06*Math.sin(sp/260);if(w<.004)w=0;wNow=w;
    scene.fog.near=n?40+(3-40)*w:220+(6-220)*w;scene.fog.far=Math.exp(Math.log(n?560:2600)*(1-w)+Math.log(n?58:72)*w);
    setC(scene.fog.color,K.hor);if(w>0)scene.fog.color.lerp(n?FOGC_N:FOGC_D,Math.min(1,w*1.2));SKYU.hazeCol.value.copy(scene.fog.color);FOGU.mist.value=(n?.25:.3)*(1-.7*w);
    var o=Math.min(.94,w*1.25);FOGU.gc.value.copy(skyU.glowCol.value).multiplyScalar(skyU.glowAmt.value*(1-o));FOGU.ha.value=n?1-o:0;VEIL.visible=o>.01;VEIL.position.copy(cam.position);VEIL.material.uniforms.o.value=o;stars.material.opacity=1-o;moon.material.opacity=1-o;
    sun.intensity=(n?.45:2.0)*(1-.5*w);hemi.intensity=(n?.5:.7)*(1+.3*w);
    // 夜晚車燈光錐（霧裡才明顯）
    var rc=(state!=='menu'&&state!=='title')&&n,ci=rc?.05+.5*w:0;
    CONES.forEach(function(c){c.visible=ci>.01;if(!c.visible)return;var u=c.userData.u,L=6+u*40;c.position.set(spot.position.x+(spotT.position.x-spot.position.x)*L/30,spot.position.y+(spotT.position.y-spot.position.y)*L/30-.2,spot.position.z+(spotT.position.z-spot.position.z)*L/30);var sz=6+u*12;c.scale.set(sz,sz*.8,1);c.material.opacity=Math.min(.3,ci*.3*(1-u*.6));});
    // 大屯山塔燈：每 1.7 秒閃一下
    //   v12b-4：fog:false 的紅色光暈，平時微亮、閃的時候很亮；霧區內只有「正前方」才微微透出（其他方向被霧蓋住）
    var ph=(tm%1.7)/1.7,bl=n?(ph<.2?Math.sin(ph/.2*Math.PI):0)*.85+.3:0;cam.getWorldDirection(_fwd);_tw.set(TWR.x-cam.position.x,TWR.y+70*TWR.sc-cam.position.y,TWR.z-cam.position.z).normalize();var thru=1-o+o*.4*smoothstep(.55,.85,_fwd.dot(_tw));
    var fl=n?(ph<.2?Math.sin(ph/.2*Math.PI):0):0;TL.forEach(function(s2,k){var kk=k?(.7+.3*Math.sin(tm*3)):1;s2.visible=n&&thru>.02;s2.material.opacity=Math.min(1,(.1+.9*fl)*kk)*thru;var c2=TLC[k];c2.visible=s2.visible;c2.material.opacity=Math.min(1,(.5+.5*fl)*kk)*thru;});
    if(!n){var dc=TLC[0];dc.visible=thru>.02;dc.material.opacity=.55*thru*(.75+.25*Math.sin(tm*3.7));}   // 白天塔頂也有一顆紅燈（微亮）

    // 海／湖
    var cp=cam.position;WATERS.forEach(function(wm){var U=wm.material.uniforms;U.uSky.value.copy(scene.fog.color);U.uNight.value=n?1:0;U.uGl.value=(n&&!wm.userData.lake)?(1-o)*1.8:0;
      if(!wm.userData.lake)for(var k=0;k<5;k++){var g=LGR[k],v=U.uL.value[k];if(g){v.set(Math.atan2(g[0][0]-cp.x,-(g[0][2]-cp.z)),g[1],g[2],0);}else v.set(0,.1,0,0);}});
    nearPts.visible=n&&o<.9;nearPts.material.opacity=1-o;}
  var T5=performance.now();
  V10C_STATS={bl2:{vc:VC&&{s:VC.i*DS,x:VC.bld.x,z:VC.bld.z},arch:ARCHP&&{s:ARCHP.i*DS,x:ARCHP.x,z:ARCHP.z},lake:LAKE&&{s:LAKE.i*DS,x:LAKE.x,z:LAKE.z,wy:LAKE.wy},pav:PAV&&{x:PAV.x,z:PAV.z},farms:FARMS.map(function(f){return [f.i*DS,f.x,f.z];}),tower:TWR,peak:PEAK,nearL:nearL.p.length/3,farL:farL.p.length/3},chunks:CHUNKS.length,tiles:TILES.length,inst:ALL.inst,houses:ALL.bld,amHouses:AMH.length,shops:SHOPS.length,shelters:SHELT.length,lamps:LAMPS.length,speedCams:SCAM.length,walls:RWALL.length,pads:FLAT.length,
    regionalTris:RG?RG.geometry.index.count/3:0,farTrees:RBB?RBB.count:0,lm:LMP,
    ms:{plan:Math.round(T05-T0),hfield:Math.round(T1-T05),chunks:Math.round(T2-T1),tiles:Math.round(T3-T2),landmarks:Math.round(T4-T3),total:Math.round(T5-T0)}};
  V10C_STATS.bl3=LAKEST;
  return {lamps:lampPts,quality:function(q2){ql=QL[q2]||1;RBB.visible=q2!=='low';var lo=q2==='low';LAKEN.forEach(function(e){e[0].count=lo?Math.ceil(e[1]*.55):e[1];});CHUNKS.forEach(function(Cq){Cq.userData.lo=lo;(Cq.userData.x||[]).forEach(function(M2){M2.visible=!lo;});});farPts.geometry.setDrawRange(0,lo?190:380);nearPts.geometry.setDrawRange(0,lo?150:nearL.p.length/3);},
    steam:[],ENDX:-.5,ENDZ:-.866,cx:cx,cz:cz,minY:minY,fog:[40,560,220,2600],city:CITY,H:H,
    leave:function(){poleM.color.setScalar(1);stars.material.opacity=1;moon.material.opacity=1;VEIL.visible=false;CONES.forEach(function(c){c.visible=false;});},
    frame:blFrame,
    sky:function(n){lampGlow.visible=n;V10C_BLDU.night.value=n?1:0;
      setC(reflM.color,n?0xffb040:0xd08a1e);MBB.color.setScalar(n?.16:1);SIGNM.forEach(function(m){m.color.setScalar(n?.62:1);});LMSIGN.forEach(function(m){m.emissiveIntensity=n?.32:0;});
      lampLens.color.copy(n?new THREE.Color(4,2.9,1.5):new THREE.Color(.6,.6,.58));poleM.color.setScalar(n?.42:1);   // 夜晚電線桿／路燈桿被車燈照到會過亮，Bloom 會暈出淡方形光塊（v12b-2 修）
      var hor=n?SKYC.n.hor:SKYC.d.hor;setC(flM.color,hor);setC(CBOT,hor);setC(CTOP,n?0x070c18:0x7f9f94);paint(RDG,CTOP,CBOT,.8);setC(CTOP,n?0x040a0c:0x58806a);paint(RDG2,CTOP,CBOT,.9);setC(CTOP,n?0x03060d:0x7e96b0);paint(GUAN,CTOP,CBOT,.55);
      farPts.visible=n;nearPts.visible=n;
      WATERS.forEach(function(wm){var U=wm.material.uniforms,lk=wm.userData.lake;setC(U.uDeep.value,n?(lk?0x04090c:0x050a14):(lk?0x1d5a58:0x2d5a72));setC(U.uShal.value,n?(lk?0x08141a:0x0a1524):(lk?0x3d8a78:0x4f8a9a));U.uSky.value.copy(scene.fog.color);});
      cull();}};
}
