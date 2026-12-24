/* 「くわしく」第11弾：かんたんの 数理・天びん・移動で 図が なかった 40問に 動く 図。確率の 木（tree）も ここ。
 *  tree：根 → 1回目の 枝 → 2回目の 枝。枝の 上に 確率、手順ごとに 枝が のび、最後に 当てはまる 道を 赤く・かけ算の 答えを 右に。
 *  確率は 分数で 計算して、合計が 答えと 同じか 照合（need）。 */
(function (g) {
  'use strict';
  var HI = g.HIRAMEKI, M = HI.more || {}, P = {}, X = HI.explainParts || {}, strip = X.strip;
  (HI.puzzles || []).forEach(function (p) { P[p.id] = p; });
  function ans(id) { var p = P[id]; return p.type === 'choice' ? p.choices[p.answer] : p.answer; }
  function need(id, v) { if (String(ans(id)) !== String(v)) throw new Error(id + '：' + ans(id) + ' ≠ ' + v); }
  function add(id, viz) { var m = M[id]; if (!m) throw new Error('くわしく が ない ' + id); if (m.viz) return; if (viz.at && viz.at.length !== m.steps.length) throw new Error(id + '：at の 数'); if (!viz.at && viz.frames.length !== m.steps.length) throw new Error(id + '：こまの 数'); m.viz = viz; }
  function fr(label, rows) { return { label: label, rows: rows }; }
  function bars(max, frames, at) { var z = { type: 'bars', max: max, frames: frames }; if (at) z.at = at; return z; }
  function rng(a, b) { var r = []; for (var i = a; i <= b; i++) r.push(i); return r; }
  function marks(list, t) { var o = {}; list.forEach(function (i) { o[i] = t; }); return o; }

  /* ---------- 分数 ---------- */
  function gcd(a, b) { while (b) { var t = b; b = a % b; a = t; } return Math.abs(a); }
  function F(n, d) { var k = gcd(n, d); return [n / k, d / k]; }
  function mul(a, b) { return F(a[0] * b[0], a[1] * b[1]); }
  function addF(a, b) { return F(a[0] * b[1] + b[0] * a[1], a[1] * b[1]); }
  function fs(a) { return a[1] === 1 ? String(a[0]) : a[1] + '分の' + a[0]; }
  function ft(a) { return a[1] === 1 ? String(a[0]) : a[0] + '/' + a[1]; }
  /* ---------- 確率の 木 ----------
   * o.first：[{ t: 文字, p: [分子, 分母], kids: [{ t, p, hit }] }]。labels：こまの 説明 4つ（根・1回目・2回目・当てはまる 道）。at：手順 → こま */
  function tree(o, labels, at) {
    var W = 100, Hh = 60, leaves = []; o.first.forEach(function (a, i) { (a.kids || []).forEach(function (k, j) { leaves.push([i, j]); }); });
    var nL = Math.max(leaves.length, o.first.length), sp = (Hh - 4) / nL, bw1 = 18, bw2 = 20, bh = Math.min(8, sp * 0.8);
    var ly = {}; leaves.forEach(function (l, k) { ly[l[0] + '_' + l[1]] = 2 + sp * (k + 0.5); });
    var fy = o.first.map(function (a, i) { var ys = (a.kids || []).map(function (k, j) { return ly[i + '_' + j]; }); return ys.length ? (ys[0] + ys[ys.length - 1]) / 2 : 2 + sp * (i + 0.5); });
    var ry = Hh / 2, R = [1, ry - bh / 2, 11, bh], X1 = 30, X2 = 64, total = [0, 1];
    function seg(x1, y1, x2, y2, cls) { var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy), cx = (x1 + x2) / 2, cy = (y1 + y2) / 2; return [cx - L / 2, cy - 0.45, L, 0.9, '', 'seg tl' + (cls || ''), Math.atan2(dy, dx) * 180 / Math.PI]; }
    function lab(x1, y1, x2, y2, t) { var mx = (x1 + x2) / 2, my = (y1 + y2) / 2; return [mx - 6, Math.max(0, my - 4.6), 12, 4, t, 'txt', 0, 3.4]; }
    var frames = [0, 1, 2, 3].map(function (st) {
      var it = { r: R.concat([o.root || 'はじめ', 'box', 0, 3.6]) };
      if (st >= 1) o.first.forEach(function (a, i) {
        var hitA = st >= 3 && (a.kids ? a.kids.some(function (k) { return k.hit; }) : a.hit);
        it['s' + i] = seg(R[0] + R[2], ry, X1, fy[i], hitA ? ' k' : ''); it['p' + i] = lab(R[0] + R[2], ry, X1, fy[i], ft(a.p));
        it['a' + i] = [X1, fy[i] - bh / 2, bw1, bh, a.t, 'box' + (st >= 3 && !a.kids && a.hit ? ' ans' : ''), 0, 3.4];
        if (st >= 3 && !a.kids && a.hit) it['v' + i] = [X1 + bw1 + 1, fy[i] - 3, 18, 6, '＝' + ft(a.p), 'txt k', 0, 3.6];
        if (st >= 2) (a.kids || []).forEach(function (k, j) {
          var y = ly[i + '_' + j], h = st >= 3 && k.hit;
          it['s' + i + '_' + j] = seg(X1 + bw1, fy[i], X2, y, h ? ' k' : ''); it['p' + i + '_' + j] = lab(X1 + bw1, fy[i], X2, y, ft(k.p));
          it['b' + i + '_' + j] = [X2, y - bh / 2, bw2, bh, k.t, 'box' + (h ? ' ans' : ''), 0, 3.4];
          if (h) it['v' + i + '_' + j] = [X2 + bw2 + 0.5, y - 3, 15, 6, ft(mul(a.p, k.p)), 'txt k', 0, 3.4];
        });
      });
      return { label: labels[st], items: it };
    });
    o.first.forEach(function (a) { if (a.kids) a.kids.forEach(function (k) { if (k.hit) total = addF(total, mul(a.p, k.p)); }); else if (a.hit) total = addF(total, a.p); });
    var z = { type: 'scene', box: [W, Hh], frames: frames }; if (at) z.at = at;
    return { viz: z, total: total };
  }
  HI.explainParts.tree = tree;
  function addTree(id, o, labels, at, expect) { var r = tree(o, labels, at); if (expect && fs(r.total) !== expect) throw new Error(id + '：木の 合計 ' + fs(r.total) + ' ≠ ' + expect); var m = M[id]; if (!m) throw new Error('くわしく が ない ' + id); if (m.viz) return; if (at.length !== m.steps.length) throw new Error(id + '：at'); m.viz = r.viz; }

  /* ---------- 確率の 木を つける 問題 ---------- */
  need('A186', '3分の1');
  addTree('A186', { root: '1こ目', first: [{ t: '赤', p: [1, 2], kids: [{ t: '赤（同じ）', p: [1, 3], hit: 1 }, { t: '白', p: [2, 3] }] }, { t: '白', p: [1, 2], kids: [{ t: '赤', p: [2, 3] }, { t: '白（同じ）', p: [1, 3], hit: 1 }] }] },
    ['1こ目を 取る', '1こ目は 赤か 白（半分ずつ）', '2こ目：残り 3この うち 同じ色は 1こ', '同じ色：1/6＋1/6 ＝ 1/3'], [1, 3, 3], '3分の1');
  need('A142', '10分の7');
  addTree('A142', { root: '1本目', first: [{ t: '当たり', p: [2, 5], kids: [{ t: '当たり', p: [1, 4], hit: 1 }, { t: 'はずれ', p: [3, 4], hit: 1 }] }, { t: 'はずれ', p: [3, 5], kids: [{ t: '当たり', p: [2, 4], hit: 1 }, { t: 'はずれ', p: [2, 4] }] }] },
    ['1本目を 引く', '1本目：当たり 2/5・はずれ 3/5', '2本目：残り 4本から', '少なくとも 1本 当たり ＝ 7/10'], [2, 2, 3], '10分の7');
  need('T158', 1);
  addTree('T158', { root: '袋', first: [{ t: '赤1この 袋', p: [1, 2], kids: [{ t: '赤', p: [1, 1], hit: 1 }] }, { t: '5この 袋', p: [1, 2], kids: [{ t: '赤', p: [2, 5], hit: 1 }, { t: '青', p: [3, 5] }] }] },
    ['袋を えらぶ', 'どちらの 袋も 1/2', '赤1この 袋は かならず 赤、もう一方は 2/5', '赤 ＝ 1/2 ＋ 1/5 ＝ 7/10'], [1, 2, 3, 3], null);
  need('T33', '4分の3');
  addTree('T33', { root: '最初', first: [{ t: '当たり', p: [1, 4], kids: [{ t: '変える→×', p: [1, 1] }] }, { t: 'はずれ', p: [3, 4], kids: [{ t: '変える→○', p: [1, 1], hit: 1 }] }] },
    ['最初に 1つ えらぶ', '最初が 当たり 1/4・はずれ 3/4', '司会者は はずれを 開ける', '変えて 当たる ＝ 3/4'], [1, 1, 2, 3], '4分の3');
  need('T67', '3分の2');
  addTree('T67', { root: 'はじめ', first: [{ t: '白', p: [1, 2], kids: [{ t: '入れた赤を 引く', p: [1, 2] }, { t: '白を 引く', p: [1, 2] }] }, { t: '赤', p: [1, 2], kids: [{ t: '入れた赤', p: [1, 2], hit: 1 }, { t: 'はじめの赤', p: [1, 2], hit: 1 }] }] },
    ['はじめの 玉', '白か 赤（半分ずつ）', '赤い 玉を 入れて 1つ 引く', '赤を 引いた 3つの うち 残りも 赤は 2つ'], [2, 2, 3, 3], null);
  need('A183', '7分の1');
  addTree('A183', { root: '1人目', first: [{ t: '何曜日 でも', p: [1, 1], kids: [{ t: '同じ 曜日', p: [1, 7], hit: 1 }, { t: 'ちがう', p: [6, 7] }] }] },
    ['1人目', '1人目は 何曜日 でも よい', '2人目が 同じに なる のは 1/7', '同じ 曜日 ＝ 1/7'], [1, 2, 3], '7分の1');

  /* ---------- 数理（かんたん） ---------- */
  add('A13', bars(37, [fr('1試合で 1チーム 消える', [['チーム', [['のこり 36', 36, 0], ['−1', 1, 1]]]]), fr('優勝 1チーム だけ 残す → 36チーム 負ける', [['チーム', [['負け 36', 36, 1], ['優勝', 1, 0]]]]), fr('36試合', [['チーム', [['36試合', 36, 1], ['優勝', 1, 0]]]])]));
  add('A04', strip(['1人', '2人', '…', '12人'], [{ label: '1人が 出すのは n−1 枚', mark: { 0: '11枚', 1: '11枚', 3: '11枚' } }, { label: '12×11 ＝ 132', hl: [0, 1, 2, 3], mark: { 0: '11枚', 1: '11枚', 3: '11枚' } }, { label: '12人', ans: [0, 1, 2, 3] }]));
  add('A20', strip(rng(1, 6).map(String), [{ label: '1回 割ると 1かけら ふえる', hl: [0, 1], gap: { 0: '✂' } }, { label: '24かけら → 23回', hl: rng(0, 5), gap: { 0: '✂', 1: '✂', 2: '✂', 3: '✂', 4: '✂' } }, { label: 'どう 割っても 23回', ans: rng(0, 5), gap: { 0: '✂', 1: '✂', 2: '✂', 3: '✂', 4: '✂' } }]));
  add('A146', strip(['千', '百', '十', '一'], [{ label: '千 9通り・百 10通り', text: { 0: 'a', 1: 'b' }, hl: [0, 1], mark: { 0: '9通り', 1: '10通り' } }, { label: '十・一は 逆に ならべる だけ', text: { 0: 'a', 1: 'b', 2: 'b', 3: 'a' }, hl: [2, 3] }, { label: '9×10 ＝ 90こ', text: { 0: 'a', 1: 'b', 2: 'b', 3: 'a' }, ans: rng(0, 3) }]));
  add('A150', strip(rng(1, 12).map(String), [{ label: '1＋12、2＋11 …', a: [0, 11], b: [1, 10] }, { label: '13 の 組が 6つ', a: [0, 11, 2, 9, 4, 7], b: [1, 10, 3, 8, 5, 6] }, { label: '13×6 ＝ 78', ans: rng(0, 11) }]));
  add('A154', strip(['?', '?', '?'], [{ label: 'まん中 ＝ 78÷3 ＝ 26', text: { 1: '26' }, hl: [1] }, { label: '2ずつ：24・26・28', text: { 0: '24', 1: '26', 2: '28' }, hl: [0, 2] }, { label: 'いちばん 大きい 28', text: { 0: '24', 1: '26', 2: '28' }, ans: [2] }]));
  add('A160', strip(['委員長', '副'], [{ label: '委員長：5通り', mark: { 0: '5通り' }, hl: [0] }, { label: '副：残り 4人 → 4通り', mark: { 0: '5通り', 1: '4通り' }, hl: [1] }, { label: '5×4 ＝ 20通り', mark: { 0: '5通り', 1: '4通り' }, ans: [0, 1] }]));
  add('A162', strip(['2×6', '6×2', '3×4', '4×3'], [{ label: '12 ＝ 2×6 ＝ 3×4', hl: [0, 2] }, { label: '大小を 入れかえる', hl: [0, 1, 2, 3] }, { label: '4通り', ans: rng(0, 3) }]));
  add('A180', strip(['1辺', 'だん', '全部'], [{ label: '6÷2 ＝ 1辺 3こ', text: { 0: '3' }, hl: [0] }, { label: '1だん 3×3 ＝ 9こ', text: { 0: '3', 1: '9' }, hl: [1] }, { label: '9×3 ＝ 27こ', text: { 0: '3', 1: '9', 2: '27' }, ans: [2] }]));
  add('A181', bars(30, [fr('1回ずつ：6×5÷2 ＝ 15', [['試合', [['15', 15, 1]]]]), fr('ホームと アウェー で 2回', [['試合', [['15', 15, 0], ['15', 15, 1]]]]), fr('30試合', [['試合', [['30', 30, 1]]]])]));
  add('A182', strip(['500', '100', '10', '10', '10', '1', '1', '1'], [{ label: 'おつり 633円', hl: [] }, { label: '大きい コインから', hl: [0, 1, 2, 3, 4], mark: { 0: '133', 1: '33', 4: '3' } }, { label: '8まい', ans: rng(0, 7) }]));
  add('A210', strip(['1×36', '2×18', '3×12', '4×9', '6×6'], [{ label: '小さい 方を 1 から', hl: rng(0, 4) }, { label: '6 を こえると 入れかえ', hl: [4], mark: { 4: 'ここまで' } }, { label: '5通り', ans: rng(0, 4) }]));
  add('A213', bars(200, [fr('200÷7 ＝ 28 あまり 4', [['200', [['7×28＝196', 196, 1], ['4', 4, 0]]]]), fr('7×1 〜 7×28', [['200', [['28こ', 196, 1], ['4', 4, 0]]]]), fr('28こ', [['200', [['28こ', 196, 1], ['4', 4, 0]]]])]));
  add('A220', strip(rng(1, 10).map(String), [{ label: '1＋10、2＋9 … どれも 11', a: [0, 9], b: [1, 8] }, { label: '11 が 5組', a: [0, 9, 2, 7, 4, 5], b: [1, 8, 3, 6] }, { label: '11×5 ＝ 55本', ans: rng(0, 9) }]));
  add('A222', bars(999, [fr('999 ÷ 7 ＝ 142 あまり 5', [['999', [['7×142', 994, 0], ['5', 5, 1]]]]), fr('999 − 5 ＝ 994', [['999', [['994', 994, 1], ['−5', 5, 0]]]]), fr('994 ＝ 7×142', [['999', [['994', 994, 1], ['', 5, 0]]]])]));
  add('A223', strip(['千', '百', '十', '一'], [{ label: '上から 9・8・7', text: { 0: '9', 1: '8', 2: '7' }, hl: [0, 1, 2] }, { label: '一の位は 奇数：9・7 は 使った → 5', text: { 0: '9', 1: '8', 2: '7', 3: '5' }, hl: [3] }, { label: '9875', text: { 0: '9', 1: '8', 2: '7', 3: '5' }, ans: rng(0, 3) }]));
  add('A224', bars(852, [fr('いちばん 大きい 852', [['大', [['852', 852, 0]]], ['小', [['', 0, 0]]]]), fr('いちばん 小さい 258', [['大', [['852', 852, 0]]], ['小', [['258', 258, 0]]]]), fr('差 594', [['大', [['258', 258, 0], ['594', 594, 1]]], ['小', [['258', 258, 0]]]])]));
  add('A225', strip(['11', '22', '33', '44', '55', '66', '77', '88', '99'], [{ label: 'どれも 11 の 倍数', hl: rng(0, 8) }, { label: '11 いがいは 11×何か', dim: rng(1, 8) }, { label: '素数は 11 だけ', ans: [0], dim: rng(1, 8) }]));
  add('A240', strip(['大', '中', '小'], [{ label: '1・1・2 の 組 だけ', text: { 0: '1', 1: '1', 2: '2' } }, { label: '2 が どこか', text: { 0: '2', 1: '1', 2: '1' }, hl: [0] }, { label: '3通り', text: { 0: '?', 1: '?', 2: '?' }, ans: [0, 1, 2], mark: { 0: '2?', 1: '2?', 2: '2?' } }]));
  add('A41', strip(['12', '20', '24', '36', '40', '48', '60'], [{ label: 'バス：12・24・36・48・60', a: [0, 2, 3, 5, 6] }, { label: '電車：20・40・60', a: [0, 2, 3, 5, 6], b: [1, 4, 6] }, { label: '60分後に そろう', a: [0, 2, 3, 5], b: [1, 4], ans: [6] }]));
  add('A60', strip(['水', '木', '金', '土', '日', '月', '火'], [{ label: '1000 ＝ 7×142 ＋ 6', hl: [0] }, { label: '994日後も 水曜', hl: [0], mark: { 0: '994日後' } }, { label: '6日 進んで 火曜', ans: [6], mark: { 0: '994', 6: '1000' } }]));
  add('A70', bars(365, [fr('1月1日 → 12月31日 は 364日', [['日', [['364日', 364, 0], ['', 1, 0]]]]), fr('364 ＝ 7×52', [['日', [['52週間', 364, 1], ['', 1, 0]]]]), fr('同じ 木曜日', [['日', [['52週間', 364, 1], ['木', 1, 0]]]])]));
  add('A81', strip(['1', '2', '□', '4', '5'], [{ label: '1＋2＋4＋5 ＝ 12', hl: [0, 1, 3, 4] }, { label: '12＋□ ＝ 18 → □ ＝ 6', text: { 2: '6' }, hl: [2] }, { label: '12645 ＝ 9×1405', text: { 2: '6' }, ans: rng(0, 4) }]));
  add('A82', strip(['9', '10', '11'], [{ label: '10×10×10 ＝ 1000', text: { 0: '10', 2: '10' }, hl: [0, 1, 2] }, { label: '9×10×11 ＝ 990', hl: [0, 1, 2] }, { label: 'まん中 10', ans: [1] }]));
  add('A83', strip(['2', '?', '?', '2'], [{ label: '20□□ → 2002 だけ', text: { 1: '0', 2: '0' }, dim: rng(0, 3) }, { label: '21□□ → 後ろは 12', text: { 1: '1', 2: '1' }, hl: [1, 2] }, { label: '2112年', text: { 1: '1', 2: '1' }, ans: rng(0, 3) }]));
  add('A84', strip(['AB', 'C', 'D', 'E'], [{ label: '[AB] を 1つと 見て 4つ ならべる：24', hl: [0] }, { label: '中は AB か BA', text: { 0: 'BA' }, hl: [0] }, { label: '24×2 ＝ 48通り', ans: rng(0, 3) }]));
  add('A87', bars(156, [fr('1〜12 で 78回', [['1日', [['午前 78', 78, 1]]]]), fr('午後も 78回', [['1日', [['午前 78', 78, 0], ['午後 78', 78, 1]]]]), fr('156回', [['1日', [['156回', 156, 1]]]])]));
  add('A88', strip(['35', '36', '37'], [{ label: '36×36 ＝ 1296 が 近い', hl: [1] }, { label: '36×37 ＝ 1332', hl: [1, 2] }, { label: '小さい 方 36', ans: [1] }]));
  add('A91', strip(['15', '30', '45'], [{ label: '15 の 倍数', hl: [0, 1, 2] }, { label: '30 は 6 でも 10 でも わりきれる', hl: [1], mark: { 1: '6・10 ○' } }, { label: '30秒後', ans: [1] }]));
  add('A110', strip(['親', '人', '中', '薬', '小'], [{ label: '指 1本 2通り', mark: { 0: '×2' }, hl: [0] }, { label: '2×2×2×2×2', mark: marks(rng(0, 4), '×2'), hl: rng(0, 4) }, { label: '32通り', ans: rng(0, 4) }]));
  add('A114', strip(['?', '?', '20', '?', '?'], [{ label: 'まん中 ＝ 100÷5 ＝ 20', hl: [2] }, { label: '18・19・20・21・22', text: { 0: '18', 1: '19', 3: '21', 4: '22' }, hl: rng(0, 4) }, { label: 'いちばん 小さい 18', text: { 0: '18', 1: '19', 3: '21', 4: '22' }, ans: [0] }]));

  /* ---------- 天びん・移動（かんたん） ---------- */
  add('S61', bars(6, [fr('左：2こ × 3 ＝ 6', [['左', [['2×3＝6', 6, 0]]], ['右', [['', 0, 0]]]]), fr('右：□ × 2 ＝ 6 → 3こ', [['左', [['6', 6, 0]]], ['右', [['3×2＝6', 6, 1]]]]), fr('つりあう', [['左', [['6', 6, 0]]], ['右', [['6', 6, 1]]]])]));
  add('S62', strip(['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA'], [{ label: 'ならび方は 6通り', hl: rng(0, 5) }, { label: 'A＞B・C＞B だと 2つ 残る', hl: [0, 4], dim: [1, 2, 3, 5] }, { label: '2回の 結果は 4通り → 3回 いる', ans: rng(0, 5) }], null, { fs: 3.6 }));
  add('S32', bars(550, [fr('1こ：350g・2こ：550g', [['1こ', [['350', 350, 0]]], ['2こ', [['550', 550, 0]]]]), fr('ちがい 200g ＝ りんご 1こ', [['1こ', [['350', 350, 0]]], ['2こ', [['350', 350, 0], ['200', 200, 1]]]]), fr('ずれ 150g', [['1こ', [['ずれ 150', 150, 1], ['200', 200, 0]]], ['2こ', [['ずれ 150', 150, 1], ['200', 200, 0], ['200', 200, 0]]]])]));
  add('S37', bars(6000, [fr('左：30 × 200 ＝ 6000', [['左', [['6000', 6000, 0]]], ['右', [['', 0, 0]]]]), fr('右：40 × □ ＝ 6000', [['左', [['6000', 6000, 0]]], ['右', [['40×150', 6000, 1]]]]), fr('□ ＝ 150cm', [['左', [['6000', 6000, 0]]], ['右', [['6000', 6000, 1]]]])]));
  add('M61', strip(['↗', '↗', '↗', '↗', '→', '→', '→'], [{ label: 'ななめ 4回：右4・上4', hl: [0, 1, 2, 3] }, { label: 'あと 右に 3回', hl: [4, 5, 6] }, { label: '右へ 7ます → 7回', ans: rng(0, 6) }]));
  add('M90', strip(['6', '6', '3'], [{ label: '2回 では 12段 まで', hl: [0, 1], dim: [2] }, { label: '6＋6＋3 ＝ 15', hl: [0, 1, 2] }, { label: '3回', ans: [0, 1, 2] }]));
  add('M02', strip(['白', '黒', '白', '黒'], [{ label: 'となりは 色が ちがう → 奇数手', hl: [0, 1] }, { label: '1手 では とどかない', hl: [0], dim: [1] }, { label: '3手で 行ける', ans: [1], mark: { 1: '3手' } }]));
  add('M11', strip(['1', '2', '4', '8', '5', '10'], [{ label: '10 の 前は 5（×2）', hl: [4, 5], mark: { 5: '×2' } }, { label: '5 の 前は 8（−3）', hl: [3, 4], mark: { 4: '−3', 5: '×2' } }, { label: '1→2→4→8→5→10：5回', ans: rng(0, 5), mark: { 1: '×2', 2: '×2', 3: '×2', 4: '−3', 5: '×2' } }]));
})(typeof window !== 'undefined' ? window : globalThis);
