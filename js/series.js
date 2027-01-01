// 女神戦: 右の羽 → 左の羽 → 女神。続けて戦い、使ったキャラは次から使えず、最後に女神にあやつられる
import { S } from './save.js';
export const PARTY = [5, 5, 7];
// base: 物語なら、そのクエスト(勝った時に話が進む)。ボスファイトなら {bossf:1, hard}
export function serParts(base, lv, hard = 0) {
  const st = !base.bossf, m = 1, am = 1, sd = { t: 'boss' }, c = { ch: 10, holy: 1, arena: 21, n: 1, mobs: [220], pre: [], post: [], i: -1, si: st ? base.i : -1, job: st ? undefined : 1, hard, puppet: 0 };
  const P = (ser, o, steps) => ({ ...c, ser, ...o, steps: steps.map(s => ({ ...sd, ...s, am: am * (s.am || 1), mul: s.mul * m })) });
  return [
    P(0, { title: '女神戦', map: 'corridor', lv: Math.max(1, lv - 2), team: 'left', seed: 914, pre: base.pre || [] }, [{ id: 214, mul: 46, text: '右の補佐L・ミギリアをたおせ' }]),
    P(1, { title: '女神戦　左の羽', map: 'corridor', lv: Math.max(1, lv - 2), team: 'right', seed: 913 }, [{ id: 213, mul: 46, text: '左の補佐R・ヒダリネをたおせ' }]),
    P(2, { ...(st ? { i: base.i, no: base.no, end: base.end, gift: base.gift, join: base.join, post: base.post } : { bossf: 217, title: '女神戦' }), title: '女神戦　創造女神', map: 'throne', lv, team: 'seven', raid: 1, arena: 22, seed: 217, also: [203, 206, 208, 210, 211] }, [{ id: 215, mul: 35, am: .92, text: '創造女神オリジナに挑め' }, { id: 216, mul: 35, am: .92, text: 'オリジナ・千眼をやぶれ' }, { id: 217, mul: 40, hx: 2.5, am: .92, text: 'あやつり主オリジナを倒せ' }, ...(st ? (base.steps || []).filter(s => s.t === 'scene') : [])])
  ];
}
// いまの連戦。途中の結果は、最後まで勝つまでためておく
export const SR = { on: 0, parts: null, used: [], loot: null, lv: 0 };
export function serStart(base, lv, hard) { SR.parts = serParts(base, lv, hard); SR.used = []; SR.loot = null; SR.on = 1; SR.base = base; return SR.parts[0]; }
export function serEnd() { SR.on = 0; SR.parts = null; SR.used = []; SR.loot = null; }
export const serBan = () => new Set(SR.used.flat());
// 途中の戦いで手に入れた物を足し合わせる
export function serSum(o, L) { if (!o) return L; o.exp += L.exp; o.gold += L.gold; o.n += L.n; o.ch = (o.ch || 0) + (L.ch || 0); for (const k of ['item', 'mat', 'kills']) for (const i in L[k]) o[k][i] = (o[k][i] || 0) + L[k][i]; for (const g of L.gi) if (!o.gi.includes(g)) o.gi.push(g); return o; }
export function serAdd(L) { SR.loot = serSum(SR.loot, L); }
export const thralls = () => SR.used.map(l => l.map(u => S.d.box.find(m => m.u === u)).filter(Boolean));
