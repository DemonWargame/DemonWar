// モデルの読みこみ(GLBを文字にしてある)と、モンスター1体ぶんの表示
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { inflateSync } from 'three/addons/libs/fflate.module.js';
import { bodyMat, furMat, eyeMat } from './gfx.js';
import { isGod, buildGod } from './godform.js';
import { godDepth } from './godkit.js';
import { richMat } from './rich.js';
import { buildFolk, isFolk } from './folk.js';
import { PK as PK0 } from './mon100.js';
import { PALS } from './monsters.js';

const PK = { ...PK0 }; for (const i of PALS) PK['m' + i] = 'kpal'; // 物語限定の仲間は1つのファイルにまとめてある
const loader = new GLTFLoader();
loader.register(p => { p.textureLoader = new T.TextureLoader(p.options.manager); return { name: 'img-tex' }; });
// 何体かをまとめたファイルは、続けて読むときに同じ通信を使い回す
const pkT = new Map(); const pkGet = f => { if (!pkT.has(f)) { const p = fetch(`p/${f}.js`).then(r => { if (!r.ok) throw Error(r.status); return r.text(); }); pkT.set(f, p); p.then(() => setTimeout(() => pkT.delete(f), 15000), () => pkT.delete(f)); } return pkT.get(f); };
export async function pack(name) {
  for (let k = 0; ; k++) {
    try {
      const s = await pkGet(PK[name] || name), a = PK[name] ? s.indexOf(`"${name}":"`) + name.length + 4 : s.indexOf('"') + 1, b = atob(s.slice(a, s.indexOf('"', a))), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
      const d = inflateSync(u); return await loader.parseAsync(d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength), '');
    } catch (e) { if (k > 1) throw e; await new Promise(r => setTimeout(r, 400 + k * 900)); }
  }
}
const cache = new Map();
export function loadModel(id) {
  if (id > 220 && id < 234) return import('./n/bossm.js').then(m => m.src(id)); // 11章からのボスは、プログラムで形を作る
  if (!cache.has(id)) cache.set(id, isFolk(+id) ? (async () => { await 0; return buildFolk(+id); })() : isGod(+id) ? (async () => { await 0; return buildGod(+id); })() : (async () => {
    let g; try { g = await pack('m' + id); } catch (e) { cache.delete(id); throw e; } const ex = {}; g.scene.traverse(o => { if (o.userData.kind) Object.assign(ex, o.userData); });
    g.scene.updateMatrixWorld(true); const b = new T.Box3(); let s = 1; g.scene.traverse(m => { if (!m.isSkinnedMesh) return; m.computeBoundingBox(); b.union(m.boundingBox.clone().applyMatrix4(m.matrixWorld)); s = new T.Vector3().setFromMatrixColumn(m.skeleton.boneInverses[0], 0).length(); });
    let fur = null; g.scene.traverse(m => { if (m.isSkinnedMesh && m.material.name === 'body' && (ex.mat === 'fur' || ex.v === 2)) { const c = m.geometry.attributes.color, I = m.geometry.index, o = []; for (let i = 0; i < I.count; i += 3) { let k = 0; for (let j = 0; j < 3; j++) { const a = c.getW(I.getX(i + j)); if (a > .01 && a < .79) k = 1; } if (k) o.push(I.getX(i), I.getX(i + 1), I.getX(i + 2)); } fur = new T.InstancedBufferGeometry(); for (const n in m.geometry.attributes) fur.setAttribute(n, m.geometry.attributes[n]); fur.setIndex(o); } });
    return { id, scene: g.scene, box: b, size: b.getSize(new T.Vector3()), s, fur, ...ex };
  })());
  return cache.get(id);
}
export function trimModels(keep) { for (const [id, p] of cache) { if (keep.has(id)) continue; cache.delete(id); p.then(g => { g.fur?.dispose(); g.scene.traverse(m => { if (m.isMesh) { m.geometry.dispose(); m.material.map?.dispose(); m.material.normalMap?.dispose(); m.material.roughnessMap?.dispose(); m.material.userData.tex?.forEach(t => t.dispose()); m.material.dispose(); } }); }).catch(() => { }); } }
const Z = new T.Vector3();
export class Model {
  constructor(src, { h = 1.6, shells = 8, shadow = true } = {}) {
    if (src.nb) return src.nb({ h, shells }); this.src = src; const o = this.obj = clone(src.scene), root = this.root = new T.Group(); this.lean = new T.Group(); root.add(this.lean); this.lean.add(o); this.u = { s: { value: src.s }, dis: { value: 0 }, tint: { value: new T.Vector4(1, 1, 1, 0) }, eye: { value: new T.Vector4(.6, .2, 1, 0) } }; this.mats = []; const add = [];
    o.traverse(m => { if (!m.isSkinnedMesh) return; m.frustumCulled = false; m.boundingSphere = new T.Sphere(Z, 9); if (m.material.userData.make) { const n = m.material.name; m.material = m.material.userData.make(this.u); m.castShadow = shadow && !/glow|veil|lash|glass|line/.test(n); m.receiveShadow = !/glow|gem/.test(n); if (m.castShadow) m.customDepthMaterial = godDepth(); this.mats.push(m.material); if (n === 'fur' && src.fur && shells) add.push(m); return; } const body = m.material.name === 'body'; m.material = body ? src.v === 2 ? richMat(src.mat, m.material.map, m.material.normalMap, m.material.roughnessMap, this.u) : bodyMat(src.mat, this.u) : eyeMat(m.material.map, this.u, m.material.emissive.r > .1); if (body && src.v !== 2 && src.mat === 'fur' && !shells) m.material.color.setScalar(1); m.castShadow = shadow && body; m.receiveShadow = body; this.mats.push(m.material); if (body && src.fur && shells) add.push(m); });
    for (const m of add) { const g = src.fur.index ? new T.InstancedBufferGeometry() : null; for (const n in src.fur.attributes) g.setAttribute(n, src.fur.attributes[n]); g.setIndex(src.fur.index); g.instanceCount = shells; const f = new T.SkinnedMesh(g, furMat(this.u, shells, src.folk || src.v === 2, src.v === 2 && m.material.map)); f.bind(m.skeleton, m.bindMatrix); f.position.copy(m.position); f.quaternion.copy(m.quaternion); f.scale.copy(m.scale); f.frustumCulled = false; f.receiveShadow = true; m.parent.add(f); this.fur = f; this.mats.push(f.material); }
    this.bones = {}; o.traverse(b => { if (b.isBone) { this.bones[b.name] = b; b.userData.p = b.position.clone(); } });
    this.scale = h / src.size.y; o.scale.setScalar(this.scale); this.h = h; this.r = Math.max(.35, Math.min(src.size.x, src.size.z) * .42 * this.scale);
  }
  setShells(n) { if (this.fur) { this.fur.geometry.instanceCount = n; this.fur.visible = n > 0; } }
  tint(r, g, b, a) { this.u.tint.value.set(r, g, b, a); }
  dispose() { this.root.removeFromParent(); for (const m of this.mats) m.dispose(); this.fur?.geometry.dispose(); const s = new Set(); this.obj.traverse(m => { if (m.isSkinnedMesh) s.add(m.skeleton); }); for (const k of s) k.dispose(); }
}
