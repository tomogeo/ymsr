// 甩尾順不順：node tools/driftperf.js [--file x.html] [--car 0] [--quality mid] [--track yj] [--night]：高速真的甩起來，逐格記錄 編譯／上傳／繪圖次數／面數／時間，跟「同一段不甩」比（沙盒時間只能互相比）
const { open, args } = require('./lib');
(async () => { const a = args({ car: 0, quality: 'mid', w: 890, h: 400, track: 'yj', kmh: 95, n: 2, k: 48 }); const { browser, page, errors } = await open(a);
  const r = await page.evaluate(a => { const g = __game; window.requestAnimationFrame = () => 0; g.unlockAll && g.unlockAll(); g.forceTouch(); g.autoRes(false); g.setNight(!!a.night); g.setCar(a.car); g.assist('off'); g.setAuto(true); g.useTrack(a.track); g.setRival(g.STAGES.findIndex(x => x.tr === a.track)); g.start();
    const gl = g.renderer.getContext(), C = { comp: 0, up: 0, upB: 0, draw: 0, tri: 0 }, w = (n, f) => { const o = gl[n]; gl[n] = function () { f(arguments); return o.apply(gl, arguments); }; };
    w('linkProgram', () => C.comp++); w('texImage2D', () => C.up++); w('bufferData', x => { C.upB += x[1].byteLength || +x[1] || 0; }); w('bufferSubData', x => { C.upB += x[2].byteLength || 0; });
    w('drawElements', x => { C.draw++; C.tri += x[1] / 3; }); w('drawArrays', x => { C.draw++; C.tri += x[2] / 3; });
    let t = performance.now() + 100; const px = new Uint8Array(4), T = g.T, idx = []; for (let i = 200; i < g.N - 80; i++) idx.push(i); idx.sort((x, y) => Math.abs(T[y]) - Math.abs(T[x])); const picks = []; for (const i of idx) { if (picks.every(j => Math.abs(j - i) > 60)) picks.push(i); if (picks.length >= a.n) break; }
    const one = () => { for (const k in C) C[k] = 0; t += 16.7; const t0 = performance.now(); g.frame(t); const js = performance.now() - t0; gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return Object.assign({ ms: performance.now() - t0, js, slip: Math.abs(g.pl().slip), v: g.pl().v }, C); };
    for (let i = 0; i < 240; i++) { t += 16.7; g.frame(t, true); } const out = [];
    for (const d of [0, 1]) for (const ap of picks) { const sg = T[ap] > 0 ? 1 : -1, p = g.pl(); g.teleport((ap - 18) * g.DS, -sg * 2.2, 14); p.v = a.kmh / 3.6; p.a = p.slip = p.steer = 0; p.drift = false; p.db = 0; p.wallT = 0; const L = [];
      for (let k = 0; k < a.k; k++) { const s = d ? sg : (k > 25 ? sg : 0); g.key.r = s > 0 ? 1 : 0; g.key.l = s < 0 ? 1 : 0; g.key.d = d; g.key.g = d ? 0 : 1; L.push(one()); } g.key.d = g.key.l = g.key.r = 0; out.push({ d, L }); }
    return out; }, a);
  for (const d of [0, 1]) { const L = [].concat(...r.filter(x => x.d === d).map(x => x.L)), av = k => L.reduce((s, x) => s + x[k], 0) / L.length, ms = L.map(x => x.ms).sort((x, y) => x - y);
    console.log((d ? '甩尾' : '不甩'), `格${L.length} 最大甩角${(Math.max(...L.map(x => x.slip)) * 57.3).toFixed(0)}度 編譯${L.reduce((s, x) => s + x.comp, 0)} 貼圖上傳${L.reduce((s, x) => s + x.up, 0)} 緩衝上傳${(av('upB') / 1024).toFixed(1)}KB/格 繪圖${av('draw').toFixed(0)} 面${(av('tri') / 1e4).toFixed(1)}萬 平均${av('ms').toFixed(0)}ms 中位${ms[ms.length >> 1].toFixed(0)} 最慢5% ${ms[Math.floor(ms.length * .95)].toFixed(0)} 最慢${ms[ms.length - 1].toFixed(0)} JS${av('js').toFixed(1)}`); }
  if (errors.length) console.log(errors.length, errors[0].slice(0, 200)); await browser.close(); })();
