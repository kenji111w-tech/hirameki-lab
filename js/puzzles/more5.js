/* 追加の 手作り問題（第4弾・その3）：論理。形は NOTES.md を 見てください。「今日の1問」には 2026-12-24 から 入る。
 * 条件推理（L66・L67・L80・L81・L85・L88）の 手がかりは、乱数で 候補を作り「答えが 1つ・どの手がかりも 必要」な組を えらんだもの。 */
(function (root) {
  'use strict';
  var SINCE = '2026-12-24';
  var DAYS = ['日曜日', '月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日'];
  root.HIRAMEKI.add([
    {
      id: 'L61', cat: 'logic', diff: 1, title: 'あさっての 3日前',
      q: '「あさっての 3日前」は 木曜日でした。\n\nでは、「きのうの 4日後」は 何曜日？',
      type: 'choice', choices: DAYS, answer: 1,
      hints: ['あさって（2日後）の 3日前 ＝ きのう。', 'きのうが 木曜日なら、今日は 金曜日。'],
      ex: 'あさっての 3日前は「きのう」。きのうが 木曜日なので 今日は 金曜日。きのうの 4日後は「今日の 3日後」で、月曜日です。',
      check: function (H) { return H.unique(H.range(0, 6), [function (d) { return (d + 2 - 3 + 7) % 7 === 4; }], function (d) { return DAYS[(d - 1 + 4) % 7]; }); }
    },
    {
      id: 'L62', cat: 'logic', diff: 1, title: '4人の 年の順',
      q: 'ソラ・ミオ・カイ・レン の 4人は、みんな 年が ちがいます。\n\n・ソラは ミオより 年上\n・カイは ソラより 年上\n・レンは ミオより 年下\n\n年上から 順に ならべてください。',
      type: 'order', items: ['ソラ', 'ミオ', 'カイ', 'レン'], answer: [2, 0, 1, 3],
      hints: ['ソラと ミオを 先に ならべて、そこに カイと レンを 足そう。'],
      ex: 'ソラ ＞ ミオ。カイは ソラより 上なので カイ ＞ ソラ ＞ ミオ。レンは ミオより 下なので いちばん 下。カイ → ソラ → ミオ → レン。',
      check: function (H) { return H.unique(H.ranks(['ソラ', 'ミオ', 'カイ', 'レン']), [function (w) { return w.ソラ < w.ミオ; }, function (w) { return w.カイ < w.ソラ; }, function (w) { return w.レン > w.ミオ; }], function (w) { return w._order; }); }
    },
    {
      id: 'L60', cat: 'logic', diff: 1, title: '4つの とびら',
      q: '4つの とびら ①②③④ の どれか 1つの 向こうに 宝が あります。とびらには 札が かかっています。\n\n①「宝は この とびらの 向こう」\n②「宝は ①の 向こうには ない」\n③「宝は ②の 向こう」\n④「宝は ③の 向こうには ない」\n\n本当のことが 書いてある 札は 1まいだけ。宝は どの とびら？',
      type: 'choice', choices: ['①', '②', '③', '④'], answer: 2,
      hints: ['①と ②の 札は 反対のことを 言っている。どちらか 1まいは かならず 本当。', 'だから ③と ④の 札は 両方 うそ。'],
      ex: '①と ②は 反対のことを 言うので、どちらか ちょうど 1まいが 本当。本当は 1まいだけ なので、③と ④は うそ。④が うそ →「宝は ③の 向こう」。（このとき ①は うそ、②が 本当で、ぴったり 合います）',
      check: function (H) {
        var S = [function (t) { return t === 0; }, function (t) { return t !== 0; }, function (t) { return t === 1; }, function (t) { return t !== 2; }];
        return H.unique([0, 1, 2, 3], [function (t) { return S.filter(function (f) { return f(t); }).length === 1; }], function (t) { return ['①', '②', '③', '④'][t]; });
      }
    },
    {
      id: 'L89', cat: 'logic', diff: 1, title: '「あなたは うそつき？」',
      q: 'ある島の 人は、「いつも 本当のことを 言う 正直者」か「いつも うそを 言う うそつき」の どちらかです。\n\n旅人が 島の 5人に 1人ずつ「あなたは うそつきですか？」と 聞きました。5人のうち 2人は うそつきです。\n\n「はい」と 答えた人は 何人？',
      type: 'number', answer: 0, unit: '人',
      hints: ['正直者は 何と 答える？', 'うそつきが 本当のことを 言うと「はい」。でも うそつきは うそを 言う。'],
      ex: '正直者は 本当のことを 言うので「いいえ」。うそつきは、本当は「はい」のところを うそを ついて「いいえ」。だれに 聞いても「いいえ」なので、0人。この質問では 見分けが つきません。',
      check: function () { var liar = [true, true, false, false, false], yes = 0; liar.forEach(function (L) { var truth = L; var says = L ? !truth : truth; if (says) yes++; }); return yes; }
    },
    {
      id: 'L63', cat: 'logic', diff: 1, title: 'つまみ食いは だれ？',
      q: 'A・B・C・D の うち 1人が ケーキを つまみ食い しました。\n\nA「食べたのは B だ」\nB「食べたのは D だ」\nC「わたしは 食べていない」\nD「B は うそを ついている」\n\n本当のことを 言っているのは 1人だけ。食べたのは だれ？',
      type: 'choice', choices: ['A', 'B', 'C', 'D'], answer: 2,
      hints: ['B と D は 反対の 立場。B が 本当なら D は うそ、B が うそなら D は 本当。', 'つまり B か D の どちらか 1人が 本当。すると A と C は 両方 うそ。'],
      ex: 'D は「B は うそ」と 言うので、B と D は ちょうど 片方だけ 本当。本当は 1人だけ なので、A と C は うそ。C の「わたしは 食べていない」が うそ → 食べたのは C。（B の「D だ」は うそ、D が 本当）',
      check: function (H) {
        var N = ['A', 'B', 'C', 'D'];
        return H.unique(N, [function (c) { var b = c === 'D'; var t = [c === 'B', b, c !== 'C', !b]; return t.filter(Boolean).length === 1; }], function (c) { return c; });
      }
    },
    {
      id: 'L66', cat: 'logic', diff: 2, title: '5日間の 時間わり',
      q: '月曜日から 金曜日まで、毎日 1つずつ「国語・算数・理科・社会・音楽」の テストが あります。\n\n・理科の 次の日が 算数\n・国語の 次の日が 音楽\n・算数は 音楽より 前の日\n・国語は 木曜日 ではない\n\n月曜日から 順に ならべてください。',
      type: 'order', items: ['国語', '算数', '理科', '社会', '音楽'], answer: [2, 1, 0, 4, 3],
      hints: ['「理科→算数」「国語→音楽」の 2つの かたまりと、社会。', '算数は 音楽より 前なので、「理科→算数」の かたまりが 先。あとは 社会の 場所を 3通り ためす。'],
      ex: '「理科→算数」が 先、「国語→音楽」が 後。社会が 月曜か 水曜だと、国語が 木曜に なって しまいます。社会は 金曜で、理科・算数・国語・音楽・社会 の順。',
      check: function (H) {
        return H.unique(H.ranks(['国語', '算数', '理科', '社会', '音楽']), [function (w) { return w.理科 + 1 === w.算数; }, function (w) { return w.国語 + 1 === w.音楽; }, function (w) { return w.算数 < w.音楽; }, function (w) { return w.国語 !== 4; }], function (w) { return w._order; });
      }
    },
    {
      id: 'L67', cat: 'logic', diff: 2, title: '前の列と 後ろの列',
      q: '6人が 写真を とります。前の列に 3人、後ろの列に 3人（左・まん中・右）。\n\n・サキの すぐ右は ナオ\n・ユイの すぐ右は トモ\n・ナオは まん中 ではない\n・サキと ハルは ちがう列\n・リクの 真後ろは ハル\n\n後ろの列の まん中に いるのは だれ？',
      type: 'choice', choices: ['ハル', 'リク', 'ユイ', 'サキ', 'トモ', 'ナオ'], answer: 2,
      hints: ['ナオは サキの 右で、まん中ではない → ナオは 右はし、サキは まん中。', 'ハルは リクの 後ろ なので 後ろの列。サキは ハルと ちがう列 → 前の列。'],
      ex: 'ナオは 右はし、サキは その左の まん中。ハルは 後ろの列なので、サキと ナオは 前の列。前の列の 左は リク（真後ろに ハル）。残る 後ろの まん中と 右が「ユイ・トモ」の 順。後ろの まん中は ユイ。',
      check: function (H) {
        var N = ['ハル', 'リク', 'ユイ', 'サキ', 'トモ', 'ナオ']; // 席：前 0,1,2 ／ 後ろ 3,4,5
        var ws = H.perms(N).map(function (p) { var w = { _o: p }; p.forEach(function (n, i) { w[n] = i; }); return w; });
        return H.unique(ws, [function (w) { return w.サキ % 3 < 2 && w.サキ + 1 === w.ナオ; }, function (w) { return w.ユイ % 3 < 2 && w.ユイ + 1 === w.トモ; }, function (w) { return w.ナオ % 3 !== 1; },
          function (w) { return (w.サキ < 3) !== (w.ハル < 3); }, function (w) { return w.リク + 3 === w.ハル; }], function (w) { return w._o[4]; });
      }
    },
    {
      id: 'L73', cat: 'logic', diff: 2, title: '3けたの 数当て',
      q: '3つの数字が 全部 ちがう 3けたの 番号（0 も 使う）を 当てます。3回 予想して、こう 言われました。\n\n「180」→ 数字は 2つ 合っているが、場所は 2つとも ちがう\n「813」→ 数字も 場所も 合っているのが 2つ（残りの 1つは 使われていない）\n「597」→ 数字も 場所も 合っているのが 1つ（残りの 2つは 使われていない）\n\n番号は？',
      type: 'number', answer: 817, unit: '', digits: 3,
      hints: ['「813」の うち 2つが そのままの 場所。8 1 □、8 □ 3、□ 1 3 の どれか。', '「180」から、1・8・0 の うち 2つが 入っているが、1 は 百の位 ではなく、8 は 十の位 ではない。'],
      ex: '「813」から 81□・8□3・□13 の どれか。「597」の 1つが 同じ場所に 入るので、817・893・513 が 候補。「180」と くらべると、893 と 513 は 合う数字が 1つだけ。817 なら 1 と 8 が 場所ちがいで 2つ。答えは 817。',
      check: function (H) {
        var codes = []; for (var n = 0; n < 1000; n++) { var s = ('00' + n).slice(-3); if (s[0] !== s[1] && s[1] !== s[2] && s[0] !== s[2]) codes.push(s); }
        function hb(c, g) { var h = 0, b = 0; for (var i = 0; i < 3; i++) { if (c[i] === g[i]) h++; else if (c.indexOf(g[i]) >= 0) b++; } return h + ',' + b; }
        return +H.unique(codes, [function (c) { return hb(c, '180') === '0,2'; }, function (c) { return hb(c, '813') === '2,0'; }, function (c) { return hb(c, '597') === '1,0'; }], function (c) { return c; });
      }
    },
    {
      id: 'L74', cat: 'logic', diff: 2, title: '半分だけ 当たった 予想',
      q: 'アキ・イオ・ウタ・エマ の 4人が 競走を します（同着は なし）。3人の 友だちが 2つずつ 予想しました。\n\n1人目「エマが 1位、ウタが 4位」\n2人目「イオが 2位、アキが 1位」\n3人目「イオが 3位、ウタが 2位」\n\n結果を 見ると、3人とも 予想の「ちょうど 片方だけ」が 当たっていました。1位から 順に ならべてください。',
      type: 'order', items: ['アキ', 'イオ', 'ウタ', 'エマ'], answer: [0, 3, 1, 2],
      hints: ['「エマが 1位」が 当たりだと して 進めてみよう。どこかで 行きづまる？', 'エマが 1位なら アキは 1位ではない → イオが 2位 → 3人目は「ウタが 2位」が 当たりの はず…。'],
      ex: 'エマが 1位だと すると、2人目は「イオが 2位」が 当たり。すると 3人目は「ウタが 2位」が 当たりの はずですが、2位は イオ。むじゅん。だから ウタが 4位。3人目は「イオが 3位」が 当たり、2人目は「アキが 1位」が 当たり。アキ・エマ・イオ・ウタ の順。',
      check: function (H) {
        var one = function (a, b) { return a !== b; };
        return H.unique(H.ranks(['アキ', 'イオ', 'ウタ', 'エマ']), [function (w) { return one(w.エマ === 1, w.ウタ === 4); }, function (w) { return one(w.イオ === 2, w.アキ === 1); }, function (w) { return one(w.イオ === 3, w.ウタ === 2); }], function (w) { return w._order; });
      }
    },
    {
      id: 'L85', cat: 'logic', diff: 2, title: '医者・先生・画家',
      q: 'ハル・リク・ユイ の 3人は、医者・先生・画家の どれか（1人ずつ ちがう）。年も 3人とも ちがいます。\n\n・医者は ユイより 年上\n・医者は ハルより 年下\n・先生は リクより 年上\n\nユイの 仕事は？',
      type: 'choice', choices: ['医者', '先生', '画家'], answer: 2,
      hints: ['「医者は ユイより 年上」→ ユイは 医者ではない。「ハルより 年下」→ ハルも 医者ではない。', '医者は リク。年は ハル ＞ リク ＞ ユイ。'],
      ex: '医者は ユイでも ハルでも ないので リク。年は ハル ＞ リク ＞ ユイ。先生は リクより 年上なので ハル。残った ユイが 画家です。',
      check: function (H) {
        var J = ['医者', '先生', '画家'], ws = []; // j[i]＝仕事、a[i]＝年の順（大きいほど 年上）。i：0 ハル・1 リク・2 ユイ
        H.perms(J).forEach(function (j) { H.perms([1, 2, 3]).forEach(function (a) { ws.push({ j: j, a: a }); }); });
        return H.unique(ws, [function (w) { return w.a[w.j.indexOf('医者')] > w.a[2]; }, function (w) { return w.a[w.j.indexOf('医者')] < w.a[0]; }, function (w) { return w.a[w.j.indexOf('先生')] > w.a[1]; }], function (w) { return w.j[2]; });
      }
    },
    {
      id: 'L95', cat: 'logic', diff: 2, title: '1つ 本当、1つ うそ',
      q: 'ある 2けたの数について、3人が 2つずつ 話しました。\n\nア「数字を 足すと 10」「7 の倍数だ」\nイ「50 より 大きい」「70 より 大きい」\nウ「同じ数を 2回 かけた数だ（16 や 25 のような数）」「数字を 足すと 8」\n\n3人とも、言ったことの 片方が 本当で 片方が うそです。この数は？',
      type: 'number', answer: 64, unit: '',
      hints: ['イから：「70 より 大きい」が 本当なら「50 より 大きい」も 本当に なってしまう。', '数は 51〜70。この中で ウの 片方だけが 合うのは 64（8×8）・53・62。'],
      ex: 'イは「50 より 大きい」だけが 本当 → 51〜70。ウの 片方だけが 合うのは 64（8×8）、53 と 62（数字の和が 8）。アの 片方だけが 合うのは、数字の和が 10 の 64 だけ（53 と 62 は 両方 うそ）。答えは 64。',
      check: function (H) {
        var P = [[function (x) { return H.digsum(x) === 10; }, function (x) { return x % 7 === 0; }], [function (x) { return x > 50; }, function (x) { return x > 70; }], [function (x) { return Math.sqrt(x) % 1 === 0; }, function (x) { return H.digsum(x) === 8; }]];
        return H.unique(H.range(10, 99), P.map(function (p) { return function (x) { return p[0](x) !== p[1](x); }; }), function (x) { return x; });
      }
    },
    {
      id: 'L93', cat: 'logic', diff: 2, title: 'うそつきは 2人',
      q: 'A・B・C・D の うち 1人が 花びんを 割りました。\n\nA「割ったのは B じゃない」\nB「C は 本当のことを 言っている」\nC「わたしは 割っていない」\nD「割ったのは A だ」\n\n4人のうち ちょうど 2人が うそを ついています。割ったのは だれ？',
      type: 'choice', choices: ['A', 'B', 'C', 'D'], answer: 1,
      hints: ['B が 本当なら C も 本当。B が うそなら C も うそ。B と C は いつも 同じ。', 'うそつきは「B と C」か「A と D」の どちらかの 組。'],
      ex: 'B と C は そろって 本当か、そろって うそ。うそが「B と C」だと、C が 割った ことに なりますが、D（本当）は「A だ」と 言うので むじゅん。だから うそは「A と D」。A が うそ → 割ったのは B です。',
      check: function (H) {
        var N = ['A', 'B', 'C', 'D'], ws = H.product({ c: N, m: H.range(0, 15) }); // m：ビットが 1 の人は 本当のことを 言う
        return H.unique(ws, [function (w) {
          var t = function (i) { return !!(w.m >> i & 1); }, n = 0; for (var i = 0; i < 4; i++) if (t(i)) n++;
          var s = [w.c !== 'B', t(2), w.c !== 'C', w.c === 'A'];
          return n === 2 && s.every(function (v, i) { return v === t(i); });
        }], function (w) { return w.c; });
      }
    },
    {
      id: 'L96', cat: 'logic', diff: 2, title: '少なくとも 何人？',
      q: '6人が 1列に ならんでいます。みんな「正直者（いつも 本当）」か「うそつき（いつも うそ）」です。\n\n1番目「この 6人の中に、うそつきは 少なくとも 1人 いる」\n2番目「少なくとも 2人 いる」\n3番目「少なくとも 3人 いる」\n…（同じように つづいて）…\n6番目「少なくとも 6人 いる」\n\nうそつきは 何人？',
      type: 'number', answer: 3, unit: '人',
      hints: ['うそつきが k 人だと すると、本当のことを 言っているのは 1番目から k 番目まで。', '本当のことを 言う人（正直者）は k 人。うそつきは 6−k 人の はず。'],
      ex: 'うそつきが k 人なら、「少なくとも 1人」〜「少なくとも k 人」までが 本当で、正直者は k 人。うそつきは 残りの 6−k 人。k＝6−k なので k＝3。1〜3番目が 正直者、4〜6番目が うそつきです。',
      check: function (H) {
        return H.unique(H.range(0, 63), [function (m) { var liars = 0, i; for (i = 0; i < 6; i++) if (!(m >> i & 1)) liars++; for (i = 0; i < 6; i++) if ((liars >= i + 1) !== !!(m >> i & 1)) return false; return true; }], function (m) { var c = 0; for (var i = 0; i < 6; i++) if (!(m >> i & 1)) c++; return c; });
      }
    },
    {
      id: 'L97', cat: 'logic', diff: 2, title: 'まちがった ラベルの 箱',
      q: '3つの箱に 玉が 2こずつ 入っています。中身は「赤 2こ」「白 2こ」「赤と白 1こずつ」。箱には「赤赤」「白白」「赤白」の ラベルが はって ありますが、3つとも まちがった 箱に はられています。\n\n1つの箱から 玉を 1こだけ 取り出して 色を 見て、3つの箱の 中身を 全部 当てたい。どの箱から 取り出せば よい？',
      type: 'choice', choices: ['「赤赤」の箱', '「白白」の箱', '「赤白」の箱', '1こでは どの箱でも むり'], keys: ['RR', 'WW', 'RW', 'none'], answer: 2,
      hints: ['「赤白」の ラベルの 箱の 中身は、「赤 2こ」か「白 2こ」の どちらか。', 'その箱から 1こ 出せば、中身が 決まる。残りの 2箱は「ラベルが まちがい」から 決まる。'],
      ex: '「赤白」の箱は ラベルが まちがい なので、中は 同じ色 2こ。1こ 出して 赤なら「赤 2こ」。すると「白白」の箱は（白 2こ ではないので）「赤と白」、「赤赤」の箱が「白 2こ」。白が 出たときも 同じように 決まります。ほかの箱からだと、色を 見ても 決まらない 場合が 残ります。',
      check: function (H) {
        var L = ['RR', 'WW', 'RW'];
        var ders = H.perms(L).filter(function (p) { return p.every(function (c, i) { return c !== L[i]; }); }); // p[i]＝ラベル L[i] の箱の 本当の中身
        var good = L.filter(function (lab, i) {
          return ['R', 'W'].every(function (col) { var fit = ders.filter(function (p) { return p[i].indexOf(col) >= 0; }); return fit.length <= 1; });
        });
        if (good.length > 1) throw new Error('決まらない'); return good.length ? good[0] : 'none';
      }
    },
    {
      id: 'L81', cat: 'logic', diff: 2, title: 'ぼうしと 飲みもの',
      q: 'ハル・リク・ユイ・サキ の 4人が 横1列に ならんでいます。ぼうしは 赤・青・白・黒、持っている 飲みものは 水・お茶・牛乳・ジュース（どれも 1人ずつ）。\n\n・青の ぼうしの人は 左から 2番目\n・水を 持つ人の すぐ右が 青の ぼうしの人\n・水を 持つ人は 白の ぼうし\n・白の ぼうしの人は ユイ\n・黒の ぼうしの人は ハルより 左\n・お茶を 持つ人は サキより 左\n\nお茶を 持っているのは だれ？',
      type: 'choice', choices: ['ハル', 'リク', 'ユイ', 'サキ'], answer: 1,
      hints: ['はじめの 4つの 手がかりで、左はしの人が 全部 わかる。', '黒の ぼうしは 3番目か 4番目。ハルより 左なので 3番目、ハルは 4番目。'],
      ex: '青は 2番目 → 水は 1番目 → その人は 白の ぼうしで ユイ。黒は ハルより 左なので 3番目、ハルは 右はし。サキは 2番目か 3番目ですが、お茶の人が サキより 左（しかも 1番目は 水）なので、お茶は 2番目・サキは 3番目。2番目に 残るのは リクです。',
      check: function (H) {
        var ws = []; H.perms(['ハル', 'リク', 'ユイ', 'サキ']).forEach(function (n) { H.perms(['赤', '青', '白', '黒']).forEach(function (h) { H.perms(['水', 'お茶', '牛乳', 'ジュース']).forEach(function (d) { ws.push({ n: n, h: h, d: d }); }); }); });
        return H.unique(ws, [function (w) { return w.h.indexOf('青') === 1; }, function (w) { return w.d.indexOf('水') + 1 === w.h.indexOf('青'); }, function (w) { return w.d.indexOf('水') === w.h.indexOf('白'); }, function (w) { return w.h.indexOf('白') === w.n.indexOf('ユイ'); },
          function (w) { return w.h.indexOf('黒') < w.n.indexOf('ハル'); }, function (w) { return w.d.indexOf('お茶') < w.n.indexOf('サキ'); }], function (w) { return w.n[w.d.indexOf('お茶')]; });
      }
    },
    {
      id: 'L88', cat: 'logic', diff: 3, title: '4まいの トランプ',
      q: 'A・K・Q・J の 4まいの トランプが 横1列に ならんでいます。マークは スペード・ハート・ダイヤ・クラブ が 1まいずつ。\n\n・ダイヤの カードの すぐ右は Q\n・Q の すぐ右は A\n・スペードの カードは J より 左\n・J は ダイヤ ではない\n・スペードと ハートは となりどうし ではない\n\nハートの カードは どれ？',
      type: 'choice', choices: ['A', 'K', 'Q', 'J'], answer: 3,
      hints: ['「ダイヤ・Q・A」が この順で 3まい つづく。左から 1〜3番目か、2〜4番目。', '2〜4番目だと すると、J は 1番目か 2番目。J は ダイヤ（2番目）ではないので 1番目…すると「スペードは J より 左」が 困る。'],
      ex: '「ダイヤ → Q → A」が 3まい つづきます。2〜4番目だと J が 左はしに なり、スペードを 左に 置けません。だから 1番目が ダイヤ、2番目 Q、3番目 A。J は ダイヤでは ないので 4番目（1番目は K）。スペードと ハートは となりに ならないので 2番目と 4番目。スペードは J より 左 → 2番目。4番目の J が ハートです。',
      check: function (H) {
        var ws = []; H.perms(['A', 'K', 'Q', 'J']).forEach(function (v) { H.perms(['スペード', 'ハート', 'ダイヤ', 'クラブ']).forEach(function (s) { ws.push({ v: v, s: s }); }); });
        return H.unique(ws, [function (w) { return w.s.indexOf('ダイヤ') + 1 === w.v.indexOf('Q'); }, function (w) { return w.v.indexOf('Q') + 1 === w.v.indexOf('A'); }, function (w) { return w.s.indexOf('スペード') < w.v.indexOf('J'); },
          function (w) { return w.v.indexOf('J') !== w.s.indexOf('ダイヤ'); }, function (w) { return Math.abs(w.s.indexOf('スペード') - w.s.indexOf('ハート')) !== 1; }], function (w) { return w.v[w.s.indexOf('ハート')]; });
      }
    },
    {
      id: 'L80', cat: 'logic', diff: 3, title: 'ぼうしと 飲みもの（難）',
      q: 'ハル・リク・ユイ・サキ の 4人が 横1列に ならんでいます。ぼうしは 赤・青・白・黒、持っている 飲みものは 水・お茶・牛乳・ジュース（どれも 1人ずつ）。\n\n・水を 持つ人の すぐ右が 白の ぼうしの人\n・赤の ぼうしの人の すぐ右が ジュースを 持つ人\n・黒の ぼうしの人は ジュースを 持つ人より 左\n・お茶を 持つ人の すぐ右が 牛乳を 持つ人\n・サキは 牛乳を 持つ人より 左\n・サキと 青の ぼうしの人は となりどうし\n\nお茶を 持っているのは だれ？',
      type: 'choice', choices: ['ハル', 'リク', 'ユイ', 'サキ'], answer: 3,
      hints: ['ジュースの人の 左には、赤の人（すぐ左）と 黒の人の 2人が いる。ジュースは 3番目か 4番目。', '「お茶 → 牛乳」は となりどうし。水は 右はしでは ない。飲みものの ならびは 2通りに しぼれる。'],
      ex: 'ジュースは 3番目か 4番目。「お茶・牛乳」が つづき、水が 右はしで ないので、飲みものは「お茶・牛乳・水・ジュース」か「水・お茶・牛乳・ジュース」。後の方は 白 2番目・赤 3番目・黒 1番目・青 4番目 と なり、サキ（牛乳より 左＝1か 2番目）が 青の となりに なれません。前の方では 白 4番目・赤 3番目。サキは 1番目で、となりの 2番目が 青。サキが お茶です。',
      check: function (H) {
        var ws = []; H.perms(['ハル', 'リク', 'ユイ', 'サキ']).forEach(function (n) { H.perms(['赤', '青', '白', '黒']).forEach(function (h) { H.perms(['水', 'お茶', '牛乳', 'ジュース']).forEach(function (d) { ws.push({ n: n, h: h, d: d }); }); }); });
        return H.unique(ws, [function (w) { return w.d.indexOf('水') + 1 === w.h.indexOf('白'); }, function (w) { return w.h.indexOf('赤') + 1 === w.d.indexOf('ジュース'); }, function (w) { return w.h.indexOf('黒') < w.d.indexOf('ジュース'); },
          function (w) { return w.d.indexOf('お茶') + 1 === w.d.indexOf('牛乳'); }, function (w) { return w.n.indexOf('サキ') < w.d.indexOf('牛乳'); }, function (w) { return Math.abs(w.n.indexOf('サキ') - w.h.indexOf('青')) === 1; }], function (w) { return w.n[w.d.indexOf('お茶')]; });
      }
    },
    {
      id: 'L87', cat: 'logic', diff: 3, title: '○×クイズの 点数',
      q: '6問の ○×クイズ。3人の 答えは 次の とおりでした（左から 1問目〜6問目）。\n\nアオイ：× ○ × ○ ○ ○ → 5問 正解\nハヤト：× × × ○ × ○ → 3問 正解\nミナ　：× ○ × ○ × ○ → ？\n\nミナは 何問 正解？',
      type: 'number', answer: 4, unit: '問',
      hints: ['アオイと ハヤトの 答えが ちがうのは 2問目と 5問目だけ。なのに 点は 2点 ちがう。', 'ミナと アオイの ちがいは 5問目だけ。5問目の 正しい答えは？'],
      ex: 'アオイと ハヤトは 2問目と 5問目だけ ちがい、点は 2点差。だから その 2問は 両方 アオイが 正解（5問目の 答えは ○）。ミナは アオイと 5問目だけ ちがって ×なので、アオイより 1問 少ない 4問 正解です。',
      check: function (H) {
        var A = [0, 1, 0, 1, 1, 1], B = [0, 0, 0, 1, 0, 1], M = [0, 1, 0, 1, 0, 1];
        var sc = function (a, k) { var s = 0; for (var i = 0; i < 6; i++) if (a[i] === (k >> i & 1)) s++; return s; };
        return H.unique(H.range(0, 63), [function (k) { return sc(A, k) === 5; }, function (k) { return sc(B, k) === 3; }], function (k) { return sc(M, k); });
      }
    },
    {
      id: 'L72', cat: 'logic', diff: 3, title: '3人の 子どもの 年',
      q: '「うちの 子どもは 3人。3人の 年（さい）を かけると 40、足すと うちの 番地に なるよ」\n\n番地を 知っている 友だちは、少し 考えて 言いました。「それだけでは まだ 決まらないよ」\n\n「そうだった。いちばん 下の子は 1人だけで、ふたごでは ないよ」\n\n「それなら わかった！」\n\nいちばん 上の子は 何さい？',
      type: 'number', answer: 8, unit: 'さい',
      hints: ['かけて 40 に なる 3つの数の 組を 全部 書き出して、それぞれ 足してみよう。', '友だちは 番地（合計）を 知っているのに 決まらない → 合計が 同じ 組が 2つ ある。'],
      ex: 'かけて 40 の 組は (1,1,40) (1,2,20) (1,4,10) (1,5,8) (2,2,10) (2,4,5)。合計は 42・23・15・14・14・11。番地を 知っていても 決まらないのは、合計 14 の (1,5,8) と (2,2,10) のとき。いちばん 下が 1人なのは (1,5,8)。上の子は 8さい。',
      check: function (H) {
        var ws = []; for (var a = 1; a <= 40; a++) for (var b = a; b <= 40; b++) for (var c = b; c <= 40; c++) if (a * b * c === 40) ws.push([a, b, c]);
        var amb = H.say(ws, function (w) { return w[0] + w[1] + w[2]; }, function (w) { return w; }, false);
        return H.unique(amb, [function (w) { return w[0] < w[1]; }], function (w) { return w[2]; });
      }
    },
    {
      id: 'L98', cat: 'logic', diff: 3, title: '9まいの コイン取り',
      q: '9まいの コインが 横1列に すきまなく ならんでいます。2人が かわりばんこに、「1まい」か「となりあった 2まい」を 取ります（間に すきまが ある 2まいは、となりあって いないので いっしょに 取れない）。最後の コインを 取った人の 勝ち。\n\nあなたは 先手。相手が どう 取っても かならず 勝つには、最初に どこを 取る？',
      type: 'choice', choices: ['左はしの 1まい', '左はしの 2まい', 'まん中の 1まい', 'まん中と その となりの 2まい'], keys: ['e1', 'e2', 'mid1', 'mid2'], answer: 2,
      hints: ['取った あと、左右が「同じ形」に なるように できないか。', '左右が 同じ形なら、あとは 相手の まねを 反対がわで し続ければ よい。'],
      ex: 'まん中の 1まいを 取ると、左右に 4まいずつ 残ります。あとは、相手が 片方で 取ったのと 同じ取り方を 反対がわで まねし続ければ、かならず 自分が 最後の 1手を 打てます。ほかの 初手では、相手に うまく 取られると 負けてしまいます。',
      check: function () {
        var memo = {};
        function win(segs) { // 手番の人が 勝てるか。segs＝つながった かたまりの 長さ
          var s = segs.filter(function (x) { return x > 0; }).sort(function (a, b) { return a - b; }), k = s.join(','); if (k in memo) return memo[k];
          var r = false;
          for (var i = 0; i < s.length && !r; i++) for (var len = 1; len <= 2 && !r; len++) for (var p = 0; p + len <= s[i] && !r; p++) { var n = s.slice(0, i).concat(s.slice(i + 1), [p, s[i] - p - len]); if (!win(n)) r = true; }
          return (memo[k] = r);
        }
        var good = []; for (var len = 1; len <= 2; len++) for (var p = 0; p + len <= 9; p++) if (!win([p, 9 - p - len])) good.push(p + ':' + len);
        if (good.length !== 1) throw new Error('必勝の 初手が 1つ ではない: ' + good.join(' '));
        return { '4:1': 'mid1', '0:1': 'e1', '8:1': 'e1', '0:2': 'e2', '7:2': 'e2', '3:2': 'mid2', '4:2': 'mid2' }[good[0]];
      }
    }
  ], SINCE);
})(typeof window !== 'undefined' ? window : globalThis);
