/* ================= v6：背景示範運鏡（電腦自動駕駛，和比賽完全分開） ================= */
var quiet=false;
var A={pl:null,rv:null,key:{l:0,r:0,g:0,b:0,d:0},vp:null,vpi:-1,car:null,rcar:null,ci:-1,ri:-1,q:'',bc:0,
  mode:'title',tT:0,pT:0,shot:'A',shotT:0,shotLen:7,n:0,hist:[],noFade:true,cut:true,rf:0,ay:0,sideB:1,dPos:new THREE.Vector3(),PP:{},PR:{}};
var SH_ALL=['A','B','C','D'],SH_LOW=['A','C'];
var aP=new THREE.Vector3(),aL=new THREE.Vector3(),aT=new THREE.Vector3(),aLk=new THREE.Vector3(),aP0=new THREE.Vector3(),aL0=new THREE.Vector3(),aO3={},IPa={},IRa={},fadeV=-1,aOff=0;
function aNewPl(s,c){return {s:s,d:2.2,v:18,a:0,steer:0,drift:false,dir:0,charge:0,thr:.8,bt:0,brk:0,da:DA0,dbs:0,vrec:0,boost:0,slip:0,c:c,fin:false,db:0,dist:0,scrape:0,wa:0,ax:0,ay:0,sus:newSus()};}
function attractReset(s0){var r=rivalObj(selRiv);A.pl=aNewPl(s0,CARS[selCar]);A.rv={s:s0+9,d:-2.2,v:18,c:r,fin:false,dv:0,dist:0,sus:newSus()};
  A.vp=profile(r.grip,r.vmax);A.vpi=selRiv;A.bc=0;for(var k in A.key)A.key[k]=0;aSnap();A.cut=true;}
function aSnap(){var i,k;for(i=0;i<PKEYS.length;i++){k=PKEYS[i];A.PP[k]=A.pl[k]||0;}for(i=0;i<RKEYS.length;i++){k=RKEYS[i];A.PR[k]=A.rv[k]||0;}
  for(i=0;i<3;i++){k=SKEYS[i];A.PP['u'+k]=A.pl.sus[k];A.PR['u'+k]=A.rv.sus[k];}}
function aInterp(a){var i,k,b=1-a;for(i=0;i<PKEYS.length;i++){k=PKEYS[i];IPa[k]=A.PP[k]*b+(A.pl[k]||0)*a;}for(i=0;i<RKEYS.length;i++){k=RKEYS[i];IRa[k]=A.PR[k]*b+(A.rv[k]||0)*a;}
  for(i=0;i<3;i++){k=SKEYS[i];IPa[k]=A.PP['u'+k]*b+A.pl.sus[k]*a;IRa[k]=A.PR['u'+k]*b+A.rv.sus[k]*a;}}
// 示範機器人：方向沿路中心偏內側；看前方 70 公尺的過彎速度決定要不要煞車；油門交給智慧油門
function demoDrive(p,k){var c=p.c,i0=Math.floor(p.s/DS),cl=0,j;
  for(j=2;j<10;j++)cl+=T[Math.min(N-1,i0+j)];cl/=8;
  var dW=HWA?2.5*wallAt(p.s)/WALL:2.5,dT=clamp(-cl*60,-dW,dW),aDes=clamp((dT-p.d)*.12,-.25,.25),wmax=Math.min(1.7,c.grip/Math.max(p.v,7)),sDes=(p.v*cl+(aDes-p.a)*4)/wmax;
  k.l=k.r=0;if(sDes>p.steer+.08)k.r=1;else if(sDes<p.steer-.08)k.l=1;
  var vr=99;for(j=1;j<=35;j++){var q=i0+j;if(q>=N)break;var cv=Math.abs(T[q]);if(cv<1e-4)continue;var v2=Math.sqrt(c.grip*1.3/cv+2*16*j*DS);if(v2<vr)vr=v2;}
  k.b=p.v>vr+.5?1:0;k.d=0;k.g=0;}
// 一個物理步：暫時把比賽用的變數換成示範用的，跑完立刻換回來（不計時、不判勝負、不存檔、沒有音效）
function attractStep(dt){
  if(!A.pl)attractReset(14);
  if(A.vpi!==selRiv){var r=rivalObj(selRiv);A.rv.c=r;A.vp=profile(r.grip,r.vmax);A.vpi=selRiv;}
  A.pl.c=CARS[selCar];aSnap();
  var sp=pl,sr=rv,sk=key,svp=vp,ssh=shake,sbc=bumpCd,sau=save.auto,sst=save.steerSens;
  pl=A.pl;rv=A.rv;key=A.key;vp=A.vp;bumpCd=A.bc;save.auto=true;save.steerSens='mid';quiet=true;
  try{demoDrive(pl,key);var rv0=rv.v,rdv0=rv.dv;updPlayer(dt);updRival(dt);collide(dt);visStep(dt,rv0,rdv0);A.bc=bumpCd;}
  finally{pl=sp;rv=sr;key=sk;vp=svp;shake=ssh;bumpCd=sbc;save.auto=sau;save.steerSens=sst;quiet=false;}
  var gp=A.rv.s-A.pl.s;if(gp>26)A.rv.s=A.pl.s+26;else if(gp<-26)A.rv.s=A.pl.s-26;   // 兩台車保持同框
  var nearEnd=A.pl.s>FIN-60;
  if(A.mode!=='shots'){A.tT+=dt;
    if(A.mode==='push'){A.pT+=dt;if(A.pT>=.6)titleDone();}
    if(nearEnd&&!A.rf)A.rf=.4;
    if(A.rf){var r0=A.rf;A.rf=Math.max(0,A.rf-dt);if(r0>.2&&A.rf<=.2){attractReset(14);A.tT=4;}}}
  else{A.shotT+=dt;if(nearEnd&&A.shotT<A.shotLen-.2)A.shotT=A.shotLen-.2;if(A.shotT>=A.shotLen)nextShot(nearEnd);}}
function shotList(){return save.quality==='low'?SH_LOW:SH_ALL;}
function nextShot(reset){if(reset)attractReset(14);
  var L2=shotList(),ix=SH_ALL.indexOf(A.shot),nx=L2[0];
  for(var j=1;j<=4;j++){var c=SH_ALL[(ix+j)%4];if(L2.indexOf(c)>=0){nx=c;break;}}
  startShot(nx);}
function gyS(s,lat){var f=clamp(s/DS,0,N-1.001),i=f|0;f-=i;return groundY(i,lat)*(1-f)+groundY(i+1,lat)*f;}
function startShot(s){A.shot=s;A.shotT=0;A.shotLen=6+2*hash(++A.n*1.37);A.hist.push(s);if(A.hist.length>60)A.hist.shift();A.cut=true;A.noFade=false;
  var p=A.pl,i=clamp(Math.round(p.s/DS),0,N-1),i2=Math.min(N-1,i+10);
  if(s==='B')A.sideB=groundY(i2,7.8)<groundY(i2,-7.8)?1:-1;   // 側拍：選地勢低的一邊，不會鑽進山壁
  if(s==='D'){var v=Math.max(p.v,15),s0=p.s+Math.max(30,v*1.6),s1=p.s+Math.min(260,Math.max(60,v*4.2)),best=0,bs=s0;
    for(var q=s0;q<s1&&q<FIN;q+=DS){var cv=Math.abs(samp(T,q));if(cv>best){best=cv;bs=q;}}
    var ib=clamp(Math.round(bs/DS),0,N-1),sg=best>.004?(T[ib]>0?-1:1):(groundY(ib,9)<groundY(ib,-9)?1:-1),lat=sg*11;   // 彎道外側
    P(ib,lat,0,aO3);A.dPos.set(aO3.x,Math.max(PY[ib]+2.4,groundY(ib,lat)+1.8),aO3.z);}
  updShotDots();}
function updShotDots(){var h='';shotList().forEach(function(s){h+='<i class="'+(s===A.shot?'on':'')+'"></i>';});$('mShots').innerHTML=h;}
function qualityChanged(){if(save.quality==='low'&&A.mode==='shots'&&SH_LOW.indexOf(A.shot)<0)nextShot(false);else updShotDots();}
function dropCar(g,par){(par||scene).remove(g);g.traverse(function(o){if(o.material)o.material.dispose();if(o.geometry&&o.geometry.type==='PlaneGeometry')o.geometry.dispose();});}
function attractCars(){var qc=A.q!==save.quality;
  if(qc||A.ci!==selCar||!A.car){if(A.car)dropCar(A.car);A.car=makeCar(CARS[selCar]);A.ci=selCar;}
  var rk=rivCar(selRiv);if(qc||A.ri!==rk||!A.rcar){if(A.rcar)dropCar(A.rcar);A.rcar=makeCar(CARS[rk]);A.ri=rk;}
  A.q=save.quality;}
function setFade(v){v=Math.round(v*100)/100;if(v!==fadeV){fadeV=v;$('fade').style.opacity=v;}}
function renderAttract(dt){
  attractCars();aInterp(alphaT);var Pp=IPa,Q=IRa;
  wpos(Pp.s,Pp.d,o1);var yaw=o1.th+Pp.a+Pp.slip;place(A.car,o1,yaw,-Math.atan(slopeAt(Pp.s)),0);carPose(A.car,Pp,Pp.dist,Pp.wa);
  var brk=!!A.key.b;A.car.userData.tail.color.setRGB(brk?7:A.car.userData.tk,brk?.6:A.car.userData.tk*.02,brk?.45:A.car.userData.tk*.018);
  wpos(Q.s,Q.d,o2);place(A.rcar,o2,o2.th+clamp(Q.dv*.03,-.3,.3)+Q.slip,-Math.atan(slopeAt(Q.s)),0);carPose(A.rcar,Q,Q.dist,rivWA(Q));rivFx(A.rv,o2,dt,false);
  A.car.visible=A.rcar.visible=true;
  var kf=function(k){return 1-Math.exp(-k*dt);},cut=A.cut;A.cut=false;
  var ty=o1.th+Pp.a*.55;if(cut&&A.mode!=='push')A.ay=ty;else A.ay+=(ty-A.ay)*kf(4);
  var cy=Math.cos(A.ay),sy=Math.sin(A.ay),fov=58,kp=0,kl=0;
  function shotA(){aT.set(o1.x-cy*6,o1.y+1.25,o1.z-sy*6);aLk.set(o1.x+cy*8,o1.y+.7,o1.z+sy*8);fov=58;}
  if(A.mode==='title'||A.mode==='push'){
    var u=clamp((A.tT-.05)/3.4,0,1);u=1-Math.pow(1-u,3);
    var bk=46-24*u,up=78-67*u,sd=18-10*u+Math.sin(A.tT*.22)*2.5*u,la=70-60*u;
    aT.set(o1.x-cy*bk-sy*sd,o1.y+up,o1.z-sy*bk+cy*sd);aLk.set(o1.x+cy*la,o1.y+.5-12*(1-u),o1.z+sy*la);fov=55;
    if(A.mode==='push'){var e=clamp(A.pT/.6,0,1);e=e<.5?2*e*e:1-Math.pow(-2*e+2,2)/2;var f0=55;shotA();
      aT.lerpVectors(aP0,aT,e);aLk.lerpVectors(aL0,aLk,e);fov=f0+(58-f0)*e;}
  }else if(A.shot==='A'){shotA();}
  else if(A.shot==='B'){var uu=A.shotT/A.shotLen,cs=Pp.s+5-9*uu,lat=A.sideB*(HWA?hwAt(cs)+3.6:8.6);wpos(cs,lat,aO3);
    aT.set(aO3.x,Math.max(aO3.y+2.4,gyS(cs,lat)+1.6),aO3.z);aLk.set(o1.x,o1.y+.5,o1.z);fov=50;}
  else if(A.shot==='C'){aT.set(o1.x-cy*26-sy*12,o1.y+34,o1.z-sy*26+cy*12);aLk.set(o1.x+cy*16,o1.y,o1.z+sy*16);fov=55;kp=2.2;kl=3;}
  else{aT.copy(A.dPos);aLk.set(o1.x,o1.y+.8,o1.z);var dd=aT.distanceTo(aLk);fov=clamp(2*Math.atan(7/Math.max(1,dd))*180/Math.PI,16,58);kl=7;}
  if(cut||!kp)aP.copy(aT);else aP.lerp(aT,kf(kp));
  if(cut||!kl)aL.copy(aLk);else aL.lerp(aLk,kf(kl));
  if(cam.aspect<1)fov+=14;
  var w=window.innerWidth,h=window.innerHeight,ot=(state==='menu'&&page==='main'&&w/h>1.25)?-w*.12:0;aOff+=(ot-aOff)*kf(3);if(cut)aOff=ot;
  if(Math.abs(aOff)>.5)cam.setViewOffset(w,h,aOff,0,w,h);else if(cam.view&&cam.view.enabled)cam.clearViewOffset();
  cam.position.copy(aP);cam.lookAt(aL);cam.fov=fov;cam.updateProjectionMatrix();
  var hx=Math.cos(yaw),hz=Math.sin(yaw);spot.position.set(o1.x+hx*1.5,o1.y+1.3,o1.z+hz*1.5);spotT.position.set(o1.x+hx*30,o1.y-3,o1.z+hz*30);
  followSun(o1.x+Math.cos(o1.th)*25,o1.y,o1.z+Math.sin(o1.th)*25);
  var fa=0;if(A.mode==='shots'){var t=A.shotT,l=A.shotLen;if(t<.2&&!A.noFade)fa=1-t/.2;if(l-t<.2)fa=Math.max(fa,1-(l-t)/.2);}
  if(A.rf)fa=Math.max(fa,1-Math.abs(A.rf-.2)/.2);
  setFade(clamp(fa,0,1));}

/* ---------- v6：片頭 ---------- */
function roar(){if(!AC)return;var t=AC.currentTime,o=AC.createOscillator(),o2=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain(),g2=AC.createGain();
  o.type='sawtooth';o2.type='square';o.frequency.setValueAtTime(48,t);o.frequency.exponentialRampToValueAtTime(230,t+.38);o.frequency.exponentialRampToValueAtTime(110,t+1.2);
  o2.frequency.setValueAtTime(24,t);o2.frequency.exponentialRampToValueAtTime(115,t+.38);o2.frequency.exponentialRampToValueAtTime(55,t+1.2);g2.gain.value=.5;
  f.type='lowpass';f.Q.value=4;f.frequency.setValueAtTime(300,t);f.frequency.linearRampToValueAtTime(2400,t+.32);f.frequency.exponentialRampToValueAtTime(420,t+1.3);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.42,t+.05);g.gain.setValueAtTime(.42,t+.45);g.gain.exponentialRampToValueAtTime(.001,t+1.4);
  o.connect(f);o2.connect(g2);g2.connect(f);f.connect(g);g.connect(sfxG);o.start(t);o2.start(t);o.stop(t+1.5);o2.stop(t+1.5);noise(t,.5,.22,500,sfxG);}
function titleTap(){if(state!=='title'||A.mode!=='title')return;audioInit();roar();step=0;
  A.mode='push';A.pT=0;aP0.copy(aP);aL0.copy(aL);$('title').classList.add('out');}
function titleDone(){if(A.mode!=='push')return;A.mode='shots';$('title').classList.add('hide');startShot('A');A.cut=false;A.noFade=true;A.hist=['A'];
  if(state==='title'){state='menu';openPage('main');mpAfterTitle();}}

