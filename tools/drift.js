// 甩尾過彎測試：node tools/drift.js [--file x.html] [--car 5] [--assist off|weak|strong] [--track yj,yd,bl,yt,qj,zs]（預設舊四條）
// 每條賽道挑最急的 4 個彎，從外側車道進彎、按住甩尾（往內打一直按／起甩後放開），印出最遠往外、離護欄最近、車尾有沒有穿過護欄、進出彎車速
const { open, args } = require('./lib');
const DIM = [[3.9,1.74],[4.6,1.86],[4.6,1.86],[4.4,1.8],[4.6,1.86],[4.7,1.86],[4.52,1.85],[4.71,1.9],[4.55,1.95],[4.4,1.95]];   // 依車號（v14 加 6～9）
(async () => {
  const a = args({ car: 5, assist: 'off', track: 'yj,yd,bl,yt' });
  const { browser, page, errors } = await open({ quality: 'low', file: a.file });
  for (const tr of String(a.track).split(',')) {
    const out = await page.evaluate(o => {
      const g = __game; g.setCar(o.car); g.assist(o.assist); g.setAuto(true); g.setRival(g.STAGES.findIndex(x => x.tr === o.tr)); g.start();
      for (let i = 0; i < 120 * 5; i++) g.step(1);
      const T = g.T, N = g.N, DS = g.DS, picks = [];
      const idx = []; for (let i = 60; i < N - 60; i++) idx.push(i); idx.sort((x, y) => Math.abs(T[y]) - Math.abs(T[x]));
      for (const i of idx) { if (picks.every(j => Math.abs(j - i) > 60)) picks.push(i); if (picks.length >= 4) break; }
      const res = [], [Ln, W] = o.dim, hl = Ln / 2, hw = W / 2;
      for (const ap of picks) for (const kmh of [72, 90]) for (const mode of ['往內', '放開']) {
        const sg = T[ap] > 0 ? 1 : -1, p = g.pl(); g.teleport((ap - 18) * DS, -sg * 2.2, 400); p.v = kmh / 3.6; p.a = 0; p.slip = 0; p.drift = false; p.db = 0; p.steer = 0; p.wallT = 0;
        let slipPen = 0, tt = 0, maxOut = 0, minGap = 9, maxPen = 0, wallHit = 0, vmin = 99; const d0 = p.d;
        for (let k = 0; k < 120 * 3; k++) { const t = k / 120; g.key.d = 1; g.key.g = 0; g.key.b = 0;
          const ii = Math.round(g.pl().s / DS), inC = T[ii] * sg > .4 * Math.abs(T[ap]); if (g.pl().s > (ap + 25) * DS) break; const si = ((mode === '往內' && inC) || t < .3) ? sg : 0; g.key.r = si > 0 ? 1 : 0; g.key.l = si < 0 ? 1 : 0; g.step(1); tt = k / 120;
          const q = g.pl(), psi = q.a + q.slip, e = hl * Math.abs(Math.sin(psi)) + hw * Math.cos(psi);
          const RL = g.hw ? g.railAt(q.s) + .07 : 5.45, WL = g.hw ? g.wallAt(q.s) - .01 : 4.04;   // v15b：陽投農路段半寬依里程
          maxOut = Math.max(maxOut, (q.d - d0) * -sg); minGap = Math.min(minGap, RL - (Math.abs(q.d) + e)); maxPen = Math.max(maxPen, Math.abs(q.d) + e - RL); const e0 = hl * Math.abs(Math.sin(q.a)) + hw * Math.cos(q.a); if (Math.abs(q.d) + e > RL) slipPen = Math.max(slipPen, Math.min(e - e0, Math.abs(q.d) + e - 5.45));
          if (Math.abs(q.d) >= WL) wallHit++; vmin = Math.min(vmin, q.v); }
        res.push({ s: ap * DS, R: Math.round(1 / Math.abs(T[ap])), kmh, mode, maxOut: +maxOut.toFixed(1), minGap: +minGap.toFixed(2), pen: +Math.max(0, maxPen).toFixed(2), sp: +slipPen.toFixed(2), tt: +tt.toFixed(2), wall: +(wallHit / 120).toFixed(2), vout: Math.round(g.pl().v * 3.6), vmin: Math.round(vmin * 3.6) }); }
      g.key.d = 0; g.key.l = 0; g.key.r = 0; return res;
    }, { tr, car: +a.car, assist: a.assist, dim: DIM[+a.car] });
    if (tr !== 'yj') {}
    for (const r of out) console.log(`${tr} ${r.s}m 半徑${r.R} ${r.kmh}km/h ${r.mode}：往外${r.maxOut}m 穿入${r.pen}m（甩尾角造成${r.sp}m） 中心貼牆${r.wall}s 過彎${r.tt}s 出彎${r.vout}km/h`);
  }
  if (errors.length) console.log('頁面錯誤：', errors.slice(0, 5).join(' | '));
  await browser.close();
})();
