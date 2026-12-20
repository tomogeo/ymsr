/* ---------- v17c：第六章 zs（平等國小→故宮）暫用景物：共用 05e 的 sceneryReal ----------
   平等里（農地）→ 至善路三段71巷（6.5 m 農路外觀、矮水泥牆、竹林闊葉林、連續髮夾彎）→ 外雙溪至善路（10 m 一般路面、路燈 30 m）→ 故宮 */
function sceneryZS(G){var M=ZS.M;return sceneryReal(G,{id:'zs',D:ZS,fa:M.h71-60,fb:M.zsr-80,lamp30:M.zsr,
  vz:function(s){return s<M.h71?0:s<M.zsr?1:s<M.gg-900?2:3;},pT:[.22,.46,.36,.2],pG:[.14,.1,.1,.06],pS:[.18,.28,.22,.14],pC:[.3,.35,.3,.2],
  fk:function(s){return s<M.zsr?1:.6;},fc:function(s){return s<M.zsr?.3:.15;},
  start:'平等國小',signs:[['71巷',M.h71+30,1],['溪山',M.xs-20,-1],['外雙溪',M.zsr-20,1],['故宮',M.gg-260,-1]],lm:landmarksZS});}
