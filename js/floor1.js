// 1階のしかけ: 毎朝7時の宝箱、妖芯ガシャ、デイタチのミッション、妖のインク。日づけはどれも日本時間の朝7時で切りかわる
import { M, ITEM, stats, isFoe } from './data.js';
import { S, save, mon } from './save.js';
import { Q, chStart } from './story.js';
import { th } from './thumbs.js';
import { ic, tier, gl } from './icons.js';
import { sfx } from './audio.js';
import * as ON from './online.js';
import { open as sheet, rebind, shut, toast, has, modes, EIC } from './ui.js';
const DAY = 864e5, H2 = 72e5; // 朝7時(日本) = 協定世界時の22時
// ?? now は試験のときだけ差しかえる
export const clock = { now: () => Date.now() };
const day = () => Math.floor((clock.now() + H2) / DAY), week = (d = day()) => Math.floor((d + 3) / 7); // 月曜の朝7時から
const left = t => { const m = Math.max(1, Math.ceil((t - clock.now()) / 6e4)), h = m / 60 | 0, d = h / 24 | 0; return d ? `${d}日と${h % 24}時間` : h ? `${h}時間${m % 60}分` : `${m}分`; };
const nextDay = () => (day() + 1) * DAY - H2, nextWeek = () => ((week() + 1) * 7 - 3) * DAY - H2;
// 日づけから決まる乱数。同じ日なら、開きなおしても同じ中身になる
const seeded = s => { s = (s * 2654435761) >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const shuffle = (a, R) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const roll = (L, w, R = Math.random) => { let r = R() * L.reduce((s, x) => s + w(x), 0); for (const x of L) if ((r -= w(x)) < 0) return x; return L.at(-1); };
// デイタチが来るのは1章のあと
export const arrived = () => chStart(2) > 0 && S.d.prog >= chStart(2);
// もう敵として会える相手の「儀」だけを入れる
const pool = () => { const s = new Set([3, 6, 9]); for (const q of Q.slice(0, S.d.prog + 1)) for (const m of q.mobs) if (M[m] && !isFoe(m)) s.add(m); return [...s]; };
const goldBase = () => 400 + Math.min(S.d.prog, 60) * 60;

// ---- ごほうび: [種類, 数, 儀の番号] ----
const give = ([k, n, id]) => { const d = S.d; if (k === 'gold') d.gold += n; else if (k === 'gi') d.gi[id] = (d.gi[id] || 0) + n; else d.item[k] = (d.item[k] || 0) + n; };
const rName = ([k, n, id]) => k === 'gold' ? `${n}円` : k === 'gi' ? `${M[id].name}の儀` : ITEM[k].n;
const rPic = ([k, , id], c = '') => k === 'gi' ? th(id) : ic(k === 'gold' ? 'coin' : k, c);
const rChip = r => `<span class="rw">${rPic(r)}<b>${r[0] === 'gold' ? r[1] + '円' : r[0] === 'gi' ? M[r[2]].name + 'の儀' : '×' + r[1]}</b></span>`;

// ---- 記録と、日づけの切りかわり ----
const DAILY = [{ k: 'clear', n: 3, t: '何かのモードを3回クリアする', r: ['dango', 1] }, { k: 'summon', n: 1, t: 'モンスターを1体召喚する', r: ['ink', 1] }, { k: 'coop', n: 1, t: 'フレンドと協力プレイをする', r: ['core', 1] }];
// ウィークリーの候補: 印|数える物|回数|文|むずかしさ(1〜3)|出す条件。遊べないモードのものは出さない
const T3 = () => has().includes(102), MD = () => modes(), WK = [
  ['quest12', 'quest', 12, 'クエストを12回クリアする', 1], ['kill200', 'kill', 200, 'てきを200体たおす', 1], ['fchest5', 'fchest', 5, '1階の朝の宝箱を5回あける', 1], ['eat10', 'eat', 10, '力だんごを10こ食べさせる', 1], ['chest12', 'chest', 12, 'マップの宝箱を12こあける', 1], ['summon5', 'summon', 5, 'モンスターを5体召喚する', 1, T3], ['job5', 'job', 5, 'リス軍曹の依頼を5回こなす', 1, () => S.d.prog > 2], ['roam3', 'roam', 3, '探索から3回ぶじに帰る', 1, MD, 1],
  ['safe6', 'safe', 6, 'だれもたおれずにクエストを6回クリアする', 2], ['dodge40', 'dodge', 40, 'ぎりぎり回避を40回きめる', 2], ['daily10', 'daily', 10, 'デイリーミッションを10こ達成する', 2], ['quest25', 'quest', 25, 'クエストを25回クリアする', 2], ['forge2', 'forge', 2, 'ニードに装備を2つ作ってもらう', 2, () => has().includes(103)], ['boss4', 'boss', 4, 'ボスファイトで4回勝つ', 2, MD, 1], ['roam6', 'roam', 6, '探索から6回ぶじに帰る', 2, MD, 1], ['solo4', 'solo', 4, '5対5の対戦で4回勝つ', 2, MD, 1], ['double4', 'double', 4, 'ダブルバトルで4回勝つ', 2, MD, 1], ['gas3', 'gas', 3, '百鬼合戦で3回勝つ', 2, MD, 1],
  ['kill700', 'kill', 700, 'てきを700体たおす', 3], ['safe15', 'safe', 15, 'だれもたおれずにクエストを15回クリアする', 3], ['dodge120', 'dodge', 120, 'ぎりぎり回避を120回きめる', 3], ['bossH3', 'bossH', 3, 'ボスファイトの「本気」か「極み」で3回勝つ', 3, MD, 1], ['boss10', 'boss', 10, 'ボスファイトで10回勝つ', 3, MD, 1], ['vs12', 'vs', 12, '対戦で12回勝つ(どの種類でもいい)', 3, MD, 1]
].map(([id, k, n, t, h, on, md]) => ({ id, k, n, t, h, on, md })), WI = Object.fromEntries(WK.map(x => [x.id, x]));
const RW = { 1: () => [['gold', goldBase() * 3], ['dango', 3], ['ink', 3], ['core', 1]], 2: () => [['dango', 10], ['core', 3], ['ink', 5], ['scroll', 2]], 3: () => [['core', 10], ['yink', 1]] };
function pickWeek(w) { // 必ず10個: ふつう4、むずかしい4、とてもむずかしい2。遊べるモードのものを先に選び、同じ数え方は重ねない
  const R = seeded(w * 31 + 7), out = [], used = new Set(); for (const [h, n] of [[3, 2], [2, 4], [1, 4]]) { const A = shuffle(WK.filter(x => x.h === h && (!x.on || x.on())), R), md = A.filter(x => x.md).slice(0, n / 2), L = [...md, ...A.filter(x => !md.includes(x))], got = []; for (const pass of [0, 1]) for (const x of L) if (got.length < n && !got.includes(x) && (pass || !used.has(x.k))) { got.push(x); used.add(x.k); } const rs = shuffle(RW[h](), R); got.forEach((x, i) => out.push([x.id, rs[i % rs.length]])); }
  return out.reverse();
}
function sync() {
  const f = S.d.f1 ||= {}, D = day(), W = week(D), late = [];
  if (f.d !== D) { if (f.dc) DAILY.forEach((m, i) => { if (!f.dg?.[i] && (f.dc[m.k] || 0) >= m.n) late.push(m.r); }); f.d = D; f.dc = {}; f.dg = {}; }
  if (f.w !== W || !f.wl) { if (f.wl) f.wl.forEach(([id, r], i) => { if (WI[id] && !f.wg?.[i] && (f.wc?.[WI[id].k] || 0) >= WI[id].n) late.push(r); }); f.w = W; f.wc = {}; f.wg = {}; f.wl = arrived() ? pickWeek(W) : null; }
  if (late.length) { late.forEach(give); f.late = [...(f.late || []), ...late].slice(-14); } // 受け取り忘れは、なくさずに届ける
  if (late.length) save();
  if (f.g?.d !== D || f.g.v !== 2) f.g = { d: D, v: 2, L: lineup(D) }; return f;
}
const done = (c, m) => (c?.[m.k] || 0) >= m.n;
// できごとを数える。ミッションが達成になったら知らせる
export function ev(k, n = 1) { if (!arrived() || !(n > 0)) return; const f = sync(), hit = []; for (const m of DAILY) if (m.k === k && !done(f.dc, m) && (f.dc[k] || 0) + n >= m.n) { hit.push(m.t); if (k !== 'daily') f.wc.daily = (f.wc.daily || 0) + 1; } for (const [id] of f.wl || []) { const m = WI[id]; if (m?.k === k && !done(f.wc, m) && (f.wc[k] || 0) + n >= m.n) hit.push(m.t); } f.dc[k] = (f.dc[k] || 0) + n; f.wc[k] = (f.wc[k] || 0) + n; if (hit.length) setTimeout(() => toast(`ミッション達成！「${hit[0]}」${hit.length > 1 ? ` ほか${hit.length - 1}つ` : ''}`), 900); }
// クエストの結果。妖芯と力だんごの抽選もここ。返すのは結果画面に足す物
export const RATE = { core: [.01, .1], dango: [.08, .35] };
export function cleared(q, win, L, coop, B) {
  ev('kill', L.n); ev('chest', L.ch || 0); ev('dodge', B?.perfect || 0); if (!win) return []; const got = [], c = coop ? 1 : 0; ev('clear'); if (coop) ev('coop');
  if (q.roam) { ev('roam'); if (!coop) return got; } else { ev('quest'); if (!B?.dead) ev('safe'); if (q.bossf) { ev('boss'); if (q.hard) ev('bossH'); } else if (q.job) ev('job'); }
  if (Math.random() < RATE.core[c]) got.push(['core', 1]); if (Math.random() < RATE.dango[c]) got.push(['dango', c ? 2 : 1]); got.forEach(give); return got;
}
export function fought(kind, win) { if (win) { ev('clear'); ev('vs'); ev(kind); } }

// ---- 朝の宝箱 ----
const rank = n => id => (M[id].tier ?? 9) <= n;
export const boxReady = () => sync().box !== day();
function boxRoll() { const P = pool().filter(rank(2)), L = [['core', 1, 0, 15], ['dango', 1 + (Math.random() * 2 | 0), 0, 26], ['gold', Math.round(goldBase() * (1 + Math.random()) / 10) * 10, 0, 30], ['ink', 1, 0, 12]]; if (P.length) L.push(['gi', 1, P[Math.random() * P.length | 0], 25]); const a = roll(L, x => x[3]), b = roll(L.filter(x => x !== a), x => x[3]); return [a, b].map(x => x.slice(0, 3)); }
export function box() {
  const f = sync(); if (f.box !== day()) { f.box = day(); f.boxR = boxRoll(); f.boxR.forEach(give); ev('fchest'); save(); sfx('break'); setTimeout(() => sfx('rare'), 350); draw(1); } else draw(0);
  function draw(now) { sheet('朝の宝箱', `<div class="pn f1c"><h3>${now ? 'きょうの中身' : 'きょうは、もうあけた'}</h3><div class="f1r ${now ? 'pop' : ''}">${(f.boxR || []).map((r, i) => `<div style="--i:${i}">${rPic(r, 'xl')}<b>${rName(r)}</b><small>${r[0] === 'gold' || r[0] === 'gi' ? '' : '×' + r[1]}</small></div>`).join('')}</div><p>次に中身が入るのは、朝の7時。あと${left(nextDay())}</p><p style="font-size:12px;opacity:.85">妖芯、力だんご、お金、魔のインク、Cランクまでの「儀」の中から、毎日2つ入っている。</p></div>`); rebind({}); }
}

// ---- 妖芯ガシャ ----
const THEME = [['妖のインクの日', '妖のインクが、いつもの2倍出やすい'], ['儀の日', '「儀」が、いつもより出やすい'], ['だんごの日', '力だんごが、いつもより多い']];
function lineup(D) {
  const R = seeded(D * 17 + 3), t = D % 3, P = shuffle(pool(), R).sort((a, b) => M[b].tier - M[a].tier), star = P[R() * Math.max(1, Math.ceil(P.length / 4)) | 0], rest = shuffle(P.filter(i => i !== star), R).slice(0, 3), g = t === 1 ? 1.6 : 1, L = [['yink', 1, 0, t === 0 ? 8 : 4], ['gi', 1, star, 5 * g], ...rest.map(i => ['gi', 1, i, 9 * g]), ['dango', (t === 2 ? 3 : 1) + (R() * 2 | 0), 0, t === 2 ? 28 : 20], ['ink', 1 + (R() * 3 | 0), 0, 17], ['scroll', 1, 0, 8], ['gold', Math.round(goldBase() * (.8 + R() * .8) / 10) * 10, 0, 19]];
  // 力だんごは、もとの半分の確率。減った分は、ほかの物に比例して分ける
  const s = L.reduce((a, x) => a + x[3], 0), p = L.find(x => x[0] === 'dango')[3] / s; return L.map(x => [x[0], x[1], x[2], x[0] === 'dango' ? p / 2 : x[3] / s * (1 - p / 2) / (1 - p)]);
}
export function gacha(res) {
  const d = S.d, f = sync(), L = f.g.L, n = d.item.core || 0, [tn, td] = THEME[f.g.d % 3], star = L.find(x => x[0] === 'gi');
  sheet('妖芯ガシャ', `<div class="two l"><div class="pn"><h3>きょうの中身　<small style="color:var(--go)">${tn}</small></h3><p style="font-size:13px">${td}。<br>朝7時に入れかわる。あと${left(nextDay())}</p><div class="f1l">${L.map(r => `<div class="${r[0] === 'yink' || r === star ? 'hot' : ''}">${rPic(r)}<span><b>${rName(r)}</b><small>${r[0] === 'gi' ? `${EIC(M[r[2]].el)} ${tier(r[2])}` : r[0] === 'gold' ? '' : '×' + r[1]}</small></span><em>${(r[3] * 100).toFixed(1)}%</em></div>`).join('')}</div></div><div class="pn"><div class="have"><span>${ic('core')}<b>${n}</b><small>持っている妖芯(1回に1つ使う)</small></span></div><div class="row" style="margin-bottom:8px"><button class="go wi" data-a="g:1" style="flex:1" ${n >= 1 ? '' : 'disabled'}>1回まわす</button><button class="go wi" data-a="g:10" style="flex:1" ${n >= 10 ? '' : 'disabled'}>10回まわす</button></div>${res ? `<h3>出たもの</h3><div class="f1r pop ${res.length > 1 ? 'sm' : ''}">${res.map((r, i) => `<div class="${r[0] === 'yink' ? 'hot' : ''}" style="--i:${i}">${rPic(r, res.length > 1 ? 'lg' : 'xl')}<b>${rName(r)}</b><small>${r[0] === 'gold' || r[0] === 'gi' ? '' : '×' + r[1]}</small></div>`).join('')}</div>` : `<div style="text-align:center;padding:6px 0">${ic('yink', 'xl')}</div><p><b>妖のインク</b>は、仲間の能力を1つだけ1.5倍にする、とくべつなインク。</p><p style="font-size:12px;opacity:.85">妖芯は、クエストのクリアで1%、フレンドとの協力クエストで10%の確率で手に入る。朝の宝箱と、デイタチのミッションでももらえる。</p>`}</div></div>`);
  rebind({ g: k => { k = +k; const f = sync(); if ((d.item.core || 0) < k) return; d.item.core -= k; const out = Array.from({ length: k }, () => roll(f.g.L, x => x[3]).slice(0, 3)); out.forEach(give); save(); spin?.(); sfx('gong'); setTimeout(() => sfx(out.some(r => r[0] === 'yink') ? 'rare' : 'drop'), 260); gacha(out); } });
}
let spin = null; export const onSpin = f => { spin = f; };

// ---- デイタチのミッション ----
export const ready = () => { if (!arrived()) return 0; const f = sync(); return DAILY.filter((m, i) => !f.dg[i] && done(f.dc, m)).length + (f.wl || []).filter(([id], i) => WI[id] && !f.wg[i] && done(f.wc, WI[id])).length; };
export function missions(tab = 'd') {
  const f = sync(); if (!f.wl) f.wl = pickWeek(f.w); const late = f.late; f.late = null; const D = tab === 'd', L = D ? DAILY.map((m, i) => ({ m, i, r: m.r, c: f.dc, g: f.dg })) : f.wl.map(([id, r], i) => ({ m: WI[id], i, r, c: f.wc, g: f.wg })).filter(x => x.m), can = L.filter(x => !x.g[x.i] && done(x.c, x.m)).length; save();
  sheet('デイタチのミッション', `${late?.length ? `<p class="f1n">受け取り忘れを届けておいたよ: ${late.map(rName).join('、')}</p>` : ''}<div class="f1h"><p>${D ? '毎朝7時に新しくなる' : '月曜の朝7時に新しくなる'}。あと${left(D ? nextDay() : nextWeek())}</p>${can > 1 ? '<button class="go" data-a="all">まとめて受け取る</button>' : ''}</div><div class="ls">${L.map(({ m, i, r, c, g }) => { const v = Math.min(m.n, c[m.k] || 0), ok = v >= m.n, got = g[i], off = m.k === 'coop' && !(ON.on && ON.coopOpen()); return `<div class="li f1m ${got ? 'got' : ok ? 'ok' : ''}">${D ? '' : `<em class="h${m.h}">${'★'.repeat(m.h)}</em>`}<span>${m.t}<small>${off ? ON.on ? '2章を終えて、協力プレイが使えるようになると挑戦できる' : '友達との協力プレイは準備中。始まると挑戦できる' : `<i><u style="width:${v / m.n * 100}%"></u></i>${v}/${m.n}`}</small></span>${rChip(r)}${got ? '<strong>済</strong>' : `<button data-a="c:${i}" class="${ok ? 'go' : ''}" ${ok ? '' : 'disabled'}>${ok ? '受け取る' : 'まだ'}</button>`}</div>`; }).join('')}</div>`, { tabs: [['d', 'デイリー', D], ['w', 'ウィークリー', !D]] });
  const take = i => { const x = L.find(x => x.i === i); if (!x || x.g[i] || !done(x.c, x.m)) return 0; x.g[i] = 1; give(x.r); return 1; };
  rebind({ tab: t => missions(t), c: i => { if (take(+i)) { const x = L.find(x => x.i === +i); save(); sfx('rare'); toast(`${rName(x.r)}${x.r[0] === 'gold' ? '' : ' ×' + x.r[1]} を受け取った`); missions(tab); } }, all: () => { const k = L.filter(x => take(x.i)).length; if (k) { save(); sfx('rare'); toast(`${k}つ分のごほうびを受け取った`); missions(tab); } } });
}

// ---- 妖のインク: 仲間の能力を1つだけ1.5倍にする ----
export const YK = { hp: '体力', atk: '攻撃', def: '防御', spd: '速さ' };
export function yink(uid, back) {
  const u = mon(uid), d = S.d, a = stats({ ...u, yi: null }), fm = (k, v) => Math.round(k === 'spd' ? v * 10 : v);
  sheet(M[u.id].name + 'に妖のインク', `<div class="two l"><div class="pn" style="display:grid;place-items:center">${th(u.id, 'xl')}<div class="have"><span>${ic('yink')}<b>${d.item.yink || 0}</b><small>持っている数</small></span></div></div><div class="pn"><h3>1.5倍にする能力を1つ選ぶ</h3><div class="ls">${Object.keys(YK).map(k => `<button class="li" data-a="y:${k}" ${d.item.yink > 0 && u.yi !== k ? '' : 'disabled'}><b>${YK[k]}</b><span>${fm(k, a[k])} から <strong style="color:var(--go)">${fm(k, a[k] * 1.5)}</strong></span>${u.yi === k ? '<small>いま強めている</small>' : ''}</button>`).join('')}</div><p style="font-size:12px;opacity:.85">強くできるのは、1体につき1つの能力。${u.yi ? `もう一度使うと、「${YK[u.yi]}」の代わりに、選んだ能力が強くなる。` : ''}対戦では、効果が半分になる。</p></div></div>`);
  let ask = ''; rebind({ y: k => { if (!(d.item.yink > 0)) return; if (u.yi && ask !== k) { ask = k; return toast(`「${YK[u.yi]}」の強化は消える。よければ、もう一度押す`); } d.item.yink--; u.yi = k; save(); sfx('rare'); toast(`${M[u.id].name}の${YK[k]}が1.5倍になった！`); back(); }, x: back });
}

// ---- デイタチが来た日の会話 ----
export const HELLO = [[105, 'お客さま、受付を広げました。友達が来ましたので。', 'joy'], [106, 'はじめまして！ デイタチだよ。ミラスの友達で、毎朝7時に起きるイタチ！', 'joy'], [105, '早起きだけが、とりえです。'], [106, 'だけじゃないよ！ 毎日のミッションを3つと、一週間のミッションを10こ、用意して待ってるからね。', 'sad'], [106, 'できたら、ごほうびと、ハンコをポンッ！ 朝の宝箱も、わすれずにあけてね。', 'joy']];
