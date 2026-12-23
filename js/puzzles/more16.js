/* 追加の 手作り問題（第13弾）：サイコロ・展開図・一筆書き・図の 三角形・ます目 の つづき。部品は more15.js と 同じ。「今日の1問」には 2026-12-24 から 入る。 */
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

  var Hs = [[30, 70], [150, 70], [150, 170], [30, 170]], AP = [90, 14];
  var HOUSE = [seg(Hs[0], Hs[1]), seg(Hs[1], Hs[2]), seg(Hs[2], Hs[3]), seg(Hs[3], Hs[0]), seg(Hs[0], Hs[2]), seg(Hs[1], Hs[3]), seg(Hs[0], AP), seg(Hs[1], AP)];
  var MED = [seg(A, B), seg(A, C), seg(B, C), seg(A, mix(B, C, 0.5)), seg(B, mix(A, C, 0.5)), seg(C, mix(A, B, 0.5))];
  var TG2 = [seg(A, B), seg(A, C), seg(B, C), seg(mix(A, B, 0.5), mix(A, C, 0.5)), seg(mix(B, A, 0.5), mix(B, C, 0.5)), seg(mix(C, A, 0.5), mix(C, B, 0.5))];
  var PENT = (function () { var p = [], L = []; for (var i = 0; i < 5; i++) { var a = -Math.PI / 2 + i * 2 * Math.PI / 5; p.push([100 + 86 * Math.cos(a), 96 + 86 * Math.sin(a)]); } for (i = 0; i < 5; i++) { L.push(seg(p[i], p[(i + 2) % 5])); L.push(seg(p[i], p[(i + 1) % 5])); } return L; })();
  function rollState(seq) { var d = [1, 6, 2, 5, 3, 4]; seq.forEach(function (x) { d = roll(d, x); }); return d; }
  var TNET = { A: [0, 0], B: [0, 1], C: [0, 2], D: [1, 1], E: [2, 1], F: [3, 1] };
  var ZNET = { A: [0, 0], B: [1, 0], C: [1, 1], D: [1, 2], E: [1, 3], F: [2, 3] };
  var NET231 = { A: [0, 0], B: [0, 1], C: [1, 1], D: [1, 2], E: [1, 3], F: [2, 3] };
  var NET33 = { A: [0, 0], B: [0, 1], C: [0, 2], D: [1, 2], E: [1, 3], F: [1, 4] };
  root.HIRAMEKI.add([
    {
      id: 'T200', cat: 'lateral', diff: 1, title: 'サイコロを 奥へ ころがす',
      q: 'ふつうの サイコロ（向かいあう 面の 目の 合計は 7）が 机に あります。いま、上が 1、手前が 5、右が 3 です。\n\nこの サイコロを、奥へ 1回 ころがします（奥の 面が 下に なる）。\n\n上の 面の 目は いくつに なる？',
      type: 'number', answer: 5, unit: '',
      hints: ['奥へ ころがすと、手前の 面が 上に 来る。'],
      ex: '奥へ ころがすと、いままで 手前に あった 面が 上に 来ます。手前は 5 なので、上は 5。',
      check: function () { return rollState(['奥'])[0]; }
    },
    {
      id: 'T201', cat: 'lateral', diff: 2, title: 'ころがした あとの 手前',
      q: 'ふつうの サイコロ（向かいあう 面の 目の 合計は 7）が 机に あります。いま、上が 1、手前が 5、右が 3 です。\n\nこの サイコロを、右へ 1回、そのあと 奥へ 1回 ころがします。\n\n「手前」の 面の 目は いくつに なる？',
      type: 'number', answer: 3, unit: '',
      hints: ['右へ ころがすと、右だった 3 は 下に 行く。', '奥へ ころがすと、下の 面が 手前に 来る。'],
      ex: '右へ：右だった 3 が 下に（上は 4）。奥へ：下だった 面が 手前に 回って くるので、手前は 3。',
      check: function () { return rollState(['右', '奥'])[3]; }
    },
    {
      id: 'T202', cat: 'lateral', diff: 3, title: '5回 ころがす',
      q: 'ふつうの サイコロ（向かいあう 面の 目の 合計は 7）が 机に あります。いま、上が 1、手前が 5、右が 3 です。\n\nこの サイコロを、右へ 2回 → 奥へ 2回 → 左へ 1回 と ころがします。\n\n上の 面の 目は いくつに なる？',
      type: 'number', answer: 4, unit: '',
      hints: ['右へ 2回：上と 下、右と 左が 入れかわる（上 6・右 4・手前 5）。', '奥へ 2回：上と 下、手前と 奥が 入れかわる（上 1・右 4）。'],
      ex: '右へ 2回で 上 6・下 1・右 4・左 3。奥へ 2回で 上 1・下 6（右 4・左 3 は そのまま）。左へ ころがすと、右に あった 面が 上に 来ます。右は 4 なので、上は 4。',
      check: function () { return rollState(['右', '右', '奥', '奥', '左'])[0]; }
    },
    {
      id: 'T203', cat: 'lateral', diff: 2, title: 'T字の 展開図',
      q: '下の 形に つながった 6まいの 正方形を 折って、サイコロの 形（立方体）を 作ります。\n\n　Ａ　Ｂ　Ｃ\n　　　Ｄ\n　　　Ｅ\n　　　Ｆ\n\nできた 立方体で、Ｆ の 面と 向かいあう 面は どれ？',
      type: 'choice', choices: ['A', 'B', 'C', 'D', 'E'], answer: 3,
      hints: ['たてに ならんだ 4まい（Ｂ・Ｄ・Ｅ・Ｆ）は、ぐるっと 1周 まわる 帯に なる。', '帯の 中で「1まい とばした となり」が 向かいあう。'],
      ex: 'Ｂ・Ｄ・Ｅ・Ｆ は 立方体を 1周 する 帯。1まい おきの「Ｂ と Ｅ」「Ｄ と Ｆ」が 向かいあいます。Ａ と Ｃ は 左右の かべ。',
      check: function () { return opposite(TNET, 'F'); }
    },
    {
      id: 'T204', cat: 'lateral', diff: 2, title: 'ずれた 十字の 展開図',
      q: '下の 形に つながった 6まいの 正方形を 折って、サイコロの 形（立方体）を 作ります。\n\n　Ａ\n　Ｂ　Ｃ　Ｄ　Ｅ\n　　　　　　　Ｆ\n\nできた 立方体で、Ａ の 面と 向かいあう 面は どれ？',
      type: 'choice', choices: ['B', 'C', 'D', 'E', 'F'], answer: 4,
      hints: ['横に ならんだ 4まい（Ｂ・Ｃ・Ｄ・Ｅ）が 帯。Ａ は 帯の 上がわ、Ｆ は 帯の 下がわに ついている。'],
      ex: 'Ｂ・Ｃ・Ｄ・Ｅ は 立方体を 1周 する 帯で、Ｂ と Ｄ、Ｃ と Ｅ が 向かいあいます。Ａ は 帯の 上に ついた ふた、Ｆ は 帯の 下に ついた 底。ついている 場所が ずれて いても、ふたと 底は 向かいあいます。',
      check: function () { return opposite(ZNET, 'A'); }
    },
    {
      id: 'T205', cat: 'lateral', diff: 3, title: '2・3・1 の 展開図',
      q: '下の 形に つながった 6まいの 正方形を 折って、サイコロの 形（立方体）を 作ります。\n\n　Ａ　Ｂ\n　　　Ｃ　Ｄ　Ｅ\n　　　　　　　Ｆ\n\nできた 立方体で、Ｂ の 面と 向かいあう 面は どれ？',
      type: 'choice', choices: ['A', 'C', 'D', 'E', 'F'], answer: 4,
      hints: ['横に 3まい ならんだ Ｃ・Ｄ・Ｅ：Ｃ と Ｅ が 向かいあう。', 'Ｄ を 底に 置くと、Ｃ は 左の かべ、Ｅ は 右の かべ。Ｂ は Ｃ の 上の 辺、Ｆ は Ｅ の 下の 辺に ついている。'],
      ex: 'Ｄ を 底に 置くと、Ｃ は 左、Ｅ は 右の かべ。Ｂ は Ｃ の 奥がわの 辺に ついて いるので 奥の かべ、Ｆ は Ｅ の 手前がわの 辺に ついて いるので 手前の かべ。Ｂ（奥）と Ｆ（手前）が 向かいあいます。Ａ は ふた。',
      check: function () { return opposite(NET231, 'B'); }
    },
    {
      id: 'T206', cat: 'lateral', diff: 3, title: '3まいと 3まいの 展開図',
      q: '下の 形に つながった 6まいの 正方形を 折って、サイコロの 形（立方体）を 作ります。\n\n　Ａ　Ｂ　Ｃ\n　　　　　Ｄ　Ｅ　Ｆ\n\nできた 立方体で、Ｂ の 面と 向かいあう 面は どれ？',
      type: 'choice', choices: ['A', 'C', 'D', 'E', 'F'], answer: 3,
      hints: ['まっすぐ 3まい ならんだ ところでは、両はしが 向かいあう。Ａ と Ｃ、Ｄ と Ｆ。', '残りは Ｂ と Ｅ。'],
      ex: 'まっすぐ 3まい ならぶと 両はしが 向かいあうので、Ａ と Ｃ、Ｄ と Ｆ が 組。残った Ｂ と Ｅ が 向かいあいます。',
      check: function () { return opposite(NET33, 'B'); }
    },
    {
      id: 'T207', cat: 'lateral', diff: 2, title: '家の 形の 三角形', fig: { lines: HOUSE, box: [180, 180] },
      q: '正方形に 対角線を 2本 引き、上に 三角の 屋根を のせた「家」の 形です。\n\nこの 図の 中に、三角形は 大小 あわせて 全部で いくつ ある？',
      type: 'number', answer: 9, unit: 'こ',
      hints: ['正方形の 中だけで 8こ（小 4・大 4）。', '屋根も 三角形。'],
      ex: '正方形の 中に、小さい 三角形 4つと、2つ つなげた 大きな 三角形 4つ。屋根の 三角形が 1つ。8＋1＝9こ。',
      check: function (H) { return H.triCount(HOUSE); }
    },
    {
      id: 'T208', cat: 'lateral', diff: 3, title: '五角形と 星の 三角形', fig: { lines: PENT, box: [200, 190] },
      q: '正五角形の 5つの 辺と、5本の 対角線（星の 形）を 全部 かきました。\n\nこの 図の 中に、三角形は 大小 あわせて 全部で いくつ ある？',
      type: 'number', answer: 35, unit: 'こ',
      hints: ['形ごとに 分けて、5こずつ 数える。星の 先の 小さい 三角形が 5こ、辺を 底に した 平たい 三角形が 5こ …', '5この グループが 7種類 ある。'],
      ex: 'どの 形も 5つずつ あります：①星の 先の 小さい 三角形 ②辺に ついた 小さい 平たい 三角形 ③①と ②を 2つ つなげた 形（左右 2種類）…と 数えて いくと、5こずつ 7種類で 35こ。線の 組み合わせを 全部 調べても 35こです。',
      check: function (H) { return H.triCount(PENT); }
    },
    {
      id: 'M103', cat: 'move', diff: 1, title: '三角形の 一筆書き', fig: { lines: TG2, box: [200, 180] },
      q: '図の 形（三角形の 3つの 辺の まん中を 結んだ もの）を、えんぴつを 紙から はなさず、同じ 線を 2度 なぞらずに 全部 かく「一筆書き」を します。\n\nできる？',
      type: 'choice', choices: EUL, keys: EULK, answer: 0,
      hints: ['それぞれの 点に、線が 何本 集まっているか 数えよう。'],
      ex: '3つの かどには 線が 2本ずつ、辺の まん中の 3点には 4本ずつ。どの 点も 偶数本 なので、どこから 始めても 一筆書き できます。',
      check: function () { return euler(TG2); }
    },
    {
      id: 'M104', cat: 'move', diff: 2, title: '家の 一筆書き', fig: { lines: HOUSE, box: [180, 180] },
      q: '図の「家」の 形（正方形・2本の 対角線・三角の 屋根。対角線の 交わる ところも 点と 考える）を、えんぴつを 紙から はなさず、同じ 線を 2度 なぞらずに 全部 かく「一筆書き」を します。\n\nできる？',
      type: 'choice', choices: EUL, keys: EULK, answer: 1,
      hints: ['屋根の てっぺんは 2本、屋根の 下の 2つの かどは 4本ずつ。', '正方形の 下の 2つの かどには、線が 3本ずつ 集まる。'],
      ex: '線が 奇数本 集まるのは、下の 2つの かど（3本ずつ）だけ。奇数の 点が ちょうど 2つ なので、下の かどの 片方から 始めて、もう片方で 終われば 一筆書き できます。',
      check: function () { return euler(HOUSE); }
    },
    {
      id: 'M105', cat: 'move', diff: 3, title: '3本の 線が 交わる 三角形の 一筆書き', fig: { lines: MED, box: [200, 180] },
      q: '図の 形（三角形の 3つの かどから、向かいの 辺の まん中へ 線を 引いた もの。交わる ところは 全部 点と 考える）を、えんぴつを 紙から はなさず、同じ 線を 2度 なぞらずに 全部 かく「一筆書き」を します。\n\nできる？',
      type: 'choice', choices: EUL, keys: EULK, answer: 2,
      hints: ['3つの かどには、線が 何本ずつ 集まっている？ 辺の まん中の 点には？'],
      ex: '3つの かどには 3本ずつ（辺 2本＋中へ 向かう 線）、辺の まん中の 3点にも 3本ずつ。奇数の 点が 6つも あるので、一筆書きは できません。',
      check: function () { return euler(MED); }
    },
    {
      id: 'L190', cat: 'logic', diff: 3, title: '4×4 の ナンプレ その3',
      q: '4×4 の ますに 1〜4 の 数を 入れます。どの 横の 列にも、どの たての 列にも、線で 区切った 2×2 の 4つの 部屋にも、1〜4 が 1つずつ 入ります。\n\n　□　□ ｜ ３　★\n　□　３ ｜ □　４\n　―――――――――\n　１　□ ｜ □　□\n　□　□ ｜ □　□\n\n★ に 入る数は？（ほかの ますは 全部 決まらなくても、★ は 決まります）',
      type: 'number', answer: 2, unit: '',
      hints: ['2段目は □・3・□・4。残りは 1 と 2。', '左はしの たての 列には、もう 1 が ある。'],
      ex: '2段目の 残りは 1 と 2。左はしの 列には 1 が あるので、2段目の 左は 2、右から 2番目は 1。右上の 部屋は 3・★・1・4 なので ★＝2。',
      check: function (H) { var giv = [[2, 3], [5, 3], [7, 4], [8, 1]]; return H.unique(sudoku4(), giv.map(function (g) { return function (l) { return l[g[0]] === g[1]; }; }), function (l) { return l[3]; }); }
    },
    {
      id: 'L191', cat: 'logic', diff: 3, title: '大小の しるしの ます その2',
      q: '3×3 の ますに 1〜3 の 数を 入れます。どの 横の 列にも、どの たての 列にも、1・2・3 が 1つずつ 入ります。さらに、次の ことが わかっています。\n\n・まん中の 段の 左はしは 1\n・いちばん上の 段：左の 数 ＞ まん中の 数\n・右はしの たての 列：上の 段の 数 ＜ まん中の 段の 数、まん中の 段の 数 ＞ 下の 段の 数\n\n右上の ますに 入る数は？',
      type: 'number', answer: 2, unit: '',
      hints: ['右の 列の まん中の 段は、上よりも 下よりも 大きい。だから 3。', 'まん中の 段は 1・2・3。上の 段の まん中には 2 を 入れられない。'],
      ex: '右の 列の まん中の 段は 3。まん中の 段は 1・2・3 と 決まります。右上は 1 か 2。上の 段は「左 ＞ まん中」で、まん中の 列には もう 2 が あるので、上の 段は 3・1・2 しか ありません（2・1・3 は 右上が 3 に なって だめ）。右上は 2。',
      check: function (H) {
        var L3 = []; H.perms([1, 2, 3]).forEach(function (a) { H.perms([1, 2, 3]).forEach(function (b) { H.perms([1, 2, 3]).forEach(function (c) { var g = a.concat(b, c); if ([0, 1, 2].every(function (k) { return g[k] !== g[k + 3] && g[k] !== g[k + 6] && g[k + 3] !== g[k + 6]; })) L3.push(g); }); }); });
        return H.unique(L3, [function (g) { return g[3] === 1; }, function (g) { return g[0] > g[1]; }, function (g) { return g[2] < g[5]; }, function (g) { return g[5] > g[8]; }], function (g) { return g[2]; });
      }
    },
    {
      id: 'T209', cat: 'lateral', diff: 2, title: 'まっすぐ もどる 近道',
      q: '広場の まん中から、北へ 3m 歩き、そこで 右を 向いて 東へ 4m 歩きました。\n\nいま いる 場所から スタートした 場所まで、まっすぐ 歩いて もどると 何m？',
      type: 'number', answer: 5, unit: 'm',
      hints: ['歩いた 道と もどる 道で、直角三角形が できる。', '辺が 3 と 4 の 直角三角形の、ななめの 辺は？'],
      ex: '北へ 3m・東へ 4m と、もどる 道とで 直角三角形が できます。3・4・5 の 直角三角形 なので、ななめの 辺は 5m（3×3＋4×4＝25＝5×5）。「7m」より 近道です。',
      check: function (H) { return H.unique(H.range(1, 20), [function (d) { return d * d === 3 * 3 + 4 * 4; }], function (d) { return d; }); }
    },
    {
      id: 'T210', cat: 'lateral', diff: 2, title: '回れ右を くり返す',
      q: 'ロボットが 北を 向いて 立っています。「右へ 90° 回って、1m 前へ 進む」を 1セットと して、これを 10セット くり返します。\n\n10セット 終わった とき、ロボットは スタートした 場所から どれだけ はなれている？',
      type: 'choice', choices: ['0m（もとの 場所）', '1m', '約 1.4m（ます目の ななめ 1つぶん）', '2m'], keys: ['0', '1', '1.4', '2'], answer: 2,
      hints: ['4セットで、1辺 1m の 正方形を 1周して もとの 場所に もどる。', '10セット ＝ 4セット × 2 ＋ 2セット。'],
      ex: '4セットで 小さな 正方形を 1周して もとの 場所・もとの 向きに もどります。10セットは 2周と あと 2セット。2セットぶん（東へ 1m、南へ 1m）進んだ 場所は、スタートから ます目の ななめ 1つぶん＝約 1.4m。',
      check: function () { var x = 0, y = 0, dir = 0, D = [[0, 1], [1, 0], [0, -1], [-1, 0]]; for (var i = 0; i < 10; i++) { dir = (dir + 1) % 4; x += D[dir][0]; y += D[dir][1]; } var d = Math.sqrt(x * x + y * y); return d === 0 ? '0' : d === 1 ? '1' : d === 2 ? '2' : Math.abs(d - Math.SQRT2) < 1e-9 ? '1.4' : 'x'; }
    },
    {
      id: 'T211', cat: 'lateral', diff: 2, title: '父の 弟の むすこの 祖母',
      q: '「わたしの 父の 弟の むすこ」から 見て、「わたしの 父の 母」は だれ？',
      type: 'choice', choices: ['母', '祖母', 'おば', 'いとこ'], keys: ['親', '祖父母', 'おじ・おば', 'いとこ'], answer: 1,
      hints: ['父の 弟の むすこ ＝ いとこ。いとこの 父と、わたしの 父は 兄弟。', '兄弟の 母は 同じ 人。'],
      ex: '父の 弟（おじ）と 父は 兄弟 なので、母親は 同じ。「わたしの 父の 母」は「おじの 母」でも あり、おじの むすこ（いとこ）から 見ても 祖母です。',
      check: function () { var parent = { 父: '祖母', おじ: '祖母', わたし: '父', いとこ: 'おじ' }; return rel(parent, 'いとこ', parent.父); }
    }
  ], SINCE);
})(typeof window !== 'undefined' ? window : globalThis);
