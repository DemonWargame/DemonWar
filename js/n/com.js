import { T, U, G, cl, lp, ss, eo, ei, eio, rr, reseed } from './stage.js'; import * as B from './boss.js'; import * as Z from './sets.js';
export { T, U, G, cl, lp, ss, eo, ei, eio, rr, reseed, B, Z };
export const S = Math.sin, K = Math.cos, PI = Math.PI;
export const WHO = { k: 'シラヌイ', r: 'リス軍曹', t: 'トナー', m: 'ミラス', o: '女神オリジナ', g: 'ガマゼン', 3: 'コダマリ', c: '語り', x: '' };
export const H = { 1: 1.35, 2: 2, 3: .95, 101: 1.35, 102: 1.15, 105: 1.7, 215: 3.4, 202: 5, 203: 7, 204: 13, 205: 8, 206: 9, 207: 7, 210: 8, 211: 6, 212: 9 };
export async function cast(s, ...ids) { for (const i of ids) if (!s.A[i]) await s.mon(i, i, H[i] || 1.3); }
export function boss(s, k, f, sc = 1) { if (!s.A[k]) { const m = f(); m.scale.setScalar(sc); s.obj(k, m); } return s.A[k].m.root; }
export const say = (s, a, b, w, t, o = {}) => s.sub(a, b, t, { who: WHO[w] || undefined, wc: w === 'c' ? '#ffb0a0' : '#ffd98a', cps: 13, ...o });
export const nar = (s, a, b, t, o = {}) => s.sub(a, b, t, { cps: 9, size: 38, c: '#f6ead0', ...o });
export const fire = (s, x, y, z, k = 1, c = '#ff7a20', c2 = '#ff3008') => { s.p(x, y, z, { n: 1, c, c2, ce: 13, r: 0, j: .08 * k, v: .15 * k, up: 1.5 * k, s: 1.1 * k, s2: .3 * k, l: .5, al: .75, a: 1 }); s.p(x, y - .05 * k, z, { n: 1, c, c2, ce: 0, j: .05 * k, v: .1, up: .9 * k, s: .9 * k, s2: .1, l: .4, al: .35, a: 1 }); };
export const room = async (s, n, th, sd, o) => { if (!s.sets[n]) await s.world(n, th, sd, { arena: 20, ...o }); s.use(n); return s.sets[n].rooms[0]; };
export const page = s => { if (!s.sets.page) Z.pageSet(s, 'page', { exp: .62, amb: .6, sk: 2.1 }); s.use('page'); };
export const ink = (s, x, y, z, n = 12, k = 1) => { s.p(x, y, z, { n, c: '#0b0a12', c2: '#1a2038', ce: 14, j: 1.2 * k, v: 6 * k, up: 5 * k, g: 12, s: 1.6 * k, s2: 1, l: 1.2, al: 1, a: 0 }); s.p(x, y, z, { n, c: '#0b0a12', c2: '#141828', ce: 0, j: 1 * k, v: 7 * k, up: 7 * k, g: 13, s: .5 * k, s2: .25, l: 1.3, al: 1, a: 0 }); };
export const dusk = s => { if (!s.sets.dk) { const w = Z.pageSet(s, 'dk', { exp: .8 }); const w2 = s.custom('dk', { group: w.g, env: ['#3a2a5a', '#d07a68', '#4a3850'], sun: ['#ffd0a0', 3.4, [-.6, .35, .75]], fog: ['#7a4660', 40, 170], bg: '#7a4660', amb: .7, exp: .95, sat: 1.1, ext: 26, rim: '#ffb880', rimK: 1 }); w2.g = w.g; } s.use('dk'); };
export const blk = s => { if (!s.sets.blk) s.custom('blk', { group: new T.Group(), env: ['#000', '#000', '#000'], sun: ['#ffffff', 0, [0, 1, 1]], bg: '#000000', exp: 1.1, amb: .01 }); s.use('blk'); };
