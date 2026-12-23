/* 追加の 手作り問題（第4弾・その1）：ひらめき。形は NOTES.md を 見てください。
 * 「今日の1問」には 2026-12-24 から 入る（add の 2つ目の 引数。NOTES.md「今日の1問」）。 */
(function (root) {
  'use strict';
  var SINCE = '2026-12-24';
  root.HIRAMEKI.add([
    {
      id: 'T101', cat: 'lateral', diff: 1, title: '「30日」が ある月',
      q: '1年は 12か月。\n\nカレンダーに「30日」という 日が ある月は、1年のうち いくつ？\n（「30日で 終わる月」では ありません）',
      type: 'number', answer: 11, unit: 'か月',
      hints: ['31日まで ある月にも、30日は ある。', '30日が ない月は どれ？'],
      ex: '30日で 終わる月は 4つ（4・6・9・11月）ですが、31日まで ある 7つの月にも 30日は あります。ないのは 2月だけ なので 11か月。',
      check: function () { var c = 0; for (var m = 0; m < 12; m++) { var d = new Date(Date.UTC(2026, m, 30)); if (d.getUTCMonth() === m) c++; } return c; }
    },
    {
      id: 'T102', cat: 'lateral', diff: 1, title: '朝まで 残る ろうそく',
      q: 'ケーキに 立てた 9本の ろうそくに 火を つけました。\n\nすぐに 風で 2本 消え、少しして さらに 3本 消えました。あとは そのまま 朝まで ほうっておきました。\n\n朝、ろうそくは 何本 残っている？',
      type: 'number', answer: 5, unit: '本',
      hints: ['火が ついたままの ろうそくは、朝には どうなっている？'],
      ex: '火が ついたままの 4本は 朝までに 燃えつきて なくなります。残っているのは、とちゅうで 火が 消えた 2＋3＝5本です。',
      check: function () { var c = []; for (var i = 0; i < 9; i++) c.push({ lit: true, left: 1 }); c[0].lit = c[1].lit = false; c[2].lit = c[3].lit = c[4].lit = false; c.forEach(function (x) { if (x.lit) x.left = 0; }); return c.filter(function (x) { return x.left > 0; }).length; }
    },
    {
      id: 'T105', cat: 'lateral', diff: 1, title: 'テープを つなぐ',
      q: '長さ 12cm の 紙テープが 6本 あります。はしを 2cm ずつ 重ねて のりで はり、1本の 長いテープに します。\n\nできたテープの 長さは 何cm？',
      type: 'number', answer: 62, unit: 'cm',
      hints: ['6本を つなぐと、重なる ところは 何か所？'],
      ex: 'つなぎ目は 6−1＝5か所。12×6＝72cm から、重なった 2cm×5＝10cm を 引いて 62cm。「6か所」と 数えると まちがえます。',
      check: function () { var len = 0; for (var i = 0; i < 6; i++) len += (i === 0 ? 12 : 12 - 2); return len; }
    },
    {
      id: 'T108', cat: 'lateral', diff: 1, title: '池のまわりの木',
      q: '1周 120m の 丸い池の まわりに、8m おきに 木を 植えます。\n\n木は 何本 必要？',
      type: 'number', answer: 15, unit: '本',
      hints: ['まっすぐな道なら「間の数＋1」。ぐるっと 1周する ときは？'],
      ex: '輪に なっていると、最初の木と 最後の木が 同じ木に なるので「間の数＝木の数」。120÷8＝15本です（まっすぐな道なら 16本）。',
      check: function () { var s = {}; for (var x = 0; x < 120 * 3; x += 8) s[x % 120] = 1; return Object.keys(s).length; }
    },
    {
      id: 'T110', cat: 'lateral', diff: 1, title: '自転車の 売り買い',
      q: '中古の 自転車を 8000円で 買い、9000円で 売りました。\nそのあと 同じ自転車を 10000円で 買いもどし、11000円で 売りました。\n\n全部で いくら もうかった？',
      type: 'number', answer: 2000, unit: '円',
      hints: ['はらった お金の 合計と、もらった お金の 合計を くらべよう。'],
      ex: 'はらったのは 8000＋10000＝18000円、もらったのは 9000＋11000＝20000円。もうけは 2000円。「買いもどしで 1000円 損した」と 考えると まちがえます（2回の 取り引きは 別もの）。',
      check: function () { var cash = 0;[-8000, 9000, -10000, 11000].forEach(function (x) { cash += x; }); return cash; }
    },
    {
      id: 'T115', cat: 'lateral', diff: 1, title: 'シャツを ほす',
      q: 'ぬれた シャツ 3枚を 外に ほしたら、3時間で かわきました。\n\n同じ天気の日に、同じシャツ 12枚を いっぺんに ほすと、かわくまでに 何時間 かかる？（ほす場所は じゅうぶん あります）',
      type: 'number', answer: 3, unit: '時間',
      hints: ['シャツは 1枚ずつ 順番に かわくのでは ない。'],
      ex: 'シャツは 同時に かわくので、何枚 ほしても 3時間。「枚数が 4倍だから 12時間」は、仕事の 問題と 思いこんだ まちがいです。',
      check: function () { var each = 3, t = 0; for (var i = 0; i < 12; i++) t = Math.max(t, each); return t; }
    },
    {
      id: 'T118', cat: 'lateral', diff: 1, title: '1900年は 何世紀？',
      q: '西暦 1年から 100年までが「1世紀」、101年から 200年までが「2世紀」です。\n\nでは、西暦 1900年は 何世紀？',
      type: 'number', answer: 19, unit: '世紀',
      hints: ['100年は 1世紀の 最後の年。200年は？'],
      ex: '世紀の 最後の年は 100・200・300…。1900年は 19世紀の 最後の年です（20世紀は 1901年から 2000年まで）。',
      check: function () { for (var c = 1; c < 40; c++) if (1900 >= (c - 1) * 100 + 1 && 1900 <= c * 100) return c; }
    },
    {
      id: 'T119', cat: 'lateral', diff: 1, title: '4分の1 で わる',
      q: '40 を「4分の1」で わって、15 を 足すと いくつ？',
      type: 'number', answer: 175, unit: '',
      hints: ['「4 で わる」のでは ありません。', '40 の中に、4分の1 は 何こ 入る？'],
      ex: '「4分の1 で わる」は「4 を かける」のと 同じ（40 の中に 4分の1 は 160こ）。160＋15＝175。「4 で わる」と 読むと 25 に なってしまいます。',
      check: function () { var n = 0, x = 0; while (x < 40 - 1e-9) { x += 0.25; n++; } return n + 15; }
    },
    {
      id: 'T106', cat: 'lateral', diff: 1, title: '折った紙に 穴',
      q: '1枚の紙を 半分に 折り、もう1度 半分に 折り、さらに もう1度 半分に 折りました。\n\nこの 折ったままの紙の まん中あたりに、パンチで 穴を 1つ あけます（折り目には かからない）。\n\n紙を 全部 開くと、穴は いくつ？',
      type: 'number', answer: 8, unit: 'こ',
      hints: ['1回 折ると 紙は 2枚重ね。3回 折ると？'],
      ex: '折るたびに 重なりは 2倍：2 → 4 → 8枚重ね。全部の 重なりに 穴が あくので、開くと 8こです。',
      check: function () { var layers = 1; for (var i = 0; i < 3; i++) layers *= 2; return layers; }
    },
    {
      id: 'T100', cat: 'lateral', diff: 2, title: '暗やみの 手ぶくろ',
      q: '引き出しに、黒い手ぶくろ 5組と 白い手ぶくろ 5組が、ばらばらに 入っています（全部で 20枚。右手用と 左手用が あります）。\n\nまっ暗で 色も 左右も わかりません。「同じ色で、右手用と 左手用が そろった 1組」を かならず 作るには、最少で 何枚 取り出せば よい？',
      type: 'number', answer: 11, unit: '枚',
      hints: ['くつ下と ちがって、手ぶくろには 右と 左が ある。', 'いちばん 運が 悪いと、どんな 10枚を 引く？'],
      ex: 'いちばん 運が 悪いと、「左手用ばかり 10枚」（黒 5・白 5）を 引いてしまい、1組も できません。でも 11枚目は かならず 右手用で、どちらの色でも 相手が います。答えは 11枚。色だけ 考えて「3枚」と すると 左右で 失敗します。',
      check: function (H) {
        var worst = 0;
        H.product({ bl: H.range(0, 5), br: H.range(0, 5), wl: H.range(0, 5), wr: H.range(0, 5) }).forEach(function (w) { if (!(w.bl && w.br) && !(w.wl && w.wr)) worst = Math.max(worst, w.bl + w.br + w.wl + w.wr); });
        return worst + 1;
      }
    },
    {
      id: 'T104', cat: 'lateral', diff: 2, title: 'トンネルと 列車',
      q: '長さ 200m の 列車が、秒速 20m（時速 72km）で 走っています。\n\nこの列車が 長さ 1km の トンネルに「先頭が 入ってから、いちばん後ろが 出る」まで、何秒 かかる？',
      type: 'number', answer: 60, unit: '秒',
      hints: ['先頭が 出口に 着いた とき、列車の 後ろは まだ トンネルの 中。'],
      ex: '先頭は、トンネルの 1000m と、自分の 長さ 200m を 合わせた 1200m を 進まないと いけません。1200÷20＝60秒。「1000÷20＝50秒」は 列車の 長さを 忘れています。',
      check: function () { for (var t = 0; t < 1000; t++) { var head = 20 * t, tail = head - 200; if (tail >= 1000) return t; } }
    },
    {
      id: 'T109', cat: 'lateral', diff: 2, title: 'ロープを 折って 切る',
      q: '1本の ロープを 半分に 折り、もう1度 半分に 折り、さらに もう1度 半分に 折りました。\n\nこの 折った たばの まん中を、はさみで 1回 切ります。\n\nロープは 何本に 分かれる？',
      type: 'number', answer: 9, unit: '本',
      hints: ['3回 折ると、ロープは 何本ぶん 重なっている？', '1本の ロープを 3か所 切ると 4本。切った 数より 1本 多い。'],
      ex: '3回 折ると 8本ぶん 重なります。まん中を 切ると、もとの ロープの 8か所が 切れるので、8＋1＝9本。「8本」と 答えると 1本 足りません。',
      check: function () {
        // 0〜1 の ロープ。3回 折ると 長さ 1/8 の たば。たばの まん中（1/16）に 重なる 点＝切れる場所
        var cuts = []; for (var k = 0; k < 8; k++) cuts.push(k % 2 === 0 ? k / 8 + 1 / 16 : (k + 1) / 8 - 1 / 16);
        return cuts.filter(function (c) { return c > 0 && c < 1; }).length + 1;
      }
    },
    {
      id: 'T107', cat: 'lateral', diff: 2, title: '6本の くさり',
      q: '輪が 4つ つながった 短い くさりが 6本 あります。これを 全部 つないで、1本の 長い くさり（輪には しない）を 作ります。\n\n輪を 1つ「開いて 閉じる」のに 手間が かかるので、開く輪は できるだけ 少なく したい。最少で 何この 輪を 開けば よい？',
      type: 'number', answer: 4, unit: 'こ',
      hints: ['6本を つなぐ つなぎ目は 5か所。でも 5こ 開かなくても できる。', '1本の くさりを ばらばらに すると、「つなぐ ための 輪」が 4つ できて、くさりは 5本に へる。'],
      ex: '1本を えらんで 4つの輪を 全部 開きます。残りは 5本なので、つなぎ目は 4か所。開いた 4つの輪で ちょうど つなげます。はしの輪を 1つずつ 開く やり方だと 5こ 必要です。',
      check: function () {
        // 1本（4つの輪）の 開き方 16通り →（開いた数, 残る かたまりの数）
        var opts = {};
        for (var m = 0; m < 16; m++) { var o = 0, pieces = 0, run = 0; for (var i = 0; i < 4; i++) { if (m >> i & 1) { o++; run = 0; } else { if (!run) pieces++; run = 1; } } opts[o + ',' + pieces] = [o, pieces]; }
        var list = Object.keys(opts).map(function (k) { return opts[k]; }), best = 99;
        (function rec(i, o, p) { if (o >= best) return; if (i === 6) { if (p >= 1 && o >= p - 1) best = o; return; } list.forEach(function (x) { rec(i + 1, o + x[0], p + x[1]); }); })(0, 0, 0);
        return best;
      }
    },
    {
      id: 'T111', cat: 'lateral', diff: 2, title: 'ニセ札の 損',
      q: '店に 客が 来て、2000円の 品物を 買い、1万円札を 出しました。店主は おつりが なかったので、となりの店で その 1万円札を 千円札 10枚に かえてもらい、客に 品物と おつり 8000円を わたしました。\n\nあとで、その 1万円札が ニセ札だと わかり、店主は となりの店に 本物の 1万円を 返しました。\n\n店主は 全部で いくら 損を した？（品物は 2000円と 数える）',
      type: 'number', answer: 10000, unit: '円',
      hints: ['となりの店は、けっきょく 得も 損も していない。', '得を したのは 客だけ。客は 何を 手に 入れた？'],
      ex: 'となりの店は 千円札 10枚を わたして 1万円を 返してもらったので、差し引き 0。得を したのは 客だけで、品物 2000円＋おつり 8000円＝1万円。店主の 損は それと 同じ 1万円です。',
      check: function () { var cash = 0, goods = 0; cash += 0; cash += 10000; goods -= 2000; cash -= 8000; cash -= 10000; return -(cash + goods); }
    },
    {
      id: 'T112', cat: 'lateral', diff: 2, title: 'くじを 引く順番',
      q: '5本の くじの うち、当たりは 1本だけ。5人が 順番に 1本ずつ 引きます（引いた くじは もどさない。全員が 引き終わるまで 中は 見ない）。\n\n当たりを 引く 確率が いちばん 高いのは 何番目の人？',
      type: 'choice', choices: ['1番目', '3番目', '5番目', '何番目でも 同じ'], keys: ['1', '3', '5', 'same'], answer: 3,
      hints: ['5本の くじを 1列に ならべて、左から 順に 配るのと 同じ。', '当たりが 列の「何番目」に あるかは、どこも 同じ 確率。'],
      ex: 'よく まぜた 5本を 順に 配るのと 同じなので、当たりが 何番目に 来るかは どこも 5分の1。先に 引いても 後に 引いても 同じです。',
      check: function (H) {
        var cnt = [0, 0, 0, 0, 0]; H.perms([1, 0, 0, 0, 0].map(function (x, i) { return { win: x, i: i }; })).forEach(function (p) { p.forEach(function (t, k) { if (t.win) cnt[k]++; }); });
        if (cnt.every(function (c) { return c === cnt[0]; })) return 'same'; return String(cnt.indexOf(Math.max.apply(null, cnt)) + 1);
      }
    },
    {
      id: 'T116', cat: 'lateral', diff: 2, title: '11頭の ラクダ',
      q: '父が 3人の 息子に 11頭の ラクダを 残しました。ゆいごんは「長男に 2分の1、次男に 4分の1、三男に 6分の1。ラクダを 切っては いけない」。\n\nこまっていると、旅人が 自分の ラクダ 1頭を 貸してくれて 12頭に なり、ゆいごんの とおりに 分けられました。しかも 1頭 あまったので、旅人は それに 乗って 帰りました。\n\n長男は 何頭 もらった？',
      type: 'number', answer: 6, unit: '頭',
      hints: ['12頭の 2分の1・4分の1・6分の1 は？', '2分の1＋4分の1＋6分の1 は、1 に なる？'],
      ex: '12頭の 2分の1＝6頭、4分の1＝3頭、6分の1＝2頭。合わせて 11頭で、1頭 あまります。からくりは、2分の1＋4分の1＋6分の1＝12分の11 で、もともと 全部を 分ける ゆいごんでは なかった ことです。',
      check: function () { var n = 12, a = n / 2, b = n / 4, c = n / 6; if (a + b + c !== 11 || a % 1 || b % 1 || c % 1) throw new Error('分けられない'); return a; }
    },
    {
      id: 'T117', cat: 'lateral', diff: 2, title: 'ピザを 4回 切る',
      q: '丸い ピザを、まっすぐ 4回 切ります（どの 切り方も はしから はしまで。切った ピザは 動かさない・重ねない）。大きさは そろわなくて かまいません。\n\nピザは 最大で 何切れに 分けられる？',
      type: 'number', answer: 11, unit: '切れ',
      hints: ['全部の 切り口が まん中の 1点を 通ると 8切れ。もっと ふやせる。', '新しい 切り口が、前の 切り口 全部と（別々の 場所で）交わるように 切る。'],
      ex: '新しい 切り口が、前の 切り口 k本 全部と 交わると、k＋1切れ ふえます。1 → 2 → 4 → 7 → 11。まん中の 1点で 交わらせると 8切れ どまりです。',
      check: function (H) {
        var rnd = H.rng(7), best = 0;
        for (var t = 0; t < 400; t++) {
          var L = []; for (var i = 0; i < 4; i++) { var a = rnd() * Math.PI, d = (rnd() - 0.5) * 1.2; L.push([Math.cos(a), Math.sin(a), d]); }
          var seen = {}; for (var x = -1; x <= 1; x += 0.02) for (var y = -1; y <= 1; y += 0.02) { if (x * x + y * y >= 1) continue; var k = ''; for (i = 0; i < 4; i++) k += L[i][0] * x + L[i][1] * y > L[i][2] ? '1' : '0'; seen[k] = 1; }
          best = Math.max(best, Object.keys(seen).length);
        }
        return best;
      }
    },
    {
      id: 'T120', cat: 'lateral', diff: 2, title: '三角形を さかさまに',
      q: '10枚の コインを、上から 1枚・2枚・3枚・4枚 と ならべて 三角形（▲）に しました。\n\nコインを 何枚か 動かして、上から 4枚・3枚・2枚・1枚 の さかさまの 三角形（▼）に します。\n\n動かす コインは 最少で 何枚？',
      type: 'number', answer: 3, unit: '枚',
      hints: ['動かさない コインを できるだけ 多く 残す。', '▲と ▼を 少し ずらして 重ねると、7枚が 重なる。'],
      ex: '▲の 3つの かどの コインを 動かします：下の 段の 両はしの 2枚を 2段目の 両わきへ、てっぺんの 1枚を いちばん下へ。残りの 7枚（2・3・2枚の 六角形）は 動かしません。3枚です。',
      check: function () {
        var up = [], down = [], r, i;
        for (r = 0; r < 4; r++) for (i = 0; i <= r; i++) up.push([2 * i - r, r]);
        for (r = 0; r < 4; r++) for (i = 0; i <= 3 - r; i++) down.push([2 * i - (3 - r), r]);
        var best = 0;
        for (var dx = -8; dx <= 8; dx++) for (var dy = -4; dy <= 4; dy++) { var s = {}; up.forEach(function (p) { s[p[0] + ',' + p[1]] = 1; }); var c = 0; down.forEach(function (p) { if (s[(p[0] + dx) + ',' + (p[1] + dy)]) c++; }); best = Math.max(best, c); }
        return 10 - best;
      }
    },
    {
      id: 'T103', cat: 'lateral', diff: 3, title: '図かんを 食べる虫',
      q: '本だなに、全4巻の 図かんが 左から 1巻・2巻・3巻・4巻の 順に 立てて あります。どの巻も、背を 手前に 向けて 立てると、表紙（1ページ目の がわ）が 右に 来る 本です。\n\nどの巻も、中の 紙の 厚さは 30mm、表紙と 裏表紙の 厚さは 2mm ずつ。\n\n1ぴきの 虫が「1巻の 1ページ目」から「4巻の 最後のページ」まで、まっすぐ 食べ進みました。虫が あけた 穴の 長さは 何mm？',
      type: 'number', answer: 72, unit: 'mm',
      hints: ['1巻の 1ページ目は、1巻の「右はし」（2巻の すぐ となり）に ある。', '4巻の 最後のページは、4巻の「左はし」に ある。'],
      ex: '1巻の 1ページ目は 右はし、4巻の 最後のページは 左はしに あります。虫が 通るのは「1巻の 表紙 2mm」「2巻 まるごと 34mm」「3巻 まるごと 34mm」「4巻の 裏表紙 2mm」。合わせて 72mm。4巻ぶん 全部（136mm）では ありません。',
      check: function () {
        // 左から：巻ごとに [裏表紙 2][紙 30][表紙 2]。1ページ目＝紙の 右はし、最後のページ＝紙の 左はし
        var x = 0, first1, last4;
        for (var v = 1; v <= 4; v++) { var paperL = x + 2, paperR = x + 32; if (v === 1) first1 = paperR; if (v === 4) last4 = paperL; x += 34; }
        return Math.abs(last4 - first1);
      }
    },
    {
      id: 'T113', cat: 'lateral', diff: 3, title: 'ほした キノコ',
      q: 'とれたての キノコが 80kg あります。重さの 99% は 水分です。\n\nこれを 少し ほしたら、水分が 重さの 98% に なりました。\n\nキノコは 全部で 何kg に なった？',
      type: 'number', answer: 40, unit: 'kg',
      hints: ['水分 いがいの 部分（かわいても 変わらない）は 何kg？', 'その 部分が、ほした あとは 全体の 2% に あたる。'],
      ex: '水分 いがいは 80kg の 1%＝0.8kg で、ほしても 変わりません。ほした あとは これが 全体の 2% なので、全体は 0.8÷0.02＝40kg。水分が 1% へった だけに 見えて、重さは 半分に なります。',
      check: function () { var dry10 = 8; /* 0.1kg 単位：80kg の 1% */ var hit = []; for (var w10 = 1; w10 <= 800; w10++) if (dry10 * 100 === w10 * 2) hit.push(w10 / 10); if (hit.length !== 1) throw new Error('決まらない'); return hit[0]; }
    },
    {
      id: 'T114', cat: 'lateral', diff: 3, title: '2月29日 生まれ',
      q: 'ある人は 1896年 2月29日に 生まれました。\n\n1912年の 終わりまでに、この人の 誕生日「2月29日」は 何回 めぐってきた？（生まれた日は 数えない）\n\n※うるう年は 4年に 1度。ただし 100 で わりきれる年は、400 で わりきれないかぎり うるう年では ありません。',
      type: 'number', answer: 3, unit: '回',
      hints: ['1900年は うるう年？', '4年ごとに 数えると 1900・1904・1908・1912。'],
      ex: '1900年は 100 で わりきれて 400 で わりきれないので、うるう年では ありません。2月29日が あったのは 1904・1908・1912年の 3回。最初の 誕生日まで 8年 待ったことに なります。',
      check: function () { var c = 0; for (var y = 1897; y <= 1912; y++) { var d = new Date(Date.UTC(y, 1, 29)); if (d.getUTCMonth() === 1) c++; } return c; }
    }
  ], SINCE);
})(typeof window !== 'undefined' ? window : globalThis);
