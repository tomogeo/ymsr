// 機器人跑關：node tools/race.js [--stages 0,1,2,3,4,5,6,7,8] [--file x.html] [--car 0] [--diff 0]
// 關卡 0–2＝陽金、3–5＝仰德、6–8＝巴拉卡、9–11＝陽投、12–14＝第五章 qj、15–17＝第六章 zs（--stages 12,13,14,15,16,17）。對手車名會跟著抽車變，秒數不受影響。照 demoKeys() 開車，只印每關結果（贏／輸與差秒）。
// --mode auto（預設，智慧油門）或 manual（沒煞車就全油門）。
const { open, args } = require('./lib');
(async () => {
  const a = args({ stages: '0,1,2,3,4,5,6,7,8', car: 0, diff: 0, mode: 'auto' });
  const { browser, page, errors } = await open({ quality: 'low', seed: a.seed, file: a.file });
  for (const st of String(a.stages).split(',').map(Number)) {
    const r = await page.evaluate(o => {
      const g = __game; g.setDiff(o.diff); g.setCar(o.car); g.setRival(o.st); g.setAuto(o.mode === 'auto'); g.start();
      const FIN = g.FIN; let k = 0, first = null, gap = 0;
      while (k++ < 120 * 400) { g.demoKeys(); if (o.mode !== 'auto') g.key.g = g.key.b ? 0 : 1; g.step(1); const p = g.pl(), v = g.rv();
        if (!first && (p.s >= FIN || v.s >= FIN)) { first = p.s >= FIN ? 'pl' : 'rv';
          gap = first === 'pl' ? (FIN - v.s) / Math.max(1, v.v) : -(FIN - p.s) / Math.max(1, p.v); break; } }
      return { st: o.st, name: g.STAGES[o.st].name, car: g.CARS[o.car].name, rival: g.rv().c.car, t: g.raceT, gap, ok: !!first };
    }, Object.assign({}, a, { st }));
    console.log(`關卡${r.st}「${r.name}」${r.car} vs ${r.rival}：${r.ok ? (r.gap > 0 ? '贏' : '輸') + ' ' + (r.gap > 0 ? '+' : '') + r.gap.toFixed(2) + ' s，時間 ' + r.t.toFixed(2) : '沒跑完'}`);
  }
  if (errors.length) console.log('頁面錯誤：', errors.slice(0, 5).join(' | '));
  await browser.close();
})();
