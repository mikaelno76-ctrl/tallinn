// Allt som ligger ovanpå 3D-bilden: knappar, dialoger, resebok, menyer.
import { sfx, blip, initAudio, opts, setVol } from './audio.js';
import { save, store, wipe } from './save.js';
import { SIGHTS, WORDS, REAL } from './data.js';

const $ = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
export const el = $;
const S = (b, vb = '0 0 32 32') => `<svg viewBox="${vb}" aria-hidden="true">${b}</svg>`;
export const IC = {
  flag: S('<path d="M7 3v26" stroke="#e9d6b0" stroke-width="3" stroke-linecap="round"/><path d="M8 5h19l-6 6 6 6H8z" fill="#d2603f"/>'),
  sword: S('<path d="M25 3l3 1 0 3L13 22l-4-4z" fill="#dfe8f7"/><path d="M6 16l10 10" stroke="#ffb84d" stroke-width="3.4" stroke-linecap="round"/><path d="M10 22l-6 6" stroke="#8a5a2c" stroke-width="4" stroke-linecap="round"/>'),
  heart: S('<path d="M16 28C3 18 4 6 11 6c3 0 5 3 5 4 0-1 2-4 5-4 7 0 8 12-5 22z" fill="#ef5a5a"/><path d="M9 11c0-2 1-3 3-3" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>'),
  compass: S('<circle cx="16" cy="16" r="12" fill="#1a2a55" stroke="#ffb84d" stroke-width="3"/><path d="M16 6l4 10h-8z" fill="#ef5a5a"/><path d="M16 26l-4-10h8z" fill="#eef4ff"/>'),
  hat: S('<path d="M3 22c6 5 20 5 26 0-3-1-5-2-6-4L20 9c-3-3-8-1-9 1l-2 8c-1 2-3 3-6 4z" fill="#7b3f2a"/><path d="M19 11c4-8 9-8 10-7-1 6-5 9-9 11z" fill="#ffb84d"/>'),
  kohuke: S('<rect x="4" y="9" width="24" height="14" rx="4" fill="#5a2d17"/><path d="M7 12h18" stroke="#8d5230" stroke-width="2.4" stroke-linecap="round"/><path d="M22 9h2a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4h-2z" fill="#fff7e6"/>'),
  cat: S('<path d="M6 13L5 3l7 5h8l7-5-1 10c3 9-4 15-10 15S3 22 6 13z" fill="#f0a24a"/><circle cx="12" cy="16" r="2" fill="#1b1530"/><circle cx="20" cy="16" r="2" fill="#1b1530"/><path d="M14 21h4l-2 2z" fill="#d2603f"/>'),
  book: S('<path d="M4 6c5-2 9-1 12 2 3-3 7-4 12-2v20c-5-2-9-1-12 2-3-3-7-4-12-2z" fill="none" stroke="#fff" stroke-width="2.6" stroke-linejoin="round"/><path d="M16 8v19" stroke="#fff" stroke-width="2.6"/>'),
  pause: S('<path d="M11 7v18M21 7v18" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>'),
  jump: S('<path d="M16 26V8M8 15l8-8 8 8" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
  left: S('<path d="M20 6L9 16l11 10" stroke="currentColor" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
  right: S('<path d="M12 6l11 10-11 10" stroke="currentColor" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
  lamp: S('<path d="M9 5h14l-3 9v13h-8V14z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M16 18v3" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>'),
  star: S('<path d="M16 2l4.2 9.4 10 1-7.6 6.7 2.3 10L16 24l-8.900 5.100 2.300-10L1.800 12.400l10-1z" fill="#ffb84d"/>'),
  ord: S('<path d="M4 6h24v16H15l-7 6v-6H4z" fill="#7cc4ab"/><path d="M9 12h14M9 16.500h9" stroke="#0d1733" stroke-width="2.400" stroke-linecap="round"/>'),
  ping: S('<circle cx="16" cy="16" r="3.500" fill="currentColor"/><path d="M8 8a11 11 0 0 0 0 16M24 8a11 11 0 0 1 0 16" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/>'),
  next: S('<path d="M4 9l12 13L28 9" fill="none" stroke="#ffb84d" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'),
};
export const NAMES = { kratt: 'Kratt', toomas: 'Vana Toomas', apo: 'Apotekare Burchart', soldat: 'Soldaten Karl', punk: 'Punk-Priit', munk: 'Munken', junker: 'Junker Kaspar', vanake: 'Gubben från Ülemiste', mamma: 'Mamma', katt: 'Katt', sal: 'Sälen Viiger', pojke: 'Toomas som ung', folk: 'Marknadsgumman', ande: 'Brunnsanden', vakt: 'Museivakten' };
export const portraits = {};
const ui = () => document.getElementById('ui');

export const input = { x: 0, y: 0, lx: 0, ly: 0, jump: false, jumpP: false, act: false, actP: false, sec: false, secP: false, tap: null, down: false };
const keys = {};
let H = {}, token = 0, stickId = null, lookId = null, sx = 0, sy = 0, lx = 0, ly = 0, tapT = 0, mv = 0;
export const state = { block: 0, onPause: null, mode: 'walk' };

export function initUI() {
  const root = ui();
  root.append(H.hud = $(`<div id="hud" class="hide"><div id="quest"></div><div id="bar" class="hide"></div>
    <div id="tr"><div id="items"></div><div id="kcount"></div><button class="ic" id="bBook" aria-label="Reseboken">${IC.book}</button><button class="ic" id="bPause" aria-label="Paus">${IC.pause}</button></div>
    <div id="stick"><i></i></div><div id="pads" class="hide"><button class="big" id="pL" aria-label="Vänster">${IC.left}</button><button class="big" id="pR" aria-label="Höger">${IC.right}</button></div>
    <div id="right"><button class="big small hide" id="bSec"></button><button class="big amber hide" id="bAct"></button><button class="big hide" id="bJump" aria-label="Hoppa">${IC.jump}</button></div></div>`));
  root.append($('<div id="toasts"></div>'), H.fade = $('<div id="fade"></div>'));
  for (const k of ['quest', 'bar', 'items', 'kcount', 'stick', 'pads', 'bSec', 'bAct', 'bJump']) H[k] = document.getElementById(k);
  document.getElementById('bBook').onclick = () => { sfx('blad'); openBook(); };
  document.getElementById('bPause').onclick = () => { sfx('klick'); state.onPause && state.onPause(); };
  const hold = (b, f) => { const on = e => { e.preventDefault(); initAudio(); f(true); b.classList.add('on'); }, off = () => { f(false); b.classList.remove('on'); }; b.addEventListener('pointerdown', e => { try { b.setPointerCapture(e.pointerId); } catch { } on(e); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, off); };
  hold(H.bJump, v => { if (v) input.jumpP = true; input.jump = v; }); hold(H.bAct, v => { if (v) input.actP = true; input.act = v; }); hold(H.bSec, v => { if (v) input.secP = true; input.sec = v; });
  // Vänster/höger-plattan: man får glida mellan knapparna
  const pad = e => { const r = H.pads.getBoundingClientRect(); return e.clientX < r.left + r.width / 2 ? -1 : 1; }, pv = v => { input.x = v; document.getElementById('pL').classList.toggle('on', v < 0); document.getElementById('pR').classList.toggle('on', v > 0); };
  H.pads.addEventListener('pointerdown', e => { e.preventDefault(); H.pads.setPointerCapture(e.pointerId); pv(pad(e)); }); H.pads.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') pv(pad(e)); });
  for (const n of ['pointerup', 'pointercancel']) H.pads.addEventListener(n, () => pv(0));
  const c = document.getElementById('c');
  c.addEventListener('pointerdown', e => {
    initAudio(); input.down = true; input.px = e.clientX; input.py = e.clientY;
    if (state.mode === 'walk' && e.clientX < innerWidth * .44 && stickId === null) { stickId = e.pointerId; sx = e.clientX; sy = e.clientY; H.stick.classList.add('act'); H.stick.style.cssText = `left:${sx}px;top:${sy}px;bottom:auto`; }
    else if (lookId === null) { lookId = e.pointerId; lx = e.clientX; ly = e.clientY; tapT = performance.now(); mv = 0; }
    try { c.setPointerCapture(e.pointerId); } catch { }
  });
  c.addEventListener('pointermove', e => {
    if (e.pointerId === stickId) { let dx = e.clientX - sx, dy = e.clientY - sy; const l = Math.hypot(dx, dy), m = 48; if (l > m) { dx *= m / l; dy *= m / l; } input.x = dx / m; input.y = dy / m; H.stick.firstElementChild.style.transform = `translate(${dx}px,${dy}px)`; }
    if (e.pointerId === lookId) { input.lx += e.clientX - lx; input.ly += e.clientY - ly; mv += Math.abs(e.clientX - lx) + Math.abs(e.clientY - ly); lx = e.clientX; ly = e.clientY; input.px = lx; input.py = ly; }
  });
  const up = e => {
    if (e.pointerId === stickId) { stickId = null; input.x = input.y = 0; H.stick.classList.remove('act'); H.stick.style.cssText = ''; H.stick.firstElementChild.style.transform = ''; }
    if (e.pointerId === lookId) { lookId = null; input.down = false; if (mv < 12 && performance.now() - tapT < 420) input.tap = [e.clientX, e.clientY]; }
  };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.repeat) return; keys[e.code] = 1; if (e.code === 'Space' || e.code === 'ArrowUp' && state.mode === 'plat') { input.jumpP = true; input.jump = true; } if (e.code === 'KeyE' || e.code === 'Enter') { input.actP = true; input.act = true; } if (e.code === 'KeyQ') { input.secP = true; } if (e.code === 'Escape' && state.onPause) state.onPause(); });
  addEventListener('keyup', e => { keys[e.code] = 0; if (e.code === 'Space' || e.code === 'ArrowUp') input.jump = false; if (e.code === 'KeyE' || e.code === 'Enter') input.act = false; });
  document.addEventListener('contextmenu', e => e.preventDefault());
}
export function keyAxis() { const x = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0), y = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0); return x || y ? [x, y] : null; }
export function endFrame() { input.jumpP = input.actP = input.secP = false; input.lx = input.ly = 0; input.tap = null; }
export function clearInput() { input.x = input.y = 0; input.jump = input.act = input.sec = false; endFrame(); }

// ---------- HUD ----------
export function hud(on) { H.hud.classList.toggle('hide', !on); }
export function mode(m, o = {}) { // walk, plat, aim, none
  state.mode = m; H.stick.classList.toggle('hide', m !== 'walk'); H.pads.classList.toggle('hide', m !== 'plat'); H.bJump.classList.toggle('hide', !(m === 'plat' || o.jump)); act(null); sec(o.sec || null); document.getElementById('bBook').classList.toggle('hide', !o.book); H.items.classList.toggle('hide', !o.book); H.kcount.classList.toggle('hide', !o.book); if (!o.keepBar) bar(null); clearInput();
}
let actL = null; export function act(label) { if (label === actL) return; actL = label; H.bAct.classList.toggle('hide', !label); if (label) H.bAct.innerHTML = label; }
export function sec(label) { H.bSec.classList.toggle('hide', !label); if (label) H.bSec.innerHTML = label; }
export function quest(t, s = '') { H.quest.innerHTML = t ? `<i></i><div><b>${t}</b><span>${s}</span></div>` : ''; }
export function items() { const it = save.items; H.items.innerHTML = ['flag', 'sword', 'heart', 'compass', 'hat'].map(k => IC[k].replace('<svg', `<svg class="${it[k] ? 'on' : ''}"`)).join(''); H.kcount.innerHTML = IC.kohuke + save.kohuke.length; }
export function bar(o) { H.bar.classList.toggle('hide', !o); if (!o) return; H.bar.innerHTML = (o.label ? `<span>${o.label}</span>` : '') + (o.v != null ? `<div class="m"><i style="width:${Math.max(0, Math.min(1, o.v)) * 100}%;${o.c ? 'background:' + o.c : ''}"></i></div>` : '') + (o.hp != null ? `<div class="h">${Array.from({ length: o.max || 3 }, (_, i) => IC.heart.replace('<svg', `<svg class="${i < o.hp ? '' : 'off'}"`)).join('')}</div>` : '') + (o.after ? `<span>${o.after}</span>` : ''); }
export function toast(icon, t, s = '', ms = 3600) { const e = $(`<div class="toast">${IC[icon] || ''}<div><b>${t}</b>${s ? `<span>${s}</span>` : ''}</div></div>`), b = document.getElementById('toasts'); b.append(e); while (b.children.length > 2) b.firstChild.remove(); setTimeout(() => e.remove(), ms); }
export function banner(t, s = '', ms = 2600) { document.getElementById('ban')?.remove(); const e = $(`<div id="ban" class="fin"><h2>${t}</h2><p>${s}</p></div>`); ui().append(e); setTimeout(() => { e.style.transition = 'opacity .6s'; e.style.opacity = 0; setTimeout(() => e.remove(), 650); }, ms); }
let hintT = 0; export function hint(t, ms = 5200) { document.getElementById('hint')?.remove(); clearTimeout(hintT); if (!t) return; ui().append($(`<div id="hint" class="fin">${t}</div>`)); if (ms) hintT = setTimeout(() => hint(null), ms); }
export function fade(on) { H.fade.style.opacity = on ? 1 : 0; return new Promise(r => setTimeout(r, on ? 470 : 200)); }
export function sms(who, text) { return new Promise(res => { sfx('sms'); document.getElementById('sms')?.remove(); const e = $(`<button id="sms" class="fin" style="text-align:left"><b>${who}</b><br>${text}</button>`); ui().append(e); let d = 0; const f = () => { if (d) return; d = 1; e.remove(); res(); }; e.onclick = f; setTimeout(f, 7500); }); }

// ---------- Dialog ----------
export const fast = { v: false };
export function abort() { token++; document.getElementById('dlg')?.remove(); document.getElementById('sms')?.remove(); hint(null); state.block = 0; }
function dlg(who, text, optsL) {
  const my = ++token; document.getElementById('dlg')?.remove(); state.block = 1; clearInput(); hint(null);
  const name = who === 'leo' ? save.name : (NAMES[who] || who), p = portraits[who] ? `<img class="p" src="${portraits[who]}" alt="">` : '';
  const e = $(`<div id="dlg" role="dialog"${p ? '' : ' style="padding-left:22px"'}>${p}<h3>${name}</h3><p></p><div class="o"></div></div>`); ui().append(e); const P = e.querySelector('p'), O = e.querySelector('.o');
  return new Promise(res => {
    let i = 0, done = false; const full = text.replace(/\{namn\}/g, save.name);
    const fin = () => { if (done) return; done = true; clearInterval(iv); P.textContent = full; if (optsL) optsL.forEach((o, k) => { const b = $(`<button class="btn${k % 2 ? ' sec' : ''}">${o}</button>`); b.onclick = ev => { ev.stopPropagation(); if (my !== token) return; sfx('klick'); close(k); }; O.append(b); }); else e.append($(`<span class="n">${IC.next}</span>`)); };
    const close = v => { if (my !== token) return; e.remove(); state.block = 0; clearInput(); res(v); };
    P.innerHTML = `<span></span><span style="opacity:0">${full}</span>`; const [a, b] = P.children;
    const iv = setInterval(() => { if (my !== token) return clearInterval(iv); i += 2; a.textContent = full.slice(0, i); b.textContent = full.slice(i); if (i % 4 === 0 && /\p{L}/u.test(full[i] || '')) blip(who); if (i >= full.length) fin(); }, 34);
    const t0 = performance.now(); e.addEventListener('pointerup', () => { initAudio(); if (performance.now() - t0 < 180) return; if (!done) fin(); else if (!optsL) { sfx('klick', .6); close(); } });
    if (fast.v) { fin(); setTimeout(() => close(optsL ? (typeof fast.v === 'function' ? fast.v(full, optsL) : 0) : undefined), 5); }
    kb = () => { if (!done) fin(); else if (!optsL) close(); };
  });
}
let kb = null; addEventListener('keydown', e => { if ((e.code === 'Space' || e.code === 'Enter') && document.getElementById('dlg') && !e.repeat && kb) { e.stopPropagation(); kb(); } }, true);
export const say = (w, t) => dlg(w, t); export const ask = (w, t, o) => dlg(w, t, o);
export async function talk(list) { for (const [w, t] of list) await say(w, t); }

// ---------- Panel ----------
export function panel(title, html, btns, cls = 'panel') { // knappar: [[text, klass]] -> index
  const my = ++token; document.getElementById('dlg')?.remove(); state.block = 1; clearInput();
  return new Promise(res => { const e = $(`<div class="${cls} fin"><h2>${title}</h2>${html}<div class="r"></div></div>`), r = e.querySelector('.r'); btns.forEach(([t, c], i) => { const b = $(`<button class="btn ${c || ''}">${t}</button>`); b.onclick = () => { sfx('klick'); e.remove(); state.block = 0; clearInput(); if (my === token) res(i); }; r.append(b); }); ui().append(e); if (fast.v) setTimeout(() => r.firstChild.click(), 5); });
}
export const stars = n => `<div class="stars">${[0, 1, 2].map(i => IC.star.replace('<svg', `<svg class="${i < n ? '' : 'off'}"`)).join('')}</div>`;
export function pausePanel(inLevel) {
  return new Promise(res => {
    if (document.getElementById('pp')) return; const prev = state.block; state.block = 2; clearInput();
    const e = $(`<div class="panel fin" id="pp" style="z-index:20"><h2>Paus</h2><div class="rng"><span>Musik</span><input type="range" min="0" max="1" step=".05" value="${opts.music}" aria-label="Musik"></div><div class="rng"><span>Ljud</span><input type="range" min="0" max="1" step=".05" value="${opts.sfx}" aria-label="Ljud"></div>
      <div class="rng"><span>Bild</span><button class="btn sec sm" id="ql">${['Auto', 'Finast', 'Snabbast'][save.q || 0]}</button></div><div class="r"><button class="btn" id="a">Fortsätt</button>${inLevel ? '<button class="btn sec" id="b">Tillbaka till stan</button>' : '<button class="btn sec" id="b">Till startbilden</button>'}</div></div>`);
    ui().append(e); const [m, s] = e.querySelectorAll('input'); m.oninput = () => { opts.music = +m.value; save.music = opts.music; setVol(); }; s.oninput = () => { opts.sfx = +s.value; save.sfx = opts.sfx; setVol(); }; s.onchange = () => sfx('mynt');
    const q = e.querySelector('#ql'); q.onclick = () => { save.q = ((save.q || 0) + 1) % 3; q.textContent = ['Auto', 'Finast', 'Snabbast'][save.q]; store(); dispatchEvent(new Event('quality')); };
    const c = v => { store(); sfx('klick'); e.remove(); state.block = prev === 2 ? 0 : prev; clearInput(); res(v); }; e.querySelector('#a').onclick = () => c(0); e.querySelector('#b').onclick = () => c(1);
  });
}

// ---------- Reseboken ----------
let mapDraw = null; export function setMapDraw(f) { mapDraw = f; }
export function openBook(tab = 0) {
  if (state.block || document.getElementById('book')) return; state.block = 1; clearInput();
  const e = $(`<div class="scr fin" id="book"><div class="tabs">${['Karta', 'Platser', 'Estniska', 'På riktigt'].map((t, i) => `<button data-t="${i}">${t}</button>`).join('')}<button class="btn sm x">Stäng</button></div><div class="pg"></div></div>`); ui().append(e); const pg = e.querySelector('.pg');
  const show = i => {
    e.querySelectorAll('[data-t]').forEach((b, k) => b.classList.toggle('on', k === i)); pg.innerHTML = ''; pg.scrollTop = 0;
    if (i === 0) { const c = document.createElement('canvas'), r = pg.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); const h = r.height - 4, w = Math.min(r.width, h * 1.9); c.width = w * d; c.height = h * d; c.style.width = w + 'px'; c.style.height = h + 'px'; pg.append(c); mapDraw && mapDraw(c.getContext('2d'), c.width, c.height, d); }
    if (i === 1) pg.innerHTML = `<p style="margin:0 2px 9px">Du har hittat <b>${save.facts.length} av ${SIGHTS.length}</b> platser. Läs skyltarna i stan för att låsa upp fler.</p><div class="cards">${SIGHTS.map(s => save.facts.includes(s.id) ? `<div class="card"><h3>${s.et}</h3><small>${s.sv}</small><p>${s.txt}</p></div>` : `<div class="card lock"><h3>${s.sv}</h3><p>Inte besökt än</p></div>`).join('')}</div>`;
    if (i === 2) pg.innerHTML = save.words.length ? `<div class="words">${WORDS.filter(w => save.words.includes(w[0])).map(w => `<div><b>${w[0]}</b> – ${w[1]}<br><i>låter som ”${w[2]}”</i></div>`).join('')}</div>` : '<p>Här samlas alla estniska ord du lär dig på vägen.</p>';
    if (i === 3) { pg.innerHTML = `<p style="margin:0 2px 6px">Uppdrag i <b>riktiga</b> Tallinn. Bocka av när du har gjort dem!</p><div class="real">${REAL.map((t, k) => `<button class="${save.real.includes(k) ? 'on' : ''}" data-r="${k}"><i></i><span>${t}</span></button>`).join('')}</div>`; pg.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { const k = +b.dataset.r, on = save.real.includes(k); save.real = on ? save.real.filter(q => q !== k) : [...save.real, k]; b.classList.toggle('on', !on); sfx(on ? 'klick' : 'ratt'); store(); }); }
  };
  e.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { sfx('blad'); show(+b.dataset.t); }); e.querySelector('.x').onclick = () => closeBook(); show(tab);
}
export function closeBook() { const b = document.getElementById('book'); if (!b) return false; sfx('blad'); b.remove(); state.block = 0; clearInput(); return true; }

export function learnWord(w) { if (save.words.includes(w)) return; const d = WORDS.find(q => q[0] === w); if (!d) return; save.words.push(w); store(); toast('ord', `${d[0]} = ${d[1]}`, `Låter som ”${d[2]}”`, 4600); }
export { save, store, wipe };
