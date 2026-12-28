// 冒頭(prologue.js)の音。曲・効果音・環境音はすべて snd/ の録音ファイル。本編の音は audio.js。
// 楽器: VSCO 2 CE / VCSL (CC0)、和楽器: GeneralUser GS、効果音: Kenney・OpenGameArt・Freesound の CC0 素材
import { opt } from './save.js';
const V = { foot: 5, rustle: 3, whoosh: 2, tap: 3, err: 6 }; // 同じ音が続かないよう、何種類かから選ぶ
const SE = ['foot', 'rustle', 'whoosh', 'tap', 'err', 'twig', 'dread', 'growl', 'land', 'land2', 'roar', 'foxroar', 'draw', 'slash', 'fall', 'heart', 'ok', 'fail', 'glass', 'ignite', 'shake'];
// 曲ごとのくり返し区間(秒)。null は一度だけ鳴る
const LOOP = { morning: [11.9231, 81.1538], dusk: [5, 57], battle: [5, 50.7143], sorrow: [5, 50.7143], burnt: [14.6, 53], lament: null, riser: null, day: [.2, 44.2], night: [.2, 44.2], fire: [.2, 44.2] };
const AMB = ['day', 'night', 'fire'];
let ac = null, bg, se, lim, cur = [], want = null, seq = 0, air = null, airWant = null, layK = 0;
const raw = {}, dec = {}, last = {}, lastV = {};
const url = n => 'snd/' + (LOOP[n] !== undefined && !AMB.includes(n) ? '' : 'se/') + n + '.mp3';
const bytes = n => raw[n] ||= fetch(url(n)).then(r => { if (!r.ok) throw Error(url(n)); return r.arrayBuffer(); }).catch(e => { delete raw[n]; throw e; });
const buf = n => dec[n] ||= bytes(n).then(b => new Promise((ok, no) => ac.decodeAudioData(b.slice(0), ok, no))).catch(e => { delete dec[n]; throw e; });
const names = n => V[n] ? Array.from({ length: V[n] }, (_, i) => n + i) : [n];

export function wake() { // 最初のタップで呼ぶ(スマホはタップしないと音を出せない)
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)(); bg = ac.createGain(); se = ac.createGain(); lim = ac.createDynamicsCompressor();
      lim.threshold.value = -5; lim.knee.value = 4; lim.ratio.value = 12; lim.attack.value = .003; lim.release.value = .18; bg.connect(lim); se.connect(lim); lim.connect(ac.destination); vol();
      for (const s of SE) for (const n of names(s)) buf(n).catch(() => { });
      const w = want, a = airWant; want = airWant = null; if (w) bgm(w); if (a) amb(a);
    }
    if (ac.state !== 'running') ac.resume();
  } catch { }
}
export function vol() { if (!ac) return; const t = ac.currentTime; bg.gain.setTargetAtTime(opt.bgm * 1.5, t, .03); se.gain.setTargetAtTime(opt.se * 1.15, t, .03); }
export function preload(...L) { for (const n of L) (ac ? buf(n) : bytes(n)).catch(() => { }); }
export function sfx(n, g = 1) {
  if (!ac || ac.state !== 'running' || !opt.se) return; const t = ac.currentTime; if (t - (last[n] || -1) < .05) return; last[n] = t;
  let k = n; if (V[n]) { let i; do i = Math.random() * V[n] | 0; while (i === lastV[n]); lastV[n] = i; k = n + i; }
  buf(k).then(b => { if (ac.currentTime - t > .25) return; const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = b; s.playbackRate.value = V[n] ? .94 + Math.random() * .12 : 1; v.gain.value = g * (V[n] ? .85 + Math.random() * .25 : 1); s.connect(v); v.connect(se); s.start(); }).catch(() => { });
}
function start(n, b, at, level, fade) { const s = ac.createBufferSource(), g = ac.createGain(), L = LOOP[n]; s.buffer = b; if (L) { s.loop = true; s.loopStart = L[0]; s.loopEnd = L[1]; } g.gain.setValueAtTime(fade ? 0 : level, at); if (fade) g.gain.linearRampToValueAtTime(level, at + fade); s.connect(g); g.connect(bg); s.start(at); return { n, s, g, level }; }
function end(p, fade) { const t = ac.currentTime; p.g.gain.cancelScheduledValues(t); p.g.gain.setTargetAtTime(0, t, Math.max(.004, fade / 4)); try { p.s.stop(t + fade * 1.5 + .05); } catch { } }
// 曲をかえる。fade は前の曲が消えるまでの秒数。戦いの曲は2つの層を同時に鳴らし、layer() で混ぜる
export function bgm(n, fade = .8) {
  if (n === want && n) return; want = n; const id = ++seq; if (!ac) return; cur.forEach(p => { end(p, fade); delete dec[p.n]; }); cur = []; layK = 0; // 使い終わった曲はメモリから外す
  if (!n) return;
  const set = n === 'battle' ? ['battle', 'sorrow'] : [n]; Promise.all(set.map(buf)).then(B => { if (id !== seq) return; const at = ac.currentTime + .03; cur = set.map((m, i) => start(m, B[i], at, i ? 0 : 1, 0)); layer(layK); }).catch(() => { });
}
// 0 = 戦いだけ、1 = 哀しい層が入る、2 = ほとんど哀しい層だけ
export function layer(k) { layK = k; if (!ac || cur.length < 2) return; const t = ac.currentTime, L = [[1, 0], [.5, .8], [.16, 1.1]][Math.min(2, k)]; cur.forEach((p, i) => p.g.gain.setTargetAtTime(L[i], t, .9)); }
export function amb(n, fade = 1.5, level = 1) {
  if (n === airWant) return; airWant = n; if (!ac) return; if (air) { end(air, fade); air = null; } if (!n) return;
  buf(n).then(b => { if (airWant !== n || air) return; air = start(n, b, ac.currentTime + .02, level, fade); }).catch(() => { });
}
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
// 冒頭が終わったら、音を消してメモリを返す
export function close(s = 2) { bgm(null, s); amb(null, s); const a = ac; ac = null; want = airWant = air = null; cur = []; seq++; for (const o of [raw, dec, last]) for (const k in o) delete o[k]; if (a) setTimeout(() => a.close().catch(() => { }), s * 1700 + 200); }
