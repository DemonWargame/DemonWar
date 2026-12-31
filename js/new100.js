// 新しい仲間100体(501〜600)の特性の効果。名前と説明は mon100.js。
// battle.js の終わりで hook(Battle) を呼ぶと、戦いの計算に入る。xn は図鑑の番号(1〜100)
import { ST, BAD, ROLE, M, TRAIT, pow, traitOf, gearsOf } from './data.js';
import { extra } from './traits.js';
import { S } from './save.js';
import { Versus } from './versus.js';
import { Model } from './models.js';
const PI = Math.PI, hyp = Math.hypot, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], dist = (a, b) => hyp(a.x - b.x, a.z - b.z), nrm = a => { while (a > PI) a -= PI * 2; while (a < -PI) a += PI * 2; return a; };
const WIDE = new Set(['nova', 'ring', 'rain', 'donut', 'wave', 'sweep', 'star', 'spiral', 'fan', 'mark']), SKY = new Set(['rain', 'lob', 'leap']), SHOT = new Set(['proj', 'boom']);
const FLY = new Set(['proj', 'boom', 'homing', 'lob', 'rain', 'chase', 'pool', 'mine', 'spiral', 'mark', 'chain', 'ring', 'wave', 'sweep', 'pull']);
const TURN = { burn: 'regen', bleed: 'regen', wet: 'spdup', para: 'spdup', slow: 'spdup', heavy: 'defup', curse: 'atkup', atkdn: 'atkup', defdn: 'defup' }, GOOD = ['atkup', 'defup', 'spdup', 'regen'];
const memo = () => S.d.tm ||= {};
const xs = (B, side, n) => { for (const u of B.n1 || []) if (u.xn === n && u.side === side && u.hp > 0 && !u.gone) return u; return null; };
const xnear = (B, v, n, r, other = true) => { for (const u of B.n1 || []) if (u.xn === n && u.side === v.side && u.hp > 0 && !u.gone && (!other || u !== v) && dist(u, v) < r) return u; return null; };
const say = (B, u, t, c = '#ffe08a') => B.fx.word(u.x, u.y + u.h + .8, u.z, t, c, .85);
const full = u => u.hp / u.max;
const aggro = (B, u) => {
  let a = u.ag0 || TRAIT[M[u.id]?.tr]?.aggro || 1; const n = u.xn;
  if (n === 19 && full(u) < .5) a *= .3; if (n === 25 && !B.plOf(u)) a *= .4; if (n === 100 && (u.ft || 0) < 10) a = -2; if (n === 86 && B._f && pow(B._f.id) < pow(u.id) && !B._f.boss) a = -3;
  if (full(u) < .5 && xs(B, u.side, 42)) a = Math.min(a, -1); return a;
};
const bind = (B, u) => {
  const t = u.data ? traitOf(u.data) : TRAIT[M[u.id]?.tr] || {}, gh = t.heal || 1; u.ag0 = t.aggro; const P = { aggro: { get: () => aggro(B, u) } }, n = u.xn;
  if (n === 1) P.heal = { get: () => gh + .2 * Math.min(4, B.units.filter(p => p.side === u.side && p.data && p.hp <= 0).length) }; if (n === 33) P.heal = { get: () => gh + Math.min(.3, (u.ft || 0) / 90 * .3) }; if (n === 79) P.heal = { get: () => gh * (u.moon === 0 ? 1.3 : 1) };
  if (n === 39) P.nokb = { value: 1 }; return Object.create(t, P);
};
// 自分や近くの味方の、守りと速さ
const mul = (B, u, k) => {
  let m = 1; const n = u.xn, h = u.hp / u.max, L = B.n1;
  if (k === 'spd') { if (n === 2) m *= 1 + .2 * Math.min(1, (1 - h) * 2); if (n === 20 && u.ft > 60) m *= 1.12; if (n === 55 && u.face === 2) m *= 1.12; if (u.hv) m *= 1 - (u.boss ? .15 : .35) * u.hv / 10; }
  if (k === 'def') { if (n === 8 && u.xs > 3) m *= 1.3; if (n === 9 && u.once) m *= .85; if (n === 55 && u.face === 1) m *= 1.12; if (n === 87 && u.last1) m *= 1.4; }
  if (u.verse > B.t) m *= 1.15; if (k !== 'spd' && B.horn?.[1 - u.side]) m *= .9; if (k === 'def' && B.fate?.[u.side] === 'def') m *= 1.12;
  if (L?.length) { if (k === 'spd' && u.sp > 1) { if (xnear(B, u, 3, 10, false)) m *= 1.1; const c = xs(B, u.side, 100); if (c && (c.ft || 0) < 10) m *= 1.1; } if (k === 'def') { const g = xnear(B, u, 25, 9); if (g && !B.plOf(g)) m *= 1.06; } } return m;
};
// 与える攻撃の倍率
const atk = (B, u, v, a, o) => {
  let m = 1; const n = u.xn, side = u.side;
  switch (n) {
    case 6: if (BAD.some(s => v.st[s])) m *= 1.18; break; case 9: if (u.once) m *= 1.3; break; case 10: if (u.st.burn) m *= 1.15; break; case 16: if (Math.abs(nrm(Math.atan2(v.x - u.x, v.z - u.z) - u.yaw)) < 1.05) m *= 1.15; break;
    case 17: m *= 1 + Math.min(.24, u.ap === v.uid ? (u.apn || 0) * .03 : 0); break; case 28: if (o.wk) m *= .9; break; case 55: if (u.face === 0) m *= 1.12; break; case 60: m *= 1 + (u.gr || 0); break; case 62: m *= 1 + Math.min(.2, dist(u, v) / 9 * .2); break;
    case 45: m *= 1 + Math.min(.2, (u.xr || 0) / 5 * .2); break; case 79: if (u.moon === 1) m *= 1.2; break; case 88: m *= 1 + (u.sake || 0); break; case 96: if (full(v) < .25) m *= 1.35; break; case 99: if (v.hp > u.hp) m *= 1.1; break;
  }
  if (u.verse > B.t) m *= 1.15; if (B.fate?.[side] === 'atk') m *= 1.12; if (B.horn?.[1 - side]) m *= .9;
  if (B.n1?.length) { const g = xs(B, side, 29); if (g) m *= 1 + (g.gk || 0); const c = xs(B, side, 83); if (c) m *= 1 + Math.min(.2, .04 * B.foes(u).filter(f => !f.obj && (f.act || f.boss || B.pvp) && dist(f, c) < 16).length); const t = xnear(B, v, 21, 8); if (t) m *= .88; } return m;
};

export function hook(Battle) {
  const P = Battle.prototype, W = (k, f) => { const g = P[k]; P[k] = function (...a) { return f.call(this, (...b) => g.apply(this, b), ...a); }; };
  W('add', function (g, id, side, x, z, o = {}) {
    const u = g(id, side, x, z, o); if (id > 500 && id <= 600) { u.xn = id - 500; (this.n1 ||= []).push(u); } if (u.xn || u.data) u.tr = bind(this, u);
    if (u.xn === 51 && u.data?.cur && !this.guest) { const k = ROLE[M[id].role].hp / ROLE.N.hp; if (k > 1) u.hp = u.max = Math.round(u.max * k); } return u;
  });
  W('remove', function (g, u) { const r = g(u); if (this.n1) this.n1 = this.n1.filter(v => v !== u); return r; });
  W('mult', function (g, u, k) { const m = g(u, k); return u.obj || k !== 'spd' && k !== 'def' ? m : m * mul(this, u, k); });
  W('trA', function (g, u, v, a, o) { return g(u, v, a, o) * atk(this, u, v, a, o || {}); });
  W('aiFoe', function (g, u, dt) { this._f = u; try { g(u, dt); } finally { this._f = null; } });
  const ai = Versus.prototype.ai; Versus.prototype.ai = function (u, dt) { this.B._f = u; try { return ai.call(this, u, dt); } finally { this.B._f = null; } };

  // ---- 技を出すとき ----
  W('start', function (g, u, a, tg, o = {}) {
    if (!a || u.obj || this.guest) return g(u, a, tg, o); const n = u.xn, hit = a.pow > 0; o = { ...o };
    if (hit) {
      let k = 1; const el = a.el === '*' || !a.el ? u.el : a.el;
      if (n === 15 && el === 'f') a = { ...a, pat: { ...a.pat, ...(a.pat.l ? { l: a.pat.l * 1.15 } : a.pat.r ? { r: a.pat.r * 1.15 } : {}) } };
      if (n === 22 && a.sg && u.copy) { a = { ...a, el: u.copy }; u.copy = null; }
      if (n === 39 && a.sg && u.stone) { k *= 1.3; u.stone = 0; }
      if (n === 54 && u.xc > 3) { k *= 1.4; say(this, u, 'よく考えた！'); }
      if (n === 57 && !u.boss) { const r = 1 + (Math.random() * 6 | 0); if (r === 1) { k *= .6; if (!o.wk) say(this, u, '1……', '#a0a0b8'); } else if (r === 6) { k *= 1.8; say(this, u, '6！'); } }
      if (n === 72 && u.xs > 3) { u.gaze = this.t + 1.4; say(this, u, 'じっ……'); }
      if (n === 90) { if (u.yaku === 7) { k *= 1.5; u.yaku = 0; say(this, u, '猪鹿蝶！', '#ff80a0'); } else if (!a.yo) { if (this.t - (u.yakT || 0) > 8) u.yaku = 0; u.yaku |= o.wk ? 1 : a.sg ? 2 : 4; u.yakT = this.t; } }
      if (k !== 1) o.pw = (o.pw ?? 1) * k;
      if (u.sand > this.t) a = { ...a, pat: { ...a.pat, ...(a.pat.l ? { l: a.pat.l * .85 } : {}), ...(a.pat.r ? { r: a.pat.r * .85 } : {}) } };
      if (!o.wk && a.n) { u.rep = u.pn === a.n ? 1 : 0; u.pn = a.n; } else if (!o.wk) u.rep = 0;
      if (!o.wk && this.n1?.length) { const e = this.n1.find(h => h.xn === 56 && h.side !== u.side && h.hp > 0 && dist(h, u) < 12); if (e) o.wind = (o.wind ?? a.wind ?? .4) + (this.pvp ? .12 : .3); }
    }
    const r = g(u, a, tg, o); if (r && hit) { u.xc = 0; if (n === 85 && o.wk && u.turn && u.cast) { u.cast.tw = 1; u.turn = 0; } } return r;
  });
  W('yoGo', function (g, u, tg, p) { if (u.yo >= 100 && u.yj) u.lastY = u.yj; return g(u, tg, p); });
  W('dodge', function (g, u, x, z, big, ok) {
    const d0 = u.dv; const r = g(u, x, z, big, ok); if (u.dv && u.dv !== d0 && !this.guest) {
      if (u.xn === 85) u.turn = 1; if (u.xn === 75) { this.fx.p(u.x, u.y + .3, u.z, { n: 12, c: '#a08050', ce: 2, v: 3, up: 2, s: .6, l: .6, a: 0 }); this.later(u.dv.d + .02, () => { if (u.hp <= 0 || u.gone || this.over) return; this.fx.burst(u.x, u.z, 2.4, 'e'); this.hk.sfx('boom2'); this.hitIf(u, { n: '', pat: { k: 'nova', r: 2.6 }, pow: 1, el: 'e', eff: 'kb' }, v => this.inC(v, u.x, u.z, 2.6), { x: u.x, z: u.z, nx: 1 }); }); }
    } return r;
  });

  // ---- 当たるとき ----
  const miss = (B, v, t) => { if (!(v.msT > B.t)) { v.msT = B.t + .35; say(B, v, t, '#a8e8ff'); } return true; };
  W('dmg', function (g, u, v, a, o = {}) {
    if (u.xn === 46 && a.sg && a.pow && !o.nx && !v.obj) { const p = (o.pow ?? a.pow) / 3, b = a.eff === 'kb' ? { ...a, eff: '' } : a, r = g(u, v, b, { ...o, kb: 0, pow: p, nx: 1 }); if (r) for (const i of [1, 2]) this.later(i * .11, () => { if (v.hp > 0 && !v.gone && u.hp > 0) this.dmg(u, v, i > 1 ? a : b, { ...o, pow: p, nx: 1, set: undefined }); }); return r; }
    const tw = u.xn === 85 && o.wk && !o.nx && u.cast?.tw, r = g(u, v, a, o); if (tw && r && !v.obj) this.later(.1, () => { if (v.hp > 0 && !v.gone && u.hp > 0) this.dmg(u, v, a, { ...o, nx: 1, set: undefined }); }); return r;
  });
  // かわす、なかったことにする
  P.nPre = function (u, v, a, o) {
    const n = v.xn, k = a.pat?.k; if (!this.n1?.length || o.nx) return false;
    if (n === 4 && !v.once) { v.once = 1; return miss(this, v, 'めったに当たらない'); } if (n === 5 && SKY.has(k)) return miss(this, v, '天井ぐらし'); if (n === 24 && SHOT.has(k) && Math.random() < .15) return miss(this, v, 'ひらり'); if (n === 30 && k === 'pool') return true;
    if (n === 52 && Math.random() < .12) return miss(this, v, '表情がない'); if (!o.wk && Math.random() < .15 && xnear(this, v, 58, 10, false)) return miss(this, v, 'さそいの灯');
    if (n === 11 && (v.seven = (v.seven || 0) + 1) >= 7) { v.seven = 0; return miss(this, v, 'なかったこと'); } return false;
  };
  P.nCc = function (u, v) { if (!this.n1?.length) return 0; if (u.gaze > this.t) return 9; return xnear(this, v, 69, 9, false) ? -9 : 0; };
  P.nDmg = function (u, v, a, o, d, cr, el, near, rt) {
    const n = u.xn, w = v.xn, k = a.pat?.k; if (!this.n1?.length) return d; const nx = o.nx;
    if (n === 28 && cr) d *= 1.33; if (n === 59 && u.el2) { const q = this.rt(u.el2, v); if (q > rt) d *= q / rt; } if (n === 35 && el === 'w' && u.hp >= u.max) d *= 1.2;
    if (n === 44) { const df = v.def * this.mult(v, 'def'), at = u.atk * this.mult(u, 'atk'); d *= (at + df) / (at + df * .7); if (v.sh > 0) v.sh *= .7; }
    if (u.gift && !nx) { d += Math.min(u.gift, v.max * .1); u.gift = 0; say(this, u, '消えない火', '#ff9a40'); }
    if (rt > 1.05) { const key = u.side + '-' + v.id, K = this.kn ||= new Set(); if (xs(this, u.side, 67) && (K.has(key) || !this.pvp && !u.side && S.d.seen[v.id])) d *= 1.08; K.add(key); }
    if (w === 13 && (a.eff === 'kb' || o.kb)) d *= .5; if (w === 16 && Math.abs(nrm(Math.atan2(u.x - v.x, u.z - v.z) - v.yaw)) > 2.1) d *= 1.15; if (w === 23 && u.st.slow) d *= .85; if (w === 40 && u.rep && !o.wk) d *= .5; if (w === 53 && WIDE.has(k)) d *= .8; if (w === 76) { if (el === 'n') d *= .88; else if (el === 'f') d *= 1.2; }
    if (w === 34) d = Math.min(d, v.max * .25); if (d > v.max * .2 && xnear(this, v, 69, 9, false)) d *= .8; return d;
  };
  // たおれる攻撃をこらえる
  P.nDie = function (u, v, d) {
    if (v.boss || v.obj) return d; if (v.mad > this.t) return Math.max(0, v.hp - 1); if (v.xo) return d;
    if (v.xn === 82) { v.xo = 1; v.hp = Math.max(1, Math.round(v.max * .2)); v.inv = this.t + .8; say(this, v, 'つづく', '#ff6a80'); this.fx.burst(v.x, v.z, 1.8, 'b'); return 0; }
    if (v.xn === 36) { v.xo = 1; v.inv = this.t + 3; say(this, v, '月へ帰る', '#ffe9a0'); this.fx.shock(v.x, v.z, 3, 'g', { quiet: 1, d: .6 }); return Math.max(0, v.hp - 1); }
    if (v.xn === 92) { v.xo = 1; v.mad = this.t + 10; v.hp = 1; v.inv = this.t + .5; say(this, v, 'まだやりたい！', '#ff8a40'); this.fx.burst(v.x, v.z, 2, 'f'); return 0; } return d;
  };
  P.nHit = function (u, v, a, o, d, cr, el, near) {
    if (u.cast) u.cast.hd = 1; if (!this.n1?.length || d <= 0) return; const n = u.xn, w = v.xn, t = this.t;
    if (n === 17) { if (u.ap === v.uid) u.apn = (u.apn || 0) + 1; else { u.ap = v.uid; u.apn = 0; } } if (n === 29) u.gk = Math.min(.1, (u.gk || 0) + .005);
    if (n === 38 && cr) { const s = GOOD.find(s => v.st[s]); if (s) { const e = v.st[s]; delete v.st[s]; this.status(u, s, u); if (u.st[s]) u.st[s].t = Math.max(e.t, u.st[s].t); say(this, u, 'いただき！'); } }
    if (n === 84) for (const s of GOOD) if (v.st[s]) v.st[s].t -= 1.5; if (n === 50 && a.pat?.k === 'pull' && !(v.plT > t)) { v.plT = t + 1; this.heal(u, u.max * .08 * (this.pvp ? .5 : 1)); } if (n === 65 && !(u.mk?.hp > 0 && !u.mk.gone)) { u.mk = v; say(this, v, '見こまれた', '#c890ff'); }
    if (w) {
      if (w === 22 && el && el !== 'n' && el !== v.el) v.copy = el; if (w === 39 && v.xs > .4 && !v.stone) { v.stone = 1; say(this, v, '不動', '#ffb060'); } if (w === 26 && near) u.sand = t + 6; if (w === 41) v.lastD = d; if (w === 88) v.sake = Math.min(.3, (v.sake || 0) + .03);
      if (w === 68 && !o.nx && (v.drum = (v.drum || 0) + 1) >= 8) { v.drum = 0; say(this, v, 'ドドン！', '#ffe040'); this.fx.shock(v.x, v.z, 6, 't', { d: .5 }); for (const f of this.foes(v).filter(f => !f.obj && dist(f, v) < 7).slice(0, 5)) { this.fx.bolt(f.x, f.y + 9, f.z, f.x, f.y, f.z, 't', .3); this.later(.05, () => f.hp > 0 && v.hp > 0 && this.dmg(v, f, { n: '', pat: { k: 'x' }, pow: 1.5, el: 't' }, { nx: 1 })); } }
      if (w === 98 && v.hp > 0) { const s = 5 - Math.ceil(v.hp / v.max * 6) + 1; while ((v.kids || 0) < Math.min(5, s)) { v.kids = (v.kids || 0) + 1; this.nStar(v, v.kids); } }
    }
    for (const h of this.n1) if (h.side === v.side && h.hp > 0 && !h.gone) { if (h.xn === 60 && h !== v && (cr || d > v.max * .15)) h.gr = Math.min(.3, (h.gr || 0) + .06); if (h.xn === 97 && near && !u.boss && !o.nx && dist(h, v) < 7) this.dmgRaw(u, Math.min(d * .1, u.max * .04), h); if (h.xn === 65 && h.mk === u && h !== v && !o.nx && !(h.mkT > t) && dist(h, u) < 14) { h.mkT = t + 1.4; this.fx.beam({ x: h.x, y: h.y + h.h * .6, z: h.z, yaw: Math.atan2(u.x - h.x, u.z - h.z), l: dist(h, u) }, 'd', .5, .2); this.later(.05, () => u.hp > 0 && h.hp > 0 && this.dmg(h, u, { n: '', pat: { k: 'x' }, pow: .8, el: 'd' }, { nx: 1 })); } }
  };
  // ヒトデビル: 小さなヒトデが、まわりを回って一緒に戦う
  P.nStar = function (u, i) {
    let m; try { m = new Model(this.src[u.id], { h: .42, shells: 0, shadow: false }); this.scene.add(m.root); } catch { m = null; } let tk = .6, q = i * 1.26, x = u.x, z = u.z; say(this, u, 'ちぎれた！', '#ff90b0');
    this.zone({ d: 24, tick: dt => { if (u.hp <= 0 || u.gone || this.over) { m?.dispose(); m = null; return true; } q += dt * 2.4; let f = null, b = 7; for (const v of this.foes(u)) if (!v.obj) { const d = dist(u, v); if (d < b) { b = d; f = v; } } const c = f || u, R = (f ? f.r : u.r) + .7, X = c.x + Math.sin(q) * R, Z = c.z + Math.cos(q) * R, e = Math.min(1, dt * 4); x += (X - x) * e; z += (Z - z) * e; if (m) { m.root.position.set(x, this.L.h(x, z) + .1 + .25 * Math.abs(Math.sin(this.t * 7 + i)), z); m.root.rotation.y = q + PI / 2; } if (f && (tk -= dt) < 0 && hyp(f.x - x, f.z - z) < f.r + 1.6) { tk = 1.5; this.fx.p(x, this.L.h(x, z) + .5, z, { n: 5, c: '#ff90b0', ce: 8, v: 3, s: .3, l: .3 }); this.dmg(u, f, { n: '', pat: { k: 'x' }, pow: .3, el: 'b' }, { wk: 1, nx: 1 }); } }, end: () => { m?.dispose(); m = null; } });
  };

  // ---- 効果、回復、たおれる ----
  W('status', function (g, v, s, u, k) {
    const E = ST[s]; if (!E || v.obj || v.hp <= 0 || !this.n1?.length) return g(v, s, u, k); const n = v.xn;
    if (!E.good && !v.boss) {
      if (s === 'burn' && xnear(this, v, 15, 8, false) || n === 20 && s === 'slow' || n === 3 && s === 'heavy') { say(this, v, 'むこう', '#cfd8ff'); return; }
      if (n === 18 && s === 'curse') { say(this, v, 'はね返した', '#ffe08a'); if (u && u.side !== v.side && u.hp > 0 && u.xn !== 18) g(u, s, v, k); return; }
      if (n === 51) { say(this, v, '裏の裏', '#ff90e0'); return g(v, TURN[s] || 'spdup', v); }
      if (n !== 49 && u?.side !== v.side) { const h = xnear(this, v, 49, 10); if (h && h.hp > 0) { say(this, h, '引きうけた', '#ffb0a0'); return g(h, s, u, k); } }
    }
    const had = v.st[s]; g(v, s, u, k); if (n === 27 && s === 'burn' && v.st.burn && !had) { say(this, v, 'もえひろがる', '#ff8a3a'); for (const f of this.foes(v)) if (!f.obj && dist(f, v) < 4.5) g(f, 'burn', v, 1); }
    if (E.good && u?.xn === 31 && u.data && !u.side && !this.pvp && !this.net) memo().b = s;
  });
  W('heal', function (g, v, n) {
    if (v.hp <= 0 || v.obj || !this.n1?.length) return g(v, n); if (this.n1.some(h => h.xn === 93 && h.side !== v.side && h.hp > 0 && dist(h, v) < 6)) n *= .5;
    const h0 = v.hp; g(v, n); const got = v.hp - h0, over = n - got; if (over > 1 && !(v.over > this.t) && xs(this, v.side, 61)) { const s = Math.min(over, v.max * (this.pvp ? .08 : .15)); if (v.sh < s) { v.sh = s; v.over = this.t + 2; this.later(10, () => { if (v.sh > 0 && v.sh <= s) v.sh = 0; }); } }
    if (v.xn === 95 && got > 0 && !this._sh) { const w = this.pals(v).filter(p => p !== v && p.hp < p.max).sort((a, b) => full(a) - full(b))[0]; if (w) { this._sh = 1; try { this.heal(w, got * .5); } finally { this._sh = 0; } } }
  });
  W('kill', function (g, v, by) {
    if (!this.n1?.length || v.obj || this.guest) return g(v, by); const lead = v.data && this.plOf(v), pals = this.pals(v).filter(p => p !== v), foes = this.foes(v).filter(f => !f.obj), n = v.xn, X = v.x, Z = v.z, mark = v.hm; g(v, by); if (v.hp > 0) return;
    if (by && by.hp > 0 && by.side !== v.side) { if (by.xn === 78) this.heal(by, by.max * .2); if (by.mad > this.t) { by.mad = 0; by.hp = Math.max(by.hp, Math.round(by.max * .3)); say(this, by, 'もう一回！', '#ffb040'); } }
    const next = lead && lead.lead !== v && lead.lead?.hp > 0 ? lead.lead : pals.sort((a, b) => dist(a, v) - dist(b, v))[0];
    if (n === 41 && next && v.lastD) next.gift = v.lastD * .5; if (n === 73 && next) { next.verse = this.t + 20; say(this, next, '一句、受けとった', '#a0d8ff'); } if (n === 71) v.keepHp = mark || .3;
    if (n === 91 && by && by.hp > 0) { this.status(by, 'curse', v); this.status(by, 'defdn', v); } if (n === 47) { this.fx.shock(X, Z, 7, 'e', { d: .5 }); this.hk.sfx('boom'); for (const f of foes) if (dist(f, v) < 7 && !f.boss) { f.stun = Math.max(f.stun, this.pvp ? 1.2 : 2); this.cancel(f); } }
    if (n === 48) { let tk = 0; this.zone({ d: 10, tick: dt => { if (this.over || v.hp > 0) return true; this.fx.sp(X, this.L.h(X, Z) + 1 + .2 * Math.sin(this.t * 3), Z, 1.3, '#a0c8ff', 4, .6); if ((tk -= dt) < 0) { tk = 1; for (const p of this.units) if (p.side === v.side && p.hp > 0 && !p.obj && hyp(p.x - X, p.z - Z) < 11) this.heal(p, p.max * (this.pvp ? .012 : .02)); } } }); }
    if (xs(this, v.side, 43) && v.data) { let tk = 0; this.zone({ d: 8, tick: dt => { if (this.over) return true; if (Math.random() < .5) this.fx.p(X + rnd(-1.6, 1.6), this.L.h(X, Z) + .3, Z + rnd(-1.6, 1.6), { n: 1, c: '#ffb0d0', ce: 16, up: 1, s: .35, l: .9 }); if ((tk -= dt) < 0) { tk = 1; for (const p of this.units) if (p.side === v.side && p.hp > 0 && !p.obj && hyp(p.x - X, p.z - Z) < 4.5) this.heal(p, p.max * (this.pvp ? .015 : .03)); } } }); }
  });
  W('revive', function (g, v, k = .4) { if (xs(this, v.side, 74)) k += .2; if (v.keepHp) { k = Math.max(k, v.keepHp); v.keepHp = 0; } g(v, Math.min(1, k)); this.nCall(v); });
  P.nCall = function (v) { if (!v?.data || !this.n1?.length || this.guest || v.clT > this.t) return; const h = xs(this, v.side, 12); if (h && h !== v) { v.clT = this.t + 20; this.yoAdd(v, 20 / (this.plOf(v) ? 1 : .6)); } };
  W('setLead', function (g, u, p = this) { const l0 = p.lead; g(u, p); if (p.lead !== l0 && l0) this.nCall(p.lead); });

  // ---- 毎コマ ----
  W('tickTr', function (g, u, dt) {
    g(u, dt); if (u.hv) u.hv = Math.max(0, u.hv - dt * .5); const n = u.xn; if (!n || u.hp <= 0) return; const t = this.t, on = this.pvp ? t > 3 : u.side ? u.act : this.inFight();
    if (!u.xi) { u.xi = 1; if (n === 63 && u.data && !u.side && !this.pvp && !this.net) { const k = 1 + .03 * Math.min(5, memo().w || 0); u.max = Math.round(u.max * k); u.hp = Math.round(u.hp * k); } }
    if (on) { u.ft = (u.ft || 0) + dt; if (!u.xf) { u.xf = 1; this.nOpen(u); } } const still = u.sp < .6 && !u.dv && !u.dash; u.xs = still ? (u.xs || 0) + dt : 0; u.xr = u.sp > 2 ? Math.min(6, (u.xr || 0) + dt) : 0; u.xc = (u.xc || 0) + dt;
    switch (n) {
      case 9: if (!u.once && full(u) <= .5) { u.once = 1; say(this, u, '毛の下は……！', '#ff7090'); } break; case 10: if (u.st.burn) u.st.burn.tk = 1; break;
      case 14: if (on && (u.smT = (u.smT ?? 4) - dt) < 0) { const f = this.foes(u).filter(f => !f.obj && !f.boss && dist(f, u) < 9).sort((a, b) => dist(a, u) - dist(b, u))[0]; if (f) { u.smT = 10; say(this, u, 'にこっ', '#ffd0e0'); f.stun = Math.max(f.stun, this.pvp ? 1 : 2); this.cancel(f); } else u.smT = .5; } break;
      case 30: if ((u.pdT = (u.pdT || 0) - dt) < 0) { u.pdT = 1; if (this.pools?.some(p => !p.off && p.end > t && hyp(p.x - u.x, p.z - u.z) < p.r)) this.heal(u, u.max * .02); } break;
      case 32: for (const p of this.pals(u)) for (const s of BAD) if (p.st[s]) p.st[s].t -= dt; break; case 39: u.stun = 0; break;
      case 70: for (const f of this.foes(u)) if (!f.obj && dist(f, u) < 6) f.hv = Math.min(10, (f.hv || 0) + dt * 1.5); break;
      case 71: u.hst ||= []; if ((u.hsT = (u.hsT || 0) - dt) < 0) { u.hsT = 1; u.hst.push(full(u)); if (u.hst.length > 6) u.hst.shift(); u.hm = Math.min(.6, u.hst[0]); } break;
      case 77: if (u.ft > 90 && !this.horn?.[u.side]) { (this.horn ||= [])[u.side] = 1; say(this, u, 'おわりのラッパ', '#ffd060'); this.fx.shock(u.x, u.z, 12, 'b', { d: .9 }); this.hk.sfx('horn'); } break;
      case 78: if (on && u.hp > u.max * .15) { u.hgT = (u.hgT || 0) + dt; if (u.hgT > 1) { u.hgT = 0; u.hp = Math.max(1, Math.round(u.hp - u.max * .0025)); } } break;
      case 79: { const m = Math.floor((u.ft || 0) / 15) % 2; if (m !== u.moon) { u.moon = m; if (on) say(this, u, m ? '新月' : '満月', m ? '#a090ff' : '#ffe9a0'); } break; }
      case 81: if (on && !u.xo && u.lastY && full(u) < .3 && !u.cast && !(u.stun > 0)) { u.xo = 1; const Y = u.lastY; say(this, u, 'あとがき', '#ffe08a'); this.start(u, { ...Y, pow: Y.pow * .5, ride: (Y.ride || []).map(([k, v]) => [k, typeof v === 'number' ? v * .5 : v]) }, this.foes(u).filter(f => !f.obj).sort((a, b) => dist(a, u) - dist(b, u))[0] || null, { wind: .6 }); } break;
      case 87: u.last1 = !this.pals(u).some(p => p !== u && p.data); break;
      case 88: if (u.sake >= .24 && on && (u.swT = (u.swT ?? 5) - dt) < 0) { u.swT = rnd(5, 9); const q = rnd(0, 6.28); u.vx += Math.sin(q) * 6; u.vz += Math.cos(q) * 6; say(this, u, 'おっとっと', '#ffb0a0'); } break;
      case 89: if (!(u.hrT > t)) for (const f of this.foes(u)) { const c = f.cast; if (!c || c.wk || c.hd || c.ck || !c.a.pow || FLY.has(c.P.k) || c.t < c.w + .3 || dist(f, u) > 8) continue; c.ck = 1; u.hrT = t + 3; say(this, u, 'なんでやねん！', '#ffe040'); this.fx.slash(f.x, f.y + f.h * .8, f.z, rnd(0, 6), 1.6, 't', { d: .24 }); this.hk.sfx('hit'); if (!f.boss) { f.stun = Math.max(f.stun, .6); } this.status(f, 'para', u); break; } break;
      case 92: if (u.mad && u.mad <= t) { u.mad = 0; this.kill(u, null); } else if (u.mad && Math.random() < .3) this.fx.p(u.x, u.y + u.h * .6, u.z, { n: 1, c: '#ff8a30', ce: 13, up: 2, j: .5, s: .7, l: .5 }); break;
      case 94: if (u.shl && u.sh <= 0) { u.shl = 0; say(this, u, 'からが割れた！', '#e0b070'); this.fx.burst(u.x, u.z, 3, 'e'); this.hk.sfx('break'); this.hitIf(u, { n: '', pat: { k: 'nova', r: 4 }, pow: .5, el: 'e', eff: 'kb' }, v => this.inC(v, u.x, u.z, 4), { x: u.x, z: u.z, nx: 1 }); } break;
    }
  });
  // 戦いが始まったとき
  P.nOpen = function (u) {
    const n = u.xn, P = this.pals(u), pv = this.pvp; if (n === 37) { u.sh = Math.max(u.sh, u.max * (pv ? .14 : .2)); this.fx.dome(() => ({ x: u.x, y: u.y + u.h * .5, z: u.z }), u.h * .75, 'w', .9); } if (n === 94) { u.sh = Math.max(u.sh, u.max * .15); u.shl = 1; }
    if (n === 66) { say(this, u, 'お年玉！'); for (const p of P) if (p.yj) p.yo = Math.min(100, p.yo + 15); } if (n === 31) { const s = !pv && !u.side && !this.net && memo().b || 'atkup'; this.status(u, s, u); if (u.st[s]) u.st[s].t *= 2; }
    if (n === 55) { u.face = Math.random() * 3 | 0; say(this, u, ['怒り顔', '泣き顔', '笑い顔'][u.face]); } if (n === 59) { u.el2 = pick(['f', 'w', 'e', 'd', 'b'].filter(e => e !== u.el)); say(this, u, { f: '火', w: '水', e: '地', d: '闇', b: '血' }[u.el2] + 'に変異！', '#c0ff80'); }
    if (n === 64 && !this.fate?.[u.side]) { const a = Math.random() < .5; (this.fate ||= [])[u.side] = a ? 'atk' : 'def'; say(this, u, a ? '大吉！' : '凶……守りを固めよ'); }
    if (n === 80) { const r = 1 + (Math.random() * 6 | 0); say(this, u, r + 'の目！'); for (let i = 0; i < r; i++) { const p = pick(P), s = pick(GOOD); this.status(p, s, u); if (p.st[s]) p.st[s].t *= 1.5; } }
    if (n === 100) say(this, u, 'いつのまにか、いる', '#c0a0ff');
  };
  W('finish', function (g, win, why) {
    if (!this.over && !this.guest && !this.pvp && !this.auto) { const T = (this.allies || []).filter(u => u.data && (!this.net || !u.own)); if (win && T.some(u => u.xn === 7)) { const L = this.loot.item, k = (L.ink || 0) * .15; L.ink = (L.ink || 0) + Math.floor(k) + (Math.random() < k % 1 ? 1 : 0); } if (T.some(u => u.xn === 63)) memo().w = win ? Math.min(5, (memo().w || 0) + 1) : 0; } return g(win, why);
  });
}

// ---- 装備の特殊能力と、めずらしい素材の見つかり方 ----
export function gearHook(Battle) {
  const P = Battle.prototype, W = (k, f) => { const g = P[k]; P[k] = function (...a) { return f.call(this, (...b) => g.apply(this, b), ...a); }; };
  W('add', function (g, id, side, x, z, o = {}) { const u = g(id, side, x, z, o); if (u.data) { u.gx = extra(gearsOf(u.data)); if (u.gx?.yo0 && !this.pvp && u.yj) u.yo = Math.min(100, (u.yo || 0) + u.gx.yo0); } return u; });
  W('trA', function (g, u, v, a, o) {
    let m = g(u, v, a, o); const x = u.gx; if (!x) return m; const h = this.pvp ? .5 : 1;
    if (x.grow) m *= 1 + Math.min(.3, (u.gk || 0) * x.grow) * h; if (x.late) m *= 1 + x.late * Math.min(1, this.t / 180) * h; if (x.under && M[u.id]?.tier < 2) m *= 1 + x.under * h; if (x.lone && this.pals(u).filter(p => p.data).length < 2) m *= 1 + x.lone * h;
    if (x.dice) m *= this.pvp ? .8 + Math.random() * .5 : .4 + Math.random() * 1.5; if (x.miss && Math.random() < x.miss) m *= .02; return m;
  });
  W('dmg', function (g, u, v, a, o = {}) {
    const r = g(u, v, a, o), x = u.gx; if (!r || !x || !o.wk || o.re || v.obj) return r;
    if (v.hp > 0) for (const [s, p] of x.st || []) if (Math.random() < p * (this.pvp ? .5 : 1)) this.status(v, s, u);
    if (x.pon && !(u.ponT > this.t)) { u.ponT = this.t + 1.6; this.fx.word(v.x, v.y + Math.min(v.h, 5) + 1, v.z, pick(x.pon), '#ffe9a0', .85); } return r;
  });
  W('start', function (g, u, a, tg, o) { const r = g(u, a, tg, o); if (r && u.gx?.cost && a.sg && a.pow > 0 && !this.guest) { const d = Math.min(u.hp - 1, Math.round(u.max * u.gx.cost)); if (d > 0) { u.hp -= d; this.fx.num(u.x, u.y + u.h + .2, u.z, d, '#ffa0c0', .65); } } return r; });
  W('kill', function (g, v, by) { const r = g(v, by), x = by?.gx; if (x && !v.obj && v.side !== by.side && !this.pvp) { if (x.grow) by.gk = (by.gk || 0) + 1; if (x.eat) this.heal(by, by.max * x.eat); } return r; });
  // ---- 素材 ----
  const got = (B, k, n = 1, t) => { n = B.matN(n); if (!n) return; const T = B.loot.mat; T[k] = (T[k] || 0) + n; if (t) B.later(.9, () => { B.hk.toast?.(t); B.hk.sfx('rare'); }); };
  W('reward', function (g, v) {
    g(v); const q = this.q, L = this.loot;
    if (v.nushi || v.mid) got(this, 'horn'); if (v.main && q.roam) got(this, 'seal', q.lv >= 60 ? 2 : 1, '地の主のうろこを手に入れた！'); if (v.lv >= 60 && !v.boss && Math.random() < (v.nushi || v.elite ? .5 : .02)) got(this, 'star', 1, '星くずを拾った！');
    if (v.boss && q.bossf) { const h = q.hard | 0, n = (v.lv / 30 | 0) + h || (Math.random() < .5 ? 1 : 0); if (n) got(this, 'boss', n); if (h > 1) got(this, 'king'); if (q.bossf === 217) got(this, 'silk', 1 + (h > 1 ? 1 : 0)); }
    if (this.allies?.some(u => u.gx?.find && u.hp > 0 && Math.random() < u.gx.find)) { const k = Object.keys(L.mat).filter(k => /^([fwetdbn]|iron)$/.test(k)); if (k.length) got(this, pick(k)); }
  });
  W('obj', function (g, k, x, z, o = {}) { if (o.gat && o.onDie) { const f = o.onDie; o = { ...o, onDie: v => { f(v); if (Math.random() < .08) got(this, 'gem', 1, '深山の原石を見つけた！'); } }; } return g(k, x, z, o); });
  W('chest', function (g, ...a) { const u = g(...a); if (u?.onDie) { const f = u.onDie; u.onDie = v => { f(v); if (Math.random() < .12) got(this, 'old', 1, '宝箱の底に、古い小判があった！'); } } return u; });
}
