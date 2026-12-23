/* 追加の 手作り問題（第12弾）：空間・図・ます目の パズル。形は NOTES.md を 見てください。「今日の1問」には 2026-12-24 から 入る。 */
(function (root) {
  'use strict';
  var SINCE = '2026-12-24';
  function seg(p, q) { return [p[0], p[1], q[0], q[1]]; }
  function mix(p, q, t) { return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; }
  var A = [100, 12], B = [14, 168], C = [186, 168];
  var FAN = [seg(A, B), seg(A, C), seg(B, C), seg(A, mix(B, C, 1 / 3)), seg(A, mix(B, C, 2 / 3))];
  var Q = [[14, 14], [166, 14], [166, 166], [14, 166]];
  var SQD = [seg(Q[0], Q[1]), seg(Q[1], Q[2]), seg(Q[2], Q[3]), seg(Q[3], Q[0]), seg(Q[0], Q[2]), seg(Q[1], Q[3])];
  var STAR = (function () { var p = [], L = []; for (var i = 0; i < 5; i++) { var a = -Math.PI / 2 + i * 2 * Math.PI / 5; p.push([100 + 86 * Math.cos(a), 96 + 86 * Math.sin(a)]); } for (i = 0; i < 5; i++) L.push(seg(p[i], p[(i + 2) % 5])); return L; })();
  /* 一筆書き：線分の 図を「点（はし・交点）と、その間の 線」に 分けて、線が 奇数本 集まる 点を 数える。
   * 0こ → どこから 始めても かける（circuit）／2こ → その 2点から（trail）／それ以外 → かけない（none） */
  function euler(L) {
    var pts = [], key = function (p) { return Math.round(p[0] * 100) + ',' + Math.round(p[1] * 100); }, id = {}, deg = {};
    function X(a, b) { var d = (a[0] - a[2]) * (b[1] - b[3]) - (a[1] - a[3]) * (b[0] - b[2]); if (Math.abs(d) < 1e-9) return null; var t = ((a[0] - b[0]) * (b[1] - b[3]) - (a[1] - b[1]) * (b[0] - b[2])) / d, u = ((a[0] - b[0]) * (a[1] - a[3]) - (a[1] - b[1]) * (a[0] - a[2])) / d; if (t < -1e-9 || t > 1 + 1e-9 || u < -1e-9 || u > 1 + 1e-9) return null; return [a[0] + t * (a[2] - a[0]), a[1] + t * (a[3] - a[1])]; }
    L.forEach(function (s, i) {
      var on = [[s[0], s[1]], [s[2], s[3]]]; L.forEach(function (t, j) { if (i !== j) { var p = X(s, t); if (p) on.push(p); } });
      var uniq = {}; on.forEach(function (p) { uniq[key(p)] = p; }); var list = Object.keys(uniq).map(function (k) { return uniq[k]; });
      list.sort(function (p, q) { return (p[0] - q[0]) || (p[1] - q[1]); });
      for (var k = 0; k + 1 < list.length; k++) { deg[key(list[k])] = (deg[key(list[k])] || 0) + 1; deg[key(list[k + 1])] = (deg[key(list[k + 1])] || 0) + 1; }
    });
    var odd = Object.keys(deg).filter(function (k) { return deg[k] % 2; }).length;
    return odd === 0 ? 'circuit' : odd === 2 ? 'trail' : 'none';
  }
  var EUL = ['できる（どの 点から 始めても よい）', 'できる（始める 点は 決まっている）', 'できない'], EULK = ['circuit', 'trail', 'none'];
  /* サイコロを ころがす：[上, 下, 奥, 手前, 右, 左] */
  function roll(d, dir) { var t = d[0], b = d[1], n = d[2], s = d[3], e = d[4], w = d[5]; return dir === '右' ? [w, e, n, s, t, b] : dir === '左' ? [e, w, n, s, b, t] : dir === '奥' ? [s, n, t, b, e, w] : [n, s, b, t, e, w]; }
  function rollAll(seq) { var d = [1, 6, 2, 5, 3, 4]; seq.forEach(function (x) { d = roll(d, x); }); return d[0]; }
  /* 展開図を 組み立てる：cells＝{名前: [行, 列]}。ある ますを 底に して 折り、向かいあう 面を 返す */
  function opposite(cells, name) {
    var pos = {}, names = Object.keys(cells); names.forEach(function (k) { pos[cells[k].join(',')] = k; });
    var norm = {}, st = [[names[0], [0, 0, -1], [1, 0, 0], [0, 1, 0]]]; // [名前, 面の 外向き, 図の 右向き, 図の 下向き]
    var cross = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }, neg = function (a) { return [-a[0], -a[1], -a[2]]; };
    while (st.length) {
      var cur = st.pop(), nm = cur[0], n = cur[1], r = cur[2], dn = cur[3]; if (norm[nm]) continue; norm[nm] = n;
      var rc = cells[nm];
      [[0, 1, r, neg(n), dn], [0, -1, neg(r), n, dn], [1, 0, dn, r, neg(n)], [-1, 0, neg(dn), r, n]].forEach(function (m) {
        var k = pos[(rc[0] + m[0]) + ',' + (rc[1] + m[1])]; if (!k || norm[k]) return;
        if (m[1] !== 0) st.push([k, m[1] > 0 ? r : neg(r), m[1] > 0 ? neg(n) : n, dn]); else st.push([k, m[0] > 0 ? dn : neg(dn), r, m[0] > 0 ? neg(n) : n]);
      });
    }
    var all = {}; names.forEach(function (k) { all[norm[k].join(',')] = k; }); if (Object.keys(all).length !== 6) throw new Error('立方体に ならない');
    return all[neg(norm[name]).join(',')];
  }
  function sudoku4() { var out = [], g = []; for (var z = 0; z < 16; z++) g.push(0); (function rec(i) { if (i === 16) { out.push(g.slice()); return; } var r = i >> 2, c = i & 3; for (var v = 1; v <= 4; v++) { var ok = true; for (var k = 0; k < i; k++) { var r2 = k >> 2, c2 = k & 3; if (g[k] === v && (r2 === r || c2 === c || ((r2 >> 1) === (r >> 1) && (c2 >> 1) === (c >> 1)))) ok = false; } if (ok) { g[i] = v; rec(i + 1); } } g[i] = 0; })(0); return out; }
  function rel(parent, me, x) { // 親の 表から、me から 見た x の よび方
    var up = function (p) { var a = [p]; while (parent[p]) { p = parent[p]; a.push(p); } return a; }, a = up(me), b = up(x);
    for (var i = 0; i < a.length; i++) { var j = b.indexOf(a[i]); if (j >= 0) return { '1,1': 'きょうだい', '2,2': 'いとこ', '2,1': 'おじ・おば', '1,2': 'おい・めい', '1,0': '親', '0,1': '子ども', '2,0': '祖父母' }[i + ',' + j] || '遠い 親せき'; }
    return '他人';
  }
  var CROSS = { A: [0, 1], B: [1, 0], C: [1, 1], D: [1, 2], E: [1, 3], F: [2, 1] };
  var STAIR = { A: [0, 0], B: [0, 1], C: [1, 1], D: [1, 2], E: [2, 2], F: [2, 3] };
  root.HIRAMEKI.add([
    /* ---------- サイコロ・展開図・方角（ひらめき） ---------- */
    {
      id: 'T190', cat: 'lateral', diff: 1, title: 'サイコロを 右へ ころがす',
      q: 'ふつうの サイコロ（向かいあう 面の 目の 合計は 7）が 机に あります。いま、上が 1、手前が 5、右が 3 です。\n\nこの サイコロを、右へ 1回 ころがします（右の 面が 下に なる）。\n\n上の 面の 目は いくつに なる？',
      type: 'number', answer: 4, unit: '',
      hints: ['右へ ころがすと、左の 面が 上に 来る。', '左の 面は、右（3）の 向かい。'],
      ex: '右へ ころがすと、いままで 左に あった 面が 上に 来ます。左は 右（3）の 向かい なので 4。',
      check: function () { return rollAll(['右']); }
    },
    {
      id: 'T191', cat: 'lateral', diff: 2, title: 'サイコロを 3回 ころがす',
      q: 'ふつうの サイコロ（向かいあう 面の 目の 合計は 7）が 机に あります。いま、上が 1、手前が 5、右が 3 です。\n\nこの サイコロを、右へ 2回、そのあと 奥へ 1回 ころがします。\n\n上の 面の 目は いくつに なる？',
      type: 'number', answer: 5, unit: '',
      hints: ['右へ 2回 ころがすと、上と 下が 入れかわる（上は 6）。手前と 奥は 変わらない。', '奥へ ころがすと、手前の 面が 上に 来る。'],
      ex: '右へ 2回で 上は 6 に なりますが、手前（5）と 奥（2）は そのまま。奥へ ころがすと 手前の 面が 上に 来るので 5。',
      check: function () { return rollAll(['右', '右', '奥']); }
    },
    {
      id: 'T192', cat: 'lateral', diff: 3, title: 'ぐるっと 1周 ころがす',
      q: 'ふつうの サイコロ（向かいあう 面の 目の 合計は 7）が 机に あります。いま、上が 1、手前が 5、右が 3 です。\n\nこの サイコロを、右へ 1回 → 奥へ 1回 → 左へ 1回 → 手前へ 1回 と ころがして、もとの 場所に もどしました。\n\n上の 面の 目は いくつに なる？',
      type: 'number', answer: 4, unit: '',
      hints: ['もとの 場所に もどっても、向きは もとどおりとは かぎらない。1回ずつ 追いかけよう。', '右へ：上 4（手前 5 の まま）。奥へ：上 5。左へ：上は？'],
      ex: '右へ：上 4・右 1・手前 5。奥へ：上 5（手前だった 面）・手前 3（下だった 面）・右 1。左へ：上 1（右だった 面）・右 2・手前 3。手前へ：上は 奥だった 面で、手前（3）の 向かいの 4。場所は もどっても、サイコロは 回って います。',
      check: function () { return rollAll(['右', '奥', '左', '手前']); }
    },
    {
      id: 'T193', cat: 'lateral', diff: 2, title: '十字の 展開図',
      q: '下の 形に つながった 6まいの 正方形を 折って、サイコロの 形（立方体）を 作ります。\n\n　　　Ａ\n　Ｂ　Ｃ　Ｄ　Ｅ\n　　　Ｆ\n\nできた 立方体で、Ｂ の 面と 向かいあう 面は どれ？',
      type: 'choice', choices: ['A', 'C', 'D', 'E', 'F'], answer: 2,
      hints: ['横に ならんだ 4まい（Ｂ・Ｃ・Ｄ・Ｅ）は、ぐるっと 1周 まわる 帯に なる。', '帯の 中で「1まい とばした となり」が 向かいあう。'],
      ex: 'Ｂ・Ｃ・Ｄ・Ｅ は 立方体の まわりを 1周 する 帯。1まい おきの「Ｂ と Ｄ」「Ｃ と Ｅ」が 向かいあいます。残りの Ａ と Ｆ が ふたと 底。',
      check: function () { return opposite(CROSS, 'B'); }
    },
    {
      id: 'T194', cat: 'lateral', diff: 3, title: '階段の 形の 展開図',
      q: '下の 形に つながった 6まいの 正方形を 折って、サイコロの 形（立方体）を 作ります。\n\n　Ａ　Ｂ\n　　　Ｃ　Ｄ\n　　　　　Ｅ　Ｆ\n\nできた 立方体で、Ａ の 面と 向かいあう 面は どれ？',
      type: 'choice', choices: ['B', 'C', 'D', 'E', 'F'], answer: 2,
      hints: ['展開図では、「まっすぐ 1まい とばした 先」の 面が 向かいあう。でも Ａ の 先に まっすぐ ならぶ 面は ない。', 'Ｂ の 向かいは Ｅ では なく…？ Ｂ・Ｃ（たて）と Ｃ・Ｄ（よこ）と つながりを 追って、Ｃ を 底に して 組み立てて みよう。'],
      ex: 'Ｃ を 底に 置くと、Ｂ は 奥の かべ、Ｄ は 右の かべ。Ａ は Ｂ の 左に ついて いるので 左の かべ、Ｅ は Ｄ の 下に ついて いるので 手前の かべ、Ｆ は ふたに なります。左の かべ Ａ と 向かいあうのは 右の かべ Ｄ。',
      check: function () { return opposite(STAIR, 'A'); }
    },
    {
      id: 'T195', cat: 'lateral', diff: 1, title: 'くるくる 回って',
      q: '北を 向いて 立っています。その場で、\n\n①右へ 90° 回る\n②左へ 180° 回る\n③右へ 270° 回る\n\nいま、どの 方角を 向いている？',
      type: 'choice', choices: ['北', '東', '南', '西'], answer: 2,
      hints: ['右へ 回った 分から、左へ 回った 分を 引く。'],
      ex: '右へ 90＋270＝360°、左へ 180°。差し引き 右へ 180° なので、北の 反対の 南。',
      check: function () { var a = 0; a += 90; a -= 180; a += 270; a = ((a % 360) + 360) % 360; return ['北', '東', '南', '西'][a / 90]; }
    },
    {
      id: 'T196', cat: 'lateral', diff: 1, title: '歩いて もどると',
      q: '広場の まん中から、北へ 5m、東へ 3m、南へ 5m、西へ 7m と 歩きました。\n\nいま いる 場所は、スタートした 場所から 何m はなれている？',
      type: 'number', answer: 4, unit: 'm',
      hints: ['北へ 5m と 南へ 5m は 打ち消しあう。'],
      ex: '北と 南は 5m ずつで 打ち消し。東へ 3m・西へ 7m で、差し引き 西へ 4m。スタートから 4m はなれています。',
      check: function () { var x = 0, y = 0; y += 5; x += 3; y -= 5; x -= 7; return Math.sqrt(x * x + y * y); }
    },
    {
      id: 'T197', cat: 'lateral', diff: 2, title: '町の 地図',
      q: '・学校は、家の 真北に ある\n・駅は、学校の 真東に ある\n・公園は、駅の 真南で、家の 真東に ある\n\n公園から 見て、学校は どの 方角？',
      type: 'choice', choices: ['北東', '北西', '南東', '南西'], answer: 1,
      hints: ['紙に 4つの 点を かいて みよう。家・学校・駅・公園は 長方形の 4つの かど。'],
      ex: '家を 左下に 置くと、学校は 左上、駅は 右上、公園は 右下。公園（右下）から 見て 学校（左上）は 北西です。',
      check: function (H) {
        return H.unique(H.product({ a: [1, 2, 3], b: [1, 2, 3] }), [], function (w) { var school = [0, w.a], park = [w.b, 0], dx = school[0] - park[0], dy = school[1] - park[1]; return (dy > 0 ? '北' : '南') + (dx > 0 ? '東' : '西'); });
      }
    },
    {
      id: 'T198', cat: 'lateral', diff: 1, title: '父の 姉の むすめ',
      q: '「わたしの 父の 姉の むすめ」は、わたしから 見て だれ？',
      type: 'choice', choices: ['おば', 'いとこ', 'めい', 'きょうだい'], keys: ['おじ・おば', 'いとこ', 'おい・めい', 'きょうだい'], answer: 1,
      hints: ['父の 姉 ＝ おば。その 子どもは？'],
      ex: '父の 姉は おば。おばの 子どもは いとこ です。',
      check: function () { var parent = { 父: '祖母', おば: '祖母', わたし: '父', X: 'おば' }; return rel(parent, 'わたし', 'X'); }
    },
    {
      id: 'T199', cat: 'lateral', diff: 2, title: '母の 弟の 父',
      q: '「わたしの 母の 弟の 父」は、わたしから 見て だれ？',
      type: 'choice', choices: ['おじ', '祖父', '父', 'いとこ'], keys: ['おじ・おば', '祖父母', '親', 'いとこ'], answer: 1,
      hints: ['母の 弟 ＝ おじ。おじの 父は、母の 父でも ある。'],
      ex: '母の 弟（おじ）と 母は きょうだい なので、父親は 同じ。おじの 父＝母の 父＝わたしの 祖父です。',
      check: function () { var parent = { 母: '祖父', おじ: '祖父', わたし: '母' }; return rel(parent, 'わたし', parent.おじ); }
    },
    /* ---------- 一筆書き ---------- */
    {
      id: 'M100', cat: 'move', diff: 2, title: '星の 一筆書き', fig: { lines: STAR, box: [200, 190] },
      q: '図の 星の 形（線が 交わる ところも 点と 考える）を、えんぴつを 紙から はなさず、同じ 線を 2度 なぞらずに 全部 かく「一筆書き」を します。\n\nできる？',
      type: 'choice', choices: EUL, keys: EULK, answer: 0,
      hints: ['それぞれの 点に、線が 何本 集まっているか 数えよう。', '一筆書きでは、とちゅうの 点は「入って 出る」ので、集まる 線は 偶数本に なる。'],
      ex: '星の 5つの 先には 線が 2本ずつ、内がわの 5つの 交点には 4本ずつ。どの 点も 偶数本 なので、どこから 始めても 一筆書き できて、始めた 点に もどって きます。',
      check: function () { return euler(STAR); }
    },
    {
      id: 'M101', cat: 'move', diff: 2, title: '三角形と 2本の 線', fig: { lines: FAN, box: [200, 180] },
      q: '図の 形（三角形の てっぺんから 下の 辺へ 線を 2本 引いた もの）を、えんぴつを 紙から はなさず、同じ 線を 2度 なぞらずに 全部 かく「一筆書き」を します。\n\nできる？',
      type: 'choice', choices: EUL, keys: EULK, answer: 1,
      hints: ['線が 奇数本 集まる 点は いくつ ある？', '下の 辺の とちゅうの 2つの 点には、線が 3本ずつ 集まる。'],
      ex: 'てっぺんには 4本、左下と 右下の かどには 2本ずつ。下の 辺の とちゅうの 2点には 3本ずつ（奇数）。奇数の 点が ちょうど 2つ なので、その 片方から 始めて もう片方で 終われば 一筆書き できます。',
      check: function () { return euler(FAN); }
    },
    {
      id: 'M102', cat: 'move', diff: 2, title: '正方形と 対角線', fig: { lines: SQD, box: [180, 180] },
      q: '図の 形（正方形に 対角線を 2本 引いた もの。まん中の 交わる ところも 点と 考える）を、えんぴつを 紙から はなさず、同じ 線を 2度 なぞらずに 全部 かく「一筆書き」を します。\n\nできる？',
      type: 'choice', choices: EUL, keys: EULK, answer: 2,
      hints: ['4つの かどに、線は 何本ずつ 集まっている？', '線が 奇数本 集まる 点は、「始める 点」か「終わる 点」に しか なれない。'],
      ex: '4つの かどには 線が 3本ずつ（奇数）集まっています。奇数の 点は 始めか 終わりに しか なれないのに 4つも あるので、一筆書きは できません。',
      check: function () { return euler(SQD); }
    },
    /* ---------- ます目（論理） ---------- */
    {
      id: 'L180', cat: 'logic', diff: 2, title: '4×4 の ナンプレ',
      q: '4×4 の ますに 1〜4 の 数を 入れます。どの 横の 列にも、どの たての 列にも、線で 区切った 2×2 の 4つの 部屋にも、1〜4 が 1つずつ 入ります。\n\n　２　□ ｜ ４　□\n　□　□ ｜ ２　★\n　―――――――――\n　□　１ ｜ □　□\n　□　□ ｜ □　□\n\n★ に 入る数は？',
      type: 'number', answer: 3, unit: '',
      hints: ['いちばん上の 横の 列は 2・□・4・□。残りは 1 と 3。', '左から 2番目の たての 列には、もう 1 が ある。'],
      ex: 'いちばん上の 列の 残りは 1 と 3。左から 2番目の たての 列には 1 が あるので、そこは 3、右はしが 1。右上の 部屋は 4・1・2・★ なので ★＝3。',
      check: function (H) { var giv = [[0, 2], [2, 4], [6, 2], [9, 1]]; return H.unique(sudoku4(), giv.map(function (g) { return function (l) { return l[g[0]] === g[1]; }; }), function (l) { return l[7]; }); }
    },
    {
      id: 'L181', cat: 'logic', diff: 3, title: '4×4 の ナンプレ（難）',
      q: '4×4 の ますに 1〜4 の 数を 入れます。どの 横の 列にも、どの たての 列にも、線で 区切った 2×2 の 4つの 部屋にも、1〜4 が 1つずつ 入ります。\n\n　□　□ ｜ ４　□\n　２　□ ｜ □　□\n　―――――――――\n　□　□ ｜ ３　★\n　□　□ ｜ □　４\n\n★ に 入る数は？（ほかの ますは 全部 決まらなくても、★ は 決まります）',
      type: 'number', answer: 1, unit: '',
      hints: ['右下の 部屋は 3・★・□・4。★ と その ななめ下（左下）は 1 と 2。', '左から 3番目の たての 列は 4・□・3・□。残りは 1 と 2。上から 2段目の 横の 列には 2 が ある。'],
      ex: '3番目の たての 列の 残りは 1 と 2。2段目の 横の 列には 2 が あるので、2段目は 1、いちばん下が 2。右下の 部屋は 3・★・2・4 と なり、★＝1。',
      check: function (H) { var giv = [[2, 4], [4, 2], [10, 3], [15, 4]]; return H.unique(sudoku4(), giv.map(function (g) { return function (l) { return l[g[0]] === g[1]; }; }), function (l) { return l[11]; }); }
    },
    {
      id: 'L182', cat: 'logic', diff: 3, title: '大小の しるしの ます',
      q: '3×3 の ますに 1〜3 の 数を 入れます。どの 横の 列にも、どの たての 列にも、1・2・3 が 1つずつ 入ります。さらに、次の ことが わかっています。\n\n・いちばん下の 段の まん中は 3\n・いちばん上の 段：左の 数 ＞ まん中の 数、まん中の 数 ＜ 右の 数\n・左はしの たての 列：まん中の 段の 数 ＞ いちばん下の 段の 数\n\n左上の ますに 入る数は？',
      type: 'number', answer: 2, unit: '',
      hints: ['上の 段の まん中は、左よりも 右よりも 小さい。だから 1。', '左上が 3 だと すると、左の 列は 3・2・1。すると まん中の 段は 2・□・□ で、まん中の 列（1・□・3）の 残りも 2…。'],
      ex: '上の 段の まん中は 両どなりより 小さいので 1。左上は 2 か 3。左上が 3 だと、左の 列は 上から 3・2・1（まん中の 段 ＞ 下の 段）。まん中の 列は 1・□・3 で まん中が 2 に なり、まん中の 段に 2 が 2つ 入って しまいます。だから 左上は 2。',
      check: function (H) {
        var L3 = []; H.perms([1, 2, 3]).forEach(function (a) { H.perms([1, 2, 3]).forEach(function (b) { H.perms([1, 2, 3]).forEach(function (c) { var g = a.concat(b, c); if ([0, 1, 2].every(function (k) { return g[k] !== g[k + 3] && g[k] !== g[k + 6] && g[k + 3] !== g[k + 6]; })) L3.push(g); }); }); });
        return H.unique(L3, [function (g) { return g[7] === 3; }, function (g) { return g[0] > g[1]; }, function (g) { return g[1] < g[2]; }, function (g) { return g[3] > g[6]; }], function (g) { return g[0]; });
      }
    },
    {
      id: 'L183', cat: 'logic', diff: 2, title: '足して 7 の 3つの 数字',
      q: '1〜9 の 数字から、ちがう 3つを えらんで 足すと 7 に なりました。\n\n3つの うち、いちばん 大きい 数字は？',
      type: 'number', answer: 4, unit: '',
      hints: ['いちばん 小さい 3つは 1＋2＋3＝6。7 は それより 1 だけ 大きい。'],
      ex: '1＋2＋3＝6 が いちばん 小さい 合計。7 に するには、どれか 1つを 1 ふやす しか なく、同じ 数字を さけると 1・2・4 だけ。いちばん 大きいのは 4。',
      check: function (H) { var ws = []; for (var a = 1; a <= 9; a++) for (var b = a + 1; b <= 9; b++) for (var c = b + 1; c <= 9; c++) ws.push([a, b, c]); return H.unique(ws, [function (w) { return w[0] + w[1] + w[2] === 7; }], function (w) { return w[2]; }); }
    },
    {
      id: 'L184', cat: 'logic', diff: 2, title: '足して 29 の 4つの 数字',
      q: '1〜9 の 数字から、ちがう 4つを えらんで 足すと 29 に なりました。\n\n4つの うち、いちばん 小さい 数字は？',
      type: 'number', answer: 5, unit: '',
      hints: ['いちばん 大きい 4つは 9＋8＋7＋6＝30。29 は それより 1 だけ 小さい。'],
      ex: '9＋8＋7＋6＝30 が いちばん 大きい 合計。29 に するには、どれか 1つを 1 へらす しか なく、同じ 数字を さけると 6 を 5 に する だけ。5・7・8・9 で、いちばん 小さいのは 5。',
      check: function (H) { var ws = []; for (var a = 1; a <= 9; a++) for (var b = a + 1; b <= 9; b++) for (var c = b + 1; c <= 9; c++) for (var d = c + 1; d <= 9; d++) ws.push([a, b, c, d]); return H.unique(ws, [function (w) { return w[0] + w[1] + w[2] + w[3] === 29; }], function (w) { return w[0]; }); }
    },
    /* ---------- 数理 ---------- */
    {
      id: 'A240', cat: 'math', diff: 1, title: '3つの サイコロで 4',
      q: '大・中・小の 3つの サイコロを ふります。3つの 目の 合計が 4 に なる 出方は 何通り？',
      type: 'number', answer: 3, unit: '通り',
      hints: ['3つとも 1 以上。合計 4 に するには、1・1・2 の 組み合わせ だけ。', '2 が 出るのは 大・中・小の どれ？'],
      ex: '目は 1・1・2 の 組み合わせ だけ。2 が 出る サイコロが 大・中・小の 3通り。',
      check: function () { var c = 0; for (var a = 1; a <= 6; a++) for (var b = 1; b <= 6; b++) for (var d = 1; d <= 6; d++) if (a + b + d === 4) c++; return c; }
    },
    {
      id: 'A241', cat: 'math', diff: 2, title: '4つの 町の 道順',
      q: 'A・B・C・D の 4つの 町は、どの 2つの 町も 1本の 道で つながっています（道は 全部で 6本）。\n\nA から D へ、同じ 町を 2度 通らずに 行く 道順は 何通り？',
      type: 'number', answer: 5, unit: '通り',
      hints: ['まっすぐ 行く：1通り。とちゅうで 1つの 町に よる：B か C の 2通り。', 'B と C の 両方に よる：順番が 2通り。'],
      ex: 'A→D（1通り）、A→B→D・A→C→D（2通り）、A→B→C→D・A→C→B→D（2通り）。合わせて 5通り。',
      check: function () { var c = 0; (function go(u, seen) { if (u === 3) { c++; return; } for (var v = 0; v < 4; v++) if (!seen[v]) { seen[v] = 1; go(v, seen); seen[v] = 0; } })(0, { 0: 1 }); return c; }
    },
    {
      id: 'A242', cat: 'math', diff: 3, title: '5つの 町の 道順',
      q: 'A・B・C・D・E の 5つの 町は、どの 2つの 町も 1本の 道で つながっています（道は 全部で 10本）。\n\nA から E へ、同じ 町を 2度 通らずに 行く 道順は 何通り？',
      type: 'number', answer: 16, unit: '通り',
      hints: ['とちゅうで よる 町の 数（0・1・2・3）で 分けて 数える。', 'よる 町が 2つ：B・C・D から 2つを 順に えらぶ 3×2＝6通り。'],
      ex: 'とちゅうで よる 町が 0こ：1通り。1こ：3通り。2こ：3×2＝6通り。3こ：3×2×1＝6通り。合わせて 16通り。',
      check: function () { var c = 0; (function go(u, seen) { if (u === 4) { c++; return; } for (var v = 0; v < 5; v++) if (!seen[v]) { seen[v] = 1; go(v, seen); seen[v] = 0; } })(0, { 0: 1 }); return c; }
    },
    {
      id: 'A243', cat: 'math', diff: 3, title: '3つの サイコロで 10',
      q: '大・中・小の 3つの サイコロを ふります。出方は 全部で 216通り。\n\n3つの 目の 合計が 10 に なる 出方は 何通り？',
      type: 'number', answer: 27, unit: '通り',
      hints: ['目の 組み合わせで 分ける：(1,3,6) (1,4,5) (2,2,6) (2,3,5) (2,4,4) (3,3,4)。', '3つとも ちがう 組は 6通りずつ、2つ 同じ 組は 3通りずつ。'],
      ex: '3つとも ちがう (1,3,6)・(1,4,5)・(2,3,5) が 6通りずつで 18通り。2つ 同じ (2,2,6)・(2,4,4)・(3,3,4) が 3通りずつで 9通り。合わせて 27通り（合計 10 と 11 が いちばん 出やすい）。',
      check: function () { var c = 0; for (var a = 1; a <= 6; a++) for (var b = 1; b <= 6; b++) for (var d = 1; d <= 6; d++) if (a + b + d === 10) c++; return c; }
    },
    {
      id: 'A244', cat: 'math', diff: 3, title: '足して 34 の 5つの 数字',
      q: '1〜9 の 数字から、ちがう 5つを えらんで 足すと 34 に なりました。\n\n5つの うち、いちばん 小さい 数字は？',
      type: 'number', answer: 4, unit: '',
      hints: ['いちばん 大きい 5つは 9＋8＋7＋6＋5＝35。', '34 は それより 1 だけ 小さい。へらせるのは どれ？'],
      ex: '9＋8＋7＋6＋5＝35。34 に するには どれか 1つを 1 へらしますが、6 → 5 や 7 → 6 は 同じ 数字が できて だめ。5 を 4 に する しか ありません。4・6・7・8・9 で、いちばん 小さいのは 4。',
      check: function (H) { var ws = []; for (var m = 0; m < 512; m++) { var s = 0, n = 0, lo = 0; for (var i = 8; i >= 0; i--) if (m >> i & 1) { s += i + 1; n++; lo = i + 1; } if (n === 5) ws.push([s, lo]); } return H.unique(ws, [function (w) { return w[0] === 34; }], function (w) { return w[1]; }); }
    }
  ], SINCE);
})(typeof window !== 'undefined' ? window : globalThis);
