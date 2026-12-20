// 截圖：node tools/shot.js --track yj|yd|bl|yt|qj|zs --s 1349,1469 [--d 0] [--ahead 25] [--yaw 0] [--night] [--w 890 --h 268] [--quality mid] [--out /tmp/shot]
//   v13：[--touch] 強制觸控版版面並顯示 #touch 按鈕；[--manual] 手動油門；[--simple] 簡易顯示；[--full] 雷達切到全程圖；
//        [--split] 等到 GO 之後才瞬移（車子會自己開），--s 給地標里程後一點點就能拍到分段計時框（--ahead -30 讓對手在後面）；[--tag 字] 加在檔名後
// d＝離中心線公尺（右正左負）；yaw＝車頭偏轉（rad，例 ±0.5）。每個 s 輸出一張 JPG，只印檔名。
const { open, args, sleep } = require('./lib');
(async () => {
  const a = args({ track: 'yj', s: '300', d: 2.2, ahead: 25, yaw: 0, w: 1280, h: 720, quality: 'mid', out: '/tmp/shot' });
  const { browser, page, errors } = await open(a);  // a.file 可指定別的 html
  await page.evaluate(o => { __game.setNight(!!o.night); __game.useTrack(o.track);
    if (o.touch) __game.forceTouch(); __game.setAuto(!o.manual); __game.setHud(o.simple ? 'simple' : 'full'); __game.setRmode(o.full ? 'full' : 'loc');
    const st = __game.STAGES.findIndex(x => x.tr === o.track); __game.setRival(st); __game.start(); }, a);
  await sleep(1500);
  await page.addStyleTag({ content: '#cd{visibility:hidden!important}' });   // 藏起跑倒數字
  if (a.split) await page.evaluate(() => { while (__game.state === 'countdown') __game.step(10); });   // 直接跑完倒數（headless 很慢）
  for (const s of String(a.s).split(',').map(Number)) {
    await page.evaluate(o => { __game.teleport(o.s, o.d === 0 ? 0.001 : o.d, o.ahead); __game.pl().a = o.yaw; }, Object.assign({}, a, { s }));
    if (a.split) await page.evaluate(() => __game.step(30));   // 車子往前開 0.25 秒、經過地標
    await sleep(1200);
    const f = `${a.out}_${a.track}_${s}${a.night ? 'n' : ''}${a.tag ? '_' + a.tag : ''}.jpg`;
    await page.screenshot({ path: f, type: 'jpeg', quality: 70 }); console.log(f);
  }
  if (errors.length) console.log('頁面錯誤：', errors.slice(0, 5).join(' | '));
  await browser.close();
})();
