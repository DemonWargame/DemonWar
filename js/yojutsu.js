// 妖術: ゲージがたまると使える、1体ずつちがう大技。職と属性で中身が決まる
import { M, ST, EST, roleOf } from './data.js';
import { parse } from './attacks.js';
// 番号|名前|形|1回の威力|敵への効果|おまけ
// おまけ: heal回復 shield盾 buff味方全員 self自分 clean悪い効果を消す gauge味方のゲージ inv無敵 up起こす stun動きを止める taunt引きつけ bad近くの敵へ suck吸収
import { YO2 } from './n/mon.js';
import { YO3 } from './mon100.js';
import { PYO } from './paldata.js';
const RAW = `
1|不知火千燈|homing n9 s8 d4|1|burn|self:spdup
2|大ガマ油地獄|pool n3 r3.4 d6|.62|slow|taunt self:defup
3|森のこだま大合唱|ring r11 w1.8 s10|2|kb|heal:.45 buff:defup
4|千羽烏の夜|rain n16 r2 d2 g4.5|1.5|curse|self:atkup
5|百連かまいたち|arc r4.4 a200 n8|1.1|bleed|self:spdup
6|化け猫百鬼火|dash l7 w2.6 n4|2.1|burn|inv:2.5
7|八百八狸の腹太鼓|nova r8|3.6|heavy|stun:2.2 self:defup
8|うそつき大洪水|wave l15 w8 s11|3.4|wet|buff:atkup gauge:18
9|馬鹿一直線|dash l14 w3.4 n2|4.4|kb|self:atkup
10|百獣の悪夢|star r9 w2.2 n4|6.4|curse|bad:defdn
11|怒髪天いかり落とし|leap r5.2|5.6|bleed|shield:.14 taunt
12|百日紅の満開|nova r7|1.6|slow|heal:.4 buff:spdup
13|八首の水牙|chase n8 r2.4 g.12|1.05|wet|suck:.35
14|大口まる飲み|line l11 w4|7.6|bleed|suck:.25
15|雲隠れ蜘蛛の巣城|pull r8 d2|2.2|slow|buff:defup clean
16|影分身・万雷手裏剣|spiral n36 s12 d1.6|.95|para|inv:2
17|大あられ針の山|ring r9 w2 s8|3.6|wet|shield:.18 self:defup
18|獅子おどし百連|arc r4.6 a240 n5|1.1|burn|buff:atkup taunt
19|ゆきんこ大雪だるま|boom l11 r2.6|2|wet|heal:.42 shield:.1
20|鵺の三声|nova r6.4|7|para|bad:atkdn self:atkup
21|河童の皿まわし|boom l13 r2.2|4|wet|self:spdup gauge:15
22|天狗の大うちわ|fan n5 a90 l13 w3|3.2|kb|buff:spdup shield:.12
23|つちのこ大地割り|line l14 w4.4|4|heavy|stun:1.8 taunt
24|神鳴り狼の遠吠え|chase n10 r2.6 g.1|.9|para|self:atkup
25|もふもふ大放電|nova r6|1.8|para|heal:.38 stun:1.2
26|獏の大いびき|curse r9|1.6|slow|stun:2.4 buff:regen
27|丑三つ時の鐘|ring r12 w2 s7|3.2|bleed|bad:curse self:defup
28|とりあえず大復活|nova r7|1.6|burn|up:.5 heal:.3
29|明日からぜんぶ本気|nova r5|2.2|heavy|heal:.55 clean
30|千のまぼろし提灯|homing n12 s6 d5|.55|para|buff:spdup buff:regen
31|神隠しの森|pull r7 d1.6|1.4|slow|heal:.45 inv:2
32|一つ目大にらみ|sweep l13 w2.4 a120 d1.2|3.2|heavy|stun:1.6 taunt
33|雲つき長首落雷|rain n10 r2.4 d1.6 g4|1.4|para|buff:atkup buff:spdup
34|仁王立ち大壁|nova r5.4|3|heavy|shield:.3 taunt
35|千匹の血吸い|homing n10 s9 d4|.95|bleed|suck:.4
36|ひとりぼっちの滑空|dash l12 w2.8 n2|1.2|slow|heal:.4 clean
37|大王のお通り|wave l16 w10 s8|3.8|wet|self:defup shield:.12
38|陽炎の国|spiral n30 s8 d2|1.1|burn|inv:3
39|針千本のます|star r8 w1.8 n6|5|burn|self:atkup taunt
40|七日七晩の雨|rain n22 r2.2 d3 g7|.7|wet|buff:regen buff:defup
41|ガジュマルの大牢|pool n3 r3 d6|.45|heavy|buff:atkup stun:1.6
42|秘剣・氷河渡り|dash l11 w2.8 n3|2.7|wet|inv:2
43|竹やぶの闇祭り|chase n6 r2.8 g.18|.7|curse|heal:.42 buff:atkup
44|登竜門・大滝のぼり|line l15 w3.6|7|wet|self:spdup bad:slow
45|霹靂天昇|rain n14 r3 d1.8 g3.5|2|para|bad:defdn
46|七色ぺろぺろ大会|arc r5 a160 n4|.95|bleed|buff:atkup clean
47|海坊主の大波止め|wave l13 w12 s7|3.4|wet|shield:.24 taunt
48|読心・すべてお見通し|mark n8 r2|2.4|curse|bad:atkdn gauge:20
49|言い争いの大竜巻|pull r8 d2.4|2|slow|bad:atkdn buff:spdup
50|日緋色金の拳|arc r4 a140 n6|1|burn|self:atkup shield:.12
51|小豆あらい大会|rain n20 r1.6 d2 g5|.5|heavy|clean heal:.42
52|鮫鎌・十文字海裂き|star r10 w3 n2|7.4|wet|self:spdup
53|大名お化け行列|wave l14 w7 s6|3|curse|buff:defup gauge:18
54|うなぎ登り大感電|chain n8 r9|3|para|buff:atkup gauge:15
55|千羽の恩返し|homing n10 s7 d4|.4|wet|heal:.5 shield:.12
56|北の守り・玄武陣|nova r7|3.2|heavy|shield:.26 self:defup taunt
57|鳳凰桜吹雪|nova r8|2|burn|up:.4 heal:.4
58|白夜一閃|sweep l14 w2.6 a160 d.9|5.6|para|self:atkup inv:1.8
59|九尾・天焦がし|fan n9 a150 l12 w2|7.2|burn|bad:defdn
60|くだんの最後の予言|curse r11|2.4|bleed|bad:curse bad:defdn buff:atkup
61|黄泉がえりの大合唱|ring r10 w2 s9|1.6|bleed|up:.45 heal:.32
62|死神の鎌・鴨鍋|arc r5.4 a340 n2|4|curse|suck:.3
63|三億年の札封じ|star r8 w2 n4|3.4|bleed|stun:2 shield:.14
64|くさった大丸太落とし|lob n4 r2.8 g2.5|1.7|bleed|bad:atkdn self:defup
65|砂の国の包帯まつり|pull r7 d2|1.2|heavy|heal:.44 clean
66|満月ラッコ血宴|boom l12 r2.4|1.7|bleed|heal:.4 buff:regen
67|隕石つき大突進|dash l16 w4|7.4|heavy|stun:1.4 self:atkup
68|鬼が笑えば地も割れる|leap r6|5|bleed|stun:1.8 self:atkup`;
const Y = {}; for (const l of (RAW.trim() + '\n' + YO3.trim() + '\n' + PYO.trim() + '\n' + YO2.trim()).trim().split('\n')) { const [i, n, pat, pow, eff, ride] = l.split('|'); Y[i] = { n, pat: parse(pat), pow: +pow, eff, ride: ride.split(' ').map(r => { const [k, v] = r.split(':'); return [k, v === undefined || isNaN(+v) ? v : +v]; }) }; }
const SHAPE = { homing: p => `追いかける玉を${p.n}つ放つ`, pool: () => '敵の足もとに力のたまりを広げる', ring: () => '広がる輪でまわりをなぎはらう', rain: p => `敵の上に${p.n}発ふらせる`, arc: p => `目の前を${p.n || 1}回切りさく`, dash: p => (p.n || 1) > 1 ? `${p.n}回つづけて突っこむ` : 'まっすぐ突っこむ', nova: () => 'まわりに力をときはなつ', wave: () => '大きな波を前へ走らせる', star: () => '四方八方へ走る光で攻撃', leap: () => '高く飛んで押しつぶす', chase: p => `敵を追う柱を${p.n}本立てる`, line: () => '前へまっすぐ大きくつらぬく', pull: () => 'まわりの敵を吸いよせてはじく', spiral: () => 'うずをまく弾をばらまく', boom: () => '行ってもどる大きな刃を投げる', fan: p => `扇のように${p.n}本の光を放つ`, curse: () => 'まわりの敵を呪う', sweep: () => '光線で前をなぎはらう', mark: () => 'まわりの敵にかならず当てる', chain: () => '敵から敵へ飛びうつる', lob: p => `大きな玉を${p.n}つ投げこむ` };
const RIDE = { heal: v => `味方全員を${Math.round(v * 100)}%回復`, shield: () => '味方全員にバリア', buff: v => '味方全員に' + ST[v].n, self: v => '自分に' + ST[v].n, clean: () => '味方の悪い効果を消す', gauge: () => '味方の妖術ゲージをためる', inv: () => 'しばらく攻撃を受けない', up: () => 'たおれた味方を1体起こす', stun: () => '近くの敵の動きを止める', taunt: () => '敵の注意を引きつける', bad: v => '近くの敵に' + ST[v].n, suck: () => 'あたえた分だけ自分を回復' };
// 仲間1体の妖術。物語で仲間になったものは「絆」の形、ノロワレは呪いの形に変わる
const KIZ = { A: ['buff', 'atkup'], T: ['shield', .12], S: ['gauge', 20], H: ['clean'], N: ['self', 'spdup'] }, KN = { A: '絆・', T: '絆・', S: '絆・', H: '絆・', N: '絆・' };
export function yojutsu(u) {
  const b = Y[u.id], m = M[u.id]; if (!b) return null; const r = roleOf(u); let ride = b.ride.map(x => [...x]), pow = b.pow, n = b.n;
  if (r === 'N' && m.role !== 'N') { n = '呪・' + n; ride = ride.filter(x => x[0] !== 'heal' && x[0] !== 'shield' && x[0] !== 'buff'); ride.push(['bad', 'atkdn'], ['bad', 'defdn']); if (m.role !== 'A') pow *= 1.35; }
  if (u.story) { n = KN[r] + n; pow *= .88; if (!ride.some(x => x[0] === KIZ[r][0] && x[1] === KIZ[r][1])) ride.push(KIZ[r]); }
  const suck = ride.find(x => x[0] === 'suck')?.[1], el = m.el, mv = m.kind === 'biped' || m.kind === 'heavy' ? 'cast' : 'flare';
  return { n, yo: 1, elem: 1, mv: /^(arc|dash|leap)$/.test(b.pat.k) ? m.st.mv : mv, pat: b.pat, pow, eff: b.eff, el, suck, ride: ride.filter(x => x[0] !== 'suck'), cd: 0, d: [SHAPE[b.pat.k](b.pat) + (ST[b.eff] ? '。敵に' + ST[b.eff].n : ''), ...ride.map(x => RIDE[x[0]](x[1]))].join('。') + '。' };
}
