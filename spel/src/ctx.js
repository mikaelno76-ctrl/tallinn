// Gemensamt nav så att scenerna kan prata med varandra.
export const G = { renderer: null, cur: null, w: 1, h: 1, timers: [], speed: 1, hub: null, sh: { shake: 0 } };
export const wait = s => new Promise(r => G.timers.push([s, r]));
export function tick(dt) { for (let i = G.timers.length - 1; i >= 0; i--) { const t = G.timers[i]; t[0] -= dt; if (t[0] <= 0) { G.timers.splice(i, 1); t[1](); } } }
