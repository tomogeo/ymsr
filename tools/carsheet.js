// 10 台車追車視角特寫：node tools/carsheet.js [--night] [--view rear|side|front] [--cars 0,1,..] [--file x.html] [--out /tmp/cs.jpg]（一張拼圖，每台 480×360）
const { open, args, sleep } = require('./lib'); const fs = require('fs');
(async () => { const a = args({ view: 'rear', cars: '0,1,2,3,4,5,6,7,8,9', out: '/tmp/cs', quality: 'mid', s: 320, track: 'yj', w: 960, h: 720 }); const { browser, page, errors } = await open(a);
  await page.addStyleTag({ content: '#cd,#hud,#radar,#touch,#fsmsg,#mirF,#hudR,.hud,button{visibility:hidden!important}' });
  for (const c of String(a.cars).split(',').map(Number)) {
    await page.evaluate(({ c, a }) => { __game.unlockAll(true); __game.setNight(!!a.night); __game.setCar(c); __game.useTrack(a.track); __game.setRival(__game.STAGES.findIndex(x => x.tr === a.track)); __game.start(); __game.teleport(a.s, 2, 40);
      const cam = __game.cam; if (!window.__lk) { window.__lk = cam.lookAt; }
      const yaw = { rear: 0, side: 1.15, front: 2.5 }[a.view];
      cam.lookAt = function (x, y, z) { // 換成近拍角度
        const o = window.__o || {}; return window.__lk.apply(cam, arguments); };
      window.__shot = yaw; }, { c, a });
    await sleep(900);
    await page.evaluate((yaw) => { const cam = __game.cam, R = __game.renderer, rr = R.render, pr = [];
      const f0 = cam.lookAt; cam.lookAt = function (x, y, z) { const dx = x - cam.position.x, dz = z - cam.position.z, L = Math.hypot(dx, dz), hx = dx / L, hz = dz / L, cx = x - hx * 7, cz = z - hz * 7, gy = y - .9;
        const an = yaw + .45, d = 5.4, rx = -(hx * Math.cos(an) - hz * Math.sin(an)), rz = -(hz * Math.cos(an) + hx * Math.sin(an)); cam.position.set(cx + rx * d, gy + 1.75, cz + rz * d); window.__lk.call(cam, cx, gy + .62, cz); cam.fov = 42; };
      }, { rear: 0, side: 1.0, front: 2.3 }[a.view]);
    await sleep(1500); const f = `${a.out}_${c}.png`; await page.screenshot({ path: f }); }
  if (errors.length) console.log('頁面錯誤：', errors.slice(0, 3).map(e => e.slice(0, 260)).join(' | ')); await browser.close(); })();
