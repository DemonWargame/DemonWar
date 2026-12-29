// 対戦: 5対5、ダブルバトル、テラスファイト。勝ち負け、CPUの考え方、人間の勧誘
import { M, IDS, HUM, ATK, EST, ROLE, COST, CAP, GEAR, rate, elOf, skills } from './data.js';
const PI = Math.PI, hyp = Math.hypot, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], cl = (x, a, b) => x < a ? a : x > b ? b : x, nrm = a => { while (a > PI) a -= PI * 2; while (a < -PI) a += PI * 2; return a; };
export const PVLV = 50;
export const VS = {
  solo: { n: '5対5', d: '自分の5体で、相手の5体と戦う。1体を操作し、残りは自動。', time: 180, map: ['castle', 'forest', 'snow', 'desert', 'grave', 'port'], arena: 17 },
  double: { n: 'ダブルバトル', d: '2人で組んで、3体と2体を出し合う。合わせて5対5。', time: 180, map: ['island', 'bamboo', 'palace', 'city'], arena: 18 },
  teras: { n: 'テラスファイト', d: '5人対5人。1人1体を操作し、街の人間をたおして仲間にする。時間切れのときに人間が多い組の勝ち。', time: 180, map: ['village', 'castle', 'port'], arena: 25 }
};
const HP = { solo: ['h1', 'h2', 'h3', 'h5'], };
export const cost = L => L.reduce((a, u) => a + COST[M[u.id].tier], 0);
// 対戦に出すときの形。Lvはそろえ、装備と★の効果は半分
export const vsUnit = (u, own = 0) => ({ u: u.u, id: u.id, lv: PVLV, star: u.star || 0, eq: { ...u.eq }, sk: u.sk, iv: u.iv, rare: u.rare, story: u.story, cur: u.cur, pure: u.pure, yi: u.yi, half: 1, own });
// 対戦の隊: 選んである子から順に入れ、足りない分をひかえからおぎなう。最後までコストに収まるように選ぶ
export function vsFill(pref, box, n = 5) {
  const out = [], c1 = u => COST[M[u.id].tier]; let c = 0; for (const u of [...pref, ...box]) { if (out.length >= n || out.includes(u)) continue; const rest = box.filter(v => v !== u && !out.includes(v)).map(c1).sort((a, b) => a - b).slice(0, n - out.length - 1).reduce((a, b) => a + b, 0); if (c + c1(u) + rest <= CAP) { out.push(u); c += c1(u); } } return out;
}
// CPUの隊。強さ k は 0〜1
export function cpuTeam(n, k, cap = CAP) {
  const out = [], roles = n > 2 ? ['A', 'T', pick(['H', 'S']), pick(['A', 'S', 'T']), pick(['A', 'T', 'H', 'S'])] : ['A', pick(['T', 'H', 'S'])]; let left = cap * n / 5;
  for (let i = 0; i < n; i++) { const rest = n - i - 1, max = Math.min(6, left - rest), want = 1 + k * 4.2 + rnd(-1.4, 1.4); const C = IDS.filter(j => M[j].role === roles[i] && !out.some(o => o.id === j) && COST[M[j].tier] <= max), P = C.length ? C : IDS.filter(j => !out.some(o => o.id === j)); P.sort((a, b) => Math.abs(COST[M[a].tier] - want) - Math.abs(COST[M[b].tier] - want)); const id = pick(P.slice(0, n > 1 ? 5 : 9)); left -= COST[M[id].tier]; const u = { id, lv: PVLV, star: Math.round(k * 3 * Math.random()), eq: {}, half: 1, own: 9, wit: cl(.3 + k * .6 + rnd(-.1, .1), .25, .95) }; if (Math.random() < k) for (const s of ['w', 'a']) u.eq[s] = pick(Object.keys(GEAR).filter(g => GEAR[g].k === s && GEAR[g].ch <= 2 + k * 8)); u.sk = pick(skills(u).filter(s => s.lv <= PVLV)).k; out.push(u); } return out;
}
export const CPUN = ['ねぎみそ', 'たろすけ', 'ゆきだるま', 'カラアゲ', 'もなか', 'ポン太', 'しろくま', 'まっちゃ', 'こてつ', 'ミント', 'あずき', 'ハチロー', 'わさび', 'とうふ', 'リンゴあめ', 'くろまめ', 'ノリ巻き', 'さぶれ'];

export class Versus {
  constructor(B, q) { this.B = B; this.q = q; this.k = q.pvp; this.V = VS[this.k]; this.time = this.left = q.rank ? 300 : this.V.time; this.t = 0; this.sc = [0, 0]; }
  need() { const s = this.q.foes.map(u => u.id); if (this.k === 'teras') s.push(...this.hums()); return s; }
  hums() { return (this.q.hums || HP.solo).filter(h => HUM[h]); }
  begin() {
    const B = this.B, c = this.c = B.w.boss, r = c.r; this.base = [[c.x, c.z + r * .62], [c.x, c.z - r * .62]]; const put = (L, side) => L.map((d, i) => { const x = c.x + (i - (L.length - 1) / 2) * 2.4, z = this.base[side][1] + (i % 2) * (side ? -1 : 1), u = B.add(d.id, side, x, z, { data: d, yaw: side ? 0 : PI, ord: i, own: d.own ?? 9, wit: d.wit ?? .7, act: 1, lab: d.lab }); u.inv = 3; u.kills = 0; return u; });
    B.allies = put(B.team, 0); B.foesL = put(this.q.foes, 1); B.yaw = 0; B.i = this.q.me ?? 0; const first = i => [...B.allies, ...B.foesL].find(u => u.own === i); B.lead = first(B.i) || B.allies[0]; for (const p of B.pl) { p.lead = first(p.i); p.side = p.lead?.side; } this.hum = new Set([B.i, ...B.pl.map(p => p.i)]); B.S = { t: 'pvp', text: this.V.n, n: 1, now: 0 };
    if (this.k === 'teras') for (let i = 0; i < 12; i++) this.human(); B.hk.goal?.(this.goal()); B.hk.tip?.(this.k === 'teras' ? '街の人間をたおすと、仲間になる！' : '相手をすべてたおせ！', 3);
  }
  human() { const B = this.B, L = this.hums(), p = B.spotIn(this.c, 1, .85), u = B.add(pick(L), 2, p[0], p[1], { rec: 1, mul: .8, lv: PVLV, act: 1, wit: .3 }); u.max = u.hp = 300; u.atk = 60; u.def = 40; u.inv = B.t + 1; }
  goal() { const s = Math.max(0, Math.ceil(this.left)), t = `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; return { t: 'pvp', text: this.k === 'teras' ? `人間の数　味方 ${this.sc[0]}　相手 ${this.sc[1]}` : this.q.rank ? `ランクマッチ${this.up() ? `　攻撃力 +${this.up() * 10}%` : ''}` : this.V.n, right: t, now: 1, n: 1 }; }
  // 操作している1体は強く、自動の仲間はひかえめ。CPUの組は先頭の1体を「操作役」とみなす
  main(u) { if (this.B.plOf(u)) return true; const L = u.side ? this.B.foesL : this.B.allies; if (this.k === 'teras') return true; if (this.hum.has(u.own)) return false; const o = L.filter(v => v.own === u.own && v.hp > 0); return this.k === 'double' ? !L.some(v => this.hum.has(v.own) && v.own === u.own) && o[0] === u : !L.some(v => this.hum.has(v.own)) && o[0] === u; }
  // ランクマッチは30秒ごとに、全員の攻撃力が10%ずつ上がる(+100%まで)
  up() { return this.q.rank ? Math.min(10, Math.floor((this.time - this.left + .001) / 30)) : 0; }
  scale(u, v) { if (u.rec) return v.rec ? .5 : .16; if (v.rec) return .75; return (this.k === 'teras' ? .3 : .235) * (this.main(u) ? 1 : .7) * (this.q.rank ? 1 + this.up() * .1 : this.left < 45 && this.k !== 'teras' ? 1.35 : 1); }
  kill(v, by) {
    const B = this.B; if (v.rec) { const s = by ? by.side : 2, own = by?.rec ? by.fol : by; if (s > 1) { v.hp = v.max; return; } v.side = s; v.fol = own; v.hp = v.max * .75; v.inv = B.t + 1.5; v.tg = null; v.st = {}; B.fx.word(v.x, v.y + v.h + .7, v.z, '勧誘！', s ? '#ff9080' : '#80ffb0', 1.1); B.fx.burst(v.x, v.z, 1.3, s ? 'b' : 'h'); if (own && own === B.lead) B.hk.sfx('rare'); else B.hk.sfx('drop'); if (own) own.got = (own.got || 0) + 1; this.count(); return; }
    v.hp = 0; v.an.play(v.kind === 'fly' ? 'press' : 'guard', .6, { hold: 1 }); v.st = {}; v.stun = 0; v.dash = v.dv = null; v.sh = 0; if (by && by.side !== v.side) by.kills = (by.kills || 0) + 1; B.hk.sfx('down'); B.farewell(v); B.fx.burst(v.x, v.z, 1.8, v.el);
    if (this.k === 'teras') { const F = B.units.filter(u => u.rec && u.fol === v); F.slice(0, Math.ceil(F.length / 2)).forEach(u => { u.side = 2; u.fol = null; u.hp = u.max; }); this.count(); B.later(6, () => { if (B.over || v.gone) return; const b = this.base[v.side]; v.x = b[0] + rnd(-3, 3); v.z = b[1]; B.revive(v, 1); v.inv = B.t + 2.5; }); if (v === B.lead) B.hk.tip?.('6秒後に、陣地から復活する', 4); return; }
    if (v.tr?.undying && !v.und) { v.und = 1; v.wake = 1; B.later(8, () => { v.wake = 0; if (!B.over && v.hp <= 0) B.revive(v, .3); }); }
    for (const p of [B, ...B.pl]) if (p.lead === v) { const n = this.team(v.side).find(a => a.hp > 0 && a.own === p.i); if (n) B.setLead(n, p); } const L = this.team(v.side); if (!L.some(a => a.hp > 0 || a.wake)) this.end(v.side ? 0 : 1);
  }
  team(s) { return s ? this.B.foesL : this.B.allies; }
  count() { this.sc = [0, 1].map(s => this.B.units.filter(u => u.rec && u.side === s).length); this.B.hk.goal?.(this.goal()); }
  end(w, why) { const B = this.B; if (B.over) return; this.won = w; B.res = { w, sc: this.sc, k: this.k, why }; B.hk.net?.over?.(B.res); B.finish(w === (B.side || 0), why || ''); }
  tick(dt) {
    const B = this.B; if (B.over) return; this.t += dt; if (this.t < 3) { const n = Math.ceil(3 - this.t); if (n !== this.cn) { this.cn = n; B.hk.count?.(n); } } else if (this.cn) { this.cn = 0; B.hk.count?.(0); } if (this.t > 3) this.left -= dt; const s = Math.ceil(this.left); if (s !== this.ls) { this.ls = s; B.hk.goal?.(this.goal()); if (this.q.rank) { const n = this.up(); if (n !== (this.un || 0)) { this.un = n; B.hk.tip?.(`全員の攻撃力が +${n * 10}% になった！`, 2.5); } if (s === 30) B.hk.tip?.('残り30秒！ 時間切れなら、合計の体力が多い組の勝ち', 4); } else if (s === 45 && this.k !== 'teras') B.hk.tip?.('残り45秒！ 攻撃が強くなる', 3); if (s === 30 && this.k === 'teras') B.hk.tip?.('残り30秒！', 3); if (this.k === 'teras' && s % 8 === 0 && B.units.filter(u => u.rec).length < 16) this.human(); }
    for (const p of [B, ...B.pl]) if (p.lead && p.lead.hp <= 0 && this.k !== 'teras') { const n = this.team(p.lead.side).find(a => a.hp > 0 && a.own === p.i); if (n) B.setLead(n, p); }
    if (this.left <= 0) { if (this.k === 'teras') this.end(this.sc[0] === this.sc[1] ? (this.tot('kills', 0) >= this.tot('kills', 1) ? 0 : 1) : this.sc[0] > this.sc[1] ? 0 : 1, '時間切れ'); else { const h = s => this.team(s).reduce((a, u) => a + Math.max(0, u.hp) / (this.q.rank ? 1 : u.max), 0), H = [h(0), h(1)]; this.end(H[0] >= H[1] ? 0 : 1, this.q.rank ? `時間切れ　合計の体力 ${Math.round(H[0])} 対 ${Math.round(H[1])}` : '時間切れ'); } }
  }
  tot(k, s) { return this.team(s).reduce((a, u) => a + (u[k] || 0), 0); }
  ring(u) { const B = this.B, me = B.side || 0; if (u.obj || u.hp <= 0) return; const c = u.side > 1 ? '#ffffff' : u.side === me ? (u === B.lead ? '#ffd040' : '#50e890') : '#ff5038'; B.fx.sp(u.x, u.y + u.h + .42, u.z, u.rec ? .26 : .34, c, 4, .95); B.fx.sp(u.x, u.y + .12, u.z, u.r * 3.4, c, 0, .28); }
  // ---- 考え方 ----
  ai(u, dt) {
    const B = this.B; if (this.t < 3) { B.move(u, 0, 0, 0, dt); return; } if (u.rec) return this.aiHum(u, dt); const w = u.wit; if (u.cast) { B.move(u, 0, 0, 0, dt); const th = u.cast.wk && B.threat(u); if (!(th && th.left < .3)) return; } if (u.dv || u.dash) return;
    const th = B.threat(u); if (th) { u.think ??= Math.random(); if (B.npcDodge(u, th)) return; if (u.think < w && th.left > .12) { const [a, b] = B.flee(u, th); B.move(u, a, b, u.spd, dt); return; } } else u.think = null;
    const F = B.foes(u).filter(v => !v.obj && !v.ghost); if (!F.length) { B.move(u, 0, 0, 0, dt); return; } let t = u.tg; if (!t || t.hp <= 0 || t.gone || t.side === u.side || (u.tt -= dt) < 0) { u.tt = rnd(2, 4); const lead = B.plOf(u) ? null : u.side === (B.side || 0) && u.own === B.i ? B.mark : null; if (lead && lead.hp > 0 && F.includes(lead) && Math.random() < .75) t = lead; else { let b = 1e9; for (const v of F) { let s = hyp(v.x - u.x, v.z - u.z) + v.hp / v.max * 5 * w + rnd(0, 4) - (rate(u.el, v.el) - 1) * 5 * w - ((v.tr?.aggro || 1) - 1) * 4 + (v.role === 'T' ? 2 * w : 0); if (this.k === 'teras') s += v.rec ? -7 : 3; if (s < b) { b = s; t = v; } } } u.tg = t; }
    const d = hyp(t.x - u.x, t.z - u.z) - t.r, sup = a => /heal|buff|shield|clean|revive/.test(a.pat.k); u.cd.ai = (u.cd.ai ?? rnd(.5, 3)) - dt; if (u.cd.ai <= 0) { const P = B.pals(u), low = P.some(p => p.hp < p.max * .65), use = a => /heal|clean/.test(a.pat.k) ? low : a.pat.k === 'revive' ? this.team(u.side).some(p => p.hp <= 0) : a.pat.k === 'buff' ? d < 12 : a.pat.k === 'shield' ? d < 9 : d < B.reach(a.pat) + .3; if (u.yo >= 100 && d < 6 && Math.random() < .3 + w * .5) { B.yoGo(u, t); u.cd.ai = 1.6; return; } for (const [k, a] of [['e', u.es], ...(u.sg.own ? [] : [['s', u.sg]])]) if (u.cd[k] <= 0 && a.pat.k !== 'dodge' && use(a)) { if (Math.random() < .35 + w * .5) { B.cast2(u, a, t); u.cd[k] = a.cd * (this.main(u) ? 1 : 1.3); u.cd.ai = rnd(.6, 1.6); return; } } u.cd.ai = .3; }
    const rng = u.role === 'S' || u.role === 'H', want = rng ? 5.2 : 1.15; if (d > want + .4) { const a = Math.atan2(u.x - t.x, u.z - t.z) + (u.ord - 2) * .3; B.goTo(u, t.x + Math.sin(a) * (t.r + want), t.z + Math.cos(a) * (t.r + want), u.spd, dt, .3); return; } if (rng && d < 2.8) { B.move(u, u.x - t.x, u.z - t.z, u.spd * .8, dt); if (u.cd.a > 0) return; }
    if (u.cd.a <= 0) { if (u.sg.own && u.cd.s <= 0 && Math.random() < .25 + w * .4 && d < B.reach(u.sg.pat)) { B.start(u, u.sg, t, { wind: .38 }); u.cd.s = u.sg.cd * 1.2; u.cd.a = .7; } else { B.weak(u, t); u.cd.a = u.combo === 3 ? rnd(.9, 1.7) - w * .6 : .4; } } else { u.str ||= Math.random() < .5 ? 1 : -1; if (Math.random() < dt * .5) u.str *= -1; const a = Math.atan2(u.x - t.x, u.z - t.z) + u.str * .7; B.move(u, t.x + Math.sin(a) * (want + t.r) - u.x, t.z + Math.cos(a) * (want + t.r) - u.z, u.spd * .4, dt, 0); u.yaw += nrm(Math.atan2(t.x - u.x, t.z - u.z) - u.yaw) * Math.min(1, dt * 9); }
  }
  aiHum(u, dt) {
    const B = this.B; if (u.cast) { B.move(u, 0, 0, 0, dt); return; } if (u.side > 1) { if ((u.wt0 = (u.wt0 || 0) - dt) < 0) { u.wt0 = rnd(2, 5); const p = B.spotIn(this.c, .8, .85); u.wx = p[0]; u.wz = p[1]; } const F = B.units.find(v => v.data && v.hp > 0 && hyp(v.x - u.x, v.z - u.z) < 4.5); if (F) B.move(u, u.x - F.x, u.z - F.z, 3.1, dt); else B.goTo(u, u.wx, u.wz, 1.7, dt, .6); return; }
    const L = u.fol && u.fol.hp > 0 ? u.fol : this.team(u.side).find(v => v.hp > 0); if (!L) { B.move(u, 0, 0, 0, dt); return; } u.fol = L; const d = hyp(L.x - u.x, L.z - u.z); const F = d < 9 && B.foes(u).filter(v => v.side < 2 && hyp(v.x - u.x, v.z - u.z) < 6)[0]; if (F && u.cd.a <= 0) { const a = pick(u.at.map(k => ATK[k]).filter(a => a.pow && !/heal|buff/.test(a.pat.k))); if (a && hyp(F.x - u.x, F.z - u.z) < B.reach(a.pat)) { B.start(u, a, F, { wind: a.wind }); u.cd.a = rnd(3, 5); return; } } const q = u.uid * 2.4, R = 2.2 + (u.uid % 3) * .8; if (F && d < 6) B.goTo(u, F.x, F.z, 3.4, dt, 1.6); else B.goTo(u, L.x + Math.sin(q) * R, L.z + Math.cos(q) * R, d > 5 ? 6 : 4, dt, .7);
  }
}
