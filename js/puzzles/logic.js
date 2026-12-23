/* 論理パズル（手作り）。check(H) は 総当たりで 答えを出す（答えが1つに決まらなければ 例外）。 */
(function (root) {
  'use strict';
  var T = function (b) { return b ? 1 : 0; };
  root.HIRAMEKI.add([
    {
      id: 'L01', cat: 'logic', diff: 1, title: 'プリンを食べたのは',
      q: 'れいぞうこのプリンを、A・B・C の3人のうち 1人だけが 食べました。\n\nA「食べたのは B だよ」\nB「わたしじゃない」\nC「わたしじゃない」\n\n本当のことを言っているのは 1人だけです。食べたのは だれ？',
      type: 'choice', choices: ['A', 'B', 'C'], answer: 2,
      hints: ['「食べたのが A だったら」と 1人ずつ仮定して、本当の人数を数えてみよう。', 'B と C の発言は、犯人が A のとき 両方とも本当になってしまう。'],
      ex: '犯人が A なら B・C の2人が本当、犯人が B なら A・C の2人が本当。犯人が C のときだけ、本当は B の1人になります。',
      check: function (H) { return H.unique(['A', 'B', 'C'], [function (c) { return T(c === 'B') + T(c !== 'B') + T(c !== 'C') === 1; }], function (c) { return c; }); }
    },
    {
      id: 'L21', cat: 'logic', diff: 1, title: '4人の楽器',
      q: 'ハル・リク・ユイ・サキ の4人は、ピアノ・ギター・ドラム・バイオリン を 1つずつ担当しています（全員ちがう楽器）。\n\n・ハルは ギターでも ドラムでも ない\n・リクは ピアノでも ギターでも ない\n・ユイは ドラム\n\nサキの楽器は？',
      type: 'choice', choices: ['ピアノ', 'ギター', 'ドラム', 'バイオリン'], answer: 1,
      hints: ['ユイがドラムなので、リクに残る楽器は 1つだけ。'],
      ex: 'リクは ピアノ・ギター・ドラム（ユイ）以外なので バイオリン。ハルは ギター・ドラム・バイオリン以外で ピアノ。残った ギターが サキです。',
      check: function (H) {
        return H.unique(H.perms(['ピアノ', 'ギター', 'ドラム', 'バイオリン']).map(function (p) { return { ハル: p[0], リク: p[1], ユイ: p[2], サキ: p[3] }; }), [
          function (w) { return w.ハル !== 'ギター' && w.ハル !== 'ドラム'; },
          function (w) { return w.リク !== 'ピアノ' && w.リク !== 'ギター'; },
          function (w) { return w.ユイ === 'ドラム'; }], function (w) { return w.サキ; });
      }
    },
    {
      id: 'L24', cat: 'logic', diff: 1, title: '同じ？ ちがう？',
      q: 'この島の住人は「正直者（いつも本当を言う）」か「うそつき（いつも うそを言う）」のどちらかです。\n\nA「B と わたしは 同じ種類だ」\nB「A と わたしは ちがう種類だ」\n\n正しいのは どれ？',
      type: 'choice', choices: ['A も B も 正直者', 'A は正直者、B は うそつき', 'A は うそつき、B は正直者', 'A も B も うそつき'], keys: ['11', '10', '01', '00'], answer: 2,
      hints: ['A が正直者だと仮定すると、B も正直者。そのとき B の発言は 本当になる？'],
      ex: 'A が正直者なら B も正直者ですが、すると B の「ちがう種類」が うそになり矛盾。A は うそつきなので「同じ種類」は うそ＝B は正直者。B の発言とも合います。',
      check: function (H) { return H.unique(H.product({ a: [0, 1], b: [0, 1] }), [function (w) { return (w.a === w.b) === !!w.a; }, function (w) { return (w.a !== w.b) === !!w.b; }], function (w) { return '' + w.a + w.b; }); }
    },
    {
      id: 'L28', cat: 'logic', diff: 1, title: '雨の日のかさ',
      q: 'K さんは「雨の日は かならず かさを持って出かける」人です。（雨でない日に どうするかは 決まっていません）\n\nここから 確実に言えるのは どれ？',
      type: 'choice', choices: ['かさを持っている日は 雨だ', '雨でない日は かさを持っていない', 'かさを持っていない日は 雨ではない', 'どれも 確実には言えない'], keys: ['a', 'b', 'c', 'none'], answer: 2,
      hints: ['「雨なのに かさがない日」だけが、きまりに反する日。'],
      ex: 'きまりで ありえないのは「雨 なのに かさなし」だけ。だから かさを持っていない日は 雨ではありません（対偶）。晴れの日に かさを持つのは自由なので、ほかの2つは言えません。',
      check: function (H) {
        var ws = H.product({ rain: [0, 1], umb: [0, 1] }).filter(function (w) { return !(w.rain && !w.umb); });
        var st = { a: function (w) { return !w.umb || w.rain; }, b: function (w) { return w.rain || !w.umb; }, c: function (w) { return w.umb || !w.rain; } };
        var ok = Object.keys(st).filter(function (k) { return ws.every(st[k]); });
        if (ok.length > 1) throw new Error('複数'); return ok.length ? ok[0] : 'none';
      }
    },
    {
      id: 'L02', cat: 'logic', diff: 1, title: 'かけっこの順位',
      q: 'アオイ・ケン・ソラ・ミナ の4人が かけっこをしました（同着なし）。\n\n・ケンは アオイの すぐ次に ゴールした\n・ソラは 1位でも 4位でもない\n・ミナは ケンより 先にゴールした\n\n1位から順に ならべてください。',
      type: 'order', items: ['アオイ', 'ケン', 'ソラ', 'ミナ'], answer: [3, 2, 0, 1],
      hints: ['「アオイ→ケン」は つながった かたまり。入る場所は 3通りしかない。', 'かたまりが 1・2位だと、ミナが ケンより先になれない。'],
      ex: 'アオイ→ケンが 1・2位だと ミナが先になれず、2・3位だと ソラが 4位になってしまう。3・4位に入れると、ミナ→ソラ→アオイ→ケン で すべての条件に合います。',
      check: function (H) { return H.unique(H.ranks(['アオイ', 'ケン', 'ソラ', 'ミナ']), [function (w) { return w.ケン === w.アオイ + 1; }, function (w) { return w.ソラ === 2 || w.ソラ === 3; }, function (w) { return w.ミナ < w.ケン; }], function (w) { return w._order; }); }
    },
    {
      id: 'L06', cat: 'logic', diff: 1, title: '花びんを割ったのは',
      q: '4人のうち 1人が 花びんを割りました。\n\nA「割ったのは B だ」\nB「割ったのは D だ」\nC「わたしじゃない」\nD「B は うそをついている」\n\nうそを言っているのは 1人だけです。割ったのは だれ？',
      type: 'choice', choices: ['A', 'B', 'C', 'D'], answer: 1,
      hints: ['A と B の言う犯人は ちがう人。2人とも本当、は ありえない。', 'うそは1人だけ。A と B の どちらかが うそなら、C と D は本当。'],
      ex: 'A と B は 別の人を指しているので どちらかが うそ。うそは1人だけなので D は本当＝B が うそ。すると A は本当で、割ったのは B です。',
      check: function (H) { return H.unique(['A', 'B', 'C', 'D'], [function (c) { return T(c === 'B') + T(c === 'D') + T(c !== 'C') + T(c !== 'D') === 3; }], function (c) { return c; }); }
    },
    {
      id: 'L08', cat: 'logic', diff: 2, title: 'ペットと飲みもの',
      q: 'アオイ・ケン・ミナ は、犬・猫・うさぎ を1ぴきずつ飼い、お茶・コーヒー・ジュース を1つずつ好みます（全員ちがう）。\n\n・犬を飼う人は コーヒーが好き\n・ジュースが好きな人は うさぎを飼っている\n・ケンは お茶が好き\n・ミナは 猫を飼っていない\n・アオイは うさぎを飼っていない\n\n猫を飼っているのは だれ？',
      type: 'choice', choices: ['アオイ', 'ケン', 'ミナ'], answer: 1,
      hints: ['人の名前は いったん わすれて、「犬の人＝コーヒー」「ジュースの人＝うさぎ」を ペアで考えよう。', '犬＝コーヒー、うさぎ＝ジュース と決まるので、お茶の人のペットは 残りの1つ。'],
      ex: '犬の人はコーヒー、ジュースの人は うさぎ。すると お茶の人は 犬でも うさぎでもなく 猫。お茶が好きなのは ケンなので、猫は ケンです（アオイ＝犬・コーヒー、ミナ＝うさぎ・ジュース）。',
      check: function (H) {
        var ws = []; H.perms(['犬', '猫', 'うさぎ']).forEach(function (p) { H.perms(['茶', 'コ', 'ジ']).forEach(function (d) { ws.push({ pet: { アオイ: p[0], ケン: p[1], ミナ: p[2] }, dr: { アオイ: d[0], ケン: d[1], ミナ: d[2] } }); }); });
        var N = ['アオイ', 'ケン', 'ミナ'];
        return H.unique(ws, [
          function (w) { return N.every(function (n) { return w.pet[n] !== '犬' || w.dr[n] === 'コ'; }); },
          function (w) { return N.every(function (n) { return w.dr[n] !== 'ジ' || w.pet[n] === 'うさぎ'; }); },
          function (w) { return w.dr.ケン === '茶'; }, function (w) { return w.pet.ミナ !== '猫'; }, function (w) { return w.pet.アオイ !== 'うさぎ'; }],
          function (w) { return N.filter(function (n) { return w.pet[n] === '猫'; })[0]; });
      }
    },
    {
      id: 'L05', cat: 'logic', diff: 2, title: 'うそつきは何人？',
      q: 'A・B・C は それぞれ「正直者（いつも本当）」か「うそつき（いつも うそ）」です。\n\nA「この3人の中に、うそつきは ちょうど1人いる」\nB「うそつきは ちょうど2人いる」\nC「3人とも うそつきだ」\n\n正直者は だれ？',
      type: 'choice', choices: ['A だけ', 'B だけ', 'A と B', '正直者は いない'], keys: ['A', 'B', 'AB', ''], answer: 1,
      hints: ['C が正直者だとすると、C の発言と 食いちがう。', '3人の言う人数は ばらばら。本当のことを言えるのは 多くても1人。'],
      ex: 'C が正直者なら「3人とも うそつき」と矛盾するので C は うそつき。3人の言う人数は全部ちがうので 正直者は 多くて1人。全員うそつきだと C が本当になってしまうので、正直者は ちょうど1人＝うそつきは2人。それを言っている B が正直者です。',
      check: function (H) {
        return H.unique(H.product({ A: [0, 1], B: [0, 1], C: [0, 1] }), [function (w) { var liars = 3 - w.A - w.B - w.C; return (liars === 1) === !!w.A && (liars === 2) === !!w.B && (liars === 3) === !!w.C; }],
          function (w) { return (w.A ? 'A' : '') + (w.B ? 'B' : '') + (w.C ? 'C' : ''); });
      }
    },
    {
      id: 'L09', cat: 'logic', diff: 2, title: 'ベンチの5人',
      q: '横に長いベンチに ハル・リク・ユイ・サキ・トモ の5人が 1列に座っています。\n\n・ハルは まん中\n・リクは ハルの となりではない\n・ユイは サキの すぐ右\n・トモは ハルより 左\n\n左から順に ならべてください。',
      type: 'order', items: ['ハル', 'リク', 'ユイ', 'サキ', 'トモ'], answer: [1, 4, 0, 3, 2],
      hints: ['リクは はしの どちらか。「サキ→ユイ」の2人は、ハルをはさまない 2つならびの席に入る。', 'トモが ハルより左なので、「サキ→ユイ」が入るのは 右の2席。'],
      ex: 'ハルは3番目。リクは はし（1番目か5番目）。サキ→ユイ は 1・2番目か 4・5番目。トモは 1・2番目のどちらかなので、サキ→ユイは 4・5番目、リクは 1番目、トモは 2番目。リク・トモ・ハル・サキ・ユイ の順です。',
      check: function (H) { return H.unique(H.ranks(['ハル', 'リク', 'ユイ', 'サキ', 'トモ']), [function (w) { return w.ハル === 3; }, function (w) { return Math.abs(w.リク - 3) !== 1; }, function (w) { return w.ユイ === w.サキ + 1; }, function (w) { return w.トモ < w.ハル; }], function (w) { return w._order; }); }
    },
    {
      id: 'L13', cat: 'logic', diff: 2, title: 'まん中の身長',
      q: 'A〜E の5人の身長は 全員ちがいます。\n\n・A は B より高い\n・C は A より高い\n・D は B より低い\n・E は C より低く、A より高い\n\n背の順で ちょうど まん中（3番目）なのは だれ？',
      type: 'choice', choices: ['A', 'B', 'C', 'D', 'E'], answer: 0,
      hints: ['不等号で 1本につなげてみよう。C ＞ A ＞ B ＞ D。E は どこに入る？'],
      ex: 'C ＞ A ＞ B ＞ D と1本につながり、E は C と A の間。高い順に C・E・A・B・D なので、まん中は A です。',
      check: function (H) { return H.unique(H.ranks(['A', 'B', 'C', 'D', 'E']), [function (w) { return w.A < w.B; }, function (w) { return w.C < w.A; }, function (w) { return w.D > w.B; }, function (w) { return w.E > w.C && w.E < w.A; }], function (w) { return w._order[2]; }); }
    },
    {
      id: 'L14', cat: 'logic', diff: 2, title: '4チームの総当たり',
      q: 'A・B・C・D の4チームが 総当たりで 1回ずつ試合をしました（引き分けなし・全6試合）。\n\n・A は 全勝した\n・B は 1回だけ勝った\n・C は D に勝った\n・D も 1回だけ勝った\n\nB が勝った相手は どこ？',
      type: 'choice', choices: ['A', 'C', 'D'], answer: 1,
      hints: ['D が勝てる相手は だれ？ A にも C にも 負けている。'],
      ex: 'D は A にも C にも負けたので、D の1勝は B から。B は A と D に負けたので、B の1勝は C から です。',
      check: function (H) {
        var pairs = [['A', 'B'], ['A', 'C'], ['A', 'D'], ['B', 'C'], ['B', 'D'], ['C', 'D']], ws = [];
        for (var m = 0; m < 64; m++) { var w = { win: { A: [], B: [], C: [], D: [] } }; pairs.forEach(function (p, i) { if (m >> i & 1) w.win[p[0]].push(p[1]); else w.win[p[1]].push(p[0]); }); ws.push(w); }
        return H.unique(ws, [function (w) { return w.win.A.length === 3; }, function (w) { return w.win.B.length === 1; }, function (w) { return w.win.C.indexOf('D') >= 0; }, function (w) { return w.win.D.length === 1; }], function (w) { return w.win.B[0]; });
      }
    },
    {
      id: 'L26', cat: 'logic', diff: 2, title: '4階建てのアパート',
      q: '4階建てのアパートの 各階に 1人ずつ、ハル・リク・ユイ・サキ が住んでいます。\n\n・ハルは リクより 上の階\n・サキは ハルの すぐ下の階\n・ユイは 1階ではない\n・ユイと リクは となりあう階ではない\n\n1階から順に ならべてください。',
      type: 'order', items: ['ハル', 'リク', 'ユイ', 'サキ'], answer: [1, 3, 0, 2],
      hints: ['サキは ハルのすぐ下。リクは ハルより下で サキとは別の階だから、ハルより 2階以上 下。', 'ハルが 4階だと、ユイは 2階になり リクの となりになってしまう。'],
      ex: 'リクは ハルより 2階以上 下。ハルが 4階（サキ3階）なら リク1階・ユイ2階で となりあってしまう。ハルが 3階なら サキ2階・リク1階・ユイ4階で すべて成り立ちます。',
      check: function (H) { return H.unique(H.ranks(['ハル', 'リク', 'ユイ', 'サキ']), [function (w) { return w.ハル > w.リク; }, function (w) { return w.サキ === w.ハル - 1; }, function (w) { return w.ユイ !== 1; }, function (w) { return Math.abs(w.ユイ - w.リク) !== 1; }], function (w) { return w._order; }); }
    },
    {
      id: 'L10', cat: 'logic', diff: 2, title: '正直者・うそつき・気まぐれ',
      q: 'A・B・C の3人は、「正直者（いつも本当）」「うそつき（いつも うそ）」「気まぐれ（本当も うそも言う）」が 1人ずつです。\n\nA「わたしは 気まぐれではない」\nB「A は うそつきだ」\nC「わたしは 正直者ではない」\n\nうそつきは だれ？',
      type: 'choice', choices: ['A', 'B', 'C'], answer: 1,
      hints: ['C の発言に注目。正直者が言うと うそになり、うそつきが言うと 本当になってしまう。', 'C は 気まぐれ。A が うそつきだとすると、A の発言は 本当になってしまう。'],
      ex: '「わたしは正直者ではない」は 正直者にも うそつきにも言えないので、C は 気まぐれ。A が うそつきなら「気まぐれではない」が本当になり矛盾するので、A は正直者、B が うそつき（B の発言も ちゃんと うそ）。',
      check: function (H) {
        return H.unique(H.perms(['正', 'う', '気']).map(function (p) { return { A: p[0], B: p[1], C: p[2] }; }), [
          function (w) { var s = w.A !== '気'; return w.A === '気' || (w.A === '正') === s; },
          function (w) { var s = w.A === 'う'; return w.B === '気' || (w.B === '正') === s; },
          function (w) { var s = w.C !== '正'; return w.C === '気' || (w.C === '正') === s; }],
          function (w) { return ['A', 'B', 'C'].filter(function (n) { return w[n] === 'う'; })[0]; });
      }
    },
    {
      id: 'L25', cat: 'logic', diff: 2, title: '半分だけ本当',
      q: 'A・B・C の3人が 競走をしました（同着なし）。3人は 2つずつ話しましたが、どの人も「1つは本当、1つは うそ」です。\n\nA「わたしは 1位。B は 2位」\nB「わたしは 1位。C は 2位」\nC「わたしは 3位ではない。A は 1位ではない」\n\n1位から順に ならべてください。',
      type: 'order', items: ['A', 'B', 'C'], answer: [0, 2, 1],
      hints: ['A と B が どちらも「わたしは1位」。両方本当は ありえないので、場合分けしよう。', 'A が 1位でないとすると、A の話は「B は 2位」が本当。そのとき B の2つの話は？'],
      ex: 'A が 1位でないなら「B は 2位」が本当。すると B の話は「わたしは 1位」「C は 2位」が 両方うそになり 矛盾。だから A は 1位で「B は 2位」が うそ → B は 3位、C は 2位。B は後半だけ本当、C は前半だけ本当で、すべて合います。',
      check: function (H) {
        return H.unique(H.ranks(['A', 'B', 'C']), [function (w) { return T(w.A === 1) + T(w.B === 2) === 1; }, function (w) { return T(w.B === 1) + T(w.C === 2) === 1; }, function (w) { return T(w.C !== 3) + T(w.A !== 1) === 1; }], function (w) { return w._order; });
      }
    },
    {
      id: 'L07', cat: 'logic', diff: 2, title: 'うそつきロボットの曜日',
      q: 'ロボット X は 月曜と火曜に かならず うそを言い、ほかの曜日は 本当を言います。\nロボット Y は 水曜・木曜・金曜に かならず うそを言い、ほかの曜日は 本当を言います。\n\nある日、2台は そろって 言いました。\nX「きのう、わたしは うそをついた」\nY「きのう、わたしは うそをついた」\n\n今日は 何曜日？',
      type: 'choice', choices: ['月曜', '火曜', '水曜', '木曜', '金曜', '土曜', '日曜'], answer: 2,
      hints: ['「きのう うそをついた」と言えるのは、①今日は本当の日で きのうが うその日、②今日は うその日で きのうが 本当の日。', 'X が言えるのは 月曜と水曜だけ。'],
      ex: '「きのう うそをついた」と言えるのは、うその日と 本当の日の 変わり目だけ。X は 月曜（うそを始めた日）と 水曜（本当に戻った日）、Y は 水曜と 土曜。両方に合うのは 水曜です。',
      check: function (H) {
        var xl = [1, 1, 0, 0, 0, 0, 0], yl = [0, 0, 1, 1, 1, 0, 0];
        var d = H.unique([0, 1, 2, 3, 4, 5, 6], [function (t) { return (xl[(t + 6) % 7] === 1) === !xl[t]; }, function (t) { return (yl[(t + 6) % 7] === 1) === !yl[t]; }], function (t) { return t; });
        return ['月曜', '火曜', '水曜', '木曜', '金曜', '土曜', '日曜'][d];
      }
    },
    {
      id: 'L11', cat: 'logic', diff: 2, title: '4枚のカード',
      q: 'カードは 片面に数字、もう片面に色が ぬってあります。いま 机の上に\n\n「4」「7」「青」「赤」\n\nと見えています。「偶数のカードの うらは かならず 青」という きまりが 守られているか 確かめたい。\nめくる必要があるのは どれ？（いちばん少ない めくり方）',
      type: 'choice', choices: ['「4」と「青」', '「4」と「赤」', '「4」だけ', '「4」と「7」', '4枚ぜんぶ'], keys: ['4,青', '4,赤', '4', '4,7', '4,7,青,赤'], answer: 1,
      hints: ['きまりを やぶるのは「偶数 なのに 青でない」カードだけ。', '「青」のうらが 奇数でも、きまりは やぶられていない。'],
      ex: 'きまり違反は「偶数で 赤」だけ。「4」のうらが赤かもしれず、「赤」のうらが偶数かもしれないので、この2枚を めくります。「青」のうらは 奇数でも偶数でも 違反になりません。',
      check: function (H) {
        var cards = { '4': ['青', '赤'], '7': ['青', '赤'], '青': ['偶', '奇'], '赤': ['偶', '奇'] };
        var need = Object.keys(cards).filter(function (c) {
          return cards[c].some(function (h) { var num = (c === '4' || h === '偶') ? '偶' : (c === '7' || h === '奇') ? '奇' : null; var col = (c === '青' || c === '赤') ? c : h; return num === '偶' && col !== '青'; });
        });
        return need.join(',');
      }
    },
    {
      id: 'L27', cat: 'logic', diff: 2, title: '円卓の6人',
      q: '円いテーブルに 6人が座っています。全員が「正直者（いつも本当）」か「うそつき（いつも うそ）」です。\n\n6人とも 同じことを言いました。\n「わたしの 右どなりの人は、うそつきだ」\n\nうそつきは 何人？',
      type: 'number', answer: 3, unit: '人',
      hints: ['正直者の右どなりは うそつき。では、うそつきの右どなりは？', 'うそつきの「右どなりは うそつき」は うそ。つまり 右どなりは 正直者。'],
      ex: '正直者の右は うそつき、うそつきの右は 正直者。交互に座るしかないので、6人なら うそつきは 3人です。（5人のテーブルでは 交互に座れないので、この場面は起こりえません）',
      check: function (H) { var ws = []; for (var m = 0; m < 64; m++) ws.push(m); return H.unique(ws, [function (m) { for (var i = 0; i < 6; i++) { var me = m >> i & 1, r = m >> ((i + 1) % 6) & 1; if ((r === 0) !== !!me) return false; } return true; }], function (m) { var c = 0; for (var i = 0; i < 6; i++) c += 1 - (m >> i & 1); return c; }); }
    },
    {
      id: 'L12', cat: 'logic', diff: 3, title: '6つの文',
      q: '1枚の紙に、次の 6つの文が 書いてあります。\n\n文1「この紙に、うその文は 1つ以上ある」\n文2「この紙に、うその文は 2つ以上ある」\n　　…\n文6「この紙に、うその文は 6つ以上ある」\n\n本当の文は いくつ？',
      type: 'number', answer: 3, unit: 'つ',
      hints: ['うその文が k 個だとすると、本当になるのは 文1〜文k。', '本当の文が k 個、うその文も k 個。あわせて 6つ。'],
      ex: 'うその文が k 個なら、文1〜文k が本当で 残りが うそ。つまり うその文は 6−k 個。k＝6−k より k＝3。文1〜3 が本当、文4〜6 が うそで つじつまが合います。',
      check: function (H) { var ws = []; for (var m = 0; m < 64; m++) ws.push(m); return H.unique(ws, [function (m) { var f = 0, i; for (i = 0; i < 6; i++) f += 1 - (m >> i & 1); for (i = 0; i < 6; i++) if (((i + 1) <= f) !== !!(m >> i & 1)) return false; return true; }], function (m) { var c = 0; for (var i = 0; i < 6; i++) c += m >> i & 1; return c; }); }
    },
    {
      id: 'L17', cat: 'logic', diff: 3, title: '金庫の番号',
      q: '金庫の番号は 3けた。3つの数字は ぜんぶ ちがいます。メモには、ためした番号と その結果が 書いてあります。\n（△＝番号に ふくまれる数字だが、場所が ちがう）\n\n2 7 5 … △ が 2つ\n6 4 5 … △ が 1つ\n8 4 2 … △ が 2つ\n4 1 3 … 1つも ふくまれない\n\nどのメモにも「場所まで 合っている数字」は ありませんでした。金庫の番号は？',
      type: 'number', answer: 528, unit: '', digits: 3,
      hints: ['4 は 使われていない。すると「8 4 2」から、8 と 2 は 使われている。', '「2 7 5」で合っているのは 2 と、7 か 5。「6 4 5」で 1つ合うのだから…'],
      ex: '4・1・3 は なし。「8 4 2」から 8 と 2 は あり。「2 7 5」の もう1つは 7 か 5 ですが、7 だとすると「6 4 5」が 1つも合わなくなるので 5。2 は 1番目でも 3番目でもないので 2番目、5 は 3番目ではないので 1番目。番号は 528。',
      check: function (H) {
        var ws = []; for (var a = 0; a < 10; a++) for (var b = 0; b < 10; b++) for (var c = 0; c < 10; c++) if (a !== b && b !== c && a !== c) ws.push([a, b, c]);
        function fb(g, s) { var h = 0, bl = 0; g.forEach(function (d, i) { if (s[i] === d) h++; else if (s.indexOf(d) >= 0) bl++; }); return h + ',' + bl; }
        var cl = [[[2, 7, 5], '0,2'], [[6, 4, 5], '0,1'], [[8, 4, 2], '0,2'], [[4, 1, 3], '0,0']];
        return H.unique(ws, cl.map(function (c) { return function (w) { return fb(c[0], w) === c[1]; }; }), function (w) { return w[0] * 100 + w[1] * 10 + w[2]; });
      }
    },
    {
      id: 'L03', cat: 'logic', diff: 3, title: 'おでこの数字',
      q: 'A と B の おでこに、1〜5 のうち「となりあう2つの数」（たとえば 2 と 3）が 1つずつ書かれました。自分の数は見えず、相手の数だけ見えます。2人とも正直で、かしこい人です。\n\nA「自分の数は わからない」\nB「わたしも わからない」\nA「それなら わかった！」\n\nA の おでこの数は？',
      type: 'number', answer: 3, unit: '',
      hints: ['相手の数が 1 なら、自分は 2 と すぐわかる。A が「わからない」と言ったので、B は 1 でも 5 でもない。', 'B も それを聞いた上で「わからない」。B に見えている A の数が 2 なら、B は自分を 3 と決められる（1 は ありえないから）。'],
      ex: 'A が わからない → B は 1 でも 5 でもない（2・3・4 のどれか）。B が A の 2 を見ていれば 自分は 3、4 を見ていれば 自分は 3 と決まるし、1 や 5 なら もちろん決まる。それでも わからないのは、A が 3 のときだけ。',
      check: function (H) {
        var ws = []; for (var a = 1; a <= 5; a++) for (var b = 1; b <= 5; b++) if (Math.abs(a - b) === 1) ws.push({ a: a, b: b });
        var A = function (w) { return w.a; }, B = function (w) { return w.b; };
        ws = H.say(ws, B, A, false); ws = H.say(ws, A, B, false); ws = H.say(ws, B, A, true);
        return H.unique(ws, [], A);
      }
    },
    {
      id: 'L04', cat: 'logic', diff: 3, title: '赤いぼうしは何人？',
      q: '4人が 輪になって座り、それぞれ 赤か白の ぼうしを かぶっています。自分のぼうしは見えず、ほかの3人のは見えます。全員 かしこい人です。\n\n司会「少なくとも 1人は 赤です。自分の色が わかった人は 手をあげて」\n1回目 … だれも 手をあげない。\n司会「では もう1度。わかった人は？」\n2回目 … ちょうど 2人が 手をあげた。\n\n赤いぼうしは 何人？',
      type: 'number', answer: 2, unit: '人',
      hints: ['赤が 1人だけなら、その人には 赤が1つも見えないので、1回目で 手があがるはず。', '1回目で だれも あげなかった ＝「赤は 2人以上」と 全員が知った。赤が ちょうど2人なら、赤の人には 赤が 1つだけ見えている。'],
      ex: '1回目に手があがらない → 赤は 2人以上。赤が ちょうど2人なら、赤の2人は「見えている赤は 1人。でも 2人以上いるはず → 自分も赤」と わかり、2回目に 2人が手をあげます。赤が 3人以上だと、2回目には まだ だれにも わかりません。',
      check: function (H) {
        var ws = []; for (var m = 1; m < 16; m++) ws.push(m);
        function knows(set, m, i) { var o = m & ~(1 << i); return set.filter(function (x) { return (x & ~(1 << i)) === o; }).length === 1; }
        var r1 = ws.filter(function (m) { return [0, 1, 2, 3].every(function (i) { return !knows(ws, m, i); }); });
        var r2 = r1.filter(function (m) { return [0, 1, 2, 3].filter(function (i) { return knows(r1, m, i); }).length === 2; });
        return H.unique(r2, [], function (m) { var c = 0; for (var i = 0; i < 4; i++) c += m >> i & 1; return c; });
      }
    },
    {
      id: 'L16', cat: 'logic', diff: 3, title: 'プレゼントの箱',
      q: 'プレゼントの箱は、次の 9種類の どれか 1つです。\n\n赤：星・三角・ハート・四角\n青：丸・四角\n緑：丸・三角・ハート\n\nA は 箱の「色」だけ、B は「形」だけ を 教えてもらいました。\n\nA「わたしには わからない。でも B さんにも わからないはずだ」\nB「それを聞いて わかりました」\nA「それなら わたしも わかった」\n\nプレゼントの箱は どれ？',
      type: 'choice', choices: ['赤の四角', '青の丸', '青の四角', '緑の丸', '緑の三角', '緑のハート'], answer: 2,
      hints: ['形が「星」なら、B は すぐに 赤とわかる。A が「B にも わからないはず」と言い切れるのは、自分の色に 星が ないから。', '赤が消えたあと、B が わかる形は どれ？ 丸は 青にも 緑にも残っている。'],
      ex: '星は 赤にしかないので、A が「B にも わからないはず」と言えるのは 色が 赤でないとき。残りは 青（丸・四角）と 緑（丸・三角・ハート）。B が わかったので 丸ではない。A も わかったので、残る候補が 1つだけの 青 → 青の四角です。',
      check: function (H) {
        var items = [['赤', '星'], ['赤', '三角'], ['赤', 'ハート'], ['赤', '四角'], ['青', '丸'], ['青', '四角'], ['緑', '丸'], ['緑', '三角'], ['緑', 'ハート']].map(function (x) { return { c: x[0], s: x[1] }; });
        var C = function (w) { return w.c; }, S = function (w) { return w.s; };
        var bKnows = H.say(items, S, C, true);
        var ws = items.filter(function (w) { return !items.some(function (x) { return x.c === w.c && bKnows.indexOf(x) >= 0; }); });
        ws = H.say(ws, S, C, true); ws = H.say(ws, C, S, true);
        return H.unique(ws, [], function (w) { return w.c + 'の' + w.s; });
      }
    }
  ]);
})(typeof window !== 'undefined' ? window : globalThis);
