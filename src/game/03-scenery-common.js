/* ---------- 陽金公路場景（v8 原樣，放進群組） ---------- */
/* ================= v10 試作：陽金公路起點「小油坑段」（s=0～520 m）寫實場景 =================
   PBR 路面／排水溝／草坡／岩壁、W 型護欄＋立柱、反光導標、電線桿＋電線、
   InstancedMesh 闊葉樹／柳杉／灌木／芒草（風吹擺動）、遠處片狀樹林（LOD）、谷地延伸坡面。
   v10b：推廣到陽金公路全線（分區建立、看不到的區塊自動隱藏）。 */
var v10U={time:{value:0}};
var V10IMG={};
function v10img(k,cb){var im=V10IMG[k];
  if(!im){im=V10IMG[k]=new Image();im._cb=[];im.onload=function(){im._ok=true;var a=im._cb;im._cb=[];a.forEach(function(f){f(im);});};im.src='data:image/webp;base64,'+V10TEX[k];}
  if(im._ok)cb(im);else im._cb.push(cb);}
function v10tex(k,srgb){var t=new THREE.Texture();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=MAXANI;if(srgb)t.encoding=THREE.sRGBEncoding;
  v10img(k,function(im){t.image=im;t.needsUpdate=true;});return t;}
function v10hash(a){return hash(a*1.731+.37);}
function lin(v){return Math.pow(v,2.2);}
// 把 ShaderChunk 展開後再替換（onBeforeCompile 拿到的是還沒展開的 #include）
function chunk(name,rep){var s=THREE.ShaderChunk[name];for(var i=0;i<rep.length;i+=2)s=s.split(rep[i]).join(rep[i+1]);return s;}
function v10setup(mat,key,fn){mat.onBeforeCompile=function(s){THREE.Material.prototype.onBeforeCompile.call(this,s);fn(s);};mat.customProgramCacheKey=function(){return key;};return mat;}

// ---------- 小工具：自訂網格（位置、UV、顏色、岩石混合度） ----------
function v10grid(rows,cols,fn){var R=rows.length,Cn=cols.length,n=R*Cn,pos=new Float32Array(n*3),uv=new Float32Array(n*2),col=new Float32Array(n*3),bl=new Float32Array(n),idx=[],o={};
  for(var r=0;r<R;r++)for(var c=0;c<Cn;c++){var k=r*Cn+c;o.bl=0;o.r=o.g=o.b=1;fn(rows[r],cols[c],o,r,c);pos[k*3]=o.x;pos[k*3+1]=o.y;pos[k*3+2]=o.z;uv[k*2]=o.u;uv[k*2+1]=o.v;col[k*3]=o.r;col[k*3+1]=o.g;col[k*3+2]=o.b;bl[k]=o.bl;}
  for(r=0;r<R-1;r++)for(c=0;c<Cn-1;c++){var a=r*Cn+c,b=a+1,e=a+Cn,d=e+1;idx.push(a,b,e,b,d,e);}
  // 讓正面朝上（法線 y>0）
  var ax=pos[idx[1]*3]-pos[idx[0]*3],az=pos[idx[1]*3+2]-pos[idx[0]*3+2],bx=pos[idx[2]*3]-pos[idx[0]*3],bz=pos[idx[2]*3+2]-pos[idx[0]*3+2];
  if(az*bx-ax*bz<0)for(var q=0;q<idx.length;q+=3){var t=idx[q+1];idx[q+1]=idx[q+2];idx[q+2]=t;}
  var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('bl',new THREE.BufferAttribute(bl,1));g.setIndex(idx);g.computeVertexNormals();return g;}

// ---------- 合併幾何（含頂點色），樹木用 ----------
function v10merge(list){var Pp=[],Nn=[],Cc=[],Uu=[];
  list.forEach(function(it){var g=it.g.index?it.g.toNonIndexed():it.g,p=g.attributes.position.array,n=g.attributes.normal.array,uv=g.attributes.uv?g.attributes.uv.array:null;
    for(var k=0,j=0;k<p.length;k+=3,j+=2){var x=p[k],y=p[k+1],z=p[k+2],nx=n[k],ny=n[k+1],nz=n[k+2];
      if(it.blob){var dx=x-it.c[0],dy=y-it.c[1],dz=z-it.c[2],L=Math.sqrt(dx*dx+dy*dy+dz*dz)||1,j2=1+(hash(x*13.1+y*7.7+z*3.3)-.5)*.34;
        x=it.c[0]+dx*j2;y=it.c[1]+dy*j2*.86;z=it.c[2]+dz*j2;nx=dx/L;ny=dy/L;nz=dz/L;}
      Pp.push(x,y,z);Nn.push(nx,ny,nz);var cl=it.col(x,y,z);Cc.push(cl[0],cl[1],cl[2]);Uu.push(uv?uv[j]:0,uv?uv[j+1]:0);}});
  var G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(Pp,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));
  G.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(Uu,2));G.computeBoundingSphere();return G;}
function v10cyl(r0,r1,h,y,seg){var g=new THREE.CylinderGeometry(r0,r1,h,seg||6,1,true);g.translate(0,y,0);return g;}
function v10cone(r,h,y,seg){var g=new THREE.ConeGeometry(r,h,seg||8,1,true);g.translate(0,y,0);return g;}
function v10ico(r,c,det){var g=new THREE.IcosahedronGeometry(r,det===undefined?0:det);g.translate(c[0],c[1],c[2]);return g;}
var BARK=function(){return [lin(.30),lin(.23),lin(.17)];};
function leafCol(base,y0,y1){return function(x,y){var a=Math.min(1,Math.max(0,(y-y0)/(y1-y0)));var k=.45+.55*a;return [base[0]*k,base[1]*k,base[2]*k];};}
function geoBroad(){var G=[{g:v10cyl(.12,.2,2.8,1.4,5),col:BARK}],B=[[0,3.5,0,1.65],[.95,3.0,.35,1.15],[-.85,3.1,-.45,1.2],[.15,4.35,.25,1.05]];
  B.forEach(function(b){G.push({g:v10ico(b[3],b),blob:true,c:b,col:leafCol([lin(.27),lin(.38),lin(.17)],2.0,5.2)});});return v10merge(G);}
function geoCedar(){var G=[{g:v10cyl(.09,.17,2.2,1.1,6),col:BARK}],L=[[1.15,2.7,2.4],[.95,2.4,3.6],[.75,2.1,4.7],[.5,1.8,5.7],[.28,1.3,6.5]];
  L.forEach(function(l){G.push({g:v10cone(l[0],l[1],l[2],7),col:leafCol([lin(.16),lin(.30),lin(.17)],1.2,7.2)});});return v10merge(G);}
function geoShrub(){var G=[],B=[[0,.55,0,.72],[.5,.42,.2,.55],[-.45,.45,-.15,.58]];
  B.forEach(function(b){G.push({g:v10ico(b[3],b),blob:true,c:b,col:leafCol([lin(.29),lin(.37),lin(.18)],0,1.2)});});return v10merge(G);}
// 芒草：細長葉片（貼圖左半＝實心）＋銀白花穗（貼圖右半＝羽毛狀，alphaTest）
function geoSusuki(){var Pp=[],Cc=[],Uu=[],Nn=[];
  function quad(a,b,c,d,ua,cl){[a,b,c,b,d,c].forEach(function(p,k){Pp.push(p[0],p[1],p[2]);Nn.push(0,1,0);Cc.push(cl[0],cl[1],cl[2]);var q=[[0,0],[1,0],[0,1],[1,0],[1,1],[0,1]][k];Uu.push(ua[0]+q[0]*(ua[1]-ua[0]),q[1]);});}
  for(var b=0;b<10;b++){var a=b/10*6.283+hash(b*3.1)*.6,lean=.25+hash(b*5.3)*.45,h=.9+hash(b*7.7)*.7,w=.035,cx=Math.cos(a),cz=Math.sin(a),px=-cz*w,pz=cx*w;
    var p0=[0,0,0],p1=[cx*lean*.35*h,h*.55,cz*lean*.35*h],p2=[cx*lean*1.1*h,h*.92,cz*lean*1.1*h];
    var g1=[lin(.33+.08*hash(b)),lin(.44),lin(.22)],g2=[lin(.55),lin(.54),lin(.34)];
    quad([p0[0]-px,0,p0[2]-pz],[p0[0]+px,0,p0[2]+pz],[p1[0]-px*.8,p1[1],p1[2]-pz*.8],[p1[0]+px*.8,p1[1],p1[2]+pz*.8],[0,.45],g1);
    quad([p1[0]-px*.8,p1[1],p1[2]-pz*.8],[p1[0]+px*.8,p1[1],p1[2]+pz*.8],[p2[0],p2[1],p2[2]],[p2[0]+px*.1,p2[1],p2[2]+pz*.1],[0,.45],g2);}
  for(var f=0;f<6;f++){var a2=f/6*6.283+.3,lean2=.12+hash(f*9.1)*.25,h2=1.45+hash(f*4.4)*.55,cx2=Math.cos(a2),cz2=Math.sin(a2),pw=.075;
    var base=[cx2*lean2*h2*.8,h2*.78,cz2*lean2*h2*.8],top=[cx2*lean2*h2*1.35,h2*1.12,cz2*lean2*h2*1.35],cl=[lin(.74),lin(.69),lin(.66)];
    [0,1.57].forEach(function(r){var px2=Math.cos(a2+r+1.57)*pw,pz2=Math.sin(a2+r+1.57)*pw;
      quad([base[0]-px2,base[1],base[2]-pz2],[base[0]+px2,base[1],base[2]+pz2],[top[0]-px2,top[1],top[2]-pz2],[top[0]+px2,top[1],top[2]+pz2],[.5,1],cl);});
    quad([0,0,0],[.02,0,.02],[base[0],base[1],base[2]],[base[0]+.02,base[1],base[2]+.02],[0,.45],[lin(.55),lin(.52),lin(.38)]);}
  var G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(Pp,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));
  G.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(Uu,2));G.computeBoundingSphere();return G;}
var susukiTex=null;
function getSusukiTex(){if(susukiTex)return susukiTex;susukiTex=cvs(128,128,function(g,w,h){g.clearRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(0,0,w/2,h);
  for(var i=0;i<260;i++){var y=Math.random()*h*.95,x=w*.75+(Math.random()-.5)*(10+y/h*40),L=6+Math.random()*16;g.strokeStyle='rgba(255,255,255,'+(.6+Math.random()*.4)+')';g.lineWidth=1+Math.random()*1.5;
    g.beginPath();g.moveTo(w*.75,y);g.quadraticCurveTo((x+w*.75)/2,y-L*.3,x,y-L);g.stroke();}
  g.fillRect(w*.75-1.5,0,3,h);});return susukiTex;}
// 風：依高度擺動（instance 位置當相位）
var LEAFN='float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\n'+
  'float ln3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}\n';
function windMat(mat,H,amp,key,leafy){return v10setup(mat,key,function(s){s.uniforms.uTime=v10U.time;
  if(leafy){s.vertexShader='varying vec3 vLW;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n#ifdef USE_INSTANCING\nvLW=(modelMatrix*instanceMatrix*vec4(transformed,1.0)).xyz;\n#else\nvLW=(modelMatrix*vec4(transformed,1.0)).xyz;\n#endif');
    s.fragmentShader='varying vec3 vLW;\n'+LEAFN+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat lnA=ln3(vLW*2.1),lnB=ln3(vLW*5.3+3.7);float lnD=ln3(vLW*13.0+1.3);diffuseColor.rgb*=(.34+.5*lnA+.4*lnB)*(.55+.9*lnD);diffuseColor.r*=1.0+.25*(lnA-.4);\nfloat lnE=abs(dot(normalize(vNormal),normalize(vViewPosition)));if(lnE<.42*lnD+.10*lnB&&vLW.y>-1e4)discard;')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+vec3(lnA-.5,lnB-.5,lnA*lnB-.25)*1.4);');}
  s.vertexShader='uniform float uTime;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+
   '#ifdef USE_INSTANCING\nvec3 ip=vec3(instanceMatrix[3][0],instanceMatrix[3][1],instanceMatrix[3][2]);\n#else\nvec3 ip=vec3(0.0);\n#endif\n'+
   'float hw=clamp(position.y/'+H.toFixed(2)+',0.0,1.5);float ph=uTime*1.7+ip.x*.11+ip.z*.13;'+
   'float sw=(sin(ph)*.55+sin(ph*2.3+1.7)*.3+sin(ph*.47+.5)*.45)*hw*hw*'+amp.toFixed(3)+';transformed.x+=sw;transformed.z+=sw*.6;');});}
// 遠景片狀樹（圓柱型看板：永遠直立面向相機）
function billboardMat(tex){var m=new THREE.MeshBasicMaterial({map:tex,alphaTest:.5,vertexColors:false,side:THREE.DoubleSide});
  return v10setup(m,'v10bb',function(s){s.vertexShader=s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvUv.x=vUv.x*.5+(instanceMatrix[0][0]<0.0?.5:0.0);').replace('#include <project_vertex>',
   'vec4 cW=modelMatrix*instanceMatrix*vec4(0.0,0.0,0.0,1.0);float sx=length(instanceMatrix[0].xyz),sy=length(instanceMatrix[1].xyz);'+
   'vec4 mvPosition=viewMatrix*cW;vec3 upV=(viewMatrix*vec4(0.0,1.0,0.0,0.0)).xyz;vec3 rtV=normalize(cross(upV,vec3(0.0,0.0,1.0)));'+
   'mvPosition.xyz+=rtV*position.x*sx+upV*position.y*sy;gl_Position=projectionMatrix*mvPosition;');});}
var bbTex=null;
function getBBTex(){if(bbTex)return bbTex;bbTex=cvs(256,128,function(g,w,h){g.clearRect(0,0,w,h);var i,x,y,r;
  // 左：闊葉樹叢
  g.fillStyle='#3b2a1e';g.fillRect(60,92,8,36);
  for(i=0;i<70;i++){x=64+(Math.random()-.5)*92;y=62+(Math.random()-.5)*70;r=9+Math.random()*14;var l=y<50?1:0;
    g.fillStyle='rgb('+(38+Math.random()*30+l*24)+','+(66+Math.random()*36+l*30)+','+(32+Math.random()*16)+')';g.beginPath();g.arc(x,y,r,0,6.283);g.fill();}
  // 右：柳杉
  g.fillStyle='#3b2a1e';g.fillRect(189,96,6,32);
  for(i=0;i<9;i++){var yy=12+i*10,ww=8+i*5.2;g.fillStyle='rgb('+(26+i*2)+','+(52+i*3)+','+(32+i)+')';g.beginPath();g.moveTo(192,yy-6);g.lineTo(192-ww,yy+16);g.lineTo(192+ww,yy+16);g.closePath();g.fill();}});
  return bbTex;}


// 合併同材質的索引幾何（位置、UV、顏色、bl、法線）→ 減少 draw call
function v10mergeIdx(list){if(!list.length)return null;if(list.length===1)return list[0];var names=['position','normal','uv','color','bl'],tot=0,ti=0;list.forEach(function(g){tot+=g.attributes.position.count;ti+=g.index.count;});
  var out=new THREE.BufferGeometry(),idx=new (tot>65535?Uint32Array:Uint16Array)(ti),off=0,io=0;
  names.forEach(function(n){var sz=list[0].attributes[n].itemSize,arr=new Float32Array(tot*sz),o=0;list.forEach(function(g){arr.set(g.attributes[n].array,o);o+=g.attributes[n].array.length;});out.setAttribute(n,new THREE.BufferAttribute(arr,sz));});
  list.forEach(function(g){var a=g.index.array;for(var k=0;k<a.length;k++)idx[io++]=a[k]+off;off+=g.attributes.position.count;});out.setIndex(new THREE.BufferAttribute(idx,1));out.computeBoundingSphere();return out;}

// 把群組裡的一般網格（非 Instanced）依材質合併，烘焙世界座標 → 大幅減少 draw call
function v10bake(root){root.updateMatrixWorld(true);var groups={},kill=[];
  root.traverse(function(o){if(!o.isMesh||o.isInstancedMesh||o.isSprite||Array.isArray(o.material))return;var g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
    var names=Object.keys(g.attributes).filter(function(n){return n==='position'||n==='normal'||n==='uv';});if(names.length<3)return;
    g.applyMatrix4(o.matrixWorld);var key=o.material.uuid+'|'+(o.castShadow?1:0);(groups[key]||(groups[key]={m:o.material,c:o.castShadow,r:o.receiveShadow,l:[]})).l.push(g);kill.push(o);});
  kill.forEach(function(o){o.parent.remove(o);});
  var out=[];Object.keys(groups).forEach(function(k){var G=groups[k],tot=0;G.l.forEach(function(g){tot+=g.attributes.position.count;});var mg=new THREE.BufferGeometry();
    ['position','normal','uv'].forEach(function(n){var sz=n==='uv'?2:3,arr=new Float32Array(tot*sz),o=0;G.l.forEach(function(g){arr.set(g.attributes[n].array,o);o+=g.attributes[n].array.length;});mg.setAttribute(n,new THREE.BufferAttribute(arr,sz));});
    mg.computeBoundingSphere();var m=new THREE.Mesh(mg,G.m);m.castShadow=G.c;m.receiveShadow=true;root.add(m);out.push(m);});return out;}

/* v18 路面：原本的柏油貼圖再加（全部用公式算，不加貼圖、不加面數）
   ・大範圍深淺（5～30 m）打破重複感；每 24 m 一格隨機補丁（新柏油較黑、邊緣封縫）
   ・輪跡：車輪常走的兩道較亮較滑
   ・彎道胎痕：頂點屬性 bl＝彎的程度（v18Opt 依路線曲率填），成對的黑色弧線
   ・夜晚：路燈、對手尾燈在路面拉長的淡淡倒影 */
function v18Road(mat,ns,RL){return v10setup(mat,'v18road',function(s){s.uniforms.uNS={value:ns};s.uniforms.uRL={value:RL};
  s.vertexShader='attribute float bl;varying float vBl;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBl=bl;');
  s.fragmentShader='uniform vec2 uNS;uniform float uRL;varying float vBl;float rGl=0.0;\n'+
   'float rH(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}\n'+
   'float rN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(rH(i),rH(i+vec2(1,0)),f.x),mix(rH(i+vec2(0,1)),rH(i+vec2(1,1)),f.x),f.y);}\n'+
   'float rMk(float x,float w,float fw){return clamp((w-abs(x))/fw+.5,0.0,1.0);}\n'+
   s.fragmentShader.replace('#include <map_fragment>',chunk('map_fragment',[])+'\n'+
    'float rx=vUv.x*10.62-5.0,rs=vUv.y*uRL;float rf=max(fwidth(rx),.012);\n'+
    'float rn=rN(vec2(rx*.22,rs*.06))*.6+rN(vec2(rx*.9+9.0,rs*.21))*.4;float rP=1.0;\n'+
    'vec2 rc=vec2(step(0.0,rx),floor(rs/24.0));float rr=rH(rc+3.7);if(rr>.62){float r2=rH(rc+9.1),r3=rH(rc+5.3);vec2 pc=vec2((rc.x-.5)*4.9,(rc.y+.25+.5*r2)*24.0),hs=vec2(1.1+r3*1.2,2.0+r2*7.0);vec2 pe=abs(vec2(rx,rs)-pc)-hs;float pd=max(pe.x,pe.y);\n'+
    'float pi=smoothstep(.04+rf,-.04-rf,pd);float tone=r3>.5?.70:1.14;rP*=mix(1.0,tone,pi);rP*=1.0-.45*smoothstep(.05+rf,.0,abs(pd));}\n'+
    'float wt=exp(-pow((abs(abs(rx)-2.5)-.78)*2.6,2.0));\n'+   // 兩個車道各兩道輪跡
    'float sk=0.0;if(vBl>.02&&fogDepth<70.0){for(int k=0;k<2;k++){float fk=float(k);float sg=step(.33,rN(vec2(rs*.021+fk*17.0,fk*3.1)));float x0=-1.9+fk*2.7+1.5*sin(rs*.031+fk*2.1)+.5*sin(rs*.083+fk);float w=.085+.05*rN(vec2(rs*.5,fk));\n'+
    'float a=max(rMk(rx-x0,w,rf),rMk(rx-x0-1.46,w*.85,rf));sk=max(sk,a*sg*(.55+.45*rN(vec2(rs*2.2,fk*7.0))));}sk*=vBl*smoothstep(70.0,45.0,fogDepth);}\n'+
    'diffuseColor.rgb*=rP*(.78+.44*rn)*(1.0+.10*wt)*(1.0-.62*sk);rGl=wt*.5+sk*.5+(rP<.8?.25:0.0);\n')
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor*=1.0-.22*rGl;')
   .replace('#include <normal_fragment_maps>',chunk('normal_fragment_maps',['texture2D( normalMap, vUv )','texture2D( normalMap, vUv*uNS )']))
   .replace('#include <fog_fragment>','\n#if defined( USE_FOG ) && !defined( NO_NL )\nif(uNL>.5){vec3 V=normalize(vFogW),Nr=normalize((vec4(normal,0.0)*viewMatrix).xyz);Nr=normalize(mix(vec3(0.0,1.0,0.0),Nr,.35));vec3 R=reflect(V,Nr);float gz=pow(1.0-max(-V.y,0.0),4.0);vec3 rf3=vec3(0.0),P=vFogW+uCw;\n'+
    'for(int j=0;j<4;j++){if(uLm[j].w<.01)continue;vec3 L=normalize(uLm[j].xyz-P);float cr=R.x*L.z-R.z*L.x,de=R.y-L.y;rf3+=vec3(1.0,.62,.28)*exp(-cr*cr*160.0-de*de*9.0)*step(0.0,dot(R.xz,L.xz))*min(uLm[j].w,1.0);}\n'+
    'for(int i=0;i<2;i++){if(uHp[i].w<.01)continue;vec3 q=uHp[i].xyz-uHd[i]*4.3-P;float fd=dot(R.xz,q.xz);if(fd<0.0)continue;for(int e=0;e<2;e++){vec3 L=normalize(q+vec3(-uHd[i].z,0.12,uHd[i].x)*(float(e)*1.3-.65));float cr=R.x*L.z-R.z*L.x,de=R.y-L.y;rf3+=vec3(1.0,.07,.03)*exp(-cr*cr*700.0-de*de*14.0)*(.5+(i==0?uTlp.x:uTlp.y)*1.6)*smoothstep(60.0,4.0,length(q));}}\n'+
    'gl_FragColor.rgb+=rf3*gz*(.16+.20*rGl)*(uNL>1.5?1.6:1.0);}\n#endif\n#include <fog_fragment>');});}

/* v10c：v10 共用材質／貼圖／植物幾何（陽金、仰德共用；只建一次） */
var V10M=null;
function v10mats(){if(V10M)return V10M;var q,i,k;
  // ---------- 材質 ----------
  var grassC=v10tex('grass_c',true),grassN=v10tex('grass_n'),grassR=v10tex('grass_r'),rockC=v10tex('rock_c',true),rockN=v10tex('rock_n'),rockR=v10tex('rock_r');
  var concC=v10tex('conc_c',true),concN=v10tex('conc_n'),concR=v10tex('conc_r'),asphN=v10tex('asph_n');
  var terMat=new THREE.MeshStandardMaterial({map:grassC,normalMap:grassN,roughnessMap:grassR,roughness:1,metalness:0,vertexColors:true});
  // 地形：三平面投影（依世界座標 X/Y/Z 三個方向取樣再依法線混合）→ 陡峭山壁不會拉長成條紋
  v10setup(terMat,'v10ter3',function(s){s.uniforms.rockC={value:rockC};s.uniforms.rockN={value:rockN};s.uniforms.rockR={value:rockR};
    s.vertexShader='attribute float bl;varying float vBl;varying vec3 vWP;varying vec3 vWN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBl=bl;vWP=(modelMatrix*vec4(transformed,1.0)).xyz;vWN=normalize(mat3(modelMatrix)*objectNormal);');
    var TP='uniform sampler2D rockC;uniform sampler2D rockN;uniform sampler2D rockR;varying float vBl;varying vec3 vWP;varying vec3 vWN;\nfloat vH3(vec3 p){p=fract(p*.3183099+.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float vWPn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(vH3(i),vH3(i+vec3(1,0,0)),f.x),mix(vH3(i+vec3(0,1,0)),vH3(i+vec3(1,1,0)),f.x),f.y),mix(mix(vH3(i+vec3(0,0,1)),vH3(i+vec3(1,0,1)),f.x),mix(vH3(i+vec3(0,1,1)),vH3(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'+
      // 遠景高度場（TILE_FLAT）：俯視投影 1 次取樣；路旁山壁：俯視＋側面，只在需要時才多取樣（省效能）
      // v10c：俯視投影改成兩次取樣（第二次旋轉約 63°、放大 1.37 倍）再混合 → 草葉不再朝同一方向
      'const mat2 RG=mat2(.454,.891,-.891,.454);vec4 topT(sampler2D t,vec2 p){float k=.5+.22*sin(p.x*.61+p.y*.37);return mix(texture2D(t,p),texture2D(t,RG*p*1.37+.31),k);}\n'+
      'vec3 topN(sampler2D t,vec2 p){float k=.5+.22*sin(p.x*.61+p.y*.37);vec3 a=texture2D(t,p).xyz*2.0-1.0,b=texture2D(t,RG*p*1.37+.31).xyz*2.0-1.0;b.xy=b.xy*RG;return mix(a,b,k);}\n'+
      '#ifdef TILE_FLAT\nvec4 tri(sampler2D t,float sc){return topT(t,vWP.xz*sc);}\nvec3 triN(sampler2D t,float sc){vec3 b=topN(t,vWP.xz*sc);vec3 n=normalize(vWN);b=vec3(b.xy+n.xz,n.y);return normalize(b.xzy);}\n#else\n'+
      'vec3 tw(){vec3 n=abs(normalize(vWN));float wy=smoothstep(.5,.85,n.y),wx=smoothstep(-.18,.18,n.x-n.z)*(1.0-wy);return vec3(wx,wy,(1.0-wy)-wx);}\n'+
      'vec4 tri(sampler2D t,float sc){vec3 w=tw();vec4 c=vec4(0.0);if(w.x>.01)c+=texture2D(t,vWP.zy*sc)*w.x;if(w.y>.01)c+=topT(t,vWP.xz*sc)*w.y;if(w.z>.01)c+=texture2D(t,vWP.xy*sc)*w.z;return c/max(.001,(w.x>.01?w.x:0.0)+(w.y>.01?w.y:0.0)+(w.z>.01?w.z:0.0));}\n'+
      'vec3 triN(sampler2D t,float sc){vec3 w=tw(),n=normalize(vWN),r=vec3(0.0);'+
      'if(w.x>.01){vec3 a=texture2D(t,vWP.zy*sc).xyz*2.0-1.0;a=vec3(a.xy+n.zy,n.x);r+=a.zyx*w.x;}'+
      'if(w.y>.01){vec3 b=topN(t,vWP.xz*sc);b=vec3(b.xy+n.xz,n.y);r+=b.xzy*w.y;}'+
      'if(w.z>.01){vec3 c=texture2D(t,vWP.xy*sc).xyz*2.0-1.0;c=vec3(c.xy+n.xy,n.z);r+=c.xyz*w.z;}return normalize(r+n*.001);}\n#endif\n';
    s.fragmentShader=TP+s.fragmentShader
      .replace('#include <map_fragment>','vec4 texelColor;float tFar=fogDepth;if(tFar<120.0){texelColor=tri(map,.29);if(vBl>.004)texelColor=mix(texelColor,tri(rockC,.4),vBl);}else{texelColor=texture2D(map,vWP.xz*.17);if(vBl>.004)texelColor=mix(texelColor,texture2D(rockC,vWP.xz*.2+vWP.y*.2),vBl);}texelColor=mapTexelToLinear(texelColor);diffuseColor*=texelColor;\n#ifndef TILE_FLAT\n{float dn=length(vFogW);if(dn<36.0){vec3 an=abs(vWN);vec2 dp=an.y>.72?vWP.xz:(an.x>an.z?vWP.zy:vWP.xy);float dl=dot(texture2D(map,dp*1.23).rgb,vec3(.35,.5,.15))*3.4;float mc=.72+.56*vWPn(vWP*.35);diffuseColor.rgb*=mix(1.0,clamp(dl,.35,1.9)*mc,.62*smoothstep(36.0,12.0,dn));}}\n#else\n{float dn=length(vFogW);if(dn<700.0){float na=vWPn(vWP*vec3(.045,.02,.045)),nb=vWPn(vWP*vec3(.31,.1,.31));diffuseColor.rgb*=mix(1.0,(.62+.5*na+.34*nb),smoothstep(700.0,250.0,dn));diffuseColor.r*=1.0+.35*(na-.5)*smoothstep(700.0,250.0,dn);}}\n#endif\n')
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.95,.82,vBl);\n')
      .replace('#include <normal_fragment_maps>','\n#ifdef USE_NORMALMAP\nif(tFar<80.0){vec3 wn=triN(normalMap,.29);if(vBl>.004)wn=normalize(mix(wn,triN(rockN,.4),vBl));wn=normalize(mix(normalize(vWN),wn,.85*smoothstep(80.0,45.0,tFar)));normal=normalize((viewMatrix*vec4(wn,0.0)).xyz);}\n#endif\n');});
  var terMatT=new THREE.MeshStandardMaterial({map:grassC,roughness:.95,metalness:0,vertexColors:true,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:2});terMatT.defines={TILE_FLAT:1};terMatT.onBeforeCompile=terMat.onBeforeCompile;terMatT.customProgramCacheKey=terMat.customProgramCacheKey;
  function normScale(mat,ns,key){return v10setup(mat,key,function(s){s.uniforms.uNS={value:ns};
    s.fragmentShader='uniform vec2 uNS;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',chunk('normal_fragment_maps',['texture2D( normalMap, vUv )','texture2D( normalMap, vUv*uNS )']));});}
  // 路面 canvas（同試作：柏油骨材＋輕微補丁＋封縫＋輪跡＋磨損標線；48 m 一張；橫向含下坡側路肩）
  var RW=512,RH=2048,RLEN=48,rc=document.createElement('canvas');rc.width=RW;rc.height=RH;var g=rc.getContext('2d');
  var rr=document.createElement('canvas');rr.width=256;rr.height=1024;var gr=rr.getContext('2d');g.fillStyle='#34363a';g.fillRect(0,0,RW,RH);gr.fillStyle='#e0e0e0';gr.fillRect(0,0,256,1024);
  var roadTexP=new THREE.CanvasTexture(rc);roadTexP.encoding=THREE.sRGBEncoding;roadTexP.wrapS=THREE.ClampToEdgeWrapping;roadTexP.wrapT=THREE.RepeatWrapping;roadTexP.anisotropy=MAXANI;
  var roadRP=new THREE.CanvasTexture(rr);roadRP.wrapS=THREE.ClampToEdgeWrapping;roadRP.wrapT=THREE.RepeatWrapping;
  v10img('asph_c',function(im){var x,y,jj,R0=v10hash,ppm=RW/10.62,CX=5*ppm;
    for(y=0;y<RH;y+=128)for(x=0;x<RW;x+=128)g.drawImage(im,x,y,128,128);
    [-3.4,-1.6,1.6,3.4].forEach(function(lat){var c=(lat+5)*ppm,gd=g.createLinearGradient(c-30,0,c+30,0);gd.addColorStop(0,'rgba(0,0,0,0)');gd.addColorStop(.5,'rgba(10,10,12,.18)');gd.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gd;g.fillRect(c-30,0,60,RH);
      var g2=gr.createLinearGradient(c/2-15,0,c/2+15,0);g2.addColorStop(0,'rgba(0,0,0,0)');g2.addColorStop(.5,'rgba(0,0,0,.18)');g2.addColorStop(1,'rgba(0,0,0,0)');gr.fillStyle=g2;gr.fillRect(c/2-15,0,30,1024);});
    // 補丁：顏色只略深一點、邊緣柔和（v10 試作那塊偏暗方形已改淡）
    for(jj=0;jj<5;jj++){var pw=(1.2+R0(jj*3.1)*2.2)*ppm,ph=(1+R0(jj*5.7)*2.5)*RH/RLEN,px=R0(jj*7.3)*(RW-pw),py=R0(jj*9.1)*(RH-ph);
      g.fillStyle='rgba(8,9,11,.07)';g.fillRect(px,py,pw,ph);g.strokeStyle='rgba(15,15,18,.28)';g.lineWidth=1.2;g.strokeRect(px,py,pw,ph);gr.fillStyle='rgba(0,0,0,.06)';gr.fillRect(px/2,py/2,pw/2,ph/2);}
    for(jj=0;jj<8;jj++){x=R0(jj*11.3)*RW;y=R0(jj*13.7)*RH;var pts=[[x,y]];for(q=0;q<10;q++){x+=(R0(jj*17+q)-.5)*28;y+=12+R0(jj*19+q)*26;pts.push([x,y]);}
      [[g,1],[gr,.5]].forEach(function(cc){var c=cc[0],sc=cc[1];c.strokeStyle=sc===1?'rgba(14,14,16,.55)':'rgba(0,0,0,.3)';c.lineWidth=(1.3+R0(jj)*1.4)*sc;c.beginPath();pts.forEach(function(p,n){if(n)c.lineTo(p[0]*sc,p[1]*sc);else c.moveTo(p[0]*sc,p[1]*sc);});c.stroke();});}
    [-2.5,2.5].forEach(function(lat){var c=(lat+5)*ppm;for(jj=0;jj<40;jj++){g.fillStyle='rgba(12,12,14,'+(.04+R0(jj+lat)*.07)+')';g.beginPath();g.ellipse(c+(R0(jj*2.1+lat)-.5)*30,R0(jj*3.3+lat)*RH,6+R0(jj)*14,10+R0(jj*1.3)*40,0,0,6.283);g.fill();}});
    var mk=document.createElement('canvas');mk.width=RW;mk.height=RH;var m=mk.getContext('2d');var edgeW=.15*ppm,cw=.12*ppm;
    m.fillStyle='rgba(236,236,230,1)';m.fillRect((5-4.75)*ppm,0,edgeW,RH);m.fillRect((5+4.75)*ppm-edgeW,0,edgeW,RH);m.fillStyle='rgba(236,186,10,1)';m.fillRect(CX-cw-.06*ppm,0,cw,RH);m.fillRect(CX+.06*ppm,0,cw,RH);
    m.globalCompositeOperation='destination-out';for(jj=0;jj<5200;jj++){var wx=[(5-4.68)*ppm,(5+4.68)*ppm,CX-.12*ppm,CX+.12*ppm][jj&3]+(R0(jj*1.7)-.5)*10,wy=R0(jj*2.9)*RH;m.fillStyle='rgba(0,0,0,'+(.25+R0(jj*3.7)*.75)+')';m.fillRect(wx,wy,1+R0(jj*4.1)*3.5,1+R0(jj*5.3)*6);}
    for(jj=0;jj<26;jj++){m.fillStyle='rgba(0,0,0,.55)';m.fillRect(0,R0(jj*6.1)*RH,RW,2+R0(jj)*10);}
    m.globalCompositeOperation='source-over';g.globalAlpha=.93;g.drawImage(mk,0,0);g.globalAlpha=1;gr.globalAlpha=.6;gr.drawImage(mk,0,0,256,1024);gr.globalAlpha=1;
    roadTexP.needsUpdate=true;roadRP.needsUpdate=true;});
  var roadMatP=v18Road(new THREE.MeshStandardMaterial({map:roadTexP,roughnessMap:roadRP,roughness:1,metalness:0,normalMap:asphN,normalScale:new THREE.Vector2(.9,.9)}),new THREE.Vector2(8,RLEN/1.25),RLEN);
  var concMat=normScale(new THREE.MeshStandardMaterial({map:concC,normalMap:concN,roughnessMap:concR,roughness:1,metalness:0,side:THREE.DoubleSide}),new THREE.Vector2(1,1),'v10conc');
  var concMatV=normScale(new THREE.MeshStandardMaterial({map:concC,normalMap:concN,roughnessMap:concR,roughness:1,metalness:0,color:C(0xd8d6d0)}),new THREE.Vector2(1,1),'v10conc');
  var railMat=new THREE.MeshStandardMaterial({color:C(0xc3c8cc),metalness:.75,roughness:.38,side:THREE.DoubleSide});
  var postMat=new THREE.MeshStandardMaterial({color:C(0x9aa0a6),metalness:.6,roughness:.5});
  var reflM=new THREE.MeshBasicMaterial({color:C(0xd08a1e)});
  var dlMat=new THREE.MeshStandardMaterial({color:C(0xeeeeea),roughness:.5});
  var poleM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8});
  var wireM=new THREE.LineBasicMaterial({color:C(0x24262a)});
  var leafM=function(k,amp,H){var m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0});m.envMapIntensity=.6;return windMat(m,H,amp,k,true);};
  var MB=leafM('v10wb',.10,5.5),MCd=leafM('v10wc',.07,7),MS=leafM('v10ws',.05,1.3),
      MG=windMat(new THREE.MeshStandardMaterial({vertexColors:true,map:getSusukiTex(),alphaTest:.45,side:THREE.DoubleSide,roughness:.8}),1.6,.24,'v10wg'),MBB=billboardMat(getBBTex());
  var GB=geoBroad(),GC=geoCedar(),GSh=geoShrub(),GSu=geoSusuki(),GBB=new THREE.PlaneGeometry(1,1).translate(0,.5,0);
  var poleG=v10merge([{g:v10cyl(.11,.15,9.6,4.8,8),col:function(){return [lin(.62),lin(.61),lin(.58)];}},
    {g:(function(){var b=new THREE.BoxGeometry(1.9,.1,.1);b.translate(0,8.9,0);return b;})(),col:function(){return [lin(.35),lin(.35),lin(.36)];}},
    {g:(function(){var b=new THREE.BoxGeometry(.5,.6,.35);b.translate(0,7.6,.2);return b;})(),col:function(){return [lin(.45),lin(.46),lin(.44)];}}]);
  var boxG=new THREE.BoxGeometry(1,1,1),postG=new THREE.BoxGeometry(.1,.8,.16),reflG=new THREE.BoxGeometry(.05,.1,.09),dlG=new THREE.CylinderGeometry(.055,.06,1.05,8);
  V10M={grassC:grassC,grassN:grassN,grassR:grassR,rockC:rockC,rockN:rockN,rockR:rockR,concC:concC,concN:concN,concR:concR,asphN:asphN,terMat:terMat,terMatT:terMatT,roadTexP:roadTexP,roadRP:roadRP,RLEN:RLEN,roadMatP:roadMatP,concMat:concMat,concMatV:concMatV,railMat:railMat,postMat:postMat,reflM:reflM,dlMat:dlMat,poleM:poleM,wireM:wireM,MB:MB,MCd:MCd,MS:MS,MG:MG,MBB:MBB,GB:GB,GC:GC,GSh:GSh,GSu:GSu,GBB:GBB,poleG:poleG,boxG:boxG,postG:postG,reflG:reflG,dlG:dlG};return V10M;}
/* v10c 修正：路面走廊淨空（離中心線 6.6 m 內、路面高度以上）的植物一律移除 —— 兩條賽道建好場景後各跑一次 */
var V10C_SWEEP={};
function v10cSweep(G,id){var HS={},CS=20,i;for(i=0;i<N;i++){var k=Math.floor(PX[i]/CS)+','+Math.floor(PZ[i]/CS);(HS[k]||(HS[k]=[])).push(i);}
  function near(x,z){var bd=1e18,bj=-1,c0=Math.floor(x/CS),c1=Math.floor(z/CS);for(var a=-1;a<=1;a++)for(var b=-1;b<=1;b++){var arr=HS[(c0+a)+','+(c1+b)];if(arr)for(var q=0;q<arr.length;q++){var j=arr[q],d=(x-PX[j])*(x-PX[j])+(z-PZ[j])*(z-PZ[j]);if(d<bd){bd=d;bj=j;}}}return bj<0?null:[bj,Math.sqrt(bd)];}
  var M=new THREE.Matrix4(),M2=new THREE.Matrix4(),c=new THREE.Color(),st={};G.updateMatrixWorld(true);
  G.traverse(function(o){if(!o.isInstancedMesh)return;var m=o.material,key=(m.hasOwnProperty('customProgramCacheKey')?m.customProgramCacheKey():'')+'';if(!/^v10(w|cw|bb)/.test(key))return;
    var g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();var bb=g.boundingBox,rr=Math.max(-bb.min.x,bb.max.x,-bb.min.z,bb.max.z),bb2=/^v10bb/.test(key),rm=0;
    for(var n=0;n<o.count;n++){o.getMatrixAt(n,M);var e=M.elements,sx=Math.hypot(e[0],e[1],e[2]),sy=Math.hypot(e[4],e[5],e[6]),x=e[12],y=e[13],z=e[14],r=bb2?sx*.5:rr*sx,nr=near(x,z);if(!nr)continue;
      if(nr[1]-r<(HWA?7.2+HWA[nr[0]]-HALF:7.2)&&y+bb.max.y*sy>PY[nr[0]]-.5){var L=o.count-1;o.getMatrixAt(L,M2);o.setMatrixAt(n,M2);if(o.instanceColor){o.getColorAt(L,c);o.setColorAt(n,c);}o.count--;n--;rm++;}}
    if(rm){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;st[key.split('|')[0]]=(st[key.split('|')[0]]||0)+rm;}});
  V10C_SWEEP[id]=st;return st;}
