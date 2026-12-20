/* v17e-zb：第六章 4700 m～終點：外雙溪溪谷（溪水、石頭、小橋）、至善路沿街店家、故宮博物院正館＋牌坊（夜晚打燈）、台北盆地燈海＋101（大景點）
   本檔所有輔助函式／變數都寫在 lmZSb 裡面（共用作用域，避免跟別的小幫手撞名）。自己用 hash()，不動共用亂數。
   座標：遊戲 x＝東、z＝−北；左＝負 lat、右＝正 lat（路向西南，所以左＝南＝外雙溪，右＝北＝店家與故宮）。近景用「里程＋離路距離」，遠景用終點對齊的真實經緯度。 */
function* lmZSb(G,X){
  var HF=X.hf,surfY=X.surfY,hb=X.hb,distRoad=X.distRoad,L=(N-1)*DS,i,k,q,a,b;
  var sd=0;function rr(){return hash(++sd*2.399+.317);}
  var T0=performance.now(),MS_={};
  var SKYF=[],QF=[],FRM=[],MYM=[];   // MYM＝本檔建立的所有網格（統計面數用）
  var q3={},q4={},EX=PX[N-1],EZ=PZ[N-1];
  function ll(la,lo){return [(lo-121.549844)*111320*Math.cos(25.1*Math.PI/180)+EX,-((la-25.09995)*110574)+EZ];}   // 真實經緯度 → 遊戲 x,z（以第六章終點對齊；實測 s=2000～7000 吻合 ≤ 25 m）
  function at(s,lat,yo){var ii=Math.round(clamp(s,0,L)/DS);P(ii,lat,yo||0,q4);return {x:q4.x,z:q4.z,y:q4.y,rot:TH[ii],i:ii};}
  var KS=v10cKit(),KG=v10cKit(),KR=v10cKit(),KB=v10cKit(),BM=v10cBldMat(),lc=KS.lc;   // KS＝沿街店家、KG＝故宮牆身與基座、KR＝故宮／牌坊屋頂（夜晚另疊一層青綠泛光）、KB＝橋與護岸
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
  function drape(s0,lat0,rs,rl,step,lift,fn,ml,rect){var cols=Math.ceil(2*rl/step)+1,rows=Math.ceil(2*rs/DS/Math.max(1,Math.round(step/DS)))+1,ds=Math.max(1,Math.round(step/DS)),pos=[],col=[],idx=[],ok=[],i0=Math.round((s0-rs)/DS);
    for(var r2=0;r2<rows;r2++)for(var c2=0;c2<cols;c2++){var ii=clamp(i0+r2*ds,0,N-1),lt=lat0-rl+c2*step,o={r:1,g:1,b:1,a:0};P(ii,lt,0,q3);var nrm=Math.hypot((ii*DS-s0)/rs,(lt-lat0)/rl);fn(ii*DS,lt,nrm,q3,o);
      var good=o.a>.02&&Math.abs(lt)>=(ml||9)&&(rect||nrm<1.05);pos.push(q3.x,surfY(q3.x,q3.z)+lift,q3.z);col.push(o.r,o.g,o.b,o.a);ok.push(good);}
    for(r2=0;r2<rows-1;r2++)for(c2=0;c2<cols-1;c2++){var a0=r2*cols+c2,b0=a0+1,c0=a0+cols,d0=c0+1;if(!(ok[a0]||ok[b0]||ok[c0]||ok[d0]))continue;
      var sg=(lat0-rl+c2*step)>=0;if(sg)idx.push(a0,c0,b0,b0,c0,d0);else idx.push(a0,c0,b0,b0,c0,d0);}
    if(!idx.length)return null;var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,4));g.setIndex(idx);g.computeVertexNormals();
    var ia=g.index.array,t0=ia[0],t1=ia[1],t2=ia[2],ux=pos[t1*3]-pos[t0*3],uz=pos[t1*3+2]-pos[t0*3+2],vx=pos[t2*3]-pos[t0*3],vz=pos[t2*3+2]-pos[t0*3+2];
    if(uz*vx-ux*vz<0){for(var u=0;u<ia.length;u+=3){var tq=ia[u+1];ia[u+1]=ia[u+2];ia[u+2]=tq;}}g.computeVertexNormals();
    g.computeBoundingSphere();return g;}
  var TRI={n:0},TRC={n:0};   // TRI＝近景新增面數（含店家、溪、故宮…）、TRC＝遠景盆地（燈海／方塊）另計
  function addMesh(g,mat,cast,ro){if(!g)return null;var m=new THREE.Mesh(g,mat);m.castShadow=!!cast;m.receiveShadow=true;if(ro)m.renderOrder=ro;G.add(m);MYM.push(m);TRI.n+=(g.index?g.index.count:g.attributes.position.count)/3;return m;}
  function occAll(x,z,w,d,rot){if(occ(x,z,w,d,rot))return true;var c=Math.cos(rot),sn=Math.sin(rot);for(var a2=-w/2;a2<=w/2+1;a2+=3)for(var b2=-d/2;b2<=d/2+1;b2+=3)if(X.occ(x+a2*c-b2*sn,z+a2*sn+b2*c))return true;return false;}
  // 找地點：沿著 lat 往外推，直到離路夠遠、坡度夠緩、沒跟別的建物重疊（比照 05d）
  function spot(s0,side,lat0,w,d,o){o=o||{};var sl=o.slope||5,mg=o.margin||8.6;
    for(var t=0;t<(o.tries||8);t++){var lat=side*(lat0+t*(o.stepOut||3)),dss=(t%2?1:-1)*Math.ceil(t/2)*(o.stepAlong||5),p=at(s0+dss,lat),rot=p.rot;
      if(occAll(p.x,p.z,w+3,d+3,rot))continue;var cs=Math.cos(rot),sn=Math.sin(rot),ok=true;
      [[-1,-1],[1,-1],[-1,1],[1,1],[0,-1],[0,1],[-1,0],[1,0]].forEach(function(q){if(distRoad(p.x+q[0]*w/2*cs-q[1]*d/2*sn,p.z+q[0]*w/2*sn+q[1]*d/2*cs,mg+6)<mg)ok=false;});if(!ok)continue;
      var g2=gmm(p.x,p.z,w,d,rot);if(g2[1]-g2[0]>sl)continue;
      occSet(p.x,p.z,w+3,d+3,rot);CLEAR.push({x:p.x,z:p.z,r:Math.hypot(w,d)/2+2.5});return {x:p.x,z:p.z,rot:rot,lo:g2[0],hi:g2[1],i:p.i,lat:lat,w:w,d:d};}
    return null;}
  function found(Kx,B,col){if(B.lo<B.hi-.15)Kx.box(B.x,B.lo-.7,B.z,B.w,B.hi-B.lo+.8,B.d,B.rot,lc(col||'#8d8b86'),0,null,5,B.hi,true);}   // 下坡側露出的基礎
  function loc(B,a2,b2){var c=Math.cos(B.rot),s=Math.sin(B.rot);return [B.x+a2*c-b2*s,B.z+a2*s+b2*c];}   // 建物局部（a 沿路、b 向右）→ 世界
  // 招牌：貼圖畫字、MeshBasic（夜晚提亮）；夜晚再加暖色光暈點
  var SIGNM=[],SGL=[];
  function signTex(text,bg,fg,w,h,vert){return cvs(w,h,function(g,W,H){g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle=fg;g.lineWidth=Math.max(3,Math.min(W,H)*.05);g.strokeRect(g.lineWidth*1.2,g.lineWidth*1.2,W-g.lineWidth*2.4,H-g.lineWidth*2.4);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
    if(vert){var fs=Math.floor(W*.62);g.font='bold '+fs+'px "Noto Sans TC","Microsoft JhengHei",sans-serif';var n2=text.length,st=(H-W*.2)/n2;for(var u=0;u<n2;u++)g.fillText(text[u],W/2,W*.1+st*(u+.5));}
    else{g.font='bold '+Math.floor(H*.58)+'px "Noto Sans TC","Microsoft JhengHei",sans-serif';g.fillText(text,W/2,H/2+H*.03,W*.9);}});}
  function signMesh(tex,x,y,z,rot,w,h,glow){var m=new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide,toneMapped:false});SIGNM.push(m);var pl=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);pl.position.set(x,y,z);pl.rotation.y=Math.PI-rot;G.add(pl);MYM.push(pl);TRI.n+=2;
    if(glow!==false){var sn=Math.sin(rot),cn=Math.cos(rot);SGL.push(x+sn*.8,y,z-cn*.8);}return pl;}
  function signOn(B,text,bg,fg,w,h,y,out,vert,ao){var p=loc(B,ao||0,-(B.d/2+(out||.1)));return signMesh(signTex(text,bg,fg,Math.round(w*64),Math.round(h*64),vert),p[0],y,p[1],B.rot,w,h);}
  var LANT=[];   // 紅燈籠（含高度）
  var WALLS=['#e6dcc6','#d8cdb4','#cfc3a6','#efe6d6','#dcd2bc','#c9d3d0','#e2c9a8','#d6c2a0'],ROOFS=['#9a4a36','#566069','#7a4a3a','#4a5058','#6b3f33'];
  var NAMES=[['溪畔小館','#7a1f1a','#ffe9b0'],['山水茶坊','#1d4a3a','#f4e7b8'],['雙溪客棧','#3a2a1e','#f2d9a0'],['至善食堂','#a8321e','#fff2cf'],['晨光便利店','#1f5aa8','#ffffff'],['楓林餐廳','#5a1e1e','#ffd9a0'],['外雙溪活魚','#12466b','#fff2c8'],['竹影民宿','#2e4a2a','#f6edc0'],['聽濤咖啡','#33261c','#f0d8b0'],['溪口小吃','#8a2a14','#ffeec0'],['雲嶺茶莊','#24402e','#f2e8b8'],['故宮紀念品','#6b1f2a','#f6e2a8'],['山城雜貨','#244a6b','#ffffff'],['青山民宿','#3a4a2a','#f4ecc0']];
  var nameI=0;
  // 店家 2～4 層（一樓店面＋樓上窗、騎樓雨遮、屋頂水塔）
  function shop(B,fl,wc,nm){var K=KCUR,hh=fl*3.1+.4,c=Math.cos(B.rot),s=Math.sin(B.rot);found(K,B);K.box(B.x,B.hi,B.z,B.w,hh,B.d,B.rot,lc(wc),2,lc('#8f8c86'),5,B.hi);K.box(B.x,B.hi+hh,B.z,B.w+.2,.9,B.d+.2,B.rot,lc(wc),0,lc('#77756f'),5,B.hi+hh);
    var p=loc(B,0,-(B.d/2+.9));K.box(p[0],B.hi+3.45,p[1],B.w+.4,.22,2.0,B.rot,lc(['#b3261e','#2f6f4a','#caa23a','#2d5a8e'][nameI%4]),0,null,5,B.hi);   // 騎樓雨遮
    p=loc(B,-B.w*.25,B.d*.15);K.cyl(p[0],B.hi+hh+.9,p[1],1.05,1.9,8,lc('#a9aeb0'),5);   // 水塔
    p=loc(B,B.w*.22,B.d*.1);K.box(p[0],B.hi+hh+.9,p[1],2.6,2.2,2.4,B.rot,lc('#9aa2a6'),0,lc('#9aa2a6'),5,B.hi);   // 頂樓加蓋
    var n=NAMES[(nameI++)%NAMES.length];signOn(B,n[0],n[1],n[2],Math.min(7.5,B.w*.62),1.5,B.hi+3.45+.22+1.35,.35);
    if(B.w>11)signOn(B,n[0],n[1],n[2],1.4,3.4,B.hi+hh-2.2,.9,true,B.w*.4);
    ALL_B++;}
  // 民宅 2～3 層（二丁掛／洗石子外牆、瓦屋頂、陽台）
  function house(B,fl,wc,rc){var K=KCUR,hh=fl*3.0,c=Math.cos(B.rot),s=Math.sin(B.rot);found(K,B);K.box(B.x,B.hi,B.z,B.w,hh,B.d,B.rot,lc(wc),1,lc('#8f8c86'),5,B.hi);
    if(B.w>B.d*1.05)K.gable(B.x,B.hi+hh,B.z,B.w,B.d,2.2,B.rot,lc(rc),7,.7);else K.hip(B.x,B.hi+hh,B.z,B.w,B.d,2.1,B.rot,lc(rc),7,.7);
    var p=loc(B,B.w*.18,-(B.d/2+.7));K.box(p[0],B.hi+3.0,p[1],B.w*.42,.2,1.5,B.rot,lc('#d8d2c4'),0,null,5,B.hi+3.0);   // 二樓陽台
    p=loc(B,B.w*.18,-(B.d/2+1.4));K.box(p[0],B.hi+3.2,p[1],B.w*.42,.9,.1,B.rot,lc('#6b6a66'),0,null,5,B.hi+3.2);
    ALL_B++;}
  // 餐廳：二層、一樓大門面＋二樓挑簷（灰瓦）、燈籠一排、大招牌
  function restaurant(B,wc,nm){var K=KCUR,hh=3.6;found(K,B);K.box(B.x,B.hi,B.z,B.w,hh,B.d,B.rot,lc(wc),2,lc('#8b7d66'),5,B.hi);K.hip(B.x,B.hi+hh,B.z,B.w,B.d,1.0,B.rot,lc('#4a4f58'),7,1.6);
    var w2=B.w*.84,d2=B.d*.8,p=loc(B,0,0);K.box(p[0],B.hi+hh+.5,p[1],w2,3.0,d2,B.rot,lc(wc),3,lc('#8b7d66'),5,B.hi+hh+.5);K.hip(p[0],B.hi+hh+3.5,p[1],w2,d2,2.5,B.rot,lc('#3d4a52'),7,1.4);
    for(var u=-3;u<=3;u++){var pl=loc(B,u*B.w*.13,-(B.d/2+1.0));LANT.push([pl[0],B.hi+3.3,pl[1]]);}
    signOn(B,nm[0],nm[1],nm[2],Math.min(8,B.w*.5),1.7,B.hi+hh+.5+1.6,1.1);ALL_B++;}
  var ALL_B=0,HOT=[],KCUR=KS,KS2=v10cKit();
  yield .55;
  // ================= A. 外雙溪（路左＝南側）：礫石溪床＋淺溪水（流動的反光水面）＋大石頭＋石砌護岸＋固床工 =================
  // 溪中心線：在 5 個候選側向距離裡挑「離路面最低」的（溪谷自然落在窪地），再平滑、加彎曲；左側是小丘（約 5880～6140 m）時溪水淡出（像轉進山後）
  var SW=4730,SE=L-6,NR=Math.floor((SE-SW)/(2*DS)),rows=[],cand=[-15,-16.5,-18.5,-21,-25],raw=[],AVX=10;
  for(var j=0;j<=NR;j++){var ii=Math.round(SW/DS)+j*2,best=-16.5,bs=1e9;for(var ci=0;ci<cand.length;ci++){P(ii,cand[ci],0,q3);var gq=surfY(q3.x,q3.z)-PY[ii],sc=gq+.07*Math.abs(cand[ci]+16.5);if(sc<bs){bs=sc;best=cand[ci];}}raw.push(best);}
  for(j=0;j<=NR;j++){var sm=0,cn=0;for(var u=-AVX;u<=AVX;u++){var jj=j+u;if(jj<0||jj>NR)continue;sm+=raw[jj];cn++;}
    var ii2=Math.round(SW/DS)+j*2,lat=sm/cn+1.5*Math.sin(j*.075)+.8*Math.sin(j*.21+1);P(ii2,lat,0,q3);var gc=surfY(q3.x,q3.z)-PY[ii2];
    rows.push({i:ii2,s:ii2*DS,lat:lat,wb:8.4+1.2*Math.sin(j*.06+.7),ww:4.8+.9*Math.sin(j*.09+1.9),wob:1.1*Math.sin(j*.13),vis:smoothstep(1.5,.5,gc)});}
  function rowAt(s){return rows[clamp(Math.round((s-SW)/(2*DS)),0,NR)];}
  function ribbon(nc,fn,lift){var pos=[],col=[],uv=[],idx=[],ok=[];
    for(var j2=0;j2<=NR;j2++){var R=rows[j2];for(var c2=0;c2<=nc;c2++){var v=-1+2*c2/nc,o={lat:0,r:1,g:1,b:1,a:1};fn(R,v,j2,o);P(R.i,o.lat,0,q3);pos.push(q3.x,surfY(q3.x,q3.z)+lift,q3.z);col.push(o.r,o.g,o.b,o.a);uv.push(c2/nc,j2*.42);ok.push(o.a>.02);}}
    for(j2=0;j2<NR;j2++)for(c2=0;c2<nc;c2++){var a0=j2*(nc+1)+c2,b0=a0+1,c0=a0+nc+1,d0=c0+1;if(!(ok[a0]||ok[b0]||ok[c0]||ok[d0]))continue;idx.push(a0,b0,c0,b0,d0,c0);}
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,4));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();return g;}
  var bedM=new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
  var bedG=ribbon(8,function(R,v,j2,o){var av=Math.abs(v);o.lat=Math.min(-7.4,R.lat+v*R.wb);var P0=null;P(R.i,o.lat,0,q3);var n1=vnoise(q3.x/5,q3.z/5,201),n2=vnoise(q3.x/1.6,q3.z/1.6,202),n3=vnoise(q3.x/22,q3.z/22,203);
      var lt=.5+.22*n1+.12*n2,wetter=smoothstep(.85,.2,av);var r2=lt*(.96-.12*wetter),g2=lt*(.93-.1*wetter),b2=lt*(.84-.06*wetter);if(n3>.62){r2*=.85;g2*=.9;b2*=.88;}   // 灰褐礫石，近水處較暗
      o.r=lin(r2);o.g=lin(g2);o.b=lin(b2);o.a=R.vis*smoothstep(1.0,.72,av);},.32);
  var bedMesh=addMesh(bedG,bedM,false);QF.push(function(q2){bedMesh.visible=q2!=='low';});
  // 水面：貼圖（流動的細紋與天光反射）＋邊緣淡出（淺灘）
  var wtex=cvs(256,256,function(g,W,H){var gr=g.createLinearGradient(0,0,W,0);gr.addColorStop(0,'#4f9aa0');gr.addColorStop(.5,'#6bb0b2');gr.addColorStop(1,'#4a929a');g.fillStyle=gr;g.fillRect(0,0,W,H);
    for(var q2=0;q2<340;q2++){var x=hash(q2*3.17)*W,y=hash(q2*7.71)*H,l=14+hash(q2*1.37)*50,lg=hash(q2*5.13)>.35;g.strokeStyle=lg?'rgba(235,250,255,'+(.1+hash(q2*2.3)*.34)+')':'rgba(20,60,70,'+(.1+hash(q2*4.1)*.22)+')';g.lineWidth=1+hash(q2*2.91)*2.2;
      for(var wy=-1;wy<=1;wy++){g.beginPath();g.moveTo(x,y+wy*H);g.quadraticCurveTo(x+(hash(q2*9.1)-.5)*14,y+l*.5+wy*H,x+(hash(q2*6.7)-.5)*8,y+l+wy*H);g.stroke();}}});
  wtex.wrapS=wtex.wrapT=THREE.RepeatWrapping;
  var watM=new THREE.MeshBasicMaterial({map:wtex,vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6});
  var watG=ribbon(6,function(R,v,j2,o){var av=Math.abs(v);o.lat=Math.min(-8.2,R.lat+R.wob+v*R.ww);var sh=.88+.12*Math.sin(j2*.4+v*3);o.r=sh;o.g=sh;o.b=sh;o.a=R.vis*.92*smoothstep(1.0,.6,av);},.42);
  addMesh(watG,watM,false);
  FRM.push(function(){wtex.offset.y=-(performance.now()/1000*.2)%1;});   // 水往前（西南）流
  SKYF.push(function(n){watM.color.setRGB(n?.2:1,n?.3:1,n?.42:1);bedM.color.setScalar(n?.5:1);});
  // 石砌護岸（路側，低矮石牆，磚紋貼圖當作石塊縫）＋固床工（橫過溪的低矮石堰）＋大石頭
  (function(){var K=KB,gr=lc('#9a968c'),gr2=lc('#8a867c');
    [[4980],[5560],[6420],[6860]].forEach(function(w){var R=rowAt(w[0]);if(R.vis<.5)return;var p=at(w[0],R.lat+R.wob),gy=surfY(p.x,p.z);K.box(p.x,gy-.3,p.z,1.6,.7,2*(R.wb+.8),p.rot,lc('#b3b0a6'),8,lc('#c3c0b6'),5,gy);});})();
  var rockG=new THREE.IcosahedronGeometry(1,0);rockG.scale(1,.62,.85);var rockMt=new THREE.MeshLambertMaterial({color:0xffffff}),RCAP=1250,rockI=new THREE.InstancedMesh(rockG,rockMt,RCAP);rockI.count=0;rockI.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(RCAP*3),3);
  var ROCKC=['#8d8a82','#a09a8c','#76736c','#b0a898','#6f6a60','#938a78','#c2bcae'];
  for(j=1;j<NR&&rockI.count<RCAP;j+=1){var R2=rows[j];if(R2.vis<.35)continue;var nr=(rr()<.8?1:0)+(rr()<.6?1:0)+(rr()<.25?1:0);
    for(k=0;k<nr&&rockI.count<RCAP;k++){var v2=(rr()*2-1),av2=Math.abs(v2);if(av2<.25&&rr()<.4)continue;var lat2=R2.lat+v2*R2.wb*.97;P(R2.i,lat2,0,q3);var big=rr()<.07,sz=big?1.6+rr()*1.6:.3+Math.pow(rr(),2.2)*1.25;if(av2>.8)sz*=1.15;
      var gy2=surfY(q3.x,q3.z);dummy.position.set(q3.x,gy2+.3+sz*.12,q3.z);dummy.rotation.set(rr()*.6,rr()*6.28,rr()*.6);dummy.scale.set(sz*(1+rr()*.5),sz,sz*(1+rr()*.4));dummy.updateMatrix();rockI.setMatrixAt(rockI.count,dummy.matrix);
      var cc=new THREE.Color(ROCKC[Math.floor(rr()*ROCKC.length)]).convertSRGBToLinear(),vv=.85+rr()*.3;tmpC.setRGB(cc.r*vv,cc.g*vv,cc.b*vv);rockI.setColorAt(rockI.count++,tmpC);}}
  var rockN=rockI.count;rockI.instanceMatrix.needsUpdate=true;rockI.instanceColor.needsUpdate=true;rockI.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3((PX[Math.round(SW/DS)]+EX)/2,50,(PZ[Math.round(SW/DS)]+EZ)/2),3200);rockI.frustumCulled=false;rockI.receiveShadow=true;G.add(rockI);MYM.push(rockI);TRI.n+=rockN*20;
  SKYF.push(function(n){rockMt.color.setScalar(n?.4:1);});
  QF.push(function(q2){rockI.count=q2==='low'?Math.floor(rockN*.45):q2==='mid'?Math.floor(rockN*.75):rockN;});
  // 清掉溪床上的樹（每 50 m 一個橢圓）
  for(j=0;j<=NR;j+=12){var R3=rows[j];if(R3.vis>.3)clearZone(R3.s,R3.lat,34,R3.wb+3);}
  // 夜晚路燈映在水面的光點
  var glint=[];for(j=3;j<NR;j+=7){var R4=rows[j];if(R4.vis<.5)continue;P(R4.i,R4.lat+R4.wob+(rr()-.5)*R4.ww,0,q3);glint.push(q3.x,surfY(q3.x,q3.z)+.3,q3.z);}
  var glintP=points(glint,2.6,0xffb868,false,G);glintP.visible=false;SKYF.push(function(n){glintP.visible=!!n;});
  yield .62;
  // ================= B. 兩座小橋（人行橋：紅色拱橋、白色雙拱橋；橋頭在護欄外，不進路面） =================
  function bridge(s0,kind){var R=rowAt(s0);if(R.vis<.5)return;var K=KB,i0=Math.round(s0/DS),rot=TH[i0],latN=-8.6,latF=R.lat-R.wb-2.2,len=latN-latF,mid=(latN+latF)/2,pm=at(s0,mid),pN=at(s0,latN),pF=at(s0,latF),c=Math.cos(rot),s=Math.sin(rot);
    var gN=surfY(pN.x,pN.z),gF=surfY(pF.x,pF.z),yd=Math.max(gN,gF)+.55,wd=kind===0?3.0:3.6,col=kind===0?lc('#b3261e'):lc('#f1eee6'),stone=lc('#a6a298'),dk=lc('#5c5a56');
    K.box(pm.x,yd-.45,pm.z,wd,.45,len,rot,lc('#9d9a92'),0,lc('#b3b0a6'),5,yd);   // 橋面
    [-1,1].forEach(function(sg){var ax=sg*(wd/2-.1);function wp(b2){return [pm.x+ax*c-b2*s,pm.z+ax*s+b2*c];}var pr=wp(0);K.box(pr[0],yd,pr[1],.16,1.05,len,rot,col,0,col,5,yd);   // 欄杆
      for(var u=-4;u<=4;u++){var pp=wp(u*len/9);K.box(pp[0],yd-.1,pp[1],.2,1.25,.2,rot,dk,0,null,5,yd);}
      if(kind===0){for(u=-12;u<=12;u++){var t=u/12,hh=3.6*(1-t*t),dy=Math.abs(7.2*t/12),pp2=wp(t*len/2);K.box(pp2[0],yd+1.0+hh-.15,pp2[1],.3,.3+dy,len/24+.3,rot,col,0,col,5,yd);if(u%3===0&&Math.abs(u)<12)K.box(pp2[0],yd+1.0,pp2[1],.1,hh-.1,.1,rot,col,0,null,5,yd);}}   // 拱肋（細分段階梯）＋吊桿
      else{for(var h2=0;h2<2;h2++)for(u=-10;u<=10;u++){var t2=u/10,hh2=(h2?2.4:3.2)*(1-t2*t2),dy2=Math.abs((h2?4.8:6.4)*t2/10),pp3=wp(t2*len/2);K.box(pp3[0],yd+1.0+hh2-.12,pp3[1],.2,.26+dy2,len/20+.25,rot,col,0,col,5,yd);}}});
    // 橋頭／橋墩（石砌）：兩端與溪心墩，一路砌到地面
    [[pN,gN],[pF,gF]].forEach(function(e){K.box(e[0].x,e[1]-1.2,e[0].z,wd+.8,yd-e[1]+1.2-.45,1.6,rot,stone,8,lc('#b0aca2'),5,e[1]-1.2,true);});
    var pc=at(s0,R.lat+R.wob),gc=surfY(pc.x,pc.z);if(len>16)K.box(pc.x,gc-1,pc.z,wd-.6,yd-gc+1-.45,1.4,rot,stone,8,null,5,gc-1,true);
    // 遠岸台階（橋面比河岸高，往下 5 階）
    var rise=yd-.45-gF;if(rise>.3){var ns=Math.max(2,Math.round(rise/.3));for(var u2=0;u2<ns;u2++){var pq=at(s0,latF-.8-u2*.6);K.box(pq.x,gF-.6,pq.z,wd-.2,(yd-.45)-gF+.6-(u2+1)*rise/(ns+0)+.0,.6,rot,lc('#b3b0a6'),0,lc('#c3c0b6'),5,gF,true);}}
    // 橋頭路燈（夜晚亮）
    [pN,pF].forEach(function(e,n){BRL.push(e.x+c*(wd/2+.2),yd+2.6,e.z+s*(wd/2+.2));BRL.push(e.x-c*(wd/2+.2),yd+2.6,e.z-s*(wd/2+.2));K.box(e.x+c*(wd/2+.2),yd,e.z+s*(wd/2+.2),.14,2.6,.14,rot,dk,0,null,5,yd);K.box(e.x-c*(wd/2+.2),yd,e.z-s*(wd/2+.2),.14,2.6,.14,rot,dk,0,null,5,yd);});
    clearZone(s0,mid,12,len/2+4);}
  var BRL=[];
  bridge(5180,0);bridge(6520,1);bridge(5760,0);
  var brGlow=points(BRL,4,0xffc880,false,G);brGlow.visible=false;SKYF.push(function(n){brGlow.visible=!!n;});
  yield .7;
  // ================= C. 沿街店家（路右＝北側，離路中心 ≥ 11.5 m）：餐廳、商店、民宅；溪對岸幾間餐廳 =================
  (function(){var s=4748,cnt=0;
    while(s<6930&&cnt<90){var t=rr(),kind=t<.34?'shop':(t<.62?'house':(t<.82?'rest':'house')),w,d,fl,B;
      if(kind==='shop'){w=9+rr()*5;d=8+rr()*2.5;fl=3+(rr()<.45?1:0);}else if(kind==='rest'){w=16+rr()*6;d=11+rr()*2;fl=2;}else{w=8+rr()*4;d=7.5+rr()*2.5;fl=2+(rr()<.35?1:0);}
      B=spot(s,1,11.8+d/2+rr()*3,w,d,{slope:5,tries:9,stepOut:2.6});
      if(B){if(kind==='shop')shop(B,fl,WALLS[cnt%WALLS.length]);else if(kind==='rest')restaurant(B,WALLS[(cnt+2)%WALLS.length],NAMES[(nameI++)%NAMES.length]);else house(B,fl,WALLS[(cnt+3)%WALLS.length],ROOFS[cnt%ROOFS.length]);HOT.push(B);cnt++;}
      s+=w+5+rr()*14;}
    // 第二排（較遠、較小的民宅，爬上山坡）
    KCUR=KS2;s=4770;while(s<6900){var w2=8+rr()*5,d2=7+rr()*3,B2=spot(s,1,27+d2/2+rr()*6,w2,d2,{slope:6,tries:8,stepOut:3});if(B2){house(B2,2+(rr()<.4?1:0),WALLS[Math.floor(rr()*WALLS.length)],ROOFS[Math.floor(rr()*ROOFS.length)]);HOT.push(B2);}s+=26+rr()*34;}
    // 溪對岸（左側遠岸）：餐廳與民宿
    s=4830;while(s<6850){var R=rowAt(s);if(R.vis>.5){var w3=12+rr()*8,d3=9+rr()*3,B3=spot(s,-1,Math.abs(R.lat)+R.wb+5+d3/2,w3,d3,{slope:5,tries:6,stepOut:3});if(B3){B3.rot+=Math.PI;if(rr()<.55)restaurant(B3,WALLS[Math.floor(rr()*WALLS.length)],NAMES[(nameI++)%NAMES.length]);else house(B3,2,WALLS[Math.floor(rr()*WALLS.length)],ROOFS[Math.floor(rr()*ROOFS.length)]);HOT.push(B3);}}s+=70+rr()*60;}
  })();
  // 餐廳屋簷燈籠（紅色）
  var lanM=new THREE.MeshBasicMaterial({color:0xb3261e,toneMapped:false}),lanG=new THREE.IcosahedronGeometry(.2,0);lanG.scale(1,1.3,1);var lanI=new THREE.InstancedMesh(lanG,lanM,Math.max(1,LANT.length));
  LANT.forEach(function(l,n){dummy.position.set(l[0],l[1],l[2]);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);dummy.updateMatrix();lanI.setMatrixAt(n,dummy.matrix);});lanI.count=LANT.length;lanI.instanceMatrix.needsUpdate=true;lanI.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3((PX[0]+EX)/2,50,(PZ[0]+EZ)/2),4000);lanI.frustumCulled=false;G.add(lanI);MYM.push(lanI);TRI.n+=LANT.length*20;
  var lanPts=[];LANT.forEach(function(l){lanPts.push(l[0],l[1],l[2]);});var lanGlow=points(lanPts,2.8,0xff5a22,false,G);lanGlow.visible=false;
  SKYF.push(function(n){lanM.color.setRGB(n?2.4:.42,n?.26:.05,n?.08:.04);lanGlow.visible=!!n;});
  // 招牌／店面夜晚暖色光暈
  var sgGlow=points(SGL,7,0xffb868,false,G);sgGlow.visible=false;
  SKYF.push(function(n){SIGNM.forEach(function(m){m.color.setScalar(n?1.45:1);});sgGlow.visible=!!n;});
  // 店家窗光點（遠處也看得到）：每棟 2～3 顆
  var winPts=[];HOT.forEach(function(B,n){for(var u=0;u<3;u++){var p=loc(B,(u-1)*B.w*.28,-(B.d/2)*.9);winPts.push(p[0],B.hi+2+u%2*3.2,p[1]);}});
  var winGlow=points(winPts,4.5,0xffb060,false,G);winGlow.visible=false;SKYF.push(function(n){winGlow.visible=!!n;});
  yield .78;
  // ================= D. 故宮博物院（中式宮殿風：米白牆、青綠琉璃瓦多層屋頂、屋脊翹角、三層白石台階）＋「天下為公」牌坊＋廣場 =================
  var SC=7165,PA=at(SC,0),RT=PA.rot,BSH=0;
  function gl(a2,b2){b2+=BSH;var c=Math.cos(RT),s=Math.sin(RT);return [PA.x+a2*c-b2*s,PA.z+a2*s+b2*c];}   // 局部（以 SC 的路中心為原點，a 沿路、b 向右）→ 世界
  function lbox(K,a0,a1,b0,b1,y0,y1,cw,ft,ct,ftt,by,nb){var p=gl((a0+a1)/2,(b0+b1)/2);K.box(p[0],y0,p[1],a1-a0,y1-y0,b1-b0,RT,lc(cw),ft,lc(ct||cw),ftt===undefined?5:ftt,by===undefined?y0:by,nb);}
  var gmx=-1e9,gmn=1e9,gsum=0,gn=0;for(a=-68;a<=68;a+=8)for(b=16;b<=104;b+=8){var pg=gl(a,b),gy=surfY(pg[0],pg[1]);if(gy>gmx)gmx=gy;if(gy<gmn)gmn=gy;if(b>=28&&b<=56){gsum+=gy;gn++;}}
  var Y0=PY[Math.round(SC/DS)]-1.3,YA=Y0+1.5,YB=Y0+3.0,YC=Y0+4.5,LO=gmn-1.2;
  var STN='#dcd7c8',STD='#c9c4b5',WALL='#e8dcc0',PIL='#f0e8d4',BAND='#7a2f26',TEAL='#31aa9a',CAP='#1d6e6a',GOLD='#d9b24a';
  // 屋頂：廡殿頂、屋簷四角上翹、中間下凹（w 沿 a、d 沿 b；w<d 時自動轉 90°）
  function hipUp(K,x,y0,z,w,d,h,rot,col,ty,ov,up,cap){if(w<d){var t=w;w=d;d=t;rot+=Math.PI/2;}
    var c=Math.cos(rot),s=Math.sin(rot),hw=w/2+ov,hd=d/2+ov,r=Math.max(.06,hw-hd);function p(a2,b2,y){return [x+a2*c-b2*s,y,z+a2*s+b2*c];}
    var EA=p(-hw,-hd,y0+up),EB=p(hw,-hd,y0+up),EC=p(hw,hd,y0+up),ED=p(-hw,hd,y0+up),M1=p(0,-hd,y0),M2=p(hw,0,y0),M3=p(0,hd,y0),M4=p(-hw,0,y0),R1=p(-r,0,y0+h),R2=p(r,0,y0+h),RM=p(0,0,y0+h);
    K.quad(EA,R1,RM,M1,col,ty,y0);K.quad(M1,RM,R2,EB,col,ty,y0);K.quad(EC,R2,RM,M3,col,ty,y0);K.quad(M3,RM,R1,ED,col,ty,y0);
    K.tri(ED,M4,R1,col,ty,y0);K.tri(M4,EA,R1,col,ty,y0);K.tri(EB,R2,M2,col,ty,y0);K.tri(M2,R2,EC,col,ty,y0);K.quad(EA,EB,EC,ED,col,5,y0);
    if(cap){var cc=lc(CAP),gd=lc(GOLD);K.box(x,y0+h-.15,z,2*r+.8,.6,.6,rot,cc,0,null,5,y0);   // 屋脊
      [-1,1].forEach(function(sg){var q=p(sg*(r+.2),0,y0+h-.15),q2=p(sg*(r+.75),0,y0+h+1.1);K.box(q[0],q[1],q[2],.8,1.5,.8,rot,gd,0,null,5,y0);K.box(q2[0],q2[1],q2[2],.6,.9,.6,rot,gd,0,null,5,y0);   // 鴟吻（站在脊端、向外上翹）
        });
      [EA,EB,EC,ED].forEach(function(e,n){var cx=e[0]+(n===0||n===3?-1:1)*0,sgx=(n===0||n===3)?-1:1,sgz=(n<2)?-1:1,q=p(sgx*(hw+.1),sgz*(hd+.1),y0+up+.3);K.box(q[0],q[1]-.3,q[2],.5,.7,.5,rot,cc,0,null,5,y0);});}   // 翹角
    return {r:r};}
  function lhip(K,ac,bc,y0,w,d,h,ov,up,cap){var p=gl(ac,bc);return hipUp(K,p[0],y0,p[1],w,d,h,RT,lc(TEAL),7,ov,up,cap);}
  var GLOW=[],LAMPG=[];
  BSH=-9;   // 石台以後的建築群往路邊拉近 9 m（追車視角看得更完整）
  // ---- 三層石台＋正階（中央 26 m 寬）＋欄杆 ----
  var TIER=[[72,38,YA],[67,49,YB],[62,60,YC]];
  TIER.forEach(function(T,n){var hw=T[0],bf=T[1],yt=T[2],yl=n?TIER[n-1][2]:Y0;
    lbox(KG,-hw,hw,bf,104,LO,yt,STN,0,STN,5,yt,true);
    lbox(KG,-hw-.4,hw+.4,bf-.35,104.4,yt-.3,yt+.12,STD,0,STD,5,yt);   // 台緣
    for(var k2=1;k2<=5;k2++){var tp=yl+k2*(yt-yl)/5;lbox(KG,-13,13,bf-6+(k2-1)*1.2,bf+.2,LO,tp,STD,0,STN,5,tp,true);}   // 正階
    for(var a2=-hw+1;a2<=hw-.9;a2+=3.2){if(Math.abs(a2)<14.5)continue;lbox(KG,a2-.18,a2+.18,bf+.3,bf+.7,yt,yt+.95,STN,0,STN,5,yt);}   // 欄杆柱
    [[-hw+.6,-14.5],[14.5,hw-.6]].forEach(function(r2){lbox(KG,r2[0],r2[1],bf+.34,bf+.66,yt+.62,yt+.8,STN,0,STN,5,yt);});
    [-14,14,-hw+1,hw-1].forEach(function(a2){var p=gl(a2,bf+.5);LAMPG.push(p[0],yt+1.5,p[1]);});
    for(var a3=-hw+8;a3<hw;a3+=8){if(Math.abs(a3)<14)continue;var p3=gl(a3,bf-.15);GLOW.push(p3[0],yt-.4,p3[1]);}   // 台緣打光
    for(var k3=1;k3<=5;k3+=2){var pl=gl(-14,bf-6+(k3-1)*1.2+.6),pr=gl(14,bf-6+(k3-1)*1.2+.6);LAMPG.push(pl[0],yl+k3*(yt-yl)/5+.5,pl[1],pr[0],yl+k3*(yt-yl)/5+.5,pr[1]);}});   // 階梯燈
  // ---- 正館中央大殿：寬 44、深 24、高 10.5；前廊 9 根柱；重簷（下層廡殿＋上層小殿） ----
  lbox(KG,-22,22,66,90,YC,YC+10.5,WALL,2,'#cfc3a6',5,YC);
  lbox(KG,-23,23,60.5,66.2,YC,YC+.35,STN,0,STN,5,YC);   // 前廊地坪
  for(a=-20;a<=20;a+=5)lbox(KG,a-.55,a+.55,64.4,65.5,YC+.35,YC+9.5,PIL,0,PIL,5,YC);
  lbox(KG,-22.8,22.8,64,90.8,YC+9.4,YC+10.5,BAND,0,BAND,5,YC);
  lhip(KR,0,78.4,YC+10.5,44,24,3.6,3.2,1.8,true);
  lbox(KG,-14,14,70,86,YC+10.2,YC+16.0,WALL,1,'#cfc3a6',5,YC+10.2);
  lbox(KG,-14.8,14.8,69.3,86.7,YC+15.2,YC+16.0,BAND,0,BAND,5,YC+10.2);
  lhip(KR,0,78,YC+16.0,28,16,4.2,3.0,2.3,true);
  (function(){var p=gl(0,78);KR.cyl(p[0],YC+19.8,p[1],.42,2.6,8,lc(GOLD),0);KR.cyl(p[0],YC+19.2,p[1],.8,.5,8,lc(GOLD),0);})();
  // ---- 兩側連廊＋側殿（a＝±45，寬 26、深 22、高 8.6，廡殿頂） ----
  [-1,1].forEach(function(sg){var a0=sg>0?22:-32;lbox(KG,a0,a0+10,68,88,YC,YC+6.2,WALL,1,'#cfc3a6',5,YC);lbox(KG,a0-.6,a0+10.6,67.4,88.6,YC+6.2,YC+6.8,TEAL,0,TEAL,5,YC+6.2);lbox(KG,a0-.2,a0+10.2,67.2,88.8,YC+5.6,YC+6.25,BAND,0,BAND,5,YC);
    var ac=sg*45;lbox(KG,ac-13,ac+13,67,89,YC,YC+8.6,WALL,1,'#cfc3a6',5,YC);lbox(KG,ac-13.8,ac+13.8,66.2,89.8,YC+7.7,YC+8.6,BAND,0,BAND,5,YC);
    lhip(KR,ac,78,YC+8.6,26,22,3.8,2.8,1.8,true);var p=gl(ac,78);KR.cyl(p[0],YC+12.2,p[1],.38,2.2,8,lc(GOLD),0);
    for(var a2=ac-10;a2<=ac+10;a2+=5)lbox(KG,a2-.45,a2+.45,65.5,66.4,YC,YC+7.7,PIL,0,PIL,5,YC);});   // 側殿前柱
  // ---- 夜晚打燈：暖白色洗牆光（疊在牆面前 0.3 m 的漸層片）＋屋頂青綠泛光 ----
  var wgTex=cvs(8,64,function(g,W,H){var gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'rgba(255,230,180,.28)');gr.addColorStop(.6,'rgba(255,225,170,.7)');gr.addColorStop(1,'rgba(255,235,190,.95)');g.fillStyle=gr;g.fillRect(0,0,W,H);});
  var wgM=new THREE.MeshBasicMaterial({map:wgTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false,side:THREE.DoubleSide,color:0xffffff}),WASH=[];
  function wash(a0,a1,b2,y0,y1){var p=gl((a0+a1)/2,b2),m=new THREE.Mesh(new THREE.PlaneGeometry(a1-a0,y1-y0),wgM);m.position.set(p[0],(y0+y1)/2,p[1]);m.rotation.y=Math.PI-RT;m.visible=false;G.add(m);MYM.push(m);WASH.push(m);TRI.n+=2;}
  wash(-22,22,65.75,YC,YC+9.4);wash(-14,14,69.7,YC+10.4,YC+15.2);[-1,1].forEach(function(sg){wash(sg*45-13,sg*45+13,66.8,YC,YC+7.7);wash(sg>0?22:-32,sg>0?32:-22,67.8,YC,YC+5.6);});
  SKYF.push(function(n){WASH.forEach(function(m){m.visible=!!n;});});
  for(a=-20;a<=20;a+=5){var pw=gl(a,63.6);GLOW.push(pw[0],YC+.6,pw[1]);}   // 前廊柱腳上射燈
  [-1,1].forEach(function(sg){for(var a2=sg*45-10;a2<=sg*45+10;a2+=5){var pw=gl(a2,65);GLOW.push(pw[0],YC+.6,pw[1]);}});
  BSH=0;
  // ---- 「天下為公」牌坊：白石、五門（5 個門洞）六柱、青綠瓦頂；面對公路、離路中心 14.5 m 以外 ----
  var PFB=17,PFA=[-13.4,-9.2,-3.6,3.6,9.2,13.4],PFH=[6.8,8.8,10.4,10.4,8.8,6.8],PFL=[5.0,6.4,6.8,6.4,5.0];
  (function(){var y=Y0;for(var n2=0;n2<6;n2++){lbox(KG,PFA[n2]-.8,PFA[n2]+.8,PFB-1.1,PFB+1.1,LO,y+PFH[n2],STN,0,STN,5,y,true);lbox(KG,PFA[n2]-1.05,PFA[n2]+1.05,PFB-1.35,PFB+1.35,LO,y+.9,STD,0,STD,5,y,true);}   // 柱＋柱礎
    [0,1,2,3,4].forEach(function(n2){var a0=PFA[n2]+.8,a1=PFA[n2+1]-.8,yy=y+PFL[n2];lbox(KG,a0,a1,PFB-.9,PFB+.9,yy,yy+1.1,STN,0,STN,5,y);lbox(KG,a0,a1,PFB-.95,PFB+.95,yy+1.1,yy+1.3,'#c3bfb2',0,'#c3bfb2',5,y);});
    // 屋頂：中央大（寬 11）、次間（8）、梢間（6.4）
    var gp=function(ac,w,yy,h,up){var p=gl(ac,PFB);hipUp(KR,p[0],yy,p[1],w,3.2,h,RT,lc('#2f93a0'),7,.7,up,true);};
    gp(0,9.4,y+PFH[2]+.2,2.0,1.1);gp(-6.4,6.4,y+PFH[1]+.2,1.6,.9);gp(6.4,6.4,y+PFH[1]+.2,1.6,.9);gp(-11.3,4.8,y+PFH[0]+.2,1.3,.8);gp(11.3,4.8,y+PFH[0]+.2,1.3,.8);
    // 匾額（中央門洞上方，兩面）：天下為公
    var tex=cvs(512,160,function(g,W,H){g.fillStyle='#17404a';g.fillRect(0,0,W,H);g.strokeStyle='#d9b24a';g.lineWidth=7;g.strokeRect(9,9,W-18,H-18);g.fillStyle='#f0cf72';g.font='bold 104px "Noto Sans TC","Microsoft JhengHei",serif';g.textAlign='center';g.textBaseline='middle';g.fillText('天下為公',W/2,H/2+6,W*.86);});
    var pm=new THREE.MeshBasicMaterial({map:tex,toneMapped:false}),pl=gl(0,PFB-1.0),pl2=gl(0,PFB+1.0);SIGNM.push(pm);
    var m1=new THREE.Mesh(new THREE.PlaneGeometry(6.2,1.94),pm);m1.position.set(pl[0],y+9.0,pl[1]);m1.rotation.y=Math.PI-RT;G.add(m1);MYM.push(m1);
    var m2=new THREE.Mesh(new THREE.PlaneGeometry(6.2,1.94),pm);m2.position.set(pl2[0],y+9.0,pl2[1]);m2.rotation.y=-RT;G.add(m2);MYM.push(m2);TRI.n+=4;
    lbox(KG,-3.3,3.3,PFB-.88,PFB+.88,y+7.9,y+10.1,'#17404a',0,'#17404a',5,y);   // 匾額底板
    for(n2=0;n2<6;n2++){var pq=gl(PFA[n2],PFB-1.7);LAMPG.push(pq[0],y+.6,pq[1]);GLOW.push(pq[0],y+2.2,pq[1]);}
    for(n2=0;n2<5;n2++){var pm2=gl((PFA[n2]+PFA[n2+1])/2,PFB-1.1);GLOW.push(pm2[0],y+PFH[Math.min(n2,4)]+.3,pm2[1]);}})();
  // ---- 廣場（與路面同高的石砌平台，前緣是石塊擋土牆、淺灰鋪面、中軸較淺）＋廣場路燈 ----
  lbox(KG,-80,80,13.8,29.3,LO,Y0,'#a9a396',8,'#b4aea0',5,Y0,true);
  lbox(KG,-12,12,14.2,23.2,Y0,Y0+.06,'#c9c3b4',0,'#c9c3b4',5,Y0,true);
  for(a=-76;a<=76;a+=4){if(Math.abs(a)<14)continue;lbox(KG,a-.12,a+.12,14.2,29.1,Y0,Y0+.03,'#928c80',0,'#928c80',5,Y0,true);}
  for(a=-84;a<=84;a+=14){if(Math.abs(a)<12)continue;var pp=gl(a,22);KS.box(pp[0],Y0,pp[1],.16,4.6,.16,RT,lc('#4a4a48'),0,null,5,Y0);LAMPG.push(pp[0],Y0+4.4,pp[1]);}
  // 清掉廣場／石台／大殿範圍的樹（不擋追車視線），後方山坡保留
  clearZone(SC-70,58,215,52);clearZone(SC-60,14,215,7.5);
  // ---- 後山（故宮背後的綠色山坡：低面數圓頂＋樹叢），貼著真實地面往上堆 ----
  (function(){var c0=gl(0,270),R=170,hh=46,SGm=40,U=[0,.12,.26,.42,.58,.72,.84,.93,1],pos=[],col=[],idx=[];
    for(var r=0;r<U.length;r++)for(var sg=0;sg<SGm;sg++){var an=sg/SGm*6.2832,nz=vnoise(Math.cos(an)*2.1+3,Math.sin(an)*2.1,221),u=U[r],ri=u*R*(.9+.2*nz),x=c0[0]+Math.cos(an)*ri,z=c0[1]+Math.sin(an)*ri,gh=surfY(x,z),pr=hh*Math.pow(Math.max(0,1-u),1.3)*(.75+.5*vnoise(Math.cos(an)*3+1,Math.sin(an)*3,222));
      var y=r===U.length-1?gh-4:gh+pr;pos.push(x,y,z);var n3=vnoise(x/40,z/40,223),hf=Math.min(1,pr/hh);var n4=vnoise(x/9,z/9,224),fk=.62+.38*n4;col.push(lin((.09+.08*n3+.05*hf)*fk),lin((.22+.1*n3+.05*hf)*fk),lin((.09+.04*n3)*fk));}
    for(r=0;r<U.length-1;r++)for(sg=0;sg<SGm;sg++){var a0=r*SGm+sg,a1=r*SGm+(sg+1)%SGm,b0=(r+1)*SGm+sg,b1=(r+1)*SGm+(sg+1)%SGm;idx.push(a0,a1,b0,a1,b1,b0);}
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
    var ny=0,na=g.attributes.normal;for(var q2=0;q2<na.count;q2+=7)ny+=na.getY(q2);if(ny<0){var ia=g.index.array;for(var u2=0;u2<ia.length;u2+=3){var tq=ia[u2+1];ia[u2+1]=ia[u2+2];ia[u2+2]=tq;}g.computeVertexNormals();}g.computeBoundingSphere();
    var mm=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});addMesh(g,mm,false);SKYF.push(function(n){mm.color.setScalar(n?.55:1);});
    // 山坡樹叢（低面數團塊，沿著山坡頂點散布）
    var bg=new THREE.IcosahedronGeometry(1,0),bmt=new THREE.MeshLambertMaterial({color:0xffffff}),BC=170,bi=new THREE.InstancedMesh(bg,bmt,BC);bi.count=0;bi.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(BC*3),3);
    for(var vi=SGm;vi<SGm*(U.length-1)&&bi.count<BC;vi++){if(rr()>.5)continue;var bs2=5.5+rr()*6;dummy.position.set(pos[vi*3]+(rr()-.5)*5,pos[vi*3+1]+bs2*.35,pos[vi*3+2]+(rr()-.5)*5);dummy.rotation.set(0,rr()*6.28,0);dummy.scale.set(bs2,bs2*.85,bs2);dummy.updateMatrix();bi.setMatrixAt(bi.count,dummy.matrix);
      var cg=.55+rr()*.45;tmpC.setRGB(lin(.1*cg),lin(.28*cg),lin(.1*cg));bi.setColorAt(bi.count++,tmpC);}
    bi.instanceMatrix.needsUpdate=true;bi.instanceColor.needsUpdate=true;bi.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(c0[0],PY[Math.round(SC/DS)],c0[1]),400);bi.frustumCulled=true;G.add(bi);MYM.push(bi);TRI.n+=bi.count*20;SKYF.push(function(n){bmt.color.setScalar(n?.5:1);});QF.push(function(q2){bi.count=q2==='low'?Math.floor(bi.userData.n0*.4):bi.userData.n0;});bi.userData.n0=bi.count;})();
  yield .86;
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
  // ================= F. 燈光點、合併建築網格、清樹、回報 =================
  var lampP=points(LAMPG,3.4,0xffe2b0,false,G),glowP=points(GLOW,5.5,0xffd49a,false,G);lampP.visible=glowP.visible=false;
  SKYF.push(function(n){lampP.visible=glowP.visible=!!n;});
  QF.push(function(q2){var lo=q2==='low';[lampP,glowP,sgGlow,winGlow,lanGlow,glintP].forEach(function(p){var tot=p.geometry.attributes.position.count;p.geometry.setDrawRange(0,lo?Math.floor(tot*.6):tot);});});
  var roofOv=null;QF.push(function(q2){if(ks2m)ks2m.visible=q2!=='low';});
  var ks2m=null;[KS,KG,KR,KB,KS2].forEach(function(Kx,n){var kg=Kx.geo();if(!kg)return;var km=new THREE.Mesh(kg,BM);km.castShadow=n!==3;if(n===4)ks2m=km;km.receiveShadow=true;G.add(km);MYM.push(km);TRI.n+=kg.attributes.position.count/3;
    if(Kx===KR){roofOv=new THREE.Mesh(kg,new THREE.MeshBasicMaterial({color:0x1f6f68,transparent:true,opacity:.42,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));roofOv.visible=false;G.add(roofOv);}});
  SKYF.push(function(n){if(roofOv)roofOv.visible=!!n;});
  var swept=sweepVeg();
  window.__lmZSb={tri:Math.round(TRI.n),kit:{KS2:KS2.n/3,KS:KS.n/3,KG:KG.n/3,KR:KR.n/3,KB:KB.n/3},bed:bedG.index.count/3,wat:watG.index.count/3,swept:swept,buildings:ALL_B,rocks:rockN,streamRows:NR,Y0:Y0,gmn:gmn,gmx:gmx,SC:SC};
  yield .96;MS_.total=Math.round(performance.now()-T0);window.__lmZSb.ms=MS_.total;window.__lmZSb.count=function(){var t=0;MYM.forEach(function(m){if(!m.visible)return;var g=m.geometry,tr=g.index?g.index.count/3:g.attributes.position.count/3;t+=m.isInstancedMesh?tr*m.count:tr;});return Math.round(t);};
  return {steam:[],ENDX:ENDXV,ENDZ:ENDZV,city:CITY,
    frame:function(){for(var n=0;n<FRM.length;n++)FRM[n]();},
    sky:function(n){for(var q2=0;q2<SKYF.length;q2++)SKYF[q2](n);},
    quality:function(q2){for(var n=0;n<QF.length;n++)QF[n](q2);}};
}
