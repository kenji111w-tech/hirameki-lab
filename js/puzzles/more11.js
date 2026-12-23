/* 追加の 手作り問題（第8弾）：図の 三角形・数字の ます・暗号・数理 ほか。形は NOTES.md を 見てください。「今日の1問」には 2026-12-24 から 入る。
 * 図（fig.lines）＝線分 [x1,y1,x2,y2] の ならび。三角形の 数は 同じ 線分から HL.triCount で 数える（図と 答えが ずれない）。 */
(function (root) {
  'use strict';
  var SINCE = '2026-12-24';
  var DAYS5 = ['月曜日', '火曜日', '水曜日', '木曜日', '金曜日'];
  function seg(p, q) { return [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10, Math.round(q[0] * 10) / 10, Math.round(q[1] * 10) / 10]; }
  function mix(p, q, t) { return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; }
  var A = [100, 12], B = [14, 168], C = [186, 168];
  var FAN = [seg(A, B), seg(A, C), seg(B, C), seg(A, mix(B, C, 1 / 3)), seg(A, mix(B, C, 2 / 3))];
  var FANP = FAN.concat([seg(mix(A, B, 0.5), mix(A, C, 0.5))]);
  var MED = [seg(A, B), seg(A, C), seg(B, C), seg(A, mix(B, C, 0.5)), seg(B, mix(A, C, 0.5)), seg(C, mix(A, B, 0.5))];
  var Q = [[14, 14], [166, 14], [166, 166], [14, 166]];
  var SQD = [seg(Q[0], Q[1]), seg(Q[1], Q[2]), seg(Q[2], Q[3]), seg(Q[3], Q[0]), seg(Q[0], Q[2]), seg(Q[1], Q[3])];
  var SQM = SQD.concat([[90, 14, 90, 166], [14, 90, 166, 90]]);
  var STAR = (function () { var p = [], L = []; for (var i = 0; i < 5; i++) { var a = -Math.PI / 2 + i * 2 * Math.PI / 5; p.push([100 + 86 * Math.cos(a), 96 + 86 * Math.sin(a)]); } for (i = 0; i < 5; i++) L.push(seg(p[i], p[(i + 2) % 5])); return L; })();
  var KANA = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん';
  function latin4() { // 4×4 に 1〜4 を、どの 行・列にも 1つずつ：全部の 入れ方
    var out = [], g = []; for (var z = 0; z < 16; z++) g.push(0);
    (function rec(i) { if (i === 16) { out.push(g.slice()); return; } var r = Math.floor(i / 4), c = i % 4; for (var v = 1; v <= 4; v++) { var ok = true, k; for (k = 0; k < c; k++) if (g[r * 4 + k] === v) ok = false; for (k = 0; k < r; k++) if (g[k * 4 + c] === v) ok = false; if (ok) { g[i] = v; rec(i + 1); } } g[i] = 0; })(0);
    return out;
  }
  root.HIRAMEKI.add([
    /* ---------- 図の 三角形 ---------- */
    {
      id: 'T160', cat: 'lateral', diff: 1, title: '三角形は いくつ？', fig: { lines: FAN, box: [200, 180] },
      q: '大きな 三角形の てっぺんから、下の 辺に 向かって 線を 2本 引きました。\n\nこの 図の 中に、三角形は 大小 あわせて 全部で いくつ ある？',
      type: 'number', answer: 6, unit: 'こ',
      hints: ['小さい 三角形 3つ だけ では ない。2つ つなげた 三角形、3つ 全部の 三角形も ある。'],
      ex: '小さい 三角形が 3つ、となりの 2つを つなげた ものが 2つ、全体が 1つ。3＋2＋1＝6こ。（てっぺんから 出る 4本の 線から 2本 えらぶ 方法の 数、と 考えても 6）',
      check: function (H) { return H.triCount(FAN); }
    },
    {
      id: 'T161', cat: 'lateral', diff: 1, title: '正方形の 中の 三角形', fig: { lines: SQD, box: [180, 180] },
      q: '正方形に 対角線を 2本 引きました。\n\nこの 図の 中に、三角形は 大小 あわせて 全部で いくつ ある？',
      type: 'number', answer: 8, unit: 'こ',
      hints: ['小さい 三角形は 4つ。', '小さい 三角形を 2つ つなげた、正方形の 半分の 三角形も ある。'],
      ex: '小さい 三角形が 4つ。となりの 2つを つなげた 大きな 三角形（正方形の 半分）も 4つ。合わせて 8こ。',
      check: function (H) { return H.triCount(SQD); }
    },
    {
      id: 'T162', cat: 'lateral', diff: 2, title: '星の 中の 三角形', fig: { lines: STAR, box: [200, 190] },
      q: '5本の まっすぐな 線で 星の 形を かきました。\n\nこの 図の 中に、三角形は 大小 あわせて 全部で いくつ ある？',
      type: 'number', answer: 10, unit: 'こ',
      hints: ['星の とがった ところの 小さい 三角形が 5つ。', 'とがった 三角形 2つと、まん中の 五角形を 合わせた 大きな 三角形も ある。'],
      ex: 'とがった ところの 小さい 三角形が 5つ。「とがり 2つ＋まん中の 五角形」で できる 大きな 三角形が 5つ。合わせて 10こ。5本の 線から 3本 えらぶと、いつも 三角形が 1つ できます（えらび方は 10通り）。',
      check: function (H) { return H.triCount(STAR); }
    },
    {
      id: 'T163', cat: 'lateral', diff: 2, title: '横線を 足した 三角形', fig: { lines: FANP, box: [200, 180] },
      q: '大きな 三角形の てっぺんから 下の 辺へ 線を 2本 引き、さらに 下の 辺と 平行な 横線を 1本 引きました。\n\nこの 図の 中に、三角形は 大小 あわせて 全部で いくつ ある？',
      type: 'number', answer: 12, unit: 'こ',
      hints: ['横線が なければ 6こ。', '横線を「底」に した 三角形も、同じ 数だけ ある。'],
      ex: '下の 辺を 底に する 三角形が 6こ（小 3・中 2・大 1）。横線を 底に する 三角形も 同じように 6こ。合わせて 12こ。',
      check: function (H) { return H.triCount(FANP); }
    },
    {
      id: 'T164', cat: 'lateral', diff: 3, title: '3本の 線が 交わる 三角形', fig: { lines: MED, box: [200, 180] },
      q: '三角形の 3つの かどから、それぞれ 向かいの 辺の まん中へ 線を 引きました（3本は 1点で 交わります）。\n\nこの 図の 中に、三角形は 大小 あわせて 全部で いくつ ある？',
      type: 'number', answer: 16, unit: 'こ',
      hints: ['いちばん 小さい 三角形は 6つ。', '小さい 三角形を 2つ つなげた もの 3つ、3つ つなげた もの 6つ、そして 全体。'],
      ex: 'いちばん 小さい 三角形が 6つ。2つ つなげた もの（かどを はさむ 2つ）が 3つ。3つ つなげた もの（全体の 半分）が 6つ。全体が 1つ。6＋3＋6＋1＝16こ。',
      check: function (H) { return H.triCount(MED); }
    },
    {
      id: 'T165', cat: 'lateral', diff: 3, title: '十字と ななめの 線', fig: { lines: SQM, box: [180, 180] },
      q: '正方形に、対角線 2本と、たて・よこの まん中の 線を 引きました。\n\nこの 図の 中に、三角形は 大小 あわせて 全部で いくつ ある？',
      type: 'number', answer: 16, unit: 'こ',
      hints: ['いちばん 小さい 三角形は 8つ。', '2つ つなげた 三角形が 4つ、4つ つなげた 三角形（正方形の 半分）が 4つ。'],
      ex: 'いちばん 小さい 三角形が 8つ。それを 2つ つなげた 三角形（正方形の 4分の1）が 4つ。4つ つなげた 三角形（正方形の 半分）が 4つ。8＋4＋4＝16こ。',
      check: function (H) { return H.triCount(SQM); }
    },
    /* ---------- 暗号・数字の ます（論理） ---------- */
    {
      id: 'L131', cat: 'logic', diff: 1, title: 'ひらがなの 暗号',
      q: 'ある 暗号では、「いぬ」を「うね」、「さる」を「しれ」と 書きます。\n\nこの 暗号で「ねこ」は どう 書く？',
      type: 'choice', choices: ['のさ', 'なけ', 'のけ', 'ぬく'], answer: 0,
      hints: ['「い」→「う」、「ぬ」→「ね」。五十音の 表で どう 動いている？'],
      ex: '五十音の 順で 1つ 後ろの 文字に 書きかえています（い→う、ぬ→ね、さ→し、る→れ）。「ね」の 次は「の」、「こ」の 次は 行が 変わって「さ」。答えは「のさ」。',
      check: function () { var enc = function (w) { return w.split('').map(function (ch) { return KANA[KANA.indexOf(ch) + 1]; }).join(''); }; if (enc('いぬ') !== 'うね' || enc('さる') !== 'しれ') throw new Error('例と 合わない'); return enc('ねこ'); }
    },
    {
      id: 'L132', cat: 'logic', diff: 1, title: '会議は いつ？',
      q: '月曜日から 金曜日の うち 1日、3人 全員が 出られる 日に 会議を 開きます。\n\n・A さん：月曜と 水曜は 出られない\n・B さん：火曜と 木曜は 出られない\n・C さん：出られるのは 水曜と 金曜だけ\n\n会議は 何曜日？',
      type: 'choice', choices: DAYS5, answer: 4,
      hints: ['C さんが 出られる 2日の うち、ほかの 2人も 出られるのは？'],
      ex: 'C さんは 水曜か 金曜。水曜は A さんが 出られません。金曜は 3人とも 出られます。',
      check: function (H) { return H.unique([0, 1, 2, 3, 4], [function (d) { return d !== 0 && d !== 2; }, function (d) { return d !== 1 && d !== 3; }, function (d) { return d === 2 || d === 4; }], function (d) { return DAYS5[d]; }); }
    },
    {
      id: 'L138', cat: 'logic', diff: 1, title: '足し算 ピラミッド',
      q: 'ブロックを 積んだ ピラミッド。「となりあう 2つの 数を 足した 数」を、その 2つの 上の ブロックに 書きます。\n\n　　いちばん上：15\n　　まん中の段：□　□\n　　いちばん下：2　★　5\n\n★ に 入る数は？',
      type: 'number', answer: 4, unit: '',
      hints: ['まん中の段は「2＋★」と「★＋5」。', 'いちばん上は その 2つの 合計。★ は 2回 足される。'],
      ex: 'まん中の段は 2＋★ と ★＋5。いちばん上は その 合計で 7＋★×2＝15。★＝4（まん中の段は 6 と 9）。',
      check: function (H) { return H.unique(H.range(0, 30), [function (x) { return (2 + x) + (x + 5) === 15; }], function (x) { return x; }); }
    },
    {
      id: 'L130', cat: 'logic', diff: 2, title: 'アルファベットの 暗号',
      q: 'ある 暗号では、英語の 単語を 1つの 数に かえます。\n\n　CAT ＝ 24\n　BEE ＝ 12\n　ACE ＝ 9\n\nこの 暗号で、DOG は いくつ？',
      type: 'number', answer: 26, unit: '',
      hints: ['アルファベットを A から 順に 数えると、A は 1番目、B は 2番目、C は 3番目 …', 'ACE ＝ 1＋3＋5。'],
      ex: 'A＝1、B＝2、C＝3 … と 順番の 数に かえて 足しています（ACE＝1＋3＋5＝9、BEE＝2＋5＋5＝12、CAT＝3＋1＋20＝24）。DOG＝4＋15＋7＝26。',
      check: function () { var v = function (w) { return w.split('').reduce(function (s, ch) { return s + ch.charCodeAt(0) - 64; }, 0); }; if (v('CAT') !== 24 || v('BEE') !== 12 || v('ACE') !== 9) throw new Error('例と 合わない'); return v('DOG'); }
    },
    {
      id: 'L133', cat: 'logic', diff: 2, title: '月曜日の 日づけの 合計',
      q: 'ある 月の カレンダーで、月曜日の 日づけを 全部 足したら 80 に なりました。\n\nこの 月の 最後の 月曜日は 何日？',
      type: 'number', answer: 30, unit: '日',
      hints: ['月曜日は 4回か 5回。日づけは 7 ずつ ふえる。', '5回 あるなら、まん中（3回目）の 月曜日は 80÷5＝16日。'],
      ex: '月曜日が 5回 なら、まん中は 80÷5＝16日 で、2・9・16・23・30日。4回 だと 平均が 20 で、「7 ずつ はなれた 4つの 日づけ」には なりません（まん中の 2つが 16.5日と 23.5日に なってしまう）。最後の 月曜日は 30日。',
      check: function () { var hit = {}; for (var len = 28; len <= 31; len++) for (var d = 1; d <= 7; d++) { var s = 0, last = 0; for (var x = d; x <= len; x += 7) { s += x; last = x; } if (s === 80) hit[last] = 1; } var k = Object.keys(hit); if (k.length !== 1) throw new Error('決まらない'); return +k[0]; }
    },
    {
      id: 'L135', cat: 'logic', diff: 2, title: '数字の ます',
      q: '4×4 の ますに 1〜4 の 数を 入れます。どの 横の 列にも、どの たての 列にも、同じ 数は 1つずつ しか 入りません。\n\n　□　□　□　３\n　３　★　４　□\n　□　□　□　４\n　□　□　２　□\n\n★ に 入る数は？',
      type: 'number', answer: 1, unit: '',
      hints: ['左から 3番目の たての 列には、もう 4 と 2 が ある。いちばん上の ますは 1 か 3。でも その 横の 列には 3 が ある。', '右はしの たての 列は 3 と 4 が あるので、残りは 1 と 2。いちばん下の 横の 列には 2 が ある。'],
      ex: '3番目の たての 列：いちばん上は 1（横に 3 が あるので）。右はしの たての 列は 残り 1 と 2 で、いちばん下の 横の 列には 2 が あるので、右下は 1。すると 2段目の 右はしは 2。2段目は 3・★・4・2 なので ★＝1。',
      check: function (H) { var giv = [[3, 3], [4, 3], [6, 4], [11, 4], [14, 2]]; return H.unique(latin4(), giv.map(function (g) { return function (l) { return l[g[0]] === g[1]; }; }), function (l) { return l[5]; }); }
    },
    {
      id: 'L137', cat: 'logic', diff: 2, title: '魔方陣を うめる',
      q: '3×3 の ますに 1〜9 を 1回ずつ 入れて、たて・よこ・ななめの どの 3つを 足しても 15 に なるように します。\n\n　４　□　□\n　□　□　★\n　□　７　□\n\n★ に 入る数は？',
      type: 'number', answer: 1, unit: '',
      hints: ['まん中の ますは かならず 5。', 'まん中の たての 列：□＋5＋7＝15。ななめ：4＋5＋□＝15。'],
      ex: 'まん中は 5。まん中の たての 列から、上の まん中は 3。上の 横の 列は 4・3・8。ななめ（4・5・□）から 右下は 6。右の たての 列は 8・★・6 なので ★＝1。',
      check: function (H) {
        return H.unique(H.perms([1, 2, 3, 4, 5, 6, 7, 8, 9]), [function (g) { return g[0] === 4 && g[7] === 7; }, function (g) { return g[0] + g[1] + g[2] === 15 && g[3] + g[4] + g[5] === 15 && g[6] + g[7] + g[8] === 15 && g[0] + g[3] + g[6] === 15 && g[1] + g[4] + g[7] === 15 && g[2] + g[5] + g[8] === 15 && g[0] + g[4] + g[8] === 15 && g[2] + g[4] + g[6] === 15; }], function (g) { return g[5]; });
      }
    },
    {
      id: 'L139', cat: 'logic', diff: 2, title: '4だんの 足し算 ピラミッド',
      q: 'ブロックを 積んだ ピラミッド。「となりあう 2つの 数を 足した 数」を、その 2つの 上の ブロックに 書きます。\n\n　　いちばん上：40\n　　3だん目　：□　□\n　　2だん目　：□　□　□\n　　いちばん下：3　4　★　7\n\n★ に 入る数は？',
      type: 'number', answer: 6, unit: '',
      hints: ['2だん目は 7・(4＋★)・(★＋7)。3だん目は (11＋★)・(11＋★×2)。', 'いちばん上は 22＋★×3。'],
      ex: '2だん目は 7・4＋★・★＋7。3だん目は 11＋★ と 11＋★×2。いちばん上は 22＋★×3＝40 なので ★＝6。（まん中の 数ほど 何回も 足されます：はしは 1回、内がわは 3回）',
      check: function (H) { return H.unique(H.range(0, 40), [function (x) { var r1 = [3, 4, x, 7], r2 = [r1[0] + r1[1], r1[1] + r1[2], r1[2] + r1[3]], r3 = [r2[0] + r2[1], r2[1] + r2[2]]; return r3[0] + r3[1] === 40; }], function (x) { return x; }); }
    },
    {
      id: 'L136', cat: 'logic', diff: 3, title: '数字の ます（難）',
      q: '4×4 の ますに 1〜4 の 数を 入れます。どの 横の 列にも、どの たての 列にも、同じ 数は 1つずつ しか 入りません。\n\n　４　□　□　□\n　□　３　□　□\n　２　□　□　４\n　□　□　★　□\n\n★ に 入る数は？',
      type: 'number', answer: 2, unit: '',
      hints: ['3段目は 2・□・□・4。残りは 1 と 3 で、2番目の たての 列には もう 3 が ある。', '左はしの たての 列の 残りは 1 と 3。2段目には 3 が あるので…。同じように 1ますずつ 決めていく。'],
      ex: '3段目は 2・1・3・4（2番目の 列に 3 が あるので）。左はしの 列は 上から 4・1・2・3。2番目の 列は 上から 2・3・1・4。2段目は 1・3・4・2（右はしの 列に 4 が あるので）。1段目は 4・2・1・3。3番目の 列は 上から 1・4・3 なので、★＝2。',
      check: function (H) { var giv = [[0, 4], [5, 3], [8, 2], [11, 4]]; return H.unique(latin4(), giv.map(function (g) { return function (l) { return l[g[0]] === g[1]; }; }), function (l) { return l[14]; }); }
    },
    {
      id: 'L140', cat: 'logic', diff: 3, title: 'まん中が かくれた ピラミッド',
      q: 'ブロックを 積んだ ピラミッド。「となりあう 2つの 数を 足した 数」を、その 2つの 上の ブロックに 書きます。\n\n　　いちばん上：□\n　　3だん目　：20　24\n　　2だん目　：□　★　□\n　　いちばん下：3　□　□　5\n\n★ に 入る数は？',
      type: 'number', answer: 12, unit: '',
      hints: ['いちばん下の かくれた 2つを ア・イ と すると、2だん目は 3＋ア・ア＋イ・イ＋5。', '3だん目：3＋ア×2＋イ＝20、ア＋イ×2＋5＝24。'],
      ex: 'いちばん下の かくれた 数を ア・イ と すると、ア×2＋イ＝17、ア＋イ×2＝19。足すと (ア＋イ)×3＝36 なので ア＋イ＝12。★ は ア＋イ だから 12。（ア＝5、イ＝7）',
      check: function (H) { return H.unique(H.product({ a: H.range(0, 30), b: H.range(0, 30) }), [function (w) { return 3 + 2 * w.a + w.b === 20; }, function (w) { return w.a + 2 * w.b + 5 === 24; }], function (w) { return w.a + w.b; }); }
    },
    /* ---------- 数理 ---------- */
    {
      id: 'A150', cat: 'math', diff: 1, title: '文字ばんの 数を 全部 足す',
      q: '時計の 文字ばんには 1 から 12 までの 数が 書いて あります。\n\nこの 12この 数を 全部 足すと いくつ？',
      type: 'number', answer: 78, unit: '',
      hints: ['1 と 12、2 と 11、3 と 10 … と 組に すると、どの 組も 13。'],
      ex: '1＋12、2＋11、…、6＋7 と 組に すると、13 が 6組。13×6＝78。',
      check: function () { var s = 0; for (var i = 1; i <= 12; i++) s += i; return s; }
    },
    {
      id: 'A153', cat: 'math', diff: 1, title: '数字が 全部 ちがう 年',
      q: '「2019」は、4つの 数字が 全部 ちがう 年でした。2020年から 2026年までは、どの 年も 同じ 数字が 2つ 入っています。\n\n2026年より 後で、4つの 数字が 全部 ちがう 最初の 年は 西暦 何年？',
      type: 'number', answer: 2031, unit: '年',
      hints: ['202□ の 間は、2 が 2つ ある。', '2030 は 0 が 2つ。'],
      ex: '2027〜2029 は 2 が 2つ、2030 は 0 が 2つ。2031 で やっと 2・0・3・1 と 全部 ちがう 数字に なります。',
      check: function () { for (var y = 2027; y < 3000; y++) { var s = String(y), ok = true; for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) if (s[i] === s[j]) ok = false; if (ok) return y; } }
    },
    {
      id: 'A154', cat: 'math', diff: 1, title: '3つ つづきの 偶数',
      q: 'つづいた 3つの 偶数（たとえば 4・6・8）を 足したら 78 に なりました。\n\nいちばん 大きい数は いくつ？',
      type: 'number', answer: 28, unit: '',
      hints: ['まん中の 数は 平均の 78÷3。'],
      ex: 'まん中は 78÷3＝26。だから 24・26・28。いちばん 大きいのは 28。',
      check: function (H) { return H.unique(H.range(1, 60).map(function (k) { return 2 * k; }), [function (n) { return n + n + 2 + n + 4 === 78; }], function (n) { return n + 4; }); }
    },
    {
      id: 'A155', cat: 'math', diff: 1, title: '足すと 20、引くと 6',
      q: '2つの 数が あります。足すと 20、大きい方から 小さい方を 引くと 6 に なります。\n\n大きい方の 数は？',
      type: 'number', answer: 13, unit: '',
      hints: ['20 に 6 を 足すと、「大きい方 2つぶん」に なる。'],
      ex: '（大＋小）＋（大−小）＝大×2＝26 なので、大きい方は 13（小さい方は 7）。',
      check: function (H) { return H.unique(H.product({ a: H.range(0, 20), b: H.range(0, 20) }), [function (w) { return w.a + w.b === 20; }, function (w) { return w.a - w.b === 6; }], function (w) { return w.a; }); }
    },
    {
      id: 'A156', cat: 'math', diff: 1, title: 'たてが よこの 2倍の 花だん',
      q: '長方形の 花だんが あります。まわりの 長さは 30m で、たての 長さは よこの ちょうど 2倍です。\n\n花だんの 広さは 何m²？',
      type: 'number', answer: 50, unit: 'm²',
      hints: ['たて＋よこ は、まわりの 半分の 15m。', 'よこを 1 と すると たては 2。合わせて 3 が 15m。'],
      ex: 'たて＋よこ＝15m。たては よこの 2倍なので、よこ 5m・たて 10m。広さは 5×10＝50m²。',
      check: function (H) { return H.unique(H.product({ w: H.range(1, 30), h: H.range(1, 30) }), [function (v) { return 2 * (v.w + v.h) === 30; }, function (v) { return v.h === 2 * v.w; }], function (v) { return v.w * v.h; }); }
    },
    {
      id: 'A160', cat: 'math', diff: 1, title: '委員長と 副委員長',
      q: '5人の 中から、委員長 1人と 副委員長 1人を えらびます（同じ 人は 両方に なれない）。\n\nえらび方は 何通り？',
      type: 'number', answer: 20, unit: '通り',
      hints: ['委員長の えらび方は 5通り。そのあと 副委員長は 残りの 4人から。'],
      ex: '委員長 5通り × 副委員長 4通り＝20通り。「2人を えらぶ だけ」なら 10通り ですが、役が ちがうので 2倍に なります。',
      check: function () { var c = 0; for (var a = 0; a < 5; a++) for (var b = 0; b < 5; b++) if (a !== b) c++; return c; }
    },
    {
      id: 'A162', cat: 'math', diff: 1, title: 'かけて 12 に なる 目',
      q: '大小 2つの サイコロを ふります。2つの 目を かけて 12 に なる 出方は 何通り？（大が 2・小が 6 と、大が 6・小が 2 は 別と 数える）',
      type: 'number', answer: 4, unit: '通り',
      hints: ['2×6 と 3×4。それぞれ 大小を 入れかえた ものも ある。'],
      ex: '(2,6)・(6,2)・(3,4)・(4,3) の 4通り。1×12 は サイコロに 12 が ないので 作れません。',
      check: function () { var c = 0; for (var a = 1; a <= 6; a++) for (var b = 1; b <= 6; b++) if (a * b === 12) c++; return c; }
    },
    {
      id: 'A165', cat: 'math', diff: 1, title: '2倍を くり返すと',
      q: '1 に 2 を 何回も かけて いきます（2、4、8、16 …）。\n\nはじめて 1000 を こえるのは、2 を 何回 かけた とき？',
      type: 'number', answer: 10, unit: '回',
      hints: ['2 を 5回 かけると 32。その また 32倍は？'],
      ex: '2 を 10回 かけると 1024。9回では 512 で まだ こえません。「2 を 10回 かけると 約 1000」は、大きな 数を 見つもる ときに 役立ちます。',
      check: function () { var x = 1, n = 0; while (x <= 1000) { x *= 2; n++; } return n; }
    },
    {
      id: 'A168', cat: 'math', diff: 1, title: '3人で 12日の 仕事',
      q: 'ある 仕事は、3人で やると 12日 かかります（みんな 同じ 速さ）。\n\n同じ 仕事を 4人で やると、何日 かかる？',
      type: 'number', answer: 9, unit: '日',
      hints: ['1人で やると 何日ぶんの 仕事？ 3人×12日。'],
      ex: '仕事の 量は 3人×12日＝36人日ぶん。4人なら 36÷4＝9日。「1人 ふえたから 1日 へって 11日」では ありません。',
      check: function (H) { return H.unique(H.range(1, 40), [function (d) { return 4 * d === 3 * 12; }], function (d) { return d; }); }
    },
    {
      id: 'A151', cat: 'math', diff: 2, title: 'ドミノは 何まい？',
      q: 'ドミノの ふだには、左右に 0〜6 の 目が 1つずつ かいて あります（[0|0]、[0|1]、…、[6|6]）。[2|5] と [5|2] は 同じ ふだで、どの 組み合わせも 1まいずつ あります。\n\n1セットは 全部で 何まい？',
      type: 'number', answer: 28, unit: 'まい',
      hints: ['左右が 同じ ふだ（[0|0]〜[6|6]）は 7まい。', '左右が ちがう ふだは、7つの 目から 2つ えらぶ 組み合わせ。'],
      ex: '左右が 同じ ふだが 7まい。ちがう 目の 組は 7×6÷2＝21まい。合わせて 28まい。「7×7＝49」は、同じ ふだを 2回 数えています。',
      check: function () { var c = 0; for (var a = 0; a <= 6; a++) for (var b = a; b <= 6; b++) c++; return c; }
    },
    {
      id: 'A152', cat: 'math', diff: 2, title: 'トランプの 数を 全部 足す',
      q: 'ジョーカーを ぬいた トランプ 52まい。A を 1、J を 11、Q を 12、K を 13 と 数えます。\n\n52まいの 数を 全部 足すと いくつ？',
      type: 'number', answer: 364, unit: '',
      hints: ['1 から 13 まで 足すと 91。', 'マークは 4つ。'],
      ex: '1＋2＋…＋13＝91。4つの マークで 91×4＝364。1年の 日数（365）に 1 足りない だけ、という 有名な ぐうぜんです。',
      check: function () { var s = 0; for (var m = 0; m < 4; m++) for (var v = 1; v <= 13; v++) s += v; return s; }
    },
    {
      id: 'A158', cat: 'math', diff: 2, title: '5本の 直線の 交点',
      q: '紙に まっすぐな 線を 5本 引きます（線は はしから はしまで つづく 直線）。\n\n線と 線が 交わる 点は、最大で いくつ できる？',
      type: 'number', answer: 10, unit: 'こ',
      hints: ['2本の 直線は、多くても 1点で 交わる。', '5本から 2本を えらぶ 組は 何通り？'],
      ex: 'どの 2本も ちがう 場所で 交わるように 引けば、交点は「2本の 組の 数」だけ できます。5×4÷2＝10こ。',
      check: function (H) {
        var rnd = H.rng(11), best = 0;
        for (var t = 0; t < 200; t++) { var L = [], pts = {}; for (var i = 0; i < 5; i++) L.push([rnd() * 6.28, rnd() * 10 - 5]); for (i = 0; i < 5; i++) for (var j = i + 1; j < 5; j++) { var a1 = Math.cos(L[i][0]), b1 = Math.sin(L[i][0]), a2 = Math.cos(L[j][0]), b2 = Math.sin(L[j][0]), d = a1 * b2 - a2 * b1; if (Math.abs(d) < 1e-9) continue; var x = (L[i][1] * b2 - L[j][1] * b1) / d, y = (a1 * L[j][1] - a2 * L[i][1]) / d; pts[Math.round(x * 1e4) + ',' + Math.round(y * 1e4)] = 1; } best = Math.max(best, Object.keys(pts).length); }
        return best;
      }
    },
    {
      id: 'A159', cat: 'math', diff: 2, title: '面の 対角線',
      q: 'サイコロの 形（立方体）には、正方形の 面が 6つ あります。それぞれの 面に、かどと かどを 結ぶ ななめの 線（対角線）を 全部 引きます。\n\nななめの 線は 全部で 何本？',
      type: 'number', answer: 12, unit: '本',
      hints: ['1つの 正方形に 対角線は 2本。'],
      ex: '1つの 面に 2本。面は 6つ なので 12本。ちなみに、立方体の 中を つきぬける 対角線は 別に 4本 あり、辺の 12本と 合わせると、8つの かどを 結ぶ 線は 全部で 28本です。',
      check: function () { var V = [], c = 0, i, j; for (i = 0; i < 8; i++) V.push([i & 1, i >> 1 & 1, i >> 2 & 1]); for (i = 0; i < 8; i++) for (j = i + 1; j < 8; j++) { var d = Math.abs(V[i][0] - V[j][0]) + Math.abs(V[i][1] - V[j][1]) + Math.abs(V[i][2] - V[j][2]); if (d === 2) c++; } return c; }
    },
    {
      id: 'A161', cat: 'math', diff: 2, title: '5まい 投げて 表が 3まい',
      q: '5まいの コイン（1まいずつ 区別できる）を 投げます。表と 裏の 出方は 全部で 32通り。\n\nこのうち、「表が ちょうど 3まい」に なる 出方は 何通り？',
      type: 'number', answer: 10, unit: '通り',
      hints: ['5まいの うち、どの 3まいが 表に なるかを えらぶ。', '「裏に なる 2まい」を えらぶ、と 考えても 同じ。'],
      ex: '裏に なる 2まいを えらぶ 方法は 5×4÷2＝10通り。だから 表 3まいの 出方も 10通り（32通りの うち 約 3分の1）。',
      check: function () { var c = 0; for (var m = 0; m < 32; m++) { var h = 0; for (var i = 0; i < 5; i++) h += m >> i & 1; if (h === 3) c++; } return c; }
    },
    {
      id: 'A163', cat: 'math', diff: 2, title: '数字を 足すと 26',
      q: '3けたの 整数の うち、3つの 数字を 足すと 26 に なる ものは いくつ ある？',
      type: 'number', answer: 3, unit: 'こ',
      hints: ['3つの 数字の 合計は、最大で 9＋9＋9＝27。', '26 は それより 1 だけ 小さい。'],
      ex: '999 の 合計 27 から 1 だけ へらせば よいので、どれか 1つの 9 を 8 に します。899・989・998 の 3こ。',
      check: function (H) { return H.range(100, 999).filter(function (n) { return H.digsum(n) === 26; }).length; }
    },
    {
      id: 'A164', cat: 'math', diff: 2, title: '50 までの 素数',
      q: '素数とは、1 と 自分自身でしか わり切れない 2 以上の 整数です（2・3・5・7 …）。\n\n1 から 50 までに、素数は いくつ ある？',
      type: 'number', answer: 15, unit: 'こ',
      hints: ['10 までに 4こ（2・3・5・7）。', '11・13・17・19、23・29、31・37、41・43・47。'],
      ex: '2・3・5・7・11・13・17・19・23・29・31・37・41・43・47 の 15こ。49＝7×7 は 素数では ありません。',
      check: function (H) { return H.range(1, 50).filter(H.isPrime).length; }
    },
    {
      id: 'A167', cat: 'math', diff: 2, title: '電柱と 電車の 速さ',
      q: '線路ぞいに、電柱が 50m おきに 立っています。電車の まどから 見ていると、1本目の 電柱を 通りすぎてから 21本目の 電柱を 通りすぎるまで、ちょうど 1分でした。\n\n電車の 速さは 時速 何km？',
      type: 'number', answer: 60, unit: 'km',
      hints: ['1本目から 21本目までの「間」は 何こ？', '間は 20こ。1分で 20×50＝1000m。'],
      ex: '1本目から 21本目までの 間は 20こ なので、1分で 20×50＝1000m＝1km。1時間では 60km。「21本×50m」と すると 1つ 多く 数えて しまいます。',
      check: function () { var gaps = 0; for (var i = 1; i < 21; i++) gaps++; return gaps * 50 * 60 / 1000; }
    },
    {
      id: 'A134', cat: 'math', diff: 2, title: '5倍から 3倍へ',
      q: '5年前、父の年は むすこの年の ちょうど 5倍でした。5年後には、父の年は むすこの年の ちょうど 3倍に なります。\n\nむすこは いま 何さい？',
      type: 'number', answer: 15, unit: 'さい',
      hints: ['5年前の むすこの年を □ と すると、父は □×5。年の差は □×4。', '10年後（＝5年後）は むすこ □＋10、父 □×5＋10。これが 3倍。'],
      ex: '5年前の むすこを □さい と すると 父は □×5。10年 たつと、□×5＋10＝(□＋10)×3 → □×2＝20 → □＝10。むすこは いま 15さい（父は 55さい。5年前は 10 と 50、5年後は 20 と 60）。',
      check: function (H) { return H.unique(H.product({ f: H.range(10, 99), c: H.range(6, 60) }), [function (w) { return w.f - 5 === 5 * (w.c - 5); }, function (w) { return w.f + 5 === 3 * (w.c + 5); }], function (w) { return w.c; }); }
    },
    {
      id: 'A157', cat: 'math', diff: 3, title: '4つの 円の 交点',
      q: '紙に 円を 4つ かきます（大きさは 自由）。\n\n円と 円が 交わる 点は、最大で いくつ できる？',
      type: 'number', answer: 12, unit: 'こ',
      hints: ['2つの 円は、多くても 2点で 交わる。', '4つの 円から 2つ えらぶ 組は 6通り。'],
      ex: '2つの 円は 最大 2点で 交わります。4つの 円の 組は 6通り なので、最大 2×6＝12こ。4つの 円を 少しずつ ずらして 重ねれば、実際に 12こ できます。',
      check: function (H) {
        var rnd = H.rng(3), best = 0;
        for (var t = 0; t < 3000; t++) { var C = [], pts = {}, n = 0; for (var i = 0; i < 4; i++) C.push([rnd() * 2, rnd() * 2, 1 + rnd()]); for (i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) { var dx = C[j][0] - C[i][0], dy = C[j][1] - C[i][1], d = Math.sqrt(dx * dx + dy * dy); if (d < C[i][2] + C[j][2] - 1e-6 && d > Math.abs(C[i][2] - C[j][2]) + 1e-6) n += 2; } if (n > best) best = n; }
        return best;
      }
    },
    {
      id: 'A166', cat: 'math', diff: 3, title: '約数が いちばん 多い数',
      q: '1 から 50 までの 整数の 中で、約数（わり切れる 数）の 個数が いちばん 多い ものが 1つだけ あります。\n\nその数は いくつ？',
      type: 'number', answer: 48, unit: '',
      hints: ['2 や 3 で 何回も わり切れる 数ほど、約数が 多い。', '36（9こ）、24・30・40・42（8こ）より 多い 数が ある。'],
      ex: '48＝2×2×2×2×3 の 約数は 1・2・3・4・6・8・12・16・24・48 の 10こ。36 は 9こ、24・30・40・42 は 8こ なので、48 が いちばん 多い です。',
      check: function () { var best = 0, arg = []; for (var n = 1; n <= 50; n++) { var d = 0; for (var k = 1; k <= n; k++) if (n % k === 0) d++; if (d > best) { best = d; arg = [n]; } else if (d === best) arg.push(n); } if (arg.length !== 1) throw new Error('1つ ではない'); return arg[0]; }
    },
    {
      id: 'A169', cat: 'math', diff: 3, title: 'ドミノの 目の 合計',
      q: 'ドミノの 1セットは 28まい。左右に 0〜6 の 目が かいて あり、[0|0] から [6|6] まで、どの 組み合わせも 1まいずつ あります（[2|5] と [5|2] は 同じ ふだ）。\n\n28まいに かいて ある 目を 全部 足すと いくつ？',
      type: 'number', answer: 168, unit: '',
      hints: ['28まいで、目を かく 場所は 56か所。', '0〜6 の 7種類の 目は、どれも 同じ 回数 出てくる（8回ずつ）。'],
      ex: '目を かく 場所は 28×2＝56か所。7種類の 目が 同じ 回数ずつ 出てくるので、1種類 8回。(0＋1＋2＋3＋4＋5＋6)×8＝21×8＝168。',
      check: function () { var s = 0; for (var a = 0; a <= 6; a++) for (var b = a; b <= 6; b++) s += a + b; return s; }
    },
    /* ---------- 天びん・移動 ---------- */
    {
      id: 'S70', cat: 'scale', diff: 2, title: '4L と 7L で 6L',
      q: '4L の バケツと 7L の バケツが あります（目もりは なし）。水は 川から いくらでも くめます。\n\nできるのは「満タンに くむ」「全部 すてる」「一方から もう一方へ、入るだけ 移す」の 3つ（どれも 1回）。\n\nどちらかの バケツに ちょうど 6L を 作るには、最少で 何回？',
      type: 'number', answer: 6, unit: '回',
      hints: ['7L から 4L を くみ出すと 3L 残る。3L が 2回ぶんで 6L。', '残った 3L を 4L の バケツに 入れておくと、次は 1L しか 入らない。'],
      ex: '①7L を くむ ②4L へ 移す（7L に 3L）③4L を すてる ④3L を 4L の バケツへ ⑤7L を くむ ⑥4L の バケツへ 入るだけ（1L）移す。7L の バケツに 6L 残ります。6回。',
      check: function (H) {
        var caps = [4, 7];
        return H.bfs([0, 0], function (s) { var o = [], i, j, t; for (i = 0; i < 2; i++) { t = s.slice(); t[i] = caps[i]; o.push(t); t = s.slice(); t[i] = 0; o.push(t); j = 1 - i; var m = Math.min(s[i], caps[j] - s[j]); if (m > 0) { t = s.slice(); t[i] -= m; t[j] += m; o.push(t); } } return o; }, function (s) { return s.indexOf(6) >= 0; }, 40);
      }
    },
    {
      id: 'M76', cat: 'move', diff: 2, title: '3まいの うち 2まいを うら返す',
      q: '3まいの コインが 全部 表を 上に して ならんでいます。\n\n1回の 操作で、「好きな 2まい」を 同時に うら返します。\n\n3まい 全部を 裏に するには、最少で 何回？',
      type: 'choice', choices: ['2回', '3回', '4回', '何回 やっても できない'], keys: ['2', '3', '4', 'no'], answer: 3,
      hints: ['表の まい数に 注目。3 → 1 → 3 → 1 …', '2まい うら返すと、表の まい数は「2 へる」「変わらない」「2 ふえる」の どれか。'],
      ex: '2まい うら返すと、表の まい数は 2 へるか、変わらないか、2 ふえるか。だから 表の まい数は ずっと 奇数の まま（3 か 1）。全部 裏（表 0まい）には 何回 やっても なりません。',
      check: function (H) { var d = H.bfs('HHH', function (s) { var o = []; for (var i = 0; i < 3; i++) for (var j = i + 1; j < 3; j++) { var a = s.split(''); a[i] = a[i] === 'H' ? 'T' : 'H'; a[j] = a[j] === 'H' ? 'T' : 'H'; o.push(a.join('')); } return o; }, function (s) { return s === 'TTT'; }, 20); return d === -1 ? 'no' : String(d); }
    },
    {
      id: 'M77', cat: 'move', diff: 3, title: '6ますの スライドパズル（難）',
      q: 'よこ 3ます・たて 2ます の わくに、1〜5 の 数字の コマと、空きます（□）が 1つ あります。空きますの となりの コマを、空きますへ すべらせて 動かせます。\n\nいまの ならび：\n上の段　4　□　1\n下の段　2　5　3\n\nこれを\n上の段　1　2　3\n下の段　4　5　□\nに するには、最少で 何回 コマを 動かす？',
      type: 'number', answer: 8, unit: '回',
      hints: ['まず 右がわ：1 を 左へ、3 を 上へ 動かして、右上に 3 を 入れる。', 'つぎに 下の段の 5 と 2 を 右へ 寄せて、4 を 下へ おろす。'],
      ex: '1 を 左へ → 3 を 上へ → 5 を 右へ → 2 を 右へ → 4 を 下へ → 1 を 左へ → 2 を 上へ → 5 を 左へ。8回。これより 少ない 手数では そろいません（たんさくで 確かめて あります）。',
      check: function (H) {
        var nb = [[1, 3], [0, 2, 4], [1, 5], [0, 4], [1, 3, 5], [2, 4]];
        return H.bfs('4_1253', function (s) { var i = s.indexOf('_'); return nb[i].map(function (j) { var a = s.split(''); a[i] = a[j]; a[j] = '_'; return a.join(''); }); }, function (s) { return s === '12345_'; }, 30);
      }
    }
  ], SINCE);
})(typeof window !== 'undefined' ? window : globalThis);
