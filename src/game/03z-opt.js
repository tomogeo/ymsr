/* ================= v18 省效能（畫面不變、手機少畫一半） =================
   v18Opt(G)：賽道景物蓋好後跑一次（trackGen 呼叫），不用改各賽道的景物檔。
   1. 大網格（整片地形，5～12 萬面、以前在畫面外也整塊畫）切成 360 m 小塊 → 只畫看得到的
   2. 遠處的樹（區塊球面距離 >V18.near）改畫「樹的照片」：開場把每種樹從 8 個方向各拍一張（V18 圖集，含當時的陽光），
      同一區塊的樹合成 1 次繪圖（以前 3～5 次、幾千面）；近處維持立體樹
   3. 小東西（護欄柱、反光片、導標）170 m 外不畫
   4. 後照鏡：v18Mir(true/false) 暫時藏起遠處和小東西，只留路、車、地形、近樹 */
var V18={spr:[],fb:null,sml:[],tick:0,px:.011,near:36,small:170,on:true,rt:null,mats:null,types:[],bks:[],mir:[],hid:[],stat:null,cell:128};
function v18Key(m){return m&&m.hasOwnProperty('customProgramCacheKey')?String(m.customProgramCacheKey()).split('|')[0]:'';}
function v18Split(m,cell){var g=m.geometry,ix=g.index.array,p=g.attributes.position.array,B={},n=0;
  for(var k=0;k<ix.length;k+=3){var a=ix[k]*3,b=ix[k+1]*3,c=ix[k+2]*3,key=Math.floor((p[a]+p[b]+p[c])/3/cell)+','+Math.floor((p[a+2]+p[b+2]+p[c+2])/3/cell);(B[key]||(B[key]=[])).push(ix[k],ix[k+1],ix[k+2]);}
  Object.keys(B).forEach(function(key){var L=B[key],g2=new THREE.BufferGeometry();for(var at in g.attributes)g2.setAttribute(at,g.attributes[at]);g2.setIndex(new THREE.BufferAttribute(g.attributes.position.count>65535?new Uint32Array(L):new Uint16Array(L),1));
    var x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9;for(var q=0;q<L.length;q++){var v=L[q]*3;x0=Math.min(x0,p[v]);x1=Math.max(x1,p[v]);y0=Math.min(y0,p[v+1]);y1=Math.max(y1,p[v+1]);z0=Math.min(z0,p[v+2]);z1=Math.max(z1,p[v+2]);}
    g2.boundingSphere=new THREE.Sphere(new THREE.Vector3((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),Math.hypot(x1-x0,y1-y0,z1-z0)/2);
    var t=new THREE.Mesh(g2,m.material);t.castShadow=m.castShadow;t.receiveShadow=m.receiveShadow;t.renderOrder=m.renderOrder;t.userData.v18t=1;m.add(t);n++;});
  g.setDrawRange(0,0);m.userData.v18split=n;return n;}
// 樹的照片圖集：每種樹一列、8 個方位一行；在目前的陽光／夜晚環境下拍
function v18Atlas(){var T=V18.types,n=T.length;if(!n)return;var C=save.quality==='low'?64:V18.cell,W=C*8,Hh=C*n;
  if(!V18.rt||V18.rt.width!==W||V18.rt.height!==Hh){if(V18.rt)V18.rt.dispose();V18.rt=new THREE.WebGLRenderTarget(W,Hh,{format:THREE.RGBAFormat,minFilter:isGL2?THREE.LinearMipmapLinearFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:isGL2,encoding:THREE.sRGBEncoding});}
  V18.rows.value=n;
  if(!V18.bs){V18.bs=new THREE.Scene();V18.bh=new THREE.HemisphereLight();V18.bd=new THREE.DirectionalLight();V18.bs.add(V18.bh,V18.bd,V18.bd.target);V18.bc=new THREE.OrthographicCamera(-1,1,1,0,.1,100);}
  V18.bs.environment=scene.environment;V18.bh.color.copy(hemi.color);V18.bh.groundColor.copy(hemi.groundColor);V18.bh.intensity=hemi.intensity;V18.bh.position.copy(hemi.position);V18.bd.color.copy(sun.color);V18.bd.intensity=sun.intensity;V18.bd.position.copy(SUNL);
  var R=renderer,cc=new THREE.Color(),ca=R.getClearAlpha(),au=R.shadowMap.autoUpdate,ac=R.autoClear,ort=R.getRenderTarget();R.getClearColor(cc);R.shadowMap.autoUpdate=false;R.autoClear=false;
  R.setClearColor(night?0x0a120c:0x2c4a26,0);R.setRenderTarget(V18.rt);R.setScissorTest(false);R.clear();
  T.forEach(function(t,r){V18.bs.add(t.m);
    for(var a=0;a<8;a++){var an=a/8*6.28318,c=V18.bc;c.left=-t.w/2;c.right=t.w/2;c.top=t.y1;c.bottom=t.y0;c.near=.1;c.far=60;c.position.set(Math.cos(an)*30,0,Math.sin(an)*30);c.up.set(0,1,0);c.lookAt(0,0,0);c.updateProjectionMatrix();
      V18.rt.viewport.set(a*C,r*C,C,C);V18.rt.scissor.set(a*C,r*C,C,C);V18.rt.scissorTest=true;R.setRenderTarget(V18.rt);R.render(V18.bs,c);}
    V18.bs.remove(t.m);});
  V18.rt.scissorTest=false;V18.rt.viewport.set(0,0,W,Hh);R.setRenderTarget(ort);R.setClearColor(cc,ca);R.autoClear=ac;R.shadowMap.autoUpdate=au;
  v18Far();V18.bbm.map=V18.rt.texture;V18.tex.value=V18.rt.texture;}
// 遠處山坡的片狀樹（v10bb）：以前是畫布畫的圓球，改成用真的樹模型拍照（左格＝四棵闊葉樹叢、右格＝柳杉），一律用白天的光拍，夜晚由 MBB.color 調暗
function v18Far(){if(V18.fb||!V10M||!V18.bs)return;var C=save.quality==='low'?96:192,rt=V18.fb=new THREE.WebGLRenderTarget(C*2,C,{format:THREE.RGBAFormat,minFilter:isGL2?THREE.LinearMipmapLinearFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:isGL2,encoding:THREE.sRGBEncoding});
  var S=new THREE.Scene(),hl=new THREE.HemisphereLight(C_('#dbeaff'),C_('#55583c'),.95),dl=new THREE.DirectionalLight(C_('#fff1dc'),1.7);dl.position.set(-.5,.8,.55);S.add(hl,dl,dl.target);
  function mk(s){var m=s.clone();m.onBeforeCompile=s.onBeforeCompile;var kk=v18Key(s)+'|v18bake';m.customProgramCacheKey=function(){return kk;};m.toneMapped=false;m.fog=false;m.envMapIntensity=0;m.userData={csmV:-9};return m;}
  var gA=new THREE.Group(),gB=new THREE.Group(),mb=mk(V10M.MB),mc=mk(V10M.MCd);
  [[-2.1,0,-.6,.95,.3],[1.9,0,-.9,1.02,2.1],[-.3,.1,.8,1.16,4.0],[2.6,-.2,.9,.8,5.2],[-2.9,-.2,.9,.78,1.1]].forEach(function(t){var o=new THREE.Mesh(V10M.GB,mb);o.position.set(t[0],t[1]-.9,t[2]);o.scale.setScalar(t[3]);o.rotation.y=t[4];o.frustumCulled=false;gA.add(o);});
  var o2=new THREE.Mesh(V10M.GC,mc);o2.frustumCulled=false;gB.add(o2);
  var R=renderer,cc=new THREE.Color(),ca=R.getClearAlpha(),au=R.shadowMap.autoUpdate,ac=R.autoClear,ort=R.getRenderTarget(),c=V18.bc;R.getClearColor(cc);R.shadowMap.autoUpdate=false;R.autoClear=false;
  R.setClearColor(0x2c4a26,0);R.setRenderTarget(rt);R.clear();
  [[gA,-4.7,4.7,-.1,5.6],[gB,-1.5,1.5,0,7.3]].forEach(function(q,k){S.add(q[0]);c.left=q[1];c.right=q[2];c.bottom=q[3];c.top=q[4];c.near=.1;c.far=60;c.position.set(0,0,30);c.up.set(0,1,0);c.lookAt(0,0,0);c.updateProjectionMatrix();rt.viewport.set(k*C,0,C,C);rt.scissor.set(k*C,0,C,C);rt.scissorTest=true;R.setRenderTarget(rt);R.render(S,c);S.remove(q[0]);});
  rt.scissorTest=false;rt.viewport.set(0,0,C*2,C);R.setRenderTarget(ort);R.setClearColor(cc,ca);R.autoClear=ac;R.shadowMap.autoUpdate=au;mb.dispose();mc.dispose();
  V10M.MBB.map=rt.texture;V10M.MBB.alphaTest=.42;V10M.MBB.needsUpdate=true;}
// 路燈在地上的光圈貼片：近處改由 nlight() 真的照亮路面，貼片只留給遠處（60～115 m 漸變）
function v18Pool(m){return v10setup(m,'v18pool',function(s){s.fragmentShader='#define NO_NL 1\n'+s.fragmentShader.replace('#include <fog_fragment>','#include <fog_fragment>\n#ifdef USE_FOG\ngl_FragColor.rgb*=NLPF;\n#endif'.replace('NLPF',NLOK?'smoothstep(60.0,115.0,fogDepth)':'1.0'));});}
function C_(h){return new THREE.Color(h).convertSRGBToLinear();}
V18.rows={value:1};V18.tex={value:null};
function v18BBMat(){if(V18.bbm)return V18.bbm;var m=new THREE.MeshBasicMaterial({map:new THREE.Texture(),alphaTest:.4,side:THREE.DoubleSide});m.map.encoding=THREE.sRGBEncoding;
  v10setup(m,'v18bb',function(s){s.uniforms.uRows=V18.rows;s.uniforms.uCw=NLU.cw;
    s.vertexShader='attribute vec4 aT;uniform float uRows;uniform vec3 uCw;\n'+s.vertexShader.replace('#include <uv_vertex>','').replace('#include <project_vertex>',
      'vec4 cW=modelMatrix*instanceMatrix*vec4(0.0,0.0,0.0,1.0);float sx=length(instanceMatrix[0].xyz),sy=length(instanceMatrix[1].xyz);'+
      'vec2 dv=uCw.xz-cW.xz;float az=floor(mod(atan(dv.y,dv.x)/6.28318*8.0+8.5,8.0));vUv=vec2((az+clamp(position.x+.5,.01,.99))/8.0,(aT.x+clamp(position.y,.01,.99))/uRows);'+
      'vec3 rt=normalize(vec3(dv.y,0.0,-dv.x));vec3 wp=cW.xyz+rt*position.x*aT.y*sx+vec3(0.0,(aT.z+position.y*aT.w)*sy,0.0);vec4 mvPosition=viewMatrix*vec4(wp,1.0);gl_Position=projectionMatrix*mvPosition;');
    s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=2.0;');});
  V18.bbm=m;return m;}
function v18Type(o){var u=v18Key(o.material)+'|'+o.geometry.attributes.position.uuid,A=o.geometry.attributes.position,key=null;
  for(var i=0;i<V18.types.length;i++)if(V18.types[i].pa===A&&V18.types[i].src===o.material)return i;
  var p=A.array,w=0,y0=1e9,y1=-1e9;for(var k=0;k<p.length;k+=3){w=Math.max(w,Math.hypot(p[k],p[k+2]));y0=Math.min(y0,p[k+1]);y1=Math.max(y1,p[k+1]);}
  y0=Math.max(y0,-.3);var s=o.material,m=s.clone();m.onBeforeCompile=s.onBeforeCompile;var kk=v18Key(s)+'|v18bake';m.customProgramCacheKey=function(){return kk;};m.toneMapped=false;m.fog=false;m.color.multiplyScalar(.5);m.userData={csmV:-9};
  var g=new THREE.BufferGeometry();for(var a in o.geometry.attributes)g.setAttribute(a,o.geometry.attributes[a]);if(o.geometry.index)g.setIndex(o.geometry.index);
  var mm=new THREE.Mesh(g,m);mm.frustumCulled=false;V18.types.push({pa:A,src:s,m:mm,w:w*2.05,y0:y0,y1:y1+(y1-y0)*.02});return V18.types.length-1;}
function v18Opt(G){V18.types.forEach(function(t){t.m.material.dispose();});V18.types=[];V18.bks=[];V18.mir=[];V18.hid=[];if(!V18.on)return;var st={split:0,tiles:0,bk:0,trees:0,sm:0},big=[],par=new Map(),mat=v18BBMat();
  G.updateMatrixWorld(true);
  G.traverse(function(o){if(!o.isMesh)return;
    if(o.isInstancedMesh){var k=v18Key(o.material);if(/^v10(wb|wc|ws|wg|cw)/.test(k)&&o.parent!==G&&o.count>0&&o.geometry.boundingSphere){var L=par.get(o.parent);if(!L)par.set(o.parent,L=[]);L.push(o);}return;}
    if(o.geometry.index&&o.geometry.index.count>24000&&!o.frustumCulled&&o.geometry.attributes.position.count>8000&&!Array.isArray(o.material))big.push(o);});
  big.forEach(function(o){o.geometry.computeBoundingSphere();if(o.geometry.boundingSphere.radius<700)return;st.split++;st.tiles+=v18Split(o,1000);});
  var M=new THREE.Matrix4(),c=new THREE.Color();
  par.forEach(function(L,P){var n=0;L.forEach(function(o){n+=o.count;});if(!n)return;var bs=L[0].geometry.boundingSphere,g=new THREE.BufferGeometry(),q=V10M.GBB;for(var a in q.attributes)g.setAttribute(a,q.attributes[a]);g.setIndex(q.index);g.boundingSphere=bs.clone();
    var aT=new Float32Array(n*4),im=new THREE.InstancedMesh(g,mat,n),j=0;im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3);
    L.forEach(function(o){var ti=v18Type(o),t=V18.types[ti];for(var i=0;i<o.count;i++,j++){o.getMatrixAt(i,M);im.setMatrixAt(j,M);if(o.instanceColor)o.getColorAt(i,c);else c.setRGB(1,1,1);im.setColorAt(j,c);aT[j*4]=ti;aT[j*4+1]=t.w;aT[j*4+2]=t.y0;aT[j*4+3]=t.y1-t.y0;}});
    g.setAttribute('aT',new THREE.InstancedBufferAttribute(aT,4));im.castShadow=im.receiveShadow=false;im.visible=false;im.name='v18bb';P.add(im);
    var small=P.children.filter(function(o){return o!==im&&L.indexOf(o)<0&&o.isInstancedMesh&&(function(){var p=o.geometry.attributes.position.array,r=0;for(var k=0;k<p.length;k+=3)r=Math.max(r,Math.abs(p[k]),Math.abs(p[k+1]),Math.abs(p[k+2]));return r<1.4;})();});
    V18.bks.push({P:P,L:L,bb:im,s:bs,sm:small,far:-1});st.bk++;st.trees+=n;st.sm+=small.length;});
  // 山坡最耗顯示卡（一半以上）→ 最後才畫：被車、路、樹擋住的部分就不用算
  G.traverse(function(o){if(o.isMesh&&v18Key(o.material)==='v10ter3'&&!o.renderOrder)o.renderOrder=2;});
  // 路面胎痕：依曲率（前後 14 m 平均）填頂點 bl；接近直線＝0
  var KA=new Float32Array(N),ki,kj;for(ki=0;ki<N;ki++){var ks=0,kc=0;for(kj=Math.max(0,ki-7);kj<=Math.min(N-1,ki+7);kj++){ks+=T[kj];kc++;}KA[ki]=clamp((Math.abs(ks/kc)-.012)/.022,0,1);}
  G.traverse(function(o){if(!o.isMesh||v18Key(o.material)!=='v18road'||!o.geometry.attributes.bl)return;var uv=o.geometry.attributes.uv.array,b=o.geometry.attributes.bl;for(var k=0;k<b.count;k++)b.array[k]=KA[clamp(Math.round(uv[k*2+1]*V10M.RLEN/DS),0,N-1)];b.needsUpdate=true;});
  // 後照鏡：列出「可以藏」的東西（靜態、有包圍球）
  G.traverse(function(o){if(!(o.isMesh||o.isLine||o.isPoints)||o.name==='v18bb')return;var g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();var s=g.boundingSphere,sc=o.isInstancedMesh?1:o.matrixWorld.getMaxScaleOnAxis();if(!s||!(s.radius>0))return;
    V18.mir.push({o:o,c:s.center.clone().applyMatrix4(o.matrixWorld),r:s.radius*sc,i:!!o.isInstancedMesh,t:!!o.userData.v18t,big:s.radius*sc>400&&!o.isInstancedMesh});});
  V18.sml=V18.mir.filter(function(e){return !e.i&&!e.t&&e.r<14&&e.o.isMesh;});V18.tick=0;V18.px=.013;V18.spr=[];G.traverse(function(o){if(o.isSprite)V18.spr.push(o);});V18.stat=st;}
var _v18p=new THREE.Vector3();
function v18Frame(){hsFrame();if(!V18.on)return;_v18p.copy(cam.position);for(var i=0;i<V18.bks.length;i++){var b=V18.bks[i],d=b.s.center.distanceTo(_v18p)-b.s.radius,f=d>V18.near?1:0,k;b.d=d;
    if(f!==b.far){b.far=f;for(k=0;k<b.L.length;k++)b.L[k].visible=!f;b.bb.visible=!!f;}
    var sv=d<V18.small;if(sv!==b.sv){b.sv=sv;for(k=0;k<b.sm.length;k++)b.sm[k].visible=sv;}}
  // 太小（不到約 6 個像素）的單件物品不畫（路牌、小屋細件…）：用 layers 開關，不跟各賽道自己的 visible 打架；每格只檢查 1/8
  var L=V18.sml,n=L.length;for(var j=V18.tick++&7;j<n;j+=8){var e=L[j],m=e.c.distanceTo(_v18p)*V18.px>e.r?0:1;if(e.o.layers.mask!==m)e.o.layers.mask=m;}}
// 後照鏡用：只留 150 m 內的路／護欄／近樹；地形塊 500 m；遠山、天空照畫
function v18Mir(on,p){var H=V18.hid,i;if(!on){for(i=0;i<H.length;i++)H[i].visible=true;H.length=0;return;}
  if(!V18.on)return;for(i=0;i<V18.mir.length;i++){var e=V18.mir[i];if(!e.o.visible||e.big)continue;var d=e.c.distanceTo(p)-e.r;if(d>(e.i?12:e.t?420:130)){e.o.visible=false;H.push(e.o);}}
  for(i=0;i<smoke.length;i++)if(smoke[i].visible){smoke[i].visible=false;H.push(smoke[i]);}for(i=0;i<jets.length;i++)if(jets[i].visible){jets[i].visible=false;H.push(jets[i]);}   // v18.3：煙就在鏡子正前方，會把鏡子整片蓋白，也多畫一次 → 鏡子裡不畫
  for(i=0;i<V18.spr.length;i++){var o=V18.spr[i];if(o.visible){o.visible=false;H.push(o);}}   // 蒸氣在後照鏡裡太小，不畫
}
