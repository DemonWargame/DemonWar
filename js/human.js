// 人間の敵。骨の動きは共通の動きのデータを使う
import * as T from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { pack } from './models.js';
import { G } from './gfx.js';
import { HUM } from './data.js';
let clips = null, weps = null; const C = new Map();
async function base() { const [a, w] = await Promise.all([clips ? null : pack('anim'), weps ? null : pack('wep')]); if (a) { clips = {}; for (const c of a.animations) { c.tracks = c.tracks.filter(t => { const [n, p] = t.name.split('.'); if (p === 'scale' || p === 'position' && !/^hips/.test(n)) return false; t.name = n.replace(/_\d+$/, '') + '.' + p; return true; }); clips[c.name] = c; } } if (w) weps = w.scene; }
export function loadHuman(id) { const p = HUM[id][1]; if (!C.has(p)) C.set(p, Promise.all([pack(p), base()]).then(([g]) => { g.scene.updateMatrixWorld(true); const b = new T.Box3().setFromObject(g.scene); return { scene: g.scene, H: b.max.y - b.min.y }; }).catch(e => { C.delete(p); throw e; })); return C.get(p); }
const FR = { value: 0 };
export class Human {
  constructor(id, src, o = {}) {
    const d = HUM[id]; this.id = id; this.h = d[6] * (o.k || 1); const ob = this.obj = clone(src.scene), root = this.root = new T.Group(); this.lean = new T.Group(); root.add(this.lean); this.lean.add(ob); this.u = { dis: { value: 0 }, tint: { value: new T.Vector4(1, 1, 1, 0) }, eye: { value: new T.Vector4(0, 0, 0, 0) } }; this.mats = []; const by = new Map(); const fix = m0 => { if (by.has(m0)) return by.get(m0); const m = new T.MeshStandardMaterial({ map: m0.map, color: m0.color, roughness: .72, side: m0.side }); m.onBeforeCompile = s => { s.uniforms.uTint = this.u.tint; s.uniforms.uDis = this.u.dis; s.uniforms.uRim = G.rim; s.uniforms.uRimK = G.rimK; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform vec4 uTint;uniform float uDis,uRimK;uniform vec3 uRim;float hq(vec3 p){return fract(sin(dot(floor(p*22.),vec3(12.9,78.2,37.7)))*4375.5);}\nvoid main() {').replace('#include <opaque_fragment>', '{float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);outgoingLight+=uRim*uRimK*fr*.8*(diffuseColor.rgb+.2);outgoingLight=mix(outgoingLight,uTint.rgb,uTint.a);if(uDis>0.){float n=hq(vViewPosition);if(n<uDis)discard;}}\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'hum'; by.set(m0, m); this.mats.push(m); return m; };
    this.bones = {}; ob.traverse(m => { if (m.isBone || /^(head|hand|chest|hips)/.test(m.name)) this.bones[m.name] = m; if (m.isMesh) { m.material = fix(m.material); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; } }); const put = (n, s) => { const w = weps.getObjectByName(n), h = this.bones['handslot' + s]; if (w && h) { const c = w.clone(); c.position.set(0, 0, 0); c.traverse(m => { if (m.isMesh) { m.material = fix(m.material); m.castShadow = true; } }); h.add(c); } }; put(d[2], 'r'); if (d[7]) put(d[7], 'l');
    ob.scale.setScalar(this.h / src.H); this.r = .42 * (o.k || 1); this.mx = new T.AnimationMixer(ob); this.ac = {}; this.cur = null;
  }
  act(n) { return this.ac[n] ||= clips[n] ? this.mx.clipAction(clips[n]) : null; }
  go(n, f = .18, sp = 1) { const a = this.act(n); if (!a) return; if (this.cur === a) { a.timeScale = sp; return; } a.reset().setLoop(T.LoopRepeat).setEffectiveWeight(1); a.timeScale = sp; a.fadeIn(f).play(); this.cur?.fadeOut(f); this.cur = a; }
  once(n, d, hold) { const a = this.act(n); if (!a) return; const L = a.getClip().duration; a.reset().setLoop(T.LoopOnce); a.clampWhenFinished = true; a.setEffectiveWeight(1); a.timeScale = L / d; a.fadeIn(.08).play(); if (this.cur && this.cur !== a) this.cur.fadeOut(.08); this.cur = a; this.lock = d; if (hold) this.lock = 99; }
  tint(r, g, b, a) { this.u.tint.value.set(r, g, b, a); }
  setShells() { }
  dispose() { this.root.removeFromParent(); this.mx.stopAllAction(); this.mx.uncacheRoot(this.obj); for (const m of this.mats) m.dispose(); const s = new Set(); this.obj.traverse(m => m.isSkinnedMesh && s.add(m.skeleton)); for (const k of s) k.dispose(); }
}
export class HumanAnim { // Animと同じ使い方
  constructor(m) { this.m = m; this.lock = 0; this.off = Math.random(); this.run = Math.random() < .5 ? 'Running_A' : 'Running_B'; }
  play(n, t, o = {}) { if (n === 'backstep') n = 'Dodge_Backward'; if (!clips[n]) n = 'Interact'; this.m.once(n, Math.min(t, 1.8), o.hold); this.lock = o.hold ? 99 : Math.min(t, 1.8); this.a = 1; } stop() { this.lock = 0; this.a = null; } hurt() { if (this.lock <= 0) { this.m.once('Hit_A', .35); this.lock = .3; } } die() { this.m.once('Death_A', .8, 1); this.lock = 99; }
  update(dt, s = {}) { if (this.lock > 0) this.lock -= dt; else { this.a = null; const v = s.speed || 0; if (v > 2.6) this.m.go(this.run, .15, v / 4.5); else if (v > .3) this.m.go('Walking_A', .2, v / 1.6); else this.m.go(s.stun ? 'Hit_B' : 'Idle_A', .2); } this.m.mx.update(dt); }
}
