/* ---------- Three 場景 ---------- */
// v13.2：有 Bloom 後製時畫面平滑由後製處理（MSAA 或 FXAA），畫布本身不再開抗鋸齒（以前兩邊都做，白費效能）
var renderer=new THREE.WebGLRenderer({canvas:$('gl'),antialias:save.quality==='low'||!(THREE.EffectComposer&&THREE.UnrealBloomPass),powerPreference:'high-performance'});
// v14.2b 內建顯示卡（Intel UHD／HD／Iris、AMD 內顯）：還沒自己選過畫質的人，第一次自動從「高」改「中」，提示一次（老師 MSI 跑在 Intel UHD 630，主選單高畫質才 22 FPS）
var GPU_NAME='';try{var _gl=renderer.getContext(),_ex=_gl.getExtension('WEBGL_debug_renderer_info');GPU_NAME=String(_ex?_gl.getParameter(_ex.UNMASKED_RENDERER_WEBGL):_gl.getParameter(_gl.RENDERER));}catch(e){}
var GPU_IGPU=/Intel/i.test(GPU_NAME)&&!/\bArc\b/i.test(GPU_NAME)||/AMD Radeon\(TM\) (Graphics|Vega)|Radeon Vega \d+ Graphics|AMD Radeon Graphics/i.test(GPU_NAME);
var GPU_MSG='';if(GPU_IGPU&&!save.qPick&&!save.gpuChk){save.gpuChk=1;if(save.quality==='high'){save.quality='mid';GPU_MSG='偵測到內建顯示卡，畫質自動改成「中」（設定可調整）';}try{persist();}catch(e){}}
renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
// v18：中／低畫質的陰影邊緣改成 4 次取樣（原本每個像素 16 次，手機最吃的項目之一）；高畫質維持原本的 PCFSoft。做法＝把 PCF 分支換成 4 點雙線性
(function(){var c=THREE.ShaderChunk.shadowmap_pars_fragment,a=c.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'),b=c.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )');if(a<0||b<a){console.warn('陰影區塊格式不同，略過 4 次取樣');return;}
  THREE.ShaderChunk.shadowmap_pars_fragment=c.slice(0,a)+'#if defined( SHADOWMAP_TYPE_PCF )\nvec2 ts=vec2(1.0)/shadowMapSize;vec2 uv=shadowCoord.xy-ts*.5;vec2 f=fract(uv*shadowMapSize);uv=(floor(uv*shadowMapSize)+.5)*ts;\n'+
    'float s0=texture2DCompare(shadowMap,uv,shadowCoord.z),s1=texture2DCompare(shadowMap,uv+vec2(ts.x,0.0),shadowCoord.z),s2=texture2DCompare(shadowMap,uv+vec2(0.0,ts.y),shadowCoord.z),s3=texture2DCompare(shadowMap,uv+ts,shadowCoord.z);\n'+
    'shadow=mix(mix(s0,s1,f.x),mix(s2,s3,f.x),f.y);\n'+c.slice(b);})();

// v10：高度霧／山嵐 — 低於相機的谷地多一層霧（山嵐），高過相機的山少一點霧
// v13.2：夜晚高出地平線的遠山，霧色跟著天空（越高越暗、朝城市方向帶橘色光暈）；以前霧一律深藍 → 遠山像一片藍色剪紙、邊緣一格一格。低於地平線的海面不變
var FOGU={mist:{value:.5},gc:{value:new THREE.Color(0,0,0)},gd:{value:new THREE.Vector3(0,0,1)},hi:{value:new THREE.Color(0,0,0)},ha:{value:0}};
// v18 夜晚燈光（取代 SpotLight；白天整段跳過）：uHp＝車頭燈位置（相對相機，w＝亮度）、uHd＝車頭方向；uLm＝最近 4 盞路燈（相對相機，w＝亮度）
// 每個吃霧的材質都會被照到（路、山坡、護欄、樹、路牌、對手的車尾），比 SpotLight 便宜，光型也可以自己畫（左右兩道、上緣有切線）
var NLU={on:{value:0},hp:{value:[new THREE.Vector4(),new THREE.Vector4()]},hd:{value:[new THREE.Vector3(1,0,0),new THREE.Vector3(1,0,0)]},lm:{value:[new THREE.Vector4(),new THREE.Vector4(),new THREE.Vector4(),new THREE.Vector4()]},tl:{value:new THREE.Vector4()},cw:{value:new THREE.Vector3()}};
function nlBind(s){s.uniforms.uNL=NLU.on;s.uniforms.uHp=NLU.hp;s.uniforms.uHd=NLU.hd;s.uniforms.uLm=NLU.lm;s.uniforms.uTlp=NLU.tl;s.uniforms.uCw=NLU.cw;}
var NLOK=!!renderer.capabilities.isWebGL2;   // 需要 dFdx（WebGL1 就整段拿掉）
THREE.Material.prototype.onBeforeCompile=function(s){s.uniforms.uMist=FOGU.mist;s.uniforms.uGlowC=FOGU.gc;s.uniforms.uGlowD=FOGU.gd;s.uniforms.uFogHi=FOGU.hi;s.uniforms.uHiAmt=FOGU.ha;nlBind(s);};
THREE.ShaderChunk.fog_pars_vertex='#ifdef USE_FOG\n\tvarying float fogDepth;\n\tvarying float vFogDY;\n\tvarying vec3 vFogW;\n#endif\n';
THREE.ShaderChunk.fog_vertex='#ifdef USE_FOG\n\tfogDepth = - mvPosition.z;\n\tvFogDY = dot( viewMatrix[1].xyz, mvPosition.xyz );\n\tvFogW = vec3( dot( viewMatrix[0].xyz, mvPosition.xyz ), vFogDY, dot( viewMatrix[2].xyz, mvPosition.xyz ) );\n#endif\n';
THREE.ShaderChunk.fog_pars_fragment='#ifdef USE_FOG\n\tuniform vec3 fogColor;\n\tuniform float uMist;\n\tuniform vec3 uGlowC;\n\tuniform vec3 uGlowD;\n\tuniform vec3 uFogHi;\n\tuniform float uHiAmt;\n\tvarying float fogDepth;\n\tvarying float vFogDY;\n\tvarying vec3 vFogW;\n\tuniform float uNL;\n\tuniform vec4 uHp[2];\n\tuniform vec3 uHd[2];\n\tuniform vec4 uLm[4];\n\tuniform vec4 uTlp;\n\tuniform vec3 uCw;\n'+
  'vec3 nlight(vec3 N){vec3 E=vec3(0.0),P=vFogW+uCw;for(int i=0;i<2;i++){if(uHp[i].w<.01)continue;vec3 d=P-uHp[i].xyz;float f=dot(d,uHd[i]);float l=(d.x*-uHd[i].z+d.z*uHd[i].x);if(f<.05){float g=-f-4.2;if(g>0.0&&g<9.0)E+=vec3(1.0,.045,.02)*((i==0?uTlp.x:uTlp.y)*exp(-(g*g*.13+l*l*.32))*smoothstep(0.0,.5,g));continue;}float h=d.y-uHd[i].y*f;float r=1.0/(f+1.1),a=l*r,e=h*r;'+
  'float a1=(a-.085)*5.2,a2=(a+.085)*5.2,b=exp(-a1*a1)+exp(-a2*a2)+.30*exp(-a*a*3.2);float v=smoothstep(.045,-.03,e)*(.35+.65*exp(-pow(max(-e-.035,0.0)*8.0,2.0)))+.07*smoothstep(.5,.0,abs(e));'+
  'float nd=max(dot(N,normalize(-d)),0.0);E+=vec3(1.0,.93,.80)*(uHp[i].w*b*v*(.50+.18*nd)*(.22+.78*smoothstep(.5,10.0,f))/(1.0+f*f*.0009+f*.006));}'+
  'for(int j=0;j<4;j++){if(uLm[j].w<.01)continue;vec3 d=uLm[j].xyz-P;float q=dot(d,d);float nd=max(dot(N,d)/sqrt(q),0.0);E+=vec3(1.0,.66,.33)*(uLm[j].w*(nd*.85+.06)*smoothstep(900.0,60.0,q)*34.0/(q+22.0));}return E;}\n'+
  '\t#ifdef FOG_EXP2\n\t\tuniform float fogDensity;\n\t#else\n\t\tuniform float fogNear;\n\t\tuniform float fogFar;\n\t#endif\n#endif\n';
THREE.ShaderChunk.fog_fragment='#ifdef USE_FOG\n'+
  ''+(NLOK?'':'#define NO_NL 1\n')+'#ifndef NO_NL\nif(uNL>.5&&fogDepth<170.0){\n#if defined( STANDARD )\nvec3 nN=normalize((vec4(normal,0.0)*viewMatrix).xyz);\n#else\nvec3 nN=normalize(cross(dFdx(vFogW),dFdy(vFogW)));if(dot(nN,vFogW)>0.0)nN=-nN;\n#endif\nvec3 nE=nlight(nN)*diffuseColor.rgb;nE=nE/(1.0+.9*nE);vec3 nC=gl_FragColor.rgb;if(uNL>1.5)nC=pow(max(nC,0.0),vec3(2.2));nC=1.0-(1.0-min(nC,1.0))*exp(-nE)+max(nC-1.0,0.0);if(uNL>1.5)nC=pow(nC,vec3(.4545));gl_FragColor.rgb=nC;\n}\n#endif\n'+
  '\t#ifdef FOG_EXP2\n\t\tfloat fogFactor = 1.0 - exp( - fogDensity * fogDensity * fogDepth * fogDepth );\n\t#else\n'+
  '\t\tfloat fogFactor = smoothstep( fogNear, fogFar, fogDepth );\n\t\tfogFactor *= 1.0 - 0.4 * clamp( vFogDY / 350.0, 0.0, 1.0 );\n'+
  '\t\tfloat mist = uMist * clamp( - vFogDY / 60.0, 0.0, 1.0 ) * smoothstep( 20.0, 20.0 + ( fogFar - fogNear ) * 0.3, fogDepth );\n'+
  '\t\tfogFactor = 1.0 - ( 1.0 - fogFactor ) * ( 1.0 - mist );\n\t#endif\n\tvec3 fogW = normalize( vFogW + vec3( 0.0, 1e-4, 0.0 ) );\n\tvec2 fogH = normalize( fogW.xz + vec2( 1e-5 ) );\n\tvec3 fogC = mix( fogColor, uFogHi, uHiAmt * smoothstep( 0.0, 0.22, fogW.y ) ) + uGlowC * pow( max( dot( fogH, uGlowD.xz ), 0.0 ), 3.0 ) * exp( - abs( fogW.y ) * 8.0 ) * smoothstep( -0.04, 0.0, fogW.y );\n\tgl_FragColor.rgb = mix( gl_FragColor.rgb, fogC, fogFactor );\n#endif\n';
var isGL2=!!renderer.capabilities.isWebGL2,MAXANI=renderer.capabilities.getMaxAnisotropy();
// 顏色：所有十六進位色當成 sRGB，轉成線性再用
function C(h){return new THREE.Color(h).convertSRGBToLinear();}
function setC(c,h){c.setHex(h);c.convertSRGBToLinear();return c;}
var scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(68,1,0.3,7000);
scene.fog=new THREE.Fog(0xbfd6e6,140,1400);
var hemi=new THREE.HemisphereLight(0xffffff,0x556644,0.9),sun=new THREE.DirectionalLight(0xffffff,0.8);
var SUNL=new THREE.Vector3(-300,500,-200).normalize(),SUNR=new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0),SUNL).normalize(),SUNU=new THREE.Vector3().crossVectors(SUNL,SUNR),SUNT=new THREE.Vector3();
sun.position.copy(SUNL).multiplyScalar(150);scene.add(hemi,sun,sun.target);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
(function(c){c.left=-60;c.right=60;c.top=60;c.bottom=-60;c.near=1;c.far=320;c.updateProjectionMatrix();})(sun.shadow.camera);
sun.shadow.bias=-0.0006;sun.shadow.normalBias=0.35;sun.shadow.radius=1.5;
var spot=new THREE.SpotLight(0xfff2cc,0,110,0.55,0.6,1.2),spotT=new THREE.Object3D();scene.add(spot,spotT);spot.target=spotT;
spot.shadow.mapSize.set(1024,1024);spot.shadow.camera.near=.6;spot.shadow.camera.far=110;spot.shadow.bias=-0.0008;spot.shadow.normalBias=.2;
// 陰影相機跟著玩家車：只涵蓋車附近約 ±60 公尺，並對齊陰影貼圖像素避免閃爍
function followSun(x,y,z){if(!sun.castShadow)return;var ts=120/sun.shadow.mapSize.x;
  SUNT.set(x,y,z);var a=Math.round(SUNT.dot(SUNR)/ts)*ts,b=Math.round(SUNT.dot(SUNU)/ts)*ts,c=SUNT.dot(SUNL);
  SUNT.set(0,0,0).addScaledVector(SUNR,a).addScaledVector(SUNU,b).addScaledVector(SUNL,c);
  sun.target.position.copy(SUNT);sun.position.copy(SUNT).addScaledVector(SUNL,150);sun.target.updateMatrixWorld();sun.updateMatrixWorld();}

/* ---------- 畫質／後製（Bloom） ---------- */
var QS={high:{pr:2,shadow:2048,bloom:true,bs:1,msaa:4,spot:true},mid:{pr:1.5,shadow:1024,bloom:true,bs:.5,msaa:2,spot:false},low:{pr:1,shadow:0,bloom:false,bs:1,msaa:0,spot:false}};
var fxOK=!!(THREE.EffectComposer&&THREE.RenderPass&&THREE.ShaderPass&&THREE.UnrealBloomPass&&THREE.CopyShader&&THREE.LuminosityHighPassShader);
var composer=null,bloomP=null,fxaaP=null,useFx=false,PR=1;
var OutShader={uniforms:{tDiffuse:{value:null}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'uniform sampler2D tDiffuse;varying vec2 vUv;void main(){vec4 t=texture2D(tDiffuse,vUv);vec3 c=clamp(t.rgb,0.0,1.0);vec3 lo=c*12.92;vec3 hi=pow(c,vec3(0.41666))*1.055-vec3(0.055);gl_FragColor=vec4(mix(hi,lo,step(c,vec3(0.0031308))),1.0);}'};
function disposeFx(){if(composer){try{composer.renderTarget1.dispose();composer.renderTarget2.dispose();if(bloomP&&bloomP.dispose)bloomP.dispose();}catch(e){}}composer=bloomP=fxaaP=null;useFx=false;}
function buildFx(q){var w=window.innerWidth,h=window.innerHeight,pw=Math.max(2,Math.floor(w*PR)),ph=Math.max(2,Math.floor(h*PR)),rt,ms=isGL2&&!!THREE.WebGLMultisampleRenderTarget&&q.msaa>0;
  var par={format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};
  if(ms){rt=new THREE.WebGLMultisampleRenderTarget(pw,ph,par);rt.samples=q.msaa;}else rt=new THREE.WebGLRenderTarget(pw,ph,par);
  composer=new THREE.EffectComposer(renderer,rt);
  composer.addPass(new THREE.RenderPass(scene,cam));
  bloomP=new THREE.UnrealBloomPass(new THREE.Vector2(pw*q.bs,ph*q.bs),.9,.5,.75);
  if(q.bs!==1){bloomP.setSize=function(a,b){THREE.UnrealBloomPass.prototype.setSize.call(this,Math.max(2,Math.round(a*q.bs)),Math.max(2,Math.round(b*q.bs)));};bloomP.setSize(pw,ph);}
  composer.addPass(bloomP);
  composer.addPass(new THREE.ShaderPass(OutShader));
  if(!ms&&THREE.FXAAShader){fxaaP=new THREE.ShaderPass(THREE.FXAAShader);fxaaP.uniforms.resolution.value.set(1/pw,1/ph);composer.addPass(fxaaP);}
  useFx=true;}
// v10：自動解析度 — FPS 連續 3 秒低於 45 才降一階（×0.85，最低 0.6 倍），降完鎖 8 秒；
// 降了沒變快（例如螢幕本來就 30Hz）就還原並停用；連續 10 秒 >57 再慢慢升回來。
var AR={on:true,scale:1,acc:0,n:0,last:-1,low:0,high:0,lock:0,chk:0,fps0:0,stop:false,fps:0,cut:0,cutStop:false};
// v13.2：解析度降到最低（0.6 倍）還是低於 45 FPS → 第 1 步關光暈、第 2 步陰影貼圖減半＋陰影距離縮短；降了沒變快就還原並停止。換畫質時重來
function fxState(){var q=QS[save.quality]||QS.high,dayT=(typeof isTouch!=='undefined'&&isTouch)&&!night;
  if(bloomP)bloomP.enabled=!(AR.cut>=1||dayT);   // 手機白天光暈幾乎看不到 → 直接關（省 Bloom 的多次模糊）
  if(q.csm)csmApply(AR.cut>=2?{csm:q.csm,shadow:Math.max(512,q.shadow/2),csmFar:Math.round(q.csmFar*.7)}:q);}
function applyPR(){var q=QS[save.quality]||QS.high;PR=Math.min(window.devicePixelRatio||1,q.pr)*AR.scale;resize();}
// v14.2 比賽中（倒數＋比賽）不要來回切解析度：每次切都要重建畫面緩衝區，會頓一下（甩尾變慢→降、直線變快→升，就一直頓）
// → 比賽中最多往下降一次、不升回、不復原、不關陰影光暈（那些要重新編譯畫面），等回選單／下一場再調
function arTick(ms){perfTick(ms);if(AR.last<0){AR.last=ms;return;}var d=(ms-AR.last)/1000;AR.last=ms;if(!AR.on||d<=0||d>.4||document.hidden)return;
  var racing=state==='race'||state==='countdown';if(!racing)AR.raceCut=false;
  AR.acc+=d;AR.n++;if(AR.acc<.5)return;var fps=AR.n/AR.acc;AR.fps=fps;AR.acc=0;AR.n=0;
  if(AR.lock>0){AR.lock-=.5;if(AR.lock<=0&&AR.chk){if(racing){AR.stop=true;}else if(AR.chk===-2){if(fps<AR.fps0*1.08){AR.cut--;AR.cutStop=true;fxState();}}else if(fps<AR.fps0*1.08&&AR.chk<0){AR.scale=Math.min(1,AR.scale/.85);AR.stop=true;applyPR();}AR.chk=0;}return;}
  if(state==='garage')return;
  if(fps<45){AR.low+=.5;AR.high=0;if(AR.low>=3&&!AR.stop&&AR.scale>.61&&!(racing&&(AR.raceCut||drfNow()))){AR.fps0=fps;AR.scale=Math.max(.6,AR.scale*.85);AR.low=0;AR.lock=8;AR.chk=-1;if(racing)AR.raceCut=true;applyPR();}
    else if(AR.low>=3&&!racing&&!AR.stop&&AR.scale<=.61&&AR.cut<2&&!AR.cutStop&&save.quality!=='low'){AR.fps0=fps;AR.cut++;AR.low=0;AR.lock=8;AR.chk=-2;fxState();}}
  else if(fps>57){AR.high+=.5;AR.low=0;if(AR.high>=10&&AR.scale<1&&!racing){AR.scale=Math.min(1,AR.scale/.85);AR.high=0;AR.lock=8;AR.chk=0;applyPR();}}
  else{AR.low=0;AR.high=0;}}
// v14.2 效能顯示（設定「效能顯示：開」）：FPS、最慢一幀、解析度、顯示卡、引擎聲在哪算、胎煙數；每 0.5 秒更新，給老師截圖回報
var PF={el:null,acc:0,n:0,mx:0,last:-1,gpu:null};
function perfTick(ms){if(save.perf!=='1'){if(PF.el&&PF.el.style.display!=='none')PF.el.style.display='none';PF.last=-1;return;}
  if(!PF.el){PF.el=document.createElement('div');PF.el.id='perfHud';PF.el.style.cssText='position:fixed;left:50%;top:2px;transform:translateX(-50%);z-index:9999;pointer-events:none;font:11px/1.35 ui-monospace,Menlo,Consolas,monospace;color:#ffd400;background:rgba(0,0,0,.62);padding:2px 8px;border-radius:4px;white-space:nowrap;max-width:98vw;overflow:hidden';document.body.appendChild(PF.el);}
  if(PF.el.style.display==='none')PF.el.style.display='';
  if(PF.last<0){PF.last=ms;PF.acc=0;PF.n=0;PF.mx=0;return;}var d=ms-PF.last;PF.last=ms;if(d<=0||d>2000)return;PF.acc+=d;PF.n++;if(d>PF.mx)PF.mx=d;if(PF.acc<500)return;
  if(!PF.gpu){try{var gl=renderer.getContext(),ex=gl.getExtension('WEBGL_debug_renderer_info');PF.gpu=String(ex?gl.getParameter(ex.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER));}catch(e){PF.gpu='?';}
    PF.gpu=PF.gpu.replace(/^ANGLE \(/,'').replace(/,? ?(Direct3D|D3D|OpenGL|Vulkan|Metal).*$/,'').replace(/\(0x[0-9A-Fa-f]+\)/g,'').replace(/\s+/g,' ').trim().slice(0,46);}
  var es=typeof ENG!=='undefined'&&ENG.state?ENG.state():null,em=es&&es.on?({worklet:'背景',scriptprocessor:'主執行緒',oscillator:'簡易',motor:'電動'}[es.kind]||es.kind):'—',ns=0;
  if(typeof smoke!=='undefined')for(var i=0;i<smoke.length;i++)if(smoke[i].visible)ns++;
  PF.el.textContent=Math.round(PF.n*1000/PF.acc)+' FPS｜最慢 '+Math.round(PF.mx)+'ms｜'+({high:'高',mid:'中',low:'低'}[save.quality]||save.quality)+' 解析度×'+PR.toFixed(2)+(AR.cut?' 省'+AR.cut:'')+'｜煙'+ns+'｜引擎聲:'+em+'｜'+PF.gpu;
  PF.acc=0;PF.n=0;PF.mx=0;}

// v10b：分層陰影（CSM）。高畫質 3 層（2048）、中畫質 2 層（1024）、低畫質維持原本設定。
// 有 CSM 時原本的 sun 隱藏，改由 CSM 的方向光照明＋投影；Lambert 材質只吃第一盞（避免重複加亮）。
QS.high.csm=3;QS.mid.csm=2;QS.low.csm=0;
QS.high.csmFar=260;QS.mid.csmFar=170;   // v13.2：13.1 這行被上一行的註解吃掉，陰影遠距設定失效，移回來
(function(){var c=(window.matchMedia&&matchMedia('(pointer:coarse)').matches)||('ontouchstart' in window);if(c&&Math.min(screen.width||9999,screen.height||9999)<600)QS.mid.pr=1.25;})();   // v13.1：手機中畫質輕一點
(function(){var c=THREE.ShaderChunk.lights_lambert_vertex,k=c.indexOf('i < NUM_DIR_LIGHTS; i ++ ) {'),e=k<0?-1:c.indexOf('\n',k),f=e<0?-1:c.indexOf('#pragma unroll_loop_end',e),g=f<0?-1:c.lastIndexOf('}',f);
  if(g>e&&e>0){THREE.ShaderChunk.lights_lambert_vertex=c.slice(0,e+1)+'#if !defined( CSM_L1 ) || UNROLLED_LOOP_INDEX == 0\n'+c.slice(e+1,g)+'#endif\n'+c.slice(g);}
  else console.warn('CSM：Lambert 區塊格式不同，Lambert 材質會吃到多盞光');})();
var csmTk=0,csmMf=0,csm=null,csmN=0,CSMU={c:{value:[new THREE.Vector2(0,1)]},near:{value:.3},far:{value:300}},CSMMATS=[],csmFov=0,csmAsp=0;
function csmMat(m){if(!m||!(m.isMeshStandardMaterial||m.isMeshPhongMaterial||m.isMeshLambertMaterial))return;if(m.userData.csmV===csmN)return;
  m.defines=m.defines||{};delete m.defines.USE_CSM;delete m.defines.CSM_CASCADES;delete m.defines.CSM_L1;
  if(csmN>0){if(m.isMeshLambertMaterial)m.defines.CSM_L1=1;else{m.defines.USE_CSM=1;m.defines.CSM_CASCADES=csmN;}}
  if(!m.userData.csmHook){var prev=m.hasOwnProperty('onBeforeCompile')?m.onBeforeCompile:null,oldKey=m.hasOwnProperty('customProgramCacheKey')?m.customProgramCacheKey:null;m.userData.csmHook=1;
    m.onBeforeCompile=function(s,r){if(prev)prev.call(this,s,r);else THREE.Material.prototype.onBeforeCompile.call(this,s,r);s.uniforms.CSM_cascades=CSMU.c;s.uniforms.cameraNear=CSMU.near;s.uniforms.shadowFar=CSMU.far;};
    var ck=oldKey?null:(prev?prev.toString():'base');m.customProgramCacheKey=function(){return (oldKey?oldKey.call(this):ck)+'|csm';};CSMMATS.push(m);}
  m.userData.csmV=csmN;m.needsUpdate=true;}
function csmScan(){var ch=scene.children;for(var i=0;i<ch.length;i++){var o=ch[i];if(o.userData.csmS===csmN&&o.userData.csmC===o.children.length)continue;o.userData.csmS=csmN;o.userData.csmC=o.children.length;
  o.traverse(function(x){if(x.material){if(Array.isArray(x.material))x.material.forEach(csmMat);else csmMat(x.material);}});}}
function csmApply(q){var n=q.csm||0;if(n===csmN&&(!csm||csm.shadowMapSize===q.shadow))return;
  if(csm){csm.remove();csm.lights.forEach(function(l){if(l.shadow.map){l.shadow.map.dispose();l.shadow.map=null;}scene.remove(l.target);});csm=null;}
  csmN=n;if(n>0){csm=new THREE.CSM({camera:cam,parent:scene,cascades:n,maxFar:q.csmFar,mode:'practical',shadowMapSize:q.shadow,shadowBias:-.0004,lightDirection:SUNL.clone().negate(),lightIntensity:sun.intensity,lightNear:1,lightFar:1000,lightMargin:160});
    csm.lights.forEach(function(l){l.shadow.normalBias=.3;l.shadow.radius=1.5;});var arr=[];csm.getExtendedBreaks(arr);CSMU.c.value=arr;CSMU.near.value=cam.near;CSMU.far.value=Math.min(cam.far,q.csmFar);csmFov=0;}
  sun.visible=!csm;CSMMATS.forEach(function(m){m.userData.csmV=-1;csmMat(m);});scene.children.forEach(function(o){o.userData.csmS=-1;});}
// v18.4 甩尾中＝畫面橫掃、煙多、車子側面最大，最吃力：後照鏡和遠層陰影都改成每四格一次（錯開），解析度也不在甩尾中途切換（切換那格會頓）
function drfNow(){return state==='race'&&!!pl&&Math.abs(pl.slip)>.12;}
function csmFrame(){csmScan();if(!csm)return;
  if(Math.abs(cam.fov-csmFov)>.3||cam.aspect!==csmAsp){csmFov=cam.fov;csmAsp=cam.aspect;csm.updateFrustums();csm.getExtendedBreaks(CSMU.c.value);}
  cam.updateMatrixWorld();csm.update();for(var i=0;i<csm.lights.length;i++){var l=csm.lights[i];l.color.copy(sun.color);l.intensity=sun.intensity;}
  // v18.1：中／低畫質的遠層陰影每兩格更新一次，而且跟手機後照鏡錯開（一格畫鏡子、一格畫遠層陰影）→ 每格負擔平均。autoUpdate=false 時 three 會連矩陣一起保留，不會抖
  if(csm.lights.length>1){var mf=typeof MIR==='undefined'?0:MIR.f,mt=isTouch&&mf!==csmMf;csmMf=mf;csmTk++;csm.lights[csm.lights.length-1].shadow.autoUpdate=drfNow()?(mt?(mf&3)===2:(csmTk&(save.quality==='high'?1:3))===1):(save.quality==='high'||(mt?!!(mf&1):!!(csmTk&1)));}}
function applyQuality(){var q=QS[save.quality]||QS.high;AR.cut=0;AR.cutStop=false;renderer.shadowMap.type=save.quality==='high'?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;csmApply(q);PR=Math.min(window.devicePixelRatio||1,q.pr)*AR.scale;
  sun.castShadow=q.shadow>0;
  if(q.shadow&&sun.shadow.mapSize.x!==q.shadow){sun.shadow.mapSize.set(q.shadow,q.shadow);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}}
  spot.intensity=night&&(q.spot||!NLOK)?(NLOK?1.6:4.5):0;spot.visible=spot.intensity>0;spot.castShadow=q.spot&&night;
  disposeFx();
  if(q.bloom&&fxOK){try{buildFx(q);}catch(e){console.warn('bloom 後製無法啟用，改用一般繪圖',e);disposeFx();}}
  resize();applySky();for(var sk in SCN)if(SCN[sk].quality)SCN[sk].quality(save.quality);fxState();}
function resize(){var w=window.innerWidth,h=window.innerHeight;renderer.setPixelRatio(PR);renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
  if(composer){var pw=Math.max(2,Math.floor(w*PR)),ph=Math.max(2,Math.floor(h*PR));composer.setSize(pw,ph);if(fxaaP)fxaaP.uniforms.resolution.value.set(1/pw,1/ph);}
  sizeRadar();checkRot();garageLayout();}
window.addEventListener('resize',resize);
function drawFrame(dt){if(useFx&&composer){try{composer.render(dt);return;}catch(e){console.warn('bloom 後製失敗，改用一般繪圖',e);disposeFx();resize();}}renderer.render(scene,cam);}

function cvs(w,h,fn){var c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);var t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=MAXANI;return t;}
function noiseGrain(g,w,h,amp,spark){var im=g.getImageData(0,0,w,h),d=im.data;for(var i=0;i<d.length;i+=4){var n=(Math.random()-.5)*amp;if(spark&&Math.random()<.02)n+=spark*(Math.random()-.3);d[i]+=n;d[i+1]+=n;d[i+2]+=n;}g.putImageData(im,0,0);}

// v18 夜晚燈光每幀更新：車頭燈位置跟著車（比賽用 pCar／rCar，選單用示範車）、挑最近 4 盞路燈
var NL_E=.0;
function nlFrame(){NLU.cw.value.copy(cam.position);var on=night&&NLOK;NLU.on.value=on?(useFx&&composer?1:2):0;   // 2＝沒有後製（低畫質），這時輸出已經是 sRGB
  nlHG(cam.position);if(!on)return;
  var m=(state==='menu'||state==='title')&&A,cs=[m?A.car:pCar,m?A.rcar:rCar];
  for(var i=0;i<2;i++){var g=cs[i],h=NLU.hp.value[i];if(!g||!g.visible){h.w=0;continue;}var y=-g.rotation.y,c=Math.cos(y),s=Math.sin(y),sl=Math.sin(g.rotation.z),L=g.userData.len/2;
    NLU.hd.value[i].set(c,sl,s);h.set(g.position.x+c*L,g.position.y+.68+sl*L,g.position.z+s*L,(i?10:20)*(i&&typeof MIR!=='undefined'&&MIR.fl&&MIR.fl.on?2.4:1));
    var tl=.10+.55*(g.userData.bl||0);if(i)NLU.tl.value.y=tl;else NLU.tl.value.x=tl;}
  var P=curScn&&curScn.lamps,lm=NLU.lm.value,k;for(k=0;k<4;k++)lm[k].w=0;if(!P)return;
  // 以相機前方 25 m 為中心挑最近的 4 盞（路燈間隔約 70 m，換燈時那一盞已經很遠、看不出跳動）
  var e=cam.matrixWorld.elements,cx2=cam.position.x-e[8]*25,cz2=cam.position.z-e[10]*25,B=nlB;B.length=0;
  for(k=0;k<P.length;k+=3){var dx=P[k]-cx2,dz=P[k+2]-cz2,d=dx*dx+dz*dz;if(d<36000){var j=B.length;while(j>0&&B[j-1].d>d)j--;if(j<4){B.splice(j,0,{d:d,k:k});if(B.length>4)B.length=4;}}}
  for(k=0;k<B.length;k++){var q=B[k].k;lm[k].set(P[q],P[q+1],P[q+2],2.3*clamp((190-Math.sqrt(B[k].d))/60,0,1));}}
var nlB=[];
// 車頭燈光暈只在相機看得到車頭時才畫（以前從車尾看，車身兩側會露出白球）
function nlHG(p){var m=(state==='menu'||state==='title')&&A,cs=[m?A.car:pCar,m?A.rcar:rCar];for(var i=0;i<2;i++){var g=cs[i];if(!g||!g.visible)continue;var y=-g.rotation.y,f=night&&((p.x-g.position.x)*Math.cos(y)+(p.z-g.position.z)*Math.sin(y))>g.userData.len*.35,h=g.userData.hg;for(var k=0;k<h.length;k++)h[k].visible=f;}}

/* ---------- 天空（漸層天空球＋夜晚遠方城市暖光） ---------- */
var skyU={top:{value:new THREE.Color()},mid:{value:new THREE.Color()},hor:{value:new THREE.Color()},low:{value:new THREE.Color()},glowCol:{value:new THREE.Color()},glowDir:{value:new THREE.Vector3(0,0,1)},glowAmt:{value:0}};
var skyMat=new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false,toneMapped:false,
  vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'uniform vec3 top;uniform vec3 mid;uniform vec3 hor;uniform vec3 low;uniform vec3 glowCol;uniform vec3 glowDir;uniform float glowAmt;varying vec3 vD;'+
  'void main(){vec3 d=normalize(vD);float y=d.y;vec3 c=mix(hor,mid,smoothstep(0.0,0.22,y));c=mix(c,top,smoothstep(0.12,0.85,y));c=mix(c,low,smoothstep(0.0,-0.25,y));'+
  'vec2 h=normalize(d.xz+vec2(1e-5));float g=pow(max(dot(h,glowDir.xz),0.0),3.0)*exp(-abs(y)*8.0);c+=glowCol*g*glowAmt;'+
  'c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-0.5)/255.0;gl_FragColor=vec4(c,1.0);\n#include <encodings_fragment>\n}'});
var sky=new THREE.Mesh(new THREE.SphereGeometry(3400,32,16),skyMat);sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);

// v10：白天改用 Sky.js（Preetham 大氣散射），地平線混入霧色；夜晚維持漸層天空＋星空＋月亮
var skyD=new THREE.Sky();skyD.scale.setScalar(3000);skyD.frustumCulled=false;skyD.renderOrder=-10;skyD.material.depthTest=false;scene.add(skyD);
var SKYU=skyD.material.uniforms;SKYU.turbidity.value=3;SKYU.rayleigh.value=2;SKYU.mieCoefficient.value=.005;SKYU.mieDirectionalG.value=.8;SKYU.sunPosition.value.copy(SUNL);SKYU.hazeAmt.value=.6;SKYU.skyGain.value=.24;
var moonTex=cvs(128,128,function(g){var gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,248,1)');gr.addColorStop(.2,'rgba(246,244,232,1)');gr.addColorStop(.23,'rgba(190,205,255,.30)');gr.addColorStop(.55,'rgba(140,160,255,.07)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);
  g.fillStyle='rgba(170,172,165,.45)';[[58,56,6],[70,63,5],[61,72,4.5],[72,52,3]].forEach(function(c){g.beginPath();g.arc(c[0],c[1],c[2],0,6.283);g.fill();});});
var moon=new THREE.Sprite(new THREE.SpriteMaterial({map:moonTex,color:new THREE.Color(1.12,1.12,1.08),fog:false,depthWrite:false,transparent:true,toneMapped:false}));moon.scale.set(360,360,1);moon.frustumCulled=false;moon.visible=false;scene.add(moon);
var MOONV=new THREE.Vector3(Math.cos(-.5)*Math.cos(.34),Math.sin(.34),Math.sin(-.5)*Math.cos(.34));
var envScene=new THREE.Scene(),pmrem=null,envRT=null,envN=new THREE.Mesh(new THREE.SphereGeometry(50,24,12),skyMat),envD=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),skyD.material);envD.scale.setScalar(60);envScene.add(envN,envD);
// 環境反射地面（下半球：暗綠山坡色，避免車漆下半部反射到亮天空）
var envG=new THREE.Mesh(new THREE.CircleGeometry(45,24),new THREE.MeshBasicMaterial({color:C(0x3a4a34),side:THREE.DoubleSide,fog:false}));envG.rotation.x=-Math.PI/2;envG.position.y=-6;envScene.add(envG);
function updEnv(){try{if(!pmrem)pmrem=new THREE.PMREMGenerator(renderer);if(envRT)envRT.dispose();envN.visible=!!night;envD.visible=!night;setC(envG.material.color,night?0x05070c:0x3a4a34);var g0=SKYU.skyGain.value;SKYU.skyGain.value=g0*1.0;envRT=pmrem.fromScene(envScene,.02,.1,100);SKYU.skyGain.value=g0;scene.environment=envRT.texture;}catch(e){console.warn('環境反射無法建立',e);scene.environment=null;}}

function grid(rows,cols,pf,withColor){
  var pos=new Float32Array(rows*cols*3),uv=new Float32Array(rows*cols*2),col=withColor?new Float32Array(rows*cols*3):null,o={},idx=[];
  for(var r=0;r<rows;r++)for(var c=0;c<cols;c++){var k=r*cols+c;pf(r,c,o);pos[k*3]=o.x;pos[k*3+1]=o.y;pos[k*3+2]=o.z;uv[k*2]=o.u||0;uv[k*2+1]=o.v||0;if(col){col[k*3]=o.r;col[k*3+1]=o.g;col[k*3+2]=o.b;}}
  for(r=0;r<rows-1;r++)for(c=0;c<cols-1;c++){var a=r*cols+c,b=a+1,e=a+cols,d=e+1;idx.push(a,b,e,b,d,e);}
  var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  if(col)g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g;}
function P(i,lat,yo,o){var th=TH[i];o.x=PX[i]-Math.sin(th)*lat;o.z=PZ[i]+Math.cos(th)*lat;o.y=PY[i]+(yo||0);return o;}

// 路面
var roadTex=cvs(256,1024,function(g,w,h){g.fillStyle='#3c3f44';g.fillRect(0,0,w,h);
  function wr(x,y,rw,rh,f){g.fillStyle=f;g.fillRect(x,y,rw,rh);if(y+rh>h)g.fillRect(x,y-h,rw,rh);}
  var i,x,y;
  for(i=0;i<46;i++)wr(Math.random()*w,Math.random()*h,30+Math.random()*150,20+Math.random()*130,'rgba('+(Math.random()<.5?'255,255,255':'0,0,0')+','+(.025+Math.random()*.05)+')');
  for(i=0;i<5;i++){var pw=50+Math.random()*90,px=Math.random()*(w-pw);wr(px,Math.random()*h,pw,40+Math.random()*120,'rgba(20,22,26,.30)');}   // 補丁
  [43,85,171,213].forEach(function(cx){var gr=g.createLinearGradient(cx-10,0,cx+10,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.5,'rgba(0,0,0,.17)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(cx-10,0,20,h);});   // 輪胎痕
  noiseGrain(g,w,h,36,46);
  g.strokeStyle='rgba(12,12,15,.55)';g.lineWidth=1.1;   // 裂縫
  for(i=0;i<12;i++){x=Math.random()*w;y=Math.random()*(h-180);g.beginPath();g.moveTo(x,y);for(var k=0;k<9;k++){x+=(Math.random()-.5)*16;y+=6+Math.random()*16;g.lineTo(x,y);}g.stroke();}
  g.fillStyle='rgba(234,234,228,.94)';g.fillRect(10,0,6,h);g.fillRect(w-16,0,6,h);
  g.fillStyle='rgba(232,184,0,.96)';g.fillRect(w/2-6,0,3.5,h);g.fillRect(w/2+2.5,0,3.5,h);
  for(i=0;i<420;i++){var lx=[10,w-16,w/2-6,w/2+2.5][i&3];g.fillStyle='rgba(60,62,67,'+(.25+Math.random()*.4)+')';g.fillRect(lx+Math.random()*3,Math.random()*h,1+Math.random()*3,2+Math.random()*9);}   // 線條磨損
});
roadTex.wrapT=THREE.RepeatWrapping;
var roadMat=new THREE.MeshStandardMaterial({map:roadTex,roughness:.85,metalness:0});
// 地形噪點紋理（乘在頂點色上）
var groundTex=cvs(256,256,function(g,w,h){g.fillStyle='#e6e6e6';g.fillRect(0,0,w,h);var i;
  for(i=0;i<160;i++){g.fillStyle='rgba('+(Math.random()<.5?'0,0,0':'255,255,255')+','+(.04+Math.random()*.08)+')';g.beginPath();g.arc(Math.random()*w,Math.random()*h,4+Math.random()*26,0,6.283);g.fill();}
  for(i=0;i<900;i++){g.strokeStyle='rgba('+(Math.random()<.6?'0,0,0':'255,255,255')+','+(.12+Math.random()*.2)+')';g.lineWidth=1;var x=Math.random()*w,y=Math.random()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(Math.random()-.5)*6,y-2-Math.random()*7);g.stroke();}
  noiseGrain(g,w,h,34,0);});
groundTex.wrapS=groundTex.wrapT=THREE.RepeatWrapping;
// 路肩＋護欄
var dummy=new THREE.Object3D(),tmpC=new THREE.Color(),tp={};
var glowTex=cvs(64,64,function(g){var gr=g.createRadialGradient(32,32,0,32,32,32);[[0,1],[.06,.92],[.13,.55],[.22,.29],[.34,.145],[.5,.06],[.7,.02],[1,0]].forEach(function(c){gr.addColorStop(c[0],'rgba(255,255,255,'+c[1]+')');});g.fillStyle=gr;g.fillRect(0,0,64,64);});
// 舊的柔邊圓（蒸氣、煙等「一團」的東西用）
var puffTex=cvs(64,64,function(g){var gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.3,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);});
function points(arr,size,color,fog,par){var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(arr),3));var p=new THREE.Points(g,new THREE.PointsMaterial({map:glowTex,size:size,color:color,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:fog,sizeAttenuation:true}));(par||scene).add(p);return p;}
var winTex=cvs(64,64,function(g){g.fillStyle='#000';g.fillRect(0,0,64,64);for(var y=4;y<64;y+=12)for(var x=4;x<64;x+=10){if(Math.random()<.6){g.fillStyle=Math.random()<.5?'#ffd98a':'#cfe6ff';g.fillRect(x,y,5,6);}}});
var chevTex=[1,-1].map(function(dir){return cvs(64,64,function(g){g.fillStyle='#f2c200';g.fillRect(0,0,64,64);g.strokeStyle='#111';g.lineWidth=11;g.beginPath();if(dir>0){g.moveTo(16,8);g.lineTo(44,32);g.lineTo(16,56);}else{g.moveTo(48,8);g.lineTo(20,32);g.lineTo(48,56);}g.stroke();});});
var steamMat=new THREE.SpriteMaterial({map:puffTex,color:0xffffff,transparent:true,opacity:.5,depthWrite:false});
// 招牌（v9：放進指定的賽道群組）
function sign(text,s,bg,side,big,G,up){up=up||0;var tex=cvs(256,96,function(g){g.fillStyle=bg;g.fillRect(0,0,256,96);g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(5,5,246,86);g.fillStyle='#fff';g.font='bold 52px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,128,50);});
  var i=Math.round(s/DS),w=big?11:5.6,h=big?3:2.1,m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));
  var sgy=big?PY[i]:Math.max(PY[i],groundY(i,side*9.5)),scy=big?PY[i]+7.7+up:Math.max(PY[i]+3.4,sgy+2.4);   // v12：路旁地面比路高（堤防／坡）時整面牌抬高，不被埋住
  P(i,big?0:side*9.5,0,tp);m.position.set(tp.x,scy,tp.z);m.rotation.y=-TH[i]-Math.PI/2;G.add(m);
  if(big)[-1,1].forEach(function(sd){P(i,sd*6.9,4.45+up/2,tp);var p=new THREE.Mesh(new THREE.BoxGeometry(.3,8.9+up,.3),new THREE.MeshLambertMaterial({color:C(0x888888)}));p.position.set(tp.x,tp.y,tp.z);G.add(p);});
  else{P(i,side*9.5,0,tp);var sh=scy-1.05-sgy+.3,p2=new THREE.Mesh(new THREE.BoxGeometry(.2,sh,.2),new THREE.MeshLambertMaterial({color:C(0x888888)}));p2.position.set(tp.x,sgy-.3+sh/2,tp.z);G.add(p2);}}
var starArr=[];for(var st=0;st<500;st++){var a1=hash(st)*6.283,e1=hash(st*3.3)*1.2+.12,R=5000;starArr.push(Math.cos(a1)*Math.cos(e1)*R,Math.sin(e1)*R,Math.sin(a1)*Math.cos(e1)*R);}
var stars=points(starArr,26,0xffffff,false);
