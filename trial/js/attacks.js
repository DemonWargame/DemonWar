// 技。敵の技は100種類以上。 キー|名前|型|形|威力|属性|おまけ|ため(秒)
// 形: arc扇 nova円 line直線 dash突進 proj弾 homing追う玉 lob落下 rain雨 ring広がる輪 donut外側だけ star放射 sweep回る光線 mark必中(回避で無効) chase追う柱 wave横長の波 pool床 fan扇状の線 spiral渦の弾 mine地雷 chain連鎖 boom往復 leap飛びかかり pull吸いこみ buff強化 heal回復 curse呪い summon呼ぶ
import { ATK2 } from './n/mon.js';
import { ATK3 } from './mon100.js';
const RAW = `
foxfire|狐火|cast|homing n3 s5 d5|.7|f|burn|1
tailfan|しっぽ扇|tailwhip|fan n5 a100 l7 w1.1|1|f||1
hisaki|火先はしり|charge|dash l10 w2.6|1.3|f|burn|.9
tongue|長舌ばり|lunge|line l9 w1.5|1|w|wet|.8
bellyquake|腹ひびき|belly|ring r9 w1.4 s8|1|e|kb|1
oilpool|ガマ油だまり|spit|pool n3 r2.4 d7|.35|w|slow|.8
echo|こだま三連|shake|ring r8 w1 s6|.8|e||.7
seedrain|木の実の雨|shake|rain n9 r1.4 d2.4 g7|.8|e||.8
mossheal|苔のいやし|pray|heal r8|.12|h||1.2
featherfan|羽根うち|wingslap|proj n7 a90 s10 r.4|.7|d||.8
crowdive|急降下|dive|leap r2.6|1.2|d||.9
inkrain|黒い雨|howl|rain n12 r1.2 d3 g8|.7|d|curse|1
sickle|かまいたち|slash|proj n1 a0 s15 r1.1|1.2|t|bleed|.7
windcut|三連風刃|slash|fan n3 a50 l10 w1.4|1|t||.9
zigzag|いなずま走り|charge|dash l8 w2 n3|.9|t|para|.6
pounce|とびつき|pounce|leap r2.2|1.1|n||.7
catflame|化け火|cast|chase n5 r1.7 g.45|.9|f|burn|.8
ninelives|九つ爪|clawR|arc r3.4 a140 n3|.6|n|bleed|.6
drumwave|腹づつみ|drum|ring r9 w1.2 s7 n3|.7|e||.7
leafhide|木の葉がえし|chant|buff r8|0|e|defup|1
bubble|あわ八百|cast|homing n5 s3.6 d6|.6|w|wet|.9
liesmoke|うそけむり|throw|curse r5|.4|d|atkdn|1
wavelet|さざ波|push|wave w9 s7 l13|1|w|wet|.9
hornrush|角突進|charge|dash l12 w3|1.4|n|kb|1
stompline|地割れ走り|stomp|line l12 w2.2|1.2|e|heavy|1
gorge|角あげ|gore|arc r3.4 a90|1.3|n|kb|.7
nightmare|悪夢の爪あと|howl|mark n2 r1.7|1.1|d|curse|1.5
clawrush|乱れひっかき|clawR|arc r3.2 a110 n4|.55|n|bleed|.6
darkhowl|闇吠え|howl|nova r6|1.2|d|atkdn|1.3
anchor|錨なげ|throw|boom l10 r1.5|1.1|n|kb|.9
rageroar|怒号|roar|buff r9|0|b|atkup|1
bodyslam|のしかかり|slam|leap r3.4|1.5|n|kb|1.1
slipfloor|つるつる床|throw|pool n4 r2|.2|w|slow|.8
nutthrow|木の実なげ|throw|lob n3 r1.5 g3|.9|e||.8
blossom|花吹雪|dance|spiral n26 d2 s6|.55|e||.8
venomspit|毒つば|spit|proj n3 a40 s11 r.5|.7|b|bleed|.7
coilsnap|とぐろ弾き|coil|nova r4|1.3|n|kb|.9
twinfang|ふたまた牙|double|line l6 w1.8 n2|.8|b|bleed|.6
sharkrush|サメ突撃|charge|dash l11 w2.6 n2|1|w|bleed|.8
tailsweep|尾ばらい|tailwhip|arc r4.4 a240|1.1|n|kb|.8
jawsnap|大あご|swallow|arc r3.4 a80|1.6|n|bleed|.9
webshot|くもの糸|spit|line l10 w1.8|.7|d|slow|.8
smokescreen|雲がくれ|chant|buff r7|0|d|spdup|.9
eightlegs|八足きざみ|clawR|star r5 w1.3 n4|1|d||1
shuriken|手裏剣|throw|proj n5 a60 s15 r.35|.7|n||.6
shadowdash|影わたり|thrust|dash l9 w1.8 n2|1|d||.6
smokebomb|けむり玉|throw|lob n1 r3 g0|.8|d|atkdn|.8
hailstorm|あられ嵐|shake|rain n14 r1.1 d2.6 g8|.7|w||.8
needlering|針ふき|shake|spiral n20 d.5 s9|.7|n||.8
icespike|氷柱はしり|stomp|chase n6 r1.6 g.32|.9|w|slow|.8
bambooclang|かっこーん|stomp|donut r8 i3.2|1.3|e|para|1.2
lionroar|獅子吠え|roar|arc r7 a100|1.1|f|slow|1.1
flamemane|炎のたてがみ|flare|nova r4.4|1.3|f|burn|1
snowball|雪玉ころがし|throw|proj n1 a0 s8 r1.3|1.3|w|slow|.9
coldbreath|こごえ息|breath|arc r6 a70|1.1|w|slow|1
snowhop|雪はね|press|leap r2.2|1|w||.7
nuebolt|鵺の雷|howl|mark n3 r1.8|1|t|para|1.4
snakewhip|蛇の尾|tailwhip|line l7 w1.6|1|b|bleed|.7
thundercry|雷の声|roar|ring r11 w1.6 s10|1.1|t|para|1.1
steal|かっぱらい|thrust|dash l7 w1.6|1|n|atkdn|.6
cucumber|きゅうりミサイル|throw|lob n4 r1.3 g4|.8|e||.8
dishspin|皿まわし|spinkick|nova r3.4 n2|.8|w|wet|.8
fanwind|大うちわ|gust|wave w8 s9 l12|1|t|kb|.9
leafblade|葉っぱ手裏剣|slash|proj n4 a50 s13 r.4|.7|e||.7
tornado|竜巻|dance|homing n2 s3.2 d7|1.1|t|kb|1
bodyroll|ころがり|ball|dash l11 w2.2|1.2|e|kb|.8
sandpool|流砂|stomp|pull r5 d3|.6|e|slow|.9
thunderbite|雷牙|bite|leap r2|1.3|t|para|.6
boltrow|雷ならべ|howl|chase n7 r1.6 g.28|.9|t|para|.9
howlstorm|雷雨|howl|rain n14 r1.4 d3 g9|.8|t|para|1
staticfluff|静電気|shake|nova r3.6|1|t|para|.8
sparkring|火花の輪|shake|ring r7 w1 s6 n2|.7|t|para|.8
charmheal|もふもふ治療|pray|heal r8|.1|h||1.1
sleepfog|ねむり霧|breath|arc r6 a100|.8|d|slow|1.1
dreampull|夢すい|swallow|pull r7 d2.6|.7|d|curse|1
snore|大いびき|roar|line l11 w2.8|1.1|d||1.1
clockbell|丑三つの鐘|howl|mark n4 r1.7|1|b|curse|1.6
redcross|赤い十字|stomp|star r9 w2 n2|1.2|b|bleed|1.1
emberfall|火の粉おとし|wingslap|rain n10 r1.2 d2.4 g7|.7|f|burn|.8
wingfire|炎のつばさ|gust|fan n3 a70 l9 w1.8|1.1|f|burn|.9
healflame|いやしの火|chant|heal r9|.14|h||1.2
slowmist|なまけ霧|breath|curse r6|.4|e|slow|1.1
lazyarm|ぐるりん腕|hammer|arc r4.2 a200|1.3|n||1.2
jellychain|連鎖でんき|cast|chain n4 r7|.9|t|para|1
tentacle|しびれ触手|flick|star r5 w1 n3|.8|t|para|.8
dreamlight|幻の光|dance|spiral n30 d2.4 s5|.55|t||.9
spiritorb|たま送り|pray|homing n4 s4.4 d5|.7|d||1
rootrow|根っこ走り|summon|fan n3 a60 l11 w1.5|1|e|slow|1
vanishwood|神がくし|pray|curse r7|.5|d|defdn|1.2
glare|ひとにらみ|headbutt|line l9 w1.6|.8|d|para|1
eyebeam|目からびーむ|roar|sweep l11 w1.6 a90 d1.2|1.3|t||1.1
necklash|首むち|tailwhip|line l9 w1.8|1.1|n|kb|.8
skybolt|天つき雷|stomp|mark n2 r2|1.2|t|para|1.4
necksweep|首ぶん回し|spinTail|donut r7 i2.6|1.2|n|kb|1
wallrise|壁おこし|stomp|wave w8 s6 l12|1.1|e|kb|1
stonefist|石の拳|punchR|line l6 w2.4|1.4|e|heavy|.9
bloodsuck|吸血|bite|leap r1.8|1|b|drain|.7
sonic|超音波|roar|arc r7 a60|.9|t|atkdn|.8
batswarm|こうもりの群れ|cast|homing n6 s5 d4.5|.5|b|drain|1
glidecut|滑空斬り|dive|dash l10 w2|1.1|d||.7
lonelycry|さびしい声|howl|ring r9 w1.3 s6|.9|d|curse|.9
shadowheal|影のつくろい|chant|heal r8|.12|h||1.2
watergun|水鉄砲|spit|line l12 w1.6|1.1|w|wet|.8
mudpool|どろ沼|stomp|pool n4 r2.2 d7|.3|e|slow|.8
kingwave|王の大波|roar|wave w13 s7 l16|1.3|w|wet|1.2
mirage|陽炎ぶんしん|chant|star r7 w1.6 n3|1|f|burn|1
firetrail|火走り|charge|dash l10 w1.8 n2|.9|f|burn|.6
heatring|熱の輪|shake|ring r8 w1.2 s7|.9|f|burn|.8
needleburst|針爆発|shake|spiral n28 d.4 s10|.6|n||.9
spinball|大車輪|ball|dash l9 w2 n3|.9|f||.6
hotblood|熱血|roar|buff r7|0|f|atkup|.9
raincall|雨ごい|pray|rain n16 r1.1 d3.4 g9|.6|w|wet|1
acidpool|すっぱい水|spit|pool n3 r2.6 d8|.35|b|defdn|.8
woodspirit|木の精の歌|dance|buff r9|0|e|spdup|1.1
iceslide|氷すべり|thrust|dash l12 w1.8|1.2|w|slow|.6
coldring|凍る輪|cast|donut r8.5 i3|1.1|w|slow|1.1
darkbamboo|闇の竹林|hammer|chase n6 r1.6 g.35|.9|d||.8
voidorb|うつろ玉|cast|proj n1 a0 s5 r1.6|1.4|d|curse|1
rollcrush|大玉ころがし|ball|dash l12 w2.8|1.3|n|kb|1
splashleap|水しぶき跳び|leap|leap r3|1.1|w|wet|.8
stormdragon|雨雲くずし|breath|sweep l14 w2.4 a120 d1.6|1.4|t|para|1.3
dragonsweep|竜の尾|tailwhip|donut r9 i3.4|1.3|n|kb|1.1
colorhide|色がわり|chant|buff r7|0|b|defup|.9
bloodpool|赤い水たまり|spit|pool n4 r2.2 d7|.4|b|bleed|.9
deepwave|深海の波|push|wave w12 s6 l15|1.2|w|wet|1.1
whirlpool|うず潮|swallow|pull r8 d3.2|.8|w|wet|1.1
mindread|おみとおし|chant|mark n1 r2|1.4|d|atkdn|1.2
darkpins|闇の針|cast|fan n7 a120 l8 w.9|.9|d||.9
clothbind|まきつき|barrel|dash l9 w1.6|1|d|slow|.7
quarrel|もめごと|dance|curse r7|.5|d|atkdn|1
ribbon|布ムチ|flick|arc r5 a180|.9|n||.7
magmafist|溶岩げんこつ|hammer|line l8 w2.6|1.4|f|burn|1
rockthrow|岩なげ|throw|lob n1 r3 g0|1.5|e|heavy|1
beanshower|小豆しぐれ|throw|proj n9 a80 s9 r.35|.5|e||.8
beanmine|小豆地雷|throw|mine n5 r1.8 d6|1|e||.8
washheal|洗いなおし|shake|heal r7|.12|h||1.1
crosscut|十文字斬り|twin|star r6 w1.8 n2|1.3|w|bleed|.9
ghostparade|おばけ行列|summon|wave w10 s4 l14|1|d|curse|1.1
sinkhand|地の底の手|slam|chase n5 r1.8 g.5|.9|d|slow|.8
risingbolt|のぼり雷|spout|chain n5 r8|.9|t|para|1
cranefeather|千羽の針|wingslap|proj n9 a140 s11 r.35|.6|w||.9
healdance|恩がえし|dance|heal r10|.16|h||1.3
snowveil|雪化粧|dance|buff r9|0|w|defup|1
quakering|大地の輪|stomp|ring r13 w1.8 s8 n2|1.1|e|heavy|1.1
shellspin|甲羅まわし|shell|dash l12 w3|1.4|n|kb|1
stonepillar|石柱ならべ|stomp|rain n8 r1.9 d2 g8|1.1|e|heavy|1
phoenixrain|桜の火の雨|dance|rain n18 r1.3 d3.2 g10|.8|f|burn|1
whiteclaw|白爪|clawR|fan n5 a70 l9 w1.4|1.1|t|bleed|.8
lightsweep|白い閃光|roar|sweep l12 w2 a140 d1.4|1.3|t|para|1.2
ninefire|九つの狐火|flare|homing n9 s5 d5|.6|f|burn|1.1
prophecy|くだんの予言|chant|mark n5 r2|1.2|b|curse|1.8
soulcroak|黄泉の声|roar|ring r10 w1.4 s7|1|b|curse|1
soulscythe|魂がり|scythe|arc r5.4 a200|1.5|d|drain|1.1
talisman|お札しばり|throw|curse r6|.4|b|slow|1
fossilbite|化石がみ|swallow|leap r2.6|1.5|n|bleed|.9
hopwave|どすんどすん|press|ring r8 w1.3 s7 n3|.8|b||.8
logroll|丸太ころがし|push|wave w6 s8 l14|1.1|e|kb|.8
rotbreath|くさい息|breath|arc r6 a80|.9|b|atkdn|1
gnaw|かじりまくり|bite|arc r2.6 a90 n4|.5|n|bleed|.6
bandage|包帯しばり|flick|line l9 w1.6|.8|e|slow|.8
sandstorm|砂あらし|howl|curse r8|.5|e|slow|1.2
shellcrush|貝なげ|throw|lob n3 r1.6 g3|.9|n||.8
cyclorush|暴走一直線|charge|dash l16 w3.6|1.7|n|kb|1.2
kanabo|金棒くだき|hammer|chase n4 r2.3 g.4|1.2|b|heavy|1
laughwave|大わらい|laugh|nova r6.5|1.1|b|atkdn|1.2
h_slash|斬りこみ|Melee_1H_Attack_Slice_Diagonal|arc r3 a110|1|n||.6
h_thrust|突き|Melee_1H_Attack_Stab|line l5 w1.4|1.1|n|bleed|.6
h_spin|回転斬り|Melee_2H_Attack_Spin|nova r3.6|1.1|n|kb|.9
h_leap|兜割り|Melee_1H_Attack_Jump_Chop|leap r2.4|1.3|n||.9
h_chop|大斧おろし|Melee_2H_Attack_Chop|line l6 w2.2|1.5|e|heavy|1.1
h_quake|地ならし|Melee_2H_Attack_Chop|ring r8 w1.4 s8|1|e|kb|1
h_whirl|暴れ独楽|Melee_2H_Attack_Spinning|dash l9 w3|1.2|n|kb|1
h_arrow|狙い矢|Ranged_Bow_Release|line l15 w1.1|1.2|n||1
h_arrows|三本矢|Ranged_Bow_Release|proj n3 a30 s16 r.35|.8|n||.8
h_volley|矢の雨|Ranged_Bow_Release_Up|rain n12 r1.2 d2.4 g8|.8|n||1
h_fire|火炎術|Ranged_Magic_Shoot|proj n1 a0 s11 r.9|1.2|f|burn|.9
h_meteor|隕石術|Ranged_Magic_Summon|mark n3 r2|1.2|f|burn|1.5
h_ice|氷結術|Ranged_Magic_Shoot|fan n3 a40 l10 w1.4|1|w|slow|1
h_bolt|雷撃術|Ranged_Magic_Raise|mark n2 r1.8|1.1|t|para|1.3
h_beam|魔導光線|Ranged_Magic_Spellcasting_Long|sweep l13 w1.7 a80 d1.4|1.2|t||1.2
h_heal|祈り|Ranged_Magic_Spellcasting|heal r10|.16|h||1.2
h_bless|女神の加護|Ranged_Magic_Raise|buff r10|0|g|atkup|1.1
h_ward|守りの祈り|Ranged_Magic_Raise|buff r10|0|g|defup|1.1
h_curse|封じの札|Ranged_Magic_Shoot|curse r5|.5|d|atkdn|1
h_bomb|煙硝玉|Throw|lob n3 r1.7 g3|1|f|burn|.8
h_mine|とらばさみ|Interact|mine n4 r1.6 d8|1|n|slow|.8
h_dagger|投げ短刀|Throw|proj n5 a50 s15 r.3|.6|n|bleed|.6
h_dash|影ぬい|Melee_1H_Attack_Stab|dash l9 w1.6 n2|.9|d||.6
h_gun|鉄砲|Ranged_2H_Shoot|line l16 w1.3|1.4|n|kb|1.1
h_shell|炸裂弾|Ranged_2H_Shoot|lob n1 r3.2 g0|1.4|f|burn|1
h_rapid|連射|Ranged_2H_Shooting|proj n12 a26 s15 r.3 d1.2|.4|n||.8
h_root|茨しばり|Ranged_Magic_Summon|chase n6 r1.6 g.35|.9|e|slow|.9
h_wind|つむじ風|Ranged_Magic_Shoot|homing n2 s4 d6|1|t|kb|.9
h_shield|盾うち|Melee_Block_Attack|dash l6 w2|1.1|n|kb|.7
h_kick|けたぐり|Melee_Unarmed_Attack_Kick|arc r2.4 a90|.9|n|kb|.5
h_cry|ときの声|Skeletons_Taunt|buff r9|0|b|spdup|.9
a_lance|光の槍|thrust|dash l11 w1.8|1.2|t||.7
a_ray|裁きの光|cast|mark n2 r1.8|1.1|t||1.2
a_song|賛美歌|chant|heal r10|.14|h||1.2
a_ring|光輪とばし|throw|boom l11 r1.3|1|t||.8
a_bless|祝福|pray|buff r10|0|g|atkup|1.1
a_rain|光の羽|wingslap|proj n8 a160 s9 r.4|.6|t||.8`;
export const parse = s => { const [k, ...p] = s.split(' '), o = { k }; for (const e of p) o[e[0]] = +e.slice(1); return o; };
export const ATK = {}; for (const l of (RAW.trim() + '\n' + ATK3.trim() + '\n' + ATK2.trim()).trim().split('\n')) { const [id, n, mv, pat, pow, el, eff, wind] = l.split('|'); ATK[id] = { id, n, mv, pat: parse(pat), pow: +pow, el, eff, wind: +wind }; }
