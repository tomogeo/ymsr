// 車子面數／建模時間：node tools/perf-cars.js（mid、low 兩種畫質，列 0、5、6～9 號車）
const { open } = require('./lib');
(async () => {
  for (const q of (process.env.Q||'mid,low').split(',')) {
  const { browser, page } = await open({ quality: q });
  const r = await page.evaluate(() => {
    const out = [];
    for (const ci of [0, 5, 6, 7, 8, 9]) {
      const t0 = performance.now(); const g = __game.mk(__game.CARS[ci]); const ms = performance.now() - t0;
      let tri = 0, meshes = 0; g.traverse(o => { if (o.isMesh || o.isPoints) { meshes++; const geo = o.geometry; const n = geo.index ? geo.index.count : geo.attributes.position.count; tri += (o.isMesh ? n / 3 : 0) * (o.isInstancedMesh ? o.count : 1); } });
      out.push(__game.CARS[ci].name + ' tri=' + Math.round(tri) + ' meshes=' + meshes + ' build=' + Math.round(ms) + 'ms');
    }
    return out.join('\n');
  });
  console.log('== '+q+'\n'+r); await browser.close(); }
})();
