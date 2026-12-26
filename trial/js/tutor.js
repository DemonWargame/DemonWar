// 序章のチュートリアル。1つずつ「実際にやってみる」と次へ進む。はじめての序章だけで動く
import { ATK } from './data.js';
import { th } from './thumbs.js';
const $ = q => document.querySelector(q), hyp = Math.hypot, PI = Math.PI;
const BTN = { weak: ['#bW'], dodge: ['#bD'], strong: ['#bS'], skill: ['#bK'], elem: ['#bE'], food: ['#food'], look: ['#turnL', '#turnR'], map: ['#mini'] };
export class Tutor {
  constructor(B, hk) { Object.assign(this, { B, hk, t: 0, i: -1, wait: 0, n: 0, seen: new Set() }); this.e = document.createElement('div'); this.e.id = 'tut'; $('#hud').append(this.e); for (const k in BTN) for (const s of BTN[k]) $(s).classList.add('toff'); B.again = 0; B.ED *= .62; }
  show(k) { for (const s of BTN[k] || []) $(s).classList.remove('toff'); }
  glow(k) { document.querySelectorAll('.tglow').forEach(e => e.classList.remove('tglow')); for (const s of k ? BTN[k] || [k] : []) $(s).classList.add('tglow'); }
  card(h, t, n, m) { this.e.innerHTML = `<div class="tf">${th(1)}</div><div><b>${h}</b><p>${t}</p>${n ? `<i>${Array.from({ length: n }, (_, i) => `<u class="${i < (m || 0) ? 'on' : ''}"></u>`).join('')}</i>` : ''}</div>`; this.e.className = 'on'; }
  // 練習。B.nextStep は、すべて終わってから呼ぶ
  start(next, again) { this.hk.goal({ text: '練習', right: '' });
    this.next = next; const L = this.B.lead; this.x = L.x; this.z = L.z; this.yaw = this.B.yaw; this.L = [this.walk, this.look, this.weak, this.dodge, this.dodge2, this.power]; if (again) { const b = document.createElement('button'); b.id = 'tskip'; b.textContent = '練習をとばす'; b.onclick = () => { this.hk.sfx('tap'); this.end(); }; $('#hud').append(b); this.skipB = b; } this.go();
  }
  go() { this.i++; this.n = 0; this.t = 0; this.st = null; this.glow(); if (this.i >= this.L.length) return this.end(); this.f = this.L[this.i].call(this); }
  ok(t = 'できた！') { this.f = null; this.glow(); this.hk.sfx('rare'); this.e.classList.add('ok'); const b = this.e.querySelector('b'); if (b) b.textContent = t; this.wait = 1.1; this.nx = () => this.go(); }
  end() { this.f = null; this.wait = 0; this.nx = null; this.done = 1; this.glow(); for (const k in BTN) this.show(k); this.skipB?.remove(); this.e.className = ''; const B = this.B; B.slowT = 0; if (this.d && !this.d.gone) { const d = this.d; d.inv = 0; d.brain = null; if (d.hp > 0) B.kill(d, B.lead); } this.d = null; for (const u of B.allies) u.hp = u.max; this.next(); }
  walk() { this.card('歩く', '画面の左下の丸を、指で動かしてみよう。'); this.glow('#stick'); let d = 0; return () => { const L = this.B.lead; d += hyp(L.x - this.x, L.z - this.z); this.x = L.x; this.z = L.z; if (d > 5) this.ok(); }; }
  look() { this.show('look'); this.card('見回す', '画面の右がわをなぞると、まわりを見られる。左右の三角のボタンでもいい。'); this.glow('look'); let d = 0; this.yaw = this.B.yaw; return () => { const y = this.B.yaw; if (this.t > .4) d += Math.min(.3, Math.abs(y - this.yaw)); this.yaw = y; if (d > .9) this.ok(); }; }
  dummy() { const B = this.B, L = B.lead, [x, z] = B.near(L.x + Math.sin(L.yaw) * 2, L.z + Math.cos(L.yaw) * 2, 2.2), u = this.d = B.add('h2', 1, x, z, { act: 1, mul: 2, name: '火をつけた木こり', grp: -9 }); u.brain = dt => { const l = B.lead; u.yaw = Math.atan2(l.x - u.x, l.z - u.z); const d = hyp(l.x - u.x, l.z - u.z); if (d > 7) B.goTo(u, l.x, l.z, 3.4, dt, 5); else B.move(u, 0, 0, 0, dt); }; B.fx.burst(x, z, 1.2, 'e'); this.hk.sfx('step'); B.setMark?.(u, 1); return u; }
  weak() { this.show('weak'); this.dummy(); const t = 'いちばん大きい爪のボタンを押す。押しっぱなしで、3回つづけて攻撃する。'; this.card('攻撃する', t, 4); this.glow('weak'); let hp = this.d.hp; return () => { const d = this.d; if (d.hp < hp) { this.card('攻撃する', t, 4, ++this.n); if (this.n >= 4) this.ok('いい調子！'); } d.hp = hp = d.max; }; }
  // 落ちてくる攻撃をよける。1回目は時間をほとんど止めて、押す瞬間を教える
  drill(need, first, head, text) {
    this.card(head, text, need); let T = null, w = 1.4; const D = first ? 1.5 : 1.35; return dt => {
      const B = this.B, L = B.lead, d = this.d; d.hp = d.max; if (!T) { if ((w -= dt) > 0 || L.dv || B.slowT > 0) return; const a = ATK.h_chop; T = { t: 0, hp: L.hp, x: L.x, z: L.z, cue: 0, key: 0 }; d.an.play(a.mv, .9); B.drop(d, { ...a, eff: '' }, L.x, L.z, 2.1, D, 'f', { k: .45 }); this.hk.sfx('step'); return; }
      T.t += Math.min(dt, .05) * (B.slowT > 0 ? B.slow : 1); const out = hyp(L.x - T.x, L.z - T.z) > 2.1 + L.r * .4; if (L.dv) T.key = 1; const left = D - T.t; if (first && !T.key && !out && left < .5) { if (!T.cue) { T.cue = 1; this.e.classList.add('now'); this.glow('dodge'); this.hk.tip('いまだ！「回避」を押す', 2); } B.slow = .03; B.slowT = .1; } if (T.cue && (T.key || out)) { if (T.cue < 2) { T.cue = 2; B.slowT = 0; this.e.classList.remove('now'); } }
      if (left > -.25) return; const good = L.hp >= T.hp && (T.key || !first); L.hp = L.max; T = null; w = 1; if (good) { this.n++; this.card(head, text, need, this.n); this.hk.sfx('ok'); if (this.n >= need) this.ok('みごと！'); } else this.hk.tip(first ? '「回避」のボタンでよけよう。もう一度' : 'おしい！ 赤い光が満ちる前に、外へ出よう', 2);
    };
  }
  dodge() { this.show('dodge'); this.glow('dodge'); return this.drill(2, 1, '回避する', '赤く光った場所には、すぐ攻撃が来る。「回避」を押すと、動いている向きへすばやくよける。'); }
  dodge2() { return this.drill(2, 0, '自分でよける', 'こんどは自分の間合いで。歩いて外へ出てもいい。ぎりぎりで回避すると、しばらく攻撃が鋭くなる。'); }
  power() { const T = [['strong', '強い攻撃', '「強」は重い一撃。使ったあとは、少し待つとまた押せる。', 's'], ['skill', '技', '「技」はモンスターごとにちがう。円がたまったら使える。', 'k'], ['elem', '属性の攻撃', '「属性」は、シラヌイなら火。相手が苦手な属性なら、大きく効く。', 'e']]; let j = -1, pause = 0; const nx = () => { if (++j >= T.length) return this.ok('ぜんぶ使えた！'); const L = this.B.lead; for (const k of ['s', 'k', 'e']) L.cd[k] = 0; this.show(T[j][0]); this.glow(T[j][0]); this.card(T[j][1], T[j][2], 3, j); }; nx(); return dt => { this.d.hp = this.d.max; if (pause > 0) { if ((pause -= dt) <= 0) nx(); return; } if (j < T.length && this.B.lead.cd[T[j][3]] > .5) { this.glow(); this.card(T[j][1], T[j][2], 3, j + 1); this.hk.sfx('ok'); pause = 1.3; } }; }
  // 練習のあとは、その場面が来た時に短く教える
  hint(k, h, t, s, g) { if (this.seen.has(k)) return; this.seen.add(k); this.card(h, t); this.glow(g); this.f = null; this.wait = s; this.nx = () => { this.e.className = ''; this.glow(); }; this.hk.sfx('page'); }
  tick(dt) {
    this.t += dt; if (this.wait > 0) { if ((this.wait -= dt) <= 0) { const f = this.nx; this.nx = null; f?.(); } return; } if (!this.done) { this.f?.(dt); return; } const B = this.B, L = B.lead, S = B.S; if (B.over || B.won || !L) return;
    if (S?.t === 'kill') { this.hint('map', '行き先', '右上の地図の★が目的地。足元の矢印も、その方向をさしている。', 6, 'map'); if (B.inFight() && B.live(1).length > 1) this.hint('mark', '相手をえらぶ', '敵をタップすると、しるしが移る。攻撃は、しるしのついた敵へ向かう。', 6); }
    if (L.hp < L.max * .55 && L.hp > 0 && !$('#food').disabled) this.hint('food', '回復する', '体力がへってきた。「おにぎり」を押すと回復する。', 6, 'food');
    if (B.boss && B.boss.hp > 0 && !B.cine) { this.hint('boss', '大きな相手', '赤い場所をよく見て、よけてから攻撃する。「ボス」のボタンで、視点が相手を追いかける。', 7, '#bossB'); if (B.boss.hp < B.boss.max * .6) this.hint('gap', '攻めどき', '大きな攻撃のすぐあとは、すきができる。「強」や「属性」を当てよう。', 6); }
  }
  dispose() { this.glow(); for (const k in BTN) for (const s of BTN[k]) $(s).classList.remove('toff'); this.skipB?.remove(); this.e.remove(); }
}
