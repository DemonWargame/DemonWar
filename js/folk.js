// 隠れ家の6人: 101 リス軍曹、102 トナー、103 ニード、104 ロウ、105 ミラス、106 デイタチ
import * as T from 'three';
import { trimSheet, clothTex, hairTex, folkMat, weave, leatherTex, woodTex, FKit, seed } from './folkkit.js';
import { miras } from './folk_miras.js';
import { risu } from './folk_risu.js';
import { toner } from './folk_toner.js';
import { need } from './folk_need.js';
import { rou } from './folk_rou.js';
import { deitachi } from './folk_deitachi.js';
const F = { 101: risu, 102: toner, 103: need, 104: rou, 105: miras, 106: deitachi };
export const isFolk = id => !!F[id];
let base; const common = () => base ||= { cloth: clothTex(), hair: hairTex(), weave: weave(), leather: leatherTex(), wood: woodTex() };
// 服や看板の文字を絵に焼くので、先に字体を待つ(届かないときは3秒であきらめる)
const fonts = () => Promise.race([Promise.all(['40px "Dela Gothic One"', '40px "Yuji Syuku"'].map(f => document.fonts.load(f, '魔のインク開店').catch(() => 0))), new Promise(r => setTimeout(r, 3000))]);
export async function buildFolk(id) {
  await fonts();
  const D = F[id], B = common(), own = [], C = D.C, tr = C.trim ? trimSheet(C) : null, X = D.mats(own);
  const M0 = { skin: ['skin', { roughness: .55 }], anime: ['anime', { roughness: .62 }], cloth: ['cloth', { map: B.cloth.map, normalMap: B.cloth.normalMap, roughness: .82, nk: .5 }], plain: ['cloth', { ...B.weave, roughness: .88, nk: .5 }], silk: ['cloth', { roughness: .42 }], trim: tr && ['trim', { map: tr.map, normalMap: tr.normalMap, rm: tr.rm, nk: 1 }], gold: ['gold', { metalness: 1, roughness: .24, envMapIntensity: 1.5 }], steel: ['steel', { metalness: .9, roughness: .32, envMapIntensity: 1.3 }], gem: ['gem', { roughness: .06, metalness: .1 }], hair: ['hair', { ...B.hair, roughness: .40, nk: .8 }], leather: ['cloth', { ...B.leather, roughness: .58, nk: .8 }], iron: ['steel', { metalness: .85, roughness: .42, normalMap: B.leather.normalMap, nk: .9, envMapIntensity: 1.25 }], wood: ['wood', { ...B.wood, roughness: .6, nk: .8 }], gloss: ['shell', { roughness: .16 }], shell: ['shell', { roughness: .28 }], dark: ['shell', { roughness: .5 }], slime: ['slime', { roughness: .1, envMapIntensity: 1.3 }], paper: ['cloth', { roughness: .85 }], mouth: ['cloth', { roughness: .8 }], glow: ['glow', { roughness: 1 }], fur: ['cloth', { roughness: .9 }], glass: ['shell', { roughness: .04, transparent: true, opacity: .15, depthWrite: false, envMapIntensity: 2 }], line: ['skin', { roughness: .6 }], ...X };
  const mats = {}; for (const n in M0) { if (!M0[n]) continue; const [kd, P] = M0[n], m = new T.MeshBasicMaterial(); m.name = n; const tx = Object.values(P).filter(v => v?.isTexture && !Object.values(B).some(b => Object.values(b).includes(v))); m.userData = { make: u => { const q = folkMat(kd, { ...P }, u); q.name = n; return q; }, tex: tx }; mats[n] = m; }
  seed(id * 7); const k = new FKit(D.bones); D.build(k, C); return k.build2(mats, { id, folk: 1, amp: D.amp, kind: D.kind || 'biped', mat: 'folk' });
}
