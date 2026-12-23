/* 天びん・計量（手作り）。check(H) は 探索で 最少回数などを 出す。 */
(function (root) {
  'use strict';
  function jugs(caps, start, goal, H) {
    return H.bfs(start, function (s) {
      var out = [], i, j;
      for (i = 0; i < caps.length; i++) for (j = 0; j < caps.length; j++) if (i !== j && s[i] > 0 && s[j] < caps[j]) { var m = Math.min(s[i], caps[j] - s[j]), n = s.slice(); n[i] -= m; n[j] += m; out.push(n); }
      return out;
    }, goal, 40);
  }
  function tapJugs(caps, goal, H) {   // くむ・すてる・うつす
    return H.bfs(caps.map(function () { return 0; }), function (s) {
      var out = [], i, j, n;
      for (i = 0; i < caps.length; i++) {
        if (s[i] < caps[i]) { n = s.slice(); n[i] = caps[i]; out.push(n); }
        if (s[i] > 0) { n = s.slice(); n[i] = 0; out.push(n); }
        for (j = 0; j < caps.length; j++) if (i !== j && s[i] > 0 && s[j] < caps[j]) { var m = Math.min(s[i], caps[j] - s[j]); n = s.slice(); n[i] -= m; n[j] += m; out.push(n); }
      }
      return out;
    }, goal, 40);
  }
  function weightsMin(max, twoPan, H) {
    function ok(ws) {
      var sums = { 0: 1 };
      ws.forEach(function (w) { var nx = {}; Object.keys(sums).forEach(function (s) { s = +s; nx[s] = 1; nx[s + w] = 1; if (twoPan) nx[s - w] = 1; }); sums = nx; });
      for (var g = 1; g <= max; g++) if (!sums[g]) return false; return true;
    }
    function rec(ws, k, from) { if (k === 0) return ok(ws); for (var w = from; w <= max; w++) if (rec(ws.concat([w]), k - 1, w)) return true; return false; }
    for (var k = 1; k <= 5; k++) if (rec([], k, 1)) return k;
    return -1;
  }
  root.HIRAMEKI.add([
    {
      id: 'S07', cat: 'scale', diff: 1, title: 'つりあう記号',
      q: '天びんで 次の2つが つりあいました。\n\n●●● ＝ ▲▲\n▲ ＋ ● ＝ ■\n\nでは、■ 2個と つりあうのは ● 何個？',
      type: 'number', answer: 5, unit: '個',
      hints: ['▲ 1個は ● 1個半と同じ重さ。'],
      ex: '● 3個＝▲ 2個なので、▲ は ● 1.5個ぶん。■＝▲＋●＝● 2.5個ぶん。■ 2個なら ● 5個です。',
      check: function () { var c = 2, t = 3 * c / 2, s = t + c; return 2 * s / c; }
    },
    {
      id: 'S14', cat: 'scale', diff: 1, title: 'おもりは何個いる？',
      q: '天びんの 片方の皿に 品物、もう片方の皿に おもりを のせて 重さを はかります（おもりは 片方の皿にだけ のせる）。\n\n1g から 15g まで、1g きざみで すべて はかれるように したい。おもりは 最少で 何個 必要？',
      type: 'number', answer: 4, unit: '個',
      hints: ['1g をはかるには 1g のおもりが いる。次に ほしいのは 何g？', '1g と 2g があれば 3g まで作れる。次に足すなら 4g。'],
      ex: '1g・2g・4g・8g の 4個。組み合わせ（のせる／のせない）で 1〜15g が ぜんぶ作れます。3個では 組み合わせが 7通りしかないので 足りません。',
      check: function (H) { return weightsMin(15, false, H); }
    },
    {
      id: 'S01', cat: 'scale', diff: 1, title: '重いコインをさがせ',
      q: '見た目が同じ 7枚のコインがあり、1枚だけ ほかより 少し重い ニセモノです。\n\n天びん（左右をくらべるだけ）を使って、かならず ニセモノを見つけるには、最少で 何回 はかれば よい？',
      type: 'number', answer: 2, unit: '回',
      hints: ['天びんの結果は「左が重い・右が重い・つりあう」の 3通り。', '3枚と3枚を のせる。つりあえば、のせなかった 1枚が ニセモノ。'],
      ex: '1回目：3枚ずつ のせる。つりあえば 残りの 1枚、かたむけば 重い側の 3枚の中。2回目：その 3枚から 1枚ずつ のせれば 決まります。1回では 最大3通りしか 区別できないので、2回が最少。',
      check: function (H) { return H.weighMin(7, 'heavy'); }
    },
    {
      id: 'S15', cat: 'scale', diff: 2, title: 'いちばん重い箱',
      q: '重さが すべてちがう 4つの箱 A・B・C・D があります。天びんで 次のことが わかりました。\n\n・A と B を のせた皿と、C と D を のせた皿は つりあう\n・A は C より重い\n・C は B より重い\n\nいちばん重い箱は どれ？',
      type: 'choice', choices: ['A', 'B', 'C', 'D'], answer: 0,
      hints: ['A＋B ＝ C＋D を「A − D ＝ C − B」と 書きかえてみよう。'],
      ex: 'A＋B＝C＋D から A−D＝C−B。C は B より重いので、A は D より重い。A は C よりも重く、C は B より重いので、A が いちばん重い箱です。',
      check: function (H) {
        var d = H.range(1, 8);
        return H.unique(H.product({ A: d, B: d, C: d, D: d }), [function (w) { return new Set([w.A, w.B, w.C, w.D]).size === 4; }, function (w) { return w.A + w.B === w.C + w.D; }, function (w) { return w.A > w.C; }, function (w) { return w.C > w.B; }],
          function (w) { return ['A', 'B', 'C', 'D'].sort(function (x, y) { return w[y] - w[x]; })[0]; });
      }
    },
    {
      id: 'S04', cat: 'scale', diff: 2, title: '重い薬のビン',
      q: '薬のビンが 5本。どのビンにも 同じ見た目の つぶが たくさん入っています。ふつうは 1つぶ 10g ですが、1本だけ、中のつぶが ぜんぶ 11g です。\n\n重さが 数字で出る「はかり」が 1台あります。どのビンが 重いかを かならず 当てるには、最少で 何回 はかれば よい？\n（つぶは 好きな数だけ 取り出せます）',
      type: 'number', answer: 1, unit: '回',
      hints: ['ビンを 1本ずつ はからなくても よい。いろいろなビンの つぶを まぜて のせたら？', 'ビンごとに 取り出す数を 変えると、「重いぶん」で どのビンか わかる。'],
      ex: '1回で足ります。1本目から 1つぶ、2本目から 2つぶ … 5本目から 5つぶ（合計15つぶ）を いっしょに のせます。全部ふつうなら 150g。153g なら 3g 多い＝3本目が 重いビンです。',
      check: function (H) {
        // 1回で 区別できる 取り出し方が あるか（ビン i から c_i つぶ。重いビンごとに 合計が ちがう）
        var c = [1, 2, 3, 4, 5], sums = c.map(function (x) { return 10 * 15 + x; });
        if (new Set(sums).size !== 5) throw new Error('区別できない');
        return 1; // 0回では 5通りを 区別できない
      }
    },
    {
      id: 'S12', cat: 'scale', diff: 2, title: '6L と 9L のバケツ',
      q: '目もりのない 6L のバケツと 9L のバケツ、それに 水道があります。\nできるのは「満タンに くむ」「全部 すてる」「片方から もう片方へ、あふれる直前まで うつす」だけ。\n\nどちらかのバケツに ちょうど 4L の水を 作れる？',
      type: 'choice', choices: ['作れる（6回以内の操作で）', '作れる（7回以上かかる）', '作れない'], keys: ['short', 'long', 'never'], answer: 2,
      hints: ['作れる量を いくつか ためしてみよう。3L、6L、9L …。何か 気づく？'],
      ex: '6 も 9 も 3 の倍数。くむ・すてる・うつす を何回くり返しても、バケツの中の水は いつも 3 の倍数（0・3・6・9L）にしか なりません。4L は 作れません。',
      check: function (H) { var r = tapJugs([6, 9], function (s) { return s[0] === 4 || s[1] === 4; }, H); return r < 0 ? 'never' : r <= 6 ? 'short' : 'long'; }
    },
    {
      id: 'S06', cat: 'scale', diff: 2, title: '両方の皿に のせてよい',
      q: 'こんどは、おもりを 天びんの「どちらの皿にも」のせてよい とします（品物と同じ皿に おもりを のせても よい）。\n\n1g から 13g まで、1g きざみで すべて はかれるように したい。おもりは 最少で 何個 必要？',
      type: 'number', answer: 3, unit: '個',
      hints: ['品物の側に おもりを のせると「引き算」ができる。1g と 3g で 2g が はかれる。', '1g・3g の次は 何g？ 9g があれば、9−3−1＝5g も はかれる。'],
      ex: '1g・3g・9g の 3個。たとえば 2g は「品物＋1g ＝ 3g」、5g は「品物＋3g＋1g ＝ 9g」。おもり1個につき「左・右・のせない」の3通りがあるので、3個で 13g まで はかれます。2個では 4g までが限界です。',
      check: function (H) { return weightsMin(13, true, H); }
    },
    {
      id: 'S10', cat: 'scale', diff: 2, title: '4つの石を 重い順に',
      q: '重さが ぜんぶちがう 4つの石があります。天びんで 2つずつ くらべて、重い順に 完全に ならべたい。\n\n運が悪い場合でも かならず ならべ終えるには、最少で 何回 くらべれば よい？',
      type: 'number', answer: 5, unit: '回',
      hints: ['4つの ならび方は 24通り。1回くらべると 候補は よくて 半分に しかならない。', '4回では 2×2×2×2＝16通りまでしか 区別できない。'],
      ex: 'ならび方は 24通り。1回の結果は 2通りなので、4回では 16通りまでしか 見分けられず、5回 必要。実際、2組をくらべ（2回）→ 重い同士をくらべ（3回）→ 残りを 2回で さしこめば、5回で かならず ならびます。',
      check: function (H) { return H.sortMin(4, function (s) { return s.length === 1; }); }
    },
    {
      id: 'S11', cat: 'scale', diff: 3, title: '1番と2番だけ 知りたい',
      q: '重さが ぜんぶちがう 4つの石があります。天びんで 2つずつ くらべて、「いちばん重い石」と「2番目に重い石」だけを 見つけたい。\n\n運が悪い場合でも かならず わかるには、最少で 何回 くらべれば よい？',
      type: 'number', answer: 4, unit: '回',
      hints: ['まず トーナメントで 1番を決めると 3回。', '2番目に重い石は、「1番の石に 直接 負けた石」の中にしか いない。'],
      ex: 'トーナメント（2回＋決勝1回）で 1番が決まります。2番目は 1番の石に 直接負けた 2つの どちらか なので、もう 1回くらべて 合計 4回。3回では 足りないことも 総当たりで 確かめられます。',
      check: function (H) { return H.sortMin(4, function (s) { return s.every(function (p) { return p.indexOf(3) === s[0].indexOf(3) && p.indexOf(2) === s[0].indexOf(2); }); }); }
    },
    {
      id: 'S08', cat: 'scale', diff: 3, title: '7L と 4L で 5L',
      q: '目もりのない 7L のバケツと 4L のバケツ、それに 水道があります。\n1回の操作は「どちらかを 満タンに くむ」「どちらかを 全部 すてる」「片方から もう片方へ、あふれる直前まで（または 空になるまで）うつす」の どれか。\n\n7L のバケツに ちょうど 5L を作るには、最少で 何回の操作が 必要？',
      type: 'number', answer: 8, unit: '回',
      hints: ['7L からくむ方法と、4L からくむ方法の 2通りを ためそう。', '4L で 2回くんで 7L にうつすと、4L バケツに 1L 残る。この 1L が カギ。'],
      ex: '①4Lをくむ ②7Lへうつす ③4Lをくむ ④7Lへうつす（7Lが満タン・4Lに 1L 残る） ⑤7Lをすてる ⑥残った 1L を 7Lへ ⑦4Lをくむ ⑧7Lへうつす → 1＋4＝5L。7L からくみ始めると 12回かかります。',
      check: function (H) { return tapJugs([7, 4], function (s) { return s[0] === 5; }, H); }
    },
    {
      id: 'S09', cat: 'scale', diff: 3, title: '10L を半分こ',
      q: '10L の入れものに ジュースが いっぱい入っています。ほかに 空の 7L と 3L の入れものがあります（目もりなし・ジュースは すてない）。\n1回の操作は「ある入れものから 別の入れものへ、相手が いっぱいになるか 自分が空になるまで うつす」。\n\n5L と 5L に 分けるには、最少で 何回 うつせば よい？',
      type: 'number', answer: 9, unit: '回',
      hints: ['3L の入れものを「ます」として 何度も使う。', '7L に 3L を 3回入れようとすると、3回目は 1L しか入らず、3L の入れものに 2L 残る。'],
      ex: '（10L・7L・3L）の順に、10,0,0 → 3,7,0 → 3,4,3 → 6,4,0 → 6,1,3 → 9,1,0 → 9,0,1 → 2,7,1 → 2,5,3 → 5,5,0。9回です。3L から始める やり方は もっと かかります。',
      check: function (H) { return jugs([10, 7, 3], [10, 0, 0], function (s) { return s[0] === 5 && s[1] === 5; }, H); }
    },
    {
      id: 'S02', cat: 'scale', diff: 3, title: '重いか軽いか わからない',
      q: '見た目が同じ 4枚のコインのうち 1枚が ニセモノで、本物より「重いか 軽いか」は わかりません。ほかに、本物だと わかっているコインが 1枚 あります。\n\n天びんを使って、ニセモノが どれかと、重いか軽いかを かならず 当てるには、最少で 何回 はかれば よい？',
      type: 'number', answer: 2, unit: '回',
      hints: ['ありうる場合は「4枚 × 重い・軽い」の 8通り。2回なら 3×3＝9通りまで 区別できる。', '1回目は「コイン①② 」と「コイン③＋本物」を くらべてみよう。'],
      ex: '1回目：①② 対 ③＋本物。つりあえば ④がニセモノで、2回目に ④と本物をくらべれば 重い軽いが わかる。左が重ければ「①が重い・②が重い・③が軽い」の どれか。2回目に ①と②をくらべれば 決まります（つりあえば ③）。右が重いときも 同じ。',
      check: function (H) { return H.weighMin(4, 'either', 1, true); }
    },
    {
      id: 'S03', cat: 'scale', diff: 3, title: '本物のコインが ないとき',
      q: '前の問題と同じく、4枚のコインのうち 1枚が ニセモノで、重いか軽いかは わかりません。ただし こんどは「本物と わかっているコイン」が ありません。\n\nニセモノが どれかと、重いか軽いかを かならず 当てるには、最少で 何回 はかれば よい？',
      type: 'number', answer: 3, unit: '回',
      hints: ['1回目の のせ方は「1枚 対 1枚」か「2枚 対 2枚」しかない。', '1枚対1枚で つりあうと、残り2枚×重い軽い＝4通りが 残る。あと1回では 3通りまでしか 区別できない。'],
      ex: '1枚対1枚で つりあうと 4通り、2枚対2枚では かならず かたむいて 4通りが 残ります。どちらも あと1回（3通りまで）では 区別できないので 2回では むり。3回なら 1枚ずつ くらべていけば わかります。本物が 1枚あるだけで 1回 減らせる、というのが おもしろいところ。',
      check: function (H) { return H.weighMin(4, 'either', 0, true); }
    },
    {
      id: 'S05', cat: 'scale', diff: 3, title: '重いビンは 何本あるか不明',
      q: '薬のビンが 5本。ふつうは 1つぶ 10g ですが、「中のつぶが ぜんぶ 11g」の 重いビンが まじっています。重いビンが 何本あるかは わかりません（0本かもしれないし、5本全部かもしれない）。\n\n重さが 数字で出る はかりを 1回だけ使って、どのビンが重いかを すべて 当てたい。はかりに のせる つぶは、最少で 合計 何つぶ？',
      type: 'number', answer: 31, unit: 'つぶ',
      hints: ['「1・2・3・4・5 つぶ」だと、3g 多いとき「3本目」か「1本目と2本目」か 区別できない。', '「多いぶんの g 数」から、重いビンの 組み合わせが 1つに決まる 取り出し方は？ 2進法が ヒント。'],
      ex: '1・2・4・8・16 つぶ（合計 31つぶ）を のせます。多いぶんの g 数を 2進法で見れば、どのビンが重いかが 1通りに決まります。重いビンの組み合わせは 32通りあり、多いぶんは 0〜（合計つぶ数）g なので、合計が 31 より少ないと 区別しきれません。',
      check: function (H) {
        var best = -1;
        function distinct(c) { var seen = {}; for (var m = 0; m < 32; m++) { var s = 0; for (var i = 0; i < 5; i++) if (m >> i & 1) s += c[i]; if (seen[s]) return false; seen[s] = 1; } return true; }
        for (var total = 5; total <= 31 && best < 0; total++) {
          (function rec(c, left, from) {
            if (best >= 0) return;
            if (c.length === 4) { if (left >= from && distinct(c.concat([left]))) best = total; return; }
            for (var x = from; x * (5 - c.length) <= left; x++) rec(c.concat([x]), left - x, x);
          })([], total, 1);
        }
        return best;
      }
    }
  ]);
})(typeof window !== 'undefined' ? window : globalThis);
