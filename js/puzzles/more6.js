/* 追加の 手作り問題（第4弾・その4）：天びん・計量／移動・手数。形は NOTES.md を 見てください。「今日の1問」には 2026-12-24 から 入る。 */
(function (root) {
  'use strict';
  var SINCE = '2026-12-24';
  /* 天びんの 最少回数（いっぱんの形）：hyps＝「ありうる 重さの ならび」の 一覧（ふつう 0・重い 1・軽い −1）。
   * 同じ枚数ずつ 左右に のせる やり方を 全部 ためし、どの場合でも ならびが 1つに 決まる 最少の 回数を 返す。 */
  function weighGen(n, hyps, maxk) {
    var assigns = [], N = Math.pow(3, n), a, i;
    for (a = 0; a < N; a++) { var x = a, L = 0, R = 0, arr = []; for (i = 0; i < n; i++) { var d = x % 3; x = (x - d) / 3; arr.push(d); if (d === 1) L++; else if (d === 2) R++; } if (L === R && L > 0 && arr.indexOf(1) < arr.indexOf(2)) assigns.push(arr); }
    var memo = {};
    function can(hs, k) {
      if (hs.length <= 1) return true; if (k === 0) return false;
      var key = k + ':' + hs.join(','); if (key in memo) return memo[key];
      var res = false;
      for (var ai = 0; ai < assigns.length && !res; ai++) {
        var as = assigns[ai], parts = [[], [], []];
        for (var j = 0; j < hs.length; j++) { var s = 0, h = hyps[hs[j]]; for (var t = 0; t < n; t++) { if (as[t] === 1) s += h[t]; else if (as[t] === 2) s -= h[t]; } parts[s === 0 ? 0 : s > 0 ? 1 : 2].push(hs[j]); }
        if (parts[0].length === hs.length || parts[1].length === hs.length || parts[2].length === hs.length) continue;
        if (can(parts[0], k - 1) && can(parts[1], k - 1) && can(parts[2], k - 1)) res = true;
      }
      return (memo[key] = res);
    }
    var all = hyps.map(function (_, q) { return q; });
    for (var k = 0; k <= maxk; k++) if (can(all, k)) return k;
    return -1;
  }
  /* 水の はかり分け：caps＝容器の 大きさ。「満タンに くむ」「全部 すてる」「別の容器へ 移す（入るだけ）」を 1回と 数える */
  function jugs(H, caps, target) {
    return H.bfs(caps.map(function () { return 0; }), function (s) {
      var o = [], i, j, t;
      for (i = 0; i < s.length; i++) { t = s.slice(); t[i] = caps[i]; o.push(t); t = s.slice(); t[i] = 0; o.push(t); for (j = 0; j < s.length; j++) if (i !== j) { var m = Math.min(s[i], caps[j] - s[j]); if (m > 0) { t = s.slice(); t[i] -= m; t[j] += m; o.push(t); } } }
      return o;
    }, function (s) { return s.indexOf(target) >= 0; }, 60);
  }
  /* 川わたり：n こを 運ぶ。bad＝いっしょに 残せない 組。cap＝農夫のほかに のせられる 数 */
  function ferry(H, n, bad, cap) {
    var full = (1 << n) - 1, safe = function (m) { return !bad.some(function (b) { return (m >> b[0] & 1) && (m >> b[1] & 1); }); };
    return H.bfs([full, 1], function (s) {
      var o = [], here = s[1] ? s[0] : full ^ s[0];
      for (var sub = 0; sub <= full; sub++) { if ((sub & here) !== sub) continue; var c = 0; for (var i = 0; i < n; i++) c += sub >> i & 1; if (c > cap) continue; var left = s[1] ? s[0] ^ sub : s[0] | sub; if (safe(s[1] ? left : full ^ left)) o.push([left, 1 - s[1]]); }
      return o;
    }, function (s) { return s[0] === 0; }, 60);
  }
  root.HIRAMEKI.add([
    /* ---------- 天びん・計量 ---------- */
    {
      id: 'S31', cat: 'scale', diff: 1, title: '2つずつ はかる',
      q: '赤・青・緑の 3つの おもりを、はかりに 2つずつ のせました。\n\n・赤＋青 ＝ 11g\n・青＋緑 ＝ 15g\n・赤＋緑 ＝ 12g\n\n緑の おもりは 何g？',
      type: 'number', answer: 8, unit: 'g',
      hints: ['3回ぶんを 全部 足すと、どの おもりも 2回ずつ 数えた ことに なる。'],
      ex: '3つの 合計は 11＋15＋12＝38g。これは 3つの おもりを 2回ずつ 数えた 重さなので、3つで 19g。緑＝19−（赤＋青の 11）＝8g。',
      check: function (H) { return H.unique(H.product({ r: H.range(1, 20), b: H.range(1, 20), g: H.range(1, 20) }), [function (w) { return w.r + w.b === 11; }, function (w) { return w.b + w.g === 15; }, function (w) { return w.r + w.g === 12; }], function (w) { return w.g; }); }
    },
    {
      id: 'S32', cat: 'scale', diff: 1, title: 'くるった はかり',
      q: '古い はかりは、いつも 本当の重さより「決まった ぶんだけ」重く 表示します。\n\n同じ重さの りんごを 1こ のせると 350g、2こ のせると 550g と 出ました。\n\nりんご 1この 本当の 重さは 何g？',
      type: 'number', answer: 200, unit: 'g',
      hints: ['1こ ふやしたら、表示は 何g ふえた？'],
      ex: '1こ ふやすと 550−350＝200g ふえたので、りんごは 1こ 200g。はかりは いつも 150g 重く 出ています。「350g」や「275g」では ありません。',
      check: function (H) { return H.unique(H.product({ a: H.range(1, 600), off: H.range(0, 600) }).filter(function (w) { return w.a + w.off === 350; }), [function (w) { return 2 * w.a + w.off === 550; }], function (w) { return w.a; }); }
    },
    {
      id: 'S37', cat: 'scale', diff: 1, title: 'シーソーの つりあい',
      q: 'シーソーは、「体重 × まん中からの きょり」が 左右で 同じに なると つりあいます。\n\n体重 30kg の 子が、まん中から 200cm の ところに すわっています。\n\n体重 40kg の 子は、反対がわの まん中から 何cm の ところに すわれば つりあう？',
      type: 'number', answer: 150, unit: 'cm',
      hints: ['30×200 と 同じに なる「40×□」は？'],
      ex: '30×200＝6000。40×□＝6000 → □＝150cm。重い人ほど まん中の 近くに すわれば つりあいます。',
      check: function (H) { return H.unique(H.range(1, 400), [function (d) { return 40 * d === 30 * 200; }], function (d) { return d; }); }
    },
    {
      id: 'S20', cat: 'scale', diff: 1, title: '軽い だんご',
      q: '見た目が 同じ 6この だんごの うち、1こだけ 少し 軽い ものが あります。\n\n天びんを 使って、軽い 1こを かならず 見つけるには、最少で 何回 はかれば よい？',
      type: 'number', answer: 2, unit: '回',
      hints: ['天びんの 結果は「左が 軽い・右が 軽い・つりあう」の 3通り。', '3こずつ より、2こずつ のせて 2こ 残す 方が うまく いく。'],
      ex: '2こ と 2こ を のせて、2こは 残します。かたむけば 軽い方の 2こ、つりあえば 残した 2こ の中に あります。あとは その 2こを 1こずつ くらべて 2回。1回では 3通りにしか 分けられないので むりです。',
      check: function (H) { return H.weighMin(6, 'light'); }
    },
    {
      id: 'S25', cat: 'scale', diff: 2, title: 'くだものの つりあい',
      q: '天びんで くだものを くらべました（同じ種類は 同じ重さ）。\n\n・メロン 2こ ＝ りんご 1こ ＋ みかん 2こ\n・りんご 1こ ＝ みかん 4こ\n\nメロン 1こは、みかん 何こ と つりあう？',
      type: 'number', answer: 3, unit: 'こ',
      hints: ['1つ目の式の りんごを、みかん 4こに おきかえる。'],
      ex: 'りんごを みかん 4こに おきかえると、メロン 2こ ＝ みかん 6こ。メロン 1こ ＝ みかん 3こ。',
      check: function (H) { return H.unique(H.product({ me: H.range(1, 40), ap: H.range(1, 40), mi: H.range(1, 10), k: H.range(1, 20) }), [function (w) { return 2 * w.me === w.ap + 2 * w.mi; }, function (w) { return w.ap === 4 * w.mi; }, function (w) { return w.me === w.k * w.mi; }], function (w) { return w.k; }); }
    },
    {
      id: 'S22', cat: 'scale', diff: 2, title: '2g・5g・9g の おもり',
      q: '天びんと、2g・5g・9g の おもりが 1こずつ あります。おもりは どちらの皿に のせても よい（品物と 同じ皿に のせても よい）。\n\n1回で ぴったり はかれる 重さ（1g 以上の 整数）は、全部で 何通り？',
      type: 'number', answer: 11, unit: '通り',
      hints: ['品物と 同じ皿に のせた おもりは「引き算」に なる。たとえば 5−2＝3g。', '足し算だけで 7通り。引き算で 新しく できるのは？'],
      ex: '足し算だけで 2・5・7・9・11・14・16 の 7通り。引き算を 使うと 3（5−2）・4（9−5）・6（9＋2−5）・12（9＋5−2）が ふえます（9−2＝7 と 9−5−2＝2 は もう ある）。合わせて 11通り。',
      check: function (H) { var s = {}; H.product({ a: [-1, 0, 1], b: [-1, 0, 1], c: [-1, 0, 1] }).forEach(function (w) { var v = 2 * w.a + 5 * w.b + 9 * w.c; if (v > 0) s[v] = 1; }); return Object.keys(s).length; }
    },
    {
      id: 'S42', cat: 'scale', diff: 2, title: '5g を はかる',
      q: '天びんと、1g・3g・9g の おもりが 1こずつ あります。おもりは どちらの皿に のせても かまいません。\n\n左の皿に 5g の 品物を のせて、ぴったり つりあわせました。\n\nこのとき、品物と 同じ 左の皿に のっている おもりは、合わせて 何g？',
      type: 'number', answer: 4, unit: 'g',
      hints: ['右の皿だけに おもりを のせても 5g は 作れない（1・3・4・9・10・12・13）。', '5＋□＝9 に なるように、品物の がわに おもりを 足す。'],
      ex: '右に 9g、左に 品物（5g）と 1g・3g を のせると、5＋1＋3＝9 で つりあいます。左の おもりは 合わせて 4g。ほかの のせ方では つりあいません。',
      check: function (H) { return H.unique(H.product({ a: [-1, 0, 1], b: [-1, 0, 1], c: [-1, 0, 1] }), [function (w) { return 5 - (w.a + 3 * w.b + 9 * w.c) === 0; }], function (w) { return (w.a < 0 ? 1 : 0) + (w.b < 0 ? 3 : 0) + (w.c < 0 ? 9 : 0); }); } // −1＝品物と 同じ皿
    },
    {
      id: 'S45', cat: 'scale', diff: 2, title: 'どの ふくろが 軽い？',
      q: '1番〜5番の 5つの ふくろに、コインが たくさん 入っています。ふつうの コインは 1まい 10g ですが、1つの ふくろだけ、中の コインが 全部 9g です。\n\n1番から 1まい、2番から 2まい、…、5番から 5まい 取り出して、まとめて はかりに のせたら 146g でした。\n\n軽い コインの ふくろは 何番？',
      type: 'number', answer: 4, unit: '番',
      hints: ['全部 ふつうの コインなら、15まいで 150g の はず。', '足りない ぶんの g 数 ＝ 軽い コインの まい数。'],
      ex: '15まい 全部が 10g なら 150g。146g は 4g 足りません。軽い コインは 1まいに つき 1g 軽いので、4まい 入っている → 4番の ふくろです。',
      check: function (H) { return H.unique(H.range(1, 5), [function (b) { var t = 0; for (var i = 1; i <= 5; i++) t += i * (i === b ? 9 : 10); return t === 146; }], function (b) { return b; }); }
    },
    {
      id: 'S23', cat: 'scale', diff: 2, title: '5L と 8L で 2L',
      q: '5L の バケツと 8L の バケツが あります（目もりは なし）。水は 川から いくらでも くめます。\n\nできるのは「バケツを 満タンに くむ」「バケツの 水を 全部 すてる」「一方から もう一方へ、入るだけ 移す」の 3つ（どれも 1回と 数える）。\n\nどちらかの バケツに ちょうど 2L を 作るには、最少で 何回？',
      type: 'number', answer: 4, unit: '回',
      hints: ['5L を 2はい 入れようと すると、8L の バケツから あふれる ぶんは？'],
      ex: '①5L を くむ ②8L へ 移す ③5L を もう1度 くむ ④8L へ 入るだけ（3L）移す。5L の バケツに 2L 残ります。4回。',
      check: function (H) { return jugs(H, [5, 8], 2); }
    },
    {
      id: 'S26', cat: 'scale', diff: 2, title: '重い コインが 2まい',
      q: '見た目が 同じ 4まいの コインの うち、2まいは 本物、2まいは 少し 重い ニセモノです（ニセモノ どうしは 同じ重さ）。\n\n天びんを 使って、どの 2まいが ニセモノかを かならず 当てるには、最少で 何回 はかれば よい？',
      type: 'number', answer: 2, unit: '回',
      hints: ['ニセモノの 組は 全部で 6通り。1回（3通りの 結果）では 分けきれない。', 'まず 1まいずつ くらべる。つりあったら？ かたむいたら？'],
      ex: 'A と B を くらべます。かたむけば 重い方が ニセモノで、もう 1まいは C か D の どちらか → A と C を くらべれば わかります（つりあえば C、A が 重ければ D）。つりあったら「A・B が 両方 ニセモノ」か「C・D が 両方」→ A と C を くらべて 決まります。2回。',
      check: function () { var hy = []; for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) { var v = [0, 0, 0, 0]; v[i] = 1; v[j] = 1; hy.push(v); } return weighGen(4, hy, 5); }
    },
    {
      id: 'S21', cat: 'scale', diff: 2, title: '4回で 何まいまで？',
      q: '見た目が 同じ コインの 中に、1まいだけ 少し 重い ニセモノが あります。\n\n天びんを 4回まで 使って よい とき、かならず ニセモノを 見つけられるのは、コインが 最大で 何まいの ときまで？',
      type: 'number', answer: 81, unit: 'まい',
      hints: ['1回で 見つけられるのは 3まいまで（1まいずつ のせて、1まい 残す）。', '2回なら 9まい。3つの 山に 分けるのが コツ。'],
      ex: '天びんの 結果は 3通り なので、1回 はかるごとに 候補を 3分の1 に しぼれます（3つの 山に 分け、2つを くらべる）。1回で 3まい、2回で 9まい、3回で 27まい、4回で 81まい。82まいだと、どう 分けても 28まい以上の 山が 残って 3回では 足りません。',
      check: function () {
        var memo = {};
        function can(m, k) { // 候補 m まい（ほかに 本物は いくらでも ある と しても 同じ）を k 回で
          if (m <= 1) return true; if (k === 0) return false; var key = m + ',' + k; if (key in memo) return memo[key];
          var r = false; for (var a = 1; 2 * a <= m && !r; a++) if (can(a, k - 1) && can(m - 2 * a, k - 1)) r = true;
          return (memo[key] = r);
        }
        var best = 0; for (var m = 1; m <= 300; m++) if (can(m, 4)) best = m; else break; return best;
      }
    },
    {
      id: 'S24', cat: 'scale', diff: 3, title: '4L と 9L で 6L',
      q: '4L の バケツと 9L の バケツが あります（目もりは なし）。水は 川から いくらでも くめます。\n\nできるのは「満タンに くむ」「全部 すてる」「一方から もう一方へ、入るだけ 移す」の 3つ（どれも 1回）。\n\n9L の バケツに ちょうど 6L を 作るには、最少で 何回？',
      type: 'number', answer: 8, unit: '回',
      hints: ['9L から 4L を 2回 くみ出すと、9L の バケツに 1L 残る。', 'その 1L を 4L の バケツに 移しておくと、次に 9L から 移せるのは 3L だけ。'],
      ex: '①9L を くむ ②4L へ 移す（9L に 5L）③4L を すてる ④4L へ 移す（1L 残る）⑤4L を すてる ⑥残りの 1L を 4L の バケツへ ⑦9L を くむ ⑧4L の バケツへ 入るだけ（3L）移す。9L の バケツに 6L。8回です。',
      check: function (H) { return jugs(H, [4, 9], 6); }
    },
    {
      id: 'S39', cat: 'scale', diff: 3, title: 'ニセモノは ないかも しれない',
      q: '9まいの コインが あります。「全部 本物」か、「1まいだけ 少し 重い ニセモノが まざっている」かの どちらかです。\n\n天びんを 使って、ニセモノが あるか ないか、あるなら どれかを かならず 当てるには、最少で 何回 はかれば よい？',
      type: 'number', answer: 3, unit: '回',
      hints: ['「重い 1まいが かならず ある」なら 9まいは 2回で 足りる。', 'こんどは 答えが「1番〜9番」と「ニセモノなし」の 10通り。2回の 結果は 何通り？'],
      ex: '答えは「どれか 1まい」の 9通り＋「なし」の 10通り。天びん 2回の 結果は 3×3＝9通り しかないので 分けきれません。3回 あれば できるので、答えは 3回。「ないかも」の 1通りが ふえた だけで 1回 多く なります。',
      check: function () { var hy = [[0, 0, 0, 0, 0, 0, 0, 0, 0]]; for (var i = 0; i < 9; i++) { var v = [0, 0, 0, 0, 0, 0, 0, 0, 0]; v[i] = 1; hy.push(v); } return weighGen(9, hy, 4); }
    },
    {
      id: 'S27', cat: 'scale', diff: 3, title: '重い 1まいと 軽い 1まい',
      q: '4まいの コインの うち、2まいは 本物。残りの 1まいは 本物より 少し 重く、もう 1まいは 同じだけ 軽い（だから 重いのと 軽いのを いっしょに のせると、本物 2まいと つりあう）。\n\n天びんを 使って、「どれが 重くて、どれが 軽いか」を かならず 当てるには、最少で 何回 はかれば よい？',
      type: 'number', answer: 3, unit: '回',
      hints: ['重い・軽いの 組は 4×3＝12通り。天びん 2回の 結果は 9通り。'],
      ex: '「重いのは どれ・軽いのは どれ」の 組は 12通り。2回 はかっても 結果は 3×3＝9通りなので、分けきれません。3回 あれば（1まいずつ 順に くらべて）当てられます。',
      check: function () { var hy = []; for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) if (i !== j) { var v = [0, 0, 0, 0]; v[i] = 1; v[j] = -1; hy.push(v); } return weighGen(4, hy, 5); }
    },
    {
      id: 'S29', cat: 'scale', diff: 3, title: 'いちばん 重いのと 軽いの',
      q: '重さが 全部 ちがう 4つの 石が あります。天びんに 1つずつ のせて、どちらが 重いかを くらべます。\n\n「いちばん 重い石」と「いちばん 軽い石」の 両方を かならず 見つけるには、最少で 何回 くらべれば よい？',
      type: 'number', answer: 4, unit: '回',
      hints: ['いちばん 重いのを 3回で 見つけてから、軽いのを さがすと 5回。もっと うまく できる。', 'まず 2つずつの 組で くらべる（2回）。重い方どうし、軽い方どうしで…。'],
      ex: '①A と B ②C と D を くらべます。③「重かった 2つ」を くらべると いちばん 重い石、④「軽かった 2つ」を くらべると いちばん 軽い石。4回です。3回では 決まらない 場合が 残ります。',
      check: function (H) { return H.sortMin(4, function (set) { var a = set[0]; return set.every(function (p) { return p.indexOf(0) === a.indexOf(0) && p.indexOf(3) === a.indexOf(3); }); }); }
    },
    /* ---------- 移動・手数 ---------- */
    {
      id: 'M20', cat: 'move', diff: 1, title: 'ネコと カナリア',
      q: '農夫が イヌ・ネコ・カナリア を つれて 川を わたります。ボートには 農夫のほかに 1ぴきしか のせられません。\n\n農夫が そばに いないと、ネコは カナリアを おそいます（イヌは おとなしくて、だれとでも 平気）。\n\n3びきを 全部 向こう岸へ 運ぶには、ボートは 最少で 何回 川を わたる？（行きも 帰りも 1回と 数える）',
      type: 'number', answer: 5, unit: '回',
      hints: ['3びき 運ぶには、行き 3回と、その間の 帰り 2回が どうしても いる。', 'あぶないのは「ネコと カナリアだけ」が 残るとき。最初に ネコか カナリアを 運べば よい。'],
      ex: '①ネコを 運ぶ ②もどる ③カナリアを 運ぶ…と すると 向こうで ネコと いっしょに なるので、③は イヌを 運び ④もどる ⑤カナリアを 運ぶ。5回。3びきを 1ぴきずつ 運ぶ 最少の 回数で できます。',
      check: function (H) { return ferry(H, 3, [[1, 2]], 1); }
    },
    {
      id: 'M28', cat: 'move', diff: 1, title: '3段 のぼって 2段 おりる',
      q: '10段の 階段が あります。キュッポは「3段 のぼる」か「2段 おりる」の どちらかの ジャンプしか できません。地面より 下や、10段目より 上へは 行けません。\n\n地面から ちょうど 10段目に 立つには、最少で 何回 ジャンプする？',
      type: 'number', answer: 5, unit: '回',
      hints: ['3回 のぼると 9段目。次に のぼると 行きすぎ。', '1回 おりてから のぼると？'],
      ex: '3段ずつ 3回で 9段目。2段 おりて 7段目、3段 のぼって 10段目。全部で 5回。「のぼる 4回・おりる 1回」（3×4−2＝10）より 少なくは できません。',
      check: function (H) { return H.bfs(0, function (s) { return [s + 3, s - 2].filter(function (x) { return x >= 0 && x <= 10; }); }, function (s) { return s === 10; }, 40); }
    },
    {
      id: 'M27', cat: 'move', diff: 2, title: '「×2」と「＋3」の 電卓',
      q: 'ふしぎな 電卓には「×2」と「＋3」の 2つの ボタンしか ありません。いま 画面は「1」。\n\n画面を ちょうど「25」に するには、最少で 何回 ボタンを 押す？',
      type: 'number', answer: 5, unit: '回',
      hints: ['25 から 逆に たどる。25 は 奇数なので、最後に 押したのは「＋3」。', '22 ← 11 ← 8 ← 4 ← 1。'],
      ex: '逆から 考えると、25 ←(＋3)← 22 ←(×2)← 11 ←(＋3)← 8 ←(×2)← 4 ←(＋3)← 1。つまり ＋3・×2・＋3・×2・＋3 の 5回です。',
      check: function (H) { return H.bfs(1, function (s) { return [s * 2, s + 3].filter(function (x) { return x <= 25; }); }, function (s) { return s === 25; }, 40); }
    },
    {
      id: 'M35', cat: 'move', diff: 2, title: '「×3」と「−2」の 電卓',
      q: 'こんどの 電卓には「×3」と「−2」の 2つの ボタンしか ありません。いま 画面は「1」。\n\n画面を ちょうど「20」に するには、最少で 何回 ボタンを 押す？',
      type: 'choice', choices: ['6回', '8回', '10回', '何回 押しても できない'], keys: ['6', '8', '10', 'no'], answer: 3,
      hints: ['1 → 3 → 9 → 7 → 21 → 19 …。出てくる数に 共通点は？', '奇数に 3 を かけると？ 奇数から 2 を 引くと？'],
      ex: '奇数に 3 を かけても、奇数から 2 を 引いても、奇数の まま。1 から 始めると ずっと 奇数なので、偶数の 20 には 何回 押しても なりません。',
      check: function (H) {
        // 偶数か 奇数か だけを 追う（これで 行ける数の「形」が 全部 わかる）＋ ねんのため 1万まで 実際に さがす
        var par = { 1: 1 }, ch = true; while (ch) { ch = false; Object.keys(par).forEach(function (p) { [(+p * 3) % 2, ((+p - 2) % 2 + 2) % 2].forEach(function (q) { if (!par[q]) { par[q] = 1; ch = true; } }); }); }
        var d = H.bfs(1, function (s) { return [s * 3, s - 2].filter(function (x) { return x >= -100 && x <= 10000; }); }, function (s) { return s === 20; }, 60);
        if (!par[0] && d === -1) return 'no'; return String(d);
      }
    },
    {
      id: 'M30', cat: 'move', diff: 2, title: '時計の 2つの ボタン',
      q: '時計の 短い針を 動かす ボタンが 2つ あります。「A：5時間 進める」「B：3時間 もどす」。\n\nいま 針は 12時。これを 1時に 合わせるには、最少で 何回 ボタンを 押す？',
      type: 'number', answer: 5, unit: '回',
      hints: ['A だけを 何回か 押すと、12 → 5 → 10 → 3 → 8 → 1。', 'B を まぜても、5回より 少なく できる？（A 2回＋B 3回 でも 1時）'],
      ex: 'A を 5回 押すと 25時間 進んで 1時。A 2回＋B 3回（10−9＝1時間）でも 5回。4回 以下の 組み合わせは 全部 ためしても 1時に なりません。',
      check: function (H) { return H.bfs(0, function (s) { return [(s + 5) % 12, (s + 9) % 12]; }, function (s) { return s === 1; }, 40); }
    },
    {
      id: 'M25', cat: 'move', diff: 2, title: '9つの あかり',
      q: '3×3 の ますに あかりが 9つ あり、いまは 全部 ついています。\n\nあかりを 1つ 押すと、「その あかり」と「上下左右に となりあう あかり」の ついている／消えている が 入れかわります。\n\n9つ 全部を 消すには、最少で 何回 押せば よい？',
      type: 'number', answer: 5, unit: '回',
      hints: ['同じ あかりを 2回 押すと もとに もどる。どれも「押す」か「押さない」か。', '4つの かどと まん中を 押すと？'],
      ex: '4つの かどと まん中の 5つを 1回ずつ 押します。かど：自分の 1回。辺の まん中：両どなりの かど 2回＋まん中 1回＝3回。まん中：自分の 1回。どれも 奇数回 切りかわるので 全部 消えます。4回 以下では できません。',
      check: function (H) {
        var masks = []; for (var y = 0; y < 3; y++) for (var x = 0; x < 3; x++) { var m = 0;[[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var X = x + d[0], Y = y + d[1]; if (X >= 0 && X < 3 && Y >= 0 && Y < 3) m |= 1 << (Y * 3 + X); }); masks.push(m); }
        return H.bfs(511, function (s) { return masks.map(function (m) { return s ^ m; }); }, function (s) { return s === 0; }, 20);
      }
    },
    {
      id: 'M26', cat: 'move', diff: 2, title: 'ナイトの 大旅行',
      q: 'チェスの ナイト（たてに 2・よこに 1、または たてに 1・よこに 2 はなれた ますへ とぶ）が、8×8 の 盤の 左下の かどに います。\n\n右上の かどの ますへ 行くには、最少で 何回 とべば よい？',
      type: 'number', answer: 6, unit: '回',
      hints: ['1回 とぶと、たて・よこ 合わせて 3ます 進む。かどから かどまでは たて 7＋よこ 7＝14ます。', '14÷3＝4.67 → 5回 以上。でも ナイトは 1回 とぶたびに ますの色（白黒）が 変わる。'],
      ex: '合わせて 14ます 進むには 5回 以上。でも ナイトは とぶたびに ますの色が 変わり、左下と 右上の かどは 同じ色なので、回数は 偶数。だから 6回 以上で、実際に 6回で 行けます。',
      check: function (H) {
        return H.bfs([0, 0], function (s) { var o = [];[[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]].forEach(function (d) { var x = s[0] + d[0], y = s[1] + d[1]; if (x >= 0 && x < 8 && y >= 0 && y < 8) o.push([x, y]); }); return o; }, function (s) { return s[0] === 7 && s[1] === 7; }, 30);
      }
    },
    {
      id: 'M29', cat: 'move', diff: 2, title: 'ホットケーキの 山',
      q: '大きさの ちがう 4まいの ホットケーキが 重なっています。上から 順に「3・1・4・2」（数が 大きいほど 大きい）。\n\nフライ返しを 好きな ところに さしこんで、「そこから 上を まとめて ひっくり返す」ことが できます（上下の 順が 逆に なる）。\n\n上から「1・2・3・4」の きれいな 山に するには、最少で 何回 ひっくり返す？',
      type: 'number', answer: 4, unit: '回',
      hints: ['いちばん 大きい 4 を、まず いちばん 上に 出してから、全体を ひっくり返すと 4 が 底に 行く。', '4 が 底に 行ったら、残りの 3まいで 同じことを 考える。'],
      ex: '3142 →（上 3まい）4132 →（4まい 全部）2314 →（上 2まい）3214 →（上 3まい）1234。4回。3回 以下では どう やっても そろいません。',
      check: function (H) { return H.bfs('3142', function (s) { var o = []; for (var k = 2; k <= 4; k++) o.push(s.slice(0, k).split('').reverse().join('') + s.slice(k)); return o; }, function (s) { return s === '1234'; }, 20); }
    },
    {
      id: 'M32', cat: 'move', diff: 2, title: 'となりどうしの 入れかえ',
      q: '5まいの カードが「4・3・1・5・2」の 順に ならんでいます。\n\n1回の 操作で「となりあった 2まい」を 入れかえられます。\n\n「1・2・3・4・5」の 順に ならべるには、最少で 何回？',
      type: 'number', answer: 6, unit: '回',
      hints: ['「大きい数が 小さい数より 左に ある」組を 数えてみよう。4 と 3、4 と 1、…', 'となりを 1回 入れかえると、そういう「逆の 組」は 1つだけ へる。'],
      ex: '「大きい方が 左に ある」組は (4,3) (4,1) (4,2) (3,1) (3,2) (5,2) の 6組。となりを 1回 入れかえるたびに、この 組は ちょうど 1つ へらせます。だから 6回。',
      check: function (H) { return H.bfs('43152', function (s) { var o = []; for (var i = 0; i < 4; i++) o.push(s.slice(0, i) + s[i + 1] + s[i] + s.slice(i + 2)); return o; }, function (s) { return s === '12345'; }, 30); }
    },
    {
      id: 'M33', cat: 'move', diff: 2, title: 'どこでも 入れかえ',
      q: '6まいの カードが「2・3・1・5・6・4」の 順に ならんでいます。\n\n1回の 操作で「好きな 2まい」（はなれていても よい）を 入れかえられます。\n\n「1・2・3・4・5・6」の 順に ならべるには、最少で 何回？',
      type: 'number', answer: 4, unit: '回',
      hints: ['前の 3まい（2・3・1）と 後ろの 3まい（5・6・4）は、それぞれの 中だけで ぐるっと ずれている。', '3まいが ぐるっと ずれているのを 直すには 2回。'],
      ex: '前の 3まい「2・3・1」は 3まいで ひとまわり ずれていて、直すのに 2回。後ろの 3まい「5・6・4」も 同じで 2回。合わせて 4回。3回 以下では そろいません。',
      check: function (H) { return H.bfs('231564', function (s) { var o = []; for (var i = 0; i < 6; i++) for (var j = i + 1; j < 6; j++) { var a = s.split(''), t = a[i]; a[i] = a[j]; a[j] = t; o.push(a.join('')); } return o; }, function (s) { return s === '123456'; }, 20); }
    },
    {
      id: 'M21', cat: 'move', diff: 2, title: 'キツネ・ニワトリ・豆・つぼ',
      q: '農夫が キツネ・ニワトリ・豆の ふくろ・つぼ を 持って 川を わたります。ボートには 農夫のほかに 1つしか のせられません。\n\n農夫が そばに いないと、キツネは ニワトリを おそい、ニワトリは 豆を 食べます（つぼは 何とも 平気）。\n\n4つを 全部 向こう岸へ 運ぶには、ボートは 最少で 何回 川を わたる？（行きも 帰りも 1回と 数える）',
      type: 'number', answer: 9, unit: '回',
      hints: ['1つずつ 4つ 運ぶ だけなら、行き 4回＋帰り 3回＝7回。でも それでは うまく いかない。', 'とちゅうで 1度、向こう岸から ニワトリを つれて 帰る ことに なる。'],
      ex: '①ニワトリを 運ぶ ②もどる ③キツネを 運ぶ ④ニワトリを つれて もどる ⑤豆を 運ぶ ⑥もどる ⑦つぼを 運ぶ ⑧もどる ⑨ニワトリを 運ぶ。9回。ニワトリは キツネとも 豆とも 残せないので、1度 つれて 帰る 往復が ふえます。',
      check: function (H) { return ferry(H, 4, [[0, 1], [1, 2]], 1); }
    },
    {
      id: 'M22', cat: 'move', diff: 3, title: 'おに 4人と 村人 4人',
      q: 'おに 4人と 村人 4人が、3人乗りの ボートで 川を わたります（だれでも こげる。ボートは 空では 動かない）。\n\nこちらの岸・向こうの岸・ボートの上の どこでも、村人が いる場所で「おにの 数が 村人より 多く」なると、村人が おそわれて しまいます。\n\n8人 全員が 無事に わたるには、ボートは 最少で 何回 川を わたる？（行きも 帰りも 1回と 数える）',
      type: 'number', answer: 9, unit: '回',
      hints: ['おに 3人で 行って 1人で 帰る、のような 手も 使える（村人が いない場所は 何人 いても 平気）。', '8人を 3人乗りで 運ぶので、どうしても 何往復か いる。7回では 足りない。'],
      ex: '1つの 例：①おに 3人が 行く ②おに 1人が もどる ③おに 2人が 行く ④おに 1人が もどる（こちらは おに 1・村人 4）⑤村人 3人が 行く ⑥おに 1人と 村人 1人が もどる ⑦おに 1人と 村人 2人が 行く ⑧おに 1人が もどる ⑨おに 2人が 行く。9回。7回 以下では、どう 組んでも だれかが おそわれます。',
      check: function (H) {
        var C = 4, M = 4, B = 3, ok = function (c, m) { return m === 0 || c <= m; };
        return H.bfs([C, M, 1], function (s) {
          var o = [], hc = s[2] ? s[0] : C - s[0], hm = s[2] ? s[1] : M - s[1];
          for (var dc = 0; dc <= hc; dc++) for (var dm = 0; dm <= hm; dm++) { if (dc + dm < 1 || dc + dm > B || !ok(dc, dm)) continue; var nc = s[2] ? s[0] - dc : s[0] + dc, nm = s[2] ? s[1] - dm : s[1] + dm; if (ok(nc, nm) && ok(C - nc, M - nm)) o.push([nc, nm, 1 - s[2]]); }
          return o;
        }, function (s) { return s[0] === 0 && s[1] === 0; }, 60);
      }
    },
    {
      id: 'M23', cat: 'move', diff: 3, title: '5人の つり橋',
      q: '夜、5人が つり橋を わたります。橋は 1度に 2人まで。あかりは 1つしか なく、わたるときは かならず 持って 行きます（だから だれかが 持って もどる）。\n\nわたるのに かかる 時間は、1分・3分・6分・8分・12分（2人で わたるときは おそい方に 合わせる）。\n\n5人 全員が わたり終えるまで、最短で 何分？',
      type: 'number', answer: 29, unit: '分',
      hints: ['いちばん 速い人が 毎回 送りむかえ すると 1＋…で 32分。もっと 短く できる。', 'おそい 2人（8分と 12分）は いっしょに わたらせる。その 前後の あかりの 受けわたしに、速い 2人（1分と 3分）を 使う。'],
      ex: '①1分と 3分が わたる（3）②1分が もどる（1）③8分と 12分が わたる（12）④3分が もどる（3）⑤1分と 6分が わたる（6）⑥1分が もどる（1）⑦1分と 3分が わたる（3）。合計 29分。',
      check: function () {
        var ts = [1, 3, 6, 8, 12], n = 5, full = 31, dist = {}, pq = [[0, full, 1]]; dist[full + ',1'] = 0;
        while (pq.length) {
          pq.sort(function (a, b) { return a[0] - b[0]; }); var cur = pq.shift(), d = cur[0], mask = cur[1], side = cur[2];
          if (mask === 0) return d; if (d > dist[mask + ',' + side]) continue;
          var here = side ? mask : full ^ mask;
          for (var sub = 1; sub <= full; sub++) { if ((sub & here) !== sub) continue; var c = 0, t = 0; for (var i = 0; i < n; i++) if (sub >> i & 1) { c++; t = Math.max(t, ts[i]); } if (c > 2) continue; var nm = side ? mask ^ sub : mask | sub, k = nm + ',' + (1 - side); if (!(k in dist) || dist[k] > d + t) { dist[k] = d + t; pq.push([d + t, nm, 1 - side]); } }
        }
        return -1;
      }
    },
    {
      id: 'M24', cat: 'move', diff: 3, title: 'くいが 4本の 塔',
      q: '大きさの ちがう 5まいの 円ばんが、1本の くいに 大きい順に 積んで あります（いちばん 下が いちばん 大きい）。くいは 全部で 4本。\n\n1回に 1まいずつ、いちばん 上の 円ばんを 別の くいへ 動かせます。ただし 小さい 円ばんの 上に 大きい 円ばんは 置けません。\n\n5まい 全部を 別の 1本の くいへ 移すには、最少で 何回 動かす？',
      type: 'number', answer: 13, unit: '回',
      hints: ['くいが 3本なら 5まいで 31回。4本目が あると ずっと 楽に なる。', '小さい方の 何まいかを、まず 4本 全部を 使って 1本に よけておく。残りは 3本で 動かす。'],
      ex: '小さい 2まいを 1本の くいに よける（4本 使えるので 3回）→ 残りの 大きい 3まいを 残った 3本で 移す（7回）→ よけた 2まいを 上に のせる（3回）。3＋7＋3＝13回。たんさくで これが 最少と 確かめて あります。',
      check: function (H) {
        var n = 5, pegs = 4;
        return H.bfs('00000', function (s) {
          var a = s.split('').map(Number), top = [-1, -1, -1, -1], o = [], d; for (d = n - 1; d >= 0; d--) top[a[d]] = d; // a[d]＝円ばん d（0 が 最小）の いる くい
          for (var p = 0; p < pegs; p++) { if (top[p] < 0) continue; for (var q = 0; q < pegs; q++) { if (p === q) continue; if (top[q] < 0 || top[q] > top[p]) { var b = a.slice(); b[top[p]] = q; o.push(b.join('')); } } }
          return o;
        }, function (s) { return s === '33333'; }, 60);
      }
    },
    {
      id: 'M36', cat: 'move', diff: 3, title: 'ホットケーキ 5まい',
      q: '大きさの ちがう 5まいの ホットケーキが 重なっています。上から 順に「4・1・3・5・2」（数が 大きいほど 大きい）。\n\nフライ返しを 好きな ところに さしこんで、「そこから 上を まとめて ひっくり返す」ことが できます。\n\n上から「1・2・3・4・5」の 山に するには、最少で 何回 ひっくり返す？',
      type: 'number', answer: 5, unit: '回',
      hints: ['はじめは「となりあう 数が つづいている」ところ（1 と 2、2 と 3 …）が 1つも ない。', '1回 ひっくり返して 新しく できる「つづき」は 多くて 1つ。'],
      ex: '1つの 例：41352 →（上 3まい）31452 →（上 4まい）54132 →（5まい 全部）23145 →（上 2まい）32145 →（上 3まい）12345。5回。4回 以下では そろえられません。',
      check: function (H) { return H.bfs('41352', function (s) { var o = []; for (var k = 2; k <= 5; k++) o.push(s.slice(0, k).split('').reverse().join('') + s.slice(k)); return o; }, function (s) { return s === '12345'; }, 20); }
    },
    {
      id: 'M34', cat: 'move', diff: 3, title: 'だんだん 大きく なる ジャンプ',
      q: 'カエルが 数直線の 0 に います。1回目は 1、2回目は 2、3回目は 3 … と、ジャンプの 長さが 1ずつ のびて いきます。毎回、右へ とぶか 左へ とぶかは 自由に えらべます。\n\nちょうど「12」の 場所に 着くには、最少で 何回 ジャンプする？',
      type: 'number', answer: 7, unit: '回',
      hints: ['全部 右へ とぶと 1, 3, 6, 10, 15, 21, 28 …。12 を こえるのは 5回目。', 'どれか 1回を 左に 変えると、着く場所は「その 長さの 2倍」だけ へる（偶数だけ へる）。'],
      ex: '全部 右なら 5回で 15、6回で 21、7回で 28。左に 変えると 偶数ぶん へるので、合計と 12 の 差が 偶数で ないと いけません。15−12＝3、21−12＝9 は 奇数で だめ。28−12＝16 は 偶数で、長さ 1 と 7 を 左に すれば（2＋3＋4＋5＋6−1−7＝12）着きます。7回。',
      check: function (H) { return H.bfs([0, 1], function (s) { return [[s[0] + s[1], s[1] + 1], [s[0] - s[1], s[1] + 1]].filter(function (x) { return Math.abs(x[0]) < 200; }); }, function (s) { return s[0] === 12; }, 30); }
    }
  ], SINCE);
})(typeof window !== 'undefined' ? window : globalThis);
