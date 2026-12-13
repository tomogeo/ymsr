/* ---------- v14 引擎聲（08b-engine.js）----------
   來源：試聽頁 /engine（老師聽過）的可重用模組：EngineDSP（點火脈衝＋共振＋渦輪／洩壓／回火）、AudioWorklet（Blob URL）→ ScriptProcessor(2048) → Oscillator 備援、
   電動車真實加速錄音（assets/ev-pcm.js，顆粒式依車速掃描）＋馬達階次合成、油電 XR60、RD28 推進器、10 台車聲音設定、Driver 換檔邏輯。
   全部包在一個函式裡，只對外露出 ENG（不污染遊戲全域）。 */
var ENG = (function () {
function EngineDSP(sr, P) {
  var TWO = Math.PI * 2, seed = 987654321;
  function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function mk() { return [0, 0]; }
  function step(s, x, f, q) { s[0] += f * s[1]; var h = x - s[0] - q * s[1]; s[1] += f * h; }
  function fc(hz) { if (hz > sr / 6.5) hz = sr / 6.5; if (hz < 5) hz = 5; return 2 * Math.sin(Math.PI * hz / sr); }
  function kk(tau) { return 1 - Math.exp(-1 / (sr * tau)); }

  var n = P.cyl, cylAmp = P.cylAmp, cylOff = P.cylOff, T = P.turbo || null;
  var NP = 32, pPos = new Float32Array(NP), pW = new Float32Array(NP), pA = new Float32Array(NP), pOn = new Uint8Array(NP);
  var ph = 0, cyl = 0, phF = 0, ph05 = 0, ph1 = 0, wph = 0, wph2 = 0, lfoA = 0, lfoB = 0;
  var rpm = P.idle || 800, thr = 0, load = 0.2, cut = 0, cutPrev = 0, boost = 0, thrSlow = 0, hpS = 0;
  var bovEnv = 0, bovTh = 0, bovCd = 0, bovPh = 0, bovHz = 5000;
  var popEnv = 0, popDec = 0.99, popThud = 0, popPh = 0, budget = 0, armed = 0, popHz = 900, popCd = 0;
  var svHp = mk(), svB = mk(), svN = mk(), svH = mk(), svT = mk(), svV = mk(), svP = mk();
  var res = P.res, nr = res.length, svR = [], fR = [], qR = [], i;
  for (i = 0; i < nr; i++) { svR.push(mk()); fR.push(0); qR.push(1 / res[i][1]); }
  var fHp = fc(P.hp || 110), fB = 0.1, fN = 0.1, fH = 0.1, fT = 0.1, fV = 0.1, fP = 0.1, cnt = 0;
  var kR = kk(0.03), kT = kk(0.05), kC = kk(0.004), kSl = kk(0.25), kHp = 1 - Math.exp(-TWO * 25 / sr);
  var kUp = kk(T ? T.lagUp : 0.3), kDn = kk(T ? T.lagDn : 0.5), bovDec = kk(0.2), thDec = kk(0.03);
  var redline = P.redline, rn = 0, e = 0, fF = 30, gate = 1;
  this.dbg = null;

  function popTrig(a, crackle) {
    popEnv = a * (0.55 + 0.45 * rnd()); popThud = popEnv;
    popDec = kk(crackle ? 0.003 + rnd() * 0.005 : 0.010 + rnd() * 0.014);
    popHz = 450 + rnd() * 1700; fP = fc(popHz);
  }
  function fire(c, amp) {
    var period = sr / fF, w = P.pulseMs * 0.001 * sr * (1.7 - 1.2 * e) * (1 + 0.2 * (rnd() - 0.5));
    if (w > period * 1.3) w = period * 1.3;
    if (w < 4) w = 4;
    var a = cylAmp[c] * (1 + P.jit * (rnd() * 2 - 1)) * amp * Math.pow(sr * 0.002 / w, 0.5);
    for (var k = 0; k < NP; k++) if (!pOn[k]) { pOn[k] = 1; pPos[k] = 0; pW[k] = w; pA[k] = a; return; }
  }
  function refresh() {
    fB = fc(P.lp * (0.55 * P.lpIdle + (1 - 0.55 * P.lpIdle) * e));
    for (var j = 0; j < nr; j++) fR[j] = fc(res[j][0] * (0.9 + 0.2 * e) * (1 + 0.15 * rn));
    fN = fc(P.raspHz * (0.8 + 0.4 * e)); fH = fc(P.hissHz * (0.8 + 0.4 * rn));
    if (T) fT = fc(3500 + boost * 3500);
  }

  this.process = function (out, len, aR, aT, aL, aC) {
    var i, k, j, rT, tT, lT, cT;
    for (i = 0; i < len; i++) {
      rT = aR.length > 1 ? aR[i] : aR[0]; tT = aT.length > 1 ? aT[i] : aT[0];
      lT = aL.length > 1 ? aL[i] : aL[0]; cT = aC.length > 1 ? aC[i] : aC[0];
      rpm += (rT - rpm) * kR; thr += (tT - thr) * kT; load += (lT - load) * kT; cut += (cT - cut) * kC;
      thrSlow += (thr - thrSlow) * kSl;
      e = clamp(thr * 0.7 + load * 0.3, 0, 1); rn = clamp(rpm / redline, 0, 1.3);
      if ((cnt++ & 15) === 0) refresh();
      lfoA += TWO * 0.9 / sr; lfoB += TWO * 2.3 / sr;
      var rE = rpm * (1 + (P.wob || 0) * (1 - e) * (0.6 * Math.sin(lfoA) + 0.4 * Math.sin(lfoB)));
      if (rE < 1) rE = 1;
      fF = rE / 60 * n / 2; if (fF < 1) fF = 1;
      gate = P.hybrid ? clamp((rpm - 500) / 400, 0, 1) : 1;

      /* 點火 */
      ph += fF / sr; var th = 1 + cylOff[cyl];
      if (ph >= th) {
        ph -= th; var c0 = cyl; cyl++; if (cyl >= n) cyl = 0;
        if (cut < 0.5 && gate > 0.05) fire(c0, 0.6 + 0.4 * e);
      }
      var s = 0;
      for (k = 0; k < NP; k++) if (pOn[k]) {
        s += pA[k] * 0.5 * (1 - Math.cos(TWO * pPos[k] / pW[k]));
        if (++pPos[k] >= pW[k]) pOn[k] = 0;
      }
      hpS += (s - hpS) * kHp; var y = s - hpS;
      var nz = rnd() * 2 - 1, nz2 = rnd() * 2 - 1;
      step(svB, y, fB, 1.1);
      var m = svB[0] * P.body * 0.6, a1 = m, a2 = 0;
      for (j = 0; j < nr; j++) { step(svR[j], y, fR[j], qR[j]); a2 += svR[j][1] * res[j][2] * 4; }
      a2 *= (0.7 + 0.3 * e) * (1 + Math.min(0.7, P.sub * 2) * Math.sin(TWO * ph05));
      m += a2;
      step(svN, nz * s, fN, 0.7); var a3 = svN[1] * P.rasp * 8 * (0.4 + 0.6 * e); m += a3;
      step(svH, nz2, fH, 1.2); var a4 = svH[1] * P.hiss * 6 * (0.25 + 0.75 * e) * (0.3 + rn) * (1 - 0.7 * cut); m += a4;
      ph05 += rE / 120 / sr; if (ph05 > 1) ph05 -= 1; ph1 += rE / 60 / sr; if (ph1 > 1) ph1 -= 1; phF += fF / sr; if (phF > 1) phF -= 1;
      var a5 = (Math.sin(TWO * ph05) * P.sub + Math.sin(TWO * ph1) * P.sub1 + Math.sin(TWO * phF) * P.fund) * (0.4 + 0.6 * e) * (1 - cut);
      m += a5;
      step(svHp, m, fHp, 1.4); m = m - svHp[0] - 1.4 * svHp[1];
      m *= 0.3; var dr = P.drive * (0.7 + 0.6 * e); m = Math.tanh(m * dr) / dr;
      m *= gate * (0.58 + 0.42 * Math.pow(e, 0.9));
      var o = m, a6 = 0;

      /* 渦輪哨音 + 洩壓閥 */
      if (T) {
        var tg = clamp((e - 0.15) / 0.7, 0, 1) * clamp((rpm - T.rpm0) / T.rpmSpan, 0, 1);
        boost += (tg - boost) * (tg > boost ? kUp : kDn);
        var wf = T.hz0 + (T.hz1 - T.hz0) * boost;
        wph += wf / sr; if (wph > 1) wph -= 1; wph2 += wf * 1.52 / sr; if (wph2 > 1) wph2 -= 1;
        var bp = Math.pow(boost, 1.4);
        step(svT, nz2 * 0.9, fT, 1.0);
        a6 = (Math.sin(TWO * wph) + 0.3 * Math.sin(TWO * wph2)) * T.amp * bp + svT[1] * T.inhale * bp * (0.4 + 0.6 * e);
        o += a6;
        if (bovCd > 0) bovCd -= 1 / sr;
        else if (P.bov > 0 && boost > 0.3 && ((thrSlow > 0.55 && thr < 0.25) || (cut > 0.5 && cutPrev <= 0.5))) {
          bovEnv = P.bov * (0.5 + 0.5 * boost); bovTh = bovEnv; bovCd = 0.9; bovHz = 4200 + rnd() * 1500; bovPh = 0;
        }
      }
      if (bovEnv > 0.0005) {
        bovEnv -= bovEnv * bovDec; bovTh -= bovTh * thDec; bovHz -= 2.2 * bovHz / sr * 3;
        fV = fc(bovHz); step(svV, nz, fV, 0.6); bovPh += (160 - 60 * bovEnv) / sr;
        o += svV[1] * bovEnv * 0.9 + Math.sin(TWO * bovPh) * bovTh * 0.5;
      }

      /* 回火／換檔爆音 */
      if (P.pop > 0) {
        /* v15a.2 老師：收油回火像鞭炮 → 只在高轉速收油、每次最多 1～2 聲、音量減半、爆完冷卻 3 秒 */
        if (popCd > 0) popCd -= 1 / sr;
        if (cut > 0.5 && cutPrev <= 0.5 && P.shiftPop > 0 && popCd <= 0 && rnd() < 0.35) { popTrig(P.pop * P.shiftPop * 0.5, P.crackle); popCd = 1.5; }
        if (thrSlow > 0.6 && thr < 0.15 && rpm > P.popRpm * 1.6 && popCd <= 0) { if (!armed) { armed = 1; budget = rnd() < 0.5 ? 1 : 2; } }
        if (thr > 0.3) armed = 0;
        if (budget > 0 && thr < 0.2 && rpm > P.popRpm * 1.2 && rnd() < P.popRate * 0.35 * (0.4 + 0.6 * rn) / sr) { popTrig(P.pop * 0.5, P.crackle); budget--; if (budget <= 0) popCd = 3; }
      }
      cutPrev = cut;
      if (popEnv > 0.0005) {
        popEnv -= popEnv * popDec; popThud -= popThud * thDec; popPh += (130 + 40 * popThud) / sr;
        step(svP, nz2, fP, 0.8);
        o += svP[1] * popEnv * 2.2 + Math.sin(TWO * popPh) * popThud * 0.5;
      }
      out[i] = o * P.gain;
      if (this.dbg) { var d = this.dbg; d.n++; d.body += a1 * a1; d.res += a2 * a2; d.rasp += a3 * a3; d.hiss += a4 * a4; d.sub += a5 * a5; d.turbo += a6 * a6; d.out += o * o * P.gain * P.gain; }
    }
  };
}
/*DSP-END*/

function loadEngineWorklet(ctx) {
  if (ctx.__ymsrWl !== undefined) return ctx.__ymsrWl;
  var forced = (typeof window !== 'undefined' && window.__ENGINE_MODE) || '';
  if (forced === 'sp' || forced === 'osc' || !ctx.audioWorklet || typeof AudioWorkletNode === 'undefined') { ctx.__ymsrWl = Promise.resolve(false); return ctx.__ymsrWl; }
  var src = 'var EngineDSP=' + EngineDSP.toString() + ';\n' +
    'class YEP extends AudioWorkletProcessor{' +
    'static get parameterDescriptors(){return [{name:"rpm",defaultValue:800,automationRate:"k-rate"},{name:"thr",defaultValue:0,automationRate:"k-rate"},{name:"load",defaultValue:0.2,automationRate:"k-rate"},{name:"cut",defaultValue:0,automationRate:"k-rate"}];}' +
    'constructor(o){super();this.d=new EngineDSP(sampleRate,o.processorOptions.profile);this.run=true;this.port.onmessage=function(m){if(m.data==="stop")this.run=false;}.bind(this);}' +
    'process(i,o,p){var out=o[0][0];this.d.process(out,out.length,p.rpm,p.thr,p.load,p.cut);return this.run;}}' +
    'registerProcessor("ymsr-engine",YEP);';
  var url = URL.createObjectURL(new Blob([src], { type: 'application/javascript' }));
  ctx.__ymsrWl = ctx.audioWorklet.addModule(url).then(function () { return true; }, function (err) { if (window.console) console.warn('AudioWorklet 失敗，改用備援', err); return false; });
  return ctx.__ymsrWl;
}

/* ---------- 路噪＋風噪（電動車與汽油車共用；speed 以 km/h 計）---------- */
function makeRoad(ctx, out, cfg, outW) {
  var sr = ctx.sampleRate, N = sr * 4, i;
  function nbuf(seed, pink) {
    var b = ctx.createBuffer(1, N, sr), d = b.getChannelData(0), s = seed, b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (i = 0; i < N; i++) { s = (s * 1664525 + 1013904223) >>> 0; var w = s / 2147483648 - 1;
      if (pink) { b0 = .99886 * b0 + w * .0555179; b1 = .99332 * b1 + w * .0750759; b2 = .969 * b2 + w * .153852; b3 = .8665 * b3 + w * .3104856; b4 = .55 * b4 + w * .5329522; b5 = -.7616 * b5 - w * .016898; d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * .5362) * .11; b6 = w * .115926; } else d[i] = w * 0.5; }
    return b;
  }
  function src(b) { var n = ctx.createBufferSource(); n.buffer = b; n.loop = true; n.start(0, Math.random() * 3); return n; }
  function F(type, f, q) { var x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q || 0.7; return x; }
  var pk = nbuf(777, true), wh = nbuf(4242, false), mix = ctx.createGain(); mix.gain.value = 1; mix.connect(out);
  var s1 = src(pk), lp = F('lowpass', 400, 0.6), gR = ctx.createGain(); gR.gain.value = 0; s1.connect(lp); lp.connect(gR); gR.connect(mix);
  var s2 = src(pk), bp = F('bandpass', 1000, 4), gT = ctx.createGain(); gT.gain.value = 0; s2.connect(bp); bp.connect(gT); gT.connect(mix);
  var s3 = src(wh), hp = F('highpass', 1500, 0.5), lp2 = F('lowpass', 6500, 0.5), gW = ctx.createGain(); gW.gain.value = 0; s3.connect(hp); hp.connect(lp2); lp2.connect(gW); gW.connect(outW || mix);
  return {
    set: function (kmh, t) {
      if (t == null) t = ctx.currentTime; var sp = Math.max(0, Math.min(1.3, kmh / 180));
      gR.gain.setTargetAtTime(cfg.road * Math.pow(sp, 1.2), t, 0.08); lp.frequency.setTargetAtTime(400 + 500 * sp, t, 0.08);
      gT.gain.setTargetAtTime(cfg.road * 0.3 * Math.pow(sp, 1.4), t, 0.08); gW.gain.setTargetAtTime(cfg.wind * sp * sp, t, 0.08);
    },
    stop: function () { [s1, s2, s3].forEach(function (n) { try { n.stop(); } catch (e) { } }); try { mix.disconnect(); } catch (e) { } }
  };
}

/* ---------- 電動馬達：階次噪音（馬達電磁＋齒輪嚙合）＋固定音高逆變器聲＋路噪／風噪 ----------
   音量跟扭力（油門）走：全油門明顯、定速很小、收油只剩微弱回充音 */
/* ===== 真實錄音（Tesla Model S Plaid 全油門加速，Freesound #761685 justVova，CC0；22.05 kHz 16-bit） =====
   做法：依車速「掃」錄音的位置（顆粒式播放，每顆 0.1 秒、重疊一半），車速超過錄音範圍再提高播放速度 */
//@include assets/ev-pcm.js
var EV_BUF_CACHE = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
function evSampleBuf(ctx) {
  if (EV_BUF_CACHE && EV_BUF_CACHE.has(ctx)) return EV_BUF_CACHE.get(ctx);
  var bin = atob(EV_SAMPLE_B64), n = bin.length >> 1, buf = ctx.createBuffer(1, n, 22050), d = buf.getChannelData(0);
  for (var i = 0; i < n; i++) { var v = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8); if (v > 32767) v -= 65536; d[i] = v / 32768; }
  if (EV_BUF_CACHE) EV_BUF_CACHE.set(ctx, buf); return buf;
}
function makeGrains(ctx, buf, dest, S) {
  /* S：{ k0, k1：錄音對應的車速 km/h 範圍（位置 p0→p1 秒），rate：基本播放速度，hiRate：超過 k1 時每 100 km/h 提高多少 } */
  var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 70;
  var pk = ctx.createBiquadFilter(); pk.type = 'peaking'; pk.frequency.value = 900; pk.Q.value = 0.7; pk.gain.value = S.mid == null ? 7 : S.mid;
  var hs = ctx.createBiquadFilter(); hs.type = 'highshelf'; hs.frequency.value = 2500; hs.gain.value = S.hi == null ? 6 : S.hi;
  var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 9000; lp.Q.value = 0.5;
  var vol = ctx.createGain(); vol.gain.value = 0;
  hp.connect(pk); pk.connect(hs); hs.connect(lp); lp.connect(vol); vol.connect(dest);
  var L = 0.1, H = 0.05, next = -1, st = { pos: S.p0, rate: S.rate || 1 }, seed = 98765, dur = buf.duration;
  function rnd() { seed = (seed * 1103515245 + 12345) >>> 0; return seed / 4294967296; }
  function sched(until) {
    if (next < 0) next = Math.max(ctx.currentTime, until - 0.12);
    var guard = 0;
    while (next < until && guard++ < 40) {
      var off = Math.min(dur - L * st.rate - 0.01, Math.max(0, st.pos + (rnd() - 0.5) * 0.03));
      var src = ctx.createBufferSource(); src.buffer = buf; src.playbackRate.value = st.rate;
      var g = ctx.createGain(); g.gain.setValueAtTime(0, next); g.gain.linearRampToValueAtTime(1, next + L / 2); g.gain.linearRampToValueAtTime(0, next + L);
      src.connect(g); g.connect(hp); src.start(next, off, L * st.rate + 0.005); src.stop(next + L + 0.01);
      next += H;
    }
  }
  return {
    set: function (kmh, q, t) {
      var u = (kmh - S.k0) / (S.k1 - S.k0), pos = S.p0 + (S.p1 - S.p0) * Math.max(0, Math.min(1, u));
      st.pos = pos; st.rate = (S.rate || 1) * (1 + Math.max(0, kmh - S.k1) / 100 * (S.hiRate || 0.35));
      var run = Math.max(0, Math.min(1, kmh / 8));
      vol.gain.setTargetAtTime(S.amp * run * (0.22 + 0.78 * q), t, 0.06);
      lp.frequency.setTargetAtTime(1300 + 7700 * q, t, 0.08);
      sched(t + 0.12);
    },
    stop: function () { try { vol.disconnect(); } catch (e) { } }
  };
}
function makeMotor(ctx, M, out) {
  var mix = ctx.createGain(); mix.gain.value = M.gain; mix.connect(out);
  var sr = ctx.sampleRate, st = { rpm: 0, thr: 0, load: 0 }, solo = M.solo || '', i;
  function grp(name) { var g = ctx.createGain(); g.gain.value = (!solo || solo === name) ? 1 : 0; g.connect(mix); return g; }
  var gm = grp('motor'), gg = grp('gear'), gi = grp('inv'), gr = grp('road'), gw = grp('wind');
  function osc(type, f, det) { var o = ctx.createOscillator(); o.type = type; o.frequency.value = f; if (det) o.detune.value = det; return o; }
  var lfo = null, lfoG = null;
  if (M.lfo) { lfo = osc('sine', M.lfo.hz); lfoG = ctx.createGain(); lfoG.gain.value = M.lfo.depth; lfo.connect(lfoG); lfo.start(); }
  var parts = [];
  function addParts(arr, dest, kind) { arr.forEach(function (p) { var o = osc('sine', 100, p.det), g = ctx.createGain(); g.gain.value = 0; o.connect(g); g.connect(dest); o.start(); parts.push({ o: o, g: g, p: p, kind: kind }); if (lfoG && p.trem) lfoG.connect(g.gain); }); }
  addParts(M.orders, gm, 'm'); addParts(M.gear, gg, 'g');
  var invHz = M.inv.hz, inv = [osc('sine', invHz), osc('sine', invHz - M.inv.side), osc('sine', invHz + M.inv.side)], invG = inv.map(function () { var g = ctx.createGain(); g.gain.value = 0; return g; });
  inv.forEach(function (o, k) { o.connect(invG[k]); invG[k].connect(gi); o.start(); });
  var stair = null, stairG = null;
  if (M.stair) { stair = osc('triangle', M.stair.steps[0]); var sl = ctx.createBiquadFilter(); sl.type = 'lowpass'; sl.frequency.value = 9000; stairG = ctx.createGain(); stairG.gain.value = 0; stair.connect(sl); sl.connect(stairG); stairG.connect(gi); stair.start(); }
  var rd = makeRoad(ctx, gr, { road: M.road, wind: M.wind }, gw);
  var gs = grp('sample'), smp = M.sample ? makeGrains(ctx, evSampleBuf(ctx), gs, M.sample) : null, synthK = M.sample ? (M.synth == null ? 0.3 : M.synth) : 1;
  if (typeof window !== 'undefined' && window.__evSynth != null && M.sample) synthK = window.__evSynth;
  /* 推進器：白噪音噴射嘶聲 */
  var nb = ctx.createBuffer(1, sr * 2, sr), nd = nb.getChannelData(0), sd = 1234567;
  for (i = 0; i < nd.length; i++) { sd = (sd * 1664525 + 1013904223) >>> 0; nd[i] = sd / 2147483648 - 1; }
  var bs = null, bbp = null, bG = null, bo = null, boG = null;
  if (M.boost) {
    bs = ctx.createBufferSource(); bs.buffer = nb; bs.loop = true; bbp = ctx.createBiquadFilter(); bbp.type = 'bandpass'; bbp.Q.value = 1.1; bbp.frequency.value = 800;
    bG = ctx.createGain(); bG.gain.value = 0; bs.connect(bbp); bbp.connect(bG); bG.connect(mix); bs.start();
    bo = osc('sawtooth', 200); var bol = ctx.createBiquadFilter(); bol.type = 'lowpass'; bol.frequency.value = 1800; boG = ctx.createGain(); boG.gain.value = 0; bo.connect(bol); bol.connect(boG); boG.connect(mix); bo.start();
  }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function T(p, v, t, tau) { p.setTargetAtTime(v, t, tau); }
  function apply(t) {
    if (t == null) t = ctx.currentTime;
    var sp = clamp(st.rpm / M.maxRpm, 0, 1), kmh = sp * M.vmax, run = clamp(sp * 8, 0, 1);
    var tq = Math.pow(clamp(st.thr, 0, 1), 1.3), regen = (st.thr < 0.1 && sp > 0.02) ? M.regen : 0, q = Math.max(tq, regen);
    for (var k = 0; k < parts.length; k++) {
      var c = parts[k], f0 = Math.max(1, st.rpm / 60 * c.p.r), fade = clamp((sr * 0.4 - f0) / 3000, 0, 1) * clamp((15000 - f0) / 4000, 0, 1), f = Math.min(f0, sr * 0.45);
      var w = c.kind === 'g' ? (0.12 + 0.88 * q) : Math.pow(0.03 + 0.97 * q, c.p.pw || 1);
      T(c.o.frequency, f, t, 0.02); T(c.g.gain, synthK * c.p.a * w * run * fade * (c.kind === 'g' ? 0.5 + 0.5 * Math.min(1, sp * 3) : 1), t, 0.035);
    }
    var ia = synthK * M.inv.amp * (0.15 + 0.85 * q) * (1 - 0.5 * sp) * (st.rpm > 30 ? 1 : 0.4);
    T(invG[0].gain, ia, t, 0.04); T(invG[1].gain, ia * 0.25, t, 0.04); T(invG[2].gain, ia * 0.25, t, 0.04);
    if (stair) { var steps = M.stair.steps; T(stair.frequency, steps[Math.min(steps.length - 1, Math.floor(st.rpm / M.stair.stepRpm))], t, 0.012); T(stairG.gain, M.stair.amp * Math.pow(sp, 0.5), t, 0.04); }
    rd.set(kmh, t);
    if (smp) smp.set(kmh, q, t);
  }
  apply(0);
  return {
    rpm: function (r, t) { st.rpm = r; apply(t); }, thr: function (v, t) { st.thr = v; apply(t); }, load: function (v, t) { st.load = v; apply(t); },
    synth: function (k) { if (M.sample) { synthK = k; apply(); } },
    boost: function (t) {
      if (!bs) return; if (t == null) t = ctx.currentTime;
      var g = bG.gain; g.cancelScheduledValues(t); g.setValueAtTime(0.0001, t); g.linearRampToValueAtTime(1, t + 0.08); g.setValueAtTime(1, t + 0.35); g.exponentialRampToValueAtTime(0.001, t + 1.05);
      var f = bbp.frequency; f.cancelScheduledValues(t); f.setValueAtTime(700, t); f.exponentialRampToValueAtTime(4200, t + 0.45); f.exponentialRampToValueAtTime(1500, t + 1.0);
      var og = boG.gain; og.cancelScheduledValues(t); og.setValueAtTime(0.0001, t); og.linearRampToValueAtTime(0.35, t + 0.1); og.exponentialRampToValueAtTime(0.001, t + 1.0);
      var of = bo.frequency; of.cancelScheduledValues(t); of.setValueAtTime(180, t); of.exponentialRampToValueAtTime(1100, t + 0.6); of.exponentialRampToValueAtTime(500, t + 1.05);
    },
    stop: function () { var all = [stair, bs, bo, lfo].concat(inv).concat(parts.map(function (q) { return q.o; })); all.forEach(function (n) { try { if (n) n.stop(); } catch (e) { } }); rd.stop(); if (smp) smp.stop(); try { mix.disconnect(); } catch (e) { } }
  };
}

/* ---------- 汽油引擎節點：AudioWorklet → ScriptProcessor → OscillatorNode+PeriodicWave ---------- */
function makeGas(ctx, G, out) {
  var forced = (typeof window !== 'undefined' && window.__ENGINE_MODE) || '', st = { rpm: G.idle, thr: 0, load: 0.2, cut: 0 };
  if (ctx.__ymsrWl === undefined) ctx.__ymsrWl = Promise.resolve(false);
  var useWl = ctx.__ymsrWlOk === true;
  function T(p, v, t) { p.setTargetAtTime(v, t == null ? ctx.currentTime : t, 0.012); }
  if (useWl) {
    var node = new AudioWorkletNode(ctx, 'ymsr-engine', { numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [1], processorOptions: { profile: G } });
    var pr = node.parameters.get('rpm'), pt = node.parameters.get('thr'), pl = node.parameters.get('load'), pc = node.parameters.get('cut');
    pr.value = G.idle; node.connect(out);
    return {
      kind: 'worklet', rpm: function (v, t) { T(pr, v, t); }, thr: function (v, t) { T(pt, v, t); }, load: function (v, t) { T(pl, v, t); },
      shift: function (t) { if (t == null) t = ctx.currentTime; pc.setValueAtTime(1, t); pc.setValueAtTime(0, t + 0.13); },
      stop: function () { try { node.port.postMessage('stop'); node.disconnect(); } catch (e) { } }
    };
  }
  if (ctx.createScriptProcessor && forced !== 'osc') {
    var dsp = new EngineDSP(ctx.sampleRate, G), sp = ctx.createScriptProcessor(2048, 0, 1), A = [G.idle], B = [0], C = [0.2], D = [0];
    sp.onaudioprocess = function (ev) { dsp.process(ev.outputBuffer.getChannelData(0), ev.outputBuffer.length, A, B, C, D); };
    sp.connect(out);
    return {
      kind: 'scriptprocessor', rpm: function (v) { A[0] = v; }, thr: function (v) { B[0] = v; }, load: function (v) { C[0] = v; },
      shift: function () { D[0] = 1; setTimeout(function () { D[0] = 0; }, 130); },
      stop: function () { try { sp.onaudioprocess = null; sp.disconnect(); } catch (e) { } }
    };
  }
  /* 最後備援：PeriodicWave 振盪器 + 低通 + 噪音 */
  var re = new Float32Array(24), im = new Float32Array(24), h;
  for (h = 1; h < 24; h++) im[h] = 1 / Math.pow(h, 1.1) * (h % 2 ? 1 : 0.7);
  var osc = ctx.createOscillator(); osc.setPeriodicWave(ctx.createPeriodicWave(re, im)); osc.frequency.value = 30;
  var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 800; lp.Q.value = 2;
  var og = ctx.createGain(); og.gain.value = 0.4; osc.connect(lp); lp.connect(og); og.connect(out); osc.start();
  var nb = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), nd = nb.getChannelData(0); for (h = 0; h < nd.length; h++) nd[h] = Math.random() * 2 - 1;
  var ns = ctx.createBufferSource(); ns.buffer = nb; ns.loop = true; var nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 1500; var ng = ctx.createGain(); ng.gain.value = 0.02;
  ns.connect(nf); nf.connect(ng); ng.connect(out); ns.start();
  function upd(t) { var e = Math.min(1, st.thr * 0.7 + st.load * 0.3); T(osc.frequency, Math.max(5, st.rpm / 60 * G.cyl / 2), t); T(lp.frequency, 500 + 3500 * e, t); T(og.gain, (0.25 + 0.35 * e) * G.gain, t); T(ng.gain, 0.01 + 0.05 * e * G.gain, t); }
  return {
    kind: 'oscillator', rpm: function (v, t) { st.rpm = v; upd(t); }, thr: function (v, t) { st.thr = v; upd(t); }, load: function (v, t) { st.load = v; upd(t); },
    shift: function (t) { if (t == null) t = ctx.currentTime; og.gain.setValueAtTime(0.02, t); og.gain.setTargetAtTime(0.4 * G.gain, t + 0.12, 0.03); },
    stop: function () { try { osc.stop(); ns.stop(); og.disconnect(); ng.disconnect(); } catch (e) { } }
  };
}

/* ============ 對外介面 ============
   makeEngine(ctx, profile, outNode) → { setRpm(r), setThrottle(t), setGear(g), shift(), setLoad(l), stop() }
   所有 setter 可多帶一個參數 t（ctx 時間，離線渲染用；即時播放可省略）。
   額外：setSpeed(s)（油電車的馬達音高，0~1）、boost()（電動超跑推進器）、kind（實際使用的合成後端）。
   使用前先 await loadEngineWorklet(ctx) 並 ctx.__ymsrWlOk = (結果)；失敗會自動走備援。 */
function makeEngine(ctx, profile, outNode) {
  var P = profile, out = ctx.createGain(); out.gain.value = P.trim == null ? 1 : P.trim; out.connect(outNode);
  var gas = P.gas ? makeGas(ctx, P.gas, out) : null, motor = P.motor ? makeMotor(ctx, P.motor, out) : null;
  var roadCfg = P.road || { road: .25, wind: .2 }, road = (!motor) ? makeRoad(ctx, out, roadCfg) : null, vmaxG = P.vmax || 250;
  var E = { gear: 0, kind: gas ? gas.kind : 'motor' }, speedSet = false;
  E.setRpm = function (r, t) { if (gas) gas.rpm(r, t); if (motor && !gas) motor.rpm(r, t); };
  E.setThrottle = function (v, t) { if (gas) gas.thr(v, t); if (motor) motor.thr(v, t); };
  E.setLoad = function (v, t) { if (gas) gas.load(v, t); if (motor) motor.load(v, t); };
  E.setGear = function (g) { E.gear = g; };
  E.shift = function (t) { if (gas) gas.shift(t); };
  E.setSpeed = function (s, t) { if (motor && gas) motor.rpm(s * P.motor.maxRpm, t); if (road) road.set(s * vmaxG, t); };
  E.boost = function (t) { if (motor) motor.boost(t); };
  E.setSynth = function (k) { if (motor && motor.synth) motor.synth(k); };
  E.stop = function () {
    var t = ctx.currentTime; try { out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(0, t, 0.015); } catch (e) { }
    setTimeout(function () { if (gas) gas.stop(); if (motor) motor.stop(); if (road) road.stop(); try { out.disconnect(); } catch (e) { } }, 90);
  };
  return E;
}

/* ============ 10 台車聲音設定（用車名對應遊戲 CARS[i].name）============ */
function ev(n) { var a = []; for (var i = 0; i < n; i++) a.push(1); return a; }
var ECARS = [
  { id: 'Z33S', name: 'Z33S', sub: '輕巧掀背', type: '1.4 渦輪 直列4缸・前驅', col: '#ffb347', kind: 'gas', n: 6,
    desc: '聲音輕、乾淨，油門一補能聽到渦輪吸氣的嘶嘶聲。',
    gb: [0, .13, .27, .42, .60, .79, 1], loFrac: 0, topFrac: .80, redline: 6500, idle: 850,
    p: { trim: 0.379, gas: { cyl: 4, cylAmp: [1, .95, 1, .93], cylOff: [0, 0, 0, 0], jit: .05, idle: 850, redline: 6500, pulseMs: 2.6,
      res: [[180, 4, .35], [520, 5, .9], [1300, 4, .7], [2600, 4, .3]], lp: 3200, lpIdle: .4, body: 1, drive: 1.2, rasp: .15, raspHz: 1800, hiss: .05, hissHz: 5500,
      sub: .08, sub1: .04, fund: .1, wob: .008, turbo: { hz0: 3500, hz1: 7000, amp: .15, inhale: .2, lagUp: .3, lagDn: .4, rpm0: 1500, rpmSpan: 2500 },
      bov: .35, shiftPop: .1, pop: .3, popRate: 14, popBurst: 3, popRpm: 2500, crackle: 1, gain: 1 } } },
  { id: 'YP5', name: 'YP5', sub: '電動四驅', type: '雙馬達 電動', col: '#5ee7ff', kind: 'ev', maxRpm: 16000, vmax: 200,
    desc: '真實電動車加速錄音（依車速播放）＋少量合成嘯聲；高速以路噪、風噪為主。',
    p: { trim: 0.18, motor: { maxRpm: 16000, vmax: 200, gain: 1, regen: .05, road: 1.1, wind: 1.0, sample: { k0: 5, k1: 150, p0: .25, p1: 4.9, rate: .94, hiRate: .3, amp: 1.4 },
      orders: [{ r: 8, a: .55 }, { r: 8, a: .4, det: 9 }, { r: 24, a: .4 }, { r: 24, a: .3, det: -8 }, { r: 48, a: .25 }],
      gear: [{ r: 29, a: .45 }, { r: 11, a: .25 }],
      inv: { hz: 9000, side: 260, amp: .08 } } } },
  { id: 'XR60', name: 'XR60', sub: '油電四驅休旅', type: '2.5 直4 油電・CVT 無段', col: '#7dffa8', kind: 'hyb', n: 0, maxRpm: 12000, evMax: .13, vmax: 190,
    desc: '低速只有電動嗡聲；加速時引擎才加入，轉速黏在高處（CVT 橡皮筋感）。',
    redline: 6200, idle: 800,
    p: { trim: 0.377, gas: { cyl: 4, cylAmp: [1, .97, 1, .96], cylOff: [0, 0, 0, 0], jit: .04, idle: 800, redline: 6200, pulseMs: 3.8, hybrid: 1,
      res: [[150, 3, .4], [450, 3, .8], [1000, 3, .3]], lp: 2000, lpIdle: .45, body: 1, drive: 1.1, rasp: .06, raspHz: 1400, hiss: .04, hissHz: 4000,
      sub: .05, sub1: .03, fund: .08, wob: 0, bov: 0, shiftPop: 0, pop: 0, popRate: 0, popBurst: 0, popRpm: 2500, crackle: 0, gain: 1 },
      motor: { maxRpm: 12000, vmax: 190, gain: .6, regen: .05, road: .4, wind: .25, sample: { k0: 3, k1: 60, p0: .25, p1: 2.2, rate: .85, hiRate: .2, amp: 1.5 },
        orders: [{ r: 8, a: .5 }, { r: 24, a: .3 }], gear: [{ r: 27, a: .2 }],
        inv: { hz: 9000, side: 260, amp: .03 } } } },
  { id: 'K12X', name: 'K12X', sub: '小型跨界休旅', type: '1.2 直列3缸', col: '#ff9ad5', kind: 'gas', n: 8,
    desc: '三缸特有的不規則低沉脈動，怠速時帶點抖動。',
    gb: [0, .10, .20, .30, .41, .53, .66, .82, 1], topFrac: .78, redline: 6500, idle: 900,
    p: { trim: 0.500, gas: { cyl: 3, cylAmp: [1, .78, .9], cylOff: [.07, -.05, -.02], jit: .12, idle: 900, redline: 6500, pulseMs: 3.4,
      res: [[130, 3.5, .5], [330, 4, .9], [900, 3.5, .7], [1800, 3, .3]], lp: 2600, lpIdle: .4, body: 1, drive: 1.3, rasp: .12, raspHz: 1500, hiss: .04, hissHz: 5000,
      sub: .3, sub1: .1, fund: .05, wob: .012, bov: 0, shiftPop: 0, pop: 0, popRate: 0, popBurst: 0, popRpm: 2500, crackle: 0, gain: 1 } } },
  { id: 'TR8S', name: 'TR8S', sub: '稜角中型休旅', type: '1.8 渦輪 直4・8速自排', col: '#ffd24a', kind: 'gas', n: 8,
    desc: '比 Z33S 厚實一點，中低轉扎實，渦輪聲較低沉。',
    gb: [0, .10, .20, .30, .41, .53, .66, .82, 1], topFrac: .78, redline: 6400, idle: 800,
    p: { trim: 0.421, gas: { cyl: 4, cylAmp: [1, .93, 1.02, .95], cylOff: [0, 0, 0, 0], jit: .06, idle: 800, redline: 6400, pulseMs: 3.2,
      res: [[140, 4, .5], [400, 5, 1], [1000, 4, .8], [2000, 3, .3]], lp: 2900, lpIdle: .4, body: 1, drive: 1.5, rasp: .14, raspHz: 1500, hiss: .05, hissHz: 5000,
      sub: .12, sub1: .06, fund: .08, wob: .008, turbo: { hz0: 2600, hz1: 5200, amp: .1, inhale: .12, lagUp: .35, lagDn: .45, rpm0: 1500, rpmSpan: 2500 },
      bov: .3, shiftPop: 0, pop: 0, popRate: 0, popBurst: 0, popRpm: 2500, crackle: 0, gain: 1 } } },
  { id: 'LN45', name: 'LN45', sub: '豪華跨界休旅', type: '2.4 渦輪 直4・8速自排', col: '#b9c4ff', kind: 'gas', n: 8,
    desc: '隔音好、安靜高級，聲音像是從車外遠遠傳來。',
    gb: [0, .10, .20, .30, .41, .53, .66, .82, 1], topFrac: .76, redline: 6200, idle: 700,
    p: { trim: 0.290, gas: { cyl: 4, cylAmp: [1, .97, 1, .98], cylOff: [0, 0, 0, 0], jit: .03, idle: 700, redline: 6200, pulseMs: 4,
      res: [[120, 3, .4], [360, 3, .7], [800, 3, .3]], lp: 1500, lpIdle: .5, body: 1, drive: 1.1, rasp: .05, raspHz: 1200, hiss: .02, hissHz: 3500,
      sub: .06, sub1: .03, fund: .08, wob: .004, turbo: { hz0: 3000, hz1: 4800, amp: .03, inhale: .04, lagUp: .4, lagDn: .5, rpm0: 1500, rpmSpan: 2500 },
      bov: 0, shiftPop: 0, pop: 0, popRate: 0, popBurst: 0, popRpm: 2500, crackle: 0, gain: 1 } } },
  { id: 'P92', name: 'P92', sub: '911 型跑車', type: '3.0 雙渦輪 水平對臥6缸', col: '#ff6a3d', kind: 'gas', n: 6,
    desc: '乾脆、沙啞的對臥六缸嘶吼，轉到 7500 轉，收油有輕微回火。',
    gb: [0, .13, .27, .42, .60, .79, 1], topFrac: .80, redline: 7500, idle: 900,
    p: { trim: 0.455, gas: { cyl: 6, cylAmp: [1, .92, 1.05, .9, 1, .95], cylOff: [.05, -.04, .03, -.05, .04, -.03], jit: .07, idle: 900, redline: 7500, pulseMs: 1.6,
      res: [[220, 5, .3], [600, 6, .8], [1500, 5, 1], [2800, 4, .9], [4200, 4, .4]], lp: 4800, lpIdle: .35, body: .6, drive: 2, rasp: .45, raspHz: 2200, hiss: .05, hissHz: 6000,
      sub: .06, sub1: .03, fund: .05, wob: .006, turbo: { hz0: 4000, hz1: 7500, amp: .08, inhale: .12, lagUp: .25, lagDn: .35, rpm0: 1500, rpmSpan: 3000 },
      bov: .2, shiftPop: .5, pop: .5, popRate: 18, popBurst: 6, popRpm: 3000, crackle: 1, gain: 1 } } },
  { id: 'R36', name: 'R36', sub: 'GT-R 型', type: '3.8 雙渦輪 V6', col: '#ff3d6e', kind: 'gas', n: 6,
    desc: '粗獷低吼、明顯渦輪哨音，收油時洩壓閥「噗嘶」。',
    gb: [0, .13, .27, .42, .60, .79, 1], topFrac: .80, redline: 7000, idle: 750,
    p: { trim: 0.433, gas: { cyl: 6, cylAmp: [1, .85, .95, .9, 1, .82], cylOff: [.2, -.2, .2, -.2, .2, -.2], jit: .1, idle: 750, redline: 7000, pulseMs: 2.2,
      res: [[100, 4, .7], [260, 5, .7], [700, 5, .9], [1700, 4, .6]], lp: 3600, lpIdle: .35, body: .9, drive: 2.4, rasp: .35, raspHz: 1600, hiss: .06, hissHz: 5000,
      sub: .08, sub1: .05, fund: .04, wob: .008, turbo: { hz0: 3200, hz1: 8000, amp: .22, inhale: .2, lagUp: .35, lagDn: .5, rpm0: 1500, rpmSpan: 2500 },
      bov: 1, shiftPop: .4, pop: .6, popRate: 16, popBurst: 8, popRpm: 3000, crackle: 0, gain: 1 } } },
  { id: 'V12S', name: 'V12S', sub: '藍寶堅尼型', type: '自然進氣 V12', col: '#c8ff3d', kind: 'gas', n: 6,
    desc: '高轉尖嘯直到 9000 轉，收油時爆音劈啪。',
    gb: [0, .13, .27, .42, .60, .79, 1], topFrac: .80, redline: 9000, idle: 1000,
    p: { trim: 0.394, gas: { cyl: 12, cylAmp: [1, .97, 1.03, .98, 1.02, .96, 1, .99, 1.03, .97, 1.01, .98], cylOff: ev(12).map(function () { return 0; }), jit: .04, idle: 1000, redline: 9000, pulseMs: 1,
      res: [[300, 5, .1], [900, 6, .3], [2200, 5, 1.2], [3800, 4, 1.6], [5600, 4, 1.4]], lp: 8500, lpIdle: .3, body: .2, drive: 1.6, rasp: .3, raspHz: 3500, hiss: .1, hissHz: 6500,
      sub: 0, sub1: 0, fund: 0, wob: .006, bov: 0, shiftPop: .7, pop: .9, popRate: 22, popBurst: 14, popRpm: 3000, crackle: 1, gain: 1 } } },
  { id: 'RD28', name: 'RD28', sub: '電動超跑', type: '三馬達 電動', col: '#a78bff', kind: 'ev', maxRpm: 20000, vmax: 330, boost: true,
    desc: '真實 Plaid 加速錄音＋三馬達合成呼嘯（可調比例）；可按「推進器」噴射 1 秒。',
    p: { trim: 0.15, motor: { maxRpm: 20000, vmax: 330, gain: 1, regen: .04, road: 1.1, wind: 1.2, boost: true, sample: { k0: 5, k1: 170, p0: .25, p1: 4.9, rate: 1, hiRate: .35, amp: 1.6 }, lfo: { hz: 5.5, depth: .08 },
      orders: [{ r: 6, a: .35 }, { r: 18, a: .3, trem: 1 }, { r: 8, a: .35, det: -6 }, { r: 8, a: .35, det: 7 }, { r: 24, a: .3, det: 5 },
               { r: 40, a: .3, pw: 1.6, trem: 1 }, { r: 56, a: .3, pw: 2.2, det: -6 }, { r: 72, a: .22, pw: 2.6 }],
      gear: [{ r: 31, a: .4 }, { r: 12, a: .22 }],
      inv: { hz: 9200, side: 300, amp: .05 }, stair: { steps: [4200, 5200, 6400, 7800, 9400, 11000], stepRpm: 3400, amp: .03 } } } }
];
ECARS.forEach(function (c) { if (c.p.gas && !c.redline) c.redline = c.p.gas.redline; if (c.p.gas && !c.idle) c.idle = c.p.gas.idle; });

/* ============ 駕駛模型：車速 s(0~1) → 轉速／檔位／換檔 ============ */

/* ============ 駕駛模型：車速 s(0~1) → 轉速／檔位／換檔 ============ */
function Driver(car) { this.car = car; this.g = 1; this.shiftT = -9; this.from = 0; this.rpmOut = 0; this.rev = car.idle || 800; this.lt = -1; }
Driver.prototype.step = function (t, s, thrOn, hold) {
  var c = this.car, o = { shift: false, speed: s, gear: 0, label: 'N' };
  if (c.kind === 'ev') {
    o.rpm = s * c.maxRpm; o.thr = thrOn && s > 0.001 ? 1 : 0; o.load = thrOn ? (s > 0.001 ? 1 : 0) : 0; o.label = s > 0.001 ? 'D' : 'N'; return o;
  }
  if (c.kind === 'hyb') {
    var on = thrOn && s > c.evMax;
    o.rpm = on ? 1700 + 3300 * (1 - Math.exp(-(s - c.evMax) * 8)) : 0;
    o.thr = thrOn && s > 0.001 ? (on ? 1 : 0.35) : 0; o.load = thrOn ? o.thr : 0; o.label = s > 0.001 ? 'D' : 'N'; return o;
  }
  /* 停著（空檔）踩油門＝原地催油：轉速往紅線 75% 爬，放開掉回怠速 */
  var dtv = this.lt < 0 ? 0 : Math.max(0, Math.min(0.1, t - this.lt)); this.lt = t;
  if (s <= 0.001 && !hold) {
    var tg = thrOn ? c.redline * 0.75 : c.idle; this.rev += (tg - this.rev) * Math.min(1, dtv * (thrOn ? 2.2 : 1.6));
    this.g = 1; this.rpmOut = this.rev; o.rpm = this.rev; o.gear = 0; o.label = 'N'; o.thr = thrOn ? 1 : 0; o.load = thrOn ? 0.85 : (this.rev > c.idle * 1.3 ? 0 : 0.6); return o;
  }
  this.rev = Math.max(c.idle, this.rpmOut);
  var b = c.gb, N = c.n, g = this.g;
  while (g < N && s > b[g]) g++;
  if (!hold) while (g > 1 && s < b[g - 1] - 0.02) g--;
  if (g !== this.g) { this.g = g; this.shiftT = t; this.from = this.rpmOut; o.shift = true; }
  var hi = c.redline * (g === N ? c.topFrac : 0.97);
  var raw = hi * s / b[g];
  var launch = c.idle + (c.redline * 0.32 - c.idle) * Math.min(1, s / 0.02);
  if (g === 1) raw = Math.max(raw, launch);
  raw = Math.max(c.idle, raw);
  var k = Math.max(0, Math.min(1, (t - this.shiftT) / 0.2)), sh = k < 1;
  var rpm = sh ? this.from + (raw - this.from) * k * k * (3 - 2 * k) : raw;
  this.rpmOut = rpm;
  o.rpm = rpm; o.gear = g; o.label = s > 0.001 || thrOn ? String(g) : 'N';
  if (s <= 0.001) { o.label = 'N'; }
  o.thr = sh ? (thrOn ? 0.05 : 0) : (thrOn && s > 0.001 ? 1 : 0);
  o.load = sh ? 0.1 : (s > 0.001 ? (thrOn ? 1 : 0) : 0.6);
  if (s > 0.001 && !sh && thrOn === false) o.load = 0;
  return o;
};

/* ============ ENG 控制器：把玩家車狀態（車速、油門、甩尾）接到引擎聲 ============
   接線：音效匯流排 sfxG（SND.sfxIn）→ 自己的「引擎」增益 out → makeEngine
   掛勾：startRace／mpGo → ENG.start(c)；render 內 ENG.frame(dt)；sndQuiet → ENG.stop()；
        jetStep 之後 ENG.jet(pCar.userData)（RD28 推進器同步）；設定頁 save.engVol → ENG.setVol() */
var SC = {}; ECARS.forEach(function (c) { SC[c.name] = c; });
var X = { eng: null, drv: null, out: null, name: '', building: false, gen: 0, rel: 0, T: 0, fails: 0,
  builds: 0, releases: 0, shifts: 0, lastFire: -9, lastBoost: -9, boosts: 0, o: null, tgt: 0, sIn: 0 };
function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
// v14.2 各車響度校正（dB）：「中」音量、60% 車速全油門時，跟甩尾聲（約 −12.5 dBFS RMS）一樣大；用 /home/claude/tests/loud.js 量
var ELV = { Z33S: 3, YP5: 11, XR60: 4.2, K12X: 2.6, TR8S: 2.7, LN45: 7.9, P92: 3.9, R36: 4.2, V12S: 3.8, RD28: 11.3 };
function volK() { var v = save.engVol; return v === '0' ? 0 : v === 'lo' ? 0.3 : v === 'hi' ? 1.1 : 0.6; }
function release() {
  clearTimeout(X.rel); X.rel = 0; X.gen++; X.building = false;
  var e = X.eng, o = X.out; X.eng = null; X.out = null; X.drv = null; X.name = ''; X.o = null;
  if (e) { X.releases++; try { e.stop(); } catch (er) { } }
  if (o) setTimeout(function () { try { o.disconnect(); } catch (er) { } }, 150);
}
function build(c) {
  if (!AC || !sfxG || X.eng || X.building || X.fails > 2) return;
  var sc = SC[c.name]; if (!sc || volK() === 0) return;
  var gen = ++X.gen; X.building = true; X.bName = c.name;
  function go() {
    if (gen !== X.gen || !AC) return; X.building = false;
    try {
      var o = AC.createGain(); o.gain.value = 0; o.connect((SND.engIn && SND.engIn()) || sfxG);   // v14.2：走引擎獨立通道
      var e = makeEngine(AC, sc.p, o); X.out = o; X.eng = e; X.drv = new Driver(sc); X.name = c.name; X.builds++; X.T = 0;
      X.fresh = true; var s0 = X.drv.step(0, 0, false, false); applyState(e, s0, AC.currentTime);
    } catch (er) { X.fails++; X.eng = null; if (X.out) { try { X.out.disconnect(); } catch (e2) { } } X.out = null; if (window.console) console.warn('引擎聲建立失敗', er); }
  }
  if (AC.__ymsrWlOk === undefined) loadEngineWorklet(AC).then(function (ok) { AC.__ymsrWlOk = ok; go(); }, function () { AC.__ymsrWlOk = false; go(); });
  else go();
}
function applyState(eng, o, t) {
  eng.setRpm(o.rpm, t); eng.setThrottle(o.thr, t); eng.setLoad(o.load, t); eng.setGear(o.gear);
  if (eng.setSpeed) eng.setSpeed(o.speed, t);
  if (o.shift) eng.shift(t);
}
var ENG = {
  start: function (car) { clearTimeout(X.rel); X.rel = 0; if (X.eng && car && X.name !== car.name) release(); if (X.building && car && X.bName !== car.name) { X.gen++; X.building = false; }   // 還在建立別台車的聲音：取消舊的，改建這台
    X.fails = 0; if (car) build(car); },
  /* 結束／暫停／回主選單：淡出靜音；1.2 秒內沒恢復就釋放節點（恢復時 frame 會重建） */
  stop: function () {
    if (X.out && AC) { try { X.out.gain.cancelScheduledValues(AC.currentTime); X.out.gain.setTargetAtTime(0, AC.currentTime, 0.05); } catch (e) { } }
    X.tgt = 0; clearTimeout(X.rel); if (X.eng || X.building) X.rel = setTimeout(release, 1200);
  },
  live: function () { return !!X.eng; },
  node: function () { return X.out; },
  setVol: function () { if (volK() === 0 && (X.eng || X.building)) { ENG.stop(); } },
  boost: function () { if (X.eng && X.eng.boost) { X.eng.boost(); X.boosts++; } },
  /* RD28：jetStep 剛噴出新一批白氣（u.jt 被設成 0.045）且距離上次噴氣超過 0.25 秒 ＝ 一次新的噴射開始 */
  jet: function (u) {
    if (!u || u.jt === undefined) return; var n = performance.now() / 1000;
    if (u.jt >= 0.0449) { if (n - X.lastFire > 0.25 && n - X.lastBoost > 1.2) { X.lastBoost = n; ENG.boost(); } X.lastFire = n; }
  },
  frame: function (dt) {
    if (!AC || (state !== 'race' && state !== 'countdown') || !pl || !pl.c) return;
    var c = pl.c, vk = volK();
    if (vk === 0) { if (X.eng) ENG.stop(); return; }
    if (X.eng && X.name !== c.name) release();
    if (!X.eng) { build(c); if (!X.eng) return; }
    if (X.rel) { clearTimeout(X.rel); X.rel = 0; }
    X.T += Math.min(dt, 0.1);
    if (X.fresh) {   // 暫停後重建：直接從目前車速對應的檔位開始，不要從 1 檔一路連換
      X.fresh = false; var sc0 = SC[c.name], d0 = X.drv, s1 = clamp(pl.v / c.vmax, 0, 1);
      if (sc0.gb && s1 > 0.001) { var g0 = 1; while (g0 < sc0.n && s1 > sc0.gb[g0]) g0++; d0.g = g0; d0.shiftT = -9; d0.rpmOut = Math.max(sc0.idle, sc0.redline * (g0 === sc0.n ? sc0.topFrac : 0.97) * s1 / sc0.gb[g0]); }
    }
    var racing = state === 'race', braking = !racing || key.b || pl.fin || pl.brk > 0, thr = braking ? 0 : pl.thr;
    var s = clamp(pl.v / c.vmax, 0, 1), o = X.drv.step(X.T, s, thr > 0.12, false);
    if (o.thr >= 0.99 && thr > 0) o.thr = Math.min(1, 0.35 + 0.65 * thr);   // 部分油門（智慧油門、只按甩尾鍵）聲音跟著小一點
    X.o = o; X.sIn = s; if (o.shift) X.shifts++;
    var now = AC.currentTime; applyState(X.eng, o, now);
    var duck = 1 - 0.292 * clamp(pl.dbs || 0, 0, 1);   // v14.2：甩尾中引擎只降約 3 dB（老師選），胎嘯仍是主角
    X.tgt = vk * duck * Math.pow(10, (ELV[c.name] || 0) / 20); X.out.gain.setTargetAtTime(X.tgt, now, 0.08);
  },
  state: function () {
    return { on: !!X.eng, building: X.building, kind: X.eng ? X.eng.kind : null, name: X.name, builds: X.builds, releases: X.releases, shifts: X.shifts, boosts: X.boosts,
      rpm: X.o ? Math.round(X.o.rpm) : 0, gear: X.o ? X.o.gear : 0, s: +X.sIn.toFixed(3), tgt: +X.tgt.toFixed(3), gain: X.out ? +X.out.gain.value.toFixed(3) : 0,
      fails: X.fails, wl: AC ? AC.__ymsrWlOk === true : false, vol: save.engVol };
  }
};
return ENG;
})();
