// 物語の文を、ゲームで使う形に直す
import A from './story1.js';
import B2 from './story2.js';
import B3 from './story3.js';
import B4, { END, PULL } from './story4.js';
import { HUM } from './data.js';
export const CH = ['尾に火がついた日', '仲間がほしい', '白い糸くず', '人間がきた', '海をわたる理由', '人の国へ', '女神の工房', 'まばたきをしない王', '裏切りの鐘', '地獄と天国', '世界をつくった人', '「おしまい」のつづき', '名前どろぼう', '墨の海', '前のページ', '八本のしっぽ', '悪いキツネのものがたり', '紙さま', '巻物の蔵', '全員集合', 'つづく'];
const WHO = { k: 1, r: 101, t: 102, n: 103, l: 104, m: 105, g: 'g', o: 'o', c: 'c' };
// 話す人のあとの印は表情: ^ は笑顔、! は強い顔(おどろく、どなる、こまる)
const MOOD = { '^': 'joy', '!': 'sad' }, face = w => MOOD[w.at(-1)] ? [w.slice(0, -1), MOOD[w.at(-1)]] : [w];
const id = s => /^\d+$/.test(s) ? +s : s;
function build(txt) {
  const out = []; let q = null, buf = []; const end = () => { if (q) { q.post = buf; out.push(q); } buf = []; };
  for (const l0 of txt.trim().split('\n')) {
    const l = l0.trim(); if (!l) continue;
    if (l[0] === '~') { const i = l.indexOf(':'), [w, md] = face(l.slice(1, i)); (q.steps.at(-1).bark ||= []).push([WHO[w] ?? (/^\d+$/.test(w) ? +w : w), l.slice(i + 1), md]); continue; }
    if (l[0] === '#') { end(); const [ch, n, map, lv, mobs, o = ''] = l.slice(1).split('|'); q = { ch: +ch, title: n, map, lv: +lv, mobs: mobs.split(',').map(id), steps: [] }; for (const e of o.split(';')) { const [k, v] = e.split('='); if (k) q[k] = /^[\d.]+$/.test(v) ? +v : v; } }
    else if (l[0] === '>') { const [c, text] = l.slice(1).split('|'), p = c.split(' '), s = { t: p[0], text }; const kv = p.filter(x => x.includes('=')), a = p.slice(1).filter(x => !x.includes('=')); for (const e of kv) { const [k, v] = e.split('='); s[k] = +v; } if (s.t === 'kill') { s.n = +a[0]; if (a[1]) s.ids = a[1].split(',').map(id); } if (s.t === 'elite') { s.id = id(a[0]); s.name = a[1]; } if (s.t === 'collect') { s.n = +a[0]; s.it = a.slice(1).join(' '); } if (s.t === 'break') { s.n = +a[0]; s.it = a[1]; s.o = a[2]; } if (s.t === 'seal') s.n = +a[0]; if (s.t === 'guard') { s.d = +a[0]; s.it = a[1]; s.o = a[2] || 'shrine'; if (a[3]) s.ids = a[3].split(',').map(id); } if (s.t === 'talk' || s.t === 'escort') { s.npc = id(a[0]); s.name = a[1]; } if (s.t === 'boss') s.id = +a[0]; if (s.t === 'versus' || s.t === 'remember') s.n = +a[0]; if (s.t === 'choice') { s.opts = l.slice(8).split('|'); s.text = '三つの中から、えらべ'; } if (s.t === 'write') s.word = a[0]; if (s.t === 'scene') { s.name = a[0]; s.ids = a[1] ? a[1].split(',').map(id) : []; } if (!q.steps.length) q.pre = buf; else if (buf.length) s.say = buf; buf = []; q.steps.push(s); }
    else { const i = l.indexOf(':'), [w, md] = face(l.slice(0, i)); let who = WHO[w] ?? (w === '*' ? 0 : /^\d+$/.test(w) ? +w : w), t = l.slice(i + 1); if (who === 'g' && /^部下の声:/.test(t)) { who = '部下の声'; t = t.slice(5); } buf.push([who, t, md]); }
  } end(); return out;
}
export const Q = [...build(A), ...build(B2), ...build(B3), ...build(B4)];
const lines = t => t.trim().split('\n').map(l => { const i = l.indexOf(':'), [w, md] = face(l.slice(0, i)); return [WHO[w] ?? (w === '*' ? 0 : /^\d+$/.test(w) ? +w : w), l.slice(i + 1), md]; });
export const ENDING = lines(END), HOOK = lines(PULL);
for (const q of Q) if (q.ch > 0 && !q.arena) { const k = q.ch < 2 ? 1.2 : 1.5; q.n = (q.n || 6) + (q.ch > 2 ? 2 : 1); for (const s of q.steps) { if (s.t === 'kill') s.n = Math.round(s.n * k); if (s.t === 'guard') s.d = Math.round(s.d * 1.2); if (s.t === 'elite' && q.ch > 1) s.mul = (s.mul || 9) * 1.25; } }
Q.forEach((q, i) => { q.i = i; q.seed = 11 + i * 7; q.no = Q.filter(p => p.ch === q.ch).indexOf(q) + 1; if (q.gift) { const g = {}; for (const e of q.gift.split(',')) { const m = e.match(/^(\D+)(\d+)$/); g[m[1]] = +m[2]; } q.gift = g; } for (const s of q.steps) if (s.t === 'boss' && !s.pre) s.last = 1; });
// 物語を初めて進めているときの、次の話の予告に使う
export const epNo = q => q.ch ? `${q.ch}-${q.no}` : '序章';
export const chStart = c => Q.findIndex(q => q.ch === c);
export const TRUTH = Q.findIndex(q => q.flag === 'truth'), TONER = Q.findIndex(q => q.npc === 't'), ROU = Q.findIndex(q => q.npc === 'l'), NEED = Q.findIndex(q => q.npc === 'n'); // ここをクリアすると仲間になる
// くり返し遊べる依頼
const J = ['落とし物さがし', 'あばれ者しずめ', 'こわれ物しまつ', '見はり番'];
export function jobs(prog) { const o = []; for (let i = 0; i < 6; i++) { const top = Math.min(Q.length - 2, Math.max(1, prog - 1)), b = Q[Math.max(1, top - i * 3)]; if (!b || o.some(x => x.base === b.i) || b.arena) continue; const k = (b.i + i) % 4, kill = { t: 'kill', n: 9, text: '暴れるモンスターをしずめろ' }, S = [[{ t: 'collect', n: 6, it: '落とし物', text: '落とし物を集めろ' }, kill], [kill, { t: 'kill', n: 10, text: '奥の群れをしずめろ' }], [{ t: 'break', n: 4, it: '古い機械', o: 'machine', text: '古い機械を壊せ' }, kill], [{ t: 'guard', d: 70, it: '森のほこら', o: 'shrine', text: 'ほこらを守れ' }, kill]][k]; const el = b.mobs.filter(m => !HUM[m] && m !== 220); if (el.length) S.push({ t: 'elite', id: el[i % el.length], name: 'お尋ね者', mul: 13, text: 'お尋ね者をつかまえろ' }); o.push({ job: 1, base: b.i, ch: b.ch, title: J[k], map: b.map, lv: b.lv, mobs: b.mobs, n: 6, steps: S.map(s => ({ ...s })), pre: [], post: [], holy: b.holy, hell: b.hell, puppet: b.puppet, seed: 500 + b.i * 3 + i }); } return o; }
export const NAME = { c: '語り', g: 'ゴンゾ隊長', o: '女神オリジナ' };
