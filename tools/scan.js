// 路面淨空掃描：node tools/scan.js [--track yj|yd|bl|yt|qj|zs|both|new] [--step 2] [--lat -4.8,-2.5,0,2.5,4.8] [--min 0.15]
// 橫向 ±4.8：路面到 ±5，±5 會打到仰德人行道路緣（0.16 m）。兩條約 4 分鐘（要開 timeout 600000）。--min：高出路面多少才算（標線 0.04、路緣 0 會被濾掉；當初草地 0.2–0.8 m）。
// 從路面上方 6 m 往下射線；第一個打到的不是「路面那個材質的 Mesh」且高於路面 -0.5 m → 列出。
// 例：截圖確認 node tools/shot.js --track yj --s 1470 --d -3 --w 890 --h 268
// 規則（v11b.2 檢討）：回報的每一點都要用 shot.js 截圖親眼確認，不准推測帶過。
const { open, args } = require('./lib');
(async () => {
  const a = args({ track: 'both', step: 2, lat: '-4.8,-2.5,0,2.5,4.8', min: 0.15 });
  const { browser, page, errors } = await open({ quality: 'high', file: a.file });  // 高畫質＝所有景物都在
  const tracks = a.track === 'both' ? ['yj', 'yd', 'bl', 'yt'] : a.track === 'new' ? ['qj', 'zs'] : String(a.track).split(',');
  for (const tr of tracks) {
    const r = await page.evaluate(o => {
      __game.useTrack(o.tr); const T = __game.trk(), G = __game.scn().G, DS = __game.DS;
      G.updateMatrixWorld(true);
      const objs = []; G.traverse(x => { if ((x.isMesh || x.isInstancedMesh) && x.visible) objs.push(x); });
      const rc = new THREE.Raycaster(), dn = new THREE.Vector3(0, -1, 0), P = new THREE.Vector3();
      const pos = (i, lat) => { const th = T.TH[i]; P.set(T.PX[i] - Math.sin(th) * lat, T.PY[i] + 6, T.PZ[i] + Math.cos(th) * lat); return P; };
      // 1) 找路面材質：中心線第一個打到最多次的材質
      const cnt = new Map(); for (let i = 5; i < T.N - 5; i += 25) { rc.set(pos(i, 0), dn); rc.far = 7; const h = rc.intersectObjects(objs, false)[0]; if (h) cnt.set(h.object.material, (cnt.get(h.object.material) || 0) + 1); }
      let roadMat = null, best = 0; cnt.forEach((v, k) => { if (v > best) { best = v; roadMat = k; } });
      const isRoad = ob => ob.material === roadMat || !!(ob.userData && ob.userData.road);   // v15b：陽投農路段另一種路面材質
      const lats = o.lat.split(',').map(Number), out = []; let n = 0;
      const stepI = Math.max(1, Math.round(o.step / DS));
      for (let i = 2; i < T.N - 2; i += stepI) for (const lat of lats) { n++;
        rc.set(pos(i, T.hw ? lat * T.hw[i] / 5 : lat), dn); rc.far = 6.5; /* v15b：yt（v17c：qj／zs）依半寬縮放橫向位置 */ const h = rc.intersectObjects(objs, false)[0];
        if (!h || isRoad(h.object)) continue;
        const roadY = T.PY[i], dy = h.point.y - roadY; if (dy < -0.5 || Math.abs(dy) < o.min) continue;
        const ob = h.object, nm = (ob.name || '') + '[' + ob.type + (ob.material && ob.material.type ? '/' + ob.material.type : '') + (ob.geometry ? '/v' + ob.geometry.attributes.position.count : '') + ']';
        out.push({ s: i * DS, lat, dy: +dy.toFixed(2), nm }); }
      return { n, out, roadHits: best };
    }, Object.assign({}, a, { tr }));
    // 連續的點合併成區段
    const seg = []; for (const p of r.out) { const L = seg[seg.length - 1];
      if (L && L.nm === p.nm && p.s - L.s1 <= a.step * 2) { L.s1 = p.s; L.lats.add(p.lat); L.dy = Math.max(L.dy, p.dy); }
      else seg.push({ s0: p.s, s1: p.s, lats: new Set([p.lat]), dy: p.dy, nm: p.nm }); }
    console.log(`【${tr}】射線 ${r.n} 條，路面材質命中 ${r.roadHits}，問題 ${seg.length} 段`);
    seg.slice(0, 40).forEach(g => console.log(`  s=${g.s0}–${g.s1} m  橫向 ${[...g.lats].join('/')}  高出路面 ${g.dy} m  ${g.nm}`));
    if (seg.length > 40) console.log(`  …另有 ${seg.length - 40} 段`);
  }
  if (errors.length) console.log('頁面錯誤：', errors.slice(0, 5).join(' | '));
  await browser.close();
})();
