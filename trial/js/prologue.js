// 物語のいちばん最初。人間の目で始まり、キツネとして目を覚ますまで(「序盤デモ 人だったころ」を本編に組みこんだもの)。
// 描画と画面の大きさは main.js のものを借り、音だけは paudio.js(録音の曲と効果音)を使う。
import * as T from 'three';
import { buildWorld, tex, TH } from './world.js';
import { loadModel, Model, pack } from './models.js';
import { Anim, MV } from './anim.js';
import { FX } from './fx.js';
import { wake, sfx as play1, bgm, amb, layer, preload, close } from './paudio.js';
import { opt } from './save.js';

let g, cam, W = 960, H = 440;
const $ = q => document.querySelector(q.replace('#', '#pl-'));
const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lp = (a, b, k) => a + (b - a) * k, ss = x => { x = cl(x); return x * x * (3 - 2 * x); }, eo = x => 1 - (1 - cl(x)) ** 3, rr = (a, b) => a + Math.random() * (b - a);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches ? .25 : 1;

// 本編の序章「尾に火がついた日」と同じ地形(種と部屋数が同じ)を、夕暮れ・昼・焼けたあとの3通りで見せる
const MAP = { seed: 11, n: 5, relief: .7 };
TH.dusk = { ...TH.forest, sky: ['#2a2f58', '#d07a5a', '#2c3424'], sun: ['#ff9a62', 2.1, [.7, .38, -.5]], amb: .55, fog: ['#6b5560', 12, 62], x: undefined, fx: undefined, dark: 1, grade: { sat: 1, tint: '#ffeee2' } };
TH.noon = { ...TH.forest, x: undefined };
// 本編にない姿勢だけ足す: 寝ている、起き上がる、のびをする
MV.nap = '.4 fx-1.25 gx1.25 py-.24 hx.55 hz.2 ty.9;1 fx-1.35 gx1.35 py-.26 hx.62 hz.25 ty1.1';
MV.fallen = '.1 sz1.45 py-.31 hx.2 fx-.3 gx.3;1 sz1.45 py-.31 hx.2 fx-.3 gx.3';
MV.rise = '0.01 fx-1.35 gx1.35 py-.26 hx.62 hz.25 ty1.1;.35 fx-1 gx1.2 py-.22 hx.1;.6 fx.1 gx.7 py-.08 bx-.25 hx-.3;.8 hx-.2 hz.2;1';
MV.stretch = '.35 fx-.9 bx.32 py-.1 hx-.6 tx-.8;.7 fx-.95 bx.34 py-.11 hx-.7 tx-.9 j.8;1';
MV.sniff = '.2 hx-.35;.35 hx-.2;.5 hx-.4;.65 hx-.22;.8 hx-.42;1';

// ---- 時間。台本はこの時計だけで進む(止めたり早送りしたりできる) ----
let now = 0, run = 0, fast = false, again = false, quit = false, /* 最後まで見たことがある人だけ、とばせる */ jobs = [];
const sfx = (n, g) => { if (!fast) play1(n, g); }; // 早送り中は効果音を鳴らさない
class Stop extends Error { }
const job = (d, f) => new Promise((ok, no) => jobs.push({ t: 0, d, f, ok, no, run }));
const wait = d => job(d, null), tween = (d, f) => job(d, f), until = (c, hard) => new Promise((ok, no) => jobs.push({ c, hard, ok, no, run }));
function clock(dt) { now += dt; for (const j of jobs.splice(0)) { if (quit || j.run !== run) { j.no(new Stop()); continue; } if (j.c) { if (j.c(dt) || fast && !j.hard) j.ok(); else jobs.push(j); continue; } j.t += fast ? 1e3 : dt; const k = cl(j.t / j.d); j.f?.(k, dt); if (k >= 1) j.ok(); else jobs.push(j); } }

// ---- 舞台 ----
let scene = new T.Scene(), world = null, fx = null, fxT, units = [], arms = null, light = null;
const eye = { x: 0, z: 0, yaw: 0, pitch: 0, roll: 0, h: 1.5, bob: 0, walk: 0, shake: 0, fov: 58 }; // 人間の目
let shot = null; // 目でないカメラ(狐になってからの引きの絵)
let everyFrame = null;
async function stage(theme) {
  for (const u of units) u.m.dispose(); units = []; world?.dispose(); fx?.dispose(); scene = new T.Scene(); arms = null; everyFrame = null;
  world = await buildWorld(g, theme, MAP.seed, { n: MAP.n, relief: MAP.relief, q: opt.q }); world.apply(scene); scene.add(cam); while (cam.children.length) cam.remove(cam.children[0]);
  fx = new FX(scene, fxT, opt.q); fx.h = (x, z) => world.L.h(x, z);
}
async function unit(id, h, x, z, yaw) { const m = new Model(await loadModel(id), { h, shells: 8 }); m.setShells(8); const u = { m, an: new Anim(m, 'quad', {}), x, z, yaw, y: 0, speed: 0 }; scene.add(m.root); units.push(u); return u; }
const gy = (x, z) => world.L.h(x, z);

// 人間の両手: 右に剣、左にたいまつ。剣は本編の「城の騎士」と同じもの
async function makeArms() {
  const w = (await (makeArms.p ||= pack('wep'))).scene, a = new T.Group(), std = (c, o) => new T.MeshStandardMaterial({ color: c, roughness: .8, ...o });
  const hand = s => { const h = new T.Group(), sl = new T.Mesh(new T.CylinderGeometry(.068, .052, .36, 12), std('#4a3a5c')), cu = new T.Mesh(new T.CylinderGeometry(.062, .058, .09, 10), std('#8a6a3c')), gl = new T.Mesh(new T.SphereGeometry(.062, 14, 10), std('#5c3b26')), th = new T.Mesh(new T.CapsuleGeometry(.02, .05, 4, 8), std('#5c3b26')); sl.rotation.x = cu.rotation.x = 1.99; sl.position.set(0, -.115, .255); cu.position.set(0, -.037, .082); gl.scale.set(1, 1.05, .95); th.position.set(-s * .05, .03, -.02); th.rotation.z = s * .5; h.add(sl, cu, gl, th); return h; };
  const sw = w.getObjectByName('sword-1handed').clone(); sw.position.set(0, 0, 0); sw.rotation.set(0, 0, 0); sw.traverse(m => { if (m.isMesh) { m.material = new T.MeshStandardMaterial({ map: m.material.map, color: m.material.color, roughness: .45, metalness: .25 }); m.frustumCulled = false; } });
  const b = new T.Box3().setFromObject(sw), k = .74 / (b.max.y - b.min.y); sw.scale.multiplyScalar(k);
  const R = hand(1), L = hand(-1); const pv = new T.Group(); pv.add(sw); R.add(pv); const st = new T.Mesh(new T.CylinderGeometry(.018, .026, .5, 8), std('#5a3c22')), wr = new T.Mesh(new T.CylinderGeometry(.04, .028, .11, 10), std('#2a1c14')); st.position.y = .1; wr.position.y = .37; L.add(st, wr);
  const tip = new T.Object3D(); tip.position.y = .44; L.add(tip); light = new T.PointLight('#ff9a4a', 5, 13, 1.6); light.position.set(-.3, .15, -.7); a.add(R, L, light); cam.add(a);
  arms = { a, R, L, pv, tip, sw, r: { x: .37, y: -.27, z: -.66, rx: -.5, ry: .5, rz: .22 }, l: { x: -.36, y: -.27, z: -.62, rx: -.15, ry: 0, rz: .16 }, lit: 1 };
}
// 地面に落ちている剣
async function dropped(x, z) { const w = (await (makeArms.p ||= pack('wep'))).scene.getObjectByName('sword-1handed').clone(); const b = new T.Box3().setFromObject(w); w.scale.multiplyScalar(1 / (b.max.y - b.min.y)); w.rotation.set(1.45, 0, .6, 'YXZ'); w.position.set(x, gy(x, z) + .12, z); w.traverse(m => { if (m.isMesh) { m.material = new T.MeshStandardMaterial({ map: m.material.map, color: m.material.color, roughness: .5 }); m.castShadow = true; } }); scene.add(w); }

const tv = new T.Vector3(), focus = new T.Vector3();
export function tick(dt, w, h) {
  W = w; H = h; if (!cam) return; clock(dt); if (!world) return; everyFrame?.(dt);
  if (shot) shot(dt); else {
    if (eye.walk) eye.bob += dt * eye.walk * 7; const b = Math.sin(eye.bob) * .028 * calm, q = Math.sin(eye.bob * .5) * .02 * calm, s = eye.shake * calm;
    cam.position.set(eye.x + rr(-s, s) * .1, gy(eye.x, eye.z) + eye.h + b + Math.sin(now * 1.6) * .008 + rr(-s, s) * .1, eye.z); cam.rotation.set(eye.pitch, eye.yaw, eye.roll + q * .4, 'YXZ'); setFov(eye.fov); eye.shake *= Math.exp(-dt * 4);
    if (arms) { const { r, l } = arms, sy = b * .8 + Math.sin(now * 1.6) * .006; arms.R.position.set(r.x + q * .5, r.y + sy, r.z); arms.R.rotation.set(r.rx * .3, r.ry * .3, r.rz * .4); arms.pv.rotation.set(r.rx * .7, r.ry * .7, r.rz * .6); arms.L.position.set(l.x + q * .5, l.y - sy, l.z); arms.L.rotation.set(l.rx, l.ry, l.rz); light.intensity = arms.lit * (5 + Math.sin(now * 13) * .5 + Math.sin(now * 31) * .3); }
  }
  cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
  if (arms?.lit > .05 && !shot) { arms.tip.getWorldPosition(tv); fx.sp(tv.x, tv.y + .05, tv.z, .3, '#ff9a3a', 13, .95 * arms.lit, Math.sin(now * 9) * .12); fx.sp(tv.x, tv.y + .02, tv.z, .5, '#ff7a2a', 0, .3 * arms.lit); if (Math.random() < dt * 9) fx.p(tv.x, tv.y, tv.z, { c: '#ffc060', ce: 0, up: .7, v: .15, s: .02, l: .8 }); }
  for (const u of units) { u.m.root.position.set(u.x, gy(u.x, u.z) + u.y, u.z); u.m.root.rotation.y = u.yaw; u.m.root.visible = !u.hide; u.an.update(dt, { speed: u.speed, top: 5 }); }
  focus.set(cam.position.x, gy(cam.position.x, cam.position.z), cam.position.z); if (shot && units[0]) focus.set(units[0].x, gy(units[0].x, units[0].z), units[0].z);
  world.update(dt, focus, cam, 0); fx.update(dt, cam); g.render(scene);
}
const setFov = f => { f = W / H < 1.6 ? f * 1.1 : f; if (Math.abs(cam.fov - f) > .01) { cam.fov = f; cam.updateProjectionMatrix(); } };
// 引きのカメラ。at=見る所、from=置く所
const look = (from, at, fov = 42, roll = 0) => { cam.position.set(...from); cam.position.y = Math.max(cam.position.y, gy(from[0], from[2]) + .22); cam.up.set(0, 1, 0); cam.lookAt(...at); if (roll) cam.rotateZ(roll); setFov(fov); };

// ---- 画面の幕、まぶた、字 ----
const black = a => { $('#black').style.opacity = a; };
const fade = (a, d = 1) => { const b = +$('#black').style.opacity || 0; return tween(d, k => black(lp(b, a, ss(k)))); };
const lids = o => { const p = o * 130; $('#lidT').style.transform = `translateY(${-p}%)`; $('#lidB').style.transform = `translateY(${p}%)`; };
const bars = on => $('#bars').classList.toggle('on', on);
async function card(s, hold = 1.6, cls = '', cps = 14) { const e = $('#card'); e.className = cls; e.style.opacity = 1; const L = [...s]; let n = 0; await tween(L.length / cps, k => { const m = Math.ceil(k * L.length); if (m !== n) { n = m; e.textContent = L.slice(0, n).join(''); } }); await wait(hold); await tween(.5, k => e.style.opacity = 1 - k); e.textContent = ''; }

// ---- 会話の窓。タップで進む ----
let tapped = false;
async function say(who, s, up = 0) {
  const e = $('#msg'), p = e.querySelector('p'); e.hidden = false; e.className = up ? 'up' : ''; $('#who').textContent = who; const L = [...s]; let t = 0, n = 0; tapped = false; p.textContent = '';
  await until(dt => { t += dt; const m = tapped ? L.length : Math.min(L.length, Math.floor(t * 30)); if (m !== n) { n = m; p.textContent = L.slice(0, n).join(''); } return n >= L.length; });
  p.textContent = s; e.classList.add('ok'); tapped = false; t = 0; await until(dt => { t += dt; return tapped; }); if (tapped) sfx('tap'); e.hidden = true;
}
const quiet = () => { $('#msg').hidden = true; };
const key = e => { if ((e.key === 'Enter' || e.key === ' ') && !$('#msg').hidden && e.target.tagName !== 'BUTTON') { e.preventDefault(); tapped = true; } };

// ---- 選択 ----
async function choose(list) {
  fast = false; $('#skip').hidden = true; const c = $('#cmd'), b = $('#bat'); b.hidden = false; c.className = ''; let got = null;
  c.replaceChildren(...list.map(o => { const e = document.createElement('button'); e.className = o.cls || ''; e.textContent = o.n; if (o.s) { const m = document.createElement('small'); m.textContent = o.s; e.append(m); } e.addEventListener('click', () => { got ??= o.k; }); return e; }));
  await until(() => got, 1); sfx('ok'); c.className = 'off'; await wait(.18); b.hidden = true; return got;
}

// ================= 台本 =================
let foe = null, path = null, plen = 0;
const face = (x, z) => Math.atan2(-(x - eye.x), -(z - eye.z)); // 目を向ける角度
const near = (a, b) => { let d = a - b; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; return b + d; };
async function turn(yaw, pitch, d) { const y = eye.yaw, p = eye.pitch, Y = near(yaw, y); await tween(d, k => { k = ss(k); eye.yaw = lp(y, Y, k); eye.pitch = lp(p, pitch, k); }); }
const toFoe = (d = .4, up = .75) => turn(face(foe.x, foe.z), Math.atan2(gy(foe.x, foe.z) + up - gy(eye.x, eye.z) - eye.h, Math.hypot(foe.x - eye.x, foe.z - eye.z)), d);
async function walk(a, b, d, sp = 1) { eye.walk = sp; let st = Math.floor(eye.bob / Math.PI); await tween(d, k => { const p = path.getPointAt(cl(lp(a, b, k))), q = path.getPointAt(cl(lp(a, b, k) + .09)); if (k < 1) { eye.x = p.x; eye.z = p.z; } if (b < .97) eye.yaw += (near(face(q.x, q.z), eye.yaw) - eye.yaw) * .06; const s = Math.floor(eye.bob / Math.PI); if (s !== st && !fast) { st = s; sfx('foot', .9); } }); eye.walk = 0; }

async function opening(ready) {
  bgm(null); amb(null); preload('dusk', 'night', 'battle', 'sorrow'); black(1); lids(1); shot = null; await stage('dusk'); await makeArms(); amb('night', 3); bgm('dusk'); ready?.();
  foe = await unit(10, 2.1, 0, 0, 0); foe.hide = true;
  // 本編の最初の広場(原点)へ、となりの広場から小道を歩いてくる
  const P = world.L.links[0].P.map(p => new T.Vector3(p[0], 0, p[1])).reverse(); const e = P.at(-1).clone(), d = P.at(-2).clone().sub(e).normalize(); path = new T.CatmullRomCurve3([...P.slice(1, -1), d.clone().multiplyScalar(4.6)]); plen = path.getLength();
  const p0 = path.getPointAt(0), p1 = path.getPointAt(.1); Object.assign(eye, { x: p0.x, z: p0.z, h: 1.5, pitch: -.04, roll: 0, bob: 0, shake: 0, fov: 58 }); eye.yaw = face(p1.x, p1.z); foe.yaw = Math.atan2(d.x, d.z) + .3;
  $('#skip').hidden = !again; bars(1); await wait(.4);
  await card('人間は木を切り、川を埋め、\nモンスターを見つけるとすぐに倒した。', 1.5); await card('その日も、ひとりの人間が\n森の奥へ入っていった。', 1.3);
  fade(0, 1.6).catch(() => { }); await walk(0, .42, 5.4);
  // 音がして、右、左と見回す
  sfx('twig'); await wait(.35); const y0 = eye.yaw; await turn(y0 - .75, .02, .5); await wait(.5); sfx('rustle'); await turn(y0 + .8, .03, .7); await wait(.45); await turn(y0, -.02, .45);
  card('……だれか、いる。', .9, 'low').catch(() => { }); await walk(.42, .86, 5, .8); bgm(null, 1.6); amb(null, .5); await toFoe(.6, 1.3); await wait(.9); // 虫の声まで止まる
  // 闇に目だけが光る
  const ex = -d.x * 3.2, ez = -d.z * 3.2; let ek = 0; everyFrame = () => { const Y = gy(ex, ez) + 1.65; for (const s of [-1, 1]) { const X = ex + d.z * s * .24, Z = ez - d.x * s * .24; fx.sp(X, Y, Z, 1.5 * ek, '#ff3a1a', 0, .8 * ek); fx.sp(X, Y, Z, .5 * ek, '#ffe0a0', 0, ek, 0, .55); } };
  sfx('dread'); await tween(.5, k => ek = k); await wait(.9); await tween(.12, k => ek = 1 - k); await wait(.1); await tween(.12, k => ek = k); await wait(.6);
  // とびかかって、目の前に着地
  sfx('growl'); foe.x = ex; foe.z = ez; foe.hide = false; everyFrame = null; foe.an.play('pounce', .95); sfx('whoosh');
  await tween(.62, k => { foe.x = lp(ex, 0, k); foe.z = lp(ez, 0, k); foe.y = Math.sin(k * Math.PI) * 2.6; eye.pitch = lp(eye.pitch, .18 * Math.sin(k * 3.1), .3); }); foe.y = 0;
  sfx('land'); eye.shake = 1; fx.shock(0, 0, 4, 'd'); fx.p(0, gy(0, 0) + .3, 0, { n: 14, c: '#8a7a68', ce: 2, v: 3, up: 1, s: .8, s2: 1.8, l: 1, al: .6, a: 0 }); arms.r.z = -.5;
  toFoe(.2, .95).catch(() => { }); await wait(.45); foe.an.play('roar', 1.5); await wait(.45); sfx('roar'); eye.shake = 1.2; eye.fov = 66; await tween(1, k => eye.fov = lp(66, 54, eo(k))); arms.r.z = -.62; bars(0); await wait(.2);
}

const hpBar = k => $('#foe u').style.transform = `scaleX(${k})`;
async function battle() {
  $('#foe b').textContent = 'トラウマ'; hpBar(1); $('#foe').hidden = false; amb('night', 4, .5); bgm('battle'); let first = true, used = {};
  await say('', 'トラウマが あらわれた！');
  for (; ;) {
    const k = await choose([{ k: 'fight', n: 'たたかう', cls: 'atk' }, { k: 'run', n: '逃げる', s: used.run ? '失敗した' : '' }, { k: 'talk', n: '話す', s: used.talk ? '失敗した' : '' }]);
    if (k === 'fight') return first ? 'A' : 'B';
    first = false; layer(Object.values(used).reduce((a, b) => a + b, 0) + 1); const n = used[k] = (used[k] || 0) + 1; if (k === 'run') await flee(n); else await talk(n);
  }
}
async function flee(n) {
  await say('', '人間は 逃げだした！'); const y = eye.yaw, x = eye.x, z = eye.z, dx = Math.sin(y), dz = Math.cos(y); await turn(y + Math.PI, -.05, .35); eye.walk = 1.9; [0, 170, 340, 510].forEach(q => setTimeout(() => sfx('foot', 1.3), q));
  await tween(.75, k => { eye.x = x + dx * k * 2.2; eye.z = z + dz * k * 2.2; }); eye.walk = 0;
  // 先回りされる
  const fx0 = foe.x, fz0 = foe.z, tx = eye.x + dx * 4.4, tz = eye.z + dz * 4.4; sfx('whoosh'); foe.an.play('pounce', .7); foe.yaw = Math.atan2(-dx, -dz) - .3;
  await tween(.45, k => { foe.x = lp(fx0, tx, k); foe.z = lp(fz0, tz, k); foe.y = Math.sin(k * 3.1416) * 3.4; }); foe.y = 0; sfx('land2'); eye.shake = .7; fx.shock(tx, tz, 3, 'd'); toFoe(.25, .95).catch(() => { }); await wait(.4);
  await say('', 'しかし まわりこまれてしまった！'); await say('', n > 1 ? '何度やっても、逃げられない。' : 'トラウマは おそってこない。\nただ、道をふさいで 立っている。');
}
async function talk(n) {
  await say('', '人間は 話しかけようとした！'); foe.an.play('howl', 1.6, { amp: .35 }); const p = eye.pitch; await tween(.7, k => eye.pitch = p + Math.sin(k * 6.28) * .03); sfx('fail');
  await say('人間', n > 1 ? '…………。' : '……、……っ。'); await say('', n > 1 ? 'やはり 言葉が 出てこない。' : 'しかし 言葉が 出てこなかった！'); await say('', n > 1 ? '話す言葉を、考えたことがなかった。' : 'トラウマは じっと こちらを見ている。\nまるで、なにかを 待っているように。');
}
async function swing() { const r = arms.r, o = { ...r }; sfx('draw'); await tween(.28, k => { k = ss(k); r.x = lp(o.x, .3, k); r.y = lp(o.y, -.04, k); r.z = lp(o.z, -.85, k); r.rx = lp(o.rx, .3, k); r.ry = lp(o.ry, .1, k); r.rz = lp(o.rz, -.45, k); }); return o; }

// ---- 道その1: 最初から「たたかう」 ----
async function routeA() {
  const r = arms.r, o = await swing(), d = Math.hypot(foe.x - eye.x, foe.z - eye.z), sx = (foe.x - eye.x) / d, sz = (foe.z - eye.z) / d, x = eye.x, z = eye.z; arms.lit = .4; eye.walk = 2; await tween(.3, k => { eye.x = x + sx * k * 2; eye.z = z + sz * k * 2; }); eye.walk = 0; const Y = gy(foe.x, foe.z);
  tween(.16, k => { k = eo(k); r.x = lp(.3, -.25, k); r.y = lp(-.04, -.42, k); r.rx = lp(.3, -1.5, k); r.rz = lp(-.45, .9, k); }).catch(() => { }); fx.slash(foe.x - sx * .9, Y + 1.1, foe.z - sz * .9, Math.atan2(sx, sz), 1.7, 'n', { roll: -.7, d: .3 }); sfx('slash'); await wait(.07);
   foe.an.hurt(); foe.m.tint(1, .8, .7, .35); eye.shake = .8; fx.num(foe.x - sx * .7, Y + 1.5, foe.z - sz * .7, 32, '#fff', 1.5); fx.p(foe.x, Y + 1.1, foe.z, { n: 16, c: '#c9a0ff', c2: '#7a3cff', ce: 8, v: 4, s: .3, l: .5 }); hpBar(.62); await wait(.1); foe.m.tint(1, 1, 1, 0); bgm(null, .25); amb(null, 1); await wait(.75); $('#foe').hidden = true;
  // 画面が暗くなり、目だけが残る
  sfx('heart'); await fade(1, 1.3); sfx('heart', .9); await wait(.8); const beat = tween(9, k => { const q = Math.floor(k * 7); if (q !== beat.q) { beat.q = q; sfx('heart', .7 - q * .05); } }); beat.catch(() => { }); await card('私達がお前に何をした……………', 1.5, 'voice', 9); await card('いつまで経ってもお前達は自分勝手だ…', 1.5, 'voice', 10);
  await errors(); arms.a.visible = false; await wait(2.4);
}
// error が増えつづけて、急に消える
const ERR = [['ERROR', '記憶「人間」が読みこめません。'], ['ERROR', '「わたし」が見つかりません。'], ['ERROR 404', '帰り道が見つかりません。'], ['ERROR', '名前が空です。'], ['ERROR', '「ごめんなさい」は登録されていません。'], ['ERROR', '手と足の数が合いません。'], ['ERROR', 'トラウマが 記憶を たべています。'], ['ERROR', '家族のデータが壊れています。'], ['ERROR', '元に戻す操作はできません。'], ['ERROR', 'この人間は 応答していません。']];
async function errors() {
  const e = $('#err'); e.replaceChildren(); e.className = ''; const add = (i, big) => { const [h, t] = ERR[i % ERR.length], d = document.createElement('div'), b = document.createElement('b'), p = document.createElement('p'), x = document.createElement('span'); b.textContent = h; x.textContent = '×'; b.append(x); p.textContent = t; d.append(b, p); d.className = big ? 'big' : ''; const w = big ? 470 : 290, q = i * .618 % 1; d.style.left = (big ? (W - w) / 2 : i < 34 ? lp(-60, W - w + 60, q) : rr(-80, W - w + 80)) + 'px'; d.style.top = (big ? H * .3 : i < 34 ? lp(-20, H - 70, i * .7549 % 1) : rr(-30, H - 60)) + 'px'; e.append(d); };
  add(0, 1); sfx('err', 1.5); await wait(1.1); bgm('riser'); let n = 1, t = 0, s = 0; const N = Math.round(W * H / 5200) + 30;
  await until(dt => { t += dt; const want = Math.min(N, 1 + Math.floor(1.6 * t + 3.2 * t * t * Math.max(.6, t / 2.4))); while (n < want) add(n++); if (t > 2.6 && calm === 1) e.className = 'gl'; s -= dt; if (s <= 0) { s = Math.max(.06, .34 - t * .07); sfx(n % 7 === 6 ? 'glass' : 'err', 1 + .7 * Math.min(1, t / 5)); } return t > 5 && n >= N; });
  e.replaceChildren(); e.className = ''; bgm(null, .01); // ぷつん、と真っ暗
}
// ---- 道その2: 逃げる・話すのあとで「たたかう」 ----
async function routeB() {
  await swing(); bgm('lament', 1.2); await wait(.7); foe.an.play('howl', 2.2, { amp: .4 }); $('#foe').hidden = true;
  await say('トラウマ', 'そうか………\n他にも選択肢はあったんじゃないのか………'); await say('トラウマ', 'とても残念だよ'); await wait(.5);
  // ばたっ、と倒れる。視点が急に横だおしになる
  const p = eye.pitch, r = arms.r, l = arms.l; bgm(null, 5); tween(.5, k => { r.y = lp(-.04, -1.2, k * k); r.rx = .3 - k * 2; l.y = lp(-.27, -1.1, k * k); arms.lit = 1 - k * .8; }).catch(() => { });
  await tween(.42, k => { k = k * k * k; eye.h = lp(1.5, .2, k); eye.roll = lp(0, 1.42, k); eye.pitch = lp(p, .03, k); }); sfx('fall'); eye.shake = 1.4; fx.p(eye.x, gy(eye.x, eye.z) + .1, eye.z, { n: 6, c: '#6a5a4a', ce: 2, v: 1.4, up: .5, s: .5, s2: 1, l: .9, al: .4, a: 0 }); await tween(.16, k => eye.h = .2 + Math.sin(k * 3.14) * .07); await wait(1);
  await tween(.9, k => lids(1 - .62 * ss(k))); await tween(.5, k => lids(.38 + .3 * ss(k))); await tween(1.1, k => lids(.68 * (1 - ss(k)))); black(1); arms.a.visible = false; lids(1); await wait(1.6);
}

// ---- 狐として起き上がる ----
let fox = null;
async function foxWake(route) {
  quiet(); black(1); await stage('noon'); const sp = [0, 0], yw = .7; fox = await unit(1, 1.35, sp[0], sp[1], yw); await dropped(1.15, .95); const Y = gy(0, 0); fox.an.play(route === 'A' ? 'fallen' : 'nap', .2, { hold: 1 });
  const fr = [Math.sin(yw), Math.cos(yw)], P = (f, s, h) => [fr[0] * f + fr[1] * s, Y + h, fr[1] * f - fr[0] * s];
  if (route === 'A') {
    // 横だおしのまま、まぶたが少しずつ開く
    fox.hide = true; shot = () => look(P(.5, 0, .3), P(6, 1.2, .55), 60, 1.2 + Math.sin(now * .7) * .02); lids(0); black(0); amb('day', 5); await wait(.6); await tween(1.5, k => lids(.3 * ss(k))); await tween(.4, k => lids(.3 * (1 - ss(k)))); await wait(.3); await tween(1.6, k => lids(.62 * ss(k)));
    await say('', 'ここは どこだ。'); await say('', '何か、違和感。'); await say('', '……だが、思い出せない。'); await tween(.35, k => lids(.62 * (1 - k))); black(1); lids(1); await wait(.5); fox.hide = false; fox.an.play('fallen', .2, { hold: 1 });
  }
  amb('day', 3); bgm('morning', 3); sfx('rustle', .7); let t = 0; shot = dt => { t += dt; look(P(3 - t * .02, -1.7 + t * .03, .85), P(.1, 0, .5), 40); }; await wait(.3); await fade(0, 1.4); await wait(.6);
  if (route === 'A') { fox.an.play('fallen', .3, { hold: 1 }); await wait(.2); fox.an.play('nap', .7, { hold: 1 }); await wait(.9); } fox.an.play('rise', 1.7); await wait(1.8); fox.an.play('shake', .9); sfx('shake'); await wait(1);
  if (route === 'A') { await say('シラヌイ', '…………。'); fox.an.play('sniff', 1.4); await say('シラヌイ', '……まあ、いいか。おれは、キツネだし。'); }
  else { fox.an.play('stretch', 1.8); await wait(.9); await say('シラヌイ', 'ふあぁ……。よく寝た。'); await say('シラヌイ', '今日も、昼寝びよりだな。'); }
  await say('', 'ここは 昼寝の森。\nキツネの シラヌイは、昼寝が 大好きだ。');
}
// ---- 昼寝。今度は、どれを選んでも うまくいく ----
async function nap() {
  $('#me b').textContent = 'シラヌイ'; const k = await choose([{ k: 'sun', n: 'ひなたで 昼寝', cls: 'nap' }, { k: 'grass', n: '草の上で 昼寝', cls: 'nap' }, { k: 'more', n: 'とにかく 昼寝', cls: 'nap' }]); $('#skip').hidden = !again;
  const Y = gy(0, 0); fox.speed = 1.2; const y0 = fox.yaw; await tween(1.7, k => fox.yaw = y0 + k * 6.2832); fox.speed = 0; fox.yaw = y0; fox.an.play('nap', .8, { hold: 1 }); sfx('rustle', .8); let t = 0; shot = dt => { t += dt; look([Math.sin(y0 - .5) * (2.5 + t * .05), Y + .75 + t * .03, Math.cos(y0 - .5) * (2.5 + t * .05)], [0, Y + .35, 0], 38); }; await wait(1.2);
  await say('', { sun: 'シラヌイは 昼寝を した！\nぽかぽかして、大成功だ。', grass: 'シラヌイは 昼寝を した！\nふかふかして、大成功だ。', more: 'シラヌイは とにかく 昼寝を した！\n文句なしの、大成功だ。' }[k]); await wait(1.2); bgm(null, 4); amb(null, 3.5); preload('burnt', 'fire'); await tween(2.2, k => { lids(1 - ss(k)); }); black(1); lids(1);
}
// ---- 目が覚めると、本編の序章 ----
async function burnt() {
  await wait(.6); await stage('burnt'); fox = await unit(1, 1.35, 0, 0, .7); fox.an.play('nap', .1, { hold: 1 }); const Y = gy(0, 0); let fire = 0, t = 0; amb('fire', 3.5); await card('……くんくん。こげくさい。', 1, 'low'); bgm('burnt');
  const tp = new T.Vector3(), tail = fox.m.bones.tail1; everyFrame = dt => { if (!tail || fire <= 0) return; tail.getWorldPosition(tp); tp.x -= Math.sin(fox.yaw) * .42; tp.z -= Math.cos(fox.yaw) * .42; tp.y += .62; fx.sp(tp.x, tp.y + .15, tp.z, 1.3, '#ff7a20', 0, .35); if (Math.random() < dt * 40) fx.p(tp.x, tp.y, tp.z, { c: '#ffb040', c2: '#e02a08', ce: [13, 1], up: 1.4, j: .1, s: .8 * fire, s2: .2, l: .5, w: 2, r: 0 }); };
  shot = dt => { t += dt; look([1.9 + t * .05, Y + .8, 2.6 + t * .06], [0, Y + .55, 0], 42); }; await fade(0, 1.2); await wait(.7); fire = 1; sfx('ignite'); await wait(.8); fox.an.play('rise', .8); sfx('shake'); await wait(.9);
  t = 0; shot = dt => { t += dt; look([Math.sin(.95) * (2.3 + t * .03), Y + .7, Math.cos(.95) * (2.3 + t * .03)], [0, Y + .85, 0], 36); }; await say('シラヌイ', '……おい。だれだ。\nおれの昼寝の森を燃やしたのは。'); fox.an.play('roar', 1.5); await wait(.4); sfx('foxroar'); await wait(.9);
  t = 0; shot = dt => { t += dt; const a = .9 + t * .05; look([Math.sin(a) * 5.4, Y + 1.5, Math.cos(a) * 5.4], [0, Y + 1.5, 0], 46); };
}

// ---- 進行 ----
// 終わると、選んだ道を返す。'A' = 最初からたたかった、'B' = 話そうとした・逃げようとした、null = とばした
export async function prologue(o) {
  g = o.g; cam = g.camera; fxT = o.tex; run++; jobs = []; fast = false; $('#root').hidden = false; for (const s of ['#bat', '#foe', '#skip', '#msg']) $(s).hidden = true; $('#err').replaceChildren(); $('#card').textContent = ''; $('#me b').textContent = '人間'; bars(0); black(1); lids(1);
  const ord = cam.rotation.order; let r = null; again = !!o.again; $('#all').hidden = !again; quit = false; $('#all').onclick = () => { quit = true; }; $('#msg').onclick = () => { tapped = true; }; $('#skip').onclick = () => { fast = true; tapped = true; }; addEventListener('keydown', key); wake();
  try {
    await opening(o.ready); r = await battle(); $('#all').hidden = true; $('#skip').hidden = !again; await (r === 'A' ? routeA() : routeB()); fast = false; await foxWake(r); await nap(); await burnt(); fast = false; $('#skip').hidden = true; quiet(); await wait(1.6); bgm(null, 2); amb(null, 2); await fade(1, .9);
  } catch (e) { if (!(e instanceof Stop)) console.error(e); r = null; }
  removeEventListener('keydown', key); run++; jobs = []; for (const u of units) u.m.dispose(); units = []; fx?.dispose(); world?.dispose(); fx = world = arms = foe = fox = shot = everyFrame = null; while (cam.children.length) cam.remove(cam.children[0]); cam.removeFromParent(); cam.rotation.order = ord; close(2.5); return r;
}
export const hidePro = () => { $('#root').hidden = true; };
