// パーティの見た目: ホームに出る仲間の幻影、左の名簿、ムービーを見られない人の待機画面、スキップの同意ボタン
import * as T from 'three';
import { loadModel, Model } from './models.js';
import { Anim } from './anim.js';
import { M } from './data.js';
import { th } from './thumbs.js';
import { stY } from './home.js';
const PI = Math.PI, hyp = Math.hypot, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], cl = (x, a, b) => x < a ? a : x > b ? b : x, nrm = a => { while (a > PI) a -= PI * 2; while (a < -PI) a += PI * 2; return a; };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), $ = q => document.querySelector(q);
let E = null; export const init = e => { E = e; };
const css = document.createElement('style'); css.textContent = `
#pty{position:absolute;left:calc(10px + var(--sl));top:58px;display:grid;gap:3px;pointer-events:none;z-index:1}
#pty.two{grid-template-columns:auto auto;grid-auto-flow:column;grid-template-rows:repeat(5,auto)}
#pty div{display:flex;align-items:center;gap:6px;height:31px;padding:0 10px 0 3px;border-radius:16px;background:rgba(18,14,16,.62);border:1px solid rgba(140,215,255,.35);text-shadow:0 1px 2px #000;white-space:nowrap}
#pty div.ld{border-color:var(--go);background:rgba(52,36,12,.72)}#pty .th{width:27px;height:27px;flex:none}#pty span{display:block;font:700 12px/1.15 "Zen Kaku Gothic New"}#pty small{display:block;font:500 9.5px/1.15 "Zen Kaku Gothic New";opacity:.85}#pty em{font:700 9px/1.5 "Zen Kaku Gothic New";color:#2a1a08;background:var(--go);border-radius:6px;padding:0 5px}
#pty.bt{top:128px}#pty.bt div{height:24px;padding:0 8px 0 2px;opacity:.86}#pty.bt .th{width:21px;height:21px}#pty.bt small{display:none}#pty.bt span{font-size:11px}
#app:has(#pty) #sheet{padding-left:calc(66px + var(--sl))}#app:has(#sheet:not([hidden])) #pty{left:calc(6px + var(--sl));top:50px;width:54px;grid-template:none;grid-auto-flow:row;gap:2px}
#app:has(#sheet:not([hidden])) #pty div{flex-direction:column;gap:0;height:auto;padding:2px 0 3px;border-radius:9px;opacity:1}#app:has(#sheet:not([hidden])) #pty .th{width:26px;height:26px}#app:has(#sheet:not([hidden])) #pty small{display:none}#app:has(#sheet:not([hidden])) #pty span{font-size:8.5px;max-width:52px;overflow:hidden}#app:has(#sheet:not([hidden])) #pty em{font-size:7.5px;padding:0 3px;line-height:1.3}
#app:has(#sheet:not([hidden])) #pty.two div{padding:0 0 1px}#app:has(#sheet:not([hidden])) #pty.two .th{width:20px;height:20px}#app:has(#sheet:not([hidden])) #pty.two em{display:none}
#app:has(#title:not([hidden])) #pty,#app:has(.clip) #pty{display:none}
#pvote{position:absolute;right:calc(16px + var(--sr));top:14px;min-height:46px;padding:6px 20px;z-index:9;background:rgba(18,14,16,.85);font-weight:700}#pvote.on{border-color:var(--go);color:var(--go)}#pvote:disabled{opacity:.75;font-size:12px;font-weight:500}
#app.nco #fskip,#app.nco #skip{display:none!important}
#pwait{position:absolute;inset:0;z-index:3;pointer-events:none;text-align:center;text-shadow:0 1px 6px #000}#pwait b{position:absolute;left:0;right:0;top:11%;font:400 20px "Dela Gothic One";color:#cfeaff}#pwait p{position:absolute;left:12%;right:12%;bottom:7%;margin:0;font-size:13px;opacity:.85;transition:opacity .5s}
.lbs{display:grid;gap:6px}.lb{display:flex;align-items:center;gap:8px;padding:5px 9px;border-radius:9px;background:rgba(0,0,0,.28);border:1px solid var(--li)}.lb.ok{border-color:#58e070}.lb>span{flex:1;min-width:0}.lb>span b{display:block}.lb small{display:block;font-size:11px;opacity:.9}.lb .us{display:flex;gap:2px;flex:none}.lb .us .th{width:32px;height:32px;border-radius:50%;background-color:rgba(0,0,0,.4)}.lb>.th{width:34px;height:34px;flex:none}.lb em{font-style:normal;font-weight:700;font-size:12px;flex:none}.lb.ok em{color:#7bf090}.lbv{display:grid;grid-template-columns:1fr 1fr;gap:10px}.lbv h3{margin:0 0 4px}.lbv .lb{flex-wrap:wrap;gap:4px 6px}.lbv .lb .us .th{width:26px;height:26px}`; document.head.append(css);

// ---- 左の名簿 ----
let box = null, sig = '';
// L: [{ uid, name, icon, lead, me }]
export function roster(L) {
  if (!L?.length) { box?.remove(); box = null; sig = ''; return; } const s = JSON.stringify(L); if (!box) { box = document.createElement('div'); box.id = 'pty'; box.setAttribute('aria-label', 'パーティのメンバー'); $('#homehud').after(box); } if (s === sig) return; sig = s; box.classList.toggle('two', L.length > 5);
  box.innerHTML = L.map(p => `<div class="${p.lead ? 'ld' : ''}">${M[p.icon] ? th(p.icon) : ''}<span>${esc(p.name)}${p.me ? '(自分)' : ''}<small>${M[p.icon]?.name || ''}</small></span>${p.lead ? '<em>リーダー</em>' : ''}</div>`).join('');
}
setInterval(() => { if (box) box.classList.toggle('bt', !$('#hud').hidden); }, 200);

// ---- ホームの幻影。仲間の先頭のモンスターが、水色にすけて、本人と同じ所を歩く ----
const G = new Map();
const tag = t => { const c = document.createElement('canvas'); c.width = 320; c.height = 64; const x = c.getContext('2d'); x.font = '700 34px "Zen Kaku Gothic New",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 8; x.strokeStyle = 'rgba(4,20,34,.9)'; x.strokeText(t, 160, 33); x.fillStyle = '#c8f0ff'; x.fillText(t, 160, 33); const k = new T.CanvasTexture(c); k.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: k, transparent: true, depthWrite: false, depthTest: false, fog: false })); s.scale.set(1.9, .38, 1); s.renderOrder = 9; return s; };
const ghostly = m => { m.tint(.3, .82, 1.25, .78); m.root.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = false; o.renderOrder = 4; for (const q of Array.isArray(o.material) ? o.material : [o.material]) { if (!q) continue; q.transparent = true; q.opacity = .5; q.depthWrite = true; q.needsUpdate = true; } }); };
function drop(uid) { const o = G.get(uid); if (!o) return; G.delete(uid); o.gone = 1; o.m?.dispose(); if (o.tag) { o.tag.removeFromParent(); o.tag.material.map.dispose(); o.tag.material.dispose(); } }
async function make(uid, p) { const o = { id: p.icon, name: p.name, k: 0 }; G.set(uid, o); try { const src = await loadModel(p.icon); if (o.gone) return; const m = new Model(src, { h: M[p.icon].h * .92, shells: 4, shadow: false }); ghostly(m); o.a = new Anim(m, M[p.icon].kind); o.tag = tag(p.name); o.m = m; } catch (e) { console.warn('ghost', e.message); } }
export const ghostIds = () => [...G.values()].map(o => o.id);
export const clear = () => { for (const u of [...G.keys()]) drop(u); };
// L: [{ uid, name, icon, h: [x*100, z*100, 階, 向き*100, 動いているか] }]
export function ghosts(dt, L) {
  const home = E.home(); for (const u of [...G.keys()]) { const p = L.find(p => p.uid === u); if (!p || p.icon !== G.get(u).id || p.name !== G.get(u).name) drop(u); }
  for (const p of L) {
    if (!M[p.icon]) continue; let o = G.get(p.uid); if (!o) { make(p.uid, p); continue; } if (!o.m) continue; const r = o.m.root, h = p.h; if (!h) { r.visible = o.tag.visible = false; o.f = null; continue; }
    const tx = h[0] / 100, tz = h[1] / 100, f = h[2]; if (o.f !== f || hyp(tx - o.x, tz - o.z) > 4) { o.f = f; o.x = tx; o.z = tz; o.yaw = h[3] / 100; o.y = stY(f, tx, tz); home.fl[f]?.add(r, o.tag); }
    r.visible = o.tag.visible = true; const dx = tx - o.x, dz = tz - o.z, d = hyp(dx, dz); let v = 0; if (d > .03) { v = Math.min(9, h[4] ? Math.max(4.6, d * 6) : Math.max(2, d * 7)); const s = Math.min(d, v * dt); o.x += dx / d * s; o.z += dz / d * s; } else if (h[4]) v = 4.6; const w = d > .15 ? Math.atan2(dx, dz) : h[3] / 100; o.yaw += nrm(w - o.yaw) * Math.min(1, dt * 11); const gy = stY(f, o.x, o.z); o.y += (gy - o.y) * Math.min(1, dt * 14);
    o.k += dt; r.position.set(o.x, o.y + .03 + .03 * Math.sin(o.k * 2.4), o.z); r.rotation.y = o.yaw; o.a.update(dt, { speed: Math.min(5, v), top: 5 }); o.tag.position.set(o.x, o.y + o.m.h + .42, o.z); if (Math.random() < dt * 5 && f === home.floor) home.fx.p(o.x + rnd(-.4, .4), o.y + rnd(.1, o.m.h), o.z + rnd(-.3, .3), { n: 1, c: '#7fdcff', ce: 0, up: .6, s: .13, l: 1, r: 0 });
  }
}

// ---- 待機画面: 黒い画面を、自分の隊が左へ歩いていく ----
let W = null, on = false, hideT = 0;
const TX = ['仲間が、物語を見ている', 'もうすこし、歩こう', 'ここは、まだ知らない物語', 'おはなしの外を、さんぽ中'];
class Walk {
  constructor() { this.s = new T.Scene(); this.s.background = new T.Color('#000'); this.s.environment = E.home().scene.environment; this.c = new T.PerspectiveCamera(30, 2, .1, 80); this.t = 0; this.L = []; this.nx = 2; const k = new T.DirectionalLight('#fff0dc', 2.6), b = new T.DirectionalLight('#60b8ff', 2.2); k.position.set(3, 5, 7); b.position.set(-4, 3, -5); this.s.add(k, b, new T.AmbientLight('#8090b0', .5));
    const n = 150, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = rnd(-13, 13); p[i * 3 + 1] = rnd(.3, 8); p[i * 3 + 2] = rnd(-12, -3); } this.st = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(p, 3)), new T.PointsMaterial({ color: '#a8c8ff', size: .05, transparent: true, opacity: .8 })); this.s.add(this.st);
    // 足もとの光る道。歩くのに合わせて、しるしが右へ流れる
    this.gr = []; const g = new T.PlaneGeometry(.5, .05).rotateX(-PI / 2), m = new T.MeshBasicMaterial({ color: '#3a6080', transparent: true, opacity: .7 }); for (let i = 0; i < 26; i++) { const q = new T.Mesh(g, m); q.position.set(rnd(-10, 10), 0, rnd(-1.6, 1.8)); this.gr.push(q); this.s.add(q); }
    const ball = new T.Mesh(new T.SphereGeometry(.13, 14, 10), new T.MeshBasicMaterial({ color: '#9fe8ff' })), gl = new T.Mesh(new T.SphereGeometry(.24, 14, 10), new T.MeshBasicMaterial({ color: '#50b0ff', transparent: true, opacity: .3, depthWrite: false })); ball.add(gl); ball.visible = false; this.s.add(ball); this.ball = ball; this.load(); }
  async load() { const T0 = E.team().slice(0, 5); for (let i = 0; i < T0.length; i++) { const id = T0[i].id, h = M[id].h * .95; try { const m = new Model(await loadModel(id), { h, shells: 6, shadow: false }); if (this.dead) { m.dispose(); return; } const o = { id, m, a: new Anim(m, M[id].kind), i, h, off: 0, to: 0, y: 0, x: (i - (T0.length - 1) / 2) * 1.75, z: i % 2 ? -.55 : .35, turn: 0, sp: 1 }; m.root.rotation.y = -PI / 2; this.s.add(m.root); this.L.push(o); } catch (e) { console.warn('walk', e.message); } } }
  // ときどき起こる小さなできごと。同じものは続けて出さない
  gag() { const L = this.L; if (!L.length) return; const a = pick(L), K = ['hop', 'wave', 'race', 'spin', 'ball', 'look', 'lag', 'swap', 'star', 'dance'].filter(k => k !== this.lk && !(L.length < 2 && /wave|swap/.test(k))), k = this.lk = pick(K);
    if (k === 'hop') { a.vy = 3.6; } else if (k === 'wave') L.forEach((o, i) => { o.hop = .16 * i + .01; }); else if (k === 'race') { a.to = -2.2; a.back = this.t + 2.6; } else if (k === 'spin') a.spin = PI * 2; else if (k === 'look') { a.look = 1.7; a.a.play('laugh', 1.4); } else if (k === 'lag') { a.to = 2.6; a.back = this.t + 2.4; a.a.play('hop', .8); } else if (k === 'dance') { for (const o of L) o.a.play('dance', 1.5); } else if (k === 'star') this.shoot = 1; else if (k === 'swap') { const b = pick(L.filter(o => o !== a)); [a.x, b.x, a.z, b.z] = [b.x, a.x, b.z, a.z]; a.off += b.x - a.x; b.off += a.x - b.x; } else { this.bt = 0; this.ball.visible = true; } }
  up(dt) {
    this.t += dt; const t = this.t, v = 2.6; if ((this.nx -= dt) < 0) { this.nx = rnd(2.2, 4.6); this.gag(); }
    for (const q of this.gr) { q.position.x += v * dt; if (q.position.x > 10) { q.position.x -= 20; q.position.z = rnd(-1.6, 1.8); } } const p = this.st.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i) + dt * v * .12 * (1 + (i % 3)); if (x > 13) x -= 26; p.setX(i, x); } p.needsUpdate = true; this.st.material.opacity = .65 + .2 * Math.sin(t * 1.3); if (this.shoot) { this.shoot = 0; this.bt = -1; this.ball.visible = true; }
    for (const o of this.L) { if (o.hop && (o.hop -= dt) <= 0) { o.hop = 0; o.vy = 3.4; } if (o.vy || o.y > 0) { o.y += (o.vy || 0) * dt; o.vy = (o.vy || 0) - 11 * dt; if (o.y <= 0) { o.y = 0; o.vy = 0; } } if (o.back && t > o.back) { o.back = 0; o.to = 0; } const d = o.to - o.off, s = cl(d * 1.6, -2.4, 2.4); o.off += s * dt; if (o.spin > 0) o.spin = Math.max(0, o.spin - dt * 9); if (o.look > 0) o.look -= dt; const w = -PI / 2 + (o.look > 0 ? 1.25 : 0) + (o.spin || 0); o.yw = (o.yw ?? -PI / 2); o.yw = o.spin ? w : o.yw + nrm(w - o.yw) * Math.min(1, dt * 8); o.m.root.rotation.y = o.yw; o.m.root.position.set(o.x + o.off, o.y, o.z); o.a.update(dt, { speed: Math.max(.6, v - s), top: 5 }); }
    const b = this.ball; if (b.visible) { if (this.bt < 0) { this.bt -= dt; const k = (-1 - this.bt) / 1.3; b.position.set(9 - k * 18, 6.5 - k * 3, -5); if (k > 1) b.visible = false; } else { this.bt += dt; b.position.set(-7 + this.bt * 3.4, .15 + Math.abs(Math.sin(this.bt * 3.4)) * 1.5, .9); for (const o of this.L) if (!o.y && Math.abs(o.x + o.off - b.position.x) < .45) o.vy = 3.2; if (this.bt > 4.4) b.visible = false; } }
    const c = this.c, g = E.g; c.aspect = (g.W || 960) / (g.H || 440); c.position.set(Math.sin(t * .13) * .9, 1.75 + .25 * Math.sin(t * .21), 10.5 + Math.sin(t * .17)); c.lookAt(Math.sin(t * .13) * .3, .95, 0); c.updateProjectionMatrix(); c.updateMatrixWorld();
  }
  dispose() { this.dead = 1; for (const o of this.L) o.m.dispose(); this.s.traverse(o => { if (o.isMesh || o.isPoints) { o.geometry.dispose(); o.material.dispose(); } }); }
}
let el = null, tp = 0;
export function waitOn(v) { if (v) { on = true; hideT = 0; if (!W) W = new Walk(); if (!el) { el = document.createElement('div'); el.id = 'pwait'; $('#cinema').before(el); el.innerHTML = `<b>${pick(TX)}</b><p>${esc(E.tips())}</p>`; tp = 0; } $('#hud').classList.add('off'); } else if (on && !hideT) hideT = performance.now() + 450; }
const off = () => { on = false; hideT = 0; el?.remove(); el = null; $('#hud').classList.remove('off'); };
// 毎コマ。待機画面を出している間は true
export function wait(dt) { if (!on) return false; if (hideT && performance.now() > hideT) { off(); return false; } W.up(dt); if ((tp += dt) > 7) { tp = 0; el.lastChild.style.opacity = 0; setTimeout(() => { if (!el) return; el.firstChild.textContent = pick(TX); el.lastChild.textContent = E.tips(); el.lastChild.style.opacity = ''; }, 500); } const q = E.g.grade, h = q.shade.value, k = h.clone(), v = q.vig.value; h.set?.(0, 0, 0); q.vig.value = 0; E.g.render(W.s, W.c); h.copy(k); q.vig.value = v; return true; }
export const waiting = () => on; export function endBattle() { if (on) off(); if (W) { W.dispose(); W = null; } vote.close(); }

// ---- スキップの同意。全員が押したら、とばす ----
export const vote = {
  e: null, f: null, my: 0,
  open(f) { this.close(); this.f = f; this.my = 0; $('#app').classList.add('nco'); const e = this.e = document.createElement('button'); e.id = 'pvote'; e.hidden = true; const go = v => { v.preventDefault(); v.stopPropagation(); if (this.my || e.disabled) return; this.my = 1; e.classList.add('on'); this.draw(); this.f?.(); }; e.addEventListener('pointerdown', go); e.addEventListener('click', go); $('#app').append(e); },
  // [同意した数, 全員の数, 0 とばせる・1 はじめてのムービー・2 とばせない場面]
  set(v) { this.v = v; this.draw(); },
  draw() { const e = this.e, v = this.v; if (!e || !v) return; e.hidden = v[2] === 2; e.disabled = v[2] === 1; e.textContent = v[2] === 1 ? 'はじめての物語のムービーは、スキップできない' : this.my ? `同意した(${Math.max(1, v[0])}/${v[1]}人)` : `スキップに同意する(${v[0]}/${v[1]}人)`; },
  close() { this.e?.remove(); this.e = null; this.f = null; this.v = null; $('#app').classList.remove('nco'); }
};
