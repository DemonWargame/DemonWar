// 女神戦の世界: 星の空、鏡の床、天から下がる糸、太い光線。創造の間と、目に見えないうちに入れかわる
import * as T from 'three';
import { G } from './gfx.js';
import { V, C, rr, cl, lp, ss, eo, nebula, sky, U, floor, ripple, RG, Strips, Dots } from './kit.js';
export const MAG = C('#ff1a6a'), PNK = C('#c03cff'), GLD = C('#ffb43c'), WHT = C('#fff4e0'), ORG = C('#ff6a14');
const UP = V(0, 1, 0), HANDS = ['armL', 'armR', 'arm2L', 'arm2R', 'arm3L', 'arm3R'];
export class Cosmos {
  constructor(g, w, scene, y) {
    Object.assign(this, { g, w, scene, y, t: 0, beams: [], fx: [], thr: [], on: 0, tk: 0 }); U.neb.value ||= nebula(g.R); for (const r of RG) r.set(0, 0, 0, 0);
    this.sk = sky(); this.fl = floor(); this.fl.position.y = y; this.st = new Strips(9000); this.dots = new Dots(g.q > 1 ? 2600 : 1200); this.env = g.env('#2a1f7a', '#5a2a90', '#12082c', V(0, .4, 1), '#ff8ad0', .8);
    this.L = [[new T.HemisphereLight('#6a6cff', '#5a1050', 1), .75], [new T.DirectionalLight('#ffc0d8', 1), 1.9], [new T.DirectionalLight('#86a4ff', 1), 2.6]]; this.L[1][0].position.set(-20, 14, 30); this.L[2][0].position.set(18, 30, -40); for (const [l] of this.L) { l.intensity = 0; scene.add(l); }
    this.sun0 = w.sun.intensity; this.env0 = scene.environment; this.fog0 = [w.fog.color.clone(), w.fog.near, w.fog.far]; this.gr0 = { ex: g.grade.exp.value, sat: g.grade.sat.value }; this.hall = w.group.children.filter(m => m !== w.sun && m !== w.sun.target && !m.isLight); scene.add(this.sk, this.fl, this.st.m, this.dots.m); this.show(0);
  }
  // 世界を入れかえる。光の数は変えない(変えると、画面が一瞬止まるため)
  show(v) {
    this.on = v; const s = this.scene, w = this.w; for (const m of this.hall) m.visible = !v; this.sk.visible = this.fl.visible = !!v; for (const [l, k] of this.L) l.intensity = v ? k : 0; w.sun.intensity = v ? 0 : this.sun0; s.environment = v ? this.env : this.env0; s.environmentIntensity = v ? .7 : 1;
    if (v) { w.fog.color.set('#0a0420'); w.fog.near = 600; w.fog.far = 900; } else { w.fog.color.copy(this.fog0[0]); w.fog.near = this.fog0[1]; w.fog.far = this.fog0[2]; } const q = this.g.grade; q.exp.value = v ? 1.05 : this.gr0.ex; q.sat.value = v ? 1.12 : this.gr0.sat; q.con.value = v ? 1.1 : 1.06; q.vig.value = v ? .4 : .32; q.shade.value.set(v ? '#04010c' : w.t.fog[0]).multiplyScalar(v ? 1 : .025); G.rim.value.set(v ? '#b9a0ff' : w.t.sun[0]); G.rimK.value = v ? .9 : .8;
  }
  begin() { this.st.cam = this.g.camera.position; this.st.clear(); }
  P(x, y, z) { return V(x, this.y + y, z); }
  line(a, b, w, c, al = 1, core = 1, flat) { this.st.line(a, b, w, c, al, core, flat ? UP : undefined); }
  ripple(x, z, a) { ripple(x, z, a); }
  // 予告の細い線から、太い光線へ
  beam(a, b, w, c, pre, life = .42) { this.beams.push({ a, b, w, c, t: -pre, pre, life }); }
  pop(o) { this.scene.add(o.m); this.fx.push(o); return o; }
  // 天からの糸
  curtain(n, bz) { for (let i = 0; i < n; i++) { const a = rr(0, 6.283), r = rr(16, 62); this.thr.push({ x: Math.cos(a) * r, z: bz + Math.sin(a) * r, d: rr(0, 1), w: rr(.03, .09), c: Math.random() < .3 ? GLD : MAG, ph: rr(0, 6) }); } this.tk = 0; }
  threads(dt) { this.tk = Math.min(3, Math.max(0, this.tk + (this.cut ? -dt * 1.4 : dt))); const t = this.t; for (const h of this.thr) { const k = eo((this.tk - h.d * .8) / .5); if (k <= 0) continue; const y1 = lp(110, 0, k), p = []; for (let i = 0; i <= 7; i++) { const s = i / 7; p.push(V(h.x + Math.sin(t * 1.3 + h.ph + s * 3) * .25 * s, this.y + lp(110, y1, s), h.z)); } this.st.add(p, h.w, h.c, .5 * (.6 + .4 * Math.sin(t * 5 + h.ph)), .8); } }
  hand(b, i) { const m = b.m, h = b.h, s = i % 2 ? -1 : 1, k = i >> 1, hb = m.bones[HANDS[i]?.replace('arm', 'hand')]; if (hb) return hb.getWorldPosition(V()); const q = m.bones[HANDS[i]]; if (!q) return null; const v = q.getWorldPosition(V()); return v.add(V(s * h * [.30, .30, .2][k], h * [.26, -.1, -.24][k], h * .04)); }
  // 天から落ちてくる手。粘土のようになめらかで、少しすける
  palmMesh() { const g = new T.Group(), M = new T.MeshStandardMaterial({ color: '#f3c9ee', emissive: '#ff4fa8', emissiveIntensity: .22, roughness: .42, transparent: true, opacity: .86 }), add = (a, b, r) => { const d = b.clone().sub(a), m = new T.Mesh(new T.CapsuleGeometry(r, d.length(), 6, 14), M); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(m); }, pm = new T.Mesh(new T.SphereGeometry(1, 28, 18), M); pm.scale.set(3.1, 1.15, 3); pm.position.set(0, 1.2, 0); g.add(pm); for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 1.45, l = [2.1, 2.7, 2.5, 1.8][i]; add(V(x * .8, 1.5, 2), V(x * 1.12, 2.1, 2.4 + l * .75), .66); add(V(x * 1.12, 2.1, 2.4 + l * .75), V(x * 1.25, .55, 2.6 + l * 1.55), .54); } add(V(-2.2, 1.3, .2), V(-4, 1.7, 1.5), .72); add(V(-4, 1.7, 1.5), V(-4.5, .6, 3), .58); add(V(0, 1.6, -2), V(0, 5.5, -5.5), 1.25); g.userData.M = M; return g; }
  strings(b, al = .7) { const t = this.t; for (let i = 0; i < 6; i++) { const p = this.hand(b, i); if (!p) continue; const s = i % 2 ? 1 : -1; for (let j = 0; j < 3; j++) { const q = V(p.x - s * (j - 1) * 6 + Math.sin(t * .8 + j + i) * 3, this.y + (i < 2 ? 100 : 0), p.z - 10 - j * 6 + Math.cos(t * .7 + j * 2 + i) * 4), mid = p.clone().lerp(q, .5), L = []; if (i > 1) mid.y -= 3; for (let k = 0; k <= 7; k++) { const u = k / 7; L.push(p.clone().multiplyScalar((1 - u) ** 2).add(mid.clone().multiplyScalar(2 * u * (1 - u))).add(q.clone().multiplyScalar(u * u))); } this.st.add(L, .07, j & 1 ? MAG : GLD, al, 1); } } }
  // あやつられている者を、天からつるす糸
  tie(u, k = 1, al = .95) { for (let i = 0; i < 4; i++) { const a = i * 1.57 + .5, x = u.x + Math.cos(a) * u.r * .7, z = u.z + Math.sin(a) * u.r * .7, y0 = u.y + (u.oy || 0) + (u.fl || 0) + u.h * (i & 1 ? .55 : .85), p = []; for (let j = 0; j <= 6; j++) { const s = j / 6; p.push(V(x + (u.x * .3 - x) * s * s * .4 + Math.sin(this.t * 3 + i + s * 4) * .12 * s, lp(y0, this.y + 70, s) + (1 - k) * 70, z)); } this.st.add(p, .035, i & 1 ? MAG : GLD, al, 1); } }
  end(dt) {
    this.t += dt; U.t.value = this.t; this.threads(dt);
    this.beams = this.beams.filter(o => { o.t += dt; const { a, b, c, w } = o; if (o.t < 0) { const k = 1 + o.t / o.pre, e = a.clone().lerp(b, eo(k * 2)); this.line(a, e, .05, c, .9); const f = a.clone(), f2 = e.clone(); f.y = f2.y = this.y + .04; this.line(f, f2, .5 * k, c, .2, 0, 1); return true; } if (!o.on) { o.on = 1; o.fire?.(); } const k = o.t / o.life; if (k >= 1) return false; const q = (1.15 * (1 - k) ** .8 + .03) * w; this.line(a, b, q * 1.35, c, (1 - k) * .95); const f = a.clone(), f2 = b.clone(); f.y = f2.y = this.y + .05; this.line(f, f2, q * 3.2, c, .3 * (1 - k), 0, 1); if (k < .5) for (let i = 0; i < 2; i++) this.dots.put(a.clone().lerp(b, rr(.2, .8)), V(rr(-3, 3), rr(0, 5), rr(-3, 3)), { size: rr(.1, .3), life: .5, col: c, star: 1, drag: 2 }); return true; });
    for (const r of RG) if (r.w > .01) { r.z += dt * 17; r.w *= Math.pow(.94, dt * 30); } this.fx = this.fx.filter(o => { if (o.step(dt, this.g.camera)) return true; o.m.removeFromParent(); o.m.material.dispose(); return false; }); this.dots.step(dt); this.st.done(); this.sk.position.copy(this.g.camera.position);
  }
  dispose() { for (const m of [this.sk, this.fl, this.st.m, this.dots.m]) { m.removeFromParent(); m.traverse(q => { q.geometry?.dispose(); q.material?.dispose?.(); }); } this.fl.dispose?.(); for (const o of this.fx) o.m.removeFromParent(); this.rt?.dispose(); this.g.pre = null; }
}
