/* v17e-za：第六章 0～4700 m：平等國小（起跑）、平等里農村（菜田／農舍／竹林）、71巷起點髮夾彎（反光鏡／擋土牆）、
   溪山觀景台＝溪山鐵馬驛站（木棧平台／涼亭／腳踏車架／夜燈）、71巷下山（竹林／民宅／土地公廟／擋土石牆／連續髮夾彎反光鏡）、外雙溪上游溪谷（溪水＋大石頭）。
   所有輔助函式都在 lmZSa 裡面（不污染共用作用域）；不動共用亂數（自己用 hash）；近景一律用「里程＋左右＋離路距離」，離路 ≥ hw+3（建物）／hw+1.3（反光鏡）。 */
function* lmZSa(G,X){
  var surfY=X.surfY,distRoad=X.distRoad,L=(N-1)*DS,i,k,s,a,b,q;
  var sd=0;function rr(){return hash(++sd*1.618+.5+377);}
  var q3={},q4={},T0=performance.now(),MS_={};
  var QF=[],SKYF=[],GLOWS=[],TRI={n:0};
  var KS=v10cKit(),KF1=v10cKit(),KF2=v10cKit(),KV=v10cKit(),KH1=v10cKit(),KH2=v10cKit(),KW=v10cKit(),KM=v10cKit(),BM=v10cBldMat(),lc=KS.lc;
  function hwI(j){return CT.hw?CT.hw[clamp(j,0,N-1)]:3.5;}
  function at(s0,lat,yo){var ii=Math.round(clamp(s0,0,L)/DS);P(ii,lat,yo||0,q4);return {x:q4.x,z:q4.z,y:q4.y,rot:TH[ii],i:ii};}
  function off(B,a2,b2){var c=Math.cos(B.rot),sn=Math.sin(B.rot);return [B.x+a2*c-b2*sn,B.z+a2*sn+b2*c];}
  function faceRot(nx,nz){return Math.atan2(nx,nz);}
  // ---------- 近景共用：最近路線列、清樹區、地面高度 ----------
  var HSH={},CSZ=40;for(i=0;i<N;i++){var hk=Math.floor(PX[i]/CSZ)+','+Math.floor(PZ[i]/CSZ);(HSH[hk]||(HSH[hk]=[])).push(i);}
  function nearIdx(x,z,rad){var c0=Math.floor(x/CSZ),c1=Math.floor(z/CSZ),rc=Math.ceil((rad||40)/CSZ),bd=1e18,bj=-1;for(var a2=-rc;a2<=rc;a2++)for(var b2=-rc;b2<=rc;b2++){var arr=HSH[(c0+a2)+','+(c1+b2)];if(arr)for(var u=0;u<arr.length;u++){var j=arr[u],dx=x-PX[j],dz=z-PZ[j],d=dx*dx+dz*dz;if(d<bd){bd=d;bj=j;}}}return bj;}
  function latOf(j,x,z){return -(x-PX[j])*Math.sin(TH[j])+(z-PZ[j])*Math.cos(TH[j]);}
  function clr(x,z,m){var j=nearIdx(x,z,m+12);if(j<0)return true;return Math.hypot(x-PX[j],z-PZ[j])>=hwI(j)+m;}   // 離路面邊緣至少 m 公尺
  function gmm(x,z,w,d,rot){var c=Math.cos(rot),sn=Math.sin(rot),lo=1e9,hi=-1e9;[[-1,-1],[1,-1],[-1,1],[1,1],[0,0]].forEach(function(p){var Xq=x+p[0]*w/2*c-p[1]*d/2*sn,Zq=z+p[0]*w/2*sn+p[1]*d/2*c,h=surfY(Xq,Zq);lo=Math.min(lo,h);hi=Math.max(hi,h);});return [lo,hi];}
  var FPT=[[0,0],[-1,-1],[1,-1],[-1,1],[1,1],[0,-1],[0,1],[-1,0],[1,0]];
  function fp(x,z,w,d,rot,mg){var c=Math.cos(rot),sn=Math.sin(rot);for(var u=0;u<FPT.length;u++){var p=FPT[u],px=x+p[0]*(w/2+1)*c-p[1]*(d/2+1)*sn,pz=z+p[0]*(w/2+1)*sn+p[1]*(d/2+1)*c;if(!clr(px,pz,mg)||X.occ(px,pz))return false;}return true;}
  var CLEAR=[];
  function clearZone(s0,lat0,rs,rl){CLEAR.push({s:s0,lat:lat0,rs:rs,rl:rl});}
  function inClear(x,z,j){for(var u=0;u<CLEAR.length;u++){var Zc=CLEAR[u];if(Zc.x!==undefined){if(Math.hypot(x-Zc.x,z-Zc.z)<Zc.r)return true;continue;}if(Math.abs(j*DS-Zc.s)>Zc.rs+30)continue;var ds=(j*DS-Zc.s)/Zc.rs,dl=(latOf(j,x,z)-Zc.lat)/Zc.rl;if(ds*ds+dl*dl<1)return true;}return false;}
  function sweepVeg(){var Mx=new THREE.Matrix4(),M2=new THREE.Matrix4(),cc=new THREE.Color(),rm=0;G.updateMatrixWorld(true);
    G.traverse(function(o){if(!o.isInstancedMesh)return;var m=o.material,key=(m.hasOwnProperty('customProgramCacheKey')?m.customProgramCacheKey():'')+'';if(!/^v10(w|cw|bb|g)/.test(key))return;
      for(var n=0;n<o.count;n++){o.getMatrixAt(n,Mx);var e=Mx.elements,x=e[12],z=e[14],j=nearIdx(x,z,60);if(j<0||!CLEAR.length)continue;if(inClear(x,z,j)){var Lq=o.count-1;o.getMatrixAt(Lq,M2);o.setMatrixAt(n,M2);if(o.instanceColor){o.getColorAt(Lq,cc);o.setColorAt(n,cc);}o.count--;n--;rm++;}}
      o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;});return rm;}
  // 找地點：沿著 lat 往外推，直到離路夠遠、坡度夠緩、沒跟別的建物重疊（成功就登記佔位＋清樹）
  function place(s0,side,lat0,w,d,o){o=o||{};var sl=o.slope||5,mg=o.margin||3.2,ra=o.rotAdd||0;
    for(var t=0;t<(o.tries||9);t++){var lat=side*(lat0+t*(o.stepOut||3)),dss=(t%2?1:-1)*Math.ceil(t/2)*(o.stepAlong||5),p=at(s0+dss,lat),rot=p.rot+ra;
      if(!fp(p.x,p.z,w,d,rot,mg))continue;var g2=gmm(p.x,p.z,w,d,rot);if(g2[1]-g2[0]>sl)continue;if(o.ground!==undefined&&Math.abs(g2[1]-PY[p.i])>o.ground)continue;
      X.occSet(p.x,p.z,w+2,d+2,rot);CLEAR.push({x:p.x,z:p.z,r:Math.hypot(w,d)/2+(o.clr===undefined?3:o.clr)});
      return {x:p.x,z:p.z,rot:rot,lo:g2[0],hi:g2[1],i:p.i,lat:lat,w:w,d:d,side:side};}
    return null;}
  function found(K,x,z,w,d,rot,lo,top,col){if(lo<top-.15)K.box(x,lo-.8,z,w,top-lo+.8,d,rot,lc(col||'#8d8b86'),0,null,5,top,true);}   // 下坡側露出的基礎（箱形到地面以下）
  function addMesh(g,mat,cast){if(!g)return null;var m=new THREE.Mesh(g,mat);m.castShadow=!!cast;m.receiveShadow=true;G.add(m);TRI.n+=(g.index?g.index.count:g.attributes.position.count)/3;return m;}
  function glowPts(arr,size,color){if(!arr.length)return;var p=points(arr,size,color,false,G);p.visible=false;GLOWS.push(p);}
  var WALLS=['#efe8d6','#e2d6bc','#d6c8a8','#f2ede0','#cfd8d0','#e8d2b8'],ROOFS=['#6d8f9f','#a8553c','#8e9aa4','#5b7a62','#9c3d2e','#4f6d8a'],GRN='#4f8a5a';
  var nightGlowArr=[];   // 民宅窗戶／門燈光點（夜晚才顯示）

  // ================= 0. 貼地色塊（菜田）、竹子 =================
  var drM=new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  function drape(s0,lat0,rs,rl,step,lift,fn,ml){var cols=Math.ceil(2*rl/step)+1,ds=Math.max(1,Math.round(step/DS)),rows=Math.ceil(2*rs/DS/ds)+1,pos=[],col=[],idx=[],ok=[],i0=Math.round((s0-rs)/DS);
    for(var r2=0;r2<rows;r2++)for(var c2=0;c2<cols;c2++){var ii=clamp(i0+r2*ds,0,N-1),lt=lat0-rl+c2*step,o={r:1,g:1,b:1,a:0};P(ii,lt,0,q3);fn(ii*DS,lt,q3,o);
      var good=o.a>.02&&Math.abs(lt)>=(ml||9);pos.push(q3.x,surfY(q3.x,q3.z)+lift,q3.z);col.push(o.r,o.g,o.b,o.a);ok.push(good);}
    for(r2=0;r2<rows-1;r2++)for(c2=0;c2<cols-1;c2++){var a0=r2*cols+c2,b0=a0+1,c0=a0+cols,d0=c0+1;if(!(ok[a0]&&ok[b0]&&ok[c0]&&ok[d0]))continue;idx.push(a0,c0,b0,b0,c0,d0);}
    if(!idx.length)return null;var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,4));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();return g;}
  function field(s0,side,lat0,rs,rl){   // 菜田（橫條紋）
    for(var t=0;t<9;t++){var lat=side*(lat0+t*4),dss=(t%2?1:-1)*Math.ceil(t/2)*6,sc=s0+dss,p=at(sc,lat),ok=true,mn=1e9,mx=-1e9;
      for(var a2=-1;a2<=1;a2++)for(var b2=-1;b2<=1;b2++){var qq=at(sc+a2*rs*.9,lat+b2*rl*.9);if(!clr(qq.x,qq.z,6)||X.occ(qq.x,qq.z))ok=false;var yy=surfY(qq.x,qq.z);mn=Math.min(mn,yy);mx=Math.max(mx,yy);}
      if(!ok||mx-mn>3.6)continue;
      var g=drape(sc,lat,rs,rl,4,.28,function(s2,lt,pw,o){var edge=Math.min(1,Math.min(rs-Math.abs(s2-sc),rl-Math.abs(lt-lat))/1.6+.01),rim=edge<.8,rowv=Math.abs(((s2*.55)%1)-.5)<.28,n3=vnoise(pw.x/3,pw.z/3,92),mix=vnoise(pw.x/40,pw.z/40,93);
          o.r=lin(rim?.34:(rowv?.2+.1*mix:.36));o.g=lin(rim?.28:(rowv?.46+.15*n3:.3));o.b=lin(rim?.15:(rowv?.16:.18));o.a=edge<=0?0:1;},9);
      if(!g)continue;addMesh(g,drM,false);X.occSet(p.x,p.z,rs*2,rl*2,p.rot);CLEAR.push({s:sc,lat:lat,rs:rs+3,rl:rl+3});return true;}
    return false;}
  // 竹叢（精簡版：3 根竹竿三角柱＋6 簇葉片）
  var bamG=(function(){var P2=[],C2=[];function tri(a2,b2,c2,col){[a2,b2,c2].forEach(function(v){P2.push(v[0],v[1],v[2]);C2.push(col[0],col[1],col[2]);});}
    for(var u=0;u<3;u++){var an=u*2.1+.5,ox=Math.cos(an)*(.35+.18*(u%2)),oz=Math.sin(an)*(.35+.18*(u%2)),hh=7.5+((u*37)%5)*1.1,lean=.35*(u%2?1:-1),w=.12,tx=ox+lean,tz=oz+lean*.4;
      var A=[[w,0],[-w*.5,w*.87],[-w*.5,-w*.87]];for(var e=0;e<3;e++){var o1=A[e],o2=A[(e+1)%3];tri([ox+o1[0],0,oz+o1[1]],[tx+o1[0],hh,tz+o1[1]],[ox+o2[0],0,oz+o2[1]],[.55,.62,.25]);tri([ox+o2[0],0,oz+o2[1]],[tx+o1[0],hh,tz+o1[1]],[tx+o2[0],hh,tz+o2[1]],[.5,.58,.22]);}
      for(var lf=0;lf<2;lf++){var ly=hh-.5-lf*1.8,ang=u*1.3+lf*2.1,cx2=tx+Math.cos(ang)*.3,cz2=tz+Math.sin(ang)*.3,gg=lf?[.3,.56,.16]:[.38,.62,.19];
        for(var k3=0;k3<4;k3++){var aa=k3/4*6.2832+u,ca=Math.cos(aa),sa=Math.sin(aa),tipx=cx2+ca*2.1,tipz=cz2+sa*2.1,wx=-sa*.35,wz=ca*.35;tri([cx2+wx,ly,cz2+wz],[cx2-wx,ly,cz2-wz],[tipx,ly-.7,tipz],gg);tri([cx2-wx,ly,cz2-wz],[cx2+wx,ly,cz2+wz],[tipx,ly-.7,tipz],[gg[0]*.8,gg[1]*.8,gg[2]*.8]);}}}
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P2,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C2,3));g.computeVertexNormals();return g;})();
  var bamM=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),BAMS=[];
  function bamboo(s0,s1,cap,lmin,lmax,dens,salt){var bm=new THREE.InstancedMesh(bamG,bamM,cap);bm.count=0;bm.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3);
    for(var kk=0;kk<cap*14&&bm.count<cap;kk++){var sb=s0+rr()*(s1-s0),sd2=rr()<.5?-1:1,lt=sd2*(lmin+rr()*(lmax-lmin));if(vnoise(sb/70,sd2*2.3+salt,94)<dens)continue;var p=at(sb,lt);if(X.occ(p.x,p.z)||!clr(p.x,p.z,4.6)||inClear(p.x,p.z,p.i))continue;
      var sc3=.75+rr()*.6;dummy.position.set(p.x,surfY(p.x,p.z)-.1,p.z);dummy.rotation.set(0,rr()*6.28,0);dummy.scale.set(sc3,sc3*(.9+rr()*.3),sc3);dummy.updateMatrix();bm.setMatrixAt(bm.count,dummy.matrix);var cv=.85+rr()*.3;tmpC.setRGB(cv,cv,cv*.95);bm.setColorAt(bm.count++,tmpC);}
    var ctr=at((s0+s1)/2,0);bm.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(ctr.x,PY[Math.round((s0+s1)/2/DS)],ctr.z),(s1-s0)*.6+80);bm.frustumCulled=true;bm.receiveShadow=true;bm.userData.n0=bm.count;G.add(bm);BAMS.push(bm);TRI.n+=bm.count*bamG.attributes.position.count/3;}
  yield .9;

  // ================= 1. 平等國小（起跑處）：2～3 層白色校舍＋2 層側棟＋穿堂＋籃球場＋旗桿＋校名招牌 =================
  var SCH=null,schSignM=null;
  (function(){var best=null,bs=1e9;
    [-1,1].forEach(function(sdd){var hw0=hwI(20),p=at(70,sdd*(hw0+22)),g2=gmm(p.x,p.z,58,36,p.rot),sc=g2[1]-g2[0]+Math.abs((g2[0]+g2[1])/2-PY[p.i])*.5;if(sc<bs){bs=sc;best=sdd;}});
    var tryList=[[58,36],[44,32],[34,18]],B=null,mode=0;
    for(var m=0;m<tryList.length&&!B;m++){[best,-best].forEach(function(sdd){if(B)return;var hw0=hwI(20),w=tryList[m][0],d=tryList[m][1];B=place(78,sdd,hw0+3.6+d/2,w,d,{slope:8.5,tries:10,stepOut:1.6,stepAlong:6,margin:3.4,ground:9});if(B)mode=m;});}
    if(!B){window.__zsSchool='fail';return;}
    SCH=B;var K=KS,sdd=B.side,fs=-sdd,base=(B.lo+B.hi)/2+.2,c=Math.cos(B.rot),sn=Math.sin(B.rot);
    var full=mode===0,bw=full?34:(mode===1?30:24),bb=sdd*(B.d/2-(mode===2?B.d/2-6:6.4)),ax=full?-12:(mode===1?-4:0);   // 校舍中心：靠後側（離路遠）
    if(mode===2)bb=0;
    var P0=off(B,ax,bb);
    found(K,B.x,B.z,B.w,B.d,B.rot,B.lo,base,'#9b988f');
    K.box(B.x,base-.12,B.z,B.w,.14,B.d,B.rot,lc('#8f8d86'),0,lc('#9a978f'),5,base);   // 校園地坪
    // 主棟 3 層
    K.box(P0[0],base,P0[1],bw,10.2,11.6,B.rot,lc('#f4f1e7'),1,lc('#d8d4c9'),5,base);
    K.box(P0[0],base+10.2,P0[1],bw+.5,.55,12.1,B.rot,lc('#dedad0'),0,lc('#cfcbc0'),5,base+10.2);   // 屋頂女兒牆
    // 每層走廊（前側）：樓板＋欄杆＋藍色柱列
    var fb=fs*(5.8+.95),fr=fs*(5.8+1.8);
    for(var fl=0;fl<3;fl++){var yy=base+fl*3.4,cp=off(B,ax,bb+fb);K.box(cp[0],yy+3.2,cp[1],bw,.22,1.9,B.rot,lc('#e8e5da'),0,lc('#cdc9be'),5,yy+3.2);
      var rp=off(B,ax,bb+fr);if(fl>0)K.box(rp[0],yy,rp[1],bw,1.05,.1,B.rot,lc('#7fa7bf'),0,lc('#7fa7bf'),5,yy);}
    for(var pc=-bw/2+1.5;pc<=bw/2-1;pc+=4.2){var pp=off(B,ax+pc,bb+fr);K.box(pp[0],base,pp[1],.38,10.0,.38,B.rot,lc('#eae7dc'),0,lc('#d8d4c9'),5,base);}   // 柱
    // 側棟 2 層（接在主棟側邊，轉 90 度）
    var AN=null;if(full){var A1=off(B,ax+bw/2+7.5,bb);K.box(A1[0],base,A1[1],15,6.9,11.2,B.rot,lc('#f1eee3'),1,lc('#d6d2c7'),5,base);K.box(A1[0],base+6.9,A1[1],15.4,.5,11.6,B.rot,lc('#dedad0'),0,lc('#cfcbc0'),5,base+6.9);
      var A2=off(B,ax+bw/2+7.5,bb+fb);K.box(A2[0],base+3.2,A2[1],15,.22,1.9,B.rot,lc('#e8e5da'),0,lc('#cdc9be'),5,base+3.2);
      var A3=off(B,ax+bw/2+7.5,bb+fr);K.box(A3[0],base+3.4,A3[1],15,1.05,.1,B.rot,lc('#7fa7bf'),0,lc('#7fa7bf'),5,base+3.4);
      var H1=off(B,ax+bw/2+1,bb+fs*3);K.box(H1[0],base,H1[1],3,3.4,5,B.rot,lc('#ece9de'),0,lc('#cfcbc0'),5,base);AN=A1;}   // 連接穿堂
    // 屋頂水塔、樓梯間
    var RT=off(B,ax-bw/2+5,bb);K.cyl(RT[0],base+10.75,RT[1],1.3,2.2,10,lc('#d7dadb'),0);
    var SH=off(B,ax+6,bb-fs*1.5);K.box(SH[0],base+10.75,SH[1],5,2.6,4,B.rot,lc('#e6e3d8'),0,lc('#cfcbc0'),5,base+10.75);
    // 校門（兩根門柱＋矮牆）與招牌（朝向道路）
    [-1,1].forEach(function(e){var gp=off(B,ax+e*3.2,fs*(B.d/2-.6));K.box(gp[0],base,gp[1],.7,2.6,.7,B.rot,lc('#e8e2d0'),0,lc('#c4553c'),5,base);});
    var fw=off(B,0,fs*(B.d/2-.6));K.box(fw[0],base,fw[1],B.w-1,.9,.25,B.rot,lc('#d9d2bd'),0,lc('#c9c2ad'),5,base);   // 前圍牆（矮牆）
    for(var hx=-B.w/2+2;hx<B.w/2-1;hx+=2.2){if(Math.abs(hx-ax)<4)continue;var hp=off(B,hx,fs*(B.d/2-1.5));K.box(hp[0],base+.1,hp[1],1.8,1,1,B.rot,lc('#3f7a4a'),0,lc('#4f8a5a'),5,base);}   // 綠籬
    // 旗桿
    var FP=off(B,ax+6,fs*(B.d/2-3.2));K.cyl(FP[0],base,FP[1],.07,9,6,lc('#c9ccd0'),0);K.box(FP[0]+c*.65,base+7.4,FP[1]+sn*.65,1.3,.85,.05,B.rot,lc('#c0272d'),0,null,5,base+7.4);
    // 籃球場（有地面線）＋兩座籃框
    if(full||mode===1){var CP=off(B,ax+(full?bw/2+9:6),fs*(B.d/2-(full?14:10)));var cw=full?20:14,cd=full?11:8;
      if(clr(CP[0],CP[1],hwI(B.i)+3.5)){K.box(CP[0],base-.02,CP[1],cw,.08,cd,B.rot,lc('#5b8f66'),0,lc('#5b8f66'),5,base);
        var ln=lc('#f1f1ea');K.box(CP[0],base+.06,CP[1],cw-1,.02,.12,B.rot,ln,0,ln,5,base);K.box(CP[0],base+.06,CP[1],.12,.02,cd-1,B.rot,ln,0,ln,5,base);
        K.box(CP[0],base+.06,CP[1]+0,cw-1,.02,.12,B.rot,ln,0,ln,5,base);
        [-1,1].forEach(function(e){var hp2=off({x:CP[0],z:CP[1],rot:B.rot},e*(cw/2-1.2),0);K.cyl(hp2[0],base,hp2[1],.08,3.4,6,lc('#a3a8ad'),0);var bp=off({x:CP[0],z:CP[1],rot:B.rot},e*(cw/2-1.9),0);K.box(bp[0],base+3,bp[1],.06,1.0,1.5,B.rot,lc('#f2f2f2'),0,lc('#f2f2f2'),5,base+3);});}}
    // 校名招牌（朝向道路、夜晚自發光）
    var tex=cvs(512,96,function(g2){g2.fillStyle='#1d5e3a';g2.fillRect(0,0,512,96);g2.strokeStyle='#fff';g2.lineWidth=6;g2.strokeRect(6,6,500,84);g2.fillStyle='#fff';g2.font='bold 52px sans-serif';g2.textAlign='center';g2.textBaseline='middle';g2.fillText('臺北市立平等國小',256,52);});
    schSignM=new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide,toneMapped:false});var sp=off(B,ax,bb+fs*(5.8+.12)),sm=new THREE.Mesh(new THREE.PlaneGeometry(9,1.7),schSignM);
    sm.position.set(sp[0],base+9.1,sp[1]);sm.rotation.y=faceRot(fs*(-sn),fs*c);G.add(sm);
    // 夜晚：教室窗光（shader 窗戶＋光點）
    var gl2=[];for(var fl3=0;fl3<3;fl3++)for(var wx2=-bw/2+3;wx2<bw/2-2;wx2+=5.6){if(((fl3*7+Math.round(wx2))%3)===0)continue;var wq=off(B,ax+wx2,bb+fs*6.5);gl2.push(wq[0],base+fl3*3.4+1.9,wq[1]);}
    glowPts(gl2,4.2,0xfff0c8);
    window.__zsSchool={mode:mode,s:B.i*DS,lat:B.lat,hw:hwI(B.i),lo:+B.lo.toFixed(1),hi:+B.hi.toFixed(1)};
    clearZone(B.i*DS,B.lat,B.w*.6+8,B.d*.6+8);})();
  yield .91;

  // ================= 2. 平等里農村（0～1900 m）：農舍、菜田、竹林 =================
  var FARM=[];
  function farmhouse(K,B,fl,r){var sdd=B.side,fs=-sdd,base=(B.lo+B.hi)/2+.1,hh=fl*3.0,wc=lc(WALLS[Math.floor(r*37)%WALLS.length]),tin=r>.35,rc=lc(ROOFS[Math.floor(r*53)%ROOFS.length]);
    found(K,B.x,B.z,B.w,B.d,B.rot,B.lo,base);
    K.box(B.x,base,B.z,B.w,hh,B.d,B.rot,wc,1,lc('#8f8c86'),5,base);
    K.gable(B.x,base+hh,B.z,B.w*.98,B.d*.98,1.8+(fl>1?.3:0),B.rot,rc,tin?5:7,.55);
    var cp=off(B,B.w*.2,fs*(B.d/2+.9));K.box(cp[0],base,cp[1],B.w*.55,.2,1.8,B.rot,lc('#b9b3a4'),0,lc('#b9b3a4'),5,base);   // 前庭水泥地
    K.box(cp[0],base+2.6,cp[1],B.w*.55,.1,1.9,B.rot,lc(r<.5?'#6f8a9e':'#8e9aa4'),0,lc('#8e9aa4'),5,base+2.6);   // 遮雨棚
    var wt=off(B,-B.w*.32,-fs*(B.d/2-1));K.cyl(wt[0],base+hh,wt[1],.62,1.2,8,lc('#d8d8d4'),0);   // 水塔
    if(r>.4){var sh=off(B,B.w/2+3.4,-fs*1.2);if(clr(sh[0],sh[1],hwI(B.i)+3)){K.box(sh[0],base,sh[1],4.6,2.4,3.6,B.rot,lc('#a6a39a'),0,lc('#8a98a0'),5,base);}}   // 鐵皮倉庫
    var gp=[];for(var u=0;u<fl;u++)for(var e=-1;e<=1;e+=2){var wp=off(B,e*B.w*.22,fs*(B.d/2+.25));gp.push(wp[0],base+u*3+1.8,wp[1]);}
    var dp=off(B,-B.w*.1,fs*(B.d/2+1.8));gp.push(dp[0],base+2.5,dp[1]);nightGlowArr.push.apply(nightGlowArr,gp);}
  [[160,1],[330,-1],[560,1],[820,-1],[1090,1],[1300,-1],[1620,1],[1840,-1]].forEach(function(f,n){var r=rr(),fl=r<.5?2:1,B=place(f[0],f[1],hwI(Math.round(f[0]/DS))+11,8.6+rr()*3,7+rr()*1.5,{slope:3.8,tries:10,stepOut:2.5,stepAlong:6,margin:3.4,ground:5});
    if(B)farmhouse(f[0]<1000?KF1:KF2,B,fl,r);});
  [[420,1,15],[610,-1,16],[740,-1,15],[960,1,16],[1180,1,16],[1440,-1,16],[1560,1,15],[1740,-1,17],[1900,1,16]].forEach(function(f){field(f[0],f[1],f[2]+8,11+rr()*7,7+rr()*4);});
  bamboo(60,700,70,6,34,.42,0);bamboo(700,1400,70,6,34,.45,1.7);bamboo(1400,1990,60,6,34,.42,3.1);
  yield .92;

  // ================= 3. 反光鏡（凸面鏡，橘色桿）＋髮夾彎外側擋土石牆 =================
  var mirTex=cvs(128,128,function(g2){var gr=g2.createRadialGradient(64,60,6,64,64,60);gr.addColorStop(0,'#eaf4fb');gr.addColorStop(.55,'#9fc2da');gr.addColorStop(1,'#5f7f98');g2.fillStyle='#e8651a';g2.fillRect(0,0,128,128);g2.beginPath();g2.arc(64,64,52,0,6.2832);g2.fillStyle=gr;g2.fill();
    g2.fillStyle='rgba(60,60,64,.55)';g2.beginPath();g2.moveTo(10,86);g2.quadraticCurveTo(64,60,118,92);g2.lineTo(118,110);g2.lineTo(10,110);g2.fill();g2.strokeStyle='rgba(255,255,255,.8)';g2.lineWidth=3;g2.beginPath();g2.arc(64,64,52,3.6,5.1);g2.stroke();});
  var mirM=new THREE.MeshBasicMaterial({map:mirTex,side:THREE.DoubleSide,toneMapped:false}),mirG=new THREE.CircleGeometry(.62,22),MIRS=[];
  var mirAt=[];   // 已放反光鏡的里程
  function mirror(ii){var sg=T[ii]>0?-1:1,hw=hwI(ii),lat=sg*(hw+1.35),pq=at(ii*DS,lat),y0=Math.min(surfY(pq.x,pq.z),PY[ii])-.25,ty=PY[ii]+2.95,cx=PX[ii]-pq.x,cz=PZ[ii]-pq.z;   // 鏡面朝向路中心線
    if(!clr(pq.x,pq.z,hw+1.0-hw+0.0)||X.occ(pq.x,pq.z))return false;
    var h=ty-y0;KM.cyl(pq.x,y0,pq.z,.06,h*.3,6,lc('#e8651a'),0);KM.cyl(pq.x,y0+h*.3,pq.z,.06,h*.12,6,lc('#f4f4ee'),0);KM.cyl(pq.x,y0+h*.42,pq.z,.06,h*.3,6,lc('#e8651a'),0);KM.cyl(pq.x,y0+h*.72,pq.z,.06,h*.12,6,lc('#f4f4ee'),0);KM.cyl(pq.x,y0+h*.84,pq.z,.06,h*.16,6,lc('#e8651a'),0);
    var m=new THREE.Mesh(mirG,mirM),ang=faceRot(cx,cz);m.position.set(pq.x+Math.sin(ang)*.07,ty+.2,pq.z+Math.cos(ang)*.07);m.rotation.y=ang;m.scale.set(1.15,1.15,1.15);G.add(m);MIRS.push(m);TRI.n+=22;
    KM.box(pq.x,ty-.22,pq.z,.14,.5,.14,0,lc('#e8651a'),0,lc('#e8651a'),5,ty-.22);mirAt.push(ii*DS);return true;}
  (function(){var hp=ZS.HP,cnt=0;hp.forEach(function(h){var a2=Math.round(h[0]/DS),b2=Math.round(h[1]/DS),bi=a2,bm=0;for(var j=a2;j<=b2;j++)if(Math.abs(T[j])>bm){bm=Math.abs(T[j]);bi=j;}if(bi*DS<4700&&mirror(bi))cnt++;
      var bj=Math.round((h[0]+4)/DS);});
    // 其他明顯的彎（|曲率| > .035、離已放的鏡 ≥ 70 m）
    for(var j2=Math.round(1900/DS);j2<Math.round(4680/DS);j2++){if(Math.abs(T[j2])<.04)continue;var bm2=Math.abs(T[j2]),bi2=j2;while(j2<N-1&&Math.abs(T[j2+1])>=.035){j2++;if(Math.abs(T[j2])>bm2){bm2=Math.abs(T[j2]);bi2=j2;}}
      var ok=true;mirAt.forEach(function(m0){if(Math.abs(m0-bi2*DS)<70)ok=false;});if(ok&&cnt<16&&mirror(bi2))cnt++;}
    window.__zsMirrors=mirAt.slice();})();
  // 擋土石牆（外側落差 ≥ 1.2 m 的路段，石砌分塊上色）：從路外緣往下到地面
  var stoneC=['#8c8678','#7f7a6d','#9a9384','#706c63','#a19a89','#86887f'].map(function(h){return lc(h);}),WALLN=0;
  function stoneWall(i0,i1,sdd,hmax){var top=[],bot=[],hw,ok=[];for(var j=i0;j<=i1;j++){hw=hwI(j);P(j,sdd*(hw+.95),0,q3);var gx=q3.x,gz=q3.z;P(j,sdd*(hw+3.2),0,q4);var g=surfY(q4.x,q4.z),tp=PY[j]+.12;top.push([gx,tp,gz]);bot.push(Math.max(tp-hmax,Math.min(tp-.7,g-.35)));}
    for(var u=0;u<top.length-1;u++){var t0=top[u],t1=top[u+1],b0=bot[u],b1=bot[u+1];if(t0[1]-b0<.8&&t1[1]-b1<.8)continue;var rows=Math.max(1,Math.round(((t0[1]-b0)+(t1[1]-b1))/2/1.1));
      for(var r2=0;r2<rows;r2++){var f0=r2/rows,f1=(r2+1)/rows,ya0=t0[1]-(t0[1]-b0)*f1,ya1=t1[1]-(t1[1]-b1)*f1,yb0=t0[1]-(t0[1]-b0)*f0,yb1=t1[1]-(t1[1]-b1)*f0,bt=sdd*.4*f1,bt2=sdd*.4*f0;
        var l0=[t0[0]-Math.sin(TH[i0+u])*bt,0,t0[2]+Math.cos(TH[i0+u])*bt],l1=[t1[0]-Math.sin(TH[i0+u+1])*bt,0,t1[2]+Math.cos(TH[i0+u+1])*bt],h0=[t0[0]-Math.sin(TH[i0+u])*bt2,0,t0[2]+Math.cos(TH[i0+u])*bt2],h1=[t1[0]-Math.sin(TH[i0+u+1])*bt2,0,t1[2]+Math.cos(TH[i0+u+1])*bt2];
        var A=[l0[0],ya0,l0[2]],Bq=[l1[0],ya1,l1[2]],Cq=[h1[0],yb1,h1[2]],D=[h0[0],yb0,h0[2]],cc=stoneC[Math.floor(hash(u*7.1+r2*3.3+i0)*stoneC.length)],sh=.9+.2*hash(r2*5.7+u);
        var col=[cc[0]*sh,cc[1]*sh,cc[2]*sh];if(sdd>0)KW.quad(A,Bq,Cq,D,col,0,b0);else KW.quad(Bq,A,D,Cq,col,0,b0);WALLN+=2;}}}
  (function(){var runs=[];[-1,1].forEach(function(sdd){var st=-1;for(var j=Math.round(1900/DS);j<=Math.round(4690/DS)+1;j++){var hw=hwI(j);P(j,sdd*(hw+6),0,q3);var drop=PY[j]-surfY(q3.x,q3.z),okk=j<=Math.round(4690/DS)&&drop>2.0;
      if(okk&&st<0)st=j;if(!okk&&st>=0){if(j-st>=6)runs.push([st,j-1,sdd]);st=-1;}}});
    var tot=0;runs.sort(function(p,r){return (r[1]-r[0])-(p[1]-p[0]);});runs.forEach(function(r2){if(tot>1300/DS)return;stoneWall(r2[0],r2[1],r2[2],6.5);tot+=r2[1]-r2[0];});window.__zsWalls=runs.length;})();
  yield .93;

  // ================= 4. 溪山觀景台（溪山鐵馬驛站）：木棧平台＋欄杆＋涼亭＋小驛站＋腳踏車架＋望遠鏡＋夜燈 =================
  var VP=null;
  (function(){var DW=16,DD=6.4,cand=null,bsc=1e9,RJ=[0,0];window.__zsRJ=RJ;
    for(var s1=2200;s1<=2460;s1+=6)[-1,1].forEach(function(sdd){var hw0=hwI(Math.round(s1/DS)),lat=sdd*(hw0+4.7+DD/2),p=at(s1,lat);var why='';if(!fp(p.x,p.z,DW,DD,p.rot,3.2)){RJ[0]++;var c0=Math.cos(p.rot),s0=Math.sin(p.rot);FPT.forEach(function(e,n3){var px=p.x+e[0]*(DW/2+1)*c0-e[1]*(DD/2+1)*s0,pz=p.z+e[0]*(DW/2+1)*s0+e[1]*(DD/2+1)*c0;if(!clr(px,pz,3.2))why+='c'+n3;if(X.occ(px,pz))why+='o'+n3;});(window.__zsDbg=window.__zsDbg||[]).push([s1,sdd,why]);return;}var g2=gmm(p.x,p.z,DW,DD,p.rot);if(g2[1]-PY[p.i]>2.4){RJ[1]++;return;}
      var v=0;[22,40,70,110].forEach(function(l){var q5=at(s1,sdd*(hw0+l));v+=surfY(q5.x,q5.z)-PY[p.i];});v/=4;var sc=v+Math.abs(s1-2308)*.1+Math.max(0,g2[1]-g2[0]-3)*2+(PY[p.i]-g2[0]>6?3:0);if(sc<bsc){bsc=sc;cand={s:s1,sd:sdd,lat:lat,v:v};}});
    if(!cand){window.__zsVP='fail';return;}
    var sdd=cand.sd,p=at(cand.s,cand.lat),B={x:p.x,z:p.z,rot:p.rot,i:p.i,side:sdd};X.occSet(p.x,p.z,DW+3,DD+3,p.rot);var g2=gmm(p.x,p.z,DW,DD,p.rot),dy=Math.max(PY[p.i]-.3,g2[1]+.15),K=KV,fs=-sdd;   // fs＝朝向道路的方向（b 軸）
    VP={s:cand.s,sd:sdd,y:dy,x:p.x,z:p.z,rot:p.rot,i:p.i};
    // 木棧：16 條木板（深淺交錯）＋底部橫梁
    var nP=14,pw=DD/nP;for(var u=0;u<nP;u++){var cp=off(B,0,-DD/2+pw*(u+.5));var tone=u%3===0?'#8a6444':(u%3===1?'#9a7550':'#a58058');K.box(cp[0],dy-.12,cp[1],DW,.14,pw-.03,B.rot,lc(tone),0,lc(tone),5,dy-.12);}
    for(var jx=-DW/2+1;jx<=DW/2-.5;jx+=3.2){var jp=off(B,jx,0);K.box(jp[0],dy-.5,jp[1],.22,.38,DD-.2,B.rot,lc('#5e4630'),0,lc('#5e4630'),5,dy-.5);}
    // 木樁（到地面）
    for(var px2=-DW/2+1.2;px2<=DW/2;px2+=4.6)for(var pb=-1;pb<=1;pb+=1){var pp=off(B,px2,pb*(DD/2-.5)),gy=surfY(pp[0],pp[1]);if(dy-gy>.3)K.box(pp[0],gy-.4,pp[1],.3,dy-gy+.1,.3,B.rot,lc('#5a432e'),0,lc('#5a432e'),5,gy);}
    // 欄杆（外側、兩端；道路側開口）
    var rc=lc('#6b4e34'),outerB=-fs*(DD/2-.1);
    for(var rx=-DW/2+.1;rx<=DW/2;rx+=2){var rp=off(B,rx,outerB);K.box(rp[0],dy,rp[1],.12,1.15,.12,B.rot,rc,0,rc,5,dy);}
    var rb=off(B,0,outerB);K.box(rb[0],dy+1.08,rb[1],DW,.1,.16,B.rot,rc,0,rc,5,dy+1.08);K.box(rb[0],dy+.55,rb[1],DW,.07,.07,B.rot,rc,0,rc,5,dy+.55);K.box(rb[0],dy+.12,rb[1],DW,.07,.07,B.rot,rc,0,rc,5,dy+.12);
    [-1,1].forEach(function(e){for(var rz=-DD/2+.6;rz<=DD/2-.5;rz+=1.9){var rp2=off(B,e*(DW/2-.1),rz);K.box(rp2[0],dy,rp2[1],.12,1.15,.12,B.rot,rc,0,rc,5,dy);}
      var rb2=off(B,e*(DW/2-.1),0);K.box(rb2[0],dy+1.08,rb2[1],.16,.1,DD-.2,B.rot,rc,0,rc,5,dy+1.08);K.box(rb2[0],dy+.55,rb2[1],.07,.07,DD-.2,B.rot,rc,0,rc,5,dy+.55);});
    // 涼亭（4 柱＋四坡屋頂＋長椅）
    var GZ=off(B,5.2,-fs*.3);K.hip(GZ[0],dy+2.9,GZ[1],4.6,4.6,1.6,B.rot,lc('#8a3b2a'),7,.5);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(e){var cp=off({x:GZ[0],z:GZ[1],rot:B.rot},e[0]*2,e[1]*2);K.box(cp[0],dy,cp[1],.26,2.9,.26,B.rot,lc('#7a5236'),0,lc('#7a5236'),5,dy);});
    K.box(GZ[0],dy+.45,GZ[1],3.2,.1,.6,B.rot,lc('#6b4e34'),0,lc('#6b4e34'),5,dy+.45);K.box(GZ[0],dy,GZ[1],3.2,.45,.4,B.rot,lc('#5e4630'),0,null,5,dy,true);
    // 小驛站（驛站小屋＋招牌）
    var KS2=off(B,-5.4,fs*.2);K.box(KS2[0],dy,KS2[1],5.4,3.0,4,B.rot,lc('#efe0be'),1,lc('#9a6a4a'),5,dy);K.hip(KS2[0],dy+3.0,KS2[1],5.4,4,1.3,B.rot,lc('#7c3a2a'),7,.55);
    var kd=off({x:KS2[0],z:KS2[1],rot:B.rot},0,fs*2.04);K.box(kd[0],dy+.01,kd[1],1.1,2.1,.06,B.rot,lc('#5e4630'),0,lc('#5e4630'),5,dy);
    var stex=cvs(512,96,function(g2){g2.fillStyle='#5a3a24';g2.fillRect(0,0,512,96);g2.strokeStyle='#e8d6a8';g2.lineWidth=5;g2.strokeRect(6,6,500,84);g2.fillStyle='#fff4d6';g2.font='bold 50px sans-serif';g2.textAlign='center';g2.textBaseline='middle';g2.fillText('溪山鐵馬驛站',256,52);});
    var sM=new THREE.MeshBasicMaterial({map:stex,side:THREE.DoubleSide,toneMapped:false});schSignM=schSignM||sM;SKYF.push(function(n){sM.color.setScalar(n?.85:1);});
    var sp=off({x:KS2[0],z:KS2[1],rot:B.rot},0,fs*2.14),sm=new THREE.Mesh(new THREE.PlaneGeometry(4.2,.8),sM);sm.position.set(sp[0],dy+2.55,sp[1]);sm.rotation.y=faceRot(fs*(-Math.sin(B.rot)),fs*Math.cos(B.rot));G.add(sm);
    // 腳踏車架（兩排）＋腳踏車
    var bikes=[],racks=[[1.0],[-0.4]];
    for(var rk=0;rk<2;rk++){var rpz=-fs*(-.2)+fs*(rk?-.5:-1.5);var rp0=off(B,-1.4,fs*(rk?1.5:2.5));K.box(rp0[0],dy,rp0[1],5.4,.5,.08,B.rot,lc('#6f7478'),0,lc('#6f7478'),5,dy);K.box(rp0[0],dy+.42,rp0[1],5.4,.06,.2,B.rot,lc('#6f7478'),0,lc('#6f7478'),5,dy+.42);
      for(var bk=0;bk<6;bk++){var bp=off(B,-1.4-2.5+bk*.95+.2,fs*(rk?1.5:2.5)+0);bikes.push([bp[0],dy,bp[1],B.rot+Math.PI/2+(bk%2?.12:-.1),bk+rk*6]);}}
    // 望遠鏡（投幣式 2 座）、垃圾桶、說明牌
    [-1,1].forEach(function(e){var tp=off(B,.6+e*1.6,outerB*.85);K.cyl(tp[0],dy,tp[1],.07,1.25,6,lc('#4a5a68'),0);K.box(tp[0],dy+1.25,tp[1],.9,.18,.18,B.rot+e*.5,lc('#2f3a44'),0,lc('#2f3a44'),5,dy+1.25);});
    var tb=off(B,-1.2,-fs*2.6);K.cyl(tb[0],dy,tb[1],.28,.8,8,lc('#4f6a4f'),0);
    // 四盞園燈（夜晚亮）
    var lp=[];[[-DW/2+.5,-fs*(DD/2-.3)],[DW/2-.5,-fs*(DD/2-.3)],[-DW/2+.5,fs*(DD/2-.4)],[DW/2-.5,fs*(DD/2-.4)],[0,-fs*(DD/2-.3)]].forEach(function(e){var l2=off(B,e[0],e[1]);K.cyl(l2[0],dy,l2[1],.05,3.1,6,lc('#2f3438'),0);K.box(l2[0],dy+3.1,l2[1],.34,.3,.34,0,lc('#fff3cf'),0,lc('#fff3cf'),5,dy+3.1);lp.push(l2[0],dy+3.3,l2[1]);});
    // 驛站小屋與涼亭屋簷燈
    lp.push(KS2[0],dy+2.7,KS2[1]+0,GZ[0],dy+2.6,GZ[1]);
    glowPts(lp,5.2,0xffe2a0);
    // 腳踏車（InstancedMesh）
    var bgeo=v10merge([{g:new THREE.TorusGeometry(.34,.03,4,10).translate(.62,.36,0),col:function(){return [.05,.05,.05];}},{g:new THREE.TorusGeometry(.34,.03,4,10).translate(-.62,.36,0),col:function(){return [.05,.05,.05];}},
      {g:new THREE.BoxGeometry(1.2,.05,.05).translate(0,.62,0),col:function(){return [1,1,1];}},{g:new THREE.BoxGeometry(.05,.5,.05).translate(.4,.38,0),col:function(){return [1,1,1];}},{g:new THREE.BoxGeometry(.05,.55,.05).translate(-.4,.4,0),col:function(){return [1,1,1];}},
      {g:new THREE.BoxGeometry(.05,.06,.5).translate(.62,.95,0),col:function(){return [.1,.1,.1];}},{g:new THREE.BoxGeometry(.28,.05,.12).translate(-.45,.82,0),col:function(){return [.08,.08,.08];}}]);
    var bm=new THREE.InstancedMesh(bgeo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),bikes.length);var bcol=['#d33a2c','#2f7fc1','#f0b429','#3aa65b','#e0e0dc','#8a3fb0'];
    bikes.forEach(function(b3,n){dummy.position.set(b3[0],b3[1]+.02,b3[2]);dummy.rotation.set(0,b3[3],0);dummy.scale.set(1.15,1.15,1.15);dummy.updateMatrix();bm.setMatrixAt(n,dummy.matrix);var cc=new THREE.Color(bcol[b3[4]%6]).convertSRGBToLinear();bm.setColorAt(n,cc);});
    bm.instanceMatrix.needsUpdate=true;bm.instanceColor.needsUpdate=true;bm.castShadow=true;bm.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(p.x,dy,p.z),20);G.add(bm);TRI.n+=bikes.length*bgeo.attributes.position.count/3;
    // 視野：往外（下坡側）清出一大片，不要被樹擋住
    clearZone(cand.s,-fs*0+sdd*(hwI(p.i)+34),90,34);CLEAR.push({x:p.x,z:p.z,r:16});
    window.__zsVP={s:cand.s,side:sdd,dy:+dy.toFixed(1),py:+PY[p.i].toFixed(1),view:+cand.v.toFixed(1),hw:hwI(p.i)};})();
  yield .94;

  // ================= 5. 71巷下山：民宅、土地公廟、竹林（2400～4700 m） =================
  var HS_=[];
  function house71(K,B,fl,r){var sdd=B.side,fs=-sdd,base=(B.lo+B.hi)/2+.1,hh=fl*3.0,wc=lc(WALLS[Math.floor(r*41)%WALLS.length]),tin=r>.4,rc=lc(ROOFS[Math.floor(r*59)%ROOFS.length]);
    found(K,B.x,B.z,B.w,B.d,B.rot,B.lo,base,'#9a978d');K.box(B.x,base,B.z,B.w,hh,B.d,B.rot,wc,1,lc('#8f8c86'),5,base);K.gable(B.x,base+hh,B.z,B.w*.98,B.d*.98,1.7,B.rot,rc,tin?5:7,.5);
    var cp=off(B,0,fs*(B.d/2+.9));K.box(cp[0],base-.05,cp[1],B.w*.8,.2,1.7,B.rot,lc('#b3ada0'),0,lc('#b3ada0'),5,base);
    if(r>.3){var ca=off(B,B.w/2+2.6,fs*1.5);if(fp(ca[0],ca[1],4,3,B.rot,3.2)){K.box(ca[0],base,ca[1],4,2.5,3.4,B.rot,lc('#9aa09c'),0,lc('#6f8a9e'),5,base);}}   // 側邊鐵皮棚
    var wt=off(B,B.w*.3,-fs*(B.d/2-1));K.cyl(wt[0],base+hh,wt[1],.6,1.2,8,lc('#d8d8d4'),0);
    var gp=[];for(var u=0;u<fl;u++)for(var e=-1;e<=1;e+=2){var wp=off(B,e*B.w*.24,fs*(B.d/2+.25));gp.push(wp[0],base+u*3+1.8,wp[1]);}var dp=off(B,B.w*.0,fs*(B.d/2+2.4));gp.push(dp[0],base+2.6,dp[1]);nightGlowArr.push.apply(nightGlowArr,gp);}
  [[2520,1,2],[2760,-1,1],[3010,1,2],[3490,-1,1],[3640,1,2],[3910,1,1],[4290,-1,2],[4590,1,1]].forEach(function(f,n){var ii=Math.round(f[0]/DS),r=rr(),B=place(f[0],f[1],hwI(ii)+7,8.4+rr()*2.5,7+rr()*1.2,{slope:4.5,tries:12,stepOut:2.4,stepAlong:7,margin:3.4,ground:6});if(B){house71(n<4?KH1:KH2,B,f[2],r);HS_.push(B.i*DS);}});
  // 土地公廟（紅屋頂小廟＋香爐＋紅燈籠）
  var TUDI=[];[[2670,-1],[3380,1],[4180,-1]].forEach(function(f){var ii=Math.round(f[0]/DS),B=place(f[0],f[1],hwI(ii)+4.6,2.6,2.2,{slope:2.2,tries:12,stepOut:1.2,stepAlong:6,margin:3.2,ground:3,clr:2});if(!B)return;var K=KH1,base=(B.lo+B.hi)/2+.05,fs=-B.side;
    found(K,B.x,B.z,2.8,2.4,B.rot,B.lo,base,'#9a978d');K.box(B.x,base,B.z,2.2,1.6,1.7,B.rot,lc('#d9c9a4'),0,lc('#d9c9a4'),5,base);K.hip(B.x,base+1.6,B.z,2.2,1.7,.9,B.rot,lc('#b0402a'),7,.35);
    var fp2=off(B,0,fs*1.5);K.box(fp2[0],base,fp2[1],.5,.5,.5,B.rot,lc('#6f6a62'),0,lc('#6f6a62'),5,base);var lp2=off(B,.9,fs*1.0);TUDI.push(lp2[0],base+1.4,lp2[1]);window.__zsTudi=(window.__zsTudi||[]).concat([f[0]]);});
  glowPts(TUDI,5,0xff7a3a);
  bamboo(2400,3050,70,6,38,.4,4.4);bamboo(3050,3700,70,6,38,.4,5.6);bamboo(3700,4250,70,6,38,.4,6.9);bamboo(4250,4720,60,6,38,.4,8.1);
  glowPts(nightGlowArr,5,0xffb060);
  yield .95;

  // ================= 6. 外雙溪上游溪谷：水面＋大石頭（在路下方的谷地，依地形低處找一條連續水道） =================
  var STR={segs:0,len:0};var rockI=null,rockN=0;
  (function(){var SKs=[],C=[];for(s=2420;s<=4670;s+=26)SKs.push(s);
    SKs.forEach(function(s2){var ii=Math.round(s2/DS),lst=[];[-1,1].forEach(function(sg){for(var lt=34;lt<=150;lt+=12){P(ii,sg*lt,0,q3);var x=q3.x,z=q3.z;if(distRoad(x,z,50)<20)continue;var y=surfY(x,z);lst.push({x:x,z:z,y:y,rel:y-PY[ii]});}});C.push(lst);});
    var dp=[],pv=[];for(k=0;k<C.length;k++){var cur=[],cp=[];for(var j=0;j<C[k].length;j++){var cj=C[k][j],bst=1e9,bi=-1;
        if(k>0)for(var m=0;m<C[k-1].length;m++){var cm=C[k-1][m];if(dp[k-1][m]>=1e8)continue;var dx=cj.x-cm.x,dz=cj.z-cm.z,dd=Math.hypot(dx,dz);if(dd>58)continue;if(distRoad((cj.x+cm.x)/2,(cj.z+cm.z)/2,40)<14)continue;
          var cost=dp[k-1][m]+.05*(dd-26)*(dd-26)+3*Math.max(0,cj.y-cm.y)+.3*cj.rel;if(cost<bst){bst=cost;bi=m;}}
        if(bi<0){bst=.3*cj.rel+8;}cur.push(bst);cp.push(bi);}dp.push(cur);pv.push(cp);}
    var segs=[],kEnd=C.length-1;
    while(kEnd>=0){if(!C[kEnd].length){kEnd--;continue;}var bj=-1,bv=1e18;for(var j2=0;j2<C[kEnd].length;j2++)if(dp[kEnd][j2]<bv){bv=dp[kEnd][j2];bj=j2;}
      var path=[],kk=kEnd,jj=bj;while(kk>=0&&jj>=0){path.push(C[kk][jj]);var pj=pv[kk][jj];kk--;jj=pj;}path.reverse();if(path.length>=5)segs.push(path);kEnd=kk;}
    // 平滑＋Chaikin
    var waterG=[],rocks=[];
    segs.forEach(function(path){var pts=path.map(function(p){return [p.x,p.z];});for(var it=0;it<2;it++){var np=[pts[0]];for(var u=1;u<pts.length-1;u++)np.push([(pts[u-1][0]+2*pts[u][0]+pts[u+1][0])/4,(pts[u-1][1]+2*pts[u][1]+pts[u+1][1])/4]);np.push(pts[pts.length-1]);pts=np;}
      var ch=[];for(var u2=0;u2<pts.length-1;u2++){ch.push([pts[u2][0]*.75+pts[u2+1][0]*.25,pts[u2][1]*.75+pts[u2+1][1]*.25],[pts[u2][0]*.25+pts[u2+1][0]*.75,pts[u2][1]*.25+pts[u2+1][1]*.75]);}pts=ch;
      var pos=[],col=[],idx=[],ok=[];
      for(var u3=0;u3<pts.length;u3++){var pa=pts[Math.max(0,u3-1)],pb=pts[Math.min(pts.length-1,u3+1)],dx=pb[0]-pa[0],dz=pb[1]-pa[1],dl=Math.hypot(dx,dz)||1,nx=-dz/dl,nz=dx/dl,w=3.2+1.6*vnoise(u3*.4,7.7,95);
        var good=distRoad(pts[u3][0],pts[u3][1],40)>14;ok.push(good);
        [[-1,0],[0,.18],[1,0]].forEach(function(e,n2){var x=pts[u3][0]+nx*w*e[0],z=pts[u3][1]+nz*w*e[0];pos.push(x,surfY(x,z)+.14+e[1]*.0,z);var sh=n2===1?1:0;col.push(sh?lin(.07):lin(.2),sh?lin(.2):lin(.22),sh?lin(.24):lin(.17));   /* v17.1：中間深藍綠、兩邊濕泥色，不再像淺色帶 */});
        if(u3>0&&ok[u3]&&ok[u3-1]){var b0=(u3-1)*3,b1=u3*3;idx.push(b0,b0+1,b1,b0+1,b1+1,b1,b0+1,b0+2,b1+1,b0+2,b1+2,b1+1);}
        if(u3%2===0&&good){var nr=1+Math.floor(rr()*3);for(var rk=0;rk<nr;rk++){var e2=(rr()<.5?-1:1),lat2=e2*(w*(rr()<.4?rr()*.8:1.05)+rr()*2.2),rx=pts[u3][0]+nx*lat2,rz=pts[u3][1]+nz*lat2;if(distRoad(rx,rz,40)<9)continue;rocks.push([rx,surfY(rx,rz),rz,.5+Math.pow(rr(),2)*2.0,rr()*6.28]);}}
        if(u3%5===0&&good)CLEAR.push({x:pts[u3][0],z:pts[u3][1],r:w+5});}
      if(idx.length){var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();waterG.push(g);STR.len+=pts.length*6;}});
    STR.segs=segs.length;
    var wM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.22,metalness:.15,transparent:true,opacity:.86,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    SKYF.push(function(n){wM.color.setScalar(n?.3:1);});
    waterG.forEach(function(g){var m=new THREE.Mesh(g,wM);m.receiveShadow=true;G.add(m);TRI.n+=g.index.count/3;});
    if(rocks.length){var rg=new THREE.IcosahedronGeometry(1,0);rg.scale(1,.7,1);rockI=new THREE.InstancedMesh(rg,new THREE.MeshLambertMaterial({flatShading:true,color:0xffffff}),rocks.length);rockI.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(rocks.length*3),3);
      rocks.forEach(function(r2,n2){var sc=r2[3];dummy.position.set(r2[0],r2[1]+sc*.25,r2[2]);dummy.rotation.set(rr()*.5,r2[4],rr()*.5);dummy.scale.set(sc*(1+rr()*.5),sc*(.7+rr()*.4),sc*(1+rr()*.5));dummy.updateMatrix();rockI.setMatrixAt(n2,dummy.matrix);var cv=.5+rr()*.3;tmpC.setRGB(cv*.95,cv*.93,cv*.88);rockI.setColorAt(n2,tmpC);});
      rockI.castShadow=true;rockI.receiveShadow=true;rockI.frustumCulled=false;rockN=rocks.length;G.add(rockI);TRI.n+=rocks.length*20;}
    window.__zsStream={segs:segs.length,pts:segs.map(function(p){var j0=nearIdx(p[0].x,p[0].z,200),j1=nearIdx(p[p.length-1].x,p[p.length-1].z,200);return [p.length,j0*DS,j1*DS,Math.round(latOf(j0,p[0].x,p[0].z)),Math.round(p[0].y-PY[j0])];}),rocks:rocks.length};})();
  QF.push(function(q2){if(rockI)rockI.count=Math.floor(rockN*(q2==='low'?.5:q2==='mid'?.75:1));});
  yield .96;

  // ================= 收尾：合併建築網格、清樹、夜晚／畫質 =================
  [KS,KF1,KF2,KV,KH1,KH2,KM,KW].forEach(function(Kx,n){var kg=Kx.geo();if(kg){var km=new THREE.Mesh(kg,BM);km.castShadow=n!==7&&n!==6;km.receiveShadow=true;G.add(km);TRI.n+=kg.attributes.position.count/3;}});
  var swept=sweepVeg();
  QF.push(function(q2){var f=q2==='low'?.4:q2==='mid'?.75:1;BAMS.forEach(function(bm){bm.count=Math.floor(bm.userData.n0*f);});});
  SKYF.push(function(n){bamM.color.setScalar(n?.5:1);mirM.color.setScalar(n?.55:1);if(schSignM)schSignM.color.setScalar(n?.85:1);GLOWS.forEach(function(p){p.visible=!!n;});});
  var bamTri=bamG.attributes.position.count/3,bamAll=0,bamLow=0;BAMS.forEach(function(b3){bamAll+=b3.userData.n0;bamLow+=Math.floor(b3.userData.n0*.4);});var lowTri=Math.round(TRI.n-(bamAll-bamLow)*bamTri-(rockN-Math.floor(rockN*.5))*20);
  window.__lmZS={tri:Math.round(TRI.n),lowTri:lowTri,bamTri:bamTri,swept:swept,ms:Math.round(performance.now()-T0),bamboo:BAMS.map(function(b){return b.count;}),mir:MIRS.length,wall:WALLN,glow:nightGlowArr.length/3,stoneTri:WALLN};
  yield .97;
  return {
    sky:function(n){for(var q2=0;q2<SKYF.length;q2++)SKYF[q2](n);},
    quality:function(q2){for(var n=0;n<QF.length;n++)QF[n](q2);}};
}
