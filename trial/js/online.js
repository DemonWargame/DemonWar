// オンライン(専用ページ用): Googleログイン、クラウド保存、フレンド、部屋、対戦の相手さがし、協力クエスト
// 名前はログインの時に本人が決めたものだけを使い、Googleの名前やメールはだれにも見せない
import * as F from './fb.js';
import CFG from './fbcfg.js';
import { Host, Guest } from './net.js';
import { Battle } from './battle.js';
import * as GS from './gassen.js';
import { VS, CPUN, cpuTeam, cost, vsUnit } from './versus.js';
import { M, CAP } from './data.js';
import { S, opt, save, mon, team, cloud, cloudUse, cloudOff, cloudReady } from './save.js';
import { Q, jobs } from './story.js';
import { FIELDS, fieldQ, BOSSES, bossQ } from './field.js';
import { th } from './thumbs.js';
import { ic, rankOf, RANKS } from './icons.js';
export const on = true;
const BN = window.BUILD === 'trial' ? 't' : 'f', AZ = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', code6 = () => { const a = crypto.getRandomValues(new Uint32Array(6)); return [...a].map(x => AZ[x % AZ.length]).join(''); }, wait = s => new Promise(r => setTimeout(r, s * 1000));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), clean = s => String(s || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 10), J = s => { try { return JSON.parse(s); } catch { return null; } };
let tuid = null, LAG = 0, A = null, db, auth, me = null, prof = null, st = 'wait', cut = [], up = false, fr = {}, rq = {}, iv = {}, pf = {}, onl = {}, room = null, ses = null, view = null, mm = null, err = '';
const R = p => F.ref(db, p), sub = (p, f) => { const u = F.onValue(R(p), s => f(s.val(), s), () => { }); cut.push(u); return u; };
export function init(a) {
  A = a; const test = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && window.FBTEST; LAG = test?.lag || 0; const app = F.initializeApp(test ? { ...CFG, databaseURL: `http://127.0.0.1:${test.port}?ns=${CFG.projectId}` } : CFG); db = F.getDatabase(app);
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
export async function syncProf() { if (!me || !prof?.name) return; S.d.name = prof.name; const n = { ...prof, icon: face(), rp: rp() }; if (n.icon !== prof.icon || n.rp !== prof.rp) { prof = n; await F.set(R('prof/' + me.uid), n).catch(() => { }); } }
async function setName(s) { const n = clean(s); if (!n) return A.toast('名前を入れてほしい'); try { let c = prof?.code; for (let i = 0; !c && i < 5; i++) { const t = code6(); await F.set(R('codes/' + t), me.uid).then(() => c = t, () => { }); } if (!c) throw new Error('code'); const p = { name: n, code: c, icon: face(), rp: rp() }; await F.set(R('prof/' + me.uid), p); prof = p; S.d.name = n; save(); A.toast(`「${n}」で登録した`); draw(); } catch (e) { bad(e); } }
// ---- フレンド ----
async function ask(c) { c = String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length !== 6) return A.toast('6文字のコードを入れてほしい'); if (c === prof.code) return A.toast('それは自分のコード'); const u = (await F.get(R('codes/' + c))).val(); if (!u) return A.toast('そのコードの人は見つからない'); if (fr[u]) return A.toast('もうフレンドになっている'); if (rq[u]) return accept(u); await F.set(R(`req/${u}/${me.uid}`), F.serverTimestamp()); A.toast('申請を送った。相手が受けると、フレンドになる'); }
const accept = async u => { await F.update(R('/'), { [`fr/${me.uid}/${u}`]: true, [`fr/${u}/${me.uid}`]: true }); await F.remove(R(`req/${me.uid}/${u}`)); A.toast('フレンドになった'); }, unfriend = u => F.update(R('/'), { [`fr/${me.uid}/${u}`]: null, [`fr/${u}/${me.uid}`]: null });
// ---- 部屋(パーティも対戦も同じ形) ----
const seat = () => { const r = room; if (!r) return; const p = R(`rooms/${r.id}/p/${me.uid}`); if (r.host) F.onDisconnect(R('rooms/' + r.id)).remove().catch(() => { }); else F.onDisconnect(p).remove().catch(() => { }); };
async function openRoom(k, id = code6()) { await F.set(R(`rooms/${id}/m`), { host: me.uid, b: BN, k, at: F.serverTimestamp() }); await joinRoom(id, k, true); return id; }
async function joinRoom(id, k, mine) {
  id = String(id || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (id.length !== 6) throw new Error('部屋のコードは6文字'); const m = (await F.get(R(`rooms/${id}/m`))).val(); if (!m) throw new Error('その部屋は見つからない'); if (m.b !== BN) throw new Error(m.b === 't' ? 'その部屋は体験版の部屋' : 'その部屋は全章版の部屋'); if (room) await leaveRoom();
  const r = room = { id, k: m.k, host: m.host === me.uid, hid: m.host, p: {}, gid: 0, cut: [] }; await F.set(R(`rooms/${id}/p/${me.uid}`), { name: prof.name, icon: face(), rp: rp(), prog: S.d.prog, at: F.serverTimestamp() }); seat();
  const L = (p, f) => r.cut.push(F.onValue(R(`rooms/${id}/${p}`), s => room === r && f(s.val()), () => { })); L('p', v => { r.p = v || {}; const n = Object.keys(r.p); if (r.host && n.length > 8) { const x = n.sort((a, b) => r.p[a].at - r.p[b].at).at(-1); if (x !== me.uid) F.remove(R(`rooms/${id}/p/${x}`)); } if (!r.p[me.uid] && r.seen) return gone('部屋から出た'); if (r.p[me.uid]) r.seen = 1; ses?.people?.(r.p); r.w?.(); draw(); }); if (!r.host) L('m', v => { if (!v) return gone('部屋の持ち主が部屋を閉じた'); onCall(r, v).catch(bad); }); draw(); return r;
}
function gone(t) { const r = room; if (!r) return; room = null; r.cut.forEach(c => c()); if (r.k === 'party') A.toast(t); r.dead = 1; r.w?.(); draw(); }
async function leaveRoom() { const r = room; if (!r) return; room = null; r.cut.forEach(c => c()); r.dead = 1; try { if (r.host) { await F.remove(R('rooms/' + r.id)); await F.onDisconnect(R('rooms/' + r.id)).cancel(); } else { const p = R(`rooms/${r.id}/p/${me.uid}`); await F.remove(p); await F.onDisconnect(p).cancel(); } } catch { } draw(); }
const mates = () => room ? Object.keys(room.p).sort((a, b) => (b === room.hid) - (a === room.hid) || room.p[a].at - room.p[b].at) : [];
const until = (f, s) => new Promise(res => { const r = room, t = setTimeout(end, s * 1000), k = setInterval(chk, 200); function chk() { if (!r || r.dead || f()) end(); } function end() { clearTimeout(t); clearInterval(k); if (r) r.w = null; res(!!r && !r.dead && f()); } if (r) r.w = chk; chk(); });
// 出発の前に、全員から連れていくモンスターを聞く
const KEY = { left: 'team', right: 'teamR', seven: 'team7' };
const pack = L => L.map(u => ({ u: u.u, id: u.id, lv: u.lv, star: u.star || 0, eq: { ...u.eq }, sk: u.sk, iv: u.iv, rare: u.rare, story: u.story, cur: u.cur, pure: u.pure })).map(u => J(JSON.stringify(u)));
const vsFour = () => { const o = []; let c = 0; for (const u of [...(S.d.vs || []).map(mon), ...S.d.box].filter(Boolean)) { const k = cost([u]); if (o.length < 4 && !o.includes(u) && c + k <= CAP) { o.push(u); c += k; } } return o; };
const answer = c => { if (!A.free()) return { gid: c.gid, no: '別のことをしている' }; if (c.vs) { const L = vsFour(); return L.length < c.n ? { gid: c.gid, no: '対戦に出すモンスターが足りない' } : { gid: c.gid, L: pack(L.map(u => vsUnit(u))) }; } if (c.i >= 0 && S.d.prog < c.i) return { gid: c.gid, no: '物語がまだそこまで進んでいない' }; const k = KEY[c.team] || 'team', L = team(k); return { gid: c.gid, L: pack((L.length ? L : [...S.d.box].sort((a, b) => b.lv - a.lv)).slice(0, 7)) }; };
async function onCall(r, m) { const c = J(m.call), g = J(m.cfg); if (c && c.gid !== r.cg) { r.cg = c.gid; r.first ??= 1; const a = answer(c); r.okd = !a.no; await F.set(R(`rooms/${r.id}/p/${me.uid}/g`), JSON.stringify(a)); } if (g && g.gid !== r.gg && g.gid === r.cg) { r.gg = g.gid; const p = g.pl.find(p => p.uid === me.uid); if (p && A.free()) launch(r, g, p).catch(A.fail); } }
async function call(c) { const r = room; const gid = ++r.gid + Date.now() % 1e9; r.gid = gid; await F.update(R(`rooms/${r.id}/m`), { call: JSON.stringify({ gid, ...c }), cfg: null }); await F.remove(R(`rooms/${r.id}/f`)); const got = () => mates().filter(u => u !== me.uid).map(u => [u, J(r.p[u].g)]).filter(([, g]) => g?.gid === gid); await until(() => got().length >= mates().length - 1, 7); if (r.dead) return null; const G = Object.fromEntries(got()); const out = []; for (const u of mates()) if (u !== me.uid) { if (G[u]?.L?.length) out.push([u, G[u].L.filter(x => M[x.id])]); else A.toast(`${esc(r.p[u].name)}: ${G[u]?.no || '返事がない'}`); } return { gid, out }; }
const person = (uid, i, side) => ({ uid, i, side, name: room.p[uid]?.name || '？', rp: room.p[uid]?.rp || 0 });
async function send(g) { await F.update(R(`rooms/${room.id}/m`), { cfg: JSON.stringify(g) }); await launch(room, g, g.pl[0]); }
const desc = q => q.i >= 0 ? { t: 'q', i: q.i } : q.roam ? { t: 'f', i: q.field, lv: q.lv } : q.bossf ? { t: 'b', i: q.bossf, lv: q.lv, h: q.hard } : { t: 'j', p: S.d.prog, i: jobs(S.d.prog).findIndex(j => j.title === q.title && j.lv === q.lv) };
const undesc = d => d.t === 'q' ? Q[d.i] : d.t === 'f' ? fieldQ(FIELDS.find(f => f.i === d.i), d.lv) : d.t === 'b' ? bossQ(BOSSES.find(b => b.id === d.i), d.lv, d.h) : jobs(d.p)[d.i];
export const coop = () => { const n = mates().length; return !room || room.k !== 'party' || n < 2 ? '' : `<p style="margin-top:10px;color:var(--go);font-weight:700">パーティ ${n}人${room.host ? 'で出発する。それぞれが、隊の先頭から順にモンスターを出し合う。' : '。出発は、部屋の持ち主が決める。'}</p>`; };
// 協力クエスト。2人なら3体と2体、4人なら2、1、1、1のように分ける
export function go(q, T0) { if (!room || room.k !== 'party' || mates().length < 2) return false; if (!room.host) { A.toast('パーティの出発は、部屋の持ち主が決める'); friends(view0); return true; } if (mates().length > 4) { A.toast('いっしょに行けるのは4人まで'); friends(view0); return true; } coopGo(q, T0).catch(e => { bad(e); A.home(); }); return true; }
async function coopGo(q, T0) { wait_('仲間の返事を待っている'); const c = await call({ i: q.i >= 0 ? q.i : -1, team: q.team || '' }); if (!c) return friends(view0); if (!c.out.length) { A.start(q, T0); return; } const max = q.team === 'seven' ? 7 : 5, L = [[me.uid, pack(T0)], ...c.out], n = L.map(() => 0); for (let k = 0, g = 0; k < max && g < 40; g++) { const i = g % L.length; if (n[i] < L[i][1].length) { n[i]++; k++; } } const tm = L.flatMap(([, t], i) => t.slice(0, n[i]).map(u => ({ ...u, own: i }))); await send({ gid: c.gid, d: desc(q), team: tm, pl: L.map(([u], i) => person(u, i, 0)) }); }
// 対戦。足りない席はコンピューターが入る
async function vsGo(k, together) {
  if (k === 'teras') { A.toast('テラスファイトは調整中'); return false; }
  const kind = k === 'rank' || k === 'gas' ? 'solo' : k, per = { solo: 4, double: 2, teras: 1 }[kind], seats = { solo: 1, double: 2, teras: 4 }[kind], c = await call({ vs: k, n: per }); if (!c) return false; if (!c.out.length) return false; const own = vsFour(); if (own.length < per) { A.toast('対戦に出すモンスターが足りない'); return false; } const P = [[me.uid, pack(own.map(u => vsUnit(u)))], ...c.out].slice(0, together ? seats : seats * 2), S2 = [[], []], nm = [[], []], pl = []; P.forEach(([u, L], i) => { const s = together ? 0 : i % 2, p = person(u, i, s); pl.push(p); S2[s].push(...L.slice(0, per).map(x => ({ ...x, own: i, lab: p.name }))); nm[s].push(p.name); });
  const w = Math.max(.1, Math.min(1, (rankOf(pl.reduce((a, p) => a + p.rp, 0) / pl.length) + .6) / 7.5)), N = [...CPUN].sort(() => Math.random() - .5), used = new Set([...S2[0], ...S2[1]].map(u => u.id)); let o = 10; for (const s of [0, 1]) while (nm[s].length < seats) { let t; for (let i = 0; i < 12; i++) { t = cpuTeam(per, w); if (!t.some(u => used.has(u.id))) break; } t.forEach(u => used.add(u.id)); const n = N.pop(); S2[s].push(...t.map(u => ({ ...u, own: o, lab: n }))); nm[s].push(n); o++; }
  const V = VS[kind]; await send({ gid: c.gid, v: { kind, gas: k === 'gas' ? 1 : 0, rank: k === 'rank' ? 1 : 0, an: nm[0], bn: nm[1], map: (k === 'gas' ? GS.MAPS : V.map)[Math.random() * (k === 'gas' ? GS.MAPS : V.map).length | 0], seed: 3000 + (Math.random() * 40 | 0), b: S2[1] }, team: S2[0], pl }); return true;
}
const late = f => LAG ? setTimeout(f, LAG + Math.random() * LAG * .3) : f(); // LAG は手元のテストだけ
// ---- 出発 ----
async function launch(r, g, p) {
  mmStop(); view = null; let q; if (g.v) { const ot = g.pl.find(x => x.side !== p.side); q = g.v.gas ? GS.netQ(g.v) : A.vsQ({ ...g.v, b: g.v.b, opp: g.v.rank ? ot?.rp : 0, me: 0 }); } else q = { ...undesc(g.d) }; const s = ses = { r, g, p, q0: null, n: 0 };
  s.net = { i: p.i, host: p.i === 0, names: g.pl.map(x => x.name), party: r.k === 'party',
    make: (...a) => { if (p.i === 0) { const B = new (q.gas ? GS.Gassen : Battle)(...a); s.H = new Host(B, { send: m => { m.g = g.gid; F.set(R(`rooms/${r.id}/f/${m.n % 40}`), JSON.stringify(m)).catch(() => { }); } }, g.pl.slice(1)); s.B = B; return B; } const B = s.B = new (q.gas ? GS.guestOf(Guest) : Guest)(...a, { i: p.i, side: p.side }, { send: m => { m.g = g.gid; m.n = ++s.n; F.set(R(`rooms/${r.id}/i/${me.uid}`), JSON.stringify(m)).catch(() => { }); }, bye() { if (!s.bye) { s.bye = 1; if (room === r && r.k === 'party') F.set(R(`rooms/${r.id}/p/${me.uid}/q`), g.gid).catch(() => { }); } } }); return B; },
    ready: async B => { const gone = u => { const x = r.p[u]; return !x || x.q === g.gid; }; if (p.i === 0) { s.cut = [F.onChildAdded(R(`rooms/${r.id}/i`), inp), F.onChildChanged(R(`rooms/${r.id}/i`), inp)]; function inp(x) { const m = J(x.val()), k = x.key; if (m?.g === g.gid) late(() => s.H.input(k, m)); } await until(() => g.pl.slice(1).every(x => gone(x.uid) || r.p[x.uid].rd === g.gid), 45); const drop = () => { for (const x of g.pl.slice(1)) if (gone(x.uid) || s.late?.has(x.uid)) s.H.drop(x.uid); }; s.late = new Set(g.pl.slice(1).filter(x => !gone(x.uid) && r.p[x.uid].rd !== g.gid).map(x => x.uid)); s.people = drop; s.first = drop; } else { let k = -1; const f = x => { const m = J(x.val()); if (!m || m.g !== g.gid || m.n <= k) return; if (k >= 0 && m.n !== k + 1) B.nd++; k = m.n; late(() => B.feed(m)); }; s.cut = [F.onChildAdded(R(`rooms/${r.id}/f`), f), F.onChildChanged(R(`rooms/${r.id}/f`), f)]; await F.set(R(`rooms/${r.id}/p/${me.uid}/rd`), g.gid); const ok = await until(() => B.inbox.some(m => m.o?.some(o => o[0] === '+' && o[7]?.data)), 60); if (!ok) throw new Error('host'); B.rx = performance.now(); } },
    begun: () => s.first?.(), quit: () => { s.quit = 1; } };
  const own = g.team.filter(u => u.own === p.i); await A.start(q, g.team, { quick: 1, net: s.net, own });
}
// 戦いの画面を閉じた時
export function leave() { const s = ses; if (!s) return; ses = null; s.cut?.forEach(c => c()); const r = s.r; if (r.k !== 'party' && room === r) setTimeout(() => room === r && leaveRoom(), s.net.host ? 3000 : 0); else if (room === r) { if (!s.net.host) s.net && F.set(R(`rooms/${r.id}/p/${me.uid}/q`), s.g.gid).catch(() => { }); else F.update(R(`rooms/${r.id}/m`), { prog: null }).catch(() => { }); } syncProf(); }
// ---- 相手さがし。先に並んだ人が部屋を作り、あとの人をさそう ----
const need = { rank: 2, solo: 2, gas: 2, double: 4, teras: 8 };
export function match(k, cpu) {
  if (k === 'teras') return A.toast('テラスファイトは調整中');
  if (!me || !prof?.name || !up) { A.open('対戦の相手', `<div class="pn"><p>${!me ? 'Googleでログインすると、ほかのプレイヤーと対戦できる。' : !up ? 'いまは通信がつながっていない。' : '先に、フレンド画面でプレイヤー名を決めてほしい。'}</p><div class="row">${!me ? '<button class="go" data-a="in">Googleでログイン</button>' : '<button class="go" data-a="fr">フレンド画面へ</button>'}${k === 'rank' ? '' : '<button data-a="cp">コンピューターと対戦</button>'}</div></div>`); A.bind({ in: () => login(), fr: () => friends(() => A.versus()), cp: cpu, x: () => A.versus() }); return; }
  if (room?.k === 'match') { leaveRoom().then(() => match(k, cpu)).catch(bad); return; }
  if (k === 'rank' && opt.cheat) { A.toast('チート中のランクマッチは、コンピューターが相手になる'); return cpu(); } if (room) { A.toast('パーティ中は、フレンド画面から対戦を始める'); return friends(() => A.versus()); } seek(k, cpu).catch(e => { mmStop(); bad(e); A.toast(err); A.versus(); });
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
export const settled = async () => { for (let i = 0; i < 80 && me && st === 'in' && !cloudReady(); i++) await wait(.1); };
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
    await wait(.12); if (id === rs && k !== 'ask' && !cloud.found && !A.shown('つづきから')) { rs++; return; }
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
  <div class="pn">${Object.keys(iv).filter(u => fr[u] && iv[u] !== r?.id).map(u => `<div class="li rs">${pr(pf[u])}<small>からの招待</small><button class="go" data-a="jn:${u}">入る</button><button data-a="nj:${u}">断る</button></div>`).join('')}<h3>パーティ</h3>${r ? `<p>部屋のコード <b style="letter-spacing:.12em;font-size:18px">${r.id}</b></p><div class="ls">${P.map(u => li(u, `${u === r.hid ? '<small>持ち主</small>' : h ? `<button data-a="kk:${u}">外す</button>` : ''}`, r.p[u])).join('')}</div>${P.length < 2 ? '<p>友達を待っている。フレンドをさそうか、部屋のコードを教える。</p>' : h ? `<p><b>協力クエスト</b>は、3階のリス軍曹の作戦会議で選んで出発すると、全員で行ける(4人まで)。</p><div class="row"><button class="go" data-a="mis">作戦会議へ</button></div><h3>この部屋で対戦</h3><div class="row"><button data-a="vs:solo" ${P.length === 2 ? '' : 'disabled'}>4対4</button><button data-a="vs:gas" ${P.length === 2 ? '' : 'disabled'}>百鬼合戦</button><button data-a="vs:double" ${P.length <= 4 ? '' : 'disabled'}>ダブル</button><button data-a="vs:teras" disabled>テラス(調整中)</button></div><p style="font-size:12px">友達どうしで分かれて戦う。</p><div class="row"><button data-a="tg:double" ${P.length === 2 ? '' : 'disabled'}>同じ組でダブル</button><button data-a="tg:teras" ${P.length <= 4 ? '' : 'disabled'}>同じ組でテラス</button></div>` : '<p>持ち主が出発するのを待っている。ホームで待っていれば、自動で始まる。</p>'}<div class="row"><button data-a="lv" class="red">部屋を出る</button></div>` : `<div class="row"><button class="go" data-a="mk" style="flex:1">部屋を作る</button></div><div class="row"><input id="rc" maxlength="8" placeholder="部屋のコード" autocomplete="off" style="flex:1"><button data-a="jc">入る</button></div>`}</div></div>`);
  const T = f => (...a) => Promise.resolve().then(() => f(...a)).catch(e => { A.toast(/permission/i.test(e.code + e.message) ? 'できなかった' : e.message); }), $v = i => document.querySelector(i).value, blur = () => document.activeElement?.blur?.();
  A.bind({ ask: T(async () => { const v = $v('#fc'); blur(); await ask(v); }), ok: T(accept), ng: T(u => F.remove(R(`req/${me.uid}/${u}`))), rm: u => { A.open('フレンドをやめる', `<div class="pn"><p>${esc(pf[u]?.name)}とのフレンドをやめる？</p><div class="row"><button class="red" data-a="y">やめる</button><button data-a="n">もどる</button></div></div>`); A.bind({ y: T(async () => { await unfriend(u); paint(); }), n: paint, x: paint }); }, iv: T(async u => { if (!room) await openRoom('party'); await F.set(R(`inv/${u}/${me.uid}`), room.id); A.toast('さそいを送った'); }), jn: T(async u => { const id = iv[u]; await F.remove(R(`inv/${me.uid}/${u}`)); await joinRoom(id); }), nj: T(u => F.remove(R(`inv/${me.uid}/${u}`))), mk: T(() => openRoom('party')), jc: T(async () => { const v = $v('#rc'); blur(); await joinRoom(v); }), lv: T(leaveRoom), kk: T(u => F.remove(R(`rooms/${room.id}/p/${u}`))), mis: () => { view = null; A.sortie(); }, vs: T(k => party(k)), tg: T(k => party(k, 1)), rn: () => { A.open('名前を変える', `<div class="pn"><input id="nm" maxlength="10" value="${esc(prof.name)}" autocomplete="off"><div class="row"><button class="go" data-a="nm">これにする</button></div></div>`); A.bind({ nm: async () => { await setName($v('#nm')); paint(); }, x: paint }); }, out: T(logout), x: back });
}
async function party(k, tg) { wait_('相手の返事を待っている'); if (!await vsGo(k, tg)) friends(view0); }
export const inParty = () => !!room && room.k === 'party';
export const dbg = { get s() { return { me, prof, room, ses, fr, rq, iv, up, st, mm }; }, R, F, call, setName, ask, accept, openRoom, joinRoom, leaveRoom, vsGo, go, match };
