(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
if(!window.THREE){document.body.innerHTML='<p style="padding:20px">3D 函式庫載入失敗，請確認網路後重新整理。</p>';return;}

/* ---------- 存檔 ---------- */
var save={unlocked:1,best:{},auto:true,music:true,night:true,car:0,steerSens:'mid',tutSeen:false,assist:'weak',diff:0,bestH:{}};
var QN={high:'高',mid:'中',low:'低'};
try{var sv=JSON.parse(localStorage.getItem('ymsRace')||'null');if(sv)for(var k in sv)save[k]=sv[k];}catch(e){}
// 畫質：沒存過就自動判斷（觸控裝置或螢幕短邊 < 900 預設「中」，否則「高」）
if(!QN[save.quality]){var tch=(window.matchMedia&&matchMedia('(pointer:coarse)').matches)||('ontouchstart' in window);
  save.quality=(tch||Math.min(screen.width||9999,screen.height||9999)<900)?'mid':'high';}
if(!QN[save.steerSens])save.steerSens='mid';
// v11a：甩尾輔助（關／弱／強，預設弱）、難度（0 一般／1 困難）、困難模式最佳紀錄；舊存檔沒有這些欄位就補預設
if(!{off:1,weak:1,strong:1}[save.assist])save.assist='weak';save.diff=save.diff===1?1:0;if(!save.bestH||typeof save.bestH!=='object')save.bestH={};
if(!{'0':1,lo:1,mid:1,hi:1}[save.musVol])save.musVol=(save.music===false)?'0':'mid';   // v7：舊存檔 music 開關 → 音樂音量
if(!{lo:1,mid:1,hi:1}[save.sfxVol])save.sfxVol='mid';
if(!{'0':1,lo:1,mid:1,hi:1}[save.engVol])save.engVol='mid';   // v14：引擎聲音量（舊存檔沒有 → 中）
if(save.hud!=='simple')save.hud='full';   // v13：顯示（一般／簡易）
delete save.trail;   // v12：尾燈光痕已移除，清掉舊存檔欄位
   // 舊存檔沒有轉向靈敏度 → 中
function persist(){try{localStorage.setItem('ymsRace',JSON.stringify(save));}catch(e){}}
// v9：舊存檔（v8 以前只有三關）→ 打贏過第三關就直接解鎖第二章；進度不會掉
if(!(save.ver>=9)){if(!save.best||typeof save.best!=='object')save.best={};if(save.best[2]||save.best['2'])save.unlocked=Math.max(save.unlocked|0,4);save.ver=9;try{if(localStorage.getItem('ymsRace'))persist();}catch(e){}}
save.unlocked=Math.max(1,Math.min(18,save.unlocked|0||1));   // v12b：第三章 巴拉卡公路（關卡 6–8）；v15：第四章陽投公路（9–11）；v17c：第五章 qj（12–14）、第六章 zs（15–17），上限＝關卡總數 NST（18；STAGES 在後面才定義，這裡先寫死 18）；舊存檔 unlocked≤6 不用改，打贏仰德第三關後自動解鎖第 7 關
for(var mi=0;mi<18;mi++)if(save.best&&save.best[mi])save.unlocked=Math.max(save.unlocked,Math.min(18,mi+2));   // v15：舊存檔已打贏關卡 8（unlocked 停在 9）→ 補成 10，第四章直接解鎖；v17c：打贏過關卡 11（停在 12）→ 補成 13，第五章直接解鎖
function unl(){return UNLOCK_ALL?NST:save.unlocked;}   // v14.2d：試作版（UNLOCK_ALL）全部關卡都能選，但不寫進存檔

/* ---------- 資料 ---------- */
// v9：車庫 6 台（後三台＝原本的對手車型，開放給玩家開）
var CARS=[
 {name:'Z33S',sub:'輕巧掀背',desc:'車身小、過彎最靈活，極速普通',stat:'極速★★☆ 加速★★☆ 過彎★★★',type:0,color:0xf4f4f0,trim:0x18a7a0,vmax:45,acc:9.5,grip:16.5},
 {name:'YP5',sub:'電動四驅',desc:'電馬達瞬間爆發，加速最猛，彎前要早煞車',stat:'極速★★★ 加速★★★ 過彎★☆☆',type:1,color:0xc8202a,trim:0x222222,vmax:53,acc:11.5,grip:13.5},
 {name:'XR60',sub:'油電四驅休旅',desc:'底盤穩、撞牆掉速最少，最好開',stat:'極速★★☆ 加速★★★ 過彎★★☆',type:2,color:0x1f5fd0,trim:0xe8e8e8,vmax:49,acc:11,grip:15},
 {name:'K12X',sub:'小型跨界休旅',desc:'車身短、抓地穩，加速比較溫和',stat:'極速★☆☆ 加速★★☆ 過彎★★★',type:3,color:0xf2c200,trim:0x222222,vmax:47,acc:10,grip:16},
 {name:'TR8S',sub:'稜角中型休旅',desc:'直線很兇，重心高，過彎要提早收',stat:'極速★★★ 加速★★☆ 過彎★☆☆',type:4,color:0x7a3fc4,trim:0x111111,vmax:51.5,acc:10.6,grip:14},
 {name:'LN45',sub:'豪華跨界休旅',desc:'馬力大、各項平均，高速最穩',stat:'極速★★★ 加速★★★ 過彎★★☆',type:5,color:0x16181c,trim:0xd4a017,vmax:50,acc:11.2,grip:14.6},
 // v14：四台高級車（破關解鎖；數值暫定，之後調手感）
 {name:'P92',sub:'後置後驅跑車',desc:'流線斜背的經典跑車，後驅最好甩，出彎要收油',stat:'極速★★★★ 加速★★★★ 過彎★★★★',type:6,color:0x9da3aa,trim:0x1a1a1a,vmax:54.5,acc:12,grip:16.8,lock:'破第一章（陽金公路）解鎖'},
 {name:'R36',sub:'四驅性能車',desc:'方正肌肉的四驅怪獸，高速抓地力驚人',stat:'極速★★★★ 加速★★★★ 過彎★★★★',type:7,color:0x4d535a,trim:0x121212,vmax:55.5,acc:12.4,grip:16.9,lock:'破第二章（仰德大道）解鎖'},
 {name:'V12S',sub:'中置四驅超跑',desc:'極低楔形車身，加速猛、抓地牢',stat:'極速★★★★★ 加速★★★★★ 過彎★★★★',type:8,color:0x66bd14,trim:0x141414,vmax:56.5,acc:12.8,grip:17.1,lock:'破第三章（巴拉卡公路）解鎖'},
 {name:'RD28',sub:'電動超跑',desc:'三馬達電動四驅，主動尾翼；起步與出彎噴出白氣',stat:'極速★★★★★ 加速★★★★★ 過彎★★★★★',type:9,color:0xe4e6e8,trim:0x101214,vmax:57.5,acc:13.8,grip:17.3,lock:'困難模式 9 關全破解鎖'}
];
// v14：新車解鎖條件（破第一／二／三章＝贏了關卡 2／5／8；RD28＝困難模式 9 關全破）。UNLOCK_ALL 是測試開關
var UNLOCK_ALL=false;   // 測試用：__game.unlockAll(true)（正式版拿掉網址 #unlockall）
function carUnlocked(i){var b=save.best||{},h=save.bestH||{};
  if(UNLOCK_ALL||i<6)return true;
  if(typeof MP!=='undefined'&&(MP.role||MPA))return true;   // v15.1 老師：連線對戰時雙方都能選全部車子（地圖本來就全開），不寫進存檔
  if(i===6)return !!b[2];if(i===7)return !!b[5];if(i===8)return !!b[8];
  if(i===9){for(var k=0;k<9;k++)if(!h[k])return false;return true;}   // v15：RD28＝困難「前 9 關（關卡 0–8，前三章）」全破，不隨 NST 變 12 而改（第四章不算）
  return true;}
// 車庫／選單的性能條（0～100）：極速 45～62.5、加速 9.5～15、過彎 13.5～18.2
function statPct(c){var mp=function(v,a,b){return Math.max(8,Math.min(100,Math.round(25+(v-a)/(b-a)*75)));};return [mp(c.vmax,45,62.5),mp(c.acc,9.5,15),mp(c.grip,13.5,18.2)];}
// v9：關卡（對手強度只看關卡；對手的車每關從已解鎖的車隨機抽，不會跟玩家同一台）
// 0～2＝第一章 陽金公路（數值同 v8）；3～5＝第二章 仰德大道；6～8＝第三章 巴拉卡公路（v12b）；9～11＝第四章 陽投公路（v15）；12～14＝第五章 菁山路・平菁街（v17c）；15～17＝第六章 至善路71巷（v17c）
var STAGES=[
 {tr:'yj',ch:0,name:'第一關　小油坑新手',desc:'彎道很保守',vmax:40,acc:8,grip:9.5},
 {tr:'yj',ch:0,name:'第二關　馬槽橋常客',desc:'直線很兇',vmax:46,acc:10,grip:11.5},
 {tr:'yj',ch:0,name:'第三關　陽金下坡王',desc:'幾乎不失誤',vmax:49,acc:11,grip:12.4},
 {tr:'yd',ch:1,name:'第一關　華岡學長',desc:'每天開這條上學',vmax:46.5,acc:10.1,grip:11.2},
 {tr:'yd',ch:1,name:'第二關　嶺頭夜貓',desc:'彎道很敢衝',vmax:48,acc:10.5,grip:11.7},
 {tr:'yd',ch:1,name:'第三關　仰德之王',desc:'整條路閉著眼都會開',vmax:49.5,acc:10.8,grip:12.2},
 {tr:'bl',ch:2,name:'第一關　鞍部霧中人',desc:'白霧裡也敢全油門',vmax:46.5,acc:10.3,grip:11.3},
 {tr:'bl',ch:2,name:'第二關　十八彎夜鷹',desc:'髮夾彎一個接一個',vmax:49,acc:10.7,grip:11.9},
 {tr:'bl',ch:2,name:'第三關　巴拉卡之神',desc:'下山路每個彎都背得出來',vmax:51,acc:11,grip:12.45},
 {tr:'yt',ch:3,name:'第一關　竹子湖的幽靈',desc:'濃霧裡只看得到他的尾燈',vmax:47.5,acc:10.5,grip:11.6},
 {tr:'yt',ch:3,name:'第二關　硫磺谷白煙',desc:'白煙一飄就消失在彎道裡',vmax:50,acc:10.9,grip:12.15},
 {tr:'yt',ch:3,name:'第三關　北投湯之王',desc:'每天泡完湯才下山',vmax:52,acc:11.2,grip:12.7},
 {tr:'qj',ch:4,name:'第一關　擎天崗的水牛王',desc:'草原上的水牛都認得他的排氣聲',vmax:48,acc:10.6,grip:11.75},
 {tr:'qj',ch:4,name:'第二關　牛奶湖白影',desc:'冷水坑的霧裡一道白影閃過',vmax:50.5,acc:11,grip:12.3},
 {tr:'qj',ch:4,name:'第三關　平等里櫻吹雪',desc:'櫻花一飄，他已經出彎了',vmax:52.5,acc:11.3,grip:12.85},
 {tr:'zs',ch:5,name:'第一關　溪山觀景台',desc:'一邊看盆地夜景一邊甩尾',vmax:48.5,acc:10.7,grip:11.9},
 {tr:'zs',ch:5,name:'第二關　71巷髮夾鬼',desc:'單線道髮夾彎也不收油',vmax:51,acc:11.1,grip:12.45},
 {tr:'zs',ch:5,name:'第三關　至善路之王',desc:'從山頂一路衝到故宮門口',vmax:53,acc:11.4,grip:13}
];
var RIVALS=STAGES,NST=STAGES.length;
var TRACKN={yj:'陽金公路',yd:'仰德大道',bl:'巴拉卡公路',yt:'陽投公路',qj:'菁山路・平菁街',zs:'至善路71巷'},ROUTE={yj:'小油坑 → 金山',yd:'陽明山 → 士林',bl:'陽金路口 → 北新莊',yt:'竹子湖 → 新北投',qj:'擎天崗 → 平等里',zs:'平等里 → 故宮'},CHN=['第一章','第二章','第三章','第四章','第五章','第六章'],CHT=['yj','yd','bl','yt','qj','zs'];
var rivPick=[];
function randCar(not1,not2){var a=[];for(var k=0;k<CARS.length;k++)if(k!==not1&&k!==not2&&carUnlocked(k))a.push(k);return a[Math.floor(Math.random()*a.length)];}
function rivUsed(i){var b=i-i%3,u=[selCar];for(var j=b;j<b+3;j++)if(j!==i&&rivPick[j]!==undefined)u.push(rivPick[j]);return u;}
function randCarX(ex,prev){var a=[],k;for(k=0;k<CARS.length;k++)if(ex.indexOf(k)<0&&k!==prev&&carUnlocked(k))a.push(k);if(!a.length)for(k=0;k<CARS.length;k++)if(ex.indexOf(k)<0&&carUnlocked(k))a.push(k);if(!a.length)return randCar(selCar);return a[Math.floor(Math.random()*a.length)];}
function rivCar(i){var r=rivPick[i],u=rivUsed(i);if(r===undefined||u.indexOf(r)>=0){r=randCarX(u,r);rivPick[i]=r;}return r;}
function rerollRival(i){rivPick[i]=randCarX(rivUsed(i),rivPick[i]);}
// v11a：對手強度＝關卡數值×難度倍率（grip＝彎道速度上限、vmax＝極速、acc＝加速）；一般模式也比 v10c.1 快一點
var RIVK={0:{g:[1.06,1.05,1.035,1.05,1.04,1.03,1.035,1.03,1.03,1.03,1.03,1.025,1.03,1.03,1.025,1.03,1.03,1.025],v:[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],a:[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]},1:{g:[1.12,1.10,1.085,1.12,1.11,1.10,1.105,1.10,1.095,1.095,1.09,1.09,1.095,1.09,1.09,1.095,1.09,1.09],v:[1.02,1.02,1.02,1.03,1.03,1.03,1.03,1.03,1.03,1.03,1.03,1.03,1.03,1.03,1.03,1.03,1.03,1.03],a:[1.04,1.04,1.04,1.04,1.04,1.04,1.04,1.04,1.04,1.04,1.04,1.04,1.04,1.04,1.04,1.04,1.04,1.04]}};   // v15：第 9–11 個值＝第四章；v17c：12–14 第五章、15–17 第六章
// v11a：對手甩尾（每關：甩尾機率、最大車尾角度 rad）
var RUBB=[[2000,.07],[1800,.09]];   // v11a 舊追趕（v16 起改用 CHASE，留著給 v11tune 測試）
// v16 追逐感（一般／困難）：k＝對手被甩開時最多加速；near＝在你後方這距離內就只跟住施壓；lead0～lead＝對手領先超過幾秒開始放慢、到 lead 秒時慢 slow（再多就更慢），像頭文字D 對手不會跑到看不見；fin＝最後幾公尺全力衝的倍率；cap＝彎中最多超過自己過彎極限多少
var CHASE={k:[.12,.16],near:[30,25],lead0:[.6,.8],lead:[1.8,2.8],slow:[.08,.06],fin:[500,1.04,1.06],cap:[1.04,1.05],atk:[1.03,1.04]};
// v16 每章三關個性：s＝直線倍率、c＝彎道倍率（第 1 關直線追趕型、第 2 關彎道強型、第 3 關緊咬王者）
var RPERS=[{s:1.035,c:.97},{s:.98,c:1.03},{s:1.01,c:1.01}];
var RDRIFT={p:[.4,.7,.95],ang:[.26,.38,.5]};
// v14 困難模式：全部車再加強一點（HARDX），開高級車（6～9 號）時對手再依車的性能跟著變強（跟 LN45／Z33S 級距比）
var HARDX={v:1.01,a:1.02,g:1.02};
function hardTier(){var P=CARS[selCar];if(save.diff!==1||!P||selCar<6)return {v:1,a:1,g:1};return {v:Math.max(1,P.vmax/51.5),a:Math.max(1,P.acc/11.5),g:Math.max(1,P.grip/16.5)};}
function rivalObj(i){var S=STAGES[i],c=CARS[rivCar(i)],K=RIVK[save.diff]||RIVK[0],X=save.diff===1?HARDX:{v:1,a:1,g:1},F=hardTier();return {name:S.name,desc:S.desc,vmax:S.vmax*K.v[i]*X.v*F.v,acc:S.acc*K.a[i]*X.a*F.a,grip:S.grip*K.g[i]*X.g*F.g,type:c.type,color:c.color,trim:c.trim,car:c.name,ci:rivCar(i),si:i,hard:save.diff===1};}
var DS=2,HALF=5,WALL=4.05;

