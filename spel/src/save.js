const K = 'tallinn-toomas-1';
const base = () => ({ v: 1, name: 'Leo', look: { skin: 1, hair: 1, hairc: 1, jacket: 0, hat: 0, hatc: 1 }, stage: 0, items: {}, facts: [], words: [], real: [], cats: [], kohuke: [], stars: {}, pos: null, music: .8, sfx: 1, q: 0, seen: {} });
export let save = base();
export function load() { try { const d = JSON.parse(localStorage.getItem(K)); if (d && d.v === 1) { const b = base(); save = Object.assign(b, d, { look: Object.assign(b.look, d.look) }); return true; } } catch { } return false; }
export function store() { try { localStorage.setItem(K, JSON.stringify(save)); } catch { } }
export function wipe() { const r = save.real, m = save.music, s = save.sfx, q = save.q; save = base(); save.real = r; save.music = m; save.sfx = s; save.q = q; store(); }
