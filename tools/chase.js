// v16 追逐感量測：node tools/chase.js [--stages 0,1,2] [--car 0] [--diff 0] [--miss 0|1] [--file x.html]
// 機器人跑關，記每一刻雙方差距，印：結果、對手在 50 m 內的時間比例、雙方最大領先、超車次數。
// --miss 1：模擬玩家失誤（每 25 秒放開油門＋輕煞 1.2 秒），看對手會不會趁機超車。
const { open, args } = require('./lib');
(async () => {
  const a = args({ stages: '0,1,2,3,4,5,6,7,8,9,10,11', car: 0, diff: 0, miss: 0 });
  const { browser, page, errors } = await open({ quality: 'low', seed: a.seed, file: a.file });
  const rows = [];
  for (const st of String(a.stages).split(',').map(Number)) {
    const r = await page.evaluate(o => {
      const g = __game; g.setDiff(o.diff); g.setCar(o.car); g.setRival(o.st); g.setAuto(true); g.start();
      const FIN = g.FIN, H = g.fixedStep || 1 / 120; let k = 0, first = null, gap = 0, n = 0, n50 = 0, n20 = 0, plMax = 0, rvMax = 0, pass = 0, lastSide = 0, t = 0;
      while (k++ < 120 * 400) { g.demoKeys();
        if (o.miss && g.state === 'race') { const ph = (t % 25); if (ph > 20 && ph < 21.2) { g.key.g = 0; g.key.b = ph < 20.5 ? 1 : 0; g.key.d = 0; } }
        g.step(1); t += H; const p = g.pl(), v = g.rv();
        if (g.state === 'race' && p.s > 60) { const d = v.s - p.s; n++; if (Math.abs(d) < 50) n50++; if (Math.abs(d) < 20) n20++; plMax = Math.max(plMax, -d); rvMax = Math.max(rvMax, d);
          const side = d > 2 ? 1 : d < -2 ? -1 : lastSide; if (lastSide && side !== lastSide) pass++; lastSide = side; }
        if (!first && (p.s >= FIN || v.s >= FIN)) { first = p.s >= FIN ? 'pl' : 'rv';
          gap = first === 'pl' ? (FIN - v.s) / Math.max(1, v.v) : -(FIN - p.s) / Math.max(1, p.v); break; } }
      return { st: o.st, name: g.STAGES[o.st].name, gap, ok: !!first, p50: n ? n50 / n : 0, p20: n ? n20 / n : 0, plMax, rvMax, pass };
    }, Object.assign({}, a, { st }));
    rows.push(r);
    console.log(`關卡${String(r.st).padStart(2)} ${r.name.padEnd(9, '　')} ${r.ok ? (r.gap > 0 ? '贏' : '輸') + (r.gap > 0 ? '+' : '') + r.gap.toFixed(2) + 's' : '沒跑完'}｜50m內 ${(r.p50 * 100).toFixed(0)}%｜20m內 ${(r.p20 * 100).toFixed(0)}%｜你最多領先 ${r.plMax.toFixed(0)}m｜對手最多領先 ${r.rvMax.toFixed(0)}m｜換位 ${r.pass} 次`);
  }
  if (errors.length) console.log('頁面錯誤：', errors.slice(0, 5).join(' | '));
  await browser.close();
})();
