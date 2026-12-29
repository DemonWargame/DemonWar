// モンスター68体。番号|名前|属性|職|つくり|高さ|弱攻撃3段(型)|強攻撃 名前/型/攻撃の形/威力/物か魔|敵のときの技3つ|回避|レア度|図鑑の説明
import { MON2 } from './n/mon.js';
import { MON3, EVO3, FUSE3 } from './mon100.js';
import { PRAW, PEVO } from './paldata.js';
const RAW = `
1|シラヌイ|f|A|quad|1.35|clawR clawL flick|不知火ばらい/tailwhip/arc r3.4 a300/2.5/m|foxfire tailfan hisaki|spin|2|しっぽの先に不知火を宿したキツネ。人間に山を焼かれ、ひとりで立ち上がった。
2|ガマゼン|w|T|heavy|1.7|punchR belly press|ガマ油プレス/slam/nova r3/2.4/p|tongue bellyquake oilpool|splash|1|座禅を組みすぎて石のように重くなった大ガマ。怒ると油をまく。
3|コダマリ|e|H|hop|1.0|wobble press flap|こだま返し/shake/nova r3/2/m|echo seedrain mossheal|hop|1|森のこだまが毛玉になったもの。声をかけると、三倍の声で返ってくる。
4|ヌレガラス|d|A|fly|1.2|peck wingslap talon|濡れ羽きりもみ/barrel/dash l6 w1.6/2.5/p|featherfan crowdive inkrain|flutter|1|雨の日だけ美しくなるカラス。晴れの日は少し機嫌がわるい。
5|カマイタチ|t|A|quad|1.05|clawR clawL shell|真空ざくざく/spinTail/arc r3.6 a360/2.6/p|sickle windcut zigzag|blink|2|つむじ風に乗って走るイタチ。切られても、三日たつまで気づかない。
6|ネコマタギ|f|A|quad|1.2|clawL clawR flick|またぎ撃ち/pounce/dash l5 w1.8/2.5/p|pounce catflame ninelives|sideflip|1|まずい魚はまたいで通る化け猫。うまい魚にだけ本気を出す。
7|タヌキネイリ|e|T|heavy|1.45|belly punchR drum|たぬき寝入り返し/belly/nova r3/2.3/p|drumwave leafhide bellyquake|shell|1|寝たふりの達人。半分は本当に寝ている。
8|カワウソツキ|w|S|biped|1.25|slash slashB finslap|うそ八百発/throw/proj n5 a40 s13 r.35/.62/m|bubble liesmoke wavelet|splash|1|「川はあっちだよ」が口ぐせ。だいたい逆にある。
9|ウマシカ|e|A|quad|1.7|headbutt gore clawR|馬鹿ぢから/charge/dash l7 w2/2.7/p|hornrush stompline gorge|dash|1|馬の足と鹿の角。考える前に走りだす。
10|トラウマ|d|A|quad|1.6|clawR clawL bite|古傷えぐり/pounce/arc r3.2 a120/2.7/p|nightmare clawrush darkhowl|sideflip|2|虎と馬のあいだに生まれた。昔のいやな思い出を食べて強くなる。
11|イカリグマ|b|T|heavy|1.95|punchR punchL hammer|錨おろし/hammer/arc r3.4 a100/2.6/p|anchor rageroar bodyslam|slide|2|背中に錨を負った熊。怒りがしずまるまで動かない。
12|サルスベリ|e|H|biped|1.2|punchL punchR spinkick|つるつる木登り/leap/leap l5 r2.4/2.1/p|slipfloor nutthrow blossom|slide|1|木から落ちた回数なら誰にも負けない、花咲くサル。
13|オロチビ|w|A|snake|1.15|lunge weave double|ふたくち咬み/double/line l4.5 w1.6/2.5/p|venomspit coilsnap twinfang|slip|2|八つになるはずが二つで止まった、大蛇の子ども。
14|ワニザメ|w|A|quad|1.2|bite tailwhip bite|大口いただき/swallow/arc r3 a90/2.9/p|sharkrush tailsweep jawsnap|roll|2|ワニなのかサメなのか、噛まれた人は確かめずに逃げる。
15|クモガクレ|d|S|multi|1.3|clawR bite clawL|雲がくれの糸/spit/line l8 w1.5/2.1/m|webshot smokescreen eightlegs|sink|1|雲を編んで巣にするクモ。会議のときだけ姿を消す。
16|フクロウニン|t|A|biped|1.35|thrust slash slashB|音なし手裏剣/throw/proj n3 a24 s18 r.35/.95/p|shuriken shadowdash smokebomb|smoke|2|夜の忍び。首がうしろまで回るので、後ろを取れない。
17|ヤマアラレ|w|A|quad|1.1|headbutt flick clawR|あられ吹雪/shake/nova r3.4/2.4/m|hailstorm needlering icespike|roll|1|背中からあられを飛ばすヤマアラシ。ひな祭りには人気者。
18|シシオドシ|f|T|quad|1.6|bite clawR stomp|かっこーん落とし/stomp/nova r3.2/2.4/p|bambooclang lionroar flamemane|backstep|2|竹の音でおどす獅子。鳴らしたあと、少し照れる。
19|ユキンコウサギ|w|H|hop|1.1|punchL kick press|雪だるま転がし/ball/dash l6 w1.8/2.1/m|snowball coldbreath snowhop|hop|1|みのを着た雪うさぎ。こたつの中では五分もたない。
20|ヌエドリ|t|A|quad|1.6|clawR tailwhip wingslap|鵺の雷声/howl/nova r3.6/2.5/m|nuebolt snakewhip thundercry|warp|3|顔は猿、胴は狸、尾は蛇。声だけは、かわいい鳥。
21|カッパライ|w|A|biped|1.3|punchR punchL uppercut|尻子玉スティール/thrust/dash l5 w1.5/2.5/p|steal cucumber dishspin|splash|1|きゅうりのためなら何でもかっぱらう。お皿だけは誰にも触らせない。
22|テングザル|e|S|biped|1.4|slash kick slashB|天狗うちわ/gust/arc r4 a90/2.1/m|fanwind leafblade tornado|flip|1|鼻がじまんのテングザル。じまん話が山より高い。
23|ツチノコシ|e|T|snake|1.0|lunge coil press|ひと口残し/coil/leap l4 r2.6/2.3/p|bodyroll sandpool tailsweep|slip|2|見つかりそうで見つからない。ごはんは必ずひと口残す。
24|オオカミナリ|t|A|quad|1.5|bite clawR clawL|雷鳴がぶり/pounce/dash l6 w1.8/2.7/p|thunderbite boltrow howlstorm|dash|3|雷さまに育てられたオオカミ。へそを見ると、つい目で追う。
25|モフリ|t|H|hop|1.0|press flap wobble|静電気もふもふ/shake/nova r2.8/2/m|staticfluff sparkring charmheal|hop|1|さわると気持ちいいが、必ずバチッとくる。
26|バクスイ|d|S|heavy|1.5|headbutt swallow belly|夢まくら/breath/arc r4 a80/2.1/m|sleepfog dreampull snore|sink|1|悪い夢を吸いこみすぎて、いつも眠いバク。
27|ウシミツ|b|T|heavy|1.85|gore stomp headbutt|丑三つ突き/charge/dash l6 w2/2.5/p|clockbell hornrush redcross|slide|2|夜中の二時にだけ正確に鳴く牛。目覚ましにはむかない。
28|ヒノトリアエズ|f|H|fly|1.1|peck wingslap peck|とりあえず着火/gust/arc r3.4 a90/2.1/m|emberfall wingfire healflame|flutter|2|不死鳥になる予定の火の鳥。今日のところは、とりあえず鳥。
29|ナマケモノノケ|e|H|biped|1.4|slash slashB hammer|明日から本気/hammer/nova r2.8/2.3/p|slowmist mossheal lazyarm|sway|1|百年に一度だけ走るもののけ。前に走ったのは九十九年前。
30|クラゲンソウ|t|S|fly|1.3|flick flick shake|幻想でんき/cast/nova r3.2/2.1/m|jellychain tentacle dreamlight|glide|2|空を泳ぐクラゲ。見とれているうちに電気が回る。
31|カミカクシカ|e|H|quad|1.65|headbutt gore stomp|神がくしの森/pray/nova r3.6/2/m|spiritorb rootrow vanishwood|warp|3|神社にすむ鹿。角の枝に、いなくなったものが掛かっている。
32|ヒトツメコゾウ|e|T|quad|1.25|headbutt stomp bite|ひとにらみ/headbutt/arc r3 a90/2.3/p|glare stompline eyebeam|backstep|1|一つ目の子ゾウ。目が合うと、相手が先にてれる。
33|ロクロキリン|t|S|quad|2.3|headbutt stomp flick|のびーる一閃/tailwhip/line l6.5 w1.5/2.2/p|necklash skybolt necksweep|backstep|2|夜になると首がのびるキリン。昼も十分長い。
34|ヌリカベンケイ|e|T|heavy|2.0|punchR punchL slam|仁王立ち落とし/slam/nova r3.4/2.5/p|wallrise bodyslam stonefist|shell|3|橋を守る塗り壁。仁王立ちのまま三年昼寝したことがある。
35|チスイコウ|b|A|fly|1.15|bite wingslap talon|吸血らせん/dive/dash l6 w1.5/2.5/p|bloodsuck sonic batswarm|flutter|1|トマトジュースで満足できる、よくできたコウモリ。
36|ムササビシイ|d|H|fly|1.1|wingslap flap peck|さびしい滑空/dive/dash l6 w1.6/2.1/p|glidecut lonelycry shadowheal|glide|1|ひとりで飛ぶのがさびしくて、すぐ誰かの顔に張りつく。
37|サンショウオウ|w|T|quad|1.3|bite tailwhip press|王の水鉄砲/spit/line l7 w1.5/2.3/m|watergun mudpool kingwave|splash|2|沢の王さま。山椒の香りがするので、かくれてもばれる。
38|カゲロウトカゲ|f|A|quad|1.05|clawR tailwhip clawL|陽炎すりぬけ/pounce/dash l7 w1.5/2.5/p|mirage firetrail heatring|blink|2|陽炎の中を走るトカゲ。しっぽは今年で五本目。
39|ハリキリネズミ|f|A|biped|1.0|punchR punchL uppercut|張り切り針玉/ball/dash l6 w1.7/2.6/p|needleburst spinball hotblood|roll|1|朝四時から張り切っている。夕方には寝ている。
40|アメフラセ|w|S|snake|1.0|press lunge wobble|にわか雨/spout/nova r3.4/2.1/m|raincall acidpool wavelet|slip|1|遠足の前の日に現れ、雨をふらせる。悪気はない。
41|キジムナ|e|S|biped|1.35|punchR kick slash|ガジュマル縛り/summon/line l8 w1.6/2.2/m|rootrow leafblade woodspirit|sideflip|2|赤い髪の木の精。魚の目玉が大好物で、タコが大きらい。
42|ペンギンジャ|w|A|biped|1.2|slash twin slashB|氷すべり斬り/thrust/dash l7 w1.5/2.6/p|iceslide shuriken coldring|smoke|2|南極の忍び。歩くと、ぺたぺた音がする。
43|ヤミパンダ|d|H|biped|1.65|punchR hammer punchL|闇笹たたき/hammer/arc r3 a100/2.2/p|darkbamboo voidorb rollcrush|roll|2|白いところは昼に、黒いところは夜にできた。
44|コイノリュウ|w|A|swim|1.3|finslap tailslap lunge|滝のぼり/leap/leap l5 r2.4/2.6/p|splashleap wavelet watergun|swimby|2|滝をのぼれば竜になる、と信じて四百年目の鯉。
45|ハレリュウ|t|A|snake|2.4|lunge tailwhip double|晴天のへきれき/breath/line l9 w2.2/2.9/m|stormdragon boltrow dragonsweep|warp|5|雨雲をのみこんで空を晴らす竜。洗たく物の守り神。
46|アカナメレオン|b|S|quad|1.15|lunge tailwhip clawR|べろりんちょ/lunge/line l6.5 w1.4/2.2/p|tongue colorhide bloodpool|sway|1|風呂あかをなめて色が変わるカメレオン。今日は入浴剤のさくら色。
47|ウミボウズ|w|T|hop|2.0|press punchR swallow|大海原のしかかり/press/leap l4 r3/2.5/p|deepwave whirlpool bodyslam|sink|2|夜の海にぬっと出る。髪の話をすると波が高くなる。
48|サトリクイ|d|S|quad|1.1|bite clawR shake|おみとおし/chant/nova r3.4/2.1/m|mindread voidorb darkpins|blink|1|心を読んでから食べる。考えごとの味がするらしい。
49|イッタンモメゴト|d|S|fly|1.5|flick shake flick|ぐるぐる巻き/barrel/dash l6 w1.6/2.1/p|clothbind quarrel ribbon|glide|1|一反もある布。行く先々でもめごとを起こし、仲直りも手伝う。
50|ヒヒイロ|f|T|heavy|1.9|punchR punchL hammer|緋色なぐり/hammer/arc r3.4 a110/2.6/p|magmafist rockthrow rageroar|slide|3|緋色の大ヒヒ。温泉につかっている間だけ、とてもやさしい。
51|アズキアライグマ|e|H|biped|1.2|slash punchR flap|小豆しゃらしゃら/shake/arc r3.6 a100/2/m|beanshower beanmine washheal|splash|1|川で小豆を洗い続ける。洗ったあとは、おはぎにする。
52|カマキリサメ|w|A|multi|1.6|slash slashB twin|鮫かま十文字/twin/star r3.4 w1.4 n2/2.7/p|crosscut sharkrush sickle|dash|3|カマキリとサメ。どちらに似ても腹ぺこ。
53|オバケダラケ|d|S|hop|1.2|wobble press shake|おばけ行列/summon/homing n3 s6 d4/.8/m|ghostparade lonelycry sinkhand|sink|1|小さなおばけが集まって大きくなった。中でよくけんかしている。
54|ウナギノボリ|t|S|swim|1.4|lunge tailslap finslap|うなぎ登り雷/spout/line l7 w1.5/2.2/m|risingbolt jellychain slipfloor|swimby|2|人気もやる気も電圧も、上がる一方のウナギ。
55|オンガエシ|w|H|biped|1.7|slash kick wingslap|千羽おり/dance/nova r3.4/2.2/m|cranefeather healdance snowveil|glide|4|助けた人のために羽を織る鶴。のぞくと、少しおこる。
56|ゲンブク|e|T|heavy|2.0|headbutt stomp bite|北の地ひびき/stomp/nova r3.8/2.5/p|quakering shellspin stonepillar|shell|5|北を守る福の神の大亀。甲羅の苔はお守りになる。
57|ホウオウカ|f|H|fly|1.8|peck wingslap talon|桜花炎舞/dance/nova r3.8/2.4/m|phoenixrain wingfire healflame|flutter|5|桜の季節にだけ燃え上がる鳳凰。散った火の粉がまた花になる。
58|ビャクヤ|t|A|quad|1.8|clawR clawL tailwhip|白夜ざき/pounce/arc r3.8 a140/3/p|whiteclaw thundercry lightsweep|blink|5|白夜の国から来た白い虎。夜がないので、寝る時間に悩んでいる。
59|キュウビ|f|A|quad|1.75|clawR flick clawL|九尾の炎輪/flare/nova r4.2/3/m|ninefire tailfan hisaki|spin|5|九本のしっぽすべてに不知火を宿した、シラヌイの真の姿。
60|クダン|b|S|quad|1.7|gore stomp headbutt|くだんの予言/chant/nova r3.6/2.2/m|prophecy redcross clockbell|warp|4|未来を言い当てる牛の怪。当てたあと、少し申し訳なさそうにする。
61|ヨミガエル|b|H|hop|1.2|press lunge punchR|黄泉がえり/spout/nova r3/2.1/m|soulcroak bloodpool tongue|sink|2|黄泉から帰ってきたカエル。ただいま、と言って帰っていく。
62|シニガモ|d|A|biped|1.4|slash scythe slashB|鴨の鎌ふり/scythe/arc r4 a150/2.8/p|soulscythe darkpins featherfan|warp|3|魂を迎えに来るカモ。ねぎを背負っていて、よく逆に追われる。
63|キョンシーラカンス|b|T|swim|1.7|finslap lunge press|太古の札返し/leap/leap l4.5 r2.8/2.5/p|talisman fossilbite hopwave|swimby|3|札を貼られた古代魚。はがすと三億年ぶりに寝返りをうつ。
64|ゾンビーバー|b|T|biped|1.35|bite tailwhip punchR|くさった丸太/tailwhip/arc r3 a180/2.4/p|logroll rotbreath gnaw|roll|2|死んでもダム作りをやめないビーバー。納期はとっくに過ぎた。
65|ミイラクダ|e|H|quad|1.8|stomp headbutt bite|包帯ぐるぐる/shake/nova r3.2/2.1/m|bandage sandstorm sandpool|roll|2|砂漠で三千年眠ったラクダ。こぶの中は今も水でいっぱい。
66|ドラキュラッコ|b|H|swim|1.2|finslap bite finslap|貝割りブラッド/hammer/arc r2.8 a100/2.2/p|shellcrush bloodsuck wavelet|swimby|2|十字架より、わかめが切れる方がこわい吸血ラッコ。
67|サイクロサイ|e|A|heavy|2.0|gore headbutt stomp|一つ目突進/charge/dash l8 w2.2/3/p|cyclorush stompline eyebeam|slide|3|一つ目の巨大サイ。前しか見えないので、前にしか進まない。
68|オニワライ|b|T|biped|2.0|punchR punchL hammer|鬼わらい金棒/laugh/nova r3.6/2.5/p|kanabo laughwave redcross|sway|3|来年の話をされると笑いが止まらない赤鬼。`;
export const M = {}; for (const l of (RAW + '\n' + MON2.trim() + '\n' + MON3.trim() + '\n' + PRAW.trim()).trim().split('\n')) { const [id, name, el, role, kind, h, wk, st, at, dg, rar, d] = l.split('|'), [sn, mv, pat, pow, pm] = st.split('/'); M[+id] = { id: +id, name, el, role, kind, h: +h, wk: wk.split(' '), st: { n: sn, mv, pat, pow: +pow, pm, el: pm === 'm' ? el : 'n' }, at: at.split(' '), dg, rar: +rar, d }; }
// 401〜430 は11章からのざこ敵。仲間にはならない
export const isFoe = i => i > 400 && i < 431, FOES = Object.keys(M).map(Number).filter(isFoe);
export const PALS = PRAW.trim().split('\n').map(l => parseInt(l)); // 物語限定の仲間
export const IDS = Object.keys(M).map(Number).filter(i => !isFoe(i) && !PALS.includes(i));
// 進化: もと→さき、必要なレベル、インク
export const EVO = { 1: [59, 30, 12], 44: [45, 28, 10], 28: [57, 28, 10], 24: [58, 28, 10], 3: [41, 14, 5], 8: [21, 12, 4], 25: [24, 18, 6] };
// 合成: 2体→1体
export const FUSE = [[5, 14, 52], [13, 44, 54], [44, 62, 63], [8, 35, 66], [7, 12, 51], [27, 31, 60], [2, 11, 34], [4, 19, 55], [10, 22, 20], [39, 21, 64], [32, 9, 67], [27, 50, 68], [2, 53, 61], [37, 34, 56]];
Object.assign(EVO, PEVO); for (const k in EVO3) if (M[k] && M[EVO3[k][0]]) EVO[k] = EVO3[k]; FUSE.push(...FUSE3.filter(f => f.every(i => M[i])));
export const NPC = { 101: { name: 'リス軍曹', kind: 'biped', h: 1.5 }, 102: { name: 'トナー', kind: 'hop', h: 1.6 }, 103: { name: 'ニード', kind: 'biped', h: 1.35 }, 104: { name: 'ロウ', kind: 'biped', h: 1.7 }, 105: { name: 'ミラス', kind: 'biped', h: 1.75 }, 106: { name: 'デイタチ', kind: 'biped', h: 1.3 }, gacha: { name: '妖芯ガシャ', h: 1.5, obj: '回す' }, asa: { name: '朝の宝箱', h: .95, obj: '見る' } };
export const BOSS = { 201: ['モリケズリ号', 't', 'multi', 5], 202: ['オオナマズ', 'w', 'swim', 4.4], 203: ['ヤマタノオロチョイ', 'w', 'snake', 6.4], 204: ['ダイダラボウ', 'e', 'heavy', 8.5], 205: ['ガシャドクロ', 'd', 'biped', 7.5], 206: ['オシロボット', 'e', 'biped', 8.2], 207: ['ゼンジドウ', 'f', 'multi', 5.6], 208: ['オウサマロイド', 't', 'biped', 7.6], 209: ['ダイシキョウ', 'd', 'hop', 6.6], 210: ['エンマダイオウイカ', 'f', 'multi', 7.6], 211: ['ケルベロスリー', 'b', 'quad', 5.4], 212: ['モンバンゼル', 't', 'biped', 8], 213: ['R・ヒダリネ', 'w', 'biped', 7.2], 214: ['L・ミギリア', 'f', 'biped', 7.2], 215: ['創造女神オリジナ', 'g', 'biped', 9], 216: ['オリジナ・千眼', 't', 'biped', 11], 217: ['オリジナ・あやつり主', 'd', 'biped', 12.5], 221: ['シミッタレ', 'b', 'multi', 7], 222: ['ナナシノゴンベエ', 'd', 'biped', 8], 223: ['ボクジュウロウ', 'w', 'swim', 8.5], 224: ['名前のない剣士', 'n', 'biped', 2.9], 225: ['マキモドシシ', 't', 'quad', 7], 226: ['スズリュウ', 'e', 'snake', 9], 227: ['筆頭将軍ヒットウ', 'f', 'biped', 8], 228: ['百折りの女神オリガミ', 'g', 'biped', 14], 229: ['蔵番ゾウショイン', 'e', 'heavy', 8.5], 230: ['文房将ブンボウグン', 'b', 'multi', 12], 231: ['書き手カタリベ', 'd', 'biped', 16], 232: ['カタリベ・書直', 't', 'biped', 16], 233: ['大終・オシマイ', 'n', 'biped', 20], 220: ['テンシ兵', 't', 'fly', 1.6] };
