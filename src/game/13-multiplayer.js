/*MPMODULE*/
/* ---------- v11b.1：即時 2 人連線對戰（PeerJS 直連 ＋ MQTT 轉送，雙軌傳輸） ---------- */
// 單人模式完全不經過這裡：MPA 只有在連線賽進行時才是 true。亂數只用 crypto.getRandomValues，不碰 Math.random 與場景種子。
var MP_SITE="https://tomogeo.github.io/ymsr/";
var MP_LIBS=[["https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js","sha384-nlUQ8ZqCbvStErob+biJNzSgltf6urV3VGqhfIfzhmg9RXmpeRm76ELw0pYnKlTR"],["https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js",""]];   // 先 jsdelivr（npm 原檔，加 SRI），失敗再 cdnjs（無法確認同檔，不加 integrity）
var MQ_LIBS=[["https://cdn.jsdelivr.net/npm/mqtt@5.16.1/dist/mqtt.min.js","sha384-ilRYg/zm2XqUafLvBoGVk40UfNRnvUkYMy+e/JPo4YgsFR6X9Q3jYEkqFQXquX4r"],["https://unpkg.com/mqtt@5.16.1/dist/mqtt.min.js","sha384-ilRYg/zm2XqUafLvBoGVk40UfNRnvUkYMy+e/JPo4YgsFR6X9Q3jYEkqFQXquX4r"]];   // unpkg 是同一份 npm 檔，SRI 一樣
var MQ_URL="wss://broker.emqx.io:8084/mqtt";
var MPA=false,mpMus=2,garageHookSet=null;
var MP={ui:'',role:'',peer:null,conn:null,mq:null,code:'',sid:'',gsid:'',hsid:'',gen:0,connected:false,lost:false,reconn:false,cfg:{tr:'yj',n:true},car:selCar,rCar:-1,rdy:false,rRdy:false,
  rttD:0,rttM:0,lastRxD:0,lastRxM:0,mUp:false,mAnn:null,q:0,lq:{st:-1,hi:-1,ping:-1,pong:-1},seen:{},seenL:[],rl:{d:{w:0,n:0},m:{w:0,n:0}},stN:0,
  rq:-1,rS:null,snapped:false,sendAcc:0,myT:null,rT:null,rFin:false,finAt:-1,resT:-1,res:null,nightBak:night,rBrk:0,hashCode:'',bump:0,
  tmTick:null,dOpenAt:0,tickN:0,pBack:1000,pNext:0,dBack:1000,dNext:0,dTry:0,blockD:0,blackUntil:0,dStale:false,mAnnT:0,R:null,found:false,joinT0:0,foundT:0,
  note:'',netTick:0,dim:0,ghost:false,libOk:false,pendingInitial:'',goPerf:0,lastGo:'',pErr:'',pNone:false,
  stat:null};
function mpStatReset(){MP.stat={hist:[],ct:'',dClose:0,dTimeout:0,mDrop:0,dR:{s:0,n:0},mR:{s:0,n:0},last:''};}mpStatReset();
(function(){var m=/^#room-(\d{4})$/.exec(location.hash||'');if(m)MP.hashCode=m[1];})();
function mpNow(){return (window.performance&&performance.now)?performance.now():Date.now();}
function mpRandHex(n){var s='';try{var a=new Uint8Array(n);crypto.getRandomValues(a);for(var i=0;i<n;i++)s+=('0'+a[i].toString(16)).slice(-2);}catch(e){for(var j=0;j<n;j++)s+=('0'+((Date.now()*(j+7))%256).toString(16)).slice(-2);}return s;}
function mpRandCode(){var v;try{var a=new Uint32Array(1);crypto.getRandomValues(a);v=a[0]%10000;}catch(e){v=(Date.now()*7919)%10000;}return ('000'+v).slice(-4);}
function mpOnClaude(){return /claude/i.test(location.hostname||'');}
function mpBaseUrl(){return /^https?:$/.test(location.protocol)?(location.origin+location.pathname+location.search):MP_SITE;}
function mpInvite(){return mpBaseUrl()+'#room-'+MP.code;}
function mpFin(v,a,b){return typeof v==='number'&&isFinite(v)&&v>=a&&v<=b;}
var MPUIS=['mpBusy','mpEntry','mpJoin','mpSite','mpLobby','mpRes'];
function mpUI(name,note){MP.ui=name;show('mp',true);$('mp').classList.toggle('lite',name==='mpRes');for(var i=0;i<MPUIS.length;i++)show(MPUIS[i],MPUIS[i]===name);
  if(note!==undefined)mpSetNote(note);}
function mpSetNote(t,ok){var ids={mpEntry:'mpNoteE',mpJoin:'mpNoteJ',mpSite:'mpNoteS',mpLobby:'mpNote'};var e=$(ids[MP.ui]);if(!e)return;e.textContent=t||'';e.classList.toggle('ok',!!ok);}
function mpHide(){MP.ui='';show('mp',false);}
// ---- 載入函式庫（PeerJS、mqtt.js 各自失敗不影響另一個）----
function mpLoadList(list,test,cb){if(test()){cb(true);return;}var i=0;
  (function nxt(){if(i>=list.length){cb(false);return;}var s=document.createElement('script'),done=false,tm,L0=list[i++];
    function fin(ok){if(done)return;done=true;clearTimeout(tm);if(ok&&test())cb(true);else{try{s.remove();}catch(e){}nxt();}}
    tm=setTimeout(function(){fin(false);},7000);s.onload=function(){fin(true);};s.onerror=function(){fin(false);};if(L0[1]){s.integrity=L0[1];s.crossOrigin='anonymous';}s.src=L0[0];document.head.appendChild(s);})();}
function mpLoadAll(cb){var n=0,res={p:false,m:false};function d(){if(++n===2)cb(res);}
  mpLoadList(MP_LIBS,function(){return !!window.Peer;},function(ok){res.p=ok;d();});
  mpLoadList(MQ_LIBS,function(){return !!window.mqtt;},function(ok){res.m=ok;d();});}
function mpShowSite(why){mpCleanNet();$('mpSiteUrl').value=MP_SITE;
  $('mpSiteTx').textContent=why==='srv'?'連不上連線伺服器（直連與轉送都沒有回應）。請確認網路，或改用網站版再試一次：':(why==='lib'?'連線元件載入失敗，這個畫面（或網路）沒辦法連線對戰。請改用網站版：':'這個預覽畫面連不到連線伺服器。請用瀏覽器開啟下面的網址，兩個人都進網站版就能對戰：');
  mpUI('mpSite','');}
function mpCopy(text,okCb,failCb){var done=false;function fb(){if(done)return;done=true;
    try{var ta=document.createElement('textarea');ta.value=text;ta.style.cssText='position:fixed;left:-999px;top:0;opacity:0';document.body.appendChild(ta);ta.select();var ok=document.execCommand&&document.execCommand('copy');ta.remove();if(ok){okCb();return;}}catch(e){}failCb();}
  try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(function(){if(!done){done=true;okCb();}},fb);return;}}catch(e){}fb();}
// ---- 加密（MQTT 用）：topic＝SHA-256("ymsr-v11:"+房號) 前 16 hex；payload＝AES-GCM（PBKDF2(房號, salt "ymsr-v11-mqtt", 20000 次)），IV 12 bytes 隨機，base64 ----
function mpB64(u){var s='',i;for(i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s);}
function mpUnB64(s){var b=atob(s),u=new Uint8Array(b.length),i;for(i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}
function mpCryptoInit(code,cb){try{if(!(window.crypto&&crypto.subtle&&window.TextEncoder)){cb(null);return;}var te=new TextEncoder();
  crypto.subtle.digest('SHA-256',te.encode('ymsr-v11:'+code)).then(function(d){var u=new Uint8Array(d),h='',i;for(i=0;i<8;i++)h+=('0'+u[i].toString(16)).slice(-2);
    return crypto.subtle.importKey('raw',te.encode(code),'PBKDF2',false,['deriveKey']).then(function(km){
      return crypto.subtle.deriveKey({name:'PBKDF2',salt:te.encode('ymsr-v11-mqtt'),iterations:20000,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}).then(function(k){cb({h:h,key:k});});}).catch(function(){cb(null);});}catch(e){cb(null);}}
function mpEnc(key,str,cb){try{var iv=new Uint8Array(12);crypto.getRandomValues(iv);crypto.subtle.encrypt({name:'AES-GCM',iv:iv},key,new TextEncoder().encode(str)).then(function(ct){var o=new Uint8Array(12+ct.byteLength);o.set(iv,0);o.set(new Uint8Array(ct),12);cb(mpB64(o));},function(){});}catch(e){}}
function mpDec(key,s,cb){try{if(typeof s!=='string'||s.length<28||s.length>3000)return;var u=mpUnB64(s);if(u.length<29)return;
  crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},key,u.slice(12)).then(function(pt){var o=null;try{o=JSON.parse(new TextDecoder().decode(pt));}catch(e){}if(o&&typeof o==='object')cb(o);},function(){});}catch(e){}}
// ---- 送出：兩條路共用同一套訊息（每包都有 q）----
function mpBlack(){return mpNow()<MP.blackUntil;}
function mpSendPath(via,o){if(mpBlack())return false;
  if(via==='d'){try{if(MP.conn&&MP.conn.open){MP.conn.send(o);return true;}}catch(e){}return false;}
  var mq=MP.mq;if(mq&&mq.c&&MP.mUp&&mq.key){var c=mq.c,pub=mq.pub;mpEnc(mq.key,JSON.stringify(o),function(b){try{if(c.connected)c.publish(pub,b,{qos:0});}catch(e){}});return true;}return false;}
function mpSend(o){o.q=++MP.q;var a=mpSendPath('d',o),b=mpSendPath('m',o);return a||b;}   // 控制訊息：兩條都送，收端用 q 去重
function mpSendSt(o){o.q=++MP.q;mpSendPath('d',o);if((MP.stN++&1)===0)mpSendPath('m',o);}   // 車子狀態：直連每包、轉送隔包（約 10 包／秒）
function mpDOk(now){return !!(MP.conn&&MP.conn.open&&now-Math.max(MP.lastRxD,MP.dOpenAt)<2000);}
function mpMOk(now){return !!(MP.mUp&&now-MP.lastRxM<4000);}
function mpRtt(){return mpDOk(mpNow())?MP.rttD:(MP.rttM||MP.rttD);}
// ---- 清理 ----
function mpCleanNet(){MP.gen++;clearInterval(MP.tmTick);MP.tmTick=null;var c=MP.conn,p=MP.peer,mq=MP.mq,host=MP.role==='host';MP.conn=null;MP.peer=null;MP.mq=null;
  try{if(c){c._old=true;c.close();}}catch(e){}try{if(p)p.destroy();}catch(e){}
  if(mq&&mq.c){try{if(host&&MP.mUp)mq.c.publish(mq.ann,'',{retain:true,qos:0});}catch(e){}setTimeout(function(){try{mq.c.end(true);}catch(e){}},300);}
  MP.mUp=false;MP.mAnn=null;MP.connected=false;MP.lost=false;MP.reconn=false;MP.rdy=false;MP.rRdy=false;MP.rCar=-1;MP.rS=null;MP.rttD=MP.rttM=0;MP.role='';MP.code='';MP.gsid='';MP.hsid='';MP.q=0;MP.seen={};MP.seenL=[];MP.lq={st:-1,hi:-1,ping:-1,pong:-1};
  MP.lastRxD=MP.lastRxM=0;MP.blockD=0;MP.blackUntil=0;MP.R=null;MP.found=false;MP.dStale=false;MP.pBack=1000;MP.dBack=1000;MP.pNext=0;MP.dNext=0;MP.lastGo='';}
// ---- 入口 ----
function mpEnter(code){audioInit();if(MPA)return;MP.nightBak=night;show('menu',false);
  if(mpOnClaude()){mpShowSite('claude');return;}
  mpUI('mpBusy');$('mpBusyTx').textContent='載入連線元件…';
  mpLoadAll(function(r){if(MP.ui!=='mpBusy')return;if(!r.p&&!r.m){mpShowSite('lib');return;}MP.libOk=true;if(code)mpGoJoin(code);else mpUI('mpEntry','');});}
function mpGoJoin(code){mpUI('mpJoin','');$('mpCode').value=code||'';setTimeout(function(){try{$('mpCode').focus();}catch(e){}},50);}
function mpExitToMenu(){mpCleanNet();mpHide();MPA=false;if(night!==MP.nightBak){night=MP.nightBak;applySky();}garageHookSet=null;openPage('main');syncTrack();}
function mpAfterTitle(){if(MP.hashCode){var c=MP.hashCode;MP.hashCode='';try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}mpEnter(c);}}
function mpMakePeer(id){var o={},O=window.__MP_PEER_OPTS;if(O)for(var k in O)o[k]=O[k];try{return id?new window.Peer(id,o):new window.Peer(o);}catch(e){return null;}}
// ---- PeerJS 直連 ----
function mpPeerCreate(cb){var peer=mpMakePeer(MP.role==='host'?'ymsr-v11-'+MP.code:null);if(!peer){if(cb)cb('down');return;}MP.peer=peer;var opened=false,fired=false,gen=MP.gen;
  function fire(r){if(!fired){fired=true;if(cb)cb(r);}}
  var to=setTimeout(function(){if(!opened)fire('down');},8000);
  peer.on('open',function(){if(MP.peer!==peer||gen!==MP.gen)return;opened=true;clearTimeout(to);MP.pBack=1000;MP.pErr='';fire('ok');MP.dNext=0;});
  peer.on('connection',function(c){if(MP.peer!==peer||MP.role!=='host')return;mpAccept(c);});
  peer.on('error',function(e){if(MP.peer!==peer||gen!==MP.gen)return;var ty=(e&&e.type)||'err';MP.pErr=ty;
    if(!opened){clearTimeout(to);fire(ty==='unavailable-id'&&MP.role==='host'?'taken':'down');return;}
    if(ty==='peer-unavailable'&&MP.role==='guest'){MP.pNone=true;mpDirectFail();if(MP.R&&MP.R.p!=='found'){MP.R.p='none';mpJoinDecide();}}});}
function mpPeerMaint(now){if(!MP.role||!window.Peer||!MP.code||now<MP.pNext)return;var p=MP.peer;
  if(!p||p.destroyed){MP.pNext=now+MP.pBack;MP.pBack=Math.min(15000,MP.pBack*2);mpPeerCreate(null);return;}
  if(p.disconnected&&!p.destroyed){MP.pNext=now+MP.pBack;MP.pBack=Math.min(15000,MP.pBack*2);try{p.reconnect();}catch(e){}return;}
  if(p.open)MP.pBack=1000;}
function mpAccept(c){var now=mpNow(),sid=c.metadata&&c.metadata.sid;c._old=true;
  if(now<MP.blockD){try{c.close();}catch(e){}return;}
  if(typeof sid!=='string'||sid.length>32||!mpClaim(sid)){c.on('open',function(){try{c.send({t:'full',to:sid});}catch(e){}setTimeout(function(){try{c.close();}catch(e){}},300);});return;}
  c._old=false;if(MP.conn&&MP.conn!==c){MP.conn._old=true;try{MP.conn.close();}catch(e){}}MP.conn=c;mpConnSetup(c);}
function mpClaim(sid){if(!MP.gsid||MP.gsid===sid){if(MP.gsid!==sid){MP.gsid=sid;MP.lq={st:-1,hi:-1,ping:-1,pong:-1};MP.seen={};MP.seenL=[];}return true;}return false;}
function mpHiObj(){var o={t:'hi',sid:MP.sid,car:MP.car,rdy:MP.rdy?1:0,v:11};if(MP.role==='host'){o.tr=MP.cfg.tr;o.n=MP.cfg.n?1:0;}return o;}
function mpConnSetup(c){c._opened=false;c._done=false;
  function gone(){if(c._done)return;c._done=true;if(c._old||MP.conn!==c)return;MP.conn=null;if(c._opened)MP.stat.dClose++;MP.dNext=mpNow()+MP.dBack;MP.dBack=Math.min(10000,MP.dBack*2);}
  c.on('open',function(){if(MP.conn!==c)return;c._opened=true;MP.dOpenAt=mpNow();MP.dStale=false;MP.dBack=1000;
    if(MP.role==='guest'&&MP.R&&MP.R.p!=='found'){MP.R.p='found';MP.found=true;MP.foundT=mpNow();}
    var o=mpHiObj();o.q=++MP.q;mpSendPath('d',o);setTimeout(mpCandType,1500);});
  c.on('data',function(m){if(MP.conn===c&&m&&typeof m==='object'&&typeof m.t==='string'&&m.t.length<8)mpRecv(m,'d');});
  c.on('close',gone);c.on('error',gone);}
function mpDirectFail(){var c=MP.conn;if(c&&!c._opened){c._old=true;try{c.close();}catch(e){}MP.conn=null;}MP.dNext=mpNow()+MP.dBack;MP.dBack=Math.min(10000,MP.dBack*2);}
function mpDirectConnect(now){if(MP.role!=='guest'||!MP.peer||!MP.peer.open||MP.peer.destroyed||now<MP.dNext||now<MP.blockD)return;
  if(MP.conn){if(!MP.conn.open&&now-MP.dTry>6000)mpDirectFail();return;}
  try{var c=MP.peer.connect('ymsr-v11-'+MP.code,{serialization:'json',reliable:true,metadata:{sid:MP.sid}});MP.conn=c;MP.dTry=now;mpConnSetup(c);}catch(e){MP.dNext=now+MP.dBack;}}
function mpCandType(){var c=MP.conn;if(!c||!c.open||!c.peerConnection||!c.peerConnection.getStats)return;
  try{c.peerConnection.getStats().then(function(rep){var sel=null,pairs={},cands={},k;rep.forEach(function(r){if(r.type==='transport'&&r.selectedCandidatePairId)sel=r.selectedCandidatePairId;if(r.type==='candidate-pair')pairs[r.id]=r;if(r.type==='local-candidate'||r.type==='remote-candidate')cands[r.id]=r;});
    var p=sel?pairs[sel]:null;if(!p)for(k in pairs)if(pairs[k].nominated&&pairs[k].state==='succeeded'){p=pairs[k];break;}
    if(p){var l=cands[p.localCandidateId],r2=cands[p.remoteCandidateId],lt=l&&l.candidateType,rt=r2&&r2.candidateType;MP.stat.ct=(lt==='relay'||rt==='relay')?'relay':(lt||rt||'');}},function(){});}catch(e){}}
// ---- MQTT 轉送 ----
function mpMqttStart(cb){if(!window.mqtt){cb('off');return;}var gen=MP.gen,role=MP.role;
  mpCryptoInit(MP.code,function(X){if(gen!==MP.gen)return;if(!X){cb('off');return;}
    var base='ymsr/v11/'+X.h,mq=MP.mq={c:null,key:X.key,base:base,pub:base+(role==='host'?'/h2g':'/g2h'),sub:base+(role==='host'?'/g2h':'/h2g'),ann:base+'/host'};
    var opt={clientId:'ymsr'+MP.sid+mpRandHex(2),clean:true,reconnectPeriod:2000,connectTimeout:8000,keepalive:20};
    if(role==='host')opt.will={topic:mq.ann,payload:'',qos:0,retain:true};
    var c;try{c=window.mqtt.connect(window.__MP_MQTT_URL||MQ_URL,opt);}catch(e){cb('down');return;}mq.c=c;var fired=false;function fire(r){if(!fired){fired=true;cb(r);}}
    var to=setTimeout(function(){if(!MP.mUp)fire('down');},8000);
    c.on('connect',function(){if(MP.mq!==mq)return;MP.mUp=true;clearTimeout(to);
      c.subscribe([mq.sub,mq.ann],{qos:0},function(err){if(MP.mq!==mq)return;if(err){fire('down');return;}
        if(!fired){setTimeout(function(){if(MP.mq!==mq)return;var a=MP.mAnn;
          if(role==='host'){if(a&&a.s!==MP.sid)fire('taken');else{mpAnnounce();fire('ok');}}else fire(a?'found':'none');},1100);}
        else if(role==='host')mpAnnounce();});});
    c.on('close',function(){if(MP.mq!==mq)return;if(MP.mUp)MP.stat.mDrop++;MP.mUp=false;});
    c.on('error',function(){});
    c.on('message',function(topic,payload){if(MP.mq!==mq||mpBlack())return;var s;try{s=payload&&payload.toString?payload.toString():'';}catch(e){return;}
      if(topic===mq.ann){if(!s){MP.mAnn=null;return;}mpDec(mq.key,s,function(o){if(MP.mq===mq&&typeof o.s==='string'&&o.s.length<=32){MP.mAnn={s:o.s};mpOnAnnounce();}});return;}
      if(topic!==mq.sub)return;mpDec(mq.key,s,function(o){if(MP.mq===mq)mpRecv(o,'m');});});});}
function mpAnnounce(){var mq=MP.mq;if(!mq||!mq.c||!MP.mUp||MP.role!=='host')return;MP.mAnnT=mpNow();mpEnc(mq.key,JSON.stringify({s:MP.sid,ts:Date.now()}),function(b){try{if(MP.mq===mq&&MP.mUp)mq.c.publish(mq.ann,b,{qos:0,retain:true});}catch(e){}});}
function mpOnAnnounce(){var a=MP.mAnn;if(!a)return;
  if(MP.role==='host'&&MP.ui==='mpLobby'&&!MP.connected&&!MPA&&a.s!==MP.sid&&a.s<MP.sid){mpHostStart(mpRandCode(),0);}   // 兩個房主撞到同一個房號：sid 較小者留下
  if(MP.role==='guest'&&MP.R&&MP.R.m==='up'){/* 等 1.1 秒後由 subscribe 回呼判斷 */}}
// ---- 開房間 ----
function mpHostStart(code,tries){mpCleanNet();MP.sid=mpRandHex(8);MP.role='host';MP.code=code;mpStatReset();mpUI('mpBusy');$('mpBusyTx').textContent='建立房間…';
  var R=MP.R={p:'pend',m:'pend'},done=false,gen=MP.gen;
  function check(){if(done||gen!==MP.gen)return;if(R.p==='pend'||R.m==='pend')return;
    if(R.p==='taken'||R.m==='taken'){done=true;if(tries<10)mpHostStart(mpRandCode(),tries+1);else mpShowSite('srv');return;}
    if(R.p!=='ok'&&R.m!=='ok'){done=true;mpShowSite((window.Peer||window.mqtt)?'srv':'lib');return;}
    done=true;MP.cfg={tr:MP.cfg.tr||'yj',n:night};mpApplyCfg(MP.cfg.tr,MP.cfg.n,true);mpStartTick();mpLobbyShow('');}
  if(window.Peer)mpPeerCreate(function(r){R.p=r;check();});else R.p='off';
  mpMqttStart(function(r){R.m=r;check();});}
// ---- 加入 ----
function mpJoinStart(code){code=String(code||'').replace(/\D/g,'').slice(0,4);if(code.length!==4){mpSetNote('請輸入 4 位數房號');return;}
  mpCleanNet();MP.sid=mpRandHex(8);MP.role='guest';MP.code=code;mpStatReset();mpUI('mpBusy');$('mpBusyTx').textContent='連線到房間 '+code+'…';
  MP.R={p:'pend',m:'pend'};MP.joinT0=mpNow();var R=MP.R,gen=MP.gen;mpStartTick();
  if(window.Peer)mpPeerCreate(function(r){if(gen!==MP.gen)return;if(r==='ok')R.p='up';else R.p='down';mpJoinDecide();});else R.p='off';
  mpMqttStart(function(r){if(gen!==MP.gen)return;if(r==='found'){R.m='found';MP.found=true;MP.foundT=mpNow();MP.hsidA=MP.mAnn&&MP.mAnn.s;}else R.m=r;mpJoinDecide();});}
function mpJoinDecide(){if(MP.role!=='guest'||MP.connected||MP.ui!=='mpBusy'||!MP.R||MP.found)return;var R=MP.R,pov=R.p!=='pend'&&R.p!=='up',mov=R.m!=='pend'&&R.m!=='up';if(!(pov&&mov))return;
  var code=MP.code,dead=function(x){return x==='down'||x==='off';};
  if(dead(R.p)&&dead(R.m)){mpShowSite(R.p==='off'&&R.m==='off'?'lib':'srv');return;}
  mpCleanNet();mpGoJoin(code);mpSetNote('找不到房間 '+code+'，請確認房號（房主要先開房間）');}
// ---- 收訊息（兩條路共用；每包先驗證、限流、去重）----
function mpRecv(m,via){if(!m||typeof m!=='object'||typeof m.t!=='string'||m.t.length>=8||mpBlack())return;var now=mpNow();
  var rl=MP.rl[via];if(now-rl.w>1000){rl.w=now;rl.n=0;}if(++rl.n>120)return;
  if(!mpFin(m.q,0,1e9))return;
  if(via==='d'){MP.lastRxD=now;MP.dStale=false;}else MP.lastRxM=now;
  var snap={st:1,hi:1,ping:1,pong:1};
  if(m.t==='hi'){mpOnHi(m,via,now);return;}
  if(snap[m.t]){var lk=(m.t==='ping'||m.t==='pong')?m.t+via:m.t;if(m.q<=(MP.lq[lk]===undefined?-1:MP.lq[lk]))return;MP.lq[lk]=m.q;}
  else{if(MP.seen[m.q])return;MP.seen[m.q]=1;MP.seenL.push(m.q);if(MP.seenL.length>400)delete MP.seen[MP.seenL.shift()];}
  switch(m.t){
   case 'st':mpRecvState(m,now,via);break;
   case 'ping':if(mpFin(m.ts,0,1e12)){var o={t:'pong',ts:m.ts,q:++MP.q};mpSendPath(via,o);}break;
   case 'pong':if(mpFin(m.ts,0,1e12)){var r=now-m.ts;if(r>=0&&r<8000){if(via==='d'){MP.rttD=MP.rttD?MP.rttD*.6+r*.4:r;MP.stat.dR.s+=r;MP.stat.dR.n++;}else{MP.rttM=MP.rttM?MP.rttM*.6+r*.4:r;MP.stat.mR.s+=r;MP.stat.mR.n++;}}}break;
   case 'car':if(mpFin(m.car,0,CARS.length-1)){MP.rCar=m.car|0;mpLobbyRefresh();}break;
   case 'cfg':if(MP.role==='guest'&&!MPA&&CHT.indexOf(m.tr)>=0){mpApplyCfg(m.tr,!!m.n,false);mpLobbyRefresh();}break;
   case 'rdy':MP.rRdy=!!m.on;mpLobbyRefresh();mpMaybeStart();break;
   case 'fin':if(MPA&&mpFin(m.ft,0,3600)&&!MP.rFin){MP.rFin=true;MP.rT=m.ft;}break;
   case 'go':if(MP.role==='guest'&&MP.connected&&!MPA&&typeof m.g==='string'&&m.g.length<=16&&m.g!==MP.lastGo){MP.lastGo=m.g;if(CHT.indexOf(m.tr)>=0)mpApplyCfg(m.tr,!!m.n,false);var gi=mpFin(m.in,0,1e9)?clamp(m.in,1000,6000):4000;mpBegin(now+gi-(via==='d'?MP.rttD:(MP.rttM||MP.rttD))/2);}break;
   case 'full':if(!MP.connected&&MP.role==='guest'&&m.to===MP.sid){mpCleanNet();mpGoJoin('');mpSetNote('房間已滿，請換一個房號');}break;
   case 'bye':if(MP.connected)mpLost('bye');break;}}
function mpOnHi(m,via,now){if(typeof m.sid!=='string'||m.sid.length>32||!mpFin(m.car,0,CARS.length-1))return;
  if(MP.role==='host'){if(!mpClaim(m.sid)){if(via==='m'){var o={t:'full',to:m.sid,q:++MP.q};mpSendPath('m',o);}return;}}
  else{if(!MP.hsid){MP.hsid=m.sid;MP.lq={st:-1,hi:-1,ping:-1,pong:-1};MP.seen={};MP.seenL=[];}else if(MP.hsid!==m.sid)return;}
  if(m.q<=MP.lq.hi)return;MP.lq.hi=m.q;
  var first=!MP.connected;
  if(first){MP.connected=true;MP.lost=false;MP.reconn=false;MP.rS=null;
    mpSend(mpHiObj());mpSend({t:'ping',ts:now});mpSendPath(via==='d'?'m':'d',{t:'ping',ts:now,q:++MP.q});}
  MP.rCar=m.car|0;
  if(!MPA){MP.rRdy=!!m.rdy;if(MP.role==='guest'&&CHT.indexOf(m.tr)>=0&&(m.tr!==MP.cfg.tr||!!m.n!==MP.cfg.n))mpApplyCfg(m.tr,!!m.n,false);}
  if(MP.role==='guest'&&first){mpLobbyShow('');}else if(first){mpLobbyRefresh('對手已加入');}else mpLobbyRefresh();
  if(!MPA)mpMaybeStart();}
function mpApplyCfg(tr,n,silent){if(CHT.indexOf(tr)<0)tr='yj';n=!!n;MP.cfg={tr:tr,n:n};if(night!==n){night=n;applySky();}
  if(useTrack(tr)){attractReset(14);if(A.mode==='shots')startShot('A');}}
// ---- 週期工作：ping、看門狗、重連、公告、提示（用 setInterval，分頁在背景也會跑）----
function mpStartTick(){clearInterval(MP.tmTick);MP.tickN=0;MP.tmTick=setInterval(mpTick,500);}
function mpTick(){var now=mpNow();MP.tickN++;if(!MP.role)return;
  mpPeerMaint(now);mpDirectConnect(now);
  if(MP.conn&&MP.conn.open&&now-Math.max(MP.lastRxD,MP.dOpenAt)>2000&&!MP.dStale&&MP.dOpenAt){MP.dStale=true;MP.stat.dTimeout++;var c=MP.conn;c._old=true;MP.conn=null;try{c.close();}catch(e){}MP.dNext=now+MP.dBack;}   // 直連 2 秒沒資料 → 關掉，背景重連
  if(MP.tickN%2===0){var po={t:'ping',ts:now,q:++MP.q};mpSendPath('d',po);var po2={t:'ping',ts:now,q:++MP.q};mpSendPath('m',po2);
    if(!MPA&&(MP.connected||MP.role==='guest')){mpSend(mpHiObj());}}
  if(MP.role==='host'&&MP.tickN%40===0)mpAnnounce();
  if(MP.tickN%6===0&&MP.mq&&MP.mq.c&&!MP.mUp&&MP.mq.c.disconnected&&!MP.mq.c.reconnecting){try{MP.mq.c.reconnect();}catch(e){}}
  // 路徑紀錄
  var cur=mpDOk(now)?'d':(mpMOk(now)?'m':'');if(MP.connected&&cur&&cur!==MP.stat.last){MP.stat.last=cur;MP.stat.hist.push(cur);if(MP.stat.hist.length>6)MP.stat.hist.shift();if(cur==='d')mpCandType();}
  // 沒資料多久
  if(MP.connected&&!MP.lost){var idle=now-Math.max(MP.lastRxD,MP.lastRxM);var rc=idle>3000;
    if(rc!==MP.reconn){MP.reconn=rc;mpUiRefreshLinks();}
    if(idle>20000){mpLost('timeout');return;}}
  if(MPA&&rCar){var lv=MP.lost?2:(MP.reconn?1:0);if(lv!==MP.dim){MP.dim=lv;mpDim(rCar,lv);}mpBanUpdate();}
  if(MP.ui==='mpLobby')mpNetUI($('mpNetL'));
  if(MP.role==='guest'&&MP.ui==='mpBusy'&&!MP.connected){var el=now-MP.joinT0;if((MP.found&&now-MP.foundT>8000)||el>14000){var cd=MP.code;mpCleanNet();mpGoJoin(cd);mpSetNote('連線逾時，請確認房號或再試一次');}}}
function mpUiRefreshLinks(){if(MP.ui==='mpLobby')mpLobbyRefresh(MP.reconn?'重新連線中…':'');if(MPA)mpBanUpdate();}
function mpKick(){var now=mpNow();MP.pNext=0;MP.dNext=0;MP.pBack=1000;if(MP.mq&&MP.mq.c&&!MP.mUp){try{MP.mq.c.reconnect();}catch(e){}}mpTick();}
// ---- 大廳 ----
function mpLobbyShow(note){mpUI('mpLobby');mpLobbyRefresh(note);}
function mpLobbyRefresh(note){if(note!==undefined&&MP.ui==='mpLobby')mpSetNote(note,note==='對手已加入');
  if(MP.ui!=='mpLobby')return;var host=MP.role==='host',cn=function(i){return i>=0?CARS[i]:null;},me=CARS[MP.car],op=cn(MP.rCar);
  $('mpCodeBig').textContent=MP.code||'----';$('mpMeRole').textContent=host?'房主':'訪客';$('mpOpRole').textContent=host?'訪客':'房主';
  $('mpMeCar').textContent=me.name;$('mpMeSub').textContent=me.sub;
  $('mpOpCar').textContent=op?op.name:(MP.connected?'選車中…':'等待加入…');$('mpOpSub').textContent=op?op.sub:(host&&!MP.connected?'把邀請連結傳給朋友':'');
  var t1=$('mpMeTag'),t2=$('mpOpTag');t1.textContent=MP.rdy?'已準備':'未準備';t1.classList.toggle('on',MP.rdy);t2.textContent=MP.connected?(MP.rRdy?'已準備':'未準備'):'未加入';t2.classList.toggle('on',MP.connected&&MP.rRdy);
  var tb=$('mpTrSeg').children,nb=$('mpNSeg').children,i;for(i=0;i<tb.length;i++){tb[i].classList.toggle('on',tb[i].dataset.tr===MP.cfg.tr);tb[i].classList.toggle('ro',!host);}
  for(i=0;i<nb.length;i++){nb[i].classList.toggle('on',(nb[i].dataset.n==='1')===MP.cfg.n);nb[i].classList.toggle('ro',!host);}
  $('mpCopyInv').classList.toggle('hide',!host);
  var rb=$('mpRdyBtn');rb.textContent=MP.rdy?'取消準備':'準備';rb.classList.toggle('wait',MP.rdy);rb.classList.toggle('dis',!MP.connected);
  $('mpPick').classList.toggle('dis',MP.rdy);mpNetUI($('mpNetL'));}
function mpNetUI(el){var now=mpNow(),c='',t;
  if(!MP.connected){t=MP.lost?'斷線':'未連線';}
  else if(MP.reconn){c='r';t='重新連線中…';}
  else if(mpDOk(now)){var r=Math.round(MP.rttD);c=r<120?'g':(r<250?'y':'r');t=MP.rttD?'直連 '+r+' ms':'直連 連線中';}
  else if(mpMOk(now)){var r2=Math.round(MP.rttM);c=r2<150?'g':(r2<350?'y':'r');t=MP.rttM?'轉送 '+r2+' ms':'轉送 連線中';}
  else{c='r';t='重新連線中…';}
  ['g','y','r'].forEach(function(k){el.classList.toggle(k,k===c);});var s=el.lastElementChild;if(s.textContent!==t)s.textContent=t;}
function mpSetReady(on){if(!MP.connected)return;MP.rdy=!!on;mpSend({t:'rdy',on:MP.rdy});mpLobbyRefresh();mpMaybeStart();}
function mpMaybeStart(){if(MP.role==='host'&&MP.connected&&MP.rdy&&MP.rRdy&&MP.ui==='mpLobby'&&!MPA)mpHostGo();}
function mpHostGo(){if(!MP.connected||MPA)return;var inMs=4500,goPerf=mpNow()+inMs,g=mpRandHex(4);
  var send=function(){var rem=Math.max(1000,Math.round(goPerf-mpNow()));mpSend({t:'go',g:g,in:rem,tr:MP.cfg.tr,n:MP.cfg.n?1:0});};
  send();setTimeout(send,300);setTimeout(send,700);mpBegin(goPerf);}
function mpSetCfg(tr,n){if(MP.role!=='host')return;var c={tr:tr||MP.cfg.tr,n:n===undefined?MP.cfg.n:!!n};if(c.tr===MP.cfg.tr&&c.n===MP.cfg.n)return;mpApplyCfg(c.tr,c.n);mpSend({t:'cfg',tr:MP.cfg.tr,n:MP.cfg.n?1:0});mpLobbyRefresh();}
function mpPickCar(){if(MP.rdy)return;garageHookSet={idx:MP.car,cb:function(i){garageHookSet=null;if(i>=0&&i!==MP.car&&carUnlocked(i)){MP.car=i;mpSend({t:'car',car:i});}
    if(MP.pendingInitial){var n=MP.pendingInitial;MP.pendingInitial='';mpGoInitial(n);return;}mpLobbyShow();}};show('mp',false);MP.ui='gar';openGarage();}
function mpGoInitial(note){var host=MP.role==='host';
  if(host&&(MP.peer||MP.mq)){MP.connected=false;MP.lost=false;MP.reconn=false;MP.gsid='';MP.rdy=false;MP.rRdy=false;MP.rCar=-1;MP.rttD=MP.rttM=0;MP.rS=null;MP.lq={st:-1,hi:-1,ping:-1,pong:-1};MP.seen={};MP.seenL=[];
    var c=MP.conn;MP.conn=null;try{if(c){c._old=true;c.close();}}catch(e){}mpLobbyShow(note||'');}
  else{mpCleanNet();mpUI('mpEntry',note||'');}}
// 斷線：兩條路都超過 20 秒沒資料，或對方按離開
function mpLost(why){if(!MP.connected||MP.lost)return;MP.connected=false;MP.lost=true;MP.reconn=false;
  if(MPA){MP.rdy=false;MP.rRdy=false;MP.ghost=true;MP.dim=2;mpDim(rCar,2);
    if(state==='done'&&MP.ui==='mpRes'){mpFillResult();}mpBanUpdate();return;}
  var note=MP.role==='host'?'對手已離開，房間還開著，可以邀請別人加入':'房主已離開房間';
  if(state==='garage'||MP.ui==='gar'){MP.pendingInitial=note;return;}
  mpGoInitial(note);}
function mpLeave(){mpSend({t:'bye'});var hadNet=MP.role;var peer=MP.peer,conn=MP.conn,mq=MP.mq,host=MP.role==='host',gen=++MP.gen;MP.peer=null;MP.conn=null;MP.mq=null;clearInterval(MP.tmTick);MP.tmTick=null;
  var upd=MP.mUp;setTimeout(function(){try{if(conn){conn._old=true;conn.close();}}catch(e){}try{if(peer)peer.destroy();}catch(e){}
    if(mq&&mq.c){try{if(host&&upd)mq.c.publish(mq.ann,'',{retain:true,qos:0});}catch(e){}setTimeout(function(){try{mq.c.end(true);}catch(e){}},200);}},350);
  MP.mUp=false;MP.mAnn=null;MP.connected=false;MP.lost=false;MP.reconn=false;
  $('mpBan').classList.add('hide');show('mpNet',false);mpHide();var was=MPA;MPA=false;mpRestorePause();
  if(night!==MP.nightBak){night=MP.nightBak;applySky();}garageHookSet=null;MP.rdy=false;MP.rRdy=false;MP.role='';MP.code='';MP.gsid='';MP.hsid='';MP.rS=null;MP.q=0;MP.lastRxD=MP.lastRxM=0;MP.blockD=0;MP.blackUntil=0;
  if(was)toMenu();else openPage('main');
  syncTrack();}

// ---- 起跑 ----
function mpDim(g,lvl){if(!g)return;g.traverse(function(o){var ms=o.material;if(!ms)return;ms=Array.isArray(ms)?ms:[ms];ms.forEach(function(m){if(o.isSprite){if(lvl!==0)o.visible=false;return;}
  if(!m._o)m._o={t:m.transparent,op:m.opacity,dw:m.depthWrite,c:m.color?m.color.getHex():null};
  if(lvl===0){m.transparent=m._o.t;m.opacity=m._o.op;m.depthWrite=m._o.dw;if(m.color&&m._o.c!==null)m.color.setHex(m._o.c);}
  else if(lvl===1){m.transparent=true;m.opacity=.5;m.depthWrite=false;if(m.color&&m._o.c!==null)m.color.setHex(m._o.c);}
  else{m.transparent=true;m.opacity=.38;m.depthWrite=false;if(m.color)m.color.setRGB(.45,.45,.45);}
  m.needsUpdate=true;});});}
function mpBanUpdate(){var t='',bad=false;if(!MPA||state==='done'){return;}
  if(MP.lost){t='對手已斷線';bad=true;}else if(MP.reconn){t='重新連線中…';bad=true;}else if(pl&&pl.fin&&!MP.rFin)t='抵達終點！等待對手完賽…';
  if(t!==MP.banT||bad!==MP.banB){MP.banT=t;MP.banB=bad;mpBanner(t,bad);}}
function mpBanner(t,bad){var b=$('mpBan');if(!t){b.classList.add('hide');return;}b.textContent=t;b.classList.toggle('bad',!!bad);b.classList.remove('hide');}
function mpRestorePause(){$('pRetry').classList.remove('hide');$('pMenu').textContent='回主選單';$('pz').textContent='暫停';$('pause').classList.remove('mpz');}
// v14.2：連線對戰進場＝讀取畫面（賽道、建車、預先編譯、引擎聲）→ 讀完才 mpBegin0 進倒數（倒數照 goPerf 絕對時間算，雙方仍同步起跑）
function mpCars(){var host=MP.role==='host',c=CARS[MP.car],rc=CARS[MP.rCar>=0?MP.rCar:(function(){var k=(MP.car+1)%CARS.length;while(!carUnlocked(k))k=(k+1)%CARS.length;return k;})()];return [c,rc];}
var mpPre={};
function mpBegin(goPerf){if(LD.busy){setTimeout(function(){if(!MPA)mpBegin(goPerf);},150);return;}
  if(!ldBegin('連線對戰',.03,'準備中…'))return;var tr=MP.cfg.tr,cr=mpCars();mpPre={};
  var go=function(){$('ldT').textContent='連線對戰';ldSet(.62,'建立車輛…');
    nextPaint(function(){if(useTrack(tr))attractReset(14);
      mpPre.p=makeCar(cr[0]);mpPre.r=makeCar(cr[1]);
      ldSet(.78,'預先編譯畫面…');
      nextPaint(function(){warmUp();ldSet(.9,'準備引擎聲…');ENG.start(cr[0]);var w0=performance.now();
        (function wait(){if(ENG.state().building&&performance.now()-w0<2500){setTimeout(wait,50);return;}
          ldEnd(function(){mpBegin0(goPerf);mpPre={};});})();});});};
  if(!SCN[tr])ensureTrack(tr,go,true);else nextPaint(go);}
function mpBegin0(goPerf){attractHide();mpHide();show('garage',false);garageHookSet=null;MP.pendingInitial='';MPA=true;MP.goPerf=goPerf;
  if(pCar)scene.remove(pCar);if(rCar)scene.remove(rCar);show('title',false);if(A.car)A.car.visible=false;if(A.rcar)A.rcar.visible=false;setFade(0);
  if(useTrack(MP.cfg.tr))attractReset(14);curCh=Math.max(0,CHT.indexOf(MP.cfg.tr));
  var host=MP.role==='host',c=CARS[MP.car],rc=CARS[MP.rCar>=0?MP.rCar:(function(){var k=(MP.car+1)%CARS.length;while(!carUnlocked(k))k=(k+1)%CARS.length;return k;})()];mpMus=MP.cfg.tr==='zs'?17:MP.cfg.tr==='qj'?14:MP.cfg.tr==='yt'?11:(MP.cfg.tr==='yd'||MP.cfg.tr==='bl'?5:2);   // v15：yt 用〈北投・夜行〉TRK 11；v17c：qj／zs 用〈擎天・櫻風〉TRK 14／17
  pCar=mpPre.p||makeCar(c);rCar=mpPre.r||makeCar(rc);
  pl={s:14,d:host?-1.7:1.7,v:0,a:0,steer:0,drift:false,dir:0,charge:0,thr:0,bt:0,brk:0,da:DA0,dbs:0,vrec:0,boost:0,slip:0,c:c,fin:false,db:0,dist:0,scrape:0,wa:0,ax:0,ay:0,sus:newSus()};
  rv={s:14,d:host?1.7:-1.7,v:0,a:0,wa:0,c:rc,fin:false,dv:0,dist:0,slip:0,sus:newSus()};snapPrev();accT=0;camInit=false;
  MP.rdy=false;MP.rRdy=false;MP.rS=null;MP.snapped=false;MP.rq=-1;MP.seq=0;MP.myT=null;MP.rT=null;MP.rFin=false;MP.finAt=-1;MP.resT=-1;MP.res=null;MP.rBrk=0;MP.sendAcc=0;MP.bump=0;MP.ghost=false;MP.dim=0;MP.banT='';MP.banB=false;
  raceT=0;cdT=Math.max(.5,(goPerf-mpNow())/1000);cdN=99;endT=0;won=false;zoneShown=-1;camYaw=TH[0];shake=0;state='countdown';
  SND.resetRace();SND.setIntensity(1);sndL=1;sndLog=[{t:0,s:pl.s,L:1}];curTrk=null;sndQuiet();ENG.start(c);musFor();
  hudReset();mirReset();
  $('cd').textContent='';
  $('pRetry').classList.add('hide');$('pMenu').textContent='離開對戰';$('pz').textContent='選單';$('pause').classList.add('mpz');
  show('menu',false);show('pause',false);show('result',false);show('hud',true);show('pz',true);show('fsb',true);hudCv(true);show('touch',isTouch);show('cd',true);show('mpNet',true);mpBanner('');labels();}
// ---- 每步更新（取代 update 的連線版）----
function mpUpdate(dt){
  if(state==='countdown'){cdT-=dt;var n=Math.ceil(cdT);if(n!==cdN){cdN=n;if(n>0&&n<=3){$('cd').textContent=n;beep(440);}else if(n<=0){$('cd').textContent='GO!';beep(880,.4);state='race';setTimeout(function(){show('cd',false);},700);}}}
  if(state==='race'){raceT+=dt;var rv0=rv.v,rdv0=rv.dv;updPlayer(dt);mpRemoteStep(dt);mpCollide(dt);visStep(dt,rv0,rdv0);
    if(!pl.fin&&pl.s>=FIN){pl.fin=true;MP.myT=raceT-(pl.s-FIN)/Math.max(8,pl.v*Math.cos(pl.a));MP.finAt=raceT;mpSendState();mpSend({t:'fin',ft:+MP.myT.toFixed(3)});mpBanUpdate();}
    MP.sendAcc+=dt;if(MP.sendAcc>=.05){MP.sendAcc=0;mpSendState();}
    if(MP.resT<0){if(pl.fin&&(MP.rFin||MP.lost))MP.resT=1.4;else if(pl.fin&&raceT-MP.finAt>90)MP.resT=.1;}
    else{MP.resT-=dt;if(MP.resT<=0)mpShowResult();}
    var Lq=SND.calcIntensity({s:pl.s,state:state,v:pl.v,drift:pl.drift,distLeft:FIN-pl.s,gap:pl.s-rv.s,raceT:raceT,dt:dt});if(Lq!==sndL){sndL=Lq;SND.setIntensity(Lq);}
    var z=0;for(var q=0;q<marks.length;q++)if(pl.s>=marks[q].s-5)z=q;if(z!==zoneShown){zoneShown=z;toast(marks[z].name);}}
  if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').style.opacity=0;}}
function mpSendState(){var o={},h;wpos(pl.s,pl.d,o);var br=(key.b||pl.fin)?1:0;
  var q={t:'st',q:MP.seq++,rt:+raceT.toFixed(3),s:+pl.s.toFixed(2),d:+pl.d.toFixed(2),a:+pl.a.toFixed(3),v:+pl.v.toFixed(2),sl:+pl.slip.toFixed(3),wa:+pl.wa.toFixed(3),
    x:+o.x.toFixed(1),y:+o.y.toFixed(1),z:+o.z.toFixed(1),h:+(o.th+pl.a+pl.slip).toFixed(3),b:br,dr:pl.drift?1:0,bo:pl.boost>0?1:0,f:pl.fin?1:0};
  if(pl.fin&&MP.myT!=null)q.ft=+MP.myT.toFixed(3);mpSendSt(q);}
function mpRecvState(m,now,via){if(!MPA||(state!=='race'&&state!=='countdown'))return;
  if(!mpFin(m.q,0,1e9)||!mpFin(m.rt,0,3600)||!mpFin(m.s,-1e4,1e5)||!mpFin(m.d,-100,100)||!mpFin(m.a,-10,10)||!mpFin(m.v,-1e3,1e3)||!mpFin(m.sl,-10,10)||!mpFin(m.wa,-10,10))return;
  if(m.ft!==undefined&&!mpFin(m.ft,0,3600))return;if(m.q<=MP.rq)return;MP.rq=m.q;
  MP.rS={s:clamp(m.s,0,L),d:clamp(m.d,-wallAt(clamp(m.s,0,L)),wallAt(clamp(m.s,0,L))),a:clamp(m.a,-Math.PI,Math.PI),v:clamp(m.v,0,120),sl:clamp(m.sl,-1.5,1.5),wa:clamp(m.wa,-1.5,1.5),b:m.b?1:0,f:m.f?1:0,dr:m.dr?1:0,bo:m.bo?1:0,at:now,rt:m.rt,age:clamp(((via==='d'?MP.rttD:(MP.rttM||MP.rttD))||0)/2000,0,.3)};
  MP.rBrk=m.b?1:0;if(m.f&&!MP.rFin){MP.rFin=true;MP.rT=(m.ft!==undefined)?m.ft:m.rt;if(pl&&pl.fin)mpBanUpdate();}}
// 對方車：時間戳外插（≤0.25 秒）＋ 指數平滑，不瞬移
function mpRemoteStep(dt){var R=MP.rS,r=rv;if(!R)return;var now=mpNow();
  if(MP.lost){r.v*=Math.exp(-dt*3);r.dv=0;r.slip*=Math.exp(-dt*3);return;}
  var age=R.age,rawS=Math.max(0,(now-R.at)/1000),since=Math.min(.5,rawS),ext=age+since;if(rawS>.5)r.v*=Math.exp(-dt*2);   // 外插最多 0.5 s，之後滑行減速
  var cur=1/clamp(1-R.d*samp(T,R.s),.6,1.6),vs=R.v*Math.cos(R.a)*cur,vd=R.v*Math.sin(R.a);
  var ts=Math.min(L-6,R.s+vs*ext),td=clamp(R.d+vd*ext,-wallAt(ts),wallAt(ts));
  if(!MP.snapped||Math.abs(ts-r.s)>25){r.s=ts;r.d=td;r.a=R.a;r.v=R.v;r.slip=R.sl;r.wa=R.wa;MP.snapped=true;}
  else{r.s+=vs*dt;r.s+=(ts-r.s)*(1-Math.exp(-dt*9));var nd=r.d+(td-r.d)*(1-Math.exp(-dt*12));r.dv=(nd-r.d)/dt;r.d=nd;
    var k=1-Math.exp(-dt*14);r.a+=(R.a-r.a)*k;r.v+=(R.v-r.v)*k;r.slip+=(R.sl-r.slip)*k;r.wa+=(R.wa-r.wa)*k;}
  r.s=Math.min(r.s,L-6);r.fin=!!R.f;r.drift=Math.abs(r.slip)>.1;}
// 輕推：每步檢查自己車與「預測的對方車」；用兩個圓近似車身，只推自己這台
var MPC_R=.95,MPC_O=1.1;
function mpCollide(dt){var p=pl,r=rv;if(MP.bump>0)MP.bump-=dt;if(MP.lost||MP.reconn||!MP.rS)return;
  var ds0=r.s-p.s,dd0=r.d-p.d;if(Math.abs(ds0)>7||Math.abs(dd0)>3.5)return;
  var h1=p.a+p.slip,h2=r.a+r.slip,c1=Math.cos(h1)*MPC_O,s1=Math.sin(h1)*MPC_O,c2=Math.cos(h2)*MPC_O,s2=Math.sin(h2)*MPC_O,bp=0,bn=null,i,j;
  for(i=-1;i<=1;i+=2)for(j=-1;j<=1;j+=2){var ax=p.s+i*c1,ad=p.d+i*s1,bx=r.s+j*c2,bd=r.d+j*s2,ex=ax-bx,ed=ad-bd,dist=Math.sqrt(ex*ex+ed*ed),pen=2*MPC_R-dist;
    if(pen>bp){bp=pen;if(dist<1e-3){ex=0;ed=(p.d>=r.d)?1:-1;dist=1;}bn={s:ex/dist,d:ed/dist};}}
  if(!bn)return;
  var push=Math.min(bp*.5,.045);p.s=Math.min(L-6,p.s+bn.s*push);p.d=clamp(p.d+bn.d*push,-wallAt(p.s),wallAt(p.s));
  var vs=p.v*Math.cos(p.a),vd=p.v*Math.sin(p.a),rs=r.v*Math.cos(r.a),rd=r.v*Math.sin(r.a),vn=(vs-rs)*bn.s+(vd-rd)*bn.d;
  if(vn<0){var k=Math.min(-vn*.5,2.2);vs+=bn.s*k;vd+=bn.d*k;if(vs<0)vs=0;var nv=Math.sqrt(vs*vs+vd*vd);p.v=Math.min(p.v,nv);p.a=clamp(Math.atan2(vd,Math.max(.01,vs)),-.95,.95);}
  if(MP.bump<=0){MP.bump=.35;p.v*=.96;crash(.14);shake=Math.max(shake,.05);}}
function mpLogText(){var S=MP.stat,nm=S.hist.map(function(k){return k==='d'?'直連'+(S.ct?'('+S.ct+')':''):'轉送';}),av=function(o){return o.n?Math.round(o.s/o.n)+'ms':'—';};
  return '連線：'+(nm.join('→')||'—')+'｜直連斷 '+(S.dClose+S.dTimeout)+' 次（close '+S.dClose+'／timeout '+S.dTimeout+'）｜轉送斷 '+S.mDrop+' 次｜平均延遲 直連 '+av(S.dR)+'／轉送 '+av(S.mR);}
function mpGapTxt(gap){var n=Math.abs(Math.round(gap));return gap>=0?'你在前 '+n+' m':'你在後 '+n+' m';}
function mpRenderFx(){var u=rCar.userData;if(!MP.ghost){var brk=MP.rBrk;if(u.tail){u.tail.color.setRGB(brk?7:u.tk,brk?.6:u.tk*.02,brk?.45:u.tk*.018);u.tg.forEach(function(t){t.scale.setScalar(brk?.8:.34);});}}
  var t=mpNow();if(t-MP.netTick>400){MP.netTick=t;mpNetUI($('mpNet'));}}
// ---- 結果 ----
function fmt2(t){var m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(2);}
function mpShowResult(){if(state==='done')return;state='done';sndQuiet();$('mpBan').classList.add('hide');
  var win=MP.rFin?(MP.myT<=MP.rT):true;MP.res={win:win,lost:!MP.rFin};if(AC)SND.jingle(win?'win':'lose');mpFillResult();mpUI('mpRes');}
function mpFillResult(){var me=CARS[MP.car],op=CARS[MP.rCar>=0?MP.rCar:0],T0=$('mpResT'),rf=MP.rFin,win=rf?(MP.myT<=MP.rT):true;
  $('mpResMeN').textContent='你（'+me.name+'）';$('mpResOpN').textContent='對手（'+op.name+'）';$('mpResMe').textContent=fmt2(MP.myT);
  $('mpResOp').textContent=rf?fmt2(MP.rT):'—';
  if(!rf){T0.textContent='對手斷線';T0.style.color='#ffd400';$('mpResD').textContent=MP.lost?'對手中途離開了，你跑完全程。':'對手沒有在時限內完賽。';}
  else if(win){T0.textContent='勝利！';T0.style.color='#ffd400';$('mpResD').textContent='比對手快 '+Math.abs(MP.rT-MP.myT).toFixed(2)+' 秒';}
  else{T0.textContent='落敗…';T0.style.color='#ff6a5a';$('mpResD').textContent='比對手慢 '+Math.abs(MP.myT-MP.rT).toFixed(2)+' 秒';}
  $('mpResAgain').classList.toggle('dis',!MP.connected&&MP.role==='guest');$('mpResLog').textContent=mpLogText();}
function mpToLobby(){MPA=false;state='menu';MP.rdy=false;MP.resT=-1;show('pz',false);show('fsb',false);hudCv(false);show('touch',false);show('cd',false);show('hud',false);show('pause',false);show('mpNet',false);$('mpBan').classList.add('hide');mpRestorePause();
  if(pCar)pCar.visible=false;if(rCar)rCar.visible=false;sndQuiet();musFor();
  if(A.mode!=='shots'){A.mode='shots';$('title').classList.add('hide');startShot('A');A.noFade=true;}else A.cut=true;
  if(useTrack(MP.cfg.tr)){attractReset(14);if(A.mode==='shots')startShot('A');}}
function mpRematch(){if(state!=='done')return;mpToLobby();if(MP.connected){mpLobbyShow('');}else mpGoInitial(MP.role==='host'?'對手已離開，房間還開著，可以邀請別人加入':'房主已離開房間');}
function mpPause(){var on=$('pause').classList.contains('hide');show('pause',on);}
// ---- 介面事件 ----
function mpWire(){
  $('mMp').onclick=function(){uiOk();mpEnter();};
  $('mpBusyX').onclick=function(){mpCleanNet();mpExitToMenu();};
  $('mpEntryBack').onclick=function(){mpExitToMenu();};
  $('mpHostBtn').onclick=function(){uiOk();mpHostStart(mpRandCode(),0);};
  $('mpJoinBtn').onclick=function(){uiOk();mpGoJoin('');};
  $('mpJoinBack').onclick=function(){mpUI('mpEntry','');};
  $('mpJoinGo').onclick=function(){mpJoinStart($('mpCode').value);};
  $('mpCode').addEventListener('input',function(){var v=this.value.replace(/\D/g,'').slice(0,4);if(v!==this.value)this.value=v;mpSetNote('');});
  $('mpCode').addEventListener('keydown',function(e){if(e.code==='Enter'||e.code==='NumpadEnter'){mpJoinStart(this.value);e.preventDefault();}e.stopPropagation();});
  $('mpSiteBack').onclick=function(){mpExitToMenu();};
  $('mpSiteCopy').onclick=function(){var inp=$('mpSiteUrl');mpCopy(MP_SITE,function(){mpSetNote('已複製網址',true);},function(){inp.focus();inp.select();mpSetNote('這個瀏覽器不能自動複製，請長按／選取上面的網址再複製');});};
  $('mpSiteUrl').addEventListener('focus',function(){this.select();});
  $('mpCopyInv').onclick=function(){var u=mpInvite();mpCopy(u,function(){mpSetNote('已複製邀請連結，傳給朋友就能直接加入',true);},function(){var e=$('mpNote');e.classList.remove('ok');e.innerHTML='不能自動複製，請選取這段連結：<br>';var i=document.createElement('input');i.id='mpLinkTx';i.readOnly=true;i.value=u;e.appendChild(i);i.focus();i.select();});};
  $('mpTrSeg').onclick=function(e){var b=e.target.closest('[data-tr]');if(b&&MP.role==='host'){uiTick();mpSetCfg(b.dataset.tr,undefined);}};
  $('mpNSeg').onclick=function(e){var b=e.target.closest('[data-n]');if(b&&MP.role==='host'){uiTick();mpSetCfg(undefined,b.dataset.n==='1');}};
  $('mpPick').onclick=function(){uiOk();mpPickCar();};
  $('mpRdyBtn').onclick=function(){if(!MP.connected)return;uiOk();mpSetReady(!MP.rdy);};
  $('mpLeaveBtn').onclick=function(){mpLeave();};
  $('mpResLeave').onclick=function(){mpLeave();};
  $('mpResAgain').onclick=function(){uiOk();mpRematch();};
  window.addEventListener('beforeunload',function(){if(MP.role)mpSend({t:'bye'});});
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&MP.role)mpKick();});}
mpWire();
var mpTest={state:function(){var now=mpNow();return {ui:MP.ui,role:MP.role,connected:MP.connected,lost:MP.lost,reconn:MP.reconn,code:MP.code,rdy:MP.rdy,rRdy:MP.rRdy,cfg:MP.cfg,car:MP.car,rCar:MP.rCar,rtt:Math.round(mpRtt()),rttD:Math.round(MP.rttD),rttM:Math.round(MP.rttM),dOk:mpDOk(now),mOk:mpMOk(now),mUp:MP.mUp,mpa:MPA,gstate:state,myT:MP.myT,rT:MP.rT,rFin:MP.rFin,res:MP.res,libOk:!!window.Peer,mqOk:!!window.mqtt,resTitle:$('mpResT').textContent,resMe:$('mpResMe').textContent,resOp:$('mpResOp').textContent,resD:$('mpResD').textContent,resLog:$('mpResLog').textContent,ban:$('mpBan').classList.contains('hide')?'':$('mpBan').textContent,ghost:MP.ghost,dim:MP.dim,hist:MP.stat.hist.slice(),ct:MP.stat.ct,stat:JSON.parse(JSON.stringify(MP.stat)),net:$('mpNet').textContent,netL:$('mpNetL').textContent,pOpen:!!(MP.peer&&MP.peer.open),idle:Math.round(now-Math.max(MP.lastRxD,MP.lastRxM))};},
  host:function(code){MP.nightBak=night;audioInit();show('menu',false);mpLoadAll(function(r){if(!r.p&&!r.m){mpShowSite('lib');return;}mpHostStart(code||mpRandCode(),0);});},
  join:function(code){MP.nightBak=night;audioInit();show('menu',false);mpLoadAll(function(r){if(!r.p&&!r.m){mpShowSite('lib');return;}mpJoinStart(code);});},
  ready:function(on){mpSetReady(on===undefined?true:on);},forceStart:function(){if(MP.role==='host')mpHostGo();},
  setCar:function(i){MP.car=clamp(i|0,0,CARS.length-1);mpSend({t:'car',car:MP.car});mpLobbyRefresh();},cfg:function(tr,n){mpSetCfg(tr,n);},leave:function(){mpLeave();},again:function(){mpRematch();},
  killDirect:function(ms){var now=mpNow();MP.blockD=now+(ms||10000);var c=MP.conn;if(c){try{c.close();}catch(e){}try{if(c.peerConnection)c.peerConnection.close();}catch(e){}}},   // 測試：硬關直連並阻止重連
  killSignal:function(destroy){try{if(destroy)MP.peer.destroy();else MP.peer.disconnect();}catch(e){}},
  blackout:function(ms){MP.blackUntil=mpNow()+(ms||5000);},   // 測試：兩條路都不收不送（模擬整個網路斷掉）
  remote:function(){return {s:rv.s,d:rv.d,a:rv.a,v:rv.v,slip:rv.slip,fin:rv.fin,raw:MP.rS,rtt:MP.rttD||MP.rttM,ghost:MP.ghost};},
  enter:function(c){mpEnter(c);},invite:function(){return mpInvite();},hashCode:function(){return MP.hashCode;},kick:function(){mpKick();}};

