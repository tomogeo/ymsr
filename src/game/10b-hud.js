/* ---------- v13 HUD：名次／差距／計時、分段計時、局部雷達、全程路線圖、A 日系街機圓錶 ----------
   只讀 pl／rv／raceT 顯示，不改物理與音效；不用 Math.random。body.tch＝觸控版版面（和 #touch 同步）、body.hsimple＝簡易顯示 */
var HUD={tch:false,simple:false,dpr:1,rs:150,mw:180,mh:130,gr:112,gp:16,acc:1,mapKey:'',gauKey:'',radKey:'',
  secs:[],secI:0,rvT:{},spT:0,gear:1,rpm:.9,ndl:.9,txt:{}};
var HFONT='"PingFang TC","Noto Sans TC","Noto Sans CJK TC","Microsoft JhengHei",system-ui,sans-serif';
var rad=$('radar'),rg=rad.getContext('2d'),RS=150,gac=$('gauge'),gg=gac.getContext('2d');
function hudCv(on){show('radar',on);show('gauge',on);}
rad.addEventListener('pointerdown',function(e){e.stopPropagation();radToggle();});
function offC(w,h){var c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*HUD.dpr));c.height=Math.max(1,Math.round(h*HUD.dpr));var g=c.getContext('2d');g.setTransform(HUD.dpr,0,0,HUD.dpr,0,0);return c;}
function cvSize(c,g,w,h){c.width=Math.round(w*HUD.dpr);c.height=Math.round(h*HUD.dpr);c.style.width=w+'px';c.style.height=h+'px';g.setTransform(HUD.dpr,0,0,HUD.dpr,0,0);}
function hTxt(g,s,x,y,sz,col,al,wt,it){g.font=(it?'italic ':'')+(wt||900)+' '+sz+'px '+HFONT;g.textAlign=al||'left';g.textBaseline='alphabetic';
  if(g===rg||g===gg){g.fillStyle='rgba(0,0,0,.7)';g.fillText(s,x+1,y+1.2);g.fillStyle=col;g.fillText(s,x,y);return;}   // v13.2：每幀畫的字不用 shadowBlur
  g.fillStyle=col;g.shadowColor='rgba(0,0,0,.75)';g.shadowBlur=6;g.fillText(s,x,y);g.shadowBlur=0;}
function hRR(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function setT(id,v){if(HUD.txt[id]!==v){HUD.txt[id]=v;$(id).textContent=v;}}
function setCl(id,c,on){var k=id+'#'+c;if(HUD.txt[k]!==on){HUD.txt[k]=on;$(id).classList.toggle(c,on);}}
function fmtH(t){t=Math.max(0,t);var m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(2);}
// 版面：觸控裝置（或很矮的桌機視窗）用觸控版尺寸；resize 時由 sizeRadar() 呼叫
function hudMode(){var t=!!(isTouch||window.innerHeight<480),sm=save.hud==='simple',b=document.body;
  HUD.tch=t;HUD.simple=sm;b.classList.toggle('tch',t);b.classList.toggle('hsimple',sm);
  HUD.dpr=Math.min(window.devicePixelRatio||1,2);
  RS=HUD.rs=sm?(t?64:112):(t?84:150);RP=t?10:16;HUD.gr=sm?(t?40:80):(t?50:112);HUD.gp=t?10:16;
  cvSize(rad,rg,RS+2*RP,RS+2*RP);var gs=2*(HUD.gr+HUD.gp);cvSize(gac,gg,gs,gs);
  // 圓錶位置：桌機右下（圓心離右 26＋R、離下 22＋R）；觸控版右上、在暫停／全螢幕那一欄左邊（間隔 8）
  if(t){gac.style.right='calc('+(52-HUD.gp)+'px + var(--sar))';gac.style.top='calc('+(10-HUD.gp)+'px + var(--sat))';gac.style.bottom='auto';}
  else{gac.style.right='calc('+(26-HUD.gp)+'px + var(--sar))';gac.style.bottom='calc('+(22-HUD.gp)+'px + var(--sab))';gac.style.top='auto';}
  HUD.mapKey=HUD.gauKey=HUD.radKey='';HUD.gauLast=HUD.radLast=HUD.radLastK='';HUD.acc=1;}
function sizeRadar(){hudMode();}
// 每場開始重設（分段計時、檔位）
function hudReset(){HUD.secs=marks.filter(function(m){return m.s>0&&!m.np;});HUD.secI=0;HUD.rvT={};HUD.spT=0;$('split').classList.remove('on');
  HUD.gear=1;HUD.rpm=HUD.ndl=.9;HUD.acc=1;HUD.txt={};HUD.gauLast=HUD.radLast=HUD.radLastK='';}

/* ---- 分段計時：玩家經過地標跳出 3 秒 ---- */
function splitStep(dt){var S=HUD.secs,k,hit=-1;
  if(state==='race'){
    for(k=0;k<S.length;k++)if(HUD.rvT[k]===undefined&&rv.s>=S[k].s)HUD.rvT[k]=raceT;
    while(HUD.secI<S.length&&pl.s>=S[HUD.secI].s){hit=HUD.secI;HUD.secI++;}}
  if(hit>=0){var rvd=HUD.rvT[hit],bh=rvd!==undefined,d=bh?raceT-rvd:-(pl.s-rv.s)/Math.max(rv.v,5);   // 對手已先過：差＝玩家−對手（正＝落後）；還沒到：負＝領先
    $('spN').textContent=S[hit].name;$('spK').textContent='SECTOR '+(hit+1);$('spT').textContent=fmtH(raceT);
    var e=$('spD');e.textContent=(bh?'+':'−')+Math.abs(d).toFixed(2);e.classList.toggle('ld',!bh);
    $('split').classList.add('on');HUD.spT=3;}
  if(HUD.spT>0){HUD.spT-=dt;if(HUD.spT<=0)$('split').classList.remove('on');}}

/* ---- 左上名次／差距／計時＋每幀 DOM 更新 ---- */
function hudFrame(dt){var gap=pl.s-rv.s,ld=gap>=0;
  setT('posB',ld?'1':'2');setT('posI',ld?'ST':'ND');
  setT('gap',MPA?mpGapTxt(gap):(ld?'領先 ':'落後 ')+Math.abs(Math.round(gap))+' m');setCl('gap','ld',ld);
  var bv=ld?rv.v:pl.v,sec='';if(bv>3&&Math.abs(gap)>=.5)sec=(ld?'−':'+')+(Math.abs(gap)/bv).toFixed(2)+' 秒';
  setT('gapt',sec);setCl('gapt','ld',ld);setT('time',fmtH(raceT));
  splitStep(dt);gearStep(dt);}

/* ---- 轉速／檔位（只是顯示：用車速換算 5 檔） ---- */
var GEAR_R=[.30,.48,.66,.84,1.02];
function gearStep(dt){var vm=(pl.c&&pl.c.vmax)||60,v=Math.max(0,pl.v),g=HUD.gear,top=function(n){return vm*GEAR_R[n-1];},r;
  if(state==='countdown'){HUD.gear=1;r=.9;}
  else{while(g<5&&.9+v/top(g)*7.2>=8.1)g++;
    while(g>1&&v<top(g-1)*.85)g--;
    HUD.gear=g;r=.9+v/top(g)*7.2+(pl.drift?.5:0);r=clamp(r,.9,8.8);}
  HUD.rpm=r;HUD.ndl+=(r-HUD.ndl)*(1-Math.exp(-dt*12));}

/* ---- 雷達＋全程合一（v13b）：圓內＝局部雷達（車頭朝上、依車速 200→400 m 自動縮放）或全程圖（點一下切換，save.rmode 記住）；
   外環＝全程進度（黃＝已跑、白刻度＝地標、白點＝玩家、紅點＝對手）。canvas 邊長＝RS＋2×RP ---- */
var RP=16;
function radOuter(){return RS+2*RP;}
function radStatic(){var S=RS,R=S/2,O=radOuter(),C=O/2,bg=offC(O,O),fg=offC(O,O),g=bg.getContext('2d'),gr;
  g.beginPath();g.arc(C,C,R-1,0,6.2832);gr=g.createRadialGradient(C,C,0,C,C,R);gr.addColorStop(0,'rgba(20,28,44,.8)');gr.addColorStop(1,'rgba(4,8,16,.84)');g.fillStyle=gr;g.fill();
  g=fg.getContext('2d');g.beginPath();g.arc(C,C,R-1,0,6.2832);g.lineWidth=2;g.strokeStyle='rgba(255,255,255,.55)';g.stroke();
  HUD.radBg=bg;HUD.radFg=fg;HUD.radKey=S+'_'+HUD.dpr;}
// 全程圖（固定方向：screen x＝PZ、y＝−PX）縮進圓裡；每條賽道／尺寸預先畫好
function fullStatic(){var S=RS,R=S/2,O=radOuter(),C=O/2,k=HUD.tch,a=1e9,b=-1e9,c=1e9,d=-1e9,i,X,Y;
  for(i=0;i<N;i++){X=PZ[i];Y=-PX[i];if(X<a)a=X;if(X>b)b=X;if(Y<c)c=Y;if(Y>d)d=Y;}
  var span=Math.max(1,Math.hypot(b-a,d-c)),sc=(S*.74)/span,ox=C-(a+b)/2*sc,oy=C-(c+d)/2*sc+(k?3:5);
  var SX=new Float32Array(N),SY=new Float32Array(N);for(i=0;i<N;i++){SX[i]=ox+PZ[i]*sc;SY[i]=oy-PX[i]*sc;}
  var base=offC(O,O),g=base.getContext('2d');g.lineJoin=g.lineCap='round';
  g.beginPath();for(i=0;i<N;i++){if(i)g.lineTo(SX[i],SY[i]);else g.moveTo(SX[i],SY[i]);}g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=k?4.5:6;g.stroke();g.strokeStyle='#ffd400';g.lineWidth=k?2.2:3;g.stroke();
  var fs=k?8:11;g.font='800 '+fs+'px '+HFONT;
  marks.forEach(function(m){if(m.s<=0||m.np)return;var j=clamp(Math.round(m.s/DS),0,N-1),p=SX[j],q=SY[j];g.beginPath();g.arc(p,q,k?2:2.8,0,6.2832);g.fillStyle='#fff';g.fill();g.lineWidth=1;g.strokeStyle='#000';g.stroke();
    var tw=g.measureText(m.name).width,off=k?3:5,al='left',lx=p+off,ly=q+fs*.35;   // 文字放路線右邊；超出圓就改放左邊
    if(Math.hypot(lx+tw-C,ly-C)>R-3)lx=p-off-tw;
    var hw=Math.sqrt(Math.max(0,(R-3)*(R-3)-(ly-fs*.35-C)*(ly-fs*.35-C)));lx=clamp(lx,C-hw+2,Math.max(C-hw+2,C+hw-2-tw));
    hTxt(g,m.name,lx,ly,fs,'#fff',al,800);});
  g.fillStyle='#5fe07a';g.fillRect(SX[0]-3,SY[0]-3,6,6);var e=N-1;
  for(var u=0;u<2;u++)for(var v=0;v<2;v++){g.fillStyle=(u+v)%2?'#000':'#fff';g.fillRect(SX[e]-4+u*4,SY[e]-4+v*4,4,4);}
  HUD.fB=base;HUD.fSX=SX;HUD.fSY=SY;HUD.mapKey=CT.id+'_'+S+'_'+HUD.dpr;}
function radRing(g,C,R){var F=CT.FIN||1,rr=R+RP*.5,lw=HUD.tch?5:7,a0=-Math.PI/2,A=function(f){return a0+clamp(f,0,1)*6.2832;},k=HUD.tch;
  g.lineCap='butt';g.lineWidth=lw;g.beginPath();g.arc(C,C,rr,0,6.2832);g.strokeStyle='rgba(0,0,0,.55)';g.stroke();
  var pf=pl.s/F;if(pf>0){g.beginPath();g.arc(C,C,rr,a0,A(pf));g.strokeStyle='#ffd400';g.stroke();}
  g.lineWidth=2;g.strokeStyle='#fff';
  marks.forEach(function(m){if(m.s<=0||m.np)return;var t=A(m.s/F),r1=rr-lw*.75,r2=rr+lw*.75;g.beginPath();g.moveTo(C+Math.cos(t)*r1,C+Math.sin(t)*r1);g.lineTo(C+Math.cos(t)*r2,C+Math.sin(t)*r2);g.stroke();});
  var q=k?3:4;for(var u=0;u<2;u++)for(var v=0;v<2;v++){g.fillStyle=(u+v)%2?'#000':'#fff';g.fillRect(C-q+u*q,C-rr-q+v*q,q,q);}
  var dot=function(f,c){var t=A(f);g.beginPath();g.arc(C+Math.cos(t)*rr,C+Math.sin(t)*rr,k?3.6:5,0,6.2832);g.fillStyle=c;g.fill();g.lineWidth=1.5;g.strokeStyle='#000';g.stroke();};
  dot(pf,'#fff');}
function radToggle(){save.rmode=save.rmode==='full'?'loc':'full';persist();HUD.radLast=HUD.radLastK='';}
function drawRadar(px,pz,th,pi,rx,rz,pa){
  if(HUD.radKey!==RS+'_'+HUD.dpr)radStatic();
  // v13.2：數值沒變就不重畫（全程圖：兩台車的點＋進度％）；局部雷達在觸控裝置上限 30 次／秒
  var nowR=performance.now(),rk0=save.rmode+'|'+RS+'|'+CT.id+'|'+Math.round(clamp(pl.s/(CT.FIN||1),0,1)*400);
  if(save.rmode==='full'){rk0+='|'+pi+'|'+Math.round(rv.s/DS);if(rk0===HUD.radLast)return;}
  else{var mk=save.rmode+'|'+RS+'|'+CT.id;if(HUD.tch&&mk===HUD.radLastK&&nowR-(HUD.radT||0)<30)return;HUD.radLastK=mk;}
  HUD.radLast=rk0;HUD.radT=nowR;
  var g=rg,S=RS,R=S/2,O=radOuter(),C=O/2,k=HUD.tch,full=save.rmode==='full',i,x,y,dx,dz;
  // 依車速自動縮放：60 km/h 以下 200 m、140 km/h 以上 400 m，平滑變化
  var kmh=Math.max(0,pl.v)*3.6,tg=200+clamp((kmh-60)/80,0,1)*200;HUD.rng=HUD.rng?HUD.rng+(tg-HUD.rng)*.04:tg;
  var rng=HUD.rng,sc=(R-4)/rng,co=Math.cos(th),si=Math.sin(th),i0=0,i1=N-1,st=2;   // v13d：整條路線都畫（不再只畫車子前後一段），所以路不會「長出來」
  g.clearRect(0,0,O,O);g.drawImage(HUD.radBg,0,0,O,O);
  g.save();g.beginPath();g.arc(C,C,R-2,0,6.2832);g.clip();
  if(full){if(HUD.mapKey!==CT.id+'_'+S+'_'+HUD.dpr)fullStatic();
    var SX=HUD.fSX,SY=HUD.fSY,ri=clamp(Math.round(rv.s/DS),0,N-1);g.drawImage(HUD.fB,0,0,O,O);
        var fd=function(j,c){g.beginPath();g.arc(SX[j],SY[j],k?3.6:5,0,6.2832);g.fillStyle=c;g.fill();g.lineWidth=1.5;g.strokeStyle='#000';g.stroke();};fd(ri,'#ff3b30');fd(pi,'#fff');
    g.restore();g.drawImage(HUD.radFg,0,0,O,O);hTxt(g,'全程',C,C+R-(k?6:9),k?8:10,'rgba(255,255,255,.7)','center',800);}
  else{
    g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=1;g.beginPath();g.arc(C,C,R*.5,0,6.2832);g.stroke();g.beginPath();g.moveTo(C,C-R);g.lineTo(C,C+R);g.moveTo(C-R,C);g.lineTo(C+R,C);g.stroke();
    g.lineJoin='round';g.lineCap='round';g.beginPath();
    var lim=(rng*1.25+30)*(rng*1.25+30),pen2=false;   // 只畫圓框附近（用直線距離篩，不是用里程，所以不會「長出來」）
    for(i=i0;i<=i1;i+=st){dx=PX[i]-px;dz=PZ[i]-pz;if(dx*dx+dz*dz>lim){pen2=false;continue;}x=C+(-dx*si+dz*co)*sc;y=C-(dx*co+dz*si)*sc;if(pen2)g.lineTo(x,y);else{g.moveTo(x,y);pen2=true;}}
    g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=S*.095;g.stroke();
    g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=S*.075;g.stroke();
    g.strokeStyle='rgba(235,240,248,.95)';g.lineWidth=S*.03;g.stroke();
    g.strokeStyle='#ff9524';g.lineWidth=S*.035;g.beginPath();var pen=false;
    for(i=i0;i<=i1;i++){dx=PX[i]-px;dz=PZ[i]-pz;if(HARD[i]&&dx*dx+dz*dz<=lim){x=C+(-dx*si+dz*co)*sc;y=C-(dx*co+dz*si)*sc;if(pen)g.lineTo(x,y);else{g.moveTo(x,y);pen=true;}}else pen=false;}
    g.stroke();
    var lfs=k?8:11;marks.forEach(function(m){if(m.np)return;var j=clamp(Math.round(m.s/DS),0,N-1),ex=PX[j]-px,ez=PZ[j]-pz,mx=C+(-ex*si+ez*co)*sc,my=C-(ex*co+ez*si)*sc;
      if(Math.hypot(mx-C,my-C)>R+40)return;g.beginPath();g.arc(mx,my,k?2.4:3.2,0,6.2832);g.fillStyle='#fff';g.fill();g.lineWidth=1;g.strokeStyle='#000';g.stroke();
      g.font='800 '+lfs+'px '+HFONT;var tw=g.measureText(m.name).width,rt=mx>C;hTxt(g,m.name,mx+(rt?-1:1)*(k?4:6),my+lfs*.35,lfs,'#fff',rt?'right':'left',800);});
    dx=rx-px;dz=rz-pz;x=(-dx*si+dz*co)*sc;y=-(dx*co+dz*si)*sc;var dd=Math.sqrt(x*x+y*y);
    if(dd<R-7){g.beginPath();g.arc(C+x,C+y,S*.035,0,6.2832);g.fillStyle='#ff3b30';g.fill();g.lineWidth=1.5;g.strokeStyle='#000';g.stroke();
      var lt=Math.round(Math.abs(pl.s-rv.s))+'m',fs=k?9:11,rt=x>R*.3;hTxt(g,lt,C+x+(rt?-1:1)*S*.05,C+y+4,fs,'#ff8a80',rt?'right':'left',900);}
    else{var ux=x/dd,uy=y/dd;g.save();g.translate(C+ux*(R-8),C+uy*(R-8));g.rotate(Math.atan2(uy,ux)+Math.PI/2);g.fillStyle='#ff3b30';g.beginPath();g.moveTo(0,-6);g.lineTo(4.5,4);g.lineTo(-4.5,4);g.closePath();g.fill();g.restore();}
    var kk=S/150;g.save();g.translate(C,C);g.rotate(pa);g.fillStyle='#ffe14a';g.strokeStyle='#000';g.lineWidth=1.3;g.beginPath();g.moveTo(0,-8*kk);g.lineTo(6*kk,6*kk);g.lineTo(0,3*kk);g.lineTo(-6*kk,6*kk);g.closePath();g.fill();g.stroke();g.restore();
    g.restore();g.drawImage(HUD.radFg,0,0,O,O);
    hTxt(g,Math.round(rng/50)*50+'m',C,C+R-(k?5:7),k?7:9,'rgba(255,255,255,.5)','center',700);}
  hTxt(g,Math.round(clamp(pl.s/(CT.FIN||1),0,1)*100)+'%',C,C-R+(k?13:17),k?8:11,'#ffd400','center',900);
  radRing(g,C,R);}

/* ---- A 日系街機圓錶（外圈黃弧＝甩尾量表）；錶面快取到離屏 canvas ---- */
var GA0=Math.PI*.75,GA1=Math.PI*2.25,GMX=9;function gAng(v){return GA0+(GA1-GA0)*v/GMX;}
function gauStatic(){var R=HUD.gr,P=HUD.gp,S=2*(R+P),cx=S/2,cy=S/2,k=HUD.tch,sm=R<60,c=offC(S,S),g=c.getContext('2d'),gr;
  g.beginPath();g.arc(cx,cy,R,0,6.2832);gr=g.createRadialGradient(cx,cy-R*.3,R*.1,cx,cy,R);gr.addColorStop(0,'rgba(30,34,46,.9)');gr.addColorStop(1,'rgba(6,8,14,.9)');g.fillStyle=gr;g.fill();
  g.lineWidth=sm?2:3;g.strokeStyle='rgba(200,210,225,.65)';g.stroke();
  g.beginPath();g.arc(cx,cy,R+(sm?4:6),GA0,GA1);g.lineWidth=sm?4:6;g.strokeStyle='rgba(255,255,255,.12)';g.stroke();
  g.beginPath();g.arc(cx,cy,R*.86,gAng(7.5),GA1);g.lineWidth=R*.1;g.strokeStyle='#e0202c';g.stroke();
  for(var v=0;v<=GMX*2;v++){var t=gAng(v/2),big=v%2===0,r1=R*.92,r2=R*(big?.76:.84);g.beginPath();g.moveTo(cx+Math.cos(t)*r1,cy+Math.sin(t)*r1);g.lineTo(cx+Math.cos(t)*r2,cy+Math.sin(t)*r2);
    g.lineWidth=big?(sm?2:3):1.2;g.strokeStyle=v/2>=7.5?'#ff5a5a':'#fff';g.stroke();
    if(big&&(!k||v%4===0))hTxt(g,String(v/2),cx+Math.cos(t)*R*.63,cy+Math.sin(t)*R*.63+R*.045,Math.max(7,R*(k?.18:.134)),v/2>=7.5?'#ff5a5a':'#fff','center',900,true);}
  hTxt(g,'x1000r/min',cx,cy-R*.3,Math.max(6,R*(k?.12:.08)),'rgba(255,255,255,.5)','center',700);
  var gb=R*.3;hRR(g,cx-gb/2,cy+R*.18,gb,gb*1.05,4);g.fillStyle='rgba(0,0,0,.7)';g.fill();g.strokeStyle='#ffd400';g.lineWidth=1.5;g.stroke();
  hTxt(g,'DRIFT',cx+Math.cos(GA0)*(R+14)-(k?6:4),cy+Math.sin(GA0)*(R+14)+(k?8:12),k?7:10,'#ffd400','center',900,true);
  HUD.gauC=c;HUD.gauKey=R+'_'+P+'_'+k+'_'+HUD.dpr;}
function drawGauge(){var R=HUD.gr,P=HUD.gp,S=2*(R+P),cx=S/2,cy=S/2,k=HUD.tch,sm=R<60,g=gg;
  if(HUD.gauKey!==R+'_'+P+'_'+k+'_'+HUD.dpr)gauStatic();
  // 甩尾量表（數值與顏色沿用 v12 的 #dr）
  var dv=pl.drift?clamp(pl.charge/2,0,1):(pl.boost>0?clamp(pl.boost/1.7,0,1):0),col=pl.boost>0?'#ffd400':(pl.charge>.45?'#6fd3ff':'#9aa');
  var gk=HUD.gauKey+'|'+Math.round(Math.max(0,pl.v)*3.6)+'|'+HUD.gear+'|'+Math.round(clamp(HUD.ndl,0,GMX)*60)+'|'+Math.round(dv*120)+'|'+col;   // v13.2：沒變就不重畫
  if(gk===HUD.gauLast)return;HUD.gauLast=gk;
  g.clearRect(0,0,S,S);g.drawImage(HUD.gauC,0,0,S,S);
  if(dv>.002){var ae=GA0+(GA1-GA0)*dv;g.beginPath();g.arc(cx,cy,R+(sm?4:6),GA0,ae);g.strokeStyle=col;g.globalAlpha=.3;g.lineWidth=(sm?4:6)+6;g.stroke();g.globalAlpha=1;g.lineWidth=sm?4:6;g.stroke();}
  var gb=R*.3;hTxt(g,String(HUD.gear),cx,cy+R*.18+gb*.86,gb*.9,'#ffd400','center',900,true);
  var big=R>=80,kmh=String(Math.round(Math.max(0,pl.v)*3.6));
  hTxt(g,kmh,cx+R*.08,cy+R*.82,R*(big?.357:.4),'#fff','center',900,true);if(!k)hTxt(g,'km/h',cx+R*.62,cy+R*.82,R*.098,'rgba(255,255,255,.7)','left',800,true);
  var t=gAng(clamp(HUD.ndl,0,GMX));g.save();g.translate(cx,cy);g.rotate(t);g.beginPath();g.moveTo(-R*.14,-5);g.lineTo(R*.9,0);g.lineTo(-R*.14,5);g.closePath();g.fillStyle='rgba(255,0,0,.28)';g.fill();   // v13.2：指針光暈改成半透明寬指針（不用 shadowBlur）
  g.beginPath();g.moveTo(-R*.12,-2.5);g.lineTo(R*.88,0);g.lineTo(-R*.12,2.5);g.closePath();g.fillStyle='#ff3030';g.fill();
  g.rotate(-t);g.beginPath();g.arc(0,0,R*.08,0,6.2832);g.fillStyle='#222';g.fill();g.strokeStyle='#888';g.lineWidth=1.5;g.stroke();g.restore();}
// 每幀：圓錶每幀畫；全程圖約 10 Hz
function hudDraw(dt){drawGauge();}
