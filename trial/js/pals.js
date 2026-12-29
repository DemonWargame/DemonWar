// 1-1 のあとの場面: 草むらがゆれる → だれだ！ → 3匹から見た目を選ぶ → 選んだ子が出てきて仲間になる
import * as T from 'three';
import { cl, lp, ss, eo, rr } from './film.js';
import { EC } from './fx.js';
import { M, EL, ROLE } from './data.js';
import { PALS } from './paldata.js';
import { S, save, addMon } from './save.js';
import { playScene, put, gone, talk, KI, big } from './scene.js';
import { th } from './thumbs.js';
import { sfx } from './audio.js';
import * as REC from './paudio.js';
const sn = Math.sin, cs = Math.cos, PI = Math.PI;
// 二つ名 / 選ぶ時の見た目 / 出てき方 / せりふ3つ(3つ目が決めぜりふ) / シラヌイの返事
const P = {
  69: ['迷子の豆柴', 'まんまるで、首に<br>ちょうちんをさげた子犬', 'run', 'わふっ！ ……あの、ここ、どこですか？', 'ぼく、ずっと迷子で。みんなの声が、鈴の音で消えちゃって……。', 'ぼくも、おかしくなったみんなを、助けたいんだ！', '道案内は、まかせられないな。……でも、来い。'],
  70: ['はらぺこ雷神', '雷さまの太鼓をしょった<br>小さなねずみ', 'zig', 'チュチュッ！ ばれたなら、しかたない！', '仲間の目が、みんな、むらさきになっちまったんだ。', 'オイラも、おかしくなったみんなを、助けたいんだ！', 'わかった。その太鼓、夜はたたくなよ。'],
  71: ['手のり竜', 'たまごのからをかぶった<br>ちびの竜', 'leap', 'がおーっ！ ……こわかった？', 'たまごの中まで、鈴の音がしたの。みんな、泣いてた。', 'ぼくも、おかしくなったみんなを、助けたいんだ！', 'こわくはない。……でも、いい声だ。'],
  72: ['みね打ちの侍', '大きなあごが、刀みたいな<br>クワガタ', 'flip', 'かくれ身の術、見やぶられたか。', '森の虫たちが、正気をうしなった。この刀で、斬りたくはない。', 'それがしも、おかしくなった皆を、助けたいのでござる！', '斬らずに、助ける。……おれも、そうしたい。'],
  73: ['三色だんごの武者', 'だんごのかぶとをかぶった<br>まるい、よろい武者', 'roll', 'おっと。丸まるのが、おそかったのう。', '村のだんごむしが、みな、うつろな目をしておるのじゃ。', 'わしも、おかしくなったみんなを、助けたいのじゃ！', 'たのもしいな。……その頭のだんご、食えるのか？'],
  74: ['空から来た雲', '虹をしょった<br>もくもくの、ひつじ', 'float', 'めぇ……。見つかっちゃった。', 'みんな、ねむれないの。鈴が、ずっと鳴ってるんだって。', 'わたしも、おかしくなったみんなを、助けたいの！', 'おれの昼寝も、守ってくれるか。'],
  75: ['四つ葉の花ばち', 'はちみつのつぼをかかえた<br>ふわふわのハチ', 'swoop', 'ぶぶっ！？ み、見てませんよ！', '巣のみんなが、おなじことしか、言わなくなって……。', 'あたしも、おかしくなったみんなを、助けたいんです！', '心づよいな。……はちみつも、つくか？'],
  76: ['暗やみの道しるべ', '頭にちょうちんをともした<br>まんまるの魚', 'swim', 'ぷくぅ。あかり、消すの、わすれてた。', '暗い方へ歩いていく子を、たくさん、見たんだ。', 'おいらも、おかしくなったみんなを、助けたいんだ！', 'いい灯りだ。おれの火と、ならべよう。'],
  77: ['二枚がさねのおばけ', '一本足で、はねまわる<br>かさのおばけ', 'hop', 'ばあっ！ ……あれ。おどろかない？', 'おどかしても、だれも、笑わなくなっちゃったの。', 'わたしも、おかしくなったみんなを、助けたいの！', 'おどろいたぞ。……すこしだけ。'],
  78: ['厄よけの赤べこ', '首がゆらゆらゆれる<br>まっかな子牛', 'trot', 'もぉ〜。首がゆれて、草が鳴っちまったべ。', '村の子らが、遊びに来なくなってよ。目が、とろんとしてて……。', 'おらも、おかしくなったみんなを、助けたいんだべ！', 'うなずいてるのか、ゆれてるだけか、どっちだ。']
};
// ---- いつ、だれが出るか ----
export const palWant = q => q.i === 1 && !q.job && !S.d.flags.pal;
// 攻め、守りと回復、手助けから1匹ずつ。一度決まった3匹は、やり直しても変わらない
export function palIds() { const f = S.d.flags, ok = f.palC?.length === 3 && f.palC.every(i => PALS.includes(i)), pk = L => L[Math.random() * L.length | 0]; if (!ok) f.palC = [pk([69, 70, 71, 72]), pk([73, 74, 75]), pk([76, 77, 78])].sort(() => Math.random() - .5); return f.palC; }
// ---- 草むら ----
const NB = 24, blade = (V, C, I, x, z, h, w, a, lean, c0, c1) => { const n = V.length / 3, N = 5, q = [0, 0, 0]; for (let i = 0; i <= N; i++) { const t = i / N, k = w * (1 - t * t) * (.55 + .9 * t * (1 - t) + .45 * (1 - t)), b = lean * t * t * h, y = h * (t - .18 * lean * t * t); for (const s of [-1, 1]) { V.push(x + sn(a) * b + cs(a) * k * s, y, z + cs(a) * b - sn(a) * k * s); const m = Math.pow(t, .8) * (s > 0 ? 1 : .84); for (let j = 0; j < 3; j++) q[j] = lp(c0[j], c1[j], m); C.push(...q); } if (i < N) { const o = n + i * 2; I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } } };
class Thicket {
  constructor(f) {
    this.f = f; this.g = new T.Group(); this.L = []; this.k = 0; this.x = 0; this.lv = []; f.B.scene.add(this.g); const col = c => new T.Color(c).toArray(), A = ['#1d3a14', '#24451a', '#1a3318'].map(col), Z = ['#86b83e', '#a6c84e', '#6ea53a', '#c2d266'].map(col), pk = L => L[Math.random() * L.length | 0];
    this.mt = new T.MeshStandardMaterial({ vertexColors: true, roughness: .75, side: T.DoubleSide });
    for (let i = 0; i < 58; i++) { const back = i % 3, r = Math.sqrt(Math.random()), a = rr(0, 6.28), x = sn(a) * r * 2.1, z = -2.9 + cs(a) * r * .75 - back * .12, top = (1.02 - .34 * Math.pow(Math.abs(x) / 2.1, 2)) * rr(.82, 1.12), V = [], C = [], I = []; for (let j = 0; j < NB; j++) { const wide = Math.random() < .3; blade(V, C, I, rr(-.17, .17), rr(-.17, .17), top * rr(.62, 1.12) * (wide ? .78 : 1), wide ? rr(.05, .075) : rr(.022, .036), rr(0, 6.28), rr(.12, wide ? .85 : .6), pk(A), pk(Z)); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); const N = []; for (let j = 0; j < V.length; j += 3) { const n = new T.Vector3(V[j] * 2.2 + x * .22, .75, V[j + 2] * 2.2 + .55).normalize(); N.push(n.x, n.y, n.z); } g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); const m = new T.Mesh(g, this.mt); m.castShadow = m.receiveShadow = true; m.position.set(...f.P(x, 0, z)); m.position.y = f.L.h(m.position.x, m.position.z) - .04; this.g.add(m); this.L.push({ m, x, z, p: rr(0, 6.28), s: rr(.8, 1.25) }); }
    // 奥で光る目と、まるい影
    const e = this.eyes = new T.Group(), dk = new T.MeshStandardMaterial({ color: '#0b120c', roughness: 1 }), gl = this.gl = new T.MeshBasicMaterial({ color: new T.Color('#fff0b0').multiplyScalar(1.5) }), b = new T.Mesh(new T.SphereGeometry(.3, 24, 16), dk); b.scale.set(1.05, .95, .7); e.add(b); this.ey = [-.12, .12].map(x => { const q = new T.Mesh(new T.SphereGeometry(.05, 18, 12), gl); q.position.set(x, .05, .2); e.add(q); return q; }); e.visible = false; this.g.add(e);
    const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute([0, 0, -.075, .034, .012, 0, -.034, .012, 0, 0, 0, .085], 3)); lg.setIndex([0, 1, 2, 2, 1, 3]); lg.computeVertexNormals(); this.lf = new T.InstancedMesh(lg, new T.MeshStandardMaterial({ color: '#8fbf45', roughness: .7, side: T.DoubleSide, emissive: '#1c3008' }), 130); this.lf.frustumCulled = false; this.lf.count = 0; this.g.add(this.lf); this.o = new T.Object3D();
  }
  // 葉をちらす
  leaves(n, v = 1, x = this.x) { for (let i = 0; i < n && this.lv.length < 130; i++) { const a = rr(0, 6.28); this.lv.push({ p: [x + rr(-.6, .6), rr(.5, 1.1), -2.8 + rr(-.3, .4)], v: [sn(a) * rr(.5, 1.7) * v, rr(1.4, 3.4) * v, cs(a) * rr(.4, 1.3) * v + .7 * v], r: [rr(0, 6), rr(0, 6), rr(-7, 7), rr(-5, 5)], t: 0, l: rr(1.4, 2.6), s: rr(.8, 1.5) }); } }
  up(dt, T0) {
    const f = this.f; for (const c of this.L) { const d = Math.exp(-Math.pow((c.x - this.x) / .85, 2)), k = this.k * d; c.m.rotation.set(.03 * sn(T0 * 1.3 + c.p) + k * .2 * sn(T0 * 21 * c.s + c.p), f.a, .04 * sn(T0 * 1.1 + c.p * 2) + k * .34 * sn(T0 * 17 * c.s + c.p * 1.7) - (this.open || 0) * d * Math.sign(c.x - this.x || 1) * .8); }
    this.lv = this.lv.filter(q => (q.t += dt) < q.l); this.lv.forEach((q, i) => { q.v[1] -= 4.2 * dt; if (q.v[1] < -.85) q.v[1] = -.85; for (let j = 0; j < 3; j++) q.p[j] += q.v[j] * dt; q.v[0] *= 1 - 1.1 * dt; q.v[2] *= 1 - 1.1 * dt; q.p[1] = Math.max(.03, q.p[1]); const fl = q.p[1] > .04; this.o.position.set(...f.P(q.p[0] + (fl ? .12 * sn(q.t * 5 + q.r[0]) : 0), q.p[1], q.p[2])); if (fl) { q.r[0] += q.r[2] * dt; q.r[1] += q.r[3] * dt; } this.o.rotation.set(fl ? q.r[0] : 0, q.r[1], 0); this.o.scale.setScalar(q.s * cl((q.l - q.t) * 3)); this.o.updateMatrix(); this.lf.setMatrixAt(i, this.o.matrix); }); this.lf.count = this.lv.length; this.lf.instanceMatrix.needsUpdate = true;
  }
  look(y, yaw = 0, blink = 1, x = 0) { const e = this.eyes, f = this.f; e.visible = y > -.4; e.position.set(...f.P(x, y, -2.62)); e.rotation.y = f.a + yaw; for (const q of this.ey) q.scale.set(1, Math.max(.06, 1.25 * blink), .7); }
  dispose() { this.g.removeFromParent(); this.g.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); }
}
const blink = t => { const q = t % 2.3; return q < .16 ? Math.abs(q - .08) / .08 : 1; };
const rustle = (f, g = 1) => { REC.sfx('rustle', g); };
// まわりを暗くして、草むらへ目を向ける
const mood = (f, k = 1) => f.gr({ exp: lp(1, .8, k), sat: 1.05, vig: lp(.45, .66, k) });
// ---- 出てき方。t=0〜1.5秒。返すのは [x, y, z, 向き] ----
const Z0 = -2.7, Z1 = .1, arc = (f, u, t, d, h) => { const q = cl(t / d); return [0, sn(q * PI) * h, lp(Z0, Z1, q), 0]; };
const ENT = {
  leap: { m: 'leap', up: (f, u, t) => arc(f, u, t, .95, 1.7), at: .95 },
  flip: { m: 'flip', d: 1, up: (f, u, t) => arc(f, u, t, 1, 2.4), at: 1 },
  roll: { m: 'roll', d: .5, n: 3, up: (f, u, t) => { const q = eo(t / 1.35); return [.5 * sn(q * PI), Math.abs(sn(q * PI * 2.5)) * .35 * (1 - q), lp(Z0, Z1, q), 0]; }, at: 1.3 },
  run: { fs: 6, up: (f, u, t) => { const q = cl(t / 1.35), a = q * PI * 1.5 - PI / 2; return q < 1 ? [cs(a) * 1.5 * (1 - q * .3) * ss(0, .2, q), sn(cl(t / .35) * PI) * .7, lp(Z0, Z1, q) + sn(q * PI) * .5, lp(.9, -.6, q) * (1 - ss(.8, 1, q))] : [0, 0, Z1, 0]; }, at: 1.35 },
  zig: { fs: 6, up: (f, u, t) => { const Q = [[0, Z0], [-1.5, -1.6], [1.4, -.8], [0, Z1]], i = Math.min(2, t / .38 | 0), q = eo((t - i * .38) / .2), a = Q[i], b = Q[i + 1]; if (t < 1.2 && f.on(i * .38 + .04)) { f.bolt([a[0], .4, a[1]], [b[0], .4, b[1]], 't', .3, .3); f.sfx('el_t'); } return [lp(a[0], b[0], q), .06, lp(a[1], b[1], q), t < 1 ? Math.atan2(b[0] - a[0], b[1] - a[1]) : 0]; }, at: 1 },
  hop: { m: 'hop', d: .46, n: 3, up: (f, u, t) => { const q = cl(t / 1.38); return [sn(q * PI * 2) * .5, Math.abs(sn(q * PI * 3)) * .55, lp(Z0, Z1, q), 0]; }, at: 1.38 },
  trot: { fs: 3.4, up: (f, u, t) => { const q = cl(t / 1.4); return [0, sn(cl(t / .4) * PI) * .4, lp(Z0, Z1, q), .12 * sn(t * 9) * (1 - q)]; }, at: 1.4 },
  float: { up: (f, u, t) => { const q = cl(t / 1.5); return [sn(q * PI * 1.5) * .5 * (1 - q), 1.9 * sn(Math.pow(q, .55) * PI), lp(Z0, Z1, ss(0, 1, q)), .5 * sn(q * PI)]; }, at: 1.45 },
  swoop: { fs: 4, up: (f, u, t) => { const q = cl(t / 1.45), a = q * PI * 2; return [sn(a) * 1.4 * (1 - q * .4), .5 + 1.5 * sn(q * PI) - .5 * q, lp(Z0, Z1, q) + (1 - cs(a)) * .3, sn(a + PI / 2) * .9 * (1 - q)]; }, at: 1.45, air: .0 },
  swim: { fs: 2, up: (f, u, t) => { const q = cl(t / 1.45); return [sn(q * PI * 2) * .6 * (1 - q), .7 * sn(q * PI) + .12 * sn(t * 6) * (1 - q), lp(Z0, Z1, ss(0, 1, q)), .5 * sn(q * PI * 2)]; }, at: 1.45 }
};
// ---- 台本 ----
function part1(X) {
  const { ask } = X;
  return [
    { d: 3.3, in(f) { REC.wake(); X.g = new Thicket(f); X.k = f.al.find(u => u.id === 1 || u.id === 59) || put(f, 1, 0, 1.4, PI, { side: 0 }); f.bgm(null); f.al.forEach((u, i) => { u.hid = 0; u.bx = i && (i % 2 ? 1 : -1) * (1.5 + (i > 2 ? 1.2 : 0)); u.bz = 2.1 + (i ? .7 : 0); }); X.k.bx = 0; X.k.bz = 1.7; if (!f.al.includes(X.k)) f.al.forEach((u, i) => { u.bx = (i % 2 ? 1 : -1) * (1.5 + (i > 1 ? 1.2 : 0)); u.bz = 2.8; }); f.G = X.g; }, up(f, t, k) { for (const u of new Set([X.k, ...f.al])) f.set(u, u.bx, u.bz, .35 + PI * .5 * (u === X.k ? 1 : .8)); mood(f, ss(0, 1.4, t)); if (f.on(1.25)) { rustle(f, .8); X.g.k = .55; } if (f.on(2.1)) { rustle(f, 1); REC.sfx('twig', .8); X.g.k = 1; X.g.leaves(6, .6); } X.g.k *= Math.exp(-f.dt * 1.8); f.dolly(ss(0, 1, k), [3.6, 1.5, 6.2, -.2, .8, -.6, 42], [2.9, 1.25, 5.3, -.1, .75, -1.1, 40]); }, ov(f) { f.sub(1.3, 3.1, '……ガサッ。', { cps: 12 }); } },
    { d: 2.5, in(f) { hideAll(f, X); X.g.k = .5; rustle(f); }, up(f, t, k) { mood(f); if (f.on(.55) || f.on(1.15) || f.on(1.7)) { rustle(f, 1.1); X.g.k = 1.15; X.g.x = f.on(1.15) ? .5 : -.25; X.g.leaves(9, .8); f.shake(.06); } X.g.k *= Math.exp(-f.dt * 1.5); f.dolly(k, [.5, .55, .6, 0, .62, -2.8, 40, .02], [.2, .5, -.2, 0, .6, -2.8, 38, -.02]); }, ov(f) { f.sub(.35, 2.3, '草むらが、うごいている。', { cps: 15 }); } },
    { d: 2.1, in(f) { hideAll(f, X); X.k.hid = 0; X.g.x = 0; X.k.an.stop(); }, up(f, t, k) { const q = eo((t - .12) / .22); f.set(X.k, 0, 1.4, lp(PI * .5, PI + .22, q)); f.gr({ exp: .92, sat: 1.1, vig: .62, blur: .25 * (1 - cl(t / .4)) }); if (f.on(.14)) { f.sfx('dodge'); X.k.an.play('roar', 1.5); f.shake(.4); } f.cam(lp(-1.5, -1.25, k), .85, lp(-.75, -.5, k), -.05, .88, 1.35, 40, -.05); }, ov(f) { big(f, .3, '誰だ！', { size: 118, y: 575, b: 2.05 }); } },
    { d: 6.4, in(f) { hideAll(f, X); X.k.hid = 0; }, up(f, t, k) { mood(f); f.set(X.k, -1.05, 1.3, PI - .3); const y = lp(-.4, .56, ss(.5, 1.3, t)) - .2 * ss(3, 3.25, t) + .2 * ss(3.5, 3.9, t); X.g.look(y, .25 * sn(t * 1.1) - .18, blink(t + .9), .05); if (f.on(.45)) rustle(f, .6); X.g.k = lp(X.g.k, t < 1.3 ? .35 : .06, .1); if (f.on(3)) { rustle(f, .5); X.g.k = .5; } if (f.on(1.4) || f.on(2.2)) REC.sfx('heart', .5); f.dolly(ss(0, 1, k), [-.35, 1.05, 3.4, .05, .68, -2.4, 34], [.28, .82, 1, .05, .6, -2.4, 32]); }, ov(f) { f.sub(.7, 2.9, 'だれかが、こちらを見ている。', { cps: 14 }); f.sub(3.1, 6.2, '仲間になりたそうに、こちらをうかがっているようだ。', { cps: 15, size: 32 }); } },
    { d: 3.6, in(f) { hideAll(f, X); X.k.hid = 0; X.k.an.stop(); }, up(f, t, k) { f.gr({ exp: .95, sat: 1.05, vig: .6 }); X.g.look(.56, 0, blink(t)); f.set(X.k, 0, 1.4, PI + .16 + .08 * sn(t * 1.4)); f.dolly(k, [-1.3, .95, -.55, -.02, .84, 1.3, 38], [-1.1, .92, -.25, -.02, .86, 1.3, 36]); }, ov(f) { KI(f, .25, 1.6, '……敵じゃ、なさそうだな。'); KI(f, 1.75, 3.5, 'どんな見た目なんだろう……。'); } },
    // 選ぶ間は、草むらを映したまま待つ
    { d: 1e9, wait: 1, bars: 0, in(f) { hideAll(f, X); f.sb.hidden = true; ask(id => { X.id = id; X.src(id).then(() => { if (f.dead) return; f.sb.hidden = f.lockd; f.S.push(...part2(X)); f.next(); }); }); }, up(f, t) { mood(f); X.g.look(.55 + .02 * sn(t * 2), .3 * sn(t * .8), blink(t)); X.g.k = .05 + .1 * Math.max(0, sn(t * .9)); f.cam(.28 + .1 * sn(t * .3), .82, 1.3, .05, .3, -2.4, 40); } }
  ];
}
const hideAll = (f, X) => { f.al.forEach(u => { u.hid = 1; }); X.k.hid = 1; };
function part2(X) {
  const id = X.id, m = M[id], [ti, , ent, a, b, c, re] = P[id], E = ENT[ent], el = m.el, col = EL[el].c, N = m.name, [c1, c2] = EC[el], h = m.h, R = Math.max(1, h * .95), aura = (f, n = 1) => { for (let i = 0; i < n; i++) { const q = rr(0, 6.28), d = rr(.5, 1.1); f.p(sn(q) * d, .05, Z1 + cs(q) * d, { n: 1, c: c1, c2, ce: el === 'f' ? 13 : el === 't' ? 20 : 15, up: rr(1, 2.4), s: rr(.15, .4), l: .8, r: 0 }); } };
  return [
    { d: 1.7, in(f) { hideAll(f, X); X.g.x = 0; REC.sfx('ok', .5); }, up(f, t, k) { mood(f); X.g.look(lp(.56, -.45, ss(.15, .5, t)), 0, 1); X.g.k = .25 + 1.5 * ss(.3, 1.5, t); if (f.on(.35) || f.on(.75) || f.on(1.05) || f.on(1.3)) { rustle(f, 1.2); X.g.leaves(8, .7 + t * .4); f.shake(.05 + t * .06); } f.dolly(k * k, [.2, .6, .7, 0, .55, -2.8, 40], [.08, .5, -.7, 0, .55, -2.8, 44]); if (t > .9) { const q = f.P(0, .5, -2.7); f.F.sp(...q, .6 + t, col, 0, .25 * ss(.9, 1.6, t)); } } },
    { d: 4.4, in(f) { hideAll(f, X); X.g.eyes.visible = false; X.u = put(f, id, 0, Z0, 0, { side: 0 }); X.u.bx = 0; X.g.k = 1.6; X.g.open = 1; X.g.leaves(46, 1.35); REC.sfx('whoosh', 1); rustle(f, 1.3); f.flash(1, 1, .9, .25); X.u.fs = E.fs || 0; if (E.m) X.u.an.play(E.m, E.d || E.at); f.burst(0, .4, Z0 - .5, .9, el); }, up(f, t, k) { const u = X.u, q = E.up(f, u, t < E.at ? t : 99); f.set(u, q[0], q[2], q[3], Math.max(0, q[1])); X.g.open = 1 - ss(.2, 1.1, t); X.g.k *= Math.exp(-f.dt * 1.6); if (E.n) for (let i = 1; i < E.n; i++) if (f.on(i * E.d)) { u.an.play(E.m, E.d); REC.sfx('land2', .4); f.dust(q[0], q[2], .3, '#8a9a60', 4); } if (f.on(E.at)) { u.fs = 0; REC.sfx('land', .9); f.shake(.35); f.dust(0, Z1, .7, '#9aa870', 12); f.shock(0, Z1, 2.2, el); X.g.leaves(6, .5); } if (f.on(E.at + .25)) { u.an.play('roar', 1.5); f.sfx('el_' + el); REC.bgm('morning', .4); } if (t > E.at + .2 && t < 3.4) aura(f, 2); const p = ss(E.at - .1, E.at + .7, t); f.gr({ exp: lp(.88, 1.04, p), sat: 1.12, vig: .5 }); f.cam(lp(1.7, 1.05, p) - .3 * k, lp(1.15, h * .5, p), lp(2.5, Z1 + R * 2.35, p), lp(q[0] * .6, -.42 * R, p), lp(.75 + q[1] * .5, h * .5, p), lp(q[2] * .6, Z1, p), lp(50, 38, p), lp(.05, .015, p)); }, ov(f, t) { f.card(E.at + .35, ti, N, col, { size: 88, y: 575 }); } },
    { d: 6.5, in(f) { hideAll(f, X); X.u.hid = 0; X.u.fs = 0; X.u.an.play('laugh', 1.2); f.sfx('talk'); }, up(f, t, k) { f.set(X.u, 0, Z1, t < 2.7 ? .1 : -.32 * ss(2.7, 3, t)); f.gr({ exp: 1, sat: 1.08, vig: .5 }); if (f.on(2.75)) f.sfx('talk'); if (t < 2.7) f.dolly(t / 2.7, [.75, h * .66, Z1 + R * 2.45, 0, h * .47, Z1, 40], [.6, h * .64, Z1 + R * 2.25, 0, h * .48, Z1, 39]); else f.dolly((t - 2.7) / 3.8, [-1.1, h * .58, Z1 + R * 2.35, 0, h * .48, Z1, 38, -.02], [-.8, h * .6, Z1 + R * 2.15, 0, h * .49, Z1, 38, .01]); }, ov(f) { talk(f, .15, 2.65, N, a, col); talk(f, 2.8, 6.4, N, b, col, 30); } },
    { d: 4.2, in(f) { hideAll(f, X); X.u.hid = 0; X.u.an.play(m.st.mv, 1.2); f.sfx('el_' + el); }, up(f, t, k) { f.set(X.u, 0, Z1, .02); f.gr({ exp: 1.05, sat: 1.18, vig: .55 }); aura(f, 3); if (f.on(.55)) { f.burst(0, .3, Z1 - 1.9, 1.5, el); f.shock(0, Z1, 3, el); f.shake(.35); X.g.k = .7; X.g.leaves(12, .8); } if (f.on(1.5)) X.u.an.play('roar', 1.6); f.dolly(eo(k), [.1, h * .3, Z1 + R * 2.7, 0, h * .42, Z1, 44], [.04, h * .46, Z1 + R * 2.2, 0, h * .49, Z1, 40]); }, ov(f) { talk(f, .25, 4.1, N, c, col, 38); } },
    { d: 3.2, in(f) { hideAll(f, X); X.k.hid = 0; X.k.an.stop(); f.sfx('talk'); }, up(f, t, k) { f.set(X.k, 0, 2.2, PI + .2); f.gr({ exp: 1, sat: 1.08 }); f.dolly(k, [-1.05, .95, .35, 0, .86, 2.1, 38], [-.92, .92, .55, 0, .88, 2.1, 36]); if (f.on(1.9)) X.k.an.play('laugh', 1); }, ov(f) { KI(f, .15, 3.1, re); } },
    { d: 4, in(f) { hideAll(f, X); X.k.hid = X.u.hid = 0; X.u.an.play('dance', 1.5); X.k.an.play('roar', 1.6); f.sfx('rare'); f.sfx('level'); f.flash(1, .95, .8, .35); }, up(f, t, k) { f.set(X.k, -.72 - h * .1, .2, .22); f.set(X.u, .72 + h * .1, .25, -.22); f.gr({ exp: 1.06, sat: 1.15, vig: .42 }); if (f.on(1.7)) X.u.an.play('laugh', 1.2); if (t < 2.6) for (let i = 0; i < 2; i++) f.p(rr(-2.4, 2.4), rr(1.8, 3), rr(-1, 1), { n: 1, c: Math.random() < .5 ? c1 : '#ffe08a', c2, ce: 15, up: -.7, s: rr(.15, .35), l: 1.6, r: 2 }); if (f.on(.2)) X.g.leaves(20, 1); f.dolly(eo(k), [.15, .85, 5.4, 0, .5, 0, 38], [0, .8, 4.6, 0, .48, 0, 37]); }, ov(f) { big(f, .25, N, { size: 74, y: 545, c: '#fff', glow: col, b: 3.95 }); big(f, .6, 'が、仲間になった！', { size: 40, y: 612, c: '#ffe9a8', glow: '#ff8a1e', b: 3.95 }); f.black(ss(3.7, 4, f.t)); } }
  ];
}
// ---- 3匹から選ぶ ----
const CSS = `#palC{position:absolute;inset:0;z-index:8;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(6px,2.2vmin,16px);padding:10px calc(14px + var(--sr)) 10px calc(14px + var(--sl));background:radial-gradient(ellipse at 50% 45%,rgba(8,14,8,.35),rgba(8,10,6,.86));animation:palF .5s}#palC h2{margin:0;font:400 24px "Dela Gothic One";color:#fff4dc;text-shadow:0 2px 10px #000}#palC .pl{display:flex;gap:14px;justify-content:center;width:100%;max-width:820px}
#palC .pc{flex:1 1 0;min-width:0;max-width:250px;display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 8px 10px;border-radius:16px;border:2px solid color-mix(in srgb,var(--c) 55%,#3a3024);background:radial-gradient(circle at 50% 34%,color-mix(in srgb,var(--c) 42%,#20261a),#14160f 78%);color:#f3e8d0;animation:palU .5s backwards;transition:transform .18s,box-shadow .18s,filter .18s}#palC .pc:nth-child(2){animation-delay:.12s}#palC .pc:nth-child(3){animation-delay:.24s}
#palC .pc .th{width:min(150px,36vh);width:min(150px,calc(var(--ph,440px)*.36));filter:drop-shadow(0 6px 8px rgba(0,0,0,.6))}#palC .pc b{font:700 14px/1.4 "Zen Kaku Gothic New";min-height:2.8em;display:grid;place-items:center;text-align:center}#palC .pc small{font-size:12px;opacity:.92;padding:1px 10px;border-radius:9px;background:rgba(0,0,0,.4)}#palC .pc.on{transform:translateY(-6px) scale(1.04);border-color:#ffe08a;box-shadow:0 0 26px color-mix(in srgb,var(--c) 80%,#fff)}#palC.pk .pc:not(.on){filter:brightness(.6) saturate(.7)}#palC .ok{min-width:260px;font-size:18px}#palC .ok:disabled{opacity:.45}@keyframes palF{from{opacity:0}}@keyframes palU{from{opacity:0;transform:translateY(40px)}}`;
function choose(ids, cb) {
  if (!document.getElementById('palS')) { const s = document.createElement('style'); s.id = 'palS'; s.textContent = CSS; document.head.append(s); } const app = document.getElementById('app'), e = document.createElement('div'); let cur = null; e.id = 'palC'; e.style.setProperty('--ph', app.clientHeight + 'px'); e.innerHTML = `<h2>どんな見た目なんだろう……</h2><div class="pl">${ids.map(i => `<button class="pc" data-i="${i}" style="--c:${EL[M[i].el].c}">${th(i)}<b><span>${P[i][1]}</span></b><small>${EL[M[i].el].n}属性　${ROLE[M[i].role].n}</small></button>`).join('')}</div><button class="go ok" disabled>気になる子をえらぶ</button>`; app.append(e); const ok = e.querySelector('.ok');
  e.addEventListener('click', v => { const b = v.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.i) { cur = +b.dataset.i; sfx('tap'); for (const x of e.querySelectorAll('.pc')) x.classList.toggle('on', x === b); e.classList.add('pk'); ok.disabled = false; ok.textContent = 'きっと、この子だ！'; return; } sfx('ok'); e.remove(); cb(cur); }); return e;
}
// 選んだ子を仲間に加える。先に進んだデータでは、いまの隊に合わせた強さで来る
function join(B, id) { const d = S.d, L = d.team.map(i => d.box.find(u => u.u === i)).filter(Boolean), av = L.length ? L.reduce((a, u) => a + u.lv, 0) / L.length : 1; if (!d.box.some(u => u.id === id)) addMon(id, { lv: Math.max(1, B.q.lv, Math.floor(av) - 2), story: 1 }); d.flags.pal = id; d.known[id] = 1; delete d.flags.palC; B.pal = id; save(); }
export function palScene(B, done) {
  if (B.auto || B.net || B.hk.opt.skip || !palWant(B.q)) { done(); return; } const ids = palIds(); save(); let ui = null;
  B.ensure([1, ...ids]).then(() => { if (B.over || B.film) return done(); const X = { src: () => Promise.resolve(), ask: cb => { ui = choose(ids, id => { ui = null; join(B, id); cb(id); }); } }; const fin = () => { ui?.remove(); X.g?.dispose(); REC.close(1.2); done(); };
    const f = playScene(B, 'pal', fin, () => part1(X)); if (!f) return; const step = f.step, skip = f.skip; f.step = function (dt) { step.call(this, dt); if (!this.dead) X.g?.up(dt, this.T); };
    // とばしても、選ぶ所では必ず止まる
    f.skip = function () { const w = this.S.findIndex(s => s.wait); if (this.i < w) { this.S[this.i]?.out?.(this); this.i = w - 1; this.next(); } else if (this.i > w) skip.call(this); }; }).catch(e => { console.error(e); ui?.remove(); done(); });
}


