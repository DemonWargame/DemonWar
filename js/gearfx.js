// 装備の特殊能力と、めずらしい素材の見つかり方。battle.js の終わりで gearHook(Battle) を呼ぶ
import { M, gearsOf } from './data.js';
import { extra } from './gear.js';
const pick = a => a[Math.random() * a.length | 0];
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
  const got = (B, k, n = 1, t) => { const T = B.loot.mat; T[k] = (T[k] || 0) + n; if (t) B.later(.9, () => { B.hk.toast?.(t); B.hk.sfx('rare'); }); };
  W('reward', function (g, v) {
    g(v); const q = this.q, L = this.loot;
    if (v.nushi || v.mid) got(this, 'horn'); if (v.main && q.roam) got(this, 'seal', q.lv >= 60 ? 2 : 1, '地の主のうろこを手に入れた！'); if (v.lv >= 60 && !v.boss && Math.random() < (v.nushi || v.elite ? .5 : .02)) got(this, 'star', 1, '星くずを拾った！');
    if (v.boss && q.bossf) { const h = q.hard | 0, n = (v.lv / 30 | 0) + h || (Math.random() < .5 ? 1 : 0); if (n) got(this, 'boss', n); if (h > 1) got(this, 'king'); if (q.bossf === 217) got(this, 'silk', 1 + (h > 1 ? 1 : 0)); }
    if (this.allies?.some(u => u.gx?.find && u.hp > 0 && Math.random() < u.gx.find)) { const k = Object.keys(L.mat).filter(k => /^([fwetdbn]|iron)$/.test(k)); if (k.length) got(this, pick(k)); }
  });
  W('obj', function (g, k, x, z, o = {}) { if (o.gat && o.onDie) { const f = o.onDie; o = { ...o, onDie: v => { f(v); if (Math.random() < .08) got(this, 'gem', 1, '深山の原石を見つけた！'); } }; } return g(k, x, z, o); });
  W('chest', function (g, ...a) { const u = g(...a); if (u?.onDie) { const f = u.onDie; u.onDie = v => { f(v); if (Math.random() < .12) got(this, 'old', 1, '宝箱の底に、古い小判があった！'); } } return u; });
}
