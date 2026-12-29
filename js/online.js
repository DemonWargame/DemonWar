// オンライン(専用ページ用): Googleログイン、クラウド保存、フレンド、部屋、対戦の相手さがし、協力クエスト
// 名前はログインの時に本人が決めたものだけを使い、Googleの名前やメールはだれにも見せない
import * as F from './fb.js';
import CFG from './fbcfg.js';
import { Host, Guest } from './net.js';
import * as PT from './party.js';
import { Camp } from './camp.js';
import { Battle } from './battle.js';
import * as GS from './gassen.js';
import { VS, CPUN, cpuTeam, vsUnit } from './versus.js';
import { M } from './data.js';
import { S, opt, save, mon, team, cloud, cloudUse, cloudOff, cloudReady } from './save.js';
import { Q, jobs, chStart } from './story.js';
import { FIELDS, fieldQ, BOSSES, bossQ } from './field.js';
import { serParts, serSum } from './series.js';
import { th } from './thumbs.js';
import { ic, rankOf, RANKS } from './icons.js';
export const on = true;
// 協力プレイは、2章の最後の話を終えると使える(3章に入ったら)。さそう側も、入る側も同じ
export const coopOpen = () => S.d.prog >= chStart(3);
const CO0 = 1, LOCK = '協力プレイは、2章を終えると使える';
const BN = window.BUILD === 'trial' ? 't' : 'f', AZ = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', code6 = () => { const a = crypto.getRandomValues(new Uint32Array(6)); return [...a].map(x => AZ[x % AZ.length]).join(''); }, sleep = s => new Promise(r => setTimeout(r, s * 1000));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), clean = s => String(s || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 10), J = s => { try { return JSON.parse(s); } catch { return null; } };
let tuid = null, LAG = 0, A = null, db, auth, me = null, prof = null, st = 'wait', cut = [], up = false, fr = {}, rq = {}, iv = {}, pf = {}, onl = {}, room = null, ses = null, view = null, mm = null, err = '';
const R = p => F.ref(db, p), sub = (p, f) => { const u = F.onValue(R(p), s => f(s.val(), s), () => { }); cut.push(u); return u; };
export function init(a) {
  A = a; PT.init(a.env); const test = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && window.FBTEST; LAG = test?.lag || 0; const app = F.initializeApp(test ? { ...CFG, databaseURL: `http://127.0.0.1:${test.port}?ns=${CFG.projectId}` } : CFG); db = F.getDatabase(app);
  if (test) { tuid = test.uid; F.connectDatabaseEmulator(db, '127.0.0.1', test.port, { mockUserToken: { sub: test.uid } }); if (!test.off) enter({ uid: test.uid }).catch(bad); else st = 'out'; } else { auth = F.initializeAuth(app, { persistence: [F.indexedDBLocalPersistence, F.browserLocalPersistence], popupRedirectResolver: F.browserPopupRedirectResolver }); F.onAuthStateChanged(auth, u => { if (u && me?.uid !== u.uid) enter(u).catch(bad); else if (!u) exit(); }); }
  F.onValue(R('.info/connected'), s => { up = !!s.val(); if (up && me) hello(); draw(); });
}
const bad = e => { console.warn('online', e?.code || e?.message); st = 'err'; err = /permission/i.test(e?.code + e?.message) ? 'オンラインの準備が、まだ終わっていない' : 'つながらなかった。電波のいい所で、もう一度ためす'; draw(); };
const hello = () => { const r = R('on/' + me.uid); F.onDisconnect(r).remove().then(() => F.set(r, F.serverTimestamp())).catch(() => { }); if (room) seat(); };
async function enter(u) {
  exit(); me = { uid: u.uid }; st = 'in'; const p = (await F.get(R('prof/' + u.uid))).val(); if (me?.uid !== u.uid) return; prof = p; hello();
  const ref = R(`users/${u.uid}/save/${BN}`); cloudUse({ uid: u.uid, get: async () => (await F.get(ref)).val(), set: v => F.set(ref, v), watch: f => { const c = F.onValue(ref, s => f(s.val()), () => { }); cut.push(c); } }).catch(bad);
  sub('fr/' + u.uid, v => { fr = v || {}; for (const k in fr) { if (!(k in onl)) { onl[k] = false; pf[k] ||= {}; sub('prof/' + k, p => { pf[k] = p || {}; draw(); }); sub('on/' + k, p => { onl[k] = !!p; draw(); }); } } draw(); }); sub('req/' + u.uid, async v => { rq = v || {}; for (const k in rq) pf[k] ??= (await F.get(R('prof/' + k))).val() || {}; draw(); });
  sub('inv/' + u.uid, v => { const old = iv; iv = v || {}; for (const k in iv) if (iv[k] !== old[k] && fr[k]) A.toast(`${pf[k]?.name || 'フレンド'}からパーティの招待が来た(メニューのフレンド)`); draw(); }); syncProf(); draw();
}
function exit() { if (room) leaveRoom(); for (const c of cut) c(); cut = []; me = prof = null; fr = {}; rq = {}; iv = {}; pf = {}; onl = {}; st = 'out'; cloudOff(); draw(); }
export async function login() { if (me) return friends(view0); if (tuid) return enter({ uid: tuid }).catch(bad); if (!auth) return; st = 'wait'; draw(); try { const p = new F.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); await F.signInWithPopup(auth, p); } catch (e) { st = 'out'; A.toast(/popup-blocked/.test(e.code) ? 'ポップアップが止められた。ブラウザの設定で許可してほしい' : /closed|cancelled/.test(e.code) ? 'ログインをやめた' : /unauthorized-domain/.test(e.code) ? 'このページは、まだログインの許可がおりていない' : 'ログインできなかった'); draw(); } }
async function logout() { try { await cloud.flush?.(); await F.remove(R('on/' + me.uid)); } catch { } exit(); if (auth) await F.signOut(auth); }
const face = () => S.d.team.map(mon).filter(Boolean)[0]?.id || 1, rp = () => opt.cheat ? prof?.rp || 0 : S.d.rank.rp;
export async function syncProf() { if (!me || !prof?.name) return; const r9 = room, q9 = r9?.p[me.uid]; if (q9) { const n = { icon: face(), rp: rp(), prog: S.d.prog }; if (n.icon !== q9.icon || n.rp !== q9.rp || n.prog !== q9.prog) F.update(R(`rooms/${r9.id}/p/${me.uid}`), n).catch(() => { }); } S.d.name = prof.name; const n = { ...prof, icon: face(), rp: rp() }; if (n.icon !== prof.icon || n.rp !== prof.rp) { prof = n; await F.set(R('prof/' + me.uid), n).catch(() => { }); } }
async function setName(s) { const n = clean(s); if (!n) return A.toast('名前を入れてほしい'); try { let c = prof?.code; for (let i = 0; !c && i < 5; i++) { const t = code6(); await F.set(R('codes/' + t), me.uid).then(() => c = t, () => { }); } if (!c) throw new Error('code'); const p = { name: n, code: c, icon: face(), rp: rp() }; await F.set(R('prof/' + me.uid), p); prof = p; S.d.name = n; save(); A.toast(`「${n}」で登録した`); draw(); } catch (e) { bad(e); } }
// ---- フレンド ----
async function ask(c) { c = String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length !== 6) return A.toast('6文字のコードを入れてほしい'); if (c === prof.code) return A.toast('それは自分のコード'); const u = (await F.get(R('codes/' + c))).val(); if (!u) return A.toast('そのコードの人は見つからない'); if (fr[u]) return A.toast('もうフレンドになっている'); if (rq[u]) return accept(u); await F.set(R(`req/${u}/${me.uid}`), F.serverTimestamp()); A.toast('申請を送った。相手が受けると、フレンドになる'); }
const accept = async u => { await F.update(R('/'), { [`fr/${me.uid}/${u}`]: true, [`fr/${u}/${me.uid}`]: true }); await F.remove(R(`req/${me.uid}/${u}`)); A.toast('フレンドになった'); }, unfriend = u => F.update(R('/'), { [`fr/${me.uid}/${u}`]: null, [`fr/${u}/${me.uid}`]: null });
// ---- 部屋(パーティも対戦も同じ形) ----
const seat = () => { const r = room; if (!r) return; const p = R(`rooms/${r.id}/p/${me.uid}`); if (r.host) F.onDisconnect(R('rooms/' + r.id)).remove().catch(() => { }); else F.onDisconnect(p).remove().catch(() => { }); };
async function openRoom(k, id = code6()) { await F.set(R(`rooms/${id}/m`), { host: me.uid, b: BN, k, at: F.serverTimestamp() }); await joinRoom(id, k, true); return id; }
async function joinRoom(id, k, mine) {
  id = String(id || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (id.length !== 6) throw new Error('部屋のコードは6文字'); const m = (await F.get(R(`rooms/${id}/m`))).val(); if (!m) throw new Error('その部屋は見つからない'); if (m.b !== BN) throw new Error(m.b === 't' ? 'その部屋は体験版の部屋' : 'その部屋は全章版の部屋'); if (room) await leaveRoom();
  const r = room = { id, k: m.k, host: m.host === me.uid, hid: m.host, p: {}, G: {}, gid: 0, cut: [] }; mg = {}; hp = 0; ml = lob = null; await F.set(R(`rooms/${id}/p/${me.uid}`), { name: prof.name, icon: face(), rp: rp(), prog: S.d.prog, at: F.serverTimestamp() }); seat();
  const L = (p, f) => r.cut.push(F.onValue(R(`rooms/${id}/${p}`), s => room === r && f(s.val()), () => { })); L('p', v => { r.p = v || {}; const n = Object.keys(r.p), old = r.sig; for (const u of n) r.G[u] = J(r.p[u].g) || {}; for (const u in r.G) if (!r.p[u]) delete r.G[u]; r.sig = JSON.stringify(n.map(u => [u, r.p[u].name, r.p[u].icon, r.p[u].rp, r.p[u].prog, r.p[u].rd, r.p[u].q, { ...r.G[u], h: 0 }])); if (r.sig === old && r.p[me.uid]) return; if (r.host && n.length > 10) { const x = n.sort((a, b) => r.p[a].at - r.p[b].at).at(-1); if (x !== me.uid) F.remove(R(`rooms/${id}/p/${x}`)); } if (!r.p[me.uid] && r.seen) return gone('部屋から出た'); if (r.p[me.uid]) r.seen = 1; ses?.people?.(r.p); r.w?.(); lobTick(); names(); draw(); }); if (!r.host) L('m', v => { if (!v) return gone('部屋の持ち主が部屋を閉じた'); onCall(r, v).catch(bad); }); draw(); return r;
}
function gone(t) { const r = room; if (!r) return; room = null; r.cut.forEach(c => c()); if (r.k === 'party') A.toast(t); r.dead = 1; r.w?.(); partyEnd(); draw(); }
async function leaveRoom() { const r = room; if (!r) return; room = null; r.cut.forEach(c => c()); r.dead = 1; partyEnd(); try { if (r.host) { await F.remove(R('rooms/' + r.id)); await F.onDisconnect(R('rooms/' + r.id)).cancel(); } else { const p = R(`rooms/${r.id}/p/${me.uid}`); await F.remove(p); await F.onDisconnect(p).cancel(); } } catch { } draw(); }
const mates = () => room ? Object.keys(room.p).sort((a, b) => (b === room.hid) - (a === room.hid) || room.p[a].at - room.p[b].at) : [];
const until = (f, s) => new Promise(res => { const r = room, t = setTimeout(end, s * 1000), k = setInterval(chk, 200); function chk() { if (!r || r.dead || f()) end(); } function end() { clearTimeout(t); clearInterval(k); if (r) r.w = null; res(!!r && !r.dead && f()); } if (r) r.w = chk; chk(); });
// 出発の前に、全員から連れていくモンスターを聞く
const KEY = { left: 'team', right: 'teamR', seven: 'team7' };
const pack = L => L.map(u => ({ u: u.u, id: u.id, lv: u.lv, star: u.star || 0, eq: { ...u.eq }, sk: u.sk, iv: u.iv, rare: u.rare, story: u.story, cur: u.cur, pure: u.pure, yi: u.yi })).map(u => J(JSON.stringify(u)));
const vsFour = () => A.vsTeam();
const answer = c => { if (!A.free()) return { gid: c.gid, no: '別のことをしている' }; const L = vsFour(); return L.length < c.n ? { gid: c.gid, no: '対戦に出すモンスターが足りない' } : { gid: c.gid, L: pack(L.map(u => vsUnit(u))) }; };
async function onCall(r, m) { const c = J(m.call), g = J(m.cfg); if (r.k === 'party') return onLobby(r, c, g); if (c && c.gid !== r.cg) { r.cg = c.gid; r.first ??= 1; const a = answer(c); r.okd = !a.no; await F.set(R(`rooms/${r.id}/p/${me.uid}/g`), JSON.stringify(a)); } if (g && g.gid !== r.gg && g.gid === r.cg) { r.gg = g.gid; const p = g.pl.find(p => p.uid === me.uid); if (p && A.free()) launch(r, g, p).catch(A.fail); } }
async function call(c) { const r = room; const gid = ++r.gid + Date.now() % 1e9; r.gid = gid; await F.update(R(`rooms/${r.id}/m`), { call: JSON.stringify({ gid, ...c }), cfg: null }); await F.remove(R(`rooms/${r.id}/f`)); const got = () => mates().filter(u => u !== me.uid).map(u => [u, J(r.p[u].g)]).filter(([, g]) => g?.gid === gid); await until(() => got().length >= mates().length - 1, 7); if (r.dead) return null; const G = Object.fromEntries(got()); const out = []; for (const u of mates()) if (u !== me.uid) { if (G[u]?.L?.length) out.push([u, G[u].L.filter(x => M[x.id])]); else A.toast(`${esc(r.p[u].name)}: ${G[u]?.no || '返事がない'}`); } return { gid, out }; }
const person = (uid, i, side) => ({ uid, i, side, name: room.p[uid]?.name || '？', rp: room.p[uid]?.rp || 0 });
async function send(g) { await F.update(R(`rooms/${room.id}/m`), { cfg: JSON.stringify(g) }); await launch(room, g, g.pl[0]); }
const desc = q => q.i >= 0 ? { t: 'q', i: q.i } : q.roam ? { t: 'f', i: q.field, lv: q.lv } : q.bossf ? { t: 'b', i: q.bossf, lv: q.lv, h: q.hard } : { t: 'j', p: S.d.prog, i: jobs(S.d.prog).findIndex(j => j.title === q.title && j.lv === q.lv) };
const undesc = d => d.t === 's' ? serQ(d) : d.t === 'q' ? Q[d.i] : d.t === 'f' ? fieldQ(FIELDS.find(f => f.i === d.i), d.lv) : d.t === 'b' ? bossQ(BOSSES.find(b => b.id === d.i), d.lv, d.h) : jobs(d.p)[d.i];
// ---- 女神戦の三連戦をパーティで。sr: いまの連戦。used は自分が出した仲間、T は全員が出した仲間、loot はためてある報酬 ----
let sr = null; const serQ = d => serParts(d.b ? { series: 1, bossf: 217, lv: d.lv, hard: d.h, title: '女神戦' } : Q[d.i], d.lv, d.h || 0)[d.p], serKey = d => [d.b ? 1 : 0, d.i, d.lv, d.h || 0].join(), serBan = d => sr && sr.r === room && sr.key === serKey(d) ? new Set(sr.used.slice(0, d.p).flat()) : new Set();
// その話が、物語の何番目か。物語でなければ -1
const tale = d => d && (d.t === 'q' || d.t === 's' && !d.b) ? d.i : -1;
function openSer(d, cin) {
  const q = serQ(d), c = { k: 'q', d, team: q.team, t: `女神戦　${['一', '二', '三'][d.p]}戦目`, sub: `${d.b ? `ボスファイト ${['思い出の強さ', '本気', '極み'][d.h || 0]}` : `物語 ${Q[d.i].ch}章 第${Q[d.i].no}話`}　${['右の羽', '左の羽', '創造女神'][d.p]}`, lv: q.lv }; if (cin) return openLob({ ...c, in: cin }); const n = mates().length; if (n > 5) return A.toast('いっしょに行けるのは5人まで'); const e = why(c); if (e) return A.deny(e.say); openLob(c);
}
export function series(q) {
  if (!room || room.k !== 'party' || mates().length < 2) return false; if (!room.host) { A.deny(); return true; } const d = { t: 's', p: 0, b: q.bossf ? 1 : 0, i: q.bossf ? 217 : q.i, lv: q.lv, h: q.hard || 0 }; sr = null; openSer(d); return true;
}
// 1つの戦いが終わった。勝ったら次へ、負けたら、一戦目からやり直す。三つとも勝ったら、ためた報酬を返す
export function serDone(win, L) { const s = sr; if (!s) return { L, used: [] }; s.t = performance.now(); if (ses?.H) s.in = [me.uid, ...ses.H.B.pl.map(p => p.uid)]; if (!win) { s.p = 0; s.used = []; s.T = []; s.loot = null; s.go = 1; return { L, used: [] }; } s.loot = serSum(s.loot, L); if (s.p < 2) { s.p++; s.go = 1; return { L, used: [] }; } sr = null; return { L: s.loot, used: s.used.flat() }; }
// ---- 待機所。戦いと戦いの間、隠れ家に戻らずに集まる所 ----
let camp = null, qs = 0;
export function campOpen() { camp?.dispose(); camp = new Camp(A.env, sr?.p ?? 0); qs = 0; paintCamp(); }
export function campClose() { camp?.dispose(); camp = null; }
export function campUp(dt) { if (camp) camp.up(dt); }
// クエストをやめる。リーダーがやめると全員が終わり、仲間がやめると残った人で続ける
export function serQuit() { const s = sr, h = room?.host; sr = null; if (!s || s.r !== room) return; edit = 0; if (h) { lob = null; mg = {}; F.update(R(`rooms/${room.id}/m`), { call: JSON.stringify({ lob: 1, gid: ++room.gid, end: 1, x: 'リーダーがクエストをやめた' }), cfg: null }).catch(() => { }); } else { mg = ml ? { gid: ml.gid, nx: 1 } : {}; ml = null; } pushG(); }
const campQuit = () => { if (performance.now() - qs > 4000) { qs = performance.now(); return A.toast(room?.host ? 'もう一度押すと、全員でクエストをやめて帰る' : 'もう一度押すと、クエストをやめて帰る'); } serQuit(); A.campOut(); };
function paintCamp(c, L, I) {
  if (!sr || edit || !A.free()) return; if (!c) { A.open('待機所', '<div class="pn"><h3>みんなを待っている</h3><p>全員がそろうと、次の戦いの準備ができる。</p><div class="row"><button data-a="no" class="red">クエストをやめる</button></div></div>', { close: false, cls: 'cmp' }); A.bind({ no: campQuit }); return; }
  camp?.set(L.map(x => ({ uid: x.u, name: x.p.name, ok: x.ok ? 1 : 0, ids: (x.us || []).map(u => u.id).filter(i => M[i]) }))); const n = L.filter(x => x.ok).length, p = c.d.p;
  A.open('待機所', `<div class="pn"><h3 style="font-size:18px">次は　${['一', '二', '三'][p]}戦目　${['右の羽', '左の羽', '創造女神'][p]}</h3><p>めやす Lv${c.lv}　味方は、全員あわせて${maxOf(c)}体。${p ? '前の戦いに出た子は、もう出られない。' : ''}</p><div class="row"><button class="go" data-a="ok" style="flex:2;font-size:17px" ${I.ok ? 'disabled' : ''}>${I.ok ? `ほかの人を待っている(${n}/${L.length}人)` : `準備OK(${n}/${L.length}人)`}</button><button data-a="ed" style="flex:1">編成を変える</button></div><div class="lbs">${L.map(x => `<div class="lb ${x.ok ? 'ok' : ''}"><span><b>${esc(x.p.name)}${x.u === room.hid ? '<small style="display:inline;color:var(--go)">　リーダー</small>' : ''}</b><small>${x.L ? x.n + '体が出る' : 'まだ来ていない'}</small></span><i class="us">${(x.us || []).map(u => th(u.id)).join('')}</i><em>${x.ok ? '準備OK' : '準備中'}</em></div>`).join('')}</div><div class="row"><button data-a="no" class="red">クエストをやめる</button></div></div>`, { close: false, cls: 'cmp' });
  A.bind({ ok: () => { if (!I.L?.length) return A.toast('隊に、だれもいない'); setOk(c); }, ed: () => editTeam(c), no: campQuit });
}
setInterval(() => {
  const s = sr; if (A?.camp?.() && (!s || s.r !== room)) { sr = null; edit = 0; return A.campOut(); } if (!s) return; if (s.r !== room) { sr = null; return; } if (!s.go || lob || !A.camp() || !room.host) return; const P = mates().filter(u => s.in.includes(u));
  if (performance.now() - s.t < 15000 && P.some(u => u !== me.uid && room.p[u].q !== s.gid)) return; s.go = 0; openSer({ ...s.d, p: s.p }, P);
}, 500);
// ---- パーティ: 出発の確認、対戦の準備、ホームの位置 ----
// 部屋の決まりで使える項目は増やせないので、リーダーの知らせは m/call、自分の知らせは p/自分/g の文字の中に入れる
let lob = null, ml = null, mg = {}, hp = 0, edit = 0, gt = 0, gseen = 0, sg = '';
const pushG = () => { const r = room; if (!r || r.k !== 'party' || !me) return; const s = JSON.stringify({ ...mg, h: hp }); if (s === r.gs) return; r.gs = s; F.set(R(`rooms/${r.id}/p/${me.uid}/g`), s).catch(() => { r.gs = ''; }); };
export const member = () => !!room && room.k === 'party' && !room.host;
const names = () => { const r = room; PT.roster(r?.k === 'party' ? mates().map(u => ({ uid: u, name: r.p[u].name, icon: r.p[u].icon, lead: u === r.hid, me: u === me.uid })) : null); };
const partyEnd = () => { if (lob || ml) { lob = ml = null; edit = 0; if (shownLob()) A.shut(); } PT.roster(null); PT.clear(); };
export const ghostIds = () => PT.ghostIds();
// ホームにいる間、毎コマ呼ばれる。自分の場所を送り、仲間の幻影を動かす
export function ghosts(dt) {
  const r = room; if (!r || r.k !== 'party' || !me) { if (PT.ghostIds().length) PT.clear(); return; } gseen = performance.now(); const H = A.env.home(), o = H.team[0]; if (r.nud) { r.nud = 0; const i = mates().indexOf(me.uid); if (i > 0) H.x = o.x = Math.max(-5, Math.min(7, H.x + (i % 2 ? -1.35 : 1.35) * Math.ceil(i / 2))); } if (o && (gt += dt) > .16) { gt = 0; const n = [Math.round(H.x * 100), Math.round(H.z * 100), H.floor, Math.round((o.yaw || 0) * 100), Math.hypot(H.x - (r.lx ?? H.x), H.z - (r.lz ?? H.z)) > .02 ? 1 : 0]; r.lx = H.x; r.lz = H.z; if (!hp || n.join() !== hp.join()) { hp = n; if (!lob && !ml) pushG(); } }
  PT.ghosts(dt, Object.keys(r.p).filter(u => u !== me.uid).map(u => ({ uid: u, name: r.p[u].name, icon: r.p[u].icon, h: r.G[u]?.h })));
}
export const waitOn = v => PT.waitOn(v), wait = dt => PT.wait(dt);
setInterval(() => { if (!room || room.k !== 'party') return; if (hp && performance.now() - gseen > 1500) { hp = 0; pushG(); } if (ml && (ml.late || !shownLob() && !edit)) late1(); }, 700);
const maxOf = c => c.team === 'seven' ? 7 : c.team === 'four' ? 4 : 5;
const mine = c => { if (c.k === 'v') return pack(A.vsTeam().map(u => vsUnit(u))); const sd = c.d?.t === 's', L = sd ? A.form(KEY[c.team], maxOf(c), serBan(c.d), true) : A.form(KEY[c.team] || 'team', maxOf(c)); return pack(L.length ? L : A.form('team', maxOf(c))); };
// 5体を、リーダーから順に1体ずつ配る
const share = (max, len) => { const n = len.map(() => 0); for (let k = 0, i = 0, g = 0; k < max && g < 99 && len.length; g++, i = (i + 1) % len.length) if (n[i] < len[i]) { n[i]++; k++; } return n; };
const GAMES = { solo: '5対5', gas: '百鬼合戦', double: 'ダブルバトル' }, seatN = c => c.vs === 'double' ? 2 : 5;
function rows(c) {
  const r = room, L = mates().filter(u => !c.in || c.in.includes(u)).map(u => { const g = u === me.uid ? { gid: c.gid, L: mg.L || (mg.L = mine(c)), ok: r.host ? lob?.ok : mg.ok } : r.G[u] || {}, on = g.gid === c.gid; return { u, p: r.p[u], L: on && g.L || null, ok: on && g.ok === c.v, no: on && g.no, side: c.sides?.[u] || 0 }; });
  const put = (Z, f) => Z.forEach((x, i) => { x.n = f[i]; x.us = (x.L || []).slice(0, x.n); }); if (c.k === 'q') put(L, share(maxOf(c), L.map(x => x.L ? x.L.length : maxOf(c)))); else for (const s of [0, 1]) { const Z = L.filter(x => x.side === s); put(Z, c.vs === 'double' ? Z.map((x, i) => i ? 2 : 3) : share(5, Z.map(x => x.L ? x.L.length : 5))); } return L;
}
const TT = c => c.k === 'q' ? '出発の確認' : '対戦の準備', shownLob = () => A.shown('待機所') || A.shown('出発の確認') || A.shown('対戦の準備');
const setOk = c => { if (room.host) lob.ok = lob.v; mg.ok = c.v; pushG(); paintLob(); lobTick(); };
function editTeam(c) { const h = room.host; const g0 = c.gid; edit = 1; if (h) lob.ok = 0; mg.ok = 0; pushG(); A.forms(c.k === 'v' ? 'vs' : KEY[c.team] || 'team', () => { edit = 0; const q = lob || ml; if (q?.gid !== g0) { A.shut(); return; } mg.L = mine(q); pushG(); paintLob(); }, c.d?.t === 's' ? { ban: serBan(c.d) } : undefined); }
function paintLob() {
  const c = lob || ml; if (!c || !room || edit) return; if (!A.free()) return; const h = room.host, L = rows(c), I = L.find(x => x.u === me.uid); if (!I) return; view = null; if (c.in) return paintCamp(c, L, I);
  const one = x => `<div class="lb ${x.ok ? 'ok' : ''}">${M[x.p.icon] ? th(x.p.icon) : ''}<span><b>${esc(x.p.name)}${x.u === room.hid ? '<small style="display:inline;color:var(--go)">　リーダー</small>' : ''}</b><small>${x.L ? `${x.n}体が出る` : x.no ? '' : '編成を読みこんでいる'}${c.k === 'q' && x.p.prog < tale(c.d) ? '　この話はまだ(待機画面で参加)' : ''}</small></span><i class="us">${(x.us || []).map(u => th(u.id)).join('')}</i><em>${x.ok ? '確認した' : x.no ? esc(x.no) : '確認待ち'}</em>${c.k === 'v' && (h || x.u === me.uid) ? `<button data-a="mv:${x.u}" style="padding:2px 9px;min-height:30px">${x.side ? '赤組へ' : '白組へ'}</button>` : ''}</div>`;
  const side = s => { const Z = L.filter(x => x.side === s), cp = Math.max(0, (c.vs === 'double' ? 2 : 1) - Z.length); return `<div class="pn"><h3 style="color:${s ? '#eef4ff' : '#ff9a80'}">${s ? '白組' : '赤組'}　${Z.reduce((a, x) => a + (x.n || 0), 0) + (cp ? c.vs === 'double' ? cp === 2 ? 5 : 2 : 5 : 0)}体</h3><div class="lbs">${Z.map(one).join('')}${cp ? '<div class="lb ok"><span><b>コンピューター</b><small>空いている席に入る</small></span></div>' : ''}</div></div>`; };
  const n = L.filter(x => x.ok).length, spoil = c.k === 'q' && S.d.prog < tale(c.d);
  const bt = `<div class="row" style="margin:8px 0"><button class="go" data-a="ok" style="flex:2;font-size:18px" ${I.ok ? 'disabled' : ''}>${I.ok ? `ほかの人を待っている(${n}/${L.length}人)` : `確認(${n}/${L.length}人)`}</button><button data-a="ed" style="flex:1">キャラを変える</button><button data-a="no" class="red">${h ? 'やめる' : '見送る'}</button></div>`;
  A.open(TT(c), `${c.k === 'q' ? `<div class="two"><div class="pn"><h3 style="font-size:20px">${esc(c.t)}</h3><p>${esc(c.sub)}　めやす Lv${c.lv}</p><p>味方は、全員あわせて${maxOf(c)}体。リーダーから順に、多く出す。</p>${c.d.t === 's' ? c.d.p < 2 ? '<p><b>ここで戦ったキャラは、このあとの戦いに出られない。</b></p>' : '<p><b>これが最後の戦い。</b>これまでに戦ったキャラは、女神の糸につかまっている。</p>' : ''}${spoil ? '<p style="color:#ffd98a">まだ解放していない物語。会話とムービーの間は、待機画面になる。物語が進むのは、リーダーだけ。</p>' : tale(c.d) >= 0 && !h ? '<p>物語が進むのは、リーダーだけ。</p>' : ''}${bt}</div><div class="pn"><div class="lbs">${L.map(one).join('')}</div></div></div>` : `<h3 style="margin:0 0 6px">${esc(c.t)}　<small>1組5体。人数で分け合う。組をかえると、確認はやり直しになる。</small></h3>${bt}<div class="lbv">${side(0)}${side(1)}</div>`}`, { close: false });
  A.bind({ ok: () => { if (!I.L?.length) return A.toast('隊に、だれもいない'); if (c.k === 'v' && I.L.length < I.n) return A.toast('対戦に出すモンスターが足りない'); setOk(c); }, ed: () => editTeam(c), no: () => { if (h) cancel('リーダーが取りやめた'); else { mg.nx = 1; pushG(); ml = null; A.shut(); A.toast('見送った'); } }, mv: u => { if (h) move(u); else { mg.sd = I.side ? 0 : 1; mg.sr = (mg.sr || 0) + 1; mg.ok = 0; pushG(); } } });
}
const sendLob = () => { const { ok, sr, q, ...c } = lob; return F.update(R(`rooms/${room.id}/m`), { call: JSON.stringify({ lob: 1, ...c }), cfg: null }).catch(bad); };
function openLob(c) { const r = room; lob = { gid: ++r.gid + Date.now() % 1e11, v: 1, ok: 0, sr: {}, ...c }; edit = 0; mg = { gid: lob.gid, L: mine(lob) }; pushG(); F.remove(R(`rooms/${r.id}/f`)).catch(() => { }); sendLob(); paintLob(); }
function move(u) { const to = lob.sides[u] ? 0 : 1; if (Object.keys(lob.sides).filter(x => lob.sides[x] === to).length >= seatN(lob)) return A.toast('その組は、もういっぱい'); lob.sides = { ...lob.sides, [u]: to }; lob.v++; lob.ok = mg.ok = 0; pushG(); sendLob(); paintLob(); }
function cancel(t, say) { const g = lob?.gid; lob = null; edit = 0; mg = {}; pushG(); if (room) F.update(R(`rooms/${room.id}/m`), { call: JSON.stringify({ lob: 1, gid: g, x: t }), cfg: null }).catch(() => { }); A.shut(); say ? A.deny(say) : A.toast(t); }
// リーダーの端末: 仲間の返事を見て、組がえを受けつけ、全員がそろったら始める
function lobTick() {
  const r = room; if (!r || r.k !== 'party') return; if (!r.host) { if (ml) paintLob(); return; } if (!lob || lob.go) return; const c = lob, P = mates().filter(u => !c.in || c.in.includes(u)); if (P.length < 2 && !c.in) return cancel('仲間がいなくなったので、取りやめた');
  // 待機所: 抜けた人をのぞいて、残った人だけで続ける
  if (c.in) { const L = P.filter(u => u === me.uid || !(r.G[u]?.gid === c.gid && r.G[u].nx)); if (L.length < c.in.length) { c.in = L; c.v++; c.ok = mg.ok = 0; pushG(); sendLob(); A.toast('仲間がぬけた。もう一度、準備をたしかめよう'); } }
  else for (const u of P) { const g = r.G[u]; if (u !== me.uid && g?.gid === c.gid && g.nx) return cancel(`${r.p[u].name}が見送った`); }
  if (c.in) { } else if (c.k === 'q') { const e = why(c); if (e) return cancel(e.t, e.say); }
  else { let ch = 0; const n = s => Object.values(c.sides).filter(x => x === s).length; for (const u in c.sides) if (!P.includes(u)) { delete c.sides[u]; ch = 1; } for (const u of P) { if (!(u in c.sides)) { if (P.length > seatN(c) * 2) return cancel('人数が多すぎるので、取りやめた'); const e = why(c); if (e) return cancel(e.t, e.say); c.sides[u] = n(0) <= n(1) ? 0 : 1; ch = 1; } const g = r.G[u]; if (g?.gid === c.gid && g.sr > (c.sr[u] || 0)) { c.sr[u] = g.sr; if (g.sd !== c.sides[u] && n(g.sd ? 1 : 0) < seatN(c)) { c.sides[u] = g.sd ? 1 : 0; ch = 1; } } } if (ch) { c.v++; c.ok = mg.ok = 0; pushG(); sendLob(); } }
  paintLob(); const L = rows(c); if (L.every(x => x.ok && x.L?.length && !x.no)) { c.go = 1; lobGo(c, L).catch(e => { console.warn(e); lob = null; A.fail(e); }); }
}
async function lobGo(c, L) {
  const pl = [], T0 = [], T1 = [], nm = [[], []], me0 = c.sides?.[me.uid] || 0; L.forEach((x, i) => { const s = c.k === 'q' || x.side === me0 ? 0 : 1, p = person(x.u, i, s); pl.push(p); (s ? T1 : T0).push(...x.us.filter(u => M[u.id]).map(u => ({ ...u, own: i, ...(c.k === 'v' ? { lab: p.name } : {}) }))); nm[s].push(p.name); }); if (c.k === 'q') return send({ gid: c.gid, d: c.d, rp: tale(c.d) >= 0 && S.d.prog > tale(c.d) ? 1 : 0, team: T0, pl, ...(c.d.t === 's' && c.d.p === 2 ? { th: [0, 1].map(i => (sr?.T[i] || []).map(u => ({ id: u.id }))) } : {}) });
  // 空いている席は、コンピューターが入る
  const S2 = [T0, T1], dbl = c.vs === 'double', w = Math.max(.1, Math.min(1, (rankOf(pl.reduce((a, p) => a + p.rp, 0) / pl.length) + .6) / 7.5)), N = [...CPUN].sort(() => Math.random() - .5), used = new Set([...T0, ...T1].map(u => u.id)); let o = 20; for (const s of [0, 1]) while (nm[s].length < (dbl ? 2 : 1)) { let t; const k = dbl ? nm[s].length ? 2 : 3 : 5; for (let i = 0; i < 12; i++) { t = cpuTeam(k, w); if (!t.some(u => used.has(u.id))) break; } t.forEach(u => used.add(u.id)); const n = N.pop(); S2[s].push(...t.map(u => ({ ...u, own: o, lab: n }))); nm[s].push(n); o++; }
  const gas = c.vs === 'gas', kind = gas ? 'solo' : c.vs, MP = gas ? GS.MAPS : VS[kind].map; await send({ gid: c.gid, v: { kind, gas: gas ? 1 : 0, rank: 0, an: nm[0], bn: nm[1], map: MP[Math.random() * MP.length | 0], seed: 3000 + (Math.random() * 40 | 0), b: T1 }, team: T0, pl });
}
// 仲間の端末: リーダーからの知らせ
function onLobby(r, c, g) {
  if (g && g.gid === r.cg && g.gid !== r.gg) { r.gg = g.gid; const p = g.pl.find(p => p.uid === me.uid); ml = null; edit = 0; if (p) launch(r, g, p).catch(A.fail); return; }
  if (!c?.lob) { if (ml && !g) closeLob(); return; } if (c.end) { if (sr) { sr = null; ml = null; mg = {}; edit = 0; pushG(); if (A.camp()) { A.toast(c.x); A.campOut(); } } return; } if (c.in && (!c.in.includes(me.uid) || !sr)) { if (c.in.includes(me.uid) && mg.gid !== c.gid) { r.cg = c.gid; mg = { gid: c.gid, nx: 1 }; pushG(); } return; } if (c.x) { if (ml?.gid === c.gid) { closeLob(); A.toast(c.x); } return; } if (mg.nx && mg.gid === c.gid) return; const fresh = ml?.gid !== c.gid; ml = { ...c, late: 0 }; r.cg = c.gid; if (fresh) { edit = 0; mg = { gid: c.gid, L: mine(c) }; ml.late = 1; late1(); } else paintLob();
}
function late1() { if (A.free()) { ml.late = 0; if (mg.no) delete mg.no; pushG(); paintLob(); } else if (!mg.no) { mg.no = '別のことをしている'; pushG(); } }
function closeLob() { ml = null; mg = {}; if (edit || shownLob()) A.shut(); edit = 0; pushG(); }
// 行けない理由。全員が解放しているかどうかは、リーダーの端末でたしかめる
const NG = '解放できてないメンバーがいます';
function why(c) {
  const r = room, P = mates(), no = f => P.filter(u => !f(r.p[u].prog || 0)), x = (L, t) => L.length ? { t: NG, say: [[101, NG + '。'], [101, `${L.map(u => r.p[u].name).join('、')}が、まだ「${t}」を解放していない。`]] } : null; let e = CO0 ? x(no(p => p >= chStart(3)), '協力プレイ(2章を終えると使える)') : null; if (e) return e;
  if (c.k === 'v') return x(no(A.modesAt), '対戦'); const d = c.d; if (d.t === 'b' || d.t === 's' && d.b) { const b = BOSSES.find(b => b.id === d.i); return x(no(A.modesAt), 'ボスファイト') || x(no(p => p > b.q), `ボスファイト ${b.name}`); } if (d.t === 'f') { const f = FIELDS.find(f => f.i === d.i); return x(no(A.modesAt), '探索') || (CO0 ? x(no(p => (Q[p]?.ch ?? 99) >= f.ch), `探索 ${f.name}`) : null); } if (d.t === 'j') return x(no(p => p > 2), '依頼'); return null;
}
export function vsLobby(k) {
  if (!room || room.k !== 'party') return; if (!room.host) return A.deny(); if (k === 'rank') return A.toast('ランクマッチは、パーティをぬけると遊べる'); if (!GAMES[k]) return A.toast('テラスファイトは調整中'); const P = mates(); if (P.length < 2) { A.toast('まだ仲間がいない'); return friends(() => A.versus()); } const c = { k: 'v', vs: k, t: GAMES[k], sides: Object.fromEntries(P.map((u, i) => [u, i % 2])) }, e = why(c); if (e) return A.deny(e.say); if (P.length > seatN(c) * 2) return A.toast(`${GAMES[k]}は${seatN(c) * 2}人まで`); openLob(c);
}
export const coop = q => { const n = mates().length; return !room || room.k !== 'party' || n < 2 ? '' : `<p style="margin-top:10px;color:var(--go);font-weight:700">パーティ ${n}人。${room.host ? '「' + (q?.series ? '行く' : 'どんぐりカーに乗る') + '」を押すと、全員の画面に確認が出る。全員が確認すると出発する。味方は全員あわせて' + (q?.series ? '5体、5体、7体' : '5体') + '。' : '受注できるのは、リーダーだけ。'}</p>`; };
// 協力クエスト。リーダーが受注すると、全員に確認が出る
export function go(q) {
  if (!room || room.k !== 'party' || mates().length < 2) return false; if (!room.host) { A.deny(); return true; } const c = { k: 'q', d: desc(q), team: q.team || '', t: q.title, sub: q.i >= 0 ? q.ch ? `物語 ${q.ch}章 第${q.no}話` : '物語 序章' : q.roam ? '探索' : q.bossf ? `ボスファイト ${['思い出の強さ', '本気', '極み'][q.hard || 0]}` : '依頼', lv: q.lv }, n = mates().length, T = t => { A.toast(t); friends(view0); return true; };
  if (q.team === 'botsu') return T('この話は、ボツがひとりで行く話。パーティをぬけると出発できる'); if (A.solo1?.(q)) return T('はじめての時は、ひとりで行く話。パーティをぬけると出発できる'); if (n > Math.min(5, maxOf(c))) return T(`いっしょに行けるのは${Math.min(5, maxOf(c))}人まで`); const e = why(c); if (e) { A.deny(e.say); return true; } openLob(c); lob.ok = mg.ok = lob.v; pushG(); paintLob(); return true;
}
// 対戦。足りない席はコンピューターが入る
async function vsGo(k, together) {
  if (k === 'teras') { A.toast('テラスファイトは調整中'); return false; }
  const kind = k === 'rank' || k === 'gas' ? 'solo' : k, seats = { solo: 1, double: 2, teras: 5 }[kind], per = kind === 'solo' ? 5 : kind === 'double' ? 3 : 1, num = i => kind === 'double' && i ? 2 : per, c = await call({ vs: k, n: per }); if (!c) return false; if (!c.out.length) return false; const own = vsFour(); if (own.length < per) { A.toast('対戦に出すモンスターが足りない'); return false; } const P = [[me.uid, pack(own.map(u => vsUnit(u)))], ...c.out].slice(0, together ? seats : seats * 2), S2 = [[], []], nm = [[], []], pl = []; P.forEach(([u, L], i) => { const s = together ? 0 : i % 2, p = person(u, i, s); pl.push(p); S2[s].push(...L.slice(0, num(nm[s].length)).map(x => ({ ...x, own: i, lab: p.name }))); nm[s].push(p.name); });
  const w = Math.max(.1, Math.min(1, (rankOf(pl.reduce((a, p) => a + p.rp, 0) / pl.length) + .6) / 7.5)), N = [...CPUN].sort(() => Math.random() - .5), used = new Set([...S2[0], ...S2[1]].map(u => u.id)); let o = 10; for (const s of [0, 1]) while (nm[s].length < seats) { let t; for (let i = 0; i < 12; i++) { t = cpuTeam(num(nm[s].length), w); if (!t.some(u => used.has(u.id))) break; } t.forEach(u => used.add(u.id)); const n = N.pop(); S2[s].push(...t.map(u => ({ ...u, own: o, lab: n }))); nm[s].push(n); o++; }
  const V = VS[kind]; await send({ gid: c.gid, v: { kind, gas: k === 'gas' ? 1 : 0, rank: k === 'rank' ? 1 : 0, an: nm[0], bn: nm[1], map: (k === 'gas' ? GS.MAPS : V.map)[Math.random() * (k === 'gas' ? GS.MAPS : V.map).length | 0], seed: 3000 + (Math.random() * 40 | 0), b: S2[1] }, team: S2[0], pl }); return true;
}
const late = f => LAG ? setTimeout(f, LAG + Math.random() * LAG * .3) : f(); // LAG は手元のテストだけ
// ---- 出発 ----
async function launch(r, g, p) {
  mmStop(); view = null; let q; if (g.v) { const ot = g.pl.find(x => x.side !== p.side); q = g.v.gas ? GS.netQ(g.v) : A.vsQ({ ...g.v, b: g.v.b, opp: g.v.rank ? ot?.rp : 0, me: 0 }); } else { q = { ...undesc(g.d) }; const d = g.d; if (d.t === 's') { if (!sr || sr.r !== r || sr.key !== serKey(d) || !d.p) sr = { r, key: serKey(d), used: [], T: [], loot: null }; Object.assign(sr, { d, p: d.p, go: 0, gid: g.gid, in: g.pl.map(x => x.uid) }); sr.used[d.p] = g.team.filter(u => u.own === p.i).map(u => u.u); sr.T[d.p] = g.team; if (g.th) { q.thrall = g.th; q.also = [...q.also, ...g.th.flat().map(u => u.id)]; } } } PT.endBattle(); mg = {}; hp = 0; pushG(); lob = ml = null; const s = ses = { r, g, p, q0: null, n: 0 };
  s.net = { i: p.i, rp: g.rp, host: p.i === 0, names: g.pl.map(x => x.name), party: r.k === 'party',
    make: (...a) => { campClose(); if (p.i === 0) { const B = new (q.gas ? GS.Gassen : Battle)(...a); s.H = new Host(B, { send: m => { m.g = g.gid; F.set(R(`rooms/${r.id}/f/${m.n % 40}`), JSON.stringify(m)).catch(() => { }); } }, g.pl.slice(1)); s.B = B; return B; } const B = s.B = new (q.gas ? GS.guestOf(Guest) : Guest)(...a, { i: p.i, side: p.side, sp: S.d.prog < tale(g.d) }, { send: m => { m.g = g.gid; m.n = ++s.n; F.set(R(`rooms/${r.id}/i/${me.uid}`), JSON.stringify(m)).catch(() => { }); }, bye() { if (!s.bye) { s.bye = 1; if (room === r && r.k === 'party') F.set(R(`rooms/${r.id}/p/${me.uid}/q`), g.gid).catch(() => { }); } } }); return B; },
    ready: async B => { const gone = u => { const x = r.p[u]; return !x || x.q === g.gid; }; if (p.i === 0) { s.cut = [F.onChildAdded(R(`rooms/${r.id}/i`), inp), F.onChildChanged(R(`rooms/${r.id}/i`), inp)]; function inp(x) { const m = J(x.val()), k = x.key; if (m?.g === g.gid) late(() => s.H.input(k, m)); } await until(() => g.pl.slice(1).every(x => gone(x.uid) || r.p[x.uid].rd === g.gid), 45); const drop = () => { for (const x of g.pl.slice(1)) if (gone(x.uid) || s.late?.has(x.uid)) s.H.drop(x.uid); }; s.late = new Set(g.pl.slice(1).filter(x => !gone(x.uid) && r.p[x.uid].rd !== g.gid).map(x => x.uid)); s.people = drop; s.first = drop; } else { let k = -1; const f = x => { const m = J(x.val()); if (!m || m.g !== g.gid || m.n <= k) return; if (k >= 0 && m.n !== k + 1) B.nd++; k = m.n; late(() => B.feed(m)); }; s.cut = [F.onChildAdded(R(`rooms/${r.id}/f`), f), F.onChildChanged(R(`rooms/${r.id}/f`), f)]; await F.set(R(`rooms/${r.id}/p/${me.uid}/rd`), g.gid); const ok = await until(() => B.inbox.some(m => m.o?.some(o => o[0] === '+' && o[7]?.data)), 60); if (!ok) throw new Error('host'); B.rx = performance.now(); } },
    begun: () => s.first?.(), quit: () => { s.quit = 1; } };
  const own = g.team.filter(u => u.own === p.i); await A.start(q, g.team, { quick: 1, net: s.net, own });
}
// 戦いの画面を閉じた時
export function leave() { const s = ses; if (!s) return; ses = null; PT.endBattle(); s.r.nud = 1; s.cut?.forEach(c => c()); const r = s.r; if (r.k !== 'party' && room === r) setTimeout(() => room === r && leaveRoom(), s.net.host ? 3000 : 0); else if (room === r) { if (!s.net.host) s.net && F.set(R(`rooms/${r.id}/p/${me.uid}/q`), s.g.gid).catch(() => { }); else F.update(R(`rooms/${r.id}/m`), { prog: null }).catch(() => { }); } syncProf(); }
// ---- 相手さがし。先に並んだ人が部屋を作り、あとの人をさそう ----
const need = { rank: 2, solo: 2, gas: 2, double: 4, teras: 10 };
export function match(k, cpu) {
  if (k === 'teras') return A.toast('テラスファイトは調整中');
  if (!me || !prof?.name || !up) { A.open('対戦の相手', `<div class="pn"><p>${!me ? 'Googleでログインすると、ほかのプレイヤーと対戦できる。' : !up ? 'いまは通信がつながっていない。' : '先に、フレンド画面でプレイヤー名を決めてほしい。'}</p><div class="row">${!me ? '<button class="go" data-a="in">Googleでログイン</button>' : '<button class="go" data-a="fr">フレンド画面へ</button>'}${k === 'rank' ? '' : '<button data-a="cp">コンピューターと対戦</button>'}</div></div>`); A.bind({ in: () => login(), fr: () => friends(() => A.versus()), cp: cpu, x: () => A.versus() }); return; }
  if (room?.k === 'match') { leaveRoom().then(() => match(k, cpu)).catch(bad); return; }
  if (k === 'rank' && opt.cheat) { A.toast('チート中のランクマッチは、コンピューターが相手になる'); return cpu(); } if (room) return vsLobby(k); seek(k, cpu).catch(e => { mmStop(); bad(e); A.toast(err); A.versus(); });
}
function mmStop() { const s = mm; if (!s) return; mm = null; s.stop = 1; s.cut?.(); clearInterval(s.iv); F.remove(s.ref).catch(() => { }); F.onDisconnect(s.ref).cancel().catch(() => { }); }
async function seek(k, cpu, t0 = performance.now()) {
  mmStop(); const base = `queue/${BN}/${k}`, s = mm = { k, ref: R(`${base}/${me.uid}`), t0, L: {} }, solo = need[k] === 2, rk = k === 'rank', low = rk && rankOf(rp()) === 0, max = rk ? low ? 60 : Infinity : solo ? 25 : 16; view = null; A.open('相手をさがしている', `<div class="pn" style="text-align:center"><h3 id="mmT">0秒</h3><p id="mmN">ほかのプレイヤーを待っている。</p>${low ? '<p>1分たっても見つからなければ、コンピューターが相手をする。</p>' : rk ? '<p>「傭兵」からは、ほかのプレイヤーとだけ戦う。見つかるまで待とう。</p>' : ''}<div class="row" style="justify-content:center"><button data-a="no">やめる</button>${k === 'rank' ? '' : '<button data-a="cp">コンピューターと対戦</button>'}</div></div>`, { close: false }); A.bind({ no: () => { mmStop(); if (room?.k === 'match') leaveRoom(); A.versus(); }, cp: () => { mmStop(); if (room?.k === 'match') leaveRoom(); cpu(); } });
  await F.onDisconnect(s.ref).remove(); await F.set(s.ref, { at: F.serverTimestamp(), rp: rp() }); if (s.stop) return; s.cut = F.onValue(F.query(R(base), F.orderByChild('at'), F.limitToFirst(60)), v => { s.L = v.val() || {}; step(); }, () => { }); s.iv = setInterval(step, 500);
  async function step() {
    if (s.stop || s.lock) return; const t = (performance.now() - s.t0) / 1000, my = s.L[me.uid], e = document.querySelector('#mmT'); if (e) e.textContent = `${t | 0}秒`; if (!my) return; if (my.room) { s.lock = 1; try { await joinRoom(my.room, 'match'); s.stop = 1; clearInterval(s.iv); s.cut?.(); F.remove(s.ref).catch(() => { }); note_('相手が見つかった'); const r = room; setTimeout(() => { if (room === r && !ses) { leaveRoom(); A.toast('相手の準備が終わらなかった'); if (rk) seek(k, cpu, t0).catch(e => { mmStop(); bad(e); A.versus(); }); else cpu(); } }, 30000); } catch { await F.remove(s.ref); await F.set(s.ref, { at: F.serverTimestamp(), rp: rp() }); s.lock = 0; } return; }
    const older = (a, x, b, y) => a.at < b.at || a.at === b.at && x < y, C = Object.entries(s.L).filter(([u, v]) => u !== me.uid && !v.room && older(my, me.uid, v, u) && (k !== 'rank' || Math.abs(v.rp - my.rp) < 150 + t * 40)).sort((a, b) => k === 'rank' ? Math.abs(a[1].rp - my.rp) - Math.abs(b[1].rp - my.rp) : a[1].at - b[1].at), n = need[k]; note_(solo ? '' : `いま${Object.values(s.L).filter(v => !v.room).length}人が待っている。`);
    if (C.length && (C.length >= n - 1 || !solo && t > 13)) { s.lock = 1; const id = code6(); const mine = await F.runTransaction(F.ref(db, `${base}/${me.uid}/room`), v => v ? undefined : id, { applyLocally: false }); if (!mine.committed) { s.lock = 0; return; } await openRoom('match', id); let got = 0; for (const [u] of C) { if (got >= n - 1) break; const x = await F.runTransaction(F.ref(db, `${base}/${u}/room`), v => v ? undefined : id, { applyLocally: false }).catch(() => null); if (x?.committed) got++; } if (s.stop) return leaveRoom(); if (got) await until(() => mates().length > got, 8); if (s.stop) return leaveRoom(); if (mates().length > 1) { s.stop = 1; clearInterval(s.iv); s.cut?.(); F.remove(s.ref).catch(() => { }); note_('相手が見つかった'); if (await vsGo(k)) return; } await leaveRoom(); s.stop = 0; clearInterval(s.iv); seek(k, cpu, t0); return; }
    if (t > max && !C.length || t > max + 12) { if (!rk && Object.values(s.L).some(v => !v.room && older(v, '', my, me.uid)) && t < max + 12) return; mmStop(); A.toast('いま待っている人がいない。コンピューターが相手をする'); cpu(); }
  }
}
const note_ = t => { const e = document.querySelector('#mmN'); if (e && t) e.textContent = t; }, wait_ = t => { view = null; A.open('出発の準備', `<div class="pn" style="text-align:center"><p id="mmN">${t}。</p></div>`, { close: false }); A.bind({}); };
export const note = () => me ? '' : '<p style="font-size:12px">Googleでログインすると、ほかのプレイヤーと対戦できる。</p>';
const hm = t => new Date(t).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }), mark = () => cloud.fail ? '<span class="bad">まだ保存できていない。自動でやり直している。</span>' : cloud.saved ? `最後に保存した時刻 ${hm(cloud.saved)}` : '保存の準備をしている。';
cloud.mark = () => { const e = document.querySelector('#svm'); if (e) e.innerHTML = mark(); };
export const signed = () => !!me;
// ログイン中なら、アカウントのデータを読み終わるまで待つ
export const settled = async () => { for (let i = 0; i < 80 && me && st === 'in' && !cloudReady(); i++) await sleep(.1); };
// ---- タイトルの「つづきから」: Googleでログインして、アカウントのデータで始める ----
let rs = 0;
export async function resume(h) {
  const id = ++rs, box = (t, b = '') => { A.open('つづきから', `<div class="pn"><p>${t}</p>${b ? `<div class="row">${b}</div>` : ''}</div>`); A.bind({ gg: () => { tried = true; login(); }, lo: () => { rs++; A.shut(); h.go(); }, nw: () => { rs++; A.shut(); h.fresh(); }, re: () => location.reload() }); };
  const lo = () => tried && S.d.box.length ? '<button data-a="lo">今回はログインせず、この端末のデータで遊ぶ</button>' : ''; let old = '', tried = false;
  while (id === rs) {
    const k = cloud.found ? 'ask' : me && st === 'in' ? cloudReady() ? 'ok' : 'load' : st;
    if (k === 'ok' && S.d.box.length) { rs++; A.shut(); h.go(); return; }
    if (k !== old) {
      old = k; if (k === 'err') tried = true;
      if (k === 'ask') cloud.on?.();
      else if (k === 'ok') box('このアカウントには、まだデータがない。はじめから遊ぶと、このアカウントに自動で保存される。', '<button class="go" data-a="nw">はじめから遊ぶ</button>');
      else if (k === 'load') box('データを読みこんでいる。');
      else if (k === 'wait') box('Googleにつないでいる。', lo());
      else if (k === 'err') box(err + '。', '<button class="go" data-a="re">ページを開き直す</button>' + lo());
      else box('つづきから遊ぶには、Googleアカウントでのログインが必要。一度ログインすれば、次からはすぐに始められる。', '<button class="go" data-a="gg">Googleでログイン</button>' + lo());
    }
    await sleep(.12); if (id === rs && k !== 'ask' && !cloud.found && !A.shown('つづきから')) { rs++; return; }
  }
}
export const saveBox = () => `<p style="font-size:13px">${me ? `Googleアカウントに自動で保存している。何もしなくてよい。別の端末でも、同じアカウントでログインすれば続きから遊べる。<br><b id="svm">${mark()}</b>` : 'Googleでログインすると、自動で保存され、別の端末でも続きから遊べる。'}</p><div class="row"><button class="go" data-a="gg">${me ? 'アカウントとフレンド' : 'Googleでログイン'}</button></div>`;
// ---- フレンド画面 ----
let view0 = null; const lamp = o => `<i style="display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px;background:${o ? '#58e070' : '#807870'}"></i>`;
export function friends(b) { view0 = typeof b === 'function' ? b : b?.back || view0; view = 1; paint(); }
function draw() { A?.auth?.(!!me); if (view && A?.shown('フレンド') && !/INPUT/.test(document.activeElement?.tagName)) paint(); }
function paint() {
  const back = () => { view = null; view0 ? view0() : A.shut(); }; if (!me) { A.open('フレンド', `<div class="pn"><p>${st === 'wait' ? 'つないでいる。' : st === 'err' ? err : 'Googleでログインすると、友達との対戦、協力クエスト、別の端末への引きつぎが使える。Googleの名前やメールは、ほかの人には見えない。'}</p><div class="row"><button class="go" data-a="in">Googleでログイン</button></div></div>`); A.bind({ in: () => login(), x: back }); return; }
  if (!prof?.name) { A.open('フレンド', `<div class="pn"><h3>プレイヤー名を決める</h3><p>フレンドや対戦相手に見える名前。本名は使わないほうがいい。10文字まで。</p><input id="nm" maxlength="10" placeholder="プレイヤー名" autocomplete="off"><div class="row"><button class="go" data-a="nm">これにする</button></div>${st === 'err' ? `<p>${err}</p>` : ''}</div>`); A.bind({ nm: () => setName(document.querySelector('#nm').value), x: back }); return; }
  const pr = p => `<span>${esc(p?.name || '？')}<small>${RANKS[rankOf(p?.rp || 0)][0]} ${p?.rp || 0}点</small></span>`, li = (u, h, p = pf[u]) => `<div class="li rs">${M[p?.icon] ? th(p.icon) : ''}${pr(p)}${h}</div>`, r = room?.k === 'party' ? room : null, P = r ? mates() : [], h = r?.host, F2 = Object.keys(fr).sort((a, b) => !!onl[b] - !!onl[a]);
  A.open('フレンド', `<div class="two"><div class="pn"><h3>${esc(prof.name)} <small>コード <b style="letter-spacing:.12em;user-select:text;-webkit-user-select:text">${prof.code}</b></small></h3>${up ? '' : '<p class="bad">通信が切れている。つなぎ直している。</p>'}<div class="row"><input id="fc" maxlength="8" placeholder="フレンドコード" autocomplete="off" style="flex:1"><button class="go" data-a="ask">申請</button></div>${Object.keys(rq).length ? `<h3>届いた申請</h3><div class="ls">${Object.keys(rq).map(u => li(u, `<button class="go" data-a="ok:${u}">受ける</button><button data-a="ng:${u}">断る</button>`)).join('')}</div>` : ''}<h3 style="margin-top:10px">フレンド ${F2.length}人</h3><div class="ls">${F2.map(u => li(u, `${lamp(onl[u])}${onl[u] && (!r || h && !r.p[u]) ? `<button data-a="iv:${u}">さそう</button>` : ''}<button data-a="rm:${u}" aria-label="フレンドをやめる">×</button>`)).join('') || '<p>まだいない。コードを教え合って申請しよう。</p>'}</div><div class="row"><button data-a="rn">名前を変える</button><button data-a="out">ログアウト</button></div></div>
  <div class="pn">${Object.keys(iv).filter(u => fr[u] && iv[u] !== r?.id).map(u => `<div class="li rs">${pr(pf[u])}<small>からの招待</small><button class="go" data-a="jn:${u}">入る</button><button data-a="nj:${u}">断る</button></div>`).join('')}<h3>パーティ</h3>${coopOpen() || r ? '' : `<p>${LOCK}。フレンドの登録は、いまからできる。</p>`}${r ? `<p>部屋のコード <b style="letter-spacing:.12em;font-size:18px">${r.id}</b></p><div class="ls">${P.map(u => li(u, `${u === r.hid ? '<small>リーダー</small>' : h ? `<button data-a="kk:${u}">外す</button>` : ''}`, r.p[u])).join('')}</div>${P.length < 2 ? '<p>友達を待っている。フレンドをさそうか、部屋のコードを教える(10人まで)。</p>' : h ? `${coopOpen() ? '<p><b>協力クエスト</b>は、3階のリス軍曹の作戦会議で選んで出発すると、全員で行ける(5人まで)。出発の前に、全員の画面に確認が出る。</p><div class="row"><button class="go" data-a="mis">作戦会議へ</button></div>' : `<p>${LOCK}。</p>`}<h3>この部屋で対戦</h3><p style="font-size:12px">選ぶと、組み分けと編成を決める画面が、全員に出る。</p><div class="row"><button data-a="vs:solo">5対5</button><button data-a="vs:gas">百鬼合戦</button><button data-a="vs:double">ダブル</button></div>` : `<p>リーダーがクエストや対戦を選ぶと、確認の画面が出る。クエストを受けられるのは、リーダーだけ。</p>${coopOpen() ? '' : `<p>${LOCK}。</p>`}`}<div class="row"><button data-a="lv" class="red">部屋を出る</button></div>` : `<div class="row"><button class="go" data-a="mk" style="flex:1">部屋を作る</button></div><div class="row"><input id="rc" maxlength="8" placeholder="部屋のコード" autocomplete="off" style="flex:1"><button data-a="jc">入る</button></div>`}</div></div>`);
  const T = f => (...a) => Promise.resolve().then(() => f(...a)).catch(e => { A.toast(/permission/i.test(e.code + e.message) ? 'できなかった' : e.message); }), $v = i => document.querySelector(i).value, blur = () => document.activeElement?.blur?.();
  A.bind({ ask: T(async () => { const v = $v('#fc'); blur(); await ask(v); }), ok: T(accept), ng: T(u => F.remove(R(`req/${me.uid}/${u}`))), rm: u => { A.open('フレンドをやめる', `<div class="pn"><p>${esc(pf[u]?.name)}とのフレンドをやめる？</p><div class="row"><button class="red" data-a="y">やめる</button><button data-a="n">もどる</button></div></div>`); A.bind({ y: T(async () => { await unfriend(u); paint(); }), n: paint, x: paint }); }, iv: T(async u => { if (!room) await openRoom('party'); await F.set(R(`inv/${u}/${me.uid}`), room.id); A.toast('さそいを送った'); }), jn: T(async u => { const id = iv[u]; await F.remove(R(`inv/${me.uid}/${u}`)); await joinRoom(id); }), nj: T(u => F.remove(R(`inv/${me.uid}/${u}`))), mk: T(() => openRoom('party')), jc: T(async () => { const v = $v('#rc'); blur(); await joinRoom(v); }), lv: T(leaveRoom), kk: T(u => F.remove(R(`rooms/${room.id}/p/${u}`))), mis: () => { view = null; A.sortie(); }, vs: k => vsLobby(k), rn: () => { A.open('名前を変える', `<div class="pn"><input id="nm" maxlength="10" value="${esc(prof.name)}" autocomplete="off"><div class="row"><button class="go" data-a="nm">これにする</button></div></div>`); A.bind({ nm: async () => { await setName($v('#nm')); paint(); }, x: paint }); }, out: T(logout), x: back });
}
export const inParty = () => !!room && room.k === 'party';
export const dbg = { get s() { return { me, prof, room, ses, fr, rq, iv, up, st, mm }; }, R, F, call, setName, ask, accept, openRoom, joinRoom, leaveRoom, vsGo, go, match, vsLobby, get lob() { return lob || ml; }, get mg() { return mg; } };
