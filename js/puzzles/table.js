/* 数の きまり（2つの 数 → 1つの 数）。「数のならび」の 分野に 入れる 手作り問題。「今日の1問」には 2026-12-24 から 入る。
 * R(id, diff, 規則の名前, [[a,b]…（最後の 1組が「？」）], hint, ex)。
 * 検証：下の 規則の 一覧（RULES）で、見せた 組に 全部 合う 規則が どれも 同じ 答えを 出す（別の かんたんな きまりで 別の 答えに ならない）。 */
(function (root) {
  'use strict';
  var SINCE = '2026-12-24';
  var RULES = {
    '足す': function (a, b) { return a + b; }, 'かける': function (a, b) { return a * b; }, '引く': function (a, b) { return a - b; }, '差': function (a, b) { return Math.abs(a - b); },
    'かけて 1 足す': function (a, b) { return a * b + 1; }, 'かけて 1 引く': function (a, b) { return a * b - 1; }, '足して 1 足す': function (a, b) { return a + b + 1; }, '足して 1 引く': function (a, b) { return a + b - 1; },
    '左の 2倍と 右': function (a, b) { return 2 * a + b; }, '左と 右の 2倍': function (a, b) { return a + 2 * b; }, '足して 2倍': function (a, b) { return 2 * (a + b); }, '足して 3倍': function (a, b) { return 3 * (a + b); },
    '左を 2回 かけて 右を 足す': function (a, b) { return a * a + b; }, '左と 右を 2回 かけた数': function (a, b) { return a + b * b; }, '2回 かけた数の 和': function (a, b) { return a * a + b * b; }, '2回 かけた数の 差': function (a, b) { return a * a - b * b; },
    '和を 2回 かける': function (a, b) { return (a + b) * (a + b); }, '差を 2回 かける': function (a, b) { return (a - b) * (a - b); }, 'かけて 足す': function (a, b) { return a * b + a + b; }, 'かけて 左を 足す': function (a, b) { return a * b + a; }, 'かけて 右を 足す': function (a, b) { return a * b + b; },
    'かけて 和を 引く': function (a, b) { return a * b - a - b; }, 'かけて 2倍': function (a, b) { return 2 * a * b; }, 'かけて 半分': function (a, b) { return a * b / 2; }, '大きい方': function (a, b) { return Math.max(a, b); }, '小さい方': function (a, b) { return Math.min(a, b); },
    'ならべて 書く': function (a, b) { return +('' + a + b); }, '和と 差を かける': function (a, b) { return (a + b) * Math.abs(a - b); }, '左の 3倍と 右': function (a, b) { return 3 * a + b; }, '左と 右の 3倍': function (a, b) { return a + 3 * b; },
    '平均': function (a, b) { return (a + b) / 2; }, 'わる': function (a, b) { return a / b; }, '左の 2倍から 右を 引く': function (a, b) { return 2 * a - b; }
  };
  var Z = '０１２３４５６７８９';
  function zen(n) { return String(n).split('').map(function (c) { return Z[+c]; }).join(''); }
  function R(id, diff, rule, rows, hint, ex) {
    var f = RULES[rule], last = rows[rows.length - 1];
    var q = '左の 2つの 数から、ある きまりで 右の 数が 決まります。\n\n' + rows.map(function (r, i) { return '　' + zen(r[0]) + '　' + zen(r[1]) + '　→　' + (i === rows.length - 1 ? '？' : zen(f(r[0], r[1]))); }).join('\n') + '\n\n？ に 入る数は？';
    return {
      id: id, cat: 'seq', diff: diff, title: '数の きまり', q: q, type: 'number', answer: f(last[0], last[1]), unit: '', hints: Array.isArray(hint) ? hint : [hint], ex: ex, rule: rule, rows: rows,
      check: function () {
        var shown = rows.slice(0, -1), vals = {}, fits = [];
        Object.keys(RULES).forEach(function (k) { var g = RULES[k]; if (shown.every(function (r) { return g(r[0], r[1]) === f(r[0], r[1]); })) { fits.push(k); vals[g(last[0], last[1])] = 1; } });
        var ks = Object.keys(vals); if (ks.length !== 1) throw new Error('別の きまりでも 読める: ' + fits.join(' / ') + ' → ' + ks.join(', '));
        return +ks[0];
      }
    };
  }
  root.HIRAMEKI.add([
    R('R01', 1, '足す', [[3, 4], [8, 5], [6, 9]], '2つの 数を どうすると 右の 数に なる？', '左の 2つを 足しています。6＋9＝15。'),
    R('R02', 1, 'かける', [[2, 5], [4, 3], [6, 7]], '足し算では 大きすぎる。', '左の 2つを かけています。6×7＝42。'),
    R('R03', 1, '差', [[9, 4], [3, 10], [12, 5]], '大きい方から 小さい方を…', '大きい方から 小さい方を 引いています。12−5＝7。'),
    R('R04', 1, '足して 2倍', [[1, 2], [3, 4], [5, 5]], '足した だけでは 足りない。その 何倍？', '2つを 足して 2倍に しています。(5＋5)×2＝20。'),
    R('R05', 2, 'かけて 1 足す', [[2, 3], [4, 5], [5, 2], [3, 6]], 'かけ算に 近いけれど、少し ちがう。', '2つを かけて 1 を 足しています。3×6＋1＝19。'),
    R('R06', 2, '左の 2倍と 右', [[3, 1], [5, 4], [2, 7], [6, 5]], '左の 数の 方が、右の 数より 強く きいている。', '「左の 数の 2倍」に 右の 数を 足しています。6×2＋5＝17。'),
    R('R07', 2, '左を 2回 かけて 右を 足す', [[2, 1], [3, 5], [4, 2], [5, 3]], '左の 数を 2回 かけて みよう。', '左の 数を 2回 かけて（同じ数どうしの かけ算）、右の 数を 足しています。5×5＋3＝28。'),
    R('R08', 2, 'ならべて 書く', [[1, 2], [4, 7], [3, 0], [8, 5]], '計算ではなく、見た目で 考えてみよう。', '2つの 数字を そのまま ならべて 2けたの 数に しています。8 と 5 で 85。'),
    R('R09', 2, 'かけて 左を 足す', [[2, 3], [4, 2], [3, 5], [5, 4]], ['かけ算より 少し 大きい。どれだけ 大きい？', '8−6＝2、12−8＝4、18−15＝3。左の 数と 同じ。'], '2つを かけて、左の 数を 足しています（左 ×（右＋1）と 同じ）。5×4＋5＝25。'),
    R('R10', 3, '2回 かけた数の 差', [[3, 1], [4, 2], [5, 4], [6, 5]], ['それぞれの 数を 2回 かけて みよう。', '9 と 1、16 と 4、25 と 16。'], 'それぞれを 2回 かけた 数の 差です。6×6−5×5＝11（和と 差を かけても 同じ：11×1）。'),
    R('R11', 3, 'かけて 足す', [[1, 2], [2, 3], [3, 5], [4, 6]], ['かけた 数と、足した 数を、両方 作って みよう。', '2 と 3、6 と 5、15 と 8。'], '「2つを かけた 数」と「2つを 足した 数」の 合計です。4×6＋4＋6＝34。'),
    R('R12', 3, 'かけて 和を 引く', [[3, 4], [5, 2], [6, 3], [7, 5]], ['かけ算より 小さい。どれだけ 小さい？', '12−5＝7、10−3＝7、18−9＝9。引いた 数は 2つの 和。'], '2つを かけた 数から、2つを 足した 数を 引いています。7×5−(7＋5)＝23。'),
    R('R13', 3, '和を 2回 かける', [[1, 1], [1, 2], [2, 3], [3, 4]], ['右の 数は どれも「同じ数どうしの かけ算」。', '4＝2×2、9＝3×3、25＝5×5。'], '2つを 足した 数を、2回 かけています。(3＋4)×(3＋4)＝49。'),
    R('R14', 3, '左の 2倍から 右を 引く', [[5, 3], [4, 6], [7, 2], [9, 8]], ['左の 数を 2倍に してみよう。', '10 と 3、8 と 6、14 と 2。'], '左の 数の 2倍から、右の 数を 引いています。9×2−8＝10。')
  ], SINCE);
})(typeof window !== 'undefined' ? window : globalThis);
