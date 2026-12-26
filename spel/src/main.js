import { THREE, M, U, T, makeTextures, makeMaterials } from './gfx.js';
import * as UI from './ui.js';
import { save, store, load, wipe } from './save.js';
import { initAudio, opts, setVol, music, ambience, sfx, suspend } from './audio.js';
import { renderPortraits, LOOK } from './chars.js';
import { Hub } from './hub.js';
import { G, wait, tick } from './ctx.js';
import { LEVELS } from './levels.js';
import { Q } from './l_final.js';
import { walk, flow } from './city.js';

const cv = document.getElementById('c'); let had = false, lv = 0, fpsA = 60, fpsT = 0, stat = null, inLevel = null;
function quality() { // 0 finast … 3 snabbast. Auto börjar högt och sänker om det hackar.
  const q = save.q === 1 ? 0 : save.q === 2 ? 3 : lv, d = window.devicePixelRatio || 1; G.renderer.setPixelRatio(Math.min(d, [2, 1.6, 1.25, 1][q])); G.renderer.setSize(innerWidth, innerHeight, false); const sh = q < 3; if (G.hub) { G.hub.sun.castShadow = sh; const cast = q < 2; if (stat !== cast) { stat = cast; for (const m of G.hub.city.statics) m.castShadow = cast; } }
}
function resize() { G.w = innerWidth; G.h = innerHeight; quality(); if (G.cur) G.cur.resize(G.w, G.h); }
let last = 0; function frame(t) { requestAnimationFrame(frame); if (G.manual) return; const raw = (t - last) / 1000; last = t; const dt = Math.min(.05, raw); if (raw > 0 && raw < .5) { fpsA += (1 / raw - fpsA) * .03; fpsT += raw; if (fpsT > 5 && !save.q) { if (fpsA < 38 && lv < 3) { lv++; quality(); } fpsT = 0; fpsA = 60 * .5 + fpsA * .5; } } step(dt); render(); }
export function step(dt) { U.time.value += dt; tick(dt); if (G.cur && UI.state.block !== 2) G.cur.update(dt); UI.endFrame(); }
export function render() { if (G.cur) { if (G.cur.render) G.cur.render(G.renderer); else G.renderer.render(G.cur.scene, G.cur.camera); } }
export function setScene(s) { G.cur = s; s.resize(G.w, G.h); }

async function playLevel(k) {
  const L = LEVELS[k]; UI.clearInput(); G.hub.aim = null; if (L.pre) await L.pre(G.hub); sfx('dorr', .7); await UI.fade(true); UI.hint(null); const lev = new L.cls(L.opt); inLevel = lev; lev.enter(); setScene(lev); step(.016); await UI.fade(false);
  const r = await lev.done; inLevel = null; await UI.fade(true); UI.abort(); document.getElementById('ban')?.remove(); lev.dispose && lev.dispose(); G.timers.length = 0; const h = G.hub; setScene(h); h.enter({ at: L.at }); await UI.fade(false);
  if (r && r.ok) { save.stars[k] = Math.max(save.stars[k] || 0, r.stars || 1); store(); if (L.post) await L.post(h, r); }
}
UI.state.onPause = async () => { if (!G.cur || G.cur === title) return; if (UI.closeBook()) return; const r = await UI.pausePanel(!!inLevel); if (r === 1) { if (inLevel) inLevel.quit(); else { await UI.fade(true); UI.abort(); savePos(); showTitle(); await UI.fade(false); } } };
const savePos = () => { const h = G.hub; if (G.cur === h && save.stage > 0) { save.pos = [h.pos.x, h.pos.z, h.yaw]; store(); } };
setInterval(savePos, 4000);

// ---------- Startbild ----------
let title = null, ttl = null;
function showTitle() {
  const h = G.hub; UI.hud(false); music('stan'); ambience('vinter'); h.enter(); UI.hud(false); UI.mode('none'); h.refresh(); h.vane.root.visible = true; let a = 0; h.leo.root.visible = h.kratt.root.visible = false; h.mk.forEach(m => m.visible = false); h.trail.visible = false;
  h.cine = dt => { a += dt * .035; const t = a + 2.2, r = 62; h.camera.position.set(12 + Math.sin(t) * r, 27 + Math.sin(a * 2) * 3, 0 + Math.cos(t) * r); h.camera.lookAt(6 - Math.cos(t) * -14, 13, 2 + Math.sin(t) * -14); }; title = { scene: h.scene, camera: h.camera, update: d => { h.pos.set(6, 0, 3); h.update(d); }, resize: (w, q) => h.resize(w, q) }; setScene(title);
  ttl?.remove(); ttl = UI.el(`<div class="scr glas" id="title"><h1>Tallinn</h1><div class="s">Natten då Toomas klev ner</div><div class="r">${had && save.stage >= 0 && save.seen.started ? `<button class="btn" id="go">Fortsätt</button><button class="btn sec" id="look">Ändra utseende</button><button class="btn sec" id="new">Börja om</button>` : `<button class="btn" id="nw">Nytt äventyr</button>`}<button class="btn sec" id="bk">Resebok</button></div></div>`); document.getElementById('ui').append(ttl);
  const on = (id, f) => { const b = ttl.querySelector(id); if (b) b.onclick = () => { initAudio(); sfx('klick'); f(); }; }; on('#go', () => start(false)); on('#nw', () => maker(true)); on('#look', () => maker(false)); on('#bk', () => { UI.state.block = 0; UI.openBook(3); }); on('#new', async () => { const r = await UI.panel('Börja om?', '<p>Allt du har hittat i spelet försvinner. Dina bockar under ”På riktigt” sparas.</p>', [['Nej, behåll'], ['Ja, börja om', 'sec']]); if (r) { wipe(); had = false; for (const m of h.koh) m.visible = true; h.cats.forEach((c, i) => { h.scene.remove(c.root); }); h.buildCats(); maker(true); } });
}
function maker(fresh) {
  ttl?.remove(); const h = G.hub; h.leo.root.visible = true; let spin = .35; const px = -8, pz = 13.5; const show = () => { h.pos.set(px, 0, pz); h.setLeo(); h.leo.root.position.set(px, 0, pz); }; show();
  h.cine = dt => { spin += dt * .5; h.leo.root.rotation.y = Math.PI - .12 + Math.sin(spin) * .5; h.camera.position.set(px + 1.75, 1.45, pz - 4.1); h.camera.lookAt(px + 1.75, 1.12, pz); }; title.update = d => { h.pos.set(px, 0, pz); h.vel.set(0, 0, 0); h.update(d); };
  const hx = c => '#' + c.toString(16).padStart(6, '0'), sw = (k, l) => `<div class="sw" data-k="${k}">${l.map((c, i) => `<button data-i="${i}" class="${save.look[k] === i ? 'on' : ''}" style="background:${hx(c)}" aria-label="Färg ${i + 1}"></button>`).join('')}</div>`, tx = (k, l) => `<div class="sw tx" data-k="${k}">${l.map((c, i) => `<button data-i="${i}" class="${save.look[k] === i ? 'on' : ''}">${c}</button>`).join('')}</div>`, hats = [...LOOK.hat, ...(save.seen.hat4 ? ['Vakthatt'] : [])];
  const e = ttl = UI.el(`<div class="scr" id="mk"><div class="f"><h2>Så här ser jag ut</h2><label for="nm">Namn</label><input id="nm" maxlength="14" value="${save.name.replace(/"/g, '')}" autocomplete="off" spellcheck="false"><div class="lb">Hår</div>${tx('hair', LOOK.hair)}<div style="height:8px"></div>${sw('hairc', LOOK.hairc)}<div class="lb">På huvudet</div>${tx('hat', hats)}<div style="height:8px"></div>${sw('hatc', LOOK.hatc)}<div class="lb">Jacka</div>${sw('jacket', LOOK.jacket)}<div class="lb">Hud</div>${sw('skin', LOOK.skin)}<div style="height:18px"></div></div><div style="display:flex;align-items:flex-end;justify-content:flex-end;padding:0 6px 16px 0"><button class="btn" id="ok">${fresh ? 'Kliv av båten!' : 'Klart'}</button></div></div>`); document.getElementById('ui').append(e);
  e.querySelectorAll('.sw').forEach(s => s.onclick = ev => { const b = ev.target.closest('button'); if (!b) return; save.look[s.dataset.k] = +b.dataset.i; s.querySelectorAll('button').forEach(q => q.classList.toggle('on', q === b)); sfx('klick'); show(); }); const nm = e.querySelector('#nm'); nm.oninput = () => { save.name = nm.value.replace(/[<>&{}]/g, '').trim() || 'Leo'; }; nm.onkeydown = ev => { if (ev.key === 'Enter') nm.blur(); };
  e.querySelector('#ok').onclick = () => { nm.blur(); store(); sfx('fanfar', .6); renderPortraits(UI.portraits, save.look, ['leo']); start(fresh); };
}
async function start(fresh) {
  console.log('KLIVER AV BÅTEN');
  await UI.fade(true); ttl?.remove(); const h = G.hub; h.cine = null; h.leo.root.visible = h.kratt.root.visible = h.trail.visible = true; save.seen.started = 1; had = true; store(); if (save.stage === 0) { h.kratt.root.position.set(139, 0, -274); h.enter({}); h.warp(192, -283, -Math.PI / 2 - .1); h.kratt.root.position.set(139, 0, -274); } else { const p = save.pos || [-4, 12, Math.PI]; h.enter({ at: p }); }
  setScene(h); await UI.fade(false); if (fresh) { sfx('tut'); UI.banner('Tallinn', 'En vinterkväll i Estland'); await wait(3); await UI.sms('Mamma', 'Jag checkar in på hotellet vid Rådhustorget. Gå du i förväg och kolla in stan, så ses vi där till middagen! Kram'); UI.hint('Dra med vänster tumme för att gå. Dra med höger för att se dig omkring.', 8000); } else if (save.stage === 4) { save.stage = 3; h.refresh(); }
}
// ---------- Start ----------
function boot() {
  const lod = UI.el('<div id="lod"><h1>Tallinn</h1><p>Bygger 700 år av stad…</p></div>'); document.getElementById('ui').append(lod); had = load(); opts.music = save.music; opts.sfx = save.sfx;
  setTimeout(() => { try {
    G.renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); const r = G.renderer; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; makeTextures(); makeMaterials(); renderPortraits(UI.portraits, save.look); UI.initUI(); document.getElementById('ui').append(lod); const h = G.hub = new Hub(); h.onQuest = playLevel; resize(); showTitle(); step(.016); render(); lod.remove(); addEventListener('resize', resize); addEventListener('quality', () => { if (!save.q) lv = 0; quality(); }); requestAnimationFrame(frame); window.READY = 1; console.log('SPELET ÄR IGÅNG');
  } catch (err) { console.error(err); lod.innerHTML = `<h1>Hoppsan</h1><p>Spelet kunde inte starta: ${String(err.message || err)}</p>`; } }, 60);
}
document.addEventListener('visibilitychange', () => { suspend(document.hidden); if (document.hidden) savePos(); });
window.appBack = () => { if (UI.closeBook()) return true; if (document.getElementById('pp')) { document.querySelector('#pp #a').click(); return true; } if (G.cur && G.cur !== title && !UI.state.block) { UI.state.onPause(); return true; } if (G.cur !== title) return true; return false; };
window.T_ = { G, UI, U, step, render, save: () => save, play: k => playLevel(k), start, THREE, setScene, wait, Q, walk, flow };
boot();
