// モンスター68体。番号|名前|属性|職|つくり|高さ|弱攻撃3段(型)|強攻撃 名前/型/攻撃の形/威力/物か魔|敵のときの技3つ|回避|レア度|図鑑の説明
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
12|サルスベリ|e|H|biped|1.2|punchL punchR spinkick|つるつる木登り/leap/leap l5 r2.4/2.1/p|slipfloor nutthrow blossom|slide|1|木から落ちた回数なら誰にも負けない、花咲くサル。
13|オロチビ|w|A|snake|1.15|lunge weave double|ふたくち咬み/double/line l4.5 w1.6/2.5/p|venomspit coilsnap twinfang|slip|2|八つになるはずが二つで止まった、大蛇の子ども。
15|クモガクレ|d|S|multi|1.3|clawR bite clawL|雲がくれの糸/spit/line l8 w1.5/2.1/m|webshot smokescreen eightlegs|sink|1|雲を編んで巣にするクモ。会議のときだけ姿を消す。
16|フクロウニン|t|A|biped|1.35|thrust slash slashB|音なし手裏剣/throw/proj n3 a24 s18 r.35/.95/p|shuriken shadowdash smokebomb|smoke|2|夜の忍び。首がうしろまで回るので、後ろを取れない。
18|シシオドシ|f|T|quad|1.6|bite clawR stomp|かっこーん落とし/stomp/nova r3.2/2.4/p|bambooclang lionroar flamemane|backstep|2|竹の音でおどす獅子。鳴らしたあと、少し照れる。
20|ヌエドリ|t|A|quad|1.6|clawR tailwhip wingslap|鵺の雷声/howl/nova r3.6/2.5/m|nuebolt snakewhip thundercry|warp|3|顔は猿、胴は狸、尾は蛇。声だけは、かわいい鳥。
21|カッパライ|w|A|biped|1.3|punchR punchL uppercut|尻子玉スティール/thrust/dash l5 w1.5/2.5/p|steal cucumber dishspin|splash|1|きゅうりのためなら何でもかっぱらう。お皿だけは誰にも触らせない。
22|テングザル|e|S|biped|1.4|slash kick slashB|天狗うちわ/gust/arc r4 a90/2.1/m|fanwind leafblade tornado|flip|1|鼻がじまんのテングザル。じまん話が山より高い。
24|オオカミナリ|t|A|quad|1.5|bite clawR clawL|雷鳴がぶり/pounce/dash l6 w1.8/2.7/p|thunderbite boltrow howlstorm|dash|3|雷さまに育てられたオオカミ。へそを見ると、つい目で追う。
25|モフリ|t|H|hop|1.0|press flap wobble|静電気もふもふ/shake/nova r2.8/2/m|staticfluff sparkring charmheal|hop|1|さわると気持ちいいが、必ずバチッとくる。
26|バクスイ|d|S|heavy|1.5|headbutt swallow belly|夢まくら/breath/arc r4 a80/2.1/m|sleepfog dreampull snore|sink|1|悪い夢を吸いこみすぎて、いつも眠いバク。
29|ナマケモノノケ|e|H|biped|1.4|slash slashB hammer|明日から本気/hammer/nova r2.8/2.3/p|slowmist mossheal lazyarm|sway|1|百年に一度だけ走るもののけ。前に走ったのは九十九年前。
31|カミカクシカ|e|H|quad|1.65|headbutt gore stomp|神がくしの森/pray/nova r3.6/2/m|spiritorb rootrow vanishwood|warp|3|神社にすむ鹿。角の枝に、いなくなったものが掛かっている。
35|チスイコウ|b|A|fly|1.15|bite wingslap talon|吸血らせん/dive/dash l6 w1.5/2.5/p|bloodsuck sonic batswarm|flutter|1|トマトジュースで満足できる、よくできたコウモリ。
36|ムササビシイ|d|H|fly|1.1|wingslap flap peck|さびしい滑空/dive/dash l6 w1.6/2.1/p|glidecut lonelycry shadowheal|glide|1|ひとりで飛ぶのがさびしくて、すぐ誰かの顔に張りつく。
37|サンショウオウ|w|T|quad|1.3|bite tailwhip press|王の水鉄砲/spit/line l7 w1.5/2.3/m|watergun mudpool kingwave|splash|2|沢の王さま。山椒の香りがするので、かくれてもばれる。
40|アメフラセ|w|S|snake|1.0|press lunge wobble|にわか雨/spout/nova r3.4/2.1/m|raincall acidpool wavelet|slip|1|遠足の前の日に現れ、雨をふらせる。悪気はない。
41|キジムナ|e|S|biped|1.35|punchR kick slash|ガジュマル縛り/summon/line l8 w1.6/2.2/m|rootrow leafblade woodspirit|sideflip|2|赤い髪の木の精。魚の目玉が大好物で、タコが大きらい。
48|サトリクイ|d|S|quad|1.1|bite clawR shake|おみとおし/chant/nova r3.4/2.1/m|mindread voidorb darkpins|blink|1|心を読んでから食べる。考えごとの味がするらしい。
51|アズキアライグマ|e|H|biped|1.2|slash punchR flap|小豆しゃらしゃら/shake/arc r3.6 a100/2/m|beanshower beanmine washheal|splash|1|川で小豆を洗い続ける。洗ったあとは、おはぎにする。
52|カマキリサメ|w|A|multi|1.6|slash slashB twin|鮫かま十文字/twin/star r3.4 w1.4 n2/2.7/p|crosscut sharkrush sickle|dash|3|カマキリとサメ。どちらに似ても腹ぺこ。
53|オバケダラケ|d|S|hop|1.2|wobble press shake|おばけ行列/summon/homing n3 s6 d4/.8/m|ghostparade lonelycry sinkhand|sink|1|小さなおばけが集まって大きくなった。中でよくけんかしている。
61|ヨミガエル|b|H|hop|1.2|press lunge punchR|黄泉がえり/spout/nova r3/2.1/m|soulcroak bloodpool tongue|sink|2|黄泉から帰ってきたカエル。ただいま、と言って帰っていく。
66|ドラキュラッコ|b|H|swim|1.2|finslap bite finslap|貝割りブラッド/hammer/arc r2.8 a100/2.2/p|shellcrush bloodsuck wavelet|swimby|2|十字架より、わかめが切れる方がこわい吸血ラッコ。`;
export const M = {}; for (const l of (RAW.trim() + '\n' + MON3.trim() + '\n' + PRAW.trim()).trim().split('\n')) { const [id, name, el, role, kind, h, wk, st, at, dg, rar, d] = l.split('|'), [sn, mv, pat, pow, pm] = st.split('/'); M[+id] = { id: +id, name, el, role, kind, h: +h, wk: wk.split(' '), st: { n: sn, mv, pat, pow: +pow, pm, el: pm === 'm' ? el : 'n' }, at: at.split(' '), dg, rar: +rar, d }; }
// 401〜430 は11章からのざこ敵。体験版には出ない
export const isFoe = i => i > 400 && i < 431, FOES = [];
export const PALS = PRAW.trim().split('\n').map(l => parseInt(l)); // 物語限定の仲間
export const IDS = Object.keys(M).map(Number).filter(i => !isFoe(i) && !PALS.includes(i));
// 進化: もと→さき、必要なレベル、インク
export const EVO = {"3": [41, 14, 5], "8": [21, 12, 4], "25": [24, 18, 6]};
// 合成: 2体→1体
export const FUSE = [[8, 35, 66], [7, 12, 51], [10, 22, 20], [2, 53, 61]];
Object.assign(EVO, PEVO); for (const k in EVO3) if (M[k] && M[EVO3[k][0]]) EVO[k] = EVO3[k]; FUSE.push(...FUSE3.filter(f => f.every(i => M[i])));
export const NPC = { 101: { name: 'リス軍曹', kind: 'biped', h: 1.5 }, 102: { name: 'トナー', kind: 'hop', h: 1.6 }, 103: { name: 'ニード', kind: 'biped', h: 1.35 }, 104: { name: 'ロウ', kind: 'biped', h: 1.7 }, 105: { name: 'ミラス', kind: 'biped', h: 1.75 } };
export const BOSS = { 201: ['モリケズリ号', 't', 'multi', 5], 202: ['オオナマズ', 'w', 'swim', 4.4], 203: ['ヤマタノオロチョイ', 'w', 'snake', 6.4], };
