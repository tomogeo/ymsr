// 相對效能：node tools/perf.js [--file x.html] [--quality mid] [--w 890 --h 400]：固定位置各畫 24 格，印平均 ms（沙盒是軟體繪圖，只能拿兩個版本互相比，不等於手機 FPS）
const { open, args, sleep } = require('./lib');
(async () => { const a = args({ quality: 'mid', w: 890, h: 400, pts: 'yj:320,yj:1790,bl:1200,qj:7000,zs:2500' }); const { browser, page, errors } = await open(a);
  for (const x of a.pts.split(',')) for (const n of [0, 1]) { const [tr, s] = x.split(':');
    const r = await page.evaluate(({ tr, s, n }) => { window.requestAnimationFrame = () => 0; __game.forceTouch(); __game.setNight(!!n); __game.useTrack(tr); __game.setRival(__game.STAGES.findIndex(q => q.tr === tr)); __game.start(); __game.teleport(s, 2, 12); const gl = __game.renderer.getContext(), px = new Uint8Array(4); let t = performance.now() + 100, sum = 0;
      for (let i = 0; i < 14; i++) { t += 16.7; const t0 = performance.now(); __game.frame(t); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); if (i > 3) sum += performance.now() - t0; } return (sum / 10).toFixed(1); }, { tr, s: +s, n });
    console.log(tr, s, n ? '夜' : '日', r + ' ms'); }
  if (errors.length) console.log(errors.length, errors[0].slice(0, 200)); await browser.close(); })();
