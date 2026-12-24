/* ================= v18 車漆：整台車一個材質、一次繪圖 =================
   以前一台車 25 次繪圖（每種材質一個網格）；現在車身所有不發光的部分合併，用頂點屬性 aS（槽）查顏色／粗糙度／金屬感／亮光層。
   片段著色器再加：
   ・亮光層反射 cRefl()：假設路兩邊各有一排樹（離車 9 m），反射線打到樹牆的位置會隨里程移動 → 車開時反光會流動；夜晚換成路燈光點掠過
   ・車身明暗：離地越近、面朝下越暗；大平面用法線微彎，平板看起來有弧度
   ・車尾／車側細節（行李廂縫、保桿折線、車牌、門縫）用距離公式畫，不加面數、遠近都不會鋸齒
   ・尾燈的紅光照在車尾上 */
var CSLOT={body:0,roof:1,glass:2,black:3,trim:4,chrome:5,mesh:6,ti:7,red:8,tire:9,rim:10,cal:11,blur:12};
// 各車型車尾：tr＝行李廂蓋外框 [半寬,下緣y,上緣y,圓角]、bl＝保桿折線 y、pl＝車牌中心 y（0＝沒有）、dr＝門縫 x、dy＝門縫上下 y、cv＝平面彎曲程度
var V18R=[
 {tr:[.70,.485,1.6,.07],bl:.475,pl:.575,dr:[.32,9,9],dy:[.38,.86],cv:1,tl:[.585,.62]},
 {tr:[.76,.585,1.7,.10],bl:.50,pl:.655,dr:[-.60,-.03,-1.55],dy:[.45,.97],cv:1,tl:[.725,.60]},
 {tr:[.80,.60,1.9,.05],bl:.56,pl:.76,dr:[-.55,.03,-1.55],dy:[.44,1.03],cv:.8,tl:[.915,.74]},
 {tr:[.76,.575,1.8,.07],bl:.52,pl:.685,dr:[-.52,-.03,-1.42],dy:[.42,.97],cv:1,tl:[.85,.66]},
 {tr:[.80,.58,1.8,.05],bl:.53,pl:.71,dr:[-.53,.01,-1.5],dy:[.43,1.01],cv:.8,tl:[.86,.62]},
 {tr:[.78,.58,1.8,.08],bl:.52,pl:.71,dr:[-.55,.05,-1.6],dy:[.42,.97],cv:1,tl:[.862,.62]},
 {tr:[.66,.79,1.4,.10],bl:.60,pl:.665,dr:[9,9,9],dy:[.3,.8],cv:0,tl:[.885,.5]},
 {tr:[.76,.625,1.5,.06],bl:.60,pl:.70,dr:[9,9,9],dy:[.3,.8],cv:.25,tl:[.80,.58]},
 {tr:[9,9,9,.1],bl:.73,pl:0,dr:[9,9,9],dy:[.3,.8],cv:0,tl:[.77,.6]},
 {tr:[.80,.70,1.4,.05],bl:.60,pl:.63,dr:[9,9,9],dy:[.3,.8],cv:0,tl:[.80,.5]}];
// 全部車共用的環境（日夜、天空色）；每台車自己的：位置、路的方向、里程
var CENV={uNt:{value:0},uSkT:{value:new THREE.Vector3(.13,.30,.66)},uSkH:{value:new THREE.Vector3(.78,.86,.95)},uTrC:{value:new THREE.Vector3(.035,.07,.02)},uGrC:{value:new THREE.Vector3(.17,.17,.165)},uLpC:{value:new THREE.Vector3(3.4,2.3,1.1)}};
function cEnvSet(){var n=night;CENV.uNt.value=n?1:0;
  if(n){CENV.uSkT.value.set(.006,.011,.035);CENV.uSkH.value.set(.17,.095,.055);CENV.uTrC.value.set(.003,.005,.004);CENV.uGrC.value.set(.016,.017,.022);}
  else{CENV.uSkT.value.set(.13,.30,.66);CENV.uSkH.value.set(.80,.87,.95);CENV.uTrC.value.set(.035,.07,.02);CENV.uGrC.value.set(.17,.17,.165);}}
var CP_V='attribute float aS;uniform vec4 uPal[13];uniform vec4 uPar[13];varying vec4 vPal;varying vec4 vPar;varying float vS;varying vec3 vCP;varying vec3 vCN;varying vec3 vWP2;varying vec3 vAy;varying vec3 vAz;\n';
var CP_F='uniform float uNt;uniform vec3 uSkT;uniform vec3 uSkH;uniform vec3 uTrC;uniform vec3 uGrC;uniform vec3 uLpC;uniform vec4 uRd;uniform float uGar;uniform vec4 uTr;uniform vec4 uBl;uniform vec4 uDr;uniform vec4 uTl;uniform vec3 uCl;uniform float uWh;uniform float uPlt[8];\n'+
 'varying vec4 vPal;varying vec4 vPar;varying float vS;varying vec3 vCP;varying vec3 vCN;varying vec3 vWP2;varying vec3 vAy;varying vec3 vAz;\n'+
 'float cH(float n){return fract(sin(n*12.9898)*43758.5453);}float cN(float x){float i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(cH(i),cH(i+1.0),f);}\n'+
 'float cLine(float d,float w){float a=max(fwidth(d),1e-4);return clamp((w-abs(d))/a+.5,0.0,1.0)*min(1.0,w*2.0/a+.15);}\n'+
 // 反射：xz 分成「沿路」與「橫向」，打到離路 9 m 的樹牆
 'vec3 cRefl(vec3 R,float gl){\n'+
 'if(uGar>.5){float b=smoothstep(.45,.70,R.y)*smoothstep(1.02,.86,R.y);float sd=smoothstep(.17,.06,abs(R.y-.26))*smoothstep(.10,.5,abs(R.x));return vec3(.012,.015,.022)+vec3(1.5,1.6,1.8)*b+vec3(1.1,1.15,1.3)*sd+vec3(.05,.045,.02)*smoothstep(.0,-.3,R.y);}\n'+
 'float a=dot(R.xz,uRd.xy),l=dot(R.xz,vec2(-uRd.y,uRd.x));float t=min(9.0/max(abs(l),.09),100.0),h=1.0+R.y*t,s=uRd.z+a*t+(l>0.0?0.0:57.3);\n'+
 'float top=1.5+8.0*cN(s*.13)*cN(s*.41+7.0)+2.2*cN(s*1.1);float bl=(.25+t*.03)*gl;float m=(1.0-smoothstep(top-bl,top+bl,h));\n'+
 'vec3 c=mix(uSkH,uSkT,smoothstep(.0,.65,R.y));c=mix(c,uTrC*(.45+1.1*cN(s*1.7+h*.8)),m);c=mix(c,uGrC,smoothstep(.03,-.05-.05*gl,R.y));\n'+
 'if(uNt>.5){float ls=mod(s,42.0)-21.0;c+=uLpC*exp(-(ls*ls*.35+(h-7.5)*(h-7.5)*.5)/gl);}\n'+
 'return c;}\n';
// 3×5 點陣字（每列 3 位元，最下面一列在最低位）；車牌＝TPE-＋車號
var PF={T:[7,2,2,2,2],P:[7,5,7,4,4],E:[7,4,7,4,7],'-':[0,0,7,0,0],0:[7,5,5,5,7],1:[2,6,2,2,7],2:[7,1,7,4,7],3:[7,1,7,1,7],4:[5,5,7,1,1],5:[7,4,7,1,7],6:[7,4,7,5,7],7:[7,1,1,2,2],8:[7,5,7,5,7],9:[7,5,7,1,7]};
function plateG(t){return ('TPE-'+['0033','5005','0060','0045','0088','0350','0911','3636','6512','0280'][t]).split('').map(function(ch){var v=0,r=PF[ch];for(var i=0;i<5;i++)for(var b=0;b<3;b++)if(r[4-i]>>(2-b)&1)v+=Math.pow(2,i*3+b);return v;});}
// bl：1＝Blender 車身／輪子（多吃頂點遮蔽 aO）
function carMat(c,garage,bl){var T=TYPES[c.type],q=bl?V18B[c.type]:V18R[c.type],bc=new THREE.Color(c.color),lum=.3*bc.r+.59*bc.g+.11*bc.b,pal=[],par=[];
  function S(i,h,rough,met,env,coat,k){var cc=C(h);if(k)cc.multiplyScalar(k);pal[i]=new THREE.Vector4(cc.r,cc.g,cc.b,env);par[i]=new THREE.Vector4(rough,met,coat,0);}
  var pk=lum>.8?.56:(lum>.55?.62:.66),met=lum>.7?0:(T.met!==undefined?T.met*.5:.18);
  S(0,c.color,.42,met,1,1,pk);(function(v){var m=Math.min(v.x,v.y,v.z)*.55;if(lum<.8){v.x-=m;v.y-=m;v.z-=m;}})(pal[0]);if(c.type===0)S(1,0x111216,.3,.1,1,1);else{S(1,c.color,.42,met,1,1,pk);pal[1].copy(pal[0]);}
  if(T.gl)S(2,0xa8741c,.10,.9,1.6,1.6,.8);else S(2,0x07090c,.06,.0,1,2.6);
  S(3,0x101113,.62,0,.7,.12);S(4,c.trim,.38,.4,1,.4);S(5,0xd2d6dc,.18,1,1.2,.5);S(6,0x33363b,.4,.6,1,.2);S(7,0xb7a07a,.28,.95,1.3,.3);S(8,0x5a0508,.2,.1,1,1.4);
  S(9,0x0b0b0c,.92,0,.4,0);S(10,T.rim,.28,.75,1.1,.35);S(11,T.cal,.4,.5,1,.3);S(12,T.rim,.45,.6,.8,.15,.42);
  if(bl){S(7,0x9c9a96,.3,.9,1.1,.2);S(8,0x9a0c0e,.14,.05,1,1.6);if(T.gl)S(2,0xf09a14,.14,1,1.35,1.1);else S(2,0x07090c,.06,0,.6,.6);S(12,0xd6d6d2,.5,0,.8,.1);}
  var m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:1});
  var u={uPal:{value:pal},uPar:{value:par},uRd:{value:new THREE.Vector4(1,0,0,0)},uGar:{value:garage?1:0},uTr:{value:new THREE.Vector4(q.tr[0],q.tr[1],q.tr[2],q.tr[3])},uBl:{value:new THREE.Vector4(q.bl,q.pl,q.cv,T.Ln/2)},
    uDr:{value:new THREE.Vector4(q.dr[0],q.dr[1],q.dr[2],0)},uTl:{value:new THREE.Vector4(q.tl[0],q.tl[1],0,0)},uCl:{value:new THREE.Vector3(q.dy[0],q.dy[1],T.W/2)},uPlt:{value:plateG(c.type)},uWh:{value:0}};
  m.userData={cu:u};
  v10setup(m,'v18car'+(save.quality==='low'?'L':'')+(bl?'B'+bl:''),function(s){var k;for(k in u)s.uniforms[k]=u[k];for(k in CENV)s.uniforms[k]=CENV[k];
    s.vertexShader=CP_V+s.vertexShader.replace('#include <begin_vertex>','int cs=int(aS+.5);vPal=uPal[cs];vPar=uPar[cs];vS=aS;vCP=position;vCN=normal;vAy=normalize(normalMatrix*vec3(0.0,1.0,0.0));vAz=normalize(normalMatrix*vec3(0.0,0.0,1.0));vWP2=(modelMatrix*vec4(position,1.0)).xyz;\n#include <begin_vertex>');
    s.fragmentShader=CP_F+s.fragmentShader.replace('#include <color_fragment>',
      'vec3 cN0=normalize(vCN);diffuseColor.rgb*=vPal.rgb;float cAO=1.0,cGv=0.0,cPl=0.0;float isB=1.0-step(1.5,vS);float isW=step(8.5,vS)*uWh;\n'+
      'float rear=smoothstep(.45,.75,-cN0.x),side=smoothstep(.55,.8,abs(cN0.z));\n'+
      'if(isW<.5){cAO=mix(.34,1.0,smoothstep(.08,.66,vCP.y))*mix(.5,1.0,smoothstep(-.75,.15,cN0.y));\n'+
      'if(vS<.5){vec2 p=vec2(abs(vCP.z),vCP.y);vec2 c0=vec2(0.0,(uTr.y+uTr.z)*.5),hs=vec2(uTr.x,(uTr.z-uTr.y)*.5)-uTr.w;vec2 qd=abs(p-c0)-hs;float d=length(max(qd,0.0))+min(max(qd.x,qd.y),0.0)-uTr.w;\n'+
      'cGv=rear*cLine(d,.006);cGv=max(cGv,max(rear,side*step(abs(vCP.x),uBl.w))*cLine(vCP.y-uBl.x,.0045)*step(.0,abs(vCP.x)-uBl.w*.80));\n'+
      'float yk=step(uCl.x,vCP.y)*step(vCP.y,uCl.y);cGv=max(cGv,side*yk*max(cLine(vCP.x-uDr.x,.005),max(cLine(vCP.x-uDr.y,.005),cLine(vCP.x-uDr.z,.005))));\n'+
      'if(uBl.y>.1&&rear>.5){vec2 pq=vec2(vCP.z,vCP.y-uBl.y);vec2 e=abs(pq)-vec2(.185,.058);float dp=max(e.x,e.y),fw=max(fwidth(pq.x),1e-4);cPl=clamp(-dp/fw+.5,0.0,1.0);float fr=clamp(-(dp-.016)/fw+.5,0.0,1.0);\n'+
      'float gx=(pq.x+.155)/.0388,gi=floor(gx),gf=fract(gx);float gy=(pq.y+.034)/.068;float on=step(.0,gx)*step(gx,8.0)*step(.12,gf)*step(gf,.88)*step(.0,gy)*step(gy,1.0);\n'+
      'float cc3=min(2.0,floor((gf-.12)/.76*3.0)),rr5=min(4.0,floor(gy*5.0));float bit=step(.5,mod(floor(uPlt[int(clamp(gi,0.0,7.0))]/exp2(rr5*3.0+cc3)),2.0));float ink=on*bit*smoothstep(.02,.008,fw);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.02),fr);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.62,.63,.62),vec3(.03),ink),cPl);cPl=fr;}\n'+
      'diffuseColor.rgb*=1.0-.88*cGv;}}\n'+
      'else{float r=length(vCP.xy);cAO=mix(.55,1.0,smoothstep(.0,.3,r));if(vS<9.5){float an=atan(vCP.y,vCP.x);float tr=abs(vCP.z)<.09?1.0:0.0;diffuseColor.rgb*=1.0+.9*tr*step(.5,fract(an*9.0+abs(vCP.z)*9.0));}}\n')
     .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(vPar.x,.5,cPl);').replace('#include <metalnessmap_fragment>','float metalnessFactor=vPar.y*(1.0-cPl);')
     .replace('#include <normal_fragment_maps>','if(isW<.5&&vS<1.5){float fl=max(rear,side)*uBl.z;float bd=fl*((vCP.y-.68)*.85);float yb=(vCP.y-uBl.x)/.035;bd+=rear*(.42*exp(-(yb-1.0)*(yb-1.0))-.42*exp(-(yb+1.0)*(yb+1.0)));normal=normalize(normal+vAy*bd+vAz*rear*uBl.z*vCP.z*.42);}\n')
     .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',
      'if(uGar>.5){cAO=mix(cAO,1.0,.35);outgoingLight*=1.55;}outgoingLight*=cAO;vec3 Nw=normalize((vec4(normal,0.0)*viewMatrix).xyz),Vw=normalize(cameraPosition-vWP2);\n'+
      '#ifndef CP_LOW\nif(vPar.z>.02){vec3 Rw=reflect(-Vw,Nw);float fr=1.0-max(dot(Nw,Vw),0.0);fr=.055+.945*fr*fr*fr*fr*fr;vec3 rc=cRefl(Rw,1.0+vPar.x*2.0);\n'+
      'float k=min(1.0,fr*vPar.z)*(1.0-.9*cGv)*(1.0-cPl)*mix(.35,1.0,cAO);outgoingLight=outgoingLight*(1.0-k)+rc*k*1.25;}\n#endif\n'+
      'if(isW<.5){vec2 tq=vec2(abs(vCP.z)-uTl.y,vCP.y-uTl.x);float tg=exp(-dot(tq*vec2(1.6,3.2),tq*vec2(1.6,3.2))*5.0)*smoothstep(.1,-.4,cN0.x)*smoothstep(-uBl.w*.72,-uBl.w,vCP.x);outgoingLight+=vec3(1.0,.05,.03)*uTl.z*tg*(vPal.rgb*.7+.05);}\n'+
      'gl_FragColor = vec4( outgoingLight, diffuseColor.a );');
    if(save.quality==='low')s.fragmentShader='#define CP_LOW 1\n'+s.fragmentShader;
    if(bl){s.vertexShader='attribute float aO;varying float vO;\n'+s.vertexShader.replace('vS=aS;','vS=aS;vO=aO;');s.fragmentShader='varying float vO;\n'+s.fragmentShader.replace('if(uGar>.5){cAO=mix(cAO,1.0,.35);','cAO*=mix(.22,1.0,vO);if(uGar>.5){cAO=mix(cAO,1.0,.2);').replace('outgoingLight*=1.55;','outgoingLight*=.98;').replace('+rc*k*1.25;','+rc*mix(vec3(1.25),vPal.rgb/max(vPal.r,.05)*1.15,vPar.y*step(1.5,vS)*step(vS,2.5))*k;');}});
  m.envMapIntensity=.8;return m;}
// 合併：把 G.p 裡不發光的部分併成一個幾何（含 aS），輪胎＋輪框一個、卡鉗併進車身
function carMerge(G,ti){var T=TYPES[ti],L=[],k;['body','roof','glass','black','trim','chrome','mesh','ti','red'].forEach(function(k){if(G.p[k])L.push([G.p[k],CSLOT[k],null]);});
  var M4=new THREE.Matrix4();G.wh.pos.forEach(function(w){var s=w[3],cg=s>0?G.wh.calR:G.wh.calL;if(!cg)return;M4.makeRotationY(s>0?0:Math.PI);M4.setPosition(w[0],w[1],w[2]);L.push([cg,CSLOT.cal,M4.clone(),true]);});
  function mg(L){var tot=0;L=L.map(function(e){var g=e[0].index?e[0].toNonIndexed():(e[2]?e[0].clone():e[0]);if(e[2])g.applyMatrix4(e[2]);tot+=g.attributes.position.count;return [g,e[1],e[3]];});
    var p=new Float32Array(tot*3),n=new Float32Array(tot*3),a=new Float32Array(tot),o=0;L.forEach(function(e){var g=e[0],c=g.attributes.position.count,q;p.set(g.attributes.position.array,o*3);n.set(g.attributes.normal.array,o*3);a.fill(e[1],o,o+c);
      if(e[2]&&g.attributes.color){var cl=g.attributes.color.array;for(q=0;q<c;q++){var r=cl[q*3],gg=cl[q*3+1],b=cl[q*3+2];if(Math.abs(r-gg)<.02&&Math.abs(gg-b)<.03)a[o+q]=r>.3?CSLOT.mesh:CSLOT.black;}}   // 碟盤灰→mesh 槽、孔黑→black 槽、卡鉗維持車型色
      o+=c;});
    var g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.BufferAttribute(p,3));g2.setAttribute('normal',new THREE.BufferAttribute(n,3));g2.setAttribute('aS',new THREE.BufferAttribute(a,1));g2.computeBoundingSphere();return g2;}
  G.m=mg(L);G.mw=mg([[G.wh.tire,CSLOT.tire,null],[G.wh.rim,CSLOT.rim,null]]);return G;}
function slotGeo(g,slot){if(!g.attributes.aS)g.setAttribute('aS',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(slot),1));return g;}
// 每幀：反光需要的路向／里程、尾燈照車尾
function carRefl(g,s,th,v,tail){var u=g&&g.userData.cu;if(!u)return;u.uRd.value.set(Math.cos(th),Math.sin(th),s,0);u.uTl.value.z=tail||0;}
