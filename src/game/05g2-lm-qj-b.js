/* v17e-qb：第五章 5000 m～終點：中華電信陽明山衛星站（碟型天線）、菁礐古圳＋陶板牆、平菁街農村、平等里櫻花巷、鵝尾山梯田＋稻浪棧橋、平等國小
   寫法比照 05d：遊戲座標 x＝東、z＝−北；近景一律「里程＋左右＋離路距離」；自己用 hash() 的亂數；所有輔助都在 lmQJb 裡面。 */
function* lmQJb(G,X){
  var surfY=X.surfY,distRoad=X.distRoad,L=(N-1)*DS,FIN=L-60,i,k,u,v,a,b,MM=X.M;
  var sd=0;function rr(){return hash(++sd*1.618+.5+4417);}
  var T0=performance.now(),TRI={n:0},INS=[],SKYF=[],QF=[],FRM=[],q3={},q4={},MS_={};
  function hwA(ii){return HALF+X.WO(clamp(ii,0,N-1));}
  function at(s,lat,yo){var ii=Math.round(clamp(s,0,L)/DS);P(ii,lat,yo||0,q4);return {x:q4.x,z:q4.z,y:q4.y,rot:TH[ii],i:ii};}
  function lc(h){var c=new THREE.Color(h).convertSRGBToLinear();return [c.r,c.g,c.b];}
  function mix3(c1,c2,t){return [c1[0]+(c2[0]-c1[0])*t,c1[1]+(c2[1]-c1[1])*t,c1[2]+(c2[2]-c1[2])*t];}
  // ---------- 近景共用：最近路線列、側向、佔位、地面範圍 ----------
  var HSH={},CSZ=40;for(i=0;i<N;i++){var hk=Math.floor(PX[i]/CSZ)+','+Math.floor(PZ[i]/CSZ);(HSH[hk]||(HSH[hk]=[])).push(i);}
  function nearIdx(x,z,rad){var c0=Math.floor(x/CSZ),c1=Math.floor(z/CSZ),rc=Math.ceil((rad||40)/CSZ),bd=1e18,bj=-1;for(var a2=-rc;a2<=rc;a2++)for(var b2=-rc;b2<=rc;b2++){var arr=HSH[(c0+a2)+','+(c1+b2)];if(arr)for(var u2=0;u2<arr.length;u2++){var j=arr[u2],dx=x-PX[j],dz=z-PZ[j],d=dx*dx+dz*dz;if(d<bd){bd=d;bj=j;}}}return bj;}
  function latOf(j,x,z){return -(x-PX[j])*Math.sin(TH[j])+(z-PZ[j])*Math.cos(TH[j]);}
  var OCC={};function occK(x,z){return Math.floor(x/4)+','+Math.floor(z/4);}
  function occSet(x,z,w,d,rot){var c=Math.cos(rot),sn=Math.sin(rot);for(var a2=-w/2;a2<=w/2+2;a2+=2)for(var b2=-d/2;b2<=d/2+2;b2+=2)OCC[occK(x+a2*c-b2*sn,z+a2*sn+b2*c)]=1;if(X.occSet)X.occSet(x,z,w,d,rot);}
  function occ(x,z,w,d,rot){var c=Math.cos(rot),sn=Math.sin(rot);for(var a2=-w/2;a2<=w/2+2;a2+=2)for(var b2=-d/2;b2<=d/2+2;b2+=2){var px=x+a2*c-b2*sn,pz=z+a2*sn+b2*c;if(OCC[occK(px,pz)]||(X.occ&&X.occ(px,pz)))return true;}return false;}
  function gmm(x,z,w,d,rot){var c=Math.cos(rot),sn=Math.sin(rot),lo=1e9,hi=-1e9;[[-1,-1],[1,-1],[-1,1],[1,1],[0,0],[0,-1],[0,1],[-1,0],[1,0]].forEach(function(p){var Xq=x+p[0]*w/2*c-p[1]*d/2*sn,Zq=z+p[0]*w/2*sn+p[1]*d/2*c,h=surfY(Xq,Zq);lo=Math.min(lo,h);hi=Math.max(hi,h);});return [lo,hi];}
  function farOK(x,z,w,d,rot,m){var c=Math.cos(rot),sn=Math.sin(rot),ok=true;[[-1,-1],[1,-1],[-1,1],[1,1],[0,-1],[0,1],[-1,0],[1,0],[0,0]].forEach(function(p){if(distRoad(x+p[0]*w/2*c-p[1]*d/2*sn,z+p[0]*w/2*sn+p[1]*d/2*c,m+6)<m)ok=false;});return ok;}
  var CLEAR=[];   // 清樹區：{s0,s1,l0,l1}（里程範圍＋側向範圍）或 {x,z,r}
  function clearRect(s0,s1,l0,l1){CLEAR.push({s0:s0,s1:s1,l0:Math.min(l0,l1),l1:Math.max(l0,l1)});}
  function inClear(x,z,j){for(var u2=0;u2<CLEAR.length;u2++){var Zc=CLEAR[u2];if(Zc.x!==undefined){if(Math.hypot(x-Zc.x,z-Zc.z)<Zc.r)return true;continue;}var sj=j*DS;if(sj<Zc.s0||sj>Zc.s1)continue;var lt=latOf(j,x,z);if(lt>=Zc.l0&&lt<=Zc.l1)return true;}return false;}
  function sweepVeg(){var Mx=new THREE.Matrix4(),M2=new THREE.Matrix4(),cc=new THREE.Color(),rm=0;G.updateMatrixWorld(true);
    G.traverse(function(o){if(!o.isInstancedMesh)return;var m=o.material,key=(m.hasOwnProperty('customProgramCacheKey')?m.customProgramCacheKey():'')+'';if(!/^v10(w|cw|bb|g)/.test(key))return;
      for(var n=0;n<o.count;n++){o.getMatrixAt(n,Mx);var e=Mx.elements,x=e[12],z=e[14],j=nearIdx(x,z,60);if(j<0||!CLEAR.length)continue;if(inClear(x,z,j)){var Lq=o.count-1;o.getMatrixAt(Lq,M2);o.setMatrixAt(n,M2);if(o.instanceColor){o.getColorAt(Lq,cc);o.setColorAt(n,cc);}o.count--;n--;rm++;}}
      o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;});return rm;}
  // ---------- 合併幾何累積器（頂點色）＋矩陣小工具 ----------
  function Acc(){var Pp=[],Nn=[],Cc=[],I=[];
    return {add:function(g,m,col){var gg=g.clone();if(m)gg.applyMatrix4(m);var p=gg.attributes.position,n=gg.attributes.normal,base=Pp.length/3,ix=gg.index,c,q;
        for(q=0;q<p.count;q++){Pp.push(p.getX(q),p.getY(q),p.getZ(q));Nn.push(n.getX(q),n.getY(q),n.getZ(q));c=typeof col==='function'?col(p.getX(q),p.getY(q),p.getZ(q)):col;Cc.push(c[0],c[1],c[2]);}
        if(ix){for(q=0;q<ix.count;q++)I.push(base+ix.getX(q));}else{for(q=0;q<p.count;q++)I.push(base+q);}gg.dispose();},
      geo:function(){if(!Pp.length)return null;var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(Pp,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));g.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));g.setIndex(I);g.computeBoundingSphere();return g;},
      tris:function(){return I.length/3;}};}
  var _q=new THREE.Quaternion(),_e=new THREE.Euler(),_v=new THREE.Vector3(),_s=new THREE.Vector3(),_z=new THREE.Vector3(0,0,1);
  function MX(x,y,z,rx,ry,rz,sx,sy,sz){_e.set(rx||0,ry||0,rz||0,'YXZ');_q.setFromEuler(_e);return new THREE.Matrix4().compose(_v.set(x,y,z),_q,_s.set(sx===undefined?1:sx,sy===undefined?1:sy,sz===undefined?1:sz));}
  var UB=new THREE.BoxGeometry(1,1,1);
  function BM2(a,b2,w,h){var dx=b2[0]-a[0],dy=b2[1]-a[1],dz=b2[2]-a[2],len=Math.hypot(dx,dy,dz)||1e-3;_q.setFromUnitVectors(_z,_v.set(dx/len,dy/len,dz/len));var q0=_q.clone();return new THREE.Matrix4().compose(new THREE.Vector3((a[0]+b2[0])/2,(a[1]+b2[1])/2,(a[2]+b2[2])/2),q0,new THREE.Vector3(w,h===undefined?w:h,len));}
  var matV=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),matS=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:0x2c3034});
  var drM=new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  function addMesh(g,mat,cast){if(!g)return null;var m=new THREE.Mesh(g,mat);m.castShadow=!!cast;m.receiveShadow=true;G.add(m);TRI.n+=(g.index?g.index.count:g.attributes.position.count)/3;return m;}
  var KS=v10cKit(),KV=v10cKit(),KR=v10cKit(),KC=v10cKit(),KE=v10cKit(),BMt=v10cBldMat();   // KS 衛星站、KV 平菁街、KR 櫻花巷、KC 古圳＋棧橋、KE 國小（各自一個網格，視錐裁切才有用）
  function found(Kx,B,col){if(B.lo<B.hi-.15)Kx.box(B.x,B.lo-.7,B.z,B.w,B.hi-B.lo+.8,B.d,B.rot,lc(col||'#8d8b86'),0,null,5,B.hi,true);}
  function spot(s0,side,lat0,w,d,o){o=o||{};var sl=o.slope||5,mg=o.margin||9;
    for(var t=0;t<(o.tries||8);t++){var lat=side*(lat0+t*(o.stepOut||3.5)),dss=(t%2?1:-1)*Math.ceil(t/2)*(o.stepAlong||4),p=at(s0+dss,lat),rot=p.rot;
      if(occ(p.x,p.z,w+3,d+3,rot))continue;if(!farOK(p.x,p.z,w,d,rot,mg))continue;var g2=gmm(p.x,p.z,w,d,rot);if(g2[1]-g2[0]>sl)continue;
      occSet(p.x,p.z,w+3,d+3,rot);CLEAR.push({x:p.x,z:p.z,r:Math.hypot(w,d)/2+3});return {x:p.x,z:p.z,rot:rot,lo:g2[0],hi:g2[1],i:p.i,lat:lat,w:w,d:d};}
    return null;}
  function mkSign(text,bg,w,h,fs){var tex=cvs(256,Math.round(256*h/w),function(g,W,Hh){g.fillStyle=bg;g.fillRect(0,0,W,Hh);g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(5,5,W-10,Hh-10);g.fillStyle='#fff';g.font='bold '+(fs||48)+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,W/2,Hh/2+2);});
    var m=new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide});SIGNM2.push(m);return m;}
  var SIGNM2=[];
  function board(text,x,z,w,h,bg,up,fs){var j=nearIdx(x,z,80);if(j<0)return;var gy=surfY(x,z),dx=PX[j]-x,dz=PZ[j]-z,ry=Math.atan2(dx,dz),cy=gy+(up||2.4)+h/2;
    var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mkSign(text,bg,w,h,fs));m.position.set(x,cy,z);m.rotation.y=ry;G.add(m);
    var pm=new THREE.Mesh(new THREE.BoxGeometry(.18,cy-gy+.4,.18),new THREE.MeshLambertMaterial({color:C(0x777777)}));var ox=Math.cos(ry)*w*.38,oz=-Math.sin(ry)*w*.38;
    [-1,1].forEach(function(sg){var p2=pm.clone();p2.position.set(x+ox*sg,gy-.2+(cy-gy+.4)/2,z+oz*sg);G.add(p2);});TRI.n+=28;}
  // 貼地薄片（照 05d 的 drape：以 (s,lat) 範圍取格點、依地面高度貼地、頂點色含透明度）
  function drape(s0,lat0,rs,rl,step,lift,fn,ml,rect){var cols=Math.ceil(2*rl/step)+1,ds=Math.max(1,Math.round(step/DS)),rows=Math.ceil(2*rs/DS/ds)+1,pos=[],col=[],idx=[],ok=[],i0=Math.round((s0-rs)/DS),r2,c2;
    for(r2=0;r2<rows;r2++)for(c2=0;c2<cols;c2++){var ii=clamp(i0+r2*ds,0,N-1),lt=lat0-rl+c2*step,o={r:1,g:1,b:1,a:0};P(ii,lt,0,q3);var nrm=Math.hypot((ii*DS-s0)/rs,(lt-lat0)/rl);fn(ii*DS,lt,nrm,q3,o);
      var good=o.a>.02&&Math.abs(lt)>=(ml||9)&&(rect||nrm<1.05);pos.push(q3.x,surfY(q3.x,q3.z)+lift,q3.z);col.push(o.r,o.g,o.b,o.a);ok.push(good);}
    for(r2=0;r2<rows-1;r2++)for(c2=0;c2<cols-1;c2++){var a0=r2*cols+c2,b0=a0+1,c0=a0+cols,d0=c0+1;if(!(ok[a0]||ok[b0]||ok[c0]||ok[d0]))continue;idx.push(a0,c0,b0,b0,c0,d0);}
    if(!idx.length)return null;var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,4));g.setIndex(idx);g.computeVertexNormals();
    var ia=g.index.array,t0=ia[0],t1=ia[1],t2=ia[2],ux=pos[t1*3]-pos[t0*3],uz=pos[t1*3+2]-pos[t0*3+2],vx=pos[t2*3]-pos[t0*3],vz=pos[t2*3+2]-pos[t0*3+2];
    if(uz*vx-ux*vz<0){for(var u2=0;u2<ia.length;u2+=3){var tq=ia[u2+1];ia[u2+1]=ia[u2+2];ia[u2+2]=tq;}}g.computeVertexNormals();g.computeBoundingSphere();return g;}
  var WALLS=['#efe9dc','#e6dcc6','#d8cdb4','#f1ece0','#dcd2bc'],TINS=['#7f9aa8','#6d8f84','#a9a9a4','#8e9aa4','#9c6a52'];
  var ALL_B=0;
  // 紅磚老屋／白牆紅瓦屋／鐵皮農舍
  function brickHouse(B,n){var K=KV,hh=3.2,cs=Math.cos(B.rot),sn=Math.sin(B.rot);found(K,B,'#8d8b86');K.box(B.x,B.hi,B.z,B.w,hh,B.d,B.rot,lc(['#a8523a','#9c4a34','#b0593f'][n%3]),8,lc('#8a8478'),5,B.hi);
    K.gable(B.x,B.hi+hh,B.z,B.w,B.d,2.3,B.rot,lc(['#9a3e2c','#8c3a2a','#a64632'][n%3]),7,.8);
    K.box(B.x+cs*(B.w*.5+1.4),B.hi,B.z+sn*(B.w*.5+1.4),2.8,2.2,B.d*.7,B.rot,lc('#8f8f8a'),0,lc('#7c7c78'),5,B.hi);K.gable(B.x+cs*(B.w*.5+1.4),B.hi+2.2,B.z+sn*(B.w*.5+1.4),2.8,B.d*.7,.7,B.rot,lc('#6d8f84'),5,.3);   // 側邊小披屋（鐵皮）
    K.box(B.x-cs*B.w*.25,B.hi+hh+1.6,B.z-sn*B.w*.25,.7,2.2,.7,B.rot,lc('#8c3a2a'),8,lc('#7a3a2e'),5,B.hi);ALL_B++;}
  function whiteHouse(B,n){var K=KV,fl=1+(n%3===0?1:0),hh=fl*3.1,cs=Math.cos(B.rot),sn=Math.sin(B.rot);found(K,B,'#8d8b86');K.box(B.x,B.hi,B.z,B.w,hh,B.d,B.rot,lc(WALLS[n%WALLS.length]),1,lc('#8f8c86'),5,B.hi);
    K.hip(B.x,B.hi+hh,B.z,B.w,B.d,fl>1?2.4:2.0,B.rot,lc(n%2?'#a54a35':'#9a3e2c'),7,.8);K.box(B.x+cs*B.w*.3,B.hi+hh+1.4,B.z+sn*B.w*.3,.8,1.8,.8,B.rot,lc('#8f8c86'),0,null,5,B.hi);ALL_B++;}
  function tinHouse(B,n){var K=KV,hh=3.0;found(K,B,'#8d8b86');K.box(B.x,B.hi,B.z,B.w,hh,B.d,B.rot,lc(WALLS[(n+2)%WALLS.length]),1,lc('#8f8c86'),5,B.hi);K.gable(B.x,B.hi+hh,B.z,B.w,B.d,1.5,B.rot,lc(TINS[n%TINS.length]),5,.5);ALL_B++;}
  function shedB(B,col){var K=KV;found(K,B,'#8d8b86');K.box(B.x,B.hi,B.z,B.w,2.6,B.d,B.rot,lc(col),0,lc(col),5,B.hi);K.gable(B.x,B.hi+2.6,B.z,B.w,B.d,.9,B.rot,lc(col),5,.25);ALL_B++;}
  var STEAM=[];
  yield .05;

  // ================= 1. 中華電信陽明山衛星站（約 6500 m）：碟型天線 4 座＋格架鐵塔＋機房＋圍牆；夜晚紅色航空警示燈 =================
  var STA=null,BEACON=[],DISHN=0;
  (function(){var best=null,bs=1e9;
    for(var sg=-1;sg<=1;sg+=2)for(var s0=6380;s0<=6640;s0+=10)for(var lt=30;lt<=84;lt+=6){var p=at(s0,sg*lt),g2=gmm(p.x,p.z,34,34,p.rot);if(!farOK(p.x,p.z,34,34,p.rot,22)||occ(p.x,p.z,34,34,p.rot))continue;
      var sc=(g2[1]-g2[0])*1.0+lt*.05+Math.abs(s0-6500)*.012;if(sc<bs){bs=sc;best={x:p.x,z:p.z,rot:p.rot,side:sg,s:s0,lat:lt,lo:g2[0],hi:g2[1]};}}
    if(!best)return;STA=best;clearRect(best.s-80,best.s+80,best.side>0?3:-(best.lat+48),best.side>0?best.lat+48:-3);   /* v17.1：路邊到天線之間清樹，讓碟型天線看得到 */var C0=best,cs=Math.cos(C0.rot),sn=Math.sin(C0.rot),sg2=C0.side;
    function loc(uu,vv){return [C0.x+uu*cs+vv*sg2*(-sn),C0.z+uu*sn+vv*sg2*cs];}
    var A=Acc();
    // 碟型天線：拋物面（Lathe）＋邊框環＋背面肋條＋饋源支架；基座柱＋底座；朝南（+z）仰角約 55°
    function dish(uu,vv,R,az){var pp=loc(uu,vv),cx=pp[0],cz=pp[1],gC=surfY(cx,cz),mx=gC;for(var q=0;q<12;q++){var an=q/12*6.283,gg=surfY(cx+Math.cos(an)*R*.9,cz+Math.sin(an)*R*.9);if(gg>mx)mx=gg;}
      var yc=Math.max(gC+9,mx+R*.82+2.4),tilt=.62,F=.7*R,dep=R*R/(2.8*R),Md=MX(cx,yc,cz,tilt,az,0);function put(g,lm,col){A.add(g,new THREE.Matrix4().multiplyMatrices(Md,lm||new THREE.Matrix4()),col);}
      var prof=[];for(q=0;q<=8;q++){var r=R*q/8;prof.push(new THREE.Vector2(r,r*r/(2.8*R)));}
      put(new THREE.LatheGeometry(prof,22),null,function(x,y,z){var rr2=Math.hypot(x-cx,z-cz);return lc('#f4f5f6');});
      put(new THREE.TorusGeometry(R,.16+R*.012,5,26).rotateX(Math.PI/2).translate(0,dep,0),null,lc('#dfe2e4'));
      put(new THREE.CylinderGeometry(R*.1,R*.14,R*.2,10).translate(0,-R*.1,0),null,lc('#bfc3c7'));   // 背面輪轂
      for(q=0;q<8;q++){var an2=q/8*6.283,cA=Math.cos(an2),sA=Math.sin(an2);put(UB,BM2([cA*R*.12,-R*.1,sA*R*.12],[cA*R*.98,dep-.25,sA*R*.98],.22+R*.012,.22+R*.012),lc('#c4c8cc'));}
      for(q=0;q<4;q++){var an3=q/4*6.283+.78,cB=Math.cos(an3),sB=Math.sin(an3);put(UB,BM2([cB*R*.98,dep,sB*R*.98],[0,F,0],.14+R*.006,.14+R*.006),lc('#8a9096'));}
      put(new THREE.CylinderGeometry(R*.045,R*.07,R*.12,8).translate(0,F,0),null,lc('#7d848a'));put(new THREE.CylinderGeometry(R*.16,R*.16,.1,10).translate(0,F+R*.07,0),null,lc('#e9ebec'));
      // 基座：圓柱塔＋頂部機艙（箱）＋底座環
      var rp=2.2+R*.07;A.add(new THREE.CylinderGeometry(rp*.85,rp,yc-gC+1.6,12).translate(cx,(yc+gC-1.6)/2-.5,cz),null,lc('#d3d0c8'));
      A.add(new THREE.CylinderGeometry(rp*1.9,rp*2.1,1.8,14).translate(cx,mx+.0,cz),null,lc('#b9b6ae'));
      A.add(UB,MX(cx,yc-1.0,cz,0,az,0,rp*2.6,2.6,rp*2.6),lc('#e4e2dc'));
      BEACON.push([cx,yc+R*.5+1,cz]);DISHN++;CLEAR.push({x:cx,z:cz,r:R*.9+6});}
    dish(-52,8,15,.15);dish(-14,26,12,-.1);dish(26,10,10,.05);dish(58,24,8,-.18);
    // 格架鐵塔（紅白相間）＋頂燈
    (function(){var pp=loc(86,-6),cx=pp[0],cz=pp[1],g0=surfY(cx,cz),H=40,lv=7,w0=3.4,w1=1.0,pts=[];
      for(var l=0;l<=lv;l++){var t=l/lv,hw2=(w0+(w1-w0)*t)/2,y=g0-1+(H+1)*t;pts.push([[-hw2,y,-hw2],[hw2,y,-hw2],[hw2,y,hw2],[-hw2,y,hw2]].map(function(c){return [cx+c[0]*cs-c[2]*sn,c[1],cz+c[0]*sn+c[2]*cs];}));}
      for(l=0;l<lv;l++){var colw=l%2?lc('#c9362b'):lc('#e8e8e4');for(k=0;k<4;k++){var k2=(k+1)%4;A.add(UB,BM2(pts[l][k],pts[l+1][k],.34,.34),colw);A.add(UB,BM2(pts[l][k],pts[l][k2],.18,.18),colw);A.add(UB,BM2(pts[l][k],pts[l+1][k2],.14,.14),colw);}}
      A.add(UB,MX(cx,g0+.2,cz,0,0,0,5,.8,5),lc('#a9a6a0'));A.add(new THREE.CylinderGeometry(.08,.08,6,5).translate(cx,g0+H+3,cz),null,lc('#c9362b'));
      BEACON.push([cx,g0+H+6.2,cz],[cx,g0+H*.5,cz]);CLEAR.push({x:cx,z:cz,r:12});})();
    // 機房（白牆平屋頂＋雷達罩球）、警衛室、設備小屋
    function bld(uu,vv,w,d,hh,col){var pp=loc(uu,vv),rot=C0.rot,g2=gmm(pp[0],pp[1],w,d,rot),B={x:pp[0],z:pp[1],rot:rot,lo:g2[0],hi:g2[1],w:w,d:d};found(KS,B,'#9a978f');KS.box(B.x,B.hi,B.z,w,hh,d,rot,lc(col),1,lc('#9a9a96'),5,B.hi);KS.box(B.x,B.hi+hh,B.z,w+.4,.5,d+.4,rot,lc('#d5d3cc'),0,lc('#a8a7a2'),5,B.hi+hh);CLEAR.push({x:B.x,z:B.z,r:Math.hypot(w,d)/2+4});occSet(B.x,B.z,w+2,d+2,rot);return B;}
    var B1=bld(-8,-8,24,11,6.4,'#f0eee8');A.add(new THREE.SphereGeometry(2.6,10,7,0,6.283,0,1.571).translate(B1.x+cs*5,B1.hi+7.3,B1.z+sn*5),null,lc('#f7f8f8'));
    for(k=0;k<3;k++)KS.box(B1.x-cs*(4+k*3.2),B1.hi+7.3,B1.z-sn*(4+k*3.2),2,1.1,1.6,B1.rot,lc('#b6b9bb'),0,lc('#a0a4a6'),5,B1.hi+7);
    var B2=bld(30,-10,12,8,3.6,'#e6e2d8');KS.gable(B2.x,B2.hi+3.6+.5,B2.z,B2.w,B2.d,1.2,B2.rot,lc('#7f8a90'),5,.4);
    var B3=bld(-34,-14,6,4,3.0,'#dcd8cc');KS.gable(B3.x,B3.hi+3.5,B3.z,6,4,1.0,B3.rot,lc('#9a4a36'),7,.4);   // 警衛室
    // 圍牆（鐵絲網）沿路正面、大門
    var fp=[];for(u=-92;u<=92;u+=5){var pp=loc(u,-26);if(distRoad(pp[0],pp[1],14)<8.5)continue;fp.push([pp[0],surfY(pp[0],pp[1]),pp[1],u]);}
    fp.forEach(function(f,n){A.add(UB,MX(f[0],f[1]+1.1,f[2],0,0,0,.12,2.4,.12),lc('#7d858a'));var g=fp[n+1];if(g&&g[3]-f[3]<=5.1){[.5,2.0].forEach(function(hy){A.add(UB,BM2([f[0],f[1]+hy,f[2]],[g[0],g[1]+hy,g[2]],.07,.07),lc('#7e868b'));});A.add(UB,BM2([f[0],f[1]+1.2,f[2]],[g[0],g[1]+1.2,g[2]],.02,1.4),lc('#6e7870'));}});
    var gp=loc(-12,-26);[-3.5,3.5].forEach(function(o){var gx=gp[0]+cs*o,gz=gp[1]+sn*o;A.add(UB,MX(gx,surfY(gx,gz)+1.4,gz,0,0,0,.8,3,.8),lc('#9a4a36'));});
    // 路燈（庭院）
    var lampPts=[];[-60,-30,0,30,60].forEach(function(uu){var pp=loc(uu,-18),gy=surfY(pp[0],pp[1]);A.add(UB,MX(pp[0],gy+3.3,pp[1],0,0,0,.14,6.6,.14),lc('#6a6e70'));lampPts.push(pp[0],gy+6.8,pp[1]);});
    [[-52,8,15],[-14,26,12],[26,10,10],[58,24,8]].forEach(function(dp){var pp=loc(dp[0],dp[1]-dp[2]*.5),gy=surfY(pp[0],pp[1]);lampPts.push(pp[0],gy+1.2,pp[1]);});   // 天線底部投光
    var lg=points(lampPts,3.5,0xfff0c8,false,G);lg.visible=false;SKYF.push(function(n){lg.visible=!!n;});
    var gm=addMesh(A.geo(),matS,true);SKYF.push(function(n){matS.emissive.setHex(n?0x101214:0x2c3034);});
    // 路邊招牌
    var bp=at(C0.s-24,sg2*(hwA(C0.i)+3.2));board('中華電信 陽明山衛星站',bp.x,bp.z,7.4,1.7,'#1d5aa8',1.7,40);
    window.__lmQBsta={s:C0.s,lat:sg2*C0.lat,side:sg2};})();
  var bcM=new THREE.MeshBasicMaterial({color:0x550505,toneMapped:false}),bcG=new THREE.SphereGeometry(.5,8,6),BCM=[];
  BEACON.forEach(function(b3){var m=new THREE.Mesh(bcG,bcM);m.position.set(b3[0],b3[1],b3[2]);G.add(m);BCM.push(m);TRI.n+=24;});
  var bcPts=[];BEACON.forEach(function(b3){bcPts.push(b3[0],b3[1],b3[2]);});var bcGlow=BEACON.length?points(bcPts,7,0xff2418,false,G):null;if(bcGlow)bcGlow.visible=false;
  var NIGHT=false;SKYF.push(function(n){NIGHT=!!n;bcM.color.setRGB(n?4:.35,n?.12:.03,n?.08:.03);});
  FRM.push(function(){var on=NIGHT&&((performance.now()/1000)%1.7)<1.0;if(bcGlow)bcGlow.visible=on;if(NIGHT)bcM.color.setRGB(on?4:.35,on?.12:.03,on?.08:.03);});
  yield .2;

  // ================= 2. 菁礐古圳（約 7040～7250 m 路旁）：石砌小水圳＋陶板拼貼意象牆（藍色水流＋藍鵲） =================
  (function(){var s0=7040,s1=7250,sgBest=1,bsc=1e9;
    [-1,1].forEach(function(sg){var sc=0;for(var s=s0;s<=s1;s+=30){var h0=hwA(Math.round(s/DS)),p1=at(s,sg*(h0+4.6)),p2=at(s,sg*(h0+14));sc+=Math.abs(surfY(p1.x,p1.z)-surfY(p2.x,p2.z));}if(sc<bsc){bsc=sc;sgBest=sg;}});
    var sg=sgBest,pts=[];for(var s=s0;s<=s1;s+=4){var ii=Math.round(s/DS),p=at(s,sg*(hwA(ii)+4.8));pts.push({x:p.x,z:p.z,g:surfY(p.x,p.z)});}
    for(var pass=0;pass<3;pass++)for(k=1;k<pts.length-1;k++)pts[k].g=(pts[k-1].g+pts[k].g*2+pts[k+1].g)/4;
    var W=Acc();
    for(k=0;k<pts.length-1;k++){var p0=pts[k],p1=pts[k+1],dx=p1.x-p0.x,dz=p1.z-p0.z,len=Math.hypot(dx,dz),rot=Math.atan2(dz,dx),mx=(p0.x+p1.x)/2,mz=(p0.z+p1.z)/2,gm=(p0.g+p1.g)/2,px=-Math.sin(rot),pz=Math.cos(rot);
      [-1,1].forEach(function(o,n){var col=mix3(lc('#8a8478'),lc('#6f6a5e'),hash(k*3.1+n*7.7));KC.box(mx+px*o*.92,gm-.6,mz+pz*o*.92,len+.12,1.25,.34,rot,col,0,lc('#a39e92'),5,gm);});
      KC.box(mx,gm-.7,mz,len+.12,.4,1.6,rot,lc('#6f6a5e'),0,null,5,gm);
      W.add(UB,MX(mx,gm+.34,mz,0,-rot,0,len+.12,.06,1.5),lc('#4aa7cf'));}
    // 石板小橋（兩座）
    [7098,7192].forEach(function(bs){var ii=Math.round(bs/DS),p=at(bs,sg*(hwA(ii)+4.8)),g=surfY(p.x,p.z);KC.box(p.x,g+.35,p.z,1.9,.22,3.0,p.rot,lc('#9a9488'),0,lc('#b0aa9e'),5,g);});
    var wm=new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x0a2a3a});wm.emissiveIntensity=.0;var wmesh=addMesh(W.geo(),wm,false);
    SKYF.push(function(n){setC(wm.emissive,n?0x0a3050:0x0b4a66);wm.emissiveIntensity=n?.35:.12;});
    // 陶板牆：長 18 m、高 3 m，面向路，離路中心 hw+10 m 以外
    var ws=7142,wl=hwA(Math.round(ws/DS))+11,B=null;
    for(var t=0;t<8&&!B;t++){var p=at(ws+(t%2?1:-1)*Math.ceil(t/2)*8,sg*(wl+t*1.5)),g2=gmm(p.x,p.z,18,3,p.rot);if(!farOK(p.x,p.z,18,3,p.rot,hwA(p.i)+5)||occ(p.x,p.z,19,4,p.rot)||g2[1]-g2[0]>2.6)continue;B={x:p.x,z:p.z,rot:p.rot,lo:g2[0],hi:g2[1],w:18,d:.6,i:p.i,lat:sg*(wl+t*1.5)};occSet(p.x,p.z,20,6,p.rot);}
    if(B){found(KC,B,'#8d8578');KC.box(B.x,B.hi,B.z,18.4,3.3,.7,B.rot,lc('#b98866'),0,lc('#a8765a'),5,B.hi);KC.box(B.x,B.hi+3.3,B.z,18.8,.28,1.0,B.rot,lc('#7a4a36'),0,lc('#8a5640'),5,B.hi);
      var tex=cvs(1536,256,function(g,Wd,Ht){var gr=g.createLinearGradient(0,0,0,Ht);gr.addColorStop(0,'#e8f1f4');gr.addColorStop(.55,'#cfe6ea');gr.addColorStop(1,'#9fcfd6');g.fillStyle=gr;g.fillRect(0,0,Wd,Ht);
        for(var r=0;r<7;r++){g.beginPath();var y0=Ht*.5+r*Ht*.085;g.moveTo(0,y0);for(var x=0;x<=Wd;x+=24)g.lineTo(x,y0+Math.sin(x/130+r*1.3)*18+Math.sin(x/47+r)*5);g.lineTo(Wd,Ht);g.lineTo(0,Ht);g.closePath();g.fillStyle=['#58b4d8','#3b9bd0','#2f86c4','#1f6fb4','#2a7ec0','#175a9c','#0f4684'][r];g.globalAlpha=.9;g.fill();}g.globalAlpha=1;
        g.fillStyle='#4f8a4a';g.beginPath();g.ellipse(120,70,70,18,.5,0,6.283);g.ellipse(190,100,60,15,-.3,0,6.283);g.ellipse(1380,60,80,18,-.4,0,6.283);g.ellipse(1300,95,60,14,.2,0,6.283);g.fill();
        g.strokeStyle='#6b4a2f';g.lineWidth=9;g.beginPath();g.moveTo(1536,110);g.quadraticCurveTo(1300,100,1100,150);g.stroke();
        function magpie(x,y,sc,flip,fly){g.save();g.translate(x,y);g.scale(sc*(flip?-1:1),sc);
          g.fillStyle='#1c4fa6';g.beginPath();g.moveTo(-170,18);g.quadraticCurveTo(-90,-12,-10,6);g.lineTo(-10,26);g.quadraticCurveTo(-90,36,-170,24);g.closePath();g.fill();   // 長尾
          g.fillStyle='#f4f6f8';[[-168,19],[-150,17],[-132,16]].forEach(function(p){g.fillRect(p[0],p[1],6,9);});   // 尾端白斑
          g.fillStyle='#2362c4';g.beginPath();g.ellipse(14,16,48,24,-.12,0,6.283);g.fill();   // 身體
          g.fillStyle='#17408a';g.beginPath();g.ellipse(6,10,36,15,.15,0,6.283);g.fill();
          if(fly){g.fillStyle='#1c58b4';g.beginPath();g.moveTo(-6,2);g.quadraticCurveTo(10,-70,70,-80);g.quadraticCurveTo(48,-36,30,6);g.closePath();g.fill();g.fillStyle='#f4f6f8';g.fillRect(52,-70,14,6);}
          g.fillStyle='#16171c';g.beginPath();g.arc(60,-2,23,0,6.283);g.fill();   // 黑頭
          g.fillStyle='#f4f6f8';g.beginPath();g.ellipse(55,-18,9,4.5,.1,0,6.283);g.fill();   // 頭頂白斑
          g.fillStyle='#d9392b';g.beginPath();g.moveTo(80,-5);g.lineTo(106,2);g.lineTo(80,8);g.closePath();g.fill();   // 紅嘴
          g.fillStyle='#fff';g.beginPath();g.arc(66,-6,3.5,0,6.283);g.fill();g.fillStyle='#000';g.beginPath();g.arc(67,-6,1.8,0,6.283);g.fill();
          g.strokeStyle='#d9392b';g.lineWidth=4;g.beginPath();g.moveTo(10,38);g.lineTo(6,56);g.moveTo(24,38);g.lineTo(26,56);g.stroke();g.restore();}
        magpie(380,92,1.15,false,true);magpie(800,150,.95,true,false);magpie(1180,86,1.05,false,false);
        g.strokeStyle='rgba(95,52,32,.55)';g.lineWidth=2;for(var x=0;x<=Wd;x+=64){g.beginPath();g.moveTo(x,0);g.lineTo(x,Ht);g.stroke();}for(var y=0;y<=Ht;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(Wd,y);g.stroke();}
        for(x=0;x<Wd;x+=64)for(y=0;y<Ht;y+=64){g.fillStyle='rgba('+(hash(x*.31+y*.7)>.5?'255,230,200':'60,30,10')+','+(.02+hash(x+y*3.3)*.1)+')';g.fillRect(x+2,y+2,60,60);}});
      tex.anisotropy=4;var mm=new THREE.MeshLambertMaterial({map:tex,side:THREE.DoubleSide,emissive:0x000000}),mp=new THREE.Mesh(new THREE.PlaneGeometry(17.6,2.9),mm);
      var nx=-sg*(-Math.sin(B.rot)),nz=-sg*Math.cos(B.rot);mp.position.set(B.x+nx*.37,B.hi+1.75,B.z+nz*.37);mp.rotation.y=Math.atan2(nx,nz);G.add(mp);TRI.n+=2;
      SKYF.push(function(n){mm.color.setScalar(n?.55:1);mm.emissive.setRGB(n?.07:0,n?.09:0,n?.1:0);});
      var lp=[];[-8.6,0,8.6].forEach(function(o){lp.push(B.x+Math.cos(B.rot)*o+nx*1.6,B.hi+3.9,B.z+Math.sin(B.rot)*o+nz*1.6);});var lgp=points(lp,5,0xffe2b0,false,G);lgp.visible=false;SKYF.push(function(n){lgp.visible=!!n;});
      CLEAR.push({x:B.x,z:B.z,r:16});}
    clearRect(s0,s1,sg>0?3:-14,sg>0?14:-3);
    var bp=at(7062,sg*(hwA(Math.round(7062/DS))+2.8));board('菁礐古圳',bp.x,bp.z,4.6,1.4,'#1b6b3a',1.5);
    window.__lmQBcanal={side:sg,mural:!!B};})();
  yield .3;

  // ================= 3. 平菁街（7730 m 起，路寬 7 m）：菜田、農舍、紅磚老屋、竹林、塑膠布棚 =================
  var NFIELD=0;
  function field(s0,side,lat0,rs,rl,kind){
    for(var t=0;t<9;t++){var lat=side*(lat0+t*4),dss=(t%2?1:-1)*Math.ceil(t/2)*6,sc=s0+dss,p=at(sc,lat);if(occ(p.x,p.z,rs*2,rl*2,p.rot))continue;
      var ok=true,mn=1e9,mx=-1e9;for(var a2=-1;a2<=1;a2++)for(var b2=-1;b2<=1;b2++){var q=at(sc+a2*rs*.9,lat+b2*rl*.9);if(distRoad(q.x,q.z,20)<9.5){ok=false;}var yy=surfY(q.x,q.z);mn=Math.min(mn,yy);mx=Math.max(mx,yy);}
      if(!ok||mx-mn>4.2)continue;
      var cfg={veg:[.2,.46,.16],cab:[.34,.58,.2],leaf:[.16,.4,.18],soil:[.34,.24,.16]}[kind==='cab'?'cab':kind==='leaf'?'leaf':'veg'];
      var g=drape(sc,lat,rs,rl,4,.28,function(s2,lt,nrm,pw,o){var edge=Math.min(1,Math.min(rs-Math.abs(s2-sc),rl-Math.abs(lt-lat))/1.6+0.01),rim=edge<.8,rowv=Math.abs(((s2*.55)%1)-.5)<.28,n3=vnoise(pw.x/3,pw.z/3,92),mixv=vnoise(pw.x/40,pw.z/40,93);
          if(kind==='soil'){o.r=lin(rim?.3:.3+.06*n3);o.g=lin(rim?.25:.21+.05*n3);o.b=lin(rim?.15:.14);}
          else{o.r=lin(rim?.34:(rowv?cfg[0]+.1*mixv:.34));o.g=lin(rim?.28:(rowv?cfg[1]+.15*n3:.28));o.b=lin(rim?.15:(rowv?cfg[2]:.16));}
          o.a=edge<=0?0:1;},9,true);
      if(!g)continue;addMesh(g,drM,false);occSet(p.x,p.z,rs*2,rl*2,p.rot);clearRect(sc-rs-3,sc+rs+3,lat-rl-3,lat+rl+3);NFIELD++;return true;}
    return false;}
  for(k=0;k<26;k++){var fs=7760+k*58+rr()*20;if(fs>9250)break;field(fs,k%2?1:-1,10+rr()*8,9+rr()*7,6+rr()*3,['veg','cab','leaf','soil','veg'][k%5]);}
  // 房子：每種型式輪流
  var HS=[],TPS=['b','w','t','b','b','w','t','w'];for(k=0;k<40;k++)HS.push([7780+k*37+rr()*10,k%2?1:-1,13+rr()*3,TPS[k%8]]);
  HS.forEach(function(h,n){var tp=h[3],w=tp==='b'?9+rr()*3:tp==='w'?9+rr()*3:8+rr()*4,d=tp==='b'?6.5+rr()*1.5:6+rr()*2,B=spot(h[0],h[1],h[2]-4+d/2,w,d,{slope:6,tries:12,stepOut:2.5,margin:7.5});if(!B)return;if(tp==='b')brickHouse(B,n);else if(tp==='w')whiteHouse(B,n);else tinHouse(B,n);
    if(rr()<.5){var B2=spot(h[0]+14,h[1],h[2]+2,5+rr()*3,4+rr()*2,{slope:4,tries:6,stepOut:3,margin:7.5});if(B2)shedB(B2,TINS[n%TINS.length]);}});
  // 塑膠布棚（半圓管）
  var TUN=Acc(),tunG=new THREE.CylinderGeometry(1.7,1.7,15,8,1,true,0,Math.PI);
  for(k=0;k<9;k++){var ts=7830+k*150+rr()*40,side2=k%2?1:-1,pT=at(ts,side2*(18+rr()*6)),gT=gmm(pT.x,pT.z,15,4,pT.rot);if(occ(pT.x,pT.z,16,5,pT.rot)||!farOK(pT.x,pT.z,15,4,pT.rot,13)||gT[1]-gT[0]>2)continue;
    occSet(pT.x,pT.z,17,6,pT.rot);for(var tt=-1;tt<=1;tt++){var ox=-Math.sin(pT.rot)*tt*4.4,oz=Math.cos(pT.rot)*tt*4.4;TUN.add(tunG,MX(pT.x+ox,gT[1]+.05,pT.z+oz,Math.PI/2*0,-pT.rot,Math.PI/2,1,1,1),lc('#e9eeea'));}clearRect(ts-12,ts+12,side2*(18-4)-6,side2*(18+8)+6);}
  addMesh(TUN.geo(),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,opacity:.86}),false);
  // 竹林（instanced）
  var bamG=(function(){var P2=[],C2=[];function tri(a3,b3,c3,col){[a3,b3,c3].forEach(function(vv){P2.push(vv[0],vv[1],vv[2]);C2.push(col[0],col[1],col[2]);});}
    function blob(cx2,cy,cz,rx,ry,col){for(var k3=0;k3<6;k3++){var aa=k3/6*6.2832+cx2*3,ca=Math.cos(aa),sa=Math.sin(aa),tipx=cx2+ca*rx*1.5,tipz=cz+sa*rx*1.5,wx=-sa*.16,wz=ca*.16;tri([cx2+wx,cy,cz+wz],[cx2-wx,cy,cz-wz],[tipx,cy-.55,tipz],col);tri([cx2-wx,cy,cz-wz],[cx2+wx,cy,cz+wz],[tipx,cy-.55,tipz],[col[0]*.8,col[1]*.8,col[2]*.8]);}}
    for(var u2=0;u2<4;u2++){var an=u2*2.4,ox=Math.cos(an)*(.3+.2*(u2%3)),oz=Math.sin(an)*(.3+.2*(u2%3)),hh=7+((u2*37)%5)*.9,lean=.4*(u2%2?1:-1),w=.055,tx=ox+lean,tz=oz+lean*.4;
      [[w,0],[0,w],[-w,0],[0,-w]].forEach(function(o,k4,arr){var o2=arr[(k4+1)%4];tri([ox+o[0],0,oz+o[1]],[tx+o[0],hh,tz+o[1]],[ox+o2[0],0,oz+o2[1]],[.55,.62,.25]);tri([ox+o2[0],0,oz+o2[1]],[tx+o[0],hh,tz+o[1]],[tx+o2[0],hh,tz+o2[1]],[.55,.62,.25]);});
      for(var lf=0;lf<3;lf++){var ly=hh-.4-lf*1.5,ang=u2*1.3+lf*2.1,rad=.55+lf*.12;blob(tx+Math.cos(ang)*rad*.5,ly,tz+Math.sin(ang)*rad*.5,.95-lf*.06,.42,[.32+.1*(lf%2),.58,.17]);}}
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P2,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C2,3));g.computeVertexNormals();return g;})();
  var bamM=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),bamCap=46,bam=new THREE.InstancedMesh(bamG,bamM,bamCap);bam.count=0;bam.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(bamCap*3),3);
  for(k=0;k<2200&&bam.count<bamCap;k++){var sb=7740+rr()*1560,sd2=rr()<.5?-1:1,lt=sd2*(9+rr()*22);if(vnoise(sb/70,sd2*2.3,194)<.46)continue;var pb=at(sb,lt);if(occ(pb.x,pb.z,3,3,0)||distRoad(pb.x,pb.z,18)<7.2||inClear(pb.x,pb.z,pb.i))continue;
    var sc3=.75+rr()*.5;dummy.position.set(pb.x,surfY(pb.x,pb.z)-.1,pb.z);dummy.rotation.set(0,rr()*6.28,0);dummy.scale.set(sc3,sc3*(.9+rr()*.3),sc3);dummy.updateMatrix();bam.setMatrixAt(bam.count,dummy.matrix);var cv=.85+rr()*.3;tmpC.setRGB(cv,cv,cv*.95);bam.setColorAt(bam.count++,tmpC);}
  (function(){var cs2=at(8500,0);bam.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(cs2.x,PY[Math.round(8500/DS)],cs2.z),1100);})();
  bam.frustumCulled=true;bam.receiveShadow=true;G.add(bam);var bamN=bam.count;TRI.n+=bamN*176;INS.push({m:bam,n:bamN,t:176,lo:.25});
  SKYF.push(function(n){bamM.color.setScalar(n?.5:1);});
  yield .45;

  // ================= 4. 平等里櫻花巷（約 9300～9900 m）：兩側寒櫻（粉紅樹冠）、落花、紅瓦老屋、暖色燈籠路燈 =================
  var SAK0=9290,SAK1=9900;
  var sakG=function(vr){var A=Acc(),br=lc('#4d3328'),pk=[lc('#f8a6bf'),lc('#f28db0'),lc('#ec7aa0'),lc('#fab9cd'),lc('#e8689a')];
    A.add(new THREE.CylinderGeometry(.14,.3,3.2,5,1,true).translate(0,1.6,0),null,br);
    var Bl=vr?[[0,3.6,0,1.7],[1.2,3.3,.4,1.3],[-1.15,3.4,-.3,1.35],[.3,4.5,-.7,1.2],[-.3,4.3,.9,1.2],[.8,4.5,.9,.95]]:[[0,3.5,.1,1.6],[1.3,3.5,-.2,1.25],[-1.2,3.3,.4,1.3],[.5,4.5,.5,1.15],[-.5,4.5,-.6,1.15],[1.0,4.3,-.9,.95]];
    Bl.forEach(function(b3,n){var ico=new THREE.IcosahedronGeometry(b3[3],0);ico.scale(1,.82,1);ico.rotateY(n*1.1+vr);var base=pk[(n*2+vr+(n>5?1:0))%5];A.add(ico,MX(b3[0],b3[1],b3[2]),function(x,y,z){var t=clamp((y-b3[1])/b3[3]*.5+.5,0,1);return [base[0]*(.86+.2*t),base[1]*(.86+.2*t),base[2]*(.88+.18*t)];});});
    return A.geo();};
  var sakM=new THREE.MeshLambertMaterial({vertexColors:true}),SAKI=[];
  var sakPos=[[],[]],lanPos=[];
  function nearLamp(s0,sg0){var L2=X.LAMPS||[];for(var q=0;q<L2.length;q++)if(L2[q].sd===sg0&&Math.abs(L2[q].i*DS-s0)<5)return true;return false;}   // v17.1：路燈旁 5 m 內不種前排櫻花（夜晚路燈光暈會把樹照白）
  for(var sg=-1;sg<=1;sg+=2){for(var s=SAK0+(sg>0?0:4);s<SAK1;s+=8.2+rr()*2){var ii=Math.round(s/DS),hh2=hwA(ii),lt=sg*(hh2+3.6+rr()*1.1),p=at(s,lt);if(occ(p.x,p.z,3,3,0)&&false)continue;if(distRoad(p.x,p.z,16)<hh2+2.5)continue;if(nearLamp(s,sg))continue;sakPos[(sg>0?1:0)].push([p.x,p.z,s,lt,.78+rr()*.3,rr()*6.28,rr()]);}}
  // 後排（較遠、較稀疏），讓兩旁像櫻花隧道一樣厚
  var sakBack=[];for(var sg3=-1;sg3<=1;sg3+=2)for(var s3=SAK0+10;s3<SAK1-10;s3+=24+rr()*6){var i3=Math.round(s3/DS),lt3=sg3*(hwA(i3)+9.5+rr()*3),p3=at(s3,lt3);if(distRoad(p3.x,p3.z,16)<hwA(i3)+7)continue;sakBack.push([p3.x,p3.z,s3,lt3,.95+rr()*.3,rr()*6.28,rr()]);}
  var allSak=[];sakPos[0].forEach(function(t){allSak.push(t);});sakPos[1].forEach(function(t){allSak.push(t);});allSak.sort(function(p,r){return p[2]-r[2];});
  var orderSak=allSak.filter(function(t,n){return n%2===0;}).concat(allSak.filter(function(t,n){return n%2===1;}));
  var orderBack=sakBack.filter(function(t,n){return n%2===0;}).concat(sakBack.filter(function(t,n){return n%2===1;}));
  function mkSak(list,vr,lo){var gm=sakG(vr),cap=Math.max(1,list.length),im=new THREE.InstancedMesh(gm,sakM,cap);im.count=0;im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3);
    list.forEach(function(t){var y=surfY(t[0],t[1]);dummy.position.set(t[0],y-.25,t[1]);dummy.rotation.set(0,t[5],0);dummy.scale.set(t[4],t[4]*(.9+t[6]*.3),t[4]);dummy.updateMatrix();im.setMatrixAt(im.count,dummy.matrix);var cv=.9+t[6]*.2;tmpC.setRGB(cv,cv*(.93+.1*t[6]),cv*(.95+.08*(1-t[6])));im.setColorAt(im.count++,tmpC);});
    var c0=at((SAK0+SAK1)/2,0);im.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(c0.x,PY[Math.round((SAK0+SAK1)/2/DS)],c0.z),520);im.frustumCulled=true;im.castShadow=false;im.receiveShadow=true;G.add(im);var nt=gm.index.count/3;TRI.n+=im.count*nt;INS.push({m:im,n:im.count,t:nt,lo:lo});SAKI.push(im);return im;}
  var hf1=Math.ceil(orderSak.length/2),hf2=Math.ceil(orderBack.length/2);mkSak(orderSak.slice(0,hf1),0,.7);mkSak(orderSak.slice(hf1),1,0);mkSak(orderBack.slice(0,hf2),1,.7);mkSak(orderBack.slice(hf2),0,0);
  clearRect(SAK0-20,SAK1+10,-16,16);
  SKYF.push(function(n){sakM.emissive.setRGB(n?.025:.09,n?.008:.035,n?.015:.055);sakM.color.setScalar(n?.68:1);   /* v17.1：夜晚自發光調低，靠近路燈不再被 bloom 照白 */});
  // 落花：地面粉紅色塊（路肩外側），集中在樹下
  [-1,1].forEach(function(sg4){var arr=sg4>0?sakPos[1]:sakPos[0];
    var g=drape((SAK0+SAK1)/2,sg4*6.4,(SAK1-SAK0)/2,4.2,1.6,.2,function(s2,lt,nrm,pw,o){var hw3=hwA(Math.round(s2/DS)),al=Math.abs(lt);if(al<hw3+.85){o.a=0;return;}var dm=1e9;for(var q=0;q<arr.length;q++){var ds=Math.abs(arr[q][2]-s2);if(ds<dm)dm=ds;}
        var n1=vnoise(pw.x/4.5,pw.z/4.5,201),n2=vnoise(pw.x/1.4,pw.z/1.4,202),pat=smoothstep(.42,.7,n1)*(.55+.45*n2),near=1-smoothstep(1.5,5.5,dm);var k5=clamp(pat*(.55+.5*near),0,1);o.r=lin(.97);o.g=lin(.62+.14*n2);o.b=lin(.74+.1*n2);o.a=k5>.18?Math.min(.88,k5*1.1):0;},hwA(Math.round(((SAK0+SAK1)/2)/DS))+.8,true);
    addMesh(g,drM,false);});
  // 燈籠路燈（每 3～4 棵樹一座，離路 hw+2.6 m）
  var lanT=[],lanP=[];[-1,1].forEach(function(sg5){for(var s5=SAK0+10+(sg5>0?9:0);s5<SAK1-4;s5+=27){var i5=Math.round(s5/DS),p5=at(s5,sg5*(hwA(i5)+2.7));if(distRoad(p5.x,p5.z,9)<hwA(i5)+2.2)continue;var gy=surfY(p5.x,p5.z);KR.box(p5.x,gy-.2,p5.z,.12,3.4,.12,0,lc('#3e3a36'),0,null,5,gy,true);KR.box(p5.x,gy+3.15,p5.z,.7,.16,.7,0,lc('#3e3a36'),0,null,5,gy+3.1,true);lanT.push([p5.x,gy+2.85,p5.z]);lanP.push(p5.x,gy+2.85,p5.z);}});
  var lanM2=new THREE.MeshBasicMaterial({color:0xd8c8a0,toneMapped:false}),lanG2=new THREE.BoxGeometry(.42,.52,.42),lanI2=new THREE.InstancedMesh(lanG2,lanM2,Math.max(1,lanT.length));lanT.forEach(function(l,n){dummy.position.set(l[0],l[1],l[2]);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);dummy.updateMatrix();lanI2.setMatrixAt(n,dummy.matrix);});lanI2.count=lanT.length;
  (function(){var c0=at((SAK0+SAK1)/2,0);lanI2.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(c0.x,PY[Math.round((SAK0+SAK1)/2/DS)],c0.z),520);})();lanI2.frustumCulled=true;G.add(lanI2);TRI.n+=lanT.length*12;
  var lanGlow2=points(lanP,2,0xffb25a,false,G);lanGlow2.visible=false;SKYF.push(function(n){lanGlow2.visible=!!n;lanM2.color.setRGB(n?1.35:.85,n?.9:.78,n?.45:.62);});
  // 紅瓦老屋（櫻花巷兩側，樹後面）
  var RH=[[9318,1],[9352,-1],[9398,1],[9440,-1],[9486,1],[9524,-1],[9578,1],[9628,-1],[9676,1],[9722,-1],[9770,1],[9812,-1]];
  RH.forEach(function(h,n){var w=9+rr()*3,d=6.5+rr()*1.5,B=spot(h[0],h[1],hwA(Math.round(h[0]/DS))+13+d/2,w,d,{slope:4.5,tries:12,stepOut:3.2,stepAlong:5});if(!B)return;var K=KR,hh=3.1,cs=Math.cos(B.rot),sn=Math.sin(B.rot),fl=n%4===3?2:1;
    found(K,B,'#8d8b86');if(n%2===0){K.box(B.x,B.hi,B.z,w,hh*fl,d,B.rot,lc('#a8523a'),8,lc('#8a8478'),5,B.hi);}else{K.box(B.x,B.hi,B.z,w,hh*fl,d,B.rot,lc(WALLS[n%5]),1,lc('#8f8c86'),5,B.hi);}
    K.gable(B.x,B.hi+hh*fl,B.z,w,d,2.4,B.rot,lc(n%3?'#a63f2c':'#963a28'),7,.9);K.box(B.x+cs*w*.28,B.hi+hh*fl+1.6,B.z+sn*w*.28,.75,2.0,.75,B.rot,lc('#8f8c86'),0,null,5,B.hi);
    ALL_B++;});
  yield .62;

  // ================= 5. 鵝尾山梯田＋稻浪棧橋（約 9880～10190 m 路旁坡地） =================
  var TERR=null;
  (function(){var ta=9885,tb=10170,sgBest=1,bs=-1e9;
    [-1,1].forEach(function(sg){var sc=0;for(var s=ta;s<=tb;s+=35){var h0=hwA(Math.round(s/DS)),p1=at(s,sg*(h0+10)),p2=at(s,sg*(h0+40));sc+=surfY(p2.x,p2.z)-surfY(p1.x,p1.z)-Math.abs(surfY(p2.x,p2.z)-surfY(p1.x,p1.z))*0;}
      if(Math.abs(sc)>bs){bs=Math.abs(sc);sgBest=sg;}});
    var sg=-1,up=1,K=6,BW=8,lat0=8,step=4,pr=[];
    for(var s=ta;s<=tb;s+=step){var ii=Math.round(s/DS),hh=hwA(ii),row=[];for(var kb=0;kb<=K;kb++){var lt=sg*(hh+lat0+kb*BW),p=at(s,lt),yy=-1e9,y0=1e9;for(var q=0;q<5;q++){var lt2=sg*(hh+lat0+(kb-.5)*BW+q*BW/4*(1)),pp=at(s,kb===0&&q===0?lt:lt2);var g=surfY(pp.x,pp.z);if(g>yy)yy=g;if(g<y0)y0=g;}row.push({x:p.x,z:p.z,top:yy,bot:y0,lat:lt});}pr.push(row);}
    // 每層高度：沿 s 平滑、並確保往外一階比一階高（上坡）或低（下坡）至少 .6 m
    var nR=pr.length,dirU=0;for(k=0;k<nR;k++)dirU+=pr[k][K].top-pr[k][0].top;dirU=1;
    var Hh=[];for(var kb2=0;kb2<K;kb2++){var arr=[];for(k=0;k<nR;k++)arr.push(dirU>0?Math.max(pr[k][kb2].top,pr[k][kb2+1].top):Math.min(pr[k][kb2].top,pr[k][kb2+1].top));
      for(var pass=0;pass<3;pass++)for(k=1;k<nR-1;k++)arr[k]=(arr[k-1]+arr[k]*2+arr[k+1])/4;Hh.push(arr);}
    for(kb2=1;kb2<K;kb2++)for(k=0;k<nR;k++){var need=Hh[kb2-1][k]+dirU*1.6;if(dirU>0&&Hh[kb2][k]<need)Hh[kb2][k]=need;if(dirU<0&&Hh[kb2][k]>need)Hh[kb2][k]=need;}
    TERR={sg:sg,Hh:Hh,pr:pr,K:K,BW:BW,lat0:lat0,ta:ta,tb:tb,step:step,dirU:dirU};
    // 面：每層一條；顏色用貼圖（稻田／水田／成熟稻浪）
    function ricetex(kind){return cvs(256,256,function(g,Wd,Ht){var bgc={rice:'#4fae35',ripe:'#d2b84c',water:'#8cc2d0',young:'#94cf55'}[kind];g.fillStyle=bgc;g.fillRect(0,0,Wd,Ht);
        for(var r=0;r<64;r++){var x=r*4+2;g.strokeStyle=kind==='water'?'rgba(255,255,255,'+(.1+hash(r)*.25)+')':(r%2?'rgba(40,90,25,.35)':'rgba(190,220,110,.28)');g.lineWidth=kind==='water'?1.5:2.2;g.beginPath();g.moveTo(x,0);g.lineTo(x+(hash(r*3.1)-.5)*3,Ht);g.stroke();}
        for(r=0;r<260;r++){g.fillStyle=kind==='water'?'rgba(255,255,255,'+hash(r*7.1)*.2+')':(hash(r)>.5?'rgba(255,248,170,.18)':'rgba(30,80,20,.2)');g.fillRect(hash(r*1.7)*Wd,hash(r*2.9)*Ht,6+hash(r)*10,2);}});}
    var kinds=['water','rice','young','water','rice','ripe'],mats={};kinds.forEach(function(kd){if(!mats[kd]){var tx=ricetex(kd);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;mats[kd]=new THREE.MeshLambertMaterial({map:tx,side:THREE.DoubleSide});}});
    var tops={},risers=Acc();
    for(kb2=0;kb2<K;kb2++){var kd=kinds[kb2%kinds.length],pos=[],uv=[],idx=[],cnt=0;
      for(k=0;k<nR;k++){var rA=pr[k][kb2],rB=pr[k][kb2+1],y=Hh[kb2][k]+.18;pos.push(rA.x,y,rA.z,rB.x,y,rB.z);uv.push(k*step/6,kb2*1.3,k*step/6,kb2*1.3+1.3);if(k>0){var b0=(k-1)*2;idx.push(b0,b0+1,b0+2,b0+1,b0+3,b0+2);}}
      var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
      var ia=g.index.array,ny=0,nn=g.attributes.normal;for(var q=0;q<nn.count;q++)ny+=nn.getY(q);if(ny<0){for(var u2=0;u2<ia.length;u2+=3){var tq=ia[u2+1];ia[u2+1]=ia[u2+2];ia[u2+2]=tq;}g.computeVertexNormals();}g.computeBoundingSphere();
      var mesh=addMesh(g,mats[kd],false);
      // 田埂擋土牆（石砌／草坡）：每層外緣垂直面，從這層頂到下一層頂（或地面）
      for(k=0;k<nR-1;k++){var rA2=pr[k][kb2+1],rB2=pr[k+1][kb2+1],yA=Hh[kb2][k]+.18,yB=Hh[kb2][k+1]+.18,yA2=kb2+1<K?Hh[kb2+1][k]+.18:yA+dirU*.7,yB2=kb2+1<K?Hh[kb2+1][k+1]+.18:yB+dirU*.7;
        var lo1=Math.min(yA,yA2),lo2=Math.min(yB,yB2),hi1=Math.max(yA,yA2),hi2=Math.max(yB,yB2);if(kb2+1===K){lo1=Math.min(yA,pr[k][K].bot)-.5;lo2=Math.min(yB,pr[k+1][K].bot)-.5;hi1=yA;hi2=yB;}
        var cl=mix3(lc('#9a9684'),lc('#7f9060'),hash(k*1.3+kb2)*.8);pushQuad(risers,[rA2.x,lo1,rA2.z],[rA2.x,hi1,rA2.z],[rB2.x,hi2,rB2.z],[rB2.x,lo2,rB2.z],cl);}
      for(var ek=0;ek<2;ek++){var kr=ek?nR-1:0,ea=pr[kr][kb2],eb=pr[kr][kb2+1],ey=Hh[kb2][kr]+.18,el=Math.min(ea.bot,eb.bot)-.5;pushQuad(risers,[ea.x,el,ea.z],[ea.x,ey,ea.z],[eb.x,ey,eb.z],[eb.x,el,eb.z],lc('#7b7a5e'));}
      // 面向路的最外側（第 0 層靠路那邊）下方裙邊
      if(kb2===0){for(k=0;k<nR-1;k++){var rA3=pr[k][0],rB3=pr[k+1][0];var yA3=Hh[0][k]+.18,yB3=Hh[0][k+1]+.18;pushQuad(risers,[rA3.x,Math.min(yA3,pr[k][0].bot)-.6,rA3.z],[rA3.x,yA3,rA3.z],[rB3.x,yB3,rB3.z],[rB3.x,Math.min(yB3,pr[k+1][0].bot)-.6,rB3.z],lc('#7b7a5e'));}}}
    function pushQuad(A2,a3,b3,c3,d3,col){var ua=new THREE.Vector3(b3[0]-a3[0],b3[1]-a3[1],b3[2]-a3[2]),va=new THREE.Vector3(c3[0]-a3[0],c3[1]-a3[1],c3[2]-a3[2]),nr=ua.cross(va).normalize();risers._q=risers._q||[];risers._q.push([a3,b3,c3,d3,col,nr]);}
    var Q=risers._q||[],rp=[],rn=[],rc=[],ri=[];Q.forEach(function(q){var b0=rp.length/3;[q[0],q[1],q[2],q[3]].forEach(function(p4){rp.push(p4[0],p4[1],p4[2]);rn.push(q[5].x,q[5].y,q[5].z);rc.push(q[4][0],q[4][1],q[4][2]);});ri.push(b0,b0+1,b0+2,b0,b0+2,b0+3);});
    if(ri.length){var rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(rp,3));rg.setAttribute('normal',new THREE.Float32BufferAttribute(rn,3));rg.setAttribute('color',new THREE.Float32BufferAttribute(rc,3));rg.setIndex(ri);rg.computeBoundingSphere();addMesh(rg,matV,false);}
    SKYF.push(function(n){for(var kk in mats)mats[kk].color.setScalar(n?.55:1);});
    clearRect(ta-10,tb+10,sg>0?3:-(lat0+K*BW+14),sg>0?lat0+K*BW+14:-3);
    // 稻浪：稻叢（三片交叉葉）散在稻田層上，金綠漸層
    var tg=Acc(),tuf=[];(function(){var gA=new THREE.BufferGeometry(),P2=[],N2=[],I2=[];function bl(cx2,cz2,an,h,w2,lean){var ca=Math.cos(an),sa=Math.sin(an),b0=P2.length/3;P2.push(cx2-ca*w2,0,cz2-sa*w2,cx2+ca*w2,0,cz2+sa*w2,cx2+lean*sa+0,h,cz2-lean*ca+0);N2.push(0,1,0,0,1,0,0,1,0);I2.push(b0,b0+1,b0+2);}
        for(var q=0;q<7;q++)bl(Math.cos(q*.9)*.12,Math.sin(q*.9)*.12,q*.45,.55+(q%3)*.12,.05,.18*(q%2?1:-1));gA.setAttribute('position',new THREE.Float32BufferAttribute(P2,3));gA.setAttribute('normal',new THREE.Float32BufferAttribute(N2,3));gA.setIndex(I2);
        var cw2=[];for(var q2=0;q2<P2.length/3;q2++){cw2.push(.55+(P2[q2*3+1]>.1?.35:0),.8,.25+(P2[q2*3+1]>.1?.0:0));}gA.setAttribute('color',new THREE.Float32BufferAttribute(cw2,3));TERR.tuftG=gA;})();
    var tcap=520,tI=new THREE.InstancedMesh(TERR.tuftG,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),tcap);tI.count=0;tI.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(tcap*3),3);
    for(k=0;k<5000&&tI.count<tcap;k++){var kb3=Math.floor(rr()*K),kd3=kinds[kb3%kinds.length];if(kd3==='water')continue;var sr=ta+10+rr()*(tb-ta-20),ir=Math.min(nR-1,Math.max(0,Math.round((sr-ta)/step))),ltr=hwA(Math.round(sr/DS))+lat0+kb3*BW+.8+rr()*(BW-1.6),pt=at(sr,sg*ltr),yy=Hh[kb3][ir]+.18;
      dummy.position.set(pt.x,yy,pt.z);dummy.rotation.set(0,rr()*6.28,0);var sz=.9+rr()*.7;dummy.scale.set(sz,sz*(kd3==='ripe'?1.25:1),sz);dummy.updateMatrix();tI.setMatrixAt(tI.count,dummy.matrix);
      var cc=kd3==='ripe'?[1.0,.88,.45]:kd3==='young'?[.85,1,.6]:[.7,.95,.55];tmpC.setRGB(cc[0]*(.85+rr()*.3),cc[1]*(.9+rr()*.2),cc[2]);tI.setColorAt(tI.count++,tmpC);}
    (function(){var c0=at((ta+tb)/2,sg*30);tI.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(c0.x,PY[Math.round((ta+tb)/2/DS)]+4,c0.z),260);})();tI.frustumCulled=true;tI.receiveShadow=false;G.add(tI);TRI.n+=tI.count*7;INS.push({m:tI,n:tI.count,t:7,lo:.0});
    // 木棧道＋稻浪棧橋：從路邊伸進梯田的木棧橋（含扶手、涼亭）＋沿第 2 層的橫向棧道
    var WD=Acc(),wood=[lc('#a9794e'),lc('#9a6a44'),lc('#b58558'),lc('#8e6140')];
    function grd(sc,lat){var ir=Math.min(nR-1,Math.max(0,Math.round((sc-ta)/step))),al=Math.abs(lat)-hwA(Math.round(sc/DS))-lat0,kb=clamp(Math.floor(al/BW),0,K-1);if(al<0){var pg=at(sc,lat);return surfY(pg.x,pg.z);}return Hh[kb][ir]+.18;}
    function deckY(sc,lat){var al=Math.abs(lat)-hwA(Math.round(sc/DS))-lat0;return grd(sc,lat)+(al<0?.55:1.05);}
    function plank(cx2,cy2,cz2,len,w2,yaw,pitch,col){WD.add(UB,MX(cx2,cy2,cz2,pitch,yaw,0,w2,.14,len),col);}
    var sB=ta+(tb-ta)*.42,ltStart=hwA(Math.round(sB/DS))+4.6,ltEnd=hwA(Math.round(sB/DS))+lat0+K*BW-8,pathPts=[];
    for(var lt3=ltStart;lt3<=ltEnd;lt3+=.7){var pp=at(sB,sg*lt3);pathPts.push([pp.x,pp.z,deckY(sB,sg*lt3),grd(sB,sg*lt3)]);}
        // 把高度平滑，避免跳階
    for(var ps=0;ps<6;ps++)for(k=1;k<pathPts.length-1;k++)pathPts[k][2]=(pathPts[k-1][2]+pathPts[k][2]*2+pathPts[k+1][2])/4;
    function railSeg(p0,p1,n){var dx=p1[0]-p0[0],dz=p1[1]-p0[1],yaw=Math.atan2(dx,dz),ln=Math.hypot(dx,dz),px=Math.cos(yaw),pz=-Math.sin(yaw),dy=p1[2]-p0[2],pit=-Math.atan2(dy,ln);
      var mx=(p0[0]+p1[0])/2,mz=(p0[1]+p1[1])/2,my=(p0[2]+p1[2])/2;plank(mx,my,mz,ln+.02,2.3,yaw,pit,wood[n%4]);
      [-1,1].forEach(function(o){WD.add(UB,BM2([p0[0]+px*o*1.1,p0[2]+1.0,p0[1]+pz*o*1.1],[p1[0]+px*o*1.1,p1[2]+1.0,p1[1]+pz*o*1.1],.08,.08),lc('#74492d'));
        if(n%3===0)WD.add(UB,BM2([p0[0]+px*o*1.1,Math.min(p0[2]-.5,(p0[3]===undefined?p0[2]-.9:p0[3])-.2),p0[1]+pz*o*1.1],[p0[0]+px*o*1.1,p0[2]+1.05,p0[1]+pz*o*1.1],.14,.14),lc('#6a4128'));});
}
    for(k=0;k<pathPts.length-1;k++){railSeg([pathPts[k][0],pathPts[k][1],pathPts[k][2]],[pathPts[k+1][0],pathPts[k+1][1],pathPts[k+1][2]],k);}
    // 末端涼亭（四柱＋四坡頂）
    var pe=pathPts[pathPts.length-1],yawE=Math.atan2(pathPts[pathPts.length-1][0]-pathPts[pathPts.length-2][0],pathPts[pathPts.length-1][1]-pathPts[pathPts.length-2][1]);
    WD.add(UB,MX(pe[0],pe[2],pe[1],0,yawE,0,5.4,.16,5.4),lc('#a9794e'));[[-2.3,-2.3],[2.3,-2.3],[2.3,2.3],[-2.3,2.3]].forEach(function(o){var cs3=Math.cos(yawE),sn3=Math.sin(yawE);WD.add(UB,MX(pe[0]+o[0]*cs3+o[1]*sn3,pe[2]+1.7,pe[1]-o[0]*sn3+o[1]*cs3,0,0,0,.22,3.4,.22),lc('#6a4128'));});
    WD.add(new THREE.ConeGeometry(4.2,1.7,4).rotateY(Math.PI/4+yawE),MX(pe[0],pe[2]+4.25,pe[1]),lc('#5a3e2c'));
    // 橫向棧道（沿 2～3 層之間，長 70 m）
    var sMid=ta+(tb-ta)*.55,s0w=sMid-34,s1w=sMid+36,lat2=hwA(Math.round(sMid/DS))+lat0+2*BW+BW*.5,cp=[];
    for(var sc2=s0w;sc2<=s1w;sc2+=2.2){var ppw=at(sc2,sg*lat2);cp.push([ppw.x,ppw.z,deckY(sc2,sg*lat2),grd(sc2,sg*lat2)]);}
    for(ps=0;ps<6;ps++)for(k=1;k<cp.length-1;k++)cp[k][2]=(cp[k-1][2]+cp[k][2]*2+cp[k+1][2])/4;
    for(k=0;k<cp.length-1;k++)railSeg(cp[k],cp[k+1],k+1);
    var wmesh2=addMesh(WD.geo(),matV,true);
    var bp2=at(ta+12,sg*(hwA(Math.round((ta+12)/DS))+3.2));board('鵝尾山梯田・稻浪棧橋',bp2.x,bp2.z,7.2,1.6,'#1b6b3a',1.7,38);
    window.__lmQBterr={side:sg,dirU:dirU,K:K,nR:nR};})();
  yield .8;

  // ================= 6. 平等國小（終點 10316 m 附近）：2～3 層白牆校舍、操場一角、校門、旗桿 =================
  (function(){var ss=10196,best=null,bsc=1e9;
    [-1,1].forEach(function(sg){var hh=hwA(Math.round(ss/DS)),p=at(ss,sg*(hh+17)),g2=gmm(p.x,p.z,46,13,p.rot);if(!farOK(p.x,p.z,46,13,p.rot,hh+5.5)||occ(p.x,p.z,48,15,p.rot))return;var sc=g2[1]-g2[0]+(TERR&&TERR.sg===sg?4:0);if(sc<bsc){bsc=sc;best={sg:sg,x:p.x,z:p.z,rot:p.rot,lo:g2[0],hi:g2[1],i:p.i};}});
    if(!best){[-1,1].forEach(function(sg){var hh=hwA(Math.round(ss/DS)),p=at(ss+30,sg*(hh+22)),g2=gmm(p.x,p.z,46,13,p.rot);var sc=g2[1]-g2[0];if(sc<bsc){bsc=sc;best={sg:sg,x:p.x,z:p.z,rot:p.rot,lo:g2[0],hi:g2[1],i:p.i};}});}
    var Bm=best,sg=Bm.sg,cs=Math.cos(Bm.rot),sn=Math.sin(Bm.rot),K=KE;Bm.w=46;Bm.d=13;Bm.hi=Math.max(Bm.hi,Bm.lo);occSet(Bm.x,Bm.z,50,17,Bm.rot);CLEAR.push({x:Bm.x,z:Bm.z,r:36});
    found(K,Bm,'#9a978f');var fl=3,fh=3.3,hh2=fl*fh;
    K.box(Bm.x,Bm.hi,Bm.z,46,hh2,13,Bm.rot,lc('#f1eee6'),1,lc('#b8b6b0'),5,Bm.hi);K.box(Bm.x,Bm.hi+hh2,Bm.z,46.6,.5,13.6,Bm.rot,lc('#d9d5c9'),0,lc('#a9a8a3'),5,Bm.hi+hh2);
    // 樓梯塔（紅褐色）＋水塔
    var tx=Bm.x+cs*14,tz=Bm.z+sn*14;K.box(tx,Bm.hi,tz,6.4,hh2+2.4,14.4,Bm.rot,lc('#c98a5e'),3,lc('#a0603e'),5,Bm.hi);K.box(tx,Bm.hi+hh2+2.4,tz,7,.5,15,Bm.rot,lc('#8a8478'),0,lc('#8a8478'),5,Bm.hi);
    K.cyl(Bm.x-cs*10,Bm.hi+hh2+.5,Bm.z-sn*10,1.5,2.4,10,lc('#b6bcc0'),0);
    // 第二棟（2 層，垂直接在後面）
    var wx=Bm.x-cs*16+(-sn)*sg*13,wz=Bm.z-sn*16+cs*sg*13;K.box(wx,Bm.hi,wz,13,6.6,24,Bm.rot,lc('#efebe0'),1,lc('#b8b6b0'),5,Bm.hi);K.box(wx,Bm.hi+6.6,wz,13.6,.4,24.6,Bm.rot,lc('#d9d5c9'),0,lc('#a9a8a3'),5,Bm.hi+6.6);
    // 紅色校名帶＋招牌（朝路面）
    var faceX=Bm.x+(-sn)*(-sg)*6.9,faceZ=Bm.z+cs*(-sg)*6.9;
    var stex=cvs(1024,128,function(g,Wd,Ht){g.fillStyle='#e8e4da';g.fillRect(0,0,Wd,Ht);g.fillStyle='#b3261e';g.fillRect(0,Ht-14,Wd,14);g.fillStyle='#1b3a6b';g.font='bold 76px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('臺北市北投區平等國民小學',Wd/2,Ht/2-6);}),smt=new THREE.MeshLambertMaterial({map:stex}),sp=new THREE.Mesh(new THREE.PlaneGeometry(20,2.5),smt);
    sp.position.set(faceX,Bm.hi+hh2-.6,faceZ);var nrm=[(-sn)*(-sg),cs*(-sg)];sp.rotation.y=Math.atan2(nrm[0],nrm[1]);sp.position.x+=nrm[0]*.03;sp.position.z+=nrm[1]*.03;G.add(sp);TRI.n+=2;SKYF.push(function(n){smt.color.setScalar(n?.65:1);});
    // 走廊遮雨（深色棚）
    // 操場一角：在主棟前方（較靠終點）的平地，紅色跑道＋綠色草皮＋圍網＋籃框
    var fw=46,fd=34,FB=null,cand=[[36,26],[40,32],[30,34],[44,36],[34,42],[48,28]];
    for(var ci=0;ci<cand.length&&!FB;ci++){var cx0=Bm.x+cs*cand[ci][0]+(-sn)*sg*cand[ci][1],cz0=Bm.z+sn*cand[ci][0]+cs*sg*cand[ci][1],g3=gmm(cx0,cz0,fw,fd,Bm.rot);
      if(farOK(cx0,cz0,fw,fd,Bm.rot,hwA(Bm.i)+3)&&g3[1]-g3[0]<8)FB={x:cx0,z:cz0,rot:Bm.rot,lo:g3[0],hi:Math.max(g3[1]-.5,g3[0]+.5),w:fw,d:fd};}
    
    if(FB){found(K,FB,'#9a978f');K.box(FB.x,FB.hi-.12,FB.z,fw,.14,fd,FB.rot,lc('#6e7a58'),0,lc('#6e7a58'),5,FB.hi,true);occSet(FB.x,FB.z,fw+2,fd+2,FB.rot);CLEAR.push({x:FB.x,z:FB.z,r:42});
      var ptex=cvs(512,384,function(g,Wd,Ht){g.fillStyle='#b6532f';g.fillRect(0,0,Wd,Ht);g.fillStyle='#5f9a45';g.beginPath();var rr0=Ht/2-48;g.moveTo(60+rr0,48);g.lineTo(Wd-60-rr0,48);g.arc(Wd-60-rr0,Ht/2,rr0,-1.571,1.571);g.lineTo(60+rr0,Ht-48);g.arc(60+rr0,Ht/2,rr0,1.571,4.712);g.closePath();g.fill();
        g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=3;for(var l=0;l<5;l++){g.beginPath();var o2=48-l*10;g.moveTo(60+rr0,o2);g.lineTo(Wd-60-rr0,o2);g.moveTo(60+rr0,Ht-o2);g.lineTo(Wd-60-rr0,Ht-o2);g.stroke();}
        g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=3;g.strokeRect(150,120,Wd-300,Ht-240);g.beginPath();g.moveTo(Wd/2,120);g.lineTo(Wd/2,Ht-120);g.stroke();g.beginPath();g.arc(Wd/2,Ht/2,28,0,6.283);g.stroke();});
      var pmt=new THREE.MeshLambertMaterial({map:ptex}),pm=new THREE.Mesh(new THREE.PlaneGeometry(fw-2,fd-2),pmt);pm.rotation.x=-Math.PI/2;pm.rotation.z=FB.rot;pm.position.set(FB.x,FB.hi+.14,FB.z);pm.rotation.order='YXZ';pm.rotation.set(-Math.PI/2,-FB.rot,0);G.add(pm);TRI.n+=2;SKYF.push(function(n){pmt.color.setScalar(n?.5:1);});
      // 圍網（四周）、籃框
      for(var e=-1;e<=1;e+=2){for(var uu=-fw/2;uu<=fw/2;uu+=6){K.box(FB.x+cs*uu+(-sn)*e*fd/2,FB.hi,FB.z+sn*uu+cs*e*fd/2,.12,3.2,.12,0,lc('#6c7378'),0,null,5,FB.hi,true);}
        K.box(FB.x+(-sn)*e*fd/2,FB.hi+3.0,FB.z+cs*e*fd/2,fw,.06,.06,FB.rot,lc('#6c7378'),0,null,5,FB.hi);}
      [-1,1].forEach(function(e){K.box(FB.x+cs*e*(fw/2-4),FB.hi,FB.z+sn*e*(fw/2-4),.2,3.6,.2,0,lc('#555'),0,null,5,FB.hi,true);K.box(FB.x+cs*e*(fw/2-5),FB.hi+3.4,FB.z+sn*e*(fw/2-5),1.4,.9,.08,FB.rot+Math.PI/2,lc('#f2f2f0'),0,null,5,FB.hi);});}
    // 校門（紅磚柱＋鐵門）、旗桿、圍牆
    var gp=at(Bm.i*DS-6,sg*(hwA(Bm.i)+7.4)),gg=surfY(gp.x,gp.z);K.box(gp.x-Math.cos(gp.rot)*3.2,gg,gp.z-Math.sin(gp.rot)*3.2,.9,2.8,.9,gp.rot,lc('#a8523a'),8,lc('#8a8478'),5,gg);K.box(gp.x+Math.cos(gp.rot)*3.2,gg,gp.z+Math.sin(gp.rot)*3.2,.9,2.8,.9,gp.rot,lc('#a8523a'),8,lc('#8a8478'),5,gg);
    var fx=Bm.x+(-sn)*(-sg)*11+cs*-19,fz=Bm.z+cs*(-sg)*11+sn*-19,fgy=surfY(fx,fz);K.box(fx,fgy-.2,fz,.16,9.8,.16,0,lc('#d8d8d6'),0,null,5,fgy,true);K.box(fx+cs*.9,fgy+8.6,fz+sn*.9,1.7,1.1,.04,Bm.rot,lc('#d12c2c'),0,null,5,fgy);
    // 低牆沿路
    for(var uu2=-26;uu2<=26;uu2+=3){var wp=at(Bm.i*DS+uu2,sg*(hwA(Bm.i)+5.6));var wy=surfY(wp.x,wp.z);if(Math.abs(uu2+6)<4.5)continue;if(distRoad(wp.x,wp.z,10)<hwA(wp.i)+4.8)continue;K.box(wp.x,wy-.3,wp.z,3.1,1.5,.3,wp.rot,lc('#d8d2c4'),0,lc('#b8b2a4'),5,wy);}
    var bp3=at(Bm.i*DS-18,sg*(hwA(Bm.i)+3.4));board('平等國小',bp3.x,bp3.z,5.2,1.5,'#1b3a6b',1.7,52);
    // 夜晚：教室走廊暖色光點
    var wl=[];for(var fl2=0;fl2<3;fl2++)for(var uu3=-20;uu3<=20;uu3+=5)if(hash(uu3*1.3+fl2*9.1)>.35)wl.push(Bm.x+cs*uu3+(-sn)*(-sg)*7.2,Bm.hi+1.6+fl2*fh,Bm.z+sn*uu3+cs*(-sg)*7.2);
    var wg=points(wl,5.5,0xfff0c0,false,G);wg.visible=false;SKYF.push(function(n){wg.visible=!!n;});
    window.__lmQBsch={side:sg,x:Bm.x,z:Bm.z,hi:Bm.hi,lo:Bm.lo};})();
  yield .9;

  // ================= 收尾：合併網格、清樹、畫質、夜晚 =================
  [[KS,0],[KV,1],[KR,1],[KC,1],[KE,1]].forEach(function(p){var kg=p[0].geo();if(kg){var km=new THREE.Mesh(kg,BMt);km.castShadow=p[1]===1;km.receiveShadow=true;G.add(km);TRI.n+=kg.attributes.position.count/3;}});
  var swept=sweepVeg();
  QF.push(function(q2){var f=q2==='low'?1:0;INS.forEach(function(o){var n0=o.n;if(o.m._n===undefined)o.m._n=n0;var want=q2==='low'?Math.floor(n0*o.lo):q2==='mid'?Math.floor(n0*(.5+o.lo*.5)):n0;if(o.lo===0&&q2==='low')want=0;o.m.count=want;});});
  var triLo=TRI.n,triMid=TRI.n;INS.forEach(function(o){triLo-=(o.n-Math.floor(o.n*o.lo))*o.t;triMid-=(o.n-Math.floor(o.n*(.5+o.lo*.5)))*o.t;});
  window.__lmQB={tri:Math.round(TRI.n),triMid:Math.round(triMid),triLo:Math.round(triLo),swept:swept,ms:Math.round(performance.now()-T0),dishes:DISHN,houses:ALL_B,fields:NFIELD,sakura:allSak.length+sakBack.length,ins:INS.map(function(o){return [o.n,o.t];}),side:{sta:window.__lmQBsta,canal:window.__lmQBcanal,terr:window.__lmQBterr,sch:window.__lmQBsch}};
  yield .97;
  return {steam:STEAM,
    frame:function(){for(var n=0;n<FRM.length;n++)FRM[n]();},
    sky:function(n){for(var q2=0;q2<SKYF.length;q2++)SKYF[q2](n);},
    quality:function(q2){for(var n=0;n<QF.length;n++)QF[n](q2);}};
}
