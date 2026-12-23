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

## いまの 数（node tools/verify.js の 最後に 出る）
836問：手作り 643（論理 113・天びん 56・移動 71・ひらめき 127・数理 202・概算 52・数の きまり 22）＋ 規則から作る 193（数のならび 112・図形 81）。
ファイル：logic / scale / move / lateral / math / fermi（第1弾）、more1（第2弾）、more2（第3弾）、
more3（ひらめき）・more4（数理）・more5（論理）・more6（天びん・移動）・more7（概算）・more8（第5弾）・more9（第6弾。「かならず 言えるのは どれ？」の 部品 `syl` も ここ）・more10（第7弾）・more11（第8弾。図の 三角形・数字の ます・暗号）・more12〜more16（第9〜13弾。more15・16＝サイコロを ころがす `roll`・展開図 `opposite`・一筆書き `euler`・ナンプレ `sudoku4`・親せき `rel`）・table（数の きまり。`RULES` の 一覧で 別解を 調べる）・seq2 / seq3 / matrix2 / matrix3（規則 第2・3弾）＝ since 2026-12-24、seq / matrix（規則）。
`/tmp` で 使った さがし方（のこしていない）：①仲間はずれの数＝乱数で 5つ えらび `HL.oddOut` が 1つだけに なる組 ②条件推理＝手がかりの ひな型（文と 関数の 組）を 乱数で 3〜6こ 組み、`H.unique` が 通って「どの手がかりも 必要」な組
③数当て（ヒット＆ブロー）・半分だけ 当たる 予想・うそつきの人数つき 犯人当て＝乱数で 作って 答えが 1つの もの ④天びん＝`weighGen`（more6.js。ありうる 重さの ならびを 全部 わたす）で 回数を 出してから 問題に する。
かいせつに 手順を 書いた ものは、その手順を 実際に 動かして 確かめた（ホットケーキ・バケツ・川わたり・あかり）。
