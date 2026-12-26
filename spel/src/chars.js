// Alla figurer: byggda av mjuka former, få delar, egen animation.
import { THREE, Geo, M, damp, dampAngle, clamp } from './gfx.js';
export const LOOK = {
  skin: [0xf6d3b8, 0xeab991, 0xcf9468, 0x9a6440, 0x6b4229], hairc: [0xe9c670, 0x8a5a33, 0x4a2c1a, 0x1c1614, 0xb4502a], jacket: [0x2f6fd6, 0xd63f3a, 0x2f9e6b, 0xf0a52e, 0x7a4bc2, 0x2a2f3d], hatc: [0xeef2ff, 0xd63f3a, 0xffb84d, 0x2f6fd6, 0x2f9e6b, 0x1f2430],
  hair: ['Kort', 'Lugg', 'Lockig', 'Lång'], hat: ['Mössa', 'Ingen', 'Keps', 'Luva'],
};
const part = (f, mat = M.char) => { const g = new Geo(); f(g); const m = new THREE.Mesh(g.build(), mat); m.castShadow = true; m.receiveShadow = false; return m; };
const grp = (x, y, z, ...c) => { const g = new THREE.Group(); g.position.set(x, y, z); g.add(...c); return g; };
function face(g, o = {}) { // ansikte på huvud med radie 1 kring origo, framåt = +z
  const { mouth = 1, cheek = 0xe98a78, brow = 0x4a2c1a, nose } = o;
  if (cheek) for (const s of [-1, 1]) g.ball(s * .5, -.24, .76, .17, .11, .08, cheek, 8);
  g.ball(0, -.12, .98, .1, .09, .1, nose ?? cheek, 8);
  if (brow !== null) for (const s of [-1, 1]) g.cap([s * .22, .38, .9], [s * .48, .36, .8], .045, .035, brow, 6);
  if (mouth) g.torus(0, -.26, .85, .2, .04, 0x7a2f2a, 9, Math.PI, .1, 0, Math.PI);
}
const eyes = (sp = .32, y = .1, z = .87, r = .115) => part(g => { for (const s of [-1, 1]) { g.ball(s * sp, y, z, r, r * 1.35, .07, 0x1d1626, 8); g.ball(s * sp + .035, y + .06, z + .055, .035, .04, .025, 0xffffff, 6); } });

class Char {
  constructor() { this.root = new THREE.Group(); this.body = new THREE.Group(); this.root.add(this.body); this.t = Math.random() * 9; this.sp = 0; this.gait = 0; this.bl = 2; this.air = 0; this.talkT = 0; }
  anim(dt, speed = 0, air = 0) {
    this.t += dt; this.sp = damp(this.sp, speed, 12, dt); this.air = damp(this.air, air, 14, dt); this.gait += dt * (4 + this.sp * 1.55) * (this.sp > .2 ? 1 : 0); const a = clamp(this.sp / 6, 0, 1), s = Math.sin(this.gait), q = this.air;
    if (this.legs) { const [l, r] = this.legs, k = (.25 + .65 * a) * (this.sp > .2 ? 1 : 0); l.rotation.x = s * k * (1 - q) - q * .7; r.rotation.x = -s * k * (1 - q) + q * .35; }
    if (this.arms) { const [l, r] = this.arms, k = (.2 + .7 * a) * (this.sp > .2 ? 1 : 0); l.rotation.x = -s * k * (1 - q) - q * 2.4; r.rotation.x = (this.hold ? -.5 : s * k) * (1 - q) - q * 2.4; const z = .16 + Math.sin(this.t * 1.7) * .02 + a * .1 + q * .3; l.rotation.z = z; r.rotation.z = -z; }
    this.body.position.y = Math.abs(Math.cos(this.gait)) * .07 * a + (this.hover ? .12 + Math.sin(this.t * 2) * .07 : 0); this.body.rotation.x = a * .13 * (this.lean ?? 1); this.body.scale.y = 1 + Math.sin(this.t * 2.1) * .008 * (1 - a);
    if (this.head) { this.head.rotation.x = -a * .06 + Math.sin(this.t * 1.3) * .015 + (this.talkT > 0 ? Math.sin(this.t * 13) * .05 : 0); }
    this.talkT -= dt; this.bl -= dt; if (this.eyes) { this.eyes.scale.y = this.bl < .12 ? .1 : 1; if (this.bl < 0) this.bl = 1.6 + Math.random() * 3.6; }
    this.extra && this.extra(dt, a);
  }
  face(x, z, dt, k = 8) { this.root.rotation.y = dampAngle(this.root.rotation.y, Math.atan2(x - this.root.position.x, z - this.root.position.z), k, dt); }
}
// ---------- Leo ----------
export function makeLeo(L) {
  const c = new Char(), sk = LOOK.skin[L.skin], hr = LOOK.hairc[L.hairc], jk = LOOK.jacket[L.jacket], hc = LOOK.hatc[L.hatc], dk = new THREE.Color(jk).multiplyScalar(.72).getHex(), pants = 0x2b3350;
  const leg = s => grp(s * .13, .6, 0, part(g => { g.cap([0, 0, 0], [0, -.36, 0], .125, .11, pants); g.cap([0, -.36, 0], [0, -.46, .01], .13, .135, 0x6b4326); g.ball(0, -.5, .07, .13, .095, .2, 0x6b4326, 10); g.box(0, -.6, .06, .23, .05, .36, 0x2b1d14); }));
  c.legs = [leg(1), leg(-1)];
  const tor = part(g => {
    g.ball(0, .66, 0, .27, .14, .23, dk, 14); g.ball(0, .8, 0, .315, .17, .265, jk, 16); g.ball(0, .96, 0, .32, .17, .265, jk, 16); g.ball(0, 1.1, 0, .27, .14, .225, dk, 14);
    g.box(0, .66, .24, .035, .48, .04, 0xe8edf8); g.torus(0, 1.2, 0, .17, .075, hc, 16, Math.PI * 2, Math.PI / 2); g.cap([.1, 1.17, .17], [.13, .88, .3], .065, .055, hc);
    g.ball(0, .92, -.31, .24, .27, .15, 0x39406a, 14); g.ball(0, .8, -.43, .16, .13, .07, 0x4d568a, 10); g.box(0, 1.12, -.36, .1, .05, .06, 0xffb84d); for (const s of [-1, 1]) g.cap([s * .17, 1.13, -.16], [s * .2, .74, .2], .035, .035, 0x39406a, 6);
  });
  const arm = s => grp(s * .3, 1.08, 0, part(g => { g.ball(0, -.02, 0, .13, .13, .13, jk, 10); g.cap([0, -.02, 0], [s * .03, -.26, 0], .115, .1, jk); g.cap([s * .03, -.28, 0], [s * .03, -.4, .03], .085, .08, dk); g.ball(s * .03, -.45, .04, .085, .09, .085, hc, 9); g.ball(s * -.03, -.42, .09, .035, .05, .035, hc, 7); }));
  c.arms = [arm(1), arm(-1)];
  c.eyes = eyes(); const hs = .33;
  const hd = part(g => {
    g.ball(0, 0, 0, 1, .98, .95, sk, 20); for (const s of [-1, 1]) if (L.hat !== 0) g.ball(s * .98, -.08, 0, .13, .2, .12, sk, 8); face(g, { brow: hr });
    if (L.hair === 0) { g.ball(0, .16, -.1, 1.05, .95, .98, hr, 18); if (L.hat) for (let i = 0; i < 7; i++) g.ball(-.6 + i * .2, .86 - Math.abs(i - 3) * .07, .42, .17, .2, .2, hr, 7); }
    if (L.hair === 1) { g.ball(0, .14, -.12, 1.07, .98, .98, hr, 18); for (let i = 0; i < 6; i++) g.ball(-.62 + i * .25, .56 - Math.abs(i - 2) * .02, .68 - Math.abs(i - 2.5) * .06, .2, .26, .2, hr, 8, 0, .3, (i - 2.5) * .12); }
    if (L.hair === 2) for (let i = 0; i < 30; i++) { const a = i * 2.4, y = 1 - i / 30 * 1.35, r = Math.sqrt(Math.max(0, 1 - y * y)); const x = Math.cos(a) * r, z = Math.sin(a) * r - .06; if (z > .45 && y < .45) continue; g.ball(x * 1.02, y * .98 + .04, z, .27, .27, .27, hr, 7); }
    if (L.hair === 3) { g.ball(0, .14, -.12, 1.07, .98, .98, hr, 18); for (let i = 0; i < 9; i++) { const a = Math.PI * (1.02 + i / 8 * .96); g.cap([Math.cos(a) * .9, .1, Math.sin(a) * .88], [Math.cos(a) * .98, -1.15, Math.sin(a) * .85], .25, .17, hr, 8); } for (const s of [-1, 1]) g.ball(s * .5, .6, .6, .36, .22, .2, hr, 8, 0, 0, -s * .5); }
    if (L.hat === 0) { g.lathe(0, -.05, [[1.13, .3], [1.13, .56], [1.05, .82], [.82, 1.14], [.42, 1.36], [0, 1.44]], 20, hc, { smooth: true }); g.torus(0, .43, -.05, 1.08, .15, hc, 22, Math.PI * 2, Math.PI / 2); g.torus(0, .72, -.05, 1.06, .045, jk, 22, Math.PI * 2, Math.PI / 2); g.ball(0, 1.54, -.05, .27, .27, .27, jk, 10); }
    if (L.hat === 2) { g.lathe(0, -.04, [[1.1, .32], [1.1, .6], [.9, 1.0], [.5, 1.2], [0, 1.26]], 20, hc, { smooth: true }); g.ball(0, .42, 1.05, .68, .07, .52, hc, 14, 0, .12); g.ball(0, 1.28, -.04, .1, .06, .1, jk, 7); }
    if (L.hat === 3) { g.ball(0, .12, -.22, 1.2, 1.16, 1.04, jk, 18); g.torus(0, .02, .42, .96, .17, 0xe9dcc4, 22); }
    if (L.hat === 4) { g.lathe(0, 0, [[1.5, .38], [1.52, .46], [1.0, .5], [.98, .85], [.7, 1.12], [0, 1.18]], 20, 0x7b3f2a, { smooth: true }); g.cap([.75, .7, 0], [1.05, 1.6, -.5], .12, .05, 0xffb84d); g.torus(0, .58, 0, 1.0, .08, 0xffb84d, 20, Math.PI * 2, Math.PI / 2); }
  });
  c.head = grp(0, 1.52, .01, hd, c.eyes); c.head.scale.setScalar(hs); c.body.add(...c.legs, tor, ...c.arms, c.head); c.kind = 'leo'; return c;
}
// ---------- Kratt: hemsnickrad leveransrobot av hö, hink och hushållsprylar ----------
export function makeKratt() {
  const c = new Char(); c.lean = 0;
  const bod = part(g => {
    g.box(0, .26, 0, .74, .36, .96, 0xe9edf5, { taper: -.04 }); g.box(0, .62, 0, .8, .09, 1.02, 0x2a3458); g.box(0, .3, .49, .5, .26, .05, 0x10182f); g.box(0, .34, -.5, .42, .16, .04, 0xd2603f);
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .1 + (i % 5) * .075; g.cap([Math.cos(a) * r, .68, Math.sin(a) * r * 1.2], [Math.cos(a) * (r + .2), .84 + (i % 4) * .05, Math.sin(a) * (r * 1.2 + .16)], .022, .008, i % 3 ? 0xe2bd5a : 0xc89a3a, 4); }
    g.cap([-.3, .68, -.36], [-.3, 1.42, -.42], .018, .012, 0xc3cbd8, 5); g.quad([-.3, 1.2, -.41], [-.3, 1.2, -.7], [-.3, 1.42, -.66], [-.3, 1.42, -.42], 0xff8a2b); g.quad([-.3, 1.2, -.7], [-.3, 1.2, -.41], [-.3, 1.42, -.42], [-.3, 1.42, -.66], 0xff8a2b);
  });
  c.head = grp(.06, .8, .1, part(g => { g.lathe(0, 0, [[.25, 0], [.2, .2], [.19, .22], [0, .25]], 14, 0x8896ab); g.torus(0, .02, 0, .25, .03, 0x5d6b80, 16, Math.PI * 2, Math.PI / 2); g.torus(0, .02, 0, .27, .014, 0xc3cbd8, 14, Math.PI, .3); }));
  c.eyes = part(g => { for (const s of [-1, 1]) g.ball(s * .12, 0, .53, .065, .085, .02, 0x7dffd8, 8); }, M.lit); c.eyes.position.y = .44;
  c.wh = []; for (const s of [-1, 1]) for (const z of [-.34, 0, .34]) { const w = part(g => { g.push(0, 0, 0, 0, 1, 1, 1, 0, Math.PI / 2); g.cyl(0, -.05, 0, .16, .16, .1, 12, 0x20242f); g.cyl(0, .05, 0, .07, .07, .02, 8, 0xffb84d); g.cyl(0, -.07, 0, .07, .07, .02, 8, 0xffb84d); g.pop(); g.box(0, -.15, 0, .115, .3, .03, 0x30364a); }); w.position.set(s * .39, .16, z); c.wh.push(w); }
  c.arm = grp(.43, .56, .1, part(g => { g.cap([0, 0, 0], [.12, .1, .5], .025, .025, 0x9a6b3a, 5); for (let i = 0; i < 9; i++) g.cap([.12, .1, .5], [.12 + Math.cos(i * .7) * .09, .12 + Math.sin(i * .7) * .09, .78], .02, .012, 0xe2bd5a, 4); }));
  c.body.add(bod, c.head, c.eyes, c.arm, ...c.wh);
  c.extra = (dt, a) => { for (const w of c.wh) w.rotation.x += dt * c.sp * 4.5; c.arm.rotation.x = Math.sin(c.t * 2.2) * .25 - (c.talkT > 0 ? .7 + Math.sin(c.t * 11) * .3 : 0); c.head.rotation.z = Math.sin(c.t * 1.8) * .06; c.body.position.y = Math.abs(Math.sin(c.t * 9)) * .03 * a; c.body.rotation.z = Math.sin(c.t * 7) * .02 * a; }; c.kind = 'kratt'; return c;
}
// ---------- Vuxen grundfigur ----------
function adult(o, mat = M.char) {
  const c = new Char(), P = f => part(f, mat), { coat, trim = 0xffffff, pants = 0x2f2a33, boots = 0x2b1d14, skin = 0xeab991, h = 1, fat = 1, robe, hands = skin } = o;
  if (!robe) { const leg = s => grp(s * .16, .92, 0, P(g => { g.cap([0, 0, 0], [0, -.55, 0], .15, .12, pants); g.cap([0, -.5, 0], [0, -.78, .01], .14, .13, boots); g.ball(0, -.83, .09, .13, .09, .22, boots, 9); })); c.legs = [leg(1), leg(-1)]; }
  const tor = P(g => { if (robe) g.lathe(0, 0, [[.44 * fat, .02], [.4 * fat, .2], [.33 * fat, .8], [.34 * fat, 1.15], [.3, 1.42], [.12, 1.56], [0, 1.58]], 18, coat, { smooth: true }); else { g.lathe(0, 0, [[.38 * fat, .66], [.36 * fat, .82], [.31 * fat, 1.0], [.34 * fat, 1.25], [.31, 1.44], [.12, 1.57], [0, 1.58]], 18, coat, { smooth: true }); } o.tor && o.tor(g); });
  const arm = s => grp(s * .35 * Math.sqrt(fat), 1.42, 0, P(g => { g.cap([0, 0, 0], [s * .07, -.36, .02], .115, .1, coat); g.cap([s * .07, -.36, .02], [s * .06, -.6, .1], .1, .09, coat); g.cap([s * .06, -.6, .1], [s * .06, -.66, .12], .105, .105, trim); g.ball(s * .06, -.74, .14, .085, .1, .085, hands, 8); o.arm && o.arm(g, s); }));
  c.arms = [arm(1), arm(-1)]; const ey = o.noEyes ? null : eyes(.32, .1, .87, .1); if (ey) { ey.material = mat; c.eyes = ey; }
  c.head = grp(0, 1.82, .02, P(g => { if (!o.noFace) { g.ball(0, 0, 0, 1, 1.04, .95, skin, 18); for (const s of [-1, 1]) g.ball(s * .98, -.05, 0, .13, .2, .12, skin, 7); face(g, { brow: o.hair ?? 0x4a2c1a, mouth: !o.beard, nose: o.nose }); } o.hd && o.hd(g); }), ...(ey ? [ey] : [])); c.head.scale.setScalar(.27);
  c.body.add(...(c.legs || []), tor, ...c.arms, c.head); c.body.scale.setScalar(h); if (h !== 1) { const w = c.root; c.body.scale.set(h, h, h); }
  if (o.after) o.after(c, P); return c;
}
const stache = (g, col, w = 1) => { for (const s of [-1, 1]) { g.cap([s * .06, -.3, .95], [s * .5 * w, -.36, .84], .13, .1, col, 7); g.cap([s * .5 * w, -.36, .84], [s * .85 * w, -.14, .72], .1, .03, col, 7); } };
const beard = (g, col, L = .9) => { for (let i = 0; i < 7; i++) { const a = (i - 3) * .32; g.cap([Math.sin(a) * .82, -.38, Math.cos(a) * .72], [Math.sin(a) * .42, -.5 - L * (1 - Math.abs(i - 3) * .16), Math.cos(a) * .72 + .1], .24, .08, col, 7); } stache(g, col, .8); };
export function makeToomas(full = {}) {
  const cu = 0xb7793f, c = adult({
    coat: 0x8c3b2e, trim: 0xe9d6b0, pants: 0x4b5a36, boots: 0x3a2618, fat: 1.16, hair: 0x6a5a4a, h: .98, beard: true,
    tor: g => { g.lathe(0, 0, [[.41, .96], [.415, 1.03]], 18, 0x3a2618); g.box(0, .95, .39, .13, .1, .05, 0xffc65a); for (let i = 0; i < 5; i++) { const x = -.2 + i * .1; g.cap([x, 1.08, .36], [x * .9, 1.44, .28], .02, .02, 0xffc65a, 5); } g.torus(0, 1.52, 0, .19, .07, 0xe9d6b0, 14, Math.PI * 2, Math.PI / 2); },
    hd: g => { stache(g, 0x6a5a4a, 1.15); g.ball(0, .1, -.2, 1.05, .9, .92, 0x6a5a4a, 14); if (full.hat) { g.lathe(0, 0, [[1.55, .46], [1.58, .54], [1.02, .58], [1.0, .95], [.75, 1.2], [0, 1.26]], 18, 0x7b3f2a, { smooth: true }); g.torus(0, .66, 0, 1.02, .08, 0xffb84d, 18, Math.PI * 2, Math.PI / 2); g.cap([.8, .8, 0], [1.1, 1.8, -.6], .15, .05, 0xffb84d); } },
    after: (c, P) => {
      if (full.sword) { const s = P(g => { g.cap([0, 0, 0], [0, .22, 0], .03, .03, 0x3a2618, 6); g.box(0, .2, 0, .26, .04, .06, 0xffc65a); g.box(0, .24, 0, .07, .85, .02, 0xdfe8f7, { taper: .5 }); g.ball(0, -.03, 0, .05, .05, .05, 0xffc65a, 7); }); s.position.set(-.06, -.76, .14); s.rotation.x = .5; c.arms[1].add(s); }
      if (full.flag) { const p = P(g => { g.cyl(0, -.7, 0, .025, .02, 2.6, 6, 0xe9d6b0); g.ball(0, 1.95, 0, .06, .09, .06, 0xffc65a, 7); }); p.position.set(.06, -.74, .16); const f = new THREE.Mesh(new THREE.PlaneGeometry(1, .56, 8, 3), new THREE.MeshLambertMaterial({ color: 0xd2603f, side: THREE.DoubleSide })); f.geometry.translate(.5, 0, 0); f.position.y = 1.5; f.rotation.y = 2.6; p.add(f); c.arms[0].add(p); c.flag = f; c.hold = true; const b = f.geometry.attributes.position.array.slice(); c.extra = () => { const a = f.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const x = b[i * 3]; a.setZ(i, Math.sin(x * 6 - c.t * 7) * .1 * x); if (x > .9) a.setX(i, 1 - Math.abs(b[i * 3 + 1]) * -.6 - .17); } a.needsUpdate = true; }; }
    },
  }); c.kind = 'toomas'; return c;
}
export function makeNPC(kind, seed = 0) {
  const pick = (...a) => a[Math.abs(seed) % a.length]; let c;
  if (kind === 'apo') c = adult({ coat: 0x2e4a46, trim: 0xf4f0e4, robe: true, hair: 0xd9d6cf, beard: true, fat: 1.05, tor: g => { g.lathe(0, 0, [[.35, 1.36], [.3, 1.52], [.16, 1.6]], 16, 0xf4f0e4); g.box(0, .3, .36, .34, .8, .03, 0xe9dfc8); g.ball(.18, .95, .36, .07, .1, .07, 0x6fd3a0, 8); }, hd: g => { beard(g, 0xe6e2da, .8); g.lathe(0, -.05, [[1.06, .35], [1.1, .5], [.98, .95], [0, 1.1]], 18, 0x23352f, { smooth: true }); for (const s of [-1, 1]) g.torus(s * .33, .1, .92, .2, .035, 0xffc65a, 12); g.cap([-.14, .12, .96], [.14, .12, .96], .03, .03, 0xffc65a, 5); } });
  if (kind === 'soldat') c = adult({ coat: 0x2c56b0, trim: 0xffcf4a, pants: 0xffcf4a, boots: 0x1b1a22, hair: 0xcaa050, tor: g => { g.box(0, .7, .34, .1, .8, .05, 0xffcf4a); for (let i = 0; i < 5; i++) g.ball(.09, .8 + i * .14, .37, .025, .025, .025, 0xfff1c0, 6); g.cap([-.28, 1.45, .1], [.3, .85, .3], .045, .045, 0xe9e2d0, 6); }, hd: g => { stache(g, 0xcaa050, .9); g.lathe(0, 0, [[1.5, .42], [1.52, .5], [.98, .55], [.92, 1.05], [0, 1.15]], 18, 0x15161e, { smooth: true }); for (const s of [-1, 1]) g.quad([s * 1.45, .45, s * .5], [s * 1.45, .45, -s * .5], [s * 1.05, 1.15, -s * .4], [s * 1.05, 1.15, s * .4], 0x15161e); g.torus(0, .52, 0, 1.35, .06, 0xffcf4a, 20, Math.PI * 2, Math.PI / 2); g.cap([0, -.2, -.8], [0, -.9, -.9], .2, .1, 0xcaa050, 7); } }, M.ghost), c.hover = 1;
  if (kind === 'punk') c = adult({ coat: 0x1f1f2a, trim: 0x8c8f9c, pants: 0x3b4a78, boots: 0x14131a, hair: 0x2b2230, tor: g => { for (let i = 0; i < 8; i++) g.ball(-.26 + (i % 4) * .17, 1.3 - (i >> 2) * .14, .33, .025, .025, .02, 0xdfe5f0, 5); g.box(0, .84, .33, .5, .05, .05, 0xdfe5f0); g.push(.02, 1.0, .42, 0, 1, 1, 1, 0, .5); g.ball(-.2, 0, 0, .23, .17, .06, 0xd8352f, 12); g.box(.35, -.03, 0, .8, .06, .05, 0x3a2618); g.box(.78, -.05, 0, .16, .1, .05, 0x14131a); g.pop(); }, hd: g => { for (let i = 0; i < 9; i++) { const a = .5 + i * .27; g.cap([0, Math.sin(a) * .9, Math.cos(a) * .85], [0, Math.sin(a) * 1.75, Math.cos(a) * 1.5], .16, .03, i % 2 ? 0xff3f8e : 0xff77b0, 6); } g.torus(1.02, -.2, 0, .1, .03, 0xdfe5f0, 8); } }, M.ghost), c.hover = 1;
  if (kind === 'junker') c = adult({ coat: 0x7a1f52, trim: 0xffe9c4, pants: 0xe8c04a, boots: 0x3a2618, hair: 0x7a4a22, fat: 1.1, h: 1.06, tor: g => { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; g.cap([Math.sin(a) * .35, .72, Math.cos(a) * .35], [Math.sin(a) * .29, 1.05, Math.cos(a) * .29], .05, .03, 0xe8c04a, 5); } g.lathe(0, 0, [[.16, 1.5], [.42, 1.56], [.42, 1.62], [.16, 1.66]], 24, 0xfffaf0); }, hd: g => { stache(g, 0x7a4a22, .9); g.cap([0, -.5, .85], [0, -.85, 1], .12, .03, 0x7a4a22, 7); g.ball(0, .72, -.05, 1.3, .3, 1.25, 0x4a1235, 16, 0, 0, .14); for (let i = 0; i < 3; i++) g.cap([-.8, .8, -.2], [-1.6 - i * .1, 1.3 + i * .35, -.6 - i * .2], .2, .05, [0xffffff, 0xffc0de, 0xffe28a][i], 7); } });
  if (kind === 'munk') { c = adult({ coat: 0x3a3340, trim: 0x2a2530, robe: true, hands: 0x9fb2d8, noFace: true, noEyes: true, h: 1.1, tor: g => { g.torus(0, .98, 0, .36, .03, 0xcdbf9a, 16, Math.PI * 2, Math.PI / 2); g.cap([.12, .97, .34], [.15, .5, .4], .025, .025, 0xcdbf9a, 5); }, hd: g => { g.ball(0, .1, -.15, 1.25, 1.3, 1.15, 0x3a3340, 16); g.torus(0, .02, .72, .82, .22, 0x4a4254, 20); g.ball(0, .02, .66, .78, .85, .3, 0x050309, 14); } }, M.ghost); c.hover = 1; const e = part(g => { for (const s of [-1, 1]) g.ball(s * .27, .08, 1.02, .09, .06, .04, 0x9fd0ff, 7); }, M.lit); c.head.add(e); c.glare = e; }
  if (kind === 'vakt') c = adult({ coat: 0x24406e, trim: 0x24406e, pants: 0x1b2036, hair: 0x5a4a3a, tor: g => { g.box(.14, 1.25, .33, .12, .08, .02, 0xffc65a); g.torus(0, .72, .36, .09, .015, 0xdfe5f0, 12); }, hd: g => { g.ball(0, .15, -.15, 1.04, .95, .95, 0x5a4a3a, 14); g.lathe(0, 0, [[1.06, .42], [1.06, .7], [1.2, .85], [1.0, 1.05], [0, 1.08]], 18, 0x1b2036, { smooth: true }); g.ball(0, .46, .85, .75, .06, .5, 0x0d1020, 12, 0, .15); } });
  if (kind === 'pojke') c = adult({ coat: 0xa88a58, trim: 0xcdb487, pants: 0x6a553a, boots: 0x5a4028, hair: 0x8a5a33, h: .82, tor: g => g.torus(0, .98, 0, .34, .03, 0x4a3020, 14, Math.PI * 2, Math.PI / 2), hd: g => { g.ball(0, .14, -.12, 1.07, .98, .98, 0x8a5a33, 16); for (let i = 0; i < 6; i++) g.ball(-.62 + i * .25, .58, .64, .2, .22, .2, 0x8a5a33, 7); } });
  if (kind === 'folk') { const w = seed % 2, hc = pick(0xd63f3a, 0xffffff, 0x3c6fc4, 0x2f9e6b, 0xf0a52e, 0x7a4bc2, 0xe4a7b8); c = adult({ coat: pick(0x7d3040, 0x2e5a6b, 0x6b5434, 0x41527d, 0x376048, 0x8d5a3a, 0x59406e), trim: hc, robe: w === 1, hair: pick(0x4a2c1a, 0xe9c670, 0x8a8a90, 0xb4502a), skin: pick(0xf6d3b8, 0xeab991, 0xf0c8a4, 0xcf9468), fat: pick(1, 1.12, .95, 1.2), h: pick(.98, .92, 1.03, .95, 1), tor: g => g.torus(0, 1.52, 0, .2, .09, hc, 14, Math.PI * 2, Math.PI / 2), hd: g => { const h = pick(0x4a2c1a, 0xe9c670, 0x8a8a90, 0xb4502a); g.ball(0, .1, -.16, 1.06, .96, .95, h, 14); if (w) for (const s of [-1, 1]) g.cap([s * .8, -.1, -.1], [s * .75, -1.1, .2], .2, .12, h, 7); g.lathe(0, -.04, [[1.12, .32], [1.12, .6], [.85, 1.12], [0, 1.4]], 16, hc, { smooth: true }); if (seed % 3) g.ball(0, 1.45, -.04, .24, .24, .24, 0xffffff, 8); } }); }
  c.kind = kind; return c;
}
export function makeCat(col, dark = 0x2a2026) {
  const c = new Char(); c.lean = 0; const lt = new THREE.Color(col).lerp(new THREE.Color(0xffffff), .5).getHex();
  const b = part(g => { g.ball(0, .3, 0, .15, .16, .29, col, 12); g.ball(0, .27, .17, .13, .15, .12, lt, 10); for (const s of [-1, 1]) for (const z of [-.17, .18]) { g.cap([s * .08, .26, z], [s * .085, .05, z], .055, .042, col, 7); g.ball(s * .085, .04, z + .03, .045, .035, .06, lt, 7); } });
  c.head = grp(0, .5, .27, part(g => { g.ball(0, 0, 0, .165, .145, .145, col, 12); g.ball(0, -.045, .11, .075, .05, .055, lt, 8); g.ball(0, -.02, .165, .018, .014, .012, 0xd66b6b, 5); for (const s of [-1, 1]) { g.lathe(s * .09, 0, [[.055, .09], [0, .23]], 4, col); g.lathe(s * .09, .015, [[.032, .1], [0, .2]], 4, 0xe9a0a0); } }));
  c.eyes = part(g => { for (const s of [-1, 1]) { g.ball(s * .065, .02, .13, .032, .038, .02, 0xbfe86a, 7); g.ball(s * .065, .02, .147, .011, .032, .01, 0x14101a, 5); } }); c.head.add(c.eyes);
  const tl = grp(0, .38, -.26, part(g => { g.cap([0, 0, 0], [0, .22, -.14], .045, .04, col, 7); g.cap([0, .22, -.14], [0, .42, -.08], .04, .025, col, 7); }));
  c.body.add(b, c.head, tl); c.extra = () => { tl.rotation.z = Math.sin(c.t * 2.4) * .35; tl.rotation.x = Math.sin(c.t * 1.3) * .12; }; c.kind = 'katt'; return c;
}
export function makeSeal() {
  const c = new Char(); c.lean = 0; const col = 0x7d8aa3; c.body.add(part(g => { g.ball(0, 0, 0, .42, .4, 1.1, col, 16); g.ball(0, -.12, .1, .36, .32, .95, 0xc9d2e2, 14); g.ball(0, .14, 1.0, .33, .31, .36, col, 14); g.ball(0, .04, 1.3, .17, .13, .12, 0xc9d2e2, 9); g.ball(0, .1, 1.41, .05, .035, .03, 0x15131c, 6); for (const s of [-1, 1]) { g.ball(s * .15, .24, 1.25, .065, .075, .04, 0x15131c, 8); g.ball(s * .15 + .02, .27, 1.285, .018, .02, .012, 0xffffff, 5); for (let i = 0; i < 3; i++) g.cap([s * .1, .03 + i * .03, 1.38], [s * .34, -.02 + i * .06, 1.42], .007, .004, 0xffffff, 3); g.ball(s * .45, -.2, .45, .24, .05, .15, col, 8, s * .5, 0, -s * .5); g.ball(s * .16, 0, -1.2, .16, .05, .28, col, 8, s * .4); } for (let i = 0; i < 9; i++) g.torus(Math.sin(i * 2.1) * .2, .34, -.7 + i * .16, .06, .012, 0xb4bfd4, 8, Math.PI * 2, Math.PI / 2); }, M.sea)); c.kind = 'sal'; return c;
}
export function makeGull() { const c = new Char(); c.lean = 0; c.body.add(part(g => { g.ball(0, 0, 0, .14, .13, .32, 0xf7f9ff, 10); g.ball(0, .1, .3, .1, .1, .11, 0xf7f9ff, 9); g.cap([0, .08, .38], [0, .05, .53], .035, .012, 0xffb02e, 6); for (const s of [-1, 1]) g.ball(s * .06, .13, .36, .02, .02, .02, 0x15131c, 5); g.ball(0, 0, -.36, .1, .025, .16, 0xf7f9ff, 7); })); const w = s => grp(s * .1, .04, .05, part(g => { g.ball(s * .35, 0, 0, .38, .025, .13, 0xaab6cc, 8); g.ball(s * .72, 0, -.04, .2, .02, .08, 0x2a2f3d, 7); })); c.w = [w(1), w(-1)]; c.body.add(...c.w); c.extra = () => { const f = Math.sin(c.t * 5) * .5; c.w[0].rotation.z = f; c.w[1].rotation.z = -f; }; return c; }
// Gubben från Ülemiste: vatten, vass och gammal ilska
export function makeVanake() {
  const c = new Char(); c.lean = 0; const m = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x0b2c3a, emissiveIntensity: .8 }), P = f => part(f, m), sk = 0x5f9ea0;
  c.body.add(P(g => { g.lathe(0, 0, [[1.9, -1.2], [1.6, -.4], [1.25, .6], [1.05, 1.1], [.45, 1.5], [0, 1.55]], 22, 0x2c6470, { smooth: true }); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; g.cap([Math.sin(a) * 1.1, 1.05, Math.cos(a) * 1.05], [Math.sin(a) * 1.5, -.4 - (i % 3) * .3, Math.cos(a) * 1.45], .1, .03, i % 2 ? 0x4d7a3a : 0x3c5f45, 5); } }));
  c.head = grp(0, 2.15, .1, P(g => { g.ball(0, 0, 0, .8, .86, .75, sk, 20); for (const s of [-1, 1]) { g.cap([s * .78, 0, -.05], [s * 1.12, .22, -.2], .16, .04, sk, 7); g.cap([s * .1, .28, .68], [s * .48, .42, .55], .1, .07, 0xdfeee6, 7); } g.ball(0, -.08, .78, .17, .2, .2, 0x7fb8b0, 10); for (let i = 0; i < 13; i++) { const a = (i - 6) * .2; g.cap([Math.sin(a) * .66, -.35, Math.cos(a) * .6], [Math.sin(a) * .7 + Math.sin(i * 3) * .1, -1.5 - (i % 3) * .25, Math.cos(a) * .72 + .15], .17, .04, i % 3 ? 0xdfeee6 : 0x9cc9b8, 6); } for (let i = 0; i < 14; i++) { const a = 1.2 + i / 13 * 3.9; g.cap([Math.cos(a - 1.57) * .5, .62, Math.sin(a - 1.57) * .5 - .1], [Math.cos(a - 1.57) * .95, .1 - (i % 2) * .5, Math.sin(a - 1.57) * .85 - .1], .14, .04, 0xdfeee6, 5); } g.lathe(0, 0, [[.62, .55], [.66, .7], [.5, .75]], 16, 0xffc65a); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; g.cap([Math.sin(a) * .6, .7, Math.cos(a) * .6], [Math.sin(a) * .74, 1.05, Math.cos(a) * .74], .07, .02, i % 2 ? 0xffc65a : 0x4d7a3a, 5); } }));
  c.eyes = part(g => { for (const s of [-1, 1]) g.ball(s * .29, .1, .67, .12, .1, .06, 0xffe27a, 9); }, M.lit); c.head.add(c.eyes);
  const arm = s => grp(s * 1.1, 1.0, .1, P(g => { g.cap([0, 0, 0], [s * .5, -.7, .3], .3, .22, 0x2c6470, 9); g.cap([s * .5, -.7, .3], [s * .4, -.5, 1], .2, .15, sk, 9); g.ball(s * .4, -.48, 1.12, .2, .16, .2, sk, 9); for (let i = 0; i < 4; i++) g.cap([s * .4 + (i - 1.5) * .1, -.46, 1.25], [s * .4 + (i - 1.5) * .15, -.5, 1.5], .06, .03, sk, 6); })); const A = [arm(1), arm(-1)]; c.body.add(c.head, ...A); c.extra = () => { A[0].rotation.x = Math.sin(c.t * 1.1) * .15; A[1].rotation.x = Math.sin(c.t * 1.1 + 2) * .15 - (c.talkT > 0 ? .4 : 0); c.body.rotation.z = Math.sin(c.t * .7) * .03; }; c.kind = 'vanake'; return c;
}
// ---------- Porträtt till dialogrutan ----------
export function renderPortraits(out, leoLook, only) {
  const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }), W = 256; r.setPixelRatio(1); r.setSize(W, W, false); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xcfe0ff, 0x6a4a3a, 1.9)); const d = new THREE.DirectionalLight(0xffe0b0, 2.8); d.position.set(2, 3, 4); sc.add(d); const cam = new THREE.PerspectiveCamera(24, 1, .1, 50);
  const L = { leo: [() => makeLeo(leoLook), 1.5, 2.7], kratt: [makeKratt, .72, 3.7], toomas: [() => makeToomas({ hat: true }), 1.78, 2.8], apo: [() => makeNPC('apo'), 1.72, 2.7], soldat: [() => makeNPC('soldat'), 1.94, 3.1], punk: [() => makeNPC('punk'), 1.86, 2.9], munk: [() => makeNPC('munk'), 2.0, 2.9], junker: [() => makeNPC('junker'), 1.98, 3.1], vanake: [makeVanake, 1.75, 7.6], pojke: [() => makeNPC('pojke'), 1.62, 2.6], folk: [() => makeNPC('folk', 3), 1.76, 2.7], vakt: [() => makeNPC('vakt'), 1.82, 2.7], katt: [() => makeCat(0xe8923c), .42, 2.3], sal: [makeSeal, .1, 6.6] };
  for (const k in L) { if (only && !only.includes(k)) continue; const [f, y, dist] = L[k], c = f(); c.anim(.01); c.root.rotation.y = k === 'sal' ? .62 : .32; sc.add(c.root); cam.position.set(0, y + .1, dist); cam.lookAt(0, y - .08, 0); r.render(sc, cam); out[k] = r.domElement.toDataURL(); sc.remove(c.root); }
  r.dispose(); r.forceContextLoss();
}
