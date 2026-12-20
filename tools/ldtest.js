// v14.2 讀取畫面測試：node tools/ldtest.js [--w 890 --h 268] [--q mid]
// 每個動作記錄：讀取畫面有沒有出現、顯示多久（ms）、SND 是否暫停→恢復、console error
const { open, args, sleep } = require('./lib');
(async () => {
  const a = args({ w: 1280, h: 720, q: 'mid' });
  const { browser, page, errors } = await open({ quality: a.q, w: a.w, h: a.h });
  await page.evaluate(() => {
    window.__mon = []; let last = '';
    setInterval(() => { const ld = !document.getElementById('ld').classList.contains('hide'), held = __game.snd.SND.musicHeld();
      const k = ld + '|' + held; if (k !== last) { last = k; __mon.push({ t: performance.now(), ld, held, st: __game.state, tr: __game.snd.SND.current() }); } }, 10);
    __game.snd.init(); __game.unlockAll(true);
  });
  await sleep(600);
  const rows = [];
  async function act(name, fn, waitFn, extra) {
    const e0 = errors.length;
    await page.evaluate(() => { __mon.length = 0; window.__t0 = performance.now(); window.__minLd = 1e9; });
    await page.evaluate(fn);
    const t0 = Date.now();
    await page.waitForFunction(waitFn, null, { timeout: 40000, polling: 50 }).catch(() => { });
    await sleep(1500);
    const r = await page.evaluate(() => {
      const m = __mon; let on = null, off = null, hOn = null, hOff = null;
      m.forEach(x => { if (x.ld && on === null) on = x.t; if (!x.ld && on !== null && off === null) off = x.t; if (x.held && hOn === null) hOn = x.t; if (!x.held && hOn !== null && hOff === null) hOff = x.t; });
      return { shown: on !== null, ms: on !== null && off !== null ? Math.round(off - on) : null, paused: hOn !== null, resumed: hOn !== null && hOff !== null, heldNow: __game.snd.SND.musicHeld(), st: __game.state, cur: __game.snd.SND.current(), n: m.length, edges: m.filter((x, i) => x.ld && (i === 0 || !m[i - 1].ld)).length };
    });
    const ex = extra ? await page.evaluate(extra) : '';
    rows.push({ name, ...r, ex, err: errors.length - e0 });
    return r;
  }
  const idle = () => !document.getElementById('ld') || document.getElementById('ld').classList.contains('hide');
  // 1 開始比賽（第一次）
  await act('開始比賽#1', () => { __game.setRival(0); __game.startAsync(); }, () => __game.state === 'countdown' && document.getElementById('ld').classList.contains('hide'),
    () => 'state=' + __game.state + ' eng=' + JSON.stringify(__game.eng().on));
  // 開車幾秒
  const drive = await page.evaluate(() => { __game.setAuto(true); let k = 0; while (k++ < 600) { __game.demoKeys(); __game.step(1); } return { s: Math.round(__game.pl().s), v: Math.round(__game.pl().v), st: __game.state, raceT: +__game.raceT.toFixed(1) }; });
  // 重試＝第二次開始
  await act('開始比賽#2(重試)', () => { document.getElementById('pMenu') && (window.__st = __game.state); __game.startAsync(); }, () => __game.state === 'countdown' && document.getElementById('ld').classList.contains('hide'));
  // 回主選單
  await page.evaluate(() => { document.getElementById('pMenu').click(); }); await sleep(800);
  // 車庫：第一次打開
  await act('車庫打開(第一次)', () => { __game.garage(); }, () => __game.state === 'garage' && document.getElementById('ld').classList.contains('hide'));
  await act('換到6號(沒建過)', () => { __game.gset(6); }, () => document.getElementById('ld').classList.contains('hide'), () => 'gIdx cars built=' + __game.gdbg().cars.filter(x => x).length);
  await act('換到9號(沒建過)', () => { __game.gset(9); }, () => document.getElementById('ld').classList.contains('hide'));
  await act('換回6號(建過)', () => { __game.gset(6); }, () => document.getElementById('ld').classList.contains('hide'));
  // 讀取中連按：先換到沒建過的 7、8，只該處理最後一次(8)
  await act('連按換車7→8', () => { __game.gset(7); setTimeout(() => __game.gset(8), 100); setTimeout(() => __game.gset(7), 200); }, () => document.getElementById('ld').classList.contains('hide'), () => 'final=' + (document.getElementById('gCode').textContent) + ' want7=' + __game.CARS[7].name + ' 8=' + __game.CARS[8].name);
  await page.evaluate(() => { document.getElementById('gBack').click(); }); await sleep(800);
  // 切章節（先解鎖 9 再 reload 以外的做法：存檔 unlocked 已由 unlockAll？用 localStorage + reload）
  await page.addInitScript(() => { try { const s = JSON.parse(localStorage.getItem('ymsRace') || '{}'); s.unlocked = 18; s.tutSeen = true; localStorage.setItem('ymsRace', JSON.stringify(s)); } catch (e) { } });   // reload 前舊頁會把存檔寫回去，所以用 init script 設
  await page.reload(); await page.waitForFunction(() => window.__game && window.__game.skipTitle, null, { timeout: 120000 });
  await page.evaluate(() => {
    __game.skipTitle(); window.__mon = []; let last = '';
    setInterval(() => { const ld = !document.getElementById('ld').classList.contains('hide'), held = __game.snd.SND.musicHeld();
      const k = ld + '|' + held; if (k !== last) { last = k; __mon.push({ t: performance.now(), ld, held, st: __game.state, tr: __game.snd.SND.current() }); } }, 10);
    __game.snd.init();
  });
  await sleep(1200);
  await act('切章節→仰德(第一次進賽道)', () => { __game.setCh(1); }, () => document.getElementById('ld').classList.contains('hide') && __game.state === 'menu', () => 'curCh/track ok');
  await act('切章節→巴拉卡', () => { __game.setCh(2); }, () => document.getElementById('ld').classList.contains('hide') && __game.state === 'menu');
  await act('切章節→陽投(第四章)', () => { __game.setCh(3); }, () => document.getElementById('ld').classList.contains('hide') && __game.state === 'menu');
  await act('切章節→菁山路(第五章)', () => { __game.setCh(4); }, () => document.getElementById('ld').classList.contains('hide') && __game.state === 'menu');
  await act('切章節→至善路(第六章)', () => { __game.setCh(5); }, () => document.getElementById('ld').classList.contains('hide') && __game.state === 'menu');
  await act('切回陽金(建過)', () => { __game.setCh(0); }, () => document.getElementById('ld').classList.contains('hide'));
  // 賽道沒蓋過 → 開始比賽（接續讀取：賽道＋車，只閃一次）
  await page.evaluate(() => { __game.setCh(1); }); await sleep(500);
  await page.waitForFunction(() => document.getElementById('ld').classList.contains('hide'), null, { timeout: 60000 }); await sleep(300);
  await act('開始比賽(賽道已建過)', () => { __game.startAsync(); }, () => __game.state === 'countdown' && document.getElementById('ld').classList.contains('hide'));
  await page.evaluate(() => { document.getElementById('pMenu').click(); }); await sleep(800);
  await act('開始比賽(賽道沒蓋過→接續)', () => { __game.setRival(6); __game.startAsync(); }, () => __game.state === 'countdown' && document.getElementById('ld').classList.contains('hide'));
  await page.evaluate(() => { document.getElementById('pMenu').click(); }); await sleep(800);
  // 切畫質
  await act('切畫質 mid→high', () => { __game.setQuality('high', false); }, () => document.getElementById('ld').classList.contains('hide'), () => 'q=' + __game.quality());
  await act('切畫質 high→low', () => { __game.setQuality('low', false); }, () => document.getElementById('ld').classList.contains('hide'), () => 'q=' + __game.quality());
  await act('切畫質 low→low(同畫質)', () => { __game.setQuality('low', false); }, () => true);
  // 最後：直接開賽道沒蓋過 + 開始比賽 (BL 還沒 build 於新頁？) 已在上面
  console.log(JSON.stringify({ viewport: a.w + 'x' + a.h, drive }));
  rows.forEach(r => console.log(`${r.name.padEnd(26)} 出現=${r.shown}(${r.edges}次) 時間=${r.ms}ms 暫停=${r.paused} 恢復=${r.resumed} 目前held=${r.heldNow} state=${r.st} track=${r.cur} err=${r.err} ${r.ex || ''}`));
  console.log('console errors:', errors.length, errors.slice(0, 5));
  await browser.close();
})();
