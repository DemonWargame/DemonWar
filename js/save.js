// セーブ。端末のブラウザに保存し、使えるときは本人専用のクラウド控えも取る。チート中は別の入れ物を使う
import { M, MAXLV, expNext, GEAR, roleOf } from './data.js';
const T = window.BUILD === 'trial' ? 't' : window.BUILD === 'new' ? 'n' : window.BUILD === 'try' ? 'f' : '', KEY = 'riq2-save' + T, CKEY = 'riq2-cheat' + T, OKEY = 'riq2-opt' + T;
const rd = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }, clone = x => JSON.parse(JSON.stringify(x));
export const fresh = () => ({ v: 2, v5: 1, at: 0, uid: 1, prog: 0, gold: 0, box: [], team: [], teamR: [], team7: [], item: { scroll: 0, ink: 0, cink: 0, drug: 0, dango: 0, onigiri: 2, yink: 0, core: 0 }, mat: {}, gi: {}, rgi: {}, known: {}, gear: {}, seen: {}, words: {}, flags: {}, vs: [], rank: { rp: 0, w: 0, l: 0, hi: 0 }, name: '', bw: {}, fd: {}, plays: 0, time: 0, kills: 0 });
// 持てる数の上限。書いていない物は上限なし。もう上限より多く持っている人からは減らさない
export const HOLD = { onigiri: 100 };
export const room = k => Math.max(0, (HOLD[k] ?? Infinity) - (S.d.item[k] || 0));
export const putItem = (k, n) => { const a = Math.min(n, room(k)); S.d.item[k] = (S.d.item[k] || 0) + a; return a; };
export const opt = Object.assign({ bgm: .5, se: .7, q: 1, cam: 1, cheat: false, skip: false, god: false, onehit: false }, rd(OKEY) || {});
/* 製品版ではチートを使わない。テストの時だけ、開いたあとに opt を直接変える */
opt.cheat = opt.skip = opt.god = opt.onehit = false;
export const saveOpt = () => wr(OKEY, opt);
import { palFix } from './paldata.js';
function fix(s) {
  if (!s || typeof s !== 'object' || !Array.isArray(s.box)) return null; palFix(s); const f = fresh(), o = { ...f, ...s, item: { ...f.item, ...s.item }, rank: { ...f.rank, ...s.rank } };
  o.box = o.box.filter(u => u && M[u.id]).map(u => ({ ...u, exp: +u.exp || 0, star: Math.max(0, Math.min(5, u.star | 0)), eq: { w: GEAR[u.eq?.w] ? u.eq.w : null, a: GEAR[u.eq?.a] ? u.eq.a : null }, lv: Math.min(MAXLV, Math.max(1, u.lv | 0)) }));
  for (const k in o.item) o.item[k] = Math.max(0, o.item[k] | 0); o.gold = Math.max(0, o.gold | 0); o.prog = Math.max(0, o.prog | 0); const ids = new Set(o.box.map(u => u.u)); for (const [k, n] of [['team', 5], ['teamR', 5], ['team7', 7]]) o[k] = (o[k] || []).filter((i, j, a) => ids.has(i) && a.indexOf(i) === j).slice(0, n); if (!s.v5) { for (const u of o.box) u.sk = roleOf(u) === 'H' ? 'cure' : 'own'; o.rgi ||= {}; } for (const g of [o.gi, o.rgi]) for (const i in g) if (!((g[i] | 0) > 0) || !M[i]) delete g[i]; if (!o.team.length) o.team = o.box.slice(0, 5).map(u => u.u); return o;
}
let real = fix(rd(KEY)), box = fix(rd(CKEY));
export const S = { get d() { return opt.cheat ? (box ||= clone(real || fresh())) : (real ||= fresh()); } };
export const hasReal = () => !!real && real.at > 0;
export function setCheat(on) { opt.cheat = on; if (on) { box = clone(real || fresh()); wr(CKEY, box); } saveOpt(); }
export function resetReal() { real = fresh(); wr(KEY, real); }
let bad = false; export const saveBroken = () => bad;
export function save() { S.d.at = Date.now(); bad = !(opt.cheat ? wr(CKEY, box) : wr(KEY, real)); if (!opt.cheat) push(); return !bad; }
// 仲間は300体まで。物語で加わる仲間だけは、いっぱいでも必ず入る
export const BOXMAX = 300, boxFull = () => S.d.box.length >= BOXMAX;
export function addMon(id, o = {}) { const d = S.d, u = { u: d.uid++, id, lv: 1, exp: 0, star: 0, eq: {}, ...o }; if (!u.story && !u.rare && !u.iv) { const r = () => Math.round(90 + Math.random() * 20) / 100; u.iv = { hp: r(), atk: r(), def: r(), spd: r() }; } u.sk = roleOf(u) === 'H' ? 'cure' : 'own'; d.box.push(u); d.seen[id] = 2; if (d.team.length < 5) d.team.push(u.u); return u; }
export const mon = i => S.d.box.find(u => u.u === i); export const team = (k = 'team') => S.d[k].map(mon).filter(Boolean);
export function addExp(u, e) { let up = 0; if (u.lv >= MAXLV) return 0; u.exp += Math.round(e); while (u.lv < MAXLV && u.exp >= expNext(u.lv)) { u.exp -= expNext(u.lv); u.lv++; up++; } if (u.lv >= MAXLV) u.exp = 0; return up; }
// ---- 引きつぎコード ----
// どの版も「RQ2.」+ base64 の同じ形。チート垢の物だけ頭を「RQ2C.」にして、読みこむ前の確認でそう分かるようにする
export function exportCode() { const b = new TextEncoder().encode(JSON.stringify(real || fresh())); let s = ''; for (const c of b) s += String.fromCharCode(c); return 'RQ2.' + btoa(s); }
// コードを読むだけで、まだ保存しない。前後によけいな文や改行があってもよい。返す物: { d, cheat } か { err: 'none' | 'cut' | 'empty' }
export function readCode(t) {
  const m = String(t || '').replace(/[\s\u200b-\u200d\u2060\ufeff]/g, '').match(/RQ2(C?)\.([\w+/-]*)/); if (!m) return { err: 'none' };
  try { const d = fix(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(m[2].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))))); return !d ? { err: 'cut' } : d.box.length ? { d, cheat: !!m[1] } : { err: 'empty' }; } catch { return { err: 'cut' }; }
}
// 読んだデータに入れかえる。端末に保存できなかったときは false
export function useCode(d) {
  real = d; real.at = Math.max(Date.now(), (net?.last || 0) + 1); cloud.found = null;
  // ログイン中はそのアカウントのデータにする。ログイン前なら持ち主なしにして、次のログインでどちらを使うか聞く(前の人のデータとしてよけられないように)
  if (net) wr(NKEY, net.uid); else try { localStorage.removeItem(NKEY); } catch { } bad = !wr(KEY, real); push(); if (net) netPush(1); return !bad;
}
// クラウド控え(claude.ai で開いたとき、本人だけが読める場所)
let doc = null, busy = false, again = false; export const cloud = { state: 'なし', found: null, on: null, saved: 0, fail: false, mark: null };
// オンライン専用ページの保存先(Googleアカウント)。別の端末で進んだときは、どちらで続けるかを聞く
let net = null, pt = 0; const NKEY = KEY + '-who';
export async function cloudUse(a) {
  cloudOff(); const n = net = { ...a, last: 0, ready: false }; const v = await a.get(); if (net !== n) return; const o = v && (() => { try { return fix(JSON.parse(v.json)); } catch { return null; } })(); n.last = v?.at || 0; cloud.saved = n.last; cloud.fail = false; const who = rd(NKEY), stale = who && who !== a.uid;
  // 前に別のアカウントで遊んでいた端末: その人のデータを混ぜない。念のため別の名前で残しておく
  if (stale && real?.box?.length) { wr(KEY + '-bak', real); real = fresh(); wr(KEY, real); if (!o) wr(NKEY, a.uid); }
  const mine = real?.at || 0; n.ready = true;
  if (o && (who !== a.uid ? o.at !== mine : o.at > mine + 1000)) { if (!mine || !real?.box?.length) { real = o; wr(KEY, real); wr(NKEY, a.uid); cloud.loaded?.(); } else { cloud.found = o; cloud.on?.(); } } else { wr(NKEY, a.uid); netPush(1); }
  a.watch(v => { if (net !== n || !n.ready || !v || v.at <= n.last || cloud.found) return; const o = (() => { try { return fix(JSON.parse(v.json)); } catch { return null; } })(); n.last = v.at; if (o && o.at !== real?.at) { cloud.found = o; cloud.on?.(); } });
}
export const cloudReady = () => !!net?.ready;
export function cloudOff() { clearTimeout(pt); pt = 0; net = null; cloud.found = null; cloud.saved = 0; cloud.fail = false; }
function netPush(now) { if (!net?.ready || cloud.found || !real?.at) return; if (!now) { pt ||= setTimeout(() => { pt = 0; netPush(1); }, 4000); return; } clearTimeout(pt); pt = 0; const n = net, at = real.at; if (at <= n.last) return; const old = n.last; n.last = at; return n.set({ at, json: JSON.stringify(real) }).then(() => { if (net === n) { cloud.saved = Date.now(); cloud.fail = false; cloud.mark?.(); } }, () => { if (net === n) { cloud.fail = true; cloud.mark?.(); } if (n.last === at) n.last = old; if (net === n) pt ||= setTimeout(() => { pt = 0; netPush(1); }, 20000); }); }
cloud.flush = () => netPush(1); addEventListener('visibilitychange', () => { if (document.hidden) netPush(1); }); addEventListener('pagehide', () => netPush(1));
export async function cloudStart() { try { if (T || !window.claude?.use) return; const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return; const id = await user.id(); if (!id) return; doc = db.doc('data/users/' + id + '/save2'); const s = await doc.get(); if (s.metadata?.fromCache && !s.exists) { doc = null; return; } cloud.state = 'あり'; if (s.exists) { const o = fix(JSON.parse(s.data().json)); if (o && o.at > (real?.at || 0) + 1000) { cloud.found = o; cloud.on?.(); return; } } push(); } catch { doc = null; } }
export function cloudTake(y) { if (y && cloud.found) { real = cloud.found; wr(KEY, real); } cloud.found = null; if (net) { wr(NKEY, net.uid); if (!y) { real.at = Date.now(); wr(KEY, real); netPush(1); } } if (!y) push(); }
async function push() { netPush(); if (!doc || cloud.found || !real?.at) return; if (busy) { again = true; return; } busy = true; try { await doc.set({ json: JSON.stringify(real), at: real.at }); } catch { } busy = false; if (again) { again = false; push(); } }
