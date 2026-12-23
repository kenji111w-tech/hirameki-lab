/* 追加の 手作り問題（第7弾）：天びん・移動・ひらめき・数理・論理。形は NOTES.md を 見てください。「今日の1問」には 2026-12-24 から 入る。 */
(function (root) {
  'use strict';
  var SINCE = '2026-12-24';
  function jugs(H, caps, target) {
    return H.bfs(caps.map(function () { return 0; }), function (s) {
      var o = [], i, j, t;
      for (i = 0; i < s.length; i++) { t = s.slice(); t[i] = caps[i]; o.push(t); t = s.slice(); t[i] = 0; o.push(t); for (j = 0; j < s.length; j++) if (i !== j) { var m = Math.min(s[i], caps[j] - s[j]); if (m > 0) { t = s.slice(); t[i] -= m; t[j] += m; o.push(t); } } }
      return o;
    }, function (s) { return s.indexOf(target) >= 0; }, 60);
  }
  function ferry(H, n, bad, cap) {
    var full = (1 << n) - 1, safe = function (m) { return !bad.some(function (b) { return (m >> b[0] & 1) && (m >> b[1] & 1); }); };
    return H.bfs([full, 1], function (s) {
      var o = [], here = s[1] ? s[0] : full ^ s[0];
      for (var sub = 0; sub <= full; sub++) { if ((sub & here) !== sub) continue; var c = 0; for (var i = 0; i < n; i++) c += sub >> i & 1; if (c > cap) continue; var left = s[1] ? s[0] ^ sub : s[0] | sub; if (safe(s[1] ? left : full ^ left)) o.push([left, 1 - s[1]]); }
      return o;
    }, function (s) { return s[0] === 0; }, 60);
  }
  function bridge(ts, cap) {
    var n = ts.length, full = (1 << n) - 1, dist = {}, pq = [[0, full, 1]]; dist[full + ',1'] = 0;
    while (pq.length) {
      pq.sort(function (a, b) { return a[0] - b[0]; }); var cur = pq.shift(), d = cur[0], mask = cur[1], side = cur[2];
      if (mask === 0) return d; if (d > dist[mask + ',' + side]) continue;
      var here = side ? mask : full ^ mask;
      for (var sub = 1; sub <= full; sub++) { if ((sub & here) !== sub) continue; var c = 0, t = 0; for (var i = 0; i < n; i++) if (sub >> i & 1) { c++; t = Math.max(t, ts[i]); } if (c > cap) continue; var nm = side ? mask ^ sub : mask | sub, k = nm + ',' + (1 - side); if (!(k in dist) || dist[k] > d + t) { dist[k] = d + t; pq.push([d + t, nm, 1 - side]); } }
    }
    return -1;
  }
  root.HIRAMEKI.add([
    /* ---------- 天びん・計量 ---------- */
    {
      id: 'S60', cat: 'scale', diff: 1, title: '箱の 重さ',
      q: '同じ 重さの 玉が たくさん あります。箱に 玉を 3こ 入れて はかると 500g、5こ 入れて はかると 700g でした。\n\n箱だけの 重さは 何g？',
      type: 'number', answer: 200, unit: 'g',
      hints: ['玉を 2こ ふやしたら、何g ふえた？'],
      ex: '玉 2こで 200g ふえたので、玉は 1こ 100g。3こで 300g だから、箱は 500−300＝200g。',
      check: function (H) { return H.unique(H.product({ b: H.range(1, 400), box: H.range(0, 700) }), [function (w) { return 3 * w.b + w.box === 500; }, function (w) { return 5 * w.b + w.box === 700; }], function (w) { return w.box; }); }
    },
    {
      id: 'S61', cat: 'scale', diff: 1, title: 'つりあう モビール',
      q: 'まん中を 糸で つった ぼうが あります。おもりを つるすと、「おもりの こ数 × まん中からの 目もり」が 左右で 同じに なった とき つりあいます。\n\n左の「3」の 目もりに おもりを 2こ つるしました。\n\n右の「2」の 目もりに、同じ おもりを 何こ つるせば つりあう？',
      type: 'number', answer: 3, unit: 'こ',
      hints: ['左は 2こ×3＝6。右も 6 に する。'],
      ex: '左は 2×3＝6。右は □×2＝6 なので 3こ。まん中に 近い ところほど、たくさん つるさないと つりあいません。',
      check: function (H) { return H.unique(H.range(1, 20), [function (n) { return n * 2 === 2 * 3; }], function (n) { return n; }); }
    },
    {
      id: 'S62', cat: 'scale', diff: 1, title: '3つの 石を 重い順に',
      q: '重さが 全部 ちがう 3つの 石が あります。天びんに 1つずつ のせて、どちらが 重いかを くらべます。\n\n3つを 重い順に かならず ならべるには、最少で 何回 くらべれば よい？',
      type: 'number', answer: 3, unit: '回',
      hints: ['A と B、B と C を くらべて「A ＞ B」「C ＞ B」と なったら、A と C は どちらが 重い？'],
      ex: '2回で すむ ことも あります（A ＞ B、B ＞ C なら 決まり）。でも「A ＞ B」「C ＞ B」の ように なると、A と C を くらべる 3回目が 必要。ならび方は 6通りで、2回の 結果は 4通り しか ないので、かならず 決めるには 3回 いります。',
      check: function (H) { return H.sortMin(3, function (set) { return set.length === 1; }); }
    },
    {
      id: 'S63', cat: 'scale', diff: 2, title: '5L と 7L で 4L',
      q: '5L の バケツと 7L の バケツが あります（目もりは なし）。水は 川から いくらでも くめます。\n\nできるのは「満タンに くむ」「全部 すてる」「一方から もう一方へ、入るだけ 移す」の 3つ（どれも 1回）。\n\nどちらかの バケツに ちょうど 4L を 作るには、最少で 何回？',
      type: 'number', answer: 6, unit: '回',
      hints: ['7L から 5L を くみ出すと 2L 残る。', 'その 2L を 5L の バケツに 入れておくと、次は あと 3L しか 入らない。'],
      ex: '①7L を くむ ②5L へ 移す（7L に 2L）③5L を すてる ④2L を 5L の バケツへ ⑤7L を くむ ⑥5L の バケツへ 入るだけ（3L）移す。7L の バケツに 4L 残ります。6回。',
      check: function (H) { return jugs(H, [5, 7], 4); }
    },
    {
      id: 'S64', cat: 'scale', diff: 2, title: '10まいに なると',
      q: '見た目が 同じ コインの 中に、1まいだけ 少し 重い ニセモノが あります。9まいの ときは、天びん 2回で かならず 見つけられます。\n\nでは、コインが 10まいの とき、かならず 見つけるには 最少で 何回？',
      type: 'number', answer: 3, unit: '回',
      hints: ['1回 はかると、候補は「左の皿・右の皿・のせなかった 山」の 3つに 分かれる。', '10まいを 3つの 山に 分けると、どこかの 山は 4まい 以上。残り 1回で 4まいは むり。'],
      ex: '10まいを 3つの 山に 分けると、いちばん 大きい 山は 4まい 以上。運が 悪いと そこに ニセモノが あり、残り 1回では 3まいまでしか 調べられません。1まい ふえた だけで 3回 必要に なります。',
      check: function () {
        var memo = {}; function can(m, k) { if (m <= 1) return true; if (k === 0) return false; var key = m + ',' + k; if (key in memo) return memo[key]; var r = false; for (var a = 1; 2 * a <= m && !r; a++) if (can(a, k - 1) && can(m - 2 * a, k - 1)) r = true; return (memo[key] = r); }
        for (var k = 0; k < 8; k++) if (can(10, k)) return k;
      }
    },
    {
      id: 'S65', cat: 'scale', diff: 3, title: '7L と 10L で 9L',
      q: '7L の バケツと 10L の バケツが あります（目もりは なし）。水は 川から いくらでも くめます。\n\nできるのは「満タンに くむ」「全部 すてる」「一方から もう一方へ、入るだけ 移す」の 3つ（どれも 1回）。\n\nどちらかの バケツに ちょうど 9L を 作るには、最少で 何回？',
      type: 'number', answer: 10, unit: '回',
      hints: ['10L から 7L を くみ出すと 3L 残る。これを くり返すと、7L の バケツの「あき」が 変わっていく。', '3L → 6L と ためていき、最後に 10L から 1L だけ 移す。'],
      ex: '①10L を くむ ②7L へ（10L に 3L）③7L を すてる ④3L を 7L へ ⑤10L を くむ ⑥7L へ 4L 移す（10L に 6L）⑦7L を すてる ⑧6L を 7L へ ⑨10L を くむ ⑩7L へ 1L 移す。10L の バケツに 9L。10回です。',
      check: function (H) { return jugs(H, [7, 10], 9); }
    },
    {
      id: 'S66', cat: 'scale', diff: 3, title: '8この おもりを 4こずつ',
      q: '1g・2g・3g・4g・5g・6g・7g・8g の おもりが 1こずつ あります。\n\nこれを 4こずつ 左右の皿に のせて、天びんを つりあわせます。\n\n分け方は 何通り？（左右を 入れかえた だけの ものは 同じと 数える）',
      type: 'number', answer: 4, unit: '通り',
      hints: ['全部で 36g。片方の皿は 18g。', '8g が のっている 皿を 考える。残り 3こで 10g：(1,2,7) (1,3,6) (1,4,5) (2,3,5)。'],
      ex: '片方は 18g。8g の ある 皿の 残り 3こは 合わせて 10g で、(1,2,7)・(1,3,6)・(1,4,5)・(2,3,5) の 4通り。8g は かならず どちらかの 皿に あるので、これで 全部。4通りです。',
      check: function () { var c = 0; for (var m = 0; m < 256; m++) { var n = 0, s = 0; for (var i = 0; i < 8; i++) if (m >> i & 1) { n++; s += i + 1; } if (n === 4 && s === 18) c++; } return c / 2; }
    },
    {
      id: 'S67', cat: 'scale', diff: 3, title: '重い 2つを えらぶ',
      q: '重さが 全部 ちがう 5つの 石が あります。天びんに 1つずつ のせて、どちらが 重いかを くらべます。\n\n「重い方から 2つ」を かならず えらび出すには、最少で 何回 くらべれば よい？（その 2つの どちらが 重いかは わからなくて よい）',
      type: 'number', answer: 5, unit: '回',
      hints: ['いちばん 重い 1つ だけ なら 4回。', '勝ちぬき戦の ように くらべると、2番目は「1番に 負けた 石」の 中に いる。'],
      ex: '4回では、いちばん 重い 1つを 決めるので せいいっぱい。うまく くらべる 順を えらぶと、5回で「重い 2つ」が 決まります（1番と 2番の 順まで 決めるには 6回 いります）。',
      check: function (H) { return H.sortMin(5, function (set) { var top = function (p) { return [p.indexOf(4), p.indexOf(3)].sort().join(); }, a = top(set[0]); return set.every(function (p) { return top(p) === a; }); }); }
    },
    /* ---------- 移動・手数 ---------- */
    {
      id: 'M60', cat: 'move', diff: 1, title: '3けたの ダイヤル錠',
      q: '0〜9 の 数字が ぐるっと 1周 ならんだ ダイヤルが 3つ ある 錠が あります（9 の 次は 0）。どの ダイヤルも、1回の 操作で 1目もり（前か 後ろ）回せます。\n\nいまの 表示は「000」。これを「259」に するには、最少で 何回 回す？',
      type: 'number', answer: 8, unit: '回',
      hints: ['0 → 9 は、9回 進める？ それとも…'],
      ex: '百の位は 0 → 2 で 2回、十の位は 0 → 5 で 5回（前でも 後ろでも 同じ）。一の位は 0 → 9 ですが、後ろへ 1回 回せば 9。2＋5＋1＝8回。',
      check: function (H) { return H.bfs('000', function (s) { var o = []; for (var i = 0; i < 3; i++)[1, 9].forEach(function (d) { o.push(s.slice(0, i) + (+s[i] + d) % 10 + s.slice(i + 1)); }); return o; }, function (s) { return s === '259'; }, 30); }
    },
    {
      id: 'M61', cat: 'move', diff: 1, title: 'キングの 散歩',
      q: 'チェスの キングは、たて・よこ・ななめの となりの ますへ 1ます 進めます。\n\n8×8 の 盤の 左下の かどに いる キングが、「右へ 7ます・上へ 4ます」はなれた ますへ 行くには、最少で 何回 動く？',
      type: 'number', answer: 7, unit: '回',
      hints: ['ななめに 動くと、右と 上に 同時に 進める。'],
      ex: 'ななめに 4回 進むと「右 4・上 4」。あと 右へ 3回。合わせて 7回。右へは 1回に 1ます しか 進めないので、7回より 少なくは できません（7＋4＝11回 では ない）。',
      check: function (H) { return H.bfs([0, 0], function (s) { var o = []; for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) { if (!dx && !dy) continue; var x = s[0] + dx, y = s[1] + dy; if (x >= 0 && x < 8 && y >= 0 && y < 8) o.push([x, y]); } return o; }, function (s) { return s[0] === 7 && s[1] === 4; }, 30); }
    },
    {
      id: 'M62', cat: 'move', diff: 2, title: '1円・4円・5円 の国',
      q: 'ある国の コインは 1円・4円・5円の 3種類だけ。どれも たくさん 持っています。\n\nちょうど 8円を はらうとき、コインは 最少で 何まい？',
      type: 'number', answer: 2, unit: 'まい',
      hints: ['大きい コインから 使うと 5＋1＋1＋1 で 4まい。もっと 少なく できる。'],
      ex: '4円＋4円 で 2まい。「大きい コインから 使う」と 5＋1＋1＋1 の 4まいに なります。コインの 種類に よっては、大きい 方から 使うのが 最少とは かぎりません。',
      check: function (H) { return H.bfs(0, function (s) { return [1, 4, 5].map(function (c) { return s + c; }).filter(function (x) { return x <= 8; }); }, function (s) { return s === 8; }, 20); }
    },
    {
      id: 'M67', cat: 'move', diff: 2, title: '「＋5」と「÷3」の 電卓',
      q: 'ふしぎな 電卓には「＋5」と「÷3（画面が 3 の倍数の ときだけ 押せる）」の 2つの ボタンしか ありません。いま 画面は「1」。\n\n画面を「4」に するには、最少で 何回 ボタンを 押す？',
      type: 'number', answer: 5, unit: '回',
      hints: ['1 → 6 → 2。小さく できるのは 3 の倍数の ときだけ。', '4 に なる 直前は「12 ÷ 3」。12 は 7＋5。'],
      ex: '1 →(＋5) 6 →(÷3) 2 →(＋5) 7 →(＋5) 12 →(÷3) 4。5回。＋5 だけでは 1・6・11 … と 進んで 4 を 通りません。',
      check: function (H) { return H.bfs(1, function (s) { return [s + 5].concat(s % 3 === 0 ? [s / 3] : []).filter(function (x) { return x < 500; }); }, function (s) { return s === 4; }, 40); }
    },
    {
      id: 'M72', cat: 'move', diff: 2, title: '「×3」と「＋4」の 電卓',
      q: 'ふしぎな 電卓には「×3」と「＋4」の 2つの ボタンしか ありません。いま 画面は「1」。\n\n画面を ちょうど「61」に するには、最少で 何回 ボタンを 押す？',
      type: 'number', answer: 5, unit: '回',
      hints: ['61 から 逆に たどる。61 は 3 で わり切れないので、最後は「＋4」。', '57 ← 19 ← 15 ← 5 ← 1。'],
      ex: '逆から：61 ←(＋4) 57 ←(×3) 19 ←(＋4) 15 ←(×3) 5 ←(＋4) 1。つまり ＋4・×3・＋4・×3・＋4 の 5回。',
      check: function (H) { return H.bfs(1, function (s) { return [s * 3, s + 4].filter(function (x) { return x <= 61; }); }, function (s) { return s === 61; }, 40); }
    },
    {
      id: 'M63', cat: 'move', diff: 2, title: 'ヘビ・カエル・ナメクジ',
      q: '旅人が ヘビ・カエル・ナメクジ を つれて 川を わたります。ボートには 旅人のほかに 1ぴきしか のせられません。\n\n旅人が そばに いないと、ヘビは カエルを 食べ、カエルは ナメクジを 食べ、ナメクジは ヘビを とかして しまいます（三すくみ）。\n\n3びきを 無事に 向こう岸へ 運ぶには、ボートは 最少で 何回 川を わたる？',
      type: 'choice', choices: ['3回', '5回', '7回', 'どう やっても できない'], keys: ['3', '5', '7', 'no'], answer: 3,
      hints: ['最初に 1ぴき のせて 出ると、こちら岸に 残るのは どの 2ひき？', 'どの 2ひきを えらんでも、いっしょに 残せない。'],
      ex: '3びきは、どの 2ひきを 残しても どちらかが やられて しまいます。ボートに 1ぴきしか のせられないと、最初の 1回で かならず 2ひきが 残るので、できません。（2ひき のせられる ボートなら 3回で わたれます）',
      check: function (H) { var d = ferry(H, 3, [[0, 1], [1, 2], [2, 0]], 1); if (ferry(H, 3, [[0, 1], [1, 2], [2, 0]], 2) !== 3) throw new Error('2ひき乗りの 回数が ちがう'); return d === -1 ? 'no' : String(d); }
    },
    {
      id: 'M64', cat: 'move', diff: 2, title: '「＋6」と「−9」の 電卓',
      q: 'ふしぎな 電卓には「＋6」と「−9」の 2つの ボタンしか ありません（画面は マイナスの 数に なっても かまいません）。いま 画面は「0」。\n\n画面を ちょうど「20」に するには、最少で 何回 ボタンを 押す？',
      type: 'choice', choices: ['5回', '7回', '9回', '何回 押しても できない'], keys: ['5', '7', '9', 'no'], answer: 3,
      hints: ['0 → 6 → 12 → 3 → 9 → 15 …。出てくる 数に 共通点は？', '6 も 9 も 3 の倍数。'],
      ex: '6 を 足しても 9 を 引いても、3 の倍数は 3 の倍数の まま。0 から 始めると ずっと 3 の倍数なので、3 の倍数で ない 20 には なりません。（21 なら 6回で なります）',
      check: function (H) {
        var res = { 0: 1 }, chg = true; while (chg) { chg = false; Object.keys(res).forEach(function (r) { [(+r + 6) % 3, ((+r - 9) % 3 + 3) % 3].forEach(function (q) { if (!res[q]) { res[q] = 1; chg = true; } }); }); }
        var d = H.bfs(0, function (s) { return [s + 6, s - 9].filter(function (x) { return Math.abs(x) < 600; }); }, function (s) { return s === 20; }, 250);
        if (!res[20 % 3] && d === -1) return 'no'; return String(d);
      }
    },
    {
      id: 'M65', cat: 'move', diff: 2, title: 'ビショップの 行き先',
      q: 'チェスの ビショップは、ななめに 何ますでも 進めます（とちゅうで 向きは 変えられない）。\n\n8×8 の 盤の 左下の かどに いる ビショップが、「右はしの 列の、下から 7番目の ます」へ 行くには、最少で 何回 動く？',
      type: 'choice', choices: ['2回', '3回', '4回', '何回 動いても 行けない'], keys: ['2', '3', '4', 'no'], answer: 3,
      hints: ['盤を 白黒の 市松もように ぬると、ななめに 動く ビショップは…', '左下の かどと、行き先の ますは 同じ色？'],
      ex: '市松もように ぬると、ビショップは ずっと 同じ色の ますに しか 行けません。左下の かどと「右はしの 列の 下から 7番目」は ちがう色（右へ 7・上へ 6 で、合わせて 奇数ます はなれている）。何回 動いても 行けません。',
      check: function (H) {
        var d = H.bfs([0, 0], function (s) { var o = [];[[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (v) { for (var k = 1; k < 8; k++) { var x = s[0] + v[0] * k, y = s[1] + v[1] * k; if (x >= 0 && x < 8 && y >= 0 && y < 8) o.push([x, y]); } }); return o; }, function (s) { return s[0] === 7 && s[1] === 6; }, 20);
        return d === -1 ? 'no' : String(d);
      }
    },
    {
      id: 'M66', cat: 'move', diff: 2, title: 'いちばん 大きい 円ばんが 動くとき',
      q: '大きさの ちがう 4まいの 円ばんが、3本の くいの 1本に 大きい順に 積んで あります。1回に 1まいずつ、上の 円ばんを 別の くいへ 動かせます（小さい 円ばんの 上に 大きい 円ばんは 置けない）。\n\n4まい 全部を 別の くいへ 移す、いちばん 手数の 少ない やり方（15回）で、「いちばん 大きい 円ばん」が 動くのは 何回目？',
      type: 'number', answer: 8, unit: '回目',
      hints: ['いちばん 大きい 円ばんを 動かす 前に、上の 3まいを 全部 どかさないと いけない。', '3まいを 別の くいへ 移すには 7回。'],
      ex: '上の 3まいを 別の 1本に 移すのに 7回。8回目に いちばん 大きい 円ばんが 動き、残りの 7回で 3まいを その上に もどします。7＋1＋7＝15回の ちょうど まん中です。',
      check: function () { var idx = 0, at = []; (function mv(n, a, b, x) { if (!n) return; mv(n - 1, a, x, b); idx++; if (n === 4) at.push(idx); mv(n - 1, x, b, a); })(4, 0, 2, 1); if (at.length !== 1 || idx !== 15) throw new Error('手順が ちがう'); return at[0]; }
    },
    {
      id: 'M68', cat: 'move', diff: 3, title: 'タカ・ヘビ・カエル・バッタ・草',
      q: '農夫が タカ・ヘビ・カエル・バッタ・草の たば を 持って 川を わたります。ボートには 農夫のほかに 2つまで のせられます。\n\n農夫が そばに いないと、タカは ヘビを、ヘビは カエルを、カエルは バッタを 食べ、バッタは 草を 食べて しまいます。\n\n5つ 全部を 向こう岸へ 運ぶには、ボートは 最少で 何回 川を わたる？（行きも 帰りも 1回と 数える）',
      type: 'number', answer: 7, unit: '回',
      hints: ['ならべると タカ→ヘビ→カエル→バッタ→草。となりどうしを 2つだけで 残すと あぶない。', '「ヘビと バッタ」は 1つおき なので、いっしょに 運べる。帰りに 何かを つれて もどる 手も 使う。'],
      ex: '①ヘビと バッタを 運ぶ ②もどる ③タカを 運ぶ ④ヘビを つれて もどる ⑤カエルと 草を 運ぶ ⑥バッタを つれて もどる ⑦ヘビと バッタを 運ぶ。7回。5つを 2つずつ 運ぶ だけなら 5回ですが、あぶない 組を さける ために 往復が 1つ ふえます。',
      check: function (H) { return ferry(H, 5, [[0, 1], [1, 2], [2, 3], [3, 4]], 2); }
    },
    {
      id: 'M69', cat: 'move', diff: 3, title: '6人の つり橋',
      q: '夜、6人が つり橋を わたります。橋は 1度に 3人まで。あかりは 1つしか なく、わたるときは かならず 持って 行きます。\n\nわたるのに かかる 時間は、1分・2分・4分・6分・9分・10分（いっしょに わたるときは いちばん おそい人に 合わせる）。\n\n6人 全員が わたり終えるまで、最短で 何分？',
      type: 'number', answer: 19, unit: '分',
      hints: ['おそい 3人（6分・9分・10分）は いっしょに わたらせたい。その 前後の あかりの 受けわたしは 速い 人に。', '先に 速い 2人（1分と 2分）が わたって、1人が もどる。'],
      ex: '①1分と 2分が わたる（2）②1分が もどる（1）③6分・9分・10分が わたる（10）④2分が もどる（2）⑤1分・2分・4分が わたる（4）。合計 19分。',
      check: function () { return bridge([1, 2, 4, 6, 9, 10], 3); }
    },
    {
      id: 'M70', cat: 'move', diff: 3, title: 'まん中だけ ついた あかり',
      q: '3×3 の ますに あかりが 9つ あり、いまは「まん中の 1つ」だけが ついています。\n\nあかりを 1つ 押すと、「その あかり」と「上下左右に となりあう あかり」の ついている／消えている が 入れかわります。\n\n9つ 全部を 消すには、最少で 何回 押せば よい？',
      type: 'number', answer: 5, unit: '回',
      hints: ['まん中を 1回 押すと、まわりの 4つが ついて しまう。', 'まん中と、その 上下左右の 4つ。この 5つを 1回ずつ 押すと？'],
      ex: 'まん中と、上下左右の 4つを 1回ずつ 押します。まん中：5回 切りかわって 消える。上下左右：自分と まん中の 2回で もとどおり（消えたまま）。かど：となりの 2つから 2回で もとどおり。5回。これより 少ない 押し方は ありません。',
      check: function (H) {
        var masks = []; for (var y = 0; y < 3; y++) for (var x = 0; x < 3; x++) { var m = 0;[[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var X = x + d[0], Y = y + d[1]; if (X >= 0 && X < 3 && Y >= 0 && Y < 3) m |= 1 << (Y * 3 + X); }); masks.push(m); }
        return H.bfs(16, function (s) { return masks.map(function (mm) { return s ^ mm; }); }, function (s) { return s === 0; }, 20);
      }
    },
    /* ---------- ひらめき ---------- */
    {
      id: 'T150', cat: 'lateral', diff: 1, title: '1時間に 1本の 電車',
      q: 'ある 駅では、朝 6時 ちょうどの 始発から、夜 23時 ちょうどの 終電まで、毎時 0分に 電車が 出ます。\n\n1日に 出る 電車は 何本？',
      type: 'number', answer: 18, unit: '本',
      hints: ['23−6＝17本…で 合っている？ 6時の 電車を 数えた？'],
      ex: '6時・7時・…・23時。23−6＝17 は「間の 数」で、電車は 両はしを 入れて 18本です。',
      check: function () { var c = 0; for (var h = 6; h <= 23; h++) c++; return c; }
    },
    {
      id: 'T151', cat: 'lateral', diff: 1, title: '短い針は 何周？',
      q: '時計の 短い針（時を 指す 針）は、午前 0時から 次の 日の 午前 0時までの 1日で、文字ばんを 何周 する？',
      type: 'number', answer: 2, unit: '周',
      hints: ['短い針が 1周 するのに 何時間 かかる？'],
      ex: '短い針は 12時間で 1周。1日は 24時間なので 2周です。（長い針は 24周、秒針は 1440周）',
      check: function () { var deg = 0; for (var m = 0; m < 1440; m++) deg += 0.5; return deg / 360; }
    },
    {
      id: 'T152', cat: 'lateral', diff: 1, title: 'A0 の 紙は A4 何まいぶん？',
      q: '紙の 大きさ「A0」を 半分に 切ると「A1」、A1 を 半分に 切ると「A2」… と、半分に するたびに 数字が 1つ ふえます。\n\nA0 の 紙 1まいから、A4 の 紙は 何まい 取れる？',
      type: 'number', answer: 16, unit: 'まい',
      hints: ['A0 → A1 が 2まい → A2 が 4まい …'],
      ex: '半分に するたびに まい数は 2倍。A1 で 2、A2 で 4、A3 で 8、A4 で 16まい。「4まい」では ありません。',
      check: function () { var n = 1; for (var k = 0; k < 4; k++) n *= 2; return n; }
    },
    {
      id: 'T153', cat: 'lateral', diff: 1, title: '2倍だった ころ',
      q: 'いま、兄は 12さい、弟は 8さい です。\n\n兄の 年が 弟の 年の ちょうど 2倍だった のは、何年前？',
      type: 'number', answer: 4, unit: '年前',
      hints: ['2人の 年の差は いつも 4さい。', '兄が 弟の 2倍 ＝ 弟の 年が「年の差」と 同じ。'],
      ex: '年の差は いつも 4さい。兄が 弟の 2倍に なるのは、弟が 4さい（兄 8さい）の とき。弟は いま 8さい なので 4年前です。',
      check: function (H) { return H.unique(H.range(0, 8), [function (y) { return 12 - y === 2 * (8 - y); }], function (y) { return y; }); }
    },
    {
      id: 'T154', cat: 'lateral', diff: 1, title: '2割引の さらに 1割引',
      q: '定価の「2割引」の 札が ついた 服が、レジで「さらに 1割引」に なりました（2割引 した あとの ねだんから 1割 引く）。\n\nけっきょく、定価の 何% 引きに なった？',
      type: 'number', answer: 28, unit: '%',
      hints: ['定価を 1000円と して 計算してみよう。', '「さらに 1割」は、800円の 1割。'],
      ex: '定価 1000円なら、2割引で 800円。その 1割は 80円 なので 720円。引かれたのは 280円＝28%。「2割＋1割＝3割引」には なりません。',
      check: function () { var p = 1000; p = p * 8 / 10; p = p * 9 / 10; return (1000 - p) / 10; }
    },
    {
      id: 'T155', cat: 'lateral', diff: 2, title: '1年の 100日目',
      q: 'うるう年では ない 年の 1月1日を「1日目」と 数えます。\n\n「100日目」は 4月の 何日？',
      type: 'number', answer: 10, unit: '日',
      hints: ['1月 31日・2月 28日・3月 31日。3月の 終わりで 何日目？'],
      ex: '3月31日が 31＋28＋31＝90日目。100日目は その 10日後で 4月10日。「100日＝3か月と 少し」の 感覚と 合います。',
      check: function () { var d = new Date(Date.UTC(2027, 0, 100)); if (d.getUTCMonth() !== 3) throw new Error('4月でない'); return d.getUTCDate(); }
    },
    {
      id: 'T156', cat: 'lateral', diff: 2, title: 'くつ下と くつを はく 順番',
      q: '右足の くつ下・右足の くつ・左足の くつ下・左足の くつ の 4つを、1つずつ 身に つけます。ただし、どちらの 足も「くつ下が 先、くつが 後」。\n\n身に つける 順番は 何通り？',
      type: 'number', answer: 6, unit: '通り',
      hints: ['4つを 自由に ならべると 24通り。その うち、右足の 順が 正しいのは 半分。', '4回の うち、どの 2回を「右足」に 使うかを 決めれば よい。'],
      ex: '4回の うち どの 2回を 右足に 使うかを 決めると、順番は 自動で 決まります（先が くつ下）。4つから 2つ えらぶ 方法は 6通り。24通りの うち、右足が 正しい 半分、さらに 左足も 正しい 半分で 6通り、と 考えても 同じ。',
      check: function (H) { return H.perms(['rs', 'rk', 'ls', 'lk']).filter(function (p) { return p.indexOf('rs') < p.indexOf('rk') && p.indexOf('ls') < p.indexOf('lk'); }).length; }
    },
    {
      id: 'T157', cat: 'lateral', diff: 2, title: 'かどを 切り落とした サイコロ',
      q: 'サイコロの 形（立方体）の ねんどが あります。8つの かどを、どれも 少しだけ まっすぐ 切り落としました（切り口どうしは ふれない）。\n\nできた 立体の 面は、全部で いくつ？',
      type: 'number', answer: 14, unit: 'つ',
      hints: ['もとの 6つの 面は、形が 変わっても 面の まま 残る。', 'かどを 1つ 切り落とすと、新しい 面が 1つ できる。'],
      ex: 'もとの 面 6つは（かどが 欠けて 八角形に なるけれど）そのまま 残ります。そこに、切り口の 三角形が 8つ 加わって、6＋8＝14。',
      check: function () { var faces = 6, corners = 0; for (var i = 0; i < 8; i++) corners++; return faces + corners; }
    },
    {
      id: 'T158', cat: 'lateral', diff: 3, title: '2つの 袋と 6この 玉',
      q: '赤い 玉 3こと 青い 玉 3こを、2つの 袋に 好きなように 分けて 入れます（どちらの 袋にも 1こ 以上 入れる）。\n\nそのあと、相手が「袋を でたらめに 1つ えらび、その中から 玉を でたらめに 1こ 取る」とき、赤が 出る 確率を できるだけ 高く したい。\n\nいちばん よい 分け方では、玉の 少ない 方の 袋に 何こ 入れる？',
      type: 'number', answer: 1, unit: 'こ',
      hints: ['同じ 数ずつ 分けると、どう 分けても 確率は 2分の1。', '片方の 袋を「かならず 赤が 出る 袋」に してしまう。そのために 使う 赤は 少ない ほど よい。'],
      ex: '片方の 袋に 赤 1こ だけ、もう片方に 残りの 5こ（赤 2・青 3）。赤 1この 袋が えらばれれば かならず 赤、もう片方でも 5分の2 で 赤。確率は 2分の1×1＋2分の1×5分の2＝10分の7。半分より ずっと 高く なります。',
      check: function () {
        var best = -1, arg = [];
        for (var ar = 0; ar <= 3; ar++) for (var ab = 0; ab <= 3; ab++) { var na = ar + ab, nb = 6 - na; if (!na || !nb) continue; var p = 0.5 * ar / na + 0.5 * (3 - ar) / nb; if (p > best + 1e-12) { best = p; arg = [Math.min(na, nb)]; } else if (Math.abs(p - best) < 1e-12 && arg.indexOf(Math.min(na, nb)) < 0) arg.push(Math.min(na, nb)); }
        if (arg.length !== 1) throw new Error('決まらない'); return arg[0];
      }
    },
    {
      id: 'T159', cat: 'lateral', diff: 3, title: '立方体を 1回 切ると',
      q: 'サイコロの 形（立方体）の とうふを、包丁で まっすぐ 1回 切ります。切り口の 形は、切り方に よって 三角形や 四角形に なります。\n\n切り口の かどの 数は、最大で いくつ？（切り口は 最大で 何角形？）',
      type: 'number', answer: 6, unit: '角形',
      hints: ['切り口の 辺は、立方体の 面を 横切る ところに できる。', '面は 6つ。全部の 面を 横切る 切り方は ある？'],
      ex: '切り口の 辺は、1つの 面に つき 多くても 1本。面は 6つ なので、最大でも 六角形。実際に、ななめに うまく 切ると 6つの 面を 全部 横切り、正六角形の 切り口も 作れます。',
      check: function (H) {
        var rnd = H.rng(5), V = [], E = [], i, j; for (i = 0; i < 8; i++) V.push([i & 1, i >> 1 & 1, i >> 2 & 1]);
        for (i = 0; i < 8; i++) for (j = i + 1; j < 8; j++) { var d = Math.abs(V[i][0] - V[j][0]) + Math.abs(V[i][1] - V[j][1]) + Math.abs(V[i][2] - V[j][2]); if (d === 1) E.push([i, j]); }
        var best = 0; // 平面を たくさん ためす。切り口の かど ＝ 平面が 横切る 辺の 数
        for (var t = 0; t < 20000; t++) { var n = [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5], off = (rnd() * 2 - 1) * 0.5, s = V.map(function (v) { return n[0] * (v[0] - 0.5) + n[1] * (v[1] - 0.5) + n[2] * (v[2] - 0.5) - off; }), c = 0; E.forEach(function (e) { if (s[e[0]] * s[e[1]] < 0) c++; }); if (c > best) best = c; }
        return best;
      }
    },
    /* ---------- 数理 ---------- */
    {
      id: 'A144', cat: 'math', diff: 1, title: '同じ マークを 3まい',
      q: 'ジョーカーを ぬいた トランプ 52まい（スペード・ハート・ダイヤ・クラブ が 13まいずつ）を うらのまま 置きます。\n\n「同じ マークの カードが 3まい」かならず 手に 入るように したい。最少で 何まい 引けば よい？',
      type: 'number', answer: 9, unit: 'まい',
      hints: ['いちばん 運が 悪いと、4つの マークが 2まいずつ 出る。'],
      ex: 'いちばん 運が 悪いと、4つの マークを 2まいずつ（8まい）引いても そろいません。9まい目は どの マークでも 3まい目に なります。',
      check: function (H) { var worst = 0; H.product({ a: [0, 1, 2], b: [0, 1, 2], c: [0, 1, 2], d: [0, 1, 2] }).forEach(function (w) { worst = Math.max(worst, w.a + w.b + w.c + w.d); }); return worst + 1; }
    },
    {
      id: 'A146', cat: 'math', diff: 1, title: '4けたの さかさ数',
      q: '「1221」や「7007」の ように、前から 読んでも 後ろから 読んでも 同じ 4けたの 数（1000〜9999）は、全部で いくつ ある？',
      type: 'number', answer: 90, unit: 'こ',
      hints: ['千の位と 百の位を 決めれば、残りは 自動で 決まる。', '千の位は 1〜9、百の位は 0〜9。'],
      ex: '千の位（1〜9 の 9通り）と 百の位（0〜9 の 10通り）を 決めると、十の位と 一の位は それを 逆に ならべる だけ。9×10＝90こ。',
      check: function () { var c = 0; for (var n = 1000; n < 10000; n++) { var s = String(n); if (s === s.split('').reverse().join('')) c++; } return c; }
    },
    {
      id: 'A140', cat: 'math', diff: 2, title: 'カレンダーの「2」',
      q: '31日まで ある 月の カレンダーに、1 から 31 までの 日づけが 書いて あります。\n\n数字の「2」は、全部で 何回 書かれている？',
      type: 'number', answer: 13, unit: '回',
      hints: ['一の位の 2：2・12・22 の 3回。', '十の位の 2：20〜29 の 10回。'],
      ex: '一の位に 2 が あるのは 2・12・22 の 3回。十の位に 2 が あるのは 20〜29 の 10回。合わせて 13回（22 は 2回ぶん 数えます）。',
      check: function () { var c = 0; for (var d = 1; d <= 31; d++) c += String(d).split('').filter(function (x) { return x === '2'; }).length; return c; }
    },
    {
      id: 'A141', cat: 'math', diff: 2, title: 'ハチの巣の 部屋',
      q: 'ハチの巣の ように、六角形の 部屋を すきまなく ならべます。まん中に 1部屋。その まわりを ぐるっと 1周 囲むと 6部屋。さらに その 外を 1周、もう 1周 … と 囲んで いきます。\n\nまん中の 部屋の まわりを 3周 囲んだ とき、部屋は 全部で いくつ？',
      type: 'number', answer: 37, unit: '部屋',
      hints: ['1周目は 6部屋、2周目は 12部屋。3周目は？'],
      ex: '1周目 6、2周目 12、3周目 18 と、6ずつ ふえます。1＋6＋12＋18＝37部屋。',
      check: function () { // 六角形の ます目（x＋y＋z＝0）で、まん中からの きょりが 3 以下の ます
        var c = 0; for (var x = -3; x <= 3; x++) for (var y = -3; y <= 3; y++) { var z = -x - y; if (Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) <= 3) c++; } return c;
      }
    },
    {
      id: 'A142', cat: 'math', diff: 2, title: '2本 引く くじ',
      q: '5本の くじの うち、当たりは 2本。ここから 同時に 2本 引きます。\n\n少なくとも 1本が 当たりである 確率は？',
      type: 'choice', choices: ['5分の2', '2分の1', '10分の7', '5分の4'], keys: ['4/10', '5/10', '7/10', '8/10'], answer: 2,
      hints: ['2本の 引き方は 全部で 10通り。', '「2本とも はずれ」は、はずれ 3本から 2本 えらぶ 3通り。'],
      ex: '2本の 組は 10通り。2本とも はずれなのは 3通り なので、残りの 7通りで 少なくとも 1本 当たります。10分の7。',
      check: function () { var w = 0, t = 0; for (var a = 0; a < 5; a++) for (var b = a + 1; b < 5; b++) { t++; if (a < 2 || b < 2) w++; } return w + '/' + t; }
    },
    {
      id: 'A143', cat: 'math', diff: 2, title: '同じ 月生まれが 3人',
      q: '「この中に、生まれた 月が 同じ 人が 3人 かならず いる」と 言い切るには、最少で 何人 集まれば よい？',
      type: 'number', answer: 25, unit: '人',
      hints: ['いちばん ばらけると、12の 月に 2人ずつ。'],
      ex: '24人までは、どの 月も 2人ずつ で「3人 そろう 月が ない」ことが ありえます。25人目が 来ると、どの 月に 生まれていても 3人目に なります。',
      check: function () { var worst = 0; for (var n = 1; n < 60; n++) { /* n 人を 12の 月に どの 月も 2人まで で 入れられるか */ if (n <= 12 * 2) worst = n; } return worst + 1; }
    },
    {
      id: 'A145', cat: 'math', diff: 2, title: '足すと 奇数に なる 2まい',
      q: '1 から 100 までの 数を 書いた カードが 1まいずつ あります。\n\nここから 2まい えらんで、書かれた 数を 足すと 奇数に なる。そんな 2まいの 組は 何通り？',
      type: 'number', answer: 2500, unit: '通り',
      hints: ['足して 奇数に なるのは、「奇数＋偶数」の とき だけ。', '奇数の カードは 50まい、偶数の カードも 50まい。'],
      ex: '「奇数 1まい と 偶数 1まい」の 組で、そのとき だけ 和が 奇数に なります。奇数 50まい × 偶数 50まい＝2500通り。2まいの 組は 全部で 4950通り なので、半分より 少し 多い です。',
      check: function () { var c = 0; for (var a = 1; a <= 100; a++) for (var b = a + 1; b <= 100; b++) if ((a + b) % 2) c++; return c; }
    },
    {
      id: 'A147', cat: 'math', diff: 3, title: 'サッカーボールの かど',
      q: 'むかしながらの サッカーボールは、五角形 12まいと 六角形 20まいの 皮を ぬい合わせて できています。どの かど（ぬい目が 集まる 点）にも、ちょうど 3まいの 皮が 集まっています。\n\nかどは 全部で いくつ？',
      type: 'number', answer: 60, unit: 'こ',
      hints: ['皮 1まいずつの かどを 全部 数えると、5×12＋6×20。', '1つの かどは、3まいの 皮から 1回ずつ 数えられている。'],
      ex: '皮の かどを 全部 数えると 5×12＋6×20＝180。ボールの かど 1つには 3まいの 皮が 集まっているので、同じ かどを 3回 数えています。180÷3＝60こ。',
      check: function (H) { return H.unique(H.range(1, 400), [function (v) { return 3 * v === 5 * 12 + 6 * 20; }, function (v) { var e = (5 * 12 + 6 * 20) / 2; return v - e + 32 === 2; /* 多面体の きまり：かど − 辺 ＋ 面 ＝ 2 */ }], function (v) { return v; }); }
    },
    /* ---------- 論理 ---------- */
    {
      id: 'L120', cat: 'logic', diff: 2, title: '3けたの 数当て その2',
      q: '3つの数字が 全部 ちがう 3けたの 番号（0 も 使う）を 当てます。3回 予想して、こう 言われました。\n\n「387」→ 1つも 合っていない\n「869」→ 数字も 場所も 合っているのが 1つ、数字だけ 合っているのが 1つ\n「526」→ 数字も 場所も 合っているのが 1つ、数字だけ 合っているのが 1つ\n\n番号は？',
      type: 'number', answer: 629, unit: '', digits: 3,
      hints: ['3・8・7 は 使われていない。「869」の 6 と 9 は 両方 入っていて、片方だけ 場所が 合っている。', '「6 が 十の位」か「9 が 一の位」か。それぞれ「526」と くらべる。'],
      ex: '8 は ないので、6 と 9 が 入っています。「6 が 十の位（96□）」だと、「526」で 場所の 合う 数字が なくなり だめ。だから 9 が 一の位で、6 は 百の位（6□9）。「526」の 6 は 場所ちがい、場所が 合うのは 十の位の 2。答えは 629。',
      check: function (H) {
        var codes = []; for (var n = 0; n < 1000; n++) { var s = ('00' + n).slice(-3); if (s[0] !== s[1] && s[1] !== s[2] && s[0] !== s[2]) codes.push(s); }
        function hb(c, g) { var h = 0, b = 0; for (var i = 0; i < 3; i++) { if (c[i] === g[i]) h++; else if (c.indexOf(g[i]) >= 0) b++; } return h + ',' + b; }
        return +H.unique(codes, [function (c) { return hb(c, '387') === '0,0'; }, function (c) { return hb(c, '869') === '1,1'; }, function (c) { return hb(c, '526') === '1,1'; }], function (c) { return c; });
      }
    },
    {
      id: 'L121', cat: 'logic', diff: 2, title: '「同じ なかま」',
      q: 'A・B・C は それぞれ「正直者（いつも 本当）」か「うそつき（いつも うそ）」です。\n\nA「この 3人の中に、正直者は ちょうど 2人 いる」\nB「わたしと A は 同じ なかまだ（2人とも 正直者か、2人とも うそつき）」\nC「A は 正直者だ」\n\n正直者は だれ？',
      type: 'choice', choices: ['A だけ', 'C だけ', 'A と C', '3人とも'], keys: ['1', '4', '5', '7'], answer: 2,
      hints: ['C は「A は 正直者」と 言う。C が 正直者なら A も 正直者、C が うそつきなら A も うそつき。A と C は 同じ なかま。', 'B が 正直者だと すると、3人とも 同じ なかまに なる。そのとき A の 言葉は？'],
      ex: 'C の 言葉から、A と C は 同じ なかま。B が 正直者なら B も 同じ なかまで、3人とも 正直者…でも それだと A の「ちょうど 2人」が うそに なって むじゅん。だから B は うそつきで、A は B と ちがう なかま＝正直者。C も 正直者。正直者は A と C の 2人で、A の 言葉とも 合います。',
      check: function (H) {
        var cnt = function (w) { return (w & 1) + (w >> 1 & 1) + (w >> 2 & 1); };
        var S = [function (w) { return cnt(w) === 2; }, function (w) { return (w >> 1 & 1) === (w & 1); }, function (w) { return !!(w & 1); }];
        return String(H.unique(H.range(0, 7), S.map(function (f, i) { return function (w) { return f(w) === !!(w >> i & 1); }; }), function (w) { return w; }));
      }
    },
    {
      id: 'L122', cat: 'logic', diff: 2, title: '落書きを したのは',
      q: 'A・B・C・D・E の うち 1人が、かべに 落書きを しました。\n\nA「C では ない」\nB「E か、わたし（B）だ」\nC「A だ」\nD「わたしでは ない」\nE「C か、わたし（E）だ」\n\nうそを ついているのは 1人だけ。落書きを したのは だれ？',
      type: 'choice', choices: ['A', 'B', 'C', 'D', 'E'], answer: 4,
      hints: ['C の「A だ」が 本当だと すると、B と E の 2人が うそに なって しまう。', 'うそつきは C。残りの 4人は 本当。B と E の 言葉を 合わせると？'],
      ex: 'C が 本当（A が 犯人）なら、B も E も うそで 2人に なります。だから うそつきは C で、ほかは 本当。B「E か B」と E「C か E」の 両方に 合うのは E だけ。落書きを したのは E。',
      check: function (H) {
        return H.unique(['A', 'B', 'C', 'D', 'E'], [function (c) { var t = [c !== 'C', c === 'E' || c === 'B', c === 'A', c !== 'D', c === 'C' || c === 'E']; return t.filter(function (x) { return !x; }).length === 1; }], function (c) { return c; });
      }
    },
    {
      id: 'L124', cat: 'logic', diff: 2, title: '半分だけ 当たった 予想 その2',
      q: 'アキ・イオ・ウタ・エマ の 4人が 競走を します（同着は なし）。3人の 友だちが 2つずつ 予想しました。\n\n1人目「ウタが 4位、アキが 1位」\n2人目「ウタが 3位、エマが 2位」\n3人目「アキが 3位、ウタが 2位」\n\n3人とも、予想の「ちょうど 片方だけ」が 当たりました。1位から 順に ならべてください。',
      type: 'order', items: ['アキ', 'イオ', 'ウタ', 'エマ'], answer: [1, 3, 0, 2],
      hints: ['「アキが 1位」が 当たりだと して 進めよう。3人目は「ウタが 2位」、すると 2人目は？', 'それは むじゅん するので「ウタが 4位」が 当たり。'],
      ex: 'アキが 1位だと、3人目は「ウタ 2位」が 当たり。すると 2人目は「ウタ 3位」も「エマ 2位」も はずれて むじゅん。だから ウタが 4位。3人目は「アキ 3位」、2人目は「エマ 2位」が 当たり。残った イオが 1位。イオ・エマ・アキ・ウタ。',
      check: function (H) {
        var one = function (a, b) { return a !== b; };
        return H.unique(H.ranks(['アキ', 'イオ', 'ウタ', 'エマ']), [function (w) { return one(w.ウタ === 4, w.アキ === 1); }, function (w) { return one(w.ウタ === 3, w.エマ === 2); }, function (w) { return one(w.アキ === 3, w.ウタ === 2); }], function (w) { return w._order; });
      }
    },
    {
      id: 'L125', cat: 'logic', diff: 2, title: 'レンは どこ？',
      q: 'ソラ・ミオ・カイ・レン・ナツ の 5人が 1列に ならんでいます。\n\n・ミオと レンの 間に ちょうど 1人\n・ソラと レンの 間に ちょうど 1人\n・ナツは ソラより 前\n・カイと ソラは 前後に ならんで いない\n\n先頭から 順に ならべてください。',
      type: 'order', items: ['ソラ', 'ミオ', 'カイ', 'レン', 'ナツ'], answer: [1, 2, 3, 4, 0],
      hints: ['レンから「1人 はさんだ ところ」に ミオも ソラも いる。レンの 前と 後ろの 両がわに 1人ずつ。', 'レンは まん中。ミオと ソラは 先頭と いちばん 後ろ。'],
      ex: 'ミオと ソラは、レンから 1人 はさんだ 前と 後ろ。だから レンは 3番目で、ミオ・ソラは 1番目と 5番目。ナツが ソラより 前に いるので ソラは 5番目、ミオが 1番目。カイは ソラの すぐ前（4番目）に なれないので 2番目、ナツが 4番目。ミオ・カイ・レン・ナツ・ソラ。',
      check: function (H) {
        return H.unique(H.ranks(['ソラ', 'ミオ', 'カイ', 'レン', 'ナツ']), [function (w) { return Math.abs(w.ミオ - w.レン) === 2; }, function (w) { return Math.abs(w.ソラ - w.レン) === 2; }, function (w) { return w.ナツ < w.ソラ; }, function (w) { return Math.abs(w.カイ - w.ソラ) !== 1; }], function (w) { return w._order; });
      }
    },
    {
      id: 'L123', cat: 'logic', diff: 3, title: '総当たりの 最後の 1試合 その2',
      q: 'A・B・C・D の 4チームが 総当たりで 1回ずつ 戦いました（引き分けは なし）。\n\n・A は 2勝 した\n・D は A に 勝った\n・C は B に 勝った\n・B と C は 勝った 数が 同じ\n\nC と D の 試合は、どちらが 勝った？',
      type: 'choice', choices: ['C', 'D'], answer: 1,
      hints: ['A は D に 負けて 2勝。だから A は B と C に 勝った。', 'B は A と C に 負けたので、多くて 1勝。C は B に 勝ったので、少なくとも 1勝。'],
      ex: 'A は D に 負けて 2勝なので、B と C に 勝っています。B は A・C に 負けて 多くて 1勝、C は B に 勝って 少なくとも 1勝。勝った 数が 同じ なので どちらも 1勝。つまり B は D に 勝ち、C は D に 負けました。D の 勝ち。',
      check: function (H) {
        var T = ['A', 'B', 'C', 'D'], pairs = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
        var ws = H.range(0, 63).map(function (m) { var win = [0, 0, 0, 0], beat = {}; pairs.forEach(function (p, i) { var w = m >> i & 1 ? p[0] : p[1], l = m >> i & 1 ? p[1] : p[0]; win[w]++; beat[T[w] + T[l]] = 1; }); return { win: win, beat: beat }; });
        return H.unique(ws, [function (w) { return w.win[0] === 2; }, function (w) { return !!w.beat.DA; }, function (w) { return !!w.beat.CB; }, function (w) { return w.win[1] === w.win[2]; }], function (w) { return w.beat.CD ? 'C' : 'D'; });
      }
    }
  ], SINCE);
})(typeof window !== 'undefined' ? window : globalThis);
