/* ---------- v15c：第四章 陽投公路 大景點（台北盆地燈海＋101＋關渡／淡水河／觀音山、硫磺谷／龍鳳谷白煙、地熱谷、北投溫泉街、竹子湖海芋田、山形、農路段）
   全部寫在這個檔：由 05c 的 sceneryYT 在最後呼叫 `yield* landmarksYT(G,X)`，回傳 {steam,ENDX,ENDZ,frame,sky,quality}。
   不動共用亂數：本檔自己用 hash()。景物一律在離中心線 6.5 m 以外；擺物件先定座標再查地面（surfY）。
   座標：遊戲 x＝東、z＝−北；真實經緯度 → 遊戲 xz 用 ll()（路線終點對齊：OX／OZ），遠景用方位，近景用「里程＋左右＋離路距離」。 ---------- */
function* landmarksYT(G,X){
  var HF=X.hf,surfY=X.surfY,hb=X.hb,distRoad=X.distRoad,M=X.M,L=(N-1)*DS,FIN=L-60,i,k,q,a,b;
  var sd=0;function rr(){return hash(++sd*1.618+.5);}
  var T0=performance.now(),MS_={};
  var STEAM=[],SKYF=[],QF=[],FRM=[];   // 蒸氣精靈（由 10-race 的迴圈每格動畫）、夜／日切換函式、畫質函式、每格函式
  var q3={},q4={},OFX=-85.9,OFZ=138.36,EX=PX[N-1],EZ=PZ[N-1];
  function ll(la,lo){return [(lo-121.5385)*111320*Math.cos(25.16*Math.PI/180)+OFX,-((la-25.17)*110574)+OFZ];}   // 真實經緯度 → 遊戲 x,z（遠景用）
  function at(s,lat,yo){var ii=Math.round(clamp(s,0,L)/DS);P(ii,lat,yo||0,q4);return {x:q4.x,z:q4.z,y:q4.y,rot:TH[ii],i:ii};}
  function clearOf(x,z,m){return distRoad(x,z,m+10)>m;}
  var KIT=v10cKit(),KF=v10cKit(),KT=v10cKit(),BM=v10cBldMat();   // KIT＝硫磺谷／地熱谷、KF＝竹子湖與農路段、KT＝北投溫泉街（各自一個網格，視錐裁切才有用）

  // ---------- 近景共用：最近路線列、(s,lat)→世界座標、地面高度、佔位、清樹 ----------
  var HSH={},CSZ=40;for(i=0;i<N;i++){var hk=Math.floor(PX[i]/CSZ)+','+Math.floor(PZ[i]/CSZ);(HSH[hk]||(HSH[hk]=[])).push(i);}
  function nearIdx(x,z,rad){var c0=Math.floor(x/CSZ),c1=Math.floor(z/CSZ),rc=Math.ceil((rad||40)/CSZ),bd=1e18,bj=-1;for(var a2=-rc;a2<=rc;a2++)for(var b2=-rc;b2<=rc;b2++){var arr=HSH[(c0+a2)+','+(c1+b2)];if(arr)for(var u=0;u<arr.length;u++){var j=arr[u],dx=x-PX[j],dz=z-PZ[j],d=dx*dx+dz*dz;if(d<bd){bd=d;bj=j;}}}return bj;}
  function latOf(j,x,z){return -(x-PX[j])*Math.sin(TH[j])+(z-PZ[j])*Math.cos(TH[j]);}
  var OCC={};function occK(x,z){return Math.floor(x/4)+','+Math.floor(z/4);}
  function occSet(x,z,w,d,rot){var c=Math.cos(rot),sn=Math.sin(rot);for(var a2=-w/2;a2<=w/2+2;a2+=2)for(var b2=-d/2;b2<=d/2+2;b2+=2)OCC[occK(x+a2*c-b2*sn,z+a2*sn+b2*c)]=1;}
  function occ(x,z,w,d,rot){var c=Math.cos(rot),sn=Math.sin(rot);for(var a2=-w/2;a2<=w/2+2;a2+=2)for(var b2=-d/2;b2<=d/2+2;b2+=2)if(OCC[occK(x+a2*c-b2*sn,z+a2*sn+b2*c)])return true;return false;}
  function gmm(x,z,w,d,rot){var c=Math.cos(rot),sn=Math.sin(rot),lo=1e9,hi=-1e9;[[-1,-1],[1,-1],[-1,1],[1,1],[0,0]].forEach(function(p){var Xq=x+p[0]*w/2*c-p[1]*d/2*sn,Zq=z+p[0]*w/2*sn+p[1]*d/2*c,h=surfY(Xq,Zq);lo=Math.min(lo,h);hi=Math.max(hi,h);});return [lo,hi];}
  function farFromRoad(x,z,w,d,rot,m){var c=Math.cos(rot),sn=Math.sin(rot);var r=Math.hypot(w,d)/2;if(distRoad(x,z,r+m+8)<r+m)  {var ok=true;[[-1,-1],[1,-1],[-1,1],[1,1],[0,-1],[0,1],[-1,0],[1,0]].forEach(function(p){if(distRoad(x+p[0]*w/2*c-p[1]*d/2*sn,z+p[0]*w/2*sn+p[1]*d/2*c,m+6)<m)ok=false;});return ok;}return true;}
  var CLEAR=[];   // 清樹區：{s,lat,rs,rl}（里程中心、側向中心、里程半徑、側向半徑；橢圓）或 {x,z,r}
  function clearZone(s0,lat0,rs,rl){CLEAR.push({s:s0,lat:lat0,rs:rs,rl:rl});}
  function inClear(x,z,j){for(var u=0;u<CLEAR.length;u++){var Zc=CLEAR[u];if(Zc.x!==undefined){if(Math.hypot(x-Zc.x,z-Zc.z)<Zc.r)return true;continue;}if(Math.abs(j*DS-Zc.s)>Zc.rs+30)continue;var ds=(j*DS-Zc.s)/Zc.rs,dl=(latOf(j,x,z)-Zc.lat)/Zc.rl;if(ds*ds+dl*dl<1)return true;}return false;}
  function sweepVeg(){var Mx=new THREE.Matrix4(),M2=new THREE.Matrix4(),cc=new THREE.Color(),rm=0;G.updateMatrixWorld(true);
    G.traverse(function(o){if(!o.isInstancedMesh)return;var m=o.material,key=(m.hasOwnProperty('customProgramCacheKey')?m.customProgramCacheKey():'')+'';if(!/^v10(w|cw|bb|g)/.test(key))return;
      for(var n=0;n<o.count;n++){o.getMatrixAt(n,Mx);var e=Mx.elements,x=e[12],z=e[14],j=nearIdx(x,z,60);if(j<0||!CLEAR.length)continue;if(inClear(x,z,j)){var Lq=o.count-1;o.getMatrixAt(Lq,M2);o.setMatrixAt(n,M2);if(o.instanceColor){o.getColorAt(Lq,cc);o.setColorAt(n,cc);}o.count--;n--;rm++;}}
      o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;});return rm;}
  // 貼地薄片：以 (s,lat) 橢圓範圍取格點、依地面高度貼地、頂點色（含透明度）由 fn(s,lat,u,v,o) 給；離路中心 <ml 的格點不畫
  function drape(s0,lat0,rs,rl,step,lift,fn,ml,rect){var cols=Math.ceil(2*rl/step)+1,rows=Math.ceil(2*rs/DS/Math.max(1,Math.round(step/DS)))+1,ds=Math.max(1,Math.round(step/DS)),pos=[],col=[],idx=[],ok=[],i0=Math.round((s0-rs)/DS);
    for(var r2=0;r2<rows;r2++)for(var c2=0;c2<cols;c2++){var ii=clamp(i0+r2*ds,0,N-1),lt=lat0-rl+c2*step,o={r:1,g:1,b:1,a:0};P(ii,lt,0,q3);var nrm=Math.hypot((ii*DS-s0)/rs,(lt-lat0)/rl);fn(ii*DS,lt,nrm,q3,o);
      var good=o.a>.02&&Math.abs(lt)>=(ml||9)&&(rect||nrm<1.05);pos.push(q3.x,surfY(q3.x,q3.z)+lift,q3.z);col.push(o.r,o.g,o.b,o.a);ok.push(good);}
    for(r2=0;r2<rows-1;r2++)for(c2=0;c2<cols-1;c2++){var a0=r2*cols+c2,b0=a0+1,c0=a0+cols,d0=c0+1;if(!(ok[a0]||ok[b0]||ok[c0]||ok[d0]))continue;
      var sg=(lat0-rl+c2*step)>=0;if(sg)idx.push(a0,c0,b0,b0,c0,d0);else idx.push(a0,c0,b0,b0,c0,d0);}
    if(!idx.length)return null;var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,4));g.setIndex(idx);g.computeVertexNormals();
    var ia=g.index.array,t0=ia[0],t1=ia[1],t2=ia[2],ux=pos[t1*3]-pos[t0*3],uz=pos[t1*3+2]-pos[t0*3+2],vx=pos[t2*3]-pos[t0*3],vz=pos[t2*3+2]-pos[t0*3+2];
    if(uz*vx-ux*vz<0){for(var u=0;u<ia.length;u+=3){var tq=ia[u+1];ia[u+1]=ia[u+2];ia[u+2]=tq;}}g.computeVertexNormals();
    g.computeBoundingSphere();return g;}
  var drM=new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});   // 貼地色塊（硫磺裸地、農田）
  var TRI={n:0};function addMesh(g,mat,cast){if(!g)return null;var m=new THREE.Mesh(g,mat);m.castShadow=!!cast;m.receiveShadow=true;G.add(m);TRI.n+=(g.index?g.index.count:g.attributes.position.count)/3;return m;}
  var lc=KIT.lc;

  // ================= 1. 台北盆地（遠景）：城市燈海、101、關渡平原、淡水河、觀音山、遠山。整組以相機為中心等比縮小（看起來一樣大、不超出視距），不寫深度、最先畫 =================
  var CITY=new THREE.Group();CITY.name='basin';G.add(CITY);var OF={fog:false,depthTest:false,depthWrite:false};
  function ofm(Mt,o){return new Mt(Object.assign({},OF,o||{}));}
  var VEX=4;   // 垂直誇張：從 100～200 m 高處看 10 km 外的盆地，真實比例只是一條細帶；城市高度誇張 4 倍才有「燈海」的份量
  var CEN=ll(25.045,121.512),T101=ll(25.0340,121.5645),BY=6;   // 盆地中心、101、盆地地面高度（真實約 5～10 m）
  var flM=ofm(THREE.MeshBasicMaterial,{color:C(0x8a979a),toneMapped:false}),fl=new THREE.Mesh(new THREE.PlaneGeometry(60000,60000),flM);fl.rotation.x=-Math.PI/2;fl.position.set(CEN[0],BY-3,CEN[1]);fl.renderOrder=-9.6;fl.frustumCulled=false;CITY.add(fl);
  // 遠山（剪影錐）：[經緯度, 高 m, 底半徑 m, 顏色係數]；觀音山在西南；盆地東側（內湖南港）、南側（新店）山脈
  var MTS=[[[25.135,121.420],616,3400,0],[[25.085,121.650],420,4200,.3],[[25.020,121.620],520,4800,.3],[[24.960,121.560],700,5200,.5],[[24.930,121.500],620,5600,.6],[[25.000,121.420],160,3000,.5],[[25.070,121.400],300,4000,.4],[[25.240,121.560],800,7000,.7],[[25.19,121.38],300,5000,.5]];
  var mtMs=[];MTS.sort(function(p,r){var A=ll(p[0][0],p[0][1]),Bq=ll(r[0][0],r[0][1]);return Math.hypot(Bq[0]-EX,Bq[1]-EZ)-Math.hypot(A[0]-EX,A[1]-EZ);});
  function mtnGeo(R,h,sd){var U=[0,.2,.4,.6,.78,.9,1],SG=18,pos=[],idx=[];   // 山形：圓頂緩坡＋放射狀脊線起伏（不是尖錐）
    for(var r=0;r<U.length;r++)for(var sg=0;sg<SG;sg++){var an=sg/SG*6.2832,nz=vnoise(Math.cos(an)*2+sd,Math.sin(an)*2+sd*1.7,71),ri=U[r]*R*(.88+.3*nz),yy=h*Math.pow(1-U[r],1.35)*(.72+.5*vnoise(Math.cos(an)*3.1+sd*2,Math.sin(an)*3.1,72));
      pos.push(Math.cos(an)*ri,r===U.length-1?-8:yy,Math.sin(an)*ri);}
    for(r=0;r<U.length-1;r++)for(sg=0;sg<SG;sg++){var a0=r*SG+sg,a1=r*SG+(sg+1)%SG,b0=(r+1)*SG+sg,b1=(r+1)*SG+(sg+1)%SG;idx.push(a0,b0,a1,a1,b0,b1);}
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);return g;}
  MTS.forEach(function(m,n){var p=ll(m[0][0],m[0][1]),g=mtnGeo(m[2],m[1],m[3]*9+n),mm=ofm(THREE.MeshBasicMaterial,{color:0x86a8c4,toneMapped:false,side:THREE.DoubleSide}),mt=new THREE.Mesh(g,mm);mt.position.set(p[0],BY-4,p[1]);mt.scale.y=1.5/VEX;mt.renderOrder=-9.55+n*.001;mt.frustumCulled=false;CITY.add(mt);mtMs.push([mm,m[3]]);});
  // 淡水河、基隆河（反光水面）：經緯度折線 → 帶狀網格
  var RIV=[[[25.185,121.405],[25.170,121.430],[25.142,121.450],[25.118,121.460],[25.100,121.472],[25.080,121.497],[25.055,121.500],[25.030,121.490],[25.000,121.470]],[[25.084,121.584],[25.082,121.555],[25.094,121.522],[25.098,121.492],[25.100,121.472]]],riv=[],rivIdx=[];
  RIV.forEach(function(ln,n){var pts=ln.map(function(p){return ll(p[0],p[1]);}),w0=n?160:330,base=riv.length/3;
    for(var u=0;u<pts.length;u++){var pa=pts[Math.max(0,u-1)],pb=pts[Math.min(pts.length-1,u+1)],dx=pb[0]-pa[0],dz=pb[1]-pa[1],dl=Math.hypot(dx,dz)||1,nx=-dz/dl,nz=dx/dl,w=w0*(u<2&&!n?2.2:1);
      riv.push(pts[u][0]+nx*w,BY,pts[u][1]+nz*w,pts[u][0]-nx*w,BY,pts[u][1]-nz*w);if(u>0){var b0=base+(u-1)*2;rivIdx.push(b0,b0+1,b0+2,b0+1,b0+3,b0+2);}}});
  var rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(riv,3));rg.setIndex(rivIdx);
  var rivM=ofm(THREE.MeshBasicMaterial,{color:0x7fa1b8,toneMapped:false,side:THREE.DoubleSide}),rivMesh=new THREE.Mesh(rg,rivM);rivMesh.renderOrder=-9.58;rivMesh.frustumCulled=false;CITY.add(rivMesh);
  // 關渡平原：暗的平原（比地面更暗、幾乎沒有建築，只有少量燈）
  var GD=ll(25.118,121.468),plM=ofm(THREE.MeshBasicMaterial,{color:0x6f8a78,toneMapped:false}),pl=new THREE.Mesh(new THREE.CircleGeometry(3300,24),plM);pl.rotation.x=-Math.PI/2;pl.scale.set(1,1,.8);pl.position.set(GD[0],BY-1,GD[1]);pl.renderOrder=-9.57;pl.frustumCulled=false;CITY.add(pl);
  // 建築方塊（白天可見、夜晚變暗）；燈海：三層亮點
  var cbM=ofm(THREE.MeshLambertMaterial,{color:0xffffff}),BB=[],OX0=CEN[0]+300,OZ0=CEN[1]-700;
  function inHF(x,z){return x>HF.x0&&x<HF.x0+(HF.nx-1)*HF.G&&z>HF.z0&&z<HF.z0+(HF.nz-1)*HF.G;}
  function urban(x,z){   // 市區範圍（真實：北自士林北投、南至新店永和、西至板橋三重、東至南港內湖）：回傳 0～1 密度
    var dx=(x-CEN[0])/9500,dz=(z-CEN[1])/11500,d=Math.sqrt(dx*dx+dz*dz);if(d>1)return 0;
    if(Math.hypot(x-GD[0],(z-GD[1])*1.2)<3000)return .08;   // 關渡平原
    if(inHF(x,z))return 0;   // 地形範圍內的不放（會被地形擋住）
    return Math.pow(1-d,.6)*(.55+.45*Math.exp(-d*d*2));}
  for(k=0;k<14000&&BB.length<1100;k++){var bx3=OX0+(rr()-.5)*21000,bz3=OZ0+(rr()-.5)*24000,den=urban(bx3,bz3);if(rr()>den)continue;
    var d101=Math.hypot(bx3-T101[0],bz3-T101[1]);if(d101<200)continue;var core=Math.exp(-Math.pow(Math.hypot(bx3-T101[0]+1500,bz3-T101[1]+3200)/2600,2)),hb2=14+Math.pow(rr(),2)*48+core*rr()*130,wb=30+rr()*46;
    BB.push([bx3,bz3,wb,hb2,wb*(.6+rr()*.7),k]);}
  BB.sort(function(p,r){return Math.hypot(r[0]-EX,r[1]-EZ)-Math.hypot(p[0]-EX,p[1]-EZ);});
  var cB=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),cbM,BB.length);cB.renderOrder=-9.3;cB.frustumCulled=false;
  var haze=new THREE.Color(),bcol=new THREE.Color();
  BB.forEach(function(b,n){dummy.position.set(b[0],BY+b[3]/2,b[1]);dummy.rotation.set(0,hash(b[5])*.5,0);dummy.scale.set(b[2],b[3],b[4]);dummy.updateMatrix();cB.setMatrixAt(n,dummy.matrix);
    bcol.setHex([0xb8bcc0,0xc9c3b4,0x9aa3ab,0xd8d4cc,0x8e979e][b[5]%5]);bcol.lerp(haze.setHex(0xc4d4e0),.35);bcol.convertSRGBToLinear();cB.setColorAt(n,bcol);});
  CITY.add(cB);var cBn=BB.length;
  // 101（原創造型：基座＋下段收窄＋八節外擴＋塔頂＋天線）
  var tg=new THREE.Group();tg.position.set(T101[0],BY,T101[1]);CITY.add(tg);
  function fr(r0,r1,h,y){var g=new THREE.CylinderGeometry(r1,r0,h,4,1);g.rotateY(Math.PI/4);g.translate(0,y+h/2,0);return [g,null];}
  var TW=[[new THREE.BoxGeometry(110,24,80).translate(0,12,0),null],fr(36,27,98,24)];
  for(k=0;k<8;k++)TW.push(fr(24,31,33,122+k*33));
  TW.push(fr(24,17,26,386));TW.push(fr(10,8,14,412));TW.push([new THREE.CylinderGeometry(1.2,3,82,6).translate(0,467,0),null]);
  var twM=ofm(THREE.MeshLambertMaterial,{color:C(0x5f8e8c)}),tw=new THREE.Mesh(mergeG(TW),twM);tw.renderOrder=-9.2;tg.add(tw);tg.scale.set(2,.5,2);
  var acM=ofm(THREE.MeshBasicMaterial,{color:new THREE.Color(2.2,3.2,3.6)}),AC2=[];
  for(k=0;k<8;k++){var rg2=new THREE.CylinderGeometry(31.6,31.6,1.6,4,1,true);rg2.rotateY(Math.PI/4);rg2.translate(0,122+k*33+32,0);AC2.push([rg2,null]);}
  AC2.push([new THREE.SphereGeometry(4,8,6).translate(0,508,0),null]);var acc=new THREE.Mesh(mergeG(AC2),acM);acc.renderOrder=-9.15;tg.add(acc);
  // 城市燈光（夜晚）：一般街燈＋大馬路燈線＋高樓頂燈；關渡平原只有稀疏燈、河面有幾點反光
  var cl=[[],[],[]],NCL=3*3000;
  for(k=0;k<30000&&cl[0].length+cl[1].length+cl[2].length<NCL*3;k++){var lx=OX0+(rr()-.5)*21000,lz=OZ0+(rr()-.5)*24000,dn=urban(lx,lz);if(rr()>dn*(dn<.1?.5:1))continue;
    cl[k%5===0?2:(k%2?0:1)].push(lx,BY+1+Math.pow(rr(),3)*110,lz);}
  var STR=[[[25.130,121.513],[25.010,121.545]],[[25.120,121.540],[25.045,121.500]],[[25.082,121.440],[25.060,121.600]],[[25.100,121.490],[25.040,121.500]],[[25.050,121.470],[25.050,121.610]],[[25.120,121.510],[24.990,121.520]],[[25.090,121.530],[25.085,121.600]]];
  STR.forEach(function(ln2,n){var A=ll(ln2[0][0],ln2[0][1]),Bq=ll(ln2[1][0],ln2[1][1]);for(var q=0;q<=220;q++){var u=q/220;if(z0ok(A[0]+(Bq[0]-A[0])*u,A[1]+(Bq[1]-A[1])*u))cl[n%2].push(A[0]+(Bq[0]-A[0])*u+(hash(q+n*99)-.5)*60,BY+3,A[1]+(Bq[1]-A[1])*u+(hash(q*3+n)-.5)*60);}});
  function z0ok(x,z){return !inHF(x,z);}
  var LP=[[cl[0],40,0xffc27a],[cl[1],32,0xffe3b0],[cl[2],36,0xbcd6ff]].map(function(v,n){var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(v[0]),3));
    var p=new THREE.Points(g,new THREE.PointsMaterial({map:glowTex,size:v[1],color:v[2],transparent:false,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,fog:false,sizeAttenuation:true}));p.renderOrder=-9.0+n*.001;p.frustumCulled=false;p.userData.sz=v[1];p.userData.n=v[0].length/3;CITY.add(p);return p;});
  var gdL=[];for(k=0;k<90;k++){var ga=rr()*6.283,gr=Math.sqrt(rr())*2800;gdL.push(GD[0]+Math.cos(ga)*gr,BY+2,GD[1]+Math.sin(ga)*gr*.8);}   // 關渡平原稀疏燈
  var rvL=[];RIV[0].forEach(function(p,n){if(n<2)return;var A=ll(p[0],p[1]);for(var q=0;q<4;q++)rvL.push(A[0]+(rr()-.5)*300,BY+1,A[1]+(rr()-.5)*300);});
  var gdP=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(gdL.concat(rvL),3)),new THREE.PointsMaterial({map:glowTex,size:26,color:0xffd8a0,transparent:false,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,fog:false,sizeAttenuation:true}));gdP.renderOrder=-9.0;gdP.frustumCulled=false;gdP.userData.sz=26;CITY.add(gdP);LP.push(gdP);
  var CR=[CEN[0]-10000,CEN[1]-12000,CEN[0]+10000,CEN[1]+12000],CF=1;
  function cityFrame(){var p=cam.position,dm=0;[[CR[0],CR[1]],[CR[2],CR[1]],[CR[0],CR[3]],[CR[2],CR[3]]].forEach(function(qq){dm=Math.max(dm,Math.hypot(qq[0]-p.x,qq[1]-p.z));});
    var f=Math.min(1,5200/dm);CF=f;CITY.scale.set(f,f*VEX,f);CITY.position.set(p.x*(1-f),p.y*(1-f*VEX),p.z*(1-f));CITY.updateMatrixWorld(true);
    for(var n=0;n<LP.length;n++)LP[n].material.size=LP[n].userData.sz*f;}
  FRM.push(cityFrame);
  SKYF.push(function(n){var K=n?SKYC.n:SKYC.d,hor=K.hor;
    setC(flM.color,n?0x0b1424:0x8a979a);setC(rivM.color,n?0x16263e:0x7fa1b8);setC(plM.color,n?0x05090d:0x8a9a92);setC(cbM.color,n?0x1a1e26:0xffffff);setC(twM.color,n?0x1c2a30:0x5f8e8c);
    mtMs.forEach(function(m,ix){var hz=m[1];setC(m[0].color,n?0x0b1426:0x86a8c4);if(!n&&hz>0)m[0].color.lerp(new THREE.Color(0xc4d4e0).convertSRGBToLinear(),hz*.5);});
    LP.forEach(function(p){p.visible=n;});acc.visible=n;});
  QF.push(function(q2){var lo=q2==='low',hi=q2==='high';cB.count=hi?cBn:Math.floor(cBn*(lo?.4:.7));LP.forEach(function(p,n){var tot=p.userData.n;if(tot)p.geometry.setDrawRange(0,hi?tot:Math.floor(tot*(lo?.4:.7)));});});
  var CEN0=ll(25.06,121.52),edx=CEN0[0]-EX,edz=CEN0[1]-EZ,edl=Math.hypot(edx,edz),ENDXV=edx/edl,ENDZV=edz/edl;   // 夜空橘色光暈／霧的方向＝終點看出去的台北盆地
  // ================= 2. 硫磺谷／龍鳳谷（光禿黃白山谷＋噴氣孔白煙）、地熱谷（綠色溫泉池＋白煙） =================
  // 真實：龍鳳谷在路北（右）約 140 m、硫磺谷在路北約 210 m、地熱谷在路南（左）約 400 m（為了看得到，離路距離縮短）
  function mkSign(text,bg,w,h,fs){var tex=cvs(256,Math.round(256*h/w),function(g,W,Hh){g.fillStyle=bg;g.fillRect(0,0,W,Hh);g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(5,5,W-10,Hh-10);g.fillStyle='#fff';g.font='bold '+(fs||48)+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,W/2,Hh/2+2);});
    var m=new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide});SIGNM2.push(m);return m;}
  var SIGNM2=[];
  function board(text,x,z,w,h,bg,up){var j=nearIdx(x,z,80);if(j<0)return;var gy=surfY(x,z),dx=PX[j]-x,dz=PZ[j]-z,ry=Math.atan2(dx,dz),cy=gy+(up||2.4)+h/2;
    var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mkSign(text,bg,w,h));m.position.set(x,cy,z);m.rotation.y=ry;G.add(m);
    var pm=new THREE.Mesh(new THREE.BoxGeometry(.18,cy-gy+.4,.18),new THREE.MeshLambertMaterial({color:C(0x777777)}));var ox=Math.cos(ry)*w*.38,oz=-Math.sin(ry)*w*.38;
    [-1,1].forEach(function(sg){var p2=pm.clone();p2.position.set(x+ox*sg,gy-.2+(cy-gy+.4)/2,z+oz*sg);G.add(p2);});TRI.n+=48;}
  function steamAt(x,y,z,n,k,ph){for(var u=0;u<n;u++){var sp=new THREE.Sprite(steamMat.clone());sp.userData={x:x,y:y,z:z,ph:u/n+ph,k:k};G.add(sp);STEAM.push(sp);}}
  var VENTS=[[6110,55,1.6,5],[6150,112,2.2,6],[6205,72,1.5,5],[6240,140,2.4,6],
    [6905,62,1.8,6],[6945,122,2.6,7],[6990,48,1.5,5],[7012,172,3.2,8],[7052,96,2.2,6],[7092,150,2.8,7],[7122,70,1.6,5],[7042,222,3.4,8],[6962,205,3.0,7]];
  var VW=VENTS.map(function(v,n){var p=at(v[0],v[1]);var y=surfY(p.x,p.z);steamAt(p.x,y+.4,p.z,v[3],v[2]*1.4,n*.137);return [p.x,p.z];});
  var BARE=[{s:7020,lat:140,rs:200,rl:140},{s:6175,lat:92,rs:120,rl:85}];
  BARE.forEach(function(Bz){clearZone(Bz.s,Bz.lat,Bz.rs*.9,Bz.rl*.9);
    var g=drape(Bz.s,Bz.lat,Bz.rs,Bz.rl,7,.35,function(s2,lt,nrm,pw,o){var n1=vnoise(pw.x/34,pw.z/34,81),n2=vnoise(pw.x/9,pw.z/9,82),n3=vnoise(pw.x/3.2,pw.z/3.2,83);
      var edge=1-smoothstep(.6,1.0,nrm+(n1-.5)*.4);var yl=smoothstep(.42,.72,n1),wh=smoothstep(.45,.8,n2),dk=smoothstep(.55,.2,n2)*.5;
      var r2=.52+.26*yl,g2=.47+.2*yl,b2=.36-.1*yl;r2=r2+(.92-r2)*wh*.55;g2=g2+(.9-g2)*wh*.55;b2=b2+(.8-b2)*wh*.55;r2*=1-dk*.45;g2*=1-dk*.45;b2*=1-dk*.4;
      var vd=1e9;for(var q2=0;q2<VW.length;q2++){var d2=Math.hypot(pw.x-VW[q2][0],pw.z-VW[q2][1]);if(d2<vd)vd=d2;}var cr=1-smoothstep(3,13,vd);   // 噴氣孔周圍的硫磺結晶（鮮黃）＋白色
      r2+=(.86-r2)*cr;g2+=(.76-g2)*cr;b2+=(.18-b2)*cr*.9;
      var sh=.94+.12*n3;o.r=lin(Math.min(1,r2*sh)*.92);o.g=lin(Math.min(1,g2*sh)*.92);o.b=lin(Math.min(1,b2*sh)*.92);o.a=Math.min(.97,edge*1.15);},12);
    addMesh(g,drM,false);});
  // 噴氣孔旁的碎石（黃灰色低面數石塊）
  var rockG=new THREE.IcosahedronGeometry(1,0);rockG.scale(1,.62,.85);var rockMt=new THREE.MeshLambertMaterial({color:0xffffff}),rockI=new THREE.InstancedMesh(rockG,rockMt,120);rockI.count=0;rockI.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(120*3),3);
  BARE.forEach(function(Bz,bn){for(k=0;k<70&&rockI.count<120;k++){var s2=Bz.s+(rr()-.5)*Bz.rs*1.5,lt=Bz.lat+(rr()-.5)*Bz.rl*1.5;if(lt<14)continue;var p=at(s2,lt),j=p.i;if(Math.hypot((s2-Bz.s)/Bz.rs,(lt-Bz.lat)/Bz.rl)>.85)continue;
    var sz=.5+rr()*1.6;dummy.position.set(p.x,surfY(p.x,p.z)+sz*.15,p.z);dummy.rotation.set(rr()*.6,rr()*6.28,rr()*.6);dummy.scale.set(sz*(1+rr()*.5),sz,sz*(1+rr()*.4));dummy.updateMatrix();rockI.setMatrixAt(rockI.count,dummy.matrix);
    var cv=.45+rr()*.3;tmpC.setRGB(lin(cv*.95),lin(cv*.9),lin(cv*.7));rockI.setColorAt(rockI.count++,tmpC);}});
  var rockN=rockI.count;rockI.instanceMatrix.needsUpdate=true;rockI.instanceColor.needsUpdate=true;rockI.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(EX*.8,0,EZ*.8),9000);rockI.frustumCulled=false;rockI.receiveShadow=true;G.add(rockI);TRI.n+=rockI.count*20;
  // 地熱谷：圓形石砌平台＋綠色溫泉池＋圍欄＋大量白煙（真實在硫磺谷南邊、路南約 400 m 的谷底）
  (function(){var p=at(7075,-74),pr=11,g2=gmm(p.x,p.z,pr*2,pr*2,0),top=g2[1]+.5,lo=g2[0];CLEAR.push({x:p.x,z:p.z,r:pr+9});
    var K=KIT;K.cyl(p.x,lo-1.2,p.z,pr,top-lo+1.2,16,lc('#8a867c'),5);K.cyl(p.x,top,p.z,pr-.6,.45,16,lc('#a39e92'),5);K.cyl(p.x,top+.45,p.z,pr-3.1,.35,16,lc('#6e6a62'),5);
    for(var u=0;u<16;u++){var an=u/16*6.283;K.box(p.x+Math.cos(an)*(pr-1.1),top+.4,p.z+Math.sin(an)*(pr-1.1),.2,1.1,.2,0,lc('#6b4a2f'),0,null,5,top);}
    var pm=new THREE.MeshBasicMaterial({color:0x2ccf98,toneMapped:false}),pc=new THREE.Mesh(new THREE.CircleGeometry(pr-3.5,20),pm);pc.rotation.x=-Math.PI/2;pc.position.set(p.x,top+.82,p.z);G.add(pc);TRI.n+=20;
    SKYF.push(function(n){setC(pm.color,n?0x0b6a52:0x35d8a0);});
    steamAt(p.x,top+1,p.z,8,3.4,.05);steamAt(p.x+4,top+1,p.z-3,6,2.2,.4);steamAt(p.x-5,top+1,p.z+3,6,2.6,.7);
    var q5=at(7075,-34);board('地熱谷',q5.x,q5.z,5.2,1.9,'#1b6b3a',1.6);
    POOL={x:p.x,z:p.z,top:top};})();
  var POOL=null;
  // 路邊白煙偶爾飄過路面附近（低、很淡，離鏡頭近就淡出，不擋視線）
  var WISP=[];[[6140,-1,70],[6215,1,60],[6930,-1,80],[6985,1,90],[7060,1,100],[7100,-1,70]].forEach(function(w,n){var sp=new THREE.Sprite(steamMat.clone());sp.visible=false;G.add(sp);WISP.push({sp:sp,i:Math.round(w[0]/DS),from:w[1]>0?w[2]:-30,to:w[1]>0?-14:w[2],ph:n*.37});});
  FRM.push(function(){var tm=performance.now()/1000,cp=cam.position;
    for(var n=0;n<WISP.length;n++){var w=WISP[n],ph=(tm/22+w.ph)%1,lt=w.from+(w.to-w.from)*ph;P(w.i,lt,0,q3);var sp=w.sp,y=PY[w.i]+4.2+ph*2.5,dd=Math.hypot(q3.x-cp.x,q3.z-cp.z),sc=10+ph*7;sp.position.set(q3.x,y,q3.z);sp.scale.set(sc,sc*.6,1);
      var fa=Math.min(1,Math.max(0,(dd-18)/30));sp.material.opacity=.17*Math.sin(ph*Math.PI)*fa;sp.visible=!sp.userData.off&&dd<500&&fa>0;}
    for(n=0;n<STEAM.length;n++){var st=STEAM[n],u=st.userData,dx=u.x-cp.x,dz=u.z-cp.z;st.visible=!u.off&&((u.k||1)>=3||dx*dx+dz*dz<900*900);}});
  SKYF.push(function(n){STEAM.forEach(function(sp){setC(sp.material.color,n?0x66708a:0xffffff);});WISP.forEach(function(w){setC(w.sp.material.color,n?0x66708a:0xffffff);});SIGNM2.forEach(function(m){m.color.setScalar(n?.62:1);});rockMt.color.setScalar(n?.35:1);});
  QF.push(function(q2){var lo=q2==='low';STEAM.forEach(function(sp,n){sp.userData.off=lo&&n%2===1;});WISP.forEach(function(w,n){w.sp.userData.off=lo&&n%2;});rockI.count=lo?Math.min(rockN,50):rockN;});
  yield .6;

  // ---------- 找地點：沿著 lat 往外推，直到離路夠遠、坡度夠緩、沒跟別的建物重疊 ----------
  function spot(s0,side,lat0,w,d,o){o=o||{};var sl=o.slope||5,mg=o.margin||9;
    for(var t=0;t<(o.tries||8);t++){var lat=side*(lat0+t*(o.stepOut||3.5)),dss=(t%2?1:-1)*Math.ceil(t/2)*(o.stepAlong||4),p=at(s0+dss,lat),rot=p.rot+(o.rotAdd||0);
      if(occ(p.x,p.z,w+3,d+3,rot))continue;var cs=Math.cos(rot),sn=Math.sin(rot),ok=true;
      [[-1,-1],[1,-1],[-1,1],[1,1],[0,-1],[0,1],[-1,0],[1,0]].forEach(function(q){if(distRoad(p.x+q[0]*w/2*cs-q[1]*d/2*sn,p.z+q[0]*w/2*sn+q[1]*d/2*cs,mg+6)<mg)ok=false;});if(!ok)continue;
      var g2=gmm(p.x,p.z,w,d,rot);if(g2[1]-g2[0]>sl)continue;if(o.ground!==undefined&&Math.abs(g2[1]-PY[p.i])>o.ground)continue;
      occSet(p.x,p.z,w+3,d+3,rot);CLEAR.push({x:p.x,z:p.z,r:Math.hypot(w,d)/2+3});return {x:p.x,z:p.z,rot:rot,lo:g2[0],hi:g2[1],i:p.i,lat:lat};}
    return null;}
  function found(Kx,B,col){if(B.lo<B.hi-.15)Kx.box(B.x,B.lo-.7,B.z,B.w,B.hi-B.lo+.8,B.d,B.rot,lc(col||'#8d8b86'),0,null,5,B.hi,true);}   // 下坡側露出的基礎
  var WALLS=['#e6dcc6','#d8cdb4','#cfc3a6','#efe6d6','#dcd2bc'],ROOFS=['#4a4f58','#3d4a52','#58504a','#43505a'],TIN=['#7f9aa8','#6d8f84','#a9a9a4','#8e9aa4','#9c6a52'];
  var LANT=[];   // 紅燈籠位置（含高度）
  // ================= 3. 北投溫泉街（終點前後）：溫泉旅館、紅燈籠、北投溫泉博物館、新北投站 =================
  function ryokan(B,wc,rc){var K=KT,h1=3.4;found(K,B);K.box(B.x,B.hi,B.z,B.w,h1,B.d,B.rot,lc(wc),3,lc('#8b7d66'),5,B.hi);
    K.hip(B.x,B.hi+h1,B.z,B.w,B.d,.9,B.rot,lc(rc),7,1.5);   // 一樓下屋簷
    K.box(B.x,B.hi+h1+.55,B.z,B.w*.86,3.1,B.d*.82,B.rot,lc(wc),3,lc('#8b7d66'),5,B.hi+h1+.55);
    K.hip(B.x,B.hi+h1+.55+3.1,B.z,B.w*.86,B.d*.82,2.5,B.rot,lc(rc),7,1.3);
    var cs=Math.cos(B.rot),sn=Math.sin(B.rot);K.box(B.x+B.w*.2*cs,B.hi+h1+3.65+2.5,B.z+B.w*.2*sn,1.2,1.6,1.2,B.rot,lc('#6f6a62'),0,null,5,B.hi);   // 煙囪
    ALL_B++;}
  function modern(B,fl,wc){var K=KT,hh=fl*3.1;found(K,B);K.box(B.x,B.hi,B.z,B.w,hh,B.d,B.rot,lc(wc),1,lc('#8f8c86'),5,B.hi);K.box(B.x,B.hi+hh,B.z,B.w+.1,.9,B.d+.1,B.rot,lc(wc),0,lc('#77756f'),5,B.hi+hh);
    K.box(B.x,B.hi+hh+.9,B.z,B.w*.45,2.4,B.d*.5,B.rot,lc('#a3a9ab'),0,lc('#8c9294'),5,B.hi+hh+.9);ALL_B++;}
  var ALL_B=0,HOT=[];
  // 道路兩側旅館（里程、側、離路距離、型式）
  [[7872,-1,15,'r'],[7872,1,15,'m'],[7910,1,15,'r'],[7948,-1,15,'m'],[7952,1,16,'r'],[7990,-1,15,'r'],[7994,1,16,'m'],[8026,1,15,'r'],[8062,-1,14,'m'],[8104,-1,15,'r'],[8140,-1,16,'r'],[8150,1,15,'m'],[7835,-1,16,'r'],[7835,1,16,'r']].forEach(function(h,n){
    var w=h[3]==='r'?17+rr()*6:15+rr()*5,d=h[3]==='r'?11+rr()*3:11+rr()*3,B=spot(h[0],h[1],h[2]+d/2,w,d,{slope:6});if(!B)return;B.w=w;B.d=d;
    if(h[3]==='r')ryokan(B,WALLS[n%WALLS.length],ROOFS[n%ROOFS.length]);else modern(B,3+n%3,WALLS[(n+2)%WALLS.length]);HOT.push(B);});
  // 北投溫泉博物館（紅磚一樓＋木造二樓、石板瓦斜屋頂、門廊）：真實在路南約 300 m，這裡拉近到路旁
  var MUS=null;(function(){var w=22,d=13,B=spot(8038,-1,22+d/2,w,d,{slope:8,tries:12,stepOut:3});if(!B){B=spot(8010,-1,20+d/2,w,d,{slope:9,tries:14,stepOut:3});}if(!B)return;B.w=w;B.d=d;MUS=B;var K=KT,cs=Math.cos(B.rot),sn=Math.sin(B.rot);
    found(K,B,'#7d776d');K.box(B.x,B.hi,B.z,w,3.7,d,B.rot,lc('#9b4636'),8,lc('#7a3a2e'),5,B.hi);
    K.box(B.x,B.hi+3.7,B.z,w+.3,.3,d+.3,B.rot,lc('#d8d2c4'),0,null,5,B.hi);
    K.box(B.x,B.hi+4.0,B.z,w,3.2,d,B.rot,lc('#7b5638'),3,lc('#6a4a30'),5,B.hi+4.0);   // 二樓木造（深褐板牆）
    K.gable(B.x,B.hi+7.2,B.z,w,d,3.4,B.rot,lc('#3f4b52'),7,1.0);
    var dirx=-sn,dirz=cs;   // 本地 +z（右手側）
    // 路在建物右側（我們放在路左邊，朝右看路）→ 正面在 +z 面
    var px=B.x+dirx*(d/2+2.4),pz=B.z+dirz*(d/2+2.4);
    K.box(px,B.hi,pz,7,3.4,4.6,B.rot,lc('#a24c3a'),8,lc('#7a3a2e'),5,B.hi);K.gable(px,B.hi+3.4,pz,7,4.6,2.0,B.rot+Math.PI/2,lc('#3f4b52'),7,.7);
    for(var u=-1;u<=1;u+=2)K.cyl(px+cs*u*2.6+dirx*2.6,B.hi,pz+sn*u*2.6+dirz*2.6,.35,3.2,8,lc('#e8e2d4'),5);
    // 側邊大浴池（拱窗大窗的矮棟）
    K.box(B.x-cs*(w/2+4),B.hi,B.z-sn*(w/2+4),8,4.6,d-2,B.rot,lc('#b9a98f'),4,lc('#8a8478'),5,B.hi);K.hip(B.x-cs*(w/2+4),B.hi+4.6,B.z-sn*(w/2+4),8,d-2,1.8,B.rot,lc('#3f4b52'),7,.8);
    CLEAR.push({x:B.x,z:B.z,r:22});board('北投溫泉博物館',B.x+dirx*(d/2+10),B.z+dirz*(d/2+10),6.4,1.6,'#6b3a2a',1.2);})();
  // 捷運新北投站：路右側的高架小站（橋墩＋橋面＋木色站房＋雙坡屋頂＋月台雨棚），真實在終點附近路北約 100 m
  var STN=null;(function(){var p0=at(8112,1),len=48,B=null;for(var t=0;t<10&&!B;t++){var lat=36+t*4,p=at(8112-t*3,lat);if(distRoad(p.x,p.z,70)<12)continue;var g2=gmm(p.x,p.z,len,7,p.rot);if(g2[1]-g2[0]>12)continue;B={x:p.x,z:p.z,rot:p.rot,lo:g2[0],hi:g2[1],i:p.i};}
    if(!B)return;STN=B;var K=KT,cs=Math.cos(B.rot),sn=Math.sin(B.rot),deck=Math.max(B.hi+5.2,B.hi+(B.hi-B.lo)),y=deck;
    for(var u=-len/2+3;u<=len/2-2;u+=8){K.box(B.x+cs*u,B.lo-.8,B.z+sn*u,1.4,y-B.lo+.8,1.4,B.rot,lc('#9a9890'),0,null,5,B.lo,true);}   // 橋墩
    K.box(B.x,y,B.z,len,1.1,5.4,B.rot,lc('#a8a69e'),0,lc('#b5b3ab'),5,y);   // 橋面（高架）
    K.box(B.x,y+1.1,B.z,len,.18,.18,B.rot,lc('#5a5a58'),0,null,5,y);   // 軌道
    var sx=B.x-cs*6,sz=B.z-sn*6;K.box(sx,y+1.1,sz,17,3.5,4.6,B.rot,lc('#c9ad84'),3,lc('#8a6a4a'),5,y+1.1);K.gable(sx,y+4.6,sz,17,4.6,2.2,B.rot,lc('#8a3f2e'),7,1.3);
    K.box(B.x+cs*9,y+4.1,B.z+sn*9,22,.22,3.4,B.rot,lc('#5f6e74'),0,lc('#5f6e74'),5,y+4.1);   // 月台雨棚
    for(u=-2;u<=3;u++)K.box(B.x+cs*(u*4.4+9),y+1.1,B.z+sn*(u*4.4+9),.18,3.0,.18,B.rot,lc('#5f5f5c'),0,null,5,y);
    K.box(B.x+cs*(len/2-1),y+1.1,B.z+sn*(len/2-1),.3,1.1,5.2,B.rot,lc('#6a6a68'),0,null,5,y);   // 車擋
    CLEAR.push({x:B.x,z:B.z,r:len/2+8});
    var sg=new THREE.Mesh(new THREE.PlaneGeometry(6.2,1.5),mkSign('新北投站','#1d5aa8',6.2,1.5,44));var jd=nearIdx(sx,sz,200),ddx=PX[jd]-sx,ddz=PZ[jd]-sz,rry=Math.atan2(ddx,ddz);
    sg.position.set(sx+Math.sin(rry)*2.5,y+3.0,sz+Math.cos(rry)*2.5);sg.rotation.y=rry;G.add(sg);TRI.n+=2;
    // 站前路邊小牌
    board('捷運新北投站',B.x-cs*10+sn*13,B.z-sn*10-cs*13,5.6,1.4,'#1d5aa8',1.4);})();
  // 紅燈籠一排（路兩側，吊在短柱臂上，離路中心 7.4 m 以外）
  (function(){var LA=[];for(var sx=7852;sx<=8128;sx+=11)[-1,1].forEach(function(sg,n){var p=at(sx+(n?5:0),sg*7.9),ia=p.i,pn=at(sx+(n?5:0),sg*7.35);if(Math.abs(sx-FIN)<14)return;var gy=Math.max(PY[ia],surfY(p.x,p.z))-.0;
      KT.box(p.x,gy-.3,p.z,.14,4.6,.14,0,lc('#4a3a2a'),0,null,5,gy,true);KT.box((p.x+pn.x)/2,gy+4.0,(p.z+pn.z)/2,Math.abs(pn.x-p.x)+.14,.12,Math.abs(pn.z-p.z)+.14,0,lc('#4a3a2a'),0,null,5,gy,true);
      LA.push([pn.x,PY[ia]+3.55,pn.z]);});
    LANT.push.apply(LANT,LA);})();
  // 旅館屋簷下的燈籠（每家 6 顆，沿面路側屋簷）
  HOT.forEach(function(B,n){if(!B.w||n%2)return;var cs=Math.cos(B.rot),sn=Math.sin(B.rot),sd=B.lat<0?1:-1;for(var u=-2;u<=2;u++)LANT.push([B.x+cs*u*3.3+(-sn)*sd*(B.d/2+.7),B.hi+3.2,B.z+sn*u*3.3+cs*sd*(B.d/2+.7)]);});
  var lanM=new THREE.MeshBasicMaterial({color:0xb3261e,toneMapped:false}),lanG=new THREE.IcosahedronGeometry(.19,1);lanG.scale(1,1.35,1);var lanI=new THREE.InstancedMesh(lanG,lanM,Math.max(1,LANT.length));
  LANT.forEach(function(l,n){dummy.position.set(l[0],l[1],l[2]);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);dummy.updateMatrix();lanI.setMatrixAt(n,dummy.matrix);});lanI.count=LANT.length;lanI.instanceMatrix.needsUpdate=true;lanI.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(EX,PY[N-1],EZ),400);lanI.frustumCulled=true;G.add(lanI);TRI.n+=LANT.length*80;
  var lanPts=[];LANT.forEach(function(l){lanPts.push(l[0],l[1],l[2]);});var lanGlow=points(lanPts,2.6,0xff5a22,false,G);lanGlow.visible=false;SKYF.push(function(n){lanGlow.visible=!!n;});   // v15c.1：燈籠光暈只有夜晚（白天變成大紅點）
  SKYF.push(function(n){lanM.color.setRGB(n?2.4:.42,n?.26:.05,n?.08:.04);lanGlow.visible=n;});
  QF.push(function(q2){lanI.count=q2==='low'?Math.floor(LANT.length*.6):LANT.length;});
  // 溫泉街夜晚暖色窗光點（每棟 2～3 個大光點，遠處看得到）
  var winPts=[];HOT.forEach(function(B,n){if(!B.w)return;for(var u=0;u<3;u++){var cs=Math.cos(B.rot),sn=Math.sin(B.rot),sd=B.lat<0?1:-1;winPts.push(B.x+cs*(u-1)*5+(-sn)*sd*B.d*.4,B.hi+2+u%2*3.6,B.z+sn*(u-1)*5+cs*sd*B.d*.4);}});
  var winGlow=points(winPts,5,0xffb060,false,G);SKYF.push(function(n){winGlow.visible=n;});
  yield .75;

  // ================= 4. 竹子湖：海芋田（梯田狀小田＋白色小花）、農舍、觀景台、陽明書屋 =================
  // 白色海芋（InstancedMesh）：4 片綠葉＋1 朵白色佛焰苞
  var lilyG=(function(){var P2=[],C2=[],gC=[.16,.5,.18],gC2=[.3,.62,.22],wC=[1,.98,.92],yC=[.95,.8,.2];function tri(a,b,c,col){[a,b,c].forEach(function(v){P2.push(v[0],v[1],v[2]);C2.push(col[0],col[1],col[2]);});}
    for(var u=0;u<4;u++){var an=u*1.57+.4,cx2=Math.cos(an),sz=Math.sin(an);tri([0,.02,0],[cx2*.26-sz*.1,.18,sz*.26+cx2*.1],[cx2*.26+sz*.1,.18,sz*.26-cx2*.1],gC);tri([cx2*.26-sz*.1,.18,sz*.26+cx2*.1],[cx2*.5,.06,sz*.5],[cx2*.26+sz*.1,.18,sz*.26-cx2*.1],gC2);}
    for(u=0;u<5;u++){var a0=u/5*6.2832,a1=(u+1)/5*6.2832;tri([Math.cos(a0)*.1,.5,Math.sin(a0)*.1],[Math.cos(a1)*.1,.5,Math.sin(a1)*.1],[0,.24,0],wC);}
    tri([-.015,.3,0],[.015,.3,0],[0,.46,0],yC);
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P2,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C2,3));g.computeVertexNormals();return g;})();
  var lilyM=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),LILYCAP=2600,lilyI=new THREE.InstancedMesh(lilyG,lilyM,LILYCAP);lilyI.count=0;lilyI.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(LILYCAP*3),3);
  var FARM_FIELDS=[];
  function field(s0,side,lat0,rs,rl,kind){   // kind: 'lily' 海芋田（深綠＋白花）、'veg' 菜田（橫條紋）
    for(var t=0;t<9;t++){var lat=side*(lat0+t*4)+0,dss=(t%2?1:-1)*Math.ceil(t/2)*6,sc=s0+dss,p=at(sc,lat);if(occ(p.x,p.z,rs*2,rl*2,p.rot))continue;
      var ok=true,mn=1e9,mx=-1e9;for(var a2=-1;a2<=1;a2++)for(var b2=-1;b2<=1;b2++){var q=at(sc+a2*rs*.9,lat+b2*rl*.9);if(distRoad(q.x,q.z,20)<10){ok=false;}var yy=surfY(q.x,q.z);mn=Math.min(mn,yy);mx=Math.max(mx,yy);}
      if(!ok||mx-mn>(kind==='lily'?3.4:4.2))continue;
      var g=drape(sc,lat,rs,rl,4,.28,function(s2,lt,nrm,pw,o){var edge=Math.min(1,Math.min(rs-Math.abs(s2-sc),rl-Math.abs(lt-lat))/1.6+0.01),rim=edge<.8;
          if(kind==='lily'){var st=Math.abs(((lt*.62)%1)-.5)<.22,n3=vnoise(pw.x/2.2,pw.z/2.2,91);o.r=lin(rim?.30:.14+.05*n3);o.g=lin(rim?.26:.34+.1*n3+(st?.05:0));o.b=lin(rim?.14:.12);}
          else{var rowv=Math.abs(((s2*.55)%1)-.5)<.28,n3=vnoise(pw.x/3,pw.z/3,92),mix=vnoise(pw.x/40,pw.z/40,93);o.r=lin(rim?.34:(rowv?.2+.1*mix:.36));o.g=lin(rim?.28:(rowv?.46+.15*n3:.3));o.b=lin(rim?.15:(rowv?.16:.18));}
          o.a=edge<=0?0:1;},9,true);
      if(!g)continue;addMesh(g,drM,false);occSet(p.x,p.z,rs*2,rl*2,p.rot);CLEAR.push({s:sc,lat:lat,rs:rs+3,rl:rl+3});FARM_FIELDS.push({s:sc,lat:lat,rs:rs,rl:rl,kind:kind});
      if(kind==='lily'){var nn=Math.round(rs*rl*.9);for(var q2=0;q2<nn&&lilyI.count<LILYCAP;q2++){var fs=sc+(rr()*2-1)*(rs-2),fl2=lat+(rr()*2-1)*(rl-1.8),pp=at(fs,fl2);if(Math.abs(fl2)<10)continue;var sz2=1.3+rr()*.9;
          dummy.position.set(pp.x,surfY(pp.x,pp.z)+.28,pp.z);dummy.rotation.set(0,rr()*6.28,0);dummy.scale.set(sz2,sz2,sz2);dummy.updateMatrix();lilyI.setMatrixAt(lilyI.count,dummy.matrix);var cv=.9+rr()*.2;tmpC.setRGB(cv,cv,cv);lilyI.setColorAt(lilyI.count++,tmpC);}}
      return true;}
    return false;}
  // 起點到 ~700 m：海芋田（右側為主、左側也有幾塊）
  [[40,1,14],[70,1,42],[110,1,14],[150,1,40],[190,1,14],[230,1,42],[270,1,14],[320,1,42],[380,1,14],[430,1,40],[480,1,16],[530,1,44],[600,1,16],[90,-1,18],[200,-1,16],[330,-1,18],[470,-1,16]].forEach(function(f){field(f[0],f[1],f[2]+9,11+rr()*5,8+rr()*3,'lily');});
  var lilyN=lilyI.count;lilyI.instanceMatrix.needsUpdate=true;lilyI.instanceColor.needsUpdate=true;lilyI.geometry.boundingSphere=new THREE.Sphere(at(300,20).x?new THREE.Vector3(at(300,20).x,PY[150],at(300,20).z):new THREE.Vector3(),500);lilyI.frustumCulled=true;lilyI.receiveShadow=true;G.add(lilyI);TRI.n+=lilyN*14;
  QF.push(function(q2){lilyI.count=q2==='low'?Math.floor(lilyN*.4):q2==='mid'?Math.floor(lilyN*.75):lilyN;});
  // 農舍：低矮民宅（白牆／灰牆＋紅瓦或鐵皮屋頂）、鐵皮屋（波浪鐵皮、藍／綠／銀）
  function farmhouse(B,wc,roof,tin){var K=KF,hh=3.0;found(K,B,'#8d8b86');K.box(B.x,B.hi,B.z,B.w,hh,B.d,B.rot,lc(wc),tin?0:1,lc('#8f8c86'),5,B.hi);
    if(tin)K.gable(B.x,B.hi+hh,B.z,B.w,B.d,1.3,B.rot,lc(roof),5,.4);else K.gable(B.x,B.hi+hh,B.z,B.w,B.d,2.0,B.rot,lc(roof),7,.7);ALL_B++;}
  function shed(B,col){var K=KF;found(K,B,'#8d8b86');K.box(B.x,B.hi,B.z,B.w,2.6,B.d,B.rot,lc(col),0,lc(col),5,B.hi);K.gable(B.x,B.hi+2.6,B.z,B.w,B.d,.9,B.rot,lc(col),5,.25);ALL_B++;}
  [[110,1,32],[160,-1,26],[240,1,34],[300,-1,30],[380,1,30],[520,-1,26],[610,1,32],[740,1,24],[860,-1,26],[980,1,22],[1130,-1,22],[1260,1,24],[1420,1,20],[1580,-1,24],[1790,1,22],[1950,-1,22],[2100,1,24],[2280,-1,22],[2440,1,22],[2560,-1,24]].forEach(function(h,n){
    var tin=n%4===1,w=tin?8+rr()*5:9+rr()*3,d=tin?5+rr()*3:6+rr()*2,B=spot(h[0],h[1],h[2],w,d,{slope:4,tries:10,stepOut:4});if(!B)return;B.w=w;B.d=d;
    if(tin)shed(B,TIN[n%TIN.length]);else farmhouse(B,WALLS[n%WALLS.length],n%3?'#9a4a36':'#566069',false);});
  // 竹子湖觀景台（平台＋四柱涼亭＋欄杆）與陽明書屋（日式低矮平房、圍牆）
  (function(){var B=spot(135,1,40,8,6,{slope:7,tries:12,stepOut:4});if(B){B.w=8;B.d=6;var K=KF,cs=Math.cos(B.rot),sn=Math.sin(B.rot),y=B.hi+1.0;found(K,B,'#9a9890');K.box(B.x,y-.2,B.z,B.w,.3,B.d,B.rot,lc('#8a6a48'),0,lc('#a07a52'),5,y);
      for(var u=-1;u<=1;u+=2)for(var v=-1;v<=1;v+=2)K.box(B.x+cs*u*3.3-sn*v*2.4,y,B.z+sn*u*3.3+cs*v*2.4,.28,3.4,.28,B.rot,lc('#6b4a2f'),0,null,5,y);
      K.hip(B.x,y+3.4,B.z,B.w,B.d,1.8,B.rot,lc('#5a4a3a'),7,.9);
      for(u=-4;u<=4;u+=2){K.box(B.x+cs*u,y+.3,B.z-sn*-2.9*0+(cs*2.9),.1,.9,.1,B.rot,lc('#6b4a2f'),0,null,5,y);}
      CLEAR.push({x:B.x,z:B.z,r:12});board('竹子湖觀景台',B.x+(sn)*10,B.z-(cs)*10,6.4,1.6,'#1b6b3a',1.3);}})();
  (function(){var w=18,d=8,B=spot(1724,-1,24,w,d,{slope:6,tries:12,stepOut:3.5});if(!B)return;B.w=w;B.d=d;var K=KF,cs=Math.cos(B.rot),sn=Math.sin(B.rot),dirx=-sn,dirz=cs;found(K,B,'#9a9890');
    K.box(B.x,B.hi,B.z,w,3.2,d,B.rot,lc('#efe9dc'),3,lc('#8b7d66'),5,B.hi);K.hip(B.x,B.hi+3.2,B.z,w,d,2.6,B.rot,lc('#3d4a52'),7,1.4);
    K.box(B.x+dirx*(d/2+1.2),B.hi,B.z+dirz*(d/2+1.2),w*.6,.25,2.4,B.rot,lc('#8a6a48'),0,lc('#a07a52'),5,B.hi);   // 迴廊地板
    for(var u=-3;u<=3;u++)K.box(B.x+cs*u*1.7+dirx*(d/2+2.3),B.hi,B.z+sn*u*1.7+dirz*(d/2+2.3),.22,3.0,.22,B.rot,lc('#6b4a2f'),0,null,5,B.hi);
    K.box(B.x+dirx*(d/2+9),B.z*0+B.hi*0+B.hi*0+B.hi,B.z+dirz*(d/2+9),.1,.1,.1,0,lc('#fff'),0,null,5,B.hi);   // 佔位（讓牌子後面有 kit 點）
    CLEAR.push({x:B.x,z:B.z,r:24});board('陽明書屋',B.x+dirx*(d/2+8),B.z+dirz*(d/2+8),5.2,1.5,'#1b6b3a',1.3);})();
  yield .8;
  // ================= 5. 山形：七星山、大屯山、紗帽山（烏紗帽圓頂）、中正山（近處大型低面數地形，依真實方位；遠離路面的部分才露出） =================
  function mountain(name,la,lo,peak,R,flare){var c=ll(la,lo),j=nearIdx(c[0],c[1],6000);if(j<0)return;var base=hb(c[0],c[1]),h=Math.max(150,peak-base)*1.0,SGm=30,pos=[],col=[],idx=[],U=flare?[0,.16,.32,.48,.62,.74,.84,.93,1,1.3,1.7]:[0,.12,.26,.4,.55,.68,.8,.9,1];
    for(var r=0;r<U.length;r++)for(var sg=0;sg<SGm;sg++){var an=sg/SGm*6.2832,nz=vnoise(Math.cos(an)*2.2+R*.01,Math.sin(an)*2.2,73),u=U[r],ri=u*R*(.9+.24*nz),yp;
      if(flare){yp=u<=1?h*Math.sqrt(Math.max(0,1-u*u*.98))*(.9+.14*vnoise(Math.cos(an)*3,Math.sin(an)*3,74)):h*.08*(1-(u-1)/.7);}   // 圓頂＋帽緣
      else yp=h*Math.pow(1-u,1.45)*(.72+.52*vnoise(Math.cos(an)*3.1+R*.003,Math.sin(an)*3.1,75));
      var x=c[0]+Math.cos(an)*ri,z=c[1]+Math.sin(an)*ri,gh=hb(x,z),jj=nearIdx(x,z,1500),dr=jj<0?1e9:Math.hypot(x-PX[jj],z-PZ[jj]),w=smoothstep(450,1400,dr),y=(1-w)*(gh-45)+w*Math.max(gh-8,base+yp-18);
      if(r===U.length-1)y=Math.min(y,gh-9);pos.push(x,y,z);var hf2=clamp((y-base)/h,0,1),nn=vnoise(x/70,z/70,76);col.push(lin(.13+.22*hf2*hf2+.04*nn),lin(.27+.16*hf2*hf2+.04*nn),lin(.12+.06*hf2*hf2));}
    for(r=0;r<U.length-1;r++)for(sg=0;sg<SGm;sg++){var a0=r*SGm+sg,a1=r*SGm+(sg+1)%SGm,b0=(r+1)*SGm+sg,b1=(r+1)*SGm+(sg+1)%SGm;idx.push(a0,a1,b0,a1,b1,b0);}
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
    var ny=0,na=g.attributes.normal;for(var q2=0;q2<na.count;q2+=7)ny+=na.getY(q2);if(ny<0){var ia=g.index.array;for(var u2=0;u2<ia.length;u2+=3){var tq=ia[u2+1];ia[u2+1]=ia[u2+2];ia[u2+2]=tq;}g.computeVertexNormals();}
    g.computeBoundingSphere();var m=addMesh(g,mtnM,false);m.frustumCulled=true;MTN.push({n:name,x:c[0],z:c[1],peak:peak,h:h});}
  var MTN=[],mtnM=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  mountain('七星山',25.1717,121.5544,1120,2300,false);mountain('大屯山',25.1757,121.5225,1092,2300,false);mountain('紗帽山',25.1497,121.5474,643,620,true);mountain('中正山',25.1497,121.5137,646,1100,false);
  SKYF.push(function(n){mtnM.color.setScalar(n?.55:1);});
  yield .85;
  // ================= 6. 農路段（0～2600 m）：竹林、菜田（路外景物；路面與矮牆不在這裡） =================
  var bamG=(function(){var P2=[],C2=[];function tri(a,b,c,col){[a,b,c].forEach(function(v){P2.push(v[0],v[1],v[2]);C2.push(col[0],col[1],col[2]);});}
    function blob(cx2,cy,cz,rx,ry,col){for(var k3=0;k3<6;k3++){var aa=k3/6*6.2832+cx2*3,ca=Math.cos(aa),sa=Math.sin(aa),tipx=cx2+ca*rx*1.5,tipz=cz+sa*rx*1.5,wx=-sa*.16,wz=ca*.16;tri([cx2+wx,cy,cz+wz],[cx2-wx,cy,cz-wz],[tipx,cy-.55,tipz],col);tri([cx2-wx,cy,cz-wz],[cx2+wx,cy,cz+wz],[tipx,cy-.55,tipz],[col[0]*.8,col[1]*.8,col[2]*.8]);}}
    for(var u=0;u<4;u++){var an=u*2.4,ox=Math.cos(an)*(.3+.2*(u%3)),oz=Math.sin(an)*(.3+.2*(u%3)),hh=7+((u*37)%5)*.9,lean=.4*(u%2?1:-1),w=.055;
      var tx=ox+lean,tz=oz+lean*.4;[[w,0],[0,w],[-w,0],[0,-w]].forEach(function(o,k,arr){var o2=arr[(k+1)%4];tri([ox+o[0],0,oz+o[1]],[tx+o[0],hh,tz+o[1]],[ox+o2[0],0,oz+o2[1]],[.55,.62,.25]);tri([ox+o2[0],0,oz+o2[1]],[tx+o[0],hh,tz+o[1]],[tx+o2[0],hh,tz+o2[1]],[.55,.62,.25]);});
      for(var lf=0;lf<3;lf++){var ly=hh-.4-lf*1.5,ang=u*1.3+lf*2.1,rad=.55+lf*.12;blob(tx+Math.cos(ang)*rad*.5,ly,tz+Math.sin(ang)*rad*.5,.95-lf*.06,.42,[.32+.1*(lf%2),.58,.17]);}}
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P2,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C2,3));g.computeVertexNormals();return g;})();
  var bamM=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),BAMS=[];
  for(var bc=0;bc<3;bc++){var s0=bc*880+60,s1=s0+880+(bc===2?0:20),cap=110,bm=new THREE.InstancedMesh(bamG,bamM,cap);bm.count=0;bm.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3);
    for(k=0;k<1400&&bm.count<cap;k++){var sb=s0+rr()*(s1-s0);if(sb>2650)continue;var sd2=rr()<.5?-1:1,lt=sd2*(10+rr()*26);if(vnoise(sb/85,sd2*2.3,94)<.5)continue;var p=at(sb,lt);if(occ(p.x,p.z,3,3,0)||distRoad(p.x,p.z,18)<9.5||inClear(p.x,p.z,p.i))continue;
      var sc3=.7+rr()*.5;dummy.position.set(p.x,surfY(p.x,p.z)-.1,p.z);dummy.rotation.set(0,rr()*6.28,0);dummy.scale.set(sc3,sc3*(.9+rr()*.3),sc3);dummy.updateMatrix();bm.setMatrixAt(bm.count,dummy.matrix);var cv=.85+rr()*.3;tmpC.setRGB(cv,cv,cv*.95);bm.setColorAt(bm.count++,tmpC);}
    var ctr=at((s0+s1)/2,0);bm.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(ctr.x,PY[Math.round((s0+s1)/2/DS)],ctr.z),520);bm.frustumCulled=true;bm.receiveShadow=true;bm.userData.n0=bm.count;G.add(bm);BAMS.push(bm);TRI.n+=bm.count*176;}
  QF.push(function(q2){BAMS.forEach(function(bm){bm.count=Math.floor(bm.userData.n0*(q2==='low'?.4:q2==='mid'?.75:1));});});
  SKYF.push(function(n){bamM.color.setScalar(n?.5:1);lilyM.color.setScalar(n?.5:1);});
  // 菜田（橫條紋）
  [[760,1,16],[900,-1,16],[1010,1,18],[1180,-1,16],[1340,1,16],[1500,-1,18],[1640,1,16],[1860,-1,16],[2030,1,18],[2190,-1,16],[2350,1,16],[2500,-1,18]].forEach(function(f){field(f[0],f[1],f[2]+8,11+rr()*7,7+rr()*4,'veg');});
  yield .9;

  // ================= 收尾：合併建築網格、清掉裸地／農田／街區裡的樹 =================
  [KIT,KF,KT].forEach(function(Kx,n){var kg=Kx.geo();if(kg){var km=new THREE.Mesh(kg,BM);km.castShadow=n!==0;km.receiveShadow=true;G.add(km);TRI.n+=kg.attributes.position.count/3;}});
  var swept=sweepVeg();
  var LMT={tri:TRI.n,ms:MS_};window.__lmYT=LMT;
  yield .96;MS_.basin=Math.round(performance.now()-T0);

  return {steam:STEAM,ENDX:ENDXV,ENDZ:ENDZV,city:CITY,
    frame:function(){for(var n=0;n<FRM.length;n++)FRM[n]();},
    sky:function(n){for(var q2=0;q2<SKYF.length;q2++)SKYF[q2](n);},
    quality:function(q2){for(var n=0;n<QF.length;n++)QF[n](q2);}};
}
