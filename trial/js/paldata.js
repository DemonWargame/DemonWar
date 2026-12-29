// 物語限定の仲間3体(71 75 76)と、その進化(79 80 81)。1-1を初めてクリアした時に、草むらから1体だけ出てくる。儀、召喚、対戦の相手には出ない
// 番号|名前|属性|職|つくり|高さ|弱攻撃3段(型)|強攻撃 名前/型/攻撃の形/威力/物か魔|敵のときの技3つ|回避|レア度|図鑑の説明
export const PRAW = `
71|テノリュウ|w|A|biped|1.1|clawR clawL tailwhip|はじめての大波/breath/line l7 w1.7/2.4/m|bubble wavelet pounce|hop|3|たまごのからを、ぼうし代わりにしている手のり竜。手にのるのは、あと一年くらい。
75|ハチミツバ|e|H|fly|1.0|peck wingslap dive|四つ葉のひと刺し/dive/dash l5 w1.6/2.1/p|healdance mossheal seedrain|flutter|3|頭に四つ葉がはえた花ばち。はちみつをなめると、いいことが、ひとつだけ起きる。
76|チョウチンアンコ|d|S|swim|1.15|bite finslap press|甘いさそい灯/flare/nova r3.4/2/m|liesmoke glare inkrain|splash|3|あんこ色のアンコウ。ちょうちんの灯りで、暗い所にいる子を、むかえに行く。
79|テンノリュウ|w|A|biped|2.05|clawR clawL tailwhip|天の大波/breath/line l10 w2.6/3/m|kingwave splashleap whirlpool|flip|4|手にのっていた竜が、空にのる竜になった。たまごのからは、今も冠にして、はなさない。
80|ヨツバチヒメ|e|H|fly|1.75|flick wingslap dive|黄金のひと刺し/dive/dash l7 w2/2.6/p|healdance leafblade seedrain|flutter|4|四つ葉の冠をもらった花ばちの姫。いいことは、ひとつだけでなく、みんなに一つずつ起きる。
81|アンコクオウ|d|S|swim|1.95|bite finslap press|三つ灯のさそい/flare/nova r4.4/2.6/m|voidorb dreampull ghostparade|splash|4|深い海の暗黒王。顔はこわいが、三つの灯りは、まい子を家まで送るためにある。`;
// 番号|強さ|体力 攻撃 守り 速さ(%)|特性
export const PTR = `71|C|98 104 98 102|coatW
75|C|96 98 96 112|nimble
76|C|106 98 102 94|hexer
79|A|104 112 98 108|slayer
80|A|108 102 104 110|healer
81|A|112 104 108 98|hexer`;
// 妖術: 番号|名前|形|1回の威力|敵への効果|おまけ
export const PYO = `71|からを破る大津波|wave l14 w8 s10|3.7|wet|self:atkup
75|しあわせの大はちみつ|homing n9 s7 d4|.6|heavy|heal:.44 buff:regen
76|暗やみの帰り道|pull r7.5 d2|2|curse|bad:atkdn bad:defdn
79|天の大海嘯|wave l18 w11 s11|4.8|wet|self:atkup self:spdup
80|四つ葉の大饗宴|homing n12 s8 d5|.65|heavy|heal:.5 buff:regen clean
81|三つ灯の百鬼夜航|pull r9 d2.4|2.8|curse|bad:atkdn bad:defdn buff:atkup`;
// たおれた時の一言
export const PLAST = `
71たまごに、もどりたい……/がお……
75はちみつ、こぼしちゃいました……/花の数、かぞえておいて、ください……
76あかり、消えるねぇ……/ぷくぅ……
79空が、遠いな……/から……割れてないか……？
80冠が、ずれてしまいました……/みんなの、いいことは、まだ残っています……
81灯りだけは……消すな……/ぷくぅ……。むかしの声が、出た`;
export const PAL3 = [71, 75, 76]; // 草むらで選べる3体
// 進化: もと→さき、必要なレベル、インク
export const PEVO = { 71: [79, 30, 10], 75: [80, 30, 10], 76: [81, 30, 10] };
// なくなった仲間(69 70 72 73 74 77 78)を持っていたデータは、同じ役目の子に置きかえる
const OLD = { 69: 71, 70: 71, 72: 71, 73: 75, 74: 75, 77: 76, 78: 76 };
export function palFix(s) { const f = s.flags; for (const u of s.box) if (u && OLD[u.id]) u.id = OLD[u.id]; for (const k of ['seen', 'known']) for (const i in OLD) if (s[k]?.[i]) { s[k][OLD[i]] = s[k][i]; delete s[k][i]; } if (f) { if (OLD[f.pal]) f.pal = OLD[f.pal]; delete f.palC; } return s; }
