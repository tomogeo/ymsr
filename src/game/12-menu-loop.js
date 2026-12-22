/* ---------- v6：主選單與子頁 ---------- */
var page='main',mSel=0,tutMode=isTouch?'phone':'pc',tutThen=false,PIMG={};
var CN=['第一關','第二關','第三關'];
// v11a：難度（0 一般／1 困難），存檔記住；切換後對手數值、示範畫面、海報都更新
function setDiff(d,snd){d=d?1:0;if(snd&&d!==save.diff)uiTick();save.diff=d;persist();A.vpi=-1;diffUI();if(state==='menu')buildMenu();}
function diffUI(){var L2=document.querySelectorAll('[data-diff]');for(var i=0;i<L2.length;i++)L2[i].classList.toggle('on',+L2[i].dataset.diff===save.diff);document.body.classList.toggle('hard',save.diff===1);}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-diff]');if(b)setDiff(+b.dataset.diff,true);});
function chUnlocked(ch){return ch===0||unl()>=ch*3+1;}
function nextStage(ch){if(ch===undefined)ch=curCh;var b=ch*3;return clamp(Math.min(unl(),b+3)-1,b,b+2);}
function rivName(i){var a=STAGES[i].name.split('　');return a[1]||a[0];}
function rivDesc(i){return STAGES[i].desc+'　座車 '+CARS[rivCar(i)].name;}
// 章節：主選單與關卡頁共用
function syncTrack(){var tr=STAGES[selRiv].tr;if(LD.busy){LD.again=true;return;}
  if(!SCN[tr]){ensureTrack(tr,function(){if(A.mode==='shots')startShot('A');});return;}
  if(useTrack(tr)){attractReset(14);if(A.mode==='shots')startShot('A');}}
// v13.2：第一次進某條賽道要蓋景物（會停住一下）→ 先跳讀取畫面＋進度條，蓋完再把整個場景預先編譯，開賽才不會頓
var LD={busy:false,again:false,warm:{},step:null};
function ldSet(p,t){$('ldI').style.width=Math.round(p*100)+'%';if(t)$('ldS').textContent=t;}
function nextPaint(f){requestAnimationFrame(function(){requestAnimationFrame(f);});}   // 等兩幀，確定讀取畫面已經畫上去
// v18.3：有後製時畫面先畫到中間貼圖（線性輸出），編譯版本跟直接畫到螢幕不同；以前用螢幕版編譯＝白做，第一次甩尾噴煙、第一次看到某些東西才真的編譯（頓一下）
// → 先切到同樣輸出格式的小貼圖再編譯；順便把煙圖和目前賽道的貼圖先傳給顯示卡
function warmUp(){var old=renderer.getRenderTarget(),rt=null;try{csmScan();
  if(useFx&&composer){rt=new THREE.WebGLRenderTarget(8,8,{format:THREE.RGBAFormat,encoding:composer.renderTarget1.texture.encoding});renderer.setRenderTarget(rt);}
  renderer.compile(scene,cam);warmTex();}catch(e){console.warn('預先編譯失敗（不影響遊戲）',e);}
  renderer.setRenderTarget(old);if(rt)rt.dispose();}
function warmTex(){var seen=new Set(),K=['map','normalMap','roughnessMap','alphaMap','emissiveMap','aoMap'];function up(t){if(!t||seen.has(t))return;seen.add(t);if(t.image&&t.version>0&&!t.isVideoTexture&&t.image.width!==0)renderer.initTexture(t);}
  getSmokeTex().forEach(up);up(glowTex);
  scene.children.forEach(function(c){if(c.name&&c.name.indexOf('track_')===0&&!c.visible)return;c.traverse(function(o){var m=o.material;if(!m)return;(Array.isArray(m)?m:[m]).forEach(function(q){K.forEach(function(k){up(q[k]);});});});});}
// v14.2：共用讀取畫面。ldBegin(標題,進度,文字)＝顯示條紋讀取畫面、擋輸入、音樂與引擎聲淡出停止；ldEnd(cb)＝至少顯示 0.4 秒後收起、音樂從段落開頭淡入、再呼叫 cb。
// 用法：if(!ldBegin('讀取　XX'))return; nextPaint(function(){ …做事…; ldSet(.6,'…'); nextPaint(function(){ …; ldEnd(function(){…}); }); });
var LDX={t0:0,log:[]};
function ldAudio(on){if(!AC)return;
  if(on){try{SND.pauseMusic(.3);}catch(e){}sndQuiet();}   // 引擎聲 ENG.stop() 自己淡出；甩尾胎嘯歸零
  else{try{SND.resumeMusic(1);}catch(e){}}}
function ldBegin(title,p,txt){if(LD.busy)return false;LD.busy=true;LDX.t0=performance.now();LDX.log.push({t:LDX.t0,title:title});if(LDX.log.length>40)LDX.log.shift();
  $('ldT').textContent=title;ldSet(p==null?.04:p,txt||'');show('ld',true);$('ld').classList.add('run');ldAudio(true);return true;}
function ldHide(){show('ld',false);$('ld').classList.remove('run');LD.busy=false;AR.last=-1;}
function ldEnd(cb,mt){ldSet(1,'完成');var wait=Math.max(120,(mt||400)-(performance.now()-LDX.t0));
  setTimeout(function(){ldHide();try{if(cb)cb();}catch(e){console.error(e);}finally{ldAudio(false);LDX.log[LDX.log.length-1]&&(LDX.log[LDX.log.length-1].ms=Math.round(performance.now()-LDX.t0));}},wait);}
function ldFail(msg){ldHide();ldAudio(false);if(msg)toast(msg);}
// 讀取中擋鍵盤（滑鼠／觸控由 #ld 全螢幕遮罩擋住）
window.addEventListener('keydown',function(e){if(LD.busy){e.stopImmediatePropagation();e.preventDefault();}},true);
// hold＝true：呼叫者已經 ldBegin（開始比賽接續用，進度條只佔前 60%、結束不收讀取畫面，由呼叫者接手）
function ensureTrack(id,cb,hold){if(SCN[id]){cb();return;}if(LD.busy&&!hold)return;
  var P=function(x){return hold?x*.6:x;};
  if(hold){$('ldT').textContent='讀取　'+TRACKN[id];ldSet(P(.04),'建立景物…');}else ldBegin('讀取　'+TRACKN[id],.04,'建立景物…');
  nextPaint(function(){var g=trackGen(id),chg=false;
    // v13.3：每幀只做 ~14 ms（loop 裡呼叫 LD.step），畫面跟進度條一直在動；以前整段一次做完會卡住 1～3 秒
    LD.step=function(){var t0=performance.now(),r;
      try{do{r=g.next();if(!r.done&&r.value)ldSet(P(.04+.66*r.value));}while(!r.done&&performance.now()-t0<14);}catch(e){console.error(e);r={done:true,value:false};}
      if(!r.done)return;LD.step=null;chg=r.value;if(chg)attractReset(14);
      if(!SCN[id]){LD.again=false;ldFail('賽道讀取失敗，請重新整理');return;}
      ldSet(P(.72),'準備陰影與材質…');
      nextPaint(function(){try{csmScan();}catch(e){}ldSet(P(.8),'預先編譯畫面…');
        nextPaint(function(){warmUp();LD.warm[id]=1;
          if(hold){ldSet(.6);cb();return;}
          ldEnd(function(){cb();if(LD.again){LD.again=false;syncTrack();}});});});};});}
function chTabs(){var L2=document.querySelectorAll('[data-ch]');for(var i=0;i<L2.length;i++){var c=+L2[i].dataset.ch;L2[i].classList.toggle('on',c===curCh);L2[i].classList.toggle('lk',!chUnlocked(c));}}
function setCh(ch,snd){ch=clamp(ch|0,0,CHT.length-1);if(!chUnlocked(ch)){fsMsg('打贏'+TRACKN[CHT[ch-1]]+'三關，就會解鎖'+CHN[ch]+'「'+TRACKN[CHT[ch]]+'」');return;}
  if(ch!==curCh&&snd)uiTick();curCh=ch;save.ch=ch;persist();selRiv=nextStage(ch);syncTrack();buildMenu();}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-ch]');if(b)setCh(+b.dataset.ch,true);});
function hex(c){return '#'+('00000'+c.toString(16)).slice(-6);}
function cleared(i){return !!save.best[i];}
function uiTick(){if(!AC||AC.state!=='running')return;var t=AC.currentTime;tone(1480,t,.045,'square',.05,sfxG);tone(2220,t+.025,.05,'square',.03,sfxG);}
function uiOk(){if(!AC||AC.state!=='running')return;var t=AC.currentTime;tone(660,t,.09,'square',.08,sfxG,1320);tone(1320,t+.07,.14,'triangle',.08,sfxG);}
function buildMenu(){var b0=curCh*3,n=nextStage(),cnt=0,h='',i;
  for(i=0;i<3;i++)if(cleared(b0+i))cnt++;
  $('mCnt').textContent=cnt;var bars=$('mBars').children;for(i=0;i<3;i++)bars[i].classList.toggle('on',cleared(b0+i));
  $('mPgL').textContent=CHN[curCh]+'　挑戰進度';$('mPgPh').textContent=CHN[curCh]+' 已破';
  for(i=0;i<3;i++){var b=save.best[b0+i];h+='<div><small>'+CN[i]+'</small><b class="'+(b?'':'no')+'">'+(b?fmt(b):'— —')+'</b></div>';}
  $('mBest').innerHTML=h;
  $('mNext').textContent=(curCh?TRACKN[CHT[curCh]]+'　':'')+'下一關：'+CN[n%3]+'　'+rivName(n)+(save.diff?'（困難）':'');chTabs();diffUI();
  var c=CARS[selCar];
  $('cCode').textContent=c.name;$('cSub').textContent=c.sub;
  statPct(c).forEach(function(v,k){$('cB'+k).style.width=v+'%';});
  var r=rivalObj(n);$('cDia').style.background=hex(r.color);$('cDia').style.borderColor=(r.trim===0x222222||r.trim===0x111111)?'#fff':hex(r.trim);
  $('cRn').textContent=rivName(n);$('cRd').textContent='座車 '+r.car;
  if(page==='stages')buildStages();
  labels();}
function mSelect(i,snd){i=(i+5)%5;var it=$('mNav').children;if(snd&&i!==mSel)uiTick();mSel=i;for(var k=0;k<it.length;k++)it[k].classList.toggle('on',k===i);}
function mAct(i){uiOk();if(i===0)goChallenge();else if(i===1)openPage('stages');else if(i===2)openGarage();else if(i===3)openPage('settings');else openPage('tutorial');}
function openPage(p){var ids={main:'mMain',stages:'pStages',settings:'pSettings',tutorial:'pTut'};page=p;show('menu',true);
  for(var k in ids){var el=$(ids[k]);el.classList.toggle('hide',k!==p);el.classList.remove('in');}
  var cur=$(ids[p]);void cur.offsetWidth;cur.classList.add('in');$('menu').classList.toggle('subOn',p!=='main');
  if(p==='main')mSelect(mSel,false);
  if(p==='stages'){if(selRiv>=unl()||STAGES[selRiv].ch!==curCh){selRiv=nextStage();syncTrack();}}
  if(p==='settings')buildSettings();
  if(p==='tutorial'){buildTut();if(!save.tutSeen){save.tutSeen=true;persist();}}
  buildMenu();}
function goBack(){if(page==='tutorial')tutThen=false;openPage('main');}
function goChallenge(){selRiv=nextStage();syncTrack();beginOrTut();}
function beginOrTut(){if(!save.tutSeen){tutThen=true;openPage('tutorial');}else beginRace();}
function beginRace(){audioInit();tutThen=false;startRace();}
$('mNav').addEventListener('click',function(e){var b=e.target.closest('.mi');if(!b)return;var i=+b.dataset.i;mSelect(i,false);mAct(i);});
$('mNav').addEventListener('pointerover',function(e){if(e.pointerType!=='mouse')return;var b=e.target.closest('.mi');if(b)mSelect(+b.dataset.i,true);});
$('mCar').onclick=function(){uiOk();openGarage();};
$('menu').addEventListener('click',function(e){if(e.target.closest('[data-back]')){goBack();}});
$('title').addEventListener('click',function(){titleTap();});
// 關卡海報
// v9：海報配色跟著抽到的對手車
var PST=[{g:'rgba(225,232,236,.5)',no:'#0b0b0b',cl:'#e8eef0',bg:'#1b2226'},{g:'rgba(200,32,42,.62)',no:'#ffffff',cl:'#ff5a4e',bg:'#2a1012'},{g:'rgba(31,95,208,.62)',no:'#ffffff',cl:'#5b9bff',bg:'#101a30'},
 {g:'rgba(242,194,0,.6)',no:'#0b0b0b',cl:'#f2c200',bg:'#2a2410'},{g:'rgba(122,63,196,.75)',no:'#ffffff',cl:'#a46cf0',bg:'#1c1230'},{g:'rgba(212,160,23,.6)',no:'#16181c',cl:'#d4a017',bg:'#16181c'},
 {g:'rgba(190,196,204,.55)',no:'#0b0b0b',cl:'#cfd3d8',bg:'#1a1d21'},{g:'rgba(110,118,128,.62)',no:'#ffffff',cl:'#9aa3ad',bg:'#14171b'},{g:'rgba(123,192,67,.6)',no:'#0b0b0b',cl:'#9be25a',bg:'#14200f'},{g:'rgba(240,226,176,.5)',no:'#0b0b0b',cl:'#f0e2b0',bg:'#1b1c1f'}];
function posterImg(i){return posterCar(rivCar(i));}
function posterCar(i){if(i in PIMG)return PIMG[i];var url=null,g=null,ps=null;
  try{var w=480,h=340,S=2,W2=w*S,H2=h*S,rt=new THREE.WebGLRenderTarget(W2,H2,{format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});rt.texture.encoding=THREE.sRGBEncoding;
    ps=new THREE.Scene();ps.environment=scene.environment;
    ps.add(new THREE.HemisphereLight(0xdfe8ff,0x1a1c22,.9));var d1=new THREE.DirectionalLight(0xffffff,2.2);d1.position.set(5,9,6);ps.add(d1);
    var d2=new THREE.DirectionalLight(0x9cc4ff,1.2);d2.position.set(-7,3,-5);ps.add(d2);var d3=new THREE.DirectionalLight(0xffe2b0,.8);d3.position.set(-2,2,8);ps.add(d3);
    var sq=save.quality;save.quality='high';try{g=makeCar(CARS[i],ps);}finally{save.quality=sq;}
    g.userData.hg.concat(g.userData.tg).forEach(function(s){s.visible=false;});g.userData.tail.color.setRGB(.95,.025,.02);g.rotation.y=-.62;
    var pc=new THREE.PerspectiveCamera(24,w/h,.5,100);pc.position.set(0,2.4,11.5);pc.lookAt(0,.8,0);
    var oc=new THREE.Color();renderer.getClearColor(oc);var oa=renderer.getClearAlpha(),ort=renderer.getRenderTarget();
    renderer.setRenderTarget(rt);renderer.setClearColor(0x000000,0);renderer.clear(true,true,true);renderer.render(ps,pc);
    var buf=new Uint8Array(W2*H2*4);renderer.readRenderTargetPixels(rt,0,0,W2,H2,buf);
    renderer.setRenderTarget(ort);renderer.setClearColor(oc,oa);rt.dispose();
    var c1=document.createElement('canvas');c1.width=W2;c1.height=H2;var x1=c1.getContext('2d'),im=x1.createImageData(W2,H2),row=W2*4,y;
    for(y=0;y<H2;y++)im.data.set(buf.subarray((H2-1-y)*row,(H2-y)*row),y*row);
    x1.putImageData(im,0,0);var c2=document.createElement('canvas');c2.width=w;c2.height=h;var x2=c2.getContext('2d');x2.imageSmoothingQuality='high';x2.drawImage(c1,0,0,w,h);
    url=c2.toDataURL('image/png');}catch(e){console.warn('海報車圖無法產生',e);url=null;}
  if(g)dropCar(g,ps);PIMG[i]=url;return url;}
function buildStages(){var h='',b0=curCh*3;
  for(var i=b0;i<b0+3;i++){var S=PST[rivCar(i)],lock=i>=unl(),b=save.best[i],img=posterImg(i);
    h+='<button class="pst'+(i===selRiv&&!lock?' sel':'')+(lock?' lock':'')+'" data-r="'+i+'" style="--pc:'+S.cl+';background:'+S.bg+'" aria-label="'+CN[i%3]+' '+rivName(i)+(lock?'（未解鎖）':'')+'">'+
      '<div class="pGr" style="background:linear-gradient(180deg,'+S.g+' 0%,rgba(5,7,12,.1) 38%,rgba(5,7,12,.92) 74%)"></div><div class="pStr"></div>'+
      '<div class="pNo num" style="color:'+S.no+'">0'+(i%3+1)+'</div><div class="pLb" style="color:'+S.no+'">'+(i%3===2?'FINAL':'STAGE')+'</div>'+
      (img?'<div class="pImg" style="background-image:url('+img+')"></div>':'')+
      (lock?'':(b?'<div class="pStamp num">CLEAR</div>':'<div class="pTag">尚未擊敗</div>'))+(!lock&&save.bestH[i]?'<div class="pHard">困難 ✓ '+fmt(save.bestH[i])+'</div>':'')+
      '<div class="pInfo"><div class="pCl"></div><div class="pNm">'+rivName(i)+'</div><div class="pDs">'+rivDesc(i)+'</div>'+
      '<div class="pRt"><span>'+ROUTE[STAGES[i].tr]+'</span><span>最佳 <b class="'+(b?'':'no')+'">'+(b?fmt(b):'— —')+'</b></span></div></div>'+
      '<div class="pLock"><div class="lk"></div><div>'+(i%3===0&&i>0&&lock?'打贏'+TRACKN[CHT[i/3-1]]+'三關解鎖':'打贏前一關解鎖')+'</div></div></button>';}
  $('posters').innerHTML=h;var ok=selRiv<unl();
  $('stNote').textContent=ok?'已選：'+TRACKN[STAGES[selRiv].tr]+' '+CN[selRiv%3]+'　'+rivName(selRiv)+(save.diff?'　困難':'')+'　（點海報換關卡）':'點海報選關，再按「出發」';
  $('stGo').classList.toggle('dis',!ok);}
$('posters').addEventListener('click',function(e){var c=e.target.closest('.pst');if(!c||c.classList.contains('lock'))return;var i=+c.dataset.r;if(i!==selRiv){selRiv=i;uiTick();syncTrack();buildMenu();}});
$('stGo').onclick=function(){if(selRiv<unl()){uiOk();beginOrTut();}};
// 設定（並排選項；設定頁和暫停選單共用）
var SROWS={
  night:{l:'時段',h:'背景和比賽都會跟著換',o:[['0','白天'],['1','夜晚']],get:function(){return night?'1':'0';},set:function(v){setNight(v==='1');}},
  auto:{l:'油門',h:'自動＝智慧油門，會自己收油',o:[['1','自動'],['0','手動']],get:function(){return save.auto?'1':'0';},set:function(v){save.auto=v==='1';persist();labels();}},
  quality:{l:'畫質',h:'手機預設中、電腦預設高',o:[['high','高'],['mid','中'],['low','低']],get:function(){return save.quality;},set:function(v){setQ(v);}},
  fs:{l:'全螢幕',h:'iPhone 會改成最大化',o:[['fs','開啟']],get:function(){return (inFs()||maxed)?'fs':'';},set:function(){toggleFs();},
    t:function(o,v){return v==='fs'?(inFs()?'結束全螢幕':'結束最大化'):'開啟';}},
  assist:{l:'甩尾輔助',h:'靠近護欄時自動把車頭往路中間修一點',o:[['off','關'],['weak','弱'],['strong','強']],get:function(){return save.assist;},set:function(v){if(ASSIST_K.hasOwnProperty(v)){save.assist=v;persist();labels();}}},
  steer:{l:'轉向靈敏度',h:'覺得車子太鈍就調高',o:[['low','低'],['mid','中'],['high','高']],get:function(){return save.steerSens;},set:function(v){if(QN[v]){save.steerSens=v;persist();labels();}}},
  music:{l:'音樂',h:'原創 Eurobeat',o:[['0','關'],['lo','小'],['mid','中'],['hi','大']],get:function(){return save.musVol;},set:function(v){audioInit();setMusVol(v);}},
  mirror:{l:'後照鏡',h:'畫面上方看後面的對手（低畫質預設關）',o:[['1','開'],['0','關']],get:function(){return mirOn()?'1':'0';},set:function(v){save.mirror=v==='1'?'1':'0';persist();mirLayout();}},
  perf:{l:'效能顯示',h:'上方顯示 FPS、顯示卡；畫面不順時開來截圖',o:[['0','關'],['1','開']],get:function(){return save.perf==='1'?'1':'0';},set:function(v){save.perf=v==='1'?'1':'0';persist();}},
  hud:{l:'顯示',h:'簡易＝雷達和儀表縮小',o:[['full','一般'],['simple','簡易']],get:function(){return save.hud;},set:function(v){save.hud=v==='simple'?'simple':'full';persist();hudMode();}},
  eng:{l:'引擎聲',h:'依車型、車速、油門即時合成',o:[['0','關'],['lo','小'],['mid','中'],['hi','大']],get:function(){return save.engVol;},set:function(v){audioInit();save.engVol=v;persist();ENG.setVol();labels();}},
  sfx:{l:'音效',h:'甩尾、加速、撞擊',o:[['lo','小'],['mid','中'],['hi','大']],get:function(){return save.sfxVol;},set:function(v){audioInit();setSfxVol(v);}}};
var SGRP=[['遊戲','GAME',['night','auto']],['畫面','DISPLAY',['quality','fs','hud','mirror','perf']],['操控','CONTROL',['steer','assist']],['聲音','SOUND',['music','sfx','eng']]];
function segH(k){var R=SROWS[k],v=R.get(),h='<div class="seg" data-k="'+k+'">';
  R.o.forEach(function(o){h+='<button class="sg'+(o[0]===v?' on':'')+'" data-k="'+k+'" data-v="'+o[0]+'"><span>'+(R.t?R.t(o,v):o[1])+'</span></button>';});return h+'</div>';}
function rowH(k){var R=SROWS[k];return '<div class="sRow"><div><div class="sL">'+R.l+'</div><div class="sH">'+R.h+'</div></div>'+segH(k)+'</div>';}
function buildSettings(){var h='';SGRP.forEach(function(g){h+='<div class="sGrp"><div class="sGrpH"><b>'+g[0]+'</b><span>'+g[1]+'</span></div>'+g[2].map(rowH).join('')+'</div>';});$('setGrid').innerHTML=h;}
function refreshSeg(){var L2=document.querySelectorAll('.seg[data-k]');for(var i=0;i<L2.length;i++){var k=L2[i].dataset.k,R=SROWS[k],v=R.get(),bs=L2[i].querySelectorAll('.sg');
  for(var j=0;j<bs.length;j++){bs[j].classList.toggle('on',bs[j].dataset.v===v);if(R.t)bs[j].firstChild.textContent=R.t([bs[j].dataset.v],v);}}}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.sg[data-k]');if(!b)return;var R=SROWS[b.dataset.k];if(b.dataset.v!==R.get()||R.t)uiTick();R.set(b.dataset.v);refreshSeg();});
function setNight(on){night=!!on;save.night=night;persist();applySky();labels();}
function setQ(q,instant){if(!QN[q])return;if(!instant)save.qPick=1;   // v14.2b：自己選過畫質，就不再自動改
  if(instant){save.quality=q;persist();applyQuality();labels();qualityChanged();return;}   // instant＝測試用同步版
  if(LD.busy||q===save.quality)return;   // 讀取中不能切；選一樣的畫質＝沒東西要做
  if(!ldBegin('切換畫質',.1,'重建特效…'))return;
  nextPaint(function(){save.quality=q;persist();applyQuality();labels();qualityChanged();ldSet(.6,'預先編譯畫面…');
    nextPaint(function(){warmUp();ldEnd();});});}
// 操作教學
function buildTut(){var pc=tutMode==='pc',au=save.auto,bs=$('tutTg').querySelectorAll('.sg');for(var i=0;i<bs.length;i++)bs[i].classList.toggle('on',bs[i].dataset.tm===tutMode);
  $('tk1').innerHTML=pc?'<b>空白鍵</b>＋<b>← →</b>':'<b class="ph">甩尾</b>＋<b class="ph">◀ ▶</b><span>'+(au?'甩尾＝右下大圓鈕':'甩尾＝右側上方圓鈕')+'</span>';
  $('tk2').innerHTML=pc?'<b>↓</b>煞車':'<b class="ph">煞車</b><span>'+(au?'在甩尾鈕左邊':'在油門鈕左邊')+'</span>';
  $('tk3').innerHTML=pc?'<b>↑</b>油門（手動模式才用）':'<b class="ph">油門</b><span>'+(au?'手動模式才會出現':'右下大圓鈕（手動模式）')+'</span>';
  $('tutNote').textContent=pc?'撞護欄會掉速；正面撞最慘　P／Esc 暫停':'左下 ◀ ▶ 轉向　右下 '+(au?'甩尾（大）＋煞車':'油門（大）＋煞車，甩尾在上方')+'　右上 暫停';
  $('tutGo').classList.toggle('inv',!tutThen);}
$('tutTg').addEventListener('click',function(e){var b=e.target.closest('.sg');if(!b)return;if(tutMode!==b.dataset.tm){tutMode=b.dataset.tm;uiTick();buildTut();}});
$('tutGo').onclick=function(){uiOk();beginRace();};
// 鍵盤：片頭任意鍵；主選單 ↑↓ Enter；子頁 Esc 返回
document.addEventListener('keydown',function(e){
  if(state==='title'){if(A.mode==='title'&&!e.repeat){titleTap();e.preventDefault();}return;}
  if(state!=='menu'||e.defaultPrevented||MP.ui)return;var c=e.code;
  if(page==='main'){if(c==='ArrowLeft'||c==='ArrowRight'){setCh(curCh+(c==='ArrowLeft'?-1:1),true);e.preventDefault();return;}
    if(c==='ArrowUp'||c==='KeyW'){mSelect(mSel-1,true);e.preventDefault();}else if(c==='ArrowDown'||c==='KeyS'){mSelect(mSel+1,true);e.preventDefault();}
    else if((c==='Enter'||c==='NumpadEnter')&&!e.repeat){mAct(mSel);e.preventDefault();}return;}
  if(c==='Escape'||c==='Backspace'){goBack();e.preventDefault();return;}
  if(page==='stages'){if(c==='ArrowLeft'||c==='ArrowRight'){var n=selRiv+(c==='ArrowLeft'?-1:1);if(n>=curCh*3&&n<curCh*3+3&&n<unl()){selRiv=n;uiTick();buildMenu();}e.preventDefault();}
    else if((c==='Enter'||c==='NumpadEnter')&&!e.repeat){$('stGo').onclick();e.preventDefault();}}
  else if(page==='tutorial'){if(c==='ArrowLeft'||c==='ArrowRight'){tutMode=tutMode==='pc'?'phone':'pc';uiTick();buildTut();e.preventDefault();}
    else if((c==='Enter'||c==='NumpadEnter')&&!e.repeat){if(tutThen){uiOk();beginRace();}else goBack();e.preventDefault();}}});

var last=-1,stepsLast=0,stepHook=null;
function frame(ms,noRender){var t=ms/1000,dt=last<0?1/60:Math.min(.25,Math.max(0,t-last));last=t;
  accT+=dt;var n=0;while(accT>=HSTEP&&n<8){if(stepHook)stepHook(HSTEP);snapPrev();update(HSTEP);accT-=HSTEP;n++;}
  if(accT>=HSTEP)accT=HSTEP*.999;   // 太慢的裝置：丟掉多出來的時間（變慢動作，不會爆衝）
  alphaT=accT/HSTEP;stepsLast=n;if(!noRender)render(dt,t);}
function loop(ms){if(LD.step){LD.step();if(AC&&AC.state==='running')SND.schedule(AC.currentTime+.15);requestAnimationFrame(loop);return;}   // v13.3：讀取中只蓋景物、不跑遊戲畫面（賽道資料已換、景物還沒好）
  arTick(ms);frame(ms);if(AC&&AC.state==='running')SND.schedule(AC.currentTime+.15);requestAnimationFrame(loop);}   // v7：每幀也補排程（計時器被節流時音樂不斷）
