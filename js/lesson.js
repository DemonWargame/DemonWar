// 物語の節目に一度だけ出る説明: 職業と強化のかかり方、地獄での逆転
import { ROLE } from './data.js';
import { th } from './thumbs.js';
import { gl } from './icons.js';
const MK = '<svg class="mk" viewBox="0 0 24 16"><path d="M2 2h20L12 14z" fill="#ffcf30" stroke="#5a3a00" stroke-width="2"/></svg>';
const row = (r, id, n, t) => `<div class="lj" style="--c:${ROLE[r].c}">${th(id)}<div><b><i>${ROLE[r].s}</i>${n}</b><p>${t}</p></div></div>`;
// 強化を使った時の図。u=使う仲間、a=味方、e=ロックオンした相手
const pic = (u, a, e, good, w) => `<div class="lp"><span>${th(u)}<small>強化を使う</small></span><em>${gl('up', '#ffb050')}</em><span class="ok">${th(a)}<small>味方が強くなる</small></span><em>${gl('up', '#ffb050')}</em><span class="${good ? 'ok' : 'ng'}">${MK}${th(e)}<small>${w}</small></span></div>`;
export const JOB = () => ['4つの職業', `<div class="two"><div class="pn">${row('A', 1, 'アタッカー', '攻撃と足が速い。前に出て、どんどん攻める。')}${row('T', 2, 'タンク', '守りがかたい。「挑発」などで敵の注意を集め、仲間を守る。')}${row('S', 8, 'サポーター', '味方の攻撃や守りを上げる。回復も少しできる。')}${row('H', 3, 'ヒーラー', '味方の回復が得意。長い戦いに、ひとりいると心強い。')}</div><div class="pn"><h3>強化は、相手にもかかる</h3>${pic(8, 1, 'h2', 0, 'しるしの相手まで強くなる！')}<p>味方を強くする技を<b>自分で操作して</b>使うとき、<b>ロックオンしている相手</b>がいると、その相手まで強くなってしまう。</p><p>ロックオンは、敵をタップした時と「ボス」を押した時の、視点が追うしるし。<b>もう一度押して外してから</b>使おう。</p><p>自動で動く仲間が使ったときは、相手にはかからない。</p><div class="row"><button class="go" data-a="k" style="flex:1">わかった</button></div></div></div>`];
export const HELL = () => /*H*/['地獄では、あべこべ', `<div class="two"><div class="pn"><h3>強化をかけると、弱くなる</h3>${pic(8, 1, 68, 1, '相手は弱くなる！')}<p>地獄の相手には、効果が<b>逆に</b>はたらく。サポーターを自分で操作し、相手をロックオンしたまま「攻撃アップ」や「防御アップ」を使えば、相手は弱くなる。</p></div><div class="pn"><h3>弱らせようとすると、強くなる</h3><p>攻撃ダウンや防御ダウンをかけると、逆に強くなってしまう。やけどや出血は、相手を回復させる。</p><p>ダメージそのものは、いつもどおり通る。属性の攻撃を使うなら、追加の効果に気をつけよう。</p><p>逆になるのは相手だけ。味方への強化と回復は、いつもどおり効く。</p><div class="row"><button class="go" data-a="k" style="flex:1">わかった</button></div></div></div>`]/*E*/;
export const HELLP = /*H*/'<p>地獄の相手には、強化と弱体が逆にはたらく。</p>'/*E*/;
