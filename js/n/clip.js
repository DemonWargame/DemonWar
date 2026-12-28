// 追加した章のムービー。本人が見て決めた映像を、そのまま流す。音は別のファイルを同時に鳴らす
import { clip, bgm } from '../audio.js';
export const CLIPS = { 221: 1, 222: 1, 223: 1, 224: 1, 225: 1, 226: 1, 227: 1, 228: 1, 229: 1, 230: 1, 231: 1, 232: 1, 233: 1, open: 1, four: 1, hook: 1 };
export class Clip {
  constructor(app, k, done) {
    this.done = done; const e = this.el = document.createElement('div'); e.className = 'clip'; e.innerHTML = `<video muted playsinline webkit-playsinline preload="auto" src="mv/${k}.mp4"></video><button id="fskip">スキップ ▶▶</button>`; app.append(e); const v = this.v = e.firstChild; v.muted = true; this.a = clip(`mv/${k}.mp3`); this.sb = { remove: () => this.kill() }; bgm(null, .3);
    e.lastChild.addEventListener('pointerdown', x => { x.preventDefault(); x.stopPropagation(); this.end(); }); e.lastChild.addEventListener('click', () => this.end()); v.addEventListener('ended', () => this.end()); v.addEventListener('error', () => this.end()); this.w = setTimeout(() => { if (!v.currentTime) this.end(); }, 9000);
    const snd = () => { if (this.a.ok && !this.sn && !v.paused) { this.sn = 1; this.a.start(v.currentTime); } }; v.addEventListener('playing', snd); v.addEventListener('waiting', () => { this.sn = 0; this.a.stop && 0; }); Promise.race([this.a.ready, new Promise(r => setTimeout(r, 2500))]).then(() => { if (!this.dead) v.play().then(snd).catch(() => this.end()); }); this.a.ready.then(snd);
  }
  step() { } kill() { if (this.gone) return; this.gone = 1; clearTimeout(this.w); this.a.stop(); this.v.pause(); this.v.removeAttribute('src'); this.v.load(); this.el.remove(); }
  end() { if (this.dead) return; this.dead = 1; this.kill(); this.done?.(); }
}
