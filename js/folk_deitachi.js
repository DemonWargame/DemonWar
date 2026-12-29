// デイタチ: ミラスの友達。毎朝7時に起きる、早起きのイタチ。朝日のマフラー、日めくりカード、ごほうびのハンコ
import { S, K, PI, lp, cl, ss, spl, mixc, sub, add, nz, crs, ell, uni, mir, hit, arm, lock, orb, orbTex, ribbonBow, tex, cv } from './folkkit.js';
const C = { fur: '#e2913e', furD: '#a85a22', furL: '#fff3dc', tip: '#4a2614', red: '#e0452f', redD: '#8e2318', gold: '#f4c352' };
const H = [0, 74, 0];
const skull = uni([[ell([0, 75, -1], [14.6, 13, 13.4]), 0], [mir(ell, [7, 69.4, 4.4], [6.6, 5.8, 6.6]), 5], [ell([0, 69, 11], [5.4, 4.1, 6]), 4], [mir(ell, [6.6, 75.6, 13.2], [3.8, 4.4, 3]), 2.4, -1]]);
const on = (x, y, z, off = 0) => hit(skull, H, nz([x - H[0], y - H[1], z - H[2]]), 50, off);
const EX = () => globalThis.EX || {};
const ARM = { L: { s: [8.2, 53, 0], e: [15.5, 44, 3], w: [12.5, 45.5, 13], d: [-.35, .35, .85], n: [-.5, .75, .1], c: [.5, .9, .9, .9, .9], sp: .06 }, R: { s: [-8.2, 53, 0], e: [-17.5, 48, 2], w: [-20.5, 60, 9], d: [-.1, .95, .3], n: [.3, .2, .95], c: [.6, 1.1, 1.1, 1.1, 1.1], sp: .06 } };
const bones = { body: [[0, 28, 0]], head: [[0, 62, 0], 'body'], earL: [[11.5, 84, -3], 'head'], earR: [[-11.5, 84, -3], 'head'], tail1: [[0, 16, -9], 'body'], tail2: [[-7, 20, -27], 'tail1'], legL: [[5.4, 15, 0], 'body'], legR: [[-5.4, 15, 0], 'body'] };
for (const s of ['L', 'R']) { const A = ARM[s]; bones['arm' + s] = [A.s, 'body']; bones['fore' + s] = [A.e, 'arm' + s]; bones['hand' + s] = [A.w, 'fore' + s]; }
function head(k) {
  const col = (u, v, p) => { const [x, y, z] = p, ax = Math.abs(x); let c = mixc(C.fur, C.furD, .45 * ss(0, -13, z) + .22 * ss(80, 88, y)); const mz = ss(.35, -.35, Math.hypot(ax / 9.6, (y - 68) / 5.6, (z - 11) / 13) - 1) * ss(-3, 4, z), th = ss(67, 63, y) * ss(-7, 1, z), br = ss(1.2, .2, Math.hypot((ax - 5.6) / 2.2, (y - 82.6) / 1.4)) * ss(3, 6, z); c = mixc(c, C.furL, cl(Math.max(mz, th, br))); return mixc(c, '#ff9a7a', .55 * ss(1, .2, Math.hypot((ax - 10) / 3, (y - 70.6) / 2.2)) * ss(3, 7, z)); };
  k.fur('star', { nu: 78, nv: 58, bone: 'head', warp: .25, sf: skull, col, len: p => { const [x, y, z] = p, ax = Math.abs(x); if (z > 5 && Math.hypot((ax - 6.6) / 4.4, (y - 75.6) / 5) < 1) return .05; return lp(1.5, .45, ss(9, 5, Math.hypot(x, y - 69, z - 14))); } }, H, skull);
  for (const q of [-1, 1]) {
    if (EX().joy) { const P = []; for (let i = 0; i < 9; i++) { const t = i / 8 * 2 - 1; P.push(on(q * 6.6 + t * 4.1, 74.2 + 3.4 * (1 - t * t), 12.5, .9)); } k.tube('line', P, t => [.75 * S(PI * lp(.12, .88, t)) + .1, .5], { n: 24, ns: 7, bone: 'head', col: '#3a1c10' }); }
    else { orb(k, [q * 6.7, 75.6, 9.0], [4.2, 4.9, 3.3], [q * .26, .02, 1]);
      if (EX().sad) k.tube('line', [on(q * 2.8, 80.0, 12, 1), on(q * 6.4, 82.2, 11, 1.2), on(q * 10, 82.0, 9, 1)], t => [.7 * S(PI * lp(.1, .9, t)) + .08, .45], { n: 14, ns: 7, bone: 'head', col: '#5a2c14' }); }
    for (let i = 0; i < 2; i++) { const p = on(q * 4.6, 68.6 - i * 1.5, 14, 0); k.tube('line', [p, add(p, [q * 5.4, .7 - i, -.6]), add(p, [q * 10, .2 - i * 2, -3])], t => [lp(.13, .03, t), lp(.13, .03, t)], { n: 10, ns: 5, bone: 'head', col: '#fff8ea' }); }
    // まるい小さな耳
    const b = 'ear' + (q > 0 ? 'L' : 'R'), c = [q * 12.2, 86, -3], f = uni([[ell(c, [5.2, 5.4, 2.7]), 0]]); k.fur('star', { nu: 24, nv: 20, bone: b, R: 14, col: (u, v, p) => mixc(C.fur, C.furD, ss(84, 91, p[1])), len: p => p[2] > c[2] + 1.2 ? .15 : 1.1 }, c, f); k.ball('line', add(c, [q * .2, -.3, 1.55]), [3.1, 3.3, 1.6], { bone: b, col: '#f3b49c', nu: 18, nv: 12 }); }
  k.star('gloss', [0, 71.4, 16.6], uni([[ell([0, 71.6, 16.9], [2.3, 1.45, 1.6]), 0], [ell([0, 70.6, 16.9], [1.1, 1.2, 1.3]), 1.4]]), { nu: 22, nv: 16, R: 8, bone: 'head', col: '#2a1512' });
  const mp = (x, y, e = .28) => on(x, y, 15.4 - Math.abs(x) * .5, e);
  k.tube('line', [mp(0, 69.6), mp(0, 68.9), mp(0, 68.2)], .2, { n: 8, ns: 6, bone: 'head', col: '#4a2214' });
  if (EX().joy) { k.sheet('mouth', 14, 8, (u, v) => { const x = (u * 2 - 1), w = 3.0 * Math.sqrt(Math.max(.02, 1 - v * v * .96)); return mp(x * w, 67.9 - v * 3.2, .34); }, { flip: 1, bone: 'head', col: (u, v) => mixc('#8a2a24', '#f08a7a', ss(.45, .8, v)) }); }
  for (const q of [-1, 1]) k.tube('line', EX().sad ? [mp(0, 67.2), mp(q * 1.6, 67.0), mp(q * 3.2, 65.9)] : [mp(0, 68.2), mp(q * 1.3, 67.4), mp(q * 2.7, 67.6), mp(q * 3.9, 68.6)], t => [lp(.25, .14, t), .22], { n: 14, ns: 6, bone: 'head', col: '#4a2214' });
  // 寝ぐせ: 朝日のように三つはねる
  for (let i = -1; i < 2; i++) lock(k, [[i * 1.6, 86.6, 1], [i * 3, 91, 1.6], [i * 5.6, 94.4 - Math.abs(i) * 1.4, .6]], 1.5, { c0: C.fur, c1: C.furD, tip: '#ffbf6a', n: 14, ns: 9, sw: .3, pw: 1.5, th: .8 });
}
// 細長い体。前は胸からおなかまで白い
function body(k) {
  const P = [[0, 66, -.5], [0, 60, -.6], [0, 52, -.3], [0, 42, .3], [0, 31, .8], [0, 21, .4], [0, 13, 0], [0, 9.4, 0]], R = [7.6, 8.4, 9.4, 9.6, 10.4, 11.4, 9.2, 1];
  k.fur('tube', { flip: 1, n: 58, ns: 38, up: [0, 0, 1], bone: p => { const t = ss(56, 64, p[1]); return { body: 1 - t, head: t }; }, col: (u, v, p) => mixc(mixc(C.fur, C.furD, .5 * ss(2, -9, p[2])), C.furL, ss(-.5, 2.2, p[2] - Math.abs(p[0]) * .42 - 3.2) * ss(9, 14, p[1])), len: 1.35 }, P, t => { const r = spl(R.map(x => [x]), t)[0]; return [r, r * .93]; });
}
function tail(k) {
  const P = [[0, 16, -7], [-1.5, 12, -15], [-5, 14, -24], [-10, 25, -30], [-15, 40, -30], [-18, 53, -26], [-18, 63, -23]], R = [[3.4], [4.4], [5.4], [6.4], [6.8], [5.6], [.8]];
  k.fur('tube', { flip: 1, n: 50, ns: 26, up: [0, .4, -1], bone: p => { const t = ss(14, 30, p[1]) * ss(-18, -26, p[2]); return p[2] > -11 ? { body: ss(-11, -6, p[2]) * .7, tail1: 1 } : { tail1: 1 - t, tail2: t }; }, col: (u, v) => mixc(mixc(C.fur, C.furD, .35 * (.5 + .5 * S(u * PI * 2))), C.tip, ss(.7, .8, v)), len: p => lp(1.4, 3, ss(12, 30, p[1])) }, P, t => { const q = spl(R, t)[0] * (t > .97 ? Math.sqrt(Math.max(0, 1 - ((t - .97) / .03) ** 2)) : 1) + .02; return [q, q * .9]; });
}
function limbs(k) {
  for (const [s, q] of [['L', 1], ['R', -1]]) { const A = ARM[s], a = 'arm' + s, f = 'fore' + s, h = 'hand' + s, Q = [[A.s[0] * .7, A.s[1] + 1, A.s[2]], A.s, spl([A.s, A.e], .5), A.e, spl([A.e, A.w], .5), A.w];
    k.fur('tube', { flip: 1, n: 30, ns: 20, bone: (p, u, v) => { const x = ss(.5, .68, v); return { body: 1 - ss(.02, .24, v), [a]: ss(.02, .24, v) * (1 - x), [f]: x }; }, col: (u, v) => mixc(mixc(C.fur, C.furD, .3 * ss(.6, .1, v)), C.tip, ss(.86, .99, v) * .85), len: .9 }, Q, t => { const r = lp(4.3, 3.3, t); return [r, r]; });
    arm(k, q, A, { g: 1, hs: .78, col: '#5a301a', mat: 'plain', hm: 'plain', fat: 1.55, four: 1, skin: 0, len: .72 });
    const b = { bone: 'leg' + s }, x = q * 5.6; k.fur('tube', { flip: 1, n: 14, ns: 22, bone: p => { const t = ss(17, 11, p[1]); return { body: 1 - t, ['leg' + s]: t }; }, col: (u, v) => mixc(C.fur, C.tip, ss(.62, .9, v) * .85), len: 1 }, [[q * 4.6, 19, 0], [x, 12, .3], [x, 6, .4], [x, 2.6, .8]], t => { const r = lp(6, 4, t); return [r, r]; }); k.star('plain', [x, 2.6, 3], uni([[ell([x, 2.5, 3.6], [4.2, 2.7, 6.6]), 0], [ell([x, 1.2, 3.4], [4.3, 1.3, 6.4]), 1]]), { ...b, nu: 26, nv: 24, R: 16, col: '#5a301a' }); }
}
// 朝日の赤いマフラーと、ななめがけの集印かばん
function wear(k) {
  const ring = (y, r, w, n, t = 0) => k.tube('plain', Array.from({ length: 41 }, (_, i) => { const a = i / 40 * PI * 2 + PI; return [S(a) * r, y + 1.0 * K(a + t) + .5 * S(a * 2), K(a) * r * .95 - .2]; }), () => [w, w * .72], { n: 80, ns: 14, up: [0, 1, 0], bone: p => ({ body: .7, head: .3 }), col: (u, v) => mixc(C.red, C.redD, .5 * (.5 + .5 * S(v * n + u * 9))), uv: (u, v) => [u * 2, v * 12] });
  ring(61, 9.3, 3.3, 30); ring(57.6, 9.6, 3, 24, 2);
  const tl = [[-4.4, 57.5, 9.4], [-4.8, 50, 11.8], [-4.2, 42, 12.6], [-5, 35.4, 12.9]]; k.sheet('plain', 8, 26, (u, v) => { const p = spl(tl, v), x = (u * 2 - 1) * lp(2.4, 4, v); return [p[0] + x * .96, p[1] - Math.abs(u * 2 - 1) * .3, p[2] - x * x * .04 + .4 * S(u * 9)]; }, { flip: 1, bone: 'body', sw: (u, v) => [v * v * 1.6, 1], uv: (u, v) => [u * 1.4, v * 4], col: (u, v) => v > .8 ? '#fff0cf' : mixc(C.red, C.redD, .25 * (1 + S(u * 14)) / 2) });
  { const c = [-4.4, 45, 13.2]; k.ball('gold', c, [1.7, 1.7, .7], { bone: 'body', col: C.gold, nu: 18, nv: 10 }); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; k.ball('gold', add(c, [S(a) * 2.7, K(a) * 2.7, -.1]), [.5, .5, .4], { bone: 'body', col: C.gold, nu: 8, nv: 6 }); } }
  // かばん
  const st = Array.from({ length: 33 }, (_, i) => { const a = i / 32 * PI * 2, y = lp(28, 55, .5 + .5 * S(a - .1)), r = lp(11.6, 10, (y - 28) / 27); return [S(a) * r * (S(a) > 0 ? 1 : 1.04), y, K(a) * r * .96 + .2]; }); k.tube('leather', st, () => [1.15, .35], { n: 80, ns: 8, up: p => [p[0], 0, p[2]], bone: 'body', col: '#7a4526', uv: (u, v) => [u, v * 14] });
  const c = [-12.6, 27, 4.4], n = nz([-1, 0, .42]), X = nz(crs([0, 1, 0], n)), B = { X, Y: [0, 1, 0], Z: n, bone: 'body' }; k.box('leather', c, [5.4, 4.8, 2.3], 1.3, { ...B, col: '#8a5230', uv: (u, v) => [u, v] }); k.box('leather', add(add(c, n, .7), [0, 1.9, 0]), [5.7, 3.2, 2.2], 1.1, { ...B, col: '#a86a3a', uv: (u, v) => [u, v] }); k.ball('gold', add(add(c, n, 3), [0, -.8, 0]), [1, 1, .6], { ...B, col: C.gold, nu: 12, nv: 8 });
}
// 左手に日めくりカード、右手に大きなハンコ
function things(k) {
  { const b = 'handL', c = [8.4, 49.5, 18.2], Z = nz([-.22, .28, 1]), X = nz(crs([0, 1, 0], Z)), Y = crs(Z, X), P = { X, Y, Z, bone: b }, at = (x, y, z) => add(add(add(c, X, x), Y, y), Z, z); k.box('wood', c, [6.2, 7.4, .5], .4, { ...P, col: '#c08a54', uv: (u, v) => [u * .7, v * .7] }); k.sheet('note', 4, 8, (u, v) => at(lp(-5.3, 5.3, u), lp(6.3, -6.6, v), .62 + .7 * Math.pow(v, 6) * u), { flip: 1, bone: b, uv: (u, v) => [u, 1 - v] }); for (const x of [-2.6, 2.6]) k.ring('gold', at(x, 6.9, .4), 1, .22, { X: Y, Z, bone: b, col: C.gold, seg: 16 }); }
  { const b = 'handR', A = ARM.R, c = add(A.w, [.6, 4.6, 2.4]), Y = nz([.12, 1, .16]), X = nz(crs(Y, [0, 0, 1])); k.lathe('wood', [[0, -5.5], [1.5, -5.3], [1.7, -2], [1.6, 3], [2.4, 5.4], [3.6, 6.4]], { c, X, Y, nu: 24, bone: b, col: '#a8683a', uv: (u, v) => [u, v * 2] }); k.lathe('gloss', [[3.7, 6.2], [4.6, 6.6], [4.7, 8.2], [4.4, 8.9], [2, 9], [0, 9]], { c, X, Y, nu: 30, bone: b, col: C.red }); }
}
const note = () => tex(cv(420, 512, c => { c.fillStyle = '#fffdf4'; c.fillRect(0, 0, 420, 512); c.fillStyle = C.red; c.fillRect(0, 0, 420, 128); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '400 74px "Dela Gothic One","Noto Sans CJK JP",sans-serif'; c.fillText('きょう', 210, 92); for (let i = 0; i < 3; i++) { const y = 206 + i * 104; c.strokeStyle = '#5a3a24'; c.lineWidth = 9; c.strokeRect(44, y - 34, 62, 62); c.strokeStyle = '#cbbba0'; c.lineWidth = 14; c.beginPath(); c.moveTo(140, y); c.lineTo(370 - i * 36, y); c.stroke(); if (i < 2) { c.strokeStyle = C.red; c.lineWidth = 13; c.beginPath(); c.arc(75, y - 3, 33, 0, 7); c.stroke(); } } }));
export const deitachi = { C, bones, amp: [.35, .3], kind: 'biped', mats: () => ({ orb: ['eye', { map: orbTex(['#1c0d08', '#4a2412', '#9a5a26', '#e8a850'], { r: 214, p: .56, white: '#fff6ea' }), roughness: .08, lid: .44, lidc: '#c0742c', off: .4 }], note: ['cloth', { map: note(), roughness: .85 }] }), build(k) { head(k); body(k); tail(k); limbs(k); wear(k); things(k); } };
