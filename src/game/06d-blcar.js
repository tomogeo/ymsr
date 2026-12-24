/* ================= v18.4 Blender 重建的車（Z33S、P92、R36、V12S、RD28；高、中畫質用，低畫質沿用 buildCarGeo） =================
   資料：assets/bl-z33s.js 的 BLZ[車型][畫質 1 中／2 高]，每段＝[頂點數, 三角面數, [個數,槽,…], base64]
   段名：開頭 H 頭燈燈條（一直亮）、L 魚眼（夜晚亮）、T 尾燈燈條、沒有字母＝車身；結尾 S 要左右鏡射、C 不鏡射、W 一顆輪子
   加一台車：export.py 匯出 → BLZ 加一筆 → BLI 加燈的位置 → V18B 加一筆 */
// hg／tg：頭燈、尾燈光暈位置 [x,y,z]；wz：輪心離中線
var BLI={0:{hg:[[1.85,.690,.635]],tg:[[-1.85,.765,.565]],wz:.749,brk:[-1.507,1.352,.30,.016]},
  6:{hg:[[1.90,.68,.665]],tg:[[-2.10,.745,.50]],wz:.776,brk:[-1.613,.968,.26,.010]},
  7:{hg:[[2.04,.72,.75]],tg:[[-2.28,.835,.554]],wz:.796,brk:[-2.2525,1.238,.34,.011]},
  8:{hg:[[1.99,.53,.70]],tg:[[-2.18,.765,.74]],wz:.816,brk:[-2.2325,.847,.24,.012]},
  9:{hg:[[1.87,.53,.765]],tg:[[-2.06,.816,.55]],wz:.821,brk:[-2.1575,.862,.26,.010],noz:[[-2.18,.505,.17],[-2.18,.505,-.17],[-2.18,.505,.50],[-2.18,.505,-.50]],aw:[-1.95,.93]}};
// 車尾線條都是實體面，著色器畫的全部關掉；tl＝尾燈紅光照車尾的中心 [y, 離中線]
var V18B={0:{tr:[9,9,9,.1],bl:9,pl:0,dr:[9,9,9],dy:[.3,.8],cv:0,tl:[.765,.62]},
  6:{tr:[9,9,9,.1],bl:9,pl:0,dr:[9,9,9],dy:[.3,.8],cv:0,tl:[.745,.55]},
  7:{tr:[9,9,9,.1],bl:9,pl:0,dr:[9,9,9],dy:[.3,.8],cv:0,tl:[.835,.55]},
  8:{tr:[9,9,9,.1],bl:9,pl:0,dr:[9,9,9],dy:[.3,.8],cv:0,tl:[.765,.74]},
  9:{tr:[9,9,9,.1],bl:9,pl:0,dr:[9,9,9],dy:[.3,.8],cv:0,tl:[.816,.55]}};
// 第三煞車燈：看尾燈材質的顏色判斷有沒有踩煞車（玩家、對手、片頭、連線對戰都是改尾燈顏色），沒踩是暗紅燈殼、踩了才亮
function blBrk(ti,tail){var b=BLI[ti].brk,m=new THREE.Mesh(new THREE.BoxGeometry(.004,b[3],b[2]),new THREE.MeshBasicMaterial({color:0x200102}));m.position.set(b[0],b[1],0);
  m.onBeforeRender=function(){var k=clamp((tail.color.g-.08)/.4,0,1);m.material.color.setRGB(.06+4*k,.003+.10*k,.004+.07*k);};return m;}
function blOn(ti,lvl){return typeof BLZ!=='undefined'&&BLZ[ti]&&lvl>0&&BLZ[ti][lvl];}
function blDec(e,mir){var n=e[0],nt=e[1],s=atob(e[3]),i,j,o=n*6,k=mir?2:1,p=new Float32Array(n*3*k),q=new Float32Array(n*3*k),a=new Float32Array(n*k),w=new Float32Array(n*k),ix=new Uint16Array(nt*3*k),B=function(z,y){return s.charCodeAt(z*n+y);},S8=function(v){return v>127?v-256:v;};
  for(i=0;i<n;i++){var lo=B(0,i)|B(1,i)<<8|B(2,i)<<16,hi=B(3,i)|B(4,i)<<8|B(5,i)<<16;p[i*3]=(lo&16383)/16382*4.8-2.4;p[i*3+1]=((lo>>14)|((hi&15)<<10))/16382*4.8-2.4;p[i*3+2]=((hi>>4)&16383)/16382*4.8-2.4;w[i]=(hi>>18)/62;
    var x=S8(s.charCodeAt(o+i))/127,y=S8(s.charCodeAt(o+n+i))/127,z=1-Math.abs(x)-Math.abs(y);if(z<0){var x0=x;x=(1-Math.abs(y))*(x0>=0?1:-1);y=(1-Math.abs(x0))*(y>=0?1:-1);}var l=Math.sqrt(x*x+y*y+z*z)||1;q[i*3]=x/l;q[i*3+1]=y/l;q[i*3+2]=z/l;}
  for(i=0,j=0;i<e[2].length;i+=2){a.fill(e[2][i+1],j,j+e[2][i]);j+=e[2][i];}
  var c=n*8,hw=0;for(i=0;i<nt*3;i++){var d=s.charCodeAt(c++);if(d===255){d=s.charCodeAt(c)|s.charCodeAt(c+1)<<8;c+=2;}ix[i]=hw-d;if(d===0)hw++;}
  if(mir){for(i=0;i<n;i++){var h=(n+i)*3;p[h]=p[i*3];p[h+1]=p[i*3+1];p[h+2]=-p[i*3+2];q[h]=q[i*3];q[h+1]=q[i*3+1];q[h+2]=-q[i*3+2];a[n+i]=a[i];w[n+i]=w[i];}
    for(i=0;i<nt*3;i+=3){ix[nt*3+i]=ix[i]+n;ix[nt*3+i+1]=ix[i+2]+n;ix[nt*3+i+2]=ix[i+1]+n;}}
  return {p:p,n:q,s:a,o:w,i:ix};}
function blGeo(L){L=L.filter(Boolean);if(!L.length)return null;var nv=0,ni=0;L.forEach(function(e){nv+=e.s.length;ni+=e.i.length;});var p=new Float32Array(nv*3),n=new Float32Array(nv*3),s=new Float32Array(nv),o=new Float32Array(nv),ix=nv>65535?new Uint32Array(ni):new Uint16Array(ni),a=0,b=0;
  L.forEach(function(e){p.set(e.p,a*3);n.set(e.n,a*3);s.set(e.s,a);o.set(e.o,a);for(var k=0;k<e.i.length;k++)ix[b+k]=e.i[k]+a;a+=e.s.length;b+=e.i.length;});
  var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(n,3));g.setAttribute('aS',new THREE.BufferAttribute(s,1));g.setAttribute('aO',new THREE.BufferAttribute(o,1));g.setIndex(new THREE.BufferAttribute(ix,1));g.computeBoundingSphere();return g;}
// RD28 主動尾翼：翼片＋支柱（剖面同舊版，carPose 會升降）
function blWing(a){var s=new THREE.Shape(),g=new THREE.BoxGeometry(.07,1,.11),b;[[.23,0],[.23,.014],[-.05,.034],[-.23,.022],[-.23,0],[-.06,-.01]].forEach(function(q,i){s[i?'lineTo':'moveTo'](q[0],q[1]);});
  g.translate(0,.5,0);b=new THREE.ExtrudeGeometry(s,{depth:1.74,bevelEnabled:false});b.translate(0,0,-.87);return {x:a[0],y0:a[1],blade:b,stem:g};}
function blBuild(ti,lvl){var D=BLZ[ti][lvl],I=BLI[ti],T=TYPES[ti],E=function(k){return D[k]?blDec(D[k],k.slice(-1)==='S'):null;},P=function(c){return blGeo([E(c+'S'),E(c+'C')]);};
    var G={bl:true,Ln:T.Ln,W:T.W,hg:I.hg,tg:I.tg,noz:I.noz||[],aw:I.aw?blWing(I.aw):null,p:{head:P('H'),beam:P('L'),tail:P('T')},m:P(''),mw:blGeo([E('W')])};
  G.wh={R:T.R,pos:[[T.wf,1],[T.wf,-1],[T.wr,1],[T.wr,-1]].map(function(q){return [q[0],T.R,q[1]*I.wz,q[1]];})};return G;}
