// 截圖：node tools/shot.js --track yj --s 1349,1469 [--d 0] [--ahead 25] [--yaw 0] [--night] [--w 890 --h 268] [--quality mid] [--out /tmp/shot]
// d＝離中心線公尺（右正左負）；yaw＝車頭偏轉（rad，例 ±0.5）。每個 s 輸出一張 JPG，只印檔名。
const { open, args, sleep } = require('./lib');
(async () => {
  const a = args({ track: 'yj', s: '300', d: 2.2, ahead: 25, yaw: 0, w: 1280, h: 720, quality: 'mid', out: '/tmp/shot' });
  const { browser, page, errors } = await open(a);  // a.file 可指定別的 html
  await page.evaluate(o => { __game.setNight(!!o.night); __game.useTrack(o.track);
    const st = __game.STAGES.findIndex(x => x.tr === o.track); __game.setRival(st); __game.start(); }, a);
  await sleep(1500);
  await page.addStyleTag({ content: '#cd{visibility:hidden!important}' });   // 藏起跑倒數字
  for (const s of String(a.s).split(',').map(Number)) {
    await page.evaluate(o => { __game.teleport(o.s, o.d === 0 ? 0.001 : o.d, o.ahead); __game.pl().a = o.yaw; }, Object.assign({}, a, { s }));
    await sleep(1200);
    const f = `${a.out}_${a.track}_${s}${a.night ? 'n' : ''}.jpg`;
    await page.screenshot({ path: f, type: 'jpeg', quality: 70 }); console.log(f);
  }
  if (errors.length) console.log('頁面錯誤：', errors.slice(0, 5).join(' | '));
  await browser.close();
})();
