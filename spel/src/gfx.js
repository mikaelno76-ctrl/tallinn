// Grafikgrunden: geometribyggare, ritade texturer, material med snö och lyktsken.
import * as THREE from 'three';
export { THREE };

export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export function dampAngle(a, b, k, dt) { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * (1 - Math.exp(-k * dt)); }

const _c = new THREE.Color(), _v = new THREE.Vector3(), _n = new THREE.Vector3();
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Samlar massor av former i en enda geometri (få ritanrop = snabbt på telefon)
export class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.b = []; this.i = []; this.m = new THREE.Matrix4(); this.nm = new THREE.Matrix3(); this.st = []; this.base = 0; this.uvs = 1; this.setM(this.m); }
  setM(m) { this.m = m.clone(); this.nm.getNormalMatrix(this.m); return this; }
  push(x = 0, y = 0, z = 0, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) {
    this.st.push(this.m.clone());
    const e = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), V(sx, sy, sz));
    return this.setM(this.m.clone().multiply(e));
  }
  pop() { return this.setM(this.st.pop()); }
  vert(x, y, z, nx, ny, nz, col, u, v) {
    _v.set(x, y, z).applyMatrix4(this.m); _n.set(nx, ny, nz).applyMatrix3(this.nm).normalize();
    this.p.push(_v.x, _v.y, _v.z); this.n.push(_n.x, _n.y, _n.z); this.c.push(col.r, col.g, col.b); this.u.push(u, v); this.b.push(this.base);
    return this.p.length / 3 - 1;
  }
  // a,b,c,d moturs sett utifrån
  quad(a, b, c, d, color, uv) {
    const col = _c.set(color), e1 = V(...b).sub(V(...a)), e2 = V(...d).sub(V(...a)), n = e1.clone().cross(V(...c).sub(V(...a))).normalize(), k = this.uvs;
    const L = e1.length() * k, H = e2.length() * k, w = uv || [0, 0, L, H], o = uv ? 0 : (a[0] + a[2]) * k * .37;
    const i0 = this.vert(...a, n.x, n.y, n.z, col, w[0] + o, w[1]), i1 = this.vert(...b, n.x, n.y, n.z, col, w[2] + o, w[1]), i2 = this.vert(...c, n.x, n.y, n.z, col, w[2] + o, w[3]), i3 = this.vert(...d, n.x, n.y, n.z, col, w[0] + o, w[3]);
    this.i.push(i0, i1, i2, i0, i2, i3); return this;
  }
  tri(a, b, c, color) {
    const col = _c.set(color), n = V(...b).sub(V(...a)).cross(V(...c).sub(V(...a))).normalize(), k = this.uvs;
    const h = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
    const uv = q => [Math.hypot(q[0] - a[0], q[2] - a[2]) * k, (q[1] - a[1]) * k];
    const i0 = this.vert(...a, n.x, n.y, n.z, col, 0, 0), i1 = this.vert(...b, n.x, n.y, n.z, col, ...uv(b)), i2 = this.vert(...c, n.x, n.y, n.z, col, ...uv(c));
    this.i.push(i0, i1, i2); return this;
  }
  // Låda: centrum i x/z, botten vid y
  box(x, y, z, w, h, d, color, o = {}) {
    const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2, y1 = y + h, t = o.taper || 0, tx = w / 2 * t, tz = d / 2 * t;
    const X0 = x0 + tx, X1 = x1 - tx, Z0 = z0 + tz, Z1 = z1 - tz;
    this.quad([x0, y, z1], [x1, y, z1], [X1, y1, Z1], [X0, y1, Z1], color);
    this.quad([x1, y, z0], [x0, y, z0], [X0, y1, Z0], [X1, y1, Z0], color);
    this.quad([x1, y, z1], [x1, y, z0], [X1, y1, Z0], [X1, y1, Z1], color);
    this.quad([x0, y, z0], [x0, y, z1], [X0, y1, Z1], [X0, y1, Z0], color);
    if (!o.noTop) this.quad([X0, y1, Z1], [X1, y1, Z1], [X1, y1, Z0], [X0, y1, Z0], o.top ?? color);
    if (o.bottom) this.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], color);
    return this;
  }
  // Sadeltak med nock längs z
  gable(x, y, z, w, h, d, color, over = .35, th = .22) {
    const x0 = x - w / 2 - over, x1 = x + w / 2 + over, z0 = z - d / 2 - over * .6, z1 = z + d / 2 + over * .6, k = h / (w / 2), ye = y - over * k, yt = y + h;
    for (const s of [1, -1]) {
      const X = s > 0 ? x1 : x0;
      const q = s > 0 ? [[X, ye, z1], [X, ye, z0], [x, yt, z0], [x, yt, z1]] : [[X, ye, z0], [X, ye, z1], [x, yt, z1], [x, yt, z0]];
      const up = q.map(p => [p[0], p[1] + th, p[2]]);
      this.quad(...up, color);
      this.quad(q[1], q[0], q[3], q[2], 0x4a3a34);
      this.quad(q[0], q[1], up[1], up[0], 0x5d4038);
    }
    for (const Z of [z0, z1]) for (const s of [1, -1]) {
      const X = s > 0 ? x1 : x0, a = [X, ye, Z], b = [x, yt, Z], f = (s > 0) === (Z === z1);
      const A = [X, ye + th, Z], B = [x, yt + th, Z];
      f ? this.quad(a, A, B, b, 0x6d4a40) : this.quad(b, B, A, a, 0x6d4a40);
    }
    return this;
  }
  hip(x, y, z, w, h, d, color, over = .3, ridge = 0) {
    const x0 = x - w / 2 - over, x1 = x + w / 2 + over, z0 = z - d / 2 - over, z1 = z + d / 2 + over, r = ridge * d / 2, yt = y + h;
    this.quad([x1, y, z1], [x1, y, z0], [x, yt, z - r], [x, yt, z + r], color); this.quad([x0, y, z0], [x0, y, z1], [x, yt, z + r], [x, yt, z - r], color);
    this.tri([x0, y, z1], [x1, y, z1], [x, yt, z + r], color); this.tri([x1, y, z0], [x0, y, z0], [x, yt, z - r], color);
    return this;
  }
  // Rotationskropp. prof=[[radie,y,färg?],...]
  lathe(x, z, prof, seg, color, o = {}) {
    const a0 = o.a0 || 0, a1 = o.a1 ?? Math.PI * 2, sm = o.smooth, N = prof.length, nr = [];
    for (let i = 0; i < N - 1; i++) { const dr = prof[i + 1][0] - prof[i][0], dy = prof[i + 1][1] - prof[i][1], l = Math.hypot(dr, dy) || 1; nr.push([dy / l, -dr / l]); }
    for (let i = 0; i < N - 1; i++) {
      const [r0, y0] = prof[i], [r1, y1] = prof[i + 1], col = _c.set(prof[i][2] ?? color).clone();
      if (r0 === r1 && y0 === y1) continue;
      const av = (p, q) => { const l = Math.hypot(p[0] + q[0], p[1] + q[1]) || 1; return [(p[0] + q[0]) / l, (p[1] + q[1]) / l]; };
      const na = sm && i > 0 ? av(nr[i], nr[i - 1]) : nr[i], nb = sm && i < N - 2 ? av(nr[i], nr[i + 1]) : nr[i];
      let pa = -1, pb = -1; const vl = Math.hypot(r1 - r0, y1 - y0) * this.uvs, v0 = y0 * this.uvs;
      for (let s = 0; s <= seg; s++) {
        const t = a0 + (a1 - a0) * s / seg, c = Math.cos(t), sn = Math.sin(t), off = o.facet ? (t - (a1 - a0) / seg / 2) : t;
        const u = t * Math.max(r0, r1) * this.uvs;
        const ia = this.vert(x + c * r0, y0, z - sn * r0, c * na[0], na[1], -sn * na[0], col, u, v0), ib = this.vert(x + c * r1, y1, z - sn * r1, c * nb[0], nb[1], -sn * nb[0], col, u, v0 + vl);
        if (s > 0) { if (r0 > 1e-5) this.i.push(pa, ia, ib); if (r1 > 1e-5) this.i.push(pa, ib, pb); }
        pa = ia; pb = ib;
      }
    }
    return this;
  }
  cyl(x, y, z, r0, r1, h, seg, color, cap = true) { const pr = [[r0, y], [r1, y + h]]; if (cap && r1 > 0) pr.push([0, y + h]); return this.lathe(x, z, pr, seg, color); }
  ball(x, y, z, rx, ry, rz, color, seg = 12, rot = 0, rrx = 0, rrz = 0) {
    this.push(x, y, z, rot, rx, ry, rz, rrx, rrz); const pr = [], R = Math.max(5, seg * .6 | 0);
    for (let i = 0; i <= R; i++) { const a = -Math.PI / 2 + Math.PI * i / R; pr.push([Math.max(0, Math.cos(a)), Math.sin(a)]); }
    this.lathe(0, 0, pr, seg, color, { smooth: true }); return this.pop();
  }
  // Kapsel mellan två punkter
  cap(a, b, r0, r1, color, seg = 9) {
    const A = V(...a), B = V(...b), d = B.clone().sub(A), L = d.length() || .001, q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize());
    this.st.push(this.m.clone()); this.setM(this.m.clone().multiply(new THREE.Matrix4().compose(A, q, V(1, 1, 1))));
    const pr = []; for (let i = 0; i <= 4; i++) { const t = -Math.PI / 2 + Math.PI / 2 * i / 4; pr.push([Math.max(0, Math.cos(t) * r0), Math.sin(t) * r0]); }
    for (let i = 0; i <= 4; i++) { const t = Math.PI / 2 * i / 4; pr.push([Math.max(0, Math.cos(t) * r1), L + Math.sin(t) * r1]); }
    this.lathe(0, 0, pr, seg, color, { smooth: true }); return this.pop();
  }
  torus(x, y, z, R, r, color, seg = 16, a1 = Math.PI * 2, rx = 0, ry = 0, rz = 0) {
    this.push(x, y, z, ry, 1, 1, 1, rx, rz); const col = _c.set(color).clone(), M = 7, idx = [];
    for (let i = 0; i <= seg; i++) for (let j = 0; j <= M; j++) { const a = a1 * i / seg, b = Math.PI * 2 * j / M, c = Math.cos(b), s = Math.sin(b); idx.push(this.vert(Math.cos(a) * (R + r * c), Math.sin(a) * (R + r * c), r * s, Math.cos(a) * c, Math.sin(a) * c, s, col, i / seg, j / M)); }
    for (let i = 0; i < seg; i++) for (let j = 0; j < M; j++) { const a = idx[i * (M + 1) + j], b = idx[(i + 1) * (M + 1) + j]; this.i.push(a, b, b + 1, a, b + 1, a + 1); }
    return this.pop();
  }
  get empty() { return !this.i.length; }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('aB', new THREE.Float32BufferAttribute(this.b, 1));
    g.setIndex(this.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1)); return g;
  }
}

// ---------- Ritade texturer ----------
export function canvas(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
function tex(c, rep = true, srgb = true) { const t = new THREE.CanvasTexture(c); if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const wrap = (S, x, y, r, f) => { for (const dx of [0, -S, S]) for (const dy of [0, -S, S]) if (x + dx > -r && x + dx < S + r && y + dy > -r && y + dy < S + r) f(x + dx, y + dy); };
function speckle(g, S, R, n, a) { for (let i = 0; i < n; i++) { const v = R() < .5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${a * R()})`; g.fillRect(R() * S, R() * S, 1 + R() * 2.5, 1 + R() * 2.5); } }

export const T = {};
export function makeTextures() {
  const R = rng(7);
  T.noise = tex(canvas(256, 256, (g, S) => {
    const id = g.createImageData(S, S), lat = {}; const h = (x, y, p) => lat[p + ',' + ((x % p + p) % p) + ',' + ((y % p + p) % p)] ??= R();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let v = 0, a = .5; for (const p of [8, 16, 32, 64]) { const fx = x / S * p, fy = y / S * p, ix = fx | 0, iy = fy | 0, tx = smooth(0, 1, fx - ix), ty = smooth(0, 1, fy - iy); v += a * lerp(lerp(h(ix, iy, p), h(ix + 1, iy, p), tx), lerp(h(ix, iy + 1, p), h(ix + 1, iy + 1, p), tx), ty); a *= .5; } const k = (y * S + x) * 4; id.data[k] = id.data[k + 1] = id.data[k + 2] = clamp(v * 272, 0, 255); id.data[k + 3] = 255; }
    g.putImageData(id, 0, 0);
  }), true, false);
  T.plaster = tex(canvas(256, 256, (g, S) => {
    g.fillStyle = '#f2f0ec'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 90; i++) { const r = 12 + R() * 40, v = R() < .55 ? '120,105,90' : '255,255,255'; wrap(S, R() * S, R() * S, r, (x, y) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${v},.13)`); q.addColorStop(1, `rgba(${v},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }); }
    speckle(g, S, R, 2600, .07);
  }));
  T.stone = tex(canvas(512, 512, (g, S) => {
    g.fillStyle = '#6c675e'; g.fillRect(0, 0, S, S); let y = 0; const rows = 14, rh = S / rows;
    for (let r = 0; r < rows; r++) { let x = -R() * 60; const st = x; while (x < S + st) { let w = 34 + R() * 62; if (x + w > S + st - 24) w = S + st - x; const v = 168 + R() * 62 | 0, t = R() * 14 | 0; for (const dx of [0, S]) { g.fillStyle = `rgb(${v + 4},${v - t * .2 | 0},${v - t - 8})`; g.beginPath(); g.roundRect(x + dx + 1.5, y + 1.5, w - 3, rh - 3, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x + dx + 3, y + 2, w - 7, 2.5); g.fillStyle = 'rgba(0,0,0,.13)'; g.fillRect(x + dx + 3, y + rh - 5, w - 7, 3); } x += w; } y += rh; }
    speckle(g, S, R, 9000, .1);
  }));
  T.roof = tex(canvas(256, 256, (g, S) => {
    g.fillStyle = '#5b5553'; g.fillRect(0, 0, S, S); const n = 8, w = S / n;
    for (let r = 0; r < n; r++) for (let c = -1; c <= n; c++) { const x = c * w + (r % 2) * w / 2, y = r * w, v = 205 + R() * 50 | 0; g.fillStyle = `rgb(${v},${v - 6},${v - 10})`; g.beginPath(); g.moveTo(x + 1, y); g.lineTo(x + w - 1, y); g.lineTo(x + w - 1, y + w * .62); g.quadraticCurveTo(x + w / 2, y + w * 1.12, x + 1, y + w * .62); g.fill(); const q = g.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, 'rgba(0,0,0,.28)'); q.addColorStop(.4, 'rgba(255,255,255,.12)'); q.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = q; g.fillRect(x + 1, y, w - 2, w * .8); }
  }));
  T.cobble = tex(canvas(512, 512, (g, S) => {
    g.fillStyle = '#a9b0be'; g.fillRect(0, 0, S, S); const n = 15, w = S / n;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const x = c * w + (r % 2) * w / 2 + (R() - .5) * 6 + w / 2, y = r * w + (R() - .5) * 6 + w / 2, a = w * (.36 + R() * .1), b = w * (.34 + R() * .1), v = 96 + R() * 60 | 0; wrap(S, x, y, w, (X, Y) => { g.fillStyle = `rgb(${v},${v},${v + 6})`; g.beginPath(); g.ellipse(X, Y, a, b, R(), 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.ellipse(X - 3, Y - 4, a * .6, b * .5, 0, 0, 7); g.fill(); }); }
    for (let i = 0; i < 70; i++) { const r = 14 + R() * 46; wrap(S, R() * S, R() * S, r, (x, y) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(226,234,248,.7)'); q.addColorStop(1, 'rgba(226,234,248,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }); }
    speckle(g, S, R, 5000, .1);
  }));
  T.wood = tex(canvas(256, 256, (g, S) => {
    for (let i = 0; i < 6; i++) { const v = 176 + R() * 60 | 0; g.fillStyle = `rgb(${v},${v - 8},${v - 18})`; g.fillRect(0, i * S / 6, S, S / 6); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, i * S / 6, S, 2.5); for (let k = 0; k < 9; k++) { g.strokeStyle = `rgba(60,35,15,${.08 + R() * .16})`; g.beginPath(); const y = i * S / 6 + 4 + R() * 34; g.moveTo(0, y); g.bezierCurveTo(S * .3, y + R() * 6 - 3, S * .6, y + R() * 6 - 3, S, y); g.stroke(); } }
  }));
  // Fönsteratlas 4×2: tända på övre raden, mörka på undre
  T.win = tex(canvas(512, 256, (g) => {
    for (let k = 0; k < 8; k++) {
      const x = (k % 4) * 128, y = (k >> 2) * 128, lit = k < 4; g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, 128, 128); g.clip();
      g.fillStyle = '#e9e4da'; g.fillRect(0, 0, 128, 128);
      const q = g.createLinearGradient(0, 8, 0, 120);
      if (lit) { q.addColorStop(0, ['#ffd98a', '#ffcf78', '#ffc66b', '#ffe2a6'][k]); q.addColorStop(1, ['#ff9d3a', '#ff8f33', '#f58a2e', '#ffb04e'][k]); } else { q.addColorStop(0, '#41598c'); q.addColorStop(1, '#141c36'); }
      g.fillStyle = q; g.fillRect(10, 10, 108, 108);
      if (k === 0) { g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(10, 10); g.quadraticCurveTo(46, 40, 14, 90); g.lineTo(10, 90); g.moveTo(118, 10); g.quadraticCurveTo(82, 40, 114, 90); g.lineTo(118, 90); g.fill(); }
      if (k === 1) { g.fillStyle = '#6b2f12'; for (let i = 0; i < 7; i++) { const h = 34 - Math.abs(i - 3) * 8; g.fillRect(30 + i * 11, 104 - h, 4, h); g.fillStyle = '#fffbe0'; g.beginPath(); g.ellipse(32 + i * 11, 98 - h, 4, 7, 0, 0, 7); g.fill(); g.fillStyle = '#6b2f12'; } g.fillRect(24, 102, 80, 6); }
      if (k === 2) { g.fillStyle = '#4a2410'; g.beginPath(); g.ellipse(64, 98, 17, 21, 0, 0, 7); g.arc(64, 74, 12, 0, 7); g.fill(); g.beginPath(); g.moveTo(53, 72); g.lineTo(54, 56); g.lineTo(63, 65); g.moveTo(75, 72); g.lineTo(74, 56); g.lineTo(65, 65); g.fill(); g.strokeStyle = '#4a2410'; g.lineWidth = 6; g.beginPath(); g.moveTo(80, 112); g.quadraticCurveTo(104, 104, 92, 80); g.stroke(); }
      if (k === 3) { g.fillStyle = '#7d3b14'; g.fillRect(48, 98, 32, 14); g.fillStyle = '#45702f'; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(64 + (i - 3) * 8, 84 - (i % 2) * 12, 6, 17, (i - 3) * .3, 0, 7); g.fill(); } }
      if (!lit) { g.fillStyle = 'rgba(190,215,255,.16)'; g.beginPath(); g.moveTo(20 + k * 4, 118); g.lineTo(60 + k * 4, 10); g.lineTo(84 + k * 4, 10); g.lineTo(44 + k * 4, 118); g.fill(); }
      g.fillStyle = '#f4f0e8'; g.fillRect(60, 8, 8, 112); g.fillRect(8, 46, 112, 7); g.strokeStyle = 'rgba(40,30,30,.5)'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, 125, 125); g.restore();
    }
  }), false);
  T.glow = tex(canvas(128, 128, (g) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.12, 'rgba(255,255,255,.75)'); q.addColorStop(.35, 'rgba(255,255,255,.22)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }), false);
  T.flake = tex(canvas(32, 32, (g) => { const q = g.createRadialGradient(16, 16, 0, 16, 16, 15); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.5, 'rgba(255,255,255,.8)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 32, 32); }), false);
  const blk = tex(canvas(4, 4, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 4, 4); }), false, false);
  U.lm.value = blk; U.noise.value = T.noise;
}

// ---------- Material ----------
export const U = { lm: { value: null }, lmR: { value: new THREE.Vector4(0, 0, 1, 1) }, warm: { value: 0 }, noise: { value: null }, dyn: { value: 0 }, snow: { value: 1 }, time: { value: 0 }, rim: { value: new THREE.Color(0x9db8ff) }, rimK: { value: .35 }, ping: { value: new THREE.Vector4(0, 0, -99, 0) } };
export function patch(mat, o = {}) {
  const { snow = 0, dyn = false, rim = false, ping = false } = o;
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uLm: U.lm, uLmR: U.lmR, uWarm: U.warm, uNoise: U.noise, uDyn: U.dyn, uSnow: U.snow, uRim: U.rim, uRimK: U.rimK, uPing: U.ping });
    s.vertexShader = `${dyn ? '' : 'attribute float aB;'}uniform float uDyn;varying vec3 vWP;varying vec3 vWN;varying float vB;\n` + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec4 wp_=vec4(transformed,1.);vec3 wn_=objectNormal;
      #ifdef USE_INSTANCING
        wp_=instanceMatrix*wp_;wn_=mat3(instanceMatrix)*wn_;
      #endif
      vWP=(modelMatrix*wp_).xyz;vWN=normalize(mat3(modelMatrix)*wn_);vB=${dyn ? 'uDyn' : 'aB'};`);
    s.fragmentShader = 'uniform sampler2D uLm,uNoise;uniform vec4 uLmR,uPing;uniform float uWarm,uSnow,uRimK;uniform vec3 uRim;varying vec3 vWP;varying vec3 vWN;varying float vB;\n' + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${snow ? `float sn_=texture2D(uNoise,vWP.xz*.09+vWP.y*.013).r*.6+texture2D(uNoise,vWP.xz*.41).r*.4;
        float sk_=smoothstep(${o.soft ? '.30,.74' : '.36,.62'},vWN.y*${snow.toFixed(2)}+(sn_-.5)*${o.soft ? '1.0' : '1.15'})*uSnow${o.soft ? '*(.72+.4*texture2D(map,vMapUv).r)' : ''};diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.87,1.),sk_);` : ''}`)
      .replace('#include <opaque_fragment>', `
        vec3 lp_=vWP+vWN*.9;vec3 lm_=texture2D(uLm,vec2((lp_.x-uLmR.x)*uLmR.z,1.-(lp_.z-uLmR.y)*uLmR.w)).rgb;
        outgoingLight+=diffuseColor.rgb*lm_*lm_*uWarm*exp(-max(vWP.y-vB,0.)*.17);
        ${rim ? 'outgoingLight+=uRim*uRimK*pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);' : ''}
        ${ping ? 'float pd_=abs(distance(vWP.xy,uPing.xy)-uPing.z);outgoingLight+=vec3(.25,1.,.75)*uPing.w*smoothstep(2.2,0.,pd_);' : ''}
        #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => `t${snow}${dyn}${rim}${ping}${o.soft}`;
  return mat;
}
export const M = {};
export function makeMaterials() {
  const L = (o, p) => patch(new THREE.MeshLambertMaterial({ vertexColors: true, ...o }), p);
  M.plaster = L({ map: T.plaster }, { snow: 1 }); M.stone = L({ map: T.stone }, { snow: 1 }); M.roof = L({ map: T.roof }, { snow: .74, soft: 1 });
  M.ground = L({ map: T.cobble }, { snow: .62 }); M.wood = L({ map: T.wood }, { snow: .9 }); M.flat = L({}, { snow: .95 });
  M.leaf = L({}, { snow: .5 }); M.stoneIn = L({ map: T.stone }); M.woodIn = L({ map: T.wood }); M.flatIn = L({}); M.plasterIn = L({ map: T.plaster }); M.roofIn = L({ map: T.roof });
  M.char = L({}, { dyn: true, rim: true });
  M.ghost = L({ transparent: true, opacity: .62, depthWrite: true }, { dyn: true, rim: true });
  M.sea = L({}, { ping: true }); M.seaStone = L({ map: T.stone }, { ping: true });
  M.win = new THREE.MeshBasicMaterial({ map: T.win, vertexColors: true });
  M.lit = new THREE.MeshBasicMaterial({ vertexColors: true });
  M.glow = new THREE.PointsMaterial({ map: T.glow, size: 5, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
}
export function mesh(geo, mat, o = {}) { const m = new THREE.Mesh(geo instanceof Geo ? geo.build() : geo, mat); m.castShadow = !!o.cast; m.receiveShadow = o.recv ?? true; return m; }
export function glowPoints(list, size = 5, mat) {
  const g = new THREE.BufferGeometry(), p = [], c = []; for (const [x, y, z, col] of list) { p.push(x, y, z); _c.set(col); c.push(_c.r, _c.g, _c.b); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  const m = mat || M.glow.clone(); m.size = size; return new THREE.Points(g, m);
}
// Himmel med stjärnor
export function sky(top, mid, hor, o = {}) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color(top) }, b: { value: new THREE.Color(mid) }, c: { value: new THREE.Color(hor) }, s: { value: o.stars ?? 1 }, t: U.time, sd: { value: new THREE.Vector3(...(o.sun || [-1, .05, .25])).normalize() } },
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: `uniform vec3 a,b,c,sd;uniform float s,t;varying vec3 d;float h(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,45.16)))*43758.5);}
    void main(){vec3 n=normalize(d);float y=n.y;float g=max(dot(normalize(vec3(n.x,0.,n.z)),normalize(vec3(sd.x,0.,sd.z))),0.);vec3 k=mix(b,a,smoothstep(.0,.65,y));k=mix(k,c,exp(-max(y,0.)*7.)*(.22+.78*g*g));
    vec3 q=floor(n*170.);float r=h(q);float st=step(.9972,r)*smoothstep(.1,.4,y)*s;st*=smoothstep(.55,.1,length(fract(n*170.)-.5));k+=st*(.6+.4*sin(t*2.+r*900.));gl_FragColor=vec4(k,1.);
    #include <colorspace_fragment>
    }` });
  const k = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 16), m); k.frustumCulled = false; k.renderOrder = -10; return k;
}
// Snöfall som följer kameran
export function snowfall(n = 1100, box = 44) {
  const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), r = rng(3); for (let i = 0; i < n * 3; i++) p[i] = r() * box; g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: U.time, o: { value: new THREE.Vector3() }, map: { value: T.flake }, b: { value: box }, px: { value: 300 }, w: { value: new THREE.Vector2(.6, .25) }, al: { value: .85 } },
    vertexShader: 'uniform float t,b,px;uniform vec3 o;uniform vec2 w;varying float f;void main(){vec3 p=position;p.y-=t*(1.6+fract(p.x*7.3)*1.4);p.xz+=t*w+vec2(sin(t*.8+p.y*.5+p.x),cos(t*.6+p.z))*.5;p=mod(p-o,b)-b*.5+o;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(px*(.05+.06*fract(position.z*3.7))/-v.z,1.,26.);f=smoothstep(b*.5,b*.2,-v.z)*smoothstep(.4,1.6,-v.z);}',
    fragmentShader: 'uniform sampler2D map;uniform float al;varying float f;void main(){float a=texture2D(map,gl_PointCoord).a*f*al;if(a<.01)discard;gl_FragColor=vec4(.92,.96,1.,a);}' });
  const s = new THREE.Points(g, m); s.frustumCulled = false; s.renderOrder = 5; return s;
}
export function dispose(root) { root.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
