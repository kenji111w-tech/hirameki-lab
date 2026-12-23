/* 追加の 手作り問題（第5弾）：ひらめき・数理・論理・天びん・移動。形は NOTES.md を 見てください。「今日の1問」には 2026-12-24 から 入る。
 * L100〜L106・S50 の 手がかりは、乱数で 候補を作り「答えが 1つ・どの手がかりも 必要」な組を えらんだもの。 */
(function (root) {
  'use strict';
  var SINCE = '2026-12-24';
  function weighGen(n, hyps, maxk) { // more6.js と 同じ：天びんの 最少回数（いっぱんの形）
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
  function lights(H, w, h) {
    var masks = []; for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var m = 0;[[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var X = x + d[0], Y = y + d[1]; if (X >= 0 && X < w && Y >= 0 && Y < h) m |= 1 << (Y * w + X); }); masks.push(m); }
    return H.bfs((1 << (w * h)) - 1, function (s) { return masks.map(function (mm) { return s ^ mm; }); }, function (s) { return s === 0; }, 20);
  }
  root.HIRAMEKI.add([
    /* ---------- ひらめき ---------- */
    {
      id: 'T121', cat: 'lateral', diff: 1, title: '半分の年だった 妹',
      q: 'わたしが 6さいの とき、妹は わたしの ちょうど 半分の 年でした。\n\nいま わたしは 40さい。妹は 何さい？',
      type: 'number', answer: 37, unit: 'さい',
      hints: ['「半分」は その ときだけ。2人の 年の差は ずっと 同じ。'],
      ex: 'わたしが 6さいの とき 妹は 3さい。差は 3さい。この差は ずっと 変わらないので、いま 妹は 40−3＝37さい。「40 の 半分で 20さい」では ありません。',
      check: function () { var me = 6, sis = 3; while (me < 40) { me++; sis++; } return sis; }
    },
    {
      id: 'T122', cat: 'lateral', diff: 1, title: '5人兄弟と 妹',
      q: 'ある家には 男の子が 5人 います。そして、どの 男の子にも 妹が 1人ずつ います。\n\nこの家の 子どもは、いちばん 少なくて 何人？',
      type: 'number', answer: 6, unit: '人',
      hints: ['5人の「妹」は、同じ 1人でも よい。'],
      ex: '5人の 兄の 下に 女の子が 1人 いれば、その子は 5人 みんなの 妹。子どもは 5＋1＝6人。「妹が 5人で 10人」と 考える 必要は ありません。',
      check: function () { for (var girls = 0; girls < 10; girls++) { if (girls >= 1) return 5 + girls; } }
    },
    {
      id: 'T124', cat: 'lateral', diff: 1, title: '片足で 体重計',
      q: '体重計に 両足で ふつうに 乗ったら 48kg でした。\n\nそのまま 片足を そっと 上げて、片足立ちに なりました（何にも つかまらず、じっと している）。\n\n体重計の 表示は 何kg？',
      type: 'number', answer: 48, unit: 'kg',
      hints: ['上げた 足は、どこかに 置いた わけでは ない。'],
      ex: '片足を 上げても、体 全部の 重さは 残った 片足を 通して 体重計に かかります。表示は 48kg の まま。半分の 24kg には なりません。',
      check: function () { var body = 48, feetOnScale = 1, onFloor = 0; return feetOnScale > 0 ? body - onFloor : 0; }
    },
    {
      id: 'T129', cat: 'lateral', diff: 1, title: 'すれちがう 2台',
      q: '東の町と 西の町は 120km はなれています。速い車が 東の町から 西へ、おそい車が 西の町から 東へ、同じ道を 同時に 出発しました。\n\n2台が すれちがった しゅんかん、東の町に 近いのは どちら？',
      type: 'choice', choices: ['速い車', 'おそい車', 'どちらも 同じ'], keys: ['fast', 'slow', 'same'], answer: 2,
      hints: ['すれちがう ＝ 2台が 同じ場所に いる。'],
      ex: 'すれちがう しゅんかん、2台は 同じ場所に います。だから 東の町までの きょりも 同じ。速さは 関係 ありません。',
      check: function () { for (var t = 0; t <= 6000; t++) { var a = 60 * t / 1000, b = 120 - 40 * t / 1000; if (Math.abs(a - b) < 1e-9) return a === b ? 'same' : (a < b ? 'fast' : 'slow'); } }
    },
    {
      id: 'T131', cat: 'lateral', diff: 1, title: '数字キーを 全部 かける',
      q: '電卓の 数字キーは 0・1・2・3・4・5・6・7・8・9 の 10こ。\n\nこの 10この 数を 全部 かけ合わせると いくつ？',
      type: 'number', answer: 0, unit: '',
      hints: ['大きな 数に なりそう。でも、0 が まざっている。'],
      ex: '0 を かけると、どんな 数も 0 に なります。計算する 前に「0 が 入っている」と 気づけば 一しゅんです。',
      check: function () { var p = 1; for (var i = 0; i <= 9; i++) p *= i; return p; }
    },
    {
      id: 'T123', cat: 'lateral', diff: 2, title: '3まいの ハンバーグ',
      q: 'フライパンには ハンバーグが 2まいまで 入ります。片面を 焼くのに 2分 かかり、両面とも 焼かないと いけません。\n\n3まいの ハンバーグを 全部 焼き上げるには、最短で 何分？（のせかえの 時間は 0 と します）',
      type: 'number', answer: 6, unit: '分',
      hints: ['2まいを 両面 焼いて（4分）、残りの 1まいを 両面（4分）で 8分。これより 早く できる。', '1まいを とちゅうで おろして、あとで うら面を 焼く。フライパンを いつも 2まいで うめる。'],
      ex: 'A・B・C と して、①A の表と B の表 ②A の うらと C の表（B は いったん おろす）③B の うらと C の うら。2分×3＝6分。焼く 面は 全部で 6つ、1回に 2つずつ 焼けるので、これより 短くは なりません。',
      check: function (H) {
        return 2 * H.bfs('000', function (s) { var o = [], a = s.split('').map(Number); for (var i = 0; i < 3; i++) for (var j = i; j < 3; j++) { var b = a.slice(); if (b[i] < 2) b[i]++; if (j !== i && b[j] < 2) b[j]++; o.push(b.join('')); } return o; }, function (s) { return s === '222'; }, 10);
      }
    },
    {
      id: 'T125', cat: 'lateral', diff: 2, title: '船の なわばしご',
      q: '港に うかんでいる 船の 横に、なわばしごが 下がっています。段と 段の 間は 25cm で、いま 水面の 上に 8段 見えています。\n\nこれから しおが 満ちて、水面が 1時間に 15cm ずつ 上がります。\n\n3時間後、水面の 上に 見えている 段は 何段？',
      type: 'number', answer: 8, unit: '段',
      hints: ['水面が 上がると、船は どうなる？'],
      ex: '船は 水に ういているので、水面が 上がれば 船も はしごも いっしょに 上がります。見えている 段は 8段の まま。岸に 立てた はしごなら 1段 かくれますが、船では 変わりません。',
      check: function () { var water = 0, shipBase = 0, rungs = []; for (var i = 1; i <= 20; i++) rungs.push(i * 25 - 12 * 25 - 5); /* 船から 見た 段の高さ（水面より 上が 8段）*/ var vis0 = rungs.filter(function (r) { return shipBase + r > water; }).length; if (vis0 !== 8) throw new Error('はじめが 8段でない'); water += 15 * 3; shipBase += 15 * 3; return rungs.filter(function (r) { return shipBase + r > water; }).length; }
    },
    {
      id: 'T126', cat: 'lateral', diff: 2, title: '2つに 分けた トランプ',
      q: 'ジョーカーを ぬいた トランプ 52まい（赤 26まい・黒 26まい）を よく 切って、26まいずつの 2つの 山 A・B に 分けました。\n\n山 A を 調べたら、赤い カードが 11まい ありました。\n\n山 B に 黒い カードは 何まい ある？',
      type: 'number', answer: 11, unit: 'まい',
      hints: ['山 A の 黒は 26−11＝15まい。', '黒は 全部で 26まい。'],
      ex: '山 A は 赤 11・黒 15。黒は 全部で 26まい なので、山 B の 黒は 26−15＝11まい。半分ずつに 分けると、「A の 赤」と「B の 黒」は いつも 同じ 数に なります。',
      check: function (H) { return H.unique(H.product({ ar: H.range(0, 26), bb: H.range(0, 26) }), [function (w) { return w.ar === 11; }, function (w) { var ab = 26 - w.ar; return ab + w.bb === 26; }], function (w) { return w.bb; }); }
    },
    {
      id: 'T127', cat: 'lateral', diff: 2, title: 'くつ下を 2足ぶん',
      q: '引き出しに、赤・青・白の くつ下が ばらばらに たくさん 入っています（左右の 区別は なし）。\n\nまっ暗な 中で、「同じ色の 2まい」を 2組（あわせて 2足ぶん。2組が 同じ色でも ちがう色でも よい）かならず 作るには、最少で 何まい 取り出せば よい？',
      type: 'number', answer: 6, unit: 'まい',
      hints: ['1足ぶん なら 4まい。2足ぶん は その 2倍の 8まい…では ない。', '5まいで 失敗する 取り方は？（たとえば 赤 3・青 1・白 1）'],
      ex: '5まい だと「赤 3・青 1・白 1」で 1足ぶん しか できない ことが あります。6まい なら、ペアに ならずに 残る くつ下は 各色 1まいまで（最大 3まい）で、しかも 残りは 偶数まい なので、4まい以上が ペアに なります。答えは 6まい。',
      check: function () { var worst = 0; for (var a = 0; a <= 10; a++) for (var b = 0; b <= 10; b++) for (var c = 0; c <= 10; c++) if (Math.floor(a / 2) + Math.floor(b / 2) + Math.floor(c / 2) < 2) worst = Math.max(worst, a + b + c); return worst + 1; }
    },
    {
      id: 'T128', cat: 'lateral', diff: 2, title: '写真の 人は だれ？',
      q: 'ある 女の人が 1まいの 写真を 見ながら 言いました。\n\n「わたしには 兄弟も 姉妹も いません。そして この写真の 人の お母さんは、わたしの 母の むすめです」\n\n写真の 人は、この女の人から 見て だれ？',
      type: 'choice', choices: ['自分自身', '自分の 子ども', '自分の 母', '自分の めい'], keys: ['me', 'child', 'mother', 'niece'], answer: 1,
      hints: ['「わたしの 母の むすめ」は だれ？ 兄弟姉妹は いない。'],
      ex: '兄弟姉妹が いないので、「わたしの 母の むすめ」は 自分 1人だけ。つまり「写真の 人の お母さんは わたし」。写真の 人は 自分の 子どもです。',
      check: function (H) {
        // 小さな 家系：祖母 G → わたし M（ひとりっ子）→ 子ども K。mother[x]＝x の母
        var mother = { M: 'G', K: 'M' }, daughtersOfMyMother = Object.keys(mother).filter(function (x) { return mother[x] === mother.M && x !== 'K'; });
        var who = H.unique(['G', 'M', 'K'], [function (x) { return daughtersOfMyMother.indexOf(mother[x]) >= 0; }], function (x) { return x; });
        return { M: 'me', K: 'child', G: 'mother' }[who];
      }
    },
    {
      id: 'T130', cat: 'lateral', diff: 2, title: '10m の ハンデ',
      q: 'ウサギと カメ…ではなく、ハルと リクが 100m 走を しました。ハルが ゴールした とき、リクは まだ 90m の ところ。ハルの 10m 差の 勝ちでした。\n\n2回目は、ハルが スタートラインの 10m 後ろから 走ることに しました（2人とも 1回目と 同じ 速さ）。\n\nどちらが 先に ゴールする？',
      type: 'choice', choices: ['ハル', 'リク', '2人 同時'], keys: ['haru', 'riku', 'same'], answer: 0,
      hints: ['ハルが 100m 走る 間に、リクは 90m 走る。', '2回目、ハルが 100m 走った とき、2人は どこに いる？ ゴールまで あと 何m？'],
      ex: 'ハルが 100m 走ると、スタートの 10m 後ろから なので 90m 地点。そのとき リクも 90m 地点で、ならびます。残り 10m は 速い ハルが 先。ハルの 勝ちです（同時には ならない）。',
      check: function () { var tH = 110 / 100, tR = 100 / 90; return tH < tR ? 'haru' : tH > tR ? 'riku' : 'same'; }
    },
    {
      id: 'T132', cat: 'lateral', diff: 3, title: '10この 錠と 10本の かぎ',
      q: '10この 錠と、それぞれに 合う 10本の かぎが あります。でも、どの かぎが どの 錠の ものか、まったく わかりません。\n\nかぎを 錠に さして みて（合うか 合わないかが わかる）、10組 全部の 組み合わせを 知りたい。うまく やっても いちばん 運が 悪いと、「さして みる」のは 何回に なる？',
      type: 'number', answer: 45, unit: '回',
      hints: ['1つ目の 錠：10本の うち 9本 ためして 全部 だめなら、残りの 1本は ためさなくても わかる。', '2つ目の 錠は、残った 9本で 同じことを する。'],
      ex: '1つ目の 錠は、運が 悪くても 9回（9本 だめなら 最後の 1本が 当たり）。2つ目は 残り 9本で 8回、…、9つ目は 1回、最後は 0回。9＋8＋…＋1＝45回。「10×10＝100回」も「55回」も いりません。',
      check: function (H) {
        // 小さい数で「いちばん うまい やり方の、いちばん 運が 悪い 回数」を 全部 さがして n(n−1)/2 と 合うことを 確かめる
        function minimax(n) {
          var all = H.perms(H.range(0, n - 1)), memo = {};
          function f(set) {
            if (set.length <= 1) return 0; var key = set.map(function (p) { return p.join(''); }).join('|'); if (key in memo) return memo[key];
            var best = 99;
            for (var k = 0; k < n; k++) for (var l = 0; l < n; l++) { var y = set.filter(function (p) { return p[k] === l; }), no = set.filter(function (p) { return p[k] !== l; }); if (!y.length || !no.length) continue; best = Math.min(best, 1 + Math.max(f(y), f(no))); }
            return (memo[key] = best);
          }
          return f(all);
        }
        for (var n = 2; n <= 4; n++) if (minimax(n) !== n * (n - 1) / 2) throw new Error('式と 合わない');
        var t = 0; for (var locks = 10; locks >= 1; locks--) t += locks - 1; return t;
      }
    },
    /* ---------- 数理 ---------- */
    {
      id: 'A96', cat: 'math', diff: 1, title: '毎日 2倍の おこづかい',
      q: '1日目に 1円、2日目に 2円、3日目に 4円 … と、毎日 前の日の 2倍の おこづかいを もらいます。\n\n10日間で もらえるのは、合わせて 何円？',
      type: 'number', answer: 1023, unit: '円',
      hints: ['3日目までの 合計は 7円。4日目に もらうのは 8円。', '「そこまでの 合計」は、いつも「次の日の ぶん − 1」。'],
      ex: '合計は 1・3・7・15 … と、いつも「次の日に もらう 金額より 1円 少ない」。11日目は 1024円 なので、10日間の 合計は 1023円。',
      check: function () { var s = 0, x = 1; for (var d = 0; d < 10; d++) { s += x; x *= 2; } return s; }
    },
    {
      id: 'A103', cat: 'math', diff: 1, title: '2人で かべを ぬる',
      q: 'かべを 1まい ぬるのに、A さん 1人だと 6日、B さん 1人だと 3日 かかります。\n\n2人で いっしょに ぬると 何日で 終わる？',
      type: 'number', answer: 2, unit: '日',
      hints: ['1日に、A さんは かべの 6分の1、B さんは 3分の1 を ぬる。'],
      ex: '1日に A さんは 6分の1、B さんは 3分の1（＝6分の2）。2人で 1日に 6分の3＝半分。だから 2日。「6 と 3 の 平均で 4.5日」では ありません（1人で 3日の B さんより おそく なる はずが ない）。',
      check: function (H) { return H.unique(H.range(1, 20), [function (d) { return d * (1 / 6 + 1 / 3) > 1 - 1e-9 && (d - 1) * (1 / 6 + 1 / 3) < 1 - 1e-9; }], function (d) { return d; }); }
    },
    {
      id: 'A110', cat: 'math', diff: 1, title: '片手で 作れる 形',
      q: '片手の 5本の 指を、それぞれ「のばす」か「おる」かの どちらかに します。\n\n手の 形は 全部で 何通り？（全部 おった グーも、全部 のばした パーも 数える）',
      type: 'number', answer: 32, unit: '通り',
      hints: ['指 1本なら 2通り、2本なら 4通り、3本なら 8通り。'],
      ex: '指 1本ごとに 2通りなので、2×2×2×2×2＝32通り。これを 数に 当てはめると、片手だけで 0 から 31 まで 数えられます（2進法）。',
      check: function () { var s = {}; for (var m = 0; m < 1024; m++) s[m & 31] = 1; return Object.keys(s).length; }
    },
    {
      id: 'A114', cat: 'math', diff: 1, title: '5つ つづきで 100',
      q: 'つづいた 5つの 整数を 足したら 100 に なりました。\n\nいちばん 小さい数は いくつ？',
      type: 'number', answer: 18, unit: '',
      hints: ['5つの 平均は 100÷5＝20。まん中の 数が 20。'],
      ex: 'まん中の 数は 平均の 20。だから 18・19・20・21・22。いちばん 小さいのは 18。',
      check: function (H) { return H.unique(H.range(1, 100), [function (n) { return n + n + 1 + n + 2 + n + 3 + n + 4 === 100; }], function (n) { return n; }); }
    },
    {
      id: 'A95', cat: 'math', diff: 2, title: '足しても かけても 同じ',
      q: 'ちがう 3つの 正の整数が あります。3つを 足した 数と、3つを かけた 数が 同じに なりました。\n\n3つの うち いちばん 大きい数は？',
      type: 'number', answer: 3, unit: '',
      hints: ['小さい数で ためそう。1 と 2 と…？'],
      ex: '1＋2＋3＝6、1×2×3＝6。ほかの 組では、かけ算の 方が ずっと 大きく なってしまいます。いちばん 大きい数は 3。',
      check: function (H) { return H.unique(H.product({ a: H.range(1, 30), b: H.range(1, 30), c: H.range(1, 30) }), [function (w) { return w.a < w.b && w.b < w.c; }, function (w) { return w.a + w.b + w.c === w.a * w.b * w.c; }], function (w) { return w.c; }); }
    },
    {
      id: 'A97', cat: 'math', diff: 2, title: 'かどが 150° の 図形',
      q: '辺の 長さも かどの 大きさも 全部 同じ 図形（正多角形）が あります。1つの かどの 大きさは 150° でした。\n\nこれは 正 何角形？',
      type: 'number', answer: 12, unit: '角形',
      hints: ['かどの「外がわ」（まっすぐ 進む 向きから 曲がる 角度）は 180−150＝30°。', '1周 まわると、曲がった 角度の 合計は 360°。'],
      ex: 'まわりを 1周 歩くと、かどごとに 30° ずつ 曲がって、合計 360°。360÷30＝12 なので 正十二角形です。',
      check: function (H) { return H.unique(H.range(3, 100), [function (n) { return (n - 2) * 180 === 150 * n; }], function (n) { return n; }); }
    },
    {
      id: 'A98', cat: 'math', diff: 2, title: 'マッチ 12本の 三角形',
      q: '同じ長さの マッチぼう 12本を 全部 使って、三角形を 1つ 作ります（マッチは 折らない・辺は マッチを まっすぐ つなぐ）。\n\n形の ちがう 三角形は 何種類 できる？（うら返しや 向きちがいは 同じと 数える）',
      type: 'number', answer: 3, unit: '種類',
      hints: ['3つの 辺の 本数を 足して 12。たとえば 4・4・4。', '三角形に なるには、いちばん 長い辺が、ほかの 2辺の 合計より 短くないと いけない（6 以上は だめ）。'],
      ex: 'いちばん 長い辺は 5本 以下。(4,4,4)・(3,4,5)・(2,5,5) の 3種類です。(1,5,6) や (2,4,6) は ぺちゃんこに なって 三角形に なりません。',
      check: function () { var c = 0; for (var a = 1; a <= 12; a++) for (var b = a; b <= 12; b++) { var d = 12 - a - b; if (d >= b && a + b > d) c++; } return c; }
    },
    {
      id: 'A100', cat: 'math', diff: 2, title: '家族の 年の 合計',
      q: '父・母・子ども 1人の 3人家族。いま、3人の 年を 足すと 70 です。\n\nところが、5年前の 3人の 年の 合計は 57 でした（まだ 生まれていない 人は 0 と して 足す）。\n\n子どもは いま 何さい？',
      type: 'number', answer: 3, unit: 'さい',
      hints: ['3人とも 5年前に いたなら、合計は 15 へって 55 の はず。', '57 は 55 より 2 多い。だれかの「へる ぶん」が 5 では なく 3 だった。'],
      ex: '5年前に 3人とも 生まれていれば 合計は 70−15＝55。実際は 57 で、へり方が 2 少ない。子どもは 5年前には まだ 生まれて おらず、へった のは「いまの 年」の ぶんだけ。5−2＝3さいです。',
      check: function (H) { return H.unique(H.product({ f: H.range(18, 70), m: H.range(18, 70), c: H.range(0, 17) }), [function (w) { return w.f + w.m + w.c === 70; }, function (w) { return (w.f - 5) + (w.m - 5) + Math.max(0, w.c - 5) === 57; }], function (w) { return w.c; }); }
    },
    {
      id: 'A101', cat: 'math', diff: 2, title: '数字が 全部 ちがう 偶数',
      q: '3けたの 偶数（100〜998）のうち、3つの 数字が 全部 ちがう ものは いくつ ある？',
      type: 'number', answer: 328, unit: 'こ',
      hints: ['一の位が 0 の ときと、2・4・6・8 の ときに 分けて 数える。', '一の位が 0：百の位 9通り × 十の位 8通り。一の位が 2,4,6,8：百の位は 0 と 一の位 いがいの 8通り。'],
      ex: '一の位が 0 のとき：9×8＝72こ。一の位が 2・4・6・8 のとき：百の位 8通り × 十の位 8通り × 4＝256こ。合わせて 328こ。',
      check: function () { var c = 0; for (var n = 100; n < 1000; n += 2) { var s = String(n); if (s[0] !== s[1] && s[1] !== s[2] && s[0] !== s[2]) c++; } return c; }
    },
    {
      id: 'A102', cat: 'math', diff: 2, title: '男子と 女子の 平均点',
      q: 'あるクラスの テストで、男子 12人の 平均点は 70点、女子の 平均点は 80点、クラス全体の 平均点は 76点でした。\n\n女子は 何人？',
      type: 'number', answer: 18, unit: '人',
      hints: ['全体の 平均 76点から 見ると、男子は 1人 6点 足りず、女子は 1人 4点 多い。', '足りない ぶんと 多い ぶんが つりあう。'],
      ex: '男子は 平均より 6点×12人＝72点 足りない。女子は 1人 4点ずつ 多いので、72÷4＝18人で つりあいます。全体の 平均が 女子に 近いのは、女子の 方が 多いからです。',
      check: function (H) { return H.unique(H.range(1, 60), [function (g) { return 70 * 12 + 80 * g === 76 * (12 + g); }], function (g) { return g; }); }
    },
    {
      id: 'A104', cat: 'math', diff: 2, title: '目の和が 素数',
      q: '大小 2つの サイコロを ふります。出方は 全部で 36通り。\n\nこのうち、2つの 目の 合計が 素数（2・3・5・7・11）に なるのは 何通り？',
      type: 'number', answer: 15, unit: '通り',
      hints: ['合計 2 は 1通り、3 は 2通り、5 は 4通り …'],
      ex: '合計 2：1通り、3：2通り、5：4通り、7：6通り、11：2通り。合わせて 15通り。',
      check: function (H) { var c = 0; for (var a = 1; a <= 6; a++) for (var b = 1; b <= 6; b++) if (H.isPrime(a + b)) c++; return c; }
    },
    {
      id: 'A105', cat: 'math', diff: 2, title: 'プレゼント交換',
      q: '4人が 1つずつ プレゼントを 持ちよって 交換します。全員が 1つずつ 受け取り、「自分が 持ってきた プレゼント」を 受け取る 人は 1人も いないように します。\n\n配り方は 何通り？',
      type: 'number', answer: 9, unit: '通り',
      hints: ['4人の 配り方は 全部で 24通り。その中で だれも 自分のに 当たらない ものを 数える。', 'A さんが B さんの プレゼントを もらう 場合だけ 数えて、3倍する。'],
      ex: 'A さんが B さんの を もらう 場合は 3通り（B が A の を もらうと 残りは 1通り、B が C か D の を もらうと 1通りずつ）。A が C・D の を もらう 場合も 同じなので、3×3＝9通り。',
      check: function (H) { return H.perms([0, 1, 2, 3]).filter(function (p) { return p.every(function (x, i) { return x !== i; }); }).length; }
    },
    {
      id: 'A106', cat: 'math', diff: 2, title: '3つの あまり',
      q: 'あめ玉を、4こずつ 分けると 1こ あまり、5こずつ 分けると 2こ あまり、7こずつ 分けると 3こ あまります。\n\nあめ玉は、いちばん 少なくて 何こ？',
      type: 'number', answer: 17, unit: 'こ',
      hints: ['「7 で わって 3 あまる数」を 小さい順に：3, 10, 17, 24, …', 'その中で、5 で わって 2 あまる ものは？'],
      ex: '7 で わって 3 あまる数は 3・10・17・24 …。このうち 5 で わって 2 あまる 最初の 数は 17。17÷4＝4 あまり 1 で、3つとも 合います。',
      check: function () { for (var n = 1; n < 1000; n++) if (n % 4 === 1 && n % 5 === 2 && n % 7 === 3) return n; }
    },
    {
      id: 'A107', cat: 'math', diff: 2, title: '数字を 足すと 3',
      q: '1 から 999 までの 整数のうち、全部の けたの 数字を 足すと ちょうど 3 に なる ものは いくつ ある？\n（たとえば 12 は 1＋2＝3）',
      type: 'number', answer: 10, unit: 'こ',
      hints: ['3けたに そろえて 考える（12 は 012）。3つの けたに「3」を 分ける。', '3 を 1か所に：3通り。2 と 1 に 分けて：6通り。1・1・1：1通り。'],
      ex: '003・030・300（3通り）、012・021・102・120・201・210（6通り）、111（1通り）。合わせて 10こ（3, 12, 21, 30, 102, 111, 120, 201, 210, 300）。',
      check: function (H) { return H.range(1, 999).filter(function (n) { return H.digsum(n) === 3; }).length; }
    },
    {
      id: 'A112', cat: 'math', diff: 2, title: '円卓の すわり方',
      q: '4人が 円い テーブルを かこんで すわります。全員が 同じ 向きに 1つずつ 席を ずれた だけの すわり方は「同じ」と 数えます。\n\nすわり方は 何通り？',
      type: 'number', answer: 6, unit: '通り',
      hints: ['だれか 1人の 席を 決めて しまおう。残りの 3人の ならび方は？'],
      ex: '1人の 場所を 決めると、残り 3人の ならび方は 3×2×1＝6通り。横1列なら 24通り ですが、円卓では 4つの「回した だけ」が 同じに なるので 24÷4＝6通りです。',
      check: function (H) { var s = {}; H.perms(['A', 'B', 'C', 'D']).forEach(function (p) { var best = null; for (var r = 0; r < 4; r++) { var q = p.slice(r).concat(p.slice(0, r)).join(''); if (best === null || q < best) best = q; } s[best] = 1; }); return Object.keys(s).length; }
    },
    {
      id: 'A113', cat: 'math', diff: 2, title: '勝ち点の 合計',
      q: '4チームが 総当たり（全部で 6試合）で 戦いました。勝ちは 3点、引き分けは 両チームに 1点ずつ、負けは 0点。\n\n全チームの 勝ち点を 合計したら 16点でした。\n\n引き分けは 何試合 あった？',
      type: 'number', answer: 2, unit: '試合',
      hints: ['勝ち負けが ついた 試合は、2チーム 合わせて 3点。引き分けの 試合は 合わせて 2点。', '6試合とも 勝ち負けが つけば 18点。'],
      ex: '勝ち負けの ついた 試合は 合計 3点、引き分けは 合計 2点。6試合 全部 勝ち負けなら 18点で、引き分け 1試合ごとに 1点 へります。18−16＝2試合。',
      check: function (H) {
        var ds = {}; for (var m = 0; m < 729; m++) { var x = m, tot = 0, d = 0; for (var i = 0; i < 6; i++) { var r = x % 3; x = (x - r) / 3; if (r === 2) { tot += 2; d++; } else tot += 3; } if (tot === 16) ds[d] = 1; }
        var k = Object.keys(ds); if (k.length !== 1) throw new Error('決まらない'); return +k[0];
      }
    },
    {
      id: 'A115', cat: 'math', diff: 2, title: '約数を 足すと 自分',
      q: '6 の 約数は 1・2・3・6。このうち 自分（6）を のぞいた 1・2・3 を 足すと、ちょうど 6 に なります。\n\n2けたの 数で、同じように「自分を のぞいた 約数を 全部 足すと 自分に なる」数が 1つだけ あります。いくつ？',
      type: 'number', answer: 28, unit: '',
      hints: ['7 の倍数で、4 の倍数。'],
      ex: '28 の 約数は 1・2・4・7・14・28。1＋2＋4＋7＋14＝28。こういう 数を「完全数」と いい、6 の 次が 28、その次は 496 です。',
      check: function (H) { return H.unique(H.range(10, 99), [function (n) { var s = 0; for (var d = 1; d < n; d++) if (n % d === 0) s += d; return s === n; }], function (n) { return n; }); }
    },
    {
      id: 'A116', cat: 'math', diff: 2, title: '入れかわる 筆算', fig: { calc: ['AB', '+ B', '-', 'BA'] },
      q: '同じ文字は 同じ数字、ちがう文字は ちがう数字です（A も B も 0 では ない）。\n\n2けたの 数「AB」に、その 一の位の B を 足したら、数字が 入れかわった「BA」に なりました。\n\n「AB」は いくつ？',
      type: 'number', answer: 89, unit: '',
      hints: ['足すのは 1けたの 数なのに、十の位が A から B に 変わった。くり上がりが あって、B＝A＋1。', '一の位：B＋B の 一の位が A。'],
      ex: 'くり上がりで 十の位が 1 ふえるので B＝A＋1。一の位は B＋B＝10＋A。A＝B−1 を 入れると 2B＝9＋B → B＝9、A＝8。89＋9＝98。',
      check: function (H) { return H.unique(H.product({ a: H.range(1, 9), b: H.range(1, 9) }), [function (w) { return w.a !== w.b; }, function (w) { return 10 * w.a + w.b + w.b === 10 * w.b + w.a; }], function (w) { return 10 * w.a + w.b; }); }
    },
    {
      id: 'A117', cat: 'math', diff: 2, title: 'ゾロ目の 足し算', fig: { calc: ['AA', '+BB', '-', 'CBC'] },
      q: '同じ文字は 同じ数字、ちがう文字は ちがう数字です（いちばん 左の けたは 0 では ない）。\n\nゾロ目の 2けたの 数「AA」と「BB」を 足したら、3けたの「CBC」に なりました。\n\n「CBC」は いくつ？',
      type: 'number', answer: 121, unit: '',
      hints: ['2けた＋2けたは 200 より 小さい。C は 1。', 'AA＋BB＝11×(A＋B)。11 の倍数で「1□1」の 形は？'],
      ex: '答えは 200 より 小さいので C＝1。AA＋BB＝11×(A＋B) は 11 の倍数で、「1B1」の 形の 11 の倍数は 121 だけ（B＝2）。A＋B＝11 なので A＝9。99＋22＝121。',
      check: function (H) { return H.unique(H.product({ a: H.range(1, 9), b: H.range(1, 9), c: H.range(1, 9) }), [function (w) { return w.a !== w.b && w.b !== w.c && w.a !== w.c; }, function (w) { return 11 * w.a + 11 * w.b === 101 * w.c + 10 * w.b; }], function (w) { return 101 * w.c + 10 * w.b; }); }
    },
    {
      id: 'A94', cat: 'math', diff: 3, title: '動く 階段の 段数',
      q: '上りの エスカレーターを、ハルは 1段ずつ 歩いて のぼり、20段 歩いた ところで 上に 着きました。\n\n次に、同じ エスカレーターを 2倍の 速さで 歩いて のぼると、30段 歩いた ところで 着きました。\n\nこの エスカレーターが 止まっている とき、下から 上まで 見えている 段は 全部で 何段？',
      type: 'number', answer: 60, unit: '段',
      hints: ['1回目に かかった 時間を T と すると、2回目は「1.5倍の 段数を 2倍の 速さで」歩いたので、時間は 0.75T。', 'エスカレーターが 運んでくれた 段数は 時間に 比例する。1回目 □段、2回目 その 0.75倍。'],
      ex: '2回目の 時間は 1回目の 4分の3。エスカレーターが 運んだ 段数を 1回目 x 段と すると、2回目は 0.75x 段。全体の 段数は 20＋x＝30＋0.75x → x＝40。全部で 60段です。',
      check: function (H) { return H.unique(H.product({ n: H.range(1, 300), e: H.range(1, 12), w: H.range(1, 12) }), [function (v) { return 20 * (v.w + v.e) === v.n * v.w; }, function (v) { return 30 * (2 * v.w + v.e) === v.n * 2 * v.w; }], function (v) { return v.n; }); }
    },
    {
      id: 'A99', cat: 'math', diff: 3, title: '「3」が 見えている 時間',
      q: 'デジタル時計（24時間 表示。00:00 から 23:59 まで、時と 分を 2けたずつ）が あります。\n\n1日の うち、画面の どこかに「3」が 1つでも 表示されている 時間は、合わせて 何分？',
      type: 'number', answer: 495, unit: '分',
      hints: ['「時」に 3 が つくのは 03・13・23時の 3時間ぶん（180分）。', '残りの 21時間は、1時間の うち「分」に 3 が つく 15分ぶん（30〜39分の 10分と、03・13・23・43・53分）。'],
      ex: '03時・13時・23時は 1時間 ずっと 表示：180分。ほかの 21時間は、1時間に 15分ずつ（30〜39分と、03・13・23・43・53分）：21×15＝315分。合わせて 495分（8時間 15分）。',
      check: function () { var c = 0; for (var h = 0; h < 24; h++) for (var m = 0; m < 60; m++) if ((('0' + h).slice(-2) + ('0' + m).slice(-2)).indexOf('3') >= 0) c++; return c; }
    },
    {
      id: 'A108', cat: 'math', diff: 3, title: '立方体の 中の 正三角形',
      q: 'サイコロの 形（立方体）には かどが 8つ あります。\n\nこの 8つの かどから 3つを えらんで 三角形を 作ります。3つの 辺の 長さが 全部 同じ「正三角形」に なる えらび方は 何通り？',
      type: 'number', answer: 8, unit: '通り',
      hints: ['立方体の 辺を 3つ 使うと 直角が できて、正三角形に ならない。', '面の 対角線（正方形の ななめの 線）を 3本 つなぐと？ 1つの かどを 切り落とす ように。'],
      ex: '面の 対角線 3本で できる 三角形が 正三角形。これは「1つの かどの となりの 3つの かど」を 結んだ もので、かど 1つに つき 1つ。かどは 8つ なので 8通りです。',
      check: function () {
        var V = [], i, j, k; for (i = 0; i < 8; i++) V.push([i & 1, i >> 1 & 1, i >> 2 & 1]);
        var d = function (a, b) { return (a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]) + (a[2] - b[2]) * (a[2] - b[2]); }, c = 0;
        for (i = 0; i < 8; i++) for (j = i + 1; j < 8; j++) for (k = j + 1; k < 8; k++) if (d(V[i], V[j]) === d(V[j], V[k]) && d(V[i], V[j]) === d(V[i], V[k])) c++;
        return c;
      }
    },
    {
      id: 'A109', cat: 'math', diff: 3, title: '対角線が 通る ます', fig: { grid: [6, 4] },
      q: 'よこ 6ます・たて 4ます の 方眼紙に、左下の かどから 右上の かどまで まっすぐな 線（対角線）を 引きます。\n\nこの線が「中を 通る」ますは いくつ？（かどの 点に ふれる だけの ますは 数えない）',
      type: 'number', answer: 8, unit: 'ます',
      hints: ['よこ 3ます・たて 2ます の 小さい 長方形で 考えると、線は ちょうど その かどから かどへ 行く。', '3×2 の 長方形では、たての 線を 2本、よこの 線を 1本 こえる。こえるたびに 新しい ますに 入る。'],
      ex: 'この 線は、3×2 の 長方形の 対角線を 2つ つないだ もの（まん中で ちょうど 方眼の 交点を 通る）。3×2 では、はじめの 1ます＋たての 線 2本＋よこの 線 1本＝4ます。2つぶんで 8ます。「6＋4−2」と 同じです。',
      check: function () { var w = 6, h = 4, c = 0; for (var x = 0; x < w; x++) for (var y = 0; y < h; y++) { var y0 = x * h / w, y1 = (x + 1) * h / w; if (y1 > y + 1e-9 && y0 < y + 1 - 1e-9) c++; } return c; }
    },
    {
      id: 'A111', cat: 'math', diff: 3, title: '階乗を 足すと 自分',
      q: '「3!」は 3×2×1＝6、「4!」は 4×3×2×1＝24 のように、1 から その数まで 全部 かけた 数を 表します（0!＝1、1!＝1）。\n\nある 3けたの 数は、それぞれの けたの 数字に「!」を つけて 足すと、もとの 数に もどります。\n\nこの数は いくつ？',
      type: 'number', answer: 145, unit: '',
      hints: ['5!＝120、6!＝720。7!＝5040 は 大きすぎるので、7・8・9 は 使えない。', '6 を 使うと 720 以上に なるが、そのとき 百の位は 7 以上…むじゅん。いちばん 大きい 数字は 5。'],
      ex: '1!＋4!＋5!＝1＋24＋120＝145。7 以上の 数字は 大きすぎ、6 も むじゅんするので、5 を 1つ 使う 形に しぼれます。3けたでは 145 だけです。',
      check: function (H) { var f = [1, 1, 2, 6, 24, 120, 720, 5040, 40320, 362880]; return H.unique(H.range(100, 999), [function (n) { return String(n).split('').reduce(function (s, d) { return s + f[+d]; }, 0) === n; }], function (n) { return n; }); }
    },
    /* ---------- 論理 ---------- */
    {
      id: 'L100', cat: 'logic', diff: 1, title: '3人の うち 正直者は',
      q: 'A・B・C は それぞれ「正直者（いつも 本当）」か「うそつき（いつも うそ）」です。\n\nA「B は 正直者だ」\nB「わたしと C は 同じ なかまだ（2人とも 正直者か、2人とも うそつき）」\nC「A は うそつきだ」\n\n正直者は だれ？',
      type: 'choice', choices: ['A だけ', 'B だけ', 'C だけ', 'A と B'], keys: ['1', '2', '4', '3'], answer: 2,
      hints: ['A が 正直者だと して 進めてみよう。B も 正直者 → C も 正直者 → C の 言葉は？'],
      ex: 'A が 正直者なら B も 正直者、B の 言葉から C も 正直者。でも C は「A は うそつき」と 言うので むじゅん。だから A は うそつき → B も うそつき → B の 言葉は うそで、C は B と ちがう なかま → C だけが 正直者。',
      check: function (H) { // w：ビット 0＝A、1＝B、2＝C（1 なら 正直者）
        var S = [function (w) { return !!(w >> 1 & 1); }, function (w) { return (w >> 1 & 1) === (w >> 2 & 1); }, function (w) { return !(w & 1); }];
        return String(H.unique(H.range(0, 7), S.map(function (f, i) { return function (w) { return f(w) === !!(w >> i & 1); }; }), function (w) { return w; }));
      }
    },
    {
      id: 'L101', cat: 'logic', diff: 2, title: '「正直者は 2人」',
      q: 'A・B・C は それぞれ「正直者（いつも 本当）」か「うそつき（いつも うそ）」です。\n\nA「この 3人の中に、正直者は ちょうど 2人 いる」\nB「A は うそつきだ」\nC「3人とも 同じ なかまだ（全員 正直者か、全員 うそつき）」\n\n正直者は だれ？',
      type: 'choice', choices: ['A だけ', 'B だけ', 'A と C', 'B と C'], keys: ['1', '2', '5', '6'], answer: 1,
      hints: ['B は「A は うそつき」と 言っている。A と B は、かならず ちがう なかま。', 'A と B が ちがう なかま なら、C の 言葉は うそ。'],
      ex: 'B の 言葉から、A と B は 片方が 正直者で 片方が うそつき。すると「3人とも 同じ」は うそで、C は うそつき。正直者は A か B の 1人だけ なので、A の「ちょうど 2人」は うそ。A が うそつき、B だけが 正直者です。',
      check: function (H) {
        var cnt = function (w) { return (w & 1) + (w >> 1 & 1) + (w >> 2 & 1); };
        var S = [function (w) { return cnt(w) === 2; }, function (w) { return !(w & 1); }, function (w) { return w === 0 || w === 7; }];
        return String(H.unique(H.range(0, 7), S.map(function (f, i) { return function (w) { return f(w) === !!(w >> i & 1); }; }), function (w) { return w; }));
      }
    },
    {
      id: 'L102', cat: 'logic', diff: 2, title: 'ペットと かばん',
      q: 'ハル・リク・ユイ の 3人は、犬・猫・鳥を 1ぴきずつ かっていて、赤・青・黄の かばんを 1つずつ 持っています（どれも 1人ずつ ちがう）。\n\n・ユイの かばんは 赤 ではない\n・ユイの ペットは 猫 ではない\n・猫を かっている人の かばんは 赤 ではない\n・鳥を かっている人の かばんは 青\n\nユイの ペットは？',
      type: 'choice', choices: ['犬', '猫', '鳥'], answer: 2,
      hints: ['赤い かばんは、ユイでも 猫の人でも ない。では だれの？', 'ユイが 犬だと すると、赤い かばんを 持てる人が いなく なる。'],
      ex: '赤い かばんの 人は、ユイでは なく、猫の人でも なく、鳥の人（青）でも ない。つまり「ユイでは ない 犬の人」。だから ユイは 犬では なく、猫でも ないので 鳥です。',
      check: function (H) {
        var ws = []; H.perms(['犬', '猫', '鳥']).forEach(function (p) { H.perms(['赤', '青', '黄']).forEach(function (c) { ws.push({ p: p, c: c }); }); }); // 0 ハル・1 リク・2 ユイ
        return H.unique(ws, [function (w) { return w.c[2] !== '赤'; }, function (w) { return w.p[2] !== '猫'; }, function (w) { return w.c[w.p.indexOf('猫')] !== '赤'; }, function (w) { return w.c[w.p.indexOf('鳥')] === '青'; }], function (w) { return w.p[2]; });
      }
    },
    {
      id: 'L103', cat: 'logic', diff: 2, title: '5人の 中の 1人',
      q: 'A・B・C・D・E の うち 1人が、まどガラスを 割りました。\n\nA「E では ない」\nB「E か A の どちらかだ」\nC「わたしでは ない」\nD「B では ない」\nE「割ったのは C だ」\n\nうそを ついているのは 1人だけ。割ったのは だれ？',
      type: 'choice', choices: ['A', 'B', 'C', 'D', 'E'], answer: 0,
      hints: ['C と E は 正反対の ことを 言っている。うそつきは この 2人の どちらか。', 'だから A・B・D は 本当。A と B の 言葉を 合わせると？'],
      ex: 'C「わたしでは ない」と E「C だ」は 両立しないので、うそつきは C か E。残りの A・B・D は 本当。B「E か A」と A「E では ない」から、割ったのは A。（C は 本当、E が うそつき）',
      check: function (H) {
        var N = ['A', 'B', 'C', 'D', 'E'];
        return H.unique(N, [function (c) { var t = [c !== 'E', c === 'E' || c === 'A', c !== 'C', c !== 'B', c === 'C']; return t.filter(function (x) { return !x; }).length === 1; }], function (c) { return c; });
      }
    },
    {
      id: 'L107', cat: 'logic', diff: 2, title: '2つの 山の 石とり',
      q: '石の 山が 2つ あります。3この 山と 5この 山。2人が かわりばんこに、「どちらか 1つの 山から 好きな 数（1こ 以上）」を 取ります。最後の 石を 取った人の 勝ち。\n\nあなたは 先手。相手が どう 取っても かならず 勝つには、最初に 5この 山から 何こ 取れば よい？',
      type: 'number', answer: 2, unit: 'こ',
      hints: ['2つの 山が「同じ 数」の とき、後から 取る 人は 相手の まねが できる。'],
      ex: '5この 山から 2こ 取って、3こ と 3こ に します。あとは、相手が 片方から 取ったら、もう片方から 同じ 数を 取る（まねっこ）。いつも 同じ 数に もどせるので、最後の 石は あなたが 取れます。',
      check: function () {
        var memo = {}; function win(a, b) { var k = a + ',' + b; if (k in memo) return memo[k]; var r = false, t; for (t = 1; t <= a && !r; t++) if (!win(a - t, b)) r = true; for (t = 1; t <= b && !r; t++) if (!win(a, b - t)) r = true; return (memo[k] = r); }
        var good = [], t; for (t = 1; t <= 3; t++) if (!win(3 - t, 5)) good.push('3:' + t); for (t = 1; t <= 5; t++) if (!win(3, 5 - t)) good.push('5:' + t);
        if (good.length !== 1 || good[0].slice(0, 2) !== '5:') throw new Error('必勝手が 1つ ではない'); return +good[0].slice(2);
      }
    },
    {
      id: 'L104', cat: 'logic', diff: 3, title: '5人の 競走と 4人の 予想',
      q: 'アキ・イオ・ウタ・エマ・オト の 5人が 競走を します（同着は なし）。4人の 友だちが 2つずつ 予想しました。\n\n1人目「ウタが 5位、エマが 3位」\n2人目「エマが 5位、オトが 4位」\n3人目「アキが 3位、イオが 4位」\n4人目「ウタが 1位、イオが 2位」\n\n4人とも、予想の「ちょうど 片方だけ」が 当たりました。1位から 順に ならべてください。',
      type: 'order', items: ['アキ', 'イオ', 'ウタ', 'エマ', 'オト'], answer: [3, 1, 0, 4, 2],
      hints: ['「エマが 3位」が 当たりだと すると、2人目は「オトが 4位」、3人目は「イオが 4位」が 当たりの はず。', 'それは むりなので「ウタが 5位」が 当たり。すると 4人目は？'],
      ex: 'エマが 3位だと、2人目は オト 4位、3人目は（アキ 3位が はずれて）イオ 4位。4位が 2人で むじゅん。だから ウタが 5位。4人目は「イオ 2位」、3人目は「アキ 3位」、2人目は「オト 4位」が 当たり。残った エマが 1位。エマ・イオ・アキ・オト・ウタ。',
      check: function (H) {
        var one = function (a, b) { return a !== b; };
        return H.unique(H.ranks(['アキ', 'イオ', 'ウタ', 'エマ', 'オト']), [function (w) { return one(w.ウタ === 5, w.エマ === 3); }, function (w) { return one(w.エマ === 5, w.オト === 4); }, function (w) { return one(w.アキ === 3, w.イオ === 4); }, function (w) { return one(w.ウタ === 1, w.イオ === 2); }], function (w) { return w._order; });
      }
    },
    {
      id: 'L105', cat: 'logic', diff: 3, title: '4けたの 数当て',
      q: '4つの 数字が 全部 ちがう 4けたの 番号（0 から 始まる ことも ある）を 当てます。4回 予想して、こう 言われました。\n\n「0549」→ 数字も 場所も 合っているのが 2つ（ほかの 2つは 使われていない）\n「3702」→ 数字も 場所も 合っているのが 1つ、数字だけ 合っているのが 1つ\n「1348」→ 1つも 合っていない\n「2613」→ 数字だけ 合っているのが 1つ（場所は ちがう）\n\n番号は？',
      type: 'number', answer: 769, unit: '', digits: 4,
      hints: ['「1348」から、1・3・4・8 は 使われていない。「0549」の 4 も はずれなので、0・5・9 の うち 2つが その場所。', '「0 と 9」の 場合：「3702」の 0 は 場所ちがい。あと 1つは 場所も 合う 7。'],
      ex: '1・3・4・8 は 使われていません。「0549」から、0・5・9 の うち 2つが その場所。「0□□9」の 場合：「3702」の 0 は 場所ちがい。あと 1つ 場所も 合うのは 百の位の 7（一の位は 9 なので 2 では ない）→ 07□9。「2613」で 合うのは 6 で、場所は 十の位。0769。ほかの 場合（05□□・□5□9）は「3702」や「2613」と 合いません。',
      check: function (H) {
        var codes = []; for (var n = 0; n < 10000; n++) { var s = ('000' + n).slice(-4), ok = true; for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) if (s[i] === s[j]) ok = false; if (ok) codes.push(s); }
        function hb(c, g) { var h = 0, b = 0; for (var i = 0; i < 4; i++) { if (c[i] === g[i]) h++; else if (c.indexOf(g[i]) >= 0) b++; } return h + ',' + b; }
        return +H.unique(codes, [function (c) { return hb(c, '0549') === '2,0'; }, function (c) { return hb(c, '3702') === '1,1'; }, function (c) { return hb(c, '1348') === '0,0'; }, function (c) { return hb(c, '2613') === '0,1'; }], function (c) { return c; });
      }
    },
    {
      id: 'L106', cat: 'logic', diff: 3, title: '総当たりの 最後の 1試合',
      q: 'A・B・C・D の 4チームが 総当たりで 1回ずつ 戦いました（引き分けは なし）。\n\n・A は 2勝 した\n・B は A に 勝った\n・C は B に 勝った\n・B と D は 勝った 数が 同じ\n\nC と D の 試合は、どちらが 勝った？',
      type: 'choice', choices: ['C', 'D'], answer: 0,
      hints: ['A は B に 負けて 2勝。だから A は C と D に 勝った。', 'B は A に 勝ち、C に 負けた。B が D に 勝つと B は 2勝。D は 2勝 できる？'],
      ex: 'A は B に 負けて 2勝 なので、C と D に 勝っています。B が D に 勝つと B は 2勝ですが、D は A にも B にも 負けて 多くて 1勝。合いません。だから D が B に 勝ち、B は 1勝。D も 1勝に なるには、C に 負けて いないと いけません。C の 勝ち。',
      check: function (H) {
        var T = ['A', 'B', 'C', 'D'], pairs = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
        var ws = H.range(0, 63).map(function (m) { var win = [0, 0, 0, 0], beat = {}; pairs.forEach(function (p, i) { var w = m >> i & 1 ? p[0] : p[1], l = m >> i & 1 ? p[1] : p[0]; win[w]++; beat[T[w] + T[l]] = 1; }); return { win: win, beat: beat }; });
        return H.unique(ws, [function (w) { return w.win[0] === 2; }, function (w) { return !!w.beat.BA; }, function (w) { return !!w.beat.CB; }, function (w) { return w.win[1] === w.win[3]; }], function (w) { return w.beat.CD ? 'C' : 'D'; });
      }
    },
    {
      id: 'L108', cat: 'logic', diff: 3, title: '1こ・3こ・4こ の 石とり',
      q: '18この 石を、2人が かわりばんこに 取ります。1回に 取れるのは「1こ」「3こ」「4こ」の どれか（2こは 取れない）。最後の 石を 取った人の 勝ち。\n\nあなたは 先手。相手が どう 取っても かならず 勝つには、最初に 何こ 取れば よい？',
      type: 'number', answer: 4, unit: 'こ',
      hints: ['「自分の 番で この数だと 負け」という 数を 小さい方から さがそう。0・2 は 負け。', '負けの 数は 0・2・7・9・14・16 …（7 ごとに くり返す）。'],
      ex: '自分の 番で 残りが 0・2・7・9・14・16 … の ときは、うまく やられると 負け（7 ごとに くり返す）。18 から 4こ 取って 14 に すれば、相手を 負けの 数に 立たせられます。1こ や 3こ（残り 17・15）では 相手に 勝ち筋が 残ります。',
      check: function () {
        var memo = {}; function win(n) { if (n in memo) return memo[n]; var r = false;[1, 3, 4].forEach(function (t) { if (n >= t && !win(n - t)) r = true; }); return (memo[n] = r); }
        var good = [1, 3, 4].filter(function (t) { return !win(18 - t); }); if (good.length !== 1) throw new Error('必勝手が 1つ ではない'); return good[0];
      }
    },
    /* ---------- 天びん・計量 ---------- */
    {
      id: 'S50', cat: 'scale', diff: 2, title: '1kg〜4kg の 4つの 箱',
      q: '4つの 箱 A・B・C・D の 重さは、1kg・2kg・3kg・4kg の どれか（全部 ちがう）。天びんで 次のことが わかりました。\n\n・A＋B と C＋D は つりあう\n・B は A より 重い\n・A は C より 重い\n\n重い順に ならべてください。',
      type: 'order', items: ['A', 'B', 'C', 'D'], answer: [3, 1, 0, 2],
      hints: ['4つの 合計は 10kg。つりあう ので、A＋B＝5kg、C＋D＝5kg。', '足して 5 に なる 組は「1 と 4」か「2 と 3」。'],
      ex: 'A＋B＝C＋D＝5kg。組は「1 と 4」「2 と 3」。A と B が「1 と 4」だと A＝1kg で、C より 重く なれません。だから A＝2・B＝3、C＝1・D＝4。重い順に D・B・A・C。',
      check: function (H) {
        var ws = H.perms([1, 2, 3, 4]).map(function (p) { return { A: p[0], B: p[1], C: p[2], D: p[3] }; });
        return H.unique(ws, [function (w) { return w.A + w.B === w.C + w.D; }, function (w) { return w.B > w.A; }, function (w) { return w.A > w.C; }], function (w) { return ['A', 'B', 'C', 'D'].sort(function (x, y) { return w[y] - w[x]; }); });
      }
    },
    {
      id: 'S51', cat: 'scale', diff: 2, title: '3まいの うち 1まい',
      q: '3まいの コインの うち、1まいだけ 重さが ちがう ニセモノです（本物より 重いか 軽いかは わからない）。\n\n天びんを 使って、「どれが ニセモノか」と「重いのか 軽いのか」の 両方を かならず 当てるには、最少で 何回 はかれば よい？',
      type: 'number', answer: 2, unit: '回',
      hints: ['答えは「3まい × 重い・軽い」の 6通り。1回（3通りの 結果）では 足りない。', 'A と B を くらべる。つりあえば C。かたむいたら、次は A と C を くらべる。'],
      ex: 'A と B を くらべ、次に A と C を くらべます。2回とも A が 同じ向きに かたむけば A が ニセモノ（向きで 重い・軽いも わかる）。1回目だけ かたむけば B、2回目だけなら C。2回です。',
      check: function (H) { return H.weighMin(3, 'either', 0, true); }
    },
    {
      id: 'S52', cat: 'scale', diff: 3, title: '40g まで はかる 4つの おもり',
      q: '天びんと 4この おもりを 使って、1g から 40g までの 全部の 重さ（1g きざみ）を はかれるように したい。おもりは どちらの皿に のせても よい（品物と 同じ皿でも よい）。\n\nそれが できる 4この おもりの 組は 1通りだけ。その中で いちばん 重い おもりは 何g？',
      type: 'number', answer: 27, unit: 'g',
      hints: ['おもり 1こは「左の皿・右の皿・使わない」の 3通り。', '1g の 次は 3g（3−1＝2、3、3＋1＝4 が はかれる）。その次は？'],
      ex: '1g・3g・9g・27g。1 と 3 で 1〜4g。次の 9g から 引いたり 足したり して 5〜13g。27g を 足すと 14〜40g。「前までの 合計の 2倍＋1」ずつ ふやすのが コツで、合計は 1＋3＋9＋27＝40g。',
      check: function () {
        var found = [];
        for (var a = 1; a <= 40; a++) for (var b = a + 1; b <= 40; b++) for (var c = b + 1; c <= 40; c++) for (var d = c + 1; d <= 40; d++) {
          if (a + b + c + d < 40) continue; var s = {}, n = 0;
          for (var x = -1; x <= 1; x++) for (var y = -1; y <= 1; y++) for (var z = -1; z <= 1; z++) for (var w = -1; w <= 1; w++) { var v = a * x + b * y + c * z + d * w; if (v > 0 && v <= 40 && !s[v]) { s[v] = 1; n++; } }
          if (n === 40) found.push(d);
        }
        if (found.length !== 1) throw new Error('組が 1通り ではない'); return found[0];
      }
    },
    {
      id: 'S53', cat: 'scale', diff: 3, title: '重い・軽い・ふつう',
      q: '3まいの コインが あります。1まいは 本物、1まいは 本物より 少し 重く、残りの 1まいは 同じだけ 軽い。\n\n天びんを 使って、3まいの「重い・ふつう・軽い」を 全部 当てるには、最少で 何回 はかれば よい？',
      type: 'number', answer: 3, unit: '回',
      hints: ['ならび方は 6通り。2回の 結果は 9通り あるので、2回で 足りそうに 見える。', 'でも、のせられるのは「1まい 対 1まい」だけ（3つの 組しか ない）。しかも、つりあう ことは 1度も ない。'],
      ex: 'くらべ方は「1まい 対 1まい」の 3組だけで、重さが 全部 ちがうので つりあう ことは ありません。1回の 結果は 実は 2通り。2回では 2×2＝4通りにしか 分けられず、6通りには 足りません。3組 全部を くらべる 3回が 必要です。',
      check: function (H) { var hy = H.perms([1, 0, -1]); return weighGen(3, hy, 5); }
    },
    {
      id: 'S54', cat: 'scale', diff: 3, title: '3L と 7L で 5L',
      q: '3L の バケツと 7L の バケツが あります（目もりは なし）。水は 川から いくらでも くめます。\n\nできるのは「満タンに くむ」「全部 すてる」「一方から もう一方へ、入るだけ 移す」の 3つ（どれも 1回）。\n\nどちらかの バケツに ちょうど 5L を 作るには、最少で 何回？',
      type: 'number', answer: 8, unit: '回',
      hints: ['3L で 4回 くんで 7L に 入れていくと…？ 3＋3＝6、次の 3L は 1L しか 入らず、3L の バケツに 2L 残る。', 'その 2L を 空に した 7L へ 移し、もう 1ぱい 3L を 足す。'],
      ex: '7L の バケツから 3L ずつ くみ出します。①7L を くむ ②3L へ 移す（7L に 4L）③3L を すてる ④3L へ 移す（7L に 1L）⑤3L を すてる ⑥残りの 1L を 3L の バケツへ ⑦7L を くむ ⑧3L の バケツへ 入るだけ（2L）移す。7L の バケツに 5L 残ります。8回。',
      check: function (H) {
        var caps = [3, 7];
        return H.bfs([0, 0], function (s) { var o = [], i, j, t; for (i = 0; i < 2; i++) { t = s.slice(); t[i] = caps[i]; o.push(t); t = s.slice(); t[i] = 0; o.push(t); j = 1 - i; var m = Math.min(s[i], caps[j] - s[j]); if (m > 0) { t = s.slice(); t[i] -= m; t[j] += m; o.push(t); } } return o; }, function (s) { return s.indexOf(5) >= 0; }, 40);
      }
    },
    {
      id: 'S55', cat: 'scale', diff: 3, title: '5まいの 中の 重い 2まい',
      q: '見た目が 同じ 5まいの コインの うち、3まいは 本物、2まいは 少し 重い ニセモノです（ニセモノ どうしは 同じ重さ）。\n\n天びんを 使って、どの 2まいが ニセモノかを かならず 当てるには、最少で 何回 はかれば よい？',
      type: 'number', answer: 3, unit: '回',
      hints: ['ニセモノの 2まいの えらび方は 10通り。', '天びん 2回の 結果は 3×3＝9通り。'],
      ex: 'ニセモノの 組は 10通り。天びん 2回の 結果は 多くても 9通り なので、2回では 分けきれません。3回 あれば 当てられます（4まいの ときは 6通りで、2回で 足りました）。',
      check: function () { var hy = []; for (var i = 0; i < 5; i++) for (var j = i + 1; j < 5; j++) { var v = [0, 0, 0, 0, 0]; v[i] = 1; v[j] = 1; hy.push(v); } return weighGen(5, hy, 5); }
    },
    /* ---------- 移動・手数 ---------- */
    {
      id: 'M40', cat: 'move', diff: 1, title: '6つの あかり',
      q: 'よこ 3つ・たて 2つ に ならんだ 6つの あかりが、いま 全部 ついています。\n\nあかりを 1つ 押すと、「その あかり」と「上下左右に となりあう あかり」の ついている／消えている が 入れかわります。\n\n6つ 全部を 消すには、最少で 何回 押せば よい？',
      type: 'number', answer: 2, unit: '回',
      hints: ['1回 押すと、多くて 4つ 切りかわる（まん中の 列なら 4つ）。', '左上と 右下を 押すと？'],
      ex: '左上を 押すと「左上・上のまん中・左下」、右下を 押すと「右下・下のまん中・右上」が 消えます。ちょうど 6つ 全部。1回では 多くて 4つしか 消せないので、2回が 最少。',
      check: function (H) { return lights(H, 3, 2); }
    },
    {
      id: 'M42', cat: 'move', diff: 2, title: '27 を 1 に する',
      q: '画面に「27」と 出ています。ボタンは 3つ：「＋1」「−1」「÷2（画面が 偶数の ときだけ 押せる）」。\n\n画面を「1」に するには、最少で 何回 ボタンを 押す？',
      type: 'number', answer: 7, unit: '回',
      hints: ['27 は 奇数。＋1 して 28 に するか、−1 して 26 に するか。', '28 → 14 → 7 → 8 → 4 → 2 → 1。'],
      ex: '27 →(＋1) 28 →(÷2) 14 →(÷2) 7 →(＋1) 8 → 4 → 2 → 1 で 7回。−1 から 始める 26 → 13 → 12 → 6 → 3 → 2 → 1 でも 7回。6回 以下では できません。',
      check: function (H) { return H.bfs(27, function (s) { return (s % 2 === 0 ? [s / 2] : []).concat([s + 1, s - 1]).filter(function (x) { return x > 0 && x < 200; }); }, function (s) { return s === 1; }, 40); }
    },
    {
      id: 'M45', cat: 'move', diff: 2, title: '6ますの スライドパズル',
      q: 'よこ 3ます・たて 2ます の わくに、1〜5 の 数字の コマと、空きます（□）が 1つ あります。空きますの となりの コマを、空きますへ すべらせて 動かせます。\n\nいまの ならび：\n上の段　4　1　2\n下の段　□　5　3\n\nこれを\n上の段　1　2　3\n下の段　4　5　□\nに するには、最少で 何回 コマを 動かす？',
      type: 'number', answer: 4, unit: '回',
      hints: ['5 は はじめから 正しい 場所に いる。動かさずに すむ？', '4 を 下へ、1 を 左へ、2 を 左へ、3 を 上へ。'],
      ex: '4 を 下へ（空きは 左上）→ 1 を 左へ → 2 を 左へ → 3 を 上へ。4回。動かす 必要が ある コマは 4・1・2・3 の 4つ なので、これより 少なくは できません。',
      check: function (H) {
        var nb = [[1, 3], [0, 2, 4], [1, 5], [0, 4], [1, 3, 5], [2, 4]];
        return H.bfs('412_53', function (s) { var i = s.indexOf('_'); return nb[i].map(function (j) { var a = s.split(''); a[i] = a[j]; a[j] = '_'; return a.join(''); }); }, function (s) { return s === '12345_'; }, 30);
      }
    },
    {
      id: 'M46', cat: 'move', diff: 2, title: '3色に 変わる ランプ',
      q: '3つの ランプ ①②③ は、押されるたびに 赤 → 青 → 黄 → 赤 … と 色が 変わります。いまは 3つとも 赤。ボタンは 3つ。\n\nA：①と ② が 1つ 進む\nB：②と ③ が 1つ 進む\nC：① だけが 1つ 進む\n\n3つとも 黄色に するには、最少で 何回 ボタンを 押す？',
      type: 'number', answer: 4, unit: '回',
      hints: ['③ を 動かせるのは B だけ。③ を 黄色に するには B を 2回。', 'B を 2回 押すと ② も 黄色に なる。あとは ① だけ。'],
      ex: '③ を 黄色に できるのは B だけで、2回 押します。このとき ② も 2つ 進んで 黄色。残った ① は C を 2回。合わせて 4回（A は 使わない）。',
      check: function (H) { var ops = [[1, 1, 0], [0, 1, 1], [1, 0, 0]]; return H.bfs('000', function (s) { return ops.map(function (o) { return s.split('').map(function (d, i) { return (+d + o[i]) % 3; }).join(''); }); }, function (s) { return s === '222'; }, 20); }
    },
    {
      id: 'M41', cat: 'move', diff: 3, title: '16の あかり',
      q: '4×4 の ますに あかりが 16こ あり、いまは 全部 ついています。\n\nあかりを 1つ 押すと、「その あかり」と「上下左右に となりあう あかり」の ついている／消えている が 入れかわります。\n\n16こ 全部を 消すには、最少で 何回 押せば よい？',
      type: 'number', answer: 4, unit: '回',
      hints: ['1回で 切りかわるのは 多くて 5つ。16こ 消すには 4回 以上 いる。', '4回で ちょうど 16こ → 重なりも はみ出しも なし。かどの ますを 消せるのは？'],
      ex: '1回で 多くて 5つ なので 4回 以上。上から 1段目の 左から 2番目、2段目の 右はし、3段目の 左はし、4段目の 左から 3番目 を 押すと、4＋4＋4＋4＝16こが 重ならずに ちょうど 全部 消えます（風車の 形）。',
      check: function (H) { return lights(H, 4, 4); }
    },
    {
      id: 'M43', cat: 'move', diff: 3, title: 'いちばん 小さい 円ばん',
      q: '大きさの ちがう 4まいの 円ばんが、3本の くいの 1本に 大きい順に 積んで あります。1回に 1まいずつ、上の 円ばんを 別の くいへ 動かせます（小さい 円ばんの 上に 大きい 円ばんは 置けない）。\n\n4まい 全部を 別の くいへ 移す、いちばん 手数の 少ない やり方（15回）の 中で、「いちばん 小さい 円ばん」は 何回 動く？',
      type: 'number', answer: 8, unit: '回',
      hints: ['いちばん 大きい 円ばんは 1回だけ 動く。2番目に 大きいのは 2回。', '1・2・4・… と 倍に なっていく。合計は 15。'],
      ex: 'いちばん 大きい 円ばんは 1回、次は 2回、その次は 4回、いちばん 小さいのは 8回（1＋2＋4＋8＝15）。いちばん 小さい 円ばんは、1回おきに（1・3・5・…回目に）かならず 動いています。',
      check: function (H) {
        var n = 4, min = H.bfs('0000', function (s) { var a = s.split('').map(Number), top = [-1, -1, -1], o = [], d; for (d = n - 1; d >= 0; d--) top[a[d]] = d; for (var p = 0; p < 3; p++) { if (top[p] < 0) continue; for (var q = 0; q < 3; q++) { if (p === q) continue; if (top[q] < 0 || top[q] > top[p]) { var b = a.slice(); b[top[p]] = q; o.push(b.join('')); } } } return o; }, function (s) { return s === '2222'; }, 40);
        var small = 0, tot = 0; (function mv(k, a, b, x) { if (!k) return; mv(k - 1, a, x, b); tot++; if (k === 1) small++; mv(k - 1, x, b, a); })(n, 0, 2, 1);
        if (tot !== min) throw new Error('最少手順と 合わない'); return small;
      }
    },
    {
      id: 'M44', cat: 'move', diff: 3, title: '重さ 80kg までの ボート',
      q: '父（80kg）・姉（50kg）・弟（30kg）と、荷物（20kg）が 川を わたります。ボートに のせられるのは 合わせて 80kg まで。荷物は 自分では こげないので、ボートには かならず だれか 1人は 乗ります。\n\n3人と 荷物が 全部 向こう岸へ わたるには、ボートは 最少で 何回 川を わたる？（行きも 帰りも 1回と 数える）',
      type: 'number', answer: 7, unit: '回',
      hints: ['父は 1人でしか 乗れない。父が わたった あと、だれかが ボートを もどさないと いけない。', '先に 姉と 弟が わたり、1人が もどって、父が わたる。'],
      ex: '①姉と 弟が わたる ②弟が もどる ③父が わたる ④姉が もどる ⑤姉と 弟が わたる ⑥弟が もどる ⑦弟と 荷物が わたる。7回。父は 1人でしか 乗れないので、父の あとで ボートを もどす 人が 先に 向こう岸に いないと いけません。',
      check: function (H) {
        var W = [80, 50, 30, 20], rower = [1, 1, 1, 0], full = 15;
        return H.bfs([full, 1], function (s) { var o = [], here = s[1] ? s[0] : full ^ s[0]; for (var sub = 1; sub <= full; sub++) { if ((sub & here) !== sub) continue; var w = 0, r = 0; for (var i = 0; i < 4; i++) if (sub >> i & 1) { w += W[i]; r += rower[i]; } if (w > 80 || !r) continue; o.push([s[1] ? s[0] ^ sub : s[0] | sub, 1 - s[1]]); } return o; }, function (s) { return s[0] === 0; }, 40);
      }
    }
  ], SINCE);
})(typeof window !== 'undefined' ? window : globalThis);
