// 11〜20章のボス(221〜233)を、ほかのモンスターと同じように戦闘で使えるようにする。
// 形は boss.js と boss2.js。戦闘の側は Model と Anim として扱う
import * as T from 'three';
import * as A from './boss.js';
import * as C from './boss2.js';
import { G } from '../gfx.js';
import { hitAt } from '../anim.js';
import { Human, HumanAnim, loadHuman } from '../human.js';
import { HUM } from '../data.js';
const S = Math.sin, K = Math.cos, PI = Math.PI, cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lp = (a, b, k) => a + (b - a) * k, V = (x, y, z) => new T.Vector3(x, y, z);
const dragon = () => { const R = A.suzuri(), P = [[0, 9, 5.5], [0, 8.6, 2.4], [0, 5, -1], [3.4, 1.7, -3], [6.4, 1.5, 1], [2.4, 1.5, 5.4], [-4, 1.5, 4.6], [-6.6, 1.5, -1], [-3, 1.5, -6], [4, 1.3, -8.4], [9.5, 1, -7]]; const c = new T.CatmullRomCurve3(P.map(p => V(...p)));
  R.pose = (t, o = {}) => { const u = o.up || 0, h = o.hit || 0; P.forEach((p, i) => { const q = c.points[i], n = Math.max(0, 1 - i / 3); q.set(p[0] + S(t * 1.1 - i * .7) * (i < 3 ? .5 : .25), Math.max(1, p[1] + (i < 3 ? .35 * S(t * 1.5 - i * .5) : 0) + n * (u * 2.4 - h * 5.6 - (o.low || 0) * 5)), p[2] + n * (h * 5 - u * 2)); }); c.updateArcLengths(); R.along(c, 0, 38, { jaw: .15 + .1 * S(t * 2) + (o.open || 0) }); }; R.pose(0); return R; };
// f=形、H=もとの高さ、p=(準備 u, 打つ瞬間 h, 歩き w, 倒れこみ g, 時計 t) から、形の動きを決める
const D = {
  221: { f: A.shimi, H: 6.4, p: (u, h, w, g) => ({ amp: .5 + w * .4, run: .5 + w, rise: u * .75 + h * .15 - g * .1, open: Math.max(u * .6, h), look: g * .3 }), lunge: 2.4 },
  222: { f: A.gonbe, H: 8.6, p: (u, h, w, g) => ({ walk: w, reach: u * .55 + h * 1.0, look: -u * .2 + g * .5 }), lunge: 1.4 },
  223: { f: A.bokuju, H: 7.4, p: (u, h, w, g) => ({ walk: w, raise: u, slash: h, low: h * .5 + g, look: g * .4 }), lunge: 1.8 },
  225: { f: C.maki, H: 6.6, p: (u, h, w, g, t) => ({ walk: w, open: Math.max(h, u * .3), rear: u * .9, spin: u * .4 + t * .02, wind: h, tilt: g * .4 }), lunge: 2.2 },
  226: { f: dragon, H: 11.5, p: (u, h, w, g) => ({ up: u, hit: h, open: Math.max(u * .4, h * .8), low: g }), lunge: .4 },
  227: { f: C.hittou, H: 8.6, p: (u, h, w, g) => ({ mie: u, slash: h, whirl: h > .02 && h < .98 ? h : 0, wind: w * .6, turn: g * .4 }), lunge: 1.6 },
  228: { f: A.origami, H: 9.5, p: (u, h, w, g) => ({ open: 1 - u * .35 - g * .55, flap: .6 + h * .9 + w * .5, look: h * .5 }), lunge: 1.4, fly: -1.9 },
  229: { f: C.zou, H: 7.6, p: (u, h, w, g) => ({ walk: w, up: u, stamp: h + g * .4 }), cam: 3.5, lunge: .9 },
  230: { f: C.bunbou, H: 12.5, p: (u, h, w, g) => ({ walk: w, up: Math.max(0, u - h * .8), turn: h * .6, join: 1 }), lunge: 1.4 },
  231: { f: A.kataribe, H: 1.75, p: (u, h, w, g) => ({ write: .4 + u, up: u, upL: u * .6, lean: h * .28 + g * .3, nod: .12 + h * .2, flow: .05, eye: u * .8, wind: u }), cam: 3, lunge: .6 },
  232: { f: C.kaki, H: 1.75, p: (u, h, w, g) => ({ spread: 1 - g * .5, up: .5 + u * .5, upL: .5 + u * .4, lean: h * .3 + g * .3, eye: 1, wind: 1 + u }), cam: 3.5, lunge: .6 },
  233: { f: C.oshimai, H: 2.1, p: () => ({ k: 1 }), lunge: 0, fly: .55 }
};
const UP = /raise|cast|summon|flare|roar|pray|howl|laugh|guard|press|dance/;
class BModel {
  constructor(id, h) { const d = D[id]; this.d = d; this.nb = id; this.cam = d.cam || 0; this.root = new T.Group(); this.lean = new T.Group(); this.root.add(this.lean); const o = this.obj = d.f(); this.scale = h / d.H; o.scale.setScalar(this.scale); this.lean.add(o); this.h = h; this.r = h * .3; this.bones = {}; this.fur = null; this.mats = []; this.u = { s: { value: 1 }, dis: { value: 0 }, tint: { value: new T.Vector4(1, 1, 1, 0) }, eye: { value: new T.Vector4(0, 0, 0, 0) } };
    const u = this.u, set = new Set(); o.traverse(m => { m.frustumCulled = false; for (const q of m.material ? [m.material].flat() : []) if (!set.has(q)) { set.add(q); this.mats.push(q); if (!q.isMeshStandardMaterial) continue; const f = q.onBeforeCompile, k = q.customProgramCacheKey?.bind(q); q.onBeforeCompile = (s, r) => { f?.call(q, s, r); s.uniforms.uBt = u.tint; s.uniforms.uBd = u.dis; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform vec4 uBt;uniform float uBd;\nvoid main() {\n if(uBd>0.&&fract(sin(dot(floor(gl_FragCoord.xy/4.),vec2(12.9898,78.233)))*43758.5453)<uBd)discard;').replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,uBt.rgb,uBt.a);\n#include <opaque_fragment>'); }; q.customProgramCacheKey = () => 'nb' + (f ? id : '') + (k && f ? k() : ''); } }); }
  setShells() { } tint(r, g, b, a) { if (r === 1 && b > .8) a *= .1; this.u.tint.value.set(r, g, b, a); }
  dispose() { this.root.removeFromParent(); this.obj.traverse(m => { if (m.isMesh) m.geometry.dispose(); }); for (const m of this.mats) m.dispose(); }
  nbAnim(o) { return new BAnim(this, o); }
}
class BAnim {
  constructor(m) { this.m = m; this.a = null; this.sf = .55; this.kind = 'boss'; this.b = m.bones; this.hd = []; this.o = {}; this.w = 0; this.u = 0; this.h = 0; this.g = 0; this.hitT = 0; this.t = Math.random() * 9; }
  play(n, t, o = {}) { this.a = { n, t: 0, d: t, hold: o.hold, amp: o.amp ?? 1, hit: hitAt(n) || .5, up: UP.test(n) }; } stop() { this.a = null; } hurt() { this.hitT = .22; } die() { this.dead = 1; this.dt = 0; }
  update(dt, s = {}) { const m = this.m, d = m.d; this.t += dt * (this.sf / .55); this.hitT -= dt; let u = 0, h = 0, g = this.dead || s.stun > 0 || s.stun === true ? 1 : 0; const a = this.a; if (a) { a.t += dt; const x = Math.min(1, a.t / a.d); if (a.n === 'guard') g = 1; else if (a.up) u = a.hold ? cl(x * 8) : S(cl(x * 1.5) * PI / 2) * (1 - cl((x - .8) / .2)); else { u = cl(x / (a.hit * .8)) * (1 - cl((x - a.hit) / .06)); h = x > a.hit - .04 ? cl((x - a.hit + .04) / .06) * (1 - cl((x - a.hit - .12) / Math.max(.1, .88 - a.hit))) : 0; } if (x >= 1 && !a.hold) this.a = null; }
    const k = Math.min(1, dt * 14), w = Math.min(1, (s.speed || 0) / Math.max(1, (s.top || 5) * .5)); this.u += (u - this.u) * k; this.h += (h - this.h) * Math.min(1, dt * 26); this.g += (g - this.g) * Math.min(1, dt * 5); this.w += (w - this.w) * Math.min(1, dt * 6); m.obj.pose(this.t, d.p(this.u, this.h, this.w, this.g, this.t)); const L = m.lean, q = m.h / 8, leap = a && /leap|stomp|slam|press/.test(a.n) ? this.u : 0; L.position.set(this.hitT > 0 ? S(this.hitT * 90) * .07 * q : 0, (d.fly || 0) * q * (1 - this.g * .8) + leap * 1.1 * q, this.h * d.lunge * q - this.u * .5 * q); L.rotation.set((this.h * .16 - this.u * .08 + this.g * .1) * (d.lunge ? 1 : 0), 0, this.g * .06); }
}
if (!HUM.zk) Object.defineProperty(HUM, 'zk', { value: ['名前のない剣士', 'h_knight', 'sword-1handed', 'n', [], 1, 1.5], writable: true }); // 図鑑の人の一覧には出さない
export async function src(id) {
  if (id === 224) { const s = await loadHuman('zk'); return { nb: ({ h }) => { const m = new Human('zk', s, {}); m.root.scale.setScalar(h / 1.5); m.nb = 224; m.cam = 0; const tn = m.tint.bind(m); m.tint = (r, g, b, a) => tn(r, g, b, r === 1 && b > .8 ? a * .4 : a); m.nbAnim = () => new HumanAnim(m); m.lean ||= m.root; return m; }, size: { y: 1.7 } }; }
  return { nb: ({ h }) => new BModel(id, h), size: { y: 1 } };
}
export const HT = D;
