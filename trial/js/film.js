// ボスの登場ムービー。戦闘の画面の中でそのまま動く。座標はボスが原点、+z が主人公のいる方
import * as T from 'three';
import { G } from './gfx.js';
import { EC, C } from './fx.js';
import { objMesh } from './objs.js';
import { REEL } from './reel.js';
import { GOD } from './godreel.js';
import { opt, saveOpt } from './save.js';
import { Clip, CLIPS } from './n/clip.js';
export const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, eo = x => 1 - Math.pow(1 - cl(x), 3), ei = x => Math.pow(cl(x), 3), rr = (a, b) => a + (b - a) * Math.random();
const MIN = '"Shippori Mincho B1","Hiragino Mincho ProN","Yu Mincho",serif', DELA = '"Dela Gothic One",sans-serif';
let cv = null, X = null;
export class Film {
  constructor(B, b, shots, done, at, key) {
    Object.assign(this, { B, b, F: B.fx, L: B.L, S: shots, i: -1, t: 0, T: 0, done, sh: 0, own: [], h: b?.h || 6, al: (B.cast || B.allies).filter(u => u.hp > 0) }); const A = at || (b ? { x: b.x, z: b.z } : { x: B.lead.x, z: B.lead.z - 8 }); this.o = A; this.y = B.L.h(A.x, A.z); this.a = at ? 0 : Math.atan2(B.lead.x - A.x, B.lead.z - A.z); this.sa = Math.sin(this.a); this.ca = Math.cos(this.a);
    const q = B.g.grade; this.g0 = { exp: q.exp.value, sat: q.sat.value, con: q.con.value, vig: q.vig.value, blo: q.blo.value, blur: q.blur.value }; this.cam0 = B.g.camera; B.hk.cine?.(1); B.shots.length = 0; if (b) { b.sf0 = b.an.sf; b.hid = 0; }
    if (B.raid && b) b.m.root.scale.setScalar(34 / b.h); B.quiet(); this.al.forEach((u, i) => { const s = i ? (i % 2 ? 1 : -1) * Math.ceil(i / 2) : 0; this.set(u, s * 2.1, (B.raid ? 34 : 9.5) + Math.abs(s) * 1.1, Math.PI); });
    if (!cv) { cv = document.createElement('canvas'); cv.id = 'film'; X = cv.getContext('2d'); (document.getElementById('app') || document.body).append(cv); } cv.hidden = false; const W = B.g.W || 1280, H = B.g.H || 720; cv.width = W; cv.height = H; this.k = H / 720; this.W = W / this.k; this.x = X; const sb = this.sb = document.createElement('button'); sb.id = 'fskip'; sb.textContent = 'スキップ ▶▶'; /* 物語に重要なムービー(物語の場面と、物語の女神戦)は、最後まで一度見るまで、とばせない */ this.key = at ? key : B.q.ser != null && !B.q.bossf && !B.q.job ? key || 'last' : null; this.lockd = !!this.key && !opt.mv?.[this.key]; sb.hidden = this.lockd; sb.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (!this.lockd) this.skip(); }); cv.after(sb); this.next();
  }
  // ---- 位置 ----
  P(x, y, z) { return [this.o.x + x * this.ca + z * this.sa, this.y + y, this.o.z - x * this.sa + z * this.ca]; }
  V(x, y, z) { return new T.Vector3(...this.P(x, y, z)); }
  set(u, x, z, yaw = 0, y = null) { const p = this.P(x, 0, z); u.x = p[0]; u.z = p[2]; u.yaw = this.a + yaw; u.fy = y; u.y = y === null ? this.L.h(u.x, u.z) : this.y + y; }
  boss(x = 0, y = 0, z = 0, yaw = 0) { this.set(this.b, x, z, yaw, y); }
  play(m, d, hold) { this.b.an.play(m, d, { hold }); }
  cam(x, y, z, lx, ly, lz, fov = 46, roll = 0) { const c = this.cam0, p = this.P(x, y, z); if (!this.sky) p[1] = Math.max(p[1], this.L.h(p[0], p[2]) + .35); c.position.set(...p); c.up.set(0, 1, 0); c.lookAt(...this.P(lx, ly, lz)); const s = this.sh; if (s > .002) { c.position.x += rr(-s, s) * .5; c.position.y += rr(-s, s) * .5; c.position.z += rr(-s, s) * .5; c.rotateZ(rr(-s, s) * .025); } if (roll) c.rotateZ(roll); const f = this.W / 720 < 1.6 ? fov * 1.08 : fov; if (c.fov !== f) { c.fov = f; c.updateProjectionMatrix(); } c.updateMatrixWorld(); }
  dolly(k, a, b = a) { this.cam(...a.map((v, i) => lp(v, b[i] ?? v, k))); }
  shake(a) { this.sh = Math.max(this.sh, a); }
  // t が at を通りすぎた瞬間だけ真
  on(at) { return this.t >= at && this.t - this.dt < at; }
  every(a, b, g) { if (this.t < a || this.t > b) return false; return Math.floor((this.t - a) / g) !== Math.floor((this.t - this.dt - a) / g); }
  sfx(n) { this.B.hk.sfx(n); }
  gr(o) { for (const k in o) this.B.g.grade[k].value = k === 'exp' ? this.g0.exp * o[k] : o[k]; }
  flash(r, g, b, a) { this.B.g.grade.flash.value.set(r, g, b, a); }
  // ---- 効果。座標はムービーの座標 ----
  p(x, y, z, o) { const q = this.P(x, y, z); if (o.fx || o.fz) { const a = o.fx || 0, b = o.fz || 0; o = { ...o, dx: a * this.ca + b * this.sa, dz: -a * this.sa + b * this.ca }; } const c = Array.isArray(o.ce) ? o.ce.includes(2) : o.ce === 2; if (c) o = { ...o, s: o.s * 1.6, s2: (o.s2 || o.s * 1.4) * 1.6, n: Math.ceil((o.n || 1) * 1.7), al: Math.min(1, (o.al ?? 1) * 1.2) }; this.F.p(q[0], q[1], q[2], o); }
  sp(x, y, z, s, c, ce = 0, al = 1, r = 0, st = 1, add = 1) { this.F.sp(...this.P(x, y, z), s, c, ce, al, r, st, add); }
  burst(x, y, z, r, el) { const q = this.P(x, y, z); this.F.burst(q[0], q[2], r, el, q[1]); }
  shock(x, z, r, el, o) { const q = this.P(x, 0, z); this.F.shock(q[0], q[2], r, el, o); }
  bolt(a, b, el, w = .5, d = .25) { this.F.bolt(...this.P(...a), ...this.P(...b), el, w, d); }
  dust(x, z, r, c = '#b8a890', n = 10) { this.p(x, .4, z, { n, c, ce: 2, j: r * .5, jy: .2, v: r * .8, up: 1.5, s: r * .6, s2: r * 1.3, l: 1.3, al: .7, a: 0 }); }
  debris(x, y, z, r, c = '#8a7a68', n = 14) { this.p(x, y, z, { n, c, ce: 14, v: r * 1.8, up: r * 1.6, g: 12, s: r * .3, l: 1.3, w: 5, a: 0 }); }
  prop(k, x, y, z, s = 1, c) { const m = objMesh(k, c); m.scale.setScalar(s); m.position.set(...this.P(x, y, z)); m.rotation.y = this.a; this.B.scene.add(m); m.mv = (x, y, z) => m.position.set(...this.P(x, y, z)); this.own.push(m); return m; }
  wipe() { for (const m of this.own) { m.removeFromParent(); m.traverse?.(q => { q.geometry?.dispose(); q.material?.dispose?.(); }); } this.own = []; }
  // ---- 文字 ----
  txt(s, x, y, size, o = {}) { const c = this.x; c.save(); c.font = `${o.w || 700} ${size}px ${o.f || MIN}`; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.globalAlpha = cl(o.a ?? 1); c.letterSpacing = (o.sp || 0) + 'px'; c.translate(x, y); if (o.rot) c.rotate(o.rot); if (o.sc) c.scale(o.sc, o.sc); c.shadowColor = o.glow || 'rgba(0,0,0,.95)'; c.shadowBlur = (o.sh ?? 12) * this.k; if (o.st) { c.lineWidth = o.st; c.lineJoin = 'round'; c.strokeStyle = o.sc2 || '#0a0408'; c.strokeText(s, 0, 0); } c.fillStyle = o.c || '#fff'; c.fillText(s, 0, 0); c.restore(); }
  bars(h = 58) { const c = this.x; c.fillStyle = '#000'; c.fillRect(0, 0, this.W, h); c.fillRect(0, 720 - h, this.W, h); }
  black(a) { const c = this.x; c.fillStyle = `rgba(0,0,0,${cl(a)})`; c.fillRect(0, 0, this.W, 720); }
  // 1文字ずつ出る字幕
  sub(a, b, s, o = {}) { const t = this.t; if (t < a || t > b) return; const n = o.cps || 13, z = o.size || 34, c = this.x; c.font = `700 ${z}px ${MIN}`; c.letterSpacing = '3px'; const w = c.measureText(s).width; c.letterSpacing = '0px'; let x = this.W / 2 - w / 2, k = 0; for (const h of s) { c.font = `700 ${z}px ${MIN}`; const q = c.measureText(h).width + 3, g = (t - a) - k++ / n; if (g > 0) { const j = o.c ? 1.6 : 0; this.txt(h, x + q / 2 + rr(-j, j), 616 - (1 - eo(g / .15)) * 8 + rr(-j, j), z, { c: o.c, a: eo(g / .12) * (1 - ss(b - .25, b, t)), st: 6, glow: o.c }); } x += q; } }
  // 名乗り。二つ名と名前が、左下から大きく入る
  card(a, ep, name, col, o = {}) { const t = this.t - a; if (t < 0) return; const c = this.x, k = eo(t / .3), z = Math.min(o.size || 104, (this.W - 150) / name.length), y = o.y || 560, w = z * name.length * 1.06; c.save(); const g = c.createLinearGradient(0, 0, this.W, 0); g.addColorStop(0, 'rgba(0,0,0,.82)'); g.addColorStop(.6, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, y - z * 1.02, this.W * k, z * 1.72); c.fillStyle = col; c.fillRect(0, y + z * .66, (w + 110) * eo((t - .1) / .4), 5); c.restore(); let i = 0; for (const h of name) { const q = t - .04 - i * .045; if (q > 0) this.txt(h, 70 + z * .53 + i * z * 1.06, y + 4, z, { f: MIN, w: 800, sc: 1 + .9 * Math.pow(1 - cl(q / .13), 2), a: cl(q / .06), st: 10, sc2: '#0a0408', glow: col, sh: 26 }); i++; } this.txt(ep, 74, y - z * .74, 30, { al: 'left', a: eo((t - .3) / .3), c: col, sp: 7, st: 6 }); }
  // ---- 進める ----
  next() { this.S[this.i]?.out?.(this); this.wipe(); this.i++; this.t = 0; const s = this.S[this.i]; if (!s) { this.end(); return; } s.in?.(this); }
  skip() { if (this.dead) return; this.S.forEach((s, i) => { if (i >= this.i) s.must?.(this); }); this.S[this.i]?.out?.(this); this.i = this.S.length; this.end(); }
  end() {
    if (this.dead) return; this.dead = 1; this.sb.remove(); if (this.lockd) { opt.mv = { ...opt.mv, [this.key]: 1 }; saveOpt(); } this.wipe(); const B = this.B, c = B.g.camera; for (const k in this.g0) B.g.grade[k].value = this.g0[k]; this.flash(1, 1, 1, 0); X.clearRect(0, 0, cv.width, cv.height); cv.hidden = true; if (this.b) { this.b.an.sf = this.b.sf0; this.b.an.stop(); this.b.hid = 0; this.b.fy = null; if (!B.raid) this.boss(0, null, 0); else { this.b.m.root.scale.setScalar(1); this.b.x = this.b.hx; this.b.z = this.b.hz; this.b.yaw = 0; this.b.oy = 0; } this.b.fy = null; this.b.m.root.visible = true; }
    for (const u of this.al) u.fy = null; if (B.cos?.on) B.cos.show(1); B.film = null; B.yaw = this.a; B.camSnap = 1; B.hk.cine?.(0); this.done?.();
  }
  step(dt) {
    if (this.dead) return; const s = this.S[this.i], B = this.B; this.dt = dt; this.t += dt; this.T += dt; G; this.sh *= Math.exp(-dt * 5); const c = this.x; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(this.k, 0, 0, this.k, 0, 0); this.flash(1, 1, 1, 0); this.gr({ exp: 1, blur: 0, sat: this.g0.sat, vig: .45 });
    s.up?.(this, this.t, cl(this.t / s.d), dt); if (this.dead) return; for (const u of B.units) { if (u.gone) continue; const r = u.m.root; if (u.obj) continue; r.visible = !u.hid && !((s.solo || B.q.stage) && u !== this.b) && !(s.hideBoss && u === this.b); r.position.set(u.x, (u.fy == null ? this.L.h(u.x, u.z) : this.y + u.fy) + (u.oy || 0), u.z); r.rotation.y = u.yaw; u.an.update(dt, { speed: u.fs || 0, top: 5 }); if (!u.ft) u.m.tint(1, 1, 1, 0); else u.m.tint(...u.ft); }
    if (s.bars !== 0) this.bars(typeof s.bars === 'number' ? s.bars : 58); s.ov?.(this, this.t, cl(this.t / s.d)); if (this.T < .35) this.black(1 - this.T / .35); if (this.t >= s.d) this.next();
  }
}
export const hasFilm = (B, b) => !!(CLIPS[b.id] || B.raid && GOD[b.id] || REEL[b.id]);
// ボスのムービーを始める。台本がなければすぐ次へ
export function playBoss(B, b, done) { if (CLIPS[b.id]) { B.hk.cine?.(1); B.quiet(); return B.film = new Clip(document.getElementById('app'), b.id, () => { B.film = null; B.camSnap = 1; B.hk.cine?.(0); done?.(); }); } const S = (B.raid && GOD[b.id]) || REEL[b.id]; if (!S) { done?.(); return null; } B.hk.bgm?.(null); return B.film = new Film(B, b, [...(B.q.ser === 0 ? [TITLE()] : []), ...S(b)], done, null, 'b' + b.id); }

// 連戦の始まりを告げる題字
const TITLE = () => ({ d: 3.4, solo: 1, hideBoss: 1, bars: 0, in(f) { f.sfx('gong'); f.th = Array.from({ length: 26 }, (_, i) => [rr(0, 1), rr(0, .9), i % 3, rr(.6, 2.2)]); }, up(f, t) { if (f.on(1)) { f.sfx('boom'); f.sfx('beam'); } if (f.on(2.7)) f.sfx('snap'); }, ov(f, t) {
  const c = f.x, W = f.W, X = W / 2, e = ss(2.7, 3.3, t); c.fillStyle = '#05020a'; c.fillRect(0, 0, W, 720); const g = c.createRadialGradient(X, 360, 20, X, 360, W * .55); g.addColorStop(0, `rgba(150,20,90,${.55 * ss(.6, 1.4, t) * (1 - e)})`); g.addColorStop(1, 'rgba(20,0,40,0)'); c.fillStyle = g; c.fillRect(0, 0, W, 720);
  for (const [x, a, k, w] of f.th) { const y = 720 * eo((t - a) / .5) * (1 - e); if (y <= 0) continue; c.globalAlpha = .75; c.strokeStyle = ['#ff1a6a', '#ffb43c', '#c03cff'][k]; c.lineWidth = w; c.beginPath(); c.moveTo(x * W, 0); c.quadraticCurveTo(x * W + Math.sin(t * 2 + x * 9) * 14, y / 2, x * W, y); c.stroke(); } c.globalAlpha = 1;
  [...'女神戦'].forEach((h, i) => { const q = t - 1 - i * .09; if (q > 0) f.txt(h, X + (i - 1) * 190, 350 + Math.sin(t * 1.5 + i) * 5, 158, { w: 800, sc: 1 + 1.1 * Math.pow(1 - cl(q / .16), 2), a: cl(q / .08) * (1 - e), st: 14, sc2: '#1a0212', c: '#fff4e4', glow: '#ff1a6a', sh: 40 }); }); f.txt('右の羽、左の羽、そして', X, 490, 30, { a: ss(1.8, 2.2, t) * (1 - e), sp: 12, c: '#ffd98a' });
} });
