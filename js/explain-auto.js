/* 「くわしく」を 規則から 自動で 作る（数のならび・仲間はずれの数・図形マトリクス・図形のならび・仲間はずれの図形・概算）。
 *  問題の 規則（rule / attrs / model）を そのまま 使うので、数・図は 問題と かならず 合う（作った 答え ≠ 問題の answer なら 例外 → verify.js で NG）。
 *  js/explain.js・explain2.js で 手で 書いた ものが ある 問題は、そちらを 使う（ここでは 上書きしない）。
 *  図：scene（数の 箱・差の 吹き出し）／ tiles（図形の ます。強調・下の 名前）／ bars（概算の「けた」） */
/* ---------- 字幕（自動で 再生の 図の 中の 短い 説明）：caps が ない 手順は、文から 作る。app.js と verify.js が 使う ---------- */
(function (g) {
  'use strict';
  var HI = g.HIRAMEKI;
  HI.autoCap = function autoCap(t, info) {
    t = String(t || '').replace(/\s+/g, ' ').trim();
    var fit = function (x) { return x.length <= 25; }, mm;
    /* 部品が 作る 決まった 文の 形 */
    if (/^ます 全体を 見て/.test(t)) return '変わって いる ところを さがす';
    if ((mm = t.match(/^差は (.+?) と どんどん 大きく なる/))) return '差が どんどん 大きく なる → 何倍？';
    if ((mm = t.match(/^計算が((?:「[^」]+」)+)の 順に くり返されて いる/)) && fit(mm[1] + 'の くり返し')) return mm[1] + 'の くり返し';
    if ((mm = t.match(/^(\d+)L の バケツから (\d+)L の バケツへ (\d+)L 移す.*?→ (.+?)。?$/))) { var am = (mm[4].match(/に (\d+)L/g) || []).map(function (q) { return q.replace(/\D/g, ''); }); return mm[1] + 'L → ' + mm[2] + 'L へ ' + mm[3] + 'L。いま ' + am.join('・'); }
    if (/^組み立てた 箱を 上から 見た 形に/.test(t)) return '箱を 上から 見た 形に ならべる';
    if (/^向かいあうのは「底と ふた」/.test(t)) return '向かいあう 3組を 同じ 色に';
    if ((mm = t.match(/^(\S+)は (\S+)の かべなので、向かいあうのは (\S+)の かべの (\S+?)。?$/))) return mm[1] + '（' + mm[2] + '）の 向かいは ' + mm[4] + '（' + mm[3] + '）';
    var ss = t.replace(/。/g, '。\n').split('\n').map(function (x) { return x.replace(/。$/, '').trim(); }).filter(Boolean);
    ss = ss.map(function (x) { var y = x, z; do { z = y; y = y.replace(/（[^（）]*）/g, ''); } while (y !== z); y = y.replace(/\s+/g, ' ').trim(); return y.length >= 4 ? y : x; });
    /* 「見出し：中身」の 形は、中身だけで 入るなら 中身 */
    ss = ss.map(function (x) { if (fit(x)) return x; var ks = [x.indexOf('：'), x.lastIndexOf('：')]; for (var j = 0; j < 2; j++) { var k = ks[j]; if (k > 0) { var r = x.slice(k + 1).trim(); if (r.length >= 4 && fit(r)) return r; } } return x; });
    var key = function (x) { return /[＝=→]|[0-9０-９]/.test(x); };
    var eq = ss.filter(function (x) { return /[＝=→]/.test(x) && fit(x); });
    if (eq.length) return eq[eq.length - 1];
    if (ss.length && fit(ss[0])) return ss[0];
    var short = ss.filter(fit).filter(key); if (short.length) return short[short.length - 1];
    /* 長い 文：「、」で 区切った 部分から、式・数の ある ものを */
    var parts = []; ss.forEach(function (x) { x.split('、').forEach(function (c) { c = c.trim(); if (c) parts.push(c); }); });
    var pe = parts.filter(function (c) { return fit(c) && c.length >= 6 && /[＝=→]/.test(c); }); if (pe.length) return pe[pe.length - 1];
    pe = parts.filter(function (c) { return c.length <= 32 && c.length >= 6 && /[＝=→]/.test(c); }); if (pe.length) return pe[pe.length - 1];
    var pd = parts.filter(function (c) { return fit(c) && c.length >= 8 && /[0-9０-９]/.test(c); }); if (pd.length) return pd[0];
    var x = ss[0] || t, k = x.lastIndexOf('、', 23);
    if (info) info.cut = true; /* 切った（verify.js が 数える。caps を 書いて 0 に する） */
    return (k >= 6 ? x.slice(0, k) : x.slice(0, 23)) + '…';
  };
})(typeof window !== 'undefined' ? window : globalThis);

(function (g) {
  'use strict';
  var H = g.HL, HI = g.HIRAMEKI, M = HI.more = HI.more || {};
  function sign(x) { return x >= 0 ? '＋' + x : '−' + (-x); }
  function join(a) { return a.join('、'); }
  function digits(x) { return String(x).length; }

  /* ---------- 数の 箱の 図（scene）：上に 数、下に 差・計算の 吹き出し（行ごとに 出てくる） ---------- */
  /* nums：見せる数＋答え／rows：[{ at: 'gap'|'item', labels: [..]（gap は n−1 こ、item は n こ。'' は なし）, cls }]／plan：こまごとに [見せる 行の 数, 答えを 出すか, 強調する 箱の 番号…] */
  function numScene(nums, rows, plan, labels, colorOf) {
    var n = nums.length, W = 100, slot = W / n, bw = slot * 0.86, md = 1;
    nums.forEach(function (x) { md = Math.max(md, digits(x)); });
    rows.forEach(function (r) { r.labels.forEach(function (s) { md = Math.max(md, Math.ceil(String(s).length * 0.75)); }); });
    var fs = Math.min(6, bw / (md * 0.62)), bh = Math.max(8, fs * 1.7), rh = Math.max(7, fs * 1.5), Hh = bh + 4 + rows.length * (rh + 2) + 2;
    var frames = plan.map(function (pl, fi) {
      var it = {};
      nums.forEach(function (x, i) {
        var last = i === n - 1, show = !last || pl[1];
        it['n' + i] = [i * slot + (slot - bw) / 2, 1, bw, bh, show ? x : '？', 'box' + (last ? (pl[1] ? ' ans' : ' q') : '') + (pl[2] && pl[2].indexOf(i) >= 0 ? ' hl' : '') + (colorOf ? ' c' + colorOf(i) : ''), 0, fs];
      });
      rows.forEach(function (r, ri) {
        if (ri >= pl[0]) return;
        var y = bh + 3 + ri * (rh + 2);
        r.labels.forEach(function (s, i) {
          if (s === '' || s == null) return;
          if (r.at === 'gap' && i === r.labels.length - 1 && !pl[1] && !r.keep) return; /* 最後の 差は 答えと いっしょに 出す */
          if (r.at === 'item' && i >= n - (r.pre || 1) && !pl[1]) return;
          var x = r.at === 'gap' ? (i + 1) * slot - bw / 2 : i * slot + (slot - bw) / 2;
          it['r' + ri + '_' + i] = [x, y, bw, rh, s, 'dif' + (r.cls ? ' ' + r.cls : '') + ((r.at === 'gap' ? i === r.labels.length - 1 : i >= n - (r.pre || 1)) ? ' new' : ''), 0, fs * 0.92];
        });
      });
      return { label: labels[fi], items: it };
    });
    return { type: 'scene', box: [W, +Hh.toFixed(1)], frames: frames };
  }
  function D(a) { var d = []; for (var i = 1; i < a.length; i++) d.push(a[i] - a[i - 1]); return d; }

  /* ---------- 数のならび ---------- */
  function seqMore(p) {
    var rule = p.rule, k = rule[0], t = H.seq(rule, p.show + 1), n = t.length, A = t[n - 1], sh = t.slice(0, n - 1), last = sh[sh.length - 1];
    if (A !== p.answer) throw new Error('seq：' + A + ' ≠ ' + p.answer);
    var rows = [], steps, idea, note = null, color = null, i, plan, lab;
    var d1 = D(t), d2 = D(d1), d3 = D(d2);
    var ex = function (arr) { return arr.slice(0, Math.min(arr.length, 5)).join('・') + (arr.length > 5 ? '…' : ''); };
    function std(r1, idea0, s1, s2, s3) { /* 1行の 吹き出し：見る → 気づく → 答え */
      rows = [r1]; idea = idea0; steps = [s1, s2, s3];
      plan = [[0, 0], [1, 0], [1, 1, [n - 1]]]; lab = ['ならびを 見る：最後は ？', s2.replace(/。$/, ''), '答え：' + A];
    }
    switch (k) {
      case 'arith':
        std({ at: 'gap', labels: d1.map(sign) }, 'となりどうしの 差（ひき算）を 調べる。', 'となりどうしの 差を 調べる：' + join(D(sh).map(sign)) + '。', 'いつも ' + sign(rule[2]) + '。同じ 数ずつ ' + (rule[2] > 0 ? 'ふえて' : 'へって') + ' いる。', '次は ' + last + ' ' + sign(rule[2]) + ' ＝ ' + A + '。'); break;
      case 'geom':
        std({ at: 'gap', labels: d1.map(function () { return '×' + rule[2]; }) }, '差が どんどん 大きく なる ときは、かけ算（何倍か）を 調べる。', '差は ' + join(D(sh).map(sign)) + ' と どんどん 大きく なる → 何倍に なって いるかを 見る。', 'どの 数も 前の 数の ' + rule[2] + '倍（' + sh[0] + '×' + rule[2] + '＝' + sh[1] + '）。', '次は ' + last + '×' + rule[2] + ' ＝ ' + A + '。'); break;
      case 'muladd':
        std({ at: 'gap', labels: d1.map(function () { return '×' + rule[2] + (rule[3] ? sign(rule[3]) : ''); }) }, '「何倍か して、少し 足す（引く）」を 調べる。', '差は ' + join(D(sh).map(sign)) + '。2倍・3倍…に 近い ふえ方。', 'どの 数も「前の 数 ×' + rule[2] + ' ' + sign(rule[3]) + '」（' + sh[1] + '×' + rule[2] + sign(rule[3]) + '＝' + sh[2] + '）。', '次は ' + last + '×' + rule[2] + sign(rule[3]) + ' ＝ ' + A + '。'); break;
      case 'altops':
        std({ at: 'gap', labels: d1.map(function (_, j) { var o = rule[2][j % rule[2].length]; return (o[0] === '*' ? '×' : o[1] < 0 ? '' : '＋') + (o[0] === '*' ? o[1] : o[1] < 0 ? '−' + (-o[1]) : o[1]); }) }, '1つの 計算では 合わない ときは、2種類の 計算が 交互に くり返されて いないか 見る。', 'となりの 数への 変わり方を 1つずつ 見る。', '計算が「' + rule[2].map(function (o) { return (o[0] === '*' ? '×' : o[1] < 0 ? '−' : '＋') + Math.abs(o[1]); }).join('」「') + '」の 順に くり返されて いる。', '次は 「' + (function () { var o = rule[2][(n - 2) % rule[2].length]; return (o[0] === '*' ? '×' : o[1] < 0 ? '−' : '＋') + Math.abs(o[1]); })() + '」の 番：' + last + ' → ' + A + '。'); break;
      case 'diffprimes':
        std({ at: 'gap', labels: d1.map(sign) }, 'となりどうしの 差を 調べて、差の ならびに 名前が つかないか 考える。', 'となりどうしの 差：' + join(D(sh).map(sign)) + '。', '差が 2・3・5・7・11… と 素数（1 と 自分でしか わり切れない 数）の じゅんに なって いる。次の 差は ' + d1[d1.length - 1] + '。', '次は ' + last + '＋' + d1[d1.length - 1] + ' ＝ ' + A + '。'); break;
      case 'digsum':
        std({ at: 'gap', labels: sh.map(function (x) { return '＋' + String(x).split('').join('+'); }) }, '差が ふぞろいな ときは、前の 数の「数字」に 目を むける。', 'となりどうしの 差：' + join(D(sh).map(sign)) + '。ふぞろい。', '差は、前の 数の 各位の 数字を 足した 数（' + sh[1] + ' → ' + String(sh[1]).split('').join('＋') + '＝' + d1[1] + ' ふえる）。', '次は ' + last + '＋(' + String(last).split('').join('＋') + ') ＝ ' + A + '。'); break;
      case 'quad': case 'tri':
        rows = [{ at: 'gap', labels: d1.map(sign) }, { at: 'item', pre: 2, labels: [''].concat(d2.map(function (x) { return '(' + sign(x) + ')'; })).concat(['']), cls: 'd2' }];
        idea = '差が そろわない ときは、「差の 差」を 調べる。';
        steps = ['となりどうしの 差：' + join(D(sh).map(sign)) + '。そろって いない。', '差の ならび ' + ex(D(sh)) + ' は、' + sign(d2[0]) + ' ずつ 変わって いる（差の 差が いつも ' + sign(d2[0]) + '）。', '次の 差は ' + d1[d1.length - 2] + sign(d2[0]) + '＝' + d1[d1.length - 1] + '。次は ' + last + sign(d1[d1.length - 1]) + ' ＝ ' + A + '。'];
        plan = [[1, 0], [2, 0], [2, 1, [n - 1]]]; lab = ['差を 書く', '差の 差は いつも ' + sign(d2[0]), '答え：' + A];
        if (k === 'tri') note = '1、1＋2、1＋2＋3 … と 足して いく 数（三角数）' + (rule[1] ? 'に ' + rule[1] + ' を 足した もの' : '') + 'です。';
        break;
      case 'cubic':
        rows = [{ at: 'gap', labels: d1.map(sign) }, { at: 'item', pre: 2, labels: [''].concat(d2.map(function (x) { return '(' + sign(x) + ')'; })).concat(['']), cls: 'd2' }];
        idea = '差 → 差の 差 → その また 差 と、そろうまで 下へ 調べる。';
        steps = ['となりどうしの 差：' + join(D(sh).map(sign)) + '。', '差の 差：' + join(D(D(sh)).map(sign)) + '。まだ そろわない。', 'その また 差は いつも ' + sign(d3[0]) + '。だから 差の 差は ' + d2[d2.length - 2] + sign(d3[0]) + '＝' + d2[d2.length - 1] + '、次の 差は ' + d1[d1.length - 2] + sign(d2[d2.length - 1]) + '＝' + d1[d1.length - 1] + '。', '次は ' + last + sign(d1[d1.length - 1]) + ' ＝ ' + A + '。'];
        plan = [[1, 0], [2, 0], [2, 0], [2, 1, [n - 1]]]; lab = ['差を 書く', '差の 差', '差の 差の 差は いつも ' + sign(d3[0]), '答え：' + A];
        break;
      case 'fib': case 'trib': case 'prod':
        var m = k === 'trib' ? 3 : 2, op = k === 'prod' ? '×' : '＋';
        rows = [{ at: 'item', labels: t.map(function (_, j) { return j < m ? '' : t.slice(j - m, j).join(op); }) }];
        idea = '差でも 倍でも ない ときは、「前の ' + m + 'つ」を ' + (k === 'prod' ? 'かけて' : '足して') + ' みる。';
        steps = ['差は ' + join(D(sh).map(sign)) + '。そろわない。', (m + 1) + '番目から、どの 数も「前の ' + m + 'つ」を ' + (k === 'prod' ? 'かけた' : '足した') + ' 数（' + t.slice(0, m).join(op) + '＝' + t[m] + '）。', '次は ' + t.slice(n - 1 - m, n - 1).join(op) + ' ＝ ' + A + '。'];
        plan = [[0, 0], [1, 0], [1, 1, [n - 1]]]; lab = ['ならびを 見る', '前の ' + m + 'つを ' + (k === 'prod' ? 'かける' : '足す'), '答え：' + A];
        break;
      case 'alt':
        color = function (j) { return j % 2 ? 'b' : 'a'; };
        rows = [{ at: 'item', labels: t.map(function (_, j) { return j < 2 ? '' : sign(t[j] - t[j - 2]); }) }];
        var ev = sh.filter(function (_, j) { return j % 2 === 0; }), od = sh.filter(function (_, j) { return j % 2 === 1; });
        idea = 'ふえたり へったり 行ったり 来たり する ときは、1つおきに 見る。';
        steps = ['となりどうしの 差は ' + join(D(sh).map(sign)) + '。そろわない。', '1・3・5…番目（だいだい色）：' + ev.join('・') + '。' + sign(rule[2]) + ' ずつ。', '2・4・6…番目（水色）：' + od.join('・') + '。' + sign(rule[4]) + ' ずつ。', '答えは ' + n + '番目 なので ' + ((n - 1) % 2 ? '水色' : 'だいだい色') + 'の つづき：' + t[n - 3] + sign(t[n - 1] - t[n - 3]) + ' ＝ ' + A + '。'];
        plan = [[0, 0], [1, 0, sh.map(function (_, j) { return j; }).filter(function (j) { return j % 2 === 0; })], [1, 0, sh.map(function (_, j) { return j; }).filter(function (j) { return j % 2 === 1; })], [1, 1, [n - 1]]];
        lab = ['色で 2つの ならびに 分ける', '1つおき（だいだい色）は ' + sign(rule[2]) + ' ずつ', '1つおき（水色）は ' + sign(rule[4]) + ' ずつ', '答え：' + A];
        break;
      default: /* 「n番目の 数＝式」の ならび：箱の 下に 式を 書く */
        var f = null, desc = '';
        var fb = [1, 1]; for (i = 2; i < n; i++) fb.push(fb[i - 1] + fb[i - 2]);
        var PR = []; for (var q = 2; PR.length < 40; q++) if (H.isPrime(q)) PR.push(q);
        var kk = rule[1] || 0;
        if (k === 'sq') { f = function (j) { return (j + 1) + '×' + (j + 1) + (kk ? sign(kk) : ''); }; desc = '1×1、2×2、3×3 … と 同じ 数を 2回 かけた 数（平方数）' + (kk ? 'に ' + sign(kk) : '') + '。'; }
        else if (k === 'cube') { f = function (j) { return (j + 1) + '×' + (j + 1) + '×' + (j + 1) + (kk ? sign(kk) : ''); }; desc = '同じ 数を 3回 かけた 数（立方数）' + (kk ? 'に ' + sign(kk) : '') + '。'; }
        else if (k === 'nn1') { f = function (j) { return (j + 1) + '×' + (j + 1 + kk); }; desc = '「n番目 × (n＋' + kk + ')」：となりあう 数の かけ算。'; }
        else if (k === 'npow2') { f = function (j) { return (j + 1) + '×' + Math.pow(2, j + 1); }; desc = '「n番目 × 2 を n回 かけた 数」（1×2、2×4、3×8 …）。'; }
        else if (k === 'pow') { f = function (j) { return Math.pow(rule[1], j + 1) + (rule[2] ? sign(rule[2]) : ''); }; desc = rule[1] + '、' + rule[1] + '×' + rule[1] + '、… と ' + rule[1] + 'を かけて いく 数' + (rule[2] ? 'に ' + sign(rule[2]) : '') + '。'; }
        else if (k === 'fact') { f = function (j) { var s = []; for (var u = 1; u <= j + 1; u++) s.push(u); return j < 3 ? s.join('×') + (kk ? sign(kk) : '') : '…×' + (j + 1) + (kk ? sign(kk) : ''); }; desc = '1、1×2、1×2×3、1×2×3×4 … と かけて いく 数' + (kk ? 'に ' + sign(kk) : '') + '。かける 数が 1つずつ ふえる。'; }
        else if (k === 'primes') { var off = rule[2] || 0, mul = rule[3] || 1; f = function (j) { return (mul > 1 ? mul + '×' : '') + PR[j + off] + (kk ? sign(kk) : ''); }; desc = '素数（1 と 自分でしか わり切れない 数：2・3・5・7・11・13…）を 小さい 順に' + (mul > 1 ? ' ' + mul + '倍して' : '') + (kk ? ' ' + sign(kk) + ' して' : '') + ' ならべた もの。'; }
        else if (k === 'primesq') { f = function (j) { return PR[j] + '×' + PR[j]; }; desc = '素数（2・3・5・7・11…）を 2回 かけた 数。'; }
        else if (k === 'fibsq') { f = function (j) { return fb[j] + '×' + fb[j]; }; desc = '1・1・2・3・5・8…（前の 2つの 和）を それぞれ 2回 かけた 数。'; }
        if (!f) throw new Error('seq：説明の ない 規則 ' + k);
        rows = [{ at: 'item', labels: t.map(function (_, j) { return f(j); }) }];
        idea = '差や 倍で 読めない ときは、「何番目か」と 数の 関係を 調べる。';
        steps = ['差は ' + join(D(sh).map(sign)) + '。そろわない。', '箱の 下に 書いた 式を 見る：' + desc, '次（' + n + '番目）は ' + (f(n - 1) === String(A) ? '' : f(n - 1) + ' ＝ ') + A + '。'];
        if (rows[0].labels.every(function (s, j) { return s === String(t[j]); })) rows[0].labels = t.map(function () { return '素数'; });
        plan = [[0, 0], [1, 0], [1, 1, [n - 1]]]; lab = ['ならびを 見る', '1つずつ 式に 直す', '答え：' + A];
    }
    var viz = numScene(t, rows, plan, lab, color);
    var o = { idea: idea, steps: steps, viz: viz };
    if (note) o.note = note;
    return o;
  }

  /* ---------- 仲間はずれの数 ---------- */
  var PROP_Q = { '偶数': '2 で わり切れる？', '3の倍数': '3 で わり切れる？', '4の倍数': '4 で わり切れる？', '5の倍数': '5 で わり切れる？', '6の倍数': '6 で わり切れる？', '7の倍数': '7 で わり切れる？', '9の倍数': '9 で わり切れる？', '11の倍数': '11 で わり切れる？',
    '素数': '1 と 自分でしか わり切れない（素数）？', '平方数': '同じ 数を 2回 かけた 数（平方数）？', '立方数': '同じ 数を 3回 かけた 数（立方数）？', '2の累乗': '2 を 何回か かけた 数？', '回文': '前から 読んでも 後ろから 読んでも 同じ？', '三角数': '1＋2＋3＋… で できる 数（三角数）？',
    '各桁の和': '各位の 数字を 足すと？', '一の位': 'いちばん 右の 数字は？', '桁数': '何けた？', '各桁の積': '各位の 数字を かけると？', '十の位と一の位の差': '十の位と 一の位の 差は？' };
  function why(prop, x) {
    var r;
    if (prop === '平方数') { r = Math.round(Math.sqrt(x)); return r * r === x ? r + '×' + r : '×'; }
    if (prop === '立方数') { r = Math.round(Math.cbrt(x)); return r * r * r === x ? r + '×' + r + '×' + r : '×'; }
    if (prop === '各桁の和') return String(x).split('').join('+') + '=' + H.numProps[prop](x);
    if (prop === '各桁の積') return String(x).split('').join('×') + '=' + H.numProps[prop](x);
    if (/の倍数$/.test(prop) || prop === '偶数') { var dv = prop === '偶数' ? 2 : parseInt(prop, 10); return x % dv === 0 ? dv + '×' + x / dv : 'あまり ' + x % dv; }
    if (prop === '三角数') { r = Math.round((Math.sqrt(8 * x + 1) - 1) / 2); return r * (r + 1) / 2 === x ? '1〜' + r : '×'; }
    if (prop === '2の累乗') { r = Math.round(Math.log2(x)); return Math.pow(2, r) === x ? '2を' + r + '回' : '×'; }
    if (prop === '素数') { if (H.isPrime(x)) return '素数'; for (var d = 2; d * d <= x; d++) if (x % d === 0) return d + '×' + x / d; return '×'; }
    var v = H.numProps[prop](x); return typeof v === 'boolean' ? (v ? '○' : '×') : String(v);
  }
  function oddMore(p) {
    var f = H.numProps[p.prop], vals = p.nums.map(f), odd = H.oddOut(p.nums);
    if (!f || odd.length !== 1 || odd[0].i !== p.answer) { /* oddOut の 形に よらず、答えだけ たしかめる */
      var ks = {}; vals.forEach(function (v) { ks[v] = (ks[v] || 0) + 1; }); if (ks[vals[p.answer]] !== 1) throw new Error('oddnum：答えが 1つだけ ちがう ものに ならない');
    }
    var lbl = p.nums.map(function (x) { return why(p.prop, x); }), n = p.nums.length;
    var X = p.nums[p.answer];
    var plan = [[0, 0], [1, 0], [1, 0, [p.answer]]];
    var viz = numScene(p.nums, [{ at: 'item', labels: lbl, keep: 1 }], plan.map(function (pl) { return [pl[0], 1, pl[2]]; }), ['5つの 数', '「' + PROP_Q[p.prop] + '」を 1つずつ 調べる', 'ひとつだけ ちがうのは ' + X]);
    viz.frames.forEach(function (fr) { Object.keys(fr.items).forEach(function (k) { fr.items[k][5] = fr.items[k][5].replace(/ ?(ans|new)/g, ''); }); });
    var others = p.nums.filter(function (_, i) { return i !== p.answer; });
    return {
      idea: '形・大きさ だけで なく、「わり切れるか」「数字の 足し算」など いろいろな ものさしで 5つを くらべる。',
      steps: ['5つの 数：' + p.nums.join('・') + '。', '「' + PROP_Q[p.prop] + '」で 調べる（箱の 下）：' + p.nums.map(function (x, i) { return x + '→' + lbl[i]; }).join('、') + '。', others.join('・') + ' は そろって いて、' + X + ' だけ ちがう。答えは ' + X + '。'],
      viz: viz
    };
  }

  /* ---------- 図形（マトリクス・ならび・仲間はずれ） ---------- */
  var AN = { s: '形', n: '個数', f: '色（ぬり）', r: '向き', b: '線', d: '点', p: '黒い点の 位置', q: '白い点の 位置' };
  var FN = ['白', 'うす色', 'こい色'], PN = ['左上', '上', '右上', '右', '右下', '下', '左下', '左'];
  function vname(k, v) {
    if (k === 's') return H.SHAPE_NAMES[v]; if (k === 'f') return FN[v]; if (k === 'n') return v + 'こ';
    if (k === 'r') return (v * 45) + '°'; if (k === 'p' || k === 'q') return PN[v]; return '';
  }
  var OPW = { xor: '重ねて、両方に ある 線は 消し、片方だけに ある 線を 残す', or: '重ねて、両方の 線を 全部 合わせる', and: '重ねて、両方に ある 線だけ 残す', add: '足す', sub: '引く' };
  function ruleText(k, ru, m) {
    var nm = AN[k];
    switch (ru[0]) {
      case 'row': return nm + 'は 行（横の ならび）ごとに 同じ。3行目は ' + vname(k, ru[1][2]) + '。';
      case 'col': return nm + 'は 列（たての ならび）ごとに 同じ。3列目は ' + vname(k, ru[1][2]) + '。';
      case 'latin': return nm + 'は、どの 行にも どの 列にも 3種類（' + ru[1].map(function (v) { return vname(k, v); }).filter(Boolean).join('・') + '）が 1つずつ。3行目に ない ものが 答え。';
      case 'prog':
        var u = (k === 'r' ? '45°×' : k === 'p' || k === 'q' ? '' : ''), un = k === 'r' ? '45°' : k === 'n' ? 'こ' : k === 'p' || k === 'q' ? 'ます' : '';
        var part = function (d, w) { return d === 0 ? w + 'へ 進んでも 変わらない' : w + 'へ 1つ 進むと ' + (k === 'r' || k === 'p' || k === 'q' ? Math.abs(d) * (k === 'r' ? 45 : 1) + (k === 'r' ? '°' : 'ます') + (d > 0 ? ' 時計回りに' : ' 反時計回りに') + (k === 'r' ? ' 回る' : ' 動く') : Math.abs(d) + un + (d > 0 ? ' ふえる' : ' へる')); };
        return nm + '：' + part(ru[3], '右') + '。' + part(ru[2], '下') + '。';
      case 'rowop': return nm + '：どの 行も、1列目と 2列目を ' + OPW[ru[1]] + 'と 3列目に なる。';
      case 'colop': return nm + '：どの 列も、1行目と 2行目を ' + OPW[ru[1]] + 'と 3行目に なる。';
      case 'cells': return nm + 'は ます ごとに 決まって いる。';
    }
    return nm + '：' + ru[0];
  }
  function lineOf(ru) { /* その 規則で 見る ます（強調） */
    if (ru[0] === 'row' || ru[0] === 'latin' || ru[0] === 'rowop') return [6, 7, 8];
    if (ru[0] === 'col' || ru[0] === 'colop') return [2, 5, 8];
    if (ru[0] === 'prog') return ru[3] !== 0 ? [6, 7, 8] : [2, 5, 8];
    return [0, 1, 2, 3, 4, 5, 6, 7, 8];
  }
  function matrixMore(p) {
    var m = H.matrix(p), ks = Object.keys(p.attrs).filter(function (k) { return p.attrs[k][0] !== 'const'; }), cs = Object.keys(p.attrs).filter(function (k) { return p.attrs[k][0] === 'const'; });
    var cells = m.cells, frames = [{ label: '3×3 の ます。右下が ？', cells: cells, hl: [] }], steps = ['ます 全体を 見て、形・個数・色・向き・線 など、変わって いる ところを さがす。' + (cs.length ? '（' + cs.map(function (k) { return AN[k]; }).join('・') + 'は ずっと 同じ）' : '')];
    ks.forEach(function (k) {
      var ru = p.attrs[k], hl = lineOf(ru), tags = m.full.map(function (t, i) { return i === 8 ? '？' : vname(k, t[k]); });
      var rt = ruleText(k, ru, m);
      steps.push(rt);
      frames.push({ label: AN[k] + 'に 注目', cells: cells, hl: ru[0] === 'rowop' ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : hl, tags: tags.some(Boolean) ? tags : null, dim: [] });
      if (ru[0] === 'rowop' || ru[0] === 'colop') { frames[frames.length - 1].hl = ru[0] === 'rowop' ? [0, 1, 2] : [0, 3, 6]; }
    });
    var ans = m.ans, desc = ks.map(function (k) { return vname(k, ans[k]); }).filter(Boolean).join('・');
    steps.push('全部 合わせて、右下に 入るのは ' + (desc ? desc + 'の 図' : 'この 図') + '。選択肢の 中で ぴったり 合うのは 1つだけ。');
    frames.push({ label: '答え' + (desc ? '：' + desc : ''), cells: m.full, hl: [8] });
    frames.forEach(function (f) { f.cols = 3; });
    return { idea: '1度に 全部 見ないで、「' + ks.map(function (k) { return AN[k]; }).join('」→「') + '」と 1つずつ 決める。', steps: steps, viz: { type: 'tiles', frames: frames } };
  }
  function figseqMore(p) {
    var m = H.figseq(p), len = m.tiles.length, ks = Object.keys(p.attrs).filter(function (k) { return p.attrs[k][0] !== 'const'; });
    var cells = m.tiles.concat([null]), frames = [{ label: len + 'つの 図の つづきは？', cells: cells, hl: [] }], steps = ['左から 順に、何が 変わって いるかを 見る。'];
    ks.forEach(function (k) {
      var ru = p.attrs[k], tags = cells.map(function (t, i) { return t ? vname(k, t[k]) : '？'; }), nm = AN[k], tx;
      if (ru[0] === 'prog') {
        var st = ru[2];
        tx = k === 'r' ? nm + '：' + Math.abs(st) * 45 + '°ずつ ' + (st > 0 ? '時計回り' : '反時計回り') + 'に 回る。' : k === 'p' || k === 'q' ? nm + '：' + Math.abs(st) + 'ますずつ ' + (st > 0 ? '時計回り' : '反時計回り') + 'に 動く。' : nm + '：' + Math.abs(st) + (k === 'n' ? 'こ' : '') + 'ずつ ' + (st > 0 ? 'ふえる' : 'へる') + '。';
      } else if (ru[0] === 'cycle') tx = nm + '：' + ru[1].map(function (v) { return vname(k, v); }).join('→') + ' の ' + ru[1].length + 'つで ひとまわり。';
      else tx = nm + '：' + ru[1].map(function (v) { return vname(k, v); }).join('・') + '。';
      steps.push(tx); frames.push({ label: nm + 'に 注目', cells: cells, hl: [], tags: tags.some(function (x) { return x && x !== '？'; }) ? tags : null });
    });
    var desc = ks.map(function (k) { return vname(k, m.ans[k]); }).filter(Boolean).join('・');
    steps.push('だから 次は ' + (desc ? desc + 'の 図' : 'この 図') + '。');
    frames.push({ label: '答え' + (desc ? '：' + desc : ''), cells: m.tiles.concat([m.ans]), hl: [len] });
    frames.forEach(function (f) { f.cols = len + 1; });
    return { idea: '変わる ところを 1つずつ 取り出して、それぞれの「きまり」を 見つける。', steps: steps, viz: { type: 'tiles', frames: frames } };
  }
  function oddfigMore(p) {
    var T = p.tiles, a = p.answer, keys = {};
    T.forEach(function (t) { Object.keys(t).forEach(function (k) { keys[k] = 1; }); });
    var hit = null;
    Object.keys(keys).forEach(function (k) {
      if (hit) return;
      var others = T.filter(function (_, i) { return i !== a; }).map(function (t) { return t[k]; });
      if (others.every(function (v) { return v === others[0]; }) && T[a][k] !== others[0]) hit = k;
    });
    var frames = [{ label: '5つの 図。1つだけ ちがうのは？', cells: T, hl: [], cols: 5 }], steps = ['形・個数・色・向き・線を、1つずつ くらべる。'];
    if (hit) {
      var tags = T.map(function (t) { return vname(hit, t[hit]) || ''; });
      steps.push(AN[hit] + 'を 見ると、' + (tags[a] ? 'ほかは ぜんぶ ' + tags[(a + 1) % 5] + 'なのに、' + (a + 1) + '番目だけ ' + tags[a] + '。' : (a + 1) + '番目だけ ちがう。'));
      frames.push({ label: AN[hit] + 'に 注目', cells: T, hl: [a], tags: tags.some(Boolean) ? tags : null, cols: 5 });
    } else {
      steps.push(p.ex); frames.push({ label: (a + 1) + '番目が 仲間はずれ', cells: T, hl: [a], cols: 5 });
    }
    steps.push('ほかの ところ（形が ばらばら など）に まどわされず、「1つだけ ちがう 点」を 見る。答えは ' + (a + 1) + '番目。');
    frames.push({ label: '答え：' + (a + 1) + '番目', cells: T, hl: [a], dim: T.map(function (_, i) { return i; }).filter(function (i) { return i !== a; }), cols: 5 });
    return { idea: 'ばらばらに 見える ところより、「4つが そろって いる ところ」を さがす。', steps: steps, viz: { type: 'tiles', frames: frames } };
  }

  /* ---------- 概算：考え方の かけ算を 1つずつ。帯は「けた」の 数（10倍で 1目もり） ---------- */
  function fmt(v) {
    function r(x) { var s = Number(x.toPrecision(3)); return String(s); }
    if (v >= 1e12) return r(v / 1e12) + '兆'; if (v >= 1e8) return r(v / 1e8) + '億'; if (v >= 1e4) return r(v / 1e4) + '万'; if (v >= 1000) return Number(r(v)).toLocaleString('ja-JP'); return r(v);
  }
  function fermiMore(p) {
    var cur = 1, vals = [], steps = [];
    p.model.forEach(function (m, i) {
      var prev = cur; cur *= m[1]; vals.push(cur);
      steps.push(i === 0 ? 'まず ' + m[0].replace(/^[×÷]\s*/, '') + '：' + fmt(cur) + '。' : m[0] + '：' + fmt(prev) + ' → およそ ' + fmt(cur) + '。');
    });
    var prod = cur, ch = p.choices[p.answer], lab = p.labels ? p.labels[p.answer] : '約 ' + fmt(ch) + ' ' + p.unit;
    steps.push('およそ ' + fmt(prod) + ' ' + p.unit + '。10倍ずつ ちがう 選択肢の 中で いちばん 近いのは「' + lab + '」。' + (p.truth ? '（実際の 値の めやすは 約 ' + fmt(p.truth) + ' ' + p.unit + '）' : ''));
    var lo = Math.floor(Math.min.apply(null, vals.concat([ch]).map(Math.log10))) - 1, amt = function (v) { return Math.max(0.2, Math.log10(v) - lo); }, mx = Math.max.apply(null, vals.concat([ch]).map(amt));
    var frames = vals.map(function (v, i) { return { label: (i + 1) + '. ' + p.model[i][0] + ' → 約 ' + fmt(v), rows: [['いまの 見つもり（右へ 1目もり＝10倍）', [[fmt(v), amt(v), 1]]], ['答えの 選択肢', [[lab.replace(/^約\s*/, ''), amt(ch), 0]]]] }; });
    frames.push({ label: 'いちばん 近いのは「' + lab + '」', rows: [['いまの 見つもり（右へ 1目もり＝10倍）', [[fmt(prod), amt(prod), 1]]], ['答えの 選択肢', [[lab.replace(/^約\s*/, ''), amt(ch), 1]]]] });
    var o = { idea: 'わからない 大きな 数は、わかる 小さな 数の かけ算に 分ける。くわしい 数より「けた（10倍か 100倍か）」を 当てる。', steps: steps, viz: { type: 'bars', max: +mx.toFixed(3) + 0.001, frames: frames } };
    o.note = 'とちゅうの 数が 2倍くらい ずれても、けたは めったに 変わりません。だから 選択肢は 10倍きざみ です。';
    return o;
  }

  var MK = { seq: seqMore, oddnum: oddMore, matrix: matrixMore, figseq: figseqMore, oddfig: oddfigMore, fermi: fermiMore };
  HI.moreAuto = {};
  (HI.puzzles || []).forEach(function (p) {
    if (M[p.id] || !MK[p.kind]) return;
    M[p.id] = MK[p.kind](p); HI.moreAuto[p.id] = p.kind;
  });
})(typeof window !== 'undefined' ? window : globalThis);

/* ---------- 「うごかして ためす」の 問題（js/sims.js）：最少の 手順を 幅優先で さがし、部品で 図と 文を 作る（回数・分が answer と 合う ときだけ） ---------- */
(function (g) {
  'use strict';
  var HI = g.HIRAMEKI, M = HI.more, S = HI.sims || {}, X = HI.explainParts || {}, P = {};
  (HI.puzzles || []).forEach(function (p) { P[p.id] = p; });
  function bfs(start, next, goal) {
    var key = JSON.stringify, prev = {}, q = [start]; prev[key(start)] = null;
    while (q.length) { var s = q.shift(); if (goal(s)) { var path = []; for (var k = key(s); prev[k]; k = key(prev[k][0])) path.unshift(prev[k][1]); return path; }
      next(s).forEach(function (n) { var k = key(n[0]); if (!(k in prev)) { prev[k] = [s, n[1]]; q.push(n[0]); } }); }
    return null;
  }
  Object.keys(S).forEach(function (id) {
    var c = S[id], p = P[id]; if (!p || M[id] || p.type !== 'number') return;
    try {
      if (c.kind === 'jugs' && (c.goal || c.goal2) && HI.explainJug) {
        var caps = c.caps, goal = function (v) { return c.goal2 ? v.filter(function (x) { return x === c.goal2; }).length >= 2 : c.goal[0] < 0 ? v.indexOf(c.goal[1]) >= 0 : v[c.goal[0]] === c.goal[1]; };
        var path = bfs(c.init, function (v) {
          var out = [];
          v.forEach(function (x, i) {
            if (c.tap && x < caps[i]) { var a = v.slice(); a[i] = caps[i]; out.push([a, 'f' + i]); }
            if (c.tap && x > 0) { a = v.slice(); a[i] = 0; out.push([a, 'e' + i]); }
            v.forEach(function (y, j) { if (i !== j && x > 0 && y < caps[j]) { var d = Math.min(x, caps[j] - y); a = v.slice(); a[i] -= d; a[j] += d; out.push([a, 'p' + i + j]); } });
          });
          return out;
        }, goal);
        if (!path || path.length !== p.answer) return;
        var v = c.init.slice(); path.forEach(function (op) { var a = +op[1], b = +op[2]; if (op[0] === 'f') v[a] = caps[a]; else if (op[0] === 'e') v[a] = 0; else { var d = Math.min(v[a], caps[b] - v[b]); v[a] -= d; v[b] += d; } });
        var gi = c.goal2 ? v.indexOf(c.goal2) : c.goal[0] < 0 ? v.indexOf(c.goal[1]) : c.goal[0];
        M[id] = HI.explainJug(caps, path, [gi, v[gi]], '目もりが ない ときは「満タン」と「から」だけが 正確。大きい 入れものから 小さい 入れものを 何回か くみ出して、あまりを 作る。', c.init);
      } else if (c.kind === 'bridge' && X.bridgeViz) {
        var T = c.times, n = T.length, best = {}, pq = [[0, (1 << n) - 1, 0, []]]; /* 費用・こちらに いる 人（ビット）・ライトの 岸・手順 */
        var res = null;
        while (pq.length) {
          pq.sort(function (x, y) { return x[0] - y[0]; }); var s = pq.shift(), k = s[1] + ':' + s[2];
          if (best[k] != null && best[k] <= s[0]) continue; best[k] = s[0];
          if (!s[1]) { res = s; break; }
          var side = s[2] ? ((1 << n) - 1) ^ s[1] : s[1], ids = []; for (var i = 0; i < n; i++) if (side >> i & 1) ids.push(i);
          (function sub(st, from, pick) {
            if (pick.length) { var mask = 0, t = 0; pick.forEach(function (q) { mask |= 1 << q; t = Math.max(t, T[q]); }); pq.push([s[0] + t, s[1] ^ mask, 1 - s[2], s[3].concat([pick.map(function (q) { return T[q]; })])]); }
            if (pick.length >= c.cap) return;
            for (var q = from; q < ids.length; q++) sub(st, q + 1, pick.concat([ids[q]]));
          })(0, 0, []);
        }
        if (!res || res[0] !== p.answer) return;
        M[id] = X.bridgeViz(id, T, res[3], res[0], 'いちばん おそい 人たちを まとめて 1回で わたらせ、ライトを もどす 役は はやい 人に する。');
      } else if (c.kind === 'ferry' && X.ferry) {
        var N = c.items.length, ok = function (sd) { for (var s2 = 0; s2 < 2; s2++) { if (sd[0] === s2) continue; for (var j = 0; j < c.bad.length; j++) if (sd[c.bad[j][0] + 1] === s2 && sd[c.bad[j][1] + 1] === s2) return false; } return true; };
        var st0 = [0]; for (i = 0; i < N; i++) st0.push(0);
        var fp = bfs(st0, function (sd) {
          var out = [], here = []; for (var i2 = 1; i2 <= N; i2++) if (sd[i2] === sd[0]) here.push(i2);
          (function sub(from, pick) {
            var a = sd.slice(); a[0] = 1 - a[0]; pick.forEach(function (q) { a[q] = 1 - a[q]; }); if (ok(a)) out.push([a, pick.map(function (q) { return c.items[q - 1]; })]);
            if (pick.length >= c.cap) return; for (var q = from; q < here.length; q++) sub(q + 1, pick.concat([here[q]]));
          })(0, []);
          return out;
        }, function (sd) { return sd.every(function (x) { return x === 1; }); });
        if (!fp || fp.length !== p.answer) return;
        M[id] = X.ferry(id, fp, { expect: p.answer, idea: '農夫が いない 岸に「あぶない 組」を 残さない。行ったり 来たり する 回数が いちばん 少ない 順を さがす。' });
      }
      if (M[id]) HI.moreAuto[id] = 'sims-' + c.kind;
    } catch (e) { if (typeof console !== 'undefined') console.warn('sims explain', id, e.message); }
  });
})(typeof window !== 'undefined' ? window : globalThis);

/* ---------- 数の きまり（js/puzzles/table.js。p.rule・p.rows）：組ごとに 式を 当てはめ、最後に ？ を 出す。
 * 「1組目だけ 見ると 合う かんたんな きまり」が ほかの 組で 合わないことも 見せる（思いこみ）。図：数の 箱と 式の 吹き出し（scene） ---------- */
(function (g) {
  'use strict';
  var HI = g.HIRAMEKI, M = HI.more;
  function big(a, b) { return Math.max(a, b); } function sm(a, b) { return Math.min(a, b); }
  var F = { /* 規則 → [式の 文字, 計算] */
    '足す': [function (a, b) { return a + '＋' + b; }, function (a, b) { return a + b; }],
    'かける': [function (a, b) { return a + '×' + b; }, function (a, b) { return a * b; }],
    '差': [function (a, b) { return big(a, b) + '−' + sm(a, b); }, function (a, b) { return Math.abs(a - b); }],
    '足して 2倍': [function (a, b) { return '(' + a + '＋' + b + ')×2'; }, function (a, b) { return 2 * (a + b); }],
    '足して 3倍': [function (a, b) { return '(' + a + '＋' + b + ')×3'; }, function (a, b) { return 3 * (a + b); }],
    'かけて 1 足す': [function (a, b) { return a + '×' + b + '＋1'; }, function (a, b) { return a * b + 1; }],
    '左の 2倍と 右': [function (a, b) { return a + '×2＋' + b; }, function (a, b) { return 2 * a + b; }],
    '左の 3倍と 右': [function (a, b) { return a + '×3＋' + b; }, function (a, b) { return 3 * a + b; }],
    '左と 右の 2倍': [function (a, b) { return a + '＋' + b + '×2'; }, function (a, b) { return a + 2 * b; }],
    '左を 2回 かけて 右を 足す': [function (a, b) { return a + '×' + a + '＋' + b; }, function (a, b) { return a * a + b; }],
    'ならべて 書く': [function (a, b) { return a + 'と' + b + '→' + a + '' + b; }, function (a, b) { return +('' + a + b); }],
    'かけて 左を 足す': [function (a, b) { return a + '×' + b + '＋' + a; }, function (a, b) { return a * b + a; }],
    '2回 かけた数の 差': [function (a, b) { return a + '×' + a + '−' + b + '×' + b; }, function (a, b) { return a * a - b * b; }],
    '2回 かけた数の 和': [function (a, b) { return a + '×' + a + '＋' + b + '×' + b; }, function (a, b) { return a * a + b * b; }],
    'かけて 足す': [function (a, b) { return a + '×' + b + '＋' + a + '＋' + b; }, function (a, b) { return a * b + a + b; }],
    'かけて 和を 引く': [function (a, b) { return a + '×' + b + '−' + (a + b); }, function (a, b) { return a * b - a - b; }],
    '和を 2回 かける': [function (a, b) { return (a + b) + '×' + (a + b); }, function (a, b) { return (a + b) * (a + b); }],
    '差を 2回 かける': [function (a, b) { var d = Math.abs(a - b); return d + '×' + d; }, function (a, b) { return (a - b) * (a - b); }],
    '左の 2倍から 右を 引く': [function (a, b) { return a + '×2−' + b; }, function (a, b) { return 2 * a - b; }],
    'かけて 2倍': [function (a, b) { return a + '×' + b + '×2'; }, function (a, b) { return 2 * a * b; }],
    '平均': [function (a, b) { return '(' + a + '＋' + b + ')÷2'; }, function (a, b) { return (a + b) / 2; }],
    '大きい方': [function (a, b) { return a + 'と' + b + 'の 大きい方'; }, function (a, b) { return big(a, b); }]
  };
  function EQ(f, a, b) { var e = f[0](a, b), c = f[1](a, b); return /→/.test(e) ? e : /大きい方$/.test(e) ? e + 'は ' + c : e + '＝' + c; }
  var SIMPLE = ['足す', 'かける', '差'];
  var NAME = { '足す': '足し算', 'かける': 'かけ算', '差': '引き算（大きい方 − 小さい方）' };
  HI.moreRules = {};
  (HI.puzzles || []).forEach(function (p) {
    if (M[p.id] || !p.rule || !p.rows) return;
    var f = F[p.rule]; if (!f) throw new Error(p.id + '：数の きまりの 式が ない ' + p.rule);
    var rows = p.rows, n = rows.length, last = rows[n - 1], ans = f[1](last[0], last[1]);
    if (ans !== p.answer) throw new Error(p.id + '：' + ans + ' ≠ ' + p.answer);
    rows.slice(0, -1).forEach(function (r) { if (f[1](r[0], r[1]) !== HI.tableRule(p.rule)(r[0], r[1])) throw new Error(p.id + '：式が 規則と ちがう'); });
    var steps = [], plan = [], labels = [];
    /* 思いこみ：1組目に 合う かんたんな きまりが、ほかの 組で 合わない */
    var trap = null;
    if (SIMPLE.indexOf(p.rule) < 0) SIMPLE.forEach(function (k) {
      if (trap) return; var r0 = rows[0], c0 = F[p.rule][1](r0[0], r0[1]);
      if (F[k][1](r0[0], r0[1]) === c0) for (var i = 1; i < n - 1; i++) { var r = rows[i], c = f[1](r[0], r[1]), w = F[k][1](r[0], r[1]); if (w !== c) { trap = [k, i, w, c]; break; } }
    });
    steps.push('まず 1組目を 見る：' + rows[0][0] + ' と ' + rows[0][1] + ' から ' + f[1](rows[0][0], rows[0][1]) + '。' + (p.hints[0] ? '（' + p.hints[0] + '）' : ''));
    plan.push([0, false, [0]]); labels.push('1組目：' + rows[0][0] + '・' + rows[0][1] + ' → ' + f[1](rows[0][0], rows[0][1]));
    if (trap) {
      var tr = rows[trap[1]];
      steps.push('1組目だけなら ' + NAME[trap[0]] + 'にも 見える。でも ' + (trap[1] + 1) + '組目は ' + F[trap[0]][0](tr[0], tr[1]) + '＝' + trap[2] + ' で、' + trap[3] + ' に ならない。だから ちがう。');
      plan.push([0, false, [trap[1]]]); labels.push(NAME[trap[0]] + '？ → ' + (trap[1] + 1) + '組目で 合わない');
    }
    for (var i = 0; i < n - 1; i++) {
      var r = rows[i], c = f[1](r[0], r[1]);
      steps.push((i === 0 ? 'きまりは「' + p.rule + '」。' : '') + (i + 1) + '組目：' + EQ(f, r[0], r[1]) + '。合う！');
      plan.push([i + 1, false, [i]]); labels.push((i + 1) + '組目：' + EQ(f, r[0], r[1]));
    }
    steps.push('同じ きまりで ？ を 出す：' + EQ(f, last[0], last[1]) + '。こたえは ' + ans + '。');
    plan.push([n, true, [n - 1]]); labels.push('？ → ' + EQ(f, last[0], last[1]));
    /* 図：行ごとに [左][右] → [右の 数] と 式の 吹き出し */
    var W = 100, rh = 11, frames = plan.map(function (pl, fi) {
      var it = {};
      rows.forEach(function (r, k) {
        var y = 1 + k * (rh + 2), q = k === n - 1, hl = pl[2].indexOf(k) >= 0 ? ' hl' : '', c = f[1](r[0], r[1]);
        it['a' + k] = [2, y, 12, rh, r[0], 'box' + hl, 0, 6];
        it['b' + k] = [16, y, 12, rh, r[1], 'box' + hl, 0, 6];
        it['t' + k] = [29, y, 7, rh, '→', 'txt', 0, 6];
        it['c' + k] = [37, y, 15, rh, q && !pl[1] ? '？' : c, 'box' + (q ? (pl[1] ? ' ans' : ' q') : '') + hl, 0, 6];
        if (k < pl[0]) { var s = EQ(f, r[0], r[1]); it['f' + k] = [54, y + 1, 45, rh - 2, s, 'dif' + (k === pl[0] - 1 ? ' new' : ''), 0, Math.min(5, 45 / (s.length * 0.62))]; }
      });
      return { label: labels[fi], items: it };
    });
    var caps = ['1組目：' + rows[0][0] + '・' + rows[0][1] + ' → ' + f[1](rows[0][0], rows[0][1]) + '。きまりは？'];
    if (trap) caps.push(NAME[trap[0]].replace(/（.*）/, '') + '？ → ' + (trap[1] + 1) + '組目で ×');
    for (i = 0; i < n - 1; i++) caps.push(i === 0 ? 'きまり：' + p.rule : (i + 1) + '組目も 合う！');
    caps.push('？ ＝ ' + ans);
    var capOk = caps.length === steps.length && caps.every(function (c) { return c.length <= 25; });
    M[p.id] = { idea: '1組だけで 決めつけない。思いついた きまりを、全部の 組で ためしてから ？ に 使う。', steps: steps,
      viz: { type: 'scene', box: [W, n * (rh + 2) + 1], frames: frames } };
    if (capOk) M[p.id].caps = caps;
    HI.moreRules[p.id] = p.rule;
  });
})(typeof window !== 'undefined' ? window : globalThis);

/* ====================== さいごの そなえ：手で 書いた「くわしく」が まだ ない 問題 ======================
 * かいせつ（ex）を 文ごとの 手順に 分け、ヒントを「考え方の カギ」に して、最後に こたえ。図は ない（自動で 再生は できる）。
 * HIRAMEKI.moreBasic に id を 記録（verify.js が 数を 出す）。手で 書いたら ここには 来ない。 */
(function (g) {
  'use strict';
  var HI = g.HIRAMEKI, M = HI.more = HI.more || {}, B = HI.moreBasic = {};
  function ansText(p) {
    if (p.type === 'choice') return String(p.choices[p.answer]);
    if (p.type === 'order') return p.answer.map(function (k) { return p.items[k]; }).join(' → ');
    var a = String(p.answer); if (p.digits) while (a.length < p.digits) a = '0' + a;
    return a + (p.unit || '');
  }
  function sentences(t) {
    var out = [], buf = '';
    String(t).replace(/\s*\n\s*/g, '').replace(/([。！？])/g, '$1\n').split('\n').forEach(function (s) {
      s = s.trim(); if (!s) return;
      buf += s; if (buf.length >= 14) { out.push(buf); buf = ''; }
    });
    if (buf) { if (out.length && buf.length < 14) out[out.length - 1] += buf; else out.push(buf); }
    return out;
  }
  (HI.puzzles || []).forEach(function (p) {
    if (M[p.id] || !p.ex) return;
    var st = sentences(p.ex), hints = p.hints || [];
    if (hints.length > 1) st.unshift(hints[1]);
    if (st.length < 2) st.unshift(hints[0] || '問題文の 数を 1つずつ 整理しよう。');
    var a = ansText(p);
    if (st.join('').indexOf(a.replace(/[^0-9０-９]/g, '') || a) < 0 || p.type === 'choice' || p.type === 'order') st.push('だから、こたえは「' + a + '」。');
    M[p.id] = { idea: hints[0] || '問題文の 条件を 1つずつ 整理しよう。', steps: st.map(function (s) { return s.length < 6 ? s + '　（たしかめよう）' : s; }) };
    B[p.id] = 1;
  });
})(typeof window !== 'undefined' ? window : globalThis);
