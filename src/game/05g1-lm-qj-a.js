/* v17e：第五章 0～5000 m 大景點（小幫手 A）：擎天崗草原＋水牛＋木柵欄＋遊客服務站＋嶺頭喦土地公廟＋七星山／竹篙山、
   冷水坑遊客服務站＋牛奶湖（白煙）＋菁山吊橋、菁山路101巷之字彎的柳杉林＋芒草邊坡。
   寫法比照 05d：近景用「里程＋左右＋離路距離」擺、遠景用真實方位（起點對齊）；全部輔助函式／變數都寫在 lmQJa 裡面；自己用 hash()，不動共用亂數。 */
function* lmQJa(G,X){
  var surfY=X.surfY,hb=X.hb,distRoad=X.distRoad,M=X.M,SIDE=X.SIDE,WO=X.WO,L=(N-1)*DS,i,k,q,a,b;
  var sd=0;function rr(){return hash(++sd*2.371+.913);}
  var T0=performance.now(),MS_={};
  var STEAM=[],SKYF=[],QF=[],FRM=[],q3={},q4={},TRI={n:0},INFO={};
  function ll(la,lo){return [(lo-121.574156)*111320*Math.cos(25.167*Math.PI/180),-((la-25.167073)*110574)];}   // 真實經緯度 → 遊戲 x,z（起點對齊，遠景用）
  function at(s,lat,yo){var ii=Math.round(clamp(s,0,L)/DS);P(ii,lat,yo||0,q4);return {x:q4.x,z:q4.z,y:q4.y,rot:TH[ii],i:ii};}
  function colL(h){var c=new THREE.Color(h).convertSRGBToLinear();return [c.r,c.g,c.b];}
  function addMesh(g,mat,cast){if(!g)return null;var m=new THREE.Mesh(g,mat);m.castShadow=!!cast;m.receiveShadow=true;G.add(m);TRI.n+=(g.index?g.index.count:g.attributes.position.count)/3;return m;}
  var KIT=v10cKit(),BM=v10cBldMat(),lc=KIT.lc;   // KIT＝建築群（遊客服務站、牌子、廟、停車場）
  var KB=v10cKit();                              // KB＝木柵欄
  var KG2=v10cKit();                             // KG2＝吊橋（紅色鋼構）

  // ---------- 空間索引（自己的，不用共用的） ----------
  var HSH={},CSZ=40;for(i=0;i<N;i++){var hk=Math.floor(PX[i]/CSZ)+','+Math.floor(PZ[i]/CSZ);(HSH[hk]||(HSH[hk]=[])).push(i);}
  function nearIdx(x,z,rad){var c0=Math.floor(x/CSZ),c1=Math.floor(z/CSZ),rc=Math.ceil((rad||40)/CSZ),bd=1e18,bj=-1;for(var a2=-rc;a2<=rc;a2++)for(var b2=-rc;b2<=rc;b2++){var arr=HSH[(c0+a2)+','+(c1+b2)];if(arr)for(var u=0;u<arr.length;u++){var j=arr[u],dx=x-PX[j],dz=z-PZ[j],d=dx*dx+dz*dz;if(d<bd){bd=d;bj=j;}}}return bj;}
  var OCC={};function occK(x,z){return Math.floor(x/4)+','+Math.floor(z/4);}
  function occSet(x,z,w,d,rot){var c=Math.cos(rot),sn=Math.sin(rot);for(var a2=-w/2;a2<=w/2+2;a2+=2)for(var b2=-d/2;b2<=d/2+2;b2+=2)OCC[occK(x+a2*c-b2*sn,z+a2*sn+b2*c)]=1;}
  function occ(x,z,w,d,rot){var c=Math.cos(rot),sn=Math.sin(rot);for(var a2=-w/2;a2<=w/2+2;a2+=2)for(var b2=-d/2;b2<=d/2+2;b2+=2)if(OCC[occK(x+a2*c-b2*sn,z+a2*sn+b2*c)])return true;return false;}
  function gmm(x,z,w,d,rot){var c=Math.cos(rot),sn=Math.sin(rot),lo=1e9,hi=-1e9;[[-1,-1],[1,-1],[-1,1],[1,1],[0,0],[0,-1],[0,1],[-1,0],[1,0]].forEach(function(p){var Xq=x+p[0]*w/2*c-p[1]*d/2*sn,Zq=z+p[0]*w/2*sn+p[1]*d/2*c,h=surfY(Xq,Zq);lo=Math.min(lo,h);hi=Math.max(hi,h);});return [lo,hi];}
  var CLR=[],BLK=[];function clr(x,z,r){CLR.push({x:x,z:z,r:r});}   // 清樹圓；BLK＝不能貼草色／種芒草／放水牛的圓（建築、停車場、湖、橋）
  function blk(x,z,r){BLK.push({x:x,z:z,r:r});}
  function inBlk(x,z,m){m=m||0;for(var u=0;u<BLK.length;u++){var B=BLK[u];if(Math.hypot(x-B.x,z-B.z)<B.r+m)return true;}return false;}
  // 草原範圍：路線 0～約 700 m 的點（每 6 m 一個）；離這些點多遠＝離草原中心多遠
  var GP=[];for(i=0;i<=360;i+=3)GP.push(PX[i],PZ[i]);
  function grassD(x,z){var m=1e18;for(var u=0;u<GP.length;u+=2){var dx=x-GP[u],dz=z-GP[u+1],d=dx*dx+dz*dz;if(d<m)m=d;}return Math.sqrt(m);}

  // ---------- 貼地色塊（世界格點，不會折疊；離路中心 ≥ 8.8 m 才畫）----------
  var drM=new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  function tintGrid(x0,z0,x1,z1,st,lift,fn,chk){var cols=Math.ceil((x1-x0)/st)+1,rows=Math.ceil((z1-z0)/st)+1,pos=new Float32Array(cols*rows*3),col=new Float32Array(cols*rows*4),ok=new Uint8Array(cols*rows),idx=[],o={r:1,g:1,b:1,a:0};
    for(var r=0;r<rows;r++)for(var c=0;c<cols;c++){var x=x0+c*st,z=z0+r*st,kq=r*cols+c;o.a=0;fn(x,z,o);var good=o.a>.02;ok[kq]=good?1:0;pos[kq*3]=x;pos[kq*3+1]=good?surfY(x,z)+lift:-9999;pos[kq*3+2]=z;col[kq*4]=o.r;col[kq*4+1]=o.g;col[kq*4+2]=o.b;col[kq*4+3]=o.a;}
    var oo={r:1,g:1,b:1,a:0};function triOk(i0,i1,i2){if(!chk)return true;var P0=[pos[i0*3],pos[i0*3+2]],P1=[pos[i1*3],pos[i1*3+2]],P2=[pos[i2*3],pos[i2*3+2]],T=[[P0,P1],[P1,P2],[P2,P0]];   // 粗格子：三角形邊上、重心都不能壓到路面（邊上每 1/4 取樣）
      for(var e=0;e<3;e++)for(var f=1;f<=3;f++){var u=f/4,x=T[e][0][0]+(T[e][1][0]-T[e][0][0])*u,z=T[e][0][1]+(T[e][1][1]-T[e][0][1])*u;oo.a=0;fn(x,z,oo);if(oo.a<=.02)return false;}
      oo.a=0;fn((P0[0]+P1[0]+P2[0])/3,(P0[1]+P1[1]+P2[1])/3,oo);return oo.a>.02;}
    for(r=0;r<rows-1;r++)for(c=0;c<cols-1;c++){var a0=r*cols+c,b0=a0+1,c0=a0+cols,d0=c0+1;if(ok[a0]&&ok[c0]&&ok[b0]&&triOk(a0,c0,b0))idx.push(a0,c0,b0);if(ok[b0]&&ok[c0]&&ok[d0]&&triOk(b0,c0,d0))idx.push(b0,c0,d0);}
    if(!idx.length)return null;var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,4));g.setIndex(idx);g.computeVertexNormals();
    var na=g.attributes.normal,ny=0;for(var q2=0;q2<na.count;q2+=5)ny+=na.getY(q2);if(ny<0){var ia=g.index.array;for(var u=0;u<ia.length;u+=3){var tq=ia[u+1];ia[u+1]=ia[u+2];ia[u+2]=tq;}g.computeVertexNormals();}
    g.computeBoundingSphere();return g;}
  function roadA(x,z){var dr=distRoad(x,z,16);return smoothstep(8.8,13.5,dr);}

  // ---------- 找地點（沿 lat 往外推，直到離路夠遠、坡度夠緩、沒跟別的建物重疊）----------
  function spot(s0,side,lat0,w,d,o){o=o||{};var sl=o.slope||5,mg=o.margin||9;
    for(var t=0;t<(o.tries||8);t++){var lat=side*(lat0+t*(o.stepOut||3.5)),dss=(t%2?1:-1)*Math.ceil(t/2)*(o.stepAlong||4),p=at(s0+dss,lat),rot=p.rot+(o.rotAdd||0);
      if(occ(p.x,p.z,w+3,d+3,rot))continue;var cs=Math.cos(rot),sn=Math.sin(rot),ok=true;
      [[-1,-1],[1,-1],[-1,1],[1,1],[0,-1],[0,1],[-1,0],[1,0]].forEach(function(q){if(distRoad(p.x+q[0]*w/2*cs-q[1]*d/2*sn,p.z+q[0]*w/2*sn+q[1]*d/2*cs,mg+6)<mg)ok=false;});if(!ok)continue;
      var g2=gmm(p.x,p.z,w,d,rot);if(g2[1]-g2[0]>sl)continue;
      occSet(p.x,p.z,w+3,d+3,rot);clr(p.x,p.z,Math.hypot(w,d)/2+(o.clr||8));blk(p.x,p.z,Math.hypot(w,d)/2+3);return {x:p.x,z:p.z,rot:rot,lo:g2[0],hi:g2[1],i:p.i,lat:lat,w:w,d:d};}
    return null;}
  function found(Kx,B,col){if(B.lo<B.hi-.12)Kx.box(B.x,B.lo-.8,B.z,B.w,B.hi-B.lo+.9,B.d,B.rot,lc(col||'#8d8b86'),0,null,5,B.hi,true);}   // 下坡側露出的基礎
  function pad(Kx,B,col,top){found(Kx,B,col||'#8d8b86');Kx.box(B.x,B.hi-.02,B.z,B.w,.22,B.d,B.rot,lc(top||'#5b5e62'),0,lc(top||'#5b5e62'),5,B.hi);}   // 平台（停車場）：頂面 B.hi+.2
  function loc(B,a,b){var c=Math.cos(B.rot),sn=Math.sin(B.rot);return [B.x+a*c-b*sn,B.z+a*sn+b*c];}

  // ---------- 招牌（路邊綠牌，同 05d）----------
  var SIGNM2=[];
  function mkSign(text,bg,w,h,fs){var tex=cvs(256,Math.round(256*h/w),function(g,W,Hh){g.fillStyle=bg;g.fillRect(0,0,W,Hh);g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(5,5,W-10,Hh-10);g.fillStyle='#fff';g.font='bold '+(fs||44)+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,W/2,Hh/2+2);});
    var m=new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide});SIGNM2.push(m);return m;}
  function board(text,x,z,w,h,bg,up,fs){var j=nearIdx(x,z,80);if(j<0)return;var gy=surfY(x,z),dx=PX[j]-x,dz=PZ[j]-z,ry=Math.atan2(dx,dz),cy=gy+(up||2.4)+h/2;
    var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mkSign(text,bg,w,h,fs));m.position.set(x,cy,z);m.rotation.y=ry;G.add(m);
    var pm=new THREE.Mesh(new THREE.BoxGeometry(.18,cy-gy+.4,.18),new THREE.MeshLambertMaterial({color:C(0x777777)}));var ox=Math.cos(ry)*w*.38,oz=-Math.sin(ry)*w*.38;
    [-1,1].forEach(function(sg){var p2=pm.clone();p2.position.set(x+ox*sg,gy-.2+(cy-gy+.4)/2,z+oz*sg);G.add(p2);});TRI.n+=50;}
  function steamAt(x,y,z,n,kk,ph){for(var u=0;u<n;u++){var sp=new THREE.Sprite(steamMat.clone());sp.userData={x:x,y:y,z:z,ph:u/n+ph,k:kk};G.add(sp);STEAM.push(sp);}}

  // ---------- 小工具：斜樑（木柵欄橫桿、吊橋鋼纜）、依外向法線決定面向的四邊形、圓柱／橢球合併件 ----------
  function qd(Kx,A,B,Cc,D,hint,col,ty,by){var ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=Cc[0]-A[0],vy=Cc[1]-A[1],vz=Cc[2]-A[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
    if(nx*hint[0]+ny*hint[1]+nz*hint[2]>=0)Kx.quad(A,B,Cc,D,col,ty||0,by);else Kx.quad(A,D,Cc,B,col,ty||0,by);}
  function beam(Kx,p,q,w,h,col,by){var dx=q[0]-p[0],dz=q[2]-p[2],dl=Math.hypot(dx,dz)||1,nx=-dz/dl*w/2,nz=dx/dl*w/2,hh=h/2;   // 水平寬 w、垂直高 h 的斜樑（p→q）
    var c1=[[p[0]+nx,p[1]+hh,p[2]+nz],[p[0]-nx,p[1]+hh,p[2]-nz],[p[0]-nx,p[1]-hh,p[2]-nz],[p[0]+nx,p[1]-hh,p[2]+nz]],c2=[[q[0]+nx,q[1]+hh,q[2]+nz],[q[0]-nx,q[1]+hh,q[2]-nz],[q[0]-nx,q[1]-hh,q[2]-nz],[q[0]+nx,q[1]-hh,q[2]+nz]],hs=[[0,1,0],[-nx,0,-nz],[0,-1,0],[nx,0,nz]];
    for(var e=0;e<4;e++){var e2=(e+1)%4;qd(Kx,c1[e],c1[e2],c2[e2],c2[e],hs[e],col,0,by===undefined?p[1]:by);}}
  function seg(p,q,r0,r1,n,col){var dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2],l=Math.hypot(dx,dy,dz)||1e-4,g=new THREE.CylinderGeometry(r1,r0,l,n,1,true),m=new THREE.Matrix4(),qt=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(dx/l,dy/l,dz/l));
    m.compose(new THREE.Vector3((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2),qt,new THREE.Vector3(1,1,1));return [g,m,col];}
  function ell(c,r,det,col){var g=new THREE.IcosahedronGeometry(1,det),m=new THREE.Matrix4().compose(new THREE.Vector3(c[0],c[1],c[2]),new THREE.Quaternion(),new THREE.Vector3(r[0],r[1],r[2]));return [g,m,col];}
  var lamM=new THREE.MeshLambertMaterial({vertexColors:true});   // 水牛、土堆、吊橋鋼纜
  yield .915;

  // ================= 0. 遠方山形：七星山（西北、1120 m）、竹篙山（東北偏北、約 1100 m）、磺嘴山（北偏西）；遠離路面的部分才露出 =================
  var MTN=[],mtnM=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  function mountain(name,la,lo,peak,R,hmax,tint){var c=ll(la,lo),base=hb(c[0],c[1]),h=Math.min(hmax,Math.max(150,peak-base)),SGm=34,pos=[],col=[],idx=[],U=[0,.1,.22,.35,.48,.6,.72,.82,.91,1];
    for(var r=0;r<U.length;r++)for(var sg=0;sg<SGm;sg++){var an=sg/SGm*6.2832,nz=vnoise(Math.cos(an)*2.2+R*.01,Math.sin(an)*2.2,173),u=U[r],ri=u*R*(.92+.2*nz),yp=h*Math.pow(1-u,1.3)*(.8+.34*vnoise(Math.cos(an)*3.3+R*.004,Math.sin(an)*3.3,175));
      var x=c[0]+Math.cos(an)*ri,z=c[1]+Math.sin(an)*ri,gh=hb(x,z),dr=1e9,jj=nearIdx(x,z,1500);if(jj>=0)dr=Math.hypot(x-PX[jj],z-PZ[jj]);var w=smoothstep(380,1000,dr),y=(1-w)*(gh-45)+w*Math.max(gh-8,base+yp-14);
      if(r===U.length-1)y=Math.min(y,gh-9);pos.push(x,y,z);var hf2=clamp((y-base)/h,0,1),nn=vnoise(x/90,z/90,176),mx=vnoise(x/260,z/260,177);   // 箭竹草坡：橄欖綠＋金黃，山頂偏灰褐
      col.push(lin(tint[0]+.2*hf2*hf2+.05*nn+.04*mx),lin(tint[1]+.12*hf2*hf2+.05*nn),lin(tint[2]+.04*hf2+.03*nn));}
    for(r=0;r<U.length-1;r++)for(sg=0;sg<SGm;sg++){var a0=r*SGm+sg,a1=r*SGm+(sg+1)%SGm,b0=(r+1)*SGm+sg,b1=(r+1)*SGm+(sg+1)%SGm;idx.push(a0,a1,b0,a1,b1,b0);}
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
    var ny=0,na=g.attributes.normal;for(var q2=0;q2<na.count;q2+=7)ny+=na.getY(q2);if(ny<0){var ia=g.index.array;for(var u2=0;u2<ia.length;u2+=3){var tq=ia[u2+1];ia[u2+1]=ia[u2+2];ia[u2+2]=tq;}g.computeVertexNormals();}
    g.computeBoundingSphere();var m=addMesh(g,mtnM,false);m.frustumCulled=true;MTN.push({n:name,x:c[0],z:c[1],peak:peak,h:h});}
  mountain('七星山',25.1717,121.5544,1120,1900,380,[.2,.3,.12]);mountain('竹篙山',25.1790,121.5810,1106,1500,330,[.26,.3,.13]);mountain('磺嘴山',25.1790,121.5560,912,1100,200,[.22,.3,.12]);
  SKYF.push(function(n){mtnM.color.setScalar(n?.55:1);});
  INFO.t_mtn=Math.round(TRI.n);yield .92;

  // ================= 2. 擎天崗遊客服務站＋停車場、嶺頭喦土地公廟 =================
  var LAMPPT=[],WINPT=[],LANT=[];   // 夜晚光點：路燈、窗戶、燈籠
  function lampPost(x,y,z){KIT.box(x,y,z,.18,5.6,.18,0,lc('#4d5258'),0,null,5,y,true);KIT.box(x+.0,y+5.5,z,.9,.16,.4,0,lc('#6a7076'),0,null,5,y+5.5,true);LAMPPT.push(x,y+5.3,z);}
  function car(x,y,z,rot,col){var cs=Math.cos(rot),sn=Math.sin(rot);KIT.box(x,y+.22,z,4.2,.78,1.75,rot,lc(col),0,lc(col),5,y);KIT.box(x-cs*.25,y+1.0,z-sn*.25,2.3,.62,1.55,rot,lc('#26323c'),0,lc('#3a4650'),5,y);KIT.box(x-cs*.25,y+1.6,z-sn*.25,2.1,.08,1.5,rot,lc(col),0,null,5,y);}
  function slabLines(B,n,dirAlong){var y=B.hi+.2;for(var u=0;u<n;u++){var a2=-B.w/2+2.2+u*((B.w-4.4)/(n-1)),p=loc(B,a2,0);KIT.box(p[0],y,p[1],.14,.03,B.d-1.6,B.rot,lc('#e8e8e0'),0,null,5,y,true);}}
  function lotFor(B,fb,bd,lotW,lotD,why){var Pk=null;   // 停車場：在建築與道路之間，沿建築軸／朝路方向挪動找一個坡度小、離路 ≥ 8.8 m 的位置
    for(var t=0;t<20&&!Pk;t++){var sh=(t%2?1:-1)*Math.ceil(t/2)*3.5;for(var dd=0;dd<7&&!Pk;dd++){var od=bd/2+3.6+lotD/2+[0,1,2,3,4,5.5,7][dd],q0=loc(B,sh,fb*od),j=nearIdx(q0[0],q0[1],60);if(j<0){why.nj=(why.nj||0)+1;continue;}var rot=B.rot,g2=gmm(q0[0],q0[1],lotW,lotD,rot);if(g2[1]-g2[0]>4.2){why.slope=(why.slope||0)+1;continue;}
      var okp=true,cs=Math.cos(rot),sn2=Math.sin(rot);[[-1,-1],[1,-1],[-1,1],[1,1],[0,-1],[0,1],[-1,0],[1,0]].forEach(function(qq){if(distRoad(q0[0]+qq[0]*lotW/2*cs-qq[1]*lotD/2*sn2,q0[1]+qq[0]*lotW/2*sn2+qq[1]*lotD/2*cs,18)<8.2)okp=false;});if(!okp){why.road=(why.road||0)+1;continue;}
      Pk={x:q0[0],z:q0[1],rot:rot,lo:g2[0],hi:g2[1],w:lotW,d:lotD,i:j};}}
    return Pk;}
  var SS=null,PK1=null,TEMP=null;
  (function(){   // 擎天崗遊客服務站：低矮白牆＋灰藍斜屋頂，前面是停車場
    var best=null;[1,-1].forEach(function(side){var B=spot(86,side,33,26,10,{slope:4.5,tries:14,stepOut:2.5,stepAlong:6,margin:9,clr:12});if(B){var sc=B.hi-B.lo;if(!best||sc<best.sc)best={B:B,sc:sc,side:side};}else{}});
    if(!best)return;var B=best.B;SS=B;occSet(B.x,B.z,40,40,B.rot);   // 先佔位，下面停車場才不會疊上去
    var K=KIT,y=B.hi+.25;pad(K,B,'#8d8b86','#a7a49c');   // 地基平台
    var bw=22,bd=8.6,bh=3.8,bp=loc(B,0,0);K.box(bp[0],y,bp[1],bw,bh,bd,B.rot,lc('#ece6d6'),1,lc('#d8d2c2'),5,y);K.hip(bp[0],y+bh,bp[1],bw,bd,2.5,B.rot,lc('#566772'),7,1.1);
    var wp=loc(B,bw/2+3.2,1.2);K.box(wp[0],y,wp[1],6.4,3.0,6.2,B.rot,lc('#d9d2bf'),1,lc('#c9c2ae'),5,y);K.gable(wp[0],y+3.0,wp[1],6.4,6.2,1.8,B.rot+Math.PI/2,lc('#566772'),7,.9);   // 側翼（洗手間）
    // 門廊（前面向路，B.rot 方向的 +b 側為面路面）
    var fb=best.side>0?-1:1;   // 面路的方向（lat 反向）：side>0 時建築在路右邊、路在 -lat 側 → 本地 -b
    var porchC=loc(B,0,fb*(bd/2+1.7));K.box(porchC[0],y,porchC[1],bw*.7,.12,3.4,B.rot,lc('#9b8f7c'),0,lc('#a79b88'),5,y);   // 門廊地板
    K.box(porchC[0],y+3.1,porchC[1],bw*.7+.6,.25,3.9,B.rot,lc('#566772'),0,lc('#6a7a86'),5,y+3.1);
    for(var u=-3;u<=3;u++){var pp=loc(B,u*(bw*.7)/6,fb*(bd/2+3.1));K.box(pp[0],y,pp[1],.26,3.1,.26,B.rot,lc('#8a6a48'),0,null,5,y,true);}
    var sp=loc(B,-bw*.15,fb*(bd/2+.08));
    // 停車場：在建築與道路之間（路側），長 32 m、深 13 m
    var lotD=11,lotW=25,why={},Pk=lotFor(B,fb,bd,lotW,lotD,why);INFO.why=(INFO.why||[]).concat([why]);
    INFO.ss=[Math.round(B.x),Math.round(B.z),best.side,Math.round(B.hi-B.lo)];if(Pk){INFO.ssLot=[Math.round(Pk.x),Math.round(Pk.z)];PK1=Pk;pad(K,Pk,'#8d8b86','#56595e');slabLines(Pk,9);[[-9,-3.2,'#c8c8c4'],[-3.5,3.4,'#2c4f7a'],[4,-3.4,'#b4352a'],[10,3.0,'#e4e0d6']].forEach(function(c){var cp=loc(Pk,c[0],c[1]);car(cp[0],Pk.hi+.2,cp[1],Pk.rot+Math.PI/2,c[2]);});
      var l1=loc(Pk,-lotW/2+1.5,0),l2=loc(Pk,lotW/2-1.5,0);lampPost(l1[0],Pk.hi+.2,l1[1]);lampPost(l2[0],Pk.hi+.2,l2[1]);clr(Pk.x,Pk.z,lotW*.62);blk(Pk.x,Pk.z,Math.hypot(lotW,lotD)/2+2);}
    // 夜間窗光
    for(u=-4;u<=4;u+=2){var wq=loc(B,u*2.2,fb*(bd/2+.3));WINPT.push(wq[0],y+1.8,wq[1]);}
    var bq=loc(B,0,fb*(bd/2+16));board('擎天崗遊客服務站',bq[0],bq[1],8.4,1.9,'#1b6b3a',1.4,29);})();
  (function(){   // 嶺頭喦土地公廟（小紅瓦廟，起點附近路邊；尺寸略誇張）
    var best=null;[1,-1].forEach(function(side){var B=spot(170,side,hwEdge()+6.2,6.4,5.2,{slope:2.6,tries:16,stepOut:1.4,stepAlong:4,margin:7.2,clr:6});if(B){var sc=B.hi-B.lo;if(!best||sc<best.sc)best={B:B,sc:sc,side:side};}});
    function hwEdge(){return 4.0;}
    if(!best)return;var B=best.B;TEMP=B;var K=KIT,fb=best.side>0?-1:1,y=B.hi+.1,cs=Math.cos(B.rot),sn=Math.sin(B.rot);
    found(K,B,'#8a867c');K.box(B.x,B.hi,B.z,B.w,.5,B.d,B.rot,lc('#8a867c'),0,lc('#a39e92'),5,B.hi);   // 石基座
    var ww=4.4,dd=3.6,wy=B.hi+.5;K.box(B.x,wy,B.z,ww,3.0,dd,B.rot,lc('#b8382c'),0,lc('#b8382c'),5,wy);   // 朱紅牆身
    K.gable(B.x,wy+3.0,B.z,ww,dd,1.7,B.rot,lc('#9c3a2c'),7,.85);K.box(B.x,wy+4.65,B.z,ww+1.6,.2,.3,B.rot,lc('#d6b25a'),0,null,5,wy);   // 紅瓦屋頂、金色屋脊
    [-1,1].forEach(function(sg){var pe=loc({x:B.x,z:B.z,rot:B.rot},sg*(ww/2+.78),0);K.box(pe[0],wy+4.55,pe[1],.55,.55,.3,B.rot,lc('#d6b25a'),0,null,5,wy);});   // 翹脊
    var fr=loc(B,0,fb*(dd/2+.03));K.box(fr[0],wy,fr[1],1.5,2.2,.12,B.rot,lc('#2c1e18'),0,lc('#2c1e18'),5,wy);   // 神龕入口（深色）
    var pl=loc(B,0,fb*(dd/2+.1));K.box(pl[0],wy+2.35,pl[1],1.3,.38,.1,B.rot,lc('#d6b25a'),0,lc('#d6b25a'),5,wy);   // 金色匾額
    [-1,1].forEach(function(sg){var pp=loc(B,sg*(ww/2-.2),fb*(dd/2+.6));K.box(pp[0],wy,pp[1],.3,2.9,.3,B.rot,lc('#b8382c'),0,null,5,wy,true);});   // 前廊紅柱
    var ob=loc(B,1.8,fb*(dd/2+2.1));K.cyl(ob[0],B.hi,ob[1],.5,.8,8,lc('#6f6a62'),5);   // 香爐
    [-1,1].forEach(function(sg){var lp=loc(B,sg*1.9,fb*(dd/2+.7));LANT.push([lp[0],wy+2.5,lp[1]]);});
    var bq=loc(B,0,fb*(dd/2+12));board('嶺頭喦土地公廟',bq[0],bq[1],7.4,1.7,'#1b6b3a',1.3,31);
    clr(B.x,B.z,9);blk(B.x,B.z,6);})();
  yield .925;

  // ================= 3. 冷水坑（約 1960 m）：遊客服務站、停車場、牛奶湖（硫磺裸地＋白煙）、菁山吊橋 =================
  var LSK=M.lsk;
  (function(){
    var best=null;[1,-1].forEach(function(side){var B=spot(LSK-30,side,31,24,10.5,{slope:4.5,tries:16,stepOut:2.5,stepAlong:6,margin:9,clr:12});if(B){var sc=B.hi-B.lo;if(!best||sc<best.sc)best={B:B,sc:sc,side:side};}});
    if(!best)return;var B=best.B,K=KIT,fb=best.side>0?-1:1,y=B.hi+.25;occSet(B.x,B.z,40,40,B.rot);pad(K,B,'#8d8b86','#a7a49c');
    var bw=22,bd=9.5,bh=4.4,bp=loc(B,0,0);   // 主棟：石材基座＋米白牆＋深灰綠雙坡屋頂；左右兩翼
    K.box(bp[0],y,bp[1],bw,1.3,bd+.4,B.rot,lc('#8a8478'),0,lc('#9a9488'),5,y);   // 石基
    K.box(bp[0],y+1.3,bp[1],bw,bh-1.3,bd,B.rot,lc('#e9e2cf'),1,lc('#d8d1bd'),5,y+1.3);K.gable(bp[0],y+bh,bp[1],bw,bd,3.0,B.rot,lc('#4a5b55'),7,1.2);
    var w2=loc(B,-bw/2-3.6,0);K.box(w2[0],y,w2[1],9,3.2,7,B.rot,lc('#d9d2bf'),1,lc('#c9c2ae'),5,y);K.gable(w2[0],y+3.2,w2[1],9,7,2.0,B.rot,lc('#4a5b55'),7,.9);
    var w3=loc(B,bw/2+3.2,1.0);K.box(w3[0],y,w3[1],7,3.2,6,B.rot,lc('#d9d2bf'),1,lc('#c9c2ae'),5,y);K.hip(w3[0],y+3.2,w3[1],7,6,2.0,B.rot,lc('#4a5b55'),7,.9);
    var pc=loc(B,0,fb*(bd/2+1.9));K.box(pc[0],y,pc[1],12,.12,3.6,B.rot,lc('#9b8f7c'),0,lc('#a79b88'),5,y);K.box(pc[0],y+3.3,pc[1],12.6,.25,4.1,B.rot,lc('#4a5b55'),0,lc('#5d6f68'),5,y+3.3);
    for(var u=-2;u<=2;u++){var pp=loc(B,u*2.6,fb*(bd/2+3.4));K.box(pp[0],y,pp[1],.3,3.3,.3,B.rot,lc('#6b4f36'),0,null,5,y,true);}
    var lotD=11,lotW=26,why={},Pk=lotFor(B,fb,bd,lotW,lotD,why);INFO.why=(INFO.why||[]).concat([why]);
    if(Pk){PK1=PK1||Pk;INFO.lskLot=1;pad(K,Pk,'#8d8b86','#56595e');slabLines(Pk,9);[[-10,-3.2,'#d9d9d4'],[-4,3.4,'#8b2d2d'],[3,-3.4,'#2f5a46'],[9,3.0,'#c9a55a'],[12,-3.2,'#3c4350']].forEach(function(c){var cp=loc(Pk,c[0],c[1]);car(cp[0],Pk.hi+.2,cp[1],Pk.rot+Math.PI/2,c[2]);});
      var l1=loc(Pk,-lotW/2+1.5,0),l2=loc(Pk,lotW/2-1.5,0);lampPost(l1[0],Pk.hi+.2,l1[1]);lampPost(l2[0],Pk.hi+.2,l2[1]);clr(Pk.x,Pk.z,lotW*.62);blk(Pk.x,Pk.z,Math.hypot(lotW,lotD)/2+2);}
    for(u=-4;u<=4;u+=2){var wq=loc(B,u*2.3,fb*(bd/2+.3));WINPT.push(wq[0],y+2.2,wq[1]);}
    var bq=loc(B,0,fb*(bd/2+16));board('冷水坑遊客服務站',bq[0],bq[1],8.4,1.9,'#1b6b3a',1.4,29);INFO.lskSide=best.side;INFO.lsk=[Math.round(B.x),Math.round(B.z)];})();
  INFO.t_kit=KIT.n/3;yield .93;

  // 牛奶湖：路旁看得到的平坦處（路右／左 30～70 m、里程 LSK+20～LSK+330）
  var LAKE=null,lakeM=null,lakeLights=null;
  (function(){var cand=null,rx=22,rz=13;
    for(var t=0;t<240;t++){var s=LSK+20+rr()*320,side=rr()<.5?-1:1,lat=side*(34+rr()*16),p=at(s,lat),rot=p.rot;if(occ(p.x,p.z,rx*3,rz*3,rot))continue;var ok=true,cs=Math.cos(rot),sn=Math.sin(rot);
      for(var an=0;an<12;an++){var qa=an/12*6.283,ax=Math.cos(qa)*rx*2.0,az=Math.sin(qa)*rz*2.0,qx=p.x+ax*cs-az*sn,qz=p.z+ax*sn+az*cs;if(distRoad(qx,qz,40)<9.6)ok=false;}
      if(!ok)continue;var g2=gmm(p.x,p.z,rx*3.2,rz*3.2,rot),sc=g2[1]-g2[0];if(sc>4)continue;if(!cand||sc<cand.sc)cand={p:p,sc:sc,lo:g2[0],hi:g2[1],rot:rot,side:side,rx:rx,rz:rz};}
    if(!cand)return;var c=cand,ly=c.hi+.4;LAKE={x:c.p.x,z:c.p.z,y:ly,rx:rx,rz:rz,rot:c.rot,i:c.p.i,side:c.side};occSet(c.p.x,c.p.z,rx*3.4,rz*3.4,c.rot);clr(c.p.x,c.p.z,rx*2.15);blk(c.p.x,c.p.z,rx*1.2);for(var cu=0;cu<=6;cu++){var cq=at(c.p.i*DS+(cu-3)*9,c.side*(14+cu%2*3));clr(cq.x,cq.z,13);var cq2=at(c.p.i*DS+(cu-3)*9,c.side*(26+cu%2*2));clr(cq2.x,cq2.z,13);}
    var cs=Math.cos(c.rot),sn=Math.sin(c.rot);function wp(ux,uz){return [c.p.x+ux*rx*cs-uz*rz*sn,c.p.z+ux*rx*sn+uz*rz*cs];}
    // 湖緣土堤（硫磺黃白色）：3 圈 → 向外坡到地面
    var pos=[],col=[],idx=[],SGl=22,RI=[1.0,1.22,1.55,2.0];
    for(var r=0;r<RI.length;r++)for(var sg=0;sg<SGl;sg++){var an2=sg/SGl*6.2832,pw=wp(Math.cos(an2)*RI[r],Math.sin(an2)*RI[r]),yy=r===0?ly+.12:(r===1?ly+.32:(r===2?ly+.05:surfY(pw[0],pw[1])-.35));if(r===3)yy=Math.min(yy,ly+.02);
      pos.push(pw[0],yy,pw[1]);var nn=vnoise(pw[0]/6,pw[1]/6,191),yl=smoothstep(.3,.7,nn);col.push(lin(.7+.14*yl),lin(.68+.1*yl),lin(.5-.1*yl+.14*(1-nn)));}
    for(r=0;r<RI.length-1;r++)for(sg=0;sg<SGl;sg++){var a0=r*SGl+sg,a1=r*SGl+(sg+1)%SGl,b0=(r+1)*SGl+sg,b1=(r+1)*SGl+(sg+1)%SGl;idx.push(a0,b0,a1,a1,b0,b1);}
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
    var ny=0,na=g.attributes.normal;for(var q2=0;q2<na.count;q2+=3)ny+=na.getY(q2);if(ny<0){var ia=g.index.array;for(var u=0;u<ia.length;u+=3){var tq=ia[u+1];ia[u+1]=ia[u+2];ia[u+2]=tq;}g.computeVertexNormals();}
    g.computeBoundingSphere();var rimM=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});addMesh(g,rimM,false);
    // 湖面（乳白帶淺藍綠，中央較白）
    var lp=[],lcl=[],li=[],NSEG=22;lp.push(c.p.x,ly,c.p.z);lcl.push(.8,.95,.94);
    for(sg=0;sg<NSEG;sg++){var an3=sg/NSEG*6.2832,pw2=wp(Math.cos(an3)*1.03,Math.sin(an3)*1.03),nn2=vnoise(pw2[0]/9,pw2[1]/9,192);lp.push(pw2[0],ly,pw2[1]);lcl.push(.34+.08*nn2,.78+.05*nn2,.8+.05*nn2);li.push(0,1+(sg+1)%NSEG,1+sg);}
    var lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lp,3));lg.setAttribute('color',new THREE.Float32BufferAttribute(lcl,3));lg.setIndex(li);lg.computeBoundingSphere();
    lakeM=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});addMesh(lg,lakeM,false);
    SKYF.push(function(n){lakeM.color.setRGB(n?.3:1,n?.55:1,n?.6:1);rimM.color.setScalar(n?.5:1);});
    // 硫磺裸地（淡黃白＋褐色斑）
    var bare=tintGrid(c.p.x-rx*2.6,c.p.z-rx*2.6,c.p.x+rx*2.6,c.p.z+rx*2.6,6,.34,function(x,z,o){var dx=x-c.p.x,dz=z-c.p.z,u=(dx*cs+dz*sn)/rx,v=(-dx*sn+dz*cs)/rz,rr2=Math.sqrt(u*u+v*v*(rx*rx)/(rz*rz)*.55);var edge=1-smoothstep(1.5,2.5,rr2+(vnoise(x/10,z/10,193)-.5)*.7);if(edge<=0)return;var al=roadA(x,z);if(al<=0)return;
      var n1=vnoise(x/8,z/8,194),n2=vnoise(x/2.6,z/2.6,195),yl=smoothstep(.4,.72,n1),wh=smoothstep(.45,.8,n2);var rr3=.58+.2*yl,gg3=.55+.17*yl,bb3=.4-.1*yl;rr3+=(.9-rr3)*wh*.55;gg3+=(.9-gg3)*wh*.55;bb3+=(.84-bb3)*wh*.55;var sh=.94+.1*vnoise(x/1.7,z/1.7,196);
      o.r=lin(Math.min(1,rr3*sh));o.g=lin(Math.min(1,gg3*sh));o.b=lin(Math.min(1,bb3*sh));o.a=Math.min(.96,edge*al*1.1);});
    var bareM=drM.clone();addMesh(bare,bareM,false);SKYF.push(function(n){bareM.color.setScalar(n?.5:1);});
    // 噴氣孔石塊＋白煙
    var rkG=new THREE.IcosahedronGeometry(1,0);rkG.scale(1,.62,.85);var rkM=new THREE.MeshLambertMaterial({color:0xffffff}),rkI=new THREE.InstancedMesh(rkG,rkM,60);rkI.count=0;rkI.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(60*3),3);
    for(var kk=0;kk<80&&rkI.count<60;kk++){var an4=rr()*6.28,rd=(1.25+rr()*1.0),pw3=wp(Math.cos(an4)*rd,Math.sin(an4)*rd),sz=.5+rr()*1.4;dummy.position.set(pw3[0],surfY(pw3[0],pw3[1])+sz*.12,pw3[1]);dummy.rotation.set(rr()*.6,rr()*6.28,rr()*.6);dummy.scale.set(sz*(1+rr()*.5),sz,sz*(1+rr()*.4));dummy.updateMatrix();rkI.setMatrixAt(rkI.count,dummy.matrix);var cv=.5+rr()*.3;tmpC.setRGB(lin(cv*.95),lin(cv*.9),lin(cv*.7));rkI.setColorAt(rkI.count++,tmpC);}
    rkI.instanceMatrix.needsUpdate=true;rkI.instanceColor.needsUpdate=true;rkI.geometry=rkI.geometry.clone();rkI.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(c.p.x,ly,c.p.z),200);rkI.frustumCulled=true;rkI.receiveShadow=true;G.add(rkI);TRI.n+=rkI.count*20;SKYF.push(function(n){rkM.color.setScalar(n?.35:1);});
    steamAt(c.p.x,ly+.6,c.p.z,6,1.25,.1);steamAt(wp(.5,.2)[0],ly+.6,wp(.5,.2)[1],4,1.0,.45);[[1.55,.4],[-1.5,-.3],[.4,-1.6],[-.2,1.7]].forEach(function(v,n){var pv=wp(v[0],v[1]);steamAt(pv[0],surfY(pv[0],pv[1])+.4,pv[1],4,.9+.2*(n%2),n*.21);});
    var lpts=[];for(var u2=0;u2<7;u2++){var pv2=wp((rr()*2-1)*.8,(rr()*2-1)*.7);lpts.push(pv2[0],ly+.5,pv2[1]);}lakeLights=points(lpts,20,0x4f9c9c,false,G);lakeLights.visible=false;SKYF.push(function(n){lakeLights.visible=!!n;});
    var bq=at(LAKE.i*DS,c.side*11.5);board('牛奶湖',bq.x,bq.z,5.2,1.6,'#1d5aa8',1.5,40);INFO.lake=[Math.round(c.p.x),Math.round(c.p.z),Math.round(LAKE.i*DS),c.side,Math.round(distRoad(c.p.x,c.p.z,120))];})();
  INFO.t_lake=Math.round(TRI.n);yield .935;
  SKYF.push(function(n){STEAM.forEach(function(sp){setC(sp.material.color,n?(sp.userData.lake?0x9fb4d8:0x66708a):0xffffff);});});

  // 菁山吊橋（紅色）：路旁 40～120 m，順著路方向的小山谷（兩端土堤＋谷底小溪）
  var BR=null;
  (function(){var cand=null;
    for(var t=0;t<300;t++){var s=LSK+330+rr()*600,side=rr()<.5?-1:1,lat=side*(47+rr()*14),p=at(s,lat),rot=p.rot,span=46,cs=Math.cos(rot),sn=Math.sin(rot);if(occ(p.x,p.z,span+20,30,rot))continue;
      var ok=true,mn=1e9,mx=-1e9;for(var a2=-1;a2<=1;a2++)for(var b2=-1;b2<=1;b2++){var qx=p.x+a2*(span/2+10)*cs-b2*14*sn,qz=p.z+a2*(span/2+10)*sn+b2*14*cs;if(distRoad(qx,qz,60)<26)ok=false;var yy=surfY(qx,qz);mn=Math.min(mn,yy);mx=Math.max(mx,yy);}
      if(!ok||mx-mn>5)continue;var sc=mx-mn;if(!cand||sc<cand.sc)cand={p:p,sc:sc,lo:mn,hi:mx,rot:rot,side:side,span:span,lat:lat};}
    if(!cand)return;var c=cand,span=c.span,cs=Math.cos(c.rot),sn=Math.sin(c.rot),K=KG2,red=lc('#c63a2c'),redD=lc('#9a2a20'),deckC=lc('#7b4f35');
    function bp(a2,b2){return [c.p.x+a2*cs-b2*sn,c.p.z+a2*sn+b2*cs];}
    var deckY=c.hi+7.4,bw=2.4,hs=span/2;BR={x:c.p.x,z:c.p.z,y:deckY,s:Math.round(c.p.i*DS),side:c.side,lat:c.lat};occSet(c.p.x,c.p.z,span+22,34,c.rot);clr(c.p.x,c.p.z,span/2+16);blk(c.p.x,c.p.z,span/2+18);for(var cu=0;cu<=8;cu++){var cq=at(c.p.i*DS+(cu-4)*9,c.side*(14+cu%2*3));clr(cq.x,cq.z,13);var cq2=at(c.p.i*DS+(cu-4)*9,c.side*(27+cu%2*3));clr(cq2.x,cq2.z,13);}
    // 土堤（兩端）：岩土色圓柱＋草頂
    [-1,1].forEach(function(e){var mp=bp(e*(hs+7),0),lo=gmm(mp[0],mp[1],20,20,0)[0]-2.5,ht=deckY-.35-lo,g=new THREE.CylinderGeometry(9.5,15,ht,14,1,false);g.translate(0,ht/2,0);var rk=colL('#62664a');
      var m=new THREE.Mesh(mergeG([[g,new THREE.Matrix4().makeTranslation(mp[0],lo,mp[1]),rk]]),lamM);m.castShadow=false;m.receiveShadow=true;G.add(m);TRI.n+=14*4;
      var g2=new THREE.CylinderGeometry(9.7,9.7,.7,14,1,false),m2=new THREE.Mesh(mergeG([[g2,new THREE.Matrix4().makeTranslation(mp[0],deckY-.5,mp[1]),colL('#5d7a3a')]]),lamM);m2.receiveShadow=true;G.add(m2);TRI.n+=56;});
    // 谷底小溪
    var cp0=bp(0,-16),cp1=bp(0,16),ws=new THREE.Mesh(new THREE.PlaneGeometry(3.2,32),new THREE.MeshBasicMaterial({color:0x78b4d0,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));
    var wy=gmm(c.p.x,c.p.z,6,30,c.rot)[0]+.2;ws.position.set(c.p.x,wy,c.p.z);ws.rotation.order='YXZ';ws.rotation.set(-Math.PI/2,Math.PI-c.rot,0);G.add(ws);TRI.n+=2;SKYF.push(function(n){ws.material.color.setHex(n?0x1a2e3a:0x78b4d0);});
    // 橋面、桁
    K.box(c.p.x,deckY,c.p.z,span,.22,bw,c.rot,deckC,0,lc('#8a5b3c'),5,deckY,false);
    [-1,1].forEach(function(e){var p0=bp(-hs,e*(bw/2+.08)),p1=bp(hs,e*(bw/2+.08));beam(K,[p0[0],deckY+.18,p0[1]],[p1[0],deckY+.18,p1[1]],.1,.18,redD,deckY);beam(K,[p0[0],deckY+1.0,p0[1]],[p1[0],deckY+1.0,p1[1]],.08,.1,red,deckY);});   // 底桁、扶手
    // 塔（兩端各一組 A 形門塔）與主纜
    var TH2=7.2;[-1,1].forEach(function(e){[-1,1].forEach(function(f){var b1=bp(e*hs,f*(bw/2+.2));K.box(b1[0],deckY-.2,b1[1],.42,TH2+.2,.42,c.rot,red,0,redD,5,deckY,true);});var tp=bp(e*hs,0);K.box(tp[0],deckY+TH2-.4,tp[1],.36,.36,bw+.8,c.rot,red,0,redD,5,deckY);});
    [-1,1].forEach(function(f){var prev=null;for(var u=0;u<=14;u++){var ua=u/14,a2=-hs+ua*span,y2=deckY+TH2-(TH2-1.15)*4*ua*(1-ua),pp=bp(a2,f*(bw/2+.2)),pt=[pp[0],y2,pp[1]];if(prev)beam(K,prev,pt,.12,.12,redD,deckY);prev=pt;
        if(u>0&&u<14&&u%1===0){K.box(pp[0],deckY+.18,pp[1],.05,y2-deckY-.1,.05,c.rot,red,0,null,5,deckY,true);}}});
    // 錨碇（兩端橋頭小段水泥平台）
    [-1,1].forEach(function(e){var ap=bp(e*(hs+3.5),0);K.box(ap[0],deckY-.35,ap[1],7,.4,bw+1.6,c.rot,lc('#9a9890'),0,lc('#a8a69e'),5,deckY-.35);});
    var bq=at(BR.s,c.side*11.6);board('菁山吊橋',bq.x,bq.z,5.2,1.6,'#1b6b3a',1.5,40);INFO.bridge=[Math.round(c.p.x),Math.round(c.p.z),BR.s,c.side,Math.round(distRoad(c.p.x,c.p.z,160)),Math.round(deckY-c.lo)];})();
  INFO.t_bridge=Math.round(TRI.n)+KG2.n/3;yield .94;

  // ================= 1. 擎天崗大草原（0～約 700 m）：金綠草色貼地、緩坡土丘、芒草、木柵欄、水牛 =================
  // 1a. 草色（世界格點；離路 8.8 m 內不畫）
  function grassFn(x,z,o){var dg=grassD(x,z);var w=1-smoothstep(150,275,dg);if(w<=0)return;if(inBlk(x,z,1))return;var al=roadA(x,z);if(al<=0)return;
    var n1=vnoise(x/70,z/70,181),n2=vnoise(x/17,z/17,182),n3=vnoise(x/5,z/5,183),dry=smoothstep(.42,.78,n1),sw=smoothstep(.62,.86,vnoise(x/38+9,z/38,184));
    var r=.34+.2*dry+.06*n2+.05*sw,g=.5+.06*dry-.05*n2-.02*sw,bl=.17+.02*dry+.03*(1-n2);var sh=.93+.14*n3;
    o.r=lin(Math.min(1,r*sh));o.g=lin(Math.min(1,g*sh));o.b=lin(Math.min(1,bl*sh));o.a=Math.min(.9,w*al*1.1);}
  var grassMesh=addMesh(tintGrid(-690,-330,290,530,11,.3,grassFn),drM,false),grassLo=null,grassLoTri=0;
  (function(){var g2=tintGrid(-690,-330,290,530,21,.3,grassFn,true);if(g2){grassLo=new THREE.Mesh(g2,drM);grassLo.visible=false;grassLo.receiveShadow=true;G.add(grassLo);grassLoTri=g2.index.count/3;}})();   // 低畫質用較粗的格子
  // 1b. 緩坡土丘（草原起伏）：離路遠的草丘，高 3～7 m
  var DOMES=[];
  for(k=0;k<400&&DOMES.length<12;k++){var ds0=40+rr()*640,dside=rr()<.5?-1:1,dlat=45+rr()*120,dR=26+rr()*40,dp=at(ds0,dside*dlat);var dsx=1.5;if(distRoad(dp.x,dp.z,dR*dsx+34)<dR*dsx+14)continue;
    var okd=!inBlk(dp.x,dp.z,dR*dsx+6);for(q=0;q<DOMES.length;q++)if(Math.hypot(DOMES[q].x-dp.x,DOMES[q].z-dp.z)<(DOMES[q].R+dR)*.7)okd=false;if(!okd)continue;
    var hh=3+rr()*4.5;DOMES.push({x:dp.x,z:dp.z,R:dR,h:hh,rot:rr()*6.28,sx:1+rr()*.5});}
  function domeH(x,z){var m=0;for(var u=0;u<DOMES.length;u++){var D=DOMES[u],dx=x-D.x,dz=z-D.z;if(Math.abs(dx)>D.R*D.sx+2||Math.abs(dz)>D.R*D.sx+2)continue;var c=Math.cos(D.rot),s2=Math.sin(D.rot),ax=(dx*c+dz*s2)/(D.R*D.sx),az=(-dx*s2+dz*c)/D.R,e=ax*ax+az*az;if(e<1){var f=1-e;m=Math.max(m,D.h*f*f);}}return m;}
  function gnd(x,z){return surfY(x,z)+domeH(x,z);}
  (function(){var pos=[],col=[],idx=[],RN=5,SGd=16;
    DOMES.forEach(function(D,n){var b0=pos.length/3,c=Math.cos(D.rot),s2=Math.sin(D.rot);
      pos.push(D.x,surfY(D.x,D.z)+D.h+.15,D.z);var u0=.3+.1*(n%3);var f0=(1-0)*(1-0);col.push(lin(.5+.05*(n%2)),lin(.58),lin(.2));
      for(var r=1;r<=RN;r++){var u=r/RN;for(var sg=0;sg<SGd;sg++){var an=sg/SGd*6.2832,ex=Math.cos(an)*u*D.R*D.sx,ez=Math.sin(an)*u*D.R,x=D.x+ex*c-ez*s2,z=D.z+ex*s2+ez*c,f=(1-u*u),yy=surfY(x,z)+D.h*f*f+.12-.5*smoothstep(.82,1,u);
          pos.push(x,yy,z);var nn=vnoise(x/20,z/20,185),dry=smoothstep(.4,.7,vnoise(x/60,z/60,186));col.push(lin(.34+.2*dry+.05*nn+.12*(1-u)*dry),lin(.5+.05*dry-.03*nn),lin(.17+.02*dry));}}
      for(sg=0;sg<SGd;sg++){idx.push(b0,b0+1+sg,b0+1+(sg+1)%SGd);}
      for(r=1;r<RN;r++)for(sg=0;sg<SGd;sg++){var a0=b0+1+(r-1)*SGd+sg,a1=b0+1+(r-1)*SGd+(sg+1)%SGd,c0=b0+1+r*SGd+sg,c1=b0+1+r*SGd+(sg+1)%SGd;idx.push(a0,c0,a1,a1,c0,c1);}});
    if(!idx.length)return;var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
    var ny=0,na=g.attributes.normal;for(var q2=0;q2<na.count;q2+=5)ny+=na.getY(q2);if(ny<0){var ia=g.index.array;for(var u=0;u<ia.length;u+=3){var tq=ia[u+1];ia[u+1]=ia[u+2];ia[u+2]=tq;}g.computeVertexNormals();}
    g.computeBoundingSphere();var dm=new THREE.MeshLambertMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});addMesh(g,dm,false);DOMES.mat=dm;})();
  INFO.t_grass=Math.round(TRI.n);yield .945;

  // 1c. 芒草叢（instanced；每叢 10 片葉＋3 朵花穗）
  function tuftGeo(){var Pp=[],Cc=[];function tri(A,B,Cq,c0,c1,c2){[[A,c0],[B,c1],[Cq,c2]].forEach(function(v){Pp.push(v[0][0],v[0][1],v[0][2]);Cc.push(v[1][0],v[1][1],v[1][2]);});}
    var dk=[lin(.2),lin(.3),lin(.09)],md=[lin(.5),lin(.54),lin(.22)],tp2=[lin(.72),lin(.62),lin(.32)],pl=[lin(.9),lin(.85),lin(.74)];
    for(var u=0;u<8;u++){var an=u/8*6.2832+(u%3)*.31,ca=Math.cos(an),sa=Math.sin(an),len=1.0+.55*((u*37)%7)/7,out=.6+.35*((u*13)%5)/5,wd=.13,tx=ca*out,tz=sa*out,ty=len*1.35;
      tri([ca*.05-sa*wd,0,sa*.05+ca*wd],[ca*.05+sa*wd,0,sa*.05-ca*wd],[tx,ty,tz],dk,dk,u%2?tp2:md);}
    for(u=0;u<3;u++){var an2=u*2.1+.5,ca2=Math.cos(an2),sa2=Math.sin(an2),px=ca2*.36,pz=sa2*.36;tri([px-.07,1.35,pz],[px+.07,1.35,pz],[px+ca2*.1,1.98,pz+sa2*.1],pl,pl,pl);}
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(Pp,3));g.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));g.computeVertexNormals();return g;}
  var tuftG=tuftGeo(),tuftM=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),TUFTS=[];
  function tuftSet(cap,s0,s1,fn){var im=new THREE.InstancedMesh(tuftG,tuftM,cap);im.count=0;im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3);
    for(var t=0;t<cap*8&&im.count<cap;t++){var s=s0+rr()*(s1-s0),p=fn(s);if(!p)continue;var sc=.95+rr()*.8,cv=.9+rr()*.3;dummy.position.set(p.x,p.y-.05,p.z);dummy.rotation.set(0,rr()*6.28,0);dummy.scale.set(sc,sc*(.85+rr()*.5),sc);dummy.updateMatrix();im.setMatrixAt(im.count,dummy.matrix);tmpC.setRGB(cv,cv,cv*.95);im.setColorAt(im.count++,tmpC);}
    var m0=at((s0+s1)/2,0);im.geometry=im.geometry.clone();im.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(m0.x,PY[m0.i],m0.z),Math.max(300,(s1-s0)*.75));im.frustumCulled=true;im.receiveShadow=false;im.userData.n0=im.count;im.userData.c=[m0.x,m0.z,Math.max(300,(s1-s0)*.75)];im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true;G.add(im);TUFTS.push(im);TRI.n+=im.count*13;return im;}
  tuftSet(700,0,760,function(s){var side=rr()<.5?-1:1,lat=9.4+Math.pow(rr(),1.5)*90,p=at(s,side*lat);if(vnoise(p.x/22,p.z/22,187)<.46&&rr()<.8)return null;if(distRoad(p.x,p.z,18)<9.6)return null;if(grassD(p.x,p.z)>230)return null;if(occ(p.x,p.z,2,2,0)||inBlk(p.x,p.z,1))return null;p.y=gnd(p.x,p.z);return p;});
  tuftSet(360,2820,4250,function(s){var ii=Math.round(s/DS),side=SIDE[ii]||(rr()<.5?-1:1);if(rr()<.25)side=-side;var lat=8.4+rr()*17,p=at(s,side*lat);if(distRoad(p.x,p.z,18)<8.4)return null;if(vnoise(p.x/18,p.z/18,188)<.4)return null;if(inBlk(p.x,p.z,1))return null;p.y=surfY(p.x,p.z);return p;});
  QF.push(function(q2){TUFTS.forEach(function(im){im.count=Math.floor(im.userData.n0*(q2==='low'?.4:q2==='mid'?.75:1));});if(grassMesh)grassMesh.visible=q2!=='low';if(grassLo)grassLo.visible=q2==='low';});
  FRM.push(function(){var cp=cam.position,lim=(window.__night?420:620)*(1);TUFTS.forEach(function(im){var c=im.userData.c;im.visible=Math.hypot(c[0]-cp.x,c[1]-cp.z)-c[2]<lim;});});
  SKYF.push(function(n){tuftM.color.setScalar(n?.55:1);});

  // 1d. 水牛（低多邊形：黑灰色身體、後掠彎角；3 種姿勢）
  function buffaloGeo(pose){var bd=[lin(.2),lin(.2),lin(.23)],hd=[lin(.27),lin(.27),lin(.3)],hn=[lin(.62),lin(.58),lin(.5)],mz=[lin(.36),lin(.33),lin(.33)],lg=[lin(.12),lin(.12),lin(.13)],ya=pose==='lie'?.66:1.08,Lst=[];
    Lst.push(ell([0,ya,0],[1.15,.58,.5],1,bd));Lst.push(ell([-.84,ya+.03,0],[.55,.55,.46],0,bd));Lst.push(ell([.62,ya+.3,0],[.5,.4,.42],0,bd));
    var hx=1.55,hy=pose==='graze'?.46:(pose==='lie'?1.0:1.12),ang=pose==='graze'?-.95:(pose==='lie'?-.1:-.28),hv=[Math.cos(ang),Math.sin(ang)];
    Lst.push(ell([(.95+hx)/2,(ya+.3+hy)/2,0],[.46,.3,.3],0,bd));            // 脖子
    Lst.push(ell([hx,hy,0],[.4,.24,.22],0,hd));Lst.push(ell([hx+hv[0]*.36,hy+hv[1]*.36,0],[.2,.16,.17],0,mz));   // 頭、口鼻
    [-1,1].forEach(function(sg){var B=[hx-.1,hy+.14,sg*.2],p1=[B[0]-.05,B[1]+.02,sg*.46],p2=[B[0]-.3,B[1]+.1,sg*.68],p3=[B[0]-.62,B[1]+.3,sg*.58];   // 後掠彎角
      Lst.push(seg(B,p1,.1,.085,4,hn),seg(p1,p2,.085,.06,4,hn),seg(p2,p3,.06,.018,4,hn));
      Lst.push(seg([hx-.12,hy+.1,sg*.2],[hx-.3,hy+.12,sg*.46],.07,.03,3,hd));});   // 耳朵
    var fy=pose==='lie'?.14:0;[[.74,.3],[.74,-.3],[-.78,.3],[-.78,-.3]].forEach(function(l,n){if(pose==='lie')Lst.push(seg([l[0],ya-.25,l[1]],[l[0]+(l[0]>0?.35:-.3),.12,l[1]*1.25],.13,.09,5,lg));else Lst.push(seg([l[0],ya-.3,l[1]],[l[0]+(n%2?.06:-.04),0,l[1]],.14,.085,5,lg));});
    Lst.push(seg([-1.35,ya+.15,0],[-1.52,ya-.55,.05],.055,.03,4,bd));
    return mergeG(Lst);}
  var BUF=[],BG={stand:buffaloGeo('stand'),graze:buffaloGeo('graze'),lie:buffaloGeo('lie')},BIM={};
  var HERDS=[[120,-1,32,4],[255,1,38,3],[370,-1,30,3],[500,1,42,2],[610,-1,38,2]],bufMin=1e9,bufMax=0;
  HERDS.forEach(function(h,hn){var cen=null;for(var t=0;t<24&&!cen;t++){var lat=h[2]+((t%2)?1:-1)*Math.ceil(t/2)*3,ss=h[0]+((t%3)-1)*14,p=at(ss,h[1]*lat),dr=distRoad(p.x,p.z,75);if(dr<26||dr>64)continue;var gm=gmm(p.x,p.z,8,8,0);if(gm[1]-gm[0]>3.5||inBlk(p.x,p.z,8))continue;cen=p;}
    if(!cen)return;var yaw0=rr()*6.28,placed=0;
    for(var m=0;m<h[3]*6&&placed<h[3];m++){var an=rr()*6.28,rd=Math.sqrt(rr())*(6+h[3]*1.6),x=cen.x+Math.cos(an)*rd,z=cen.z+Math.sin(an)*rd,dr2=distRoad(x,z,60);if(dr2<22||inBlk(x,z,3)||occ(x,z,4,4,0))continue;var ok=true;for(q=0;q<BUF.length;q++)if(Math.hypot(BUF[q].x-x,BUF[q].z-z)<3.4)ok=false;if(!ok)continue;
      var pr=rr(),pose=pr<.5?'graze':(pr<.85?'stand':'lie');BUF.push({x:x,z:z,y:gnd(x,z),yaw:yaw0+(rr()-.5)*1.6,pose:pose,sc:1.75+rr()*.3,cv:.8+rr()*.35,dr:dr2});placed++;bufMin=Math.min(bufMin,dr2);bufMax=Math.max(bufMax,dr2);}});
  ['stand','graze','lie'].forEach(function(po){var arr=BUF.filter(function(b2){return b2.pose===po;});if(!arr.length)return;var im=new THREE.InstancedMesh(BG[po],lamM,arr.length);im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(arr.length*3),3);
    arr.forEach(function(b2,n){dummy.position.set(b2.x,b2.y-.04,b2.z);dummy.rotation.set(0,b2.yaw,0);dummy.scale.set(b2.sc,b2.sc,b2.sc);dummy.updateMatrix();im.setMatrixAt(n,dummy.matrix);tmpC.setRGB(b2.cv,b2.cv,b2.cv);im.setColorAt(n,tmpC);});
    im.geometry=im.geometry.clone();im.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(PX[160],PY[160],PZ[160]),500);im.frustumCulled=true;im.castShadow=true;im.receiveShadow=true;im.userData.n0=arr.length;G.add(im);BIM[po]=im;TRI.n+=arr.length*BG[po].attributes.position.count/3;});
  QF.push(function(q2){for(var po in BIM)BIM[po].count=q2==='low'?Math.max(1,Math.ceil(BIM[po].userData.n0*.7)):BIM[po].userData.n0;});
  SKYF.push(function(n){lamM.color.setScalar(n?.62:1);});
  INFO.t_tuft_buf=Math.round(TRI.n);INFO.buffalo=BUF.length;INFO.bufMinDist=Math.round(bufMin);INFO.bufMaxDist=Math.round(bufMax);
  yield .95;

  // 1e. 木柵欄（草原邊；離路中心 ≥ 11 m；兩道橫桿，沿地形起伏）
  var FNC=[[24,210,1],[24,170,-1],[250,400,1],[255,330,-1],[420,520,-1],[600,720,1],[470,540,1]],nFnc=0,wood=lc('#7a5b3c'),woodD=lc('#5f4630');
  FNC.forEach(function(f){var side=f[2],lat=side*12.6,prev=null,sp=4;
    for(var s=f[0];s<=f[1];s+=sp){var p=at(s,lat),good=distRoad(p.x,p.z,18)>=11.2&&!(function(){for(var u=0;u<CLR.length;u++)if(Math.hypot(p.x-CLR[u].x,p.z-CLR[u].z)<CLR[u].r)return true;return false;})();
      if(!good){prev=null;continue;}var gy=gnd(p.x,p.z);
      KB.box(p.x,gy-.3,p.z,.2,1.65,.2,p.rot,wood,0,woodD,5,gy-.3,true);nFnc++;
      if(prev){var h1=prev.y,h2=gy;[.5,1.0].forEach(function(hh,n){beam(KB,[prev.x,h1+hh,prev.z],[p.x,h2+hh,p.z],.07,.13,woodD,h1);});}
      prev={x:p.x,z:p.z,y:gy};}});
  INFO.fencePosts=nFnc;
  INFO.t_fence_kb=nFnc*26;yield .955;

  // ================= 4. 菁山路101巷之字彎（約 2800～4200 m）：柳杉林（深綠高瘦針葉林，成片）；芒草邊坡見上方 =================
  var cdG=(function(){var Pp=[],Cc=[];function tri(A,B,Cq,c0,c1,c2){[[A,c0],[B,c1],[Cq,c2]].forEach(function(v){Pp.push(v[0][0],v[0][1],v[0][2]);Cc.push(v[1][0],v[1][1],v[1][2]);});}
    var tr=[lin(.2),lin(.13),lin(.1)],tr2=[lin(.3),lin(.2),lin(.14)];
    [[.16,0,3.2]].forEach(function(t){for(var e=0;e<3;e++){var a0=e*2.0944+.78,a1=(e+1)*2.0944+.78,x0=Math.cos(a0)*t[0],z0=Math.sin(a0)*t[0],x1=Math.cos(a1)*t[0],z1=Math.sin(a1)*t[0];tri([x0,0,z0],[x0*.7,t[2],z0*.7],[x1,0,z1],tr,tr2,tr);tri([x1,0,z1],[x0*.7,t[2],z0*.7],[x1*.7,t[2],z1*.7],tr,tr2,tr2);}});
    [[2.2,2.0,8.4,2.15],[1.75,6.4,13.6,1.7],[1.15,11.2,18.2,1.1]].forEach(function(T,n){var NS=5,r=T[0],y0=T[1],y1=T[2],dk=[lin(.08+.012*n),lin(.21+.03*n),lin(.1+.015*n)],lt=[lin(.15+.015*n),lin(.36+.04*n),lin(.17+.02*n)];
      for(var e=0;e<NS;e++){var a0=e/NS*6.2832+n*.5,a1=(e+1)/NS*6.2832+n*.5;tri([Math.cos(a0)*r,y0,Math.sin(a0)*r],[0,y1,0],[Math.cos(a1)*r,y0,Math.sin(a1)*r],dk,lt,dk);   // 圓錐側面
        if(n<2)tri([Math.cos(a0)*r*.6,y0-.55,Math.sin(a0)*r*.6],[Math.cos(a0)*r,y0,Math.sin(a0)*r],[Math.cos(a1)*r*.6,y0-.55,Math.sin(a1)*r*.6],dk,dk,dk);}});   // 下緣收邊（垂下的枝）
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(Pp,3));g.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));g.computeVertexNormals();return g;})();
  var cdM=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),CEDS=[],nCed=0,CSPAN=[[2780,3100],[3100,3420],[3420,3740],[3740,4000],[4000,4260]];
  CSPAN.forEach(function(sp,n){var cap=[160,150,150,130,130][n],im=new THREE.InstancedMesh(cdG,cdM,cap);im.count=0;im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3);
    for(var t=0;t<cap*14&&im.count<cap;t++){var s=sp[0]+rr()*(sp[1]-sp[0]),side=rr()<.5?-1:1,lat=side*(11+Math.pow(rr(),1.25)*60),p=at(s,lat);if(vnoise(p.x/34,p.z/34,197)<.38&&rr()<.85)continue;if(distRoad(p.x,p.z,40)<11.5)continue;
      var x=p.x,z=p.z,h=.72+rr()*.55,cv=.82+rr()*.3;dummy.position.set(x,surfY(x,z)-.3,z);dummy.rotation.set(0,rr()*6.28,0);dummy.scale.set(h*(.85+rr()*.3),h,h*(.85+rr()*.3));dummy.updateMatrix();im.setMatrixAt(im.count,dummy.matrix);tmpC.setRGB(cv,cv*(1+rr()*.08),cv*.95);im.setColorAt(im.count++,tmpC);}
    var m0=at((sp[0]+sp[1])/2,0),R=(sp[1]-sp[0])*.62+80;im.geometry=im.geometry.clone();im.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(m0.x,PY[m0.i],m0.z),R);im.frustumCulled=true;im.castShadow=false;im.receiveShadow=true;im.userData.n0=im.count;im.userData.c=[m0.x,m0.z,R];im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true;G.add(im);CEDS.push(im);nCed+=im.count;TRI.n+=im.count*(cdG.attributes.position.count/3);});
  INFO.cedars=nCed;
  QF.push(function(q2){CEDS.forEach(function(im){im.count=Math.floor(im.userData.n0*(q2==='low'?.42:q2==='mid'?.78:1));});});
  FRM.push(function(){var cp=cam.position,lim=520;CEDS.forEach(function(im){var c=im.userData.c;im.visible=Math.hypot(c[0]-cp.x,c[1]-cp.z)-c[2]<lim;});});
  SKYF.push(function(n){cdM.color.setScalar(n?.5:1);});
  yield .96;

  // ================= 收尾：合併建築網格、清掉草原／建物／湖／橋附近的樹 =================
  [[KIT,true],[KB,true],[KG2,true]].forEach(function(p2){var kg=p2[0].geo();if(kg){var km=new THREE.Mesh(kg,BM);km.castShadow=p2[1];km.receiveShadow=true;G.add(km);TRI.n+=kg.attributes.position.count/3;}});
  // 燈籠、夜晚光點
  var lanM=new THREE.MeshBasicMaterial({color:0xb3261e,toneMapped:false}),lanG=new THREE.IcosahedronGeometry(.22,1);lanG.scale(1,1.3,1);
  if(LANT.length){var lanI=new THREE.InstancedMesh(lanG,lanM,LANT.length);LANT.forEach(function(l,n){dummy.position.set(l[0],l[1],l[2]);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);dummy.updateMatrix();lanI.setMatrixAt(n,dummy.matrix);});lanI.geometry=lanI.geometry.clone();lanI.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(LANT[0][0],LANT[0][1],LANT[0][2]),60);lanI.frustumCulled=true;G.add(lanI);TRI.n+=LANT.length*80;
    SKYF.push(function(n){lanM.color.setRGB(n?2.6:.42,n?.3:.05,n?.08:.04);});}
  var lanPts=[];LANT.forEach(function(l){lanPts.push(l[0],l[1],l[2]);});var lanGlow=lanPts.length?points(lanPts,6,0xff5a22,false,G):null;if(lanGlow)lanGlow.visible=false;
  var winGlow=WINPT.length?points(WINPT,6,0xffb060,false,G):null,lampGlow=LAMPPT.length?points(LAMPPT,9,0xffe0a8,false,G):null;
  SKYF.push(function(n){if(lanGlow)lanGlow.visible=!!n;if(winGlow)winGlow.visible=!!n;if(lampGlow)lampGlow.visible=!!n;SIGNM2.forEach(function(m){m.color.setScalar(n?.62:1);});});
  // 清樹：草原一帶（依離草原路段的距離漸淡）＋各景點的圓形清空區
  function sweepVeg(){var Mx=new THREE.Matrix4(),M2=new THREE.Matrix4(),cc=new THREE.Color(),rm=0,all=[],bx0=1e9,bx1=-1e9,bz0=1e9,bz1=-1e9;G.updateMatrixWorld(true);
    for(var u=0;u<GP.length;u+=2){bx0=Math.min(bx0,GP[u]);bx1=Math.max(bx1,GP[u]);bz0=Math.min(bz0,GP[u+1]);bz1=Math.max(bz1,GP[u+1]);}bx0-=340;bx1+=340;bz0-=340;bz1+=340;
    var cb=[1e9,-1e9,1e9,-1e9];CLR.forEach(function(Cq){cb[0]=Math.min(cb[0],Cq.x-Cq.r);cb[1]=Math.max(cb[1],Cq.x+Cq.r);cb[2]=Math.min(cb[2],Cq.z-Cq.r);cb[3]=Math.max(cb[3],Cq.z+Cq.r);});
    G.traverse(function(o){if(!o.isInstancedMesh)return;var m=o.material,key=(m.hasOwnProperty('customProgramCacheKey')?m.customProgramCacheKey():'')+'';if(!/^v10(w|cw|bb)/.test(key))return;all.push(o);
      for(var n=0;n<o.count;n++){o.getMatrixAt(n,Mx);var e=Mx.elements,x=e[12],z=e[14],kill=false;
        if(x>bx0&&x<bx1&&z>bz0&&z<bz1){var dg=grassD(x,z),pr=1-smoothstep(205,330,dg);if(pr>0&&(pr>=1||hash(x*.37+z*1.13)<pr))kill=true;}
        if(!kill&&x>cb[0]&&x<cb[1]&&z>cb[2]&&z<cb[3]){for(var w=0;w<CLR.length;w++){var Cq=CLR[w];if(Math.hypot(x-Cq.x,z-Cq.z)<Cq.r){kill=true;break;}}}
        if(kill){var Lq=o.count-1;o.getMatrixAt(Lq,M2);o.setMatrixAt(n,M2);if(o.instanceColor){o.getColorAt(Lq,cc);o.setColorAt(n,cc);}o.count--;n--;rm++;}}
      o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;});
    G.traverse(function(o2){if(!o2.isInstancedMesh||all.indexOf(o2)>=0)return;for(var q2=0;q2<all.length;q2++)if(all[q2].instanceMatrix===o2.instanceMatrix){o2.count=all[q2].count;break;}});   // 遠景簡化版（共用同一份矩陣）跟著縮
    return rm;}
  INFO.swept=sweepVeg();
  FRM.push(function(){var tm=performance.now()/1000;for(var n=0;n<STEAM.length;n++){var u=STEAM[n].userData,dx=u.x-cam.position.x,dz=u.z-cam.position.z;STEAM[n].visible=!u.off&&dx*dx+dz*dz<900*900;}});
  STEAM.forEach(function(sp){sp.userData.lake=LAKE&&Math.hypot(sp.userData.x-LAKE.x,sp.userData.z-LAKE.z)<40;});
  QF.push(function(q2){STEAM.forEach(function(sp,n){sp.userData.off=q2==='low'&&n%2===1;});if(lanGlow)lanGlow.visible=lanGlow.visible;});
  MS_.total=Math.round(performance.now()-T0);INFO.tri=Math.round(TRI.n);(function(){var tt=tuftG.attributes.position.count/3,ct=cdG.attributes.position.count/3,lo=TRI.n;TUFTS.forEach(function(im){lo-=im.userData.n0*.6*tt;});CEDS.forEach(function(im){lo-=im.userData.n0*.58*ct;});for(var po in BIM)lo-=BIM[po].userData.n0*.3*BG[po].attributes.position.count/3;if(grassMesh&&grassMesh.geometry.index)lo-=grassMesh.geometry.index.count/3-grassLoTri;INFO.triLow=Math.round(lo);})();INFO.ms=MS_.total;window.__lmQJa=INFO;
  yield .96;

  return {steam:STEAM,
    frame:function(){for(var n=0;n<FRM.length;n++)FRM[n]();},
    sky:function(n){window.__night=!!n;for(var q2=0;q2<SKYF.length;q2++)SKYF[q2](n);},
    quality:function(q2){for(var n=0;n<QF.length;n++)QF[n](q2);}};
}
