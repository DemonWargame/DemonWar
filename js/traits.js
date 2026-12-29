// 特性と、モンスターごとの強さの差
import { TR2 } from './n/mon.js';
import { TR3, TRAIT3 } from './mon100.js';
import { M } from './monsters.js';
import { PTR } from './paldata.js';
// 特性: 名前、印(絵)、説明、効果
export const TRAIT = {
  steady: { n: '鋼の心', i: 'shield', d: '弱体の効果をまったく受けない', nobad: 1 },
  nimble: { n: 'ひらり身', i: 'wing', d: '回避の待ち時間が35%短く、よけられる時間が長い', dcd: .65, dinv: .12 },
  quick: { n: '早回し', i: 'clock', d: '妖術と属性のゲージが25%早くたまる', cd: 1.25 },
  coatW: { n: '水ごろも', i: 'w', d: '水の攻撃を半分にする。そのかわり火は2倍受ける', res: { w: .5, f: 2 } },
  coatF: { n: '火ごろも', i: 'f', d: '火の攻撃を半分にする。そのかわり雷は2倍受ける', res: { f: .5, t: 2 } },
  coatE: { n: '岩ごろも', i: 'e', d: '地の攻撃を半分にする。そのかわり水は2倍受ける', res: { e: .5, w: 2 } },
  coatT: { n: '雷ごろも', i: 't', d: '雷の攻撃を半分にする。そのかわり地は2倍受ける', res: { t: .5, e: 2 } },
  coatD: { n: '闇ごろも', i: 'd', d: '闇の攻撃を半分にする。そのかわり血は2倍受ける', res: { d: .5, b: 2 } },
  coatB: { n: '血ごろも', i: 'b', d: '血の攻撃を半分にする。そのかわり闇は2倍受ける', res: { b: .5, d: 2 } },
  plain: { n: 'どこ吹く風', i: 'wind', d: '弱点の属性で攻撃されても、ダメージが増えない', noweak: 1 },
  cornered: { n: '火事場の力', i: 'flame', d: '体力が30%より少ないとき、攻撃が35%上がる', low: 1.35 },
  opener: { n: '先手必勝', i: 'sun', d: '体力が80%より多いとき、攻撃が15%上がる', high: 1.15 },
  guts: { n: 'ど根性', i: 'heart', d: '一度だけ、たおれる攻撃を体力1でこらえる', guts: 1 },
  thorn: { n: 'とげだらけ', i: 'spike', d: '近くから受けたダメージの15%をはね返す', thorn: .15 },
  leech: { n: '生気すい', i: 'drop', d: '弱攻撃で与えたダメージの12%を回復する', leech: .12 },
  sharp: { n: '急所さがし', i: 'eye', d: '会心が12%出やすい', crit: .12 },
  slayer: { n: '大物ぐい', i: 'crown', d: 'ボス、ヌシ、自分より強い相手への攻撃が15%上がる', big: 1.15 },
  spring: { n: '湧き水の体', i: 'heart', d: '戦っている間も、少しずつ体力が回復する', regen: .005 },
  leader: { n: '群れの長', i: 'flag', d: '近くの味方の攻撃を8%上げる', auraA: .08 },
  warden: { n: '守り神', i: 'shield', d: '近くの味方が受けるダメージを8%へらす', auraD: .08 },
  healer: { n: '手当て上手', i: 'plus', d: '回復させる量が20%ふえる', heal: 1.2 },
  echo: { n: '長持ちの歌', i: 'note', d: '味方にかけた強化が40%長くつづく', buff: 1.4 },
  static: { n: '静電気', i: 't', d: '近くから攻撃してきた相手を、ときどきしびれさせる', touch: 'para' },
  ember: { n: '火の粉の体', i: 'f', d: '近くから攻撃してきた相手を、ときどきやけどさせる', touch: 'burn' },
  slime: { n: 'ぬるぬる', i: 'w', d: '近くから攻撃してきた相手を、ときどきおそくする', touch: 'slow' },
  lucky: { n: '福まねき', i: 'coin', d: 'お金が25%ふえる。会心を受けない', luck: 1.25, nocrit: 1 },
  fleet: { n: '韋駄天', i: 'wing', d: '動く速さが12%上がる', spd: 1.12 },
  heavy: { n: '動かざる山', i: 'mount', d: '吹き飛ばされず、受けるダメージが10%へる。動きは8%おそい', nokb: 1, take: .9, spd: .92 },
  combo: { n: '連撃の達人', i: 'claw', d: '弱攻撃を当てつづけるほど攻撃が上がる(最大25%)', combo: .05 },
  master: { n: '属性の極み', i: 'star', d: '属性攻撃と妖術の効果が25%上がる', elem: 1.25 },
  brute: { n: '力まかせ', i: 'fist', d: '強攻撃の威力が25%上がる', strong: 1.25 },
  hexer: { n: '念入りな呪い', i: 'skull', d: '敵にかけた弱体が35%強く、長くつづく', hex: 1.35 },
  avenge: { n: '仇討ち', i: 'flame', d: 'たおれている味方1体につき、攻撃が15%上がる', avenge: .15 },
  undying: { n: 'よみがえり', i: 'skull', d: 'たおれても、一度だけ8秒後に体力30%で起きあがる', undying: 1 },
  veil: { n: 'うす衣', i: 'shield', d: '30秒ごとに、体力の12%を守るバリアを張る', veil: .12 },
  glass: { n: '諸刃', i: 'claw', d: '攻撃が18%上がる。そのかわり受けるダメージも15%ふえる', atk: 1.18, take: 1.15 },
  sly: { n: 'かくれ上手', i: 'eye', d: '敵にねらわれにくい', aggro: .4 },
  proud: { n: '目立ちたがり', i: 'flag', d: '敵にねらわれやすい。受けるダメージが8%へる', aggro: 2, take: .92 },
  counter: { n: '見切り', i: 'wind', d: 'ぎりぎりでよけた後の一撃が、さらに50%強くなる', counter: 1.5 },
};
Object.assign(TRAIT, TRAIT3); // 新しい100体の特性。効果は new100.js
// 番号|強さ(E<D<C<B<A<S)|体力 攻撃 守り 速さ(%)|特性
const T = `1|C|100 104 94 106|ember
2|C|112 96 108 90|slime
3|E|104 90 106 104|echo
4|D|92 106 92 112|sly
5|B|88 112 88 114|combo
6|D|96 106 94 108|opener
7|D|112 96 104 92|undying
8|D|100 100 96 106|lucky
9|D|106 110 92 102|glass
10|B|102 108 98 100|cornered
11|B|108 106 104 88|avenge
12|E|100 100 98 110|nimble
13|C|98 106 96 102|leech
14|B|106 110 98 94|brute
15|D|100 98 104 100|hexer
16|B|90 108 90 116|counter
17|D|98 100 110 96|thorn
18|C|104 100 106 98|leader
19|E|94 96 98 112|coatW
20|A|100 106 98 104|master
21|C|96 106 94 108|quick
22|D|98 104 94 108|plain
23|C|114 92 110 90|lucky
24|A|96 110 92 110|fleet
25|E|108 88 108 98|static
26|D|116 90 102 86|spring
27|B|108 102 106 88|coatB
28|C|92 100 94 112|undying
29|E|122 98 100 76|steady
30|C|94 104 94 104|static
31|B|104 98 102 102|healer
32|D|104 98 108 94|proud
33|C|102 100 98 98|plain
34|A|114 94 114 80|warden
35|D|88 108 88 114|leech
36|E|90 98 92 116|nimble
37|C|112 98 106 88|slime
38|C|88 106 90 116|coatF
39|D|94 108 104 104|thorn
40|E|114 90 106 88|spring
41|C|98 104 98 104|quick
42|C|94 108 96 106|counter
43|C|108 102 104 92|veil
44|D|98 104 98 104|guts
45|S|102 108 98 100|master
46|D|100 98 98 104|sly
47|B|118 96 104 84|coatW
48|C|94 100 96 106|nimble
49|D|92 98 92 114|plain
50|A|108 106 104 88|brute
51|E|100 94 102 102|healer
52|A|94 114 92 106|sharp
53|D|106 98 100 94|hexer
54|C|100 102 96 106|coatT
55|A|94 102 94 108|echo
56|S|118 90 118 78|heavy
57|S|98 104 96 106|undying
58|S|94 112 94 110|sharp
59|S|94 110 92 108|quick
60|A|102 100 104 98|hexer
61|C|104 96 100 100|guts
62|B|90 112 90 106|slayer
63|B|114 98 112 82|coatE
64|C|112 100 104 90|undying
65|D|116 92 106 88|coatE
66|C|102 100 100 100|leech
67|B|108 112 104 84|heavy
68|A|110 106 104 86|cornered`;
export const TIER = ['E', 'D', 'C', 'B', 'A', 'S'], TPOW = [.9, .945, .99, 1.04, 1.09, 1.14], TC = ['#8a8f98', '#5a9a6a', '#4a8fc8', '#a06ad0', '#e0882a', '#e8c33a'];
for (const l of (T + '\n' + TR2.trim() + '\n' + TR3.trim() + '\n' + PTR.trim()).split('\n')) { const [i, t, s, k] = l.split('|'), m = M[+i]; if (m) { m.tier = TIER.indexOf(t); m.sh = s.split(' ').map(v => v / 100); m.tr = k; } }
export const pow = id => TPOW[M[id]?.tier ?? 2];
// 強いモンスターほど「儀」が少しだけ見つかりにくい(いちばん弱い 105%、いちばん強い 95%)
export const luckOf = id => 1.05 - .02 * (M[id]?.tier ?? 2);
export const COST = [1, 2, 3, 4, 5, 6], CAP = 21; // 対戦の編成コスト
