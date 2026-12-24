/* v16 後照鏡＋對手施壓（閃遠光燈、後方接近提示）
   後照鏡：第二台相機放在車尾往後看，先畫進低解析度貼圖，再左右翻轉貼到畫面上方中間（#mirF 的位置）。
   不重算陰影（沿用主畫面那張陰影圖）、不跑後製。設定「後照鏡」：開／關；沒設定過時，低畫質預設關。
   只在比賽畫面（countdown／race／paused／done）畫；選單、車庫不畫。 */
var MIR={cam:new THREE.PerspectiveCamera(24,4,.3,6000),rt:null,enc:-1,blit:null,bcam:new THREE.OrthographicCamera(-1,1,1,-1,0,1),rect:null,f:0,on:false,
  fl:{t:0,cd:0,on:0},warn:{t:0,cd:0,show:false}};
(function(){var g=new THREE.PlaneGeometry(2,2),uv=g.attributes.uv;for(var i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));   // 左右翻轉＝鏡像
  var m=new THREE.MeshBasicMaterial({toneMapped:false,depthTest:false,depthWrite:false});MIR.blit=new THREE.Scene();MIR.bq=new THREE.Mesh(g,m);MIR.blit.add(MIR.bq);})();
function mirOn(){return save.mirror==='1'||(save.mirror!=='0'&&save.quality!=='low');}
function mirLayout(){var e=$('mirF');if(!e)return;var on=mirOn()&&!!pCar&&state!=='menu'&&state!=='title'&&state!=='garage';
  e.classList.toggle('hide',!on);document.body.classList.toggle('mir',on);MIR.on=on;
  if(!on){MIR.rect=null;return;}
  var r=e.getBoundingClientRect();if(r.width<10){MIR.dirty=1;MIR.rect=null;return;}MIR.rect={x:r.left+2,y:window.innerHeight-r.bottom+2,w:Math.max(8,r.width-4),h:Math.max(4,r.height-4)};
  document.body.style.setProperty('--mirB',Math.round(r.bottom)+'px');}
// 主畫面畫完之後呼叫：畫鏡子（render target 要跟主畫面同一種輸出編碼，材質才不會再編譯一次）
function mirDraw(){if(MIR.dirty){MIR.dirty=0;mirLayout();}if(!MIR.on||!MIR.rect||!pCar)return;var R=MIR.rect;
  if(isTouch&&(MIR.f++&(drfNow()?3:1))&&MIR.rt)return blitMir(R);   // v18.4 甩尾中改每四格   // 手機每兩格更新一次畫面（貼圖每格都貼）
  var pr=Math.min(PR,isTouch?1.1:1.5),w=Math.max(16,Math.round(R.w*pr)),h=Math.max(8,Math.round(R.h*pr)),enc=useFx&&composer?THREE.LinearEncoding:renderer.outputEncoding;
  if(!MIR.rt||MIR.rt.width!==w||MIR.rt.height!==h||MIR.enc!==enc){if(MIR.rt)MIR.rt.dispose();MIR.rt=new THREE.WebGLRenderTarget(w,h,{format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,encoding:enc});MIR.enc=enc;MIR.bq.material.map=MIR.rt.texture;MIR.bq.material.needsUpdate=true;}
  // 相機：車尾、略高，往後看；跟主相機一樣有甩尾時的車身角度
  var P=IP,yaw=o1.th+P.a+P.slip,L=TYPES[pl.c.type|0].Ln/2+.15,hx=Math.cos(yaw),hz=Math.sin(yaw),c=MIR.cam;
  c.position.set(o1.x-hx*L,o1.y+1.15,o1.z-hz*L);c.lookAt(o1.x-hx*(L+30),o1.y+.6,o1.z-hz*(L+30));
  c.aspect=R.w/R.h;c.far=cam.far;c.updateProjectionMatrix();c.updateMatrixWorld();
  var au=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;
  v18Mir(true,c.position);NLU.cw.value.copy(c.position);nlHG(c.position);renderer.setRenderTarget(MIR.rt);renderer.render(scene,c);renderer.setRenderTarget(null);v18Mir(false);NLU.cw.value.copy(cam.position);renderer.shadowMap.autoUpdate=au;
  blitMir(R);}
function blitMir(R){var W=window.innerWidth,H=window.innerHeight;renderer.setScissorTest(true);renderer.setScissor(R.x,R.y,R.w,R.h);renderer.setViewport(R.x,R.y,R.w,R.h);
  renderer.render(MIR.blit,MIR.bcam);renderer.setScissorTest(false);renderer.setViewport(0,0,W,H);renderer.setScissor(0,0,W,H);}
// 夜晚對手貼在後面 8～35 m：每 3～4 秒閃兩下遠光燈（只改車燈亮度，不改物理）
function rivFlash(dt){var F=MIR.fl,b=pl.s-rv.s;if(MPA||!rCar||!night||state!=='race'){if(F.on&&rCar)carGlow(rCar);F.on=0;F.t=0;return 0;}
  F.cd-=dt;if(F.t>0){F.t-=dt;var ph=.9-F.t;F.on=(ph<.16||(ph>.3&&ph<.46))?1:0;}else F.on=0;
  if(F.t<=0&&F.cd<=0&&b>8&&b<35){F.t=.9;F.cd=3+((rv.s*7.3)%1.2);}
  var u=rCar.userData,k=1+2.2*F.on;if(u.head)u.head.color.setRGB(4.4*k,4.15*k,3.3*k);if(u.beam)u.beam.color.setRGB(4.4*k,4.15*k,3.3*k);
  u.hg.forEach(function(s){var q=1.1+1.6*F.on;s.scale.set(q,q,1);});return F.on;}
// 後方 20 m 內提示：一次最多 3 秒，之後冷卻 6 秒；對手掉到 40 m 外就重設冷卻
function rearWarn(dt){var W=MIR.warn,e=$('rearW');if(!e)return;var b=pl.s-rv.s,ok=state==='race'&&!pl.fin&&!rv.fin&&!MPA&&b>2&&b<20;
  W.cd-=dt;if(b>40)W.cd=0;
  if(ok){if(W.cd<=0){W.show=true;W.t+=dt;if(W.t>3){W.show=false;W.t=0;W.cd=6;}}}
  else if(W.show){W.show=false;W.t=0;W.cd=Math.max(W.cd,1.5);}
  if(W.show)e.textContent='後方 '+Math.max(1,Math.round(b))+' m！';e.classList.toggle('on',W.show);}
function mirReset(){MIR.fl.t=MIR.fl.cd=0;MIR.fl.on=0;MIR.warn.t=MIR.warn.cd=0;MIR.warn.show=false;var e=$('rearW');if(e)e.classList.remove('on');mirLayout();MIR.dirty=1;}
window.addEventListener('resize',function(){MIR.dirty=1;});
