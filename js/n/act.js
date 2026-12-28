// ボス戦の途中に入る専用アクション(指1本)。戦闘と同じ描画を借りて、別の舞台を動かす
import { Stage, reseed } from './stage.js';
import { Run } from './kit.js';
import { GS } from './touch.js';
import { G } from '../gfx.js';
import { sfxFile } from '../audio.js';
export const NAMES = Object.fromEntries(GS.map(g => [g.id, g.name]));
export class Act {
  // env: { g, app, size() → [W, H], loc(e) → [x, y], back() 元の場面の見た目にもどす }
  constructor(env, id, o = {}) { this.e = env; this.id = id; this.o = o; this.g0 = GS.find(g => g.id === id); this.P = new Map(); this.rel = []; this.pid = 0; }
  async open() {
    const { g, app } = this.e, [W, H] = this.e.size(); const q = g.grade; this.keep = { gr: Object.fromEntries(Object.entries(q).map(([k, v]) => [k, v.value?.clone ? v.value.clone() : v.value])), et: g.et, far: g.camera.far, fov: g.camera.fov, pre: g.pre, rim: G.rim.value.clone(), rk: G.rimK.value }; g.et = null; // 元の場面の環境光を消されないように、あずかっておく
    const ov = this.ov = document.createElement('canvas'); ov.id = 'act'; ov.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:6;touch-action:none'; app.append(ov); reseed(Date.now() % 9973 + 1);
    const s = this.s = new Stage(null, ov, W, H, Math.min(1.5, g.W / W), g); s.fur = 5; s.wq = g.q > 1 ? 1 : 0; await s.init(); this.run = new Run(s, this.g0, { bot: this.o.bot, se: sfxFile, onEnd: w => { this.over = w ? 1 : 0; } }); await this.run.load();
    const at = e => { const [W, H] = this.e.size(), [x, y] = this.e.loc(e); return [x * 720 / H, y * 720 / H]; }, sync = this.sync = () => { const p = [...this.P.values()].at(-1), r = this.run.raw; if (p) { r.px = p.x; r.py = p.y; r.id = p.id; r.down = 1; } else r.down = 0; };
    ov.addEventListener('pointerdown', e => { e.preventDefault(); const [x, y] = at(e); this.P.set(e.pointerId, { x, y, id: ++this.pid }); try { ov.setPointerCapture(e.pointerId); } catch { } sync(); }); ov.addEventListener('pointermove', e => { const p = this.P.get(e.pointerId); if (p) { [p.x, p.y] = at(e); sync(); } }); for (const n of ['pointerup', 'pointercancel']) ov.addEventListener(n, e => this.rel.push(e.pointerId)); return this;
  }
  tick(dt) { const s = this.s, [W, H] = this.e.size(), g = this.e.g; if (s.w !== W || s.h !== H) { const d = Math.min(1.5, g.W / W); this.ov.width = W * d; this.ov.height = H * d; s.w = W; s.h = H; s.k = H * d / 720; s.W = W / H * 720; } this.run.tick(dt); if (this.rel.length) { for (const i of this.rel) this.P.delete(i); this.rel = []; this.sync(); } return this.over; }
  close() {
    const { g } = this.e, s = this.s, k = this.keep; this.ov?.remove(); if (s) { s.fx?.dispose?.(); for (const n in s.A) { const m = s.A[n].m; m.root.removeFromParent(); if (m.dispose) m.dispose(); else m.root.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); } for (const n in s.sets) { const w = s.sets[n]; if (w.dispose) w.dispose(); else { w.group.traverse(o => { if (o.isMesh) { o.geometry.dispose(); } }); w.sun?.shadow.map?.dispose(); } } }
    g.pre = k.pre; if (g.et && g.et !== k.et) g.et.dispose(); g.et = k.et; g.camera.far = k.far; g.camera.fov = k.fov; g.camera.up.set(0, 1, 0); g.camera.updateProjectionMatrix(); for (const n in k.gr) { const v = g.grade[n]; if (v.value?.copy) v.value.copy(k.gr[n]); else v.value = k.gr[n]; } G.rim.value.copy(k.rim); G.rimK.value = k.rk; this.e.back?.();
  }
}
