// 撮影用の舞台。ゲームの描画、モデル、動き、エフェクトをそのまま使い、時計を1コマずつ進めて撮る
import * as T from 'three';
import { Gfx, sun, G } from '../gfx.js';
import { loadModel, Model, pack } from '../models.js';
import { Anim } from '../anim.js';
import { FX, C } from '../fx.js';
import { Human, HumanAnim, loadHuman } from '../human.js';
import { buildWorld, tex, props } from '../world.js';
export { T, G, C, sun, tex, props, pack };
export const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, eo = x => 1 - Math.pow(1 - cl(x), 3), ei = x => Math.pow(cl(x), 3), eio = x => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
let sd = 1; export const reseed = s => { sd = (s * 2654435761) >>> 0 || 1; }; export const RND = () => { sd = (Math.imul(sd ^ (sd >>> 15), 2246822519) + 0x9E3779B9) >>> 0; let v = Math.imul(sd ^ (sd >>> 13), 3266489917) >>> 0; return ((v ^ (v >>> 16)) >>> 0) / 4294967296; };
export const rr = (a, b) => a + (b - a) * RND();
const MIN = '"Shippori Mincho B1",serif';
// 全部の材質に効く、撮影だけのしかけ: 白抜け(uWh)、絵にもどる(uSu)、世界が巻かれる(uRo)
export const U = { wh: { value: new T.Vector4(0, 0, 0, 0) }, su: { value: 0 }, ro: { value: new T.Vector4(0, 0, 0, 0) }, wh2: { value: new T.Vector4(0, 0, 0, 0) } };
const NF = `float mh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.);}float mv(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(mh(i),mh(i+vec2(1,0)),f.x),mix(mh(i+vec2(0,1)),mh(i+vec2(1,1)),f.x),f.y);}float mf(vec2 p){return mv(p)*.5+mv(p*2.1+3.)*.3+mv(p*4.7+9.)*.2;}`;
const ROLL = `uniform vec4 uRo;vec4 roll(vec4 w){if(uRo.w>0.){float d=w.x-uRo.x;if(d>0.){float R=uRo.y+w.y*-1.;float a=d/uRo.y;float rr=max(uRo.y-w.y,uRo.y*.25)+a*uRo.z;w.x=uRo.x+sin(a)*rr;w.y=uRo.y-cos(a)*rr;}}return w;}`;
export function hook(m) {
  if (m.userData.hk || !(m.isMeshStandardMaterial)) return; m.userData.hk = 1; const nw = m.userData.nw; const f0 = m.onBeforeCompile, k0 = m.customProgramCacheKey?.() ?? '';
  m.onBeforeCompile = (s, r) => { f0?.call(m, s, r); s.uniforms.uWh = U.wh; s.uniforms.uWh2 = U.wh2; s.uniforms.uSu = U.su; s.uniforms.uRo = U.ro;
    s.vertexShader = s.vertexShader.replace('void main() {', ROLL + '\nvarying vec3 vWm;\nvoid main() {').replace('#include <project_vertex>', `vec4 mvPosition=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nmvPosition=instanceMatrix*mvPosition;\n#endif\nvec4 wq=modelMatrix*mvPosition;vWm=wq.xyz;wq=roll(wq);mvPosition=viewMatrix*wq;gl_Position=projectionMatrix*mvPosition;`);
    s.fragmentShader = s.fragmentShader.replace('void main() {', `uniform vec4 uWh,uWh2;uniform float uSu;varying vec3 vWm;\n${nw ? '#define NW' : ''}\n${NF}\nvoid main() {`).replace('#include <fog_fragment>', `#include <fog_fragment>
if(uSu>0.){float l=dot(gl_FragColor.rgb,vec3(.3,.6,.1));l=l/(l+.35);float gr=mf(vWm.xy*3.+vWm.z*2.);float ink=smoothstep(.55,.12,l+gr*.18-.06);vec3 pp=mix(vec3(.93,.88,.76),vec3(.05,.045,.05),ink*.95);pp=mix(pp,gl_FragColor.rgb*.6+.35,.22);gl_FragColor.rgb=mix(gl_FragColor.rgb,pp,uSu);}
#ifndef NW
for(int i=0;i<2;i++){vec4 w=i==0?uWh:uWh2;if(w.w>0.){vec2 q=vWm.xz-w.xz;float d=length(q)+vWm.y*.35;float n=(mf(q*.55+3.)-.5)*w.w*.35+(mf(q*2.6)-.5)*.9;float e=d+n-w.w;float blot=smoothstep(.5,.0,e)*step(0.,e);gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.02,.02,.03),blot*.92);if(e<0.){vec3 p=vec3(1.02,1.,.95)*(.93+.07*mf(vWm.xz*9.));gl_FragColor=vec4(p,1.);}}}
#endif
`); };
  m.customProgramCacheKey = () => k0 + '#mv' + (m.userData.nw ? 1 : 0);
}
export class Stage {
  constructor(cv, ov, w, h, dpr = 1, gfx) {
    this.cv = cv; this.ov = ov; ov.width = w * dpr; ov.height = h * dpr; this.w = w; this.h = h; this.x = ov.getContext('2d'); this.k = h * dpr / 720; this.W = w / h * 720;
    if (gfx) this.g = gfx; else { this.g = new Gfx(cv); this.g.size(w, h, dpr); cv.width = w * dpr; } this.scene = new T.Scene(); this.sets = {}; this.A = {}; this.t = 0; this.sh = 0; this.cam0 = this.g.camera; this.cam0.far = 900; this.foc = new T.Vector3();
    this.g.pre = () => { for (const k in this.A) { const u = this.A[k]; if (!u.nw) { u.nw = 1; u.m.root.traverse(m => { if (m.isMesh) (Array.isArray(m.material) ? m.material : [m.material]).forEach(q => { q.userData.nw = 1; }); }); } } this.scene.traverse(m => { if (m.isMesh) (Array.isArray(m.material) ? m.material : [m.material]).forEach(hook); }); };
  }
  async init() { await Promise.all(['60px "Shippori Mincho B1"', '60px "Yuji Syuku"', '60px "Dela Gothic One"'].map(f => document.fonts.load(f, 'おしまい続書語'))); this.ft = await tex('fx.png'); }
  async world(n, theme, seed, opt = {}) { const w = await buildWorld(this.g, theme, seed, { q: this.wq ?? 2, ...opt }); this.sets[n] = w; return w; }
  // 自前の舞台: {group, sky上中下, sun[色,強さ,向き], amb, fog[色,近,遠]}
  custom(n, o) { const D = new T.Vector3(...o.sun[2]).normalize(), S = sun(o.sun[0], o.sun[1], D, 2048, o.ext || 24); const g = new T.Group(); g.add(S, S.target); if (o.group) g.add(o.group); const env = this.g.env(o.env[0], o.env[1], o.env[2], D, o.sun[0], o.amb ?? .8); const st = this;
    return this.sets[n] = { group: g, sun: S, L: { h: o.h || (() => 0) }, rooms: [{ x: 0, z: 0, r: 20 }], apply(sc) { sc.add(g); sc.environment = env; sc.fog = o.fog ? new T.Fog(...o.fog) : null; sc.background = o.bg ? new T.Color(o.bg) : null; const gr = st.g.grade; gr.exp.value = o.exp || 1; gr.sat.value = o.sat ?? 1.02; gr.con.value = o.con ?? 1.06; gr.tint.value.set(o.tint || '#ffffff'); gr.shade.value.set(0, 0, 0); G.rim.value.set(o.rim || '#ffffff'); G.rimK.value = o.rimK ?? .5; }, update(dt, p) { S.userData.follow(p); o.up?.(dt, p); } }; }
  use(n) { const w = this.sets[n]; if (this.cur === w) return; if (this.cur) this.scene.remove(this.cur.group); this.cur = w; w.apply(this.scene); this.L = w.L; this.fx?.g?.removeFromParent(); this.fx = new FX(this.scene, this.ft, 2); this.fx.h = (x, z) => w.L.h(x, z); const q = this.g.grade; this.g0 = { exp: q.exp.value, sat: q.sat.value, con: q.con.value, vig: .4, blo: .5, blur: 0 }; }
  async mon(k, id, h, kind, o = {}) { const src = await loadModel(id), m = new Model(src, { h, shells: o.shells ?? this.fur ?? 10 }); const a = new Anim(m, kind || src.kind || 'biped', o); return this.A[k] = { m, a, x: 0, z: 0, y: 0, yaw: 0, sp: 0, h, on: 0 }; }
  async hum(k, id, h, o = {}) { const src = await loadHuman(id), m = new Human(id, src, o); const s = h / m.h; m.root.scale.setScalar(s); return this.A[k] = { m, a: new HumanAnim(m), x: 0, z: 0, y: 0, yaw: 0, sp: 0, h, on: 0, hum: 1 }; }
  obj(k, g, up) { return this.A[k] = { m: { root: g }, a: { update: up || (() => { }), play() { }, stop() { } }, x: 0, z: 0, y: 0, yaw: 0, sp: 0, on: 0, raw: 1 }; }
  put(k, x, z, yaw = 0, y = 0) { const u = this.A[k]; Object.assign(u, { x, z, yaw, y, on: 1 }); return u; }
  play(k, m, d, o) { this.A[k].a.play(m, d, o || {}); }
  hideAll() { for (const k in this.A) this.A[k].on = 0; }
  cam(x, y, z, lx, ly, lz, fov = 40, roll = 0) { const c = this.cam0, s = this.sh; c.position.set(x, y, z); c.up.set(0, 1, 0); c.lookAt(lx, ly, lz); if (s > .002) { c.position.x += rr(-s, s) * .4; c.position.y += rr(-s, s) * .4; c.rotateZ(rr(-s, s) * .02); } if (roll) c.rotateZ(roll); if (c.fov !== fov) { c.fov = fov; } c.updateProjectionMatrix(); c.updateMatrixWorld(); this.foc.set(lx, ly, lz); }
  dolly(k, a, b) { this.cam(...a.map((v, i) => lp(v, b[i] ?? v, k))); }
  shake(a) { this.sh = Math.max(this.sh, a); }
  on(at) { return this.t >= at && this.t - this.dt < at; }
  every(a, b, g) { if (this.t < a || this.t > b) return false; return Math.floor((this.t - a) / g) !== Math.floor((this.t - this.dt - a) / g); }
  gr(o) { for (const k in o) this.g.grade[k].value = k === 'exp' ? this.g0.exp * o[k] : o[k]; }
  flash(r, g, b, a) { this.g.grade.flash.value.set(r, g, b, cl(a)); }
  p(x, y, z, o) { this.fx.p(x, y, z, o); }
  dust(x, z, r, c = '#b8a890', n = 10, y = 0) { this.p(x, y + .4, z, { n, c, ce: 2, j: r * .5, jy: .2, v: r * .8, up: 1.5, s: r * .9, s2: r * 1.8, l: 1.3, al: .7, a: 0 }); }
  // 文字
  txt(s, x, y, size, o = {}) { const c = this.x; c.save(); c.font = `${o.w || 800} ${size}px ${o.f || MIN}`; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.globalAlpha = cl(o.a ?? 1); c.letterSpacing = (o.sp || 0) + 'px'; c.translate(x, y); if (o.rot) c.rotate(o.rot); if (o.sc) c.scale(o.sc, o.sc); c.shadowColor = o.glow || 'rgba(0,0,0,.95)'; c.shadowBlur = (o.sh ?? 12) * this.k; if (o.st) { c.lineWidth = o.st; c.lineJoin = 'round'; c.strokeStyle = o.sc2 || '#0a0408'; c.strokeText(s, 0, 0); } c.fillStyle = o.c || '#fff'; c.fillText(s, 0, 0); c.restore(); }
  black(a) { if (a <= 0) return; const c = this.x; c.fillStyle = `rgba(0,0,0,${cl(a)})`; c.fillRect(0, 0, this.W, 720); }
  white(a) { if (a <= 0) return; const c = this.x; c.fillStyle = `rgba(250,246,236,${cl(a)})`; c.fillRect(0, 0, this.W, 720); }
  bars(h = 58) { const c = this.x; c.fillStyle = '#000'; c.fillRect(0, 0, this.W, h); c.fillRect(0, 720 - h, this.W, h); }
  sub(a, b, s, o = {}) { const t = this.t; if (t < a || t > b) return; const n = o.cps || 14, z = o.size || 36, c = this.x, L = s.split('\n'), y0 = (o.y || 612) - (L.length - 1) * z * .7; let k = 0; const who = o.who, sp = 3; L.forEach((l, li) => { c.font = `800 ${z}px ${o.f || MIN}`; c.letterSpacing = '0px'; const ws = [...l].map(h => c.measureText(h).width + sp), w = ws.reduce((p, q) => p + q, 0); let x = this.W / 2 - w / 2;[...l].forEach((h, i) => { const g = (t - a) - k++ / n; if (g > 0) { const j = o.jit || 0; this.txt(h, x + ws[i] / 2 + rr(-j, j), y0 + li * z * 1.4 - (1 - eo(g / .15)) * 8 + rr(-j, j), z, { f: o.f, c: o.c, a: eo(g / .12) * (1 - ss(b - .25, b, t)), st: o.st ?? 7, sc2: o.sc2, glow: o.glow }); } x += ws[i]; }); if (!li && who) this.txt(who, this.W / 2 - w / 2 - 16, y0, z * .62, { al: 'right', c: o.wc || '#ffd98a', a: eo((t - a) / .2) * (1 - ss(b - .25, b, t)), st: 5 }); }); }
  card(a, ep, name, col, o = {}) { const t = this.t - a; if (t < 0) return; const c = this.x, z = Math.min(o.size || 104, (this.W - 150) / name.length), y = o.y || 545, w = z * name.length * 1.06, fo = 1 - ss(o.d - .3, o.d, t); c.save(); c.globalAlpha = fo; const g = c.createLinearGradient(0, 0, this.W, 0); g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(.6, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, y - z * 1.05, this.W * eo(t / .3), z * 1.75); c.fillStyle = col; c.fillRect(0, y + z * .66, (w + 110) * eo((t - .1) / .4), 5); c.restore(); let i = 0; for (const h of name) { const q = t - .04 - i * .045; if (q > 0) this.txt(h, 70 + z * .53 + i * z * 1.06, y + 4, z, { sc: 1 + .9 * Math.pow(1 - cl(q / .13), 2), a: cl(q / .06) * fo, st: 10, glow: col, sh: 26 }); i++; } this.txt(ep, 74, y - z * .76, 30, { al: 'left', a: eo((t - .3) / .3) * fo, c: col, sp: 7, st: 6 }); }
  // 1コマ
  step(s, dt, draw = true) {
    this.dt = dt; this.t += dt; G.t.value += dt; this.sh *= Math.exp(-dt * 4.5); const c = this.x; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.ov.width, this.ov.height); c.setTransform(this.k, 0, 0, this.k, 0, 0); this.flash(1, 1, 1, 0); this.gr({ exp: 1, blur: 0, sat: this.g0.sat, vig: .4, blo: .5, con: this.g0.con });
    s.up?.(this, this.t, cl(this.t / s.d), dt);
    for (const k in this.A) { const u = this.A[k], r = u.m.root; if (!u.on) { if (r.parent) r.removeFromParent(); continue; } if (!r.parent) this.scene.add(r); r.position.set(u.x, u.abs ? u.y : this.L.h(u.x, u.z) + u.y, u.z); r.rotation.y = u.yaw; if (u.rx !== undefined) r.rotation.x = u.rx; if (u.rz !== undefined) r.rotation.z = u.rz; u.a.update(dt, { speed: u.sp, top: u.top || 5 }, this); }
    this.cam0.updateMatrixWorld(); this.fx.update(dt, this.cam0); this.cur.update(dt, this.foc, this.cam0, 0); s.late?.(this, this.t, dt);
    if (draw) this.g.render(this.scene); s.ov?.(this, this.t, cl(this.t / s.d)); if (s.bars !== 0) this.bars(s.bars || 58);
  }
}
