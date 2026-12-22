/* ---------- 遊戲狀態 ---------- */
var state='title',selCar=clamp(save.car|0,0,CARS.length-1),selRiv=0,curCh=0,raced={},night=!!save.night;
if(!carUnlocked(selCar)){selCar=0;save.car=0;}   // v14：存檔指到還沒解鎖的車 → 退回 0 號
var camOff=new THREE.Vector3(),camInit=false,sparkT=0,camLean=0;
var pl={},rv={},raceT=0,cdT=0,cdN=0,endT=0,won=false,shake=0,camYaw=0,zoneShown=-1,vp=null,toastT=0,menuS=0,bumpCd=0,smokeT=0;
function labels(){fsLabel();refreshSeg();
  $('bG').classList.toggle('hide',save.auto);$('touch').classList.toggle('man',!save.auto);if(page==='tutorial'&&$('pTut'))buildTut();}
function fmt(t){var m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(1);}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button');if(b)b.blur();});   // 按完按鈕就取消焦點，避免空白鍵（甩尾）又觸發按鈕
$('pz').onclick=function(){togglePause();};$('pResume').onclick=function(){togglePause();};
$('pRetry').onclick=$('rRetry').onclick=function(){startRace();};
$('pMenu').onclick=$('rMenu').onclick=function(){if(MPA)mpLeave();else toMenu();};
$('rNext').onclick=function(){if(won&&selRiv<NST-1){selRiv++;startRace();}else if(won)toMenu();else startRace();};

var SKYC={d:{top:0x1d52a0,mid:0x5f98d2,hor:0xcfe0ec,low:0x93a89c},n:{top:0x02040b,mid:0x060b1c,hor:0x0e1830,low:0x04070d}};
function applySky(){var n=night,K=n?SKYC.n:SKYC.d;
  setC(skyU.top.value,K.top);setC(skyU.mid.value,K.mid);setC(skyU.hor.value,K.hor);setC(skyU.low.value,K.low);
  skyU.glowAmt.value=n?1:0;skyU.glowCol.value.setRGB(1,.5,.16).multiplyScalar(.5);skyU.glowDir.value.set(ENDX,0,ENDZ);FOGU.gc.value.copy(skyU.glowCol.value).multiplyScalar(skyU.glowAmt.value);FOGU.gd.value.copy(skyU.glowDir.value);setC(FOGU.hi.value,K.mid);FOGU.ha.value=n?1:0;
  var fg=curScn.fog;setC(scene.fog.color,K.hor);scene.fog.near=n?fg[0]:fg[2];scene.fog.far=n?fg[1]:fg[3];
  renderer.toneMappingExposure=n?1.1:1.0;
  setC(hemi.color,n?0x8fa4d8:0xdbeaff);setC(hemi.groundColor,n?0x1a2236:0x6e6a52);hemi.intensity=n?.5:.7;
  setC(sun.color,n?0x9fb4ff:0xfff1dc);sun.intensity=n?.45:2.0;spot.intensity=n&&(QS[save.quality].spot||!NLOK)?(NLOK?1.6:4.5):0;spot.visible=spot.intensity>0;spot.castShadow=!!QS[save.quality].spot&&n;   // v18：車頭燈改由 nlight() 畫；高畫質保留弱的 SpotLight 只為了投影；白天整個關掉（以前白天也在算）
  
  stars.visible=n;skyD.visible=!n;sky.visible=n;moon.visible=n;SKYU.hazeCol.value.copy(scene.fog.color);FOGU.mist.value=n?.25:.3;curScn.sky(n);skyReady=true;v18Atlas();cEnvSet();hsNight(n);
  if(bloomP){bloomP.strength=n?.9:.25;bloomP.radius=n?.55:.4;bloomP.threshold=n?.75:.9;bloomP.enabled=!(AR.cut>=1||(isTouch&&!n));}
  carGlow(pCar);carGlow(rCar);if(A&&A.car){carGlow(A.car);carGlow(A.rcar);}updEnv();}
function toast(t){var e=$('toast');e.textContent=t;e.style.opacity=1;toastT=2.2;}
function show(id,on){$(id).classList.toggle('hide',!on);}
function toMenu(){state='menu';mirLayout();show('title',false);show('pause',false);show('result',false);show('hud',false);show('pz',false);show('fsb',false);hudCv(false);show('touch',false);show('cd',false);
  if(pCar)pCar.visible=false;if(rCar)rCar.visible=false;sndQuiet();musFor();
  if(A.mode!=='shots'){A.mode='shots';$('title').classList.add('hide');startShot('A');A.noFade=true;}else A.cut=true;
  for(var ri in raced)rerollRival(+ri);raced={};curCh=STAGES[selRiv].ch;
  tutThen=false;openPage('main');}
// v14.2：開始比賽＝先顯示讀取畫面（音樂、引擎聲淡出停止）→ 賽道（沒蓋過才蓋）→ 建車 → 預先編譯 → 建引擎聲 → 收畫面、進倒數（音樂從頭淡入）
function startRace(){var tr0=STAGES[selRiv].tr;if(LD.busy)return;
  if(!ldBegin('準備比賽',.03,'準備中…'))return;
  var c=CARS[selCar],r=rivalObj(selRiv),oldP=pCar,oldR=rCar,nP=null,nR=null;
  var step2=function(){$('ldT').textContent='準備比賽';ldSet(.62,'建立車輛…');
    nextPaint(function(){
      if(pCar)scene.remove(pCar);if(rCar)scene.remove(rCar);show('title',false);if(A.car)A.car.visible=false;if(A.rcar)A.rcar.visible=false;setFade(0);
      if(useTrack(tr0))attractReset(14);
      nP=makeCar(c);nR=makeCar(r);nP.visible=false;nR.visible=false;   // 先藏起來，倒數開始才現身
      ldSet(.75,'預先編譯畫面…');
      nextPaint(function(){
        // v13.2：每條賽道第一場先把車子、胎煙、火花都預先編譯（以前開賽第一下會頓）
        if(!LD.warm[tr0+'_race']){LD.warm[tr0+'_race']=1;}warmUp();
        ldSet(.88,'準備引擎聲…');
        // 引擎聲（AudioWorklet 非同步載入）：state 還不是 countdown，ENG.frame 不會出聲；最多等 2.5 秒
        ENG.start(c);var w0=performance.now();
        (function wait(){if(ENG.state().building&&performance.now()-w0<2500){setTimeout(wait,50);return;}
          ldEnd(function(){launch(c,r,nP,nR,oldP,oldR);});})();});});};
  if(!SCN[tr0])ensureTrack(tr0,step2,true);else nextPaint(step2);}
// 測試用同步版（__game.start）：不跳讀取畫面，行為等同 v14.1 的 startRace
function startRaceNow(){var tr0=STAGES[selRiv].tr,c=CARS[selCar],r=rivalObj(selRiv),oldP=pCar,oldR=rCar;
  if(oldP)scene.remove(oldP);if(oldR)scene.remove(oldR);show('title',false);if(A.car)A.car.visible=false;if(A.rcar)A.rcar.visible=false;setFade(0);
  if(useTrack(tr0))attractReset(14);var nP=makeCar(c),nR=makeCar(r);
  if(!LD.warm[tr0+'_race']){LD.warm[tr0+'_race']=1;warmUp();}
  sndQuiet();ENG.start(c);launch(c,r,nP,nR,oldP,oldR);}
function attractHide(){if(A.car)A.car.visible=false;if(A.rcar)A.rcar.visible=false;}   // v14.2c：讀取畫面期間選單背景的示範車會被重新顯示，進比賽前一定要再藏起來（不然會停在路中間）
function launch(c,r,nP,nR,oldP,oldR){
  attractHide();pCar=nP;rCar=nR;pCar.visible=true;rCar.visible=true;vp=profile(r.grip,r.vmax);curCh=STAGES[selRiv].ch;raced[selRiv]=1;
  carGlow(pCar);carGlow(rCar);   // 讀取時藏著的車，補上一次車燈狀態
  // 上一場的車 1.5 秒後釋放（以前只拿掉沒清，越跑越吃記憶體）
  setTimeout(function(){[oldP,oldR].forEach(function(g){if(g&&g!==pCar&&g!==rCar)dropCar(g);});},1500);
  pl={s:14,d:2.2,v:0,a:0,steer:0,drift:false,dir:0,charge:0,thr:0,bt:0,brk:0,da:DA0,dbs:0,vrec:0,boost:0,slip:0,c:c,fin:false,db:0,dist:0,scrape:0,wa:0,ax:0,ay:0,sus:newSus()};
  rv={s:22,d:-2.2,v:0,c:r,fin:false,dv:0,dist:0,sus:newSus()};snapPrev();accT=0;camInit=false;
  raceT=0;cdT=3.2;cdN=4;endT=0;won=false;zoneShown=-1;camYaw=TH[0];shake=0;state='countdown';
  SND.resetRace();SND.setIntensity(1);sndL=1;sndLog=[{t:0,s:pl.s,L:1}];curTrk=null;musFor();   // 讀取畫面期間音樂是暫停的，musFor 只換曲，ldEnd 收尾時才從頭淡入
  hudReset();mirReset();
  show('menu',false);show('pause',false);show('result',false);show('hud',true);show('pz',true);show('fsb',true);hudCv(true);show('touch',isTouch);show('cd',true);labels();}
function togglePause(){if(MPA){mpPause();return;}if(state==='race'){state='paused';labels();show('pause',true);sndQuiet();}else if(state==='paused'){state='race';show('pause',false);}}
document.addEventListener('visibilitychange',function(){if(document.hidden&&state==='race')togglePause();});
window.addEventListener('blur',function(){if(state==='race'&&!MPA)togglePause();});   // v13.3：電腦版點到別的視窗也暫停（連線對戰不停，對方還在跑）

/* ---------- 全螢幕 ---------- */
var fsEl=document.documentElement,fsReq=fsEl.requestFullscreen||fsEl.webkitRequestFullscreen||fsEl.msRequestFullscreen,fsAvail=!!(fsReq&&(document.fullscreenEnabled||document.webkitFullscreenEnabled)),maxed=false,fsMsgTm=0;
function inFs(){return !!(document.fullscreenElement||document.webkitFullscreenElement);}
function fsLabel(){var b=$('fsb'),t=inFs()?'結束全螢幕':(maxed?'結束最大化':'全螢幕');b.setAttribute('aria-label',t);b.title=t;refreshSeg();}   // v13：圖示鈕，文字放 aria-label
function fsMsg(t){var e=$('fsmsg');e.textContent=t;e.classList.remove('hide');clearTimeout(fsMsgTm);fsMsgTm=setTimeout(function(){e.classList.add('hide');},2500);}
function setMax(on){maxed=on;document.body.classList.toggle('max',on);if(on){try{window.scrollTo(0,1);}catch(e){}}resize();fsLabel();}
function fsFail(){setMax(true);fsMsg('這個瀏覽器不能全螢幕，可改用 Chrome／Safari 開新分頁再試；iPhone 只能最大化');}
function fsEntered(){fsLabel();resize();try{if(isTouch&&screen.orientation&&screen.orientation.lock){var p=screen.orientation.lock('landscape');if(p&&p.catch)p.catch(function(){});}}catch(e){}}
function toggleFs(){
  if(inFs()){try{var ex=document.exitFullscreen||document.webkitExitFullscreen,p=ex&&ex.call(document);if(p&&p.catch)p.catch(function(){});}catch(e){}return;}
  if(maxed){setMax(false);return;}
  if(!fsAvail){fsFail();return;}
  try{var r=fsReq.call(fsEl);if(r&&r.then)r.then(fsEntered,fsFail);else setTimeout(function(){if(!inFs())fsFail();},700);}catch(e){fsFail();}}
$('fsb').onclick=toggleFs;
['fullscreenchange','webkitfullscreenchange'].forEach(function(ev){document.addEventListener(ev,function(){fsLabel();resize();});});

/* ---------- 局部雷達（車頭朝上，半徑約 250 公尺） ---------- */
// v11a：急彎提示（用雷達橘色那個 HARD 判斷）：約 2.6 秒前在畫面中上方出現方向箭頭，1～3 個箭頭＝急的程度
function mkTSeg(){var H=HARD,out=[],st=-1,i,j;for(i=0;i<N;i++){if(H[i]&&st<0)st=i;if((!H[i]||i===N-1)&&st>=0){if(i-st>=5){var mx=0,sum=0;for(j=st;j<i;j++){if(Math.abs(T[j])>Math.abs(mx))mx=T[j];sum+=T[j]*DS;}
  var a=Math.abs(mx)*1000,b=Math.abs(sum);out.push({s0:st*DS,s1:i*DS,dir:sum>0?1:-1,lv:(a>=30||b>=2)?3:((a>=18||b>=.9)?2:1)});}st=-1;}}return out;}
var turnK='';function updTurn(s,v){var el=$('turn');if(!curScn||!HARD){return;}var S=curScn.TSEG||(curScn.TSEG=mkTSeg()),look=Math.max(40,v*2.6),hit=null;
  for(var q=0;q<S.length;q++){var g=S[q];if(g.s0+6>s&&g.s0-s<look){hit=g;break;}}
  var k=hit&&v>8&&state==='race'?hit.dir+'_'+hit.lv:'';if(k===turnK)return;turnK=k;
  if(!k){el.classList.add('hide');return;}
  var ch=hit.dir>0?'›':'‹',str='';for(var n=0;n<hit.lv;n++)str+=ch;   // dir>0＝右彎
  el.className='l'+hit.lv;el.firstChild.textContent=str;el.lastChild.textContent=(hit.dir>0?'右':'左')+['','彎','急彎','髮夾彎'][hit.lv];}
// v13：雷達 sizeRadar／drawRadar 移到 10b-hud.js

/* ---------- 更新 ---------- */
var o1={},o2={};
// 轉向靈敏度：r＝打方向盤的速度倍率，g＝小幅輸入的反應曲線（全打滿時都一樣是 1，過彎極限不變）
var SENS={low:{r:.8,g:1.2},mid:{r:1,g:1},high:{r:1.25,g:.82}};
// 智慧油門／煞車／甩尾角度參數
// v11a：甩尾輔助強度（弱／強）、作用範圍（離牆公尺）、修正時的輪胎刷速；擦牆摩擦係數與接觸阻力
var ASSIST_K={off:0,weak:1.4,strong:2.2},ASSIST_ZONE=3,ASSIST_T=.7,ASSIST_TAU=.35,ASSIST_MAX=1.1,ASSIST_SCRUB=2,WALL_MU=2.5,WALL_DRAG=20,WALL_HMU=1,WALL_HMAX=.15;
// v13.3 甩尾循彎：往內打收緊（×抓地力/車速）、反打放寬、刮速係數與上限（m/s²）、放開方向時車頭回正、往外偏時拉回
var DR_IN=.3,DR_OUT=.4,DR_SCRUB=.8,DR_SCRUBMAX=25,DR_HOLD=1.5,DR_CATCH=3;
// v13.3 車身四角碰護欄：護欄內面（離中心線公尺）、車尾貼欄時的摩擦減速（m/s²）
var RAIL=5.38,RUB_DRAG=3;
// 車身（含甩尾角度）不穿過護欄時，甩尾角度最多能多大；穿過就把甩尾角度推小（車尾推正）
function slipFit(d,a,slip,ti,s){var T0=TYPES[ti|0]||TYPES[0],hl=T0.Ln/2,hw=T0.W/2,psi=a+slip,m=(HWA?railAt(s):RAIL)-Math.abs(d),e=hl*Math.abs(Math.sin(psi))+hw*Math.cos(psi);
  if(e<=m)return slip;var r=Math.hypot(hl,hw),pm=m>=r?Math.PI/2:(m<=hw?0:Math.asin(m/r)-Math.atan2(hw,hl));
  if(Math.abs(a)>=pm)return 0;return (psi<0?-1:1)*pm-a;}
// v14 各車手感個性（只改這張表就好）：drv 驅動 F 前驅／R 後驅／A 四驅／M 中置四驅；brk 煞車力倍率（車重＋煞車系統）；tq 電動扭力（低速多、高速少，0＝汽油）
// 驅動方式決定：甩尾起始車速 dv、起始角 da0、角度變化 dr、甩尾掉速 dl、出甩尾回抓地秒數 dx、轉向反應 sr
var HDRV={F:{dv:13,da0:.5,dr:1,dl:1.12,di:.25,dx:.4,sr:1},R:{dv:11,da0:.66,dr:1.25,dl:1,di:.25,dx:.5,sr:1.05},A:{dv:14,da0:.5,dr:.85,dl:.82,di:.25,dx:.3,sr:1},M:{dv:12,da0:.6,dr:1.15,dl:.86,di:.25,dx:.34,sr:1.15}};
var HND={Z33S:{drv:'F',brk:1.06,tq:0},YP5:{drv:'A',brk:.92,tq:.25,di:.17},XR60:{drv:'A',brk:.94,tq:.12},K12X:{drv:'F',brk:1,tq:0},TR8S:{drv:'F',brk:.95,tq:0},LN45:{drv:'A',brk:.96,tq:0},
 P92:{drv:'R',brk:1.15,tq:0},R36:{drv:'A',brk:1.1,tq:0},V12S:{drv:'M',brk:1.15,tq:0},RD28:{drv:'A',brk:1,tq:.3}};
var HND0={drv:'',brk:1,tq:0},HDRV0={dv:13,da0:.55,dr:1,dl:1,di:.25,dx:.4,sr:1};
function hnd(c){var h=HND[c&&c.name]||HND0;if(!h.D){var b=HDRV[h.drv]||HDRV0,D={},k;for(k in b)D[k]=h[k]!=null?h[k]:b[k];h.D=D;}return h;}   // 個別車可覆寫 dv/da0/dr/dl/di/dx/sr（di＝進入甩尾秒數）
var SMART_LOOK=60,SMART_K=1.35,SMART_DEC=6,SMART_BAND=2.5,DRIFT_THR=.7,THR_RATE=5,BRK_T=.4,BRK_MIN=.3,DA0=.55,DA_MIN=.1,DA_RATE=1.1;
// 往前看 SMART_LOOK 公尺，用玩家自己車子的過彎極限（含甩尾抓地加成）算出建議車速
function smartVrec(p,c){var i0=Math.floor(p.s/DS),vr=c.vmax*1.2,g=c.grip*SMART_K,n=Math.ceil(SMART_LOOK/DS);
  for(var j=1;j<=n;j++){var q=i0+j;if(q>=N)break;var cv=Math.abs(T[q]);if(cv<1e-4)continue;
    var vl=Math.sqrt(g/cv),dd=Math.max(0,q*DS-p.s),v2=Math.sqrt(vl*vl+2*SMART_DEC*dd);if(v2<vr)vr=v2;}
  return vr;}
function updPlayer(dt){var p=pl,c=p.c,H=hnd(c),HD=H.D,si=key.r-key.l,Tc=samp(T,p.s),SS=SENS[save.steerSens]||SENS.mid,v0=p.v,a0=p.a;
  // 方向盤：慢慢打到底（中：約 0.25 秒），放開或反打時快速回正、先經過中間
  var hs=clamp((p.v-15)/Math.max(1,c.vmax-15),0,1),st=p.steer;
  if(si!==0&&st*si>=0){st+=si*4.2*SS.r*HD.sr*(1-.3*hs)*dt;if(st*si>1)st=si;}
  else{var ns=st-(st>0?1:-1)*10*SS.r*dt;st=(ns*st<=0)?0:ns;}
  p.steer=st;
  var ge=(1+.7*hs)*SS.g,seff=(st<0?-1:1)*Math.pow(Math.abs(st),ge);   // 高速時小幅輸入比較溫和
  // 漸進煞車：輕點只有輕微減速，按住約 0.4 秒加到全力（放開很快歸零）
  var brake=!!key.b;
  if(p.fin){brake=true;p.bt=BRK_T;}else if(brake)p.bt=Math.min(BRK_T,p.bt+dt);else p.bt=Math.max(0,p.bt-dt*5);
  var bu=clamp(p.bt/BRK_T,0,1);p.brk=brake?BRK_MIN+(1-BRK_MIN)*bu*bu*(3-2*bu):0;
  // 油門 0～1：手動＝油門鍵 1、只按甩尾鍵 0.7；自動＝智慧油門（直線全開、彎前預先收油，不會自動煞車）
  var thT;
  if(brake)thT=0;
  else if(save.auto){p.vrec=smartVrec(p,c);thT=p.drift?DRIFT_THR:clamp((p.vrec-p.v)/SMART_BAND,0,1);}
  else thT=key.g?1:(key.d?DRIFT_THR:0);
  p.thr+=clamp(thT-p.thr,-THR_RATE*dt,THR_RATE*dt);var thr=brake?0:p.thr;
  var vmax=c.vmax*(p.boost>0?1.14:1);
  if(brake)p.v-=24*H.brk*p.brk*dt;else p.v+=(c.acc*(1+H.tq*(1-2*p.v/c.vmax))*thr*(1-p.v/vmax)+(p.boost>0?13*clamp(thr/.6,0,1):0)-3.5*(1-thr))*dt;
  if(p.boost>0)p.boost-=dt;
  if(!p.drift&&key.d&&p.v>HD.dv&&Math.abs(si)>.3){p.drift=true;p.dir=si>0?1:-1;p.charge=0;p.da=HD.da0;}
  // 甩尾角度：往彎內打＝角度變大（轉更緊、掉速多）；放開方向＝維持；反打＝角度變小，可以拉直出彎
  if(p.drift){if(!key.d||p.v<8){p.drift=false;if(p.charge>.45){p.boost=Math.min(1.7,.4+p.charge*.6);if(AC&&!quiet)SND.boost(p.charge);}}
    else{p.da=clamp(p.da+st*p.dir*DA_RATE*HD.dr*dt,DA_MIN,1);p.charge+=dt*((Tc*p.dir>.004)?1:.2);p.v-=2.4*HD.dl*(.45+p.da)*dt;
      if(!p.hint&&p.charge>.45&&state==='race'&&(save.boostTip|0)<3&&p===pl){p.hint=1;save.boostTip=(save.boostTip|0)+1;persist();toast('集氣完成！放開甩尾＝噴射');}}}
  // 甩尾進入約 0.25 秒、退出約 0.4 秒漸變（smoothstep，收車比較柔順）
  p.db=clamp(p.db+(p.drift?dt/HD.di:-dt/HD.dx),0,1);var db=p.db*p.db*(3-2*p.db);p.dbs=db;
  var grip=c.grip*(1+.4*db),wmax=Math.min(1.7,grip/Math.max(p.v,7));
  var se=seff*(1-db)+clamp(p.dir*(.15+.85*p.da)+st*.3,-1,1)*db,wy=se*wmax;
  // v13.3 甩尾循彎：放開方向＝剛好沿著彎走；往彎內打＝更緊；反打＝放寬。超過甩尾極限時，多出來的側向力換成減速（輪胎刮掉速度），不往外滑
  if(db>0){var kk=st*p.dir,sT=Math.abs(Tc)<.003?p.dir:(Tc>0?1:-1),gin=p.d*sT>0?(HWA?wallAt(p.s):WALL)-Math.abs(p.d):9,gk=clamp((gin-1.2)/2,0,1),   // gk：靠近彎內護欄時，往內收緊漸漸取消
      wc=p.v*Tc+p.dir*(kk>0?DR_IN*gk:DR_OUT)*kk*c.grip/Math.max(p.v,7),al=p.v*Math.abs(wc);
    if(al>grip)p.v-=Math.min(DR_SCRUBMAX,DR_SCRUB*(al-grip))*dt*db;
    if(Math.abs(kk)<.1)wc-=p.a*DR_HOLD;if(p.a*sT<0&&kk>-.1)wc-=p.a*DR_CATCH;if(kk>0&&p.a*sT>0)wc-=p.a*DR_CATCH*(1-gk);
    wy=se*wmax*(1-db)+wc*db;}
  p.a+=(wy-p.v*Tc)*dt;
  if(Math.abs(si)<.1&&!p.drift)p.a-=p.a*Math.min(1,dt*1.6)*(1-db);
  // v11a 甩尾輔助：甩尾中或高速過彎時靠近護欄，依離牆距離與朝牆橫向速度，把行進方向輕輕往路中間修（玩家往牆打就幾乎不介入）
  p.ast=0;var AK=ASSIST_K[save.assist]||0;
  if(AK>0&&p.v>12&&!p.fin){var adw=Math.abs(p.d),sgw=p.d>0?1:-1,gw=(HWA?wallAt(p.s):WALL)-adw,hiC=Math.abs(Tc)*p.v*p.v>c.grip*.7;
    if((p.db>.05||hiC)&&gw<ASSIST_ZONE){var vlw=p.v*Math.sin(p.a)*sgw;   // 朝牆的橫向速度
      if(vlw>-1){var ttw=gw/Math.max(.01,vlw+Math.max(0,(se*wmax-p.v*Tc)*sgw)*p.v*.15);   // 幾秒後撞牆
        if(ttw<ASSIST_T){var aT=Math.asin(clamp(gw/ASSIST_T/p.v,0,1)),ex=(p.a+(se*wmax-p.v*Tc)*.15)*sgw-aT;   // 預估 0.15 秒後的方向，只修掉「太快撞牆」那部分的角度
          if(ex>0){var ovr=si*sgw>.1?(p.db>.5?.5:.15):1,cr=Math.min(ASSIST_MAX*AK,ex*AK/ASSIST_TAU)*ovr;
            p.a-=sgw*cr*dt;p.v-=p.v*cr*dt*ASSIST_SCRUB;p.ast=cr;}}}}}
  p.a=clamp(p.a,-.95,.95);p.v=Math.max(0,p.v);
  var ds=p.v*Math.cos(p.a)*dt/clamp(1-p.d*Tc,.6,1.6);p.s+=ds;p.d+=p.v*Math.sin(p.a)*dt;p.dist+=p.v*dt;
  // 護欄：推回、反彈部分角度、依撞擊角度掉速，不會卡在牆上磨
  var WLp=HWA?wallAt(p.s):WALL;if(Math.abs(p.d)>WLp){var sg=p.d>0?1:-1,ang=p.a*sg,vw0=p.v;p.d=sg*WLp;
    if(ang>0){var imp=p.v*Math.sin(ang);
      if(imp>1.2){var k=clamp((ang-.04)/.5,0,1),loss=.03+((c.type===2?.18:.28)-.03)*k+Math.min(WALL_HMAX,WALL_HMU*ang);p.v*=1-loss;p.a=-p.a*.3;
        shake=Math.max(shake,Math.min(.35,imp*.05));
        if(imp>3.5){crash(imp/14);p.drift=false;p.charge=0;}else crash(imp/30);}
      else{p.v*=1-Math.min(.12,WALL_MU*ang);p.a=-sg*.02;}   // v11a：擦牆依切入角度掉速（牆幫你轉多少，就吃掉多少速度）
      p.wallT=(p.wallT||0)+dt;}
    p.wl=(p.wl||0)+vw0-p.v;
    if(p.v>4)p.scrape=.12;}
  if(p.scrape>0){var vw1=p.v;if(p.v>4)p.v=Math.max(4,p.v-WALL_DRAG*dt);p.wl=(p.wl||0)+vw1-p.v;p.scrape-=dt;}   // v11a：擦牆後 0.12 秒內持續摩擦減速（貼著牆磨＝一直減速）
  p.slip+=((st*.1)*(1-db)+p.dir*(.25+.45*p.da)*db-p.slip)*Math.min(1,dt*7);
  var sfit=slipFit(p.d,p.a,p.slip,c.type,p.s);p.rub=0;if(sfit!==p.slip){p.slip=sfit;p.rub=1;if(p.v>4)p.v=Math.max(4,p.v-RUB_DRAG*dt);}   // v13.3 車尾碰護欄：推正＋輕微掉速
  // 前輪角度（甩尾時反打，角度越大反打越多）
  p.wa=.44*((1-db)*st+db*clamp(-p.dir*(.3+.5*p.da)+st*.15,-1,1));
  p.ax=(p.v-v0)/dt;p.ay=p.v*(p.v*Tc+clamp((p.a-a0)/dt,-2,2));
  p.s=Math.min(p.s,L-6);}
function updRival(dt){var r=rv,c=r.c,i=clamp(Math.round(r.s/DS),0,N-1),gap=r.s-pl.s;
  // v16 追逐感：個性（直線／彎道倍率）×追趕倍率 mb（平滑）。彎中加速有上限，看起來像靠出彎和直線追上
  var h=c.hard?1:0,P=RPERS[(c.si||0)%3],cf=clamp((1-vp[i]/c.vmax)/.45,0,1),pers=P.s*(1-cf)+P.c*cf,pv=Math.max(10,pl.v),m=1,bh=-gap;
  var u=0;if(bh>0){if(bh>CHASE.near[h]){u=clamp((bh-CHASE.near[h])/70,0,1);u=u*u*(3-2*u);m=1+.02+CHASE.k[h]*u;}else if(bh>8)m=1.015;}
  else{var tl=gap/pv,L0=CHASE.lead0[h],L1=CHASE.lead[h];if(tl>L0)m=1-CHASE.slow[h]*clamp((tl-L0)/(L1-L0),0,1)-.06*clamp((tl-L1)/1.5,0,1);}
  if(FIN-r.s<CHASE.fin[0]&&gap/pv<CHASE.lead[h])m*=CHASE.fin[1+h];
  r.mb=(r.mb||1)+(m-(r.mb||1))*Math.min(1,dt*.8);
  var mb=cf>.25?Math.min(r.mb,CHASE.cap[h]+.09*u):r.mb,vt=r.fin?0:vp[i]*pers*mb;
  if(u>0&&!r.fin)vt=Math.max(vt,Math.min(cf<.25?pl.v*(1+.07*u)+1.5*u:pl.v*(.98+.05*u),vp[i]*1.25));   // 被甩很遠：直線比你快、彎道跟你差不多（最多超過自己過彎極限 25%），一定追得回來
  var Ta=T[Math.min(N-1,i+9)],dt0=clamp(Ta*200,-1,1)*2.7,lim=3.7;
  if(HWA){var wq=wallAt(r.s);dt0*=wq/WALL;lim=wq-.35;}   // v15b 窄路（陽投農路段）：車道中心、橫向上限跟著路寬縮（離護欄同樣留 0.35 m）
  r.atk=0;
  if(gap<0&&gap>-16){var ov=Math.abs(r.d-pl.d)<2.3;
    // v16 超車：先搶彎內側；你擋住內側就在後面施壓（不硬撞），到直線換邊並排超；車道空了就多催一點
    if(Math.abs(Ta)>.004&&pl.d*dt0>0&&Math.abs(pl.d)>1){dt0=pl.d>0?pl.d-2.7:pl.d+2.7;if(Math.abs(r.d-dt0)>1)vt=Math.min(vt,pl.v+.3);}
    else if(ov)dt0=pl.d>0?pl.d-2.7:pl.d+2.7;
    if(!ov&&!r.fin){vt*=CHASE.atk[h];r.atk=1;}else if(gap>-9)vt=Math.min(vt,pl.v+.5);}
  if(r.v<vt)r.v=Math.min(vt,r.v+c.acc*(1+Math.max(0,r.mb-1)*2)*(1-r.v/Math.max(c.vmax*1.08,vt*1.06))*dt);else r.v=Math.max(vt,r.v-13*dt);
  var nd=r.d+(clamp(dt0,-lim,lim)-r.d)*Math.min(1,dt*1.8);r.dv=(nd-r.d)/Math.max(dt,.001);r.d=nd;
  r.s=Math.min(L-6,r.s+r.v*dt/clamp(1-r.d*T[i],.6,1.6));
  rivDrift(r,i,dt);}
// v11a：對手甩尾（只影響車身角度、胎煙、胎嘯；車速照 vp）。每個彎依關卡機率決定甩不甩，角度跟彎道曲率×車速²（側向加速度需求）成正比
function rivDrift(r,i,dt){var c=r.c,st=(c.si===undefined?0:c.si)%3,Tm=0,k;for(k=2;k<12;k+=2)Tm+=T[Math.min(N-1,i+k)];Tm/=5;
  var q=r.v*r.v*Math.abs(Tm)/Math.max(1,c.grip),inC=Math.abs(Tm)>.0045&&r.v>14&&!r.fin;
  if(inC&&!r.inC){r.cn=(r.cn||0)+1;r.dOn=hash(r.cn*3.71+st*11.3+(c.ci||0)*.77)<RDRIFT.p[st]*(c.hard?1.05:1);r.dSg=Tm>0?1:-1;}
  r.inC=inC;var tg=0;
  if(inC&&r.dOn&&(Tm>0?1:-1)===r.dSg){var u=clamp((q-.3)/.6,0,1);tg=r.dSg*RDRIFT.ang[st]*(c.hard?1.12:1)*u*u*(3-2*u);}
  var sl=r.slip||0,rt=Math.abs(tg)>Math.abs(sl)?3.2:2.2;r.slip=sl+clamp(tg-sl,-rt*dt,rt*dt);r.drift=Math.abs(r.slip)>.1;}
function collide(dt){var dsv=rv.s-pl.s,dd=rv.d-pl.d;bumpCd-=dt;
  if(Math.abs(dsv)<4.1&&Math.abs(dd)<1.85){var ov=1.85-Math.abs(dd),sg=dd>=0?1:-1;var wr=HWA?wallAt(rv.s):WALL,wp=HWA?wallAt(pl.s):WALL;rv.d=clamp(rv.d+sg*ov*.5,-wr,wr);pl.d=clamp(pl.d-sg*ov*.5,-wp,wp);
    if(Math.abs(dsv)>2.4){if(dsv>0)pl.v=Math.min(pl.v,rv.v*.97);else rv.v=Math.min(rv.v,pl.v*.97);}
    if(bumpCd<=0){crash(.25);bumpCd=.4;shake=Math.max(shake,.12);}}}
function finish(){show('pz',false);show('fsb',false);hudCv(false);show('touch',false);
  var r=rivalObj(selRiv),last=selRiv===NST-1,chEnd=selRiv%3===2&&!last;
  if(won){var ub=[6,7,8,9].map(carUnlocked);var bt=save.best[selRiv];if(!bt||raceT<bt)save.best[selRiv]=raceT;if(save.diff===1){var bh=save.bestH[selRiv];if(!bh||raceT<bh)save.bestH[selRiv]=raceT;}save.unlocked=Math.max(save.unlocked,Math.min(NST,selRiv+2));persist();
    $('rTitle').textContent=save.diff?'勝利！（困難）':'勝利！';$('rTitle').style.color='#ffd400';
    $('rText').innerHTML='時間 '+fmt(raceT)+'　最佳 '+fmt(save.best[selRiv])+'<br>'+(last?TRACKN[STAGES[selRiv].tr]+'三位對手全部擊敗，你是陽明山最快的人！':chEnd?TRACKN[STAGES[selRiv].tr]+'三位對手全部擊敗！<br>'+CHN[STAGES[selRiv].ch+1]+'「'+TRACKN[CHT[STAGES[selRiv].ch+1]]+'」已解鎖。':'下一位對手已解鎖：'+(STAGES[selRiv+1].ch?TRACKN[STAGES[selRiv+1].tr]+' ':'')+STAGES[selRiv+1].name);
    var nu=[6,7,8,9].filter(function(i,k){return !ub[k]&&carUnlocked(i);}).map(function(i){return CARS[i].name;});if(nu.length)$('rText').innerHTML+='<br><b style="color:#7fe08a">新車解鎖：'+nu.join('、')+'</b>';   // v14
    $('rRetry').classList.remove('hide');$('rNext').textContent=last?'回主選單':chEnd?'前往'+CHN[STAGES[selRiv].ch+1]+' ▶':'挑戰下一關 ▶';}
  else{$('rTitle').textContent='落敗…';$('rTitle').style.color='#ff6a5a';var gm=Math.max(1,Math.round(rv.s-pl.s)),gs=gm/Math.max(pl.v,8),TIPS=['髮夾彎前先點煞車，比撞護欄快得多。','甩尾時圓錶外圈變藍再放開，出彎會噴射加速。','甩尾角度夠用就好，甩太開會一直掉速。','擦到護欄很掉速，寧可早一點收油。','覺得車子轉不過去，可以到設定把轉向靈敏度調高。'],tip=TIPS[(save.tipI=((save.tipI|0)+1)%TIPS.length)];persist();
    $('rText').innerHTML='被「'+r.name.split('　')[1]+'」（'+r.car+'）先衝過終點，差 '+gm+' 公尺（約 '+gs.toFixed(1)+' 秒）。'+(save.best[selRiv]?'<br><span class="rSub">本關最佳 '+fmt(save.best[selRiv])+'</span>':'')+'<br>提示：'+tip;$('rNext').textContent='再挑戰 ▶';$('rRetry').classList.add('hide');}
  show('result',true);state='done';sndQuiet();if(AC)SND.jingle(won?'win':'lose');}
/* ---------- 視覺懸吊（彈簧，約 2.5Hz、阻尼 0.5；只影響畫面） ---------- */
function newSus(){return {p:0,r:0,y:0,vp:0,vr:0,vy:0};}
var SW=2*Math.PI*2.5,SZ=.5;
function spr(S,k,vk,t,dt){S[vk]+=(SW*SW*(t-S[k])-2*SZ*SW*S[vk])*dt;S[k]+=S[vk]*dt;}
function visStep(dt,rv0,rdv0){var S=pl.sus;
  spr(S,'p','vp',clamp(pl.ax*.0022,-.05,.03),dt);
  spr(S,'r','vr',clamp(-pl.ay*.0026-pl.dbs*pl.dir*.012*(.45+pl.da),-.068,.068),dt);
  spr(S,'y','vy',-.035*pl.db,dt);
  var r=rv,i=clamp(Math.round(r.s/DS),0,N-1),R=r.sus,ax=(r.v-rv0)/dt,ay=r.v*r.v*T[i]+clamp((r.dv-rdv0)/dt,-20,20);r.dist+=r.v*dt;
  spr(R,'p','vp',clamp(ax*.0015,-.035,.02),dt);spr(R,'r','vr',clamp(-ay*.0017-(r.slip||0)*.03,-.05,.05),dt);}
// 固定步長 120Hz；畫面用前後兩步內插
var HSTEP=1/120,accT=0,alphaT=0,PVP={},PVR={},IP={},IR={},PKEYS=['s','d','a','slip','v','dist','wa','db'],RKEYS=['s','d','v','dv','dist','slip','a','wa'],SKEYS=['p','r','y'];
function snapPrev(){var i;for(i=0;i<PKEYS.length;i++)PVP[PKEYS[i]]=pl[PKEYS[i]]||0;for(i=0;i<RKEYS.length;i++)PVR[RKEYS[i]]=rv[RKEYS[i]]||0;
  for(i=0;i<3;i++){PVP['u'+SKEYS[i]]=pl.sus?pl.sus[SKEYS[i]]:0;PVR['u'+SKEYS[i]]=rv.sus?rv.sus[SKEYS[i]]:0;}}
function interp(a){var i,k,b=1-a;for(i=0;i<PKEYS.length;i++){k=PKEYS[i];IP[k]=PVP[k]*b+(pl[k]||0)*a;}for(i=0;i<RKEYS.length;i++){k=RKEYS[i];IR[k]=PVR[k]*b+(rv[k]||0)*a;}
  for(i=0;i<3;i++){k=SKEYS[i];IP[k]=PVP['u'+k]*b+pl.sus[k]*a;IR[k]=PVR['u'+k]*b+rv.sus[k]*a;}}
function update(dt){
  if(MPA){mpUpdate(dt);return;}
  if(state==='title'||state==='menu')attractStep(dt);
  if(state==='countdown'){cdT-=dt;var n=Math.ceil(cdT);if(n!==cdN){cdN=n;if(n>0&&n<=3){$('cd').textContent=n;beep(440);}else if(n<=0){$('cd').textContent='GO!';beep(880,.4);state='race';setTimeout(function(){show('cd',false);},700);}}}
  if(state==='race'){raceT+=pl.fin||rv.fin?0:dt;var rv0=rv.v,rdv0=rv.dv;updPlayer(dt);updRival(dt);collide(dt);visStep(dt,rv0,rdv0);
    if(!endT){if(pl.s>=FIN){pl.fin=true;won=!rv.fin;endT=1.6;}else if(rv.s>=FIN&&!rv.fin){rv.fin=true;endT=2.2;won=false;}}
    else{if(rv.s>=FIN)rv.fin=true;endT-=dt;if(endT<=0)finish();}
    var Lq=SND.calcIntensity({s:pl.s,state:state,v:pl.v,drift:pl.drift,distLeft:FIN-pl.s,gap:pl.s-rv.s,raceT:raceT,dt:dt});if(Lq!==sndL){sndL=Lq;SND.setIntensity(Lq);sndLog.push({t:+raceT.toFixed(2),s:Math.round(pl.s),L:Lq,gap:Math.round(pl.s-rv.s),gu:+SND.gapUsed().toFixed(2)});}
    var z=0;for(var q=0;q<marks.length;q++)if(pl.s>=marks[q].s-5)z=q;if(z!==zoneShown){zoneShown=z;toast(marks[z].name);}}
  if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').style.opacity=0;}}
var pcx=0,pcz=0,pth=0,rvx=0,rvz=0;
function render(dt,time){
  if(state==='garage'){garageFrame(dt);return;}
  var racing=(state!=='menu'&&state!=='title');
  if(racing&&pCar){
    interp(alphaT);var P=IP,Q=IR;
    wpos(P.s,P.d,o1);var sl=-Math.atan(slopeAt(P.s)),yaw=o1.th+P.a+P.slip;
    place(pCar,o1,yaw,sl,0);carPose(pCar,P,P.dist,P.wa);pCar.visible=true;if(pCar.userData.noz){jetStep(pCar,P,P.wa,state==='race'&&pl.thr>.9,dt,yaw);ENG.jet(pCar.userData);}var pu=pCar.userData,brk=(key.b||pl.fin||pl.brk>0);pu.bl+=((brk?1:0)-pu.bl)*(1-Math.exp(-dt*14));var bl=pu.bl;pu.tail.color.setRGB(pu.tk+(7-pu.tk)*bl,pu.tk*.02+(.6-pu.tk*.02)*bl,pu.tk*.018+(.45-pu.tk*.018)*bl);pu.tg.forEach(function(t){t.scale.setScalar(.6+.7*bl);});carRefl(pCar,P.s,o1.th,P.v,(night?.16:0)+bl*(night?.7:.3));
    wpos(Q.s,Q.d,o2);var ra=MPA?Q.a:clamp(Q.dv*.03,-.3,.3);place(rCar,o2,o2.th+ra+slipFit(Q.d,ra,Q.slip,rv.c&&rv.c.type,Q.s),-Math.atan(slopeAt(Q.s)),0);carPose(rCar,Q,Q.dist,MPA?Q.wa:rivWA(Q));rCar.visible=true;carRefl(rCar,Q.s,o2.th,Q.v,night?.16:0);if(rCar.userData.noz)jetStep(rCar,Q,MPA?Q.wa:rivWA(Q),state==='race'?null:false,dt,o2.th);if(MPA)mpRenderFx();
    // 相機：彈簧臂（相對車子的位移做指數平滑，跟幀率無關）
    var kf=function(k){return 1-Math.exp(-k*dt);};
    var ty=o1.th+P.a*.55+P.slip*.3;if(!camInit)camYaw=ty;camYaw+=(ty-camYaw)*kf(5);
    var sp=P.v/55,dist=7.2+sp*1.6,ox=-Math.cos(camYaw)*dist,oz=-Math.sin(camYaw)*dist,oy=3.1+dist*.07;
    if(!camInit){camOff.set(ox,oy,oz);camInit=true;}else{var kk=kf(9);camOff.x+=(ox-camOff.x)*kk;camOff.z+=(oz-camOff.z)*kk;camOff.y+=(oy-camOff.y)*kf(6);}
    // 晃動：平滑的正弦雜訊，振幅指數衰減
    shake*=Math.exp(-dt*4.5);if(shake<.002)shake=0;
    var sx=(Math.sin(time*37.1)+.6*Math.sin(time*53.3+1.7)+.4*Math.sin(time*71.9+.4))/2*shake*.7,sy=(Math.sin(time*41.7+.9)+.6*Math.sin(time*59.1+2.3)+.4*Math.sin(time*67.3+1.1))/2*shake*.7;
    cam.position.set(o1.x+camOff.x-Math.sin(camYaw)*sx,o1.y+camOff.y+sy,o1.z+camOff.z+Math.cos(camYaw)*sx);cam.lookAt(o1.x+Math.cos(camYaw)*7,o1.y+.9+sy*.5,o1.z+Math.sin(camYaw)*7);
    // v18：甩尾傾斜（跟著車身側傾）＋高速細微震動
    var dk=clamp(P.slip/.5,-1,1),kc=kf(4.5);camLean+=(dk-camLean)*kc;var rb=Math.max(0,sp-.55)*.022*(racing&&state==='race'?1:0);
    cam.rotateZ(-camLean*.045+Math.sin(time*31)*rb*.10);cam.position.y+=(Math.sin(time*47)+.6*Math.sin(time*71.3))*rb;
    var fov=62+sp*20+Math.abs(camLean)*2.5+(pl.boost>0?6:0);if(cam.aspect<1)fov+=14;cam.fov+=(fov-cam.fov)*Math.min(1,dt*4);cam.updateProjectionMatrix();
    var hx=Math.cos(yaw),hz=Math.sin(yaw);spot.position.set(o1.x+hx*1.5,o1.y+1.3,o1.z+hz*1.5);spotT.position.set(o1.x+hx*30,o1.y-3,o1.z+hz*30);
    smokeT-=dt;if((P.db>.35||pl.boost>0)&&smokeT<=0&&state==='race'){smokeT=.04*smk().iv/Math.max(.35,pl.boost>0?1:P.db);var wsd=smokeI&1?.72:-.72;puff(o1.x-hx*1.45-hz*wsd,o1.y+.28,o1.z-hz*1.45+hx*wsd,pl.boost>0?0x6fd3ff:0xdddddd,hx*pl.v*.34,hz*pl.v*.34);}
    rivFx(rv,o2,dt,state==='race');
    sparkT-=dt;if((pl.scrape>0||pl.rub)&&pl.v>4&&sparkT<=0&&state==='race'){sparkT=.03;var ws=pl.d>0?1:-1,fo=pl.scrape>0?.6+Math.random()*1.2:-(TYPES[pl.c.type|0].Ln/2-.3),fx=o1.x+hx*fo-hz*ws*.95,fz=o1.z+hz*fo+hx*ws*.95;
      spark(fx,o1.y+.35+Math.random()*.3,fz,Math.random()<.5?0xffb030:0xffe060,-hx*pl.v*.35,-hz*pl.v*.35);}
    rivFlash(dt);rearWarn(dt);   // v16
    // HUD
    hudFrame(dt);
    pcx=o1.x;pcz=o1.z;pth=o1.th;rvx=o2.x;rvz=o2.z;updTurn(pl.s,pl.v);
    if(AC&&state==='race'){var G=[13,23,33,43,70],g=0;while(pl.v>G[g])g++;var lo=g?G[g-1]:0,fr=(pl.v-lo)/(G[g]-lo),f=62+g*9+fr*95;
      eng1.frequency.setTargetAtTime(f,AC.currentTime,.05);eng2.frequency.setTargetAtTime(f*.5,AC.currentTime,.05);engF.frequency.setTargetAtTime(500+fr*1400,AC.currentTime,.05);engG.gain.setTargetAtTime(ENG.live()||save.engVol==='0'?0:.1,AC.currentTime,.1);ENG.frame(dt);
      SND.update(dt,{v:pl.v,drift:pl.drift,da:pl.da,dir:pl.dir,cornering:Math.abs(pl.a)>.25&&pl.v>15,scrape:pl.scrape>0||!!pl.rub});}
    else if(AC&&state==='done'){engG.gain.setTargetAtTime(0,AC.currentTime,.3);SND.update(dt,{v:0});}
    followSun(o1.x+Math.cos(o1.th)*25,o1.y,o1.z+Math.sin(o1.th)*25);setFade(0);if(cam.view&&cam.view.enabled){cam.clearViewOffset();aOff=0;}
  }else{renderAttract(dt);}
  for(var i=0;i<steam.length;i++){var s=steam[i],u=s.userData,ph=(time*.18+u.ph)%1;var kq=u.k||1;s.position.set(u.x+Math.sin(ph*5+i)*1.5*kq,u.y+ph*16*kq,u.z);var sc=(3+ph*11)*kq;s.scale.set(sc,sc,1);s.material.opacity=.42*(1-ph)*Math.min(1,ph*6);}
  jetUpd(dt);
  var SMKz=smk().sz;for(i=0;i<smoke.length;i++){var m=smoke[i],U=m.userData;if(U.life>0){U.life-=dt;var l=Math.max(0,U.life/U.max);
    if(U.spk){var sc3=.5+.45*l;m.scale.set(sc3,sc3,1);m.position.x+=U.vx*dt;m.position.z+=U.vz*dt;U.vy-=9*dt;m.position.y+=U.vy*dt;m.material.opacity=l;}
    else{var dg=Math.exp(-dt*2.2);U.vx*=dg;U.vz*=dg;m.position.x+=U.vx*dt;m.position.z+=U.vz*dt;m.material.rotation+=(U.rv||0)*dt;var cd=m.position.distanceTo(cam.position),sc2=Math.min((1.2+Math.pow(1-l,.6)*3.5)*(U.k||1)*SMKz,.55*cd);m.position.y=U.gy+sc2*.40+(1-l)*.5;m.scale.set(sc2,sc2,1);   // v14.2：離鏡頭越近越小、越淡，太近直接不畫（省顯示卡）
      m.material.opacity=(night?.7:.95)*Math.pow(l,1.1)*Math.min(1,(1-l)*9+.25)*clamp((cd-1.4)/2.6,0,1);m.visible=cd>1.6;}
    if(U.life<=0)m.visible=false;}}
  stars.position.set(cam.position.x,0,cam.position.z);sky.position.copy(cam.position);skyD.position.copy(cam.position);moon.position.copy(cam.position).addScaledVector(MOONV,3000);if(curScn.frame)curScn.frame();v18Frame();nlFrame();
  if(racing&&pCar&&state!=='done')drawRadar(pcx,pcz,pth,Math.round(pl.s/DS),rvx,rvz,pl.a);
  if(racing&&pCar&&state!=='done')hudDraw(dt);
  if(window.__noDraw)return;csmFrame();drawFrame(dt);if(racing&&pCar)mirDraw();}   // __noDraw：測試用，只跑邏輯不畫
