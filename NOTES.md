# キュッポのひらめきラボ — 作業メモ（問題を 足す人へ）

## つくり
- `index.html`・`css/hirameki.css`（＋共通の `css/kyu-ui.css`）・`js/app.js`（画面と進行）・`js/engine.js`（問題の部品・ソルバー。ブラウザと node の両方）・`js/sound.js`・`js/kyu-daily.js`（日付・結果の画像）
- 問題：`js/puzzles/*.js`。どのファイルも `HIRAMEKI.add([...])` で 足すだけ。**新しいファイルを 作ったら `index.html` の `<script>` に 足す**（verify.js は フォルダの中を 全部 読む）。
- 検証：`node tools/verify.js`（`-v` で 1問ずつ表示）。テスト：`python3 tests/test_hirameki.py`（全問を 画面で 解く）。
- アイコン：`python3 tools/make_icons.py`（`tools/icon.html`）。

## 問題の 形（共通）
`id`（重ならない。頭文字で 分野：L 論理 / S 天びん / M 移動 / T ひらめき / A 数理 / F 概算 / Q 数列 / O 仲間はずれの数 / X マトリクス / G 図形のならび / D 仲間はずれの図）、
`cat`（seq / matrix / logic / scale / move / lateral / math / fermi）、`diff`（1〜3）、`title`、`hints`（1〜2）、`ex`（かいせつ）。
一覧での順番は「diff の小さい順 → ファイルに 書いた順」。**とちゅうに 足すと 番号が ずれる**（記録は id で 持つので 消えないが、「今日の1問」の わりあては 変わる）。

### 手作り（logic / scale / move / lateral / math）
```js
{ id, cat, diff, title, q: '問題文（\n で 改行）',
  type: 'choice', choices: [...], keys: [...]（省略可。check の返す値と くらべる 機械用の名前）, answer: 正解の番号,
  // または type: 'number', answer: 整数（0以上・6けたまで）, unit: '回', digits: 3（0 から始まる番号用）
  // または type: 'order', items: [...], answer: [items の番号を 正しい順に],
  fig: { grid: [4, 3] } | { slide: [3, 2] } | { tri6: 1 } | { calc: ['AB', '+BA', '-', 'CAC'] } | { lines: [[x1,y1,x2,y2]…], box: [200, 180] }（図・筆算・線の図。足すなら app.js の figHTML に）,
  hints: [...], ex: '…',
  check: function (H) { /* 総当たり・探索で 答えを 出して 返す。answer を 見ては いけない */ } }
```
`check` で 使える 部品（`js/engine.js`）：
- `H.product({a:[..], b:[..]})`・`H.perms([..])`・`H.ranks(['A','B',..])`（名前→順位。`w._order`＝順位順の名前）・`H.range(a,b)`
- `H.unique(worlds, [条件…], ask)`：条件を みたす 世界で `ask` の値が 1つだけ → その値（0こ・2こ以上は 例外）。**答えが 1つに 決まる 証明**。
- `H.say(worlds, view, prop, knows)`：「わかる／わからない」と 言った → 世界を しぼる（ぼうし・おでこの数の 問題）
- `H.bfs(start, next, goal, limit)`：最少手数（川わたり・水の はかり分け・ボタン操作）。できないときは −1
- `H.weighMin(n, 'heavy'|'light'|'either', 本物の数, 重い軽いも当てるか)`：天びんの 最少回数（n は 9 くらいまで）
- `H.sortMin(n, goal)`：くらべる 最少回数（n は 4 まで が 軽い）
- `H.triCount(lines)`：線分の 図の 中の 三角形の 数（「三角形は いくつ？」。図と 同じ 線分を わたす。more11.js）
- ファイルの 中の 部品（使うときは 写す）：`weighGen`（天びん・いっぱんの形。more6）／`jugs`・`ferry`・`bridge`（more6・more10）／`syl`（「かならず 言えるのは どれ？」。more9）／`latin4`（数字の ます。more11）

よい問題の めやす：①問題文だけで 条件が 全部 わかる ②答えが 数・選択で 1つ ③「思いこみ」が 1つ あり、かいせつで なっとく できる
④よく知られた問題を そのまま 写さない（型は 使ってよい。数・設定・たずね方を 変える）⑤「IQ」と 書かない。

### 数のならび（`js/puzzles/seq.js`）
`S(id, diff, rule, show, answer, hint, ex)`。rule は `HL.seq` の 規則：
arith(a,d) geom(a,r) quad(a,d,dd) cubic fib(a,b) trib prod muladd(a,m,c) alt(a1,d1,a2,d2) altops(a,[['*',2],['+',3]]) sq(k) cube(k) tri primes(k) primesq diffprimes(a) digsum(a) npow2 fact nn1(k) pow fibsq。
新しい規則は `HL.seq` に case を 足す。検証は「見せた数に 合う かんたんな規則（`HL.seqFits`）が 別の数を 出さないか」。出たら 見せる数を ふやすか 数を 変える。
仲間はずれの数：`O(id, diff, [5つの数], '性質の名前', 正解の番号, hint, ex)`。性質は `HL.numProps`。ほかの性質で 別の数が 仲間はずれに なると NG（/tmp で 乱数さがしを すると 早い）。

### 図形（`js/puzzles/matrix.js`）
タイルの属性：`s` 形 / `n` 個数(1〜6) / `f` ぬり(0,1,2) / `r` 向き(0〜7) / `b` 線8本のビット / `d` 点9つのビット / `p` 黒い点の位置(0〜7) / `q` 白い点の位置。
- マトリクス `M(id, diff, {属性: 規則}, hint, ex)`：`['const',v]` `['row',[3]]` `['col',[3]]` `['latin',[3],±1]` `['prog',base,dr,dc,mod]` `['rowop'|'colop','xor'|'or'|'and'|'add'|'sub',[[a,b]×3]]`
- ならび `G(id, diff, {属性: ['const',v]|['prog',base,step,mod]|['cycle',[..]]}, hint, ex)`
- 仲間はずれ `D(id, diff, [タイル…], 正解の番号, hint, ex)`
選択肢は id から 決まった乱数で 自動で 作る（id を 変えると 選択肢も 変わる）。`p` と `q` が 同じ位置に ならないように（検証で NG に なる）。
xor の問題は、1・2行目の どこかで 線が 重なるように（重ならないと or でも 読めて NG）。

### 概算（`js/puzzles/fermi.js`）
`F({id, diff, title, q, unit, value, model:[[ことば, 数]…], truth（実際の値・あれば）, hints, ex})`。選択肢は value の 1/100〜100倍（10倍きざみ）。`labels` で 書きかえ可。
実際の値が ある ものは 出どころを 確かめてから（統計は 年で 変わる）。

## 決めたこと・気をつけること
- 記録のキーは `hirameki.v1` だけ。ポータルの 許可リストは `hirameki.` の頭。
- **今日の1問（`HL.dailyId`・engine.js）**：問題ごとに `since`（「今日の1問」に 入りはじめる日）を 持つ。`HIRAMEKI.add(list, '2026-12-24')` の 2つ目の 引数（書かなければ 最初の 234問と 同じ `2026-12-23`）。
  - ある日の わりあては「その日までに 始まった 期（since）の 問題」だけで 決まる → **新しい問題に 公開日より 先の since を つければ、それより前の日は 1日も 変わらない**。
  - 最初の期（2026-12-23 の 1日だけ）は はじめの方式（hash % 数）。次の期からは「期の中で 全問を 1回ずつ」（id を 文字順 → 期の開始日と 周回の番号の 乱数で まぜる。1周するまで 同じ問題は 出ない）。
  - `tests/daily_golden.json` に 800日ぶんの わりあてを 保存。`node tools/verify.js` が くらべて、動いていたら NG。
    **問題を 足すとき**：新しいファイルの `SINCE` を「公開する日の 次の日 以降」に する → `node tools/verify.js --daily-golden`（前の期の日が 変わらないことを 確かめてから 書き直す）。
    同じ since の期に 足すと その期の わりあてが 全部 変わる（公開前なら `--daily-golden --force` で 書き直してよい。公開後は やらない）。
  - その日の とちゅうの人は 保存した id の まま。
- **ランダム**（分野えらびの 上）：まぜこぜ／かんたん（diff 1）／ふつう（2）／むずかしい（3）。全部の分野から 1問。さいきん 出た 40問（`store.recent`。プールの 半分まで）を さけ、まだ クリアしていない問題を 3回に 2回 えらぶ。記録・★は その問題に つく（ステージと 共通）。ひらく順（3問先まで）は 関係なし。
- 刻印：問題の画面は `data-kyuppo-play` で 隠す。ほかは キット 1.2.0 が よける。
- 問題数を 変えたら：`index.html` の description、ポータルの `catalog.json` の desc（「200問以上」）を 直す。
- **うごかして ためす**（`js/sims.js`）：川わたり（ferry）・つり橋（bridge）・水の はかり分け（jugs）の 問題に、画面で 実際に 動かせる 練習の わくを 出す。問題の id → 設定の 表に 足すだけ。答えは 自分で 入力（★には 関係しない・保存しない）。テストが 全部の 設定を 幅優先で 解いて、最少の 回数（分）が 問題の answer と 同じか 確かめる。いま 18問（M04 M09 M20 M21 M23 M68 M69 M94／S08 S09 S12 S23 S24 S54 S57 S63 S65 S70）。
- まだ：BGM／英語／おに・村人や 重さ制限の 川わたり（M05 M22 M44）を 動かす わく。

## パス・くわしく（かいせつを わかりやすく）
- **パス**（`#btn-pass`。問題の 画面に いつも 出る。ステージ・ランダム・今日の1問 共通）：答えと かいせつ（＋くわしく）を 見る。クリアには ならない（★0・`store.passed[id]=1`・一覧に「パス」の印・あとで 解けば クリアに なって 印は 消える）。
  今日の1問は 1回 たしかめる（もう1度 おす）→ `daily.done=true, pass=true`（遊んだ 日に 数える・その日は やり直せない）。「答えを見る」ボタンは やめて パスに まとめた（2回 まちがえると パスの 案内が 出る）。
- **くわしく**（`js/explain.js`。問題の id → 中身。問題ファイルは さわらない＝答え・今日の1問は 変わらない）。こたえ合わせの 画面の `<details>`。まちがい・パスの ときは はじめから ひらく。
  「▶ つぎへ」で 手順を 1つずつ 出し、その 手順の こまに 図が 動く（CSS transition）。`prefers-reduced-motion` の 端末は 全部の 手順＋最後の こまを 動かさずに 出す。
  - `idea`（考え方の カギ）・`steps`（2つ以上。初心者に わかる 短い 文。式より「なぜ」）・`table`（1行目と 1列目が 見出し）・`tableAt`（手順ごとに 強調する 行）・`note`・`bars`（動かない 帯）
  - `viz: { type: 'bars', max, frames: [{ label, rows: [[名前, [[ことば, 量, 強調]…]]…] }…], at: [手順→こまの番号] }`：帯が のびちぢみ（量の くらべ・へる ふえる・バケツ）。行・区切りの 数は こまごとに ちがって よい（ない 所は 幅 0）。
  - `viz: { type: 'grid', frames: [{ label, n, key }…], at }`：100ますの 図（%・わりあい。T113 キノコが 見本）。
  - 部品（手順を 実際に 動かして 文と 図を 作る。まちがった 手順は 例外）：`jug(caps, ops, goal, idea)`（水の はかり分け）・`bridge(times, moves, total, idea)`（つり橋）。
  - 新しい 図の 種類を 足すとき：`app.js` の `vizHTML`（こま → HTML。**どの こまも 同じ 数・同じ 順の 要素**に する。`moreSet` が class・style・文字だけ 入れかえて 動かす）＋ `css` の `.viz-*` ＋ `verify.js` の 形の チェック。
  - 検証：`verify.js` が 形（id・steps・表の 列数・at の 数）を 見る。テストは 全部の「くわしく」を 320px で 最後の 手順まで 進めて はみ出しを 見る。**数字は 書く人が 確かめる**（問題の ex・check と 合わせる）。
  - **動く 図 第2弾（2026-12-23 夜）**：`viz.type` に `scene`・`tiles` を 追加。
    - `scene`：`{ type:'scene', box:[幅, 高さ], frames:[{ label, items:{ 名前:[x, y, 幅, 高さ, 文字, class, 回転(度), 文字の大きさ] } }], at }`（単位は box。文字の 大きさは cqw に 直す）。
      どの こまも 同じ 部品（名前）を 持つように 描かれ、ない 部品は 近くの こまの 位置で 消える（off）。位置・大きさ・回転・色が transition で 動く。class は css の `.sc.*`（coin / beam / pan / bank / river / boat / who / box / dif / face / cell / seg / txt …）。
      回転した 部品は 中心が box の 中に あれば よい（verify.js）。
    - `tiles`：`{ type:'tiles', frames:[{ label, cells:[タイル|null…], cols, hl:[強調], dim:[うすく], tags:[下の 名前] }] }`。`HL.tileSVG` で 描く。
  - **部品**（`js/explain2.js` の `HIRAMEKI.explainParts`。手順を 実際に 動かし、きまり違反・答えと ちがう 結果は 例外 → verify NG）：
    `scale`（天びん：皿が かたむき、コインが 皿⇔机。かたむきは 例の 世界の 重さから 計算、候補を 色で：cand だいだい・ok 灰・fake 赤。worlds を わたせば 何でも／mode で ニセモノ 1まい）・
    `banks`（岸と ボート：check で 残した 岸を、boatCheck で ボートの 中を 調べる。`ferry(id, moves)` は js/sims.js の 設定を そのまま 使う。つり橋も これで 描く＝`bridgeViz2`）・
    `slide`（スライドパズル）・`hanoi`（円ばんの 塔。`hanoiGen`・groups で 何手かずつ まとめる）・`frogs`（カエル。最少手を 幅優先で さがす）・`lights`（あかり）・
    `fill`（数字の ます：入れる たびに 行・列・部屋の 重なりを 調べ、★ ＝ 答え）・`roll`（サイコロ：盤の 上を 動き、上と まわりの 目が 変わる）・`net`（展開図：底 → かべ → 上から 見た 形 → 向かいあう 面を 同じ 色）。
    三角形を 数える 問題（fig.lines が ある「三角形は いくつ？」）は 線の 交わりから 全部の 三角形を 作り、大きさごとに 例を 赤で（答えと 数を 照合）。
    水の はかり分けは `HIRAMEKI.explainJug`（init で はじめの 量）、つり橋の 表は `HIRAMEKI.explainBridge`。
  - **規則から 自動**（`js/explain-auto.js`。手で 書いた ものが ない 問題だけ。`HIRAMEKI.moreAuto` に 種類）：数のならび（差・差の差・差の差の差・1つおきの 2色・前の 2〜3つ・「n番目の 式」）・仲間はずれの数（性質を 箱の 下に）・
    図形マトリクス（属性ごとに 行・列を 強調＋名前）・図形のならび・仲間はずれの図（4つが そろう 属性を さがす）・概算（model を 1つずつ かけ、けたの 帯）。新しい 規則（HL.seq の case）を 足したら `seqMore` にも 説明を 足す（ないと 例外）。
  - 読みこむ 順：`sims.js → explain.js → explain2.js → explain3〜7.js → explain-auto.js`（index.html・verify.js。新しい ファイルは 両方に 足す）。
  - explain3（数理・論理 ふつうの 残り）・explain4（数理 かんたん）・explain5（論理 かんたん。犯人さがしの `culprit`・正直者と うそつきの `knights` が 仮定の 表を 計算で 作る）・explain6（天びん・移動 かんたん。explain2 の 部品）・explain7（ひらめき かんたん）。どれも `need(id, 値)` で 答えと 照合。
  - 「数の きまり」（table.js）は explain-auto.js が 規則から 自動（組ごとに 式・1組目だけ 合う かんたんな きまりの わなも 見せる・字幕 caps も 自動。式は `HIRAMEKI.tableRule` で 照合）。新しい 規則を 使ったら explain-auto.js の `F` に 式を 足す（ないと 例外）。
  - さいごの そなえ（explain-auto.js の 最後）：手で 書いた ものが ない 問題は、ex を 文ごとの 手順に して 仮の くわしく を 作る（`HIRAMEKI.moreBasic`。verify.js の「仮 n」）。いまは 0。問題を 足したら ここが ふえるので、手で 書く。
- **くわしく：836 / 836 問（100%・仮 0）**（2026-12-24 夕）。
- **自動で 再生**（app.js の morePlay など。どの 図の 種類でも 同じ 仕組み）：
  - 画面＝図（viz）＋ 図の 中の 字幕（`.more-cap`。手順ごとの 短い 説明 25字 まで）。図が ない 問題は 字幕だけの「舞台」（手順 n / N）。下に 手順の 全文（いつでも 読める）。
  - 字幕：`m.caps`（手で 書く。steps と 同じ 数・25字 まで。verify が 見る）が あれば それ、なければ `autoCap`（式・→ の ある 文 → 短い 文 → 「、」で 区切った 式の ある 部分 → 先頭＋…）。全体の 約 1割が「…」で 切れる → 気になる 問題は caps を 書く。
  - 操作：◀ 1つ もどる・▶ 自動で 再生／⏸ 止める・↺ はじめから・再生の バー（range。目もり つき・ドラッグ／タップ／←→ で どの 手順にも 行ける）・図を タップ（Space/Enter）で 一時停止／再生。最後の 手順で 止まる。
  - 1手順の 時間 `moreDur(文, 字幕)` ＝ 1.7秒＋字幕 1字 0.15秒＋全文 1字 0.02秒（2.6〜8秒）。バーの 下の 黄色い 線が その 手順の のこり 時間。
  - 止まる とき：⏸・「くわしく」を とじる・画面を はなれる（次の 問題など）・タブを かくす。保存は しない。
  - 動きを減らす：再生・バーは 出さない。全部の 手順と 最後の こま・最後の 字幕を 動かさずに 出す（図の ない 問題は 舞台も 出さない）。
  - テスト用：`Hirameki.moreRate(10)`（はやおくり）・`moreCap`・`morePlaying()`。
- **字幕（chunk 2・2026-12-24 夜）**：自動の 字幕づくりは `HIRAMEKI.autoCap`（explain-auto.js。app.js・verify.js が 同じ ものを 使う）。部品の 決まった 文（水・展開図・マトリクス・数列）は 形で 短く する。
  それでも「…」で 切れる 手順は `js/explain-caps.js`（`CAPS[id] = { 手順の 番号: '字幕' }`）に 手で 書く。いま 切れる 字幕は 0（verify.js が NG に する）。問題や 手順を 足したら verify の 字幕 NG を 見て ここに 足す。
- **図（chunk 2）**：図が ない 問題で 表が あれば 表を 画面の 中に（行が 光る）。`HIRAMEKI.explainParts.strip`（explain8：ますの 列。9こ 以上は 2段）・`tree`（explain9：確率の 木。根 → 1回目 → 2回目、当てはまる 道を 赤・合計を 分数で 照合）。
  explain8（かんたんの ひらめき・論理）・explain9（かんたんの 数理・天びん・移動、確率の 木 7問）・explain10（ふつうの ひらめき）・explain11（ふつうの 論理）。かんたん（diff 1）は 全問 図か 表 あり。
  いま：図 563・表だけ 161・図も 表も ない 112（数理 ふつう 47・むずかしい 21／移動 ふつう 17／ひらめき 13／論理 むずかしい 7／天びん 7）。
- **のこり（chunk 3 以降）**：①上の 112問に 図（strip・帯・木で だいたい 描ける）。②確率の 木を 3回 目まで（T34・A218 は 3回 投げる・生まれる）、A34・A127・A120 にも。③字幕の 手書きを ふやす（自動でも 切れないが、手で 書く 方が わかりやすい ものが ある）。

## いまの 数（node tools/verify.js の 最後に 出る）
836問：手作り 643（論理 113・天びん 56・移動 71・ひらめき 127・数理 202・概算 52・数の きまり 22）＋ 規則から作る 193（数のならび 112・図形 81）。
ファイル：logic / scale / move / lateral / math / fermi（第1弾）、more1（第2弾）、more2（第3弾）、
more3（ひらめき）・more4（数理）・more5（論理）・more6（天びん・移動）・more7（概算）・more8（第5弾）・more9（第6弾。「かならず 言えるのは どれ？」の 部品 `syl` も ここ）・more10（第7弾）・more11（第8弾。図の 三角形・数字の ます・暗号）・more12〜more16（第9〜13弾。more15・16＝サイコロを ころがす `roll`・展開図 `opposite`・一筆書き `euler`・ナンプレ `sudoku4`・親せき `rel`）・table（数の きまり。`RULES` の 一覧で 別解を 調べる）・seq2 / seq3 / matrix2 / matrix3（規則 第2・3弾）＝ since 2026-12-24、seq / matrix（規則）。
`/tmp` で 使った さがし方（のこしていない）：①仲間はずれの数＝乱数で 5つ えらび `HL.oddOut` が 1つだけに なる組 ②条件推理＝手がかりの ひな型（文と 関数の 組）を 乱数で 3〜6こ 組み、`H.unique` が 通って「どの手がかりも 必要」な組
③数当て（ヒット＆ブロー）・半分だけ 当たる 予想・うそつきの人数つき 犯人当て＝乱数で 作って 答えが 1つの もの ④天びん＝`weighGen`（more6.js。ありうる 重さの ならびを 全部 わたす）で 回数を 出してから 問題に する。
かいせつに 手順を 書いた ものは、その手順を 実際に 動かして 確かめた（ホットケーキ・バケツ・川わたり・あかり）。

## 磨き（KYUPPO WORKS 設定書 v1・2026-12-24）
- 色：脳トレの 落ちついた 家族（`css/lab-art.css`：紙 #F6F4EE・うすい 方眼・墨 #23262E・群青 #2F4A8A。黄は ★と 主役の ボタンだけ）。タイトルの 電球の 線も 墨／群青
- キュッポ（案内役・リグ `js/kyuppo-rig.js`＝brand の 写し。`<img data:>` で 入れるので 文字に「1」が まざらない）：
  タイトル＝ふつう（ふわふわ・3.8 秒ごと まばたき）／問題の HUD＝考える 間 focused・ヒント wink・まちがい worried＋flinch（2.2 秒で focused に もどる）／
  こたえ合わせ＝★3 proud・★2 excited・★1／おしい happy（cheer）・パス wink・まちがい worried／くわしく＝「考え方の カギ」の 横に focused（ふわふわ）。動きを減らす では 動かない
- 曲：`audio/lab.m4a`「ひらめきの 小部屋」（D・92 BPM・62.6 秒・エレピ／マレット／セレスタ・8小節ごとに ひらめきの「ぴん」）。作曲 `tools/music/polish4_tracks.py`（lab）。kyu-music.js（vol 0.13＝小さめ）
- スイッチ：タイトルに「曲 オン／オフ」（`settings.bgm`。音 オフの ときは 押せない）。音 オフ＝ぜんぶ 消す／曲 オフ＝曲だけ
- 効果音：master 0.45・4家族（`js/sound.js`）。正解の ファンファーレ中は 曲を 小さく。iOS：audioSession playback・interrupted も 次の タップで resume
- 写真：`shots/polish/`（前後 7場面＋contact_sheet.png。`python3 tools/polish/shots.py`）。テスト：`tests/test_polish.py`

## ✏️ メモ・大きな キュッポ（2026-12-24 夜）
- **メモ**（`js/memo.js`・HUD の「✏️ メモ」）：問題の 上の すきとおった canvas（p-body の 中・スクロール ぶんも ふくむ 大きさ・DPR 2 まで）。pointer events・2次曲線で なめらか。
  道具（ペン／消しゴム＝destination-out／全部けす／とじる）は 下の バーの 位置に 出る（そのあいだ ヒント・パス・こたえる は かくれる）。Esc で とじる。
  とじても 書いた ものは 見えた まま（指は 通す＝選択肢を おせる）。次の 問題で 消える（startPuzzle → HiramekiMemo.reset）。保存しない。計算機は 入れない（考える 力の ため）。
- **考える キュッポ**：HUD から 問題カードの 右上へ（74px・float で 文が 回りこむ）。問題が 始まると ぽん（.pop 1秒）、7秒ごとに 首かしげ、ふきだし「むむっ／…」（ヒント「ヒント！」・まちがい「あれっ？」）。動きを減らす では 動かない。
