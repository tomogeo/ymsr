// 共用：開瀏覽器載入遊戲（攔截 CDN → 本機檔）。用法見 MAP.md「測試工具」
const path = require('path');
let pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/npm-tools/node_modules/playwright'); }
const ROOT = path.resolve(__dirname, '..'), C = path.join(__dirname, '.cache');
const LIBS = [[/three(\.min)?\.js/, C + '/three/build/three.min.js'], [/peerjs(\.min)?\.js/, C + '/peerjs/dist/peerjs.min.js'], [/mqtt(\.min)?\.js/, C + '/mqtt/dist/mqtt.min.js']];
function args(def) { const a = Object.assign({}, def), v = process.argv.slice(2);
  for (let i = 0; i < v.length; i++) if (v[i].startsWith('--')) { const k = v[i].slice(2), n = v[i + 1];
    if (n === undefined || n.startsWith('--')) a[k] = true; else { a[k] = isNaN(+n) ? n : +n; i++; } }
  return a; }
async function open(o = {}) {
  const browser = await pw.chromium.launch({ executablePath: process.env.PW_CHROME || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width: o.w || 1280, height: o.h || 720 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.route(/^https?:\/\//, r => { const u = r.request().url();
    for (const [re, f] of LIBS) if (re.test(u)) return r.fulfill({ path: f, contentType: 'application/javascript', headers: { 'Access-Control-Allow-Origin': '*' } });
    return r.abort(); });
  // 測試時把 Math.random 固定（--seed 0 關掉），對手抽車每次一樣，前後版本才能比較
  if (o.seed !== 0) await page.addInitScript(sd => { let t = sd >>> 0; Math.random = () => { t += 0x6D2B79F5; let r = Math.imul(t ^ t >>> 15, 1 | t); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }, o.seed || 1);
  if (o.quality) await page.addInitScript(q => { try { const s = JSON.parse(localStorage.getItem('ymsRace') || '{}'); s.quality = q; s.tutSeen = true; localStorage.setItem('ymsRace', JSON.stringify(s)); } catch (e) {} }, o.quality);
  await page.goto('file://' + path.resolve(ROOT, o.file || 'index.html'));
  await page.waitForFunction(() => window.__game && window.__game.skipTitle, null, { timeout: 120000 });
  await page.evaluate(() => { __game.skipTitle(); });
  return { browser, page, errors };
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
module.exports = { open, args, sleep, ROOT };
