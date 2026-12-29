// 章ごとの大きなマップと、探索マップの形。1枚の地図を、同じ章のクエストみんなで使う
// 書き方: @鍵|見た目|名前|設定   次の行から文字の地図(1文字=よこ6m、1行=たて22m)
//   =a 名前,b 名前 …… 場所の名前    -ab,bc …… 道(大文字まじりの AB は広い道)
//   +a16,b12 …… 広さ(メートル)  ^a2,b-1 …… 高さ   $a,b …… 宝箱を置く場所  &a …… 道の形を変えずに足す宝箱
//   ?話数 出発:目的1,目的2 …… クエストごとの出発点と、目的の場所(場面だけの段は数えない)
//   設定 sq=1 四角い部屋、rel=高さ1つぶんのメートル、w=道の太さ
const D = `
@0burnt|burnt|焼け落ちた森|rel=.8
..a....b.....c
.....d.....e...
.g......f......h
....i......j
=a 倒れた大木,b すすの広場,c 燃えのこりの丘,d けむる谷,e 焼けた小屋あと,f 灰の原,g 黒い切り株,h 森の出口,i 落ちた剣の場所,j 切りひらかれた空き地
-ab,ad,bd,be,ce,df,dg,ef,eh,gi,if,ij,fj,jh
+j16,f11,a8
^c2,b1,d-1,h1
$c,g,h
&b,i
?1 a:f,j,j
@1forest|forest|ざわめきの森|
...a.....b......c......d
......e......f......g
.h......i........j......k
.....l......m......n
..o......p......q......r
=a 森の入口,b こもれび坂,c 見はらし岩,d 風の抜け道,e わかれ道の道しるべ,f 大杉の根元,g カラスの止まり木,h 用心棒の池,i 光るかけらの原っぱ,j インクの落ちた小道,k 白い足あとの沢,l 軍曹の畑あと,m 森のまんなか広場,n 苔むした石橋,o 焼けぼっくいの丘,p 歌う木のほこら,q ひみつの寝床,r 夕焼けの切り株
-ab,ae,be,bf,cf,cg,dg,dk,eh,EI,fi,FJ,gj,jk,hl,il,im,jn,mn,lo,lp,MP,mq,nq,qr,kn,nr,op
+h13,m13,p12,f11,q11
^c2,d2,f1,g1,o2,k-1,h-1,n-1,r1
$c,d,h,o,r
?1 a:i,m,h
?3 o:l,g,j,k,q
?5 d:m,p,f,q
@1bamboo|bamboo|霧の竹やぶ|w=3.8
..a......b.......c
......d.....e........f
.g........h......i
.....j.......k.......l
..m......n.......o
=a 竹の門,b ささやき小道,c 霧の見える丘,d 三つまた,e こだまの井戸,f つり橋のたもと,g 竹の子畑,h 竹のうずの中心,i 消えた足あと,j ひそひそ坂,k 灯りの道,l 石仏のならぶ所,m すずめの宿,n 朽ちた鳥居,o コダマリの泣き場所
-ab,ad,bd,be,ce,cf,dg,dh,eh,ei,fi,gj,hj,hk,ik,il,jm,jn,kn,ko,lo,mn
+h12,o13,k10
^c2,b1,f2,g-1,m-1,l1
$c,g,l,m
&f
?2 a:e,h,o,k
@1swamp|swamp|どろどろ沼|rel=.7
...a......b......c
.......d......e.......f
.g........h.......i
......j.......k.......l
..m.......n......o
=a 沼の桟橋,b アシの原,c カエルの見はり台,d 丸太の渡し,e ハスの小島,f うそつきの道しるべ,g どろぶね,h 沼の中の島,i しずんだ祠,j 三足めの長ぐつ,k 機械の捨て場,l おたまじゃくしの池,m 根っこの迷路,n 大将の寝床,o 流れ木の浜
-ab,ad,bd,be,ce,cf,dh,de,ei,fi,fl,gd,gh,gj,HK,ik,kl,jm,jn,hj,kn,ko,lo,no,mn
+n16,h12,k11
^c2,a1,f1,m1
$c,g,l,m,o
?4 a:f,h,k,i
?6 c:h,k,n
@2shroom|shroom|きのこの寝床|
..a.....b.......c.....d
.....e......f......g
.h......i........j......k
.....l......m......n
.......o........p......q
=a 小さなかさの入口,b 青い光の段,c 胞子の丘,d かさの展望台,e 夢見の寝床,f 笑い茸の輪,g ひだの回廊,h 赤かさ広場,i 眠り草の原,j 機械のうまる所,k 白い部屋の夢,l 菌糸の橋,m 大きのこの根元,n しずく洞,o 踊り場,p 胞子ふぶきの窪地,q 光る水たまり
-ab,ae,be,bf,cf,cg,cd,dg,dk,eh,ei,fi,FJ,gj,jk,hl,il,IM,jm,jn,kn,lo,mo,mp,np,nq,pq
+m14,f12,p12,i11
^b1,c2,d3,p-2,q-2,o-1,g1
$d,h,k,o,q
?1 a:f,m,i,j,p
?2 h:i,m,p
@2village|village|人間の村|rel=.6;w=5
..a.....b......c......d
.....e.....f......g
.h......i......j......k
.....l......m.....n
..o......p......q......r
=a 村の西門,b 麦わら小屋,c 風車の丘,d 北の見はり台,e かじ屋の前,f 市場通り,g 井戸の広場,h ロウの店のあと,i 村の大広場,j 薬師の家,k 薬草の畑,l 子どもの遊び場,m 酒場の前,n 荷車だまり,o 羊の牧草地,p 麦畑のまんなか,q 水車の道,r 村の東門
-AB,ae,be,bf,cf,cg,cd,dg,EI,FI,fj,GJ,gk,dk,hi,he,hl,il,im,IJ,jm,jn,kn,lo,lp,mp,mq,nq,nr,kr,op,qr
+i14,f10,j11,p12
^c2,d2,k1,o-1
$c,h,k,o,r
?3 a:f,i,p,h,r
?5 r:j,k,i,n
@2bamboo|bamboo|夜の竹やぶ|w=3.8
...a.......b......c
.d......e......f......g
.....h......i......j
..k......l......m......n
......o......p......q
=a 村からの抜け道,b 風の鳴る竹,c 月見の岩,d 小さな祠,e 子どもの足あと,f まわり道の輪,g 切り通し,h 古い炭焼き小屋,i 竹のアーチ,j 忘れものの草むら,k 竹炭の山,l 夜の広場,m 群れのねぐら,n ひとりぼっちの石,o 小川の飛び石,p 笠やぶ,q 帰り道の灯り
-ab,ad,ae,bf,bc,cf,cg,dh,eh,ei,fi,fj,gj,gn,hk,HL,il,im,jm,jn,ko,lo,lp,mp,mq,nq,op
+l14,m12,i10
^b1,c2,g2,n1,k-1,o-1
$c,d,k,n
&g
?4 a:i,m,l,q
@2swamp|swamp|首なが沼|rel=.7
.a.......b........c
......d......e.......f
..g......h........i
......j......k.......l
.m........n.......o
=a 霧の渡し場,b 三つ首の道しるべ,c ひびわれ岬,d どろ温泉,e ぬま柳,f 鐘の聞こえる岸,g 沼の船着き場,h ぐるぐるの島,i 糸のたまり場,j 首かざりの木,k 封じの浅瀬,l しずかな入り江,m 苔の寝床,n 三本首の間,o 大沼の底
-ab,ad,bd,be,ce,cf,dg,dh,eh,ei,fi,il,gj,hj,HK,ik,jm,jn,kn,ko,lo,mn,no
+o16,h12,n12
^b1,c2,f1,m1
$a,c,g,l,m
?6 g:h,e,k,n,o
@3forest|forest|隠れ家のまわりの森|
.a......b.......c......d
.....e......f......g
..h......i.......j......k
......l......m......n
.o.......p.......q.......r
=a たいまつの列,b 西の柵,c 見はりやぐら,d 尾根の一本松,e 落とし穴の原,f 隠れ家の門,g どんぐり車の車庫,h 古い炭窯,i 裏庭,j 隠れ家の前庭,k 川べり,l わなの小道,m 森の広場,n 橋のたもと,o 岩の割れ目,p 木こり道,q 隊長の陣,r 伐採場
-ab,ae,be,BF,cf,cg,cd,dg,eh,ei,FI,FJ,gj,gk,dk,hl,il,im,jm,jn,kn,lo,lp,mp,MQ,nq,nr,kr,op,qr
+f12,j13,q14,m12
^c2,d2,b1,o-1,k-1,r1
$a,d,h,o,r
?1 g:f,m,q
@3mine|mine|欲ばり鉱山|w=3.8
..a......b......c.....d
......e......f.......g
.h.......i......j......k
.....l......m......n
..o......p......q......r
=a 坑道の入口,b トロッコ駅,c 上の切り羽,d 換気の縦穴,e 落盤の跡,f 選鉱場,g 金の筋,h 水のたまった穴,i 十字坑道,j 機械室,k 青い結晶の間,l 古い坑木,m 大空洞,n 鎖のたれる所,o 忘れられた切り羽,p 地下のとんかち部屋,q 怒りの錨の間,r 地の底の鐘
-AB,ae,be,bf,cf,cg,cd,dg,ei,eh,FI,fj,gj,gk,hl,il,IM,jm,jn,kn,lo,lp,mp,mq,nq,nr,op,qr,kr
+m14,q15,i10,j11
^a2,b2,c3,d3,e1,f1,g1,p-2,q-2,r-2,o-2,m-1
$d,h,k,o,r
?2 a:f,m,l,j,p,b
?3 b:i,k,q
@3snow|snow|こごえ山|rel=1.7
.......a........b
..c.......d.........e
.....f........g........h
.i.......j........k
.....l.......m........n
..o.......p.......q.......r
=a 雪山のいただき,b 氷の岬,c 風の尾根,d 雪だるまの行進,e つららの岩屋,f 岩だな,g ねむる山の胸,h オーロラ台,i 凍った滝,j 吹きだまりの原,k 約束の石碑,l 山小屋の跡,m 氷の池,n 雪崩の通り道,o ふもとの村はずれ,p 登り口,q けもの道,r 冬ごもりの穴
-ac,ad,ab,be,cf,df,DG,eg,eh,fi,fj,gj,gk,hk,hn,il,jl,JM,km,kn,lo,lp,mp,mq,nq,nr,op,PQ,qr
+g16,j13,m13,k11
^a5,b4,c4,d3,e4,f2,g2,h3,i1,j1,k2,n1,o-1,p-1,q-1,r-1
$b,e,i,o,r
?4 o:l,j,m,k
?5 r:m,k,j
?6 p:l,m,k,g
@4island|island|はなれ島|rel=.8;w=4.6
...a.......b........c
........d........e
..f.........g.........h
.......i........j
..k........l.........m
........n........o
=a 白砂の岬,b サンゴの浜,c 難破船の砂州,d ヤシの小島,e 風まちの入り江,f 貝がら村,g まんなか島の大ヤシ,h 灯台の岩場,i 潮だまり,j 海をわたる鯉の淵,k カニの砂浜,l 夕日の浜,m くらげの灯台,n 漁師の小屋跡,o はなれ小島
-ab,ad,bd,be,bc,ce,df,dg,eg,eh,ch,fi,GI,gj,hj,hm,fk,ik,il,jl,jm,kn,ln,lo,mo
+g14,j13,m13,l11
^d1,h2,m2,g1
$a,c,k,h,o
?1 f:d,g,l,j
?2 a:e,g,m
@4port|port|海鳴り港|rel=.5;w=5;sq=1
.a......b......c......d
......e......f......g
.h......i......j......k
......l......m......n
.o......p......q......r
=a 魚市場,b 船大工の作業場,c 第一埠頭,d 灯台のたもと,e 樽の置き場,f 荷あげ広場,g 起重機の下,h 裏通りの桟橋,i 倉庫街,j コンテナの迷路,k 密輸船の泊まり場,l 漁師の酒場前,m 港の中央広場,n 積み荷の山,o 古い波止場,p 船着き場,q 税関の前,r 沖の見える突堤
-AB,ae,be,BC,cf,cg,cd,ei,eh,fi,FJ,gj,gk,dk,hl,il,im,JM,jn,kn,lo,lp,mp,MQ,nq,nr,op,PQ,qr
+m14,f12,j11
^d1
$d,h,k,o,r
?3 a:i,m,f,j
@4grave|grave|忘れられた墓場|
..a......b.......c.....d
......e......f......g
.h.......i.......j.....k
.....l......m.......n
..o......p.......q......r
=a くずれた門,b 参道,c 将軍の塚,d ひとつ灯籠,e 運動会の広場,f 骨の小道,g 枯れ桜,h 兵隊の墓,i 三百人の墓原,j からの棺,k カラスの石段,l 子守歌の井戸,m 墓場のまんなか,n 鬼火の谷,o 無縁の塚,p 月の沼地,q がしゃどくろの寝床,r 地下への入口
-AB,ae,be,bf,cf,cg,cd,dg,eh,EI,fi,FJ,gj,gk,hl,il,im,jm,jn,kn,lo,lp,mp,MQ,nq,nr,op,qr
+q16,i13,m12,e11
^c2,d2,n-1,p-1,r-1,o1
$d,h,k,o,r
?4 a:e,m,d
?5 r:j,i,m
?6 b:i,m,q
@5village|village|女神の国の村|rel=.6;w=5
...a......b.......c
.d......e.....f.......g
.....h......i......j
.k......l......m......n
.....o......p......q
=a 街道の口,b 祈りの鐘楼,c 粉ひき小屋,d りんご園,e 染物通り,f 村のまんなか,g 風車の見える丘,h パン屋の前,i お祈り広場,j 水くみ場,k 干し草の山,l 仮面の市,m 粉袋の倉庫,n 川むこうの畑,o 村人の長屋,p 祭りの広場,q 検問所
-ad,ae,AB,be,bf,cf,cg,cj,dh,eh,EI,FI,fj,gj,gn,hk,hl,il,im,jm,jn,ko,lo,lp,MP,mq,nq,op,PQ
+f12,i12,p14,c13
^g2,c1,d1,k-1
$d,g,k,n,o
?1 a:i,l,p
?2 q:m,i,c
@5castle|castle|城下町と城|rel=1.3;w=5.2;sq=1
.......a.......b......
.c.......d..........e
.....f.......g......h
.i.......j........k
.....l.......m......n
.o......p........q.....r
=a 天守の前庭,b 物見の塔,c 西の櫓,d 本丸の広場,e 武器庫,f 二の丸,g 大手門,h 馬場,i 堀ばたの小道,j 城下の大通り,k 石橋,l ねこの裏路地,m 祭りの辻,n 橋のたもと,o 下町の長屋,p 屋台の通り,q 町の広場,r 旅人の門
-AD,ab,be,cd,cf,DG,de,eh,fg,fi,gh,GJ,gk,hk,ij,il,JM,jl,kn,km,lo,lp,mp,MQ,nq,nr,op,PQ,qr
+d16,j12,k13,q12,m12,g11
^a4,b4,c3,d3,e3,f2,g2,h2,i1,j1,k1,o-1,q0
$b,c,h,i,o
?3 r:q,m,l,k
?4 o:p,m,d
?5 q:k,j,g,a
?6 p:j,g,d
@6desert|desert|砂の迷い道|w=5
...a........b.........c
.d.......e.......f
......g........h........i
.j........k.........l
......m........n.......o
..p........q........r
=a 風紋の丘,b 石柱の道,c 折れたオベリスク,d らくだの水場,e 落とし物の谷,f 砂の滝,g 赤い岩の門,h うまった神殿,i 蜃気楼の岸,j サボテンの原,k オアシス,l 幻の町の広場,m 骨の砂丘,n 流砂のふち,o 幻の町の裏通り,p 隊商の野営地,q 星見の岩,r 地下の都の入口
-ab,ad,ae,be,bf,bc,cf,ci,dg,eg,EH,fh,fi,gj,gk,HK,hl,il,jm,km,kn,ln,LO,io,mp,mq,nq,nr,or,pq,qr
+h13,k12,l14,n11
^a2,c2,f1,k-1,n-1,p1
$a,c,j,p,r
?1 p:m,k,e,h
?2 d:g,h,l
@6factory|factory|兵器工場|rel=.5;w=5.2;sq=1
.a.....b......c......d
.....e.....f......g
.h......i......j.....k
.....l.....m......n
.o......p......q......r
=a 搬入口,b ベルト通り,c 溶鉱炉の前,d 煙突の根元,e 部品倉庫,f 組立ラインの交差点,g 冷却塔,h 廃材置き場,i 中央工場,j 検査室,k 女神の工房,l 燃料タンク群,m 大砲の広場,n 封印の歯車,o 鉄くずの山,p 列車の荷おろし場,q 全自動工場の心臓,r 排水口
-AB,ae,be,BC,cf,cg,cd,dg,dk,eh,EI,fi,FJ,gj,gk,hl,il,IM,jm,jn,kn,lo,lp,mp,MQ,nq,nr,kr,op,qr
+q16,m13,i12,k13,f10
^d1,o-1
$d,h,o,r,g
?3 a:e,i,f,m
?4 p:i,j,k
?5 h:m,q
?6 c:f,i,n,q
@7city|city|大都会|w=6;sq=1;rel=.6
.a.....b......c......d
.....e.....f......g
.h.....i......j......k
.....l.....m......n
.o.....p......q......r
=a 西の高速出口,b ネオン通り,c 時計台の広場,d 屋上庭園の下,e 路地裏の屋台,f 眠らない交差点,g 恩返し工場の裏口,h 地下水道の入口,i 中央広場,j 恩返し工場,k 高架下,l 古い劇場前,m 地下鉄の出入口,n 駐車場,o 配水塔,p 会議のマンホール,q 都庁前,r 東の橋
-AB,ae,be,BC,cf,cg,CD,dg,dk,eh,EI,FI,FJ,gj,gk,hl,il,IM,JM,jn,kn,lo,lp,mp,MQ,nq,nr,kr,op,PQ,QR
+i14,j12,f11,p13,m11
^d1,h-1,p-1,o-1
$d,h,k,o,n
?1 a:b,i,f
?2 r:j,i,c
?3 e:l,i,p
@7palace|palace|王宮|rel=1.2;w=4.6;sq=1
.........a
...b...........c
.....d.....e......f
.g......h.......i
.....j......k......l
.m......n.......o
=a 玉座の間,b 王の書斎,c 王家の宝物庫,d 肖像画の回廊,e 謁見の広間,f 近衛の詰め所,g 音楽室,h 大舞踏室,i 鏡の間,j 晩餐の間,k 大階段,l 衣装部屋,m 厨房,n 玄関ホール,o 温室
-AE,ab,ac,bd,de,ef,cf,dg,dh,EH,ei,fi,gj,hj,HK,ik,il,jm,jn,KN,ko,lo,mn,no
+a16,h13,e12,n11,k11
^a3,b2,c2,d1,e1,f1,k-1,n-2,m-2,o-2,j-1,l-1
$b,c,g,l,m
?4 n:k,h,i,j
?5 m:h,e,d
?6 o:h,a
@8city|city|鐘の鳴る都|w=6;sq=1;rel=.6
..a.....b.......c......d
......e......f......g
.h......i........j.....k
......l......m......n
..o......p.......q......r
=a 北門,b 鐘楼通り,c 大聖堂の前,d 尖塔の広場,e 祈りの辻,f 糸の交差点,g 鐘つき堂,h 閉ざされた市場,i 人形の広場,j 女神像の前,k 抜け道の門,l 止まった噴水,m 都の中央広場,n 隠れ場所の路地,o 西の住宅街,p 鐘の部品工場,q 近衛の関所,r 川べりの遊歩道
-AB,ae,be,BC,cf,cg,CD,dg,dk,eh,EI,fi,FJ,gj,gk,hl,il,im,JM,jn,kn,lo,lp,mp,MQ,nq,nr,kr,op,PQ,qr
+m14,i12,j12,q12,g10
^c1,d1,o-1
$d,h,n,o,r
?1 a:i,m,g
?6 o:m,k,q
@8chapel|chapel|大聖堂|rel=1.1;w=4.8;sq=1
..........a
....b...........c
.d......e......f.....g
.....h......i......j
.k......l......m.....n
......o.....p......q
=a 大鐘の間,b 鐘楼へのらせん階段,c 聖歌隊の席,d 告白の小部屋,e 祭壇の前,f 身廊の交差,g ろうそくの回廊,h 祈りの間,i 大礼拝堂,j 聖人の墓所,k 写字室,l 洗礼の泉,m 司教の書庫,n 薬草の中庭,o 巡礼者の控え室,p 正面の大扉,q 納骨堂
-ab,ac,be,AE,cf,cg,de,dh,EI,ef,fi,fg,fj,gj,hk,hl,il,IM,jm,jn,ko,lo,LP,mp,mq,nq,op,pq
+a16,i13,e12,l10,m11
^a3,b2,c2,e1,f1,d1,g1,q-2,p-1,o-1,k-1,n-1
$b,d,g,k,q
?2 p:l,m,i,e
?3 o:i,j,m
?4 q:m,i,l,e
?5 p:i,a
@9hell|hell|地獄の大釜|w=4.2
.a.......b.......c.....d
.....e.......f......g
.h.......i.......j......k
......l......m......n
.o........p.......q.....r
=a 三途の渡し,b 順番まちの列,c 針の山,d 赤い見はり台,e 賽の河原,f 大釜のふち,g ため息の谷,h 骨の浜,i 大釜の前,j 鬼の休み場,k 溶岩の滝,l 札の道,m 裁きの広場,n うそつきの舌抜き場,o 灰のふきだまり,p 印の祭壇,q 裁判長の間,r 地獄の裏門
-ab,ae,be,bf,cf,cg,cd,dg,eh,ei,fi,FJ,gj,gk,dk,hl,il,IM,jm,jn,kn,lo,lp,mp,MQ,nq,nr,op,qr
+q16,i13,m12,j11
^c2,d2,k1,a-1,o-1
$d,h,k,o,r
?1 a:b,i,j,m
?3 l:m,p,q
@9blood|blood|血の池|w=4.2
..a.......b........c
......d........e.......f
.g........h........i
.....j.......k.......l
..m.......n.......o
=a 赤い岸,b ヒガンバナの原,c しずむ鳥居,d 渡し石,e 花びらの浅瀬,f 針の松,g 血の滝つぼ,h 池の中の島,i 魂の集まる所,j さかさ柳,k 骨の橋,l 見えない岸,m まよい子の石積み,n 出口の坂,o 三つ首の門
-ab,ad,bd,be,bc,ce,cf,dg,dh,eh,ei,fi,fl,gj,hj,HK,ik,il,jm,jn,kn,KO,lo,mn,no
+o16,h13,i12
^c2,f1,m1,g-1
$c,f,g,l,m
?2 a:h,i,k,o
@9heaven|heaven|天国の庭|w=4.6
...a.......b........c
........d.......e........f
.g..........h........i
......j........k.........l
..m.......n.........o
........p........q
=a 雲の船着き場,b さくらの並木,c 白い観覧席,d 止まった噴水,e ひかりの芝生,f 夜のない丘,g 忘れものの雲,h 天の大花壇,i 番人の塔,j 石柱の輪,k 白夜の広場,l はなれ雲,m 眠る天使たち,n 祈りの泉,o 開かずの門の前庭,p 雲の切れ目,q 千年の門
-ab,ad,bd,be,bc,ce,cf,dg,DH,eh,ei,fi,fl,gj,hj,HK,ik,kl,il,jm,jn,kn,ko,lo,mp,np,nq,oq
+q16,h14,k13,i12
^c2,f2,i1,m-1,p-1,l1
$c,g,l,m,p
?4 a:d,h,k
?5 n:k,h,i
?6 m:h,k,q
@10corridor|corridor|天界の回廊|rel=1.2;w=4.6;sq=1
...........a
.....b...........c
.d.......e....f.......g
.....h............i
.j.......k....l.......m
.....n............o
...........p
=a 創造の間の扉,b 左の羽の間,c 右の羽の間,d 左の露台,e 左の内陣,f 右の内陣,g 右の露台,h 左の回廊,i 右の回廊,j 糸車の小部屋,k 左の鏡の間,l 右の鏡の間,m 砂時計の小部屋,n 左の階段広間,o 右の階段広間,p 天の玄関
-ab,ac,bd,be,cf,cg,ef,AE,af,dh,eh,fi,gi,hj,hk,il,im,kl,jn,kn,lo,mo,NP,OP
+a16,h13,i13,p11,k11,l11
^a4,b3,c3,d2,e2,f2,g2,h1,i1,n-1,o-1,p-2
$d,g,j,m
&c
?1 p:n,h,e
?2 p:o,i,f
?3 k:l,f,a
`;
// 探索マップ。鍵は x と、探索の番号。出発点は場所 a、主の居場所は設定の boss
// 11章から20章
const E = `
@11forest|forest|虫食いの森|
..a......b......c.....d
.....e......f.......g
.h......i.......j.....k
.....l......m.......n
..o......p......q.....r
=a 床のある空き地,b 穴あきの葉っぱ道,c 読めない立て札,d 欠けた見はり岩,e 文字くずの草むら,f 半分だけの大杉,g 糸くずの谷,h 消えかけの小川,i 虫食いの広場,j こぼれた句読点,k 点線の橋,l 没の切り株,m 出番待ちの原,n やぶれ目の前,o しおりの丘,p 下書きの林,q 紙のさけ目,r 村へつづく道
-ab,ae,be,bf,cf,cg,cd,dk,gk,eh,EI,fi,fj,gj,jn,kn,hl,il,IM,jm,mn,lo,lp,mp,MQ,nq,nr,op,qr
+i13,m13,q12,f11
^c1,d2,h-1,o2,k1
$d,h,k,o,r
?1 a:e,i
?2 b:f,m,j
?3 r:m,l
?4 a:i,p,q
@11village|village|虫食いの村|rel=.6;w=5
..a......b.......c
.....d......e.......f
.g......h.......i
.....j......k.......l
..m......n.......o
=a かじられた門,b 半分の風車,c からっぽの米ぐら,d 看板のない店,e 穴だらけの市場,f 屋根だけの家,g 干しイモの棚,h 名前のない広場,i 王さまの食堂,j おかわり通り,k 食べかけの石橋,l 骨だけの畑,m 村のはずれ,n 大皿の広場,o 裏山の口
-AD,ab,bd,BE,ce,cf,dg,DH,eh,ei,fi,gj,hj,HK,ik,il,jm,jn,KN,ko,lo,mn
+h14,e11,n17,k11
^c1,m-1,o1
$c,f,g,m,o
?5 a:h,k,i
?6 a:n
@12port|port|名無しの港|rel=.5;w=5;sq=1
..a......b......c......d
.....e......f......g
.h......i......j......k
.....l......m......n
..o......p......q......r
=a 名札の落ちた桟橋,b 魚のいない市場,c 三番目の埠頭,d 名をよぶ灯台,e 縄だけの作業場,f 迷子の荷あげ場,g 首のない銅像,h 裏の小舟だまり,i 看板をけずる通り,j 七つのふしぎ倉庫,k 名札のない船,l だれかの酒場,m 名をなくした広場,n ふだだらけの壁,o 海へおちる階段,p 古い税関,q 権兵衛の船着き場,r 沖の一本ぐい
-AB,ae,be,bf,cf,cg,cd,dk,gk,eh,EI,fi,FJ,gj,jn,kn,hl,il,IM,jm,mn,lo,lp,mp,MQ,nq,nr,op,qr
+m14,q17,f12,j11,i10
^d1
$d,h,n,o,r
?1 a:f,i,m
?2 b:j,l
?3 e:g,k,m
?4 p:c,j
?6 a:q
@12city|city|名前どろぼうの都|rel=.4;w=5.6;sq=1
.a......b.......c
.....d......e......f
.g......h.......i
.....j......k......l
.m......n.......o
=a 駅の北口,b 消えた看板通り,c 名刺の落ちる坂,d 番号だけのアパート,e ゴリゾウの交差点,f 屋上のある路地,g 表札うらの小道,h 無記名広場,i 署名の壁,j 落としもの係,k だれかの十字路,l 古い電話ボックス,m 車だまり,n 宛名のないポスト,o 地下鉄の口
-AB,ad,bd,BE,ce,cf,dg,DH,eh,ei,fi,fl,il,gj,hj,HK,ik,jm,jn,kn,ko,lo,mn
+h14,e12,k12
$c,f,g,m,o
?5 a:e,h,k
@13port|port|黒い波の港|rel=.5;w=5;sq=1
...a......b......c
......d.......e......f
.g.......h.......i
......j.......k......l
...m......n......o
=a 逃げおくれた桟橋,b 黒い足あとの市場,c しみのついた灯台,d つぼ屋の前,e 黒潮の荷あげ場,f ぬれた倉庫裏,g 雨どいの路地,h 墨だまり広場,i 女主人の屋敷前,j すずりの石段,k つぼの並ぶ通り,l 波よけの壁,m 漁師の寝床,n 黒い波のくる所,o 墨の海への船
-AD,ab,bd,BE,ce,cf,dg,DH,eh,ei,fi,fl,il,gj,hj,HK,ik,jm,jn,KN,ko,lo,mn
+h14,k12,e11,n12
^c1
$c,f,g,m,l
?1 a:e,h,n
?2 o:k,h
@13inksea|inksea|墨の海|rel=.6;w=4.8;sq=1
.a.......b........c
......d.......e.......f
..g.......h.......i......j
......k.......l.......m
.n.......o........p.......q
......r.......s.......t
=a トナーの里の門,b にじみの浜,c 白くのこった岬,d カートリッジの船着き場,e うすずみの浅瀬,f 筆のマスト,g インクだまりの庭,h トナーの里,i 写し身の鏡の海,j エイのねぐら,k 青インクの桟橋,l こぼれたびんの前,m 赤インクの桟橋,n 飛びちった点々,o うずまく墨の淵,p 判じ絵の岩,q 紙のはしの滝,r 吸い取り紙の浜,s 墨の将の甲板,t 乾いた水路
-ab,ad,bd,be,ce,cf,ei,fi,fj,ij,dg,DH,eh,gk,hk,HL,il,im,jm,jq,mq,kn,ko,lo,lp,mp,no,nr,or,OS,ps,pt,qt,st
+h14,l13,i12,o12,s17
^c1,j1,q1
$c,g,j,n,t
?3 a:h,k,l
?4 b:i,p
?5 r:o,l,m
?6 a:s
@14desert|desert|書きのこされた砂漠|rel=1;w=5
.a.......b........c
......d.......e........f
..g.......h........i
......j.......k........l
.m.......n........o
=a 砂にうもれた題字,b 鹿の足あと,c 風のよむ丘,d さばくの木かげ,e 角のかたちの岩,f ひからびた泉,g 忘れられた井戸,h むかし話の広場,i 語り部の天幕,j 砂の頁,k 石の本だな,l しおりの石柱,m 骨の谷,n 旅人のたき火,o 青い時代への門
-ab,ad,bd,be,ce,cf,dg,DH,eh,ei,fi,fl,il,gj,hj,HK,ik,jm,jn,kn,ko,lo,mn
+h14,k12,e11
^c2,f1,g-1,m-1,o1
$c,f,g,m,l
?1 a:h,k
@14desert_old|desert_old|青が濃かったころの砂漠|rel=1;w=5
...a.......b........c
.......d........e.......f
.g.........h.........i
.......j........k.......l
...m.......n........o
=a 青い空の砂丘,b できたての石柱,c 朝いちばんの丘,d 花のさく砂地,e 水のあるオアシス,f 若いヤシの林,g まだ浅い谷,h 色のこい広場,i 鹿の水のみ場,j 絵の具のこぼれた道,k 建てかけの神殿,l 名づけ前の岩,m 影のながい丘,n 太陽の石だたみ,o 空へのぼる階段
-ab,ad,bd,be,ce,cf,dg,dh,EH,ei,fi,fl,il,gj,hj,HK,ik,jm,jn,KN,ko,lo,mn
+h14,e13,k12,n12
^c2,m1,g-1,o2
$c,f,g,m,l
?2 a:e,h,n
@14oldsky|oldsky|女神が来た日の空|w=4.8
...a.......b.......c
.......d.......e........f
.g.........h........i
......j........k........l
..m........n.......o
.......p.......q........r
=a 雲のうまれる所,b 夕焼けの並木,c 女神のおりた段,d 金の葉の庭,e はじめの鐘,f 空の見はり台,g ちぎれ雲,h 迎えの広場,i できたての鳥居,j 風の通り道,k 光のたまり場,l 雲のさんばし,m 羽のおちた庭,n 巻きもどる石段,o 時計の花だん,p とまった噴水,q 獅子の円座,r 空のはし
-ab,ad,bd,be,ce,cf,dg,DH,eh,ei,fi,fl,il,gj,hj,HK,ik,jm,jn,kn,ko,lo,lr,mp,np,NQ,oq,or,pq
+h14,k12,q17,n11,e11
^c2,f2,g1,m-1,p-1,r1
$f,g,l,m,r
?3 a:e,h,k
?6 b:q
@14oldforest|oldforest|あの日の森|
.a........b.......c
......d........e.......f
..g.......h........i.......j
......k........l.......m
.n........o........p.......q
=a 夕ぐれの入口,b まだ若い大杉,c 遠くの見える岩,d 金色のこみち,e 帰り道の灯り,f 切られる前の木,g ホタルの沢,h あの日の広場,i 剣の素振り場,j 小さな神社,k 焚き火のあと,l 落ち葉の円,m 道のわかれ目,n 秘密の木の穴,o ふり返りの橋,p 名のない剣士の庭,q 夜になる所
-ab,ad,bd,be,ce,cf,dg,DH,eh,ei,fi,fj,ij,gk,hk,HL,il,im,jm,jq,mq,kn,ko,lo,LP,mp,no,op
+h14,l12,p17,i11
^c2,f1,j2,g-1,n1
$c,g,j,n,q
?4 a:e,h
?5 k:i,l,p
@15burnt|burnt|硯の焼け野|rel=.9
...a.......b.......c
.......d........e.......f
.g........h.........i.......j
......k........l........m
..n.......o........p.......q
=a 小さな焼けあと,b くしゃみの跡,c すすの丘,d 灰をはく道,e いちばん小さい芽,f 燃えのこりの門,g 黒い雨の池,h 九つ目の広場,i 緑のもどる斜面,j 見おろしの崖,k 折れたほうき,l 火種の円,m 炭の柱,n 煙の寝床,o すずり石の道,p 竜の硯,q 墨のたれる谷
-ab,ad,bd,be,ce,cf,dg,DH,eh,EI,fi,fj,ij,gk,hk,HL,il,im,jm,jq,mq,kn,ko,lo,LP,mp,no,op
+h14,l13,p18,e11
^c2,f1,j2,g-1,n-1,q-1
$c,g,j,n,q
?1 a:e,h
?5 k:h,l
?6 a:p
@15ninewoods|ninewoods|焼けた九つの森|rel=.9
..a......b........c.......d
......e.......f.......g
.h........i........j......k
......l.......m.......n
..o.......p.......q.......r
......s.......t.......u
=a 一つ目の森の入口,b 一つ目の森,c 二つ目の森の口,d 芽ぶきの丘,e 灰の橋,f 二つ目の森,g 炭やきの跡,h すすの沢,i 三つ目の森,j 六つの切り株,k 焼けた神木,l 四つ目の森,m 五つ目の森,n 水のみ場,o 灯ろうの森かげ,p 六つ目の森,q 七つ目の森,r 黒いとげの谷,s 若葉のかくれ場,t 八つ目の森,u 九つ目へつづく道
-AB,ae,be,bf,cf,cg,cd,dg,dk,gk,eh,ei,FI,fj,gj,hl,IL,im,jm,jn,kn,LM,mn,lo,lp,MP,mq,nq,nr,kr,op,PQ,os,ps,pt,QT,qu,ru,st,tu
+b12,f13,i13,l12,m12,p13,q13,t16
^d2,k2,h-1,r-1,s-1,o1
$d,h,k,r,s
?2 a:b,f,i
?3 i:l,p,q
?4 q:t
@16home_ura|home_ura|書きかえられた隠れ家のまわり|
..a.......b......c.......d
......e.......f.......g
.h........i........j......k
......l.......m.......n
..o.......p.......q.......r
=a 赤い葉の寝床,b 逆さの柵,c 目玉のやぐら,d 赤い一本松,e うその落とし穴,f 書きかえられた門,g ちがう名の車庫,h さびた炭窯,i よその裏庭,j 知らない前庭,k 赤い川べり,l うら道,m 四将の広場,n 折れた橋,o しずかな岩かげ,p 床のない床,q 筆頭将軍の陣,r ほんとの隠れ家の跡
-ab,ae,be,BF,cf,cg,cd,dg,dk,gk,eh,ei,FI,FJ,gj,hl,il,IM,jm,jn,kn,lo,lp,mp,MQ,nq,nr,kr,op,qr
+f12,j12,m14,q17,p11
^c2,d2,b1,h-1,o-1,k-1,r1
$d,h,k,o,r
?1 a:f,j
?5 e:p,m
?6 b:q
@16city_ura|city_ura|書きかえられた都|rel=.4;w=5.6;sq=1
..a.......b.......c
......d.......e.......f
.g........h.......i
......j.......k.......l
..m.......n.......o
=a 赤い信号,b さかさ文字の通り,c 目のある看板,d ひとりぼっちの歩道橋,e うら駅前,f しずまった屋台,g 閉まった商店街,h 花びらの交差点,i 知らない顔の広場,j もどれない路地,k 傘だけの行列,l 赤い公園,m ゆめの車庫,n 書きかえ屋の前,o 都の出口
-AB,ad,bd,BE,ce,cf,dg,DH,eh,ei,fi,fl,il,gj,hj,HK,ik,jm,jn,KN,ko,lo,mn
+h14,e12,n12,k11
$c,f,g,m,l
?2 a:h,n
@16snow|snow|こたつの雪原|rel=1.6
.......a.......b
..c........d........e
......f........g........h
..i........j........k
......l........m........n
..o........p........q
=a 白いいただき,b こおった一番星,c しもの尾根,d 雪うさぎの道,e つららの門,f 湯気の岩だな,g ふぶきの切れ間,h 遠ぼえの崖,i みかんの落ちた坂,j こたつの原,k 足あとの消える所,l ひえた鍋の跡,m おぼえている広場,n 氷のくぼみ,o ふもとの納屋,p 冬の登り口,q ねむる林
-ac,ad,ab,be,bd,cf,df,DG,eg,eh,fi,fj,GJ,gk,hk,hn,kn,il,jl,JM,km,lo,lp,mp,mq,nq,op
+j14,m13,g12
^a4,b4,c3,d3,e3,f2,g2,h3,i1,j1,k1,n1,o-1,p-1,q-1
$b,h,i,n,o
?3 p:j,m
@17hideout|hideout|隠れ家のまわり|
..a.......b.......c
......d.......e.......f
.g........h.......i.......j
......k.......l.......m
..n.......o.......p
=a 花のさく柵,b 洗濯物の丘,c 新しいやぐら,d 畑のあぜ道,e みんなの広場,f どんぐり倉庫,g 魚のとれる小川,h 隠れ家の前庭,i 床係の作業場,j 昼寝の木かげ,k まき割り場,l 灯ろうの円,m 裏の竹やぶ,n 釣り場,o 森の抜け道,p 白い紙の落ちる所
-ab,ad,bd,BE,ce,cf,dg,DH,EH,ei,fi,fj,ij,gk,hk,HL,il,im,jm,kn,ko,lo,LP,mp,no,op
+h14,e12,l13,p11
^b1,c2,g-1,n-1,j1
$c,g,j,m,n
?1 h:l,p
@17whiteroom|whiteroom|白い部屋|rel=1;w=5;sq=1
..a......b......c......d
.....e......f......g
.h......i......j......k
.....l......m......n
..o......p......q......r
=a 白いとびら,b まっさらな廊下,c 消しゴムの間,d 天井のない部屋,e 折り目の部屋,f 余白の広間,g 線だけのいす,h 角のない角,i 白い机の間,j 紙のしずく,k 開かない窓,l ひとりごとの廊下,m 千年の部屋,n 白い本だな,o なにもない部屋,p 影だけの間,q 重ねた紙の間,r しろい行き止まり
-AB,ae,be,bf,cf,cg,cd,dg,dk,gk,eh,ei,FI,fj,gj,hl,il,IM,jm,jn,kn,lo,lp,MP,mq,nq,nr,kr,op,qr
+f13,m14,i11,q11
^d1,h1,o-1,r1
$d,h,k,o,r
?2 a:f,j
?5 p:m,i
@17paperfield|paperfield|紙の原|rel=1;w=4.8
.a.......b.......c
......d.......e.......f
..g.......h.......i.......j
......k.......l.......m
.n........o.......p.......q
......r.......s.......t
=a ひとつ折りの門,b 折り鶴の丘,c 紙ひこうきの崖,d 白い桜の道,e しわの谷,f のりしろの岸,g やぶれた凧,h まっしろ広場,i 紙吹雪の原,j 風車の山,k 千代紙の庭,l 折り目の交わる所,m はさみの岩,n 障子の迷い道,o 紙ふうせんの泉,p だまし舟の港,q くしゃくしゃの谷,r 手紙の落ちる庭,s 百折りの祭壇,t とじ糸の橋
-ab,ad,bd,be,ce,cf,ei,fi,fj,ij,dg,DH,eh,gk,hk,HL,il,im,jm,jq,mq,kn,ko,lo,LP,mp,no,nr,or,os,PS,pt,qt,st
+h14,i13,l12,s18,p11
^b1,c2,j2,g1,q-1,r-1
$c,g,j,n,t
?3 a:h,l
?4 k:i,l,p
?6 a:s
@18heaven|heaven|空のうらがわ|w=4.8
...a.......b.......c
.......d.......e.......f
.g.........h.......i
.......j.......k.......l
...m.......n.......o
=a うら返しの雲,b 下むきの桜,c 星の縫い目,d 逆さの池,e 雲のすきま,f 空の裏地,g しまわれた虹,h うらがわの広場,i ほつれた光,j 足音のしない道,k 空の継ぎ目,l つり下がる庭,m 月の置き場,n 蔵への石段,o さかさ鳥居
-ab,ad,bd,be,ce,cf,dg,DH,eh,ei,fi,fl,il,gj,hj,HK,ik,jm,jn,KN,ko,lo,mn
+h14,k12,e11,n11
^c2,f1,g1,m-1,n-1
$c,f,g,m,l
?1 a:e,h,k
@18archive|archive|巻物の蔵|rel=1.2;w=5;sq=1
..a......b......c......d
.....e......f......g
.h......i......j......k
.....l......m......n
..o......p......q......r
.....s......t......u
=a 蔵の大とびら,b 貸出のならび,c 高い本だな,d てっぺんの書庫,e 索引の間,f 受付の広間,g はしごの部屋,h ほこりの小部屋,i 返却台の前,j 読みかけの間,k 封じられた棚,l よまれぬ棚,m 巻物の大広間,n 虫干しの廊下,o 迷子の巻の間,p ろうそくの辻,q 期限切れの棚,r 地下への梯子,s 古い紙の寝床,t 蔵番の間,u うら口の荷だな
-AB,ae,be,bf,cf,cg,cd,dg,dk,gk,EI,eh,FI,fj,gj,hl,il,IM,jm,jn,kn,lo,lp,MP,mq,nq,nr,kr,op,os,ps,PT,qt,qu,ru,st,tu
+f13,m14,t17,i11,p11,q11
^c1,d2,k1,o-1,s-1,r-1,t-1,u-1
$d,h,k,o,u
?2 a:m
?3 b:f,j
?4 e:l,m
?5 g:i,m,q
?6 a:t
@19rolling|rolling|巻かれていく世界|rel=.7;w=5
.a.......b.......c......d
......e.......f......g
..h.......i.......j......k
......l.......m......n
.o.......p.......q......r
......s.......t......u
=a 巻かれはじめの野,b 波うつ道,c めくれた丘,d 空の巻きぐち,e 傾いた村の門,f つっかえ棒の広場,g 折れた柱の列,h 落ちてきた看板,i 転がる樽の坂,j 巻き軸の見える所,k 端っこの見はり台,l 八本杭の野,m 世界のまんなか,n のびた影の畑,o まるまった川,p くまの足あと,q つづくまの原,r ちぎれた地図,s しわだらけの小道,t 文房軍の本陣,u はしのはし
-AB,ae,be,bf,cf,cg,cd,dg,dk,gk,eh,EI,FI,fj,gj,hl,il,IM,jm,jn,kn,lo,lp,mp,MQ,nq,nr,kr,op,os,ps,pt,QT,qu,ru,st,tu
+f13,i12,m14,l12,q13,t18
^c2,d2,k1,h1,o-1,s-1,u1
$d,h,k,o,u
?1 a:f,i,m
?2 c:j,f
?3 b:l,m
?5 r:q,m
?6 a:t
@19archive|archive|あとがきの蔵|rel=1.2;w=5;sq=1
.a......b.......c
.....d......e.......f
.g......h.......i
.....j......k.......l
.m......n.......o
=a ゆれる大とびら,b かたむいた棚,c 最終巻の棚,d 落ちた巻物の道,e あとがきの間,f 作者の机,g 予備の紙の部屋,h くずれた大広間,i おくづけの壁,j ろうの垂れた廊下,k 余白の書庫,l しめきりの部屋,m ほこりの寝床,n 目次の間,o 次の巻への扉
-AD,ab,bd,BE,ce,cf,dg,DH,EH,ei,fi,fl,il,gj,hj,HK,ik,jm,jn,kn,ko,lo,mn
+e13,h14,k11
^c1,f1,g-1,m-1
$c,f,g,m,l
?4 a:e,h
@20lastpage|lastpage|最後のページ|rel=1;w=5.2
...a.......b.......c
.......d.......e........f
.g.........h........i.......j
......k........l........m
..n........o........p.......q
......r........s........t
=a さいごの一行目,b 読点のふみ石,c 終わりの見える崖,d めくる指のあと,e 句点の広場,f 白紙のはし,g 消された題名,h 最後の広場,i 六千九百の鐘,j しおりの塔,k まだ書ける余白,l 読み手の席,m 選択肢の分かれ道,n やぶれたページ,o もういちどの輪,p つづきたい原,q 影のページ,r すてられた結末,s おしまいの手前,t 奥付の石碑
-ab,ad,bd,be,ce,cf,EI,fi,fj,ij,dg,DH,EH,gk,hk,HL,il,im,jm,jq,mq,kn,ko,lo,LP,mp,no,nr,or,OS,ps,pt,qt,st
+h14,e12,i13,l13,p13,o12,s12
^c2,j2,f1,g1,n-1,r-1,q-1
$c,g,j,n,t
?1 a:e,h,l
?2 d:i,h
?3 b:l,o
?4 k:m,p,o
?5 n:p,s
`;
const X = `
@x0|forest|ホタルビの森|boss=n
...a......b.......c
.d......e.....f.......g
.....h.....i......j
.k......l......m......n
.....o......p......q
=a 森の入口,b ホタルの小川,c 古い見はり小屋,d どんぐり坂,e 光る切り株,f 木の葉の広場,g 高台の一本杉,h しげみの迷路,i 森のへそ,j 夜だけ咲く花畑,k シダの谷,l 丸太橋,m こけの原,n 主の大樹,o ねずみの抜け穴,p 清水の池,q 倒木のアーチ
-ab,ad,ae,be,bf,cf,cg,dh,EI,eh,fi,fj,gj,gn,hk,hl,il,IM,jm,mn,ko,lo,lp,mp,mq,nq
+a11,i14,n15,f12
^g2,c1,k-1,p-1
$c,d,g,k,n,p,q
@x1|bamboo|ササメキ竹林|boss=q;w=4.4
..a.......b.......c
......d......e........f
.g........h.......i
.....j.......k.......l
.m.......n.......o......q
=a 竹林の門,b 三日月の小道,c 天気をよむ竹,d ひそひそ辻,e 風のまがり角,f かぐやの切り株,g 竹とんぼの原,h 青竹の広場,i 茶室のあと,j 細道のおく,k 雨やどりの竹,l 笹舟の川,m たけのこ山,n 竹の檻,o ささ鳴り坂,q 主の竹の間
-ab,ad,bd,be,bc,ce,cf,dg,dh,eh,ei,fi,fl,gj,hj,HK,ik,il,jm,jn,kn,ko,lo,lq,mn,oq
+a11,h14,q15,k11
^c2,f2,m1,n-1
$c,f,g,j,l,m,n
@x2|swamp|ドロンコ湿原|boss=m;rel=.7
.a.......b.......c......d
.....e.......f.......g
..h.......i.......j......k
......l.......n.......o
.m.......p........q
=a 長ぐつの岸,b うき草の道,c 見はりの杭,d カエル合唱団の舞台,e 一足めの長ぐつ,f 二足めの長ぐつ,g しずんだ荷車,h もぐりの穴,i 大どろ沼の島,j アメンボ池,k 古い水門,l ヒルの浅瀬,m 主のどろ寝床,n かれ木の橋,o 沼びとの家あと,p ガマの原,q ぬめる石畳
-ab,ae,be,bf,bc,cf,cg,cd,dg,dk,eh,ei,fi,fj,gj,gk,hl,il,IN,jn,jo,ko,lm,lp,np,nq,oq,mp
+a11,i14,m15,p12
^c1,d1,k1,h-1
$d,h,g,k,l,o,q
@x3|shroom|カサノシタ洞|boss=k
.....a.......b
.c.......d.......e
.....f.......g.......h
..i......j.......l
......m......n.......k
..o.......p......q
=a かさの下の入口,b 青い寝床,c ひかり苔の壁,d 大声禁止の広場,e 胞子の霧,f きのこの階段,g 天井のひくい道,h とろける洞,i 巨大きのこの群れ,j こもれ光の間,k 主の寝床,l ふたごきのこ,m 音のしない池,n しめった抜け道,o 白きのこの輪,p 地下のひだまり,q しずくの柱
-ab,ac,ad,bd,be,cf,df,DG,eg,eh,fi,fj,gj,gl,hl,hk,im,jm,jn,ln,lk,mo,mp,np,nq,kq,op,pq
+a11,d13,j12,k15
^b1,e2,c1,m-1,p-2,o-1,q-1
$b,c,e,h,i,o,q
@x4|village|ムギワラ村|boss=r;rel=.6;w=5
.a......b......c.....d
.....e.....f......g
.h......i......j......k
.....l......m.....n
..o......p......q......r
=a 村の入口,b かかしの畑,c 風車小屋,d 干し草の丘,e ひつじ小屋,f 朝市の通り,g 井戸ばた,h 果樹園,i 村の大広場,j 酒場の裏,k 水車小屋,l 花だん通り,m 麦わら市,n 蜂の巣箱,o 川べりの洗い場,p 収穫祭の広場,q 荷馬車の道,r 主のいる麦畑
-AB,ae,be,bf,cf,cg,cd,dg,dk,eh,EI,fi,FJ,gj,gk,hl,il,IM,jm,jn,kn,lo,lp,mp,mq,nq,nr,kr,op,qr
+a11,i14,r15,p12
^c1,d2,h1,o-1
$d,h,k,n,o,c,q
@x5|snow|ヤマビコ銀嶺|boss=b;rel=1.7
......a.......c......b
..d.......e.......f
.....g.......h.......i
.j.......k.......l
.....m.......n.......o
..p.......q.......r
=a こだま台,b 主のいただき,c 三日おくれの岩,d 樹氷の林,e 雪庇の道,f 青い氷河,g きつねの足あと,h 雪原のまんなか,i 氷のアーチ,j かまくら村,k ふぶきの峠,l 凍った川,m そり遊びの坂,n 温泉の湯けむり,o 白うさぎの丘,p ふもとの灯り,q 登山口,r 雪どけの谷
-ad,ae,ac,CF,bf,bi,dg,eg,EH,fh,fi,gj,gk,hk,hl,il,jm,km,kn,ln,lo,mp,mq,nq,nr,or,pq,qr
+a11,h14,b15,n11
^a3,b5,c4,d3,e2,f3,g1,h2,i3,j1,k1,l1,p-1,q-1,r-1
$c,d,i,j,o,p,r
@x6|island|カイヤドリ島|boss=o;rel=.8;w=4.8
....a........b........c
.d.......e........f
......g........h.......i
.j.........k.......l
......m........n.......o
=a 上陸の浜,b ヤドカリの行列,c 波のほら穴,d まき貝の家,e 貝がら通り,f 空き家の岬,g タコつぼの浅瀬,h 島のおへそ,i カモメ岩,j 引っこしの砂浜,k サンゴの輪,l 海ぞくの隠れ家,m 満ち潮の道,n 真珠の入り江,o 主の大貝
-ab,ad,ae,be,bf,bc,cf,ci,dg,eg,EH,fh,fi,gj,gk,hk,hl,il,io,jm,km,kn,ln,lo,no
+a11,h14,o15,k11
^f1,h1,l1
$c,d,i,j,l,m,n
@x7|port|シオサイ港町|boss=r;rel=.5;w=5;sq=1
.a......b......c......d
......e......f......g
.h......i......j......k
......l......m......n
.o......p......q......r
=a 船つき場,b せり市,c 塩倉庫,d 灯台の下,e 値切り横丁,f 大漁広場,g 網ほし場,h かもめ通り,i 船員宿の前,j 荷車の辻,k 南の埠頭,l タルの積み場,m 港の大広場,n 古い造船所,o 夜釣りの桟橋,p 魚の干し場,q 海鳴り通り,r 主の泊まる岸壁
-AB,ae,be,bf,BC,cf,cg,cd,dg,eh,EI,fi,FJ,gj,gk,dk,hl,il,im,JM,jn,kn,lo,lp,mp,MQ,nq,nr,kr,op,pq,qr
+a11,m13,f12,r15
$c,d,h,k,n,o,p
@x8|grave|ヨナキ墓原|boss=k
..a.......b......c
.....d.......e.......f
.g.......h.......i
.....j.......l.......k
..m......n.......o
=a 夜道の入口,b 子守歌の石,c 首なし地蔵,d 提灯の列,e 眠れぬ者の広場,f 風の泣く坂,g 倒れた墓石,h 墓原の中心,i 青い鬼火,j 古井戸,k 主の墓,l 骨ひろいの道,m 忘れ花,n 枯れ木の輪,o 夜明けの丘
-ab,ad,bd,be,bc,ce,cf,dg,dh,eh,ei,fi,fk,gj,hj,HL,il,ik,jm,jn,ln,lo,ko,mn,no
+a11,h14,k15,e12
^c1,f2,o2,j-1,n-1
$c,f,g,i,j,m,o
@x9|castle|ヤグラ城下|boss=b;rel=1.2;w=5.2;sq=1
.......b.......c.....
.d........e.........f
.....g.......h......i
.j.......k........l
.....m.......n......o
.p......q........a.....r
=a 旅籠の前,b 主の天守,c 北の櫓,d からめ手の門,e 本丸の庭,f 鉄砲ぐら,g 茶屋坂,h 大手の石段,i 弓の稽古場,j 帰れない小路,k 紺屋の大通り,l 太鼓橋,m 寺町の辻,n 米市場,o 堀の船着き場,p 長屋の井戸,q 夜店通り,r 東の木戸
-BE,bc,cf,de,dg,ef,EH,fi,gh,gj,hi,HK,hl,il,jk,jm,KN,km,lo,ln,mp,mq,nq,NA,oa,or,pq,qa,ar
+a11,b15,k13,e12,n11
^b4,c4,d3,e3,f3,g2,h2,i2,j1,k1,l1,p-1
$c,d,f,i,j,p,r
@x10|desert|カワキ大砂海|boss=q;w=5.4
..a........b.........c
.......d.......e........f
.g.........h........i
......j........k........l
..m........n........o
.......p........q
=a 水の配給所,b うもれた屋根,c 北の砂山,d 骨の門,e 踏み抜いた屋根,f 石像の頭,g ひからびた井戸,h 大砂海のまんなか,i 風の彫刻,j サソリの巣,k 古い都の通り,l 幻の湖,m 三本サボテン,n 沈んだ塔,o 砂の舟,p 赤い峡谷,q 主の古神殿
-ab,ad,bd,be,bc,ce,cf,dg,dh,eh,ei,fi,fl,gj,hj,HK,ik,il,jm,jn,kn,KO,lo,mp,np,NQ,oq,pq
+a11,h14,q15,k12
^c2,f1,k-1,n-1,i1
$c,f,g,i,l,m,p
@x11|factory|ハグルマ工業街|boss=q;rel=.5;w=5.2;sq=1
.a......b.....c......d
.....e.....f......g
.h......i.....j......k
.....l.....m......n
.o......p......q.....r
=a 通用門,b 歯車通り,c 大煙突,d 石炭置き場,e 休み時間のベンチ,f 流れ作業の辻,g 蒸気の広場,h ねじ工場の裏,i 街の中央広場,j 夜勤の食堂,k 貨物線の終点,l 廃ロボットの山,m 発電所の前,n タンクの谷,o 裏門,p 鉄橋の下,q 主の組立場,r 冷えた炉
-AB,ae,be,BC,cf,cg,cd,dg,dk,eh,EI,fi,FJ,gj,gk,hl,il,IM,jm,jn,kn,lo,lp,mp,MQ,nq,nr,kr,op,pq,qr
+a10,i13,q15,m11
$d,h,k,n,o,p,r
@x12|city|ネムラズ中央街|boss=c;w=6;sq=1;rel=.6
.a.....b......c......d
.....e.....f......g
.h.....i......j......k
.....l.....m......n
.o.....p......q......r
=a 駅前広場,b 看板通り,c 主の摩天楼前,d 空中通路の下,e 屋台村,f 大交差点,g 映画館通り,h 夜学の校庭,i 噴水広場,j 百貨店の前,k 立体駐車場,l 古本横丁,m 地下街の口,n 公園のブランコ,o 終点の車庫,p 川ぞいの道,q 放送局の前,r 星の見える路地
-AB,ae,be,bf,CF,cg,cd,dg,dk,eh,EI,FI,FJ,gj,gk,hl,il,IM,JM,jn,kn,lo,lp,mp,MQ,nq,nr,kr,op,PQ,QR
+a10,i13,c15,j11
$d,h,k,l,n,o,r
@x13|mine|クツワ地底坑|boss=p;w=4
..a......b......c.....d
......e......f......g
.h.......i......j......k
.....l......m......n
..o......p.......q......r
=a 掘り口,b トロッコの曲がり角,c 金くず場,d 空の見える穴,e つるはし置き場,f 崩れかけの橋,g 紫の結晶,h 地下の泉,i 鍾乳石の間,j 火薬庫,k 反対側の空,l もぐらの抜け道,m 大空洞,n 光る鉱脈,o 閉ざされた坑道,p 主の巣穴,q 地底湖の岸,r ゆきどまりの宝の間
-AB,ae,be,bf,cf,cg,cd,dg,ei,eh,fi,fj,gj,gk,hl,il,IM,jm,jn,kn,lo,lp,mp,mq,nq,nr
+a10,m14,p15,i11
^a2,b2,c2,d3,e1,f1,g1,m-1,p-2,q-2,o-2,r-2
$d,g,h,k,l,o,r
@x14|blood|ヒガンバナ川原|boss=l;w=4.4
..a.......b........c
......d........e.......f
.g........h........i
.....j.......k.......l
..m.......n.......o
=a 川原の入口,b 赤い花の原,c 石積みの塔,d 渡し場,e 夕やみの浅瀬,f ひとつ鳥居,g 流し灯籠,h 花の中の島,i さびしい木,j 赤いつり橋,k 川のわかれ目,l 主の花畑,m 迷い舟,n しずかな淵,o 見送りの岸
-ab,ad,bd,be,bc,ce,cf,dg,dh,eh,ei,fi,fl,gj,hj,HK,ik,il,jm,jn,kn,ko,lo,mn,no
+a11,h14,l15,k11
^c1,f2,m1
$c,f,g,i,m,n,o
@x15|heaven|アサヤケ天苑|boss=p;w=4.8
...a.......b........c
........d.......e........f
.g..........h........i
......j........k.........l
..m.......n.........o
........p........q
=a 雲のきざはし,b 朝露の庭,c 日の出の見える台,d 桃色の並木,e 天の果樹園,f 羽やすめの島,g 朝やけの雲,h 二度寝禁止の広場,i 虹のたもと,j 天女の水場,k 光の迷路,l とおい雲,m 鐘のない鐘楼,n 白い回り道,o 金の草原,p 主の雲海,q はるか下を見る窓
-ab,ad,bd,be,bc,ce,cf,dg,DH,eh,ei,fi,fl,gj,hj,HK,ik,kl,il,jm,jn,kn,ko,lo,mp,np,nq,oq
+a11,h14,p15,k12
^c2,f2,i1,m-1,p-1,l1
$c,f,g,l,m,o,q
@x16|forest|ウメクサ野|boss=p
..a......b.......c
.....d......e......f
.g......h......i.......j
.....k......l......m
..n......o.......p.......q
=a 書き出しの野,b 二行目の小道,c とぎれた丘,d 書きかけの草むら,e 気になるつづき,f えんぴつの木立,g 余白の池,h 話のまんなか,i ふきだしの岩,j らくがきの丘,k 消しあとの谷,l 三点リーダの橋,m 言いよどみの坂,n 没になった畑,o 書きなおしの原,p 主の結びの野,q インクのしずく
-ab,ad,bd,be,ce,cf,dg,DH,eh,ei,fi,fj,ij,gk,hk,HL,il,im,jm,kn,ko,lo,lp,mp,mq,no,op,pq
+a11,h14,p15,l12
^c2,j2,g-1,n-1
$c,g,j,n,q,f,k
@x17|snow|ヤブレガミ平|boss=b;rel=1.6
.......a........b
...c.......d.........e
.......f........g........h
..i.......j.........k
......l........m........n
..o........p........q
=a 白紙のいただき,b 主のやぶれ峰,c 紙くずの尾根,d 一行目の足あと,e 二行目の足あと,f 三行目の足あと,g 紙吹雪の盆地,h ちぎれた崖,i 丸めた紙の岩屋,j つもった原稿,k 折れ線の道,l のりづけの跡,m 凍ったインク池,n 切り取り線,o ふもとの紙屋,p しわの登り口,q ちり紙の林
-ac,ad,be,bd,cf,df,dg,eg,eh,fi,fj,GJ,gk,hk,hn,kn,il,jl,JM,km,lo,lp,mp,mq,nq,op
+b15,g13,j13,m12
^a3,b4,c3,d3,e3,f2,g2,h3,i1,j1,k1,n1,o-1,p-1,q-1
$a,h,i,n,o,q,c
@x18|port|ヨビナ横丁|boss=n;rel=.5;w=5;sq=1
.a......b......c......d
......e......f......g
.h......i......j......k
......l......m......n
.o......p......q
=a 横丁の入口,b あだ名の看板,c 屋台のならび,d ふり向き地蔵,e あいさつの角,f 呼び声の広場,g 名札売り場,h だれかの裏口,i 三つ子の長屋,j ちょうちん通り,k 船着き場の階段,l ねこの集会所,m 井戸ばた会議,n 主の大座敷,o ひみつの物置,p うわさの路地,q 返事のない蔵
-AB,ae,be,bf,cf,cg,cd,dg,eh,EI,fi,FJ,gj,gk,hl,il,im,JM,jn,kn,lo,lp,mp,mq,nq,op
+f13,m12,n15,j11
^d1
$d,h,k,o,q,g,p
@x19|grave|コモリウタ坂|boss=m
..a.......b.......c
......d.......e.......f
.g........h.......i
......j.......k.......l
..m........n.......o
=a 坂の下の電話,b ねんねの並木,c 月の出る塚,d 一番の歌詞,e 近づくベルの音,f 切れた電話線,g 忘れたゆりかご,h 子守りの広場,i 三番の歌詞,j ねむり地蔵,k 灯籠の曲がり角,l 坂の上の空き家,m 主のねむる塚,n 夜泣き石,o 最後の公衆電話
-ab,ad,bd,be,ce,cf,dg,dh,EH,ei,fi,fl,il,gj,hj,HK,ik,jm,jn,kn,ko,lo,mn
+h13,m15,e11
^a-1,c1,f2,l2,k1,g-1
$c,f,g,l,o,n,b
@x20|inksea|スミイロ浜|boss=r;rel=.6;w=4.8;sq=1
..a.......b.......c
......d.......e.......f
.g........h.......i.......j
......k.......l.......m
..n.......o.......p
......r.......s
=a 白い服の脱ぎ場,b 黒い波うちぎわ,c 筆あらいの岩,d すみ貝の浜,e にじんだ砂州,f 灰色の灯台,g 干し場の小屋,h 墨だまりの入り江,i 印かんの島,j 遠い白波,k 半紙の桟橋,l 引き潮の道,m 落款の岩,n すずりのくぼみ,o 書きぞめの浜,p 流れついたつぼ,r 主の墨溜まり,s 黒真珠のくぼみ
-ab,ad,bd,be,ce,cf,dg,DH,eh,ei,fi,fj,ij,gk,hk,HL,il,im,jm,kn,ko,LO,lp,mp,nr,or,os,ps
+h13,o12,r15,l11
^c1,f1,j1
$c,g,j,n,s,f,m
@x21|island|イカリ沖|boss=l;rel=.8;w=4.6
....a.......b........c
.d........e.......f
......g........h.......i
.j........k........l
......m........n.......o
=a いかりを下ろす浜,b 引き潮の道,c ふきげんな灯台,d ふくれっ面の岩,e 頭を冷やす入り江,f 波のしずまる浜,g 大いかりの島,h まんなかの砂州,i なみだの岩場,j へそまがりの岬,k ヤドカリの村,l 主の荒磯,m 仲なおりの浜,n 潮ふき穴,o 夕なぎの小島
-ab,ad,ae,be,bf,bc,cf,dg,eg,eh,fh,fi,gj,GK,hk,HL,il,jm,km,kn,ln,lo,mn
+h13,l15,g12,k11
^c2,d1,i1,o1
$c,d,i,j,o,n,m
@x22|desert|ムカシ砂丘|boss=o;rel=1;w=5
..a........b........c
.......d........e........f
.g.........h........i
.......j........k........l
..m........n........o
=a なぞなぞの門,b 一問目の砂丘,c 答えあわせの丘,d 二問目の岩,e 若いオアシス,f まちがいの谷,g ふりだしの砂,h ものしりの広場,i 三問目の石柱,j 近道の砂すべり,k 建てたての門,l いじわる問題の丘,m 砂時計の底,n 旅の絵かきのあと,o 主の大砂丘
-ab,ad,bd,be,ce,cf,dg,DH,eh,ei,fi,fl,il,gj,hj,HK,ik,jm,jn,kn,KO,lo,mn
+h14,o16,e12,k11
^b1,c2,f-1,g-1,l2,m-1,o1
$c,f,g,l,m,n,i
@x23|bamboo|オトギ川|boss=q;w=4.4
.a.......b.......c
......d.......e.......f
..g.......h.......i
......j.......k.......l
.m........n.......o
......p.......q.......r
=a 川上の竹やぶ,b 桃の流れつく岸,c 光る竹の丘,d おわんの渡し,e おばあさんの洗い場,f きびだんごの茶屋,g かめのいる浅瀬,h むかしむかしの広場,i つづらの分かれ道,j 花さく切り株,k かにの石橋,l うすときねの庭,m 玉手箱のほこら,n かさ地蔵の列,o 舌切りの宿,p 笹舟の淵,q 主の大釜の岸,r めでたしの橋
-ab,ad,bd,be,ce,cf,dg,DH,eh,ei,fi,fl,il,gj,hj,HK,ik,jm,jn,kn,ko,lo,mp,np,NQ,oq,or,qr
+h13,q15,n11,k11
^c2,f1,g-1,m1,p-1
$c,f,g,m,r,l,p
@x24|burnt|ヤケノ原|boss=g;rel=.9
...a.......b.......c
.......d.......e.......f
.g.........h.......i
.......j.......k.......l
...m.......n.......o
=a まだ熱い石,b すす色の小道,c いちばん先の花,d 灰まじりの原,e 芽ぶきの切り株,f 風よけの丘,g 主の焼け大樹,h 花のもどる広場,i 炭のかきね,j 水くみの列,k 二番目の花,l 燃えのこりの小屋,m 雨あがりのくぼみ,n 種まきの畑,o 見わたしの石
-ab,ad,bd,be,ce,cf,dg,DH,eh,ei,fi,fl,il,gj,hj,HK,ik,jm,jn,kn,ko,lo,mn
+g16,h14,k11
^c2,f1,l1,m-1,o1
$c,f,l,m,o,n,b
@x25|ninewoods|クイアラタメ寺|boss=n;rel=1.1
..a......b......c......d
.....e......f......g
.h......i......j......k
.....l......m......n
..o......p......q......r
=a 反省の石段,b 列のさいご,c 鐘つき堂,d だんまりの杉,e 言いわけの道,f 山門の前,g ざんげの池,h 座禅の岩,i 灯ろう通り,j 大きな香炉,k ごめんなさいの塚,l 書きなおしの経蔵,m 境内の広場,n 主の本堂,o 裏山のほこら,p おそうじ小路,q 精進の台所,r 千の札の木
-ab,ae,be,bf,cf,cg,cd,dg,dk,gk,eh,ei,FI,fj,gj,hl,il,IM,jm,jn,kn,lo,lp,mp,mq,nq,nr,kr,op,qr
+f12,m14,n16,i11
^a-1,c1,d2,k2,n1,o1
$d,h,k,o,r,c,l
@x26|city|ウラマチ|boss=j;rel=.4;w=5.6;sq=1
.a.......b.......c
......d.......e.......f
.g........h.......i
......j.......k.......l
.m........n.......o
=a うらがえしの駅,b 左に曲がる角,c 右に出る角,d 鏡の交差点,e 逆立ちビル前,f 裏口だけの店,g 下り専用の坂,h おもての広場,i さかさ時計台,j 主のうら広場,k あべこべ横断歩道,l 夜だけの朝市,m 行き止まりの入口,n 地図にない通り,o 終点のない駅
-AB,ad,bd,BE,ce,cf,dg,DH,eh,ei,fi,fl,il,gj,hj,HK,ik,jm,jn,kn,ko,lo,mn
+h13,j16,e12,k11
$c,f,g,l,m,o,i
@x27|blood|ヌイメ通り|boss=k
..a......b.......c
.....d.......e.......f
.g.......h.......i
.....j.......k.......l
..m......n.......o
......p.......q
=a 糸口の鳥居,b まち針の並木,c ほつれた空,d なみ縫いの道,e ボタンの広場,f 針山の丘,g 赤い糸だまり,h ほどくなの立て札,i かがり縫いの橋,j つぎはぎの原,k 主の縫い目,l 玉むすびの塚,m 裁ちばさみの岩,n 返し縫いの坂,o 型紙の池,p 糸巻きのほこら,q 仮縫いの空き地
-ab,ad,bd,be,ce,cf,dg,DH,eh,ei,fi,fl,il,gj,hj,HK,ik,jm,jn,kn,ko,lo,mp,np,nq,oq,pq
+k16,h13,e12
^c1,f2,g-1,m1,p-1
$c,f,g,l,m,p,q
@x28|paperfield|オリガミ台地|boss=o;rel=1.1;w=4.8
...a.......b.......c
.......d.......e.......f
.g.........h.......i.......j
.......k.......l.......m
...n.......o.......p
=a 折りはじめの角,b 山折りの尾根,c 紙ひこうきの台,d 三角の原,e やっこの広場,f かぶとの丘,g 谷折りの底,h まん中の折り目,i 風船の庭,j 千羽の崖,k かえるの池,l 手裏剣の辻,m 金紙の台座,n 折りそこねの山,o 主の大鶴の巣,p 雨やどりの箱
-ab,ad,bd,be,ce,cf,dg,DH,eh,ei,fi,fj,ij,gk,hk,HL,il,im,jm,kn,ko,LO,lp,mp,no,op
+h13,o16,e12,l11
^b1,c2,f2,j2,g-1,n1,m1
$c,g,j,n,p,f,m
@x29|archive|ヨミカケ書庫|boss=t;rel=1.1;w=5;sq=1
..a......b......c......d
.....e......f......g
.h......i......j......k
.....l......m......n
..o......p......q......r
.........s......t
=a しずかな入口,b 一巻目の棚,c しおりの棚,d 高すぎる棚,e 読書つくえ,f 閲覧の広間,g はしご置き場,h 居ねむり席,i 途中の巻の棚,j ひそひそ通路,k 作者不明の間,l 栞だらけの部屋,m 円い読書室,n 分厚い本の間,o 落丁の小部屋,p 夜ふかしの机,q 最終章の前,r 貸出禁止の棚,s 目次のうら部屋,t 主の未読の間
-AB,ae,be,bf,cf,cg,cd,dg,dk,gk,eh,ei,FI,fj,gj,hl,il,IM,jm,jn,kn,lo,lp,mp,MQ,nq,nr,kr,op,ps,qs,qt,rt,st
+f13,m14,t16,q11
^c1,d2,k1,o-1,s-1,t-1
$d,h,k,o,r,s,c
@x30|mine|ツキヨ坑道|boss=n;w=3.8
..a......b.......c
.....d.......e......f
.g.......h.......i
.....j.......k.......l
..m......n.......o
......p.......q
=a 月あかりの入口,b 置きわすれのランプ,c 月の見える穴,d 半月の坑道,e 銀のトロッコ道,f 星くずの切り羽,g だれかの寝床,h 満月の広間,i こっそり掘った横穴,j 三日月の曲がり角,k 名のり出ない看板,l 白い結晶の壁,m 水のしみる穴,n 主の新月の間,o つるはし置き場,p 影のたまる底,q 地下の月見台
-ab,ad,bd,be,ce,cf,dg,DH,eh,ei,fi,fl,il,gj,hj,HK,ik,jm,jn,kn,ko,lo,mp,np,nq,oq,pq
+n16,h13,e11,k11
^a2,b2,c3,f2,p-2,q-1,n-1,m-1
$c,f,g,l,m,q,o
@x31|village|マツリ囃子|boss=k;rel=.6;w=5
...a.......b.......c
.......d.......e........f
..g........h........i
.......j.......k.........l
...m.......n........o
=a ちょうちんの門,b わたあめ屋の跡,c 花火の丘,d 金魚すくいの通り,e お面のならぶ辻,f みこしの蔵,g 太鼓のけいこ場,h やぐらの広場,i 射的場,j のぼりの道,k 主の祭り舞台,l 神社の石段,m 屋台の車だまり,n 前の日の茶屋,o 笛のきこえる畑
-AB,ad,bd,BE,ce,cf,dg,DH,eh,ei,fi,fl,il,gj,hj,HK,ik,jm,jn,kn,ko,lo,mn
+h14,k15,e11
^c2,l2,f1,m-1
$c,f,g,l,m,n,o
@x32|lastpage|サイゴノ岬|boss=p;rel=1;w=5
.a........b.......c
......d........e.......f
..g.......h........i
.......j.......k.......l
...m.......n.......o
.......p.......q
=a 奥付の浜,b あと少しの道,c 書かれていない崖,d 句点の岩,e めくり風の丘,f 白い灯台,g まるめた草稿,h 終わりの前の広場,i 作者の足あと,j 行間の谷,k つづきを待つ人,l 紙のはし,m 忘れられた題名,n 最後から二行目,o 空白の入り江,p 主のまっ白な岬,q インクの切れた所
-ab,ad,bd,be,ce,cf,dg,DH,eh,ei,fi,fl,il,gj,hj,HK,ik,jm,jn,kn,ko,lo,mp,np,nq,oq
+p16,h14,k11,e11
^c2,f2,l1,m-1,g-1
$c,f,g,l,m,q,o
@x33|rolling|マキモドシ村|boss=o;rel=.7;w=5
..a.......b.......c
......d.......e.......f
.g........h.......i.......j
......k.......l.......m
..n.......o.......p
=a 村の巻きはじめ,b めくれた畑,c 空のはしの丘,d かたむいた井戸,e 気にしない茶屋,f 巻きこまれた柵,g まるい納屋,h 村の寄り合い広場,i しわしわの通り,j 巻き軸の見える崖,k 干したふとんの道,l のばし棒の辻,m 半分だけの橋,n うらがえしの水車,o 主の大巻き取り場,p ひもでとめた家
-AB,ad,bd,BE,ce,cf,dg,DH,eh,ei,fi,fj,ij,gk,hk,HL,il,im,jm,kn,ko,LO,lp,mp,no,op
+o16,h14,l11,e11
^c2,j2,f1,g-1,n-1
$c,g,j,n,p,f,m
`;
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const kv = s => (s || '').split(',').filter(Boolean).map(e => [e[0], parseFloat(e.slice(1))]);
// 地図ごとの全体の形。文字の地図を、うず・輪・弓なり・山形などに曲げる
const SHAPE = { '0burnt': 'bow.6', '1forest': 'swirl1', '1bamboo': 'lean.7', '1swamp': 'ring30', '2shroom': 'bow1.5', '2village': 'ring24', '2bamboo': 'swirl-1.1', '2swamp': 'lean-.7', '3forest': 'turn35', '3mine': 'long1.3', '3snow': 'peak.5', '4island': 'ring36', '4port': 'lean.5', '4grave': 'swirl-1', '5village': 'bow-1.2', '5castle': 'peak.45', '6desert': 'long1.25', '6factory': 'turn45', '7city': 'ring26', '7palace': 'peak.2', '8city': 'turn-30', '8chapel': 'peak.1', '9hell': 'ring38', '9blood': 'bow1.7', '9heaven': 'swirl.9', '10corridor': '', '11forest': 'turn-28', '11village': 'bow1.1', '12port': 'lean-.5', '12city': 'peak.35', '13port': 'bow-1', '13inksea': 'swirl.9', '14desert': 'long1.25', '14desert_old': 'bow1.4', '14oldsky': 'ring30', '14oldforest': 'swirl-1', '15burnt': 'lean.6', '15ninewoods': 'ring34', '16home_ura': 'turn-35', '16city_ura': 'turn40', '16snow': 'peak.5', '17hideout': 'swirl1', '17whiteroom': 'peak.15', '17paperfield': 'bow-1.3', '18heaven': 'bow-1.6', '18archive': '', '19rolling': 'swirl1.4', '19archive': 'lean.4', '20lastpage': 'ring36', x0: 'ring28', x1: 'bow1.3', x2: 'swirl1.1', x3: 'turn50', x4: 'lean.6', x5: 'peak.6', x6: 'bow-1.6', x7: 'turn-25', x8: 'ring30', x9: 'peak.35', x10: 'swirl-.8', x11: 'lean-.6', x12: 'turn45', x13: 'bow1.2', x14: 'swirl1', x15: 'ring32', x16: 'bow1.2', x17: 'peak.5', x18: 'lean.5', x19: 'swirl-1', x20: 'bow-1.2', x21: 'ring34', x22: 'long1.25', x23: 'swirl1', x24: 'bow-1.4', x25: 'turn-30', x26: 'ring28', x27: 'turn40', x28: 'swirl.9', x29: 'peak.2', x30: 'swirl1.1', x31: 'ring30', x32: 'bow1.3', x33: 'lean.5' };
function shape(m) {
  const [, k, v0] = /^([a-z]*)(.*)$/.exec(SHAPE[m.key] || ''), v = +v0, R = m.rooms; if (!k) return; const mid = f => (Math.min(...R.map(f)) + Math.max(...R.map(f))) / 2, cx = mid(r => r.x), cz = mid(r => r.z), hw = Math.max(...R.map(r => r.x)) - cx, hh = Math.max(...R.map(r => r.z)) - cz;
  for (const r of R) { let x = r.x - cx, z = r.z - cz; const d = Math.hypot(x, z) || .01, rot = a => [x * Math.cos(a) - z * Math.sin(a), x * Math.sin(a) + z * Math.cos(a)];
    if (k === 'turn') [x, z] = rot(v * Math.PI / 180); if (k === 'swirl') [x, z] = rot(v * (1 - Math.min(1, d / 95))); if (k === 'lean') x += z * v; if (k === 'long') { x *= v; z *= .92; }
    if (k === 'ring') { const q = Math.sqrt(d * d + v * v) / d; x *= q; z *= q; } if (k === 'peak') x *= 1 + v * (z / hh) * .8; if (k === 'bow') { const s = Math.sign(v), a = x / hw * Math.abs(v) * .72, rad = hw / (Math.abs(v) * .72) * 1.06 + s * -z; x = Math.sin(a) * rad; z = s * (hw / (Math.abs(v) * .72) - Math.cos(a) * rad); }
    r.x = x; r.z = z; }
}
// 道を間引いて、行き止まりと遠回りを作る。宝箱の場所は、なるべく道が1本だけの奥まった所にする
function prune(m) {
  const deg = c => m.links.filter(l => l.a === c || l.b === c).length, ok = L => { const s = new Set([m.rooms[0].id]), q = [...s]; while (q.length) { const c = q.pop(); for (const l of L) { const n = l.a === c ? l.b : l.b === c ? l.a : null; if (n && !s.has(n)) { s.add(n); q.push(n); } } } return s.size === m.rooms.length; }, by = Object.fromEntries(m.rooms.map(r => [r.id, r])), len = l => Math.hypot(by[l.a].x - by[l.b].x, by[l.a].z - by[l.b].z); const cut = l => { const L = m.links.filter(e => e !== l); if (!ok(L)) return false; m.links = L; return true; };
  const hit = l => m.rooms.some(r => { if (r.id === l.a || r.id === l.b) return false; const a = by[l.a], b = by[l.b]; for (let t = 0; t <= 1; t += .05) if (Math.hypot(a.x + (b.x - a.x) * t - r.x, a.z + (b.z - a.z) * t - r.z) < r.r + 2) return true; }); for (const l of m.links.slice()) if (hit(l)) cut(l);
  for (const c of m.chest.slice(0, 4)) for (const l of m.links.filter(l => !l.wide && (l.a === c || l.b === c)).sort((a, b) => len(b) - len(a))) if (deg(c) > 1) cut(l);
  const goal = Math.round(m.rooms.length * 1.22); for (const l of m.links.filter(l => !l.wide).sort((a, b) => hash(m.key + a.a + a.b) - hash(m.key + b.a + b.b))) { if (m.links.length <= goal) break; if (deg(l.a) > 2 && deg(l.b) > 2) cut(l); }
}
function parse(txt) {
  const out = {}; let m = null; for (const l of txt.split('\n')) {
    if (!l.trim()) continue; const c = l[0], v = l.slice(1);
    if (c === '@') { const [key, theme, name, o = ''] = v.split('|'); m = out[key] = { key, theme, name, sq: 0, rel: 1.2, w: 4.4, rows: [], names: {}, links: [], size: {}, up: {}, chest: [], q: {}, seed: hash(key) % 900 + 20 }; for (const e of o.split(';')) { const [k, x] = e.split('='); if (k) m[k] = isNaN(+x) ? x : +x; } }
    else if (c === '=') for (const e of v.split(',')) m.names[e[0]] = e.slice(2);
    else if (c === '-') m.links = v.split(',').map(e => ({ a: e[0].toLowerCase(), b: e[1].toLowerCase(), wide: e[0] < 'a' ? 1 : 0 }));
    else if (c === '+') for (const [k, x] of kv(v)) m.size[k] = x; else if (c === '^') for (const [k, x] of kv(v)) m.up[k] = x; else if (c === '$') m.chest = v.split(','); else if (c === '&') m.more = v.split(',');
    else if (c === '?') { const [no, r] = v.split(' '), [s, g] = r.split(':'); m.q[no] = { start: s, goals: g.split(',') }; }
    else m.rows.push(l);
  }
  for (const k in out) { const m = out[k], R = []; m.rows.forEach((l, j) => [...l].forEach((c, i) => { if (!/[a-z]/.test(c)) return; const h = hash(k + c); R.push({ id: c, name: m.names[c], x: i * 6 + (m.sq ? 0 : (h % 5) - 2), z: j * 22 + (m.sq ? 0 : (h >> 4) % 5 - 2), r: m.size[c] || 8 + (h >> 8) % 3 * .6, h: (m.up[c] || 0) * m.rel, sq: m.sq }); })); m.rooms = R;
    shape(m); prune(m); m.chest = m.chest.concat(m.more || []); // & の宝箱は、道の形を変えずに足す
    // 近すぎる場所どうしを少しずつ離す。つながった場所は、坂がゆるくなるだけ離す
    const ln = new Map(m.links.map(l => [l.a + l.b, 1]).concat(m.links.map(l => [l.b + l.a, 1])));
    for (let t = 0; t < 400; t++) { let mv = 0; for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const a = R[i], b = R[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1, nd = a.r + b.r + (ln.has(a.id + b.id) ? Math.max(5.5, Math.abs(a.h - b.h) / .36) : 6), e = nd - d; if (e > .02) { mv = 1; const k = e * .5 / d; a.x -= dx * k; a.z -= dz * k; b.x += dx * k; b.z += dz * k; } } if (!mv) break; } }
  return out;
}
export const MAPS = { ...parse(D), ...parse(E), ...parse(X) };
// クエストから地図を選ぶ。闘技場、対戦、女神戦は、今までどおり
export function planOf(q) {
  if (!q || q.arena || q.pvp || q.gas || q.bossf || q.raid || q.ser != null) return null;
  if (q.roam) { const m = MAPS['x' + q.field]; return m && m.theme === q.map ? { m, start: 'a', goals: null, boss: m.boss } : null; }
  const m = MAPS[q.ch + q.map]; if (!m) return null;
  const T = q.steps.filter(s => s.t !== 'scene'), n = T.length; let r = q.job ? null : m.q[q.no];
  if (!r) { // くり返し遊べる依頼は、その章の地図から出発点と行き先をえらぶ
    const L = Object.values(m.q), b = L[(q.seed || 0) % L.length]; const pool = [...new Set([...b.goals.slice(0, -1), ...L.flatMap(e => e.goals)])].filter(g => g !== b.start), end = b.goals.at(-1), g = pool.filter(p => p !== end), k = (q.seed || 0) % Math.max(1, g.length); r = { start: b.start, goals: [...g.slice(k), ...g.slice(0, k)].slice(0, n - 1).concat(end) };
  }
  const g = r.goals.slice(); while (g.length < n) g.push(g.at(-1)); return { m, start: r.start, goals: g, boss: g[n - 1] };
}
