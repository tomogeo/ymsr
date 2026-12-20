/* ---------- v17c：第六章 平等國小→故宮（zs） 大景點（空殼）：之後由別的小幫手填 ----------
   由 05e sceneryReal 最後 yield* 呼叫：X＝{hf,surfY,gY,own,hb,distRoad,nearRoad,rowsNear,occ,occSet,M,cx,cz,WO,FM,SIDE,LM,LK}
   回傳格式比照 landmarksYT：{steam:[], ENDX, ENDZ（夜空橘光方向，省略＝起點→終點方向）, city, frame(), sky(n), quality(q)}；欄位都可省略 */
function* landmarksZS(G,X){   // v17d：分兩個小幫手檔（05h1 71巷＋溪山、05h2 外雙溪＋故宮＋盆地），合併回傳
  var R=[lmZSa,lmZSb],out={steam:[],city:null,frame:function(){},sky:function(n){},quality:function(q){}},i,r;
  for(i=0;i<R.length;i++){r=yield* R[i](G,X);R[i]=r||{};}
  R.forEach(function(r){if(r.steam)out.steam=out.steam.concat(r.steam);if(r.city)out.city=r.city;if(r.ENDX!=null){out.ENDX=r.ENDX;out.ENDZ=r.ENDZ;}});
  out.frame=function(){for(var j=0;j<R.length;j++)if(R[j].frame)R[j].frame.apply(null,arguments);};
  out.sky=function(n){for(var j=0;j<R.length;j++)if(R[j].sky)R[j].sky(n);};
  out.quality=function(q){for(var j=0;j<R.length;j++)if(R[j].quality)R[j].quality(q);};
  return out;}
