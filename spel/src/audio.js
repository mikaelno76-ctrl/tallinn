// Allt ljud räknas fram i telefonen – inga ljudfiler, inget nät.
let C = null, master, busM, busS, busA, rev, noiseBuf, cur = null, timer = 0;
export const opts = { music: .8, sfx: 1 };
const hz = m => 440 * Math.pow(2, (m - 69) / 12), cache = new Map();
export function initAudio() {
  if (C) { if (C.state !== 'running') C.resume(); return; }
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  C = new A({ latencyHint: 'interactive' }); const comp = C.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.connect(C.destination);
  master = C.createGain(); master.gain.value = .9; master.connect(comp);
  busM = C.createGain(); busS = C.createGain(); busA = C.createGain(); for (const b of [busM, busS, busA]) b.connect(master);
  noiseBuf = C.createBuffer(1, C.sampleRate * 2, C.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const ir = C.createBuffer(2, C.sampleRate * 1.7, C.sampleRate); for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); let lp = 0; for (let i = 0; i < q.length; i++) { const t = i / q.length; lp += ((Math.random() * 2 - 1) - lp) * (.55 - .4 * t); q[i] = lp * Math.pow(1 - t, 3.2); } }
  rev = C.createConvolver(); rev.buffer = ir; const rg = C.createGain(); rg.gain.value = .55; rev.connect(rg); rg.connect(master);
  setVol(); if (pendingT) { const p = pendingT; pendingT = null; music(p); } if (pendingA) { const a = pendingA; pendingA = null; ambience(a); }
}
let pendingT = null, pendingA = null;
export function setVol() { if (!C) return; busM.gain.value = opts.music * .55; busS.gain.value = opts.sfx * .9; busA.gain.value = opts.sfx * .5; }
export function suspend(s) { if (C) s ? C.suspend() : C.resume(); }

function pluckBuf(m, bright = .5, len = 1.6) {
  const k = m + '|' + bright + '|' + len; if (cache.has(k)) return cache.get(k);
  const sr = C.sampleRate, N = Math.max(2, Math.round(sr / hz(m))), n = sr * len | 0, b = C.createBuffer(1, n, sr), d = b.getChannelData(0), ring = new Float32Array(N);
  let lp = 0; for (let i = 0; i < N; i++) { lp += ((Math.random() * 2 - 1) - lp) * bright; ring[i] = lp; }
  let mx = 0; for (const v of ring) mx = Math.max(mx, Math.abs(v)); let p = 0; const fb = Math.pow(.001, 1 / (hz(m) * len * .9));
  for (let i = 0; i < n; i++) { const a = ring[p], q = ring[(p + 1) % N]; d[i] = a / mx * Math.min(1, (n - i) / 2000); ring[p] = (a + q) * .5 * fb; p = (p + 1) % N; }
  cache.set(k, b); return b;
}
function bellBuf(m) {
  const k = 'bell' + m; if (cache.has(k)) return cache.get(k); const sr = C.sampleRate, n = sr * 3.6 | 0, b = C.createBuffer(1, n, sr), d = b.getChannelData(0), f = hz(m);
  const P = [[.5, .5, 3.4], [1, .8, 2.6], [1.19, .55, 2], [1.5, .3, 1.6], [2, .6, 1.3], [2.52, .25, .9], [3.02, .2, .6], [4.1, .12, .4]];
  for (const [r, a, t] of P) for (let i = 0; i < n; i++) d[i] += Math.sin(6.2832 * f * r * i / sr) * a * Math.exp(-i / sr / t * 2.6) * .3; cache.set(k, b); return b;
}
function play(buf, t, vol, bus, { rate = 1, wet = 0, pan = 0, lp = 0 } = {}) {
  const s = C.createBufferSource(), g = C.createGain(); s.buffer = buf; s.playbackRate.value = rate; g.gain.value = vol; let o = s;
  if (lp) { const f = C.createBiquadFilter(); f.frequency.value = lp; s.connect(f); o = f; } o.connect(g); let e = g; if (pan && C.createStereoPanner) { e = C.createStereoPanner(); e.pan.value = pan; g.connect(e); }
  e.connect(bus); if (wet) { const w = C.createGain(); w.gain.value = wet * (bus === busM ? opts.music : opts.sfx); e.connect(w); w.connect(rev); } s.start(t); return s;
}
function osc(type, f0, f1, t, dur, vol, bus = busS, { wet = 0, att = .005, lp = 0, vib = 0 } = {}) {
  const o = C.createOscillator(), g = C.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
  if (vib) { const l = C.createOscillator(), lg = C.createGain(); l.frequency.value = 5.5; lg.gain.value = vib; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + .1); }
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0008, t + dur); let e = o; if (lp) { const f = C.createBiquadFilter(); f.frequency.value = lp; o.connect(f); e = f; } e.connect(g); g.connect(bus);
  if (wet) { const w = C.createGain(); w.gain.value = wet; g.connect(w); w.connect(rev); } o.start(t); o.stop(t + dur + .05);
}
function noise(t, dur, vol, type, f0, f1 = f0, Q = 1, bus = busS, wet = 0, att = .003) {
  const s = C.createBufferSource(), f = C.createBiquadFilter(), g = C.createGain(); s.buffer = noiseBuf; s.loop = true; f.type = type; f.Q.value = Q; f.frequency.setValueAtTime(f0, t); if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(f); f.connect(g); g.connect(bus); if (wet) { const w = C.createGain(); w.gain.value = wet; g.connect(w); w.connect(rev); } s.start(t, Math.random()); s.stop(t + dur + .05);
}
// ---------- Instrument ----------
const I = {
  kannel: (m, t, l, v) => { play(pluckBuf(m, .62, 2.2), t, v * .5, busM, { wet: .35 }); play(pluckBuf(m + 12, .4, 1.4), t + .006, v * .12, busM); },
  luta: (m, t, l, v) => play(pluckBuf(m, .34, 1.5), t, v * .55, busM, { wet: .2 }),
  bas: (m, t, l, v) => play(pluckBuf(m, .16, 1.8), t, v * .9, busM),
  pizz: (m, t, l, v) => play(pluckBuf(m, .3, .5), t, v * .7, busM, { wet: .25 }),
  flojt: (m, t, l, v) => { osc('sine', hz(m), hz(m), t, l * .98, v * .2, busM, { att: .05, wet: .3, vib: 3 }); osc('triangle', hz(m), hz(m), t, l * .9, v * .07, busM, { att: .04 }); },
  skal: (m, t, l, v) => { osc('sawtooth', hz(m), hz(m), t, l * .95, v * .09, busM, { att: .02, lp: 1900, wet: .25, vib: 2 }); osc('square', hz(m), hz(m), t, l * .9, v * .04, busM, { att: .02, lp: 1400 }); },
  matta: (m, t, l, v) => { for (const d of [-.07, .06]) osc('sawtooth', hz(m + d), hz(m + d), t, l * 1.15, v * .05, busM, { att: l * .35, lp: 700, wet: .5 }); },
  klocka: (m, t, l, v) => play(bellBuf(m), t, v * .35, busM, { wet: .4 }),
};
const drum = { b: (t, v) => { osc('sine', 120, 44, t, .28, v * .8, busM); noise(t, .05, v * .12, 'lowpass', 900, 900, 1, busM); }, s: (t, v) => { noise(t, .13, v * .26, 'bandpass', 1900, 1500, .7, busM, .1); osc('triangle', 210, 150, t, .09, v * .25, busM); }, h: (t, v) => noise(t, .035, v * .1, 'highpass', 7000, 7000, 1, busM), t: (t, v) => osc('sine', 190, 95, t, .2, v * .45, busM, { wet: .2 }) };
const P = s => s.trim().split(/\s+/).map(x => { const [a, b] = x.split(':'); return [a === '-' ? 0 : a.includes('+') ? a.split('+').map(Number) : +a, +(b || 1)]; });
// ---------- Egna melodier ----------
const TR = {
  stan: { st: .3, parts: [
    ['kannel', .8, P('69:2 72 71 69:2 67:3 65 64:2 65:2 67 69 67:2 62:4 -:2 69:2 72 74 72:2 71:2 69 67 64:2 65 64 62:2 61:2 62:6  74:2 76 77 76:2 74:2 72 69 72:2 71:2 72 74 71:2 69:6 67:2 69 71 72:2 71 69 67:2 64:2 65 67 64:2 61:2 62:6 -:48')],
    ['luta', .42, P('50 57 62 65 62 57 48 55 60 64 60 55 53 57 60 65 60 57 50 57 62 65 62 57 45 52 57 60 57 52 43 50 55 59 55 50 45 52 57 61 57 52 50 57 62 65 62 57 50 57 62 65 62 57 53 57 60 65 60 57 43 50 55 59 55 50 45 52 57 60 57 52 48 55 60 64 60 55 43 50 55 59 55 50 45 52 57 61 57 52 50 57 62 65 62 57')],
    ['flojt', .5, P('-:96 62:3 64:3 65:4 64:2 60:3 62:3 57:6 65:3 67:3 69:4 67:2 64:3 61:3 62:6')] ] },
  torn: { st: .165, parts: [
    ['luta', .6, P('52 59 64 59 67 59 64 59 52 59 64 59 66 59 64 59 48 55 60 55 64 55 60 55 50 57 62 57 66 57 62 57')],
    ['kannel', .8, P('-:32 76:3 74 71:2 74:2 76:4 -:4 72:3 71 67:2 71:2 69:4 -:4 76:3 78 79:2 78:2 76:4 74:2 71:2 72:2 71:2 69:2 67:2 66:4 -:4')],
    ['bas', .7, P('40:4 40:4 40:4 40:2 38:2 36:4 36:4 38:4 38:2 39:2')] ], drums: ['b...s...b.b.s...', 'h.h.h.hhh.h.h.hh'] },
  kallare: { st: .5, parts: [['matta', .9, P('38+45:16 37+44:16 38+46:16 36+43:16')], ['klocka', .25, P('-:22 74 -:18 73 -:30 62 -:9 77 -:14')], ['bas', .5, P('26:8 -:8 26:6 25:2 -:8')]] },
  apotek: { st: .19, parts: [
    ['pizz', .8, P('60 -:2 64 -:2 67 -:2 64 -:2 62 -:2 65 -:2 69 -:2 65 -:2 59 -:2 62 -:2 67 -:2 65 -:2 64 -:2 67 -:2 72 -:2 -:3')],
    ['bas', .6, P('48:6 43:6 50:6 45:6 43:6 47:6 48:6 43:6')],
    ['kannel', .5, P('-:48 79 77 76 74:2 76 77:3 -:3 81 79 77 76:2 77 74:3 -:3 79 77 76 74:2 71 74 76 77 71:3 72:6 -:6')]] },
  hav: { st: .42, parts: [['matta', 1, P('45+52+57:16 43+50+58:16 41+48+57:16 40+47+56:16')], ['kannel', .4, P('-:3 69 72 76 -:6 74 -:3 -:3 67 70 74 -:6 72 -:3 -:3 65 69 72 -:6 71 -:3 -:3 64 68 71 -:10')]] },
  fest: { st: .155, parts: [
    ['skal', .9, P('67:2 69:2 71:4 71:2 72 71 69:4 67:2 69:2 71:2 69:2 67:4 -:4 74:2 74:2 72:2 71:2 72:4 69:4 71:2 71:2 69:2 67:2 69:4 62:4 67:2 69:2 71:4 74:2 72:2 71:2 69:2 67:8')],
    ['luta', .5, P('43 50 55 59 55 50 43 50 50 57 62 66 62 57 50 57 43 50 55 59 55 50 55 59 48 55 60 64 60 55 50 57')],
    ['bas', .6, P('43:4 50:4 38:4 45:4 43:4 50:4 48:4 50:4')]], drums: ['b..tb.t.b..tb.tt', '....h...h...h.h.'] },
  final: { st: .15, parts: [
    ['bas', .9, P('38 38 50 38 38 50 38 41 38 38 50 38 38 50 37 37 34 34 46 34 34 46 34 38 36 36 48 36 33 33 45 37')],
    ['skal', .8, P('62:4 65:2 69:2 74:6 72:2 70:4 69:2 65:2 67:4 64:4 62:4 65:2 69:2 74:4 77:4 76:2 74:2 73:2 76:2 74:8')],
    ['luta', .5, P('62 65 69 65 62 65 69 65 62 65 69 65 61 64 69 64 58 62 65 62 58 62 65 62 60 64 67 64 57 61 64 61')]], drums: ['b..bs..bb.bbs.ss', 'hhhhhhhhhhhhhhhh', '..t.....t..t..t.'] },
  slut: { st: .27, parts: [
    ['kannel', .9, P('74:3 73 74:2 78:4 76:2 74:3 71 69:2 71:4 69:2 67:3 69 71:2 74:4 71:2 69:3 66 64:2 66:6 74:3 73 74:2 81:4 78:2 79:3 78 76:2 74:4 71:2 69:2 71 73 76:2 74:12')],
    ['luta', .5, P('50 57 62 66 62 57 50 57 62 66 62 57 43 50 55 59 55 50 43 50 55 59 55 50 43 50 55 59 55 50 43 50 55 59 55 50 45 52 57 61 57 52 50 57 62 66 62 57')], ['klocka', .35, P('62:24 67:24')], ['flojt', .5, P('-:48 66:6 69:6 71:6 74:6 71:6 67:6 69:6 66:6')]] },
};
export function music(name) {
  if (!C) { pendingT = name; return; } if (cur && cur.name === name) return; clearInterval(timer); if (cur) { const g = cur.g; g.gain.setTargetAtTime(0, C.currentTime, .4); }
  cur = null; if (!name) return; const t = TR[name]; cur = { name, g: { gain: { setTargetAtTime() { } } }, t0: C.currentTime + .15, pos: t.parts.map(() => [0, 0]), step: 0 };
  timer = setInterval(() => {
    if (!cur || C.state !== 'running') return; const now = C.currentTime, lim = now + .35; if (cur.t0 + cur.step * t.st < now - 1) { const d = now - (cur.t0 + cur.step * t.st) + .1; cur.t0 += d; }
    t.parts.forEach(([ins, v, seq], i) => { const p = cur.pos[i]; for (let g = 0; g < 60; g++) { const tm = cur.t0 + p[1] * t.st; if (tm > lim) break; const [n, l] = seq[p[0]]; if (n && tm > now - .05) for (const k of [].concat(n)) I[ins](k, Math.max(tm, now), l * t.st, v * (.85 + Math.random() * .2)); p[1] += l; p[0] = (p[0] + 1) % seq.length; } });
    while (cur.t0 + cur.step * t.st < lim) { const tm = Math.max(now, cur.t0 + cur.step * t.st); if (t.drums) for (const d of t.drums) { const c = d[cur.step % d.length]; if (drum[c]) drum[c](tm, .8 + Math.random() * .2); } cur.step++; }
  }, 60);
}
// ---------- Bakgrundsljud ----------
let amb = [], ambT = 0, ambN = null;
export function ambience(name) {
  if (!C) { pendingA = name; return; } if (ambN === name) return; ambN = name; for (const a of amb) { a.g.gain.setTargetAtTime(0, C.currentTime, .3); a.s.stop(C.currentTime + 2); } amb = []; clearInterval(ambT); if (!name) return;
  const lay = (type, f, Q, v, lf, ld) => { const s = C.createBufferSource(), fl = C.createBiquadFilter(), g = C.createGain(), l = C.createOscillator(), lg = C.createGain(); s.buffer = noiseBuf; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = Q; g.gain.value = 0; g.gain.setTargetAtTime(v, C.currentTime, .8); l.frequency.value = lf; lg.gain.value = ld; l.connect(lg); lg.connect(fl.frequency); l.start(); s.connect(fl); fl.connect(g); g.connect(busA); s.start(); amb.push({ s, g }); };
  const every = (a, b, f) => { let nx = C.currentTime + a; ambT = setInterval(() => { if (C.state === 'running' && C.currentTime > nx) { nx = C.currentTime + a + Math.random() * (b - a); f(); } }, 300); };
  if (name === 'vinter') { lay('bandpass', 420, .8, .16, .09, 160); lay('lowpass', 180, .5, .22, .05, 40); every(9, 22, () => Math.random() < .5 ? sfx('mas', .22) : sfx('klocka', .25)); }
  if (name === 'blast') { lay('bandpass', 620, 1.1, .34, .17, 330); lay('lowpass', 200, .5, .35, .07, 60); }
  if (name === 'gang') { lay('lowpass', 120, 1, .4, .06, 30); every(1.4, 5, () => sfx('dropp')); }
  if (name === 'vatten') { lay('lowpass', 260, 2, .35, .13, 90); every(3, 8, () => sfx('bubbla', .4)); }
  if (name === 'var') { lay('highpass', 5200, .5, .012, .2, 400); every(1.2, 4, () => { const t = C.currentTime; let f = 2600 + Math.random() * 1600; for (let i = 0; i < 2 + Math.random() * 4; i++) osc('sine', f, f * (1.1 + Math.random() * .3), t + i * .11, .08, .05, busA, { wet: .4 }); }); }
  if (name === 'flod') { lay('lowpass', 420, 1, .9, .3, 160); lay('bandpass', 900, .6, .3, .5, 300); }
  if (name === 'eld') { lay('lowpass', 300, 1, .12, .4, 80); every(.25, 1.1, () => noise(C.currentTime, .02, .16 * Math.random() + .04, 'highpass', 2500, 2500, 1, busA)); }
}
// ---------- Effekter ----------
export function sfx(n, v = 1, a = 0) {
  if (!C || C.state !== 'running') return; const t = C.currentTime, r = Math.random;
  switch (n) {
    case 'steg': noise(t, .09, .16 * v, 'bandpass', 1500 + r() * 900, 700, .9); noise(t + .03, .06, .07 * v, 'highpass', 4000, 4000, .5); break;
    case 'stegsten': noise(t, .05, .2 * v, 'lowpass', 900 + r() * 300, 300, 1, busS, .25 * v); break;
    case 'hopp': osc('triangle', 260, 520, t, .16, .18 * v); break;
    case 'land': noise(t, .1, .25 * v, 'lowpass', 500, 200); break;
    case 'studs': osc('sine', 180, 620, t, .25, .35 * v); play(bellBuf(74), t, .35 * v, busS, { wet: .3 }); break;
    case 'mynt': osc('square', 988, 988, t, .07, .07 * v); osc('square', 1319, 1319, t + .07, .22, .07 * v, busS, { wet: .3 }); break;
    case 'klick': osc('triangle', 660, 520, t, .05, .14 * v); break;
    case 'blad': noise(t, .16, .12 * v, 'bandpass', 2600, 5200, .8); break;
    case 'aj': osc('sawtooth', 340, 120, t, .22, .16 * v, busS, { lp: 1200 }); noise(t, .1, .2 * v, 'lowpass', 700); break;
    case 'plask': noise(t, .6, .4 * v, 'lowpass', 2400, 260, .8, busS, .3, .02); break;
    case 'bubbla': for (let i = 0; i < 4; i++) osc('sine', 260 + r() * 300, 700 + r() * 500, t + i * .07 + r() * .04, .08, .07 * v); break;
    case 'dropp': osc('sine', 1300 + r() * 700, 700, t, .09, .1 * v, busS, { wet: .9 }); break;
    case 'dunk': osc('sine', 150, 55, t, .25, .5 * v); noise(t, .08, .3 * v, 'lowpass', 700, 200, 1, busS, .2); break;
    case 'bult': noise(t, .14, .35 * v, 'bandpass', 900, 3000, 1.5); osc('triangle', 190, 90, t, .12, .35 * v); break;
    case 'traff': noise(t, .07, .45 * v, 'bandpass', 1100, 500, 1.4); osc('triangle', 300, 120, t, .12, .35 * v); break;
    case 'ratt': [72, 76, 79, 84].forEach((m, i) => play(pluckBuf(m, .6, 1.2), t + i * .07, .4 * v, busS, { wet: .3 })); break;
    case 'fel': osc('triangle', 233, 220, t, .18, .22 * v); osc('triangle', 185, 170, t + .16, .3, .22 * v); break;
    case 'fanfar': [[62, 0], [66, .14], [69, .28], [74, .42], [69, .62], [74, .76], [78, .76], [81, .76]].forEach(([m, d]) => { osc('sawtooth', hz(m), hz(m), t + d, d > .7 ? 1.3 : .2, .1 * v, busS, { lp: 2400, wet: .5, att: .02 }); play(pluckBuf(m, .6, 2), t + d, .3 * v, busS); }); break;
    case 'klocka': play(bellBuf(a || 52), t, .6 * v, busS, { wet: .8 }); break;
    case 'aska': noise(t, 1.9, .9 * v, 'lowpass', 2600, 60, .6, busS, .6); noise(t, .09, .7 * v, 'highpass', 2500); break;
    case 'mur': osc('sawtooth', 62, 41, t, 1.4, .3 * v, busS, { lp: 210, wet: .5, att: .2 }); noise(t, 1.2, .24 * v, 'lowpass', 240, 90, 1, busS, .4, .15); break;
    case 'mas': for (let i = 0; i < 3; i++) osc('sawtooth', 1150 + r() * 80, 690, t + i * .26, .22, .1 * v, busS, { lp: 2600, wet: .7, att: .03 }); break;
    case 'mjau': osc('sawtooth', 520 + r() * 120, 760, t, .16, .1 * v, busS, { lp: 1900, att: .05 }); osc('sawtooth', 760, 430, t + .15, .35, .11 * v, busS, { lp: 1500, att: .02, wet: .2 }); break;
    case 'spinn': for (let i = 0; i < 14; i++) noise(t + i * .045, .035, .16 * v, 'lowpass', 260, 200, 3); break;
    case 'ping': osc('sine', 1180, 1160, t, 1.5, .22 * v, busS, { wet: .9 }); break;
    case 'eko': osc('sine', 1180, 1160, t, .5, .13 * v, busS, { wet: .9 }); break;
    case 'tand': noise(t, .03, .3 * v, 'highpass', 3000); osc('square', 1800, 900, t, .03, .06 * v); break;
    case 'dorr': noise(t, .9, .3 * v, 'bandpass', 260, 420, 5, busS, .5, .1); osc('sawtooth', 92, 140, t, .8, .08 * v, busS, { lp: 600, att: .1 }); break;
    case 'viska': noise(t, 1.1, .16 * v, 'bandpass', 1700, 2600, 5, busS, .9, .3); break;
    case 'hjarta': osc('sine', 62, 40, t, .16, .8 * v); osc('sine', 56, 38, t + .2, .16, .55 * v); break;
    case 'gitarr': { const m = a || 40; for (const q of [0, 7, 12]) { const o = C.createOscillator(), w = C.createWaveShaper(), g = C.createGain(), f = C.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = hz(m + q); const cv = new Float32Array(256); for (let i = 0; i < 256; i++) cv[i] = Math.tanh((i / 128 - 1) * 9); w.curve = cv; f.frequency.value = 2600; g.gain.setValueAtTime(.09 * v, t); g.gain.exponentialRampToValueAtTime(.001, t + .55); o.connect(w); w.connect(f); f.connect(g); g.connect(busS); const wt = C.createGain(); wt.gain.value = .3; g.connect(wt); wt.connect(rev); o.start(t); o.stop(t + .6); } break; }
    case 'mortel': noise(t, .1, .2 * v, 'bandpass', 700 + r() * 500, 900, 2); osc('sine', 330 + r() * 40, 300, t, .06, .1 * v); break;
    case 'puff': noise(t, .5, .3 * v, 'lowpass', 1600, 200, .7, busS, .2, .02); osc('sine', 300, 900, t, .3, .1 * v); break;
    case 'raket': noise(t, .7, .1 * v, 'bandpass', 900, 3600, 3); noise(t + .75, .9, .4 * v, 'lowpass', 1500, 120, .7, busS, .5); break;
    case 'tut': for (const m of [38, 45, 50]) osc('sawtooth', hz(m), hz(m), t, 1.8, .14 * v, busS, { lp: 520, att: .12, wet: .6 }); break;
    case 'sms': osc('sine', 1046, 1046, t, .1, .15 * v); osc('sine', 1568, 1568, t + .1, .2, .15 * v); break;
    case 'svep': noise(t, .35, .2 * v, 'bandpass', 500, 2600, 1, busS, .2, .06); break;
  }
}
// Pratljud: varje figur har sin egen röst
const VO = { kratt: ['square', 520, 180, 2200], toomas: ['sawtooth', 150, 40, 900], leo: ['triangle', 330, 70, 3000], apo: ['sawtooth', 190, 60, 1100], soldat: ['sawtooth', 135, 30, 800], punk: ['square', 210, 70, 1300], junker: ['sawtooth', 260, 110, 1500], vanake: ['sawtooth', 66, 14, 420], mamma: ['triangle', 300, 60, 2500], katt: ['triangle', 620, 160, 3000], munk: ['sine', 100, 20, 600], sal: ['triangle', 420, 200, 1400], folk: ['triangle', 230, 80, 2200], pojke: ['triangle', 360, 90, 3000] };
export function blip(who) { if (!C || C.state !== 'running') return; const [w, f, s, lp] = VO[who] || VO.folk, p = f + (Math.random() - .5) * s; osc(w, p, p * (.9 + Math.random() * .25), C.currentTime, .06, .075, busS, { lp, wet: who === 'vanake' || who === 'munk' ? .6 : 0 }); }
