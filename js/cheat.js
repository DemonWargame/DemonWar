// チート垢(バグ確認用の専用URLだけで読む)。画面の上の「チート」から開く
import { M, MAT, MAXLV, isFoe } from './data.js';
import { S, opt, save, addMon, fresh } from './save.js';
const G = window.GAME, F1 = G.F1, DAY = 864e5; let add = 0;
// ふえた分だけ足す。いまの進みぐあいは変えない
export function rich() {
  const d = S.d; d.gold = 9999999; for (const k in fresh().item) d.item[k] = 99; for (const k in MAT) d.mat[k] = 999; d.gi ||= {}; d.rgi ||= {};
  for (const i of Object.keys(M).map(Number)) if (!isFoe(i)) { d.gi[i] = 9; d.rgi[i] = 3; } save();
}
export function mons() { const d = S.d, h = new Set(d.box.map(u => u.id)); for (const i of Object.keys(M).map(Number)) if (!isFoe(i) && !h.has(i)) addMon(i); for (const u of d.box) { u.lv = MAXLV; u.exp = 0; u.star = 5; } save(); }
export function full() { G.setup(G.Q.length); Object.assign(S.d.flags, { pro: 1, tut: 1, how6: 1, elem: 1, hell: 1, job: 1 }); mons(); rich(); }
if (!S.d.box.length) full();

const css = document.createElement('style'); css.textContent = `#ctB{position:absolute;top:max(4px,env(safe-area-inset-top));left:36%;transform:translateX(-50%);z-index:90;font-size:12px;padding:3px 12px;min-height:0;border:2px solid #ff6ab0;background:#2a1020;color:#fff;border-radius:8px;opacity:.85}
#hud:not([hidden])~#ctB{top:auto;bottom:max(4px,env(safe-area-inset-bottom))}
#ctP{position:absolute;inset:0;z-index:91;background:#000a;display:flex;align-items:center;justify-content:center}#ctP[hidden]{display:none}#ctP>div{box-sizing:border-box;width:min(560px,92%);max-height:90%;overflow:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;background:#2a1020;border:2px solid #ff6ab0;border-radius:12px;padding:12px;color:#fff}#ctP h3{margin:0 0 6px}#ctP p{font-size:12px;margin:6px 0}#ctP .g{display:grid;grid-template-columns:1fr 1fr;gap:6px}#ctP button{font-size:13px;padding:8px;min-height:40px;border:1px solid #ff6ab0;background:#45203a;color:#fff;border-radius:8px}#ctP button.on{background:#ff6ab0;color:#200}`;
document.head.append(css);
const app = document.querySelector('#app'), b = document.createElement('button'), p = document.createElement('div'); b.id = 'ctB'; b.textContent = 'チート'; p.id = 'ctP'; p.hidden = true; app.append(b, p);
const home = () => G.mode === 'home' && !G.busy, T = [['god', '無敵'], ['onehit', '一撃で倒す'], ['skip', '会話と演出を飛ばす']], N = [['full', '全部クリア済み・全部そろえる'], ['jump', '章とクエストを選んで始める'], ['mons', '全モンスターをLv100・星5に'], ['rich', 'お金とアイテムを満タンに'], ['zero', '最初の状態に戻す'], ['day', `日づけを1日進める`]];
function draw(msg = '') {
  p.innerHTML = `<div><h3 style="display:flex;justify-content:space-between;align-items:center">チート<button data-n="x">閉じる</button></h3><div class="g">${T.map(([k, n]) => `<button data-o="${k}" class="${opt[k] ? 'on' : ''}">${n}: ${opt[k] ? 'オン' : 'オフ'}</button>`).join('')}${N.map(([k, n]) => `<button data-n="${k}">${n}${k === 'day' && add ? `(いま+${add}日)` : ''}</button>`).join('')}</div><p>${msg || 'データを変えるボタンは、家にいる時だけ使える。戦いの途中は、一時停止の画面に「クリアする」「目的を飛ばす」がある。'}</p></div>`;
}
b.onclick = () => { draw(); p.hidden = false; };
p.onclick = e => {
  if (e.target === p) return p.hidden = true; const t = e.target.closest('button'); if (!t) return; const o = t.dataset.o, n = t.dataset.n;
  if (o) { opt[o] = !opt[o]; return draw(); } if (n === 'x') return p.hidden = true;
  if (!home()) return draw('いまは使えない。家に帰ってから押してほしい。');
  if (n === 'jump') { p.hidden = true; return G.jump(); }
  if (n === 'day') { add++; const n0 = Date.now; F1.clock.now = () => n0() + add * DAY; draw('日づけを進めた。朝の宝箱、ガシャ、ミッションが入れかわる。ページを開き直すと今日に戻る。'); return G.goHome(G.home.floor); }
  ({ full, mons, rich, zero: () => { Object.assign(S.d, fresh()); addMon(1, { lv: 1, story: 1 }); save(); } })[n](); if (n === 'zero') return location.reload(); draw('できた。'); G.goHome(G.home.floor);
};
