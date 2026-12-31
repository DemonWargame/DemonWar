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
// 装備と素材の一覧、売値、装備の特殊能力(戦いでの効果は new100.js の gearHook)
// 素材: 名前、売値、手に入れ方。手に入りにくいほど高く売れる
export const MAT2 = {
  n: ['ふつうの素材', 8, 'どの敵からもよく落ちる'], f: ['火の素材', 20, '火の敵と、探索の採集'], w: ['水の素材', 20, '水の敵と、探索の採集'], e: ['地の素材', 20, '地の敵と、探索の採集'], t: ['雷の素材', 24, '雷の敵と、探索の採集'],
  iron: ['人間の鉄', 32, '人間と、街の探索'], d: ['闇の素材', 40, '闇の敵と、暗い土地の採集'], b: ['血の素材', 40, '血の敵と、暗い土地の採集'], light: ['光のかけら', 160, '天の敵と、ボスファイト'],
  horn: ['ヌシの角', 350, '紫のオーラのヌシと、探索の中ボス'], gem: ['深山の原石', 450, '探索の採集で、まれに出る'], boss: ['大物の紋章', 500, 'ボスファイトに勝つ'], seal: ['地の主のうろこ', 700, '探索の「主」をたおす'], old: ['古い小判', 1200, '宝箱に、まれに入っている'],
  star: ['星くず', 1500, 'Lv60以上の敵が、まれに落とす'], king: ['王者の証', 3500, 'ボスファイトの、いちばん上の難しさに勝つ'], silk: ['女神の糸', 5000, 'ボスファイトの女神戦に勝つ']
};
// 特殊能力: 名前、印、説明、効果。効果の名前は上の特性と同じ。それ以外は new100.js の gearHook で働く
export const AB = {
  edge: ['急所ねらい', 'eye', '会心が8%出やすい', { crit: .08 }], keen: ['一点集中', 'eye', '会心が20%出やすい', { crit: .2 }], suck: ['血すい', 'drop', '弱攻撃のダメージの6%を回復する', { leech: .06 }], suckB: ['大食らい', 'drop', '弱攻撃のダメージの14%を回復する', { leech: .14 }],
  combo: ['止まらない手', 'claw', '弱攻撃を当てつづけるほど、攻撃が上がる(最大25%)', { combo: .04 }], brute: ['大ぶり', 'fist', '強攻撃の威力が20%上がる', { strong: 1.2 }], elem: ['力の通り道', 'star', '属性攻撃の威力が20%上がる', { elem: 1.2 }], elemB: ['念じる力', 'star', '属性攻撃の威力が45%上がる', { elem: 1.45 }],
  big: ['大物ねらい', 'crown', 'ボス、ヌシ、自分より強い相手への攻撃が20%上がる', { big: 1.2 }], first: ['一番のり', 'sun', '体力が80%より多いとき、攻撃が18%上がる', { high: 1.18 }], low: ['底力', 'flame', '体力が30%より少ないとき、攻撃が45%上がる', { low: 1.45 }], count: ['返しの構え', 'wind', 'ぎりぎりでよけた後の一撃が、40%強くなる', { counter: 1.4 }],
  guts: ['七転び', 'heart', '一度だけ、たおれる攻撃を体力1でこらえる', { guts: 1 }], rise: ['身がわり', 'skull', 'たおれても、一度だけ8秒後に起きあがる', { undying: 1 }], thorn: ['針のむしろ', 'spike', '近くから受けたダメージの15%をはね返す', { thorn: .15 }], regen: ['じわじわ回復', 'heart', '戦っている間も、少しずつ体力が回復する', { regen: .004 }],
  veil: ['守りの膜', 'shield', '30秒ごとに、体力の12%を守るバリアを張る', { veil: .12 }], quick: ['早ため', 'clock', '妖術のゲージが20%早くたまる', { cd: 1.2 }], yo: ['ためおき', 'note', '妖術のゲージが40たまった状態で始まる', { yo0: 40 }], calm: ['平常心', 'shield', '弱体の効果をまったく受けない', { nobad: 1 }],
  flag: ['応援', 'flag', '近くの味方の攻撃を7%上げる', { auraA: .07 }], ward: ['守りの音', 'shield', '近くの味方が受けるダメージを7%へらす', { auraD: .07 }], song: ['長い余韻', 'note', '味方にかけた強化が30%長くつづく', { buff: 1.3 }], cure: ['手当て', 'plus', '回復させる量が25%ふえる', { heal: 1.25 }],
  dodge: ['ひらひら', 'wing', '回避の待ち時間が25%短い', { dcd: .75 }], hide: ['しのび足', 'eye', '敵にねらわれにくい', { aggro: .45 }], look: ['目立つ', 'flag', '敵にねらわれやすい', { aggro: 2.2 }], tough: ['どっしり', 'mount', '受けるダメージが12%へり、吹き飛ばされない', { take: .88, nokb: 1 }], thin: ['もろい', 'claw', '受けるダメージが20%ふえる', { take: 1.2 }],
  luck: ['金運', 'coin', '敵が落とすお金が40%ふえる', { luck: 1.4 }], study: ['勉強熱心', 'book', '付けている子の経験値が25%ふえる', { exp: .25 }], find: ['宝さがし', 'bag', 'たおした敵が、ときどき素材を余分に落とす', { find: .25 }],
  burn: ['やけどの刃', 'f', '弱攻撃で、ときどきやけどさせる', { st: ['burn', .1] }], wet: ['水びたし', 'w', '弱攻撃で、ときどきびしょぬれにする', { st: ['wet', .12] }], para: ['ビリビリ', 't', '弱攻撃で、ときどきしびれさせる', { st: ['para', .08] }], heavy: ['ずっしり', 'e', '弱攻撃で、ときどき動きを重くする', { st: ['heavy', .1] }], curse: ['のろいの刃', 'd', '弱攻撃で、ときどきのろう', { st: ['curse', .1] }], bleed: ['ギザギザ', 'b', '弱攻撃で、ときどき出血させる', { st: ['bleed', .1] }],
  grow: ['うなる刃', 'up', '敵をたおすたびに攻撃が1.5%上がる(出動ごとに最大30%)', { grow: .015 }], late: ['スロースターター', 'clock', '戦いが長いほど攻撃が上がる(3分で最大30%)', { late: .3 }], eat: ['おかわり', 'heart', '敵をたおすと、体力が6%回復する', { eat: .06 }], lone: ['最後のひとり', 'flame', '立っている味方が自分だけのとき、攻撃が60%上がる', { lone: .6 }], under: ['下剋上', 'up', '強さがEかDの子が付けると、攻撃が30%上がる', { under: .3 }],
  dice: ['運まかせ', 'star', '1発ごとに、威力が0.4倍から1.9倍まで変わる', { dice: 1 }], miss: ['ふにゃふにゃ', 'dn', '5回に1回、まったく効かない', { miss: .2 }], cost: ['刀の代金', 'skull', '強攻撃を使うたびに、自分の体力が5%へる', { cost: .05 }],
  pan: ['いい音', 'note', '当たると、いい音が鳴る。強さには関係ない', { pon: ['カーン！', 'コーン！'] }], pashi: ['ツッコミ', 'note', '当たると、いい音が鳴る。強さには関係ない', { pon: ['スパーン！', 'なんでやねん！'] }], piko: ['ピコピコ', 'note', '当たると、ピコッと鳴る。強さには関係ない', { pon: ['ピコッ', 'ピコピコッ'] }], ga: ['おしゃべり', 'note', '攻撃が当たると、鳴く。強さには関係ない', { pon: ['ガァ', 'グワッ', 'ガァガァ'] }], beta: ['生ぐさい', 'note', '当たると、ペチッという。強さには関係ない', { pon: ['ペチッ', 'カチンコチン！'] }],
  rF: ['火よけ', 'f', '火の攻撃を30%へらす', { res: { f: .7 } }], rW: ['水よけ', 'w', '水の攻撃を30%へらす', { res: { w: .7 } }], rE: ['地よけ', 'e', '地の攻撃を30%へらす', { res: { e: .7 } }], rT: ['雷よけ', 't', '雷の攻撃を30%へらす', { res: { t: .7 } }], rD: ['闇よけ', 'd', '闇の攻撃を30%へらす', { res: { d: .7 } }], rB: ['血よけ', 'b', '血の攻撃を30%へらす', { res: { b: .7 } }]
};
// 名前の印|名前|w武器 a飾り|作る難しさ(1〜7)|作れるようになる章|お金|能力(%)|特殊能力|材料(uは、材料に使う装備)|ひとこと|x=おふざけ s=手間のわりに弱い
const GT = `twig|ひろった枝|w|1|3|60|atk4||n3|ひろったままの枝。ニードは「加工した」と言いはる。|x
bokuto|けいこの木刀|w|1|3|400|atk9||n10 e4|素ぶりのしすぎで、手の形にへこんでいる。
harisen|大ハリセン|w|1|3|250|atk5|pashi|n12|痛くはない。ただ、心にひびく。|x
pan|鉄のフライパン|w|2|3|600|atk8 def4|pan|iron6 f4|目玉焼きも作れる。戦いのあとに。|x
kunai|影ぬいのクナイ|w|2|4|1100|atk11 spd3|edge|iron6 n10|投げずに、手に持って使うのがコツ。
daikon|ひえた大根|w|2|4|500|atk10|wet|w10 n6|とれたて。いたむ前に戦いたい。|x
yari|夕立の槍|w|2|4|1300|atk14 el-w||w12 n8|ふると、少しだけ雨のにおいがする。
uchiwa|火の粉のうちわ|w|2|4|1300|atk12 el-f|burn|f12 n8|あおぐほど、相手が熱くなる。
piko|ピコピコハンマー|w|2|5|900|atk6|piko para|t8 n10|子どものおもちゃ。なぜか、しびれる。|x
muchi|いばらのむち|w|3|5|2200|atk15 el-b|bleed|b14 e8|持つ方も、少し痛い。
kama|三日月のかま|w|3|5|2200|atk15 el-d|suck|d14 iron6|刃の形は、その夜の月と同じになる。
yumi|いなずまの弓|w|3|5|2400|atk16 el-t|para|t16 iron6|弦をはじくと、遠くの空が光る。
tsuru|親方のつるはし|w|3|6|2800|atk14 el-e|heavy find|iron14 e14|どこをほれば良いか、道具の方が知っている。
rusty|さびた大剣|w|5|6|6000|atk5 spd-6||iron60 e40 gem2|みがいても、みがいても、さびている。……中で、何かがねむっている。|s
senba|千羽づるの槍|w|5|6|1000|atk7||n250 w20|1000羽おった。肩がこった。強さは、木刀くらい。|s
dice|サイコロの大槌|w|3|6|3300|atk18|dice|e10 t10 old1|勝負は時の運。ふるたびに、目が変わる。|x
katana|名もなき刀|w|4|6|5200|atk22|edge|iron30 horn1|名前を付ける前に、作った人がいなくなった。
tatsu|たつまきの爪|w|4|6|5000|atk18 spd4|combo|t24 horn2|とまると死ぬ、というつもりでふる。
hana|花びらのなぎなた|w|4|7|6200|atk21|count|b20 w14 horn2|よけた後に、花びらがまう。
odzuchi|大地わりの槌|w|4|7|7000|atk28 spd-6 el-e|brute|e40 iron20 horn2|うっかり落として、井戸をほったことがある。
taimatsu|旅人のたいまつ|w|4|7|6600|atk20 el-f|low|f36 horn2|消えそうなときほど、強く燃える。
spoon|まがったスプーン|w|4|7|4000|atk1|elemB|iron10 d20 old1|念じたら、まがった。もどし方は知らない。|x
ohfude|墨の大筆|w|4|7|6800|atk19 el-d|elem|d30 n40 horn2|一筆で、相手の顔に落書きできる。
okama|墓守の大がま|w|5|8|9500|atk27 el-d|eat|d40 b20 seal1|草かり用だった、ということになっている。
drill|ハグルマドリル|w|5|8|10500|atk24 el-t|grow|iron50 t30 seal1|回るほど調子が出る。止め方の説明書はない。
ikari|しずんだいかり|w|5|8|11000|atk34 spd-8 el-w|big heavy|w40 iron40 seal2|船の方は、まだ見つかっていない。
kinken|純金の剣|w|5|8|60000|atk8 spd-4|luck|old6|重い。やわらかい。すぐまがる。でも、高く売れる。|x
ichiban|一番槍|w|5|9|12000|atk30 spd3|first|iron40 f30 seal2|いちばんに走り、いちばんに帰ってくる。
okiba|山犬の大牙|w|5|9|13000|atk26|suckB|b40 horn5 seal1|むかし、山を3つしたがえた犬の牙。
maguro|冷凍マグロ|w|5|9|9000|atk34 spd-5 el-w|beta wet|w60 light6 seal2|一本づりの大物。とかすと、弱くなる。おいしくなる。|x
orochi|八またの牙|w|6|10|22000|atk38|combo bleed|b50 boss6 seal2|8本のうち1本は、にせ物。どれかは分からない。
shaku|大王のしゃく|w|6|10|24000|atk35 el-d|big curse|d60 boss8 horn6|これでたたかれると、うそをつけなくなる。
noroi|名を呼ぶ刀|w|6|11|26000|atk55|cost thin|b60 d60 king1|夜中に、持ち主の名前を呼ぶ。返事をしてはいけない。
hoshi|星くずの杖|w|6|12|28000|atk34 el-t|elem quick|star4 light20 gem4|願いごとは、3回まで。もう2回使われている。
tachi|女神の裁ちばさみ|w|7|12|40000|atk44 cut|keen|silk3 usnip light30|運命の糸を、うっかり切ってしまうことがある。
mezame|目ざめの大剣|w|7|13|60000|atk65 spd5|keen brute|urusty star8 king3 gem10|さびは、ふうじ印だった。ニードは、だまって頭を下げた。
happa|おまじないの葉|a|1|3|60|def4||n4|頭にのせる。化けられるとは言っていない。|x
tenugui|まめしぼりの手ぬぐい|a|1|3|300|hp6||n10|汗をふくと、もう少しがんばれる。
kutsu|かたほうのくつ下|a|1|3|100|spd2||n6|もう片方は、洗たくのたびに遠くへ行く。|x
omF|火よけのお守り|a|2|4|1200|def6|rF|w10 n10|「火の用心」と書いてある。
omW|水よけのお守り|a|2|4|1200|def6|rW|t10 n10|ぬらさないこと、という注意書きつき。
omE|地よけのお守り|a|2|4|1200|def6|rE|f10 n10|転びにくくなる気もする。
omT|雷よけのお守り|a|2|4|1200|def6|rT|e10 n10|おへそをかくす絵が、中に入っている。
zabu|ふかふかざぶとん|a|2|4|900|def5 spd-4|tough|n24|なげないでください。|x
mugi|麦わらぼうし|a|2|4|1500|hp5|study|n20 e6|ひなたで本を読むのに、ちょうどいい。
geta|一本歯のげた|a|3|5|2000|spd12||e12 iron4|なれるまでに、3回は転ぶ。
omD|闇よけのお守り|a|3|5|2400|def8|rD|b12 n14|夜でも、ほんのり光る。
omB|血よけのお守り|a|3|5|2400|def8|rB|d12 n14|けがをしても、泣かなくなる。
hyotto|ひょっとこの面|a|3|5|1800|def12|look|e12 f8|笑わせた方の勝ち。敵が寄ってくる。|x
ahiru|おふろのアヒル|a|3|5|1500|hp8|ga|w20|おふろの外でも、いっしょがいい。|x
megane|ぐるぐるめがね|a|3|5|1600|def2|study study miss|iron6 light2|とても、かしこくなる。前は、ほとんど見えない。|x
kasa|からかさ|a|3|6|3000|def8 spd4|dodge|w14 n20|風の強い日は、持ち主ごと飛ぶ。
mino|かくれみの|a|3|6|2800|def6|hide|n40 e14|かくれているつもりの足が、見えている。
neko|まねき猫|a|4|6|5000|hp4|luck|e20 old1|右手はお金、左手は人。両手を上げると、ばんざい。
daruma|七転びだるま|a|4|6|5500|hp10|guts|f20 b12 horn2|目を入れるのは、勝ってから。
kaimyo|薬師のくすり箱|a|4|6|5000|hp8|cure|e24 w14 horn1|いちばん下の引き出しは、にがいので開けない。
fue|とおり雨の笛|a|4|6|5000|spd4|song|w20 t14 horn1|音が消えたあとも、しばらく耳に残る。
karabako|からっぽの宝箱|a|5|7|3000|def3||iron30 gem3 old1|あけた。からっぽだった。きれいに作ったのに。|s
donguri|百年どんぐり|a|5|7|2000|hp5 def2||n200 e60|百年みがかれた、どんぐり。リス軍曹が、じっと見ている。|s
hari|はりねずみのちゃんちゃんこ|a|4|7|6000|def14|thorn|n50 iron20 horn2|着ると、だれも肩をたたいてくれない。
hachi|下剋上のはちまき|a|4|7|6500|spd3|under|f24 t24 horn3|小さい子ほど、よく似合う。
tokei|とまった時計|a|4|7|6800|spd3|quick|iron20 t24 gem1|1日に2回だけ、正しい。
sumi|底なしの墨つぼ|a|4|8|7200|atk5|yo|d30 n60 gem1|のぞくと、だれかと目が合う。
jindai|いくさ太鼓|a|5|8|10000|hp8|flag|b30 e30 seal1|となりの山からも、苦情が来た。
kane|守りのつり鐘|a|5|8|10000|def12|ward|iron60 seal1|首にかけるには、大きすぎる。
ishi|つけもの石|a|5|8|4000|def30 spd-16|tough|e120 gem1|ただの、とても重い石。漬け物は、おいしくなる。|x
hannya|はんにゃの面|a|5|9|12000|atk15|low thin|b40 d30 seal1|つけると、外したくなくなる。
kabuto|若武者のよろい|a|5|9|13000|def28 hp8||iron80 seal2|まだ、少しだけ大きい。
migawari|身がわり人形|a|5|9|14000|hp5|rise|n80 d30 seal2|夜のうちに、かみの毛がのびている。
hitori|ひとりぼっちの勲章|a|5|9|9000|atk6|lone|d50 light6|さいごまで立っていた子に、おくられる。
furo|朝ねぼうのまくら|a|5|10|11000|hp18|late|w50 n80 seal1|あと5分だけ。5分たつと、とても強い。|x
hagoro|天のはごろも|a|6|10|24000|def18 spd8|veil calm|light40 boss6 gem3|かえしてほしいと、ときどき空から声がする。
kunsho|大物食いの勲章|a|6|11|22000|atk12 def12 hp12|big|boss14 horn6|大きい相手ほど、おいしく見える。
kurogane|黒がねの大よろい|a|6|11|26000|def45 hp10 spd-10|tough|iron160 gem8 king1|着るのに30分。ぬぐのに1時間。
shinzo|竜の心ぞう|a|6|12|30000|hp45|regen|b80 star3 seal6|まだ、とくんとくんと鳴っている。
rinne|めぐる光の輪|a|7|12|42000|hp28 def22|rise regen|silk3 umigawari light40|頭の上でまわる。ねるときは、少しまぶしい。
okan|まことの王冠|a|7|13|60000|atk20 def20 hp20 spd6|flag ward|king5 star6 ucrown old8|かぶる者を、王冠の方がえらぶ。`;
export const GEAR2 = {}; for (const l of GT.split('\n')) {
  const [id, n, k, lv, ch, g, s, ab, m, d, x] = l.split('|'), o = GEAR2[id] = { n, k, lv: +lv, ch: +ch, g: +g, m: {}, d, ab: ab ? ab.split(' ') : [] }; if (x) o[x] = 1;
  for (const p of s.split(' ')) { const [, a, v] = p.match(/^([a-z]+)(-?\w*)$/); if (a === 'el') o.el = v.slice(1); else o[a] = v ? +v / 100 : 1; } for (const p of m.split(' ')) if (p[0] === 'u') o.u = p.slice(1); else { const [, a, c] = p.match(/^([a-z]+)(\d+)$/); o.m[a] = +c; }
}
// 前からある装備の、難しさとひとこと
export const OLD = { fang: [1, '小さいけれど、よくとがっている。'], bell: [1, '鳴らすと、悪いものが一歩さがる。'], sash: [2, 'しめると、足が前に出る。'], ember: [2, 'こするたびに、火花がちる。'], drop: [2, 'いつもひんやりしている。'], clod: [2, 'つめの間に土が入るが、気にしない。'], spark: [2, '冬は、とくにパチパチする。'], gourd: [2, 'ふると、元気な音がする。'], night: [3, '夜になると、かすかに鳴く。'], rust: [3, '赤いのは、さびのせい。たぶん。'], iron: [3, '鉄くずを集めて、たたいた胸当て。'], drum: [3, '軍曹のお下がり。バチは別売り。'], crown: [4, '王さまの機械から外れた歯車。'], mirror: [4, 'うつった自分が、少しおくれて動く。'], oni: [4, '鬼に金棒。鬼でなくても金棒。'], snip: [4, 'あやつり人形の糸を切るための、はさみ。'] };
// 売値: お金と素材の値打ちを足した物の半分。純金の剣だけは高く売れる
export const worth = (G, k) => { const g = G[k]; return g ? g.g + Object.entries(g.m).reduce((a, [i, n]) => a + (MAT2[i]?.[1] || 0) * n, 0) + (g.u ? worth(G, g.u) : 0) : 0; };
export const sellG = (G, k) => Math.max(10, Math.round(worth(G, k) * (k === 'kinken' ? .9 : .5) / 10) * 10);
// 特性(t)に、装備(L)の特殊能力を重ねる。対戦(hf)では数字の効果が半分になり、「一度だけ」などの効果は出ない
const ADD = new Set(['crit', 'leech', 'thorn', 'regen', 'combo', 'veil', 'auraA', 'auraD', 'dinv']), MUL = new Set(['low', 'high', 'big', 'elem', 'strong', 'counter', 'luck', 'cd', 'heal', 'buff', 'hex', 'take', 'atk', 'dcd', 'aggro']), FLAG = new Set(['guts', 'undying', 'nobad', 'nokb', 'noweak']);
export function blend(t, L, hf) { const o = { ...t }; for (const g of L) for (const a of g.ab || []) { const E = AB[a]?.[3] || {}; for (const k in E) { const v = E[k]; if (ADD.has(k)) o[k] = (o[k] || 0) + v * (hf ? .5 : 1); else if (MUL.has(k)) o[k] = (o[k] || 1) * (hf ? 1 + (v - 1) / 2 : v); else if (FLAG.has(k)) { if (!hf) o[k] = 1; } else if (k === 'res') { o.res = { ...o.res }; for (const e in v) o.res[e] = (o.res[e] || 1) * (hf ? 1 - (1 - v[e]) / 2 : v[e]); } } } return o; }
// 特性にない効果だけを集める
export function extra(L) { const o = {}; for (const g of L) for (const a of g.ab || []) { const E = AB[a]?.[3] || {}; for (const k in E) if (!ADD.has(k) && !MUL.has(k) && !FLAG.has(k) && k !== 'res') { if (k === 'st') (o.st ||= []).push(E[k]); else if (typeof E[k] === 'number') o[k] = (o[k] || 0) + E[k]; else o[k] = E[k]; } } return Object.keys(o).length ? o : null; }
