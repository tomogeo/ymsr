/* ---------- v9：仰德大道場景（陽明山 → 文化大學 → 嶺頭 → 華興中學 → 士林；台北盆地夜景＋101 型高塔） ---------- */
// 台灣式交通標誌（原創繪製）：限速 40（白底紅圈）、試踩煞車（黃底黑字警告牌）
var TWS={},facTex=null;
function getFac(){if(!facTex)facTex=cvs(64,64,function(g){g.fillStyle='#e9e5dc';g.fillRect(0,0,64,64);for(var y=4;y<64;y+=12)for(var x=4;x<64;x+=10){g.fillStyle='#55606b';g.fillRect(x,y,5,6);}g.fillStyle='rgba(0,0,0,.08)';g.fillRect(0,61,64,3);});return facTex;}
function twTex(kind){if(TWS[kind])return TWS[kind];
  if(kind==='lim')TWS[kind]=cvs(128,128,function(g){g.clearRect(0,0,128,128);g.fillStyle='#fff';g.beginPath();g.arc(64,64,62,0,6.283);g.fill();
    g.strokeStyle='#d81e1e';g.lineWidth=15;g.beginPath();g.arc(64,64,54,0,6.283);g.stroke();
    g.fillStyle='#111';g.font='bold 54px "Arial Narrow",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('40',64,68);});
  else TWS[kind]=cvs(256,160,function(g){g.fillStyle='#f6c400';g.fillRect(0,0,256,160);g.strokeStyle='#111';g.lineWidth=8;g.strokeRect(8,8,240,144);
    g.fillStyle='#111';g.textAlign='center';g.textBaseline='middle';g.font='bold 30px sans-serif';g.fillText('下坡路段',128,46);g.font='bold 50px sans-serif';g.fillText('試踩煞車',128,106);});
  return TWS[kind];}
function twSign(kind,s,side,G){var i=Math.round(s/DS),lat=side*7.2,pm=new THREE.MeshLambertMaterial({color:C(0x8a8f96)});
  var w=kind==='lim'?1.3:2.5,h=kind==='lim'?1.3:1.56,top=kind==='lim'?2.9:2.9,m=new THREE.Mesh(kind==='lim'?new THREE.CircleGeometry(.65,28):new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:twTex(kind),side:THREE.DoubleSide,transparent:kind==='lim',alphaTest:.5}));
  P(i,lat,top,tp);m.position.set(tp.x,tp.y,tp.z);m.rotation.y=-TH[i]-Math.PI/2;G.add(m);
  P(i,lat,(top-h/2)/2,tp);var p=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,top-h/2+.1,6),pm);p.position.set(tp.x,tp.y,tp.z);G.add(p);
  if(kind!=='lim'){P(i,lat+side*.05,top,tp);var bk=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({color:C(0x6d7178)}));bk.position.set(tp.x,tp.y,tp.z);bk.rotation.y=-TH[i]+Math.PI/2;G.add(bk);}}
/* ================= v10c：仰德大道全線寫實場景 =================
   沿用陽金 v10b 做法：路面＋排水溝＋導標、護欄＋立柱＋反光片、電線桿、兩層無接縫地形
   （路旁 17.5 m 沿路斷面網格＋外圍 7.5 m 高度場，對齊原本 30 m 區域地形格點，在離路 290 m 以外三者同高）、
   每 200 m 區塊裁切、CSM。另加：連續路燈＋夜晚路面假光暈、民宅／擋土牆／便利商店／公車亭、
   山仔后美式洋房群、文化後山觀景台、測速照相桿、地標升級。 */
var V10C_STATS=null,V10C_BLDU={night:{value:0}};
// ---------- 建築外牆材質：依世界座標畫窗戶／雨淋板／玻璃，夜晚窗戶亮暖光（不用貼圖） ----------
// fac.x：0 素面 1 住宅窗 2 一樓店面＋樓上窗 3 白色雨淋板＋窗 4 玻璃 5 屋頂／素混凝土 6 鐵門車庫 7 琉璃瓦 8 紅磚
var V10C_BLDM=null;
function v10cBldMat(){if(V10C_BLDM)return V10C_BLDM;
  var m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,metalness:0});m.extensions={derivatives:true};
  v10setup(m,'v10cbld2',function(s){s.uniforms.uNight=V10C_BLDU.night;s.uniforms.uNt=CENV.uNt;s.uniforms.uSkT=CENV.uSkT;s.uniforms.uSkH=CENV.uSkH;s.uniforms.uTrC=CENV.uTrC;s.uniforms.uHC=NLU.cw;
    s.vertexShader='attribute vec2 fac;varying vec2 vFac;varying vec3 vBP;varying vec3 vBN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFac=fac;vBP=(modelMatrix*vec4(transformed,1.0)).xyz;vBN=normalize(mat3(modelMatrix)*objectNormal);');
    s.fragmentShader='uniform float uNight;uniform float uNt;uniform vec3 uSkT;uniform vec3 uSkH;uniform vec3 uTrC;uniform vec3 uHC;varying vec2 vFac;varying vec3 vBP;varying vec3 vBN;\n'+HS_FN+HS_RF+
      'float bh(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}\n'+
      s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+
      'float fW=0.0,fL=0.0,fC=0.0,bH=0.0;vec3 fE=vec3(0.0);{int ty=int(vFac.x+.5);vec3 n=normalize(vBN);float vy=abs(n.y);vec2 tg=normalize(vec2(-n.z,n.x)+1e-5);float hx=dot(vBP.xz,tg),hy=vBP.y-vFac.y;\n'+
      'diffuseColor.rgb*=.82+.18*smoothstep(0.0,1.6,hy);\n'+   // 牆腳髒污
      'if(vy<.5){float st=hN(vec2(hx*2.1+.35*sin(hy*.7),hy*.12));diffuseColor.rgb*=(1.0-.24*smoothstep(.3,.95,st*st*1.15))*(.9+.2*hN(vec2(hx,hy)*.33));}\n'+   // 雨水垂流痕
      'if(vy<.5&&(ty==1||ty==2||ty==3||ty==8)){float fh=ty==3?3.0:3.1,cw=ty==3?3.4:2.8;vec2 cell=vec2(hx/cw,hy/fh);vec2 f=fract(cell);vec2 id=floor(cell);\n'+
      ' if(ty==3){diffuseColor.rgb*=mix(.96,.8+.2*smoothstep(.0,.2,fract(hy/.21)),1.0-smoothstep(.05,.14,fwidth(hy)));}\n'+
      ' if(ty==1){float bk0=bh(vec3(floor(vFac.y*5.0+hx*.02),2.0,9.0));\n'+   // v11a：民宅外牆——一半貼二丁掛磁磚、一半洗石子／水泥粉光，加窗台、雨遮、窗框凹入（凹凸用 bH 做法線擾動）
      '  if(bk0>.45){vec2 tb=vec2(hx/.23+.5*step(.5,fract(hy/.12)),hy/.06);vec2 tf=fract(tb);float kf=1.0-smoothstep(.2,.6,fwidth(hy)/.06);float gr=mix(.8,smoothstep(.0,.07,tf.x)*smoothstep(1.0,.93,tf.x)*smoothstep(.0,.12,tf.y)*smoothstep(1.0,.88,tf.y),kf);diffuseColor.rgb*=(.86+.14*gr)*mix(1.0,.90+.2*bh(vec3(floor(tb),4.0)),kf);bH+=.006*gr*kf;}\n'+
      '  else{float pn=bh(vec3(floor(hx*9.0),floor(hy*9.0),6.0));diffuseColor.rgb*=mix(.975,.93+.09*pn,1.0-smoothstep(.02,.09,fwidth(hx)));diffuseColor.rgb*=.9+.1*smoothstep(.0,.04,fract(hy/1.55));bH+=.002*pn;}\n'+
      '  float inX=smoothstep(.26,.28,f.x)*smoothstep(.74,.72,f.x);float hood=inX*smoothstep(.8,.81,f.y)*smoothstep(.87,.86,f.y),sill=smoothstep(.29,.3,f.x)*smoothstep(.71,.7,f.x)*smoothstep(.355,.365,f.y)*smoothstep(.4,.39,f.y);\n'+
      '  float sh=inX*smoothstep(.81,.8,f.y)*smoothstep(.74,.77,f.y);diffuseColor.rgb*=1.0-.28*sh;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.63,.62),hood*.8);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.73,.7),sill*.7);\n'+
      '  float rec=smoothstep(.3,.315,f.x)*smoothstep(.7,.685,f.x)*smoothstep(.39,.405,f.y)*smoothstep(.77,.755,f.y);bH+=.12*hood+.05*sill-.08*rec;\n'+
      '  float col=smoothstep(.0,.015,abs(fract(hx/8.4+.5)-.5))*1.0;diffuseColor.rgb*=.9+.1*col;bH+=.03*(1.0-col);}\n'+
      ' if(ty==8){vec2 bk=vec2(hx/.24+.5*step(.5,fract(hy/.14)),hy/.07);float kb=1.0-smoothstep(.2,.6,fwidth(hy)/.07);float mo=mix(.8,step(.08,fract(bk.x))*step(.12,fract(bk.y)),kb);diffuseColor.rgb*=mix(.72,1.0,mo)*mix(1.0,.86+.28*bh(vec3(floor(bk),5.0)),kb);}\n'+
      ' float wx=(ty==3)?step(.3,f.x)*step(f.x,.7):(ty==1?step(.31,f.x)*step(f.x,.69):step(.2,f.x)*step(f.x,.8)),wy=ty==1?step(.4,f.y)*step(f.y,.76):step(.32,f.y)*step(f.y,.8);\n'+
      ' if(ty==2&&hy<3.4){wx=step(.06,f.x)*step(f.x,.94);wy=step(.06,hy/3.4)*step(hy/3.4,.82);}\n'+
      ' if(hy<.5)wy=0.0;fW=wx*wy*(ty==8?0.0:1.0);\n'+
      ' float frm=(ty==3)?(step(.27,f.x)*step(f.x,.73)*step(.29,f.y)*step(f.y,.83)):(ty==1?(step(.29,f.x)*step(f.x,.71)*step(.38,f.y)*step(f.y,.78)):(step(.18,f.x)*step(f.x,.82)*step(.3,f.y)*step(f.y,.82)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.86,.84),(frm-fW)*(ty==3?1.0:.6));\n'+
      ' float r=bh(vec3(id,floor(vFac.y*3.0)+float(ty)));vec3 gl=vec3(.05,.06,.07)+vec3(.04,.05,.06)*r+vec3(.05,.05,.04)*smoothstep(.55,.95,f.y);if(ty!=3&&vy<.5&&fract(hy/fh)<.035&&hy>1.0)diffuseColor.rgb*=.78;\n'+
      ' if(ty==2&&hy<3.4)gl=vec3(.16,.18,.2);\n'+
      ' if(fW>.5){vec3 vd=normalize(vBP-uHC);float fr;vec3 sk=hRef(vd,n,0.0,fr);float cx=abs(f.x-.5)*2.0,cr=bh(vec3(id,21.0));float cu=step(cr<.3?0.0:.42,cx)*step(cr,.72);vec3 cc=mix(vec3(.50,.46,.38),vec3(.40,.44,.46),step(.5,r))*(.7+.25*sin(hx*46.0)*(1.0-smoothstep(.02,.09,fwidth(hx))));float mu=1.0-smoothstep(.018,.024+fwidth(hx),abs(f.x-.5)*cw);if(ty==2&&hy<3.4){cu=0.0;}\n'+
      ' vec3 ins=mix(gl*.8,cc*.36,cu)*(1.0-.92*uNight);float kk=clamp(.18+fr,0.0,1.0);fE=mix(ins*(1.0-kk)+sk*kk*.95,vec3(.42,.43,.43)*(1.0-.9*uNight),mu);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.02),fW);}fC=bh(vec3(id,11.0));fL=fW*step(r,ty==3?.7:(ty==2&&hy<3.4?.9:.42))*(.55+.6*bh(vec3(id,7.0)))*(.7+.45*f.y);}\n'+
      'else if(ty==4){fW=1.0;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.07,.09,.1),.8);float mul=step(.06,fract(hx/1.2))*step(.06,fract(hy/1.5));diffuseColor.rgb=mix(vec3(.5),vec3(.02),mul);vec3 vd=normalize(vBP-uHC);float fr;vec3 sk=hRef(vd,n,0.0,fr);float kk=clamp(.26+fr,0.0,1.0);fE=mul*(vec3(.06,.075,.08)*(1.0-.92*uNight)*(1.0-kk)+sk*kk);fL=mul*1.3;}\n'+
      'else if(ty==6&&vy<.5){diffuseColor.rgb*=.86+.14*step(.25,fract(hy/.1));}\n'+
      'else if(ty==7&&vy<.97){float ch=fract(hx*3.3);diffuseColor.rgb*=.78+.22*smoothstep(.0,.35,ch)*smoothstep(1.0,.65,ch);diffuseColor.rgb*=.9+.1*step(.12,fract(vBP.y*3.0));}\n'+
      'else if(ty==5){diffuseColor.rgb*=.92+.08*bh(vec3(floor(vBP.xz*.7),1.0));}\ndiffuseColor.rgb*=(1.0-.5*uNight*(1.0-fW))*mix(.80,1.0,fW);}')
      .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n{float sq=int(vFac.x+.5)==7?.22:.16;reflectedLight.indirectSpecular*=sq;reflectedLight.directSpecular*=sq;}')
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.3,fW);if(int(vFac.x+.5)==7)roughnessFactor=.6;')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec3 bmSX=dFdx(-vViewPosition),bmSY=dFdy(-vViewPosition);vec2 bmDH=vec2(dFdx(bH),dFdy(bH));vec3 bmR1=cross(bmSY,normal),bmR2=cross(normal,bmSX);float bmFD=dot(bmSX,bmR1);vec3 bmGV=sign(bmFD)*(bmDH.x*bmR1+bmDH.y*bmR2);normal=normalize(abs(bmFD)*normal-bmGV*1.6);}')
      .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,.08,fW);')
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=fE;totalEmissiveRadiance+=fL*mix(mix(vec3(1.0,.62,.3),vec3(1.0,.8,.55),step(.5,fC)),vec3(.78,.86,1.0),step(.86,fC))*uNight*.62;');});
  V10C_BLDM=m;return m;}
// ---------- 合併網格寫入器（世界座標；位置／法線／顏色／fac） ----------
function v10cKit(){var P=[],Nn=[],Cc=[],Fa=[],v=new THREE.Vector3(),w=new THREE.Vector3();
  function tri(a,b,c,col,ty,by){v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);w.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]);v.cross(w).normalize();
    [a,b,c].forEach(function(p){P.push(p[0],p[1],p[2]);Nn.push(v.x,v.y,v.z);Cc.push(col[0],col[1],col[2]);Fa.push(ty,by);});}
  function quad(a,b,c,d,col,ty,by){tri(a,b,c,col,ty,by);tri(a,c,d,col,ty,by);}
  function lc(h){var c=new THREE.Color(h).convertSRGBToLinear();return [c.r,c.g,c.b];}
  // 盒子：中心 (x,z)，底 y0、高 h，寬 w（沿 rot 方向）、深 d；walls/top 顏色與 fac
  function box(x,y0,z,w,h,d,rot,cw,ft,ct,ftt,by,noBottom){var c=Math.cos(rot),s=Math.sin(rot),hw=w/2,hd=d/2;
    function p(a,b,y){return [x+a*c-b*s,y,z+a*s+b*c];}
    var A=p(-hw,-hd,y0),B=p(hw,-hd,y0),Cq=p(hw,hd,y0),D=p(-hw,hd,y0),A2=p(-hw,-hd,y0+h),B2=p(hw,-hd,y0+h),C2=p(hw,hd,y0+h),D2=p(-hw,hd,y0+h),bb=by===undefined?y0:by;
    quad(A,A2,B2,B,cw,ft,bb);quad(B,B2,C2,Cq,cw,ft,bb);quad(Cq,C2,D2,D,cw,ft,bb);quad(D,D2,A2,A,cw,ft,bb);quad(A2,D2,C2,B2,ct||cw,ftt===undefined?5:ftt,bb);
    if(!noBottom)quad(A,B,Cq,D,cw,0,bb);}
  // 兩坡屋頂（屋脊沿 w 方向），ov＝出簷
  function gable(x,y0,z,w,d,h,rot,col,ty,ov,colEnd){var c=Math.cos(rot),s=Math.sin(rot),hw=w/2+(ov||0),hd=d/2+(ov||0);
    function p(a,b,y){return [x+a*c-b*s,y,z+a*s+b*c];}
    var A=p(-hw,-hd,y0),B=p(hw,-hd,y0),Cq=p(hw,hd,y0),D=p(-hw,hd,y0),R1=p(-hw,0,y0+h),R2=p(hw,0,y0+h);
    quad(A,R1,R2,B,col,ty,y0);quad(Cq,R2,R1,D,col,ty,y0);var ce=colEnd||col;tri(A,D,R1,ce,colEnd?3:ty,y0-3);tri(B,R2,Cq,ce,colEnd?3:ty,y0-3);
    quad(A,B,Cq,D,col,5,y0);}
  // 四坡屋頂（廡殿頂，可翹角）
  function hip(x,y0,z,w,d,h,rot,col,ty,ov){var c=Math.cos(rot),s=Math.sin(rot),hw=w/2+(ov||0),hd=d/2+(ov||0),r=Math.max(0,hw-hd);
    function p(a,b,y){return [x+a*c-b*s,y,z+a*s+b*c];}
    var A=p(-hw,-hd,y0),B=p(hw,-hd,y0),Cq=p(hw,hd,y0),D=p(-hw,hd,y0),R1=p(-r,0,y0+h),R2=p(r,0,y0+h);
    quad(A,R1,R2,B,col,ty,y0);quad(Cq,R2,R1,D,col,ty,y0);tri(D,A,R1,col,ty,y0);tri(B,R2,Cq,col,ty,y0);quad(A,B,Cq,D,col,5,y0);}
  function cyl(x,y0,z,r,h,n,col,ty){for(var k=0;k<n;k++){var a0=k/n*6.283,a1=(k+1)/n*6.283,p0=[x+Math.cos(a0)*r,y0,z+Math.sin(a0)*r],p1=[x+Math.cos(a1)*r,y0,z+Math.sin(a1)*r];
    quad(p0,[p0[0],y0+h,p0[2]],[p1[0],y0+h,p1[2]],p1,col,ty,y0);tri([x,y0+h,z],[p1[0],y0+h,p1[2]],[p0[0],y0+h,p0[2]],col,5,y0);}}
  function geo(){if(!P.length)return null;var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));g.setAttribute('fac',new THREE.Float32BufferAttribute(Fa,2));g.computeBoundingSphere();return g;}
  return {tri:tri,quad:quad,box:box,gable:gable,hip:hip,cyl:cyl,geo:geo,lc:lc,get n(){return P.length/3;}};}
// ---------- 新植物幾何 ----------
function geoSakura(){var G=[{g:v10cyl(.1,.18,2.2,1.1,5),col:function(){return [lin(.26),lin(.17),lin(.15)];}},{g:(function(){var b=v10cyl(.05,.09,1.6,0,4);b.rotateZ(.7);b.translate(.5,2.4,0);return b;})(),col:function(){return [lin(.26),lin(.17),lin(.15)];}}],
    B=[[0,3.0,0,1.5],[1.25,2.7,.3,1.15],[-1.15,2.8,-.35,1.2],[.3,3.7,-.9,1.0],[-.3,3.5,1.0,1.05],[.9,3.6,.8,.85]];
  B.forEach(function(b){G.push({g:v10ico(b[3],b),blob:true,c:b,col:leafCol([lin(.98),lin(.66),lin(.76)],1.6,4.4)});});return v10merge(G);}
function geoSweetgum(){var G=[{g:v10cyl(.1,.19,3.2,1.6,5),col:BARK}],B=[[0,3.6,0,1.35],[.55,4.6,.2,1.2],[-.5,4.3,-.25,1.15],[0,5.6,.1,1.0],[.25,6.4,-.1,.7]];
  B.forEach(function(b){G.push({g:v10ico(b[3],b),blob:true,c:b,col:leafCol([lin(.62),lin(.62),lin(.52)],2.6,6.8)});});return v10merge(G);}
function geoJuniper(){var G=[{g:v10cyl(.06,.1,.6,.3,5),col:BARK}];for(var k=0;k<7;k++){var a=k*1.9,r=.18+.05*(k%2);G.push({g:v10ico(.62-k*.045,[Math.cos(a)*r,.7+k*.55,Math.sin(a)*r]),blob:true,c:[Math.cos(a)*r,.7+k*.55,Math.sin(a)*r],col:leafCol([lin(.17),lin(.30),lin(.17)],.3,4.4)});}return v10merge(G);}
function geoPalm(){var G=[],stem=function(){return [lin(.62),lin(.6),lin(.32)];},frond=function(x,y){return [lin(.36),lin(.55),lin(.2)];};
  [[0,0,3.6],[.35,.15,2.9],[-.3,.25,3.2],[.1,-.35,2.5]].forEach(function(st,n){var g=v10cyl(.045,.06,st[2],st[2]/2,5);g.rotateZ((st[0])*.12);g.rotateX(st[1]*.12);g.translate(st[0],0,st[1]);G.push({g:g,col:stem});
    for(var f=0;f<6;f++){var a=f/6*6.283+n,pl=new THREE.PlaneGeometry(.32,1.7,1,3),p=pl.attributes.position;for(var q=0;q<p.count;q++){var yy=p.getY(q)+.85;p.setZ(q,-yy*yy*.22);p.setY(q,yy);}
      pl.rotateX(-.55);pl.rotateY(a);pl.translate(st[0]+st[0]*.15,st[2]-.15,st[1]+st[1]*.15);G.push({g:pl,col:frond});}});
  return v10merge(G);}
function geoHedge(){return v10merge([{g:new THREE.BoxGeometry(1,1,1,2,1,2).translate(0,.5,0),col:function(x,y){var k=.55+.45*y;return [lin(.22)*k,lin(.38)*k,lin(.18)*k];}}]);}
function geoStreetLamp(){var gr=function(){return [lin(.55),lin(.57),lin(.58)];},dk=function(){return [lin(.3),lin(.31),lin(.32)];};
  var arm=new THREE.CylinderGeometry(.05,.06,2.9,5);arm.rotateX(Math.PI/2+.12);arm.translate(0,8.05,-1.4);
  var hd=new THREE.BoxGeometry(.36,.16,.75);hd.translate(0,7.92,-2.85);
  return v10merge([{g:v10cyl(.08,.13,8,4,7),col:gr},{g:arm,col:gr},{g:hd,col:dk},{g:new THREE.CylinderGeometry(.16,.18,.4,7).translate(0,.2,0),col:dk}]);}
function geoSpeedCam(){var gr=function(){return [lin(.6),lin(.62),lin(.63)];},dk=function(){return [lin(.16),lin(.17),lin(.18)];},wh=function(){return [lin(.88),lin(.88),lin(.86)];};
  var arm=new THREE.BoxGeometry(.12,.12,1.6);arm.translate(0,5.6,-.75);
  return v10merge([{g:v10cyl(.1,.13,5.8,2.9,7),col:gr},{g:arm,col:gr},{g:new THREE.BoxGeometry(.5,.45,.9).translate(0,5.25,-1.35),col:wh},{g:new THREE.BoxGeometry(.3,.3,.06).translate(0,5.25,-1.82),col:dk},
    {g:new THREE.BoxGeometry(.32,.5,.3).translate(0,4.55,-1.2),col:dk},{g:new THREE.BoxGeometry(.7,.9,.08).translate(0,3.4,.0),col:wh}]);}

function* sceneryYD(G){   // v13.3：generator（見 sceneryBL）
  var t=CT,hf=t.hf,F=t.far,i,j,k,s,q,a,b;var T0=performance.now();
  var cx=(PX[0]+PX[N-1])/2,cz=(PZ[0]+PZ[N-1])/2,minY=PY[N-1];
  var seed=0;function rnd(){return v10hash(++seed*.917+.31);}
  var hb=t.sampleH,q3={},q4={};
  // ---------- 空間索引（每列） ----------
  var HS={},CS=40;for(i=0;i<N;i++){var kk=Math.floor(PX[i]/CS)+','+Math.floor(PZ[i]/CS);(HS[kk]||(HS[kk]=[])).push(i);}
  function rowsNear(x,z,rad){var out=[],c0=Math.floor(x/CS),c1=Math.floor(z/CS),rr=Math.ceil(rad/CS);
    for(var a=-rr;a<=rr;a++)for(var b=-rr;b<=rr;b++){var arr=HS[(c0+a)+','+(c1+b)];if(arr)for(var q=0;q<arr.length;q++)out.push(arr[q]);}return out;}
  function latOf(j,x,z){var th=TH[j];return -(x-PX[j])*Math.sin(th)+(z-PZ[j])*Math.cos(th);}
  function nearRoad(x,z,i0,rad){var c=rowsNear(x,z,rad+CS);for(var q=0;q<c.length;q++){var j=c[q];if(Math.abs(j-i0)<3)continue;if(Math.hypot(x-PX[j],z-PZ[j])<rad)return true;}return false;}
  function distRoad(x,z,rad){var c=rowsNear(x,z,rad),d=1e9;for(var q=0;q<c.length;q++){var j=c[q],e=Math.hypot(x-PX[j],z-PZ[j]);if(e<d)d=e;}return d;}
  // ---------- 每列兩側的地勢（用 30 m 區域地形判斷上坡／下坡） ----------
  var UP=[new Float32Array(N),new Float32Array(N)];
  (function(){var raw=[new Float32Array(N),new Float32Array(N)];for(i=0;i<N;i++)for(var sd=0;sd<2;sd++){P(i,(sd?1:-1)*45,0,q3);raw[sd][i]=(hb(q3.x,q3.z)-PY[i])/22;}
    for(var sd2=0;sd2<2;sd2++)for(i=0;i<N;i++){var su=0,n=0;for(j=Math.max(0,i-8);j<=Math.min(N-1,i+8);j++){su+=raw[sd2][j];n++;}UP[sd2][i]=clamp(su/n,-1,1);}})();
  function upv(i,sd){return UP[sd>0?1:0][i];}
  var SIDE=[];for(i=0;i<N;i++){var ua=upv(i,1),ub=upv(i,-1);SIDE.push(ua>.2&&ua>ub+.15?1:(ub>.2&&ub>ua+.15?-1:0));}
  function isUp(i,sd){return SIDE[i]===sd;}
  var TOWN=6560;   // 華興以下：兩側人行道＋路緣石（市區）
  function sideType(i,sd){var s=i*DS;if(s>TOWN)return 's';return isUp(i,sd)?'g':'r';}
  var RWALL=[],WH=[new Float32Array(N),new Float32Array(N)];
  // --- 擋土牆：上坡側（排水溝側）幾段 ---
  (function(){var run=null;for(i=10;i<N-10;i++){var s1=i*DS,want=SIDE[i]!==0&&(s1>1500)&&vnoise(s1/90,SIDE[i]*3.1,77)>.52;if(want&&run&&run.sd===SIDE[i])run.i1=i;else{if(run&&run.i1-run.i0>12)RWALL.push(run);run=want?{sd:SIDE[i],i0:i,i1:i}:null;}}if(run&&run.i1-run.i0>12)RWALL.push(run);RWALL.forEach(function(W,n){W.h=2.2+1.6*v10hash(n*3.7+.2);for(var r=W.i0;r<=W.i1;r++)WH[W.sd>0?1:0][r]=W.h;});})();
  function wallH(i,sd){return WH[sd>0?1:0][i];}
  // ---------- 平台（洋房草坪、觀景台、便利商店等）：own() 與 H() 都套用，路旁網格與外圍地形一致 ----------
  var FLAT=[];
  function padApply(x,z,h){for(var p=0;p<FLAT.length;p++){var Fp=FLAT[p],dx=x-Fp.x,dz=z-Fp.z;if(Math.abs(dx)>Fp.r+Fp.bl||Math.abs(dz)>Fp.r+Fp.bl)continue;var fd=Math.sqrt(dx*dx+dz*dz);if(fd<Fp.r+Fp.bl){var fw=1-smoothstep(Fp.r,Fp.r+Fp.bl,fd);h=h*(1-fw)+Fp.lv*fw;}}return h;}
  function inPad(x,z,m){for(var p=0;p<FLAT.length;p++){var Fp=FLAT[p];if(Math.hypot(x-Fp.x,z-Fp.z)<Fp.r+(m||0))return Fp;}return null;}
  // ---------- 斷面高度 ----------
  function own0(i,lat){var sd=lat<0?-1:1,al=Math.abs(lat),u=upv(i,sd);P(i,lat,0,q3);
    var nz=(vnoise(q3.x/22,q3.z/22,41)-.5)*2+(vnoise(q3.x/7,q3.z/7,42)-.5)*.6,y,tn=i*DS>TOWN-200?.45:1;
    if(u>.12){var o=Math.max(0,al-6.25),uu=Math.min(1,u*1.4)*tn;y=PY[i]+.16+uu*(.95*Math.min(o,7)+.6*Math.max(0,Math.min(o,40)-7)+.22*Math.max(0,o-40))+nz*Math.min(o,8)*.2;var wh=WH[sd>0?1:0][i];if(wh>0&&o>.45)y=Math.max(y,PY[i]+wh+.05+Math.max(0,o-.6)*.12);}
    else{var o2=Math.max(0,al-6.3),dd=Math.max(.2,-u)*tn;y=PY[i]-.1-(.3*Math.min(o2,2.5)+.62*Math.max(0,o2-2.5))*dd+nz*Math.min(o2,10)*.15;}
    var w=smoothstep(26,110,al);if(w>0)y=y*(1-w)+hb(q3.x,q3.z)*w;
    return y;}
  function own(i,lat){var y=own0(i,lat);return FLAT.length?padApply(q3.x,q3.z,y):y;}
  // ---------- 世界高度場 ----------
  var HJ=0,HD=0;
  function refine(x,z,j){var bj=j,bd=1e18;for(var t2=Math.max(0,j-3);t2<=Math.min(N-1,j+3);t2++){var dx=x-PX[t2],dz=z-PZ[t2],d=dx*dx+dz*dz;if(d<bd){bd=d;bj=t2;}}return [bj,bd];}
  function refine4(x,z,j){var bj=j,bd=1e18;for(var t2=Math.max(0,j-4);t2<=Math.min(N-1,j+4);t2++){var dx=x-PX[t2],dz=z-PZ[t2],d=dx*dx+dz*dz;if(d<bd){bd=d;bj=t2;}}return [bj,bd];}
  var _lg=[0,0,0,0],_ld=[0,0,0,0];
  function Hq(x,z,cands){var d1=1e18,j1=-1,i0,j,d,dx,dz,n=0,k2;for(i0=0;i0<cands.length;i0++){j=cands[i0];dx=x-PX[j];dz=z-PZ[j];d=dx*dx+dz*dz;if(d<d1){d1=d;j1=j;}}
    if(j1<0||d1>190*190){HJ=j1<0?0:j1;HD=j1<0?1e9:Math.sqrt(d1);return hb(x,z);}
    var rf=refine4(x,z,j1);j1=rf[0];d1=Math.sqrt(rf[1]);HJ=j1;HD=d1;_lg[0]=j1;_ld[0]=d1;n=1;
    for(var pass=0;pass<3;pass++){var bd=1e18,bj=-1;for(i0=0;i0<cands.length;i0++){j=cands[i0];var ok=true;for(k2=0;k2<n;k2++)if(Math.abs(j-_lg[k2])<35){ok=false;break;}if(!ok)continue;dx=x-PX[j];dz=z-PZ[j];d=dx*dx+dz*dz;if(d<bd){bd=d;bj=j;}}
      if(bj<0)break;rf=refine4(x,z,bj);var dd=Math.sqrt(rf[1]);if(dd>d1+260)break;_lg[n]=rf[0];_ld[n]=dd;n++;}
    var sw=0,sh=0;for(k2=0;k2<n;k2++){var w=(1/(Math.pow(_ld[k2],3)+8))*(k2===0?1:1-smoothstep(d1+120,d1+260,_ld[k2]));sw+=w;sh+=w*own0(_lg[k2],latOf(_lg[k2],x,z));}
    var h=sh/sw;if(FLAT.length)h=padApply(x,z,h);
    var fw=smoothstep(110,180,d1);if(fw>0)h=h*(1-fw)+hb(x,z)*fw;
    if(d1<20){var nr=rowsNear(x,z,12);for(i0=0;i0<nr.length;i0++){j=nr[i0];dx=x-PX[j];dz=z-PZ[j];d=Math.sqrt(dx*dx+dz*dz);if(d<10){var lim=PY[j]-.65-.3*Math.max(0,d-6.5);if(h>lim)h=lim;}}}
    return h;}
  function sub4(a){var o=[];for(var t2=0;t2<a.length;t2++)if(a[t2]%4===0)o.push(a[t2]);return o;}
  function nearest(x,z){var c=rowsNear(x,z,40),bd=1e18,bj=-1;for(var q=0;q<c.length;q++){var j=c[q],dx=x-PX[j],dz=z-PZ[j],d=dx*dx+dz*dz;if(d<bd){bd=d;bj=j;}}if(bj<0){HJ=0;HD=1e9;return;}var rf=refine(x,z,bj);HJ=rf[0];HD=Math.sqrt(rf[1]);}
  function sub3(a){var o=[];for(var t2=0;t2<a.length;t2++)if(a[t2]%3===0)o.push(a[t2]);return o;}
  function H(x,z){return Hq(x,z,sub3(rowsNear(x,z,300)));}
  function Ht(x,z,cands){var h=Hq(x,z,cands),hj=HJ,hd=HD;if(hd<17.5)h-=(17.5-hd)*.3;
    if(hd<24){var rr=rowsNear(x,z,20),seen=[hj];for(var q=0;q<rr.length;q++){var j=rr[q],ok=true;for(var k2=0;k2<seen.length;k2++)if(Math.abs(j-seen[k2])<20){ok=false;break;}if(!ok)continue;
      var rf=refine(x,z,j);j=rf[0];var d=Math.sqrt(rf[1]);if(d>=17.5)continue;seen.push(j);h=Math.min(h,own(j,latOf(j,x,z))-.3-(17.5-d)*.1);}}
    HJ=hj;HD=hd;return h;}   // v10c 修正：任何一段路的路旁網格範圍內，外圍高度場都壓在網格底下
  // 每列兩側斷面網格的外緣（髮夾彎內側不超過曲率半徑的 0.8）
  var OUT=[new Float32Array(N),new Float32Array(N)];
  for(i=0;i<N;i++)for(var sd0=0;sd0<2;sd0++){var lim0=17.5;for(j=Math.max(0,i-10);j<=Math.min(N-1,i+10);j+=2){var c0=T[j];if(Math.abs(c0)>1e-4&&((c0>0)===(sd0===1)))lim0=Math.min(lim0,.8/Math.abs(c0));}OUT[sd0][i]=Math.max(9,lim0);}
  (function(){var t1={};for(var i2=0;i2<N;i2++)for(var e=0;e<2;e++){var sd=e?1:-1;for(var la=7;la<=OUT[e][i2];la+=1){P(i2,sd*la,0,t1);var c=rowsNear(t1.x,t1.z,24),bad=false;for(var q=0;q<c.length;q++){var j=c[q];if(Math.abs(j-i2)<12)continue;if(Math.hypot(t1.x-PX[j],t1.z-PZ[j])<la+.5){bad=true;break;}}if(bad){OUT[e][i2]=Math.max(9,la-1);break;}}}})();   // v10c 修正：兩段路靠近處只延伸到中線
  function outLat(i,sd){return OUT[sd>0?1:0][i];}

  // ================= 規劃：建築與平台位置（先決定，地形才會整平） =================
  var BLD=[],AMH=[],SHOPS=[],SHELT=[];
  var OCC={};function occK(x,z){return Math.floor(x/6)+','+Math.floor(z/6);}
  function occSet(x,z,w,d,rot){var c=Math.cos(rot),sn=Math.sin(rot);for(var a=-w/2;a<=w/2;a+=3)for(var b=-d/2;b<=d/2;b+=3)OCC[occK(x+a*c-b*sn,z+a*sn+b*c)]=1;}
  function occ(x,z){return !!OCC[occK(x,z)];}
  function at(s,lat,ry){var i=Math.round(clamp(s,0,L)/DS);P(i,lat,0,q4);return {x:q4.x,z:q4.z,rot:TH[i]+(ry||0),i:i};}
  // 觀景台方向：朝台北盆地的那一側
  function basinSide(i){var bx=F.basin[0]-PX[i],bz=F.basin[1]-PZ[i];return (-Math.sin(TH[i])*bx+Math.cos(TH[i])*bz)>0?1:-1;}
  // --- 文化後山觀景台＋景觀餐廳（朝盆地側、路上看得到） ---
  var VIEW=null,VIEW_SC=1.25;(function(){var s0=2262,i0=Math.round(s0/DS),sd=basinSide(i0),lat=sd*23;   /* v11a：觀景台靠近路 2 m（25→23）、整組放大 1.25 倍（追車視角太小） */P(i0,lat,0,q3);var lv=Math.min(PY[i0]-.6,own0(i0,lat)+1.2),ux=F.basin[0]-q3.x,uz=F.basin[1]-q3.z,ul=Math.hypot(ux,uz);ux/=ul;uz/=ul;
    FLAT.push({x:q3.x,z:q3.z,r:13,bl:6,lv:lv,lawn:0,paved:1});VIEW={x:q3.x,z:q3.z,y:lv,rot:Math.atan2(-ux,uz),i:i0,sd:1,ux:ux,uz:uz};P(Math.max(0,i0-25),0,0,q4);VIEW.ox=q4.x-ux*20;VIEW.oz=q4.z-uz*20;occSet(q3.x,q3.z,32,32,TH[i0]);for(var dsv=-60;dsv<=40;dsv+=5)for(var lav=9;lav<=24;lav+=3){P(clamp(i0+dsv/DS,0,N-1)|0,sd*lav,0,q4);occSet(q4.x,q4.z,5,5,0);}})();
  // 觀景台往盆地的視線範圍內不種高樹（讓台北盆地燈海露出來）
  function inViewCone(x,z){if(!VIEW)return false;var dx=x-VIEW.ox,dz=z-VIEW.oz,d=Math.hypot(dx,dz);if(d>2200||d<5)return false;return (dx*VIEW.ux+dz*VIEW.uz)/d>.93;}
  // --- 山仔后美式洋房（文化大學附近）：草坪平台 ---
  (function(){var cand=[[1700,1,30],[1735,-1,26],[1770,1,44],[1810,-1,32],[2620,1,30],[2245,-1,30],[2650,-1,32],[2320,-1,27],[2360,1,30],[2400,-1,40],[2445,1,27],[2490,-1,30],[2530,1,42],[1660,-1,34],[2570,-1,30]];
    cand.forEach(function(c,n){var i0=Math.round(c[0]/DS),lat=c[1]*c[2];P(i0,lat,0,q3);if(nearRoad(q3.x,q3.z,i0,c[2]-6)||occ(q3.x,q3.z)||(VIEW&&Math.hypot(q3.x-VIEW.x,q3.z-VIEW.z)<40))return;
      var lv=own0(i0,lat);if(Math.abs(lv-PY[i0])>9)lv=PY[i0]+clamp(lv-PY[i0],-9,9);
      FLAT.push({x:q3.x,z:q3.z,r:11,bl:7,lv:lv,lawn:1});AMH.push({x:q3.x,z:q3.z,y:lv,rot:TH[i0]+(c[1]>0?0:Math.PI)+(rnd()-.5)*.3,i:i0,sd:c[1],n:n});occSet(q3.x,q3.z,22,22,TH[i0]);});})();
  // --- 便利商店（無任何品牌）、公車亭 ---
  [[4205,1],[4425,-1],[5905,1],[6470,-1],[6905,1]].forEach(function(c){var i0=Math.round(c[0]/DS),lat=c[1]*15.5;P(i0,lat,0,q3);if(nearRoad(q3.x,q3.z,i0,11))return;
    var lv=PY[i0]+.12;FLAT.push({x:q3.x,z:q3.z,r:8.5,bl:6,lv:lv,paved:1});SHOPS.push({x:q3.x,z:q3.z,y:lv,rot:TH[i0]+(c[1]>0?0:Math.PI),i:i0});occSet(q3.x,q3.z,18,16,TH[i0]);});
  [[365,1],[1960,-1],[2700,1],[3560,-1],[4452,1],[5200,-1],[6620,1],[6990,-1]].forEach(function(c){var i0=Math.round(c[0]/DS);SHELT.push({s:c[0],i:i0,sd:c[1]});P(i0,c[1]*8,0,q3);occSet(q3.x,q3.z,6,4,TH[i0]);});
  // 地標預留位置（小廟、華興校門、文化大學入口）
  (function(){var i0=Math.round(4474/DS),sd=own0(i0,16)<own0(i0,-16)?1:-1;P(Math.round(4486/DS),sd*16,0,q3);occSet(q3.x,q3.z,14,12,TH[i0]);P(Math.round(4450/DS),sd*8,0,q3);occSet(q3.x,q3.z,8,6,TH[i0]);
    var i1=Math.round(6650/DS),sd1=own0(i1,30)<own0(i1,-30)?1:-1;P(i1,sd1*9,0,q3);occSet(q3.x,q3.z,14,8,TH[i1]);P(Math.round(6680/DS),sd1*38,0,q3);occSet(q3.x,q3.z,74,22,TH[i1]);})();
  // --- 一般民宅：越往山下越密 ---
  function dens(s){return s<1550?.05:s<1650?.15:s<2650?.22:s<4100?.12:s<4650?.55:s<5800?.3:s<TOWN?.5:.85;}
  var yc=0;
  for(s=60;s<L-30;s+=9+rnd()*7){if((++yc&63)===0)yield .1+.1*s/L;var i0=Math.round(s/DS);if(Math.abs(s-1958)<60)continue;
    for(var sdh=-1;sdh<=1;sdh+=2){if(rnd()>dens(s))continue;var town=s>TOWN,w=town?7+rnd()*6:8+rnd()*6,d=town?10+rnd()*6:8+rnd()*5,fl=town?3+Math.floor(rnd()*3):(s>4100?2+Math.floor(rnd()*3):1+Math.floor(rnd()*3));
      var lat=sdh*((town?9.8:10.2+rnd()*5)+d/2);P(i0,lat,0,q3);if(nearRoad(q3.x,q3.z,i0,d/2+7))continue;if(occ(q3.x,q3.z))continue;var rot=TH[i0]+(rnd()-.5)*.12;
      BLD.push({x:q3.x,z:q3.z,w:w,d:d,fl:fl,rot:rot,i:i0,sd:sdh,lat:lat,town:town});occSet(q3.x,q3.z,w+2,d+2,rot);
      if(!town&&rnd()<.3&&d<14){var lat2=sdh*(Math.abs(lat)+d+3+rnd()*3);P(i0,lat2,0,q3);if(!occ(q3.x,q3.z)&&!nearRoad(q3.x,q3.z,i0,10)){BLD.push({x:q3.x,z:q3.z,w:w*.9,d:d*.9,fl:Math.max(1,fl-1),rot:rot,i:i0,sd:sdh,lat:lat2,town:false});occSet(q3.x,q3.z,w,d,rot);}}}}

  // ================= 材質 =================
  var VM=v10mats(),terMat=VM.terMat,terMatT=VM.terMatT,roadMatP=VM.roadMatP,RLEN=VM.RLEN,concMat=VM.concMat,concMatV=VM.concMatV,railMat=VM.railMat,postMat=VM.postMat,reflM=VM.reflM,dlMat=VM.dlMat,poleM=VM.poleM,wireM=VM.wireM,
    MB=VM.MB,MCd=VM.MCd,MS=VM.MS,MG=VM.MG,MBB=VM.MBB,GB=VM.GB,GC=VM.GC,GSh=VM.GSh,GSu=VM.GSu,GBB=VM.GBB,poleG=VM.poleG,boxG=VM.boxG,postG=VM.postG,reflG=VM.reflG,dlG=VM.dlG,rockC=VM.rockC,rockN=VM.rockN;
  function leafM2(k,amp,H,side){var m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0,side:side||THREE.FrontSide});m.envMapIntensity=.6;return windMat(m,H,amp,k,true);}
  var MSak=leafM2('v10cws',.09,4.5),MSg=leafM2('v10cwg',.08,6.5),MJu=leafM2('v10cwj',.03,4.5),MPa=leafM2('v10cwp',.12,3.6,THREE.DoubleSide);
  var GSak=geoSakura(),GSg=geoSweetgum(),GJu=geoJuniper(),GPa=geoPalm(),GHe=geoHedge(),GLp=geoStreetLamp(),GCam=geoSpeedCam();
  var bldM=v10cBldMat();
  var lampLens=new THREE.MeshBasicMaterial({color:new THREE.Color(.6,.6,.58)}),lensG=new THREE.BoxGeometry(.3,.04,.62).translate(0,7.83,-2.85);
  var glowM=new THREE.MeshBasicMaterial({map:puffTex,color:new THREE.Color(.55,.36,.17),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,toneMapped:false});v18Pool(glowM);
  var swM=new THREE.MeshStandardMaterial({color:C(0xa8a6a0),roughness:.9,map:VM.concMat.map,side:THREE.DoubleSide}),wallM2=VM.concMatV.clone();wallM2.side=THREE.DoubleSide;   // 人行道
  // ---------- 地表顏色（路旁網格、外圍高度場、30 m 區域地形共用 → 接縫看不出來） ----------
  function terCol(x,z,h,d,dn,o){var n=vnoise(x/40,z/40,44),dry=Math.max(0,Math.min(1,(n-.35)*2))*.5;
    var tr=.9+.1*n,tg=.94,tb=.8;tr+=dry*.24;tg+=dry*.05;tb-=dry*.12;
    var up=smoothstep(250,420,h);tr*=1-.08*up;tb*=1+.04*up;
    if(d>30){var f=smoothstep(30,80,d)*(dn?1:.75);tr*=1-.5*f;tg*=1-.38*f;tb*=1-.5*f;}
    if(h>760){var u=smoothstep(760,900,h);tr+=(1.15-tr)*u;tg+=(1.08-tg)*u;tb+=(.72-tb)*u;}
    var ub=1-smoothstep(12,45,h);if(ub>0&&d>40){tr+=(.8-tr)*ub;tg+=(.78-tg)*ub;tb+=(.72-tb)*ub;}
    var pd=FLAT.length?inPad(x,z,1):null;if(pd){if(pd.lawn){tr=.78;tg=1.12;tb=.62;}else if(pd.paved){tr=tg=tb=.62;}}
    o.r=lin(Math.min(1.25,tr)*.86);o.g=lin(Math.min(1.25,tg)*.86);o.b=lin(Math.min(1.25,tb)*.86);}

  yield .2;var T05=performance.now();
  // ================= 外圍高度場（7.5 m，對齊區域地形 30 m 格點；每塊 300 m） =================
  var TS_=300,GS=7.5,NC=TS_/GS,MAR=185,TMAX=MAR+TS_*.71;
  var x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(i=0;i<N;i++){x0=Math.min(x0,PX[i]);x1=Math.max(x1,PX[i]);z0=Math.min(z0,PZ[i]);z1=Math.max(z1,PZ[i]);}
  x0=hf.x0+Math.floor((x0-TMAX-hf.x0)/TS_)*TS_;z0=hf.z0+Math.floor((z0-TMAX-hf.z0)/TS_)*TS_;x1+=TMAX;z1+=TMAX;
  var TX=Math.ceil((x1-x0)/TS_),TZ=Math.ceil((z1-z0)/TS_),GX=TX*NC+1,GZ=TZ*NC+1,GH=new Float32Array(GX*GZ),GD=new Float32Array(GX*GZ),GJ=new Int32Array(GX*GZ),GU=new Uint8Array(GX*GZ),TCOV=new Uint8Array(TX*TZ);
  function hfD(x,z){var fx=clamp((x-hf.x0)/hf.G,0,hf.nx-1.001),fz=clamp((z-hf.z0)/hf.G,0,hf.nz-1.001),c=fx|0,r=fz|0;fx-=c;fz-=r;var D=hf.D,nx=hf.nx;
    return Math.min(D[r*nx+c],D[r*nx+c+1],D[(r+1)*nx+c],D[(r+1)*nx+c+1]);}
  for(var tzi=0;tzi<TZ;tzi++)for(var txi=0;txi<TX;txi++){yield .2+.2*(tzi*TX+txi)/(TX*TZ);var txx=x0+txi*TS_,tzz=z0+tzi*TS_,ccx0=txx+TS_/2,ccz0=tzz+TS_/2;
    var cr=rowsNear(ccx0,ccz0,TMAX+40),dmin=1e9;for(q=0;q<cr.length;q+=2){var dq=Math.hypot(ccx0-PX[cr[q]],ccz0-PZ[cr[q]]);if(dq<dmin)dmin=dq;}if(dmin>TMAX)continue;TCOV[tzi*TX+txi]=1;
    var cl=sub4(rowsNear(ccx0,ccz0,TS_*.71+200)),c0=txi*NC,r0z=tzi*NC;
    for(a=0;a<=NC;a++)for(b=0;b<=NC;b++){var gi=(r0z+a)*GX+(c0+b);if(GU[gi])continue;var px=x0+(c0+b)*GS,pz=z0+(r0z+a)*GS;
      if(hfD(px,pz)>205){GH[gi]=hb(px,pz);GD[gi]=999;GJ[gi]=-1;}else{GH[gi]=Ht(px,pz,cl);GD[gi]=HD;GJ[gi]=HJ;}GU[gi]=1;}}
  for(var it=0;it<3;it++){yield .4+.02*it;var GH2=GH.slice();for(var gz=1;gz<GZ-1;gz++)for(var gx=1;gx<GX-1;gx++){var gi2=gz*GX+gx;if(!GU[gi2]||GD[gi2]<24||GD[gi2]>175)continue;
      if(!GU[gi2-1]||!GU[gi2+1]||!GU[gi2-GX]||!GU[gi2+GX]||!GU[gi2-GX-1]||!GU[gi2-GX+1]||!GU[gi2+GX-1]||!GU[gi2+GX+1])continue;
      var w=Math.min(1,(GD[gi2]-24)/30)*(1-smoothstep(120,175,GD[gi2])),av=(GH[gi2-1]+GH[gi2+1]+GH[gi2-GX]+GH[gi2+GX]+GH[gi2-GX-1]+GH[gi2-GX+1]+GH[gi2+GX-1]+GH[gi2+GX+1]+GH[gi2]*2)/10;
      if(FLAT.length&&inPad(x0+gx*GS,z0+gz*GS,4))w=0;GH2[gi2]=GH[gi2]*(1-w)+av*w;}GH=GH2;}
  function gridY(x,z){var fx=(x-x0)/GS,fz=(z-z0)/GS,c=Math.floor(fx),r=Math.floor(fz);if(c<0||r<0||c>=GX-1||r>=GZ-1)return hb(x,z);fx-=c;fz-=r;var k=r*GX+c;
    if(!GU[k]||!GU[k+1]||!GU[k+GX]||!GU[k+GX+1])return H(x,z);if(fx+fz<=1)return GH[k]+(GH[k+1]-GH[k])*fx+(GH[k+GX]-GH[k])*fz;return GH[k+GX+1]+(GH[k+GX]-GH[k+GX+1])*(1-fx)+(GH[k+1]-GH[k+GX+1])*(1-fz);   /* v10c：跟地形網格三角形一致 */}
  // 看得到的地表高度（物件擺放用）
  // v10c 修正：地表高度＝實際畫出來的網格（路旁斷面依欄位線性內插、前後兩列內插；外面用高度場）
  var _gq={},CLST=[0,.7,1.6,2.8,4.4,6.6,9.4,11.25];
  function colY(i,sd,lat0,sc,c){var L=lat0+CLST[c]*sc,ty=sideType(i,sd);if(c===0)return ty==='r'?PY[i]-.08:PY[i]+.15;P(i,sd*L,0,_gq);if(c===CLST.length-1)return Hq(_gq.x,_gq.z,sub3(rowsNear(_gq.x,_gq.z,120)));return own(i,sd*L);}
  function gY(i,sd,lat,x,z){var ty=sideType(i,sd),lat0=ty==='s'?7.2:(ty==='g'?6.25:5.62),ol=outLat(i,sd),sc=(ol-lat0)/11.25;if(lat<lat0)return ty==='r'?PY[i]-.08:PY[i]+.15;if(lat>ol)return surfY(x,z);
    var o=(lat-lat0)/sc,c=0;while(c<CLST.length-2&&CLST[c+1]<o)c++;var f=Math.max(0,Math.min(1,(o-CLST[c])/(CLST[c+1]-CLST[c])));return colY(i,sd,lat0,sc,c)*(1-f)+colY(i,sd,lat0,sc,c+1)*f;}
  function surfY(x,z){nearest(x,z);if(HD<17.5){var j=HJ,lt=latOf(j,x,z),sd=lt<0?-1:1,al=Math.abs(lt);if(al<=outLat(j,sd)){var th=TH[j],u=(x-PX[j])*Math.cos(th)+(z-PZ[j])*Math.sin(th),j2=clamp(j+(u>=0?1:-1),0,N-1),w=Math.min(1,Math.abs(u)/DS);
      var y1=gY(j,sd,al,x,z),lt2=latOf(j2,x,z);if(w<.02||(lt2<0?-1:1)!==sd)return y1;return y1*(1-w)+gY(j2,sd,Math.abs(lt2),x,z)*w;}}return gridY(x,z);}
  yield .46;var T1=performance.now();

  // ================= 沿路區塊 =================
  function geoFor(base,sph){var g2=new THREE.BufferGeometry();for(var a in base.attributes)g2.setAttribute(a,base.attributes[a]);if(base.index)g2.setIndex(base.index);g2.boundingSphere=sph.clone();g2.boundingBox=null;return g2;}
  var CHUNKS=[],TILES=[],ALL={tri:0,inst:0,bld:0};
  function inst(geo,mat,cap,sph,cast){var m=new THREE.InstancedMesh(geoFor(geo,sph),mat,cap);m.count=0;m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3);m.castShadow=!!cast;m.receiveShadow=true;m.frustumCulled=true;return m;}
  function put(M,x,y,z,sx,sy,ry,cr,cg,cb){if(M.count>=M.instanceMatrix.count)return false;dummy.position.set(x,y,z);dummy.rotation.set(0,ry,0);dummy.scale.set(sx,sy,Math.abs(sx));dummy.updateMatrix();
    M.setMatrixAt(M.count,dummy.matrix);tmpC.setRGB(cr,cg,cb);M.setColorAt(M.count,tmpC);M.count++;return true;}
  function fin(M,Gc){if(!M.count)return;M.instanceMatrix.needsUpdate=true;M.instanceColor.needsUpdate=true;Gc.add(M);ALL.inst+=M.count;}
  function curv(i){var m=0;for(var j=Math.max(0,i-12);j<=Math.min(N-1,i+20);j+=2)if(Math.abs(T[j])>Math.abs(m))m=T[j];return m;}
  var CHR=100,LST=[0,.7,1.6,2.8,4.4,6.6,9.4,11.25];
  // 路燈位置（下坡側、護欄後；山上 42 m、嶺頭以下 30 m 一支）
  var LAMPS=[];for(s=30;s<L-10;){var il=Math.round(s/DS),sdl=SIDE[il]?-SIDE[il]:(LAMPS.length%2?1:-1);LAMPS.push({i:il,sd:sdl});s+=s<4400?42:30;}
  // 測速照相桿：四段格致國中前、三段陽明山國小前、二段 29 巷下坡彎
  var SCAM=[[1150,-1],[3080,1],[5560,1]];
  // v11a：華興中學校舍前面（路和校舍之間）的民宅移走，不擋校舍（只從清單拿掉，不改亂數用量）
  (function(){var i1=Math.round(6650/DS),sd1=own0(i1,30)<own0(i1,-30)?1:-1,c0=Math.round(6680/DS);BLD=BLD.filter(function(B){return !(B.sd===sd1&&Math.abs((B.i-c0)*DS)<44&&Math.abs(B.lat)<31);});})();
  var BLDC={};BLD.forEach(function(B){var c=Math.floor(B.i/CHR);(BLDC[c]||(BLDC[c]=[])).push(B);});
  var KIT0=v10cKit();
  var WALLC=['#968f82','#a39c8d','#8b867b','#ada796','#9c8b74','#7f868c','#a39886','#94856f','#b0aa9b','#8a7d6f','#a08678','#939888','#b39c8a','#8c9a90'].map(function(h){return KIT0.lc(h);});
  var TILEC=['#908b80','#7c8483','#a0987f','#8a7a68','#a8a293','#977d72','#7e8892','#b59c96','#8f9f8a'].map(function(h){return KIT0.lc(h);});
  var HK=hsNew();
  function house(K,B,cast){var y0=Math.min(surfY(B.x,B.z),PY[B.i]-.2),c=Math.cos(B.rot),sn=Math.sin(B.rot),lo=1e9,hi=-1e9;
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(p){var X=B.x+p[0]*B.w/2*c-p[1]*B.d/2*sn,Z=B.z+p[0]*B.w/2*sn+p[1]*B.d/2*c,h=surfY(X,Z);lo=Math.min(lo,h);hi=Math.max(hi,h);});
    if(hi-lo>7)return false;var ext=(B.town||B.i*DS>4100)?1.9:.6,okc=true;[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(p){var X=B.x+p[0]*B.w/2*c-p[1]*(B.d/2+ext)*sn,Z=B.z+p[0]*B.w/2*sn+p[1]*(B.d/2+ext)*c;if(distRoad(X,Z,30)<6.8)okc=false;});if(!okc)return false;var base=Math.max(lo,Math.min(hi,PY[B.i]+.15))-.1,fh=3.1,hh=B.fl*fh,r=v10hash(B.x*.13+B.z*.71),wc=WALLC[Math.floor(r*WALLC.length)],tile=r>.45;
    if(tile)wc=TILEC[Math.floor(r*37)%TILEC.length];
    var sB=B.i*DS,shop=B.town||(sB>4100&&r<.2)||(sB>4100&&sB<4720&&r<.8),f=-B.sd,villa=!shop&&(sB<4100||sB>4720),la=Math.abs(latOf(B.i,B.x,B.z))-B.d/2;
    hsHouse(HK,B.i,{x:B.x,z:B.z,w:B.w,d:B.d,rot:B.rot,f:f},villa?{base:base,lo:lo,fl:Math.min(B.fl,2),style:2,roof:B.w>B.d*1.05?'gable':'hip',rc:['#7a3f30','#4a5058','#5d4438','#3f4a4c'][Math.floor(r*97)%4],fin:r<.45?4:r<.75?3:2,seed:r,hf:surfY,room:Math.max(0,la-9.0)}:{base:base,lo:lo,fl:B.fl,shop:shop,seed:r,hf:surfY,room:Math.max(0,la-6.7)});
    ALL.bld++;return true;}
  for(var r0=0;r0<N-1;r0+=CHR){yield .46+.3*r0/N;var r1=Math.min(N-1,r0+CHR),Gc=new THREE.Group(),rows=[];for(i=r0;i<=r1;i++)rows.push(i);var ci=r0/CHR;
    var bx=0,bz=0,by=0;rows.forEach(function(i){bx+=PX[i];bz+=PZ[i];by+=PY[i];});bx/=rows.length;bz/=rows.length;by/=rows.length;var rad=0;rows.forEach(function(i){rad=Math.max(rad,Math.hypot(PX[i]-bx,PZ[i]-bz));});
    var sph=new THREE.Sphere(new THREE.Vector3(bx,by,bz),rad+70);
    // 路面
    var road=new THREE.Mesh(v10grid(rows,[0,1,2,3,4],function(i,c,o){var L2=[-5,-2.5,0,2.5,5][c];if(c===0&&sideType(i,-1)==='r')L2=-5.62;if(c===4&&sideType(i,1)==='r')L2=5.62;P(i,L2,0,o);o.u=(L2+5)/10.62;o.v=i*DS/RLEN;}),roadMatP);
    road.receiveShadow=true;Gc.add(road);
    var STR=[],GUT=[],RAI=[],SWK=[],WAL=[];
    [-1,1].forEach(function(sd){STR.push(v10grid(rows,LST.map(function(v,c){return c;}),function(i,c,o){var ty=sideType(i,sd),up=ty!=='r',lat0=ty==='s'?7.2:(up?6.25:5.62),sc=(outLat(i,sd)-lat0)/11.25,al=lat0+LST[c]*sc,L=sd*al;P(i,L,0,o);
        var y=c===LST.length-1?Hq(o.x,o.z,sub3(rowsNear(o.x,o.z,120))):own(i,L);if(c===0)y=ty==='s'?PY[i]+.15:(up?PY[i]+.15:PY[i]-.08);
        o.y=y;var oo=Math.max(0,al-6.25);var bl=(ty==='g')?Math.min(1,Math.max(0,(1-smoothstep(4,11,oo))*(.75+.9*vnoise(o.x/9,o.z/9,43)))):0;if(wallH(i,sd)>0)bl*=.3;o.bl=bl;
        terCol(o.x,o.z,y,al,!up,o);if((i*DS>TOWN-40&&al<15)||occ(o.x,o.z)){var pv=.3+.04*vnoise(o.x/5,o.z/5,9);o.r=pv;o.g=pv*.98;o.b=pv*.93;o.bl=0;}o.v=(al+Math.abs(y-PY[i]))/3.4;o.u=i*DS/3.4;}));});
    [-1,1].forEach(function(sd){var runs=[],cur=[],ct=null;rows.forEach(function(i){var ty=sideType(i,sd);if(ty!==ct){if(cur.length>1)runs.push([ct,cur]);cur=cur.length?[cur[cur.length-1]]:[];ct=ty;}cur.push(i);});if(cur.length>1)runs.push([ct,cur]);
      runs.forEach(function(rn){var ty=rn[0],rs=rn[1];
        if(ty==='g'){var GP=[[5.0,0],[5.12,0],[5.16,-.38],[5.24,-.43],[5.86,-.43],[5.94,-.38],[5.98,.17],[6.25,.17]],gp=[0];for(k=1;k<GP.length;k++)gp.push(gp[k-1]+Math.hypot(GP[k][0]-GP[k-1][0],GP[k][1]-GP[k-1][1]));
          GUT.push(v10grid(rs,GP.map(function(p,j){return j;}),function(i,j,o){P(i,sd*GP[j][0],GP[j][1],o);o.u=gp[j]*1.4;o.v=i*DS/1.6;}));}
        else if(ty==='s'){var SP=[[5.0,0],[5.0,.16],[5.18,.18],[7.2,.18]];SWK.push(v10grid(rs,SP.map(function(p,j){return j;}),function(i,j,o){P(i,sd*SP[j][0],SP[j][1],o);o.u=SP[j][0]*.5+SP[j][1];o.v=i*DS/2;}));}
        else{var WP=[[.06,.46],[.0,.5],[-.05,.55],[-.03,.6],[-.01,.62],[-.03,.64],[-.05,.69],[0,.74],[.06,.78]];
          RAI.push(v10grid(rs,WP.map(function(p,j){return j;}),function(i,j,o){P(i,sd*(5.45+WP[j][0]),WP[j][1],o);o.u=j/8;o.v=i*DS;}));}});
      // 擋土牆（上坡側）
      var wr=[];rows.forEach(function(i){if(wallH(i,sd)>0)wr.push(i);else{if(wr.length>1)mkW(wr);wr=[];}});if(wr.length>1)mkW(wr);
      function mkW(rs){var WPp=[[6.63,.1],[6.65,1],[6.97,1],[6.99,.6]];WAL.push(v10grid(rs,WPp.map(function(p,j){return j;}),function(i,j,o){var hh=wallH(i,sd);P(i,sd*WPp[j][0],j===0?.1:(j===3?hh*.6:hh+.05),o);o.u=j===0?0:(j===1?hh/2:hh/2+.2);o.v=i*DS/2;}));}});
    [[STR,terMat,false],[GUT,concMat,false],[RAI,railMat,true],[SWK,swM,false],[WAL,wallM2,true]].forEach(function(e){var mg=v10mergeIdx(e[0]);if(!mg)return;var mm=new THREE.Mesh(mg,e[1]);mm.receiveShadow=true;mm.castShadow=e[2];Gc.add(mm);});
    // 立柱、反光片、導標、電線桿
    var WIRE=null,Gn=new THREE.Group();
    var posts=inst(postG,postMat,140,sph,true),refl=inst(reflG,reflM,90,sph,false),dl=inst(dlG,dlMat,24,sph,true),tpl=inst(poleG,poleM,8,sph,true),tops=[];
    for(i=r0;i<r1;i+=2){[-1,1].forEach(function(sd){var ty=sideType(i,sd);if(ty==='g'){if(i%12===6){P(i,sd*6.12,.17+.52,q3);put(dl,q3.x,q3.y,q3.z,1,1,-TH[i],1,1,1);P(i,sd*6.06,1.08,q3);put(refl,q3.x,q3.y,q3.z,1.1,1.6,-TH[i],1,1,1);}}
        else if(ty==='r'){P(i,sd*5.6,.38,q3);put(posts,q3.x,q3.y,q3.z,1,1,-TH[i],1,1,1);if(i%6===0){P(i,sd*5.4,.84,q3);put(refl,q3.x,q3.y,q3.z,1,1,-TH[i],1,1,1);}}});}
    for(i=r0+8;i<r1;i+=22){var sdp=SIDE[i]||1,lat=sdp*7.6;if(sideType(i,sdp)==='s')lat=sdp*7.0;P(i,lat,0,q3);var gy=(sideType(i,sdp)==='s'?PY[i]+.18:own(i,lat)-.3);put(tpl,q3.x,gy,q3.z,1,1,-TH[i]+Math.PI/2,1,1,1);
      var ax=Math.cos(TH[i]+Math.PI/2),az=Math.sin(TH[i]+Math.PI/2);tops.push([[q3.x-ax*.85,gy+8.95,q3.z-az*.85],[q3.x,gy+8.95,q3.z],[q3.x+ax*.85,gy+8.95,q3.z+az*.85]]);}
    if(tops.length>1){var wp=[];for(k=1;k<tops.length;k++){var dd=Math.hypot(tops[k][1][0]-tops[k-1][1][0],tops[k][1][2]-tops[k-1][1][2]);if(dd>70)continue;for(var w=0;w<3;w++){var aa=tops[k-1][w],bb=tops[k][w];for(q=0;q<12;q++)[q/12,(q+1)/12].forEach(function(t1){var sag=4*t1*(1-t1)*.9;wp.push(aa[0]+(bb[0]-aa[0])*t1,aa[1]+(bb[1]-aa[1])*t1-sag,aa[2]+(bb[2]-aa[2])*t1);});}}
      var wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(wp,3));wg.boundingSphere=sph.clone();WIRE=new THREE.LineSegments(wg,wireM);}
    // 路燈＋燈罩（夜晚發亮）＋路面假光暈（每區合併成一個網格）
    var LPm=inst(GLp,poleM,12,sph,true),LNm=inst(lensG,lampLens,12,sph,false),GW=[],GWu=[];
    LAMPS.forEach(function(Lp){if(Lp.i<r0||Lp.i>=r1)return;var ty=sideType(Lp.i,Lp.sd),lat=Lp.sd*(ty==='r'?6.45:(ty==='s'?6.9:6.7));P(Lp.i,lat,0,q3);var gy=ty==='r'?PY[Lp.i]-.15:(ty==='s'?PY[Lp.i]+.18:Math.min(own(Lp.i,lat),PY[Lp.i]+1.2));
      var ry=-TH[Lp.i]+(Lp.sd>0?0:Math.PI);put(LPm,q3.x,gy,q3.z,1,1,ry,1,1,1);put(LNm,q3.x,gy,q3.z,1,1,ry,1,1,1);
      var cl2=Lp.sd*3.4,la=Math.max(-5.2,cl2-6.5),lb=Math.min(5.2,cl2+6.5),ia=Math.max(0,Lp.i-4),ib=Math.min(N-1,Lp.i+4),u0=(la-cl2+6.5)/13,u1=(lb-cl2+6.5)/13;
      var pts=[[ia,la],[ib,la],[ib,lb],[ia,lb]].map(function(p){P(p[0],p[1],0,q4);return [q4.x,PY[p[0]]+.04,q4.z];});
      GWu.push([u0,0],[u0,1],[u1,1],[u0,0],[u1,1],[u1,0]);GW.push(pts[0],pts[1],pts[2],pts[0],pts[2],pts[3]);});
    var GLW=null;if(GW.length){var gp2=[],gu=[];GW.forEach(function(p,n){gp2.push(p[0],p[1],p[2]);gu.push(GWu[n][0],GWu[n][1]);});var gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(gp2,3));gg.setAttribute('uv',new THREE.Float32BufferAttribute(gu,2));gg.computeVertexNormals();gg.computeBoundingSphere();GLW=new THREE.Mesh(gg,glowM);GLW.renderOrder=2;GLW.visible=false;Gc.add(GLW);}
    // 測速照相桿
    var CAMm=inst(GCam,poleM,2,sph,true);SCAM.forEach(function(sc){var ic=Math.round(sc[0]/DS);if(ic<r0||ic>=r1)return;var ty=sideType(ic,sc[1]),lat=sc[1]*8.4;P(ic,lat,0,q3);put(CAMm,q3.x,own(ic,lat)-.2,q3.z,1,1,-TH[ic]+(sc[1]>0?0:Math.PI),1,1,1);});
    // ---- 近處 3D 植物（依路段分區） ----
    var TB=inst(GB,MB,170,sph,true),TC=inst(GC,MCd,170,sph,true),TS=inst(GSh,MS,200,sph,true),TG=inst(GSu,MG,300,sph,false),TK=inst(GSak,MSak,24,sph,true),TF=inst(GSg,MSg,24,sph,true);
    for(s=r0*DS+3;s<r1*DS;s+=1.1){i=Math.round(s/DS);var cu=curv(i);
      var zA=s<1960?0:s<4474?1:s<TOWN?2:3,pT=[.42,.30,.13,.04][zA],pG=[.25,.08,.03,.0][zA],pS=[.22,.2,.12,.05][zA],pC=[.6,.35,.2,.1][zA];
      for(var side=0;side<2;side++){var sd=side?1:-1,ty=sideType(i,sd),up=ty==='g',inside=(Math.abs(cu)>.004)&&((cu>0)===(sd>0)),lat,x,z,y,ol=outLat(i,sd);
        if(rnd()<pG){lat=up?7.2+Math.pow(rnd(),1.6)*20:7.2+Math.pow(rnd(),1.4)*14;if(lat>ol-.5&&lat<17.5)continue;P(i,sd*lat,0,q3);x=q3.x;z=q3.z;if(occ(x,z))continue;y=gY(i,sd,lat,x,z);var sc=.75+rnd()*.6;
          put(TG,x,y-.05,z,sc,sc*(.85+rnd()*.4),rnd()*6.28,.9+rnd()*.15,.9+rnd()*.1,.85);}
        if(rnd()<pS){lat=(up?7.5:7.8)+rnd()*14;if(ty==='s')lat+=2;if(inside&&lat<13)lat+=6;P(i,sd*lat,0,q3);x=q3.x;z=q3.z;if(occ(x,z))continue;y=gY(i,sd,lat,x,z);var sc2=.8+rnd()*.8;put(TS,x,y-.15,z,sc2,sc2*(.8+rnd()*.4),rnd()*6.28,.8+rnd()*.3,.85+rnd()*.25,.8+rnd()*.2);}
        if(rnd()<pT){lat=(up?13:16)+Math.pow(rnd(),1.3)*(up?40:30);if(inside&&lat<20)lat+=8;if(lat>ol&&lat<17.5)lat=17.6;P(i,sd*lat,0,q3);x=q3.x;z=q3.z;if(occ(x,z))continue;y=gY(i,sd,lat,x,z);
          if(up&&lat<17)continue;if(nearRoad(x,z,i,9)||inViewCone(x,z))continue;
          var tc=rnd()<(up?.55:.4)*pC/.45?TC:TB,h=tc===TC?1.25+rnd()*.85:1.05+rnd()*.85,v=.78+rnd()*.35;put(tc,x,y-.3,z,h*(.85+rnd()*.3),h,rnd()*6.28,v*(tc===TC?.95:1),v*(1+rnd()*.15),v*.95);}
        // 山櫻花、楓香：全線路邊點綴
        if(rnd()<.022){lat=9.6+rnd()*6;P(i,sd*lat,0,q3);x=q3.x;z=q3.z;if(!occ(x,z)&&!nearRoad(x,z,i,7.5)){y=gY(i,sd,lat,x,z);var hk=.85+rnd()*.45,pk=rnd();put(TK,x,y-.2,z,hk*(.9+rnd()*.3),hk,rnd()*6.28,1,.92+pk*.1,.95+pk*.08);}}
        if(rnd()<.018){lat=9.6+rnd()*9;P(i,sd*lat,0,q3);x=q3.x;z=q3.z;if(!occ(x,z)&&!nearRoad(x,z,i,8)){y=gY(i,sd,lat,x,z);var hf2=.9+rnd()*.5,cc=rnd(),col=cc<.5?[.55,.85,.38]:(cc<.75?[1.25,.62,.22]:[1.15,.34,.2]);put(TF,x,y-.25,z,hf2,hf2,rnd()*6.28,col[0],col[1],col[2]);}}}}
    // ---- 建築（本區的民宅合併成一個網格） ----
    var K=v10cKit();(BLDC[ci]||[]).forEach(function(B){house(K,B);});
    var Gb=new THREE.Group(),HQ=HK.kit(r0);hsFinK(HQ,Gb);hsSweep(HQ.pads,[TB,TC,TS,TG,TK,TF]);var bg=K.geo();if(bg){var bm=new THREE.Mesh(bg,bldM);bm.castShadow=true;bm.receiveShadow=true;Gb.add(bm);Gc.userData.bmesh=bm;}
    var Gv=new THREE.Group();[TB,TC,TS,TK,TF,tpl,LPm,LNm,CAMm,dl].forEach(function(M){fin(M,Gv);});if(WIRE)Gv.add(WIRE);[posts,refl].forEach(function(M){fin(M,Gn);});
    var Gg=new THREE.Group();fin(TG,Gg);Gc.add(Gv,Gg,Gn,Gb);
    var cast=[TB,TC,TS,TK,TF,posts,dl,tpl,LPm,CAMm].concat(Gc.children.filter(function(o){return o.isMesh&&(o.material===railMat||o.material===wallM2);}));if(Gb.children[0])cast.push(Gb.children[0]);
    Gc.userData={veg:Gv,grass:Gg,near:Gn,bld:Gb,glow:GLW,sph:sph,cast:cast};
    G.add(Gc);CHUNKS.push(Gc);}
  yield .76;var T2=performance.now();

  // ================= 外圍高度場網格（每塊 300 m）＋遠景片狀樹林 =================
  var n1=NC+1;
  for(var tzi2=0;tzi2<TZ;tzi2++)for(var txi2=0;txi2<TX;txi2++){if(!TCOV[tzi2*TX+txi2])continue;yield .76+.14*(tzi2*TX+txi2)/(TX*TZ);var tx=x0+txi2*TS_,tz=z0+tzi2*TS_;
    var pos=new Float32Array(n1*n1*3),uv=new Float32Array(n1*n1*2),col=new Float32Array(n1*n1*3),blA=new Float32Array(n1*n1),idx=[],o={},DN=new Float32Array(n1*n1);
    var cb0=txi2*NC,cr0=tzi2*NC;
    for(a=0;a<n1;a++)for(b=0;b<n1;b++){var gi3=(cr0+a)*GX+(cb0+b),px=tx+b*GS,pz=tz+a*GS,kk2=a*n1+b,hh=GH[gi3],dn2=GD[gi3],jn=GJ[gi3];DN[kk2]=dn2;
      pos[kk2*3]=px;pos[kk2*3+1]=hh;pos[kk2*3+2]=pz;uv[kk2*2]=px/3.4;uv[kk2*2+1]=pz/3.4;
      var dnh=jn>=0?upv(jn,latOf(jn,px,pz)<0?-1:1)<=.12:true;terCol(px,pz,hh,dn2,dnh,o);col[kk2*3]=o.r;col[kk2*3+1]=o.g;col[kk2*3+2]=o.b;}
    for(a=0;a<n1;a++)for(b=0;b<n1;b++){var k0=a*n1+b,hx=pos[(a*n1+Math.min(NC,b+1))*3+1]-pos[(a*n1+Math.max(0,b-1))*3+1],hz=pos[(Math.min(NC,a+1)*n1+b)*3+1]-pos[(Math.max(0,a-1)*n1+b)*3+1];
      var sl=Math.hypot(hx,hz)/(2*GS);blA[k0]=Math.min(1,Math.max(0,(sl-.75)*2.2));}
    for(a=0;a<NC;a++)for(b=0;b<NC;b++){var A0=a*n1+b,B0=A0+1,C0=A0+n1,D0=C0+1;idx.push(A0,C0,B0,B0,C0,D0);}
    var tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(pos,3));tg.setAttribute('uv',new THREE.BufferAttribute(uv,2));tg.setAttribute('color',new THREE.BufferAttribute(col,3));tg.setAttribute('bl',new THREE.BufferAttribute(blA,1));
    tg.setIndex(idx);tg.computeVertexNormals();tg.computeBoundingSphere();
    var Gt=new THREE.Group(),tm=new THREE.Mesh(tg,terMatT);tm.receiveShadow=true;Gt.add(tm);
    var bsph=tg.boundingSphere.clone();bsph.radius+=20;var BBm=inst(GBB,MBB,560,bsph,false);
    for(q=0;q<1000&&BBm.count<560;q++){var fx=tx+rnd()*TS_,fz=tz+rnd()*TS_,ia=Math.min(NC-1,Math.floor((fz-tz)/GS)),ib=Math.min(NC-1,Math.floor((fx-tx)/GS)),kk3=ia*n1+ib;
      if(DN[kk3]<36||blA[kk3]>.55||inViewCone(fx,fz))continue;var fy=pos[kk3*3+1];if(fy<40)continue;if(FLAT.length&&inPad(fx,fz,6))continue;
      var jn2=GJ[(cr0+ia)*GX+(cb0+ib)],ss=jn2>=0?jn2*DS:(fy>300?0:5000),pk=ss<1960?1:ss<4474?.75:ss<TOWN?.4:.15;if(fy<90)pk*=.5;if(rnd()>pk)continue;
      var cedar=rnd()<(ss<1960?.5:.25),hh2=(cedar?9:7)+rnd()*6,vv=.72+rnd()*.4;put(BBm,fx,fy-.6,fz,(cedar?-1:1)*hh2*(cedar?.75:1.15),hh2,0,vv*.92,vv,vv*.9);}
    fin(BBm,Gt);Gt.userData.sph=bsph;G.add(Gt);TILES.push(Gt);}
  // ================= 30 m 區域地形（外圍更遠處；被 7.5 m 高度場蓋住的格子不畫） =================
  var RG=null,RBB=null;(function(){var nx=hf.nx,nz=hf.nz,Hh=hf.H,Dd=hf.D,n=nx*nz,pos=new Float32Array(n*3),col=new Float32Array(n*3),uv=new Float32Array(n*2),bl=new Float32Array(n),idx=[],o={};
    for(var r=0;r<nz;r++)for(var c=0;c<nx;c++){var kk=r*nx+c,x=hf.x0+c*hf.G,z=hf.z0+r*hf.G,h=Hh[kk];pos[kk*3]=x;pos[kk*3+1]=h;pos[kk*3+2]=z;terCol(x,z,h,Math.min(Dd[kk],2000),true,o);col[kk*3]=o.r;col[kk*3+1]=o.g;col[kk*3+2]=o.b;}
    for(r=0;r<nz;r++)for(c=0;c<nx;c++){var k0=r*nx+c,hx=Hh[r*nx+Math.min(nx-1,c+1)]-Hh[r*nx+Math.max(0,c-1)],hz=Hh[Math.min(nz-1,r+1)*nx+c]-Hh[Math.max(0,r-1)*nx+c];bl[k0]=Math.min(1,Math.max(0,(Math.hypot(hx,hz)/(2*hf.G)-.75)*2.2));}
    for(r=0;r<nz-1;r++)for(c=0;c<nx-1;c++){var xm=hf.x0+(c+.5)*hf.G,zm=hf.z0+(r+.5)*hf.G,ti=Math.floor((xm-x0)/TS_),tj=Math.floor((zm-z0)/TS_);if(ti>=0&&tj>=0&&ti<TX&&tj<TZ&&TCOV[tj*TX+ti])continue;
      var A0=r*nx+c,B0=A0+1,C0=A0+nx,D0=C0+1;idx.push(A0,C0,D0,A0,D0,B0);}   // 對角線 (0,0)–(1,1)，與 sampleH 內插一致
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('bl',new THREE.BufferAttribute(bl,1));
    g.setIndex(idx);g.computeVertexNormals();var nrm=g.attributes.normal;var up=0;for(var q2=0;q2<nrm.count;q2+=97)up+=nrm.getY(q2);
    if(up<0){var ia2=g.index.array;for(var q3i=0;q3i<ia2.length;q3i+=3){var tt=ia2[q3i+1];ia2[q3i+1]=ia2[q3i+2];ia2[q3i+2]=tt;}g.computeVertexNormals();}
    g.computeBoundingSphere();RG=new THREE.Mesh(g,terMatT);RG.receiveShadow=true;RG.frustumCulled=false;G.add(RG);
    // 遠山片狀樹林
    var cap=1500;RBB=new THREE.InstancedMesh(GBB,MBB,cap);RBB.count=0;RBB.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3);RBB.frustumCulled=false;
    for(var kq=0;kq<12000&&RBB.count<cap;kq++){var fx=hf.x0+v10hash(kq*1.13+.5)*(nx-1)*hf.G,fz=hf.z0+v10hash(kq*2.71+.3)*(nz-1)*hf.G,ti2=Math.floor((fx-x0)/TS_),tj2=Math.floor((fz-z0)/TS_);
      if(ti2>=0&&tj2>=0&&ti2<TX&&tj2<TZ&&TCOV[tj2*TX+ti2])continue;if(inViewCone(fx,fz))continue;var h0=hb(fx,fz);if(h0<60||h0>820)continue;var c0=Math.round((fx-hf.x0)/hf.G),r0=Math.round((fz-hf.z0)/hf.G);if(bl[r0*nx+c0]>.6)continue;
      var cedar=v10hash(kq*5.3)<.4,hh=(cedar?11:9)+v10hash(kq*7.7)*8,vv=.62+v10hash(kq*3.1)*.35;dummy.position.set(fx,h0-.8,fz);dummy.rotation.set(0,0,0);dummy.scale.set((cedar?-1:1)*hh*(cedar?.75:1.15),hh,hh);dummy.updateMatrix();
      RBB.setMatrixAt(RBB.count,dummy.matrix);tmpC.setRGB(vv*.9,vv,vv*.88);RBB.setColorAt(RBB.count++,tmpC);}
    RBB.instanceMatrix.needsUpdate=true;G.add(RBB);})();
  yield .9;var T3=performance.now();

  // ================= 地標與特色景物（合併成少數網格） =================
  var LM=new THREE.Group();G.add(LM);var LK=v10cKit(),lc=LK.lc,LMP=[],LMSIGN=[];
  var allSph=new THREE.Sphere(new THREE.Vector3(cx,PY[0]/2,cz),6000);
  var HE=inst(GHe,MS,260,allSph,true),PA=inst(GPa,MPa,80,allSph,true),JU=inst(GJu,MJu,90,allSph,true),LTB=inst(GB,MB,120,allSph,true),LSK=inst(GSak,MSak,30,allSph,true);
  function hedgeLine(x0_,z0_,x1_,z1_,y,h,wd){var L2=Math.hypot(x1_-x0_,z1_-z0_),n=Math.max(1,Math.round(L2/1.6)),ry=-Math.atan2(z1_-z0_,x1_-x0_);for(var k2=0;k2<n;k2++){var u=(k2+.5)/n;dummy.position.set(x0_+(x1_-x0_)*u,y,z0_+(z1_-z0_)*u);dummy.rotation.set(0,ry,0);dummy.scale.set(L2/n*1.08,h,wd);dummy.updateMatrix();
      if(HE.count<260){dummy.position.y=surfY(dummy.position.x,dummy.position.z)-.05;dummy.updateMatrix();HE.setMatrixAt(HE.count,dummy.matrix);tmpC.setRGB(.9+v10hash(k2+x0_)*.2,1,.9);HE.setColorAt(HE.count++,tmpC);}}}
  function loc(o,a,b){var c=Math.cos(o.rot),sn=Math.sin(o.rot);return [o.x+a*c-b*sn,o.z+a*sn+b*c];}
  // --- 山仔后美式洋房（1950 年代美軍顧問團宿舍風格） ---
  var WHITE=lc('#efece3'),ROOF=lc('#3c3b39'),ROOF2=lc('#4a3e36'),BRICK=lc('#8a5a48'),GLASS=lc('#a9c4cc'),GAR=lc('#d9d6cc'),TRIM=lc('#f6f4ee');
  AMH.forEach(function(Hs,n){var y=Hs.y,o={x:Hs.x,z:Hs.z,rot:Hs.rot},w=12+v10hash(n*3.1)*4,d=8+v10hash(n*5.7)*2,hh=3.1,rf=n%3===1?ROOF2:ROOF;
    var p=loc(o,0,1);LK.box(p[0],y-1.2,p[1],w,hh+1.2,d,o.rot,WHITE,3,null,5,y);LK.gable(p[0],y+hh,p[1],w,d,1.9,o.rot,rf,5,.7,WHITE);
    var pc=loc(o,w/2+.6,1+d/2-1.1);LK.box(pc[0],y,pc[1],1.2,6.4,1.1,o.rot,n%2?BRICK:lc('#9c958a'),8,lc('#55504a'),5,y);   // 壁爐煙囪
    var ps=loc(o,w/2+1.9,.2);LK.box(ps[0],y,ps[1],3.8,2.7,4.4,o.rot,GLASS,4,lc('#e4e2dc'),5,y);LK.box(ps[0],y+2.7,ps[1],4.1,.18,4.7,o.rot,TRIM,0,TRIM,5,y);   // 陽光房
    var pg=loc(o,-w/2-3.4,2.2);LK.box(pg[0],y,pg[1],6,2.8,6.4,o.rot,GAR,6,null,5,y);LK.gable(pg[0],y+2.8,pg[1],6.4,6,1.1,o.rot+Math.PI/2,rf,5,.3,WHITE);   // 車庫
    var pp=loc(o,1.5,1-d/2-1.2);LK.box(pp[0],y,pp[1],3.6,.2,2.4,o.rot,lc('#b8b2a6'),0,lc('#b8b2a6'),5,y);   // 門廊
    var dw=loc(o,-w/2-3.4,-5);LK.box(dw[0],y,dw[1],3.4,.06,9,o.rot,lc('#9a978f'),0,lc('#9a978f'),5,y);   // 車道
    // 庭院植栽：厚皮香樹籬、龍柏、黃椰子
    var a1=loc(o,-w/2-1.4,-10),a2=loc(o,10.5,-10);hedgeLine(a1[0],a1[1],a2[0],a2[1],y,1.1,.8);
    [[-9.5,-8.2],[9.5,-8.2],[-9.5,8.5],[9,8.5]].forEach(function(q2,m){var pj=loc(o,q2[0],q2[1]);put(JU,pj[0],surfY(pj[0],pj[1])-.1,pj[1],.9+v10hash(n+m)*.3,.9+v10hash(n*2+m)*.35,v10hash(n+m*3)*6,1,1,1);});
    [[5.5,-5.5],[-3.5,-5.8]].forEach(function(q2,m){var pa=loc(o,q2[0]+v10hash(n*7+m)*2,q2[1]);put(PA,pa[0],surfY(pa[0],pa[1])-.05,pa[1],.9+v10hash(n+m*5)*.4,.9+v10hash(n+m*9)*.4,v10hash(n*m+1)*6,1,1,1);});
    if(n%2===0){var pt=loc(o,8,7);put(LTB,pt[0],surfY(pt[0],pt[1])-.3,pt[1],1.3,1.4,n,.9,1,.9);}
    LMP.push(['house',Math.round(Hs.x),Math.round(y),Math.round(Hs.z)]);});
  // --- 文化後山觀景台＋景觀餐廳＋暖色燈串 ---
  var STR_L=[],LK0=LK;LK=v10cKit();(function(){if(!VIEW)return;var o={x:VIEW.x,z:VIEW.z,rot:VIEW.rot},y=VIEW.y,sd=VIEW.sd,DK=lc('#7a6a58'),RL=lc('#3a3c3e');
    // 平台：往盆地側懸挑的木平台（柱子落到坡面）
    var dp=loc(o,0,sd*9);LK.box(dp[0],y+.05,dp[1],22,.35,8,o.rot,DK,0,lc('#8b7760'),5,y);
    [-10,-5,0,5,10].forEach(function(a3){[sd*5.5,sd*12.5].forEach(function(b3){var pc=loc(o,a3,b3),gy=H(pc[0],pc[1]);if(gy<y-.2)LK.box(pc[0],gy-.5,pc[1],.35,y-gy+.6,.35,o.rot,lc('#6b6258'),0,null,5,gy);});});
    // 欄杆（立柱＋上下橫桿）
    for(var a3=-11;a3<=11;a3+=1.4){var pr=loc(o,a3,sd*12.9);LK.box(pr[0],y+.4,pr[1],.07,1.05,.07,o.rot,RL,0,RL,5,y);}
    [1.05,.6].forEach(function(hr){var pa=loc(o,0,sd*12.9);LK.box(pa[0],y+.4+hr,pa[1],22.2,.06,.06,o.rot,RL,0,RL,5,y);});
    [-11.1,11.1].forEach(function(a4){var pa=loc(o,a4,sd*9);LK.box(pa[0],y+1.4,pa[1],.06,.06,8,o.rot,RL,0,RL,5,y);});
    // 景觀餐廳（兩層、大面玻璃、屋頂露台）
    var rp=loc(o,-1,-sd*4.5);LK.box(rp[0],y-1.5,rp[1],20,4.9,9,o.rot,lc('#d9d2c4'),2,lc('#9a948a'),5,y);LK.box(rp[0],y+3.4,rp[1],15,3.2,7.5,o.rot,lc('#5b4a3c'),4,lc('#77706a'),5,y+3.4);
    LK.box(rp[0],y+6.6,rp[1],15.8,.3,8.2,o.rot,lc('#3d3a36'),0,lc('#3d3a36'),5,y);LK.box(rp[0],y+3.4,rp[1],20.2,.25,9.2,o.rot,lc('#e8e4dc'),0,lc('#a39e95'),5,y);
    // 遮陽傘與桌椅（簡化）
    [-7,-2,3,8].forEach(function(a5,m){var pu=loc(o,a5,sd*8.5);LK.box(pu[0],y+.4,pu[1],.06,2.3,.06,o.rot,RL,0,RL,5,y);LK.hip(pu[0],y+2.3,pu[1],2.4,2.4,.5,o.rot,m%2?lc('#efe6d0'):lc('#c84b33'),5,0);LK.box(pu[0],y+.4,pu[1],1.1,.75,1.1,o.rot,lc('#5a4636'),0,null,5,y);});
    // 燈串：沿欄杆與平台上方的懸鏈線
    var poles=[-11,-5.5,0,5.5,11].map(function(a6){var pp=loc(o,a6,sd*12.6);LK.box(pp[0],y+.4,pp[1],.08,3.2,.08,o.rot,RL,0,RL,5,y);return [pp[0],y+3.5,pp[1]];});
    var rr=[-8,-2,4,10].map(function(a6){var pp=loc(o,a6,-sd*.2);return [pp[0],y+3.6,pp[1]];});
    function cat(A,B,n2){for(var m=0;m<=n2;m++){var u=m/n2,sag=4*u*(1-u)*.55;STR_L.push(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u-sag,A[2]+(B[2]-A[2])*u);}}
    for(var m=0;m<poles.length-1;m++)cat(poles[m],poles[m+1],10);for(m=0;m<rr.length;m++)cat(rr[m],poles[Math.min(poles.length-1,m+1)],12);
    LMP.push(['view',Math.round(VIEW.x),Math.round(y),Math.round(VIEW.z)]);})();
  // v11a：觀景台整組（平台、欄杆、餐廳、燈串）以平台中心放大 VIEW_SC 倍，用自己的網格
  (function(){var vg=LK.geo();LK=LK0;if(!vg||!VIEW)return;var k=VIEW_SC,cx0=VIEW.x,cy0=VIEW.y,cz0=VIEW.z,pa=vg.attributes.position.array,fa=vg.attributes.fac.array,q;
    for(q=0;q<pa.length;q+=3){pa[q]=cx0+(pa[q]-cx0)*k;pa[q+1]=cy0+(pa[q+1]-cy0)*k;pa[q+2]=cz0+(pa[q+2]-cz0)*k;}
    for(q=0;q<fa.length;q+=2)fa[q+1]=cy0+(fa[q+1]-cy0)*k;
    for(q=0;q<STR_L.length;q+=3){STR_L[q]=cx0+(STR_L[q]-cx0)*k;STR_L[q+1]=cy0+(STR_L[q+1]-cy0)*k;STR_L[q+2]=cz0+(STR_L[q+2]-cz0)*k;}
    vg.computeBoundingSphere();var vm=new THREE.Mesh(vg,bldM);vm.castShadow=true;vm.receiveShadow=true;vm.name='v11view';LM.add(vm);})();
  var strGlow=points(STR_L,3.2,0xffb060,false,G),strBulb=points(STR_L,.7,0xfff0d0,false,G);strGlow.visible=strBulb.visible=false;
  // --- 便利商店（白色店面＋彩色帶，無任何商標或字）、公車亭 ---
  var HCV=hsNew();var shopLit=[];SHOPS.forEach(function(Sh,n){var o={x:Sh.x,z:Sh.z,rot:Sh.rot},y=Sh.y,band=[['#1f8a5a','#e8772e'],['#2a62b8','#e23b3b'],['#f08a1d','#2a9d5c']][n%3];
    var ctr=loc(o,0,1.5);hsHouse(HCV,Sh.i,{x:ctr[0],z:ctr[1],w:13,d:9,rot:o.rot,f:-1},{base:y,lo:y,fl:1,shop:1,cvs:[['#e9e7df','#2f8f63','#e07a34'],['#e9e7df','#2a62b8','#d8473f'],['#e9e7df','#e8902a','#2f9560']][n%3],name:hsId('晨光便利店'),seed:.31+n*.13,hf:function(x9,z9){return Math.max(y,surfY(x9,z9));},room:4.2});
    var p0=loc(o,0,-5.6);shopLit.push(p0[0],y+2.4,p0[1]);});
  SHELT.forEach(function(Sb,n){var i0=Sb.i,ty=sideType(i0,Sb.sd),lat=Sb.sd*8.3;P(i0,lat,0,q3);var y=ty==='s'?PY[i0]+.18:Math.max(PY[i0]+.1,own(i0,lat)-.2),o={x:q3.x,z:q3.z,rot:TH[i0]+(Sb.sd>0?0:Math.PI)},RL=lc('#4a5560');
    var bk=loc(o,0,.8);LK.box(bk[0],y,bk[1],4.2,.15,1.9,o.rot,lc('#9b978f'),0,lc('#9b978f'),5,y);
    [-1.9,1.9].forEach(function(a7){[-.1,1.6].forEach(function(b7){var pp=loc(o,a7,b7);LK.box(pp[0],y,pp[1],.09,2.5,.09,o.rot,RL,0,RL,5,y);});});
    var rf=loc(o,0,.75);LK.box(rf[0],y+2.5,rf[1],4.4,.12,2.2,o.rot,lc('#2b6aa8'),0,lc('#2b6aa8'),5,y);
    var bw=loc(o,0,1.62);LK.box(bw[0],y+.15,bw[1],3.9,2.2,.04,o.rot,lc('#bcd0d6'),4,null,5,y,true);
    var bn=loc(o,0,1.2);LK.box(bn[0],y+.45,bn[1],2.6,.08,.4,o.rot,lc('#8a6a4a'),0,null,5,y);
    var sg=loc(o,2.4,-.2);LK.box(sg[0],y,sg[1],.08,2.9,.08,o.rot,RL,0,RL,5,y);LK.box(sg[0],y+2.3,sg[1],.5,.5,.05,o.rot,lc('#2f7fd0'),0,null,5,y,true);});
  // --- 文化大學（華岡）：白牆綠色琉璃瓦宮殿式建築群（翹角、紅柱迴廊） ---
  function hall2(x,z,rot,w,d,h,tiers,wall,roof){var f=footH(x,z,w,d,rot),y=f[0]-1;var o={x:x,z:z,rot:rot};
    LK.box(x,y,z,w,h+(f[1]-f[0])+1,d,rot,wall,1,null,5,f[1]);var top=y+h+(f[1]-f[0])+1;
    for(var a8=-w/2+1.5;a8<=w/2-1.4;a8+=3){var pc=loc(o,a8,-d/2-.9);LK.box(pc[0],f[1],pc[1],.45,Math.min(4,top-f[1]),.45,rot,lc('#9c2f24'),0,null,5,f[1]);}
    var cr=loc(o,0,-d/2-.9);LK.box(cr[0],f[1]+4,cr[1],w,.4,2.2,rot,lc('#d9d2c2'),0,lc('#d9d2c2'),5,f[1]);
    LK.box(x,top,z,w+2.6,.45,d+2.6,rot,lc('#c9c2b0'),0,null,5,top);LK.hip(x,top+.45,z,w+1.6,d+1.6,Math.min(w,d)*.33,rot,roof,7,1.2);
    // 翹角
    [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(cn){var pe=loc(o,cn[0]*(w/2+2.4),cn[1]*(d/2+2.4));LK.box(pe[0],top+.3,pe[1],.35,.9,.35,rot,roof,7,roof,7,top);});
    if(tiers){var t2=top+.45+Math.min(w,d)*.2;LK.box(x,t2-1,z,w*.5,4.2,d*.5,rot,wall,1,null,5,t2-1);LK.box(x,t2+3.2,z,w*.5+2,.35,d*.5+2,rot,lc('#c9c2b0'),0,null,5,t2);LK.hip(x,t2+3.55,z,w*.5+1.2,d*.5+1.2,Math.min(w,d)*.22,rot,roof,7,1);}
    return top;}
  function footH(px,pz,w,d,rot){var cs=Math.cos(rot),sn=Math.sin(rot),lo=1e9,hi=-1e9;[[-1,-1],[1,-1],[-1,1],[1,1],[0,0]].forEach(function(q2){var X=px+q2[0]*w/2*cs-q2[1]*d/2*sn,Z=pz+q2[0]*w/2*sn+q2[1]*d/2*cs,h=surfY(X,Z);lo=Math.min(lo,h);hi=Math.max(hi,h);});return [lo,hi];}
  var CUW=lc('#efe9da'),CUR=lc('#2f8a5e');
  [[1900,70,46,18,14,1],[1960,95,38,16,12,0],[2030,72,52,20,16,1],[1990,140,34,16,11,0],[2090,120,40,18,13,0],[1870,120,30,14,10,0],[2140,85,28,14,10,0]].forEach(function(b8){var p=at(b8[0],b8[1]);hall2(p.x,p.z,p.rot,b8[2],b8[3],b8[4],b8[5],CUW,CUR);LMP.push(['cu',Math.round(p.x),0,Math.round(p.z)]);});
  (function(){var p=at(2050,175),top=hall2(p.x,p.z,p.rot,22,18,44,0,lc('#e9e4d6'),CUR);})();
  // --- 嶺頭：路邊小廟（紅牆、燕尾脊、香爐）＋公車亭已含 ---
  (function(){var i0=Math.round(4474/DS),sd=own0(i0,16)<own0(i0,-16)?1:-1,p=at(4486,sd*16),f=footH(p.x,p.z,8,6,p.rot),y=f[0]-.4,o={x:p.x,z:p.z,rot:p.rot+(sd<0?Math.PI:0)},R=lc('#b8322a'),OR=lc('#d9772b'),GD2=lc('#e8b23a');
    LK.box(p.x,y,p.z,8.6,.5+(f[1]-f[0]),7.2,o.rot,lc('#8d8a84'),0,lc('#a39e96'),5,y);var b0=y+.5+(f[1]-f[0]);
    LK.box(p.x,b0,p.z,7,4.2,5.5,o.rot,R,0,null,5,b0);var pf=loc(o,0,-3.3);[-2.8,-1,1,2.8].forEach(function(a9){var pc=loc(o,a9,-3.4);LK.box(pc[0],b0,pc[1],.4,3.9,.4,o.rot,lc('#a82a22'),0,null,5,b0);});
    LK.box(p.x,b0+4.2,p.z,8.4,.35,7.2,o.rot,lc('#6a2a1e'),0,null,5,b0);LK.gable(p.x,b0+4.55,p.z,8.2,7,2.1,o.rot,OR,7,.5);
    var rg=loc(o,0,0);LK.box(rg[0],b0+6.6,rg[1],8.6,.32,.32,o.rot,GD2,0,GD2,5,b0);
    [-1,1].forEach(function(e){var pe=loc(o,e*4.6,0);LK.box(pe[0],b0+6.6,pe[1],.9,.85,.25,o.rot+e*.5,GD2,0,GD2,5,b0);});   // 燕尾
    var ix=loc(o,0,-5.6);LK.box(ix[0],b0,ix[1],1.1,1.1,1.1,o.rot,lc('#5a5048'),0,lc('#3a3430'),5,b0);LK.hip(ix[0],b0+1.1,ix[1],1.2,1.2,.7,o.rot,lc('#5a5048'),5,.1);
    shopLit.push(ix[0],b0+1.6,ix[1]);LMP.push(['temple',Math.round(p.x),Math.round(b0),Math.round(p.z)]);})();
  // --- 華興中學：四層校舍（走廊、紅磚帶）＋紅磚校門 ---
  (function(){var s0=6650,i0=Math.round(s0/DS),sd=own0(i0,30)<own0(i0,-30)?1:-1,p=at(s0+30,sd*38),f=footH(p.x,p.z,70,16,p.rot),y=f[0]-1,o={x:p.x,z:p.z,rot:p.rot},hh=15+(f[1]-f[0])+1;
    LK.box(p.x,y,p.z,70,hh,16,p.rot,lc('#eee6d2'),1,lc('#8f8a80'),5,f[1]);
    for(var fl=1;fl<5;fl++){var pb=loc(o,0,-sd*8.6);LK.box(pb[0],f[1]+fl*3.6-.5,pb[1],70.4,.6,1.4,p.rot,lc('#a8452e'),8,lc('#9b4a36'),5,f[1]);}
    for(var a10=-34;a10<=34;a10+=4.25){var pc=loc(o,a10,-sd*9.1);LK.box(pc[0],f[1],pc[1],.5,15.2,.5,p.rot,lc('#e8dfca'),0,null,5,f[1]);}
    LK.box(p.x,y+hh,p.z,71,.8,17,p.rot,lc('#8a3b2a'),0,lc('#7e7a72'),5,y+hh);
    var gp=at(s0,sd*8),gy=Math.min(own(gp.i,sd*8),PY[gp.i]+.5),go={x:gp.x,z:gp.z,rot:gp.rot};
    [-4.2,4.2].forEach(function(a11){var pl=loc(go,a11,0);LK.box(pl[0],gy,pl[1],1.2,4.4,1.2,gp.rot,lc('#9c3f2b'),8,lc('#7f2f22'),5,gy);LK.box(pl[0],gy+4.4,pl[1],1.5,.3,1.5,gp.rot,lc('#d8cfbd'),0,null,5,gy);});
    var bm=loc(go,0,0);LK.box(bm[0],gy+3.8,bm[1],9.8,1.3,.8,gp.rot,lc('#7f2f22'),8,lc('#6f2a1e'),5,gy);
    var tx=cvs(256,48,function(c,w,h){c.fillStyle='#7f2f22';c.fillRect(0,0,w,h);c.fillStyle='#f5e7b8';c.font='bold 36px serif';c.textAlign='center';c.textBaseline='middle';c.fillText('華興中學',w/2,h/2+2);});
    var gt=new THREE.Group();gt.position.set(gp.x,gy,gp.z);gt.rotation.y=-gp.rot;LM.add(gt);
    [1,-1].forEach(function(f2){var pm=new THREE.Mesh(new THREE.PlaneGeometry(8.4,1.1),new THREE.MeshStandardMaterial({map:tx,roughness:.6,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:0}));pm.position.set(0,4.45,f2*.42);if(f2<0)pm.rotation.y=Math.PI;gt.add(pm);LMSIGN.push(pm.material);});
    LMP.push(['school',Math.round(p.x),Math.round(y),Math.round(p.z)]);})();
  // --- 士林官邸：白牆綠瓦洋房＋門廊柱＋花園樹籬 ---
  (function(){var e=N-1,fw=70,ex=PX[e]+Math.cos(TH[e])*fw+Math.sin(TH[e])*26,ez=PZ[e]+Math.sin(TH[e])*fw-Math.cos(TH[e])*26,rot=TH[e]-.35,f=footH(ex,ez,30,16,rot),y=f[0]-.8,o={x:ex,z:ez,rot:rot},hh=9+(f[1]-f[0]);
    LK.box(ex,y,ez,30,hh,16,rot,lc('#f1ead6'),1,null,5,f[1]);LK.box(ex,y+hh,ez,31.2,.5,17.2,rot,lc('#e8e0cc'),0,null,5,y+hh);LK.hip(ex,y+hh+.5,ez,31,17,5,rot,lc('#3d7a52'),7,.8);
    var por=loc(o,0,10);LK.box(por[0],f[1],por[1],10,5,5,rot,lc('#f6f0e0'),0,null,5,f[1]);LK.hip(por[0],f[1]+5,por[1],11,6,1.4,rot,lc('#3d7a52'),7,.2);
    [-4.2,-1.4,1.4,4.2].forEach(function(a12){var pc=loc(o,a12,12.4);LK.box(pc[0],f[1],pc[1],.55,5,.55,rot,lc('#fbf8f0'),0,null,5,f[1]);});
    for(var hx=-3;hx<=3;hx++){var hp=loc(o,hx*5-1.6,20),hq=loc(o,hx*5+1.6,20);hedgeLine(hp[0],hp[1],hq[0],hq[1],f[1],1.1,1.6);}
    var a13=loc(o,-22,26),a14=loc(o,22,26);hedgeLine(a13[0],a13[1],a14[0],a14[1],f[1],1,1);
    [[-18,16],[18,16],[-20,4],[20,4],[-12,24],[12,24]].forEach(function(q2,m){var pt=loc(o,q2[0],q2[1]);put(m<2?LTB:LSK,pt[0],surfY(pt[0],pt[1])-.3,pt[1],1.4,1.5,m,1,1,1);});
    LMP.push(['shilin',Math.round(ex),Math.round(y),Math.round(ez)]);})();
  [HE,PA,JU,LTB,LSK].forEach(function(M){fin(M,LM);});
  var lg=LK.geo();if(lg){var lmM=new THREE.Mesh(lg,bldM);lmM.castShadow=true;lmM.receiveShadow=true;LM.add(lmM);}
  hsFin(HCV,G);var shopGlow=points(shopLit,7,0xfff2d8,false,G);
  // --- 路牌升級：鋁板＋背面＋支架，夜晚像反光（emissive） ---
  var signPole=new THREE.MeshStandardMaterial({color:C(0x8a9096),metalness:.6,roughness:.45}),signBack=new THREE.MeshStandardMaterial({color:C(0x9aa0a6),metalness:.5,roughness:.55,side:THREE.DoubleSide});
  function twSign2(kind,s,side){var i0=Math.round(s/DS),ty=sideType(i0,side),lat=side*8.0,w=kind==='lim'?1.3:2.5,h=kind==='lim'?1.3:1.56,top=2.9,tex=twTex(kind),gy=own(i0,lat)-.15;
    var fm=new THREE.MeshStandardMaterial({map:tex,roughness:.45,metalness:0,transparent:kind==='lim',alphaTest:.5,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:0});LMSIGN.push(fm);
    var m=new THREE.Mesh(kind==='lim'?new THREE.CircleGeometry(.65,28):new THREE.PlaneGeometry(w,h),fm);P(i0,lat,0,q3);m.position.set(q3.x,gy+top,q3.z);m.rotation.y=-TH[i0]-Math.PI/2;LM.add(m);
    var bk=new THREE.Mesh(kind==='lim'?new THREE.CircleGeometry(.66,28):new THREE.PlaneGeometry(w+.04,h+.04),signBack);P(i0,lat+side*.03,0,q3);bk.position.set(q3.x,gy+top,q3.z);bk.rotation.y=-TH[i0]+Math.PI/2;LM.add(bk);
    P(i0,lat+side*.09,0,q3);var p=new THREE.Mesh(new THREE.CylinderGeometry(.045,.05,top+h/2,8),signPole);p.position.set(q3.x,gy+(top+h/2)/2,q3.z);p.castShadow=true;LM.add(p);
    [-.35,.35].forEach(function(dy){var br=new THREE.Mesh(new THREE.BoxGeometry(.06,.05,.12),signPole);br.position.set(q3.x,gy+top+dy*h,q3.z);br.rotation.y=-TH[i0];LM.add(br);});}
  [[120,1],[2560,-1],[5020,1],[6180,-1]].forEach(function(v){twSign2('brake',v[0],v[1]);});
  [[420,-1],[2300,1],[3800,-1],[4700,1],[5600,-1],[6420,1]].forEach(function(v){twSign2('lim',v[0],v[1]);});
  // 招牌（大門架＋路邊綠牌，同 v9）
  var nC0=G.children.length;sign('陽明山',34,'#1b6b3a',0,true,G);sign('終點 士林',FIN,'#b3261e',0,true,G);
  sign('前山公園',360,'#1b6b3a',1,false,G);sign('菁山路口',1815,'#1b6b3a',-1,false,G);sign('文化大學',1940,'#1b6b3a',1,false,G);
  sign('永公路口',4215,'#1b6b3a',1,false,G);sign('嶺頭',4462,'#1b6b3a',-1,false,G);sign('華興中學',6610,'#1b6b3a',1,false,G);sign('士林官邸',FIN+18,'#1b6b3a',-1,false,G);
  var SIGNM=[];for(var sc0=nC0;sc0<G.children.length;sc0++){var so=G.children[sc0];so.traverse(function(o2){if(o2.material&&o2.material.isMeshBasicMaterial&&o2.material.map)SIGNM.push(o2.material);});}
  // 彎道導標
  var chev=[0,1].map(function(k2){var im=new THREE.InstancedMesh(new THREE.PlaneGeometry(1.5,1.5),new THREE.MeshBasicMaterial({map:chevTex[k2],side:THREE.DoubleSide}),320);im.count=0;G.add(im);return im;});
  for(var ic=0;ic<N;ic+=5){var c1=T[ic];if(Math.abs(c1)<0.016)continue;var k3=c1>0?0:1,im2=chev[k3];if(im2.count>=320)continue;P(ic,(c1>0?-1:1)*7.35,1.5,q3);dummy.position.set(q3.x,q3.y,q3.z);dummy.rotation.set(0,-TH[ic]-Math.PI/2,0);dummy.scale.set(1,1,1);dummy.updateMatrix();im2.setMatrixAt(im2.count++,dummy.matrix);}
  // 路燈光點（夜晚）、民宅窗戶光點（遠處也看得到）
  var lampPts=[];LAMPS.forEach(function(Lp){var ty=sideType(Lp.i,Lp.sd);P(Lp.i,Lp.sd*(ty==='r'?6.45:6.8)-Lp.sd*2.85,7.85,q3);lampPts.push(q3.x,q3.y+(ty==='r'?-.15:0),q3.z);});
  var lampGlow=points(lampPts,5,0xffa85a,false,G);
  var townArr=[];BLD.forEach(function(B,n){if(v10hash(n*1.7)<.6){townArr.push(B.x,PY[B.i]+1.5+B.fl*1.4,B.z);}});var townGlow=points(townArr,7,0xffcf8a,false,G);

  v10bake(LM);v10cSweep(G,'yd');
  yield .95;var T4=performance.now();
  // ---- 台北盆地（遠景：城市、101 型高塔、遠山）。整組以相機為中心等比縮小（看起來一樣大、不會超出視距），不寫深度、最先畫 ----
  var CITY=new THREE.Group();G.add(CITY);var OF={fog:false,depthTest:false,depthWrite:false};
  function ofm(M,o){var m=new M(Object.assign({},OF,o||{}));return m;}
  var flM=ofm(THREE.MeshBasicMaterial,{color:C(0x7d8a8f)}),fl=new THREE.Mesh(new THREE.PlaneGeometry(44000,44000),flM);fl.rotation.x=-Math.PI/2;fl.position.set(cx,3,cz+6000);fl.renderOrder=-9.6;fl.frustumCulled=false;CITY.add(fl);
  var mtM=ofm(THREE.MeshBasicMaterial,{color:C(0x86a8c4),toneMapped:false}),MT=[[F.guanyin,616,3200],[F.wuzhi,699,2000],[F.nangang,375,1700],[F.datun,1092,2300],[[-9000,9800],260,4200],[[600,21000],820,7000],[[9500,8500],520,4200],[[6500,1500],820,3200],[[-4200,15500],300,3500],[[4800,15500],560,3200],[F.yuanshan,70,320]];
  MT.sort(function(a,b){return Math.hypot(b[0][0]-cx,b[0][1]-cz)-Math.hypot(a[0][0]-cx,a[0][1]-cz);});
  MT.forEach(function(m,n){var mt=new THREE.Mesh(new THREE.ConeGeometry(m[2],m[1],9,1),mtM);mt.position.set(m[0][0],m[1]/2,m[0][1]);mt.renderOrder=-9.55+n*.001;CITY.add(mt);});
  var cbM=ofm(THREE.MeshLambertMaterial,{color:0xffffff}),BB=[],ox=-500,oz=9800;
  for(k=0;k<6000&&BB.length<1700;k++){var a=hash(k*1.7+.2)*6.283,rr=Math.sqrt(hash(k*3.1+.7)),bx3=ox+Math.cos(a)*rr*5600,bz3=oz+Math.sin(a)*rr*4300;
    if(bz3<5950)continue;var d101=Math.hypot(bx3-F.t101[0],bz3-F.t101[1]);if(d101<160)continue;
    var core=Math.exp(-d101*d101/(2*1500*1500)),hb=12+Math.pow(hash(k*5.9),2)*45+core*hash(k*7.3)*110,wb=26+hash(k*2.3)*40;BB.push([bx3,bz3,wb,hb,wb*(.6+hash(k*4.1)*.7),k]);}
  BB.sort(function(a,b){return Math.hypot(b[0]+200,b[1]-2300)-Math.hypot(a[0]+200,a[1]-2300);});
  var cB=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),cbM,BB.length);cB.renderOrder=-9.3;cB.frustumCulled=false;
  var haze=new THREE.Color(),bcol=new THREE.Color();
  BB.forEach(function(b,n){dummy.position.set(b[0],3+b[3]/2,b[1]);dummy.rotation.set(0,hash(b[5])*.5,0);dummy.scale.set(b[2],b[3],b[4]);dummy.updateMatrix();cB.setMatrixAt(n,dummy.matrix);
    bcol.setHex([0xb8bcc0,0xc9c3b4,0x9aa3ab,0xd8d4cc,0x8e979e][b[5]%5]);bcol.lerp(haze.setHex(0xc4d4e0),.35);bcol.convertSRGBToLinear();cB.setColorAt(n,bcol);});
  CITY.add(cB);
  // 101 型高塔（原創造型：基座＋下段收窄＋八節外擴＋塔頂＋天線）
  var TW=[],tg=new THREE.Group();tg.position.set(F.t101[0],3,F.t101[1]);CITY.add(tg);
  function fr(r0,r1,h,y){var g=new THREE.CylinderGeometry(r1,r0,h,4,1);g.rotateY(Math.PI/4);g.translate(0,y+h/2,0);return [g,null];}
  TW.push([new THREE.BoxGeometry(110,24,80).translate(0,12,0),null]);TW.push(fr(36,27,98,24));
  for(k=0;k<8;k++)TW.push(fr(24,31,33,122+k*33));
  TW.push(fr(24,17,26,386));TW.push(fr(10,8,14,412));TW.push([new THREE.CylinderGeometry(1.2,3,82,6).translate(0,467,0),null]);
  var twM=ofm(THREE.MeshLambertMaterial,{color:C(0x5f8e8c)}),tw=new THREE.Mesh(mergeG(TW),twM);tw.renderOrder=-9.2;tg.add(tw);tg.scale.setScalar(1.7);   // 遠景高塔稍微放大，夜景比較醒目
  var acM=ofm(THREE.MeshBasicMaterial,{color:new THREE.Color(2.2,3.2,3.6)}),AC2=[];
  for(k=0;k<8;k++){var rg2=new THREE.CylinderGeometry(31.6,31.6,1.6,4,1,true);rg2.rotateY(Math.PI/4);rg2.translate(0,122+k*33+32,0);AC2.push([rg2,null]);}
  AC2.push([new THREE.SphereGeometry(4,8,6).translate(0,508,0),null]);var acc=new THREE.Mesh(mergeG(AC2),acM);acc.renderOrder=-9.15;tg.add(acc);
  // 城市燈光（夜晚）：一般街燈＋幾條大馬路的燈線
  var cl=[[],[],[]];
  for(k=0;k<9000&&cl[0].length+cl[1].length+cl[2].length<3*3600;k++){var a3=hash(k*2.9+.1)*6.283,r3=Math.sqrt(hash(k*1.3+.9)),lx=ox+Math.cos(a3)*r3*5900,lz=oz+Math.sin(a3)*r3*4500;if(lz<5300)continue;
    cl[k%5===0?2:(k%2?0:1)].push(lx,4+Math.pow(hash(k*6.1),3)*90,lz);}
  [[[-1300,5300],[-1600,13600]],[[-2600,5600],[-2900,12800]],[[-4200,7600],[3200,8100]],[[-3800,10200],[4200,10900]],[[200,6400],[1400,12500]],[[-5000,6500],[-1500,5900]]].forEach(function(ln2,n){for(var q=0;q<=260;q++){var u=q/260;cl[n%2].push(ln2[0][0]+(ln2[1][0]-ln2[0][0])*u+(hash(q+n*99)-.5)*30,5,ln2[0][1]+(ln2[1][1]-ln2[0][1])*u+(hash(q*3+n)-.5)*30);}});
  var LP=[[cl[0],30,0xffc27a],[cl[1],24,0xffe3b0],[cl[2],28,0xbcd6ff]].map(function(v,n){var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(v[0]),3));
    var p=new THREE.Points(g,new THREE.PointsMaterial({map:glowTex,size:v[1],color:v[2],transparent:false,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,fog:false,sizeAttenuation:true}));p.renderOrder=-9.0+n*.001;p.frustumCulled=false;p.userData.sz=v[1];CITY.add(p);return p;});
  var CR=[-14000,-6000,26000,26000],CF=1;   // 城市範圍（x0,z0,x1,z1，取最遠角落算縮放）
  function cityFrame(){var p=cam.position,dm=0;[[CR[0],CR[1]],[CR[2],CR[1]],[CR[0],CR[3]],[CR[2],CR[3]]].forEach(function(q){dm=Math.max(dm,Math.hypot(q[0]-p.x,q[1]-p.z));});
    var f=Math.min(1,5200/dm);CF=f;CITY.scale.setScalar(f);CITY.position.set(p.x*(1-f),p.y*(1-f),p.z*(1-f));CITY.updateMatrixWorld(true);
    for(var n=0;n<LP.length;n++)LP[n].material.size=LP[n].userData.sz*f;}

  // ---------- 區塊距離裁切（視錐裁切交給 three，包圍球已設好） ----------
  var cpos=new THREE.Vector3(),QL={high:1,mid:.8,low:.6},ql=1;
  function cull(){cpos.copy(cam.position);var lim=(night?900:1650)*Math.max(.8,ql);
    for(var q2=0;q2<CHUNKS.length;q2++){var Cq=CHUNKS[q2],U=Cq.userData,sp=U.sph,dd=sp.center.distanceTo(cpos)-sp.radius;Cq.visible=dd<lim;if(!Cq.visible)continue;
      U.veg.visible=dd<(night?380:620)*ql;U.grass.visible=dd<240*ql;U.near.visible=dd<260;U.bld.visible=dd<1100;if(U.glow)U.glow.visible=night&&dd<420;var cs=dd<90;for(var t2=0;t2<U.cast.length;t2++)U.cast[t2].castShadow=cs;}
    for(q2=0;q2<TILES.length;q2++){var sp2=TILES[q2].userData.sph;TILES[q2].visible=sp2.center.distanceTo(cpos)-sp2.radius<lim+200;}
    var dv=VIEW?Math.hypot(VIEW.x-cpos.x,VIEW.z-cpos.z):1e9;strGlow.visible=strBulb.visible=night&&dv<1500;}
  var GD0=Math.hypot(F.basin[0]-cx,F.basin[1]-cz);
  // 選單空拍鏡頭用的地面高度改成新的地表
  t.groundY=function(i,lat){var al=Math.abs(lat);if(al<=HALF)return PY[i];if(al<=6.3)return PY[i]-.1;if(al<=outLat(i,lat))return own(i,lat);P(i,lat,0,q4);return gridY(q4.x,q4.z);};
  var T5=performance.now();
  V10C_STATS={chunks:CHUNKS.length,tiles:TILES.length,inst:ALL.inst,houses:ALL.bld,amHouses:AMH.length,shops:SHOPS.length,shelters:SHELT.length,lamps:LAMPS.length,speedCams:SCAM.length,walls:RWALL.length,pads:FLAT.length,
    regionalTris:RG?RG.geometry.index.count/3:0,farTrees:RBB?RBB.count:0,lm:LMP,
    ms:{plan:Math.round(T05-T0),hfield:Math.round(T1-T05),chunks:Math.round(T2-T1),tiles:Math.round(T3-T2),landmarks:Math.round(T4-T3),total:Math.round(T5-T0)}};
  return {lamps:lampPts,quality:function(q2){ql=QL[q2]||1;RBB.visible=q2!=='low';},steam:[],ENDX:(F.basin[0]-cx)/GD0,ENDZ:(F.basin[1]-cz)/GD0,cx:cx,cz:cz,minY:minY,fog:[40,560,220,2600],city:CITY,H:H,
    frame:function(){v10U.time.value=performance.now()/1000;cull();cityFrame();},
    sky:function(n){lampGlow.visible=townGlow.visible=shopGlow.visible=n;LP.forEach(function(p){p.visible=n;});acc.visible=n;V10C_BLDU.night.value=n?1:0;
      setC(reflM.color,n?0xffb040:0xd08a1e);MBB.color.setScalar(n?.16:1);SIGNM.forEach(function(m){m.color.setScalar(n?.62:1);});LMSIGN.forEach(function(m){m.emissiveIntensity=n?.32:0;});
      lampLens.color.copy(n?new THREE.Color(4,2.9,1.5):new THREE.Color(.6,.6,.58));
      setC(flM.color,n?0x05070c:0x8d9aa3);setC(mtM.color,n?0x0b1426:0x86a8c4);setC(cbM.color,n?0x1a1e26:0xffffff);setC(twM.color,n?0x1c2a30:0x5f8e8c);cull();}};
}

/* ---------- v9：切換賽道（場景群組各建一次，之後只切換顯示） ---------- */
var BUILDMS={},SCN={},curScn=null,steam=[],cx=0,cz=0,minY=0,ENDX=1,ENDZ=0,HARD=null,skyReady=false;
// v13.3：蓋賽道改成 generator：讀取畫面一段一段做（ensureTrack 每幀做 ~14 ms），測試和連線用 useTrack 一次做完
function* trackGen(id){var t=TRS[id];if(!t){yield 0;if(TRKG[id]){var gb=TRKG[id](),rb;while(!(rb=gb.next()).done)yield .1*rb.value;t=TRS[id]=rb.value;}else t=getTrack(id);yield .1;}if(CT===t&&curScn&&SCN[id])return false;setTrackData(t);
  if(!SCN[id]){var G=new THREE.Group();G.name='track_'+id;G.visible=false;scene.add(G);var tb0=performance.now();HS.tk=id;HS.g=hsNew();var g2=(id==='qj'?sceneryQJ(G):id==='zs'?sceneryZS(G):id==='yt'?sceneryYT(G):id==='bl'?sceneryBL(G):id==='yd'?sceneryYD(G):sceneryYJ(G)),r;
    while(!(r=g2.next()).done)yield r.value;var S=r.value;S.G=G;hsEnd(G);v18Opt(G);BUILDMS[id]=Math.round(performance.now()-tb0);
    var H=new Uint8Array(N);for(var hi=0;hi<N;hi++){var hj=Math.min(N-1,hi+6);H[hi]=(hj>hi&&Math.abs(TH[hj]-TH[hi])/((hj-hi)*DS)>0.0095)?1:0;}S.HARD=H;SCN[id]=S;if(S.quality)S.quality(save.quality);}
  for(var k in SCN)SCN[k].G.visible=(k===id);
  if(curScn&&curScn!==SCN[id]&&curScn.leave)curScn.leave();   // v12b-2：離開第三章時還原星空／月亮透明度等
  curScn=SCN[id];steam=curScn.steam;cx=curScn.cx;cz=curScn.cz;minY=curScn.minY;ENDX=curScn.ENDX;ENDZ=curScn.ENDZ;HARD=curScn.HARD;
  for(k in SCN)if(k!==id)freeTrack(k);   // v13.3：只留目前這條賽道的景物（舊的釋放記憶體；回去時重蓋，固定亂數 → 一模一樣）
  if(skyReady)applySky();return true;}
function useTrack(id){var g=trackGen(id),r;while(!(r=g.next()).done);return r.value;}
// v13.3：釋放一條賽道：只丟「這條賽道自己用的」幾何、材質、貼圖（共用的還在別處用就留著）
function freeTrack(id){var S=SCN[id];if(!S)return;delete SCN[id];if(typeof LD!=='undefined'){delete LD.warm[id];delete LD.warm[id+'_race'];}
  var keep=new Set(),geo=new Set(),mat=new Set(),tex=new Set();
  function texOf(m,set){for(var p in m){var v=m[p];if(v&&v.isTexture)set.add(v);}if(m.uniforms)for(var u in m.uniforms){var w=m.uniforms[u]&&m.uniforms[u].value;if(w&&w.isTexture)set.add(w);}}
  function walk(o,fn,skip){if(o===skip)return;fn(o);for(var i=0;i<o.children.length;i++)walk(o.children[i],fn,skip);}
  walk(scene,function(o){if(o.geometry)keep.add(o.geometry);[].concat(o.material||[]).forEach(function(m){keep.add(m);texOf(m,keep);});},S.G);
  scene.remove(S.G);
  walk(S.G,function(o){if(o.isInstancedMesh)o.dispose();if(o.geometry)geo.add(o.geometry);[].concat(o.material||[]).forEach(function(m){mat.add(m);texOf(m,tex);});});
  geo.forEach(function(g){if(!keep.has(g))g.dispose();});mat.forEach(function(m){if(!keep.has(m))m.dispose();});tex.forEach(function(t){if(!keep.has(t))t.dispose();});
  S.G=null;}
useTrack('yj');

