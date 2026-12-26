// 顔の絵(1枚にまとめてある)
let ids = null; export const thReady = fetch('tx/th.json').then(r => r.json()).then(j => { ids = new Map(j.map((v, i) => [String(v), i])); rows = Math.ceil(j.length / 12); }); let rows = 1;
export const th = (id, cls = '', dark) => { const i = ids?.get(String(id)); if (i === undefined) return `<i class="th q ${cls}">？</i>`; return `<i class="th ${cls}${dark ? ' dk' : ''}" style="background-size:1200% ${rows * 100}%;background-position:${(i % 12) / 11 * 100}% ${rows > 1 ? (i / 12 | 0) / (rows - 1) * 100 : 0}%"></i>`; };
