// 新しいルールの4対4「百鬼合戦」: 3つの祠を取り合い、鬼火を先に集めた組の勝ち。たおれても戻ってこられる
import { Battle } from './battle.js';
import { Versus, cpuTeam, cost } from './versus.js';
import { M, BOSS } from './data.js';
import { S, save } from './save.js';
import { sfx, bgm } from './audio.js';
import { ic, rankOf } from './icons.js';
import { objMesh } from './objs.js';
import { th } from './thumbs.js';
import * as UI from './ui.js';
const PI = Math.PI, hyp = Math.hypot, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], cl = (x, a, b) => x < a ? a : x > b ? b : x, $ = q => document.querySelector(q);
export const GOAL = 200;
const COL = ['#38b8ff', '#ff5a38', '#e8dcc0'], ORD = [['攻めろ', '空いた祠と、相手の祠へ向かう'], ['守れ', '自分たちの祠を守る'], ['集まれ', '操作している1体のそばへ来る']];
const EV = { x2: '中の祠が、2倍の鬼火を出す！', rain: '鬼火の雨！ 拾って集めろ！', moon: '血の月！ 全員の攻撃が1.5倍！', move: '神隠し！ 祠の場所が入れかわる！' };
const YAKO = [205, 211];
const LV = [['ひかえめ', .35, .7], ['ふつう', .55, .85], ['手ごわい', .9, 1]];
const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'gassen.css'; document.head.append(css);
const rec = () => S.d.gas ||= { k: 1, w: 0, l: 0 };
const gasQ = (b, k) => ({ pvp: 'solo', gas: 1, title: '百鬼合戦', k, map: pick(['castle', 'forest', 'snow', 'desert', 'grave']), seed: 3000 + (Math.random() * 40 | 0), arena: 21, lv: 50, ch: 5, mobs: [], also: YAKO, steps: [], foes: b, i: -1, job: 1, pre: [], post: [], me: 0 });

export const TUNE = { base: 1, wk: 1, sk: 1, open: 1.9, cpu: [.2, .32, .5], ally: .45, jf: 2 };
export class Gassen extends Battle {
  constructor(...a) { super(...a); this.gs = 1; this.mode = new Rule(this, this.q); this.gk = Math.max(0, this.q.k ?? 1); this.mash = []; }
  upd(d) { super.upd(d); if (!this.paused) this.cueUp(); this.mode.hud(); }
  dispose() { for (const y of this.mode.yk) y?.u.m.dispose(); super.dispose(); }
  // 見切り返し: ジャスト回避されると、近くで攻めた側がくずれて、大きなすきができる
  dmg(u, v, a, o = {}) { const j = !!v && u.side !== v.side && !v.obj && v.hp > 0 && v.jd > this.t && v.inv > this.t && !(v.dgT > this.t); const r = super.dmg(u, v, a, o); if (j) this.parry(v, u); return r; }
  parry(v, u) {
    v.cd.s = Math.min(v.cd.s, .15); v.inv = Math.max(v.inv, this.t + .55); if (v === this.lead) this.mash.length = 0; if ((v === this.lead || u === this.lead) && !this.over && this.mode.t > 3) { this.mode.add(v.side, TUNE.jf, v); this.fx.num(v.x, v.y + v.h + 1.3, v.z, TUNE.jf, '#ffd040', 1.1); } if (u.hp <= 0 || u.gone || u.boss || BOSS[u.id] || hyp(u.x - v.x, u.z - v.z) > 5.5) return;
    this.cancel(u); u.dash = null; u.stun = Math.max(u.stun, 1.25); u.open = this.t + 1.5; u.combo = 0; this.fx.word(u.x, u.y + u.h + .7, u.z, 'くずれた！', '#ffe060', 1.1); this.fx.slash(u.x, u.y + u.h * .5, u.z, Math.atan2(u.x - v.x, u.z - v.z), 2.4, v.el, { roll: rnd(-1, 1), d: .35 }); this.fx.shock(u.x, u.z, 2.4, 'g', { quiet: 1, d: .4 }); if (v === this.lead) this.hk.sfx('chance');
    if (v !== this.lead) { v.tg = u; v.tt = 2; v.cd.a = 0; this.later(.22, () => { if (v.hp > 0 && u.hp > 0 && !v.cast && !(v.stun > 0) && hyp(u.x - v.x, u.z - v.z) < 7) { v.dv = null; const g = v.sg.own || !v.sg.pow ? null : v.sg; g ? this.start(v, g, u, { wind: .4 }) : this.weak(v, u); v.cd.s = v.sg.cd; } }); }
  }
  // 弱攻撃: 相手の弱攻撃はよけられる長さの予告つき。3回目は大きく、出したあとに息切れする
  weak(u, tg) {
    super.weak(u, tg); const c = u.cast, n = u.combo; if (!c || !c.wk) return; const k = u === this.lead ? [1, 1, 1.5][n - 1] : [2.6, 1.9, 2][n - 1]; c.w *= k; c.d = Math.max(c.d, c.w + .25 / c.qk); if (u !== this.lead) u.an.play(c.a.mv, c.w / Math.max(.3, .5), { amp: 1 }); else { this.mash.push(this.t); if (n === 3) u.rest = this.t + c.w + .8; }
  }
  doBuf(p = this) { const u = p.lead, b = p.buf; if (b && u && u.rest > this.t && b.k !== 'd' && !(u.jd > this.t - 1.2 && u.dgT > this.t - 1)) { if (this.t - b.t > .38) p.buf = null; return; } super.doBuf(p); }
  // 同じ攻めをくり返すほど、相手に読まれる
  read() { this.mash = this.mash.filter(t => t > this.t - 5); return Math.min(.5, Math.max(0, this.mash.length - 3) * .1); }
  // 弱攻撃がもうすぐ当たるか
  near(u) { let b = null; for (const v of this.foes(u)) { const c = v.cast; if (!c || c.i || v.stun > 0 || !c.a.pow) continue; const left = c.w - c.t; if (left < 0 || left > .9 || b && b.left < left) continue; if (c.wk && c.P.k === 'arc' && this.inS(u, v.x, v.z, c.yaw, c.P.r + v.r * .6 + .35, c.P.a + 10)) b = { left, c, v }; } return b; }
  shotAt(u) { let b = null; for (const s of this.shots) { if (s.u.side === u.side || s.hit.has(u.uid)) continue; const dx = u.x - s.x, dz = u.z - s.z, d = hyp(dx, dz), f = dx * Math.sin(s.yaw) + dz * Math.cos(s.yaw), e = Math.abs(dx * Math.cos(s.yaw) - dz * Math.sin(s.yaw)); if (f < 0 || e > s.r + u.r + .3) continue; const left = (d - s.r - u.r) / s.s; if (left < .7 && (!b || left < b.left)) b = { left, c: s, v: s.u }; } return b; }
  // 操作中の1体に、もうすぐ来る攻撃(弱、技、玉)のうち一番早いもの
  next(u) { const L = [this.near(u), this.shotAt(u)], t = this.threat(u); if (t && !t.pool && t.left > 0 && t.d) L.push({ left: t.left, c: t.d }); return L.filter(Boolean).sort((a, b) => a.left - b.left)[0] || null; }
  cueUp() { const L = this.lead; if (!L || L.hp <= 0 || this.over) return; const q = this.nx = this.next(L); if (!q || q.left > .6) return; const now = q.left < .2, k = q.left / .6, y = L.y + L.h * .5; this.fx.sp(L.x, y, L.z, 1.9 + k * 4.4, now ? '#50ffd8' : '#ffb050', 19, now ? 1 : .3 + .5 * (1 - k)); if (now) this.fx.sp(L.x, y, L.z, 2.3, '#50ffd8', 8, .6); }
  // 自動で動く側の見切り。強さで成功率が変わり、読まれている時は上がる
  skill(u) { return u.side ? TUNE.cpu[this.gk] : TUNE.ally; }
  npcDodge(u, th) { if (u.cd.d > 0 || th.pool) return false; if (u.sn !== th.d) { u.sn = th.d; u.ok = Math.random() < this.skill(u); } if (th.left > (u.ok ? .16 : .04)) return false; const [a, b] = this.flee(u, th); this.dodge(u, a, b, 0, u.ok); u.think = null; return true; }
  wkDodge(u) { const q = this.near(u) || this.shotAt(u); if (!q || u.stun > 0 || u.dv) return false; if (u.wc !== q.c) { u.wc = q.c; u.go = Math.random() < this.skill(u) * .6 + (q.v === this.lead ? this.read() : 0); } if (!u.go || q.left > .13 || u.cd.d > 0) return false; const a = Math.atan2(u.x - q.v.x, u.z - q.v.z) + (Math.random() < .5 ? 1.2 : -1.2); this.dodge(u, Math.sin(a), Math.cos(a), 0, 1); u.go = 0; return true; }
}
class Rule extends Versus {
  constructor(B, q) { super(B, q); cur = this; evt = 0; this.time = this.left = 180; this.pt = [0, 0]; this.ord = 0; this.yk = [null, null]; this.ycd = [0, 0]; this.ev = null; this.evs = ['x2', 'rain', 'moon', 'move'].sort(() => Math.random() - .5); this.fire = []; this.tl = []; }
  need() { return [...super.need(), ...YAKO]; }
  begin() {
    super.begin(); const B = this.B, c = this.c, r = c.r; this.sh = [['西', -r * .62, 0], ['中', 0, 0], ['東', r * .62, 0]].map(([n, x, z]) => { const m = objMesh('shrine', '#ffb040'), s = { n, x: c.x + x, z: c.z + z, r: 3.3, own: -1, v: 0, m }; m.scale.setScalar(.8); B.scene.add(m); this.put(s); return s; });
    for (const u of [...B.allies, ...B.foesL]) { u.cap = 0; u.fires = 0; u.z = this.base[u.side][1]; } B.hk.tip?.('祠の上に立って、自分たちの色に変えろ！', 3); gHud(this);
  }
  put(s) { const y = this.B.L.h(s.x, s.z); s.m.position.set(s.x, y, s.z); if (s.e) this.B.fx.end(s.e); s.e = this.B.fx.tele('circle', { x: s.x, z: s.z, r: s.r, d: 9999, c: COL[s.own < 0 ? 2 : s.own], al: .55 }); }
  goal() { return { t: 'pvp', text: '百鬼合戦', right: '', now: 1, n: 1 }; }
  scale(u, v) { const B = this.B; return TUNE.base * (this.main(u) ? 1 : .8) * (this.ev === 'moon' ? 1.35 : 1) * (v.open > B.t ? TUNE.open : 1) * (u.cast?.wk ? TUNE.wk : TUNE.sk); }
  add(s, n, u) { this.pt[s] = Math.min(GOAL, this.pt[s] + n); if (u) u.fires += n; }
  kill(v, by) {
    const B = this.B; v.hp = 0; v.an.play(v.kind === 'fly' ? 'press' : 'guard', .6, { hold: 1 }); v.st = {}; v.stun = 0; v.dash = v.dv = null; v.sh = 0; if (by && by.side !== v.side) by.kills = (by.kills || 0) + 1; B.hk.sfx('down'); B.farewell(v); B.fx.burst(v.x, v.z, 1.8, v.el); const s = 1 - v.side; this.add(s, 4); this.spill(v, s);
    const w = this.pt[v.side] + 40 < this.pt[s] ? 4 : 7; v.back = B.t + w; B.later(w, () => { if (B.over || v.gone) return; const b = this.base[v.side]; v.x = b[0] + rnd(-3, 3); v.z = b[1]; B.revive(v, 1); v.inv = B.t + 2.5; v.back = 0; });
    if (v === B.lead) { const n = B.allies.find(a => a.hp > 0); if (n) B.setLead(n); else B.hk.tip?.('全員たおれた！ もうすぐ陣地から戻る', 3); }
  }
  spill(v) { this.B.fx.p(v.x, v.y + 1, v.z, { n: 16, c: '#ffe080', c2: COL[1 - v.side], ce: [13, 8], v: 4, up: 3, s: .6, l: .8 }); }
  // ---- 祠 ----
  shrine(s, dt) {
    const B = this.B, inn = [0, 1].map(k => this.team(k).filter(u => u.hp > 0 && hyp(u.x - s.x, u.z - s.z) < s.r)), d = inn[0].length - inn[1].length; s.war = inn[0].length && inn[1].length; if (d) { const k = d > 0 ? 0 : 1, o = s.v, sg = k ? -1 : 1; s.v = cl(s.v + sg * dt * .3 * Math.min(3, Math.abs(d)) ** .7, -1, 1); for (const u of inn[k]) if (s.own !== k) u.cap += dt; if (s.own !== k && s.v * sg >= 1) this.take(s, k); else if (s.own >= 0 && s.own !== k && s.v * sg >= 0) { s.own = -1; this.put(s); B.hk.sfx('no'); } }
    else if (!inn[0].length && !inn[1].length && s.own >= 0) s.v += Math.sign((s.own ? -1 : 1) - s.v) * Math.min(dt * .15, Math.abs((s.own ? -1 : 1) - s.v)); else if (!inn[0].length && !inn[1].length) s.v *= Math.exp(-dt * .5);
    const F = B.fx, y = B.L.h(s.x, s.z), c = COL[s.own < 0 ? 2 : s.own], k = Math.abs(s.v), pc = COL[s.v > 0 ? 0 : 1]; F.sp(s.x, y + 2.7, s.z, 1.5 + .2 * Math.sin(B.t * 5), c, 13, 1); F.sp(s.x, y + 2.7, s.z, 3, c, 10, .55); for (let i = 0; i < 24; i++) if (i / 24 < k) { const a = i / 24 * PI * 2; F.sp(s.x + Math.sin(a) * s.r, y + .3, s.z + Math.cos(a) * s.r, .55, pc, 0, 1); } if (s.war && Math.random() < .3) F.p(s.x + rnd(-2, 2), y + .5, s.z + rnd(-2, 2), { n: 1, c: '#fff', ce: 4, up: 2, s: .5, l: .4 });
    if (s.own >= 0) { const n = dt * (this.ev === 'x2' && s.n === '中' ? 2 : 1) * .72; this.add(s.own, n); if (Math.random() < dt * 3) F.p(s.x, y + 2.6, s.z, { n: 1, c: c, ce: 13, up: 5, v: 1, s: .7, l: .9 }); }
  }
  take(s, k) { const B = this.B; s.own = k; this.put(s); B.fx.shock(s.x, s.z, 6, k ? 'b' : 'w', { d: .7 }); B.fx.burst(s.x, s.z, 3, k ? 'b' : 'w'); B.fx.p(s.x, B.L.h(s.x, s.z) + 2, s.z, { n: 30, c: COL[k], ce: [13, 4], v: 6, up: 3, s: .8, l: .8 }); B.hk.sfx(k ? 'nushi' : 'rare'); B.shake = Math.max(B.shake, .3); B.hk.tip?.(k ? `${s.n}の祠を取られた！` : `${s.n}の祠を取った！`, 1.8); if (this.sh.every(o => o.own === k) && this.ycd[k] < B.t && !this.yk[k]) this.yako(k); }
  // ---- 百鬼夜行: 祠を3つそろえると、大妖怪が味方につく ----
  yako(k) {
    const B = this.B, b = this.base[k], u = B.add(YAKO[k], k, b[0], b[1], { h: k ? 3.8 : 4.8, boss: 0, act: 1, lv: 50, yaw: k ? 0 : PI, name: BOSS[YAKO[k]][0] }); B.units.splice(B.units.indexOf(u), 1); this.ycd[k] = B.t + 55; this.yk[k] = { u, t: 14, cd: 1.6 }; B.hk.flash?.(); B.shake = 1.1; B.hk.sfx('gong'); B.hk.sfx('nushi'); B.fx.shock(u.x, u.z, 12, k ? 'b' : 'd', { d: 1 }); B.fx.burst(u.x, u.z, 5, k ? 'b' : 'd'); u.an.play('roar', 1.6); banner('百鬼夜行', k ? '#ff3a20' : '#40b0ff'); if (!B.net) { B.slow = .35; B.slowT = .6; }
  }
  tickYako(k, dt) {
    const y = this.yk[k], B = this.B; if (!y) return; const u = y.u; y.t -= dt; const F = this.team(1 - k).filter(v => v.hp > 0), t = F.sort((a, b) => hyp(a.x - u.x, a.z - u.z) - hyp(b.x - u.x, b.z - u.z))[0]; let sp = 0; if (t && !(y.busy > B.t)) { const dx = t.x - u.x, dz = t.z - u.z, d = hyp(dx, dz); u.yaw += Math.atan2(Math.sin(Math.atan2(dx, dz) - u.yaw), Math.cos(Math.atan2(dx, dz) - u.yaw)) * Math.min(1, dt * 5); if (d > 4) { sp = 6.2; u.x += dx / d * sp * dt; u.z += dz / d * sp * dt; } if ((y.cd -= dt) < 0 && d < 9) { y.cd = 2.3; y.busy = B.t + 1.1; const x = t.x, z = t.z, r = 4.4, e = k ? 'b' : 'd'; u.an.play(k ? 'stomp' : pick(['hammer', 'punchR', 'stomp']), 1.5); B.tele(null, 'circle', { x, z, r, d: .85, by: k }); B.later(.85, () => { if (B.over) return; B.fx.burst(x, z, r, e); B.fx.burst(x, z, r * .6, 'e'); B.fx.shock(x, z, r * 1.4, e); B.shake = .9; B.hk.sfx('boom'); B.hitIf(u, { pow: 3.4, el: e, eff: 'kb' }, v => B.inC(v, x, z, r), { x, z, kb: 1 }); }); } }
    u.y = B.L.h(u.x, u.z); u.m.root.position.set(u.x, u.y, u.z); u.m.root.rotation.y = u.yaw; u.an.update(dt, { speed: sp, top: 6 }); u.m.root.visible = true; B.fx.sp(u.x, u.y + u.h * .5, u.z, u.h * 2, COL[k], 10, .45); if (Math.random() < .6) B.fx.p(u.x + rnd(-2, 2), u.y + .3, u.z + rnd(-2, 2), { n: 1, c: COL[k], ce: 13, up: 4, s: 1.1, l: .8 }); if (y.t <= 0) { B.fx.burst(u.x, u.z, 4, 'd'); B.fx.p(u.x, u.y + 2, u.z, { n: 40, c: COL[k], ce: [13, 2], v: 5, up: 4, s: 1.6, l: 1 }); u.m.dispose(); this.yk[k] = null; }
  }
  // ---- 天変: 試合ごとに順番が変わる ----
  event(k) { const B = this.B; this.ev = k; this.evT = B.t + (k === 'move' ? 4 : 22); B.hk.sfx('gong'); evText(EV[k], k === 'move' ? 4 : 5); if (k === 'move') { const a = rnd(0, PI), r = this.c.r * .58; this.sh.forEach((s, i) => { B.fx.p(s.x, B.L.h(s.x, s.z) + 1, s.z, { n: 24, c: '#d0b0ff', ce: 2, v: 4, s: 1.6, l: .8, a: 0 }); const q = a + (i - 1) * 2.1, d = i === 1 ? r * .5 : r; s.x = this.c.x + Math.sin(q) * d; s.z = this.c.z + Math.cos(q) * d * .55; this.put(s); B.fx.burst(s.x, s.z, 2, 'g'); }); } if (k === 'moon') { this.sun = B.scene.fog?.color.clone(); B.scene.fog?.color.lerp({ r: .5, g: .03, b: .05 }, .55); } }
  fires(dt) { const B = this.B; if (this.ev === 'rain' && this.fire.length < 9 && Math.random() < dt * 1.7) { const p = B.spotIn(this.c, .6, .8); this.fire.push({ x: p[0], z: p[1], y: 12, t: 0 }); } for (let i = this.fire.length - 1; i >= 0; i--) { const o = this.fire[i]; o.t += dt; o.y = Math.max(0, o.y - dt * 11); const g = B.L.h(o.x, o.z) + .7 + o.y; B.fx.sp(o.x, g, o.z, 1.7, '#ffc040', 13, 1); B.fx.sp(o.x, g, o.z, 2.8, '#ff8020', 10, .6); if (o.y > 0) continue; const u = B.units.find(u => u.hp > 0 && u.side < 2 && hyp(u.x - o.x, u.z - o.z) < 1.4); if (u) { this.add(u.side, 4, u); B.fx.word(u.x, u.y + u.h + .6, u.z, '勧誘！', COL[u.side], .01); B.fx.num(u.x, u.y + u.h + .5, u.z, 4, '#ffd040', 1.2); B.fx.burst(o.x, o.z, 1, 'f'); if (u === B.lead) B.hk.sfx('drop'); this.fire.splice(i, 1); } else if (o.t > 14) this.fire.splice(i, 1); } }
  tick(dt) {
    const B = this.B; if (B.over) return; this.t += dt; if (this.t < 3) { const n = Math.ceil(3 - this.t); if (n !== this.cn) { this.cn = n; B.hk.count?.(n); } } else if (this.cn) { this.cn = 0; B.hk.count?.(0); } for (const s of this.sh) this.shrine(s, this.t > 3 ? dt : 0); if (this.t < 3) return; if (!this.ko) { this.ko = 1; B.hk.sfx('gong'); } if (!this.ls && (this.left < 60 || Math.max(...this.pt) > GOAL * .75)) { this.ls = 1; } this.left -= dt; this.tickYako(0, dt); this.tickYako(1, dt); this.fires(dt);
    const el = this.time - this.left; if (this.ev && B.t > this.evT) { if (this.ev === 'moon' && this.sun) B.scene.fog?.color.copy(this.sun); this.ev = null; } const n = Math.floor(el / 38); if (n > (this.en || 0) && this.evs.length && this.left > 12) { this.en = n; this.event(this.evs.shift()); }
    if (Math.floor(el) > this.tl.length) this.tl.push([this.pt[0], this.pt[1]]); for (const k of [0, 1]) if (!this['w' + k] && this.pt[k] >= GOAL * .85) { this['w' + k] = 1; B.hk.tip?.(k ? '相手の鬼火が、もうすぐ満ちる！' : 'あと少しで勝ち！', 3); B.hk.sfx('warn'); }
    if (B.lead && B.lead.hp <= 0) { const a = B.allies.find(a => a.hp > 0); if (a) B.setLead(a); } if (this.pt[0] >= GOAL || this.pt[1] >= GOAL) this.end(this.pt[0] >= this.pt[1] ? 0 : 1, '鬼火が満ちた'); else if (this.left <= 0) this.end(this.pt[0] >= this.pt[1] ? 0 : 1, '時間切れ');
  }
  // ---- 考え方: どの祠へ行くかを決め、近くに相手がいれば戦う ----
  plan(u) {
    const k = u.side, L = this.team(k), o = k ? (this.pt[1] + 25 < this.pt[0] ? 0 : this.sh.filter(s => s.own === 1).length > 1 ? 1 : 0) : this.ord, my = k ? -1 : 1; if (this.ev === 'rain' && this.fire.length && Math.random() < .5) { const f = this.fire.filter(f => f.y < 6).sort((a, b) => hyp(a.x - u.x, a.z - u.z) - hyp(b.x - u.x, b.z - u.z))[0]; if (f) return { x: f.x, z: f.z, r: .8, f: 1 }; }
    let b = null, bs = 1e9; for (const s of this.sh) { const n = L.filter(v => v !== u && v.hp > 0 && (v.gl === s || v === this.B.lead && hyp(v.x - s.x, v.z - s.z) < 5)).length, mine = s.own === k && s.v * my > .7; let w = hyp(s.x - u.x, s.z - u.z) * .7 + n * 9 + rnd(0, 6); if (o === 0) w += mine ? 13 : 0; if (o === 1) w += s.own === k ? -7 : 3; if (this.ev === 'x2' && s.n === '中') w -= 6; if (w < bs) { bs = w; b = s; } } return b;
  }
  ai(u, dt) {
    const B = this.B; if (this.t < 3) { B.move(u, 0, 0, 0, dt); return; } if (B.wkDodge(u)) return; if (u.cast || u.dv || u.dash || B.threat(u)) return super.ai(u, dt); if ((u.gt = (u.gt || 0) - dt) < 0 || !u.gl || u.gl.f && !this.fire.some(f => f.x === u.gl.x)) { u.gt = rnd(2.5, 4.5); u.gl = this.plan(u); }
    let g = u.gl; if (u.side === 0 && this.ord === 2 && u !== B.lead) g = { x: B.lead.x, z: B.lead.z, r: 3.2 }; const near = B.foes(u).filter(v => !v.ghost).map(v => [hyp(v.x - u.x, v.z - u.z), v]).sort((a, b) => a[0] - b[0])[0], dg = hyp(g.x - u.x, g.z - u.z); if (near && !g.f && (near[0] < 4.2 && dg < 9 || hyp(near[1].x - g.x, near[1].z - g.z) < g.r + 2 && dg < g.r + 5)) { u.tg = near[1]; u.tt = 2; const x = u.x, z = u.z; super.ai(u, dt); return; }
    if (dg > g.r * (g.f ? .5 : .62)) B.goTo(u, g.x + Math.sin(u.ord * 1.7) * g.r * .4 * (g.f ? 0 : 1), g.z + Math.cos(u.ord * 1.7) * g.r * .4 * (g.f ? 0 : 1), u.spd * 1.05, dt, .3); else { B.move(u, 0, 0, 0, dt); const low = B.pals(u).some(p => p.hp < p.max * .65); if (u.es && /heal/.test(u.es.pat.k) && low && u.cd.e <= 0) { B.cast2(u, u.es, null); u.cd.e = u.es.cd * 1.2; } }
  }
  ring(u) { const B = this.B; if (u.obj || u.hp <= 0) return; const c = u === B.lead ? '#ffd040' : COL[u.side]; B.fx.sp(u.x, u.y + u.h + .42, u.z, .34, c, 4, .95); B.fx.sp(u.x, u.y + .12, u.z, u.r * 3.4, c, 0, .28); }
  hud() { gUp(this); }
}
// ---- 表示 ----
let H = null, evt = 0;
function gHud(R) { gOut(); H = document.createElement('div'); H.id = 'gs'; H.innerHTML = `<div class="sc"><div class="br a"><u></u><b></b></div><b></b><div class="br b"><u></u><b></b></div></div><div class="hk">${R.sh.map(s => `<i><span>${s.n}</span></i>`).join('')}</div><div class="ev"></div><div class="od">${ORD.map((o, i) => `<button data-o="${i}">${o[0]}</button>`).join('')}</div>`; $('#hud').append(H); const g = document.createElement('div'); g.id = 'gban'; g.innerHTML = '<b></b>'; $('#hud').append(g); $('#hud').classList.add('gas'); H.addEventListener('pointerdown', e => { const b = e.target.closest('[data-o]'); if (!b) return; e.preventDefault(); e.stopPropagation(); R.ord = +b.dataset.o; for (const u of R.B.allies) u.gt = 0; R.B.hk.sfx('ok'); R.B.hk.tip?.(`${ORD[R.ord][0]}！ ${ORD[R.ord][1]}`, 2); }); }
function gOut() { $('#gs')?.remove(); $('#gban')?.remove(); H = null; $('#hud').classList.remove('gas'); }
function gUp(R) { if (!H || !R.sh) return; const [a, t, b] = H.children[0].children, s = Math.max(0, Math.ceil(R.left)); [[a, 0], [b, 1]].forEach(([e, k]) => { e.firstChild.style.width = R.pt[k] / GOAL * 100 + '%'; e.lastChild.textContent = Math.floor(R.pt[k]); }); t.textContent = `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; R.sh.forEach((q, i) => { const e = H.children[1].children[i]; e.style.setProperty('--o', q.own < 0 ? '#4a4038' : COL[q.own]); e.style.setProperty('--c', COL[q.v > 0 ? 0 : 1]); e.style.setProperty('--p', Math.abs(q.v) * 100 + '%'); e.classList.toggle('x2', R.ev === 'x2' && q.n === '中'); }); [...H.children[3].children].forEach((e, i) => e.classList.toggle('on', i === R.ord)); if (evt && R.B.t > evt) { evt = 0; H.children[2].classList.remove('on'); } if (R._e) { H.children[2].textContent = R._e[0]; H.children[2].classList.add('on'); evt = R.B.t + R._e[1]; R._e = null; } }
let cur = null; const evText = (t, s) => { if (cur) cur._e = [t, s]; };
function banner(t, c) { let e = $('#gban'); if (!e) { e = document.createElement('div'); e.id = 'gban'; e.innerHTML = '<b></b>'; $('#hud').append(e); } e.firstChild.textContent = t; e.style.setProperty('--c', c); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
// ---- 受付、勝ち負け。A: { start, leave } ----
export function menu(A) {
  const g = rec(), T4 = UI.myVs(4), draw = () => { UI.open('百鬼合戦', `<div class="gsm"><div class="pn"><h3>合戦の決まり</h3><p>3つの祠に立って自分たちの色に変え、鬼火を先に${GOAL}集めた組の勝ち。たおれても、陣地から何度でも戻れる。</p><p>ぴったりよけると、鬼火が増えて相手がくずれ、大ダメージの好機になる。攻撃の連打は息切れして、相手に読まれる。</p><p>祠を3つそろえると、大妖怪が味方につく。</p><p>これまで ${g.w}勝${g.l}敗</p></div><div class="rt"><div class="four">${T4.map(u => `<i class="gsk">${th(u.id)}</i>`).join('')}</div><small>相手の強さ</small><div class="row">${LV.map((l, i) => `<button class="${g.k === i ? 'on' : ''}" data-a="k:${i}">${l[0]}</button>`).join('')}</div><button class="go" data-a="go">合戦をはじめる</button><button data-a="demo">自動の試合を見る</button></div></div>`); UI.rebind({ k: i => { g.k = +i; save(); draw(); }, go: () => go(A, 0), demo: () => go(A, 1), x: () => UI.versus() }); }; draw();
}
// 相手の隊は、コスト、★、装備を自分の隊に合わせる。差は強さと腕だけ
function go(A, demo) { UI.shut(); const k = rec().k, a = UI.myVs(4), b = cpuTeam(4, LV[k][1], Math.max(6, Math.round(cost(a) * LV[k][2]))); b.forEach((u, i) => { u.star = a[i].star; u.eq = { ...a[i].eq }; }); return A.start(gasQ(b, k), a, { quick: 1, retry: 1 }, demo ? B => { B.demo = 1; B.inp.goto = (u, dt) => B.mode.ai(u, dt); } : null); }
export async function end(B, win, why, A) {
  const wait = s => new Promise(r => setTimeout(r, s * 1000)), d = S.d, g = rec(); let gold = 0, ink = 0; if (!B.demo) { g[win ? 'w' : 'l']++; gold = (win ? 260 : 110) + rankOf(d.rank.rp) * 40; d.gold += gold; if (win && Math.random() < .4) d.item.ink += ink = 2; save(); }
  sfx(win ? 'win' : 'curse'); sfx('gong'); bgm(null); banner(win ? '合戦、勝利' : '合戦、敗北', win ? '#40b0ff' : '#ff3a20'); await wait(2); B.paused = true; $('#hud').hidden = true; gOut();
  const R = B.mode, all = [...B.allies, ...B.foesL], sc = u => (u.kills || 0) * 3 + u.cap * .8 + u.fires * .4, mv = [...all].sort((a, b) => sc(b) - sc(a))[0], row = L => L.map(u => `<div class="li rs">${th(u.id)}<span>${M[u.id].name}${u === mv ? ' <b style="color:var(--go)">一番の手がら</b>' : ''}<small>たおした ${u.kills || 0}　祠 ${Math.round(u.cap)}秒　集めた鬼火 ${Math.round(u.fires)}</small></span></div>`).join(''), n = Math.abs(Math.round(R.pt[0] - R.pt[1]));
  UI.open(win ? '合戦に勝った！' : '合戦に負けた…', `<div class="gsv"><b>${Math.floor(R.pt[0])}</b><small>${why || ''}${n < 25 && Math.max(...R.pt) > 40 ? `　たった${n}の差！` : ''}</small><b>${Math.floor(R.pt[1])}</b></div><div class="gsr"><div class="ls">${row(B.allies)}</div><div class="ls">${row(B.foesL)}</div></div>${gold ? `<div class="have" style="margin-top:6px"><span>${ic('coin')}<b>+${gold}円</b></span>${ink ? `<span>${ic('ink')}<b>+2</b></span>` : ''}</div>` : ''}<div class="row"><button class="go" data-a="re" style="flex:2">もう一戦(相手と天変が変わる)</button><button data-a="ok" style="flex:1">受付にもどる</button></div>`, { close: false }); UI.rebind({ re: () => go(A, B.demo), ok: () => { UI.shut(); A.leave(); } });
}
