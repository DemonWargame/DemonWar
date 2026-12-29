// 「挑戦」モード: ボスごとに4つの段階の縛り。クリアの秒数とジャスト回避の回数で報酬が変わる
import { Battle } from './battle.js';
import { hitAt } from './anim.js';
import { BOSS, ITEM, EL } from './data.js';
import { ic } from './icons.js';
import { th } from './thumbs.js';
import * as UI from './ui.js';
import { S, save } from './save.js';
const css = document.createElement('style'); css.textContent = String.raw`#hud.chal #party,#hud.chal #food,#hud.chal #mini,#hud.chal #goal,#hud.chal #bossB{display:none}#hud.chal #tgt{left:24%;right:24%;max-width:none;top:8px}#hud.noyo #bK{opacity:.25}
#chud .lp{position:absolute;left:calc(14px + var(--sl));top:10px;display:flex;flex-wrap:nowrap;gap:0;width:206px;background:none}#chud{background:none!important}#chud .lp i{width:22px;height:28px;flex:1 1 0;margin:0;min-width:0}#chud .lp svg{width:100%;height:100%;fill:#ff8a24;filter:drop-shadow(0 0 5px #ff6a10)}#chud .lp .in{fill:#ffe9a0}#chud .lp .off svg{fill:#2c2624;filter:none;opacity:.8}#chud .lp .off .in{fill:#3a3230}#chud .lp small{position:absolute;top:32px;left:0;white-space:nowrap;font:700 12px "Zen Kaku Gothic New";text-shadow:0 1px 3px #000;color:#ffe0b0}
#chud .lose{animation:lo .6s}@keyframes lo{0%{transform:scale(2);filter:brightness(4)}100%{transform:none}}#chud .gain{animation:ga .6s}@keyframes ga{0%{transform:translateY(16px) scale(.3)}60%{transform:scale(1.5)}100%{transform:none}}#chud.dng .lp{animation:dg .5s infinite alternate}@keyframes dg{to{filter:drop-shadow(0 0 10px #ff2010)}}
#chud .dl{position:absolute;left:24%;right:24%;top:54px}#chud .dl p{margin:0;display:flex;gap:8px;align-items:baseline;font:700 13px "Zen Kaku Gothic New";text-shadow:0 1px 3px #000}#chud .dl b{font:400 21px/1 "Dela Gothic One";color:#6affda}#chud .dl span{margin-left:auto;color:#ffd890}#chud .dl>i{display:block;position:relative;height:7px;background:rgba(10,7,6,.8);border:1px solid rgba(255,235,190,.4)}#chud .dl u{display:block;height:100%;background:#4ae0b8;transition:width .25s}#chud .dl s{position:absolute;top:-5px;bottom:-5px;width:3px;background:#ffd040}#chud .dl.lo b{color:#ff7a5a}#chud .dl.lo u{background:#ff5a3a}
#chud .cb{position:absolute;right:calc(70px + var(--sr));top:70px;text-align:center;opacity:0;transition:opacity .3s}#chud .cb.on{opacity:1}#chud .cb b{display:block;font:400 46px/1 "Dela Gothic One";color:#fff;text-shadow:0 3px 0 #1a4a40,0 0 18px #30ffc8}#chud .cb.hot b{color:#ffe060;text-shadow:0 3px 0 #7a3a08,0 0 22px #ff9020}#chud .cb small{font:700 13px "Zen Kaku Gothic New";text-shadow:0 1px 3px #000}#chud .cb.hit b{animation:ch .25s}@keyframes ch{0%{transform:scale(1.7)}}
.chr{display:grid;grid-template-columns:minmax(0,34%) minmax(0,1fr);gap:16px;height:100%;align-items:center}.chr .big{text-align:center}.chr .big strong{display:block;font:400 74px/1.05 "Dela Gothic One";color:#6affda}.chr .big strong i{font-size:28px;font-style:normal}.chr .big p{margin:4px 0}.chr .tl{display:flex;flex-wrap:wrap;gap:3px;margin:8px 0}.chr .tl i{width:9px;height:18px;background:#3ad0aa;border-radius:2px}.chr .tl .x{background:#ff4a30}.chr .pn p{margin:6px 0}.chr .pn p b{font:400 20px "Dela Gothic One";color:var(--go)}.chr .nx{font-weight:700;font-size:16px;color:#ffe9b8}.chr .row{display:flex;gap:10px}.chr .nw2{color:#ff9a6a!important}
#chud .dl{top:48px}#chud .dl p{justify-content:center;gap:10px}#chud .dl span{margin:0!important;color:#ffe9c8}#chud .dl .tm2{min-width:96px;text-align:right;color:#fff;font-variant-numeric:tabular-nums}#chud .tm2[data-i="0"]{color:#ffd84a}#chud .tm2[data-i="1"]{color:#dfe8f4}#chud .tm2[data-i="2"]{color:#e8a06a}#chud .tm2[data-i="3"]{color:#a89c90}#chud .ok2{color:#6affda}
.kin{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;font:400 14px/1 "Dela Gothic One";font-style:normal;color:#2a1808;flex:none}.kin.kn0{background:radial-gradient(circle at 35% 30%,#fff6b0,#f0b820)}.kin.kn1{background:radial-gradient(circle at 35% 30%,#fff,#a8b8c8)}.kin.kn2{background:radial-gradient(circle at 35% 30%,#ffd0a0,#b86a30)}
.pn2{display:flex;flex-direction:column;gap:8px;min-height:0;padding:12px 16px;border-radius:10px;background:rgba(44,33,28,.9);border:1px solid rgba(233,180,76,.32)}.pn2 h3{margin:0;font:400 20px "Dela Gothic One";color:#ffe9b8}.pn2 p{margin:0;font-size:13px}.cbd{display:flex;flex-wrap:wrap;gap:6px}.cbd span{padding:4px 10px;font-size:13px;font-weight:700;color:#fff0dc;background:#8a2416;border-left:3px solid #ff8a5a}.cbd .pv{background:#3a2a22;border-color:#8a7450}.crw{flex:1;min-height:0;overflow:auto}.crw table{width:100%;border-collapse:collapse;font-size:13px}.crw th{text-align:left;font-size:12px;color:#d8c8a8}.crw td,.crw th{padding:4px 6px;border-bottom:1px solid rgba(243,232,208,.14)}.crw p{margin-top:7px}.crw p b{color:var(--go);font-size:16px}.pn2 .row{display:flex;gap:8px;margin:0}
.crks{flex:1;min-height:0;overflow:auto;display:grid;gap:4px;align-content:start}.crk{display:grid;grid-template-columns:34px 1fr auto;align-items:center;padding:4px 12px;background:rgba(0,0,0,.28);font-size:15px}.crk b{font:400 17px "Dela Gothic One";color:var(--go)}.crk em{font:400 17px "Dela Gothic One";font-style:normal}.crk.me{background:#8a5a14;color:#fff}.cs{color:#ffcf70}
.chr .big .ls2{color:#ff8a6a}.chr .big .mdl .kin{width:54px;height:54px;font-size:28px}.chr .big .nw2{font:400 20px "Dela Gothic One"}.two2{display:flex;gap:24px}.rwd{display:flex;flex-wrap:wrap;gap:8px}.rwd span{display:inline-flex;align-items:center;gap:6px;padding:4px 12px;background:rgba(0,0,0,.35);font-size:14px}.rwd b{font:400 18px "Dela Gothic One";color:var(--go)}.chr .pn p small{margin-left:8px;opacity:.75}
.crw .kin{display:inline-grid!important;width:22px!important;height:22px!important;font-size:12px;vertical-align:middle;margin-right:6px}.crw td,.crw th{padding:2px 6px;white-space:nowrap}.crw td:last-child{white-space:normal;line-height:1.25;font-size:12px}.crw p{margin-top:5px}.pn2{gap:6px;padding:10px 14px}.cbd{gap:5px}.cbd span{padding:2px 8px}
#chud .lp{width:180px}#chud .lp i{height:25px}
#chud .dl p{width:max-content;margin:0 auto;padding:1px 14px;background:rgba(12,8,7,.62);border-radius:12px}
.chm3{display:grid;grid-template-columns:minmax(0,38%) minmax(0,1fr);gap:12px;height:100%}.chm3 .bss{overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(74px,1fr));gap:7px;align-content:start}.bs{position:relative;padding:2px 2px 5px;min-height:0;display:grid;justify-items:center;border:2px solid rgba(243,232,208,.16);background:radial-gradient(circle at 50% 35%,color-mix(in srgb,var(--c) 45%,#2a201b),#1a1210)}.bs .th{width:60px;height:60px}.bs.sel{border-color:var(--go);box-shadow:0 0 12px rgba(233,180,76,.6)}.bs em{display:flex;gap:4px}.bs em i{width:10px;height:10px;border-radius:50%;background:rgba(0,0,0,.45);border:1px solid rgba(243,232,208,.4)}.bs em .dn{background:#a89c90}.bs em .m0{background:#ffd23a}.bs em .m1{background:#dfe8f4}.bs em .m2{background:#d88a4a}
.chm3 .pn2 h3 small{margin-left:12px;font:500 12px "Zen Kaku Gothic New";color:#d8c8a8}.stb{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.stb button{min-height:44px;padding:2px 4px;font:400 16px "Dela Gothic One";color:#fff0d8;border:2px solid rgba(243,232,208,.18)}.stb .g0{background:#5a3a1c}.stb .g1{background:#7a3a14}.stb .g2{background:#8a2416}.stb .g3{background:#4a1058}.stb .sel{border-color:var(--go);box-shadow:0 0 12px rgba(233,180,76,.55)}.stb u{text-decoration:none;color:#ffd84a;margin-left:5px}
.chm3 .bss{grid-template-columns:repeat(4,1fr);grid-auto-rows:58px;gap:6px;align-content:start}.bs{padding:1px;align-content:space-between;overflow:hidden}.bs .th{width:43px;height:43px}.bs em{margin-bottom:2px}.bs em i{width:8px;height:8px}.chm3 .crw{overflow:auto}.chm3 .crw td,.chm3 .crw th{padding:1px 6px}.chm3 .crw p{margin-top:3px}.chm3 .cbd{gap:4px}.chm3 .cbd span{font-size:12px;padding:1px 7px}.chm3 .stb button{min-height:40px}.chm3 .pn2{gap:5px;padding:8px 14px}
.chm3 .pn2 h3{display:flex;align-items:baseline;gap:10px;white-space:nowrap}.chm3 .pn2 h3 small{margin:0;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}.chm3 .pn2 h3 b{font-size:13px;color:var(--go)}.chm3 .jr{font-size:13px}.chm3 .jr b{color:var(--go)}.chm3 .crk{padding:2px 12px}
.chr .big strong{white-space:nowrap}.chr .row button{white-space:nowrap}
@media (max-width:760px){.chr{gap:10px}.chr .big strong{font-size:46px}.chr .big strong i{font-size:18px}.chr .big .mdl .kin{width:40px;height:40px;font-size:21px}.chr .pn{padding:8px 12px}.chr .pn h3{font-size:14px;margin:0 0 2px}.chr .pn p{margin:2px 0;font-size:12px}.chr .rwd{gap:4px}.chr .rwd span{padding:1px 7px;font-size:12px}.chr .rwd svg,.chr .rwd img{width:18px;height:18px}.chr .nx{padding:4px 10px;font-size:13px}.chr .row button{font-size:13px;padding-inline:8px}}`; document.head.append(css);
const PI = Math.PI, hyp = Math.hypot, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], cl = (x, a, b) => x < a ? a : x > b ? b : x, $ = q => document.querySelector(q);
export const LAMPS = 9;
// 4つの段階。縛りはどのボスでも同じ(同じ条件でないと、タイムを比べられないため)
// c: 1回の失敗で消える灯  j: 灯が1つ戻るまでのジャスト回避  hp: 相手の体力(見切り何回ぶん)  w: 予告の秒数  r: 間合いがずれる  b: 合図が消える
// gold: クリアの基本額  per: ジャスト回避1回ごとの額
export const STAGES = [
  { n: '1段階の縛り', s: '1段階', v: { c: 1, j: 1, hp: 24, w: 1.35, r: 0, b: 0 }, new: ['仲間を呼べない', '妖術が使えない', '灯が9つ消えたら負け'], gold: 800, per: 20 },
  { n: '2段階の縛り', s: '2段階', v: { c: 1, j: 2, hp: 32, w: 1.15, r: 0, b: 0 }, new: ['灯がもどりにくい', '相手の予告が短い', '相手の体力が増える'], gold: 1600, per: 35 },
  { n: '3段階の縛り', s: '3段階', v: { c: 2, j: 2, hp: 38, w: 1, r: 1, b: 0 }, new: ['1回の失敗で、灯が2つ消える', '連撃の間合いが、毎回ずれる', '相手の体力がさらに増える'], gold: 3000, per: 60 },
  { n: '極縛り', s: '極', v: { c: 3, j: 3, hp: 44, w: .88, r: 1, b: 1 }, new: ['よける合図の輪が、見えない', '1回の失敗で、灯が3つ消える', '相手の予告がとても短い'], gold: 8000, per: 120 }
];
export const val = (s, k) => k === 'y' || k === 'a' ? 1 : s.v[k];
const TN = ['金', '銀', '銅'], TX = [2, 1.5, 1.2], TI = [[['cink', 2], ['scroll', 1]], [['cink', 1], ['scroll', 1]], [['scroll', 1]]], tier = (s, t) => { const i = s.t.findIndex(x => t <= x); return i < 0 ? 3 : i; };
// 報酬: お金は(基本 + ジャスト回避の回数ぶん)×秒数の倍率。魔のインクは、ジャスト回避10回ごとに1つ
export const reward = (s, t, ok) => { const i = tier(s, t); return { i, gold: Math.round((s.gold + ok * s.per) * (TX[i] || 1)), item: [['ink', Math.floor(ok / 10) * (s.k + 1)], ...(TI[i] || []).map(([k, n]) => [k, n * (s.k + 1)])].filter(x => x[1]) }; };
const sec = t => `${t.toFixed(1)}秒`;
// ボスごとの攻め方。g: 連撃の間合い(秒)の型。前のほうは序盤、後ろのほうは終盤に出る
// t: 手本の動きで測ったクリアの秒数(段階ごと)。金はこの1.08倍、銀は1.25倍、銅は1.55倍まで
const A = .76;
export const FOE = {
  201: { map: 'burnt', seed: 21, el: 't', mv: ['charge', 'gore', 'stomp'], kd: ['line', 'line', 'foot'], g: [[A], [A, A], [A, A, A], [A, A, A, A], [A, A, A, A, A]], n: '一定の調子で、のこぎりが続く' },
  202: { map: 'swamp', seed: 22, el: 'w', mv: ['tailslap', 'leap', 'finslap', 'spout'], kd: ['ring', 'foot', 'ring'], g: [[1.3], [1.3, A], [1.3, 1.3], [1.3, A, 1.3], [1.3, A, A, 1.3]], n: '大きくためて、波がくる' },
  203: { map: 'swamp', seed: 23, el: 'w', mv: ['bite', 'lunge', 'spit'], kd: ['foot', 'line', 'foot'], g: [[A, A], [A, A, A], [A, A, 1.1, A], [A, A, A, A, A], [A, A, A, A, A, A, A]], n: '八つの頭が、続けてかみつく' },
  204: { map: 'snow', seed: 24, el: 'e', mv: ['stomp', 'hammer', 'slam'], kd: ['foot', 'ring', 'foot'], g: [[1.55], [1.55, 1.15], [1.15, 1.55], [1.55, A], [1.55, 1.15, A]], n: '遅い。待ちきれないと、つぶされる' },
  205: { map: 'grave', seed: 11, el: 'd', mv: ['punchR', 'chop', 'stomp', 'hammer'], kd: ['foot', 'line', 'foot', 'ring'], g: [[.95], [.78, .78], [1.15, A], [A, 1.2], [A, A, 1.2], [A, A, A, A]], n: '骨の拳が、足もとを追ってくる' },
  206: { map: 'castle', seed: 26, el: 'e', mv: ['punchR', 'punchL', 'stomp'], kd: ['line', 'line', 'ring'], g: [[A], [A, 1.4], [A, A, 1.4], [A, A, A, 1.4], [A, 1.4, A, 1.4]], n: '右、左、ためて、どかん' },
  207: { map: 'factory', seed: 27, el: 'f', mv: ['charge', 'stomp', 'gore'], kd: ['sky', 'foot', 'sky'], g: [[1], [1, 1], [.9, .8], [1.05, .92, .8], [1.05, .95, .85, .76]], n: '砲撃の間が、だんだん縮まる' },
  208: { map: 'throne', seed: 7, el: 't', mv: ['chop', 'punchR', 'stomp', 'raise'], kd: ['sky', 'line', 'foot', 'sky'], g: [[.95], [1.15, A], [A, 1.2], [A, A, 1.2], [1.05, A, A], [.9, A, .9, A]], n: '王の雷は、走っても逃げきれない' },
  209: { map: 'chapel', seed: 29, el: 'd', mv: ['pray', 'cast', 'point'], kd: ['sky', 'ring', 'foot'], g: [[1.2], [1.2, 1.2], [.8, 1.2], [1.2, .8, 1.2], [.8, .8, 1.2, 1.2]], n: '祈りの声に合わせて、闇が落ちる' },
  210: { map: 'hell', seed: 30, el: 'f', mv: ['tailwhip', 'spit', 'slam', 'flare'], kd: ['line', 'foot', 'sky', 'ring'], g: [[A, 1.3], [A, A], [A, A, 1.3, A], [A, 1.3, A, A], [A, A, 1.1, A, A, 1.1]], n: '十本の足が、二本ずつ来る' },
  211: { map: 'blood', seed: 5, el: 'b', mv: ['clawR', 'clawL', 'bite', 'stomp'], kd: ['line', 'foot', 'ring', 'foot'], g: [[A, A], [A, A, 1], [1, A, A], [A, A, 1.3, A, A], [A, A, 1, A, A, 1]], n: '三つの首が、三つ続けてかみつく' },
  212: { map: 'heaven', seed: 9, el: 't', mv: ['chop', 'punchR', 'stomp', 'hammer'], kd: ['line', 'sky', 'ring', 'foot'], g: [[1.4], [A, 1.4], [1.4, A], [1.4, A, A], [A, 1.4, A, 1.4]], n: '門番は、わざと一呼吸おく' },
  213: { map: 'heaven', seed: 33, el: 'w', mv: ['cast', 'push', 'raise'], kd: ['ring', 'sky', 'line'], g: [[1.1], [1.1, 1.1], [1.1, .8, .8], [.8, .8, 1.1], [1.1, .8, .8, 1.1]], n: '左の羽が、氷のように静かに打つ' },
  214: { map: 'heaven', seed: 34, el: 'f', mv: ['clap', 'push', 'raise'], kd: ['line', 'foot', 'sky'], g: [[.8, .8], [.8, .8, .8], [.8, 1.3, .8], [.8, .8, .8, .8], [.8, .8, 1.3, .8, .8]], n: '右の羽が、火のように急いで打つ' },
  215: { map: 'chapel', seed: 35, el: 'g', mv: ['raise', 'cast', 'clap'], kd: ['sky', 'ring', 'foot', 'line'], g: [[1.3], [.8, 1.3], [1.3, .8, .8], [.8, .8, 1.3, .8], [1.3, .8, .8, 1.3, .8]], n: '創造の手が、間合いまで作りかえる' },
  216: { map: 'throne', seed: 36, el: 't', mv: ['cast', 'point', 'push', 'raise'], kd: ['line', 'sky', 'line', 'foot'], g: [[A, A], [1.45], [A, 1.45], [A, A, 1.45, A], [A, A, A, 1.45, A, A]], n: '千の目が、よける瞬間を見ている' },
  217: { map: 'hell', seed: 37, el: 'd', mv: ['cast', 'push', 'slam', 'raise', 'clap'], kd: ['line', 'sky', 'ring', 'foot'], g: [[A, 1.2], [1.4, A], [A, A, 1.2], [1.4, A, 1.05, A], [A, 1.2, A, A, 1.4], [A, A, A, 1.2, A, A, A]], n: '糸をあやつる十の腕。間合いに、決まりはない' },
  221: { map: 'forest', seed: 41, el: 'b', mv: ['bite', 'tailwhip', 'slam'], kd: ['foot', 'line', 'foot', 'ring'], g: [[1.05], [A, A], [1.05, A, A], [A, A, 1.05, 1.05], [1.05, A, A, A, 1.05]], n: '紙を食う虫が、ひと口ずつ近づく' },
  222: { map: 'grave', seed: 42, el: 'd', mv: ['stomp', 'hammer', 'scythe'], kd: ['line', 'foot', 'ring'], g: [[1.5], [1.5, 1.5], [1.5, .8], [.8, 1.5, .8], [1.5, .8, 1.5, .8]], n: 'さがし歩く足が、遅れてひびく' },
  223: { map: 'inksea', seed: 43, el: 'w', mv: ['roar', 'twin', 'push'], kd: ['ring', 'line', 'sky'], g: [[.9], [.9, .9], [1.25, .9], [.9, .9, 1.25], [.9, 1.25, .9, .9]], n: '墨の大波が、よせて、引いて、またよせる' },
  224: { map: 'ninewoods', seed: 44, el: 'f', mv: ['twin', 'slash', 'twin'], kd: ['line', 'line', 'ring'], g: [[1.6], [A, 1.6], [1.6, A], [A, A, 1.6], [1.6, A, A, 1.6, A]], n: '静かに構えて、一太刀。二の太刀は速い' },
  225: { map: 'oldforest', seed: 45, el: 't', mv: ['bite', 'stomp', 'howl'], kd: ['line', 'sky', 'line', 'foot'], g: [[1.2, A], [1.2, A, 1.2], [A, 1.2, A], [1.2, A, 1.2, A], [1.2, A, 1.2, A, 1.2, A]], n: '巻きもどしたように、同じ間合いをくり返す' },
  226: { map: 'inksea', seed: 46, el: 'e', mv: ['stomp', 'tailwhip', 'roar'], kd: ['ring', 'foot', 'line'], g: [[1.35], [1.35, 1.05], [1.05, 1.35, A], [1.35, 1.05, A], [1.35, 1.05, .9, A]], n: '硯をするように、だんだん速く回る' },
  227: { map: 'castle', seed: 47, el: 'f', mv: ['flare', 'hammer', 'stomp', 'laugh'], kd: ['line', 'ring', 'foot'], g: [[A, 1.6], [A, A, 1.6], [1.6, A], [A, A, A, 1.6], [A, A, 1.6, A, A]], n: '続けて書いて、見得を切る。その後がこわい' },
  228: { map: 'oldsky', seed: 48, el: 'g', mv: ['cast', 'wingslap', 'throw', 'twin'], kd: ['sky', 'line', 'ring', 'sky'], g: [[1, 1], [1, .85], [1, .85, 1], [.85, .85, 1, 1], [1, .85, .85, 1, .85]], n: '折るたびに、間合いが少しずれる' },
  229: { map: 'archive', seed: 49, el: 'e', mv: ['stomp', 'throw', 'slam', 'punchR'], kd: ['foot', 'sky', 'foot', 'line'], g: [[1.45], [1.45, 1.45], [1.45, A, A], [A, A, 1.45], [1.45, A, A, 1.45]], n: '判を押す。間をおいて、二つ続けて押す' },
  230: { map: 'rolling', seed: 50, el: 'b', mv: ['hammer', 'stomp', 'twin', 'roar'], kd: ['line', 'ring', 'sky', 'foot'], g: [[A, A, A], [1.1, A, A], [A, A, A, 1.1], [A, A, A, 1.1, A, A], [1.1, A, A, 1.1, A, A]], n: '六本の腕が、三つで一組の技を出す' },
  231: { map: 'paperfield', seed: 51, el: 'd', mv: ['chant', 'cast', 'howl'], kd: ['sky', 'foot', 'ring', 'line'], g: [[1.25], [1.25, .95], [.95, 1.25, .95], [1.25, .95, .8], [.95, 1.25, .95, .8, .8]], n: '語りの声が、句点の前でためを作る' },
  232: { map: 'lastpage', seed: 52, el: 't', mv: ['chant', 'howl', 'scythe', 'stomp'], kd: ['line', 'sky', 'foot', 'ring'], g: [[A, 1.1], [1.5, A, A], [1.1, 1.1, A], [A, 1.5, A, 1.1], [1.1, A, A, 1.5, A]], n: '書いては消す。型を覚えたころに、変わる' },
  233: { map: 'lastpage', seed: 53, el: 'd', mv: ['cast', 'howl', 'chant'], kd: ['ring', 'sky', 'ring', 'foot'], g: [[1.65], [1.65, A], [A, A, 1.65], [1.65, A, A, 1.65], [A, 1.65, A, A, A, 1.65]], n: '終わったと思わせて、もう一度くる' }
};
export const FIDS = Object.keys(FOE).map(Number);
const TIME = {201: [35, 42, 54, 66], 202: [42, 51, 60, 74], 203: [34, 46, 48, 62], 204: [48, 60, 71, 78], 205: [44, 50, 53, 59], 206: [35, 47, 58, 72], 207: [37, 49, 64, 64], 208: [34, 47, 55, 71], 209: [41, 54, 62, 72], 210: [36, 46, 52, 63], 211: [32, 43, 51, 62], 212: [39, 56, 62, 73], 213: [39, 43, 61, 64], 214: [34, 47, 57, 59], 215: [42, 48, 67, 72], 216: [40, 48, 65, 69], 217: [36, 42, 60, 70], 221: [35, 42, 51, 62], 222: [47, 50, 63, 71], 223: [38, 49, 59, 64], 224: [44, 53, 64, 69], 225: [39, 43, 64, 75], 226: [46, 47, 67, 68], 227: [34, 50, 54, 62], 228: [38, 43, 55, 61], 229: [38, 54, 58, 67], 230: [36, 41, 51, 57], 231: [36, 56, 66, 71], 232: [35, 43, 58, 66], 233: [40, 47, 64, 68]};
// その組み合わせの、金、銀、銅の秒数
const lim = (id, k) => { const t = TIME[id]?.[k] ?? [36, 48, 58, 78][k]; return [1.08, 1.25, 1.55].map(x => Math.round(t * x)); };
export const set = (id, k) => ({ ...STAGES[k], k, foe: id, t: lim(id, k) });
export const chalQ = (s, id = s.foe) => ({ i: -1, job: 1, title: '挑戦', chal: s, holy: /heaven|throne|chapel/.test(FOE[id].map), hell: FOE[id].map === 'hell', foe: id, map: FOE[id].map, seed: FOE[id].seed, arena: 15, lv: 60, ch: 6, n: 2, ser: 0, seen: 1, retry: 1, mobs: [], also: [], pre: [], post: [], steps: [{ t: 'boss', id, text: BOSS[id][0] + 'に挑む', mul: 1, am: 1 }] });

export class Chal extends Battle {
  constructor(g, scene, w, q, team, hk) { super(g, scene, w, q, team, hk); this.ch = q.chal; this.lamps = LAMPS; this.jc = 0; this.ok = this.tot = this.cmb = this.best = 0; this.unit = 1000; this.beats = []; this.openT = 0; this.ph = 0; this.clk = 0; }
  begin() { super.begin(); this.me = this.lead; hudIn(this); }
  setLead(u, p) { if (!this.me) super.setLead(u, p); }
  need_() { return val(this.ch, 'hp'); }
  press(k, p) { if (k === 'k' && val(this.ch, 'y')) { this.hk.sfx('no'); return; } super.press(k, p); }
  spawnBoss(id, r, S) { const b = super.spawnBoss(id, r, S); b.max = b.hp = this.need_() * this.unit; b.run = this.brain(b); b.guard = 1; if (!val(this.ch, 'y')) for (const u of this.allies) u.yo = 40; return b; }
  // 仲間は飾り。体力ではなく灯で勝負する。相手の体力は、見切りと、そのあとの隙でだけ減る
  dmg(u, v, a, o = {}) {
    if (v.side === 0 || this.over || v.hp <= 0) return false; if (!v.boss) return super.dmg(u, v, a, o);
    const wk = !!o.wk, main = u === this.me, hx = v.x + (u.x - v.x) * .3, hz = v.z + (u.z - v.z) * .3, y = v.y + Math.min(v.h * .45, 3.6);
    if (this.openT <= this.t || this.pool <= 0) { this.fx.p(hx, y, hz, { n: 3, c: '#a0c8ff', ce: 8, v: 4, s: .35, l: .3 }); if (main && !wk) this.fx.word(v.x, y + 1, v.z, 'ガード', '#cfd8ff'); return true; }
    const d = Math.min(this.pool, this.unit * (main ? a.yo ? 1.5 : wk ? .17 : .55 : .05) * rnd(.9, 1.1)); this.pool -= d; this.cut(v, d, main ? '#ffffff' : '#c8d0e0', main && !wk ? 1.2 : .85, [hx, y, hz], el(a, u)); if (main) { this.hs = Math.max(this.hs, wk ? .035 : .085); this.shake = Math.max(this.shake, wk ? .06 : .25); this.hk.sfx(wk ? 'hit' : 'big'); this.yoAdd(u, wk ? 1 : 4); } return true;
  }
  cut(b, d, c, s, p, e = 'n') { b.hp -= d; b.hitT = .12; this.fx.num(p[0], p[1] + .6, p[2], d, c, s); this.fx.p(p[0], p[1], p[2], { n: 8, c: '#fff', c2: '#ffb060', ce: [8, 0], v: 7, g: 6, s: .3, l: .35 }); if (b.hp < 1) { b.hp = 0; this.beats.length = 0; this.openT = 0; this.kill(b, this.me); } }
  yoGo(u, tg, p) { const f = u.yo >= 100; super.yoGo(u, tg, p); if (f && u === this.me && !val(this.ch, 'y')) { this.lamps = Math.min(LAMPS, this.lamps + 2); this.hk.tip?.('妖術で、灯が2つ戻った！', 2); } }
  kill(v, by) { if (v.side === 0) return; super.kill(v, by); }
  // ---- 1回ごとの判定 ----
  judge(b, q) {
    const L = this.me, just = L.jd > this.t; this.tot++; this.hit_(b, q, just);
    if (just) {
      this.ok++; this.cmb++; this.best = Math.max(this.best, this.cmb); L.dgT = 0; this.dodged(L); this.jc++; if (this.jc >= val(this.ch, 'j')) { this.jc = 0; if (this.lamps < LAMPS) { this.lamps++; lampFx(this.lamps - 1, 1); } }
      const p = [b.x + (L.x - b.x) * .35, b.y + Math.min(b.h * .5, 4), b.z + (L.z - b.z) * .35], a = Math.atan2(b.x - L.x, b.z - L.z); this.fx.slash(L.x, L.y + 1, L.z, a, 3.4, L.el, { roll: rnd(-.7, .7), d: .35 }); this.fx.slash(p[0], p[1], p[2], a, 2.6 + b.h * .2, 'g', { roll: rnd(-1.2, 1.2), pitch: .3, d: .4 }); this.cut(b, this.unit, '#ffd030', 1.35, p); cmbFx(this.cmb);
      if (this.cmb % 5 === 0) this.hk.sfx('chain'); if (this.cmb % 10 === 0) { this.hk.sfx('rare'); this.fx.shock(L.x, L.z, 5, 'g', { quiet: 1, d: .7 }); }
    } else {
      this.cmb = 0; const c = val(this.ch, 'c'); for (let i = 0; i < c; i++) if (this.lamps > 0) { this.lamps--; lampFx(this.lamps, 0); } L.an.hurt(); L.hitT = .2; const a = Math.atan2(L.x - b.x, L.z - b.z); L.vx += Math.sin(a) * 11; L.vz += Math.cos(a) * 11; this.cancel(L); this.shake = .9; this.hk.sfx('hurt'); this.hk.hurt?.(); this.fx.p(L.x, L.y + 1, L.z, { n: 18, c: '#ff5a3a', c2: '#701010', ce: [0, 8], v: 6, g: 8, s: .4, l: .6 });
      this.beats.length = 0; this.miss = 1; cmbFx(0); if (this.lamps <= 0) { this.out(L); return; }
    }
  }
  out(L) { this.lost_ = this.boss ? this.boss.hp / this.boss.max : 1; L.hp = 0; L.down = 0; L.an.play(L.kind === 'fly' ? 'press' : 'guard', .6, { hold: 1 }); this.farewell(L); this.hk.sfx('down'); this.finish(false, '灯がすべて消えた'); }
  // 当たる瞬間の見た目
  hit_(b, q, just) {
    const L = this.me, F = this.fx, e = FOE[b.id].el, x = q.x ?? L.x, z = q.z ?? L.z; for (const m of q.te) F.end(m); this.shake = Math.max(this.shake, just ? .3 : .6);
    if (q.k === 'foot') { F.burst(x, z, 2.7, e); F.burst(x, z, 1.8, 'e'); } else if (q.k === 'sky') { F.bolt(x + rnd(-2, 2), L.y + 17, z + rnd(-2, 2), x, L.y, z, e, .9, .3); F.burst(x, z, 2.3, e); } else if (q.k === 'line') { F.beam({ x: b.x, y: b.y + Math.min(1.4, b.h * .3), z: b.z, yaw: q.a, l: q.l }, e, 3.4, .32); F.burst(x, z, 1.6, e); } else F.burst(x, z, 1.5, e);
    this.hk.sfx(q.k === 'sky' ? 'el_' + e : q.k === 'line' ? 'beam' : 'boom2');
  }
  // ---- 攻撃をならべる ----
  string(b) {
    const W = val(this.ch, 'w'), mix = val(this.ch, 'r'), k = b.hp / b.max; const D = FOE[b.id], G = D.g; let L = G; if (k > .8) L = G.slice(0, 3); if (k < .35) L = G.slice(-3); let g = [...pick(L)]; if (mix) g = g.map(x => Math.max(.74, x * rnd(.95, 1.5))); let t = this.t + W * rnd(1, 1.15); const mk = i => { const ld = Math.min(W, 1); const kd = pick(D.kd); this.beats.push({ t, ld, k: kd, mv: pick(D.mv), te: [], n: i }); }; mk(0); g.forEach((x, i) => { t += x; mk(i + 1); }); this.len = g.length + 1; this.miss = 0;
  }
  cue(b, dt) {
    const L = this.me, F = this.fx, e = FOE[b.id].el, blind = val(this.ch, 'b');
    for (const q of this.beats.slice()) {
      const left = q.t - this.t; if (left > q.ld) continue; const dx = L.x - b.x, dz = L.z - b.z, d = hyp(dx, dz) || 1, a = Math.atan2(dx, dz);
      if (!q.on) { q.on = 1; const w = Math.max(.2, left), ha = hitAt(q.mv); b.an.play(q.mv, Math.min(2.2, w / Math.max(.25, ha)), { amp: 1.2 }); if (q.k === 'foot' || q.k === 'sky') q.te.push(F.tele('circle', { x: L.x, z: L.z, r: q.k === 'sky' ? 2.3 : 2.7, d: w })); else if (q.k === 'line') q.te.push(F.tele('rect', { x: b.x, z: b.z, yaw: a, l: d + 5, w: 3.2, d: w })); else { const m = F.ringwave(b.x, b.z, e); m.position.set(b.x, this.L.h(b.x, b.z) - .2, b.z); q.te.push(F.add(m, w, k => { const r = Math.max(.1, hyp(L.x - b.x, L.z - b.z) * k); m.scale.set(r, 2.1, r); m.material.uniforms.v.value.x = 1; })); F.shock(b.x, b.z, 4, e, { d: .4 }); this.hk.sfx('boom2'); } if (q.n === 0) this.hk.sfx('tap'); }
      b.yaw += Math.atan2(Math.sin(a - b.yaw), Math.cos(a - b.yaw)) * Math.min(1, dt * 9);
      if (left > .1) { q.x = L.x; q.z = L.z; q.a = a; q.l = d + 5; if (q.k === 'foot' || q.k === 'sky') q.te[0].move(L.x, L.z); else if (q.k === 'line') q.te[0].move(b.x, b.z, a); }
      if (!blind) { const k = cl(left / q.ld, 0, 1), now = left < .2; F.sp(L.x, L.y + L.h * .5, L.z, 2.1 + k * 6.5, now ? '#50ffd8' : '#ffb050', 19, now ? 1 : .35 + .5 * (1 - k)); if (now) F.sp(L.x, L.y + L.h * .5, L.z, 2.6, '#50ffd8', 8, .7); }
      if (left <= 0) { this.beats.splice(this.beats.indexOf(q), 1); this.judge(b, q); if (this.miss || this.over || b.hp <= 0) return; }
    }
  }
  brain(b) {
    let wait = 2.8, st = 'rest'; return dt => {
      if (this.over || b.hp <= 0) return; this.clk += dt; const L = this.me, d = hyp(L.x - b.x, L.z - b.z); { const p = b.hp / b.max < .34 ? 2 : b.hp / b.max < .67 ? 1 : 0; if (p > this.ph) { this.ph = p; if (!this.beats.length) { b.an.play('roar', 1.5); } this.hk.flash?.(); this.shake = .8; this.fx.shock(b.x, b.z, 10, b.el, { d: .8 }); this.hk.sfx('nushi'); this.hk.tip?.(p > 1 ? '残りわずか！ 連撃が長くなる' : '間合いが変わった。よく見ろ！', 2.6); } }
      if (st === 'atk') { this.cue(b, dt); if (this.over || b.hp <= 0) return; if (!this.beats.length) { if (this.miss) { st = 'rest'; wait = 3.3; b.an.play('roar', 1.3); } else if ((this.str = (this.str || 0) + this.len) > 4) { this.str = 0; st = 'open'; wait = 2.5; this.openT = this.t + 2.5; this.pool = this.unit * 1.5; b.stun = 2.5; b.an.play('guard', 2.3, { hold: 1 }); this.fx.word(b.x, b.y + Math.min(b.h, 6) + .6, b.z, 'チャンス！', '#ffe060', 1.5); this.hk.sfx('chance'); } else { st = 'rest'; wait = rnd(.35, .8); } } return; }
      if (st === 'open') { this.openT = Math.max(this.openT, 0); if ((wait -= dt) <= 0) { st = 'rest'; wait = .7; b.stun = 0; b.an.stop(); } return; }
      wait -= dt; if (d > b.r + 4.2) this.move(b, L.x - b.x, L.z - b.z, b.spd * 1.35, dt); else { this.move(b, 0, 0, 0, dt); const a = Math.atan2(L.x - b.x, L.z - b.z); b.yaw += Math.atan2(Math.sin(a - b.yaw), Math.cos(a - b.yaw)) * Math.min(1, dt * 5); }
      if (wait <= 0) { st = 'atk'; this.string(b); }
    };
  }
  // stun中は run が呼ばれないことがないよう、隙の終わりは自分で管理する
  upd(dt0) { if (this.bot && !this.over && !this.paused && !this.film) this.auto_(); super.upd(dt0); hudUp(this); }
  // お手本: 決まった成功率でよける自動操作
  auto_() {
    const L = this.me, b = this.boss; if (!L || !b || b.hp <= 0 || this.cine) { this.inp.x = this.inp.y = 0; return; } const q = this.beats[0], left = q ? q.t - this.t : 9;
    if (q && q.plan === undefined) q.plan = Math.random() < this.bot ? rnd(.07, .15) : pick([-1, .3, .34]); if (q && !q.dn && q.plan > 0 && left <= q.plan) { q.dn = 1; const s = this.sd = -(this.sd || 1); this.inp.x = s * .95; this.inp.y = .1; if (q.plan < .2) L.cd.d = Math.min(L.cd.d, 0); this.press('d'); return; }
    const d = hyp(L.x - b.x, L.z - b.z) - b.r; if (this.openT > this.t) { this.inp.x = 0; this.inp.y = d > 1.6 ? -1 : 0; if (!L.cast && !this.buf && d < 3) this.press(L.cd.e <= 0 && L.es.pow ? 'e' : L.cd.s <= 0 ? 's' : 'w'); return; }
    this.inp.x = L.dv ? this.inp.x : Math.sin(this.t * .8) * .6; this.inp.y = L.dv ? .1 : d < 3.4 ? .6 : d > 6 ? -.6 : 0; if (!q && !L.cast && L.yo >= 100 && !val(this.ch, 'y')) this.press('k');
  }
}
const el = (a, u) => a.el === '*' || !a.el ? u.el : a.el;
// ---- 表示 ----
let H = null; const FL = '<svg viewBox="0 0 24 32"><path d="M12 1c2 6 9 10 9 19a9 9 0 0 1-18 0c0-5 3-7 4-11 2 1 3 3 3 5 2-3 3-8 2-13z"/><path class="in" d="M12 15c1 3 4 5 4 9a4 4 0 0 1-8 0c0-3 3-5 4-9z"/></svg>';
export function hudIn(B) { $('#chud')?.remove(); H = document.createElement('div'); H.id = 'chud'; H.innerHTML = `<div class="lp">${Array.from({ length: LAMPS }, () => `<i>${FL}</i>`).join('')}<small></small></div><div class="dl"><p><span>${B.ch.n}</span><b class="tm2">0.0秒</b><span>ジャスト回避</span><b class="ok2">0</b></p></div><div class="cb"><b></b><small>連続見切り</small></div>`; $('#hud').append(H); $('#hud').classList.add('chal'); $('#hud').classList.toggle('noyo', !!val(B.ch, 'y')); H._l = -1; }
export function hudOut() { $('#chud')?.remove(); H = null; $('#hud').classList.remove('chal', 'noyo'); }
function hudUp(B) { if (!H) return; const k = B.lamps * 10 + B.jc; if (H._l !== k) { H._l = k;[...H.children[0].children].forEach((e, i) => e.tagName === 'I' && e.classList.toggle('off', i >= B.lamps)); const j = val(B.ch, 'j'); H.querySelector('.lp small').textContent = B.lamps >= LAMPS ? '' : `あと${j - B.jc}回で1つ戻る`; H.classList.toggle('dng', B.lamps <= val(B.ch, 'c')); } const t = H.querySelector('.tm2'), x = sec(B.clk); if (t.textContent !== x) { t.textContent = x; const i = tier(B.ch, B.clk); if (t._i !== i) { t._i = i; t.dataset.i = i; } } H.querySelector('.ok2').textContent = B.ok; }
function lampFx(i, on) { const e = H?.querySelectorAll('.lp i')[i]; if (!e) return; const c = on ? 'gain' : 'lose'; e.classList.remove('gain', 'lose'); void e.offsetWidth; e.classList.add(c); }
function cmbFx(n) { const e = H?.querySelector('.cb'); if (!e) return; e.classList.toggle('on', n > 1); e.firstChild.textContent = n; e.classList.remove('hit'); void e.offsetWidth; if (n > 1) e.classList.add('hit'); e.classList.toggle('hot', n >= 10); }
// ---- ボスと段階を選ぶ画面、ランキング、結果 ----
// 記録は、ゲームのセーブの中(S.d.chal)に残す
const recs = () => S.d.chal ||= {}, rk = s => s.foe + '-' + s.k;
const cur = { id: 201, k: 0 }; export const state = cur; const IT = Object.fromEntries(Object.entries(ITEM).map(([k, v]) => [k, v.n]));
// 自分の記録。ほかの人との順位は、置き場所ができてから
const rankRows = id => STAGES.map((q, k) => { const R = recs()[id + '-' + k]; return `<div class="crk${R ? ' me' : ''}"><b>${k + 1}</b><span>${q.n}</span><em>${R ? `${med(md(id, k))} ${sec(R.t)}` : '記録なし'}</em></div>`; }).join('');
const med = i => i < 3 ? `<i class="kin kn${i}">${TN[i]}</i>` : '', md = (id, k) => { const R = recs()[id + '-' + k]; return R ? tier(set(id, k), R.t) : -1; };
export function menu(A) {
  let tab = 'st', top = 0; const draw = () => {
    top = $('.chm3 .bss')?.scrollTop ?? top;
    const s = set(cur.id, cur.k), R = recs()[rk(s)], list = FIDS.map(id => `<button class="bs${id === cur.id ? ' sel' : ''}" style="--c:${EL[FOE[id].el].c}" data-a="b:${id}">${th(id)}<em>${STAGES.map((_, k) => { const m = md(id, k); return `<i class="${m < 0 ? '' : 'dn m' + m}"></i>`; }).join('')}</em></button>`).join('');
    const tabs = `<div class="stb">${STAGES.map((q, i) => `<button class="g${i}${i === cur.k ? ' sel' : ''}" data-a="s:${i}">${q.s}${md(cur.id, i) >= 0 ? '<u>✓</u>' : ''}</button>`).join('')}</div>`;
    const body = tab === 'rk' ? `<p class="cs">自分の最速タイム。ほかの人との順位は coming soon…</p><div class="crks">${rankRows(cur.id)}</div>` : `<div class="cbd">${s.new.map(t => `<span>${t}</span>`).join('')}${cur.k ? `<span class="pv">${cur.k === 1 ? '1段階' : `1〜${cur.k}段階`}の縛りも、つく</span>` : ''}</div><div class="crw"><table><tr><th>クリアの秒数</th><th>お金</th><th>もらえる物</th></tr>${s.t.map((t, i) => `<tr><td>${med(i)} ${t}秒以内</td><td>×${TX[i]}</td><td>${TI[i].map(([k, n]) => `${IT[k]}×${n * (s.k + 1)}`).join('、')}</td></tr>`).join('')}</table></div><p class="jr">ジャスト回避1回ごとに <b>${s.per}円</b>、10回ごとに 魔のインク×${s.k + 1}</p><div class="row"><button class="go" data-a="go" style="flex:2">挑む</button><button data-a="demo" style="flex:1">お手本を見る</button></div>`;
    UI.open('挑戦', `<div class="chm3"><div class="bss">${list}</div><div class="pn2"><h3>${BOSS[cur.id][0]}<small>${FOE[cur.id].n}</small>${R ? `<b>最速 ${sec(R.t)}</b>` : ''}</h3>${tabs}${body}</div></div>`, { tabs: [['st', '挑む', tab === 'st'], ['rk', 'ランキング', tab === 'rk']], close: !!A.back });
    const e = $('.bss'); e.scrollTop = top; e.addEventListener('scroll', () => { top = e.scrollTop; });
    UI.rebind({ tab: k => { tab = k; draw(); }, b: i => { cur.id = +i; draw(); }, s: i => { cur.k = +i; draw(); }, go: () => { UI.shut(); A.go(cur, 0); }, demo: () => { UI.shut(); A.go(cur, 1); }, x: () => A.back?.() });
  }; draw(); $('.bs.sel')?.scrollIntoView({ block: 'nearest' });
}
export function result(B, win, why, A) {
  const s = B.ch, demo = B.bot, t = Math.round(B.clk * 10) / 10, old = recs()[rk(s)], left = Math.max(1, Math.ceil((B.lost_ ?? (B.boss ? B.boss.hp / B.boss.max : 1)) * 100)), R = win ? reward(s, t, B.ok) : null; let nw = 0; if (win && !demo && (!old || t < old.t)) { recs()[rk(s)] = { t, ok: B.ok }; nw = 1; }
  if (win && !demo) { S.d.gold += R.gold; for (const [k, n] of R.item) S.d.item[k] = (S.d.item[k] || 0) + n; save(); }
  const i = win ? R.i : 3, pos = win && !demo, nx = i > 0 && win ? s.t[Math.min(i, 3) - 1] : 0, done = FIDS.filter(id => recs()[id + '-' + s.k]).length;
  const say = win ? (nx ? `あと${(t - nx + .1).toFixed(1)}秒ちぢめると、${TN[i - 1]}に届く。` : s.k < 3 ? `次は「${STAGES[s.k + 1].n}」が待っている。` : 'このボスに、もう上の縛りはない。') : left <= 25 ? `相手の体力は、あとわずかだった！` : '灯が残っているうちに、間合いを体でおぼえよう。';
  UI.open(win ? `${s.n}、達成！` : B.quit ? 'あきらめた' : '灯が消えた…', `<div class="chr"><div class="big">${win ? `<small>クリアタイム</small><strong>${t.toFixed(1)}<i>秒</i></strong>${i < 3 ? `<p class="mdl">${med(i)}</p>` : ''}${nw ? '<p class="nw2">自己最速！</p>' : ''}` : `<small>のこり体力</small><strong class="ls2">${left}<i>%</i></strong>`}</div><div class="pn"><h3>${BOSS[s.foe][0]}　${s.n}</h3><div class="two2"><p>ジャスト回避 <b>${B.ok}</b>回</p><p>最長の連続見切り <b>${B.best}</b></p></div>${win ? `<div class="rwd"><span>お金 <b>${R.gold}</b>円</span>${R.item.map(([k, n]) => `<span>${ic(k)}${IT[k]} <b>×${n}</b></span>`).join('')}</div>${pos ? `<p>${s.s}の達成 <b>${done}</b>/${FIDS.length}体</p>` : ''}` : ''}<p class="nx">${demo ? 'お手本の結果。記録と報酬は残らない。' : say}</p><div class="row"><button class="go" data-a="re" style="flex:2">${win ? 'もっと速く、もう一度' : 'すぐに、もう一度'}</button><button data-a="mn" style="flex:1">ボスと段階を選ぶ</button></div></div></div>`, { close: false });
  UI.rebind({ re: () => { UI.shut(); A.go(cur, demo ? 1 : 0); }, mn: () => { A.menu(); } });
}
