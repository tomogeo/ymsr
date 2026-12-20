// 檢查所有曲子的 pattern 每小節 16 格：node tools/music-preview/check.js
const fs=require('fs'),path=require('path');
let src=fs.readFileSync(path.join(__dirname,'../../src/game/08-music.js'),'utf8');
src=src.replace(/^\s*\/\/@include assets\/skid-pcm\.js\s*$/m,"var SKID_SR=24000,SKID_MK=1,SKID_B64='AAAAAAAA';");
const SND=new Function('module',src+';return SND;')(undefined);
const r=SND.verify(); let extra=[];
for(const id in SND.tracks){const T=SND.tracks[id];for(const k in T.sec){const S=T.sec[k];
  if(S.ap&&S.ap.length!==16)extra.push(id+'/'+k+' ap'); if(S.mel&&S.mel!=='solo'&&S.ml.length!==S.bars*16)extra.push(id+'/'+k+' mel');}}
const want=[9,10,11,12,13,14,15,16,17],nt=want.filter(i=>SND.tracks[i]).length;
console.log(r.ok&&!extra.length?'PASS':'FAIL','曲數',r.tracks,'有旋律的小節數',r.bars,'新曲(9-17)',nt,r.errors.concat(extra).join('; '));
process.exit(r.ok&&!extra.length&&nt===want.length?0:1);
