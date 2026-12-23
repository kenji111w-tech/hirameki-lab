/* 追加の 手作り問題（第10弾）：論理・数理・ひらめき・天びん・移動。形は NOTES.md を 見てください。「今日の1問」には 2026-12-24 から 入る。 */
(function (root) {
  'use strict';
  var SINCE = '2026-12-24';
  function seg(p, q) { return [p[0], p[1], q[0], q[1]]; } // 丸めない（3等分の 点が 辺から ずれると 三角形を 数えそこなう）
  function mix(p, q, t) { return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; }
  function triGrid(n) { var A = [100, 12], B = [14, 168], C = [186, 168], L = [seg(A, B), seg(A, C), seg(B, C)]; for (var k = 1; k < n; k++) { var t = k / n; L.push(seg(mix(A, B, t), mix(A, C, t))); L.push(seg(mix(B, A, t), mix(B, C, t))); L.push(seg(mix(C, A, t), mix(C, B, t))); } return L; }
  var TG2 = triGrid(2), TG3 = triGrid(3);
  root.HIRAMEKI.add([
    /* ---------- 論理 ---------- */
    {
      id: 'L161', cat: 'logic', diff: 1, title: '5人の 円卓 その2',
      q: '円い テーブルに ハル・リク・ユイ・サキ・トモ の 5人が 同じ 間かくで すわっています。\n\n・ハルから 時計回りに 見て、すぐ次が ユイ\n・ユイから 時計回りに 見て、2つ先が サキ\n・ユイと リクは となりどうし ではない\n\nハルから 時計回りに、5人を 順に ならべてください。',
      type: 'order', items: ['ハル', 'リク', 'ユイ', 'サキ', 'トモ'], answer: [0, 2, 4, 3, 1],
      hints: ['ハル・ユイ・□・サキ・□ まで 決まる。'],
      ex: 'ハルの 次が ユイ、その 2つ先が サキ。残りの 2席は「ユイの 次」と「サキの 次」。リクは ユイの となりに なれないので サキの 次、トモが ユイの 次。ハル・ユイ・トモ・サキ・リク。',
      check: function (H) {
        var ws = H.perms(['リク', 'ユイ', 'サキ', 'トモ']).map(function (p) { var o = ['ハル'].concat(p), w = { _o: o }; o.forEach(function (n, i) { w[n] = i; }); return w; });
        return H.unique(ws, [function (w) { return (w.ハル + 1) % 5 === w.ユイ; }, function (w) { return (w.ユイ + 2) % 5 === w.サキ; }, function (w) { var d = (w.ユイ - w.リク + 5) % 5; return d === 2 || d === 3; }], function (w) { return w._o; });
      }
    },
    {
      id: 'L163', cat: 'logic', diff: 1, title: '医者・先生・画家 その2',
      q: 'ハル・リク・ユイ の 3人は、医者・先生・画家の どれか（1人ずつ ちがう）。年も 3人とも ちがいます。\n\n・医者は ハルより 年上\n・画家は ハルより 年下\n・ユイは 画家 ではない\n\nユイの 仕事は？',
      type: 'choice', choices: ['医者', '先生', '画家'], answer: 0,
      hints: ['ハルは「自分より 年上」にも「自分より 年下」にも なれない。ハルの 仕事は？'],
      ex: 'ハルは 医者（ハルより 年上）でも 画家（ハルより 年下）でも ないので 先生。ユイは 画家では ないので 医者。（リクが 画家）',
      check: function (H) {
        var ws = []; H.perms(['医者', '先生', '画家']).forEach(function (j) { H.perms([1, 2, 3]).forEach(function (a) { ws.push({ j: j, a: a }); }); });
        return H.unique(ws, [function (w) { return w.a[w.j.indexOf('医者')] > w.a[0]; }, function (w) { return w.a[w.j.indexOf('画家')] < w.a[0]; }, function (w) { return w.j[2] !== '画家'; }], function (w) { return w.j[2]; });
      }
    },
    {
      id: 'L160', cat: 'logic', diff: 2, title: '5人の 行列 その2',
      q: 'ソラ・ミオ・カイ・レン・ナツ の 5人が 1列に ならんでいます。\n\n・ミオの すぐ後ろは レン\n・レンは まん中（3番目）ではない\n・カイと ナツの 間に ちょうど 2人\n・カイと ソラは 前後に ならんで いない\n\n先頭から 順に ならべてください。',
      type: 'order', items: ['ソラ', 'ミオ', 'カイ', 'レン', 'ナツ'], answer: [0, 4, 1, 3, 2],
      hints: ['「間に 2人」に なれるのは (1番,4番) か (2番,5番)。', 'カイ・ナツ が (1番,4番) だと、ミオ・レンの 2人組は 2・3番に しか 入れない。でも レンは 3番では ない。'],
      ex: 'カイ・ナツ が (1,4) だと ミオ・レンは 2・3番で、レンが 3番に なって だめ。だから カイ・ナツ は (2,5)。残りの 1・3・4番の うち、つづいた 3・4番が ミオ・レン、1番が ソラ。カイは ソラの となり（2番）に なれないので 5番、ナツが 2番。ソラ・ナツ・ミオ・レン・カイ。',
      check: function (H) { return H.unique(H.ranks(['ソラ', 'ミオ', 'カイ', 'レン', 'ナツ']), [function (w) { return w.ミオ + 1 === w.レン; }, function (w) { return w.レン !== 3; }, function (w) { return Math.abs(w.カイ - w.ナツ) === 3; }, function (w) { return Math.abs(w.カイ - w.ソラ) !== 1; }], function (w) { return w._order; }); }
    },
    {
      id: 'L168', cat: 'logic', diff: 2, title: 'ほめ合う 2人',
      q: 'A・B・C は それぞれ「正直者（いつも 本当）」か「うそつき（いつも うそ）」です。\n\nA「C は うそつきだ」\nB「わたしと C は 同じ なかまだ（2人とも 正直者か、2人とも うそつき）」\nC「B は 正直者だ」\n\n正直者は だれ？',
      type: 'choice', choices: ['A だけ', 'B と C', 'A と B', '3人とも'], keys: ['1', '6', '3', '7'], answer: 1,
      hints: ['C が 正直者なら B も 正直者。C が うそつきなら B も うそつき。つまり B と C は 同じ なかま。', 'すると B の 言葉は 本当。'],
      ex: 'C の 言葉から、B と C は 同じ なかま（C が 本当なら B は 正直者、C が うそなら B は うそつき）。すると B の「同じ なかま」は 本当なので B は 正直者、C も 正直者。A の「C は うそつき」は うそ。正直者は B と C。',
      check: function (H) {
        var S = [function (w) { return !(w >> 2 & 1); }, function (w) { return (w >> 1 & 1) === (w >> 2 & 1); }, function (w) { return !!(w >> 1 & 1); }];
        return String(H.unique(H.range(0, 7), S.map(function (f, i) { return function (w) { return f(w) === !!(w >> i & 1); }; }), function (w) { return w; }));
      }
    },
    {
      id: 'L169', cat: 'logic', diff: 2, title: 'かぎを なくしたのは',
      q: 'A・B・C・D・E の うち 1人が、部室の かぎを なくしました。\n\nA「D か B だ」\nB「A では ない」\nC「D か A だ」\nD「A は 本当の ことを 言っている」\nE「わたしでは ない」\n\nうそを ついているのは 1人だけ。なくしたのは だれ？',
      type: 'choice', choices: ['A', 'B', 'C', 'D', 'E'], answer: 1,
      hints: ['D は A の 味方。A が うそなら D も うそで、うそつきが 2人に なる。', 'A は 本当。なくしたのは D か B。D だと すると、うそつきは だれ？'],
      ex: 'A が うそなら D も うそで 2人に なるので、A と D は 本当。なくしたのは D か B。D なら 5人とも 本当に なって「うそつき 1人」に 合いません。B なら、C の「D か A」だけが うそ。なくしたのは B。',
      check: function (H) {
        var N = ['A', 'B', 'C', 'D', 'E'], ws = H.product({ c: N, L: [0, 1, 2, 3, 4] }); // L＝うそつきの 番号
        return H.unique(ws, [function (w) { var t = [w.c === 'D' || w.c === 'B', w.c !== 'A', w.c === 'D' || w.c === 'A', w.L !== 0, w.c !== 'E']; return t.every(function (v, i) { return v === (i !== w.L); }); }], function (w) { return w.c; });
      }
    },
    {
      id: 'L170', cat: 'logic', diff: 2, title: '犬と 猫の アンケート',
      q: '30人の クラスで アンケートを 取りました。犬を かっている 人は 18人、猫を かっている 人は 15人、どちらも かって いない 人は 5人でした。\n\n犬も 猫も 両方 かっている 人は 何人？',
      type: 'number', answer: 8, unit: '人',
      hints: ['どちらかを かっている 人は 30−5＝25人。', '18＋15＝33 は、両方 かっている 人を 2回 数えている。'],
      ex: 'どちらかを かっている 人は 25人。18＋15＝33人 と 数えると、両方の 人を 2回 数えているので、33−25＝8人が 両方 かっています。',
      check: function (H) { return H.unique(H.range(0, 15), [function (b) { return (18 - b) + (15 - b) + b + 5 === 30; }], function (b) { return b; }); }
    },
    {
      id: 'L162', cat: 'logic', diff: 3, title: '4人の 習いごと その2',
      q: 'ハル・リク・ユイ・サキ は、水泳・ピアノ・書道・サッカー を 1つずつ 習っています。習う日は 月・火・水・木 の どれかで、4人とも ちがう 曜日です。\n\n・ピアノは 水曜日\n・ハルの 習いごとは ピアノより 前の 曜日\n・ユイの 習いごとは 水曜日 ではない\n・ユイの 習いごとは 書道より 前の 曜日\n・サキの 習いごとは サッカーより 前の 曜日\n\nサキの 習いごとは？',
      type: 'choice', choices: ['水泳', 'ピアノ', '書道', 'サッカー'], answer: 1,
      hints: ['水曜日の ピアノは、ハルでも ユイでも ない。サキか リク。', 'リクが ピアノ（水曜）だと すると、ハル・ユイ・サキは 月・火・木。「〜より 前」の 人は 木曜に なれない。'],
      ex: 'ピアノ（水曜）は ハル（ピアノより 前）でも ユイ（水曜では ない）でも ないので、サキか リク。リクだと、残りの 月・火・木に ハル・ユイ・サキ。でも 3人とも「何かより 前」なので、だれも いちばん 後ろの 木曜に なれません。だから ピアノは サキ。',
      check: function (H) {
        var ws = []; H.perms(['水泳', 'ピアノ', '書道', 'サッカー']).forEach(function (s) { H.perms([0, 1, 2, 3]).forEach(function (d) { ws.push({ s: s, d: d }); }); }); // 0 ハル・1 リク・2 ユイ・3 サキ
        var day = function (w, k) { return w.d[w.s.indexOf(k)]; };
        return H.unique(ws, [function (w) { return day(w, 'ピアノ') === 2; }, function (w) { return w.d[0] < day(w, 'ピアノ'); }, function (w) { return w.d[2] !== 2; }, function (w) { return w.d[2] < day(w, '書道'); }, function (w) { return w.d[3] < day(w, 'サッカー'); }], function (w) { return w.s[3]; });
      }
    },
    {
      id: 'L164', cat: 'logic', diff: 3, title: '総当たりの 最後の 1試合 その3',
      q: 'A・B・C・D の 4チームが 総当たりで 1回ずつ 戦いました（引き分けは なし）。\n\n・A は 1勝 しか できなかった\n・A は B に 勝った\n・C は B に 勝った\n・C と D は 勝った 数が 同じ\n\nC と D の 試合は、どちらが 勝った？',
      type: 'choice', choices: ['C', 'D'], answer: 1,
      hints: ['A の 1勝は B から。だから A は C と D に 負けた。', 'C は A と B に 勝って、もう 2勝。D に も 勝つと 3勝で、D は 追いつけない。'],
      ex: 'A は C・D に 負けています。C は A・B に 勝って 2勝。C が D にも 勝つと 3勝ですが、D は 多くて 2勝で 合いません。だから D が C に 勝ち、C は 2勝。D も 2勝（A と C に 勝ち、B に 負け）で そろいます。',
      check: function (H) {
        var T = ['A', 'B', 'C', 'D'], pairs = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
        var ws = H.range(0, 63).map(function (m) { var win = [0, 0, 0, 0], beat = {}; pairs.forEach(function (p, i) { var w = m >> i & 1 ? p[0] : p[1], l = m >> i & 1 ? p[1] : p[0]; win[w]++; beat[T[w] + T[l]] = 1; }); return { win: win, beat: beat }; });
        return H.unique(ws, [function (w) { return w.win[0] === 1; }, function (w) { return !!w.beat.AB; }, function (w) { return !!w.beat.CB; }, function (w) { return w.win[2] === w.win[3]; }], function (w) { return w.beat.CD ? 'C' : 'D'; });
      }
    },
    {
      id: 'L165', cat: 'logic', diff: 3, title: '5人の 競走と 4人の 予想 その2',
      q: 'アキ・イオ・ウタ・エマ・オト の 5人が 競走を します（同着は なし）。4人の 友だちが 2つずつ 予想しました。\n\n1人目「アキが 4位、ウタが 3位」\n2人目「アキが 5位、イオが 1位」\n3人目「ウタが 5位、オトが 3位」\n4人目「エマが 1位、オトが 2位」\n\n4人とも、予想の「ちょうど 片方だけ」が 当たりました。1位から 順に ならべてください。',
      type: 'order', items: ['アキ', 'イオ', 'ウタ', 'エマ', 'オト'], answer: [1, 4, 3, 0, 2],
      hints: ['「エマが 1位」が 当たりだと して 進めよう。2人目は「アキ 5位」、1人目は「ウタ 3位」、3人目は…？', 'むじゅん するので「オトが 2位」が 当たり。'],
      ex: 'エマ 1位だと、2人目は アキ 5位、1人目は ウタ 3位、3人目は オト 3位が 当たりの はずで、3位が 2人。むじゅん。だから オトが 2位。3人目は「ウタ 5位」、2人目は「イオ 1位」、1人目は「アキ 4位」が 当たり。残った エマが 3位。イオ・オト・エマ・アキ・ウタ。',
      check: function (H) {
        var one = function (a, b) { return a !== b; };
        return H.unique(H.ranks(['アキ', 'イオ', 'ウタ', 'エマ', 'オト']), [function (w) { return one(w.アキ === 4, w.ウタ === 3); }, function (w) { return one(w.アキ === 5, w.イオ === 1); }, function (w) { return one(w.ウタ === 5, w.オト === 3); }, function (w) { return one(w.エマ === 1, w.オト === 2); }], function (w) { return w._order; });
      }
    },
    {
      id: 'L166', cat: 'logic', diff: 3, title: '4けたの 数当て その2',
      q: '4つの 数字が 全部 ちがう 4けたの 番号（0 も 使う）を 当てます。4回 予想して、こう 言われました。\n\n「5362」→ 1つも 合っていない\n「4182」→ 数字も 場所も 合っているのが 2つ（ほかは 使われていない）\n「6501」→ 数字も 場所も 合っているのが 1つ、数字だけ 合っているのが 1つ\n「2945」→ 数字だけ 合っているのが 1つ（場所は ちがう）\n\n番号は？',
      type: 'number', answer: 4107, unit: '', digits: 4,
      hints: ['5・3・6・2 は なし。「6501」から、0 と 1 は 両方 入っていて、片方だけ 場所が 合う。', '「4182」は「場所ちがい」が 0。1 が 入っているなら、百の位（4182 での 1 の 場所）に ある はず。'],
      ex: '5・3・6・2 は なし。「6501」から 0 と 1 が 入っています。「4182」には 場所ちがいが ないので、1 は 百の位。すると「6501」で 場所が 合うのは 0（十の位）。「4182」の もう 1つは 4（千の位）で、8 は なし。41 0 □。「2945」で 合うのは 4 なので 9 は なし。残る 数字は 7。4107。',
      check: function (H) {
        var codes = []; for (var n = 0; n < 10000; n++) { var s = ('000' + n).slice(-4), ok = true; for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) if (s[i] === s[j]) ok = false; if (ok) codes.push(s); }
        function hb(c, g) { var h = 0, b = 0; for (var i = 0; i < 4; i++) { if (c[i] === g[i]) h++; else if (c.indexOf(g[i]) >= 0) b++; } return h + ',' + b; }
        return +H.unique(codes, [function (c) { return hb(c, '5362') === '0,0'; }, function (c) { return hb(c, '4182') === '2,0'; }, function (c) { return hb(c, '6501') === '1,1'; }, function (c) { return hb(c, '2945') === '0,1'; }], function (c) { return c; });
      }
    },
    {
      id: 'L167', cat: 'logic', diff: 3, title: '1つ 本当、1つ うそ その2',
      q: 'ある 2けたの数について、3人が 2つずつ 話しました。\n\nア「十の位は 一の位より 大きい」「偶数だ」\nイ「5 の倍数だ」「数字を 足すと 8」\nウ「同じ数を 2回 かけた数だ（16 や 25 のような数）」「30 より 小さい」\n\n3人とも、言ったことの 片方が 本当で 片方が うそです。この数は？',
      type: 'number', answer: 26, unit: '',
      hints: ['ウから：「30 以上の 平方数（36・49・64・81）」か「30 より 小さくて 平方数で ない 数」。', '36・49・64・81 は、イの 2つが 両方 うそ。だから 30 より 小さい。'],
      ex: '36・49・64・81 は イの 2つとも うそに なるので だめ。数は 30 より 小さく、平方数では ない。イの 片方だけ 合うのは 10・15・20（5 の倍数）と 17・26（数字の和が 8）。アの 片方だけ 合うのは 26（偶数だが 十の位の 方が 小さい）だけ。',
      check: function (H) {
        var P = [[function (x) { return Math.floor(x / 10) > x % 10; }, function (x) { return x % 2 === 0; }], [function (x) { return x % 5 === 0; }, function (x) { return H.digsum(x) === 8; }], [function (x) { return Math.sqrt(x) % 1 === 0; }, function (x) { return x < 30; }]];
        return H.unique(H.range(10, 99), P.map(function (p) { return function (x) { return p[0](x) !== p[1](x); }; }), function (x) { return x; });
      }
    },
    /* ---------- 数理・ひらめき ---------- */
    {
      id: 'T180', cat: 'lateral', diff: 1, title: '三角形は いくつ？ その2', fig: { lines: TG2, box: [200, 180] },
      q: '大きな 正三角形の 3つの 辺の まん中を 結びました。\n\nこの 図の 中に、三角形は 大小 あわせて 全部で いくつ ある？',
      type: 'number', answer: 5, unit: 'こ',
      hints: ['小さい 三角形を 数えたら、全体の 大きな 三角形も 忘れずに。'],
      ex: '小さい 三角形が 4つ（上向き 3つ・下向き 1つ）と、全体の 大きな 三角形が 1つ。合わせて 5こ。',
      check: function (H) { return H.triCount(TG2); }
    },
    {
      id: 'T181', cat: 'lateral', diff: 3, title: '三角形は いくつ？ その3', fig: { lines: TG3, box: [200, 180] },
      q: '大きな 正三角形の どの 辺も 3等分 して、辺と 平行な 線を 引きました。\n\nこの 図の 中に、三角形は 大小 あわせて 全部で いくつ ある？',
      type: 'number', answer: 13, unit: 'こ',
      hints: ['いちばん 小さい 三角形は 9つ（上向き 6・下向き 3）。', '小さい 三角形 4つぶんの 大きさの 三角形が 3つ。そして 全体。'],
      ex: 'いちばん 小さい 三角形が 9つ。小さい 三角形 4つぶんの 三角形が 3つ（3つの かどに 1つずつ）。全体が 1つ。9＋3＋1＝13こ。',
      check: function (H) { return H.triCount(TG3); }
    },
    {
      id: 'T182', cat: 'lateral', diff: 1, title: 'エレベーターの 時間',
      q: 'エレベーターが 1階から 5階まで 上がるのに 20秒 かかります（とちゅうで 止まらない・速さは 同じ）。\n\n1階から 10階まで 上がるには 何秒 かかる？',
      type: 'number', answer: 45, unit: '秒',
      hints: ['1階から 5階まで、上がるのは 何階ぶん？'],
      ex: '1階から 5階までは 4階ぶん なので、1階ぶん 5秒。1階から 10階までは 9階ぶんで 45秒。「2倍で 40秒」では ありません。',
      check: function () { var per = 20 / (5 - 1); return per * (10 - 1); }
    },
    {
      id: 'T183', cat: 'lateral', diff: 1, title: '3日で 読んだ 本',
      q: '1さつの 本を 3日で 読みました。1日目に 全体の 半分、2日目に「残りの 半分」、3日目に 最後の 30ページを 読みました。\n\nこの 本は 全部で 何ページ？',
      type: 'number', answer: 120, unit: 'ページ',
      hints: ['3日目の 30ページは、2日目の 朝に 残っていた ページの 半分。'],
      ex: '3日目の 30ページは、2日目に 残っていた ぶんの 半分。2日目の 朝は 60ページ 残っていて、それが 全体の 半分。全部で 120ページ。',
      check: function (H) { return H.unique(H.range(1, 1000), [function (n) { return n - n / 2 - n / 4 === 30; }], function (n) { return n; }); }
    },
    {
      id: 'T184', cat: 'lateral', diff: 1, title: 'サイコロの 見える 面',
      q: 'ふつうの サイコロを 1こ、机の 上に 置きます。机に ついた 面 いがいの 5つの 面が 見えています。\n\n見えている 5つの 面の 目の 合計は、最大で いくつ？',
      type: 'number', answer: 20, unit: '',
      hints: ['サイコロの 目を 全部 足すと 1＋2＋…＋6＝21。', 'かくれる 面を いちばん 小さく すれば よい。'],
      ex: '6つの 面の 合計は 21。机に つく 面を「1」に すれば、見える 面の 合計は 21−1＝20。',
      check: function () { var best = 0; for (var hide = 1; hide <= 6; hide++) best = Math.max(best, 21 - hide); return best; }
    },
    {
      id: 'T185', cat: 'lateral', diff: 2, title: 'パンを 分け合った 旅人',
      q: '旅人 A は パンを 5こ、旅人 B は パンを 3こ 持っています。そこへ おなかを すかせた 旅人 C が 来たので、8この パンを 3人で 同じ 量ずつ 食べました。\n\nC は お礼に 金貨 8まいを 置いて 行きました。「あげた パンの 量」に 合わせて 公平に 分けると、A は 金貨を 何まい もらう？',
      type: 'number', answer: 7, unit: 'まい',
      hints: ['「5まいと 3まい」では ない。A も B も 自分で 食べた ぶんが ある。', '1人が 食べたのは 8÷3＝3分の8 こ。A が C に あげたのは 5−3分の8。'],
      ex: '1人 3分の8 こ ずつ 食べました。A が あげたのは 5−3分の8＝3分の7 こ、B が あげたのは 3−3分の8＝3分の1 こ。7 対 1 なので、A が 7まい、B が 1まい。',
      check: function (H) { return H.unique(H.range(0, 8), [function (a) { var ga = 5 * 3 - 8, gb = 3 * 3 - 8; return a * gb === (8 - a) * ga; }], function (a) { return a; }); } // 3倍して 整数で くらべる
    },
    {
      id: 'T186', cat: 'lateral', diff: 2, title: '空きびん 3本で 1本',
      q: 'ある 店では、ジュースの 空きびんを 3本 持って 行くと、新しい ジュース 1本と 交換して くれます。\n\n最初に ジュースを 10本 買いました。交換を くり返すと、全部で 何本 飲める？（びんを 借りたり は しない）',
      type: 'number', answer: 14, unit: '本',
      hints: ['10本 飲むと 空きびん 10本。3本ずつ 交換して 3本 もらえ、1本 あまる。', 'もらった 3本を 飲むと、また 空きびんが できる。'],
      ex: '10本 飲む → 空きびん 10本 → 3本 もらう（あまり 1本）→ 飲んで 空きびん 4本 → 1本 もらう（あまり 1本）→ 飲んで 空きびん 2本。ここで 終わり。10＋3＋1＝14本。',
      check: function () { var full = 10, empty = 0, drunk = 0; while (full > 0) { drunk += full; empty += full; full = Math.floor(empty / 3); empty %= 3; } return drunk; }
    },
    {
      id: 'T187', cat: 'lateral', diff: 2, title: '箱に かける ひも',
      q: 'たて 30cm・よこ 20cm・高さ 10cm の 箱に、ひもを 十字に かけます（上から 見ると「＋」の 形。たて向きに 1周、よこ向きに 1周）。結び目には 20cm 使います。\n\nひもは 全部で 何cm 必要？',
      type: 'number', answer: 160, unit: 'cm',
      hints: ['たて向きの 1周：たて 30cm を 2回（上と 下）、高さ 10cm を 2回。', 'よこ向きの 1周：よこ 20cm を 2回、高さ 10cm を 2回。'],
      ex: 'たて向きの 1周は 30×2＋10×2＝80cm。よこ向きの 1周は 20×2＋10×2＝60cm。結び目 20cm を 足して 160cm。高さは 全部で 4回 通ります。',
      check: function () { var a = 30, b = 20, h = 10; return (2 * a + 2 * h) + (2 * b + 2 * h) + 20; }
    },
    {
      id: 'T188', cat: 'lateral', diff: 2, title: 'コインの まわりに コイン',
      q: '同じ 大きさの コインが たくさん あります。机に 1まい 置き、その まわりに、まん中の コインに ぴったり ふれるように コインを ならべて いきます（となりどうしも ぴったり ふれる・重ねない）。\n\nまん中の コインの まわりに、ちょうど 何まい ならぶ？',
      type: 'number', answer: 6, unit: 'まい',
      hints: ['ふれあう 3まいの コインの 中心を 結ぶと、どんな 三角形？', '正三角形の かどは 60°。まん中の まわりは 360°。'],
      ex: 'ふれあう 3まいの 中心を 結ぶと 正三角形（どの 辺も コイン 1まいぶん）。かどは 60° なので、まん中の まわり 360° に ちょうど 6まい 入ります。大きさに 関係なく、いつも 6まい。',
      check: function () { // 半径 1 の 円を、中心から きょり 2 の 円周上に ならべる。となりと ふれる ＝ 中心間 2
        var step = 2 * Math.asin(1 / 2), n = 2 * Math.PI / step; if (Math.abs(n - Math.round(n)) > 1e-9) throw new Error('ぴったり 入らない'); return Math.round(n);
      }
    },
    {
      id: 'T189', cat: 'lateral', diff: 3, title: 'サイコロを 開く',
      q: '紙で できた サイコロの 形の 箱（立方体）を、辺に そって はさみで 切り、1まいに つながった 平らな 形（展開図）に 開きます。\n\n切る 辺は 何本？（立方体の 辺は 全部で 12本）',
      type: 'number', answer: 7, unit: '本',
      hints: ['開いた あとも、6つの 面は 1まいに つながっている。', '6つの 面を 1つに つなぐには、つながった ままの 辺が 何本 いる？'],
      ex: '6まいの 面を 1まいに つなげて おくには、つながった ままの 辺が 5本 必要（1本 つなぐごとに 面が 1まい ふえる）。12本の うち 残すのは 5本、切るのは 7本。どんな 開き方でも 7本です。',
      check: function () {
        // 面 6つ（±x, ±y, ±z）。となりあう 面の 組＝辺 12本。「切らない 辺」で 6面が ちょうど 木の 形に つながる ものを 全部 数え、切る 本数が 1通りか 確かめる
        var F = [0, 1, 2, 3, 4, 5], E = []; for (var i = 0; i < 6; i++) for (var j = i + 1; j < 6; j++) if ((i >> 1) !== (j >> 1)) E.push([i, j]);
        var cuts = {};
        for (var m = 0; m < 4096; m++) { var par = F.slice(), keep = 0, cyc = false; var find = function (x) { while (par[x] !== x) x = par[x]; return x; }; for (var e = 0; e < 12; e++) if (m >> e & 1) { keep++; var a = find(E[e][0]), b = find(E[e][1]); if (a === b) cyc = true; else par[a] = b; } if (cyc) continue; var roots = {}; F.forEach(function (x) { roots[find(x)] = 1; }); if (Object.keys(roots).length === 1) cuts[12 - keep] = 1; }
        var k = Object.keys(cuts); if (k.length !== 1) throw new Error('1通り ではない'); return +k[0];
      }
    },
    {
      id: 'A210', cat: 'math', diff: 1, title: 'かけて 36',
      q: '2つの 正の整数を かけると 36 に なります。\n\nそのような 2つの 数の 組は 何通り？（3×12 と 12×3 は 同じ 組と 数える。同じ 数どうしでも よい）',
      type: 'number', answer: 5, unit: '通り',
      hints: ['小さい方の 数を 1 から 順に ためす。', '6×6 を 忘れずに。'],
      ex: '1×36・2×18・3×12・4×9・6×6 の 5通り。',
      check: function () { var c = 0; for (var a = 1; a <= 36; a++) for (var b = a; b <= 36; b++) if (a * b === 36) c++; return c; }
    },
    {
      id: 'A211', cat: 'math', diff: 1, title: '100円玉と 50円玉',
      q: 'さいふに 100円玉と 50円玉が 合わせて 12まい あり、全部で 900円です。\n\n100円玉は 何まい？',
      type: 'number', answer: 6, unit: 'まい',
      hints: ['12まい 全部が 50円玉なら 600円。', '50円玉 1まいを 100円玉に かえると 50円 ふえる。'],
      ex: '全部 50円玉なら 600円。900円まで あと 300円。1まい かえるごとに 50円 ふえるので、300÷50＝6まいが 100円玉。',
      check: function (H) { return H.unique(H.range(0, 12), [function (a) { return 100 * a + 50 * (12 - a) === 900; }], function (a) { return a; }); }
    },
    {
      id: 'A212', cat: 'math', diff: 1, title: '2点と 3点で 11点',
      q: 'バスケットボールの シュートは、2点か 3点（フリースローは なし）。ある 選手が ちょうど 11点 取りました。\n\n「2点の 本数と 3点の 本数」の 組み合わせは 何通り 考えられる？',
      type: 'number', answer: 2, unit: '通り',
      hints: ['3点の 本数は 奇数で ないと、合計が 奇数に ならない。'],
      ex: '3点が 1本なら 残り 8点で 2点が 4本。3点が 3本なら 残り 2点で 2点が 1本。3点が 偶数本だと 合計が 偶数に なって しまいます。2通り。',
      check: function () { var c = 0; for (var a = 0; a <= 6; a++) for (var b = 0; b <= 6; b++) if (2 * a + 3 * b === 11) c++; return c; }
    },
    {
      id: 'A213', cat: 'math', diff: 1, title: '7 の倍数は いくつ？',
      q: '1 から 200 までの 整数の 中に、7 の倍数は いくつ ある？',
      type: 'number', answer: 28, unit: 'こ',
      hints: ['200÷7＝28 あまり 4。'],
      ex: '7×28＝196 が 200 以下で いちばん 大きい 7 の倍数。7×1 から 7×28 まで、28こ。',
      check: function (H) { return H.range(1, 200).filter(function (n) { return n % 7 === 0; }).length; }
    },
    {
      id: 'A214', cat: 'math', diff: 2, title: '足して 10 の 3つの 数',
      q: 'ちがう 3つの 正の整数を 足して 10 に します。\n\n3つの 数の 組は 何通り？（ならべる 順番が ちがう だけの ものは 同じ）',
      type: 'number', answer: 4, unit: '通り',
      hints: ['いちばん 小さい 数が 1 の とき：残り 2つで 9。(2,7) (3,6) (4,5)。', 'いちばん 小さい 数が 2 の とき：残り 2つで 8。'],
      ex: '(1,2,7)・(1,3,6)・(1,4,5)・(2,3,5) の 4通り。いちばん 小さい 数が 3 以上だと、合計が 3＋4＋5＝12 を こえて しまいます。',
      check: function () { var c = 0; for (var a = 1; a <= 10; a++) for (var b = a + 1; b <= 10; b++) for (var d = b + 1; d <= 10; d++) if (a + b + d === 10) c++; return c; }
    },
    {
      id: 'A215', cat: 'math', diff: 2, title: '0 と 1 だけの 数え方',
      q: '0 と 1 の 2つの 数字 だけで 数を 数える 方法が あります（2 に なったら くり上がる）。\n\n　1 → 1\n　2 → 10\n　3 → 11\n　4 → 100\n　5 → 101\n\nこの 数え方で、「10」は どう 書く？',
      type: 'number', answer: 1010, unit: '',
      hints: ['6 → 110、7 → 111、8 → 1000。', 'けたは 右から「1・2・4・8」の 重さ。10＝8＋2。'],
      ex: '右から 順に 1・2・4・8 の けた。10＝8＋2 なので、8 の けたと 2 の けたに 1 を 書いて「1010」。',
      check: function () { var n = 10, s = ''; while (n > 0) { s = (n % 2) + s; n = Math.floor(n / 2); } return +s; }
    },
    {
      id: 'A216', cat: 'math', diff: 2, title: '時間の 半分ずつ',
      q: '車で 2時間 走りました。はじめの 1時間は 時速 60km、あとの 1時間は 時速 40km。\n\n2時間 全体の 平均の 速さは 時速 何km？',
      type: 'number', answer: 50, unit: 'km',
      hints: ['進んだ きょりの 合計 ÷ かかった 時間。'],
      ex: '60km＋40km＝100km を 2時間で 走ったので 時速 50km。「同じ 時間ずつ」なら ふつうの 平均で 合います（「同じ きょりずつ」だと 時速 48km に なり、平均より おそく なります）。',
      check: function () { return (60 * 1 + 40 * 1) / 2; }
    },
    {
      id: 'A217', cat: 'math', diff: 2, title: 'みかんを 配る',
      q: '子どもたちに みかんを 配ります。1人に 3こずつ 配ると 5こ あまり、1人に 4こずつ 配ろうと すると 3こ 足りません。\n\n子どもは 何人？',
      type: 'number', answer: 8, unit: '人',
      hints: ['1人ぶんを 1こ ふやすと、「5こ あまる」から「3こ 足りない」に 変わった。その 差は？'],
      ex: '1人 1こずつ ふやすのに 必要な みかんは、あまりの 5こと 足りない 3こを 合わせた 8こ。だから 子どもは 8人（みかんは 29こ）。',
      check: function (H) { return H.unique(H.product({ k: H.range(1, 50), m: H.range(1, 300) }), [function (w) { return w.m === 3 * w.k + 5; }, function (w) { return w.m === 4 * w.k - 3; }], function (w) { return w.k; }); }
    },
    {
      id: 'A218', cat: 'math', diff: 2, title: '3回 投げて 表が 2回 以上',
      q: 'コインを 3回 投げます。\n\n表が 2回 以上 出る 確率は？',
      type: 'choice', choices: ['8分の3', '2分の1', '8分の5', '4分の3'], keys: ['3/8', '4/8', '5/8', '6/8'], answer: 1,
      hints: ['出方は 全部で 8通り。表が 2回：3通り、3回：1通り。', '「表が 2回 以上」で なければ「裏が 2回 以上」。'],
      ex: '8通りの うち、表が 2回が 3通り、3回が 1通りで 4通り。2分の1。3回 投げると「表が 多い」か「裏が 多い」の どちらかに かならず なり、それは 同じ 確率です。',
      check: function () { var c = 0; for (var m = 0; m < 8; m++) { var h = (m & 1) + (m >> 1 & 1) + (m >> 2 & 1); if (h >= 2) c++; } return c + '/8'; }
    },
    /* ---------- 天びん・移動 ---------- */
    {
      id: 'S72', cat: 'scale', diff: 3, title: '20g を はかる',
      q: '天びんと、1g・3g・9g・27g の おもりが 1こずつ あります。おもりは どちらの皿に のせても かまいません。\n\n左の皿に 20g の 品物を のせて、ぴったり つりあわせました。\n\nこのとき、品物と 同じ 左の皿に のっている おもりは、合わせて 何g？',
      type: 'number', answer: 10, unit: 'g',
      hints: ['右の皿に 27g を のせると、左が 7g 足りない。', '7＝9＋1−3。'],
      ex: '右に 27g と 3g（30g）、左に 品物 20g と 9g・1g（30g）。左の おもりは 9＋1＝10g。この 4つの おもりでは、1〜40g の どの 重さも つりあわせ方が 1通りに 決まります。',
      check: function (H) { return H.unique(H.product({ a: [-1, 0, 1], b: [-1, 0, 1], c: [-1, 0, 1], d: [-1, 0, 1] }), [function (w) { return w.a + 3 * w.b + 9 * w.c + 27 * w.d === 20; }], function (w) { return (w.a < 0 ? 1 : 0) + (w.b < 0 ? 3 : 0) + (w.c < 0 ? 9 : 0) + (w.d < 0 ? 27 : 0); }); }
    },
    {
      id: 'S73', cat: 'scale', diff: 3, title: '4まいの うち 1まい',
      q: '4まいの コインの うち、1まいだけ 重さが ちがう ニセモノです（本物より 重いか 軽いかは わからない）。\n\n天びんを 使って、「どれが ニセモノか」を かならず 当てるには、最少で 何回 はかれば よい？（重いか 軽いかは わからなくて よい）',
      type: 'number', answer: 2, unit: '回',
      hints: ['A と B を くらべる。つりあえば、ニセモノは C か D で、A・B は 本物。', 'かたむいたら、ニセモノは A か B。本物と わかった C と くらべれば よい。'],
      ex: 'A と B を くらべます。つりあえば C か D が ニセモノで、A（本物）と C を くらべれば わかります。かたむけば A か B が ニセモノで、A と C（本物）を くらべれば わかります。2回。',
      check: function (H) { return H.weighMin(4, 'either', 0, false); }
    },
    {
      id: 'M80', cat: 'move', diff: 2, title: '4つの あかり',
      q: '2×2 の ますに あかりが 4つ あり、いまは 全部 ついています。\n\nあかりを 1つ 押すと、「その あかり」と「上下左右に となりあう あかり」（ななめは ふくまない）の ついている／消えている が 入れかわります。\n\n4つ 全部を 消すには、最少で 何回 押せば よい？',
      type: 'number', answer: 4, unit: '回',
      hints: ['1回 押すと 3つが 切りかわる（ななめの 1つだけ 変わらない）。', '4つ 全部を 1回ずつ 押すと、どの あかりも 3回 切りかわる。'],
      ex: '4つを 1回ずつ 押すと、どの あかりも「自分＋となり 2つ」の 3回 切りかわって 消えます。4回。もっと 少ない 回数では、切りかわる 回数が 偶数の あかりが 残って しまいます。',
      check: function (H) { var masks = [1 | 2 | 4, 1 | 2 | 8, 1 | 4 | 8, 2 | 4 | 8]; return H.bfs(15, function (s) { return masks.map(function (m) { return s ^ m; }); }, function (s) { return s === 0; }, 10); }
    },
    {
      id: 'M81', cat: 'move', diff: 2, title: '5×5 の ナイト',
      q: 'チェスの ナイト（たてに 2・よこに 1、または たてに 1・よこに 2 はなれた ますへ とぶ）が、5×5 の 盤の 左下の かどに います。\n\n右上の かどの ますへ 行くには、最少で 何回 とべば よい？',
      type: 'number', answer: 4, unit: '回',
      hints: ['かどから かどまでは 右へ 4・上へ 4 で、合わせて 8ます。1回で 3ます 進む。', '3回では 9ます ぶん。でも ナイトは とぶたびに ますの 色が 変わる。'],
      ex: '合わせて 8ます 進むには 3回 以上。でも ナイトは とぶたびに ますの 色が 変わり、2つの かどは 同じ色なので 回数は 偶数。4回 以上で、実際に 4回で 行けます（「右 1・上 2」→「右 1・上 2」→「右 1・下 2」→「右 1・上 2」）。',
      check: function (H) { return H.bfs([0, 0], function (s) { var o = [];[[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]].forEach(function (d) { var x = s[0] + d[0], y = s[1] + d[1]; if (x >= 0 && x < 5 && y >= 0 && y < 5) o.push([x, y]); }); return o; }, function (s) { return s[0] === 4 && s[1] === 4; }, 30); }
    },
    {
      id: 'M82', cat: 'move', diff: 2, title: '5まいの 塔',
      q: '大きさの ちがう 5まいの 円ばんが、3本の くいの 1本に 大きい順に 積んで あります。1回に 1まいずつ、上の 円ばんを 別の くいへ 動かせます（小さい 円ばんの 上に 大きい 円ばんは 置けない）。\n\n4まいの ときは 最少 15回で 全部を 別の くいへ 移せます。5まいの ときは 最少で 何回？',
      type: 'number', answer: 31, unit: '回',
      hints: ['いちばん 大きい 1まいを 動かす 前に、上の 4まいを 別の くいへ どかす（15回）。', '大きい 1まいを 動かして（1回）、4まいを その 上へ もどす（15回）。'],
      ex: '上の 4まいを どかす 15回＋いちばん 大きい 1まい 1回＋4まいを もどす 15回＝31回。1まい ふえるごとに「2倍して 1 足す」（1・3・7・15・31 …）。',
      check: function (H) {
        var n = 5;
        return H.bfs('00000', function (s) { var a = s.split('').map(Number), top = [-1, -1, -1], o = [], d; for (d = n - 1; d >= 0; d--) top[a[d]] = d; for (var p = 0; p < 3; p++) { if (top[p] < 0) continue; for (var q = 0; q < 3; q++) { if (p === q) continue; if (top[q] < 0 || top[q] > top[p]) { var b = a.slice(); b[top[p]] = q; o.push(b.join('')); } } } return o; }, function (s) { return s === '22222'; }, 60);
      }
    }
  ], SINCE);
})(typeof window !== 'undefined' ? window : globalThis);
