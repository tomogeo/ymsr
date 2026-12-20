/* ---------- 聲音 ---------- */
var AC=null,sfxG,eng1,eng2,engG,engF,noiseBuf,step=0,curTrk=null,sndL=0,sndLog=[];
function audioInit(){if(AC){if(AC.state==='suspended')AC.resume();return;}
  try{var Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;AC=new Ctx();}catch(e){AC=null;return;}
  try{SND.init(AC,AC.destination);}catch(e){AC=null;return;}
  SND.setMusicVol(save.musVol);SND.setSfxVol(save.sfxVol);sfxG=SND.sfxIn();SND.start();
  noiseBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);var d=noiseBuf.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  engF=AC.createBiquadFilter();engF.type='lowpass';engF.frequency.value=900;engG=AC.createGain();engG.gain.value=0;engF.connect(engG);engG.connect(sfxG);
  eng1=AC.createOscillator();eng1.type='sawtooth';eng2=AC.createOscillator();eng2.type='square';eng1.connect(engF);var g2=AC.createGain();g2.gain.value=.4;eng2.connect(g2);g2.connect(engF);eng1.start();eng2.start();
  musFor();}
// v7：依遊戲狀態選曲（片頭／選單＝片頭曲；倒數／比賽／暫停＝該關曲目；結束＝短曲後安靜）
function musFor(){if(!AC)return;var id=(state==='countdown'||state==='race'||state==='paused')?(MPA?mpMus:selRiv):(state==='done'?null:'title');
  // v12b-3：關卡 6–8（巴拉卡公路）用自己的曲子〈巴拉卡・霧中〉（TRK[6..8]）
  // v15：關卡 9–11（第四章陽投公路）用〈北投・夜行〉TRK[9..11]（里程分段 zones [0,2700,6900]＝竹子湖→風尾後／硫磺谷前／最後段看得到燈海）
  // v17c：關卡 12–14（第五章 qj）用〈擎天・櫻風〉TRK[12..14]（zones [0,3300,1e9]）、15–17（第六章 zs）用 TRK[15..17]（zones [0,4700,1e9]，從 B 段開始、至善路後進 C）
  if(save.musVol==='0')id=null;if(id!==curTrk||SND.current()!==id){curTrk=id;SND.playTrack(id);}}
function sndQuiet(){if(engG)engG.gain.value=0;ENG.stop();if(AC){SND.update(0,{v:0});SND.rivalSkid(0,0,.9);}}
function tone(f,t,dur,type,vol,dest,slide){if(!AC)return;var o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(dest);o.start(t);o.stop(t+dur+.02);}
function noise(t,dur,vol,hp,dest){if(!AC)return;var s=AC.createBufferSource();s.buffer=noiseBuf;var f=AC.createBiquadFilter();f.type='highpass';f.frequency.value=hp;var g=AC.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(dest);s.start(t,Math.random()*.5,dur+.02);}
function mf(n){return 440*Math.pow(2,(n-69)/12);}
var MUSL={'0':1,lo:1,mid:1,hi:1},SFXL={lo:1,mid:1,hi:1};
function setMusVol(v){if(!MUSL[v])return;save.musVol=v;save.music=v!=='0';persist();if(AC){SND.setMusicVol(v);musFor();}labels();}
function setSfxVol(v){if(!SFXL[v])return;save.sfxVol=v;persist();if(AC)SND.setSfxVol(v);labels();}
function setMusic(on){setMusVol(on?(save.musVol&&save.musVol!=='0'?save.musVol:'mid'):'0');}   // 舊介面保留
function beep(f,d){if(AC&&!quiet)tone(f,AC.currentTime,d||.15,'square',.25,sfxG);}
function crash(v){if(AC&&!quiet)noise(AC.currentTime,.25,Math.min(.7,v),300,sfxG);}

/* ---------- 輸入 ---------- */
var key={l:0,r:0,g:0,b:0,d:0};
var KM={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'g',KeyW:'g',ArrowDown:'b',KeyS:'b',Space:'d',ShiftLeft:'d',ShiftRight:'d'};
window.addEventListener('keydown',function(e){if(KM[e.code]){key[KM[e.code]]=1;e.preventDefault();}if((e.code==='KeyP'||e.code==='Escape')&&(state==='race'||state==='paused'))togglePause();if(e.code==='KeyM'&&typeof radToggle==='function'&&(state==='race'||state==='countdown'))radToggle();});
window.addEventListener('keyup',function(e){if(KM[e.code])key[KM[e.code]]=0;});
// v13.2：切到別的視窗／App 時放開所有按鍵（以前 keyup 收不到，回來方向鍵會卡住）
function keyReset(){for(var k in key)key[k]=0;['bL','bR','bD','bB','bG'].forEach(function(id){var e=$(id);if(e)e.classList.remove('dn');});}
window.addEventListener('blur',keyReset);
// v13.2：iPhone 從背景回來聲音會停住（AudioContext 變 suspended／interrupted）→ 回前景、或下一次點畫面時喚醒
function audioWake(){if(AC&&AC.state!=='running'){try{AC.resume();}catch(e){}}}
document.addEventListener('visibilitychange',function(){if(document.hidden)keyReset();else audioWake();});
window.addEventListener('pageshow',audioWake);window.addEventListener('focus',audioWake);
['pointerdown','touchend','keydown'].forEach(function(ev){document.addEventListener(ev,audioWake,true);});
[['bL','l'],['bR','r'],['bD','d'],['bB','b'],['bG','g']].forEach(function(p){var el=$(p[0]);
  function dn(e){e.preventDefault();key[p[1]]=1;el.classList.add('dn');try{el.setPointerCapture(e.pointerId);}catch(x){}}
  function up(e){e.preventDefault();key[p[1]]=0;el.classList.remove('dn');}
  el.addEventListener('pointerdown',dn);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('lostpointercapture',up);});
var isTouch=(window.matchMedia&&matchMedia('(pointer:coarse)').matches)||('ontouchstart' in window);
document.addEventListener('contextmenu',function(e){e.preventDefault();});
var rotSkip=false;function checkRot(){$('rot').classList.toggle('hide',!(isTouch&&!rotSkip&&window.innerHeight>window.innerWidth));}
$('rotOk').onclick=function(){rotSkip=true;checkRot();};

