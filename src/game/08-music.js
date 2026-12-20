/* ---------- v7 音樂／音效模組（audio7.js） ---------- */
/* =====================================================================
   audio7.js — 陽明山道・下坡對決 v7 音樂／音效模組（Web Audio 即時合成，無音檔）
   ES5；可用於 AudioContext 或 OfflineAudioContext（預覽渲染用同一份程式）
   全部旋律為原創。
   ===================================================================== */
var SND = (function () {
  var C = null, DEST, master, comp, outG, musBus, musFilt, musDuck, musVolG, sfxBus, sfxVolG,
      drumBus, pump, rvb, rvbSend, dly, dlySend, dlyFb, noiseBuf, hatF, clapF, crashF, HAS_PAN = false;
  var V = {}, SQ = {}, manualT = null, timer = null;
  /* skid sound: Landeplage, Kenney Starter Kit Racing, CC0（kenney.nl）
     24 kHz 單聲道 16-bit PCM、已做無縫循環；手動解碼成 AudioBuffer（不用 decodeAudioData，iPhone Safari 也穩、循環不留空隙） */
//@include assets/skid-pcm.js
  function pcmBuf(b64, sr) { var bin = atob(b64), n = bin.length >> 1, b = C.createBuffer(1, n, sr), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) { var u = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8); d[i] = (u >= 32768 ? u - 65536 : u) / 32768; }
    return b; }
  var MUSV = { off: 0, '0': 0, low: .3, lo: .3, mid: .55, high: .8, hi: .8 }, SFXV = { low: .6, lo: .6, mid: 1, high: 1.35, hi: 1.35 };
  var musVolLv = 'mid', sfxVolLv = 'mid';

  /* ---------- 小工具 ---------- */
  function now() { return manualT !== null ? manualT : C.currentTime; }
  function mf(n) { return 440 * Math.pow(2, (n - 69) / 12); }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }
  function G(v) { var g = C.createGain(); g.gain.value = v; return g; }
  function F(type, f, q) { var b = C.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q != null) b.Q.value = q; return b; }
  function O(type, f, det) { var o = C.createOscillator(); o.type = type; o.frequency.value = f; if (det) o.detune.value = det; o.start(); return o; }
  function PN(v) { if (!HAS_PAN) return null; var p = C.createStereoPanner(); p.pan.value = v; return p; }
  function link(a, p, b) { if (p) { a.connect(p); p.connect(b); } else a.connect(b); } // a →(panner)→ b
  function nsrc(t, dur, rate) { var s = C.createBufferSource(); s.buffer = noiseBuf; if (rate) s.playbackRate.value = rate; s.start(t, Math.random() * 1.2, dur + .05); return s; }

  /* ---------- 樂曲資料 ----------
     和弦：相對主音的半音數，後綴 m＝小三和弦（無後綴＝大三和弦）
     旋律：每小節 16 格（16 分音符）；數字＝音階級數，^＝高八度，_＝低八度，+＝升半音（和聲小調導音）
           -＝延長，.＝休止；'solo'＝程式依和弦即興產生
     Section：in 前奏 / A 主歌 / B 導歌 / C 副歌(16 小節) / D 間奏・Solo / F 轉調前過門(1 小節) */
  var TRK = {
    title: { name: '片頭曲', bpm: 146, key: 62, mode: 'maj', kc: 0, title: true, form: ['in', 'A', 'B', 'D'], loop: 1, seed: 11,
      sec: {
        'in': { bars: 4, ch: ['0', '0', '5', '7'], p: 'kopb', sweep: 1, fill: 1 },
        A: { bars: 8, ch: ['5', '7', '4m', '9m', '5', '7', '0', '0'], p: 'kcohbprl', stab: [0, 3, 6, 10], fill: 1, crash: 1,
          mel: ['^1 - - 6 - - ^1 - ^2 - - ^3 - - - -', '^2 - - 7 - - 5 - 7 - - ^2 - - - -',
                '^3 - - 7 - - ^3 - ^5 - - ^3 - ^2 - -', '^1 - - - - - 6 - ^1 - ^2 - ^3 - - -',
                '^4 - - ^3 - - ^1 - 6 - - ^1 - ^4 - -', '^5 - - ^4 - - ^2 - 7 - - ^2 - ^5 - -',
                '^5 - - ^3 - - ^1 - ^3 - - ^5 - ^6 - ^5', '^5 - - - - - - - . . . . . . . .'] },
        B: { bars: 8, ch: ['0', '7', '9m', '5', '0', '7', '5', '7'], p: 'kcohbgpral', stab: [0, 3, 6, 8, 11, 14], mel: 'solo', fill: 1, crash: 1 },
        D: { bars: 8, ch: ['9m', '5', '0', '7', '9m', '5', '7', '7'], p: 'pacr', stab: [0], fill: 1 },
        F: { bars: 1, ch: ['7'], p: 'kcohbpr', stab: [0, 3, 6] }
      } },
    0: { name: '第一關', bpm: 158, key: 64, mode: 'maj', kc: 2, form: ['in', 'A', 'B', 'C', 'D'], loop: 1, seed: 21,
      sec: {
        'in': { bars: 4, ch: ['0', '5', '7', '7'], stab: [0, 8], fill: 1 },
        A: { bars: 8, ch: ['9m', '5', '0', '7', '9m', '5', '7', '7'], stab: [0, 3, 6, 10], crash: 1,
          mel: ['6 - 6 - ^1 - 6 - 5 - 6 - - - . .', '4 - 4 - 6 - 4 - 3 - 4 - - - . .',
                '3 - 5 - ^1 - 5 - ^2 - ^1 - 5 - 3 -', '2 - - - 5 - - - 7 - - - . . . .',
                '6 - 6 - ^1 - ^3 - ^2 - ^1 - - - 6 -', '^1 - - 6 - - 4 - 6 - ^1 - - - . .',
                '7 - ^2 - 7 - 5 - 7 - ^2 - ^4 - ^2 -', '^2 - - - - - - - . . . . . . . .'] },
        B: { bars: 8, ch: ['5', '7', '4m', '9m', '5', '7', '5', '7'], stab: [0, 4, 8, 12, 14], fill: 1,
          mel: ['^1 - . ^1 - . ^1 - 6 - ^1 - ^2 - . .', '^2 - . ^2 - . ^2 - 7 - ^2 - ^3 - . .',
                '^3 - . ^3 - . ^2 - ^3 - ^5 - ^3 - . .', '^1 - - - 6 - - - ^1 - - - ^3 - - -',
                '^4 - . ^4 - . ^3 - ^1 - 6 - ^1 - . .', '^2 - . ^2 - . ^1 - 7 - 5 - 7 - . .',
                '6 - - - ^1 - - - ^4 - - - ^3 - - -', '^2 - - - - - - - - - - - . . . .'] },
        C: { bars: 16, ch: ['0', '7', '9m', '5', '0', '7', '5', '7'], stab: [0, 3, 6, 10, 12], crash: 1,
          mel: ['^3 - - ^3 - - ^2 - ^1 - - ^2 - ^3 - -', '^2 - - 7 - - 5 - 7 - - ^2 - ^4 - ^3',
                '^3 - - ^1 - - 6 - ^1 - - ^3 - ^5 - -', '^4 - - ^3 - - ^1 - 6 - - - . . ^1 ^2',
                '^3 - - ^3 - - ^5 - ^3 - - ^2 - ^1 - -', '^2 - - 7 - - ^2 - ^5 - - ^4 - - ^3 ^2',
                '^1 - - 6 - - ^1 - ^4 - - ^3 - ^2 - -', '^2 - - - - - . . 5 - 7 - ^2 - ^4 -'] },
        D: { bars: 8, ch: ['9m', '5', '7', '0', '9m', '5', '7', '7'], stab: [0], mel: 'solo', fill: 1, crash: 1 },
        F: { bars: 1, ch: ['7'], stab: [0, 3, 6] }
      } },
    1: { name: '第二關', bpm: 160, key: 60, mode: 'min', kc: 1, form: ['in', 'A', 'B', 'C', 'D'], loop: 1, seed: 33,
      sec: {
        'in': { bars: 4, ch: ['0m', '0m', '8', '10'], stab: [0, 8], fill: 1 },
        A: { bars: 8, ch: ['0m', '10', '8', '10', '0m', '10', '8', '7'], stab: [0, 3, 6, 10], crash: 1,
          mel: ['1 - 3 - 5 - 3 - 1 - 3 - - - . .', '2 - 4 - 7 - 4 - 2 - 4 - - - . .',
                '3 - 1 - 3 - 6 - 5 - 3 - - - . .', '2 - - - 4 - - - 5 - - - 4 - 2 -',
                '5 - 5 - ^1 - 5 - ^3 - ^2 - ^1 - 7 -', '^2 - - 7 - - 5 - 4 - 5 - 7 - - -',
                '^1 - - 6 - - 3 - 6 - ^1 - ^3 - ^1 -', '7+ - - - ^2 - - - 7+ - - - . . . .'] },
        B: { bars: 8, ch: ['5m', '7', '8', '10', '5m', '0m', '8', '7'], stab: [0, 4, 8, 12, 14], fill: 1,
          mel: ['4 - . 4 - . 6 - ^1 - 6 - 4 - . .', '5 - . 5 - . 7+ - ^2 - 7+ - 5 - . .',
                '6 - . 6 - . ^1 - ^3 - ^1 - 6 - . .', '7 - - - ^2 - - - ^4 - - - ^2 - - -',
                '^4 - . ^4 - . ^3 - ^1 - 6 - ^1 - . .', '^3 - . ^3 - . ^1 - 5 - ^1 - ^3 - . .',
                '^1 - - - 6 - - - ^3 - - - ^1 - - -', '7+ - - - - - - - - - - - . . . .'] },
        C: { bars: 16, ch: ['0m', '8', '3', '10', '0m', '8', '5m', '7'], stab: [0, 3, 6, 10, 12], crash: 1,
          mel: ['^1 - - ^1 - - 7 - ^1 - - ^3 - ^2 - -', '^1 - - 6 - - 3 - 6 - - ^1 - ^3 - -',
                '^5 - - ^3 - - ^2 - ^3 - - ^5 - ^6 - ^5', '^4 - - ^2 - - 7 - ^2 - - - . . ^2 ^3',
                '^3 - - ^1 - - 5 - ^1 - - ^3 - ^5 - -', '^6 - - ^5 - - ^3 - ^1 - - ^3 - ^4 - -',
                '^4 - - ^3 - - ^1 - 6 - ^1 - ^4 - ^3 -', '7+ - - - - - . . ^2 - - 7+ - 5 - -'] },
        D: { bars: 8, ch: ['8', '10', '0m', '0m', '8', '10', '7', '7'], stab: [0], mel: 'solo', fill: 1, crash: 1 },
        F: { bars: 1, ch: ['7'], stab: [0, 3, 6] }
      } },
    2: { name: '第三關', bpm: 165, key: 62, mode: 'min', kc: 2, fierce: 1, form: ['in', 'A', 'B', 'C', 'D'], loop: 1, seed: 47,
      sec: {
        'in': { bars: 4, ch: ['0m', '8', '10', '7'], stab: [0, 3, 6, 8], fill: 1 },
        A: { bars: 8, ch: ['0m', '0m', '8', '10', '5m', '7', '0m', '7'], stab: [0, 3, 6, 10, 12], crash: 1,
          mel: ['1 - - 1 - - 3 - 5 - 4 - 3 - 2 -', '1 - - - 5 - - - 7+ - ^1 - - - . .',
                '6 - - 6 - - ^1 - ^3 - ^2 - ^1 - 6 -', '7 - - - ^2 - - - ^4 - - - . . . .',
                '4 - - 4 - - 6 - ^1 - 6 - 4 - 6 -', '5 - - 5 - - 7+ - ^2 - 7+ - 5 - 7+ -',
                '^1 - - - 5 - - - ^3 - - - ^1 - - -', '7+ - - - - - - - . . . . . . . .'] },
        B: { bars: 8, ch: ['8', '10', '3', '7', '8', '10', '7', '7'], stab: [0, 3, 6, 8, 12, 14], fill: 1,
          mel: ['^1 - . ^1 - . ^3 - ^1 - 6 - ^1 - . .', '^2 - . ^2 - . ^4 - ^2 - 7 - ^2 - . .',
                '^3 - . ^3 - . ^5 - ^3 - ^2 - ^3 - . .', '^2 - - - 7+ - - - ^2 - - - ^4 - - -',
                '^3 - - ^1 - - 6 - ^1 - - ^3 - ^1 - -', '^4 - - ^2 - - 7 - ^2 - - ^4 - ^2 - -',
                '^5 - - - ^4 - - - ^2 - - - 7+ - - -', '7+ - - - - - - - - - - - . . . .'] },
        C: { bars: 16, ch: ['0m', '8', '10', '0m', '5m', '10', '3', '7'], stab: [0, 3, 6, 8, 11, 14], crash: 1,
          mel: ['^5 - - ^5 - - ^4 - ^3 - - ^4 - ^5 - -', '^6 - - ^5 - - ^3 - ^1 - - ^3 - ^6 - -',
                '^7 - - ^6 - - ^4 - ^2 - - ^4 - ^5 - ^4', '^5 - - - ^3 - - - ^1 - . . ^3 - ^4 -',
                '^6 - - ^4 - - ^1 - ^4 - - ^6 - ^7 - -', '^6 - - ^4 - - ^2 - ^4 - - ^6 - ^5 - ^4',
                '^3 - - ^5 - - ^3 - ^2 - ^1 - ^2 - ^3 -', '^2 - - - 7+ - - - 5 - 7+ - ^2 - ^4 -'] },
        D: { bars: 8, ch: ['5m', '0m', '8', '7', '5m', '0m', '8', '7'], stab: [0, 6], mel: 'solo', fill: 1, crash: 1 },
        F: { bars: 1, ch: ['7'], stab: [0, 3, 6] }
      } }
  };
  /* v9：第二章「仰德大道」原創 Eurobeat（F# 小調 162 BPM；第二、三關各升半音並加快） */
  (function () {
    var sec = {
      'in': { bars: 4, ch: ['0m', '8', '10', '7'], stab: [0, 3, 6, 8, 11], fill: 1 },
      A: { bars: 8, ch: ['0m', '10', '8', '7', '0m', '10', '5m', '7'], stab: [0, 3, 6, 10], crash: 1,
        mel: ['1 - - 3 - - 5 - 4 - 3 - 4 - 5 -', '7 - - 5 - - 4 - 2 - - - . . . .',
              '6 - - 5 - - 3 - 1 - 3 - 6 - 5 -', '5 - - - 7+ - - - ^2 - - - 7+ - - -',
              '1 - - 3 - - 5 - ^1 - 7 - 6 - 5 -', '7 - - ^2 - - 7 - 5 - - - 4 - 5 -',
              '6 - - 4 - - 1 - 4 - 6 - ^1 - 6 -', '7+ - - - - - - - . . . . . . . .'] },
      B: { bars: 8, ch: ['8', '10', '3', '7', '8', '10', '7', '7'], stab: [0, 4, 8, 12, 14], fill: 1,
        mel: ['^1 - . ^1 - . 7 - ^1 - ^3 - . . 6 -', '^2 - . ^2 - . ^1 - ^2 - ^4 - . . 7 -',
              '^3 - . ^3 - . ^2 - ^3 - ^5 - ^3 - ^2 -', '^2 - - - 7 - - - 5 - - - 7 - - -',
              '^1 - . ^1 - . ^3 - ^4 - ^3 - ^1 - 6 -', '^2 - . ^2 - . ^4 - ^5 - ^4 - ^2 - 7 -',
              '^3 - - - ^2 - - - ^1 - - - 7 - - -', '7+ - - - - - - - - - - - . . . .'] },
      C: { bars: 16, ch: ['0m', '8', '10', '5m', '0m', '8', '10', '7'], stab: [0, 3, 6, 10, 12], crash: 1,
        mel: ['^3 - - ^2 - - ^1 - ^2 - - ^3 - ^5 - -', '^4 - - ^3 - - ^1 - 6 - - - ^1 - ^3 -',
              '^5 - - ^4 - - ^2 - 7 - - ^2 - ^4 - -', '^3 - - - ^1 - - - 5 - . . ^3 - ^2 -',
              '^1 - - 7 - - ^1 - ^3 - - ^5 - ^6 - ^5', '^4 - - ^3 - - ^1 - ^4 - - ^3 - ^1 - -',
              '^2 - - ^1 - - 7 - ^2 - ^4 - ^5 - ^4 -', '7+ - - - ^2 - - - 7+ - - - . . . .'] },
      D: { bars: 8, ch: ['5m', '10', '0m', '7', '5m', '10', '7', '7'], stab: [0, 6], mel: 'solo', fill: 1, crash: 1 },
      F: { bars: 1, ch: ['7'], stab: [0, 3, 6] }
    };
    [[66, 162], [67, 165], [68, 168]].forEach(function (v, n) {
      TRK[3 + n] = { name: '仰德大道 第' + (n + 1) + '關', bpm: v[1], key: v[0], mode: 'min', kc: 2, fierce: n === 2 ? 1 : 0, form: ['in', 'A', 'B', 'C', 'D'], loop: 1, seed: 59, sec: sec };
    });
  })();
  /* v12b-3：第三章「巴拉卡公路」原創 Eurobeat〈巴拉卡・霧中〉（神祕霧中 → 終點爆發）
     依玩家里程切三段（zones＝各段起點 m；在 4 小節樂句邊界、並先排一小節過門才切換）：
       霧區 0～2950 m：C# 小調、空靈琶音＋pad＋霧聲、鼓輕（僅 L4 全開）
       出霧 2950～8100 m：C# 小調、鼓組全上、逐步加速（tr＝最大加速比例）、B → B2 → D 推進
       海景 8100 m 起：關係大調 E 大調（ko＝+3 半音）、全部樂器；最後 300 m（L4）再升 kc 半音
     三關：C#→D→D# 小調、BPM 150／154／158 */
  (function () {
    var sec = {
      'in': { bars: 4, ch: ['0m', '8', '10', '7'], stab: null, fill: 1, bl: 1, mist: 1, pd: .12, pf: 1700,
        ap: [0, -1, 2, -1, 4, -1, 3, -1, 1, -1, 2, -1, 5, -1, 4, -1], ag: .13, ad: 1.5 },
      A: { bars: 8, ch: ['0m', '8', '3', '10', '0m', '5m', '8', '7'], bl: 1, mist: 1, pd: .1, pf: 1900, lv: .55, lc: 2300,
        ap: [0, -1, 2, -1, 4, -1, 3, -1, 1, -1, 2, -1, 5, -1, 4, -1], ag: .13, ad: 1.5,
        mel: ['5 - - - - - 3 - 5 - - - ^1 - - -', '^1 - - - ^3 - - - 6 - - - - - 5 -',
              '7 - - - 5 - - - 3 - 5 - 7 - - -', '^2 - - - - - 7 - ^2 - - - ^4 - ^3 -',
              '^3 - - - ^1 - - - 5 - - - ^1 - ^2 -', '^3 - - - ^1 - - - 6 - - - 4 - 6 -',
              '^1 - - ^3 - - ^5 - ^3 - - ^1 - - 6 -', '7+ - - - ^2 - - - 7+ - - - . . . .'] },
      B: { bars: 8, ch: ['0m', '8', '10', '7', '0m', '8', '5m', '7'], stab: [0, 6, 10], crash: 1, pd: .07, lv: .9,
        mel: ['^1 - . ^1 - ^3 - ^1 - 5 - . 3 - 5 -', '6 - . 6 - ^1 - 6 - ^3 - . ^1 - 6 -',
              '7 - . 7 - ^2 - 7 - ^4 - . ^2 - 7 -', '7+ - - - ^2 - - - ^4 - ^3 - ^2 - 7+ -',
              '^1 - . ^1 - ^3 - ^5 - ^3 - . ^1 - ^3 -', '^3 - . ^3 - ^1 - 6 - ^1 - . ^3 - 6 -',
              '^4 - . ^4 - ^1 - 6 - 4 - . 6 - ^1 -', '7+ - - - ^2 - - - 7+ - - - ^2 - ^4 -'] },
      B2: { bars: 8, ch: ['0m', '8', '3', '10', '0m', '8', '5m', '7'], stab: [0, 3, 6, 10, 12], crash: 1, fill: 1,
        mel: ['^1 - ^1 ^3 - ^5 - ^3 - ^1 - ^3 - ^5 - -', '^6 - ^6 ^5 - ^3 - ^1 - 6 - ^1 - ^3 - -',
              '^7 - ^7 ^5 - ^3 - ^5 - 7 - ^3 - ^5 - -', '^2 - ^2 ^4 - ^2 - 7 - ^2 - ^4 - ^5 - ^4',
              '^5 - ^5 ^3 - ^1 - ^3 - 5 - ^1 - ^3 - -', '^6 - ^6 ^5 - ^3 - ^1 - ^3 - ^5 - ^6 - -',
              '^4 - ^4 ^6 - ^4 - ^1 - 6 - ^1 - ^4 - -', '^2 - - - ^4 - ^3 - ^2 - 7+ - . . . .'] },
      D: { bars: 8, ch: ['5m', '0m', '8', '7', '5m', '0m', '8', '7'], stab: [0, 6], mel: 'solo', fill: 1, crash: 1 },
      C: { bars: 16, mode: 'maj', ko: 3, ch: ['0', '7', '9m', '5', '0', '7', '5', '7'], stab: [0, 3, 6, 10, 12], crash: 1,
        mel: ['^3 - - ^3 - ^5 - ^3 - ^1 - ^3 - ^5 - -', '^7 - ^7 ^5 - ^2 - ^5 - ^7 - - ^5 - ^2 -',
              '^6 - - ^5 - ^3 - ^5 - ^3 - ^1 - 6 - -', '^4 - - ^4 - ^6 - ^4 - ^1 - ^4 - ^6 - ^5',
              '^5 - - ^3 - ^5 - ^7 - ^5 - ^3 - ^1 - -', '^2 - - ^2 - ^4 - ^2 - ^7 - ^5 - ^2 - -',
              '^1 - - ^4 - ^6 - ^4 - ^1 - ^4 - ^6 - ^4', '^5 - - - ^7 - - - ^5 - - - . . ^5 ^7',
              '^5 - ^5 ^3 - ^5 - ^7 - ^5 - ^3 - ^5 - -', '^7 - ^7 ^5 - ^7 - ^5 - ^2 - ^5 - ^7 - -',
              '^6 - ^6 ^5 - ^3 - ^6 - ^5 - ^3 - ^1 - -', '^4 - ^4 ^6 - ^4 - ^1 - ^4 - ^6 - ^4 - -',
              '^3 - ^3 ^5 - ^3 - ^1 - ^3 - ^5 - ^7 - -', '^2 - ^2 ^4 - ^2 - ^7 - ^2 - ^4 - ^5 - -',
              '^6 - ^6 ^4 - ^1 - ^4 - ^6 - ^4 - ^1 - -', '^5 - ^7 - ^5 - ^2 - ^5 - ^7 - ^5 ^7 ^5 ^7'] },
      F: { bars: 1, mode: 'maj', ko: 3, ch: ['7'], stab: [0, 3, 6] }
    };
    [[61, 150], [62, 154], [63, 158]].forEach(function (v, n) {
      TRK[6 + n] = { name: '巴拉卡・霧中 第' + (n + 1) + '關', bpm: v[1], key: v[0], mode: 'min', kc: 2, fierce: 0, seed: 71, sec: sec,
        zones: [0, 2950, 8100], zf: [['A'], ['B', 'B2', 'D'], ['C']], zl: [0, 1, 0], tr: .045, form: ['in'], loop: 0 };
    });
  })();

  /* v15：第四章「陽投公路」原創 Eurobeat〈北投・夜行〉（夜晚都市感、低音重；city-pop／synthwave 味的七和弦與琶音）
     night:1＝專屬編排（厚 sub bass＋八度跳 bass、四拍重底鼓、其餘走 zones 機制）。依玩家里程切三段（zones）：
       前段 0～3900 m（竹子湖～十八份山林）：A 小調、低音先出、鼓收斂（輕底鼓、反拍 hi-hat，L3 才加拍手／銅管）、八分琶音＋暖 pad
       中段 3900～7300 m（泉源～硫磺谷白煙）：鼓組全上、bass 推進成 16 分音符馬蹄、逐步加速（tr）
       最後段 7300 m 起（燈海、溫泉街）：關係大調 C 大調（ko＝+3）、全部樂器、bass 最重（sub 加倍、16 分滾奏、底鼓加厚）；L4 再升 kc 半音
     三關：A→Bb→B 小調、BPM 156／160／164
     chord 後綴：a＝maj7、n＝m7、d＝屬七（見 pChord）；bp＝bass 型（16 字：r 根音、o 高八度、.＝休止），NBP 依段落強度 e＝0／1／2 取用 */
  (function () {
    var sec = {
      'in': { bars: 4, ch: ['0n', '8a', '10d', '7d'], stab: null, fill: 1, pd: .1, pf: 1500,
        ap: [0, -1, 1, 2, -1, 3, 2, -1, 1, -1, 2, 3, -1, 4, 3, -1], ag: .1, ad: .8 },
      A: { bars: 8, ch: ['8a', '10d', '7n', '0n', '8a', '10d', '7d', '0n'], stab: [0, 10], crash: 1, pd: .1, pf: 1500, lv: .6, lc: 2200,
        ap: [0, -1, 1, 2, -1, 3, 2, -1, 1, -1, 2, 3, -1, 4, 3, -1], ag: .1, ad: .8,
        mel: ['^1 - - ^1 - ^3 - - ^1 - 6 - - - . .', '7 - - 7 - ^2 - - ^4 - ^2 - 7 - . .',
              '^1 - - 5 - 7 - - ^2 - - - ^3 - ^2 -', '^1 - - - - - - - 5 - 6 - ^1 - ^3 -',
              '^3 - - ^3 - ^5 - - ^3 - ^1 - - - . .', '^2 - - ^2 - ^4 - - ^2 - 7 - - - . .',
              '^2 - - ^4 - ^2 - 7+ - 5 - - - . . .', '^1 - - - - - - - - - - - . . . .'] },
      A2: { bars: 8, ch: ['8a', '10d', '7n', '0n', '5n', '8a', '7d', '0n'], stab: [0, 10], pd: .1, pf: 1600, lv: .6, lc: 2200,
        ap: [0, -1, 1, 2, -1, 3, 2, -1, 1, -1, 2, 3, -1, 4, 3, -1], ag: .1, ad: .8,
        mel: ['^3 - - - ^1 - - - 6 - - - ^1 - ^3 -', '^2 - - - ^4 - - - ^2 - - - 7 - ^2 -',
              '^3 - - - ^5 - - - ^3 - - - ^2 - 7 -', '^1 - - - - - - - 5 - - - 6 - 7 -',
              '^4 - - - ^6 - - - ^4 - - - ^1 - 6 -', '^5 - - - ^3 - - - ^1 - - - 6 - ^1 -',
              '^2 - - - ^4 - - - 7+ - - - ^2 - ^4 -', '^3 - - - - - - - ^1 - - - . . . .'] },
      B: { bars: 8, ch: ['0n', '8a', '10d', '0n', '5n', '8a', '7d', '7d'], stab: [0, 6, 10], crash: 1, pd: .07, pf: 2200, lv: .9, lc: 3600,
        mel: ['^1 - . ^1 - ^3 - ^1 - 5 - . 6 - ^1 -', '^3 - . ^3 - ^5 - ^3 - ^1 - . 6 - ^1 -',
              '^2 - . ^2 - ^4 - ^2 - 7 - . 7 - ^2 -', '^3 - - - ^1 - - - 5 - - - ^1 - ^3 -',
              '^4 - . ^4 - ^6 - ^4 - ^1 - . 6 - ^1 -', '^3 - . ^3 - ^5 - ^3 - ^1 - . ^3 - ^5 -',
              '^2 - - ^4 - - ^2 - 7+ - - 7+ - ^2 - ^4', '7+ - - - ^2 - - - 7+ - - - . . . .'] },
      B2: { bars: 8, ch: ['0n', '8a', '10d', '0n', '5n', '8a', '7d', '7d'], stab: [0, 3, 6, 10, 12], crash: 1, fill: 1, pd: .07, pf: 2200, lv: .9, lc: 3600,
        mel: ['^5 - - ^3 - ^1 - ^3 - ^5 - ^6 - ^5 - ^3', '^6 - - ^5 - ^3 - ^5 - ^6 - ^1 - ^6 - ^5',
              '^5 - - ^4 - ^2 - ^4 - ^5 - ^7 - ^5 - ^4', '^3 - - - ^2 - ^1 - 5 - ^1 - ^3 - ^5 -',
              '^4 - - ^3 - ^1 - ^3 - ^4 - ^6 - ^4 - ^3', '^5 - - ^3 - ^1 - ^3 - ^5 - ^6 - ^5 - ^3',
              '^2 - - ^4 - ^2 - 7+ - ^2 - ^4 - ^5 - ^4', '^2 - - - ^4 - ^3 - ^2 - 7+ - . . . .'] },
      D: { bars: 8, ch: ['5n', '0n', '8a', '7d', '5n', '0n', '8a', '7d'], stab: [0, 6], mel: 'solo', fill: 1, crash: 1, pd: .06, pf: 2600 },
      C: { bars: 16, mode: 'maj', ko: 3, ch: ['5a', '7d', '4n', '9n', '5a', '7d', '0a', '0a'], stab: [0, 3, 6, 10, 12], crash: 1, pd: .06, pf: 3000, lv: 1,
        mel: ['^1 - ^3 - ^6 - - ^5 - ^3 - ^1 - ^3 - -', '^2 - ^4 - ^5 - - ^4 - ^2 - 7 - ^2 - -',
              '^3 - ^5 - ^7 - - ^5 - ^3 - ^2 - ^3 - -', '^6 - - - ^5 - - - ^3 - - - ^1 - ^2 ^3',
              '^4 - - ^3 - ^1 - ^3 - ^4 - ^6 - ^4 - -', '^5 - - ^4 - ^2 - ^4 - ^5 - ^7 - ^5 - -',
              '^1 - - - ^3 - - - ^5 - - - ^7 - ^5 ^3', '^1 - - - - - - - . . . . ^3 ^5 ^7 ^2',
              '^6 - - ^6 - ^5 - ^3 - ^5 - ^6 - ^5 - ^3', '^7 - - ^7 - ^6 - ^4 - ^6 - ^7 - ^6 - ^4',
              '^5 - - ^5 - ^3 - ^5 - ^7 - ^5 - ^3 - ^2', '^3 - - - ^1 - - - 6 - - - ^1 - ^3 -',
              '^6 - ^6 ^5 - ^3 - ^5 - ^6 - ^3 - ^5 - -', '^7 - ^7 ^6 - ^4 - ^6 - ^7 - ^4 - ^6 - -',
              '^3 - - ^5 - - ^7 - - ^5 - - ^3 - ^5 -', '^1 - - - - - - - ^5 - ^3 - ^1 - . .'] },
      F: { bars: 1, mode: 'maj', ko: 3, ch: ['7'], stab: [0, 3, 6] }
    };
    [[57, 156], [58, 160], [59, 164]].forEach(function (v, n) {
      TRK[9 + n] = { name: '北投・夜行 第' + (n + 1) + '關', bpm: v[1], key: v[0], mode: 'min', kc: 2, fierce: 0, seed: 83, sec: sec, night: 1,
        zones: [0, 2700, 6900], zf: [['A', 'A2'], ['B', 'B2', 'D'], ['C']], zl: [0, 0, 0], tr: .04, form: ['in'], loop: 0 };
    });
  })();
  /* v17（第五章「擎天崗→故宮」）原創〈擎天・櫻風〉：和風旋律＋Eurobeat
     jp:1＝和風編排：琶音改成「箏」撥弦音（kp＝五聲音階位置；小調用平調子 1‧2‧♭3‧5‧♭6，大調用陽音階 1‧2‧3‧5‧6）、前段加太鼓；
     旋律只用五聲音階的音。依玩家里程切三段（zones，路線定案後再對里程）：
       前段（擎天崗草原～冷水坑）：E 小調、箏＋太鼓＋柔和主旋律、鼓輕
       中段（菁山路～平等里櫻花）：鼓組全上、Eurobeat 推進、逐步加速（tr）
       最後段（外雙溪～故宮）：關係大調 G 大調（ko＝+3）陽音階、IV–V–iii–vi 王道進行、全部樂器；L4 再升 kc 半音
     三關：E→F→F# 小調、BPM 152／156／160 */
  (function () {
    var KP = [0, -1, 2, 4, -1, 3, 1, -1, 0, -1, 2, 4, 5, -1, 4, 2], KP2 = [0, 2, 4, 2, 5, 4, 2, 4, 7, 5, 4, 2, 4, 2, 1, 2];
    var sec = {
      'in': { bars: 4, ch: ['0m', '8', '10', '0m'], stab: null, fill: 1, pd: .1, pf: 1500, kp: KP, kg: 0.28, taiko: 1 },
      A: { bars: 8, ch: ['0m', '8', '10', '0m', '5m', '8', '10', '0m'], bl: 1, pd: .09, pf: 1700, lv: .7, lc: 1800, kp: KP, kg: 0.25, taiko: 1,
        mel: ['5 - - - 6 - - - ^1 - - - 6 - 5 -', '3 - - - - - 2 - 3 - - - 5 - - -',
              '6 - - - ^1 - - - ^2 - - - ^3 - ^2 -', '^1 - - - - - - - 6 - - - 5 - - -',
              '5 - - - 6 - - - ^1 - - - ^2 - ^3 -', '^2 - - - ^1 - - - 6 - - - 5 - 3 -',
              '2 - - - 3 - - - 5 - - - 3 - 2 -', '1 - - - - - - - - - - - . . . .'] },
      A2: { bars: 8, ch: ['8', '10', '0m', '0m', '8', '10', '5m', '0m'], bl: 1, pd: .09, pf: 1800, lv: .75, lc: 2000, kp: KP2, kg: 0.24, taiko: 1, fill: 1,
        mel: ['^1 - - - ^2 - ^3 - ^2 - - - ^1 - 6 -', '5 - - - 6 - - - 5 - 3 - 2 - - -',
              '3 - - - 5 - - - 6 - - - ^1 - - -', '^2 - - - - - ^1 - ^2 - - - ^3 - - -',
              '^5 - - - ^3 - - - ^2 - - - ^1 - ^2 -', '^3 - - - ^2 - - - ^1 - - - 6 - - -',
              '5 - - 6 - - 5 - 3 - - 2 - - 3 -', '1 - - - - - - - . . . . . . . .'] },
      B: { bars: 8, ch: ['0m', '8', '10', '5m', '0m', '8', '5m', '7m'], stab: [0, 6, 10], crash: 1, pd: .07, pf: 2200, lv: .9, kp: KP2, kg: 0.18,
        mel: ['^1 - . ^1 - ^2 - ^3 - ^5 - . ^3 - ^2 -', '^1 - . 6 - 5 - 6 - ^1 - . 6 - 5 -',
              '3 - . 3 - 5 - 6 - ^1 - . 6 - 5 -', '6 - - - ^1 - - - ^2 - - - . . . .',
              '^3 - . ^3 - ^5 - ^6 - ^5 - . ^3 - ^2 -', '^1 - . ^2 - ^3 - ^2 - ^1 - . 6 - 5 -',
              '6 - - ^1 - - 6 - 5 - - 3 - 5 - 6', '5 - - - 6 - - - 5 - - - . . . .'] },
      B2: { bars: 8, ch: ['0m', '8', '10', '0m', '5m', '8', '10', '7m'], stab: [0, 3, 6, 10, 12], crash: 1, fill: 1, pd: .07, pf: 2200, lv: .9, kp: KP2, kg: 0.18,
        mel: ['^5 - ^3 ^2 - ^1 - ^2 - ^3 - ^5 - ^3 ^2 -', '^1 - 6 5 - 6 - ^1 - ^2 - ^3 - ^2 ^1 -',
              '6 - 5 3 - 5 - 6 - ^1 - ^2 - ^1 6 -', '5 - - - 6 - - - ^1 - - - ^2 - ^3 -',
              '^6 - ^5 ^3 - ^2 - ^3 - ^5 - ^6 - ^5 ^3 -', '^2 - ^1 6 - ^1 - ^2 - ^3 - ^2 - ^1 6 -',
              '5 - 6 ^1 - ^2 - ^1 - 6 - 5 - 3 2 -', '3 - - - 2 - - - 5 - - - . . . .'] },
      C: { bars: 16, mode: 'maj', ko: 3, ch: ['5', '7', '4m', '9m', '5', '7', '0', '0'], stab: [0, 3, 6, 10, 12], crash: 1, pd: .06, pf: 3000, lv: 1, kp: KP2, kg: 0.17,
        mel: ['^1 - ^2 - ^3 - - ^5 - ^3 - ^2 - ^1 - -', '^2 - ^3 - ^5 - - ^6 - ^5 - ^3 - ^2 - -',
              '^3 - - ^5 - ^3 - ^2 - ^3 - - ^5 - ^6 -', '^6 - - - ^5 - - - ^3 - - - ^5 - ^6 -',
              '^1 - ^2 - ^3 - - ^5 - ^6 - ^5 - ^3 - -', '^2 - ^3 - ^5 - - ^3 - ^2 - ^1 - 6 - -',
              '^1 - - - ^2 - - - ^3 - - - ^5 - ^3 -', '^1 - - - - - - - . . . . ^3 ^5 ^6 ^^1',
              '^^1 - - ^6 - ^5 - ^6 - ^^1 - ^6 - ^5 - ^3', '^5 - - ^3 - ^2 - ^3 - ^5 - ^6 - ^5 - ^3',
              '^3 - - ^2 - ^3 - ^5 - ^3 - ^2 - ^1 - 6', '6 - - - ^1 - - - ^3 - - - ^6 - ^5 -',
              '^6 - ^6 ^5 - ^3 - ^5 - ^6 - ^^1 - ^6 - -', '^5 - ^5 ^3 - ^2 - ^3 - ^5 - ^6 - ^5 - -',
              '^3 - - ^5 - - ^6 - - ^5 - - ^3 - ^2 -', '^1 - - - - - - - ^5 - ^3 - ^2 - ^1 -'] },
      F: { bars: 1, mode: 'maj', ko: 3, ch: ['7'], stab: [0, 3, 6], kp: KP2, kg: 0.17 }
    };
    // v17c 老師決定兩章共用、分段重排：
    //   第五章（關卡 12–14，擎天崗→平等國小 10.3 km）：前段 A/A2（～菁山路之字彎 3300 m）、中段 B/B2 一路到終點（第 3 區不會到）；
    //     l4c:1＝到不了 z2 的曲子在 L4（最後衝刺）也插 F 過門進 C；zr2＝逐步加速的終點里程（zones[2] 是 1e9，不能拿來算）
    //   第六章（關卡 15–17，平等國小→故宮 7.3 km）：直接從 B/B2 開始（in 前奏只在倒數時循環），至善路（4700 m）之後進 C；調高一點、BPM 快一點
    [[64, 152], [65, 156], [66, 160]].forEach(function (v, n) {
      TRK[12 + n] = { name: '擎天・櫻風 第五章 第' + (n + 1) + '關', bpm: v[1], key: v[0], mode: 'min', kc: 2, fierce: 0, seed: 97, sec: sec, jp: 1,
        zones: [0, 3300, 1e9], zf: [['A', 'A2'], ['B', 'B2'], ['C']], zl: [0, 0, 0], tr: .04, zr2: 10300, l4c: 1, form: ['in'], loop: 0 };
    });
    [[65, 158], [66, 162], [67, 166]].forEach(function (v, n) {
      TRK[15 + n] = { name: '擎天・櫻風 第六章 第' + (n + 1) + '關', bpm: v[1], key: v[0], mode: 'min', kc: 2, fierce: 0, seed: 97, sec: sec, jp: 1,
        zones: [0, 4700, 1e9], zf: [['B', 'B2'], ['C'], ['C']], zl: [0, 0, 0], tr: .04, zr2: 7300, l4c: 1, form: ['in'], loop: 0 };
    });
  })();
  /* 〈北投・夜行〉bass 型（NBP[e]：e＝0 前段／1 中段／2 最後段）：r＝根音（低八度，帶 sub）、o＝高八度、.＝休止；每型一定 16 字 */
  var NBP = ['r..or.o.r..or.o.', 'r.oor.o.r.oor.oo', 'rrooroorrrooroor'];
  var SCL = { maj: [0, 2, 4, 5, 7, 9, 11], min: [0, 2, 3, 5, 7, 8, 10] };
  var PENT = { maj: [0, 2, 4, 7, 9], min: [0, 2, 3, 7, 8] };   // v17：箏用五聲音階（陽音階／平調子）

  function pTok(tok, mode) {
    if (tok === '.') return null; if (tok === '-') return 'h';
    var o = 0, i = 0;
    while (tok.charAt(i) === '^') { o += 12; i++; } while (tok.charAt(i) === '_') { o -= 12; i++; }
    var d = parseInt(tok.charAt(i), 10) - 1, n = SCL[mode][d] + o;
    if (tok.indexOf('+') > 0) n++;
    return n;
  }
  function pChord(s) { var q = s.charAt(s.length - 1), m = q === 'm';   // v15：新增後綴 a＝maj7（根‧3‧7）、n＝m7（根‧♭3‧♭7）、d＝屬七（根‧3‧♭7），仍是三個音（舊曲只用 m／無後綴，不受影響）
  return { r: parseInt(s, 10), t: q === 'a' ? [0, 4, 11] : q === 'n' ? [0, 3, 10] : q === 'd' ? [0, 4, 10] : m ? [0, 3, 7] : [0, 4, 7] }; }
  function genSolo(chs, mode, seed, bars) {   // 程式即興 solo（固定種子＝每次一樣）
    var R = rng(seed), out = [], idx = 9, dir = 1, sc = SCL[mode];
    var RH = ['x-x-x-xxx-x-x-x-', 'x--x--x-x-x-xxxx', 'xxxxx-x-x--x-x--', 'x-x-xxx-x-x-x---', 'x--x--x-x--x-x-x', 'xxx-xxx-x-x-xxxx'];
    function pit(i) { return sc[((i % 7) + 7) % 7] + 12 * Math.floor(i / 7); }
    for (var b = 0; b < bars; b++) {
      var ch = pChord(chs[b % chs.length]), rh = b === bars - 1 ? 'x-------........' : RH[Math.floor(R() * RH.length)];
      for (var s = 0; s < 16; s++) {
        var c = rh.charAt(s);
        if (c === '.') { out.push(null); continue; } if (c === '-') { out.push('h'); continue; }
        if (R() < .3) dir = -dir; idx += dir * (R() < .75 ? 1 : 2);
        if (idx > 15) { idx = 15; dir = -1; } if (idx < 6) { idx = 6; dir = 1; }
        if (s === 0 || s === 8) {   // 強拍落在和弦音
          for (var k = 0; k < 4; k++) { var ok = false, up = idx + k, dn = idx - k;
            for (var j = 0; j < 3; j++) { if (((pit(up) - ch.r - ch.t[j]) % 12 + 12) % 12 === 0) { idx = up; ok = true; break; }
              if (((pit(dn) - ch.r - ch.t[j]) % 12 + 12) % 12 === 0) { idx = dn; ok = true; break; } }
            if (ok) break; }
        }
        out.push(pit(idx));
      }
    }
    return out;
  }
  function prep() {   // 解析所有旋律成平面陣列
    for (var id in TRK) { var tr = TRK[id];
      for (var k in tr.sec) { var S = tr.sec[k], md = S.mode || tr.mode; S.chP = S.ch.map(pChord);
        if (S.ap && S.ap.length !== 16) throw new Error('arp pattern ' + id + '/' + k + ' has ' + S.ap.length + ' steps');
        if (S.mel === 'solo') S.ml = genSolo(S.ch, md, tr.seed + k.charCodeAt(0), S.bars);
        else if (S.mel) { var fl = [];
          for (var b = 0; b < S.bars; b++) { var tk = S.mel[b % S.mel.length].split(/\s+/);
            if (tk.length !== 16) throw new Error('melody bar ' + id + '/' + k + '/' + b + ' has ' + tk.length + ' steps');
            for (var i = 0; i < 16; i++) fl.push(pTok(tk[i], md)); }
          S.ml = fl; }
        if (S.ml && S.ml.length !== S.bars * 16) throw new Error('melody length ' + id + '/' + k + ' = ' + S.ml.length);
      }
      if (tr.night) for (var e = 0; e < NBP.length; e++) if (NBP[e].length !== 16) throw new Error('bass pattern ' + e + ' has ' + NBP[e].length + ' steps'); }
  }
  function verify() {   // v15：檢查全部曲子的旋律／琶音／bass 型（每小節 16 格）；回傳 { ok, tracks, bars, errors }
    var errs = [], nb = 0, nt = 0;
    try { prep(); } catch (e) { errs.push(String(e.message || e)); }
    for (var id in TRK) { nt++; for (var k in TRK[id].sec) { var S = TRK[id].sec[k]; if (S.ml) { nb += S.bars; if (S.ml.length !== S.bars * 16) errs.push(id + '/' + k + ' ml'); } } }
    return { ok: !errs.length, tracks: nt, bars: nb, errors: errs };
  }

  /* ---------- 建立音訊圖 ---------- */
  function mkIR(sec) {
    var len = Math.floor(C.sampleRate * sec), b = C.createBuffer(2, len, C.sampleRate);
    for (var ch = 0; ch < 2; ch++) { var d = b.getChannelData(ch); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    return b;
  }
  function mono(types, dets, mults, fType, fFreq, fQ, dest, pans) {   // 常駐單音合成器（以自動化排程，不每拍建節點）
    var f = F(fType, fFreq, fQ), g = G(0), o = [];
    for (var i = 0; i < types.length; i++) { var os = O(types[i], 440, dets[i]); link(os, pans ? PN(pans[i]) : null, f); o.push(os); }
    f.connect(g); g.connect(dest);
    return { o: o, m: mults || [], f: f, g: g };
  }
  function init(ctx, dest) {
    C = ctx; DEST = dest || ctx.destination; HAS_PAN = typeof C.createStereoPanner === 'function';
    prep();
    noiseBuf = C.createBuffer(1, C.sampleRate * 2, C.sampleRate);
    var nd = noiseBuf.getChannelData(0); for (var i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    comp = C.createDynamicsCompressor(); comp.threshold.value = -12; comp.knee.value = 8; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .18;
    master = G(.8); outG = G(.9); master.connect(comp); comp.connect(outG);
    var sc0 = G(.5), clip = C.createWaveShaper(), cv = new Float32Array(2049);   // v8：最後一道安全軟削波（|x|<.7 完全線性，±2 以內平滑收到 <.98，不會爆音）
    for (var ci = 0; ci < 2049; ci++) { var cx = (ci / 1024 - 1) * 2, ax = Math.abs(cx); cv[ci] = ax < .7 ? cx : (cx < 0 ? -1 : 1) * (.7 + .28 * Math.tanh((ax - .7) / .28)); }
    clip.curve = cv; outG.connect(sc0); sc0.connect(clip); clip.connect(DEST);
    musBus = G(1); musFilt = F('lowpass', 20000, .8); musDuck = G(1); musVolG = G(MUSV[musVolLv]);
    musBus.connect(musFilt); musFilt.connect(musDuck); musDuck.connect(musVolG); musVolG.connect(master);
    sfxBus = G(1); sfxVolG = G(SFXV[sfxVolLv]); sfxBus.connect(sfxVolG); sfxVolG.connect(master);
    drumBus = G(1); drumBus.connect(musBus); pump = G(1); pump.connect(musBus);
    rvb = C.createConvolver(); rvb.buffer = mkIR(1.6); rvbSend = G(1); var rvbOut = G(.3); rvbSend.connect(rvb); rvb.connect(rvbOut); rvbOut.connect(musBus);
    dly = C.createDelay(1.2); dly.delayTime.value = .28; dlySend = G(1); dlyFb = G(.3); var dlyF = F('lowpass', 3200, .5), dlyOut = G(.45), dP = PN(.35);
    dlySend.connect(dly); dly.connect(dlyF); dlyF.connect(dlyFb); dlyFb.connect(dly); link(dlyF, dP, dlyOut); dlyOut.connect(musBus);
    hatF = F('highpass', 7200, .7); hatF.connect(drumBus);
    clapF = F('bandpass', 1500, .7); var clapG = G(1), clapR = G(.35); clapF.connect(clapG); clapG.connect(drumBus); clapF.connect(clapR); clapR.connect(rvbSend);
    crashF = F('highpass', 4200, .5); crashF.connect(drumBus); var crR = G(.25); crashF.connect(crR); crR.connect(rvbSend);
    /* 旋律聲部 */
    V.lead = mono(['sawtooth', 'sawtooth', 'sawtooth', 'sawtooth', 'sawtooth'], [-21, -8, 0, 8, 21], null, 'lowpass', 5200, .7, musBus, [-.55, -.25, 0, .25, .55]);
    var vib = O('sine', 5.6), vibG = G(9); vib.connect(vibG); for (i = 0; i < 5; i++) vibG.connect(V.lead.o[i].detune);
    var ls = G(.32), lr = G(.3); V.lead.g.connect(ls); ls.connect(dlySend); V.lead.g.connect(lr); lr.connect(rvbSend);
    V.lead2 = mono(['sawtooth', 'square'], [-7, 7], null, 'lowpass', 2600, .7, musBus);
    var l2r = G(.25); V.lead2.g.connect(l2r); l2r.connect(rvbSend);
    V.arp = mono(['square', 'sawtooth'], [0, 7], null, 'lowpass', 3000, 1, musBus, [-.3, .3]);
    var as = G(.6); V.arp.g.connect(as); as.connect(dlySend);
    V.bass = mono(['sawtooth', 'sawtooth', 'square'], [-6, 6, 0], [1, 1, .5], 'lowpass', 700, 4, pump);
    V.sub = mono(['triangle', 'sine'], [0, 0], [1, .5], 'lowpass', 260, .7, pump);   // v15：〈北投・夜行〉sub bass（三角波＋低八度正弦；手機小喇叭聽得到三角波的泛音）
    /* 和弦：pad 與 brass 各三個聲部、每聲部兩個去諧鋸齒波 */
    function chordSyn(fq, q, gv, rv, dets) { var f = F('lowpass', fq, q), g = G(gv), vs = [];
      for (var k = 0; k < 3; k++) { var a = O('sawtooth', 220, dets[0]), b = O('sawtooth', 220, dets[1]); link(a, PN(-.4), f); link(b, PN(.4), f); vs.push([a, b]); }
      f.connect(g); g.connect(pump); var r = G(rv); g.connect(r); r.connect(rvbSend); return { v: vs, f: f, g: g }; }
    V.pad = chordSyn(2400, .5, 0, .5, [-12, 12]);
    V.brass = chordSyn(1200, 2, 0, .25, [-7, 7]);
    /* ---- 甩尾音效（常駐） ---- */
    /* v8：甩尾＝真實輪胎錄音循環（兩個不同起點／速率的播放器疊加，較厚、不易聽出循環） */
    SQ.buf = pcmBuf(SKID_B64, SKID_SR);
    function loopP(off, rate, dest) { var s = C.createBufferSource(); s.buffer = SQ.buf; s.loop = true; s.playbackRate.value = rate; s.connect(dest); s.start(0, off); return s; }
    SQ.tone = F('highshelf', 3500); SQ.tone.gain.value = -3;   // 稍微收一點 3.5 kHz 以上的刺
    var mA = G(.62), mB = G(.48); SQ.pA = loopP(0, .9, mA); SQ.pB = loopP(1.31, .86, mB); mA.connect(SQ.tone); mB.connect(SQ.tone);
    SQ.g = G(0); SQ.tone.connect(SQ.g); SQ.pan = PN(0);
    /* 甩尾聲走獨立限幅器、接在總壓縮器之後（否則總壓縮器會把它壓扁、蓋不過音樂）；音量仍跟「音效音量」設定 */
    SQ.lim = C.createDynamicsCompressor(); SQ.lim.threshold.value = -10; SQ.lim.knee.value = 4; SQ.lim.ratio.value = 12; SQ.lim.attack.value = .001; SQ.lim.release.value = .15;
    SQ.vol = G(lvl(sfxVolLv, SFXV, 'mid') * SKID_MK); link(SQ.g, SQ.pan, SQ.lim); SQ.lim.connect(SQ.vol); SQ.vol.connect(outG);
    SQ.hG = G(0); SQ.pH = loopP(.7, .8, SQ.hG); var hLp = F('lowpass', 3000, .5); SQ.hG.connect(hLp); hLp.connect(SQ.lim);   // 輕過彎的低速摩擦嘶聲（也走甩尾限幅器）
    /* 很小聲的低頻「橡膠」層補厚度（錄音本身 800 Hz 以下幾乎沒有能量） */
    var ns = C.createBufferSource(); ns.buffer = noiseBuf; ns.loop = true; ns.start();
    SQ.scrubF = F('bandpass', 380, .9); var scLp = F('lowpass', 900, .5), scAM = G(.65); SQ.scrubG = G(0);
    ns.connect(SQ.scrubF); SQ.scrubF.connect(scLp); scLp.connect(scAM); scAM.connect(SQ.scrubG); SQ.scrubG.connect(SQ.g);
    var gr = C.createBufferSource(); gr.buffer = noiseBuf; gr.loop = true; gr.playbackRate.value = .05; gr.start(0, 1.1);
    var grF = F('lowpass', 45, .5), grG = G(4); gr.connect(grF); grF.connect(grG); grG.connect(scAM.gain);
    var ns2 = C.createBufferSource(); ns2.buffer = noiseBuf; ns2.loop = true; ns2.playbackRate.value = .93; ns2.start(0, .7);
    var sh = F('bandpass', 1800, .8), sb = F('lowpass', 2800, .6); SQ.scG = G(0); ns2.connect(sh); sh.connect(sb); sb.connect(SQ.scG); SQ.scG.connect(sfxBus);   // 撞牆刮擦：1.5–2.5 kHz 帶通（舊版 4.2 kHz 峰太刺）
    SQ.corner = false; SQ.lastChirp = -9; SQ.lastG = 0;
    /* v11a：對手甩尾胎嘯＝同一段真實錄音，另一組播放器＋左右聲道；走甩尾限幅器 */
    SQ.rG = G(0); SQ.rPan = PN(0); var rLp = F('lowpass', 2600, .5); SQ.rP = loopP(2.1, .9, SQ.rG); link(SQ.rG, SQ.rPan, rLp); rLp.connect(SQ.lim);
  }
  function rivalSkid(g, pan, rate) { if (!C || !SQ.rG) return; var t = now();
    SQ.rG.gain.setTargetAtTime(g * .55, t, g > 0 ? .06 : .12); if (SQ.rPan) SQ.rPan.pan.setTargetAtTime(pan || 0, t, .1); SQ.rP.playbackRate.setTargetAtTime(rate || .9, t, .1); }

  /* ---------- 鼓組（一次性，共用濾波器，每擊只建 2 個節點） ---------- */
  function kick(t, v) { var o = C.createOscillator(), g = C.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(165, t); o.frequency.exponentialRampToValueAtTime(46, t + .09);
    g.gain.setValueAtTime(v, t); g.gain.setValueAtTime(v, t + .03); g.gain.exponentialRampToValueAtTime(.001, t + .3);
    o.connect(g); g.connect(drumBus); o.start(t); o.stop(t + .32); }
  function kickN(t, v) {   // v15：夜行專用重底鼓（主體下掃到 42 Hz，拖尾較長，另疊一層 55 Hz 低頻）
    var o = C.createOscillator(), g = C.createGain(), o2 = C.createOscillator(), g2 = C.createGain(); o.type = 'sine'; o2.type = 'sine';
    o.frequency.setValueAtTime(185, t); o.frequency.exponentialRampToValueAtTime(44, t + .11);
    g.gain.setValueAtTime(v, t); g.gain.setValueAtTime(v, t + .05); g.gain.exponentialRampToValueAtTime(.001, t + .38);
    o2.frequency.setValueAtTime(70, t); o2.frequency.exponentialRampToValueAtTime(42, t + .2);
    g2.gain.setValueAtTime(v * .7, t); g2.gain.exponentialRampToValueAtTime(.001, t + .42);
    o.connect(g); g.connect(drumBus); o2.connect(g2); g2.connect(drumBus); o.start(t); o.stop(t + .4); o2.start(t); o2.stop(t + .44); }
  function clap(t, v) { var s = nsrc(t, .2), g = C.createGain(), a = g.gain;   // gated-reverb 感：三連拍手→平台→硬切
    a.setValueAtTime(0, t); a.linearRampToValueAtTime(v, t + .002); a.linearRampToValueAtTime(v * .3, t + .01);
    a.linearRampToValueAtTime(v, t + .013); a.linearRampToValueAtTime(v * .3, t + .022); a.linearRampToValueAtTime(v, t + .025);
    a.exponentialRampToValueAtTime(v * .38, t + .13); a.linearRampToValueAtTime(0, t + .15);
    s.connect(g); g.connect(clapF);
    var o = C.createOscillator(), og = C.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(210, t); o.frequency.exponentialRampToValueAtTime(150, t + .07);
    og.gain.setValueAtTime(v * .55, t); og.gain.exponentialRampToValueAtTime(.001, t + .09); o.connect(og); og.connect(drumBus); o.start(t); o.stop(t + .1); }
  function hat(t, v, d) { var s = nsrc(t, d), g = C.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(g); g.connect(hatF); }
  function tom(t, f, v) { var o = C.createOscillator(), g = C.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .55, t + .2);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .24); o.connect(g); g.connect(drumBus); o.start(t); o.stop(t + .26); }
  function koto(t, n, v) {   // v17：箏撥弦（三角波＋鋸齒波、起音略高再落下、濾波器快速收暗、約 1 秒衰減）
    var f = mf(n), a = C.createOscillator(), b = C.createOscillator(), bg = G(.32), lp = F('lowpass', f * 9, 2.2), g = C.createGain(), rs = G(.4), pn = PN(((n % 7) - 3) * .08);
    a.type = 'triangle'; b.type = 'sawtooth';
    [a, b].forEach(function (o) { o.frequency.setValueAtTime(f * 1.012, t); o.frequency.exponentialRampToValueAtTime(f, t + .035); });
    lp.frequency.setValueAtTime(f * 9, t); lp.frequency.exponentialRampToValueAtTime(f * 1.6, t + .45);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .003); g.gain.exponentialRampToValueAtTime(v * .35, t + .12); g.gain.exponentialRampToValueAtTime(.0008, t + 1.15);
    a.connect(lp); b.connect(bg); bg.connect(lp); lp.connect(g); link(g, pn, musBus); g.connect(rs); rs.connect(rvbSend);
    a.start(t); b.start(t); a.stop(t + 1.2); b.stop(t + 1.2);
  }
  function taiko(t, v) {   // v17：太鼓（低頻下掃＋皮面雜訊，較長的鼓腔餘韻）
    var o = C.createOscillator(), g = C.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(52, t + .22);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .7); o.connect(g); g.connect(drumBus); o.start(t); o.stop(t + .75);
    var s = nsrc(t, .12), f = F('bandpass', 260, 1.2), h = C.createGain(); h.gain.setValueAtTime(v * .9, t); h.gain.exponentialRampToValueAtTime(.001, t + .12);
    s.connect(f); f.connect(h); h.connect(drumBus); var r = G(.3); h.connect(r); r.connect(rvbSend);
  }
  function crash(t, v) { var s = nsrc(t, 1.8), g = C.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + 1.8); s.connect(g); g.connect(crashF); }
  function riser(t, d, v) { var s = nsrc(t, d), f = F('bandpass', 300, 2.5), g = C.createGain();
    f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(7000, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + d * .95); g.gain.linearRampToValueAtTime(0, t + d);
    s.connect(f); f.connect(g); g.connect(drumBus); var r = G(.6); g.connect(r); r.connect(rvbSend); }
  function mist(t, d, v) {   // 霧聲：循環雜訊過帶通，緩緩漲落（只給霧區段）
    var s = C.createBufferSource(), f = F('bandpass', 500, .9), g = C.createGain(), r = G(.8);
    s.buffer = noiseBuf; s.loop = true; s.start(t, Math.random() * 1.2); s.stop(t + d + .05);
    f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(1400, t + d * .6); f.frequency.linearRampToValueAtTime(700, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + d * .55); g.gain.linearRampToValueAtTime(.0001, t + d);
    s.connect(f); f.connect(g); g.connect(musBus); g.connect(r); r.connect(rvbSend); }
  function pumpAt(t, depth) { var p = pump.gain; p.setTargetAtTime(depth, t, .004); p.setTargetAtTime(1, t + .03, .065); }

  /* ---------- 常駐聲部的音符 ---------- */
  function vNote(vo, midi, t, dur, pk, att, dec, sus, rel, glide) {
    var hz = mf(midi);
    for (var i = 0; i < vo.o.length; i++) { var h = hz * (vo.m[i] || 1);
      if (glide) vo.o[i].frequency.setTargetAtTime(h, t, glide); else vo.o[i].frequency.setValueAtTime(h, t); }
    var g = vo.g.gain; g.setTargetAtTime(pk, t, att); g.setTargetAtTime(pk * sus, t + att * 4, dec); g.setTargetAtTime(0, t + dur, rel);
  }
  function chordSet(cs, notes, t, glide) { for (var k = 0; k < 3; k++) { var h = mf(notes[k]);
    for (var j = 0; j < 2; j++) { if (glide) cs.v[k][j].frequency.setTargetAtTime(h, t, glide); else cs.v[k][j].frequency.setValueAtTime(h, t); } } }
  function voice(ch, key, lo) {   // 把和弦音放進 [lo, lo+12)
    var out = [];
    for (var i = 0; i < 3; i++) { var n = key + ch.r + ch.t[i]; while (n < lo) n += 12; while (n >= lo + 12) n -= 12; out.push(n); }
    return out.sort(function (a, b) { return a - b; });
  }

  /* ---------- 編曲／排程 ---------- */
  var TR = null, pos = null, pendL = 2, prog = 0, ZLOOK = 60;   // prog＝玩家里程（m）；ZLOOK＝切段時往前看的距離
  var ARP = [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 2, 3, 4, 5, 4, 3];
  function parts(S, L) {
    var p = {};
    if (TR.title) { var s = S.p || ''; 'kcohbgprald'.split('').forEach(function (c) { p[c] = s.indexOf(c) >= 0; }); p.x = false; p.m = false; return p; }
    if (TR.zones) {   // v12b-3：依里程分段的曲子（霧區／出霧／海景），各段的樂器組合
      var Z = pos.z, hot = !!pos.hot || pos.sec === 'F', Lz = (Z === 2 || pos.sec === 'F') ? Math.max(L, 3) : L;
      if (TR.night) {   // v15：〈北投・夜行〉專屬編排：e＝0 前段（低音先出、鼓收斂）／1 中段（鼓組全上）／2 最後段（全開、bass 最重）
        var e = Z === 2 || pos.sec === 'F' ? 2 : (Z === 1 || hot ? 1 : 0), Ln = e === 2 ? Math.max(L, 3) : L; pos.e = e;
        p.k = true; p.o = true; p.m = L <= 1; p.b = true; p.p = true;
        p.c = e >= 1 ? Ln >= 2 : Ln >= 3; p.h = e >= 1 && Ln >= 2; p.g = e >= 1 && Ln >= 3;
        p.r = e >= 1 ? Ln >= 2 : Ln >= 3; p.a = Ln >= 2; p.l = (e >= 1 ? Ln >= 2 : Ln >= 3) && !!S.ml; p.d = e === 2; p.x = e === 2;
        return p;
      }
      p.k = true; p.o = true; p.m = L <= 1; p.c = Z > 0 || hot; p.h = Z === 0 ? hot : Lz >= 2; p.g = Z === 0 ? hot : Lz >= 3;
      p.b = Lz >= 2; p.p = true; p.r = Lz >= 2; p.a = Z === 0 ? true : Lz >= 2; p.l = Lz >= 3 && !!S.ml;
      p.d = Z === 2 || hot; p.x = Z === 2 || hot;
      return p;
    }
    if (pos.sec === 'F') L = 4;
    p.k = true; p.c = true; p.o = true; p.h = L >= 3; p.b = L >= 2; p.g = L >= 3; p.p = true; p.m = L <= 1;
    p.r = L >= 2; p.a = L >= 3 || (pos.sec === 'D' && L >= 2); p.l = L >= 3 && !!S.ml; p.d = pos.l4 && pos.sec === 'C';
    p.x = !!(TR.fierce && pos.l4);   // 第三關最終衝刺：16 分音符 hi-hat
    return p;
  }
  function zoneAt(m) { var z = TR.zones, k = 0; for (var i = 1; i < z.length; i++) if (m >= z[i]) k = i; return k; }
  function enterZone(z) { pos.z = z; pos.fi = 0; pos.sec = TR.zf[z][0]; pos.bar = 0; }
  function advanceZ(L) {   // 依里程選段落：只在小節邊界換段（pos.nz 由上一小節的樂句尾決定）
    var S = TR.sec;
    pos.hot = L >= 4;
    if (pos.sec === null) { pos.l4 = false; pos.nz = null; if (prog < 80) { pos.z = 0; pos.sec = 'in'; pos.bar = 0; pos.fi = 0; } else enterZone(zoneAt(prog)); return; }
    if (L <= 1 && pos.sec === 'in') { pos.bar = (pos.bar + 1) % S['in'].bars; return; }
    if (pos.sec === 'F') { pos.sec = 'C'; pos.fi = 0; pos.bar = 0; pos.l4 = true; return; }   // 過門後升調進最後衝刺
    if (L < 4) { if (pos.l4 && TR.l4c && pos.z !== 2 && pos.sec === 'C' && TR.zf[pos.z].indexOf('C') < 0) { pos.l4 = false; enterZone(pos.z); return; } pos.l4 = false; }   // v17c l4c：L4 結束 → 回到本區段落（本區沒有 C 才回）
    if (pos.nz !== null) { var z = pos.nz; pos.nz = null; enterZone(z); if (z !== 2 && !(TR.l4c && L >= 4)) pos.l4 = false; }
    else {
      pos.bar++;
      if (pos.sec === 'in') { if (pos.bar >= S['in'].bars) enterZone(zoneAt(prog)); }
      else if (pos.bar >= S[pos.sec].bars && TR.l4c && pos.l4 && pos.sec === 'C') pos.bar = 0;   // v17c：l4c 曲子 L4 期間 C 一直循環
      else if (pos.bar >= S[pos.sec].bars) { var f = TR.zf[pos.z]; pos.fi++; if (pos.fi >= f.length) pos.fi = TR.zl[pos.z]; pos.sec = f[pos.fi]; pos.bar = 0; }
    }
    if ((pos.z === 2 || TR.l4c) && L >= 4 && !pos.l4 && pos.sec !== 'in') { pos.sec = 'F'; pos.bar = 0; }   // 海景段遇 L4：先插一小節過門再升調（v17c：l4c 曲子任何區段都可以）
  }
  function advance(L) {
    if (TR.zones) return advanceZ(L);
    var S = TR.sec, fm = TR.form;
    if (pos.sec === null) { pos.sec = fm[0]; pos.fi = 0; pos.bar = 0; return; }
    if (!TR.title) {
      if (L >= 4) {
        if (pos.l4) { pos.bar = (pos.bar + 1) % S.C.bars; return; }
        if (pos.fill) { pos.l4 = true; pos.sec = 'C'; pos.fi = fm.indexOf('C'); pos.bar = 0; return; }
        pos.sec = 'F'; pos.bar = 0; return;   // 先插一小節過門＋上升音效，再轉調進副歌
      }
      if (pos.l4) { pos.l4 = false; pos.sec = 'D'; pos.fi = fm.indexOf('D'); pos.bar = 0; return; }
      if (pos.sec === 'F') { pos.sec = 'C'; pos.fi = fm.indexOf('C'); pos.bar = 0; return; }
      if (L <= 1 && pos.sec === 'in') { pos.bar = (pos.bar + 1) % S['in'].bars; return; }
    }
    pos.bar++;
    if (pos.bar >= S[pos.sec].bars) { pos.fi++; if (pos.fi >= fm.length) pos.fi = TR.loop; pos.sec = fm[pos.fi]; pos.bar = 0; }
  }
  function barStart(t) {
    var L = pendL; pos.L = L;
    advance(L);
    if (TR.zones) {   // 出霧後逐步加速（速度比例跟里程走；每小節只動一點點）
      var zr = clamp((prog - TR.zones[1]) / ((TR.zr2 || TR.zones[2]) - TR.zones[1]), 0, 1);
      pos.sp = 60 / TR.bpm / 4 / (1 + TR.tr * zr); dly.delayTime.setTargetAtTime(pos.sp * 3, t, .3);
    }
    var S = TR.sec[pos.sec], bd = pos.sp * 16;
    pos.tp = (pos.l4 || pos.sec === 'F') ? TR.kc : 0;
    pos.fill = pos.sec === 'F' || (!!S.fill && pos.bar === S.bars - 1 && !(pos.sec === 'in' && L <= 1 && !TR.title));
    if (TR.zones) {
      pos.lt = pos.z === 0 && !pos.hot && !TR.night;
      if (pos.sec !== 'in' && pos.sec !== 'F' && pos.bar % 4 === 3) { var tz = zoneAt(prog + ZLOOK); if (tz !== pos.z) { pos.nz = tz; pos.fill = true; } }
      V.lead.f.frequency.setTargetAtTime(S.lc || 5200, t, .12);
      if (S.mist && pos.bar % 4 === 0) mist(t, bd * 4, .05);
    }
    pos.p = parts(S, L);
    var ch = S.chP[pos.bar % S.chP.length], key = TR.key + pos.tp + (S.ko || 0); pos.ch = ch; pos.key = key;
    var p = pos.p, pg = V.pad.g.gain, pf = V.pad.f.frequency;
    chordSet(V.pad, voice(ch, key, 55), t, .015);
    if (p.p) { pg.setTargetAtTime(p.m ? .2 : (TR.title && pos.sec === 'D' ? .14 : (S.pd || .06)), t, .05); pf.setTargetAtTime(p.m ? 420 : (S.pf || 2400), t, .08); }
    else pg.setTargetAtTime(0, t, .05);
    if (!p.l) V.lead.g.gain.setTargetAtTime(0, t, .04);
    if (!p.d) V.lead2.g.gain.setTargetAtTime(0, t, .04);
    if (!p.a) V.arp.g.gain.setTargetAtTime(0, t, .03);
    if (!p.b) { V.bass.g.gain.setTargetAtTime(0, t, .03); V.sub.g.gain.setTargetAtTime(0, t, .03); }
    // 鈸：段落開頭、L4 每 8 小節
    if ((pos.bar === 0 && S.crash && (TR.title || pos.L >= 2)) || (pos.l4 && pos.bar % 8 === 0)) crash(t, pos.l4 ? .32 : .26);
    if (pos.fill) riser(t, bd, pos.sec === 'F' ? .3 : .2);
    if (S.sweep && pos.bar === 0) { musFilt.frequency.cancelScheduledValues(t); musFilt.frequency.setValueAtTime(260, t); musFilt.frequency.exponentialRampToValueAtTime(18000, t + bd * S.bars - .03); }
    else if (pos.bar === 0) musFilt.frequency.setTargetAtTime(20000, t, .05);
  }
  function holdLen(ml, i) { var n = 1; while (i + n < ml.length && ml[i + n] === 'h') n++; return n; }
  function doStep() {
    var t = pos.t, s = pos.step, sp = pos.sp;
    if (s === 0) { barStart(t); sp = pos.sp; }
    var S = TR.sec[pos.sec], p = pos.p, ch = pos.ch, key = pos.key, fz = pos.fill && s >= 8, i;
    /* 鼓 */
    var lt = pos.lt;   // 霧區輕鼓：L3 以下只在每兩拍踩一下
    var NT = !!TR.night, ne = NT ? pos.e : 0;
    if (NT) { if (p.k && s % 4 === 0) { kickN(t, [.62, .88, 1][ne] + (pos.hot ? .06 : 0)); pumpAt(t, p.m ? .6 : [.5, .34, .24][ne]); } }
    else if (p.k && (lt ? (pos.L >= 3 ? s % 4 === 0 : s % 8 === 0) : s % 4 === 0)) { kick(t, lt ? .55 : .8); pumpAt(t, p.m ? .6 : (lt ? .6 : .28)); }
    if (p.c && (s === 4 || s === 12) && !fz) clap(t, .6);
    if (p.o && s % 4 === 2 && !fz) hat(t, (lt || (NT && ne === 0)) ? .16 : .3, .1);
    if (p.h && !fz && (p.x ? s % 4 !== 2 : s % 2 === 1)) hat(t, .11, .03);
    if (fz) {   // 過門：tom 由高到低 → 小鼓滾奏漸強（和風曲：太鼓連打）
      if (TR.jp) { if (s % 2 === 0 || s >= 12) taiko(t, .45 + .05 * (s - 8)); }
      else if (s < 12) tom(t, [230, 230, 170, 170][s - 8], .55); else clap(t, .3 + .1 * (s - 12));
    }
    if (TR.jp && S.taiko && !fz && (s === 0 || s === 6 || s === 8 || (pos.bar % 2 === 1 && s === 14))) taiko(t, s === 0 ? .6 : .42);
    /* 貝斯：八度跳躍、八分音符；L3 起加 16 分音符「馬蹄」 */
    if (p.b && NT) {   // v15：夜行 bass（r 根音＋sub、o 高八度），型見 NBP
      var nlo = key + ch.r; while (nlo < 33) nlo += 12; while (nlo >= 45) nlo -= 12;
      var nc = NBP[ne].charAt(s), bf2 = V.bass.f.frequency;
      if (nc === 'r') {
        vNote(V.bass, nlo, t, sp * (ne === 2 ? 1.5 : 2.2), [.2, .25, .3][ne], .003, .09, .6, .02);
        vNote(V.sub, nlo, t, sp * 3.6, [.3, .4, .55][ne], .004, .16, .85, .03);
        bf2.setTargetAtTime([1300, 1800, 2400][ne], t, .004); bf2.setTargetAtTime([380, 440, 520][ne], t + .012, .07);
      } else if (nc === 'o') {
        vNote(V.bass, nlo + 12, t, sp * (ne === 0 ? 1.4 : .8), [.17, .2, .22][ne], .003, .06, .5, .02);
        bf2.setTargetAtTime([1500, 2000, 2600][ne], t, .004); bf2.setTargetAtTime(480, t + .012, .06);
      }
    }
    if (p.b && !NT) { var lo = key + ch.r; while (lo < 36) lo += 12; while (lo >= 48) lo -= 12;
      var m = S.bl ? -1 : s % 4;   // bl＝長音低音（霧區）
      if (S.bl && s % 8 === 0) vNote(V.bass, lo, t, sp * 7.5, .17, .02, .3, .85, .06);
      if (m === 0) vNote(V.bass, lo, t, sp * 1.6, .22, .003, .08, .55, .02);
      else if (m === 2) vNote(V.bass, lo + 12, t, sp * (p.g ? .85 : 1.6), .22, .003, .08, .55, .02);
      else if (m === 3 && p.g) vNote(V.bass, lo + 12, t, sp * .85, .2, .003, .06, .5, .02);
      if (m === 0 || m === 2 || (m === 3 && p.g)) { var bf = V.bass.f.frequency; bf.setTargetAtTime(1600, t, .004); bf.setTargetAtTime(520, t + .012, .06); }
    }
    /* 合成銅管和弦 stab */
    if (p.r && S.stab && S.stab.indexOf(s) >= 0) {
      var long = S.stab.length === 1 || (pos.sec === 'D' && S.stab.length <= 2);
      var bn = voice(ch, key, 60); if (pos.l4 || TR.fierce) bn[0] -= 12;
      chordSet(V.brass, bn, t);
      var bg = V.brass.g.gain, bfq = V.brass.f.frequency, dur = long ? sp * 12 : sp * 1.4;
      bg.setTargetAtTime(.24, t, .003); bg.setTargetAtTime(.15, t + .02, .08); bg.setTargetAtTime(0, t + dur, .03);
      bfq.setTargetAtTime(4200, t, .003); bfq.setTargetAtTime(long ? 1400 : 900, t + .012, long ? .4 : .07);
    }
    /* 琶音 */
    if (p.a && TR.jp && S.kp) {   // v17：箏（五聲音階位置 kp；在 [62,74) 起算兩個八度）
      var pm = PENT[S.mode || TR.mode], kb = key; while (kb < 62) kb += 12; while (kb >= 74) kb -= 12;
      var ki = S.kp[s]; if (ki >= 0) koto(t, kb + pm[ki % 5] + 12 * Math.floor(ki / 5), (S.kg || .15) * (pos.z === 0 ? 1.1 : 1));
    }
    else if (p.a) { var tn = voice(ch, key, 64), ex = [tn[0], tn[1], tn[2], tn[0] + 12, tn[1] + 12, tn[2] + 12];
      var ai = S.ap ? S.ap[s] : ARP[s]; if (ai >= 0) vNote(V.arp, ex[ai], t, sp * (S.ad || .7), S.ag || .11, .002, .05, .5, .015); }
    /* 主旋律（supersaw）與 L4 低八度加厚 */
    if (p.l && S.ml) { var ml = S.ml, idx = (pos.bar * 16 + s) % ml.length, tok = ml[idx];
      if (typeof tok === 'number') { var hl = holdLen(ml, idx), d = sp * hl - .012, n = key + tok;
        vNote(V.lead, n, t, d, .17 * (S.lv || 1), .004, .25, .75, .04, .008);
        if (p.d) vNote(V.lead2, n - 12, t, d, .1, .006, .3, .7, .05, .01); }
    }
    pos.step = (s + 1) % 16; pos.t += sp;
  }
  function silence(t) {
    [V.lead, V.lead2, V.arp, V.bass, V.sub, V.pad, V.brass].forEach(function (v) { v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, .04); });
    pump.gain.cancelScheduledValues(t); pump.gain.setTargetAtTime(1, t, .05);
    musFilt.frequency.cancelScheduledValues(t); musFilt.frequency.setValueAtTime(20000, t);
    V.lead.f.frequency.cancelScheduledValues(t); V.lead.f.frequency.setValueAtTime(5200, t);
  }
  function playTrack(id) {
    if (!C) { TR = null; return; }
    var t = now() + .03; silence(t);
    if (id === null || id === undefined || !TRK[id]) { TR = null; return; }
    TR = TRK[id]; TR.id = id;
    pos = { sec: null, bar: 0, fi: 0, step: 0, t: t + .02, sp: 60 / TR.bpm / 4, l4: false, fill: false, tp: 0, L: pendL, z: 0, nz: null, hot: false, lt: false };
    dly.delayTime.setValueAtTime(pos.sp * 3, t);
  }
  function schedule(until) {
    if (!TR || !pos || held) return;   // v14.2：讀取畫面期間 held＝true，不排新音符
    var n = now(); if (pos.t < n - .05) {   // 落後（分頁在背景、計時器被節流）：跳過錯過的格子到下一小節線，再對時
      while (pos.step !== 0 && pos.t < n) { pos.step = (pos.step + 1) % 16; pos.t += pos.sp; }
      if (pos.t < n) pos.t = n + .05; }
    while (pos.t < until) doStep();
  }
  function start() {   // 即時模式（遊戲）：每 25ms 往前排 0.15 秒
    if (timer || manualT !== null) return;
    timer = setInterval(function () { if (C && C.state === 'running') schedule(C.currentTime + .15); }, 25);
  }

  /* ---------- 甩尾、輪胎、加速 ---------- */
  function update(dt, s) {
    if (!C) return;
    var t = now(), v = s.v || 0, sf = clamp((v - 6) / 28, 0, 1), da = s.da || 0, g = 0, r = .9, pan = 0, duck = 1, sc = 0, hs = 0;
    var corner = !!s.cornering && v > 15 && !s.drift;
    if (s.drift) { r = .9 + .12 * da + .08 * sf; g = (1.5 + 2.5 * da) * (.4 + .6 * sf); sc = .2 + .2 * da; pan = -(s.dir || 0) * (.25 + .55 * da); duck = .7; }
    else if (corner) { r = .8 + .06 * sf; hs = .06 + .05 * sf; }
    if (corner && !SQ.corner && t - SQ.lastChirp > .7) { chirp(t, sf); SQ.lastChirp = t; }
    SQ.corner = corner;
    r *= 1 + (Math.random() - .5) * .04;   // 每幀小幅隨機抖動（滑移不穩定）
    SQ.pA.playbackRate.setTargetAtTime(r, t, .05); SQ.pB.playbackRate.setTargetAtTime(r * .955, t, .05); SQ.pH.playbackRate.setTargetAtTime(r * .97, t, .08);
    SQ.hG.gain.setTargetAtTime(hs, t, .08);
    SQ.scrubG.gain.setTargetAtTime(sc, t, .06); SQ.scrubF.frequency.setTargetAtTime(280 + 160 * sf + 60 * da, t, .1);
    SQ.g.gain.setTargetAtTime(g, t, g > SQ.lastG ? .05 : .09); SQ.lastG = g;
    if (SQ.pan) SQ.pan.pan.setTargetAtTime(pan, t, .2);
    musDuck.gain.setTargetAtTime(duck, t, .18);
    SQ.scG.gain.setTargetAtTime(s.scrape ? .22 * (.6 + .8 * Math.random()) * (.4 + .6 * sf) : 0, t, .04);
  }
  function chirp(t, sf) {   // 一般過彎的短促輪胎聲
    var s = C.createBufferSource(), g = C.createGain(), r = 1.05 + .05 * sf; s.buffer = SQ.buf;   // 同一段真實錄音，短包絡
    s.playbackRate.setValueAtTime(r, t); s.playbackRate.linearRampToValueAtTime(r * .9, t + .28);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.45, t + .025); g.gain.exponentialRampToValueAtTime(.001, t + .3);
    s.connect(g); g.connect(SQ.lim); s.start(t, Math.random() * 2, .34);
  }
  function boost(charge) {   // 放開甩尾且 charge>.45：噴射 whoosh＋排氣回火
    if (!C) return; var t = now() + .01, c = charge || 1;
    var s = nsrc(t, 1.4), bf = F('bandpass', 500, 1.2), g = C.createGain();
    bf.frequency.setValueAtTime(450, t); bf.frequency.exponentialRampToValueAtTime(3600, t + .4); bf.frequency.exponentialRampToValueAtTime(1100, t + 1.3);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.55, t + .12); g.gain.exponentialRampToValueAtTime(.001, t + 1.35);
    s.connect(bf); bf.connect(g); g.connect(sfxBus);
    var o = C.createOscillator(), og = C.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(85, t); o.frequency.exponentialRampToValueAtTime(38, t + .35);
    og.gain.setValueAtTime(.5, t); og.gain.exponentialRampToValueAtTime(.001, t + .4); o.connect(og); og.connect(sfxBus); o.start(t); o.stop(t + .42);
    var n = 1 + Math.floor(clamp((c - .45) / 1.6, 0, 1) * 3.99), tt = t + .06;
    for (var i = 0; i < n; i++) { pop(tt, .55 + Math.random() * .2); tt += .07 + Math.random() * .06; }
  }
  function pop(t, v) {
    var s = nsrc(t, .07), lf = F('lowpass', 1500 + Math.random() * 800, 1), g = C.createGain(), p = PN((Math.random() - .5) * .5);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .07); s.connect(lf); lf.connect(g); link(g, p, sfxBus);
    var o = C.createOscillator(), og = C.createGain(); o.type = 'square'; o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(45, t + .05);
    og.gain.setValueAtTime(v * .45, t); og.gain.exponentialRampToValueAtTime(.001, t + .06); o.connect(og); og.connect(sfxBus); o.start(t); o.stop(t + .08);
  }

  /* ---------- 勝利／落敗短曲 ---------- */
  function ssNote(midi, t, dur, vol, cut, bend) {   // 一次性 supersaw（3 聲部）
    var f = F('lowpass', cut || 4000, .8), g = C.createGain(), hz = mf(midi), os = [];
    [-14, 0, 14].forEach(function (d) { var o = C.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(hz, t); o.detune.value = d;
      if (bend) o.frequency.exponentialRampToValueAtTime(hz * bend, t + dur); o.connect(f); o.start(t); o.stop(t + dur + .3); os.push(o); });
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01); g.gain.linearRampToValueAtTime(vol * .8, t + Math.max(.02, dur - .05)); g.gain.exponentialRampToValueAtTime(.001, t + dur + .25);
    f.connect(g); g.connect(musBus); var r = G(.35); g.connect(r); r.connect(rvbSend);
  }
  function jingle(kind) {
    if (!C) return; playTrack(null); musDuck.gain.setTargetAtTime(1, now(), .05);
    var t = now() + .08, sp = 60 / 160 / 4, i;
    pump.gain.setTargetAtTime(1, t, .02);
    if (kind === 'win') {   // D 大調號角：滾奏 → I-IV-V 跳音 → 長 I
      for (i = 0; i < 8; i++) clap(t + i * sp, .2 + i * .06);
      var t1 = t + 8 * sp; crash(t1, .35); kick(t1, .95);
      [[62, 66, 69], [67, 71, 74], [69, 73, 76]].forEach(function (c, k) { var tk = t1 + k * 3 * sp; c.forEach(function (n) { ssNote(n, tk, sp * 1.6, .05, 2600); }); if (k) kick(tk, .7); });
      [74, 78, 81, 86, 79, 83, 81, 85].forEach(function (n, k) { ssNote(n, t1 + k * sp * 1.1, sp * 1.0, .07, 5000); });
      var t2 = t1 + 9 * sp; kick(t2, .95); crash(t2, .4);
      [62, 66, 69, 74].forEach(function (n) { ssNote(n, t2, 1.5, .045, 3000); }); ssNote(86, t2, 1.5, .08, 5500); ssNote(38, t2, 1.2, .12, 600);
      clap(t2, .5);
    } else {   // D 小調下行：bVI → V → i，尾音下滑
      [70, 69, 65, 64].forEach(function (n, k) { ssNote(n + 12, t + k * .38, .34, .065, 2600); });
      [[58, 62, 65], [57, 61, 64]].forEach(function (c, k) { c.forEach(function (n) { ssNote(n, t + k * .76, .72, .035, 1400); }); ssNote(c[0] - 24, t + k * .76, .7, .1, 500); });
      var t3 = t + 1.52; [50, 53, 57].forEach(function (n) { ssNote(n, t3, 1.4, .04, 1100, .94); }); ssNote(74, t3, 1.4, .07, 2200, .89); ssNote(38, t3, 1.3, .11, 400, .9);
      kick(t, .5); kick(t + .76, .5); kick(t3, .6);
    }
  }

  /* ---------- 音量 ---------- */
  function lvl(x, tbl, def) { if (typeof x === 'number') return x; return tbl.hasOwnProperty(x) ? tbl[x] : tbl[def]; }
  function setMusicVol(l) { musVolLv = l; if (musVolG) musVolG.gain.setTargetAtTime(lvl(l, MUSV, 'mid'), now(), .05); }
  /* v14.2：讀取畫面用。pauseMusic＝淡出後不再排新音符（schedule 看 held）；resumeMusic＝從目前段落的第 0 小節重新開始、淡入。
     淡入淡出用 musVolG 後面多接的一個增益 pauseG（延遲建立），不動 musVolG／musDuck，所以音量設定與甩尾壓低不受影響。 */
  var held = false, pauseG = null;
  function pauseMusic(fade) {
    if (!C || held) return; held = true;
    if (!pauseG) { pauseG = G(1); try { musVolG.disconnect(master); } catch (e) { } musVolG.connect(pauseG); pauseG.connect(master); }
    var t = now(); pauseG.gain.cancelScheduledValues(t); pauseG.gain.setValueAtTime(pauseG.gain.value, t); pauseG.gain.linearRampToValueAtTime(0, t + (fade || .3));
  }
  function resumeMusic(fade) {
    if (!C || !held) return; held = false; var t = now();
    if (TR && pos) { silence(t); pos.step = 0; pos.t = t + .08; pos.nz = null; pos.fill = false; if (pos.sec !== null) pos.bar = -1; }   // bar=-1：barStart 的 advance 會 +1 回到該段落第 0 小節
    if (pauseG) { pauseG.gain.cancelScheduledValues(t); pauseG.gain.setValueAtTime(0, t); pauseG.gain.linearRampToValueAtTime(1, t + (fade || 1) + .08); }
  }
  function setSfxVol(l) { sfxVolLv = l; if (sfxVolG) sfxVolG.gain.setTargetAtTime(lvl(l, SFXV, 'mid'), now(), .05); if (SQ.vol) SQ.vol.gain.setTargetAtTime(lvl(l, SFXV, 'mid') * SKID_MK, now(), .05); if (EQ.vol) EQ.vol.gain.setTargetAtTime(lvl(l, SFXV, 'mid') * ENG_MK, now(), .05); }
  /* v14.2：引擎聲獨立通道（跟甩尾聲一樣接在總壓縮器之後、自己的限幅器），不再跟音樂一起被總壓縮器壓小；音量仍跟「音效音量」設定 */
  var EQ = {}, ENG_MK = 1;
  function engIn() { if (!C) return null; if (EQ.bus) return EQ.bus;
    EQ.bus = G(1); EQ.lim = C.createDynamicsCompressor(); EQ.lim.threshold.value = -10; EQ.lim.knee.value = 6; EQ.lim.ratio.value = 10; EQ.lim.attack.value = .003; EQ.lim.release.value = .12;
    EQ.vol = G(lvl(sfxVolLv, SFXV, 'mid') * ENG_MK); EQ.bus.connect(EQ.lim); EQ.lim.connect(EQ.vol); EQ.vol.connect(outG); return EQ.bus; }

  /* 遊戲狀態 → 強度層（含遲滯，避免在邊界來回跳） */
  // 規則：倒數＝1；最後 300 m 一律 4；和對手差距 <20 m 也觸發 4，但每場合計最多 20 秒（開賽前 15 秒不算，
  // 因為起跑兩車只差 8 m），離開條件後再撐 6 秒（同樣計入 20 秒）；其餘時速 >100 或甩尾＝3，否則 2。
  var l4Hold = 0, gapUsed = 0, GAP_CAP = 20, GAP_GRACE = 15;
  function resetRace() { l4Hold = 0; gapUsed = 0; prog = 0; }
  function calcIntensity(o) {
    var dt = o.dt || 0;
    if (o.s != null) prog = o.s;   // 玩家里程（給依里程切段的曲子用）
    if (o.state === 'countdown') return 1;
    if (o.distLeft < 300) return 4;
    if (gapUsed < GAP_CAP) {
      if (Math.abs(o.gap) < 20 && (o.raceT == null || o.raceT >= GAP_GRACE)) l4Hold = 6; else l4Hold = Math.max(0, l4Hold - dt);
      if (l4Hold > 0) { gapUsed += dt; return 4; }
    }
    if (o.v > 27.8 || o.drift) return 3;
    return 2;
  }

  return {
    init: init, playTrack: playTrack, stop: function () { playTrack(null); }, schedule: schedule, start: start,
    setProgress: function (m) { prog = m; }, setIntensity: function (L) { pendL = clamp(L | 0, 1, 4); }, calcIntensity: calcIntensity, resetRace: resetRace,
    gapUsed: function () { return gapUsed; }, current: function () { return TR ? TR.id : null; }, ready: function () { return !!C; },
    update: update, rivalSkid: rivalSkid, boost: boost, jingle: jingle, setMusicVol: setMusicVol, setSfxVol: setSfxVol,
    pauseMusic: pauseMusic, resumeMusic: resumeMusic, musicHeld: function () { return held; },
    verify: verify, setTime: function (t) { manualT = t; }, sfxIn: function () { return sfxBus; }, engIn: engIn, engOut: function () { return EQ.vol; }, skidOut: function () { return SQ.vol; },
    barDur: function (id) { return 60 / TRK[id].bpm * 4; }, tracks: TRK,
    info: function () { return pos ? { sec: pos.sec, bar: pos.bar, step: pos.step, t: pos.t, L: pos.L, l4: pos.l4, tp: pos.tp, z: pos.z, hot: pos.hot, timer: !!timer } : null; }
  };
})();
if (typeof module !== 'undefined') module.exports = SND;

