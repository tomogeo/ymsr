/* ---------- 3D 車庫（選車畫面，獨立場景直接渲染） ---------- */
var gScene=null,gCam=null,gCars=[],gKey=null,gIdx=0,gPrev=-1,gTrans=1,gDir=1,gRot=-.6,gVel=.45,gIdle=3,gDrag=null,gShift={x:0,y:0},gTable=null;
var GAUTO=.45;
function garageInit(){
  if(gScene)return;
  gScene=new THREE.Scene();gScene.background=C(0x05070b);
  gCam=new THREE.PerspectiveCamera(30,1,.5,120);
  // 環境反射：幾塊柔光箱
  try{if(!pmrem)pmrem=new THREE.PMREMGenerator(renderer);
    var es=new THREE.Scene();es.add(new THREE.Mesh(new THREE.SphereGeometry(40,24,12),new THREE.MeshBasicMaterial({color:C(0x0a0d14),side:THREE.BackSide})));
    function box(w,h,x,y,z,col,ry){var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m);}
    box(26,9,0,26,0,new THREE.Color(2.6,2.7,3));
    box(5,16,-28,8,6,new THREE.Color(2.2,2.3,2.6));box(5,16,28,8,-4,new THREE.Color(2.2,2.3,2.6));
    box(18,3,0,6,-30,new THREE.Color(1.6,1.6,1.8));box(14,2.2,0,4,30,new THREE.Color(1.1,1.2,1.5));
    gScene.environment=pmrem.fromScene(es,.03).texture;es.traverse(function(o){if(o.geometry)o.geometry.dispose();});
  }catch(e){console.warn('車庫環境反射無法建立',e);}
  // 牆（漸層）
  var wt=cvs(4,256,function(g,w,h){var gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#04060a');gr.addColorStop(.42,'#0d1220');gr.addColorStop(.62,'#1a2234');gr.addColorStop(.8,'#0b0f19');gr.addColorStop(1,'#07090e');g.fillStyle=gr;g.fillRect(0,0,w,h);});
  var wall=new THREE.Mesh(new THREE.CylinderGeometry(24,24,22,48,1,true),new THREE.MeshBasicMaterial({map:wt,side:THREE.BackSide,fog:false}));wall.position.y=8;gScene.add(wall);
  var band=new THREE.Mesh(new THREE.CylinderGeometry(23.8,23.8,.14,64,1,true),new THREE.MeshBasicMaterial({color:new THREE.Color(1.8,1.5,0),side:THREE.BackSide,fog:false}));band.position.y=3.6;gScene.add(band);
  // 地板
  var fl=new THREE.Mesh(new THREE.CircleGeometry(40,64),new THREE.MeshStandardMaterial({color:C(0x0a0d13),roughness:.34,metalness:.6}));fl.rotation.x=-Math.PI/2;fl.position.y=-.07;fl.receiveShadow=true;gScene.add(fl);
  var poolT=cvs(128,128,function(g){var gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,.55)');gr.addColorStop(.5,'rgba(255,255,255,.14)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);});
  var pool=new THREE.Mesh(new THREE.PlaneGeometry(26,26),new THREE.MeshBasicMaterial({map:poolT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:C(0x405a8a),fog:false}));pool.rotation.x=-Math.PI/2;pool.position.y=-.06;gScene.add(pool);
  // 轉盤
  var tt=new THREE.Mesh(new THREE.CylinderGeometry(3.3,3.4,.14,72),new THREE.MeshStandardMaterial({color:C(0x1b2029),roughness:.3,metalness:.85}));tt.receiveShadow=true;gScene.add(tt);gTable=tt;
  [1.2,2.2,3.0].forEach(function(r){var rg=new THREE.Mesh(new THREE.RingGeometry(r,r+.018,96),new THREE.MeshBasicMaterial({color:C(0x39414f),fog:false}));rg.rotation.x=-Math.PI/2;rg.position.y=.072;gScene.add(rg);});
  var rim=new THREE.Mesh(new THREE.TorusGeometry(3.4,.04,8,128),new THREE.MeshBasicMaterial({color:new THREE.Color(2,1.7,0),fog:false}));rim.rotation.x=Math.PI/2;rim.position.y=.05;gScene.add(rim);
  var haloT=cvs(256,256,function(g){var gr=g.createRadialGradient(128,128,0,128,128,128);gr.addColorStop(0,'rgba(255,212,0,0)');gr.addColorStop(.72,'rgba(255,212,0,0)');gr.addColorStop(.745,'rgba(255,212,0,.6)');gr.addColorStop(.85,'rgba(255,212,0,.16)');gr.addColorStop(1,'rgba(255,212,0,0)');g.fillStyle=gr;g.fillRect(0,0,256,256);});
  var halo=new THREE.Mesh(new THREE.PlaneGeometry(9.2,9.2),new THREE.MeshBasicMaterial({map:haloT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));halo.rotation.x=-Math.PI/2;halo.position.y=-.05;gScene.add(halo);
  // 燈光
  gScene.add(new THREE.HemisphereLight(0x9fb2d8,0x0a0c12,.55));
  var key=new THREE.SpotLight(0xffffff,1.7,0,.62,.8,0);key.position.set(5,10,7);key.target.position.set(0,.5,0);gScene.add(key,key.target);
  key.shadow.mapSize.set(1024,1024);key.shadow.camera.near=3;key.shadow.camera.far=30;key.shadow.bias=-.0006;key.shadow.normalBias=.03;gKey=key;
  var r1=new THREE.DirectionalLight(0xfff0d0,.9);r1.position.set(-7,3,-7);gScene.add(r1);
  var r2=new THREE.DirectionalLight(0x6aa8ff,1.0);r2.position.set(8,2.5,-6);gScene.add(r2);
  var f1=new THREE.DirectionalLight(0xffffff,.35);f1.position.set(0,3,9);gScene.add(f1);
  for(var i=0;i<CARS.length;i++)gCars.push(null);
  garageQuality();
}
function garageQuality(){if(gKey)gKey.castShadow=save.quality!=='low'&&renderer.shadowMap.enabled;}
function garageCar(i){
  var lk=!carUnlocked(i);   // v14：未解鎖＝黑色剪影
  if(!gCars[i]||gCars[i]._q!==save.quality||gCars[i]._lk!==lk){if(gCars[i])gScene.remove(gCars[i]);var g=makeCar(CARS[i],gScene,lk);g._q=save.quality;g._lk=lk;g.position.y=.07;
    g.userData.hg.concat(g.userData.tg).forEach(function(s){s.visible=false;});g.userData.tail.color.setRGB(.95,.025,.02);gCars[i]=g;}
  return gCars[i];}
function garageLayout(){
  if(!gCam)return;var w=window.innerWidth,h=window.innerHeight,asp=w/h;gCam.aspect=asp;
  var side=asp>=1.1,hf=2*Math.atan(Math.tan(gCam.fov*Math.PI/360)*asp),dist=Math.max(10.2,8.2/(2*Math.tan(hf/2)));
  if(side){var pw=Math.min(w*.34,330)+(w>600?10:0);gShift.x=-pw/2*(w<700?1:1);gShift.y=0;dist=Math.max(10.2,8.2/(2*Math.tan(hf/2)*(w-pw)/w));}
  else{gShift.x=0;gShift.y=h*.14;}
  gCam.position.set(0,2.5+(side?0:.4),dist);gCam.lookAt(0,.75,0);
  gCam.setViewOffset(w,h,gShift.x,gShift.y,w,h);gCam.updateProjectionMatrix();}
function garageFill(){
  var c=CARS[gIdx];
  $('gCode').textContent=c.name;$('gSub').textContent=c.sub;$('gDesc').textContent=c.desc;
  $('gDot').style.background=carUnlocked(gIdx)?'#'+('00000'+c.color.toString(16)).slice(-6):'#444';
  $('gCnt').textContent=(gIdx+1)+' / '+CARS.length;
  var ds='';for(var i=0;i<CARS.length;i++)ds+='<i'+(i===gIdx?' class="on"':'')+'></i>';$('gDots').innerHTML=ds;
  var mp=function(v,a,b){return Math.round(35+(v-a)/(b-a)*65);};
  var lk=!carUnlocked(gIdx),vals=statPct(c);
  $('gBars').classList.toggle('hide',lk);$('gLock').classList.toggle('hide',!lk);$('gLockT').textContent=c.lock||'';
  $('gOk').disabled=lk;$('gOk').textContent=lk?'未解鎖':'確定';
  ['gB0','gB1','gB2'].forEach(function(id,k){var el=$(id);el.style.transition='none';el.style.width='0%';void el.offsetWidth;el.style.transition='width .7s cubic-bezier(.2,.8,.2,1) '+(k*.08+.1)+'s';el.style.width=vals[k]+'%';});
  var pn=$('gPanel');pn.classList.remove('pop');void pn.offsetWidth;pn.classList.add('pop');}
// v14.2：還沒建過的車（或畫質／鎖定狀態變了要重建）才跳讀取畫面；建過的直接切
function garageHas(i){return !!gCars[i]&&gCars[i]._q===save.quality&&gCars[i]._lk===!carUnlocked(i);}
function garageSwitch(i,dir){if(i===gIdx)return;gPrev=gIdx;gIdx=i;gTrans=0;gDir=dir||1;garageCar(gIdx);garageFill();}
var gWant=null;   // 讀取中又要換車：只記最後一次，讀完再處理
function garageCompile(){try{gCars.forEach(function(g){if(g&&g.parent!==gScene)gScene.add(g);});renderer.compile(gScene,gCam);}catch(e){console.warn('車庫預先編譯失敗（不影響遊戲）',e);}}
function garageSet(i,dir){i=(i+CARS.length)%CARS.length;
  if(LD.busy){if(gLoading){gWant={i:i,dir:dir};}return;}   // 其他讀取中：擋掉
  if(i===gIdx)return;
  if(garageHas(i)){garageSwitch(i,dir);return;}
  gWant={i:i,dir:dir};gLoading=true;if(!ldBegin('讀取　車庫',.1,'建立車輛…')){gLoading=false;gWant=null;return;}
  var pump=function(){var q=gWant;gWant=null;nextPaint(function(){
    garageCar(q.i);ldSet(.6,'預先編譯畫面…');
    nextPaint(function(){garageCompile();
      if(gWant&&!garageHas(gWant.i)&&gWant.i!==q.i){pump();return;}   // 讀取中又選了另一台沒建過的：接著建最後一次
      var f=gWant||q;gWant=null;
      ldEnd(function(){gLoading=false;var f2=gWant||f;gWant=null;garageSwitch(f2.i,f2.dir);});});});};
  pump();}
var gLoading=false;
function openGarage0(){
  garageInit();garageQuality();gIdx=garageHookSet?garageHookSet.idx:selCar;gPrev=-1;gTrans=1;gIdle=3;gVel=GAUTO;gRot=-.6;
  state='garage';show('menu',false);show('garage',true);garageCar(gIdx);garageFill();garageLayout();}
function openGarage(){
  if(LD.busy)return;
  var want=garageHookSet?garageHookSet.idx:selCar;
  if(gScene&&garageHas(want)){openGarage0();return;}   // 場景和這台車都建過了：直接開
  if(!ldBegin('讀取　車庫',.1,'建立車庫…'))return;
  nextPaint(function(){openGarage0();ldSet(.6,'預先編譯畫面…');
    nextPaint(function(){garageCompile();ldEnd();});});}
function closeGarage(ok){
  if(state!=='garage')return;
  if(ok&&!carUnlocked(gIdx)){var t=$('gLock');t.style.transition='none';t.style.background='rgba(120,20,10,.85)';void t.offsetWidth;t.style.transition='background .6s';t.style.background='';return;}   // v14：未解鎖的車不能選
  if(garageHookSet){var gh=garageHookSet;garageHookSet=null;state='menu';show('garage',false);gh.cb(ok?gIdx:-1);return;}
  if(ok){selCar=gIdx;save.car=selCar;persist();}
  state='menu';show('garage',false);openPage('main');}
function garageFrame(dt){
  if(window.__gFreeze){}else if(gDrag){}else{gIdle+=dt;if(gIdle>2)gVel+=(GAUTO-gVel)*Math.min(1,dt*1.5);else gVel*=Math.exp(-dt*2.2);gRot+=gVel*dt;}
  if(gTrans<1)gTrans=Math.min(1,gTrans+dt/.5);
  var e=1-Math.pow(1-gTrans,3);
  for(var i=0;i<gCars.length;i++){var g=gCars[i];if(!g)continue;
    var vis=(i===gIdx)||(i===gPrev&&gTrans<1);g.visible=vis;if(!vis)continue;
    g.rotation.y=gRot;var gu=g.userData;if(gu.wing){gu.wh=.5+.5*Math.sin(gRot*.9+1.2);wingSet(g);}
    if(i===gIdx){g.position.x=(1-e)*gDir*4;g.position.z=0;var sc=.86+.14*e;g.scale.set(sc,sc,sc);}
    else{g.position.x=-e*gDir*4;var s2=1-.3*e;g.scale.set(s2,s2,s2);}}
  renderer.render(gScene,gCam);}
(function(){
  var st=$('gStage'),dn=null;
  st.addEventListener('pointerdown',function(e){dn={x:e.clientX,y:e.clientY,t:e.timeStamp,r0:gRot,id:e.pointerId};gDrag={x:e.clientX,t:performance.now()};gVel=0;try{st.setPointerCapture(e.pointerId);}catch(x){}});
  st.addEventListener('pointermove',function(e){if(!gDrag||!dn)return;var now=performance.now(),dx=e.clientX-gDrag.x,dtm=Math.max(8,now-gDrag.t);gRot+=dx*.011;gVel=gVel*.6+(dx*.011/(dtm/1000))*.4;gDrag.x=e.clientX;gDrag.t=now;});
  function up(e){if(!dn)return;var dx=e.clientX-dn.x,dy=e.clientY-dn.y,dtm=e.timeStamp-dn.t;gDrag=null;gIdle=0;
    if(e.type==='pointerup'&&dtm<260&&Math.abs(dx)>70&&Math.abs(dy)<60){gRot=dn.r0;gVel=GAUTO;gIdle=3;garageSet(gIdx+(dx<0?1:-1),dx<0?1:-1);}
    else gVel=clamp(gVel,-7,7);
    dn=null;}
  st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);
  $('gPrev').onclick=function(){garageSet(gIdx-1,-1);};$('gNext').onclick=function(){garageSet(gIdx+1,1);};
  $('gOk').onclick=function(){closeGarage(true);};$('gBack').onclick=function(){closeGarage(false);};
  document.addEventListener('keydown',function(e){if(state!=='garage')return;
    if(e.code==='ArrowLeft'){garageSet(gIdx-1,-1);e.preventDefault();}else if(e.code==='ArrowRight'){garageSet(gIdx+1,1);e.preventDefault();}
    else if(e.code==='Escape'){closeGarage(false);e.preventDefault();}else if(e.code==='Enter'){closeGarage(true);e.preventDefault();}});
})();

