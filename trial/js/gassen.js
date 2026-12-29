// 新しいルールの5対5「百鬼合戦」: 3つの祠を取り合い、鬼火を先に集めた組の勝ち。たおれても戻ってこられる
import { Battle } from './battle.js';
import { Versus, cpuTeam, cost } from './versus.js';
import { M, BOSS } from './data.js';
import { S, save } from './save.js';
import { sfx, bgm, hasBgm, preload } from './audio.js';
import { ic, rankOf } from './icons.js';
import { objMesh } from './objs.js';
import { th } from './thumbs.js';
import * as UI from './ui.js';
import * as ON from './online.js';
const PI = Math.PI, hyp = Math.hypot, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], cl = (x, a, b) => x < a ? a : x > b ? b : x, $ = q => document.querySelector(q);
export const GOAL = 200;
const COL = ['#38b8ff', '#ff5a38', '#e8dcc0'], ORD = [['攻めろ', '空いた祠と、相手の祠へ向かう'], ['守れ', '自分たちの祠を守る'], ['集まれ', '操作している1体のそばへ来る']];
const EV = { x2: '中の祠が、2倍の鬼火を出す！', rain: '鬼火の雨！ 拾って集めろ！', moon: '血の月！ 全員の攻撃が1.5倍！', move: '神隠し！ 祠の場所が入れかわる！' };
const YAKO = [205, 211].map((i, k) => BOSS[i] ? i : [202, 203][k]);
const LV = [['ひかえめ', .35, .7], ['ふつう', .55, .85], ['手ごわい', .9, 1]];
const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'gassen.css'; document.head.append(css);
const rec = () => S.d.gas ||= { k: 1, w: 0, l: 0 };
const gasQ = (b, k) => ({ pvp: 'solo', gas: 1, title: '百鬼合戦', k, map: pick(['castle', 'forest', 'snow', 'desert', 'grave']), seed: 3000 + (Math.random() * 40 | 0), arena: 21, lv: 50, ch: 5, mobs: [], also: YAKO, steps: [], foes: b, i: -1, job: 1, pre: [], post: [], me: 0 });
// 人との対戦。種は部屋の持ち主が決め、全員が同じ場所で戦う
export const MAPS = ['castle', 'forest', 'snow', 'desert', 'grave'];
export const netQ = v => ({ ...gasQ(v.b, 1), map: v.map, seed: v.seed, an: v.an, bn: v.bn, vs: 1 });

export const TUNE = { base: 1, wk: 1, sk: 1, open: 1.9, cpu: [.2, .32, .5], ally: .45, jf: 2 };
export class Gassen extends Battle {
  constructor(...a) { super(...a); this.gs = 1; this.mode = new Rule(this, this.q); this.gk = Math.max(0, this.q.k ?? 1); this.mash = []; }
  // 1人だけに聞かせる音。相手の端末の人なら、そちらへ送る
  only(p, n) { if (!p) return; if (p === this) this.mode.mine(() => this.hk.sfx(n)); else this.net?.rec?.('gs', 'sfx', p.i, n); }
  upd(d) { super.upd(d); if (!this.paused) this.cueUp(); this.mode.hud(); }
  dispose() { for (const y of this.mode.yk) y?.u.m.dispose(); super.dispose(); }
  // 見切り返し: ジャスト回避されると、近くで攻めた側がくずれて、大きなすきができる
  dmg(u, v, a, o = {}) { const j = !!v && u.side !== v.side && !v.obj && v.hp > 0 && v.jd > this.t && v.inv > this.t && !(v.dgT > this.t); const r = super.dmg(u, v, a, o); if (j) this.parry(v, u); return r; }
  parry(v, u) {
    const P = this.plOf(v), A = this.plOf(u); v.cd.s = Math.min(v.cd.s, .15); v.inv = Math.max(v.inv, this.t + .55); if (P) P.mash = []; if ((P || A) && !this.over && this.mode.t > 3) { this.mode.add(v.side, TUNE.jf, v); this.fx.num(v.x, v.y + v.h + 1.3, v.z, TUNE.jf, '#ffd040', 1.1); } if (u.hp <= 0 || u.gone || u.boss || BOSS[u.id] || hyp(u.x - v.x, u.z - v.z) > 5.5) return;
    this.cancel(u); u.dash = null; u.stun = Math.max(u.stun, 1.25); u.open = this.t + 1.5; u.combo = 0; this.fx.word(u.x, u.y + u.h + .7, u.z, 'くずれた！', '#ffe060', 1.1); this.fx.slash(u.x, u.y + u.h * .5, u.z, Math.atan2(u.x - v.x, u.z - v.z), 2.4, v.el, { roll: rnd(-1, 1), d: .35 }); this.fx.shock(u.x, u.z, 2.4, 'g', { quiet: 1, d: .4 }); this.only(P, 'chance');
    if (!P) { v.tg = u; v.tt = 2; v.cd.a = 0; this.later(.22, () => { if (v.hp > 0 && u.hp > 0 && !v.cast && !(v.stun > 0) && hyp(u.x - v.x, u.z - v.z) < 7) { v.dv = null; const g = v.sg.own || !v.sg.pow ? null : v.sg; g ? this.start(v, g, u, { wind: .4 }) : this.weak(v, u); v.cd.s = v.sg.cd; } }); }
  }
  // 弱攻撃: 相手の弱攻撃はよけられる長さの予告つき。3回目は大きく、出したあとに息切れする
  weak(u, tg) {
    super.weak(u, tg); const c = u.cast, n = u.combo; if (!c || !c.wk) return; const P = this.plOf(u), k = P ? this.q.vs ? [2.2, 2, 1.9][n - 1] : [1, 1, 1.5][n - 1] : [2.6, 1.9, 2][n - 1]; c.w *= k; if (P && this.q.vs) c.w += cl(Math.max(0, ...this.pl.map(p => p.lag || 0)) / 1000 - .1, 0, .22); c.d = Math.max(c.d, c.w + .25 / c.qk); if (!P || this.q.vs) u.an.play(c.a.mv, c.w / Math.max(.3, .5), { amp: 1 }); if (P) { (P.mash ||= []).push(this.t); if (n === 3) u.rest = this.t + c.w + .8; }
  }
  doBuf(p = this) { const u = p.lead, b = p.buf; if (b && u && u.rest > this.t && b.k !== 'd' && !(u.jd > this.t - 1.2 && u.dgT > this.t - 1)) { if (this.t - b.t > .38) p.buf = null; return; } super.doBuf(p); }
  // 同じ攻めをくり返すほど、相手に読まれる
  read(p) { if (!p) return 0; p.mash = (p.mash || []).filter(t => t > this.t - 5); return Math.min(.5, Math.max(0, p.mash.length - 3) * .1); }
  // 弱攻撃がもうすぐ当たるか
  near(u) { let b = null; for (const v of this.foes(u)) { const c = v.cast; if (!c || c.i || v.stun > 0 || !c.a.pow) continue; const left = c.w - c.t; if (left < 0 || left > .9 || b && b.left < left) continue; if (c.wk && c.P.k === 'arc' && this.inS(u, v.x, v.z, c.yaw, c.P.r + v.r * .6 + .35, c.P.a + 10)) b = { left, c, v }; } return b; }
  shotAt(u) { let b = null; for (const s of this.shots) { if (s.u.side === u.side || s.hit.has(u.uid)) continue; const dx = u.x - s.x, dz = u.z - s.z, d = hyp(dx, dz), f = dx * Math.sin(s.yaw) + dz * Math.cos(s.yaw), e = Math.abs(dx * Math.cos(s.yaw) - dz * Math.sin(s.yaw)); if (f < 0 || e > s.r + u.r + .3) continue; const left = (d - s.r - u.r) / s.s; if (left < .7 && (!b || left < b.left)) b = { left, c: s, v: s.u }; } return b; }
  // 操作中の1体に、もうすぐ来る攻撃(弱、技、玉)のうち一番早いもの
  next(u) { const L = [this.near(u), this.shotAt(u)], t = this.threat(u); if (t && !t.pool && t.left > 0 && t.d) L.push({ left: t.left, c: t.d }); return L.filter(Boolean).sort((a, b) => a.left - b.left)[0] || null; }
  cueUp() { const L = this.lead; if (!L || L.hp <= 0 || this.over) return; const q = this.nx = this.next(L); if (q) this.cue(L, q.left); }
  cue(L, left) { if (left > .6) return; const now = left < .2, k = Math.max(0, left) / .6, y = L.y + L.h * .5; this.fx.sp(L.x, y, L.z, 1.9 + k * 4.4, now ? '#50ffd8' : '#ffb050', 19, now ? 1 : .3 + .5 * (1 - k)); if (now) this.fx.sp(L.x, y, L.z, 2.3, '#50ffd8', 8, .6); }
  // 自動で動く側の見切り。強さで成功率が変わり、読まれている時は上がる
  skill(u) { return u.side && !this.q.vs ? TUNE.cpu[this.gk] : TUNE.ally; }
  npcDodge(u, th) { if (u.cd.d > 0 || th.pool) return false; if (u.sn !== th.d) { u.sn = th.d; u.ok = Math.random() < this.skill(u); } if (th.left > (u.ok ? .16 : .04)) return false; const [a, b] = this.flee(u, th); this.dodge(u, a, b, 0, u.ok); u.think = null; return true; }
  wkDodge(u) { const q = this.near(u) || this.shotAt(u); if (!q || u.stun > 0 || u.dv) return false; if (u.wc !== q.c) { u.wc = q.c; u.go = Math.random() < this.skill(u) * .6 + this.read(this.plOf(q.v)); } if (!u.go || q.left > .13 || u.cd.d > 0) return false; const a = Math.atan2(u.x - q.v.x, u.z - q.v.z) + (Math.random() < .5 ? 1.2 : -1.2); this.dodge(u, Math.sin(a), Math.cos(a), 0, 1); u.go = 0; return true; }
}
class Rule extends Versus {
  constructor(B, q) { super(B, q); cur = this; evt = 0; this.time = this.left = 180; this.pt = [0, 0]; this.ord = 0; this.yk = [null, null]; this.ycd = [0, 0]; this.ev = null; this.evs = ['x2', 'rain', 'moon', 'move'].sort(() => Math.random() - .5); this.fire = []; this.tl = []; }
  need() { return [...super.need(), ...YAKO]; }
  get me() { return this.B.side || 0; }
  col(k) { return COL[k < 0 ? 2 : k === this.me ? 0 : 1]; }
  // 中の表示は、相手の端末へは送らない(相手の端末は、届いた数字から自分の向きで描く)
  mine(f) { const n = this.B.net; if (!n?.rec) return f(); n.mute++; try { return f(); } finally { n.mute--; } }
  // side 1 を操作している人(人との対戦だけ)
  get p1() { return this.B.pl.find(p => p.side === 1 && !p.off); }
  order(p, o) { o |= 0; if (o === (p.ord | 0) || !ORD[o]) return; p.ord = o; for (const u of [...this.B.allies, ...this.B.foesL]) if (u.own === p.i) u.gt = 0; }
  // その1体に指図している人。自分の端末なら B、相手の端末の人なら pl の中。だれもいなければ null
  chief(u) { const B = this.B; return u.side === (B.side || 0) && u.own === B.i ? B : B.pl.find(p => p.i === u.own && !p.off) || (u.side ? this.p1 : B) || null; }
  begin() {
    super.begin(); preload('vs4last'); const B = this.B; this.set(); for (const u of [...B.allies, ...B.foesL]) { u.cap = 0; u.fires = 0; u.z = this.base[u.side][1]; } B.hk.tip?.('祠の上に立って、自分たちの色に変えろ！', 3); gHud(this);
  }
  set() {
    const B = this.B, c = this.c, r = c.r; this.sh = [['西', -r * .62, 0], ['中', 0, 0], ['東', r * .62, 0]].map(([n, x, z]) => { const m = objMesh('shrine', '#ffb040'), s = { n, x: c.x + x, z: c.z + z, r: 3.3, own: -1, v: 0, m }; m.scale.setScalar(.8); B.scene.add(m); this.put(s); return s; });
  }
  put(s) { const y = this.B.L.h(s.x, s.z); s.m.position.set(s.x, y, s.z); this.mine(() => { if (s.e) this.B.fx.end(s.e); s.e = this.B.fx.tele('circle', { x: s.x, z: s.z, r: s.r, d: 9999, c: this.col(s.own), al: .55 }); }); }
  goal() { return { t: 'pvp', text: '百鬼合戦', right: '', now: 1, n: 1 }; }
  scale(u, v) { const B = this.B; return TUNE.base * (this.main(u) ? 1 : .8) * (this.ev === 'moon' ? 1.35 : 1) * (v.open > B.t ? TUNE.open : 1) * (u.cast?.wk ? TUNE.wk : TUNE.sk); }
  add(s, n, u) { if (this.B.over) return; this.pt[s] = Math.min(GOAL, this.pt[s] + n); if (u) u.fires += n; }
  kill(v, by) {
    const B = this.B; v.hp = 0; v.an.play(v.kind === 'fly' ? 'press' : 'guard', .6, { hold: 1 }); v.st = {}; v.stun = 0; v.dash = v.dv = null; v.sh = 0; if (by && by.side !== v.side) by.kills = (by.kills || 0) + 1; B.hk.sfx('down'); B.farewell(v); B.fx.burst(v.x, v.z, 1.8, v.el); const s = 1 - v.side; this.add(s, 4); this.spill(v, s);
    const w = this.pt[v.side] + 40 < this.pt[s] ? 4 : 7; v.back = B.t + w; B.later(w, () => { if (B.over || v.gone) return; const b = this.base[v.side]; v.x = b[0] + rnd(-3, 3); v.z = b[1]; B.revive(v, 1); v.inv = B.t + 2.5; v.back = 0; });
    for (const p of [B, ...B.pl]) if (p.lead === v) { const n = this.team(v.side).find(a => a.hp > 0 && a.own === p.i); if (n) B.setLead(n, p); else if (p === B) this.mine(() => B.hk.tip?.('たおれた！ もうすぐ陣地から戻る', 3)); else B.net?.rec?.('gs', 'tip', p.i, 'たおれた！ もうすぐ陣地から戻る'); }
  }
  spill(v) { this.B.fx.p(v.x, v.y + 1, v.z, { n: 16, c: '#ffe080', c2: '#ff9030', ce: [13, 8], v: 4, up: 3, s: .6, l: .8 }); }
  // ---- 祠 ----
  shrine(s, dt) {
    const B = this.B, inn = [0, 1].map(k => this.team(k).filter(u => u.hp > 0 && hyp(u.x - s.x, u.z - s.z) < s.r)), d = inn[0].length - inn[1].length; s.war = inn[0].length && inn[1].length; if (d) { const k = d > 0 ? 0 : 1, o = s.v, sg = k ? -1 : 1; s.v = cl(s.v + sg * dt * .3 * Math.min(3, Math.abs(d)) ** .7, -1, 1); for (const u of inn[k]) if (s.own !== k) u.cap += dt; if (s.own !== k && s.v * sg >= 1) this.take(s, k); else if (s.own >= 0 && s.own !== k && s.v * sg >= 0) this.lose(s); }
    else if (!inn[0].length && !inn[1].length && s.own >= 0) s.v += Math.sign((s.own ? -1 : 1) - s.v) * Math.min(dt * .15, Math.abs((s.own ? -1 : 1) - s.v)); else if (!inn[0].length && !inn[1].length) s.v *= Math.exp(-dt * .5);
    this.mine(() => this.drawS(s, dt)); if (s.own >= 0) this.add(s.own, dt * (this.ev === 'x2' && s.n === '中' ? 2 : 1) * .72);
  }
  lose(s) { s.own = -1; this.put(s); this.mine(() => this.B.hk.sfx('no')); }
  drawS(s, dt) {
    const B = this.B, F = B.fx, y = B.L.h(s.x, s.z), c = this.col(s.own), k = Math.abs(s.v), pc = this.col(s.v > 0 ? 0 : 1); F.sp(s.x, y + 2.7, s.z, 1.5 + .2 * Math.sin(B.t * 5), c, 13, 1); F.sp(s.x, y + 2.7, s.z, 3, c, 10, .55); for (let i = 0; i < 24; i++) if (i / 24 < k) { const a = i / 24 * PI * 2; F.sp(s.x + Math.sin(a) * s.r, y + .3, s.z + Math.cos(a) * s.r, .55, pc, 0, 1); } if (s.war && Math.random() < .3) F.p(s.x + rnd(-2, 2), y + .5, s.z + rnd(-2, 2), { n: 1, c: '#fff', ce: 4, up: 2, s: .5, l: .4 });
    if (s.own >= 0) { if (Math.random() < dt * 3) F.p(s.x, y + 2.6, s.z, { n: 1, c: c, ce: 13, up: 5, v: 1, s: .7, l: .9 }); }
  }
  take(s, k) { this.got(s, k); if (this.sh.every(o => o.own === k) && this.ycd[k] < this.B.t && !this.yk[k]) this.yako(k); }
  got(s, k) { s.own = k; this.put(s); this.mine(() => { const B = this.B, foe = k !== this.me; B.fx.shock(s.x, s.z, 6, foe ? 'b' : 'w', { d: .7 }); B.fx.burst(s.x, s.z, 3, foe ? 'b' : 'w'); B.fx.p(s.x, B.L.h(s.x, s.z) + 2, s.z, { n: 30, c: this.col(k), ce: [13, 4], v: 6, up: 3, s: .8, l: .8 }); B.hk.sfx(foe ? 'nushi' : 'rare'); B.shake = Math.max(B.shake, .3); B.hk.tip?.(foe ? `${s.n}の祠を取られた！` : `${s.n}の祠を取った！`, 1.8); }); }
  // ---- 百鬼夜行: 祠を3つそろえると、大妖怪が味方につく ----
  yako(k) { this.ycd[k] = this.B.t + 55; this.call(k); }
  call(k) {
    this.mine(() => { const foe = k !== this.me, B = this.B, b = this.base[k], u = Battle.prototype.add.call(B, YAKO[k], k, b[0], b[1], { h: k ? 3.8 : 4.8, boss: 0, act: 1, lv: 50, yaw: k ? 0 : PI, name: BOSS[YAKO[k]][0] }); B.units.splice(B.units.indexOf(u), 1); this.yk[k] = { u, t: 14, cd: 1.6, n: 0 }; B.hk.flash?.(); B.shake = 1.1; B.hk.sfx('gong'); B.hk.sfx('nushi'); B.fx.shock(u.x, u.z, 12, k ? 'b' : 'd', { d: 1 }); B.fx.burst(u.x, u.z, 5, k ? 'b' : 'd'); u.an.play('roar', 1.6); banner('百鬼夜行', foe ? '#ff3a20' : '#40b0ff'); if (!B.net) { B.slow = .35; B.slowT = .6; } });
  }
  tickYako(k, dt) {
    const y = this.yk[k], B = this.B; if (!y) return; const u = y.u; y.t -= dt; const F = this.team(1 - k).filter(v => v.hp > 0), t = F.sort((a, b) => hyp(a.x - u.x, a.z - u.z) - hyp(b.x - u.x, b.z - u.z))[0]; let sp = 0; if (t && !(y.busy > B.t)) { const dx = t.x - u.x, dz = t.z - u.z, d = hyp(dx, dz); u.yaw += Math.atan2(Math.sin(Math.atan2(dx, dz) - u.yaw), Math.cos(Math.atan2(dx, dz) - u.yaw)) * Math.min(1, dt * 5); if (d > 4) { sp = 6.2; u.x += dx / d * sp * dt; u.z += dz / d * sp * dt; } if ((y.cd -= dt) < 0 && d < 9) { y.cd = 2.3; y.busy = B.t + 1.1; const x = t.x, z = t.z, r = 4.4, e = k ? 'b' : 'd'; y.n++; y.mv = k ? 'stomp' : pick(['hammer', 'punchR', 'stomp']); u.an.play(y.mv, 1.5); B.tele(null, 'circle', { x, z, r, d: .85, by: k }); B.later(.85, () => { if (B.over) return; B.fx.burst(x, z, r, e); B.fx.burst(x, z, r * .6, 'e'); B.fx.shock(x, z, r * 1.4, e); B.shake = .9; B.hk.sfx('boom'); B.hitIf(u, { pow: 3.4, el: e, eff: 'kb' }, v => B.inC(v, x, z, r), { x, z, kb: 1 }); }); } }
    this.mine(() => this.drawY(k, dt, sp));
  }
  drawY(k, dt, sp) {
    const y = this.yk[k], u = y.u, B = this.B; u.y = B.L.h(u.x, u.z); u.m.root.position.set(u.x, u.y, u.z); u.m.root.rotation.y = u.yaw; u.an.update(dt, { speed: sp, top: 6 }); u.m.root.visible = true; B.fx.sp(u.x, u.y + u.h * .5, u.z, u.h * 2, this.col(k), 10, .45); if (Math.random() < .6) B.fx.p(u.x + rnd(-2, 2), u.y + .3, u.z + rnd(-2, 2), { n: 1, c: this.col(k), ce: 13, up: 4, s: 1.1, l: .8 }); if (y.t <= 0) { B.fx.burst(u.x, u.z, 4, 'd'); B.fx.p(u.x, u.y + 2, u.z, { n: 40, c: this.col(k), ce: [13, 2], v: 5, up: 4, s: 1.6, l: 1 }); u.m.dispose(); this.yk[k] = null; }
  }
  // ---- 天変: 試合ごとに順番が変わる ----
  event(k) { this.evT = this.B.t + (k === 'move' ? 4 : 22); this.mine(() => { this.evOn(k); if (k === 'move') { const a = rnd(0, PI), r = this.c.r * .58; this.sh.forEach((s, i) => { const q = a + (i - 1) * 2.1, d = i === 1 ? r * .5 : r; this.warp(s, this.c.x + Math.sin(q) * d, this.c.z + Math.cos(q) * d * .55); }); } }); }
  warp(s, x, z) { const B = this.B; B.fx.p(s.x, B.L.h(s.x, s.z) + 1, s.z, { n: 24, c: '#d0b0ff', ce: 2, v: 4, s: 1.6, l: .8, a: 0 }); s.x = x; s.z = z; this.put(s); B.fx.burst(x, z, 2, 'g'); }
  evOff() { if (this.ev === 'moon' && this.sun) this.B.scene.fog?.color.copy(this.sun); this.ev = null; }
  evOn(k) { const B = this.B; this.ev = k; B.hk.sfx('gong'); evText(EV[k], k === 'move' ? 4 : 5); if (k === 'moon') { this.sun = B.scene.fog?.color.clone(); B.scene.fog?.color.lerp({ r: .5, g: .03, b: .05 }, .55); } }
  fires(dt) { const B = this.B; if (this.ev === 'rain' && this.fire.length < 9 && Math.random() < dt * 1.7) { const p = B.spotIn(this.c, .6, .8); this.fire.push({ x: p[0], z: p[1], y: 12, t: 0 }); } for (let i = this.fire.length - 1; i >= 0; i--) { const o = this.fire[i]; o.t += dt; o.y = Math.max(0, o.y - dt * 11); this.drawF(o); if (o.y > 0) continue; const u = B.units.find(u => u.hp > 0 && u.side < 2 && hyp(u.x - o.x, u.z - o.z) < 1.4); if (u) { this.add(u.side, 4, u); this.eat(o, u); this.fire.splice(i, 1); } else if (o.t > 14) this.fire.splice(i, 1); } }
  drawF(o) { const B = this.B, g = B.L.h(o.x, o.z) + .7 + o.y; B.fx.sp(o.x, g, o.z, 1.7, '#ffc040', 13, 1); B.fx.sp(o.x, g, o.z, 2.8, '#ff8020', 10, .6); }
  eat(o, u) { const B = this.B; if (u) B.fx.num(u.x, u.y + u.h + .5, u.z, 4, '#ffd040', 1.2); B.fx.burst(o.x, o.z, 1, 'f'); if (u && u === B.lead) B.hk.sfx('drop'); }
  tick(dt) {
    const B = this.B; if (B.over) return; this.t += dt; if (this.t < 3) { const n = Math.ceil(3 - this.t); if (n !== this.cn) { this.cn = n; B.hk.count?.(n); } } else if (this.cn) { this.cn = 0; B.hk.count?.(0); } for (const s of this.sh) this.shrine(s, this.t > 3 ? dt : 0); if (this.t < 3) return; if (!this.ko) { this.ko = 1; B.hk.sfx('gong'); } this.last(); this.left -= dt; this.tickYako(0, dt); this.tickYako(1, dt); this.mine(() => this.fires(dt));
    const el = this.time - this.left; if (this.ev && B.t > this.evT) this.evOff(); const n = Math.floor(el / 38); if (n > (this.en || 0) && this.evs.length && this.left > 12) { this.en = n; this.event(this.evs.shift()); }
    if (Math.floor(el) > this.tl.length) this.tl.push([this.pt[0], this.pt[1]]); this.mine(() => this.near1());
    for (const p of [B, ...B.pl]) if (p.lead && p.lead.hp <= 0) { const a = this.team(p.side || 0).find(a => a.hp > 0 && a.own === p.i); if (a) B.setLead(a, p); } if (this.pt[0] >= GOAL || this.pt[1] >= GOAL) this.end(this.pt[0] >= this.pt[1] ? 0 : 1, '鬼火が満ちた'); else if (this.left <= 0) this.end(this.pt[0] >= this.pt[1] ? 0 : 1, '時間切れ');
  }
  // 終盤は曲が変わる
  last() { if (this.B.over || this.ls || !(this.left < 60 || Math.max(...this.pt) > GOAL * .75)) return; this.ls = 1; if (hasBgm('vs4last')) bgm('vs4last', .8); }
  near1() { for (const k of [0, 1]) if (!this['w' + k] && this.pt[k] >= GOAL * .85) { this['w' + k] = 1; this.B.hk.tip?.(k === this.me ? 'あと少しで勝ち！' : '相手の鬼火が、もうすぐ満ちる！', 3); this.B.hk.sfx('warn'); } }
  end(w, why) { const B = this.B; if (!B.over) B.net?.rec?.('gs', 'end', [...B.allies, ...B.foesL].map(u => [u.uid, u.cap, u.fires]), this.pt); super.end(w, why); }
  // ---- 人との対戦: 持ち主の端末が送る数字と、受けとった側の動き ----
  snap() { const B = this.B, o = { p: this.pt, l: this.left, s: this.sh.map(s => [s.x, s.z, s.own, s.v]), e: this.ev || 0 }; if (this.yk[0] || this.yk[1]) o.y = this.yk.map(y => y ? [y.u.x, y.u.z, y.u.yaw, y.t, y.n, y.mv || 0] : 0); if (this.fire.length) o.f = this.fire.map(f => [f.x, f.z, f.y]); const c = B.pl.map(p => { const q = p.lead?.hp > 0 && B.next(p.lead); return q && q.left < 1 ? [p.i, q.left] : 0; }).filter(Boolean); if (c.length) o.c = c; return o; }
  recv(o) {
    if (!this.sh) return; const B = this.B; this.pt = o.p; if (Math.abs(this.left - o.l) > .4) this.left = o.l; if ((o.e || null) !== this.ev) { if (this.ev) this.evOff(); if (o.e) this.evOn(o.e); }
    o.s.forEach(([x, z, own, v], i) => { const s = this.sh[i]; if (hyp(s.x - x, s.z - z) > .2) this.warp(s, x, z); s.v = v; if (own !== s.own) own < 0 ? this.lose(s) : this.got(s, own); });
    [0, 1].forEach(k => { const a = o.y?.[k], y = this.yk[k]; if (a && !y) { this.call(k); Object.assign(this.yk[k].u, { x: a[0], z: a[1], yaw: a[2] }); } if (!this.yk[k]) return; if (!a) { this.yk[k].t = 0; return; } const q = this.yk[k]; q.to = a; q.t = Math.max(.1, a[3]); if (a[4] !== q.n) { q.n = a[4]; q.u.an.play(a[5] || 'stomp', 1.5); } });
    const F = (o.f || []).map(([x, z, y]) => ({ x, z, y })); for (const f of this.fire) if (f.y < 1 && !F.some(q => hyp(q.x - f.x, q.z - f.z) < .1)) this.eat(f, B.units.filter(u => u.hp > 0 && u.data).find(u => hyp(u.x - f.x, u.z - f.z) < 2)); this.fire = F; const c = o.c?.find(c => c[0] === B.i); this.cl = c ? { left: c[1] - (B.lag > 0 && B.lag < 900 ? B.lag / 1000 : .1), at: B.t } : null;
  }
  // 受けとった側の毎コマ
  draw(dt) {
    const B = this.B; if (!this.sh) return; if (!B.over && !B.wait3) this.left = Math.max(0, this.left - dt); for (const s of this.sh) this.drawS(s, dt); for (const k of [0, 1]) { const y = this.yk[k]; if (!y) continue; const u = y.u, a = y.to; let sp = 0; if (a) { const e = Math.min(1, dt * 9), dx = (a[0] - u.x) * e, dz = (a[1] - u.z) * e; u.x += dx; u.z += dz; sp = Math.min(6, hyp(dx, dz) / Math.max(dt, .001)); u.yaw += Math.atan2(Math.sin(a[2] - u.yaw), Math.cos(a[2] - u.yaw)) * e; } this.drawY(k, dt, sp); }
    for (const f of this.fire) { f.y = Math.max(0, f.y - dt * 11); this.drawF(f); } this.near1(); this.last(); const c = this.cl; if (c && B.lead?.hp > 0 && !B.over) { const left = c.left - (B.t - c.at); if (left > -.12) B.cue(B.lead, left); } gUp(this);
  }
  // ---- 考え方: どの祠へ行くかを決め、近くに相手がいれば戦う ----
  plan(u) {
    const k = u.side, L = this.team(k), P = this.chief(u), o = P ? (P === this.B ? this.ord : P.ord | 0) : k ? (this.pt[1] + 25 < this.pt[0] ? 0 : this.sh.filter(s => s.own === 1).length > 1 ? 1 : 0) : this.ord, my = k ? -1 : 1; if (this.ev === 'rain' && this.fire.length && Math.random() < .5) { const f = this.fire.filter(f => f.y < 6).sort((a, b) => hyp(a.x - u.x, a.z - u.z) - hyp(b.x - u.x, b.z - u.z))[0]; if (f) return { x: f.x, z: f.z, r: .8, f: 1 }; }
    let b = null, bs = 1e9; for (const s of this.sh) { const n = L.filter(v => v !== u && v.hp > 0 && (v.gl === s || this.B.plOf(v) && hyp(v.x - s.x, v.z - s.z) < 5)).length, mine = s.own === k && s.v * my > .7; let w = hyp(s.x - u.x, s.z - u.z) * .7 + n * 9 + rnd(0, 6); if (o === 0) w += mine ? 13 : 0; if (o === 1) w += s.own === k ? -7 : 3; if (this.ev === 'x2' && s.n === '中') w -= 6; if (w < bs) { bs = w; b = s; } } return b;
  }
  ai(u, dt) {
    const B = this.B; if (this.t < 3) { B.move(u, 0, 0, 0, dt); return; } if (B.wkDodge(u)) return; if (u.cast || u.dv || u.dash || B.threat(u)) return super.ai(u, dt); if ((u.gt = (u.gt || 0) - dt) < 0 || !u.gl || u.gl.f && !this.fire.some(f => f.x === u.gl.x)) { u.gt = rnd(2.5, 4.5); u.gl = this.plan(u); }
    let g = u.gl; const P = this.chief(u), L = P?.lead; if (L && L !== u && (P === B ? this.ord : P.ord) === 2) g = { x: L.x, z: L.z, r: 3.2 }; const near = B.foes(u).filter(v => !v.ghost).map(v => [hyp(v.x - u.x, v.z - u.z), v]).sort((a, b) => a[0] - b[0])[0], dg = hyp(g.x - u.x, g.z - u.z); if (near && !g.f && (near[0] < 4.2 && dg < 9 || hyp(near[1].x - g.x, near[1].z - g.z) < g.r + 2 && dg < g.r + 5)) { u.tg = near[1]; u.tt = 2; const x = u.x, z = u.z; super.ai(u, dt); return; }
    if (dg > g.r * (g.f ? .5 : .62)) B.goTo(u, g.x + Math.sin(u.ord * 1.7) * g.r * .4 * (g.f ? 0 : 1), g.z + Math.cos(u.ord * 1.7) * g.r * .4 * (g.f ? 0 : 1), u.spd * 1.05, dt, .3); else { B.move(u, 0, 0, 0, dt); const low = B.pals(u).some(p => p.hp < p.max * .65); if (u.es && /heal/.test(u.es.pat.k) && low && u.cd.e <= 0) { B.cast2(u, u.es, null); u.cd.e = u.es.cd * 1.2; } }
  }
  ring(u) { const B = this.B; if (u.obj || u.hp <= 0) return; const c = u === B.lead ? '#ffd040' : this.col(u.side); B.fx.sp(u.x, u.y + u.h + .42, u.z, .34, c, 4, .95); B.fx.sp(u.x, u.y + .12, u.z, u.r * 3.4, c, 0, .28); }
  hud() { gUp(this); }
}
// ---- 表示 ----
let H = null, evt = 0; const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// 受けとる側の戦い。G は net.js の Guest(通信のないページでは使わない)
export const guestOf = G => class extends G {
  constructor(g, scene, w, q, team, hk, me, tx) { super(g, scene, w, q, team, hk, me, { ...tx, send: m => tx.send({ ...m, o: this.mode.ord, g2: Math.round(cl(this.lag || 0, 0, 900)) }), bye: () => tx.bye?.() }); this.gs = 1; this.mode = new Rule(this, q); }
  begin() { const M = this.mode, c = M.c = this.w.boss; M.set(); super.begin(); M.base = [[c.x, c.z + c.r * .62], [c.x, c.z - c.r * .62]]; for (const u of [...this.allies, ...this.foesL]) { u.cap = 0; u.fires = 0; } gHud(this.mode); }
  cue(...a) { Gassen.prototype.cue.apply(this, a); }
  apply(m) { super.apply(m); if (m.x) try { this.mode.recv(m.x); } catch (e) { console.warn('gassen', e.message); } }
  op(o, F) { if (o[0] !== 'gs') return super.op(o, F); const [, k, a, b] = o; if (k === 'sfx' && a === this.i) this.hk.sfx(b); else if (k === 'tip' && a === this.i) this.hk.tip?.(b, 3); else if (k === 'end') { for (const [id, c, f] of a) { const u = this.U(id); if (u) { u.cap = c; u.fires = f; } } this.mode.pt = b; } }
  update(dt) { super.update(dt); this.mode.draw(Math.min(dt, .05)); }
  dispose() { for (const y of this.mode.yk) y?.u.m.dispose(); super.dispose(); }
};
function gHud(R) { gOut(); const my = R.me, nm = [R.q.an, R.q.bn].map(n => (n || []).join('、')), ord = my ? [...R.sh].reverse() : R.sh; R.hs = ord; H = document.createElement('div'); H.id = 'gs'; H.innerHTML = `<div class="sc"><div class="br a"><u></u><b></b></div><b></b><div class="br b"><u></u><b></b></div></div>${R.q.vs ? `<div class="nm"><span>${esc(nm[my])}</span><span>${esc(nm[1 - my])}</span></div>` : ''}<div class="hk">${ord.map(s => `<i><span>${s.n}</span></i>`).join('')}</div><div class="ev"></div><div class="od">${ORD.map((o, i) => `<button data-o="${i}">${o[0]}</button>`).join('')}</div>`; $('#hud').append(H); const g = document.createElement('div'); g.id = 'gban'; g.innerHTML = '<b></b>'; $('#hud').append(g); $('#hud').classList.add('gas'); H.addEventListener('pointerdown', e => { const b = e.target.closest('[data-o]'); if (!b) return; e.preventDefault(); e.stopPropagation(); R.ord = +b.dataset.o; for (const u of R.team(my) || []) u.gt = 0; if (R.B.guest) R.B.sa = 9; R.mine(() => { R.B.hk.sfx('ok'); R.B.hk.tip?.(`${ORD[R.ord][0]}！ ${ORD[R.ord][1]}`, 2); }); }); }
function gOut() { $('#gs')?.remove(); $('#gban')?.remove(); H = null; $('#hud').classList.remove('gas'); }
function gUp(R) { if (!H || !R.sh) return; const my = R.me, [a, t, b] = H.children[0].children, hk = H.querySelector('.hk'), ev = H.querySelector('.ev'), od = H.querySelector('.od'), s = Math.max(0, Math.ceil(R.left)); [[a, my], [b, 1 - my]].forEach(([e, k]) => { e.firstChild.style.width = R.pt[k] / GOAL * 100 + '%'; e.lastChild.textContent = Math.floor(R.pt[k]); }); t.textContent = `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; R.hs.forEach((q, i) => { const e = hk.children[i]; e.style.setProperty('--o', q.own < 0 ? '#4a4038' : R.col(q.own)); e.style.setProperty('--c', R.col(q.v > 0 ? 0 : 1)); e.style.setProperty('--p', Math.abs(q.v) * 100 + '%'); e.classList.toggle('x2', R.ev === 'x2' && q.n === '中'); }); [...od.children].forEach((e, i) => e.classList.toggle('on', i === R.ord)); if (evt && R.B.t > evt) { evt = 0; ev.classList.remove('on'); } if (R._e) { ev.textContent = R._e[0]; ev.classList.add('on'); evt = R.B.t + R._e[1]; R._e = null; } }
let cur = null; const evText = (t, s) => { if (cur) cur._e = [t, s]; };
export function banner(t, c) { let e = $('#gban'); if (!e) { e = document.createElement('div'); e.id = 'gban'; e.innerHTML = '<b></b>'; $('#hud').append(e); } e.firstChild.textContent = t; e.style.setProperty('--c', c); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
// ---- 受付、勝ち負け。A: { start, leave } ----
export function menu(A) {
  const g = rec(), T4 = UI.myVs(5), draw = () => { UI.open('百鬼合戦', `<div class="gsm"><div class="pn"><h3>合戦の決まり</h3><p>3つの祠に立って自分たちの色に変え、鬼火を先に${GOAL}集めた組の勝ち。たおれても、陣地から何度でも戻れる。</p><p>ぴったりよけると、鬼火が増えて相手がくずれ、大ダメージの好機になる。攻撃の連打は息切れして、相手に読まれる。</p><p>祠を3つそろえると、大妖怪が味方につく。</p><p>これまで ${g.w}勝${g.l}敗</p></div><div class="rt"><div class="four">${T4.map(u => `<i class="gsk">${th(u.id)}</i>`).join('')}</div>${ON.on ? '<button class="go" data-a="net">人と対戦(野良マッチング)</button><button data-a="fr">フレンドと対戦</button>' : '<button disabled>人と対戦　coming soon…</button>'}<small>コンピューターと対戦　相手の強さ</small><div class="row">${LV.map((l, i) => `<button class="${g.k === i ? 'on' : ''}" data-a="k:${i}">${l[0]}</button>`).join('')}</div><button class="go" data-a="go">コンピューターと対戦</button><button data-a="demo">自動の試合を見る</button></div></div>`); UI.rebind({ k: i => { g.k = +i; save(); draw(); }, net: () => ON.match('gas', () => go(A, 0)), fr: () => ON.friends(() => menu(A)), go: () => go(A, 0), demo: () => go(A, 1), x: () => UI.versus() }); }; draw();
}
// 相手の隊は、コスト、★、装備を自分の隊に合わせる。差は強さと腕だけ
function go(A, demo) { UI.shut(); const k = rec().k, a = UI.myVs(5), b = cpuTeam(5, LV[k][1], Math.max(8, Math.round(cost(a) * LV[k][2]))); b.forEach((u, i) => { const v = a[i] || a[0]; u.star = v.star; u.eq = { ...v.eq }; }); return A.start(gasQ(b, k), a, { quick: 1, retry: 1 }, demo ? B => { B.demo = 1; B.inp.goto = (u, dt) => B.mode.ai(u, dt); } : null); }
export async function end(B, win, why, A) {
  const wait = s => new Promise(r => setTimeout(r, s * 1000)), d = S.d, g = rec(); let gold = 0, ink = 0; if (!B.demo) { g[win ? 'w' : 'l']++; gold = (win ? 260 : 110) + rankOf(d.rank.rp) * 40; d.gold += gold; if (win && Math.random() < .4) d.item.ink += ink = 2; save(); }
  sfx(win ? 'win' : 'curse'); sfx('gong'); bgm(null); banner(win ? '合戦、勝利' : '合戦、敗北', win ? '#40b0ff' : '#ff3a20'); await wait(2); B.paused = true; $('#hud').hidden = true; gOut();
  const R = B.mode, my = B.side || 0, T = [B.allies, B.foesL], all = [...B.allies, ...B.foesL], sc = u => (u.kills || 0) * 3 + u.cap * .8 + u.fires * .4, mv = [...all].sort((a, b) => sc(b) - sc(a))[0], row = L => L.map(u => `<div class="li rs">${th(u.id)}<span>${M[u.id].name}${u === mv ? ' <b style="color:var(--go)">一番の手がら</b>' : ''}<small>${B.q.vs && u.lab ? esc(u.lab) + '　' : ''}たおした ${u.kills || 0}　祠 ${Math.round(u.cap)}秒　集めた鬼火 ${Math.round(u.fires)}</small></span></div>`).join(''), n = Math.abs(Math.round(R.pt[0] - R.pt[1])), pty = B.q.vs && ON.inParty();
  UI.open(win ? '合戦に勝った！' : '合戦に負けた…', `<div class="gsv"><b>${Math.floor(R.pt[my])}</b><small>${why || ''}${n < 25 && Math.max(...R.pt) > 40 ? `　たった${n}の差！` : ''}</small><b>${Math.floor(R.pt[1 - my])}</b></div><div class="gsr"><div class="ls">${row(T[my])}</div><div class="ls">${row(T[1 - my])}</div></div>${gold ? `<div class="have" style="margin-top:6px"><span>${ic('coin')}<b>+${gold}円</b></span>${ink ? `<span>${ic('ink')}<b>+2</b></span>` : ''}</div>` : ''}<div class="row">${pty ? '' : `<button class="go" data-a="re" style="flex:2">${B.q.vs ? 'もう一戦、相手をさがす' : 'もう一戦(相手と天変が変わる)'}</button>`}<button data-a="ok" style="flex:1">受付にもどる</button></div>`, { close: false }); UI.rebind({ re: () => { if (!B.q.vs) return go(A, B.demo); UI.shut(); A.leave(() => ON.match('gas', () => go(A, 0))); }, ok: () => { UI.shut(); A.leave(); } });
}
