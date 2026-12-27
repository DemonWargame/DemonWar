// 音。ファイルは使わず、ブラウザの中で音を作る。
import { opt } from './save.js';
import { Player, has, room, load } from './music.js';
let ac = null, bg, se, timer = 0, song = null, step = 0, next = 0, want = null, noise;
export function wake() { // 最初のタップで呼ぶ(スマホはタップしないと音を出せない)
  try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); bg = ac.createGain(); se = ac.createGain(); bg.connect(ac.destination); se.connect(ac.destination); vol(); noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; timer = setInterval(run, 60); } if (ac.state !== 'running') ac.resume(); if (want && !song && !pl) bgm(want); } catch { }
}
export function vol() { if (!ac) return; bg.gain.value = opt.bgm * .32; se.gain.value = opt.se * .6; }
function tone(t, f, l, type, v, out, f2) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + l); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + l); o.connect(g); g.connect(out); o.start(t); o.stop(t + l + .02); }
function hiss(t, l, v, f, out, q = 1) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + l); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * .5); s.stop(t + l); }
const SE = {
  tap: t => tone(t, 620, .07, 'triangle', .3, se, 820), ok: t => { tone(t, 520, .1, 'triangle', .3, se); tone(t + .08, 780, .16, 'triangle', .3, se); }, no: t => tone(t, 200, .16, 'square', .12, se, 140),
  swing: t => hiss(t, .1, .3, 1800, se), hit: t => { hiss(t, .09, .8, 900, se); tone(t, 180, .09, 'square', .2, se, 70); }, big: t => { hiss(t, .22, 1, 500, se); tone(t, 130, .25, 'sawtooth', .3, se, 40); }, hurt: t => { tone(t, 300, .14, 'square', .16, se, 110); hiss(t, .1, .4, 600, se); },
  heal: t => [523, 659, 784].forEach((f, i) => tone(t + i * .07, f, .22, 'sine', .3, se)), buff: t => [440, 554, 740].forEach((f, i) => tone(t + i * .05, f, .16, 'triangle', .25, se)), curse: t => [330, 277, 208].forEach((f, i) => tone(t + i * .07, f, .24, 'sawtooth', .12, se)),
  dodge: t => hiss(t, .14, .35, 2600, se, .7), down: t => tone(t, 420, .5, 'triangle', .3, se, 80), drop: t => { tone(t, 880, .08, 'triangle', .22, se); tone(t + .06, 1175, .14, 'triangle', .22, se); }, rare: t => [659, 784, 988, 1319].forEach((f, i) => tone(t + i * .09, f, .3, 'triangle', .3, se)),
  nushi: t => [196, 185, 196, 147].forEach((f, i) => tone(t + i * .16, f, .3, 'sawtooth', .2, se)), win: t => [523, 523, 523, 698, 880, 784, 880].forEach((f, i) => tone(t + [0, .12, .24, .36, .6, .84, .96][i], f, .26, 'square', .14, se)), talk: t => tone(t, 300 + Math.random() * 160, .04, 'square', .06, se), draw: t => hiss(t, .06, .14, 3200, se), shot: t => tone(t, 900, .12, 'square', .1, se, 240),
};
Object.assign(SE, {
  whoosh: t => hiss(t, .18, .45, 1200, se, .6), boom: t => { hiss(t, .5, 1, 260, se, .5); tone(t, 95, .5, 'sine', .7, se, 32); }, boom2: t => { hiss(t, .3, .7, 380, se, .6); tone(t, 110, .28, 'sine', .45, se, 40); }, step: t => [659, 880].forEach((f, i) => tone(t + i * .1, f, .22, 'triangle', .28, se)), perfect: t => { tone(t, 1320, .35, 'sine', .32, se, 1980); tone(t + .05, 1760, .4, 'sine', .22, se); },
  break: t => { hiss(t, .3, .9, 2400, se, .8); hiss(t + .06, .25, .6, 900, se); tone(t, 260, .2, 'square', .15, se, 60); }, bossdown: t => { hiss(t, 1.4, 1, 180, se, .4); tone(t, 160, 1.4, 'sawtooth', .3, se, 28); [0, .25, .5].forEach(d => hiss(t + d, .4, .8, 300, se, .5)); }, chance: t => [784, 988, 1175, 1568].forEach((f, i) => tone(t + i * .06, f, .35, 'square', .12, se)), warn: t => [0, .2, .4].forEach(d => tone(t + d, 233, .16, 'sawtooth', .2, se, 220)), cut: t => { hiss(t, .12, .8, 5200, se, 1.4); tone(t, 1900, .18, 'triangle', .3, se, 700); },
  yo: t => { tone(t, 90, .9, 'sawtooth', .22, se, 300); hiss(t, .7, .7, 700, se, .5); [440, 660, 990].forEach((f, i) => tone(t + .12 + i * .09, f, .6, 'sine', .22, se)); }, yoOk: t => [587, 880, 1175].forEach((f, i) => tone(t + i * .07, f, .5, 'sine', .22, se)),
  horn: t => [[0, 392], [0, 494], [.22, 392], [.22, 494]].forEach(([d, f]) => tone(t + d, f, .17, 'square', .12, se)), brake: t => tone(t, 1300, .3, 'sawtooth', .06, se, 700), engine: t => { tone(t, 70, .5, 'sawtooth', .2, se, 130); hiss(t, .5, .3, 220, se, .5); }, brush: t => hiss(t, .1, .2, 2600, se, .6), page: t => hiss(t, .16, .3, 3600, se, .5), gong: t => [98, 147, 196, 247, 311].forEach((f, i) => tone(t, f, 2.4 - i * .3, 'sine', .26 - i * .04, se)), bell: t => [523, 1046, 1569, 2217].forEach((f, i) => tone(t, f, 2.6 - i * .5, 'sine', .22 - i * .04, se)), level: t => [523, 659, 784, 1046].forEach((f, i) => tone(t + i * .08, f, .3, 'square', .1, se)),
  el_f: t => { hiss(t, .45, .8, 520, se, .4); tone(t, 150, .35, 'sawtooth', .12, se, 60); }, el_w: t => { hiss(t, .4, .6, 1100, se, .7); tone(t, 520, .3, 'sine', .22, se, 190); }, el_e: t => { hiss(t, .4, .9, 210, se, .5); tone(t, 75, .4, 'square', .22, se, 38); }, el_t: t => { hiss(t, .1, .9, 4200, se, .5); tone(t, 1400, .16, 'sawtooth', .16, se, 120); hiss(t + .08, .35, .5, 600, se, .4); }, el_d: t => { tone(t, 240, .5, 'sawtooth', .14, se, 62); tone(t, 247, .5, 'sawtooth', .12, se, 66); }, el_b: t => { hiss(t, .22, .6, 760, se, .8); tone(t, 330, .3, 'triangle', .26, se, 90); }, el_g: t => [1046, 1319, 1568].forEach((f, i) => tone(t + i * .03, f, .5, 'sine', .16, se)), el_h: t => [659, 880].forEach((f, i) => tone(t + i * .06, f, .3, 'sine', .24, se)), el_n: t => hiss(t, .2, .5, 900, se)
});
// ムービー用
Object.assign(SE, { roar: t => { tone(t, 190, 1.5, 'sawtooth', .34, se, 62); tone(t, 283, 1.4, 'sawtooth', .22, se, 84); tone(t + .04, 96, 1.6, 'square', .2, se, 44); hiss(t, 1.4, .9, 620, se, .5); hiss(t + .1, 1.1, .6, 1500, se, .8); }, rise: t => { for (let i = 0; i < 12; i++) hiss(t + i * .11, .2, .05 + i * .035, 300 + i * i * 45, se, 1.4); }, snap: t => { tone(t, 2400, .14, 'triangle', .3, se, 500); hiss(t, .06, .6, 5200, se); }, beam: t => { tone(t, 2400, .42, 'sawtooth', .13, se, 120); hiss(t, .4, .6, 3000, se, .5); tone(t, 95, .4, 'sine', .7, se, 38); }, slash: t => { hiss(t, .3, .9, 5200, se, 1); tone(t, 3000, .3, 'triangle', .14, se, 900); tone(t, 170, .3, 'sawtooth', .3, se, 45); } });
const last = {};
export function sfx(n) { if (!ac || ac.state !== 'running' || !opt.se) return; const t = ac.currentTime; if (t - (last[n] || 0) < .045) return; last[n] = t; SE[n]?.(t); }
// 曲: 速さ, 旋律, 伴奏の根音, 太鼓。旋律は半音の番号、-は休み
const m = s => s.trim().split(/\s+/).map(v => v === '-' ? null : +v);
const SONG = {
  home: { bpm: 104, base: 60, w: 'triangle', a: m('0 - 4 7 9 - 7 - 5 - 4 2 0 - - - 2 - 5 9 7 - 4 - 2 4 2 -3 0 - - -'), b: m('0 0 5 0 2 7 0 0'), d: 'k.h.s.h.' },
  field: { bpm: 126, base: 57, w: 'square', a: m('0 3 5 7 - 5 3 - 5 7 10 7 5 - 3 - 0 3 5 7 - 10 12 - 10 7 5 3 0 - - -'), b: m('0 -4 -2 0 0 -4 -2 0'), d: 'k.hsk.hs' },
  town: { bpm: 118, base: 62, w: 'triangle', a: m('0 - 2 4 5 - 4 2 0 - -3 - 0 2 4 - 7 - 5 4 2 - 4 5 4 2 0 -1 0 - - -'), b: m('0 5 0 7 0 5 7 0'), d: 'k.h.s.hh' },
  dark: { bpm: 96, base: 52, w: 'triangle', a: m('0 - 3 - 2 - -1 - 0 - 6 5 3 - - - 0 - 3 - 7 - 8 7 6 - 3 2 0 - - -'), b: m('0 0 -4 -1 0 0 1 -1'), d: 'k...s..h' },
  boss: { bpm: 152, base: 52, w: 'sawtooth', a: m('0 0 7 0 6 0 5 3 0 0 7 8 10 8 7 5 3 3 10 3 8 3 7 5 6 5 3 2 0 - 2 3'), b: m('0 0 3 3 -4 -4 -2 -1'), d: 'k.hkskhs' },
  boss2: { bpm: 138, base: 55, w: 'square', a: m('0 - 0 3 5 - 6 5 3 - 0 - -2 - 0 - 0 - 0 3 5 - 8 7 5 3 5 6 5 3 0 -'), b: m('0 0 -2 -2 -4 -4 -5 -1'), d: 'k.hsk.hs' },
  holy: { bpm: 100, base: 65, w: 'sine', a: m('0 - 7 - 4 - 9 - 7 - 5 4 2 - - - 0 - 7 - 11 - 9 - 7 5 4 2 0 - - -'), b: m('0 -3 5 7 0 -3 2 7'), d: '....h...' },
  last: { bpm: 160, base: 50, w: 'sawtooth', a: m('0 7 12 7 3 10 12 10 5 12 15 12 7 14 15 14 8 15 12 8 10 14 10 7 12 - 11 12 14 12 11 7'), b: m('0 0 5 5 -4 -2 0 -1'), d: 'kshskshh' },
};
let pl = null, pn = null, rv = null, cmp;
// 新しい曲は楽器の音で、昔からある短い曲は電子音で鳴らす
export function preload(n) { if (ac && has(n)) load(ac, n); }
export function bgm(n) { want = n; if (!ac) return; if (n === pn && n) return; if (pl) { pl.stop(n ? .35 : .7); pl = null; } pn = n;
  if (has(n)) { song = null; if (!cmp) { cmp = ac.createDynamicsCompressor(); cmp.threshold.value = -14; cmp.ratio.value = 4; cmp.attack.value = .004; cmp.release.value = .16; cmp.connect(bg); rv = room(ac, cmp); } pl = new Player(ac, cmp, n).send(rv); return; }
  if (song === SONG[n]) return; song = SONG[n] || null; step = 0; next = ac.currentTime + .1; }
function run() {
  if (pl && ac.state === 'running' && opt.bgm > 0) pl.tick(.3);
  if (!ac || !song || ac.state !== 'running') return; if (next < ac.currentTime - .5) next = ac.currentTime + .05;
  while (next < ac.currentTime + .22) {
    const s = song, l = 60 / s.bpm / 2, i = step % 32, f = n => 440 * 2 ** ((n - 69) / 12), rep = Math.floor(step / 32) % 4;
    if (opt.bgm > 0) { const a = s.a[i]; if (a != null && rep !== 3) tone(next, f(s.base + 12 + a), l * 1.7, s.w, s.w === 'sine' || s.w === 'triangle' ? .34 : .11, bg); const b = s.b[i >> 2]; if (i % 2 === 0) tone(next, f(s.base - 12 + b), l * 1.6, 'triangle', .36, bg); if (i % 4 === 2 || rep === 3) tone(next, f(s.base + b + (i % 4 ? 7 : 3 + (s.w === 'triangle' || s.w === 'sine' ? 1 : 0))), l, 'sine', .14, bg); const d = s.d[i % 8]; if (d === 'k') tone(next, 120, .13, 'sine', .5, bg, 45); if (d === 's') hiss(next, .1, .26, 1700, bg); if (d === 'h') hiss(next, .03, .14, 7000, bg); }
    next += l; step++;
  }
}
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
