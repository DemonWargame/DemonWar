// 探索とボスファイト: 名前のついた街とフィールド、採集、時間で変わる出来事
import { M, HUM, BOSS, MAT, ITEM, nameOf } from './data.js';
import { Q, CH } from './story.js';
import { FIELD3 } from './mon100.js';
const hyp = Math.hypot, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
// 名前|種類|地図|出てくる章|相手|集まる素材|説明
const F = `ホタルビの森|野|forest|0|6,3,18,1,9|n,e|夜になると、しっぽの火がよく似合う森。はじめての探索にちょうどいい。
ササメキ竹林|野|bamboo|1|16,3,29,22,5|t,e|竹がずっとひそひそ話をしている。中身は、だいたい今日の天気。
ドロンコ湿原|野|swamp|2|8,37,13,40,2|w,n|長ぐつが三足はいる湿原。二足は、たぶん沼に取られる。
カサノシタ洞|野|shroom|2|12,26,15,53|d,e|巨大きのこの下に広がる、うす青い寝床。大きな声は禁止。
ムギワラ村|街|village|3|h1,h2,h3,51,7|iron,n|麦わらの匂いがする、のんびりした人間の村。
ヤマビコ銀嶺|野|snow|4|17,19,42,43|w,n|こだまが三日おくれで返ってくる雪山。
カイヤドリ島|野|island|4|44,30,41,47,40|w,t|貝がらの数だけ家がある島。引っこしが多い。
シオサイ港町|街|port|4|h5,h12,21,49|iron,w|潮の音と、値切る声が聞こえる港町。
ヨナキ墓原|野|grave|5|53,61,63,62,33|d,b|夜どおし、だれかが子守歌を歌っている墓原。
ヤグラ城下|街|castle|5|h6,h7,h8,34,38|iron,f|どの道も最後は城に着く町。帰り道だけ、むずかしい。
カワキ大砂海|野|desert|6|65,23,46,28,h12|e,f|砂の下に古い都がねむる。歩くとたまに屋根を踏む。
ハグルマ工業街|街|factory|6|h13,h14,24,68,54|iron,t|休み時間のない街。機械たちは、休みの意味を調べている。
ネムラズ中央街|街|city|7|h23,h24,55,64,60|iron,d|明かりの消えない都。星は、看板の数だけある。
クツワ地底坑|野|mine|7|27,67,11,34,h9|e,iron|ほりすぎて、反対側の空が見えたといううわさの坑道。
ヒガンバナ川原|野|blood|9|35,66,27,61,50|b,f|赤い花と赤い水。静かで、少しさびしい川原。
アサヤケ天苑|野|heaven|9|57,58,56,220|light,t|雲の上の庭園。ずっと朝なので、だれも二度寝できない。`;
// 敵のレベル。上の表の順。隊のレベルには合わせない。Lv100をこえる所は、育てきった隊のための場所
const FLV = [20, 27, 33, 39, 30, 45, 43, 37, 51, 48, 57, 53, 61, 65, 73, 69, /* ここから11章より後 */ 75, 81, 77, 87, 85, 91, 93, 83, 95, 101, 99, 107, 105, 103, 113, 109, 125, 135];
export const FIELDS = (F + '\n' + FIELD3.trim()).split('\n').map((l, i) => { const [name, kind, map, ch, mobs, mat, d] = l.split('|'); return { i, lv: FLV[i] ?? 100, name, kind, map, ch: +ch, mobs: mobs.split(',').map(m => /^\d+$/.test(m) ? +m : m).filter(m => M[m] || HUM[m] || BOSS[m]), mat: mat.split(','), d }; }).filter(f => f.mobs.length > 1 && f.ch < CH.length);
export const fieldQ = (f, lv) => ({ roam: 300, field: f.i, title: f.name, map: f.map, ch: Math.max(2, f.ch), lv, mobs: f.mobs, mat: f.mat, steps: [{ t: 'roam', text: f.name + 'を探索する', n: 1 }], pre: [], post: [], seed: 900 + f.i * 13, i: -1, job: 1, holy: f.map === 'heaven', out: [['リス軍曹', pick(['いい汗をかいたな。さあ、乗ってけ！', '荷物は足元に置くがいい。乗ってけ！', '夕飯に間に合うぞ。乗ってけ！'])]] });
// 物語で出会ったボス
export const BOSSES = []; for (const q of Q) for (const s of q.steps) if (s.t === 'boss' && BOSS[s.id] && !BOSSES.some(b => b.id === s.id) && !(q.series && s.id !== 217)) BOSSES.push({ id: s.id, ser: q.series ? 1 : 0, q: q.i, ch: q.ch, map: q.map, lv: q.lv, step: s, name: BOSS[s.id][0], holy: q.holy, hell: q.hell });
// 3つの強さ: 物語で最初に戦った時のレベル、その20上、その50上。強さの差はレベルだけでつける
export const BLV = [0, 20, 50];
export const bossQ = (b, lv, hard) => ({ bossf: b.id, hard, title: b.name, map: b.map, ch: Math.max(hard ? 4 : 1, b.ch), lv, mobs: [], also: b.id === 217 ? [203, 206, 208, 210, 211] : [220, ...(Q[b.q].mobs || [])].filter(m => M[m] || HUM[m] || BOSS[m]), arena: 21, seed: 700 + b.id, i: -1, job: 1, holy: b.holy, hell: b.hell, steps: [{ t: 'boss', id: b.id, mul: hard ? Math.max(46, b.step.mul || 46) : b.step.mul || 46, am: b.step.am, text: b.name + 'に挑む' }], pre: [], post: [] });
// ---- 探索中 ----
const MID = 150; // 中ボスが出る間かく(秒)
const G = { f: ['orb', '#ff7040', '火のたね'], w: ['crystal', '#40b0ff', '水の結晶'], e: ['rock', undefined, '力石'], t: ['crystal', '#ffe050', '雷の結晶'], d: ['crystal', '#9050ff', '闇の結晶'], b: ['crystal', '#ff4060', '血の結晶'], n: ['stump', undefined, '古い切り株'], iron: ['machine', undefined, '捨てられた機械'], light: ['orb', '#ffe890', '光のかけら'] };
export function roam(B, S) {
  const q = B.q, L = B.L, R = L.rooms, big = B.w.boss; S.can = 0; const need = q.roam; B.way = null; for (const r of R) r.cool = r.k === 'start' ? 20 : 0;
  const gather = r => { const k = pick(q.mat), g = G[k], [x, z] = B.spotIn(r, 1.3, .85), u = B.obj(g[0], x, z, { hp: 5, name: g[2], noai: 1, c: g[1], gat: 1, s: g[0] === 'stump' || g[0] === 'machine' ? .8 : .9, onDie: () => { const n = B.matN(2 + (Math.random() * 2 | 0)), T = B.loot.mat; T[k] = (T[k] || 0) + n; B.hk.toast?.(`${MAT[k]} ${n}つ`); B.hk.sfx('drop'); B.loot.exp += Math.round(6 + q.lv * 1.6); if (Math.random() < .12) { B.loot.item.ink = (B.loot.item.ink || 0) + 1; } S.got = (S.got || 0) + 1; B.later(rnd(50, 90), () => !B.over && gather(pick(R.filter(v => hyp(v.x - B.lead.x, v.z - B.lead.z) > 22).concat(r)))); } }); return u; };
  for (const r of R) { gather(r); if (r.k !== 'start' && Math.random() < .6) gather(r); } if (L.chests) L.chests.forEach(c => B.chest(c.r, [c.x, c.z])); else R.filter(r => r.k !== 'start').sort(() => Math.random() - .5).slice(0, 5).forEach(r => B.chest(r));
  const boss = () => { const id = pick(q.mobs.filter(m => M[m])) || q.mobs[0], u = B.add(id, 1, big.x, big.z, { elite: 1, nushi: 0, k: 1.5, mul: 13, am: 1.2, name: q.title + 'の主', grp: -1 }); u.main = 1; S.boss = u; const od = u.onDie; u.onDie = () => { od?.(u); B.hk.toast?.('この地の主をたおした！'); B.loot.gold += 200 + q.lv * 25; B.loot.item.scroll = (B.loot.item.scroll || 0) + 1; B.loot.item.dango = (B.loot.item.dango || 0) + 1; }; }; boss();
  // 中ボス: 探索の時間で MID 秒ごとに1体。主人公たちから少しはなれた場所に出る。3体残っていたら、まだ戦っていない古い1体と入れかわる
  let mids = [], mn = 0; const midIn = () => {
    const P = [B, ...(B.pl || [])].map(p => p.lead).filter(Boolean), D = r => Math.min(...P.map(p => hyp(r.x - p.x, r.z - p.z))); mids = mids.filter(u => u.hp > 0 && !u.gone);
    if (mids.length > 2) { const o = mids.find(u => !u.act); if (o) { mids = mids.filter(u => u !== o); B.remove(o); } }
    const far = R.filter(r => r.k !== 'start' && r !== big && D(r) > 20), free = far.filter(r => mids.every(u => hyp(u.x - r.x, u.z - r.z) > r.r)), r = pick((free.length ? free : far.length ? far : R).sort((a, b) => D(a) - D(b)).slice(0, 3)), [x, z] = B.spotIn(r, 1.5, .5);
    const L0 = q.mobs.filter(m => M[m]), L1 = L0.filter(m => m !== S.boss.id && mids.every(u => u.id !== m)), id = pick(L1.length ? L1 : L0.length ? L0 : q.mobs), n = B.team.length;
    const u = B.add(id, 1, x, z, { elite: 1, mid: 1, k: 1.35, mul: 8 * (n < 2 ? .4 : n < 3 ? .6 : 1), am: n < 2 ? .9 : 1.12, name: '中ボス ' + nameOf(id), grp: -2 - mn }); mids.push(u);
    u.onDie = () => { B.hk.toast?.(`${u.name}をたおした！`); B.loot.gold += 100 + q.lv * 12; B.loot.item.ink = (B.loot.item.ink || 0) + 1; B.loot.item.dango = (B.loot.item.dango || 0) + 1; };
    B.fx.shock(x, z, 5, u.el, { d: .8 }); B.hk.sfx('nushi'); return `${r.name ? r.name + 'に、' : ''}${u.name}があらわれた！`;
  };
  let tk = 0; S.tick = dt => {
    const t = B.t - S.t0; if ((tk -= dt) < 0) { tk = .8; for (const r of R) { const Z = B.zn(r); if (Z.bag.length || B.mobsOf(Z).length) { r.cool = 75; continue; } /* 全部たおした場所には、しばらくしてから次の群れが来る */ if ((r.cool -= .8) <= 0 && !B.isIn(Z)) B.group(r, 3 + (Math.random() * 2 | 0)); } }
    let w = ''; if (t >= (mn + 1) * MID) { mn++; w = midIn(); B.hk.tip?.(w + ' 地図の赤い星が目じるし', 5); }
    const s = Math.max(0, Math.ceil(need - t)); if (s !== S.ls) { S.ls = s; B.hk.goal?.({ t: 'roam', text: q.title, right: s ? `帰れるまで ${s / 60 | 0}:${String(s % 60).padStart(2, '0')}` : 'いつでも帰れる', now: 1, n: 1 }); if (!s && !S.can) { S.can = 1; B.hk.tip?.(w + (w && ' ') + 'いつでも家に帰れるようになった。続けてもいい', 5); B.hk.sfx('step'); } }
  };
}
