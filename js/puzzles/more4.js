/* 追加の 手作り問題（第4弾・その2）：数理。形は NOTES.md を 見てください。「今日の1問」には 2026-12-24 から 入る。 */
(function (root) {
  'use strict';
  var SINCE = '2026-12-24';
  var DAYS = ['日曜日', '月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日'];
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  root.HIRAMEKI.add([
    {
      id: 'A60', cat: 'math', diff: 1, title: '1000日後の 曜日',
      q: '今日は 水曜日です。\n\n今日から 数えて 1000日後は 何曜日？',
      type: 'choice', choices: DAYS, answer: 2,
      hints: ['7日後は 同じ曜日。700日後も 同じ曜日。', '1000 を 7 で わった あまりは？'],
      ex: '1000÷7＝142 あまり 6。994日後は 同じ 水曜日なので、そこから 6日 進んで 火曜日（1日 もどる と 考えても 同じ）。',
      check: function () { var d = 3; for (var i = 0; i < 1000; i++) d = (d + 1) % 7; return DAYS[d]; }
    },
    {
      id: 'A70', cat: 'math', diff: 1, title: '元日と 大みそか',
      q: '2026年の 1月1日は 木曜日でした。2026年は うるう年では ありません（365日）。\n\n2026年の 12月31日は 何曜日？',
      type: 'choice', choices: DAYS, answer: 4,
      hints: ['365日 ＝ 52週間 と 何日？', '1月1日の 364日後は 12月31日。'],
      ex: '12月31日は 1月1日の 364日後。364＝7×52 なので 曜日は 同じ 木曜日。うるう年で ない年は、元日と 大みそかが かならず 同じ曜日に なります。',
      check: function () { return DAYS[new Date(Date.UTC(2026, 11, 31)).getUTCDay()]; }
    },
    {
      id: 'A71', cat: 'math', diff: 1, title: '3倍から 2倍へ',
      q: 'いま、母の年は むすめの年の ちょうど 3倍です。\n12年後には、母の年は むすめの年の ちょうど 2倍に なります。\n\nむすめは いま 何さい？',
      type: 'number', answer: 12, unit: 'さい',
      hints: ['2人の 年の差は、何年たっても 変わらない。', 'いま：差は むすめの 2倍。12年後：差は むすめと 同じ。'],
      ex: '年の差は いまの むすめの 2人ぶん。12年後は「差＝むすめの年」なので、むすめは いまの 2倍の年に なっています。12年で 2倍 → いま 12さい（母 36さい。12年後は 24さいと 48さい）。',
      check: function (H) { return H.unique(H.range(1, 60), [function (d) { return 3 * d + 12 === 2 * (d + 12); }], function (d) { return d; }); }
    },
    {
      id: 'A74', cat: 'math', diff: 1, title: '3でも 5でも わりきれない',
      q: '1 から 100 までの 整数のうち、「3 でも 5 でも わりきれない数」は いくつ ある？',
      type: 'number', answer: 53, unit: 'こ',
      hints: ['3 の倍数は 33こ、5 の倍数は 20こ。足して 引けば よい？', '15 の倍数は、3 の倍数にも 5 の倍数にも 入っている。'],
      ex: '3 の倍数 33こ＋5 の倍数 20こ−両方に 入る 15 の倍数 6こ＝47こ が「どちらかで わりきれる数」。100−47＝53こ。15 の倍数を 2回 引いてしまうと 47 に なります。',
      check: function (H) { return H.range(1, 100).filter(function (n) { return n % 3 && n % 5; }).length; }
    },
    {
      id: 'A79', cat: 'math', diff: 1, title: '6回目の テスト',
      q: '5回の テストの 平均点は 80点でした。\n\n6回目を 受けて、6回の 平均点を 82点に したい。6回目は 何点 取れば よい？',
      type: 'number', answer: 92, unit: '点',
      hints: ['平均 × 回数 ＝ 合計点。', '「82点 取れば よい」のでは ない。前の 5回ぶんも 2点ずつ 引き上げる。'],
      ex: '5回の 合計は 400点、6回で 平均 82点に するには 合計 492点。差の 92点が 必要です。82点に、前の 5回を 2点ずつ 上げる ぶん（10点）を 足す、と考えても 同じ。',
      check: function (H) { return H.unique(H.range(0, 100), [function (x) { return (80 * 5 + x) === 82 * 6; }], function (x) { return x; }); }
    },
    {
      id: 'A80', cat: 'math', diff: 1, title: '28試合の リーグ戦',
      q: 'どのチームも ほかの 全チームと 1回ずつ 試合を する リーグ戦で、試合は 全部で 28試合 ありました。\n\nチームは いくつ？',
      type: 'number', answer: 8, unit: 'チーム',
      hints: ['4チームなら 3＋2＋1＝6試合。', '7＋6＋5＋4＋3＋2＋1 は？'],
      ex: 'n チームの 総当たりは (n−1)＋(n−2)＋…＋1 試合。7＋6＋5＋4＋3＋2＋1＝28 なので 8チームです。',
      check: function (H) { return H.unique(H.range(2, 40), [function (n) { var c = 0; for (var a = 0; a < n; a++) for (var b = a + 1; b < n; b++) c++; return c === 28; }], function (n) { return n; }); }
    },
    {
      id: 'A81', cat: 'math', diff: 1, title: '9 の倍数に する',
      q: '5けたの数「12□45」は 9 の倍数です。\n\n□ に 入る 数字は？',
      type: 'number', answer: 6, unit: '',
      hints: ['9 の倍数は、全部の けたの 数字を 足すと 9 の倍数に なる。'],
      ex: '1＋2＋4＋5＝12。□ を 足して 9 の倍数（18）に するには □＝6。12645＝9×1405 です。',
      check: function (H) { return H.unique(H.range(0, 9), [function (d) { return (12045 + d * 100) % 9 === 0; }], function (d) { return d; }); }
    },
    {
      id: 'A82', cat: 'math', diff: 1, title: '3つ つづきの数',
      q: 'つづいた 3つの 整数（たとえば 4・5・6）を かけ合わせたら 990 に なりました。\n\nまん中の数は いくつ？',
      type: 'number', answer: 10, unit: '',
      hints: ['同じ数を 3回 かけて 990 に 近いのは？（10×10×10＝1000）'],
      ex: '10×10×10＝1000 に 近いので、10 の まわりを ためすと 9×10×11＝990。まん中は 10 です。',
      check: function (H) { return H.unique(H.range(2, 100), [function (n) { return (n - 1) * n * (n + 1) === 990; }], function (n) { return n; }); }
    },
    {
      id: 'A83', cat: 'math', diff: 1, title: '次の「さかさ年」',
      q: '「2002」は、前から 読んでも 後ろから 読んでも 同じ数です。\n\n2026年より 後で、次に こうなる 西暦は 何年？',
      type: 'number', answer: 2112, unit: '年',
      hints: ['20□□ の形だと、後ろ 2けたは「02」に 決まってしまう。', '次は 21□□。'],
      ex: '20で 始まると 2002 しか ありません（もう すぎた）。21で 始まるなら 後ろは 12 で、2112年。2002年の 次まで 110年 あきます。',
      check: function () { for (var y = 2027; y < 9999; y++) { var s = String(y); if (s === s.split('').reverse().join('')) return y; } }
    },
    {
      id: 'A84', cat: 'math', diff: 1, title: 'となりで 写りたい',
      q: 'A・B・C・D・E の 5人が 横1列に ならんで 写真を とります。A と B は かならず となりどうしに なりたい。\n\nならび方は 何通り？',
      type: 'number', answer: 48, unit: '通り',
      hints: ['A と B を ひもで しばって「1人」と 考えると、4人の ならび方。', 'しばった 中での 左右（AB か BA）も ある。'],
      ex: 'A と B を 1かたまりと 見ると、4つの ならび方は 4×3×2×1＝24通り。かたまりの 中が AB か BA の 2通り なので、24×2＝48通り。',
      check: function (H) { return H.perms(['A', 'B', 'C', 'D', 'E']).filter(function (p) { return Math.abs(p.indexOf('A') - p.indexOf('B')) === 1; }).length; }
    },
    {
      id: 'A86', cat: 'math', diff: 1, title: '碁石の わく',
      q: '碁石を ならべて、中が からっぽの 正方形の「わく」を 作りました（わくの 太さは 石 1つぶん）。使った 石は 全部で 40こ。\n\nわくの 1辺には、石が 何こ ならんでいる？',
      type: 'number', answer: 11, unit: 'こ',
      hints: ['「40÷4＝10こ」だと、かどの 石を どう 数えた ことに なる？', 'かどの 石は 2つの辺に 入っている。'],
      ex: '1辺に n こ ならべると、かどの 4こを 2回 数えるので 全部で 4n−4 こ。4n−4＝40 → n＝11。10こ ずつだと 36こ しか 使いません。',
      check: function (H) { return H.unique(H.range(2, 50), [function (n) { var c = 0; for (var x = 0; x < n; x++) for (var y = 0; y < n; y++) if (x === 0 || y === 0 || x === n - 1 || y === n - 1) c++; return c === 40; }], function (n) { return n; }); }
    },
    {
      id: 'A87', cat: 'math', diff: 1, title: '1日に 鳴る かね',
      q: '柱時計が、1時に 1回、2時に 2回、…、12時に 12回、かねを 鳴らします（午前も 午後も 同じ。30分などには 鳴らない）。\n\n1日（24時間）に、かねは 全部で 何回 鳴る？',
      type: 'number', answer: 156, unit: '回',
      hints: ['1＋2＋…＋12 は いくつ？', '午前と 午後で 2回ぶん。'],
      ex: '1＋2＋…＋12＝78回。これが 午前と 午後の 2回 あるので 156回。',
      check: function () { var c = 0; for (var h = 0; h < 24; h++) c += (h % 12) || 12; return c; }
    },
    {
      id: 'A88', cat: 'math', diff: 1, title: '開いた ページ',
      q: '本を ぱっと 開いたら、左右に ならんだ 2つの ページ番号を かけた数が 1332 でした。\n\n小さい方の ページ番号は いくつ？',
      type: 'number', answer: 36, unit: 'ページ',
      hints: ['左右の ページ番号は つづいた 2つの数。', '同じ数を 2回 かけて 1332 に 近いのは？（36×36＝1296）'],
      ex: 'つづいた 2つの数の 積が 1332。36×36＝1296 に 近いので 36×37 を ためすと ぴったり 1332。小さい方は 36。（開いた 本の 左右は「偶数と、その 次の 奇数」の 組に なります）',
      check: function (H) { return H.unique(H.range(1, 999), [function (n) { return n * (n + 1) === 1332; }, function (n) { return n % 2 === 0; }], function (n) { return n; }); }
    },
    {
      id: 'A91', cat: 'math', diff: 1, title: '3つの 灯台',
      q: '3つの 灯台が あり、それぞれ 6秒・10秒・15秒 ごとに 1回 光ります。\n\nいま 3つが 同時に 光りました。次に 3つが 同時に 光るのは 何秒後？',
      type: 'number', answer: 30, unit: '秒後',
      hints: ['6 でも 10 でも 15 でも わりきれる、いちばん 小さい数。', '6×10×15 までは 待たなくて よい。'],
      ex: '6・10・15 の どれでも わりきれる いちばん 小さい数は 30。30秒後に そろいます（60秒後では おそすぎ、900秒後は もっと おそい）。',
      check: function () { for (var t = 1; t < 10000; t++) if (t % 6 === 0 && t % 10 === 0 && t % 15 === 0) return t; }
    },
    {
      id: 'A61', cat: 'math', diff: 2, title: '金曜日だけ 5回',
      q: 'ある月の カレンダーを 見ると、金曜日は 5回 あるのに、木曜日と 土曜日は 4回ずつ しか ありませんでした。\n\nこの月は 何日まで ある？',
      type: 'number', answer: 29, unit: '日',
      hints: ['28日＝ちょうど 4週間。どの曜日も 4回。', '5回 ある曜日が 1つだけ → 4週間より 何日 多い？'],
      ex: '28日なら どの曜日も 4回ずつ。5回の 曜日が 金曜日 1つだけ なので、月は 28日より 1日だけ 長い 29日（1日と 29日が 金曜日）。つまり うるう年の 2月です。30日 あると、木曜か 土曜も 5回に なります。',
      check: function () {
        var ok = {};
        for (var len = 28; len <= 31; len++) for (var st = 0; st < 7; st++) { var c = [0, 0, 0, 0, 0, 0, 0]; for (var d = 0; d < len; d++) c[(st + d) % 7]++; if (c[5] === 5 && c[4] === 4 && c[6] === 4) ok[len] = 1; }
        var k = Object.keys(ok); if (k.length !== 1) throw new Error('決まらない'); return +k[0];
      }
    },
    {
      id: 'A62', cat: 'math', diff: 2, title: '針が 重なる 回数',
      q: '時計の 長い針と 短い針は、午前 0時 ちょうどに ぴったり 重なっています。\n\nこの 午前 0時を 1回目と 数えると、その日の 午後 11時59分までに、2本の針は 全部で 何回 重なる？',
      type: 'number', answer: 22, unit: '回',
      hints: ['1時間に 1回ずつで 24回…では ない。11時台を 考えてみよう。', '11時台に 重なろうと すると、ちょうど 12時に なってしまう。'],
      ex: '長い針は 12時間で 12周、短い針は 1周。長い針が 追いつくのは 12−1＝11回（約 65分 27秒ごと）。11時台には 重ならず、次は 12時ちょうど。12時間で 11回なので、1日で 22回です。',
      check: function () { var c = 0; for (var u = 0; u < 1440 * 11; u++) if (u % 720 === 0) c++; /* u＝1/11分。重なる ＝ 5.5°×(u/11) が 360° の倍数 */ return c; }
    },
    {
      id: 'A69', cat: 'math', diff: 2, title: '3時すぎに 重なる',
      q: '3時 ちょうどには、長い針は 12、短い針は 3 を 指しています。\n\nこのあと、長い針が 短い針に 追いついて ぴったり 重なるのは 3時 何分？（1分に 足りない ぶんは 切りすてて 答える）',
      type: 'number', answer: 16, unit: '分',
      hints: ['「15分」では ない。15分の 間に 短い針も 少し 進む。', '長い針は 1分に 6°、短い針は 1分に 0.5°。はじめの 差は 90°。'],
      ex: '差 90° を、1分に 6−0.5＝5.5° ずつ ちぢめるので、90÷5.5＝16.36…分。3時 16分すぎ です。',
      check: function () { for (var u = 180 * 11; u < 240 * 11; u++) if (u % 720 === 0) return Math.floor(u / 11) - 180; }
    },
    {
      id: 'A64', cat: 'math', diff: 2, title: 'となりあう 番号',
      q: '1 から 20 までの 番号を 書いた カードが 1枚ずつ あります。\n\nうらのまま 何枚か 取って、その中に「番号が つづいた 2枚」（たとえば 7 と 8）が かならず 入っているように したい。最少で 何枚 取れば よい？',
      type: 'number', answer: 11, unit: '枚',
      hints: ['つづいた番号が 1組も ない 取り方で、いちばん 多く 取れるのは 何枚？', '(1,2)(3,4)…(19,20) の 10組に 分けて 考える。'],
      ex: '奇数ばかり 10枚（1,3,5,…,19）なら つづいた番号は ありません。でも (1,2)(3,4)…(19,20) の 10組に 分けると、11枚 取れば どこかの 組から 2枚 とも 取ることに なります。答えは 11枚。',
      check: function () {
        var best = 0; for (var m = 0; m < (1 << 20); m++) { if (m & (m >> 1)) continue; var c = 0, x = m; while (x) { c += x & 1; x >>= 1; } if (c > best) best = c; }
        return best + 1;
      }
    },
    {
      id: 'A65', cat: 'math', diff: 2, title: 'サイコロの 目の差',
      q: 'サイコロを 2こ ふって、出た目の「差」（大きい方 − 小さい方。同じ目なら 0）を 見ます。\n\nいちばん 出やすい 差は いくつ？',
      type: 'number', answer: 1, unit: '',
      hints: ['差が 0 に なるのは ぞろ目の 6通り。', '差が 1 に なる 組は (1,2)(2,3)…。どちらの サイコロが 大きいかで 2倍。'],
      ex: '36通りのうち、差 0 は 6通り、差 1 は 10通り、差 2 は 8通り、差 3 は 6通り、差 4 は 4通り、差 5 は 2通り。いちばん 多いのは 差 1 です（「同じ目」では ない）。',
      check: function () { var c = [0, 0, 0, 0, 0, 0]; for (var a = 1; a <= 6; a++) for (var b = 1; b <= 6; b++) c[Math.abs(a - b)]++; var m = Math.max.apply(null, c); if (c.filter(function (x) { return x === m; }).length !== 1) throw new Error('同率'); return c.indexOf(m); }
    },
    {
      id: 'A66', cat: 'math', diff: 2, title: '工事中の 交差点', fig: { grid: [4, 3] },
      q: '図のような 道（よこ 4区画・たて 3区画）を、左下の かどから 右上の かどまで、遠回りせずに（右か 上にだけ 進んで）行きます。\n\nただし、左下の かどから「右へ 2つ・上へ 1つ」進んだ 交差点は 工事中で 通れません。\n\n行き方は 何通り？',
      type: 'number', answer: 17, unit: '通り',
      hints: ['工事が なければ 35通り。', '「工事中の 交差点を 通る 行き方」を 数えて 引く。そこまで 3通り、そこから 6通り。'],
      ex: '工事が なければ 35通り。工事中の 交差点を 通るのは「そこまで 3通り」×「そこから ゴールまで 6通り」＝18通り。35−18＝17通り。',
      check: function () { var f = {}; function go(x, y) { if (x === 2 && y === 1) return 0; if (x === 4 && y === 3) return 1; if (x > 4 || y > 3) return 0; var k = x + ',' + y; if (k in f) return f[k]; return (f[k] = go(x + 1, y) + go(x, y + 1)); } return go(0, 0); }
    },
    {
      id: 'A67', cat: 'math', diff: 2, title: '黒板の 7つの数',
      q: '黒板に 1・2・3・4・5・6・7 と 書いて あります。\n\n好きな 2つを 消して、かわりに その「差」を 書く、という 操作を くり返します（6回で 数は 1つに なる）。\n\n最後に 残る 1つの数は？',
      type: 'choice', choices: ['かならず 偶数', 'かならず 奇数', 'やり方で 偶数にも 奇数にも なる'], keys: ['even', 'odd', 'both'], answer: 0,
      hints: ['黒板の 数 全部の「合計」が 偶数か 奇数かに 注目。', 'a と b を 消して a−b を 書くと、合計は 2b へる。偶数・奇数は 変わらない。'],
      ex: '2つを 消して 差を 書くと、合計は「小さい方の 2倍」だけ へるので、合計が 偶数か 奇数かは ずっと 変わりません。はじめの 合計は 28（偶数）。だから 最後の 1つも かならず 偶数です。',
      check: function () {
        var memo = {};
        function ends(a) {
          if (a.length === 1) return a[0] % 2 ? 2 : 1; // ビット：1＝偶数で終わる、2＝奇数で終わる
          var k = a.join(','); if (k in memo) return memo[k];
          var r = 0;
          for (var i = 0; i < a.length; i++) for (var j = i + 1; j < a.length; j++) { var b = a.filter(function (_, t) { return t !== i && t !== j; }); b.push(Math.abs(a[i] - a[j])); b.sort(function (x, y) { return x - y; }); r |= ends(b); }
          return (memo[k] = r);
        }
        return ['', 'even', 'odd', 'both'][ends([1, 2, 3, 4, 5, 6, 7])];
      }
    },
    {
      id: 'A72', cat: 'math', diff: 2, title: '数字の 積の 2倍',
      q: 'ある 2けたの数は、「十の位の 数字 × 一の位の 数字」の ちょうど 2倍に なっています。\n\nこの数は いくつ？',
      type: 'number', answer: 36, unit: '',
      hints: ['一の位が 0 だと 積は 0。だめ。', '十の位を 1, 2, 3… と 決めて、合う 一の位が あるか ためす。'],
      ex: '十の位が 3 のとき、30＋一の位＝6×一の位 → 一の位＝6。36＝2×(3×6)。ほかの 十の位では 合う 数字が ありません。',
      check: function (H) { return H.unique(H.range(10, 99), [function (n) { return n === 2 * Math.floor(n / 10) * (n % 10); }], function (n) { return n; }); }
    },
    {
      id: 'A73', cat: 'math', diff: 2, title: '7 を 2026回 かける',
      q: '7 を 2026回 かけ合わせた数（7×7×…×7）の、一の位の 数字は？',
      type: 'number', answer: 9, unit: '',
      hints: ['一の位だけ 追いかける：7 → 9 → 3 → 1 → 7 → …', '4回ごとに くり返す。2026 を 4 で わった あまりは？'],
      ex: '一の位は 7・9・3・1 の くり返し（4回で ひとめぐり）。2026÷4＝506 あまり 2 なので、2番目の 9。',
      check: function () { var d = 1; for (var i = 0; i < 2026; i++) d = d * 7 % 10; return d; }
    },
    {
      id: 'A76', cat: 'math', diff: 2, title: '魔方陣の まん中',
      q: '3×3 の ますに 1〜9 の数を 1回ずつ 入れて、たて・よこ・ななめの どの 3つを 足しても 同じ合計に なるように します（魔方陣）。\n\nまん中の ますに 入る数は？',
      type: 'number', answer: 5, unit: '',
      hints: ['1〜9 の 合計は 45。1列の 合計は 15。', 'まん中を 通る 4本（たて・よこ・ななめ 2本）を 全部 足すと？'],
      ex: '1列の 合計は 45÷3＝15。まん中を 通る 4本の 合計は 60 で、これは「全部の ます 45」＋「まん中を あと 3回」。まん中×3＝15 → まん中は 5。作り方は 8通り ありますが、まん中は いつも 5 です。',
      check: function (H) {
        return H.unique(H.perms([1, 2, 3, 4, 5, 6, 7, 8, 9]), [function (g) { var s = g[0] + g[1] + g[2]; return g[3] + g[4] + g[5] === s && g[6] + g[7] + g[8] === s && g[0] + g[3] + g[6] === s && g[1] + g[4] + g[7] === s && g[2] + g[5] + g[8] === s && g[0] + g[4] + g[8] === s && g[2] + g[4] + g[6] === s; }], function (g) { return g[4]; });
      }
    },
    {
      id: 'A78', cat: 'math', diff: 2, title: '4円切手と 9円切手',
      q: '4円切手と 9円切手だけが たくさん あります（おつりは なし）。\n\nこの 2種類を 組み合わせて「ぴったり 作れない 金額」のうち、いちばん 大きいのは 何円？',
      type: 'number', answer: 23, unit: '円',
      hints: ['4円ぶん つづけて 作れたら、その先は 4円切手を 足して 全部 作れる。', '24・25・26・27 は 作れる？'],
      ex: '24＝4×6、25＝4×4＋9、26＝4×2＋9×2、27＝9×3。4つ つづけて 作れるので、28 から先も 4円切手を 足せば 全部 作れます。23 は、9円を 0・1・2枚 使った 残り（23・14・5）が どれも 4 で わりきれず、作れません。',
      check: function () { var ok = [true]; for (var n = 1; n <= 200; n++) ok[n] = (n >= 4 && ok[n - 4]) || (n >= 9 && ok[n - 9]) || false; var last = -1; for (n = 1; n <= 200; n++) if (!ok[n]) last = n; return last; }
    },
    {
      id: 'A85', cat: 'math', diff: 2, title: '足して 5 の ダイヤル',
      q: '3けたの ダイヤル錠（000 から 999 まで）が あります。3つの 数字を 足すと 5 に なる 番号だ、という ことだけ 覚えています。\n\nそういう 番号は 全部で 何通り？',
      type: 'number', answer: 21, unit: '通り',
      hints: ['005・014・023 … 0 から 始まる 番号も ある。', '百の位が 0 なら 残りは 6通り、1 なら 5通り …'],
      ex: '百の位が 0 のとき 6通り（05,14,23,32,41,50）、1 のとき 5通り、…、5 のとき 1通り。6＋5＋4＋3＋2＋1＝21通り。',
      check: function () { var c = 0; for (var n = 0; n < 1000; n++) if (Math.floor(n / 100) + Math.floor(n / 10) % 10 + n % 10 === 5) c++; return c; }
    },
    {
      id: 'A90', cat: 'math', diff: 2, title: '3 で 手を たたく',
      q: '1 から 50 まで 順に 数えながら、「3 の倍数」と「3 の つく数（13 や 31 など）」の ときだけ 手を たたきます。\n\n手を たたくのは 全部で 何回？',
      type: 'number', answer: 25, unit: '回',
      hints: ['3 の倍数は 16こ。3 の つく数は 3・13・23・30〜39・43 の 14こ。', '両方に 入っている数（3・30・33・36・39）を 2回 数えない。'],
      ex: '3 の倍数 16こ＋3 の つく数 14こ−両方に 入る 5こ（3・30・33・36・39）＝25回。ちょうど 半分です。',
      check: function (H) { return H.range(1, 50).filter(function (n) { return n % 3 === 0 || String(n).indexOf('3') >= 0; }).length; }
    },
    {
      id: 'A63', cat: 'math', diff: 3, title: '自分を 説明する数',
      q: 'ある 5けたの数は、左から 順に「この数の中の 0 の個数」「1 の個数」「2 の個数」「3 の個数」「4 の個数」を 表しています。\n\n（たとえば いちばん左の 数字が 2 なら、この数には 0 が 2つ ある）\n\nこの数は いくつ？',
      type: 'number', answer: 21200, unit: '',
      hints: ['5つの 数字を 全部 足すと、けたの数（5）に なる。', 'いちばん左（0 の個数）を 2 と して ためしてみよう。'],
      ex: '21200：0 が 2つ、1 が 1つ、2 が 2つ、3 と 4 は 0こ。ぴったり 合います。5つの数字の 合計が 5 に なることを 使うと、ほかの 候補は すぐ 消せます。',
      check: function (H) { return H.unique(H.range(10000, 99999), [function (n) { var s = String(n), c = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; for (var i = 0; i < 5; i++) c[+s[i]]++; for (i = 0; i < 5; i++) if (c[i] !== +s[i]) return false; return true; }], function (n) { return n; }); }
    },
    {
      id: 'A68', cat: 'math', diff: 3, title: 'かどを 切った 板と ドミノ',
      q: '6×6 の ます目の 板から、「左上の かど」と「右下の かど」の ますを 1つずつ 切り取りました（残り 34ます）。\n\nここに、ちょうど 2ますぶんの 大きさの ドミノを、重ねず・はみ出さずに 置いていきます。\n\nドミノは 最大で 何枚 置ける？',
      type: 'number', answer: 16, unit: '枚',
      hints: ['34÷2＝17枚…と 思ったら、板を 白黒の 市松もように ぬってみよう。', 'ドミノ 1枚は、かならず 白 1ます と 黒 1ます を おおう。切り取った 2つの かどは 同じ色。'],
      ex: '市松もように ぬると、切り取った 2つの かどは 同じ色。残りは 一方が 18ます、もう一方が 16ます。ドミノは 白黒 1ますずつ おおうので、16枚までしか 置けません（実際に 16枚 置けます）。',
      check: function () {
        // 2部グラフの 最大マッチング
        var cells = {}, x, y; for (y = 0; y < 6; y++) for (x = 0; x < 6; x++) if (!((x === 0 && y === 0) || (x === 5 && y === 5))) cells[x + ',' + y] = 1;
        var match = {}, D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        function tryK(u, seen) { var p = u.split(',').map(Number); for (var i = 0; i < 4; i++) { var v = (p[0] + D[i][0]) + ',' + (p[1] + D[i][1]); if (!cells[v] || seen[v]) continue; seen[v] = 1; if (!match[v] || tryK(match[v], seen)) { match[v] = u; return true; } } return false; }
        var c = 0; Object.keys(cells).forEach(function (u) { var p = u.split(',').map(Number); if ((p[0] + p[1]) % 2 === 0 && tryK(u, {})) c++; });
        return c;
      }
    },
    {
      id: 'A75', cat: 'math', diff: 3, title: '2種類の カプセル',
      q: 'カプセルの おもちゃは 2種類。どちらが 出るかは 毎回 半々です。\n\n2種類とも そろうまで 回しつづけると、回す回数は 平均で 何回に なる？',
      type: 'number', answer: 3, unit: '回',
      hints: ['1回目は かならず「まだ 持っていない」方が 出る。', '2回目からは「半々で 当たるまで 引く」。コインで 表が 出るまでの 平均は 2回。'],
      ex: '1回目で 1種類目が 手に入ります。そこからは、もう一方が 出る 確率が 毎回 2分の1。「2分の1 で 当たる くじ」は 平均 2回で 当たるので、1＋2＝3回。',
      check: function () { var e = 0; for (var n = 2; n < 200; n++) e += n * 2 * Math.pow(0.5, n); /* n回目で はじめて そろう 確率＝2×(1/2)^n */ if (Math.abs(e - Math.round(e)) > 1e-9) throw new Error('整数でない'); return Math.round(e); }
    },
    {
      id: 'A77', cat: 'math', diff: 3, title: 'つづいた数の 和で 書けない数',
      q: '9＝4＋5、10＝1＋2＋3＋4 のように、多くの 数は「つづいた 2つ以上の 正の整数の 和」で 書けます。\n\n1 から 40 までの 整数のうち、こう 書けない数は いくつ ある？',
      type: 'number', answer: 6, unit: 'こ',
      hints: ['3＝1＋2、5＝2＋3、6＝1＋2＋3、7＝3＋4。では 1・2・4・8 は？', '書けない数には、はっきりした 共通点が ある。'],
      ex: '書けないのは 1・2・4・8・16・32 の 6こ（2 を 何回か かけた数）。奇数の 約数（1 いがい）を 持つ 数は、その 約数を 使って つづいた数の 和に できますが、2 だけで できた数には それが ありません。',
      check: function (H) { return H.range(1, 40).filter(function (n) { for (var a = 1; a < n; a++) { var s = 0; for (var b = a; s < n; b++) s += b; if (s === n) return false; } return true; }).length; }
    },
    {
      id: 'A89', cat: 'math', diff: 3, title: '足していくと ゾロ目',
      q: '1＋2＋3＋…＋n と、1 から 順に n まで 足したら、合計が「3けたの ゾロ目」（111, 222, …, 999 の どれか）に なりました。\n\nn は いくつ？',
      type: 'number', answer: 36, unit: '',
      hints: ['1 から n までの 合計は n×(n＋1)÷2。', '3けたの ゾロ目は 111×□＝3×37×□。n か n＋1 が 37 の倍数に なる。'],
      ex: 'ゾロ目は 37 の倍数なので、n×(n＋1) も 37 の倍数。n＝36 のとき 36×37÷2＝666。ほかに 3けたの ゾロ目に なる n は ありません。',
      check: function (H) { return H.unique(H.range(1, 100), [function (n) { var s = n * (n + 1) / 2; return s >= 111 && s <= 999 && s % 111 === 0; }], function (n) { return n; }); }
    },
    {
      id: 'A92', cat: 'math', diff: 3, title: '箱の上を 歩く アリ',
      q: 'たて 3cm・よこ 5cm・高さ 6cm の、ふたを した 箱（直方体）が あります。\n\n1つの かどに いる アリが、箱の 表面を 歩いて、いちばん 遠い 反対がわの かどまで 行きます。\n\nいちばん 短い 道のりは 何cm？',
      type: 'number', answer: 10, unit: 'cm',
      hints: ['箱を 切り開いて、となりあう 2つの面を 平らに 広げると、道は まっすぐな 線に なる。', '広げ方は 3通り。たて 6・よこ 3＋5＝8 の 長方形の 対角線は？'],
      ex: 'となりあう 2つの面を 広げて 1枚の 長方形に すると、最短の道は その 対角線。広げ方は 3通りで、「6 × (3＋5)」の とき 対角線が いちばん 短く、6・8・10 の 直角三角形で 10cm。',
      check: function () {
        var d = [3, 5, 6], best = 1e9;
        for (var e = 0; e < 3; e++) { var c = d[e], a = d[(e + 1) % 3], b = d[(e + 2) % 3]; for (var i = 0; i <= c * 1000; i++) { var t = i / 1000, L = Math.sqrt(a * a + t * t) + Math.sqrt(b * b + (c - t) * (c - t)); if (L < best) best = L; } }
        return Math.round(best * 1e6) / 1e6;
      }
    },
    {
      id: 'A93', cat: 'math', diff: 3, title: 'ロバと 米',
      q: '倉庫に 米が 90kg あります。これを ロバで 30km 先の 村へ 運びます。\n\n・ロバが 1度に 運べるのは 30kg まで\n・ロバは 1km 歩く ごとに、運んでいる 米を 1kg 食べる（行きも もどりも）\n・とちゅうの 道ばたに 米を 置いて おいて よい\n\n村に とどけられる 米は、最大で 何kg？',
      type: 'number', answer: 16, unit: 'kg',
      hints: ['いきなり 30km 運ぶと、着いたとき 0kg。まず 近くへ 全部を 少しずつ 動かす。', '米が 60kg より 多い 間は 3往復ぶん（1km に 5kg）、30kg より 多い 間は 1km に 3kg へる。'],
      ex: '90kg を 1km 進めるには 3回 運ぶ（行き 3・もどり 2）ので 5kg へります。6km で 60kg に。ここからは 行き 2・もどり 1 で 1km に 3kg。10km 進むと 30kg（16km 地点）。残り 14km は 1回で 運べて 14kg へり、16kg が とどきます。',
      check: function () {
        // km ごとに「いま ある米 s を 1km 先へ 全部 動かす」。すてて 軽くするのも あり
        var memo = {};
        function best(km, s) {
          if (km === 30) return s; if (s <= 0) return 0;
          var k = km + ':' + s; if (k in memo) return memo[k];
          var r = 0;
          for (var keep = s; keep >= 1; keep--) { var trips = Math.ceil(keep / 30), left = keep - (2 * trips - 1); if (left > 0) r = Math.max(r, best(km + 1, left)); if (keep % 30 === 0 && keep < s) { /* 30 の倍数より 下へは へらしても 同じ形 */ } }
          return (memo[k] = r);
        }
        return best(0, 90);
      }
    }
  ], SINCE);
})(typeof window !== 'undefined' ? window : globalThis);
