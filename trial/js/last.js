// たおれた時の一言と、体が巻物になって空へ飛んでいく見た目。勝ち負けの計算には何も関わらない
import * as T from 'three';
import { PLAST } from './paldata.js';
const L = `1あとは頼んだ……/ちぇっ、やられちゃった/しっぽの火が消えた……すぐもどる
2む……座り直してくる/油が切れた。無念
3負けちゃった！ 負けちゃった！ 負けちゃった〜/やられたよ〜（よ〜）（よ〜）
4今日は晴れていたから……しかたないわ/羽が乾いちゃった
5あれ？ 切られてた。いつから？/風がやんだ……
6にゃっ、このわしがまたがれるとは/命はあと八つあるにゃ
7これは寝たふり。本当だぞ……ぐう/タヌキ寝入りじゃない方のやつだ
8負けてないよ！ ぜんぜん負けてない！/今のは勝った。うそだけど
9走るまえに考えればよかった/あれ、どっちが前だっけ
10またひとつ、いやな思い出が……/これは、尾を引くなあ
11錨が……軽くなっていく/怒りも、しずまった
12あ、また落ちた/今日の落下、これで七回目です
13もう片方の頭に、あとは頼んだ/ふたりで反省会だ……
14ひと口も食べてないのに……/歯が一本、置いていくね
15すこし雲にかくれます/糸が、切れちゃった
16不覚……。音もなく退場でござる/ほう……ここまででござる
17あられ、品切れです/とげが丸くなっちゃった
18かっこーん……/いまの音、忘れてください。照れるので
19とけちゃう〜！/こたつに入ってきます……
20ぴい……（かわいい声）/鳴く前に負けるとはな
21皿だけは、割らないで……/きゅうり、おそなえしといて
22この鼻が、折られるとは……/いまのは手をぬいた。いや本当に
23見つからないうちに帰る/ひと口残して、負けた
24雷さまに、おこられる……！/おへそ、守ってね
25ばちっ……電池切れ〜/ぬれるとだめなの〜
26やっと……眠れる……/おやすみなさい……
27まだ二時じゃないのに/時間切れです。正確に
28とりあえず、負けました/不死鳥になるの、明日にします
29明日から……本気出す……/ちょうど休みたかったところ
30ふわ〜……/夢の中で、また会いましょう
31今度は、わたしがかくれる番ですね/少し、森へ
32目が回った。ひとつだけど/まばたきしたら、負けてた
33首をながくして、待っててね/長いお別れじゃないよ
34弁慶、立ったまま失礼いたす/壁にも、ひびは入るのです
35トマト……トマトをください……/血の気が引いていく……もとから
36ひとりにしないで〜！/さびしいけど、いってきます
37余の沢を、たのむぞ/王にも、山椒の刺激が強すぎた
38しっぽ、もう一本置いていくね/ゆらっと消えます
39気合いが！ 足りなかった！！/もう夕方だから寝ます！
40明日は、雨にしておくね/びしょびしょで失礼します
41タコのせいだ。ぜったいタコだ/木にもどって、ひと休みさ
42ぺたぺた……退散でござる/すべったでござる
43白黒つけられちゃった/ささ、たべて、寝よう
44四百年目も、だめだったか……/つぎこそ、竜になる
45洗たく物を、取りこんでくれ……/空が、くもったか
46真っ赤に、負けました/目立たない色になっておきます
47髪の話は……していないのに……/潮が引くときも、ある
48こうなるの、読めてたよ/きみ、いま「うそだ」って思ったでしょ
49もめごとは、ほどほどにね/ひらひら〜、おさきに〜
50温泉……行ってくる……/湯かげんを、まちがえた
51小豆、煮すぎちゃった/あとで、おはぎ届けるね
52はらがへって、力が……/鎌だけに、かまわず行け
53みんな、解散〜！/だから言ったじゃん！ おまえが前に出るから！
54下り坂です……/電圧が、下がっていく……
55のぞかないで、くださいね……/この恩は、かならず返しますから
56北は……まかせたぞ/甲羅で、すこし反省する
57散るのも、花の仕事です/また、春に
58やっと夜が来たか/おやすみ。明るいままで頼む
59九つとも、消えるとはね/あとは任せた。しっぽの数だけ信じてる
60この負けも、言い当てておりました。すみません/つぎは勝つ、と出ております
61ただいま……黄泉から来たけど、もう帰る/すぐよみがえるから、まってて
62お迎えに、お迎えが来た/ねぎは……ねぎだけは……
63札が……はがれた……/三億年ほど、寝ます
64ダムの納期、のばしといて……/もう死んでるから平気、平気
65包帯、だれか巻き直して/こぶの水、飲んでいいよ
66わかめが……切れた……/貝がら、割れちゃった
67前しか……見てなかった……/止まり方を、習っておけばよかった
68わっはっは！ 負けた！ わっはっは！/来年の話は……やめて……はは`;
const W = {}; for (const l of (L + PLAST).split('\n')) { const m = l.match(/^(\d+)(.*)$/); W[m[1]] = m[2].split('/'); }
const ANY = ['やられちゃった……', 'あとは頼んだ！', '負けちゃった〜', 'すこし休んでくるね', 'ごめん、先にいってる'], prev = {};
export const lastWord = id => { const a = W[id] || ANY, i = ((prev[id] ?? (Math.random() * a.length | 0)) + 1) % a.length; prev[id] = i; return a[i]; };
let G = null; const kit = () => { if (G) return G; const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#f3e2b4'; x.fillRect(0, 0, 128, 256); x.fillStyle = '#b8402c'; x.fillRect(0, 0, 8, 256); x.fillRect(120, 0, 8, 256); x.strokeStyle = '#2a1a14'; x.lineCap = 'round'; for (let i = 0; i < 7; i++) { x.lineWidth = 5 + (i % 3) * 2; const y = 26 + i * 33; x.beginPath(); x.moveTo(40, y); x.quadraticCurveTo(64, y - 14 + i % 2 * 24, 90, y + 4); x.moveTo(60, y - 8); x.lineTo(58 + i % 3 * 6, y + 16); x.stroke(); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const M = (o) => new T.MeshStandardMaterial({ roughness: .8, ...o }); return G = { sheet: new T.PlaneGeometry(1, 1).translate(0, -.5, 0), roll: new T.CylinderGeometry(.15, .15, 1, 18).rotateZ(Math.PI / 2), rod: new T.CylinderGeometry(.055, .055, 1.3, 10).rotateZ(Math.PI / 2), knob: new T.SphereGeometry(.09, 10, 8), band: new T.CylinderGeometry(.162, .162, .14, 18).rotateZ(Math.PI / 2), paper: M({ map: t, side: T.DoubleSide, emissive: '#6a5a30', emissiveIntensity: .5 }), plain: M({ color: '#ecd9a6', emissive: '#6a5a30', emissiveIntensity: .5 }), wood: M({ color: '#6a3a1c' }), red: M({ color: '#c23a24', emissive: '#40100a' }) }; };
function make(s) { const k = kit(), g = new T.Group(), m = (a, b, x = 0) => { const q = new T.Mesh(a, b); q.position.x = x; q.castShadow = true; g.add(q); return q; }; g.sheet = m(k.sheet, k.paper); m(k.roll, k.plain); m(k.rod, k.wood); m(k.knob, k.wood, .68); m(k.knob, k.wood, -.68); g.band = m(k.band, k.red); g.s = s; g.scale.setScalar(.001); return g; }
const e3 = k => k * k * (3 - 2 * k), cl = x => x < 0 ? 0 : x > 1 ? 1 : x;
// たおれている間、毎コマ呼ぶ。B は表示にだけ使う
export function roll(B, u, dt) {
  let s = u.sc; if (!s || s.back) { drop(u); s = u.sc = { t: 0, g: make(Math.max(.8, Math.min(1.5, u.h * .75))), bs: s?.bs || u.m.root.scale.x, x: u.x, z: u.z }; B.scene.add(s.g); } s.t += dt; const t = s.t, g = s.g, r = u.m.root, F = B.fx;
  const a = e3(cl((t - .5) / .55)), up = Math.max(0, t - 1.3), y = u.y + .35 + u.h * .45 + Math.sin(cl((t - 1.05) / .25) * Math.PI) * .25 + up * up * 16; r.scale.set(s.bs * Math.max(.02, 1 - a), s.bs * Math.max(.02, 1 - a * a), s.bs * Math.max(.02, 1 - a)); r.rotation.y = u.yaw + a * a * 14; r.position.y += a * u.h * .4; u.m.tint(1, .92, .7, .25 + a * .7); if (a >= 1) r.visible = false;
  if (t < .5 || t > 2.6) { g.visible = false; if (t > 2.6 && !B.pvp && u.side === 0 && u.data && !u.lost && u.rg > 0) ring(B, u); return; }
  g.visible = true; const o = e3(cl((t - .5) / .25)), w = 1 - e3(cl((t - .72) / .5)); g.scale.setScalar(g.s * Math.max(.01, o)); g.position.set(u.x + Math.sin(up * 9) * up * .5, y, u.z + Math.cos(up * 9) * up * .5); g.rotation.set(up * 3, a * 9 + up * 13, Math.sin(t * 14) * .12); g.sheet.visible = w > .02; g.sheet.scale.set(.96, Math.max(.01, w * 1.7), 1); g.band.visible = w < .1; if (Math.random() < (up ? .95 : .4)) F.p(g.position.x, g.position.y, g.position.z, { n: up ? 2 : 1, c: '#ffe9a8', c2: '#ffb050', ce: [8, 12], v: up ? .8 : 2, s: .35, l: .6 }); if (!s.w && up > 0) { s.w = 1; F.p(u.x, u.y + .6, u.z, { n: 12, c: '#fff0c0', ce: 8, v: 4, s: .4, l: .45 }); B.hk.sfx('page'); }
}
// 光の輪と、そのまわりのメーター。減ると点が消えていき、書き直すと緑に光って満ちていく
function ring(B, u) { const F = B.fx, q = .5 + .5 * Math.sin(B.t * 3), g = u.rg / 100, N = 30, on = u.rwOn, c = on ? '#80ffb0' : g < .2 ? '#ff7050' : '#ffd970'; F.sp(u.x, u.y + .5, u.z, 1.1 + q * .3, on ? '#a0ffc8' : '#ffe6a0', 12, .9); F.sp(u.x, u.y + .5, u.z, 1.9, on ? '#80ffa0' : '#ffd970', 19, .4 + q * .3); for (let i = 0; i < N; i++) { const a = i / N * 6.283, f = i / N < g; F.sp(u.x + Math.sin(a) * 1.25, u.y + .16, u.z - Math.cos(a) * 1.25, f ? .3 : .15, f ? c : '#504860', 0, f ? 1 : .55); } if (on) for (let k = 0; k < 3; k++) { const a = B.t * 4 + k * 2.094; F.sp(u.x + Math.sin(a) * .8, u.y + .3 + (B.t * .9 + k / 3) % 1 * 1.5, u.z + Math.cos(a) * .8, .4, '#a0ffd0', 15, .9); } }
// 起き上がる時は、巻物が空から落ちてきてほどける
export function unroll(B, u, dt) { const s = u.sc, g = s.g, r = u.m.root; if (!s.back) { s.back = 1; s.t = 0; } s.t += dt; const k = cl(s.t / .3), b = e3(cl((s.t - .22) / .3)); g.visible = s.t < .5; g.scale.setScalar(g.s * (1 - b * .95)); g.position.set(u.x, u.y + u.h * .5 + (1 - k) * (1 - k) * 9, u.z); g.rotation.set(0, s.t * 16, 0); g.sheet.visible = b > .05; g.sheet.scale.set(.96, b * 2, 1); r.scale.setScalar(s.bs * Math.max(.02, b)); u.m.tint(1, .95, .75, 1 - b); if (s.t > .55) { r.scale.setScalar(s.bs); drop(u); u.sc = null; } }
export function drop(u) { if (u.sc) { u.sc.g.removeFromParent(); if (u.sc.bs) u.m.root.scale?.setScalar?.(u.sc.bs); } }
