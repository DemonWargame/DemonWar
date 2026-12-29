// 物語限定の仲間10体(69〜78)。1-1のあと、草むらから1体だけ出てくる。儀、召喚、対戦の相手には出ない
// 番号|名前|属性|職|つくり|高さ|弱攻撃3段(型)|強攻撃 名前/型/攻撃の形/威力/物か魔|敵のときの技3つ|回避|レア度|図鑑の説明
export const PRAW = `
69|マヨイヌ|f|A|quad|1.1|bite headbutt clawR|まっすぐ帰りたい/charge/dash l7 w2/2.5/p|foxfire hisaki pounce|roll|3|いつも道に迷っている豆柴。首のちょうちんは「見つけてもらうため」につけている。
70|イナズマウス|t|A|biped|1.1|punchR punchL tailwhip|雷だいこ連打/drum/nova r3.4/2.4/m|zigzag thundercry drumwave|dash|3|雷さまの太鼓を拾った、ねずみ。返しに行きたいが、空の上への行き方が分からない。
71|テノリュウ|w|A|biped|1.1|clawR clawL tailwhip|はじめての大波/breath/line l7 w1.7/2.4/m|bubble wavelet pounce|hop|3|たまごのからを、ぼうし代わりにしている手のり竜。手にのるのは、あと一年くらい。
72|クワガタナ|d|A|biped|1.35|slash slashB gore|大あご一文字/scythe/arc r3.6 a150/2.6/p|darkpins sickle windcut|backstep|3|大あごが刀になったクワガタ。みね打ちしかしないと、心に決めている。
73|ダンゴムシャ|e|T|heavy|1.35|headbutt punchR belly|だんご転がし/ball/dash l6 w2.2/2.2/p|quakering shellspin bodyslam|shell|3|三色だんごのかぶとの、だんごむし武者。丸まれば無敵。ただし、前が見えない。
74|ヒツジグモ|t|H|quad|1.15|headbutt stomp clawR|おひるね雷雲/shake/nova r3.2/2/m|healdance thundercry echo|hop|3|空から落ちてきた、ひつじ雲。数えると、数えた人から先にねむる。
75|ハチミツバ|e|H|fly|1.0|peck wingslap dive|四つ葉のひと刺し/dive/dash l5 w1.6/2.1/p|healdance mossheal seedrain|flutter|3|頭に四つ葉がはえた花ばち。はちみつをなめると、いいことが、ひとつだけ起きる。
76|チョウチンアンコ|d|S|swim|1.15|bite finslap press|甘いさそい灯/flare/nova r3.4/2/m|liesmoke glare inkrain|splash|3|あんこ色のアンコウ。ちょうちんの灯りで、暗い所にいる子を、むかえに行く。
77|カラカサネ|w|S|hop|1.25|wobble press spinkick|二枚がさね大回転/spinTail/arc r3.4 a360/2.1/m|bubble wavelet liesmoke|spin|3|かさを二枚かさねた、おばけ。一枚は自分、もう一枚は、ぬれている子のため。
78|アカベコロン|b|S|quad|1.15|headbutt gore stomp|首ふり厄ばらい/headbutt/nova r3.2/2.1/p|redcross rageroar stompline|slide|3|首がゆれつづける、赤いべこ。赤い色は、悪いものを追いはらうという。`;
// 番号|強さ|体力 攻撃 守り 速さ(%)|特性
export const PTR = `69|C|100 102 96 106|guts
70|C|94 106 92 112|static
71|C|98 104 98 102|coatW
72|C|98 106 98 102|sharp
73|C|108 96 112 86|heavy
74|C|108 94 102 98|healer
75|C|96 98 96 112|nimble
76|C|106 98 102 94|hexer
77|C|98 100 98 108|echo
78|C|106 98 104 94|warden`;
// 妖術: 番号|名前|形|1回の威力|敵への効果|おまけ
export const PYO = `69|迷子の大行列|dash l12 w2.6 n3|2.4|burn|self:atkup
70|はらぺこ雷神太鼓|rain n14 r2.2 d2 g4|1.5|para|self:spdup
71|からを破る大津波|wave l14 w8 s10|3.7|wet|self:atkup
72|無刃・月わたり|arc r4.6 a320 n4|1.9|curse|inv:1.6
73|三色だんご車|dash l13 w3|4|heavy|taunt self:defup
74|ねむれ、ひつじ雲|nova r7|1.8|para|heal:.42 stun:1.6
75|しあわせの大はちみつ|homing n9 s7 d4|.6|heavy|heal:.44 buff:regen
76|暗やみの帰り道|pull r7.5 d2|2|curse|bad:atkdn bad:defdn
77|雨やどり千本がさ|spiral n28 s10 d1.8|.8|wet|buff:defup clean
78|厄よけ赤べこ囃子|ring r10 w2 s8|3|bleed|buff:atkup shield:.1`;
// たおれた時の一言
export const PLAST = `
69帰り道、忘れちゃった……/くぅん……。まいごに、なりそう
70しびれたチュ……/太鼓、だれか、持ってて……
71たまごに、もどりたい……/がお……
72みね打ちで、返された……/刀の、さびになる前に、休むでござる
73丸まるのが、おそかったのう……/だんごは、無事か……
74ひつじが、一匹……二匹……/めぇ……おやすみ
75はちみつ、こぼしちゃいました……/花の数、かぞえておいて、ください……
76あかり、消えるねぇ……/ぷくぅ……
77とじまーす……/雨が、やむまで、休むね
78首が、とまっちまったべ……/もぉ、だめだぁ`;
export const PALS = [69, 70, 71, 72, 73, 74, 75, 76, 77, 78];
