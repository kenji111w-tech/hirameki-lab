/* 追加の 手作り問題（第9弾）：論理・数理・ひらめき。形は NOTES.md を 見てください。「今日の1問」には 2026-12-24 から 入る。 */
(function (root) {
  'use strict';
  var SINCE = '2026-12-24';
  var DAYS = ['日曜日', '月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日'];
  function syl(k, premises, options) { // more9.js と 同じ：「かならず 言えるのは どれ？」
    var T = 1 << k, models = [];
    for (var set = 1; set < (1 << T); set++) {
      var types = []; for (var t = 0; t < T; t++) if (set >> t & 1) types.push(t);
      var okp = true; for (var p = 0; p < k; p++) if (!types.some(function (ty) { return ty >> p & 1; })) okp = false;
      if (!okp) continue;
      types.forEach(function (x) { models.push({ types: types, x: x }); });
    }
    var good = models.filter(function (m) { return premises.every(function (f) { return f(m); }); });
    if (!good.length) throw new Error('前提が 成り立たない');
    var valid = []; options.forEach(function (f, i) { if (good.every(f)) valid.push(i); });
    if (valid.length !== 1) throw new Error('かならず 言える 選択肢が ' + valid.length + 'こ');
    return valid[0];
  }
  function has(t, p) { return !!(t >> p & 1); }
  function all(m, p, q) { return m.types.every(function (t) { return !has(t, p) || has(t, q); }); }
  function crypt(H, letters, ok, out) { // 文字 → ちがう 数字（3文字まで）。ok(a) を みたす 入れ方が 1つ → out(a)
    var ws = []; for (var x = 0; x < 10; x++) for (var y = 0; y < 10; y++) for (var z = 0; z < 10; z++) { if (x === y || y === z || x === z) continue; var a = {}; a[letters[0]] = x; a[letters[1]] = y; a[letters[2]] = z; ws.push(a); }
    return H.unique(ws, [ok], out);
  }
  root.HIRAMEKI.add([
    /* ---------- 論理 ---------- */
    {
      id: 'L150', cat: 'logic', diff: 1, title: '5日間の 当番',
      q: '月曜日から 金曜日まで、毎日 1つずつ「国語・算数・理科・社会・音楽」の 係が 当番です。\n\n・社会の 次の日が 理科\n・社会は 月曜日か 金曜日\n・算数も 月曜日か 金曜日\n・国語は 木曜日 ではない\n\n月曜日から 順に ならべてください。',
      type: 'order', items: ['国語', '算数', '理科', '社会', '音楽'], answer: [3, 2, 0, 4, 1],
      hints: ['社会には「次の日」が ある。金曜日では ない。'],
      ex: '社会は 次の日が あるので 月曜日、理科が 火曜日。算数は 金曜日。残りの 水・木に 国語と 音楽。国語は 木曜では ないので 水曜、音楽が 木曜。社会・理科・国語・音楽・算数。',
      check: function (H) { return H.unique(H.ranks(['国語', '算数', '理科', '社会', '音楽']), [function (w) { return w.社会 + 1 === w.理科; }, function (w) { return w.社会 === 1 || w.社会 === 5; }, function (w) { return w.算数 === 1 || w.算数 === 5; }, function (w) { return w.国語 !== 4; }], function (w) { return w._order; }); }
    },
    {
      id: 'L151', cat: 'logic', diff: 1, title: '「3人とも 同じ」',
      q: 'A・B・C は それぞれ「正直者（いつも 本当）」か「うそつき（いつも うそ）」です。\n\nA「わたしたち 3人は、みんな 同じ なかまだ」\nB「C は 正直者だ」\nC「A は うそつきだ」\n\n正直者は だれ？',
      type: 'choice', choices: ['B だけ', 'C だけ', 'B と C', 'だれも いない'], keys: ['2', '4', '6', '0'], answer: 2,
      hints: ['A が 正直者なら 3人とも 正直者。そのとき C の 言葉は？'],
      ex: 'A が 正直者なら 3人とも 正直者の はずですが、C が「A は うそつき」と 言うので むじゅん。A は うそつき。すると C の 言葉は 本当で C は 正直者、B の 言葉も 本当で B も 正直者。',
      check: function (H) {
        var S = [function (w) { return w === 0 || w === 7; }, function (w) { return !!(w >> 2 & 1); }, function (w) { return !(w & 1); }];
        return String(H.unique(H.range(0, 7), S.map(function (f, i) { return function (w) { return f(w) === !!(w >> i & 1); }; }), function (w) { return w; }));
      }
    },
    {
      id: 'L152', cat: 'logic', diff: 2, title: '3けたの 数当て その3',
      q: '3つの数字が 全部 ちがう 3けたの 番号（0 も 使う）を 当てます。3回 予想して、こう 言われました。\n\n「428」→ 1つも 合っていない\n「718」→ 数字も 場所も 合っているのが 1つ、数字だけ 合っているのが 1つ\n「794」→ 数字だけ 合っているのが 2つ（場所は 2つとも ちがう）\n\n番号は？',
      type: 'number', answer: 917, unit: '', digits: 3,
      hints: ['4・2・8 は 使われていない。「794」から、7 と 9 は 入っているが、7 は 百の位では なく、9 は 十の位では ない。', '「718」で 場所が 合っているのは 7 では ない。'],
      ex: '4・2・8 は なし。「794」から 7 と 9 は 入っていて、7 は 百の位 以外、9 は 十の位 以外。「718」で 場所が 合うのは 7 では ないので 1（十の位）。7 は 一の位、9 は 百の位。917。',
      check: function (H) {
        var codes = []; for (var n = 0; n < 1000; n++) { var s = ('00' + n).slice(-3); if (s[0] !== s[1] && s[1] !== s[2] && s[0] !== s[2]) codes.push(s); }
        function hb(c, g) { var h = 0, b = 0; for (var i = 0; i < 3; i++) { if (c[i] === g[i]) h++; else if (c.indexOf(g[i]) >= 0) b++; } return h + ',' + b; }
        return +H.unique(codes, [function (c) { return hb(c, '428') === '0,0'; }, function (c) { return hb(c, '718') === '1,1'; }, function (c) { return hb(c, '794') === '0,2'; }], function (c) { return c; });
      }
    },
    {
      id: 'L153', cat: 'logic', diff: 2, title: '自転車を たおしたのは',
      q: 'A・B・C・D の うち 1人が 自転車を たおしました。\n\nA「D じゃない」\nB「たおしたのは A だ」\nC「わたしじゃない」\nD「A は 本当の ことを 言っている」\n\n4人のうち ちょうど 2人が うそを ついています。たおしたのは だれ？',
      type: 'choice', choices: ['A', 'B', 'C', 'D'], answer: 2,
      hints: ['D は A の 味方。A と D は そろって 本当か、そろって うそ。', 'うそつきは「A と D」か「B と C」。'],
      ex: 'A と D は そろって 本当か そろって うそ。「A と D が うそ」だと、たおしたのは D。でも 本当の はずの B が「A だ」と 言うので むじゅん。だから うそは B と C。C の「わたしじゃない」が うそ → たおしたのは C。',
      check: function (H) {
        var ws = H.product({ c: ['A', 'B', 'C', 'D'], m: H.range(0, 15) });
        return H.unique(ws, [function (w) { var t = function (i) { return !!(w.m >> i & 1); }, n = 0; for (var i = 0; i < 4; i++) if (t(i)) n++; var s = [w.c !== 'D', w.c === 'A', w.c !== 'C', t(0)]; return n === 2 && s.every(function (v, i) { return v === t(i); }); }], function (w) { return w.c; });
      }
    },
    {
      id: 'L154', cat: 'logic', diff: 2, title: 'ぬれた 道',
      q: 'この 町では、「雨が ふった 日は かならず 道が ぬれる」「道が ぬれている 日は かならず すべりやすい」。\n\nそして 今日は、すべりやすく ありません。\n\nここから かならず 言えるのは どれ？',
      type: 'choice', choices: ['今日は 雨が ふった', '今日は 雨が ふっていない', '今日は 道が ぬれている', 'すべりやすい 日は かならず 雨が ふっている'], keys: ['0', '1', '2', '3'], answer: 1,
      hints: ['もし 今日 雨が ふっていたら、道は ぬれて、すべりやすい はず。'],
      ex: '雨 → ぬれる → すべりやすい と つながります。今日は すべりやすく ないので、道は ぬれて おらず、雨も ふっていません。逆に「すべりやすい 日は 雨」とは 言えません（こおって すべる 日も ある）。',
      check: function () { // 「日」の 性質 0＝雨、1＝ぬれる、2＝すべりやすい。x＝今日
        return String(syl(3, [function (m) { return all(m, 0, 1); }, function (m) { return all(m, 1, 2); }, function (m) { return !has(m.x, 2); }],
          [function (m) { return has(m.x, 0); }, function (m) { return !has(m.x, 0); }, function (m) { return has(m.x, 1); }, function (m) { return all(m, 2, 0); }]));
      }
    },
    {
      id: 'L155', cat: 'logic', diff: 3, title: 'メガネと 本',
      q: 'ある クラスに ついて、次の 2つが わかっています。\n\n・メガネを かけている 子は、みんな 本が 好き\n・本が 好きでは ない 子も いる\n\nここから かならず 言えるのは どれ？',
      type: 'choice', choices: ['本が 好きな 子は、みんな メガネを かけている', 'メガネを かけて いない 子が いる', 'メガネを かけて いない 子は、みんな 本が 好きでは ない', '本が 好きな 子は 1人も いない'], keys: ['0', '1', '2', '3'], answer: 1,
      hints: ['「本が 好きでは ない 子」は、メガネを かけている？'],
      ex: '本が 好きでは ない 子が いて、その子が メガネを かけていたら 1つ目に 反します。だから その子は メガネを かけて いません。「メガネを かけて いない 子が いる」は かならず 言えます。メガネなしで 本が 好きな 子が いても かまいません。',
      check: function () { // 性質 0＝メガネ、1＝本が 好き
        return String(syl(2, [function (m) { return all(m, 0, 1); }, function (m) { return m.types.some(function (t) { return !has(t, 1); }); }],
          [function (m) { return all(m, 1, 0); }, function (m) { return m.types.some(function (t) { return !has(t, 0); }); }, function (m) { return m.types.every(function (t) { return has(t, 0) || !has(t, 1); }); }, function (m) { return !m.types.some(function (t) { return has(t, 1); }); }]));
      }
    },
    {
      id: 'L156', cat: 'logic', diff: 3, title: '2つの 山と「両方から」',
      q: '石の 山が 2つ あります。3この 山と 7この 山。2人が かわりばんこに、「どちらか 1つの 山から 好きな 数」か「両方の 山から 同じ 数ずつ」を 取ります（1こ 以上）。最後の 石を 取った人の 勝ち。\n\nあなたは 先手。かならず 勝てる 最初の 手は 1つだけで、「7この 山だけから 取る」手です。何こ 取る？',
      type: 'number', answer: 2, unit: 'こ',
      hints: ['相手に わたすと 勝てる 形を 小さい方から さがそう。(1こ, 2こ) で わたすと、相手は どう 取っても 負ける。', '次の そういう 形は (3こ, 5こ)。'],
      ex: '自分の 番で (1, 2) だと、どう 取っても 相手に 取り切られます。同じように 調べると、次の「わたせば 勝ち」の 形は (3, 5)。7この 山から 2こ 取って (3, 5) に すれば、相手は どう 取っても 負けの 形から ぬけられません。',
      check: function () {
        var memo = {}; function win(a, b) { if (a > b) { var t0 = a; a = b; b = t0; } var k = a + ',' + b; if (k in memo) return memo[k]; var r = false, t; for (t = 1; t <= a && !r; t++) if (!win(a - t, b)) r = true; for (t = 1; t <= b && !r; t++) if (!win(a, b - t)) r = true; for (t = 1; t <= a && !r; t++) if (!win(a - t, b - t)) r = true; return (memo[k] = r); }
        var good = [], t; for (t = 1; t <= 3; t++) { if (!win(3 - t, 7)) good.push('A' + t); if (!win(3 - t, 7 - t)) good.push('X' + t); } for (t = 1; t <= 7; t++) if (!win(3, 7 - t)) good.push('B' + t);
        if (good.length !== 1 || good[0][0] !== 'B') throw new Error('必勝手が ちがう: ' + good.join(' ')); return +good[0].slice(1);
      }
    },
    /* ---------- 数理 ---------- */
    {
      id: 'A180', cat: 'math', diff: 1, title: '小さい 立方体を 積む',
      q: '1辺 2cm の 立方体の 積み木を すきまなく 積んで、1辺 6cm の 大きな 立方体を 作ります。\n\n積み木は 何こ 必要？',
      type: 'number', answer: 27, unit: 'こ',
      hints: ['1辺に 積み木は 3こ ならぶ。たて・よこ・高さの 3方向。'],
      ex: '1辺に 3こ ならぶので、3×3×3＝27こ。1辺の 長さが 3倍に なると、かさ（体積）は 27倍に なります。',
      check: function () { var c = 0; for (var x = 0; x < 6; x += 2) for (var y = 0; y < 6; y += 2) for (var z = 0; z < 6; z += 2) c++; return c; }
    },
    {
      id: 'A181', cat: 'math', diff: 1, title: '行きと 帰りの リーグ戦',
      q: '6チームの リーグ戦。どの チームも、ほかの 全チームと「自分の 球場で 1回・相手の 球場で 1回」の 2回ずつ 戦います。\n\n試合は 全部で 何試合？',
      type: 'number', answer: 30, unit: '試合',
      hints: ['1回ずつの 総当たりなら 15試合。'],
      ex: '1回ずつの 総当たりは 6×5÷2＝15試合。それが 2回ぶんで 30試合（「どの チームの 球場で」「どの 相手と」＝6×5 と 数えても 30）。',
      check: function () { var c = 0; for (var h = 0; h < 6; h++) for (var a = 0; a < 6; a++) if (h !== a) c++; return c; }
    },
    {
      id: 'A182', cat: 'math', diff: 1, title: 'おつりの コイン',
      q: '367円の 買いものを して、千円札を 1まい 出しました。\n\nおつりを、できるだけ 少ない まい数の コイン（500円・100円・50円・10円・5円・1円）で もらうと、コインは 何まい？',
      type: 'number', answer: 8, unit: 'まい',
      hints: ['おつりは 633円。大きい コインから 使う。'],
      ex: 'おつりは 633円。500円 1まい・100円 1まい・10円 3まい・1円 3まい で 8まい。',
      check: function (H) { return H.bfs(0, function (s) { return [500, 100, 50, 10, 5, 1].map(function (c) { return s + c; }).filter(function (x) { return x <= 1000 - 367; }); }, function (s) { return s === 1000 - 367; }, 30); }
    },
    {
      id: 'A183', cat: 'math', diff: 1, title: '同じ 曜日 生まれ',
      q: '2人の 人が、生まれた 曜日を くらべます（どの 曜日に 生まれる 確率も 同じと する）。\n\n2人が 同じ 曜日 生まれである 確率は？',
      type: 'choice', choices: ['2分の1', '7分の1', '14分の1', '49分の1'], keys: ['24.5/49', '7/49', '3.5/49', '1/49'], answer: 1,
      hints: ['1人目の 曜日は 何でも よい。2人目が それと 同じに なる 確率は？'],
      ex: '1人目が 何曜日 生まれでも、2人目が 同じ 曜日に なる 確率は 7分の1。「49分の1」は「2人とも 月曜日」の ように 曜日まで 決めた ときの 確率です。',
      check: function () { var c = 0; for (var a = 0; a < 7; a++) for (var b = 0; b < 7; b++) if (a === b) c++; return c + '/49'; }
    },
    {
      id: 'A184', cat: 'math', diff: 2, title: '10時10分の 角度',
      q: '時計が 10時10分 ちょうどを 指しています。\n\n長い針と 短い針の 間の 角度（小さい方）は 何度？',
      type: 'number', answer: 115, unit: '度',
      hints: ['長い針は「2」を 指す。短い針は「10」ぴったり では ない。', '短い針は 10分で 5° 進む。'],
      ex: '「10」から「2」までは 4目もりで 120°。でも 短い針は 10分の 間に「10」から 5° 進んでいるので、120−5＝115°。',
      check: function () { var h = (10 * 60 + 10) * 0.5, m = 10 * 6, d = Math.abs(h - m) % 360; return Math.min(d, 360 - d); }
    },
    {
      id: 'A185', cat: 'math', diff: 2, title: 'まん中を 通る 道', fig: { grid: [4, 4] },
      q: '図のような 道（よこ 4区画・たて 4区画）を、左下の かどから 右上の かどまで、遠回りせずに（右か 上にだけ 進んで）行きます。\n\nかならず「ちょうど まん中の 交差点」を 通ることに すると、行き方は 何通り？',
      type: 'number', answer: 36, unit: '通り',
      hints: ['左下から まん中まで（右 2・上 2）の 行き方は 6通り。', 'まん中から 右上までも 同じ。'],
      ex: 'まん中までは「右 2回・上 2回」の ならべ方で 6通り。まん中から 右上も 6通り。6×6＝36通り。（制限が なければ 70通り なので、半分 以上が まん中を 通ります）',
      check: function () { var f = {}; function go(x, y, via) { if (x === 2 && y === 2) via = 1; if (x === 4 && y === 4) return via; if (x > 4 || y > 4) return 0; var k = x + ',' + y + ',' + via; if (k in f) return f[k]; return (f[k] = go(x + 1, y, via) + go(x, y + 1, via)); } return go(0, 0, 0); }
    },
    {
      id: 'A186', cat: 'math', diff: 2, title: '同じ色の 2こ',
      q: '袋に 赤い 玉 2こと 白い 玉 2こが 入っています。中を 見ずに 2こ 同時に 取り出します。\n\n2こが 同じ色である 確率は？',
      type: 'choice', choices: ['2分の1', '3分の1', '4分の1', '3分の2'], keys: ['3/6', '2/6', '1.5/6', '4/6'], answer: 1,
      hints: ['2この 取り出し方は 全部で 6通り。', '1こ目を 取った あと、同じ色の 玉は 残り 3この うち 1こ だけ。'],
      ex: '1こ目が 何色でも、残り 3この うち 同じ色は 1こ だけ。だから 3分の1。「同じ色か ちがう色かの 2通りで 2分の1」では ありません。',
      check: function () { var b = ['r', 'r', 'w', 'w'], s = 0, t = 0; for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) { t++; if (b[i] === b[j]) s++; } return s + '/' + t; }
    },
    {
      id: 'A187', cat: 'math', diff: 2, title: 'すれちがう 2本の 列車',
      q: '長さ 100m の 列車（秒速 15m）と、長さ 150m の 列車（秒速 10m）が、となりあった 線路を 反対向きに 走って きます。\n\n先頭どうしが 出会ってから、いちばん 後ろどうしが はなれるまで、何秒 かかる？',
      type: 'number', answer: 10, unit: '秒',
      hints: ['2本が 完全に すれちがうには、合わせて 何m 動けば よい？', '2本の 長さの 合計 250m を、1秒に 15＋10＝25m ずつ。'],
      ex: 'すれちがい 終わるまでに、2本 合わせて 100＋150＝250m 動きます。反対向きなので 1秒に 25m ずつ ちぢまり、250÷25＝10秒。',
      check: function () { for (var t = 0; t < 1000; t++) { var tailA = 15 * t - 100, tailB = -10 * t + 150; if (tailA >= tailB) return t; } }
    },
    {
      id: 'A188', cat: 'math', diff: 2, title: 'とちゅうで 交代',
      q: 'ある 仕事は、A さん 1人だと 10日、B さん 1人だと 15日 かかります。\n\nはじめの 4日間は A さんが 1人で やり、残りを B さんが 1人で やりました。\n\nB さんは 何日 働いた？',
      type: 'number', answer: 9, unit: '日',
      hints: ['A さんは 4日で 全体の 10分の4 を 終わらせる。', '残りは 10分の6。B さんは 1日に 15分の1。'],
      ex: 'A さんが 4日で 10分の4 を 終わらせ、残りは 10分の6（＝15分の9）。B さんは 1日に 15分の1 ずつ なので 9日。',
      check: function (H) { return H.unique(H.range(1, 40), [function (d) { return 4 * 3 + d * 2 === 30; }], function (d) { return d; }); } // 全体を 30 と すると A は 1日 3、B は 1日 2
    },
    {
      id: 'A189', cat: 'math', diff: 2, title: '食塩水を うすめる',
      q: 'こさ 10% の 食塩水が 200g あります。\n\nこれに 水を 足して、こさ 5% に したい。水を 何g 足せば よい？',
      type: 'number', answer: 200, unit: 'g',
      hints: ['とけている 塩は 20g。水を 足しても 塩の 量は 変わらない。', '20g が 全体の 5% に なるのは、全体が 何g の とき？'],
      ex: '塩は 200g の 10%＝20g。これが 5% に あたるのは 全体 400g の とき。足す 水は 200g。こさを 半分に するには、全体を 2倍に します。',
      check: function (H) { return H.unique(H.range(1, 2000), [function (w) { return 20 * 100 === 5 * (200 + w); }], function (w) { return w; }); }
    },
    {
      id: 'A190', cat: 'math', diff: 2, title: '2つの 食塩水を まぜる',
      q: 'こさ 8% の 食塩水 300g と、こさ 12% の 食塩水 100g を まぜます。\n\nできた 食塩水の こさは 何%？',
      type: 'number', answer: 9, unit: '%',
      hints: ['塩の 量：300g の 8% と、100g の 12%。', '「8 と 12 の まん中で 10%」では ない。量が ちがう。'],
      ex: '塩は 24g＋12g＝36g、全体は 400g。36÷400＝9%。量の 多い 8% の 方に 近く なります。',
      check: function () { var salt = 300 * 8 / 100 + 100 * 12 / 100; return salt * 100 / 400; }
    },
    {
      id: 'A191', cat: 'math', diff: 2, title: '数字の 和の 5倍',
      q: 'ある 2けたの 数は、「十の位の 数字 ＋ 一の位の 数字」の ちょうど 5倍に なっています。\n\nこの数は いくつ？',
      type: 'number', answer: 45, unit: '',
      hints: ['5 の倍数なので、一の位は 0 か 5。', '一の位が 0 だと「十の位×10＝十の位×5」で 合わない。'],
      ex: '5 の倍数 なので 一の位は 0 か 5。一の位が 5 の とき、十の位×10＋5＝(十の位＋5)×5 → 十の位×5＝20 → 十の位は 4。45＝(4＋5)×5。',
      check: function (H) { return H.unique(H.range(10, 99), [function (n) { return n === 5 * H.digsum(n); }], function (n) { return n; }); }
    },
    {
      id: 'A192', cat: 'math', diff: 2, title: '魔方陣の 4すみ',
      q: '3×3 の ますに 1〜9 を 1回ずつ 入れて、たて・よこ・ななめの どの 3つを 足しても 15 に なるように します（魔方陣）。\n\n4つの かどに 入る 数を 全部 足すと いくつ？',
      type: 'number', answer: 20, unit: '',
      hints: ['まん中は 5。2本の ななめを 足すと 30 で、まん中を 2回 数えている。'],
      ex: 'ななめ 2本の 合計は 15×2＝30。この中に まん中の 5 が 2回 入っているので、4すみの 合計は 30−10＝20（実際に 4すみは 2・4・6・8）。',
      check: function (H) {
        return H.unique(H.perms([1, 2, 3, 4, 5, 6, 7, 8, 9]), [function (g) { return g[0] + g[1] + g[2] === 15 && g[3] + g[4] + g[5] === 15 && g[6] + g[7] + g[8] === 15 && g[0] + g[3] + g[6] === 15 && g[1] + g[4] + g[7] === 15 && g[2] + g[5] + g[8] === 15 && g[0] + g[4] + g[8] === 15 && g[2] + g[4] + g[6] === 15; }], function (g) { return g[0] + g[2] + g[6] + g[8]; });
      }
    },
    {
      id: 'A193', cat: 'math', diff: 2, title: '1〜100 を 当てる 質問',
      q: '相手が 1 から 100 までの 整数を 1つ 思いうかべました。あなたは「はい」か「いいえ」で 答えられる 質問を して、その数を 当てます（相手は 正直に 答える）。\n\nどんな 数でも かならず 1つに しぼるには、質問は 最少で 何回 必要？',
      type: 'number', answer: 7, unit: '回',
      hints: ['1回の 質問で、候補を 半分に できる（「50 以下ですか？」）。', '100 → 50 → 25 → 13 → 7 → 4 → 2 → 1。'],
      ex: '毎回 候補を 半分に 分ける 質問を すると、100 → 50 → 25 → 13 → 7 → 4 → 2 → 1 で 7回。6回の 答えの 組は 64通り しか ないので、100この 数は 区別 できません。',
      check: function () { var memo = {}; function f(n) { if (n <= 1) return 0; if (n in memo) return memo[n]; var best = 99; for (var a = 1; a < n; a++) best = Math.min(best, 1 + Math.max(f(a), f(n - a))); return (memo[n] = best); } return f(100); }
    },
    {
      id: 'A194', cat: 'math', diff: 3, title: '3つの あまり その2',
      q: 'ある 数は、5 で わると 4 あまり、6 で わると 5 あまり、7 で わると 6 あまります。\n\nそのような 正の整数で いちばん 小さい ものは？',
      type: 'number', answer: 209, unit: '',
      hints: ['どれも「あと 1 あれば わり切れる」。', 'この 数に 1 を 足すと、5 でも 6 でも 7 でも わり切れる。'],
      ex: '1 を 足すと 5・6・7 の どれでも わり切れます。そういう いちばん 小さい 数は 5×6×7＝210。だから もとの 数は 209。',
      check: function () { for (var n = 1; n < 100000; n++) if (n % 5 === 4 && n % 6 === 5 && n % 7 === 6) return n; }
    },
    {
      id: 'A195', cat: 'math', diff: 3, title: '十字に ならべる',
      q: '1・2・3・4・5 の 数を、十字の 形の 5つの ます（まん中と、上・下・左・右）に 1つずつ 入れます。「たての 3つの 合計」と「よこの 3つの 合計」が 同じに なるように したい。\n\nまん中に 入れられる 数は 何種類 ある？',
      type: 'number', answer: 3, unit: '種類',
      hints: ['まん中は たてにも よこにも 入る。残りの 4つを、合計が 同じ 2組に 分けられれば よい。', '残り 4つの 合計が 偶数で ないと 分けられない。'],
      ex: 'まん中 いがいの 4つを、合計の 同じ 2組に 分けます。まん中が 1 なら 残り 2・3・4・5（2＋5＝3＋4）、3 なら 1・2・4・5（1＋5＝2＋4）、5 なら 1・2・3・4（1＋4＝2＋3）。まん中が 2 や 4 だと 残りの 合計が 奇数で 分けられません。3種類。',
      check: function (H) { var s = {}; H.perms([1, 2, 3, 4, 5]).forEach(function (p) { if (p[0] + p[1] + p[2] === p[3] + p[1] + p[4]) s[p[1]] = 1; }); return Object.keys(s).length; }
    },
    {
      id: 'A196', cat: 'math', diff: 3, title: '7まいの カードを 2組に',
      q: '1・2・3・4・5・6・7 の 数を 書いた カードを、合計が 同じに なるように 2つの 組に 分けます（まい数は ちがって よい）。\n\n分け方は 何通り？（2つの 組を 入れかえた だけの ものは 同じ）',
      type: 'number', answer: 4, unit: '通り',
      hints: ['全部で 28。片方の 組は 14。', '7 の 入っている 組を 考える。残りで 7 を 作る：(1,6) (2,5) (3,4) (1,2,4)。'],
      ex: '片方は 14。7 の ある 組の 残りは 合わせて 7 で、(1,6)・(2,5)・(3,4)・(1,2,4) の 4通り。7 は かならず どちらかの 組に あるので、これで 全部。4通り。',
      check: function () { var c = 0; for (var m = 0; m < 128; m++) { var s = 0; for (var i = 0; i < 7; i++) if (m >> i & 1) s += i + 1; if (s === 14) c++; } return c / 2; }
    },
    {
      id: 'A197', cat: 'math', diff: 3, title: '表が 2回 つづくまで',
      q: 'コインを くり返し 投げて、「表が 2回 つづけて 出たら」やめます。\n\nやめるまでに 投げる 回数は、平均で 何回？',
      type: 'number', answer: 6, unit: '回',
      hints: ['「表が 1回 出るまで」は 平均 2回。「2回 つづく」のは その 2倍の 4回…より 多い。', '表の 次に 裏が 出ると、ふりだしに もどる。平均を □ と すると、□＝2＋(半分の 確率で 1回 投げて 終わり、半分の 確率で 1回 投げて ふりだし)。'],
      ex: 'まず 表が 出るまで 平均 2回。次の 1回が 表なら 終わり、裏なら ふりだしに もどります。平均を □ と すると □＝2＋1＋(2分の1)×□ なので、□＝6。「4回」より 多いのは、とちゅうで 裏が 出ると やり直しに なるからです。',
      check: function () { var e0 = 0, e1 = 0; for (var i = 0; i < 5000; i++) { var n0 = 1 + 0.5 * e1 + 0.5 * e0, n1 = 1 + 0.5 * e0; e0 = n0; e1 = n1; } if (Math.abs(e0 - Math.round(e0)) > 1e-6) throw new Error('整数でない'); return Math.round(e0); }
    },
    {
      id: 'A198', cat: 'math', diff: 3, title: '次に 同じ カレンダーの 年',
      q: '2026年は 木曜日から 始まる、うるう年では ない 年です。\n\n2026年と「1月1日の 曜日も、うるう年か どうかも 同じ」（つまり カレンダーが まったく 同じ）に なる 次の 年は、西暦 何年？\n\n※うるう年は 2028・2032・2036 … と 4年に 1度。',
      type: 'number', answer: 2037, unit: '年',
      hints: ['ふつうの 年が すぎると 曜日は 1つ、うるう年が すぎると 2つ ずれる。', '2027年は 金曜 始まり、2028年は 土曜（うるう年）、2029年は 月曜 …。ずれの 合計が 7 の倍数に なる 年を さがす。'],
      ex: '1月1日の 曜日は、2027 金・2028 土・2029 月・2030 火・2031 水・2032 木（でも うるう年）・2033 土・2034 日・2035 月・2036 火・2037 木。木曜 始まりで うるう年で ないのは 2037年。11年後です。',
      check: function () { for (var y = 2027; y < 2100; y++) { var leap = new Date(Date.UTC(y, 1, 29)).getUTCMonth() === 1; if (!leap && new Date(Date.UTC(y, 0, 1)).getUTCDay() === new Date(Date.UTC(2026, 0, 1)).getUTCDay()) return y; } }
    },
    {
      id: 'A199', cat: 'math', diff: 3, title: 'うるう年を またぐ 曜日',
      q: '2027年 3月1日は 月曜日です。2028年は うるう年（2月29日が ある）。\n\n2028年 3月1日は 何曜日？',
      type: 'choice', choices: DAYS, answer: 3,
      hints: ['ふつうの 1年（365日）で 曜日は 1つ 進む。', '2027年3月1日から 2028年3月1日の 間には 2月29日が 入るので、366日。'],
      ex: '365日なら 曜日は 1つ 進んで 火曜日。でも この 1年の 間に 2028年2月29日が あるので 366日。2つ 進んで 水曜日です。',
      check: function () { if (new Date(Date.UTC(2027, 2, 1)).getUTCDay() !== 1) throw new Error('前提が ちがう'); return DAYS[new Date(Date.UTC(2028, 2, 1)).getUTCDay()]; }
    },
    {
      id: 'A200', cat: 'math', diff: 3, title: '同じ数字が ならぶ かけ算', fig: { calc: ['AB', '× A', '-', 'CCC'] },
      q: '同じ文字は 同じ数字、ちがう文字は ちがう数字です（A・C は 0 では ない）。\n\n2けたの 数「AB」に、その 十の位の A を かけたら、同じ 数字が 3つ ならんだ「CCC」に なりました。\n\n「AB」は いくつ？',
      type: 'number', answer: 37, unit: '',
      hints: ['CCC ＝ 111×C ＝ 3×37×C。', '37 は 素数。AB か A の どちらかが 37 の倍数。'],
      ex: 'CCC＝111×C＝3×37×C。37 は 素数なので、2けたの AB が 37 か 74。37×3＝111 は ぴったり（A＝3、B＝7、C＝1）。74×7＝518 は ゾロ目に なりません。',
      check: function (H) { return crypt(H, ['A', 'B', 'C'], function (a) { return a.A !== 0 && a.C !== 0 && (10 * a.A + a.B) * a.A === 111 * a.C; }, function (a) { return 10 * a.A + a.B; }); }
    },
    {
      id: 'A201', cat: 'math', diff: 3, title: '2回 かけても おしりが 同じ', fig: { calc: ['AB', '×AB', '-', 'CAB'] },
      q: '同じ文字は 同じ数字、ちがう文字は ちがう数字です（A・C は 0 では ない）。\n\n2けたの 数「AB」を 2回 かけたら、3けたの「CAB」に なりました（下 2けたが もとの 数と 同じ）。\n\n「AB」は いくつ？',
      type: 'number', answer: 25, unit: '',
      hints: ['答えが 3けた なので、AB は 31 以下。', '一の位：B×B の 一の位が B。B は 0・1・5・6 の どれか。'],
      ex: 'B×B の 一の位が B に なるのは 0・1・5・6。AB は 31 以下で、10〜31 の 中から ためすと 25×25＝625 だけが「下 2けたが 同じ」に なります（A＝2、B＝5、C＝6）。',
      check: function (H) { return crypt(H, ['A', 'B', 'C'], function (a) { var n = 10 * a.A + a.B; return a.A !== 0 && a.C !== 0 && n * n === 100 * a.C + n; }, function (a) { return 10 * a.A + a.B; }); }
    },
    {
      id: 'A202', cat: 'math', diff: 3, title: 'ならべかえの 足し算', fig: { calc: ['ABC', '+ACB', '-', 'BCA'] },
      q: '同じ文字は 同じ数字、ちがう文字は ちがう数字です（A・B は 0 では ない）。\n\n3けたの 数「ABC」と、その 下 2けたを 入れかえた「ACB」を 足したら、「BCA」に なりました。\n\n「ABC」は いくつ？',
      type: 'number', answer: 495, unit: '',
      hints: ['一の位と 十の位は、どちらも「B＋C」。なのに 答えの 一の位は A、十の位は C。くり上がりが ある。', '百の位：A＋A（＋くり上がり 1）＝B。B＋C＝10＋A。'],
      ex: '一の位：B＋C＝10＋A（くり上がる）。十の位：B＋C＋1＝10＋A＋1 の 一の位が C なので C＝A＋1。百の位：A＋A＋1＝B。B＋C＝(2A＋1)＋(A＋1)＝10＋A → A＝4、B＝9、C＝5。495＋459＝954。',
      check: function (H) { return crypt(H, ['A', 'B', 'C'], function (a) { return a.A !== 0 && a.B !== 0 && (100 * a.A + 10 * a.B + a.C) + (100 * a.A + 10 * a.C + a.B) === 100 * a.B + 10 * a.C + a.A; }, function (a) { return 100 * a.A + 10 * a.B + a.C; }); }
    },
    {
      id: 'A203', cat: 'math', diff: 3, title: '棒を 2か所で 折る',
      q: '1本の 棒の 上に、でたらめに 2か所の 点を えらんで、そこで 折って 3本に 分けます。\n\nその 3本で 三角形が 作れる 確率は？',
      type: 'choice', choices: ['2分の1', '3分の1', '4分の1', '8分の1'], keys: ['50', '33', '25', '13'], answer: 2,
      hints: ['三角形に なるには、どの 1本も 全体の 半分より 短くないと いけない。', '「いちばん 長い 1本が 半分 以上」に なって しまう 場合が、思ったより 多い。'],
      ex: '三角形が できるのは、3本とも 棒の 半分より 短い ときだけ。「左の 1本が 半分 以上」「まん中が 半分 以上」「右が 半分 以上」は それぞれ 4分の1 の 確率で 起こり、同時には 起こりません。残りは 1−4分の3＝4分の1。',
      check: function () { var c = 0, t = 0, N = 400; for (var i = 1; i < N; i++) for (var j = i + 1; j < N; j++) { t++; var a = i, b = j - i, d = N - j; if (a < b + d && b < a + d && d < a + b) c++; } var p = Math.round(100 * c / t); return [50, 33, 25, 13].reduce(function (best, v) { return Math.abs(v - p) < Math.abs(best - p) ? v : best; }, 50) + ''; }
    },
    /* ---------- ひらめき ---------- */
    {
      id: 'T170', cat: 'lateral', diff: 1, title: '半分の 半分の 半分',
      q: 'ある 数の「半分の、そのまた 半分の、そのまた 半分」は 3 です。\n\nもとの 数は いくつ？',
      type: 'number', answer: 24, unit: '',
      hints: ['3 から 逆に、2倍・2倍・2倍。'],
      ex: '逆に たどって 3×2×2×2＝24。24 → 12 → 6 → 3。',
      check: function (H) { return H.unique(H.range(1, 200), [function (n) { return n / 2 / 2 / 2 === 3; }], function (n) { return n; }); }
    },
    {
      id: 'T171', cat: 'lateral', diff: 1, title: '15時間 前',
      q: 'いま 午前 10時 ちょうど です。\n\n15時間 前は、前の日の 午後 何時？',
      type: 'number', answer: 7, unit: '時',
      hints: ['10時間 前が 午前 0時。あと 5時間 もどる。'],
      ex: '10時間 もどると 午前 0時（＝前の日の 夜 12時）。そこから あと 5時間 もどって、前の日の 午後 7時。',
      check: function () { var t = 10 - 15; while (t < 0) t += 24; return t - 12; }
    },
    {
      id: 'T172', cat: 'lateral', diff: 1, title: '飲んだ 水、残った 水',
      q: '600mL の 水が 入った ボトルが あります。まず 全体の 3分の1 を 飲み、次に「残りの 半分」を 飲みました。\n\nボトルに 残っている 水は 何mL？',
      type: 'number', answer: 200, unit: 'mL',
      hints: ['3分の1 を 飲むと 残りは 400mL。'],
      ex: '3分の1（200mL）を 飲んで 残り 400mL。その 半分（200mL）を 飲んで 残り 200mL。飲んだ 2回の 量は 同じで、残りも 同じ 3分の1 です。',
      check: function () { var w = 600; w -= w / 3; w -= w / 2; return w; }
    },
    {
      id: 'T173', cat: 'lateral', diff: 1, title: 'ふしぎな 計算',
      q: '好きな 数を 1つ 思いうかべます。その数を 3倍 して、6 を 足し、3 で わって、最後に はじめに 思いうかべた 数を 引きます。\n\n答えは いくつに なる？',
      type: 'number', answer: 2, unit: '',
      hints: ['5 で ためすと：15 → 21 → 7 → 2。ほかの 数でも ためそう。'],
      ex: '3倍して 6 を 足した 数を 3 で わると「もとの 数＋2」。そこから もとの 数を 引くので、いつも 2 に なります。',
      check: function (H) { var s = {}; H.range(1, 200).forEach(function (n) { s[(n * 3 + 6) / 3 - n] = 1; }); var k = Object.keys(s); if (k.length !== 1) throw new Error('1つに 決まらない'); return +k[0]; }
    },
    {
      id: 'T174', cat: 'lateral', diff: 2, title: '10この コップ',
      q: '10この コップが 横1列に ならんでいます。左の 5こには ジュースが 入っていて、右の 5こは 空です。\n\nジュース入りと 空の コップが 1つおきに 交互に ならぶように したい。持ち上げて よい コップは、最少で 何こ？（コップの 場所は 入れかえない）',
      type: 'number', answer: 2, unit: 'こ',
      hints: ['コップを 動かさなくても、中身を うつせば よい。', '左から 2番目と 4番目の ジュースを、7番目と 9番目の 空の コップへ。'],
      ex: '左から 2番目の コップを 持ち上げて、中身を 7番目の コップに 注いで もどす。同じように 4番目を 9番目に。持ち上げるのは 2こ だけで、「入・空・入・空 …」と 交互に なります。',
      check: function () { var st = [1, 1, 1, 1, 1, 0, 0, 0, 0, 0], best = 99;[[1, 0, 1, 0, 1, 0, 1, 0, 1, 0], [0, 1, 0, 1, 0, 1, 0, 1, 0, 1]].forEach(function (t) { var d = 0; for (var i = 0; i < 10; i++) if (st[i] && !t[i]) d++; best = Math.min(best, d); }); return best; }
    },
    {
      id: 'T175', cat: 'lateral', diff: 2, title: '正方形の 中の 正方形',
      q: '1辺 10cm の 正方形の 紙が あります。4つの 辺の まん中の 点を 順に 結ぶと、中に ななめの 正方形が できます。\n\n中の 正方形の 広さは 何cm²？',
      type: 'number', answer: 50, unit: 'cm²',
      hints: ['4つの かどの 三角形を 内がわに 折りたたむと…', 'かどの 三角形 4つで、中の 正方形と ぴったり 同じ 広さ。'],
      ex: '4つの かどの 三角形を 内がわへ 折ると、中の 正方形を ちょうど おおいます。つまり 中の 正方形は 全体（100cm²）の 半分で 50cm²。',
      check: function () { var p = [[5, 0], [10, 5], [5, 10], [0, 5]], a = 0; for (var i = 0; i < 4; i++) { var q = p[(i + 1) % 4]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return Math.abs(a) / 2; }
    }
  ], SINCE);
})(typeof window !== 'undefined' ? window : globalThis);
