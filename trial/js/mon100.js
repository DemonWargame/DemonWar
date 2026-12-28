// 新しい仲間のうち、体験版で先に会える8体のデータ。元の表は characters/data/mon.txt。効果のプログラムは new100.js
export const MON3 = `
503|スネコスリスリ|e|H|quad|1.0|press flick lunge|すねこすり八の字/slash/arc r2.8 a220/2/p|y3 mossheal slipfloor|slip|1|足にすりよるスネコスリ。すりよりすぎて、リスと合体したことに気づいていない。
504|ケウケゲンキ|w|H|hop|1.3|flap punchR press|珍毛ふりまき/shake/nova r3/2/m|y4 bubble charmheal|shell|2|めったに見られない毛むくじゃらの妖怪。会えた日は、とても元気が出る。
505|テンジョウナメクジ|d|S|snake|1.2|lunge press wobble|天井ぽたり/press/leap l4 r2.5/2.1/p|y5 venomspit sinkhand|sink|1|天井をなめて回るナメクジ。なめたあとが人の顔に見えると評判。
509|アルパカイブツ|b|A|quad|1.7|headbutt stomp bite|怪物つば飛ばし/spit/proj n3 a30 s13 r.5/.85/m|y9 bloodpool shellspin|sway|1|毛の下に何がいるのか、だれも知らない。刈ろうとした人は、口を閉ざしている。
513|モルモットモ|e|S|hop|1.0|press wobble headbutt|もちもち体当たり/ball/dash l5 w1.7/2.1/p|y13 sandpool beanmine|roll|1|きんちゃくのように口をしばったモルモット。中身はおもちだと言いはる。
514|オカメインコ|e|S|fly|1.15|peck flick wingslap|おかめ笑い/laugh/nova r3.2/2/m|y14 laughwave healflame|glide|2|おかめのお面で生まれたインコ。おこっていても笑って見えるので、苦労が多い。
524|アカシタビラメ|w|T|swim|1.0|lunge tailwhip press|べろ出しばあ/lunge/line l6 w1.8/2.3/p|y24 tongue mudpool|sink|1|水門の上から舌を出す妖怪の、すごく平たい親せき。舌のほうが厚い。
525|ベトベトサンゴ|w|H|biped|1.35|press wobble flap|べとべと足音/stomp/nova r3/2/p|y25 bubble acidpool|splash|1|夜道でついてくる足音の正体。「お先にどうぞ」と言うと、照れて赤くなる。`;
export const ATK3 = `
y3|転ばせすりすり|lunge|dash l7 w1.5|.8|e|slow|1
y4|ありがた毛玉|throw|lob n3 r1.6 g3|.8|w|wet|1
y5|天井のしみ|spit|pool n2 r2.8 d7|.35|d|curse|1
y9|もこもこ変身|roar|buff r7|0|g|atkup|1
y13|小判もち|throw|proj n4 a50 s10 r.4|.7|e|slow|1
y14|福よび拍手|wingslap|donut r7 i2.4|.9|e|atkdn|1
y24|赤いおしらせ|lunge|sweep l8 w1.4 a100 d1|1|w|slow|1
y25|さんご産み|shake|spiral n18 d1.6 s4|.5|w|wet|1`;
export const TR3 = `
503|E|104 92 100 114|x3
504|D|110 90 104 92|x4
505|E|112 92 100 82|x5
509|D|108 104 96 94|x9
513|E|116 88 104 86|x13
514|D|100 92 98 104|x14
524|D|116 100 110 84|x24
525|E|112 88 104 88|x25`;
export const YO3 = `
503|すねこすり大行進|chase n7 r2.2 g.18|1.1|slow|heal:.4 buff:spdup
504|希有希見・毛のご利益|curse r9|1.4|wet|heal:.42 buff:regen
505|天井嘗・夜の大しみ|pool n4 r3 d5|.58|curse|bad:slow buff:defup
509|毛刈り・正体見たり|nova r6.8|6|bleed|bad:defdn self:atkup
513|餅つき・ぺったん祭り|lob n5 r2.4 g2.5|1.3|slow|buff:defup buff:regen
514|おかめ八目・福の神まねき|sweep l12 w2.2 a140 d1.4|2.4|slow|heal:.3 gauge:22
524|赤舌・水門ひらき|wave l14 w9 s7|3|wet|shield:.18 taunt
525|べとべとさん・さんごの足音|pool n3 r3 d5|.5|wet|heal:.44 shield:.08`;
export const TT3 = `
x3|足もとの友|wing|走っている味方の速さを10%上げる。自分は「おもい」にならない
x4|めったにいない|eye|敵の1回目の攻撃は必ずはずれる。1回の戦いに一度だけ
x5|天井ぐらし|shield|上から落ちてくる攻撃と、ふってくる攻撃を受けない
x9|毛の下はひみつ|fist|体力が半分になると一度だけ、守りが下がって攻撃が30%上がる
x13|もっちり|shield|吹き飛ばされたとき、ダメージが半分になる
x14|笑う門|star|10秒ごとに、近くの敵ひとりへ笑いかけて2秒だけ手を止めさせる。大物には効かない
x24|平たい体|wing|まっすぐ飛んでくる弾が、15%の確率で上を通りすぎる
x25|お先へどうぞ|flag|敵にねらわれにくい。ほかの味方に先頭をゆずっている間、近くの味方の守りが6%上がる`;
// 特性の説明。印は x番号
export const TRAIT3 = Object.fromEntries(TT3.trim().split('\n').map(l => { const [k, n, i, d] = l.split('|'); return [k, { n, i, d }]; }));
// 進化と合成。結果が新しい仲間になるものは、11章に入ってから使える
export const EVO3 = { 585: [583, 28, 10], 504: [563, 24, 8], 514: [564, 22, 7], 529: [595, 26, 9] };
export const FUSE3 = [[13, 529, 546], [68, 523, 591], [31, 508, 590], [6, 552, 600], [24, 14, 568], [60, 534, 567], [50, 556, 587], [68, 54, 588], [519, 47, 577], [14, 38, 545], [21, 9, 535], [34, 550, 539]];

// 探索の場所。11章から、話が進むとふえる
export const FIELD3 = `
マヨイコ広場|野|forest|2|503,504,505,509|e,w|見なれない妖魔が、先に遊びに来ている広場。本編の11章からの仲間に、ひと足早く会える。
ヨビコミ沼|野|swamp|2|513,514,524,525|w,e|沼のほとりで、だれかが手まねきしている。ここにも、先に来た新しい妖魔がいる。`;
// モデルのまとめ: どの子がどのファイル(p/k5xx.js)に入っているか。bundle.py が作る
export const PK = {};
