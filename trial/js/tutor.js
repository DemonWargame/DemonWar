// 序章のチュートリアル。1つずつ「実際にやってみる」と次へ進む。はじめての序章だけで動く
import { ATK } from './data.js';
import { th } from './thumbs.js';
import { elChart } from './icons.js';
const $ = q => document.querySelector(q), hyp = Math.hypot, PI = Math.PI;
const BTN = { weak: ['#bW'], dodge: ['#bD'], strong: ['#bS'], yo: ['#bK'], elem: ['#bE'], food: ['#food'], map: ['#mini'] };
export class Tutor {
  constructor(B, hk) { Object.assign(this, { B, hk, t: 0, i: -1, wait: 0, n: 0, seen: new Set() }); this.e = document.createElement('div'); this.e.id = 'tut'; $('#hud').append(this.e); for (const k in BTN) for (const s of BTN[k]) $(s).classList.add('toff'); B.again = 0; B.ED *= .62; }
  show(k) { for (const s of BTN[k] || []) $(s).classList.remove('toff'); }
  glow(k) { document.querySelectorAll('.tglow').forEach(e => e.classList.remove('tglow')); for (const s of k ? BTN[k] || [k] : []) $(s).classList.add('tglow'); }
  card(h, t, n, m) { this.e.innerHTML = `<div class="tf">${th(1)}</div><div><b>${h}</b><p>${t}</p>${n ? `<i>${Array.from({ length: n }, (_, i) => `<u class="${i < (m || 0) ? 'on' : ''}"></u>`).join('')}</i>` : ''}</div>`; this.e.className = 'on'; }
  // 練習。B.nextStep は、すべて終わってから呼ぶ
  start(next, again) { this.hk.goal({ text: '練習', right: '' });
    this.next = next; const L = this.B.lead; this.x = L.x; this.z = L.z; this.yaw = this.B.yaw; this.L = [this.walk, this.look, this.weak, this.dodge]; { const b = document.createElement('button'); b.id = 'tskip'; b.textContent = '練習をとばす'; b.onclick = () => { this.hk.sfx('tap'); this.end(); }; $('#hud').append(b); this.skipB = b; } this.go();
  }
  go() { this.i++; this.n = 0; this.t = 0; this.st = null; this.glow(); if (this.i >= this.L.length) return this.end(); this.f = this.L[this.i].call(this); }
  ok(t = 'できた！') { this.f = null; this.glow(); this.hk.sfx('rare'); this.e.classList.add('ok'); const b = this.e.querySelector('b'); if (b) b.textContent = t; this.wait = 1.1; this.nx = () => this.go(); }
  end() { this.offLook(); if (this.elE) { this.elE.remove(); this.elE = null; this.B.paused = false; } this.f = null; this.wait = 0; this.nx = null; this.done = 1; this.glow(); for (const k in BTN) this.show(k); this.skipB?.remove(); this.e.className = ''; const B = this.B; B.slowT = 0; if (this.d && !this.d.gone) { const d = this.d; d.inv = 0; d.brain = null; if (d.hp > 0) B.kill(d, B.lead); } this.d = null; for (const u of B.allies) u.hp = u.max; this.next(); }
  walk() { this.card('歩く', '画面の左下の丸を、指で動かしてみよう。'); this.glow('#stick'); let d = 0; return () => { const L = this.B.lead; d += hyp(L.x - this.x, L.z - this.z); this.x = L.x; this.z = L.z; if (d > 5) this.ok(); }; }
  // 視点だけを動かす練習。足は止めておき、出てくる的を画面のまん中の輪に合わせてもらう
  look() {
    const B = this.B, A = [80], TX = ['画面のあいている所を、指で横になぞる。']; B.still = 1; B.free2 = 1; $('#stick').classList.add('toff'); const W = document.createElement('div'); W.id = 'tutAim'; W.innerHTML = `<i class="rg"></i><i class="mk"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="#fff4dc"/><circle cx="24" cy="24" r="16.5" fill="#e0402c"/><circle cx="24" cy="24" r="11" fill="#fff4dc"/><circle cx="24" cy="24" r="5.5" fill="#e0402c"/></svg><b></b></i><i class="fg"></i>`; $('#hud').append(W); this.aimE = W; const mk = W.children[1], ar = mk.lastChild; let k = -1, to = 0, hold = 0, rest = 0; const nx = () => { if (++k >= A.length) { this.offLook(); return this.ok('見回せた！'); } to = B.yaw + A[k] * PI / 180; hold = 0; mk.className = 'mk'; this.card('視点は、こう動かす！', `${TX[k]}<br>的を、まん中の輪に合わせよう。`, 1, k); }; nx();
    return dt => { if (rest > 0) { if ((rest -= dt) <= 0) nx(); return; } const H = $('#hud').clientWidth, d = Math.atan2(Math.sin(to - B.yaw), Math.cos(to - B.yaw)), f = Math.min(1, Math.max(-1, -d / .72)), on = Math.abs(d) < .17; mk.style.transform = `translateX(${(f * H * .36).toFixed(1)}px)`; ar.textContent = Math.abs(d) > .72 ? (d < 0 ? '▶' : '◀') : ''; ar.className = d < 0 ? 'r' : 'l'; W.children[2].hidden = on; W.children[2].style.scale = d < 0 ? '-1 1' : '1 1'; W.classList.toggle('on', on); hold = on ? hold + dt : 0; if (hold > .4) { mk.className = 'mk hit'; W.classList.remove('on'); this.hk.sfx('ok'); this.card('視点は、こう動かす！', 'そのちょうし！', 1, k + 1); rest = .55; } };
  }
  offLook() { this.aimE?.remove(); this.aimE = null; this.B.still = 0; this.B.free2 = 0; $('#stick').classList.remove('toff'); }
  dummy() { const B = this.B, L = B.lead, [x, z] = B.near(L.x + Math.sin(L.yaw) * 2, L.z + Math.cos(L.yaw) * 2, 2.2), u = this.d = B.add('h2', 1, x, z, { act: 1, mul: 2, name: '火をつけた木こり', grp: -9 }); u.brain = dt => { const l = B.lead; u.yaw = Math.atan2(l.x - u.x, l.z - u.z); const d = hyp(l.x - u.x, l.z - u.z); if (d > 7) B.goTo(u, l.x, l.z, 3.4, dt, 5); else B.move(u, 0, 0, 0, dt); }; B.fx.burst(x, z, 1.2, 'e'); this.hk.sfx('step'); B.setMark?.(u, 1); return u; }
  weak() { this.show('weak'); this.dummy(); const t = 'いちばん大きい爪のボタンを押す。押しっぱなしで、3回つづけて攻撃する。'; this.card('攻撃する', t, 3); this.glow('weak'); let hp = this.d.hp; return () => { const d = this.d; if (d.hp < hp) { this.card('攻撃する', t, 3, ++this.n); if (this.n >= 3) this.ok('いい調子！'); } d.hp = hp = d.max; }; }
  // 落ちてくる攻撃をよける。1回目は時間をほとんど止めて、押す瞬間を教える
  drill(need, first, head, text) {
    this.card(head, text, need); let T = null, w = 1.4; const D = first ? 1.5 : 1.35; return dt => {
      const B = this.B, L = B.lead, d = this.d; d.hp = d.max; if (!T) { if ((w -= dt) > 0 || L.dv || B.slowT > 0) return; L.cd.d = 0; const a = ATK.h_chop; T = { t: 0, hp: L.hp, x: L.x, z: L.z, cue: 0, key: 0 }; d.an.play(a.mv, .9); B.drop(d, { ...a, eff: '' }, L.x, L.z, 2.1, D, 'f', { k: .45 }); this.hk.sfx('step'); return; }
      T.t += Math.min(dt, .05) * (B.slowT > 0 ? B.slow : 1); const out = hyp(L.x - T.x, L.z - T.z) > 2.1 + L.r * .4; if (L.dv) T.key = 1; const left = D - T.t; if (first && !T.key && !out && left < .16) { if (!T.cue) { T.cue = 1; this.e.classList.add('now'); this.glow('dodge'); this.hk.tip('いまだ！「回避」を押す', 2); } B.slow = .03; B.slowT = .1; } if (T.cue && (T.key || out)) { if (T.cue < 2) { T.cue = 2; B.slowT = 0; this.e.classList.remove('now'); } }
      if (left > -.25) return; const good = L.hp >= T.hp && (T.key || !first); L.hp = L.max; T = null; w = 1; if (good) { this.n++; this.card(head, text, need, this.n); this.hk.sfx('ok'); if (this.n >= need) this.ok('みごと！'); } else this.hk.tip(first ? '赤い光が満ちた瞬間に「回避」。もう一度' : 'おしい！ 光が満ちた瞬間によけるか、歩いて外へ出よう', 2);
    };
  }
  dodge() { this.show('dodge'); this.glow('dodge'); return this.drill(1, 1, '回避する', '赤く光った場所には、すぐ攻撃が来る。光が満ちた瞬間に「回避」。早すぎても、おそすぎても当たってしまう。'); }
  dodge2() { return this.drill(2, 0, '自分でよける', 'ぴったりよけると、弱攻撃が15秒間1.5倍の速さになる。外すと、次の回避まで3秒かかる。歩いて外へ出てもいい。'); }
  // 強攻撃: 2回当てる
  strong() { this.show('strong'); this.glow('strong'); const h = '強攻撃', t = `「強」は、ためて打つ重い一撃。いまは「${this.B.lead.sg.n}」。覚えた中から、家で選びなおせる。`; this.card(h, t, 2); let was = 0; const L = this.B.lead; L.cd.s = 0; return dt => { this.d.hp = this.d.max; const c = L.cd.s > .5; if (c && !was) { this.card(h, t, 2, ++this.n); this.hk.sfx('ok'); if (this.n >= 2) return this.ok('重い一撃！'); } was = c; if (c && L.cd.s < L.sg.cd - 1.4) L.cd.s = 0; }; }
  // 属性: まず絵で強い弱いを見せ、そのあと地と水の相手に当ててちがいを見てもらう
  elem() {
    const B = this.B, L = B.lead, d = this.d; let p = -1; const E = [['e', '地の相手に、火を当てる', '火は地に<span class="gd">強い</span>。ダメージが1.2倍になる。「属性」を押そう。'], ['w', '水の相手にも、当ててみる', '火は水に<span class="bd">弱い</span>。ダメージは0.8倍。水の相手には、雷の仲間がいい。']]; const W = document.createElement('div'); W.id = 'tutEl'; W.innerHTML = `<div><h3>属性の強い、弱い</h3><p>シラヌイは<b style="color:#ff8a50">火</b>。攻撃にも、相手にも、属性がある。</p>${elChart('f')}<p>火は地に強く、水に弱い。名前の横のマークが、相手の属性。</p><button class="go">わかった</button></div>`; $('#hud').append(W); this.elE = W; B.paused = true; this.e.className = '';
    let was = 0, w = 0; const set = () => { p++; d.el = E[p][0]; d.name = p ? '水をかぶった木こり' : '土まみれの木こり'; B.fx.burst(d.x, d.z, 1.2, d.el); L.cd.e = 0; was = 0; this.card(E[p][1], E[p][2], 2, p); this.glow('elem'); if (!B.mark) B.setMark(d); }; W.querySelector('button').onclick = () => { this.hk.sfx('ok'); W.remove(); this.elE = null; B.paused = false; this.show('elem'); set(); };
    return dt => { d.hp = d.max; if (p < 0) return; if (w > 0) { if ((w -= dt) <= 0) { if (p) { d.el = 'n'; return this.ok('ちがいがわかった！'); } set(); } return; } const c = L.cd.e > .5; if (c && !was) { this.glow(); this.card(E[p][1], E[p][2], 2, p + 1); w = 2.2; } was = c; };
  }
  // 妖術: 攻撃を当てて紫のオーラをため、満ちたら放つ
  yo() { const B = this.B, L = B.lead, t = '攻撃を当てると、丸いボタンに紫のオーラがたまっていく。'; L.yo = 40; this.show('yo'); this.glow('yo'); this.card('妖術をためる', t); let hp = this.d.hp, full = 0; return dt => { const d = this.d; if (!full) { if (d.hp < hp) L.yo = Math.min(100, L.yo + 6); if (L.yo >= 100) { full = 1; this.glow('yo'); this.e.classList.add('now'); this.card('妖術を放つ！', `オーラが満ちた！ 光ったボタンを押すと「${L.yj.n}」が出る。妖術は、モンスターごとにちがう。`); } } else if (L.yo < 50) { this.glow(); full = 2; if (!this.yt) this.yt = 1.9; } if (this.yt && (this.yt -= dt) <= 0) { this.yt = 0; return this.ok('これが妖術！'); } d.hp = hp = d.max; }; }
  // はじめてのボス: いったん止めて、「ボス」ボタンでしるしをつけてもらう
  bossB() { const B = this.B; this.seen.add('bossB'); B.lock = false; B.setMark(null); B.free = 1; B.paused = true; this.wait = 0; this.nx = null; this.card('ボスにしるしをつける', '右の「ボス」を押してみよう。しるしがついて、視点がずっとボスを追う。攻撃も当てやすくなる。'); this.e.classList.add('now'); this.glow('#bossB'); this.hk.sfx('page'); const T = setInterval(() => { if (B.over || !this.e.isConnected) return clearInterval(T); if (!B.lock) return; clearInterval(T); B.paused = false; this.glow(); this.card('これで戦いやすい！', 'もう一度「ボス」を押すと、しるしが外れて自由に見回せる。'); this.hk.sfx('rare'); this.wait = 4; this.nx = () => { this.e.className = ''; }; }, 80); }
  // 練習のあとは、その場面が来た時に短く教える
  hint(k, h, t, s, g) { if (this.seen.has(k)) return; this.seen.add(k); this.card(h, t); this.glow(g); this.f = null; this.wait = s; this.nx = () => { this.e.className = ''; this.glow(); }; this.hk.sfx('page'); }
  tick(dt) {
    this.t += dt; if (this.wait > 0) { if ((this.wait -= dt) <= 0) { const f = this.nx; this.nx = null; f?.(); } return; } if (!this.done) { this.f?.(dt); return; } if (this.fin === 1) return this.last(dt); const B = this.B, L = B.lead, S = B.S; if (B.over || B.won || !L) return;
    if (S?.t === 'kill') { if (S.now >= 1) this.hint('strong', '強攻撃', `「強」は、ためて打つ重い一撃。いまは「${L.sg.n}」。`, 5, 'strong'); if (S.now >= 2) this.hint('elem', '属性', '「属性」は、しっぽの火で広く焼く。', 5, 'elem'); this.hint('map', '行き先', '右上の地図の★が目的地。足元の矢印も、その方向をさしている。', 6, 'map'); if (B.inFight() && B.live(1).length > 1) this.hint('mark', '相手をえらぶ', '見えている敵に、黄色のしるしがつく。敵をタップすると、その敵にしるしがついて視点も追う。もう一度タップすると外れる。', 8); }
    if (L.hp < L.max * .55 && L.hp > 0 && !$('#food').disabled) this.hint('food', '回復する', '体力がへってきた。「おにぎり」を押すと回復する。', 6, 'food');
    if (L.yo >= 100) this.hint('yo', '妖術が使える', 'オーラが満ちた。大きな相手や、敵が集まった時に放とう。', 6, 'yo');
    if (B.boss && B.boss.hp > 0 && !B.cine && !B.film) { if (!this.seen.has('bossB')) return this.bossB(); this.hint('boss', '大きな相手', '赤い場所をよく見て、よけてから攻撃する。', 6); if (B.boss.hp < B.boss.max * .24 && !this.fin) { this.fin = 1; this.fb = B.boss; L.yo = 100; this.seen.add('yo'); this.wait = 0; this.nx = null; this.card('とどめだ！', `しっぽの火が、燃え上がった。光る「妖術」を押して「${L.yj.n}」を放て！`); this.e.classList.add('now'); this.glow('yo'); this.hk.sfx('yoOk'); this.fw = 0; return; } if (B.boss.hp < B.boss.max * .6) this.hint('gap', '攻めどき', '大きな攻撃のすぐあとは、すきができる。「強」や「属性」を当てよう。', 6); }
  }
  // はじめてのボスは、妖術でとどめをさす。押すまで時間をほとんど止める
  last(dt) { const B = this.B, L = B.lead, b = this.fb, out = () => { this.fin = 2; this.e.className = ''; this.glow(); B.slowT = 0; }; if (B.over || B.won || !b || b.hp <= 0 || !L) return out(); if (B.paused || B.film) return; if (L.yo < 50) { out(); B.later(1.7, () => { if (b.hp > 0 && !b.gone && !B.over) { b.inv = 0; B.kill(b, L); } }); return; } if ((this.fw += dt) > 9) return out(); L.yo = 100; B.slow = .04; B.slowT = .1; }
  dispose() { this.glow(); this.offLook(); this.elE?.remove(); for (const k in BTN) for (const s of BTN[k]) $(s).classList.remove('toff'); this.skipB?.remove(); this.e.remove(); }
}
