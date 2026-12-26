import { THREE } from './gfx.js';
import * as UI from './ui.js';
export class Level {
  constructor(fov = 55, far = 200) { this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(fov, 2, .1, far); this.done = new Promise(r => this._r = r); this.over = false; this.t = 0; }
  finish(r) { if (this.over) return; this.over = true; this._r(r); }
  quit() { UI.abort(); this.finish({ ok: false }); }
  resize(w, h) { this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); }
  dispose() { this.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
}
