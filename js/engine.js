/* キュッポのひらめきラボ：問題の部品（ブラウザと node の両方で使う）
 *  HL.seq(rule, n)           数列を作る
 *  HL.seqFits(terms)         「よくある かんたんな規則」で 次の数を当てる（検証用）
 *  HL.matrix(spec)           3×3 の図形マトリクス（8マス＋答え＋選択肢）
 *  HL.figseq(spec)           図形の並び（4つ＋答え＋選択肢）
 *  HL.tileSVG(tile)          タイル1枚の SVG
 *  HL.product / perms / unique / say / bfs / weighMin / sortMin  手作り問題の検証用の ソルバー */
(function (root) {
  'use strict';
  var H = {};

  /* ---------- 乱数（問題ID から 決まった並び） ---------- */
  H.hash = function (s) { var h = 2166136261 >>> 0; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; };
  H.rng = function (seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  H.shuffle = function (arr, rnd) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

  /* ---------- 数列 ---------- */
  var PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61];
  function digsum(x) { var s = 0; x = Math.abs(x); while (x > 0) { s += x % 10; x = Math.floor(x / 10); } return s; }
  H.digsum = digsum;
  H.isPrime = function (n) { if (n < 2) return false; for (var i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
  H.seq = function (rule, n) {
    var k = rule[0], p = rule.slice(1), t = [], i, x, d;
    switch (k) {
      case 'arith': for (i = 0; i < n; i++) t.push(p[0] + p[1] * i); break;
      case 'geom': x = p[0]; for (i = 0; i < n; i++) { t.push(x); x *= p[1]; } break;
      case 'quad': x = p[0]; d = p[1]; for (i = 0; i < n; i++) { t.push(x); x += d; d += p[2]; } break;
      case 'cubic': x = p[0]; d = p[1]; var dd = p[2]; for (i = 0; i < n; i++) { t.push(x); x += d; d += dd; dd += p[3]; } break;
      case 'fib': t = [p[0], p[1]]; for (i = 2; i < n; i++) t.push(t[i - 1] + t[i - 2]); break;
      case 'trib': t = [p[0], p[1], p[2]]; for (i = 3; i < n; i++) t.push(t[i - 1] + t[i - 2] + t[i - 3]); break;
      case 'prod': t = [p[0], p[1]]; for (i = 2; i < n; i++) t.push(t[i - 1] * t[i - 2]); break;
      case 'muladd': x = p[0]; for (i = 0; i < n; i++) { t.push(x); x = x * p[1] + p[2]; } break;
      case 'alt': for (i = 0; i < n; i++) t.push(i % 2 === 0 ? p[0] + p[1] * (i / 2) : p[2] + p[3] * ((i - 1) / 2)); break;
      case 'altops': x = p[0]; for (i = 0; i < n; i++) { t.push(x); var op = p[1][i % p[1].length]; x = op[0] === '*' ? x * op[1] : x + op[1]; } break;
      case 'sq': for (i = 1; i <= n; i++) t.push(i * i + p[0]); break;
      case 'cube': for (i = 1; i <= n; i++) t.push(i * i * i + p[0]); break;
      case 'tri': for (i = 1; i <= n; i++) t.push(i * (i + 1) / 2 + (p[0] || 0)); break;
      case 'primes': for (i = 0; i < n; i++) t.push(PRIMES[i + (p[1] || 0)] * (p[2] || 1) + (p[0] || 0)); break;
      case 'primesq': for (i = 0; i < n; i++) t.push(PRIMES[i] * PRIMES[i]); break;
      case 'diffprimes': x = p[0]; for (i = 0; i < n; i++) { t.push(x); x += PRIMES[i]; } break;
      case 'digsum': x = p[0]; for (i = 0; i < n; i++) { t.push(x); x += digsum(x); } break;
      case 'npow2': for (i = 1; i <= n; i++) t.push(i * Math.pow(2, i)); break;
      case 'fact': x = 1; for (i = 1; i <= n; i++) { x *= i; t.push(x + (p[0] || 0)); } break;
      case 'nn1': for (i = 1; i <= n; i++) t.push(i * (i + p[0])); break;
      case 'pow': for (i = 1; i <= n; i++) t.push(Math.pow(p[0], i) + p[1]); break;
      case 'fibsq': var f = [1, 1]; for (i = 2; i < n; i++) f.push(f[i - 1] + f[i - 2]); t = f.slice(0, n).map(function (v) { return v * v; }); break;
      default: throw new Error('unknown seq rule ' + k);
    }
    return t;
  };
  /* よくある規則で 当てはまるものを 全部ためす → [{name, next}] */
  H.seqFits = function (t) {
    var n = t.length, out = [], i, ok;
    function diffs(a) { var d = []; for (var j = 1; j < a.length; j++) d.push(a[j] - a[j - 1]); return d; }
    function allEq(a) { for (var j = 1; j < a.length; j++) if (a[j] !== a[0]) return false; return a.length > 0; }
    var d1 = diffs(t), d2 = diffs(d1), d3 = diffs(d2);
    if (n >= 3 && allEq(d1)) out.push({ name: '等差', next: t[n - 1] + d1[0] });
    if (n >= 3 && t[0] !== 0 && t[1] !== t[0]) {
      ok = true; for (i = 1; i < n - 1; i++) if (t[i + 1] * t[0] !== t[i] * t[1]) ok = false;
      if (ok) out.push({ name: '等比', next: t[n - 1] * t[1] / t[0] });
    }
    if (n >= 4 && allEq(d2) && d2[0] !== 0) out.push({ name: '差が等差', next: t[n - 1] + d1[n - 2] + d2[0] });
    if (n >= 5 && allEq(d3) && d3[0] !== 0) out.push({ name: '差の差が等差', next: t[n - 1] + d1[n - 2] + d2[n - 3] + d3[0] });
    if (n >= 4) { ok = true; for (i = 2; i < n; i++) if (t[i] !== t[i - 1] + t[i - 2]) ok = false; if (ok) out.push({ name: '前の2つの和', next: t[n - 1] + t[n - 2] }); }
    if (n >= 5) { ok = true; for (i = 3; i < n; i++) if (t[i] !== t[i - 1] + t[i - 2] + t[i - 3]) ok = false; if (ok) out.push({ name: '前の3つの和', next: t[n - 1] + t[n - 2] + t[n - 3] }); }
    if (n >= 4) { ok = true; for (i = 2; i < n; i++) if (t[i] !== t[i - 1] * t[i - 2]) ok = false; if (ok) out.push({ name: '前の2つの積', next: t[n - 1] * t[n - 2] }); }
    if (n >= 4 && t[1] !== t[0]) {
      var m = (t[2] - t[1]) / (t[1] - t[0]), c = t[1] - m * t[0];
      ok = true; for (i = 1; i < n; i++) if (Math.abs(t[i] - (m * t[i - 1] + c)) > 1e-9) ok = false;
      if (ok && m !== 1) out.push({ name: '×m＋c', next: Math.round((m * t[n - 1] + c) * 1e6) / 1e6 });
    }
    if (n >= 6) {
      var ev = t.filter(function (_, j) { return j % 2 === 0; }), od = t.filter(function (_, j) { return j % 2 === 1; });
      if (allEq(diffs(ev)) && allEq(diffs(od))) out.push({ name: '1つおきに等差', next: n % 2 === 0 ? ev[ev.length - 1] + (ev[1] - ev[0]) : od[od.length - 1] + (od[1] - od[0]) });
    }
    if (n >= 5) { ok = true; for (i = 2; i < d1.length; i++) if (d1[i] !== d1[i - 2]) ok = false; if (ok && d1[0] !== d1[1]) out.push({ name: '差が2つを交互', next: t[n - 1] + d1[d1.length - 2] }); }
    return out;
  };
  /* 仲間はずれ（数）：性質のライブラリ */
  H.numProps = {
    '偶数': function (x) { return x % 2 === 0; }, '3の倍数': function (x) { return x % 3 === 0; }, '4の倍数': function (x) { return x % 4 === 0; },
    '5の倍数': function (x) { return x % 5 === 0; }, '6の倍数': function (x) { return x % 6 === 0; }, '7の倍数': function (x) { return x % 7 === 0; }, '9の倍数': function (x) { return x % 9 === 0; },
    '11の倍数': function (x) { return x % 11 === 0; },
    '素数': H.isPrime, '平方数': function (x) { var r = Math.round(Math.sqrt(x)); return r * r === x; }, '立方数': function (x) { var r = Math.round(Math.cbrt(x)); return r * r * r === x; },
    '2の累乗': function (x) { return x > 0 && (x & (x - 1)) === 0; },
    '回文': function (x) { var s = String(x); return s.length > 1 && s === s.split('').reverse().join(''); },
    '三角数': function (x) { var r = Math.round((Math.sqrt(8 * x + 1) - 1) / 2); return r * (r + 1) / 2 === x; },
    '各桁の和': function (x) { return digsum(x); }, '一の位': function (x) { return x % 10; },
    '桁数': function (x) { return String(x).length; },
    '各桁の積': function (x) { return String(x).split('').reduce(function (a, c) { return a * +c; }, 1); },
    '十の位と一の位の差': function (x) { return Math.abs(Math.floor(x / 10) % 10 - x % 10); }
  };
  /* どれが「1つだけ ちがう」か：{propName: index} */
  H.oddOut = function (nums) {
    var res = {};
    Object.keys(H.numProps).forEach(function (k) {
      var v = nums.map(H.numProps[k]), cnt = {};
      v.forEach(function (x) { cnt[x] = (cnt[x] || 0) + 1; });
      var keys = Object.keys(cnt);
      if (keys.length === 2 && (cnt[keys[0]] === 1 || cnt[keys[1]] === 1)) {
        var lone = cnt[keys[0]] === 1 ? keys[0] : keys[1];
        res[k] = v.map(String).indexOf(lone);
      }
    });
    return res;
  };

  /* ---------- タイル（図形） ---------- */
  var INK = '#18213A', MID = '#8FA3C7';
  function poly(n, R, rot) { var pts = []; for (var i = 0; i < n; i++) { var a = rot + i * 2 * Math.PI / n; pts.push((R * Math.sin(a)).toFixed(1) + ',' + (-R * Math.cos(a)).toFixed(1)); } return pts.join(' '); }
  function shapeEl(s, R, fill) {
    var st = ' fill="' + fill + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"';
    switch (s) {
      case 0: return '<circle r="' + (R * 0.9).toFixed(1) + '"' + st + '/>';
      case 1: return '<polygon points="' + poly(3, R * 1.08, 0) + '"' + st + '/>';
      case 2: return '<rect x="' + (-R * 0.8) + '" y="' + (-R * 0.8) + '" width="' + R * 1.6 + '" height="' + R * 1.6 + '"' + st + '/>';
      case 3: return '<polygon points="' + poly(5, R, 0) + '"' + st + '/>';
      case 4: var pts = []; for (var i = 0; i < 10; i++) { var a = i * Math.PI / 5, r = i % 2 ? R * 0.45 : R * 1.08; pts.push((r * Math.sin(a)).toFixed(1) + ',' + (-r * Math.cos(a)).toFixed(1)); } return '<polygon points="' + pts.join(' ') + '"' + st + '/>';
      case 5: return '<polygon points="0,' + (-R * 1.1) + ' ' + R * 0.62 + ',0 0,' + R * 1.1 + ' ' + (-R * 0.62) + ',0"' + st + '/>';
      case 6: var a2 = R * 0.33, b = R; return '<polygon points="' + [-a2, -b, a2, -b, a2, -a2, b, -a2, b, a2, a2, a2, a2, b, -a2, b, -a2, a2, -b, a2, -b, -a2, -a2, -a2].join(' ') + '"' + st + '/>';
      case 7: return '<polygon points="0,' + (-R * 1.1) + ' ' + R * 0.8 + ',' + (-R * 0.1) + ' ' + R * 0.3 + ',' + (-R * 0.1) + ' ' + R * 0.3 + ',' + R + ' ' + (-R * 0.3) + ',' + R + ' ' + (-R * 0.3) + ',' + (-R * 0.1) + ' ' + (-R * 0.8) + ',' + (-R * 0.1) + '"' + st + '/>';
      case 8: return '<polygon points="' + poly(6, R, 0) + '"' + st + '/>';
    }
    return '';
  }
  var SEGS = [[20, 20, 80, 20], [80, 20, 80, 80], [80, 80, 20, 80], [20, 80, 20, 20], [20, 50, 80, 50], [50, 20, 50, 80], [20, 20, 80, 80], [80, 20, 20, 80]];
  var RING = [[22, 22], [50, 22], [78, 22], [78, 50], [78, 78], [50, 78], [22, 78], [22, 50]];
  var LAYOUT = { 1: [[50, 50, 27]], 2: [[30, 50, 17], [70, 50, 17]], 3: [[50, 28, 15], [28, 70, 15], [72, 70, 15]], 4: [[29, 29, 15], [71, 29, 15], [29, 71, 15], [71, 71, 15]], 5: [[26, 26, 13], [74, 26, 13], [50, 50, 13], [26, 74, 13], [74, 74, 13]], 6: [[22, 30, 12], [50, 30, 12], [78, 30, 12], [22, 70, 12], [50, 70, 12], [78, 70, 12]] };
  H.SHAPE_NAMES = ['丸', '三角', '四角', '五角形', '星', 'ひし形', '十字', '矢印', '六角形'];
  H.tileInner = function (t) {
    var o = '', i;
    if (t.b != null) { for (i = 0; i < 8; i++) if (t.b >> i & 1) { var g = SEGS[i]; o += '<line x1="' + g[0] + '" y1="' + g[1] + '" x2="' + g[2] + '" y2="' + g[3] + '" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/>'; } }
    if (t.d != null) { for (i = 0; i < 9; i++) { var cx = 24 + (i % 3) * 26, cy = 24 + Math.floor(i / 3) * 26; o += '<circle cx="' + cx + '" cy="' + cy + '" r="' + ((t.d >> i & 1) ? 9 : 2.2) + '" fill="' + ((t.d >> i & 1) ? INK : '#C9D2DE') + '"/>'; } }
    if (t.s != null) {
      var n = t.n == null ? 1 : t.n, lay = LAYOUT[n] || [], fill = t.f === 2 ? INK : t.f === 1 ? MID : '#fff';
      for (i = 0; i < lay.length; i++) o += '<g transform="translate(' + lay[i][0] + ' ' + lay[i][1] + ') rotate(' + ((t.r || 0) * 45) + ')">' + shapeEl(t.s, lay[i][2], fill) + '</g>';
    }
    if (t.p != null) { o += '<rect x="22" y="22" width="56" height="56" fill="none" stroke="#C9D2DE" stroke-width="2" stroke-dasharray="3 5"/>'; o += '<circle cx="' + RING[t.p][0] + '" cy="' + RING[t.p][1] + '" r="10" fill="' + INK + '"/>'; }
    if (t.q != null) { o += '<circle cx="' + RING[t.q][0] + '" cy="' + RING[t.q][1] + '" r="8.5" fill="#fff" stroke="' + INK + '" stroke-width="4.5"/>'; }
    return o;
  };
  H.tileSVG = function (t, cls) {
    return '<svg class="' + (cls || 'tile') + '" viewBox="0 0 100 100" aria-hidden="true">' + (t ? H.tileInner(t) : '<text x="50" y="68" text-anchor="middle" font-size="52" font-weight="900" fill="#B88F0C">?</text>') + '</svg>';
  };
  H.tileKey = function (t) { return Object.keys(t).sort().map(function (k) { return k + t[k]; }).join(','); };

  var OPS = { xor: function (a, b) { return a ^ b; }, or: function (a, b) { return a | b; }, and: function (a, b) { return a & b; }, add: function (a, b) { return a + b; }, sub: function (a, b) { return a - b; } };
  H.OPS = OPS;
  function cellVal(rule, r, c) {
    switch (rule[0]) {
      case 'const': return rule[1];
      case 'row': return rule[1][r];
      case 'col': return rule[1][c];
      case 'latin': return rule[1][(((c + (rule[2] || 1) * r) % 3) + 3) % 3];
      case 'prog': var v = rule[1] + r * rule[2] + c * rule[3]; return rule[4] ? ((v % rule[4]) + rule[4]) % rule[4] : v;
      case 'rowop': return c < 2 ? rule[2][r][c] : OPS[rule[1]](rule[2][r][0], rule[2][r][1]);
      case 'colop': return r < 2 ? rule[2][c][r] : OPS[rule[1]](rule[2][c][0], rule[2][c][1]);
      case 'cells': return rule[1][r][c];
    }
    throw new Error('unknown matrix rule ' + rule[0]);
  }
  function mutate(ans, pools, rnd, tries) {
    var allKeys = Object.keys(ans), out = [], seen = {}; seen[H.tileKey(ans)] = 1;
    // 問題の中で 変わらない属性（形が ぜんぶ同じ など）は なるべく いじらない（ひと目で ちがうと わかる 選択肢を さける）
    var live = allKeys.filter(function (k) { return pools[k].length > 1; });
    if (!live.length) live = allKeys;
    var guard = 0;
    while (out.length < tries && guard++ < 600) {
      var keys = guard < 300 ? live : allKeys;
      var t = {}, k; for (k in ans) t[k] = ans[k];
      var changes = rnd() < 0.3 && keys.length > 1 ? 2 : 1;
      for (var j = 0; j < changes; j++) {
        k = keys[Math.floor(rnd() * keys.length)];
        var pool = pools[k];
        if (k === 'b') { t[k] = rnd() < 0.5 && pool.length > 1 ? pool[Math.floor(rnd() * pool.length)] : (t[k] ^ (1 << Math.floor(rnd() * 8))); if (t[k] === 0) t[k] = ans[k] ^ 3; }
        else if (k === 'd') { t[k] = rnd() < 0.5 && pool.length > 1 ? pool[Math.floor(rnd() * pool.length)] : (t[k] ^ (1 << Math.floor(rnd() * 9))); if (t[k] === 0) t[k] = ans[k] ^ 5; }
        else if (k === 'p' || k === 'q' || k === 'r') { t[k] = (ans[k] + 1 + Math.floor(rnd() * 7)) % 8; }
        else if (k === 'n') { var c = [ans[k] - 1, ans[k] + 1, ans[k] + 2, ans[k] - 2].concat(pool).filter(function (x) { return x >= 1 && x <= 6; }); t[k] = c[Math.floor(rnd() * c.length)]; }
        else if (k === 'f') { t[k] = (ans[k] + 1 + Math.floor(rnd() * 2)) % 3; }
        else { var c2 = pool.length > 1 && guard < 300 ? pool : [0, 1, 2, 3, 4, 5, 8]; t[k] = c2[Math.floor(rnd() * c2.length)]; }
      }
      var key = H.tileKey(t);
      if (t.p != null && t.q != null && t.p === t.q) continue; // 黒い点と 白い点が 重なると 見分けられない
      if (!seen[key]) { seen[key] = 1; out.push(t); }
    }
    return out;
  }
  function withChoices(id, ans, pools, nChoice) {
    var rnd = H.rng(H.hash('c:' + id));
    var ds = mutate(ans, pools, rnd, (nChoice || 6) - 1);
    var all = H.shuffle([ans].concat(ds), rnd);
    var key = H.tileKey(ans), idx = -1;
    all.forEach(function (t, i) { if (H.tileKey(t) === key) idx = i; });
    return { choices: all, answer: idx };
  }
  /* 3×3 マトリクス：spec = {id, attrs:{s:[rule..], n:[..]..}} → {cells[9]（最後は null）, ans, choices, answer} */
  H.matrix = function (spec) {
    var cells = [], pools = {}, r, c, k;
    for (r = 0; r < 3; r++) for (c = 0; c < 3; c++) {
      var t = {};
      for (k in spec.attrs) { t[k] = cellVal(spec.attrs[k], r, c); (pools[k] = pools[k] || []); if (pools[k].indexOf(t[k]) < 0) pools[k].push(t[k]); }
      cells.push(t);
    }
    var ans = cells[8], ch = withChoices(spec.id, ans, pools, 6);
    return { cells: cells.slice(0, 8).concat([null]), full: cells, ans: ans, choices: ch.choices, answer: ch.answer };
  };
  /* マトリクスの属性ごとの「よくある規則」→ 予想される 右下の値の一覧（検証用）。g は 3×3（[2][2] は見えない） */
  H.matrixFits = function (g, mod) {
    var out = [], R = g, C = [0, 1, 2].map(function (c) { return [g[0][c], g[1][c], g[2][c]]; });
    function eq3(a) { return a[0] === a[1] && a[1] === a[2]; }
    function norm(v) { return mod ? ((v % mod) + mod) % mod : v; }
    function lines(L, name) {
      // L[0], L[1] は 3つ全部見える。L[2] は 2つだけ（L[2][2] が ?）
      if (eq3(L[0]) && eq3(L[1]) && L[2][0] === L[2][1]) out.push({ name: name + ':同じ', v: L[2][0] });
      var s0 = L[0].slice().sort().join('|'), s1 = L[1].slice().sort().join('|');
      if (s0 === s1 && L[0][0] !== L[0][1] && L[0][1] !== L[0][2] && L[0][0] !== L[0][2] && L[2][0] !== L[2][1] && L[0].indexOf(L[2][0]) >= 0 && L[0].indexOf(L[2][1]) >= 0)
        out.push({ name: name + ':3種類が1つずつ', v: L[0].filter(function (x) { return x !== L[2][0] && x !== L[2][1]; })[0] });
      if (typeof L[0][0] === 'number') {
        var d = norm(L[0][1] - L[0][0]);
        if (d !== 0 && [L[0], L[1]].every(function (l) { return norm(l[1] - l[0]) === d && norm(l[2] - l[1]) === d; }) && norm(L[2][1] - L[2][0]) === d) out.push({ name: name + ':同じ数ずつ変わる', v: norm(L[2][1] + d) });
        ['xor', 'or', 'and', 'add', 'sub'].forEach(function (op) {
          if ([L[0], L[1]].every(function (l) { return norm(OPS[op](l[0], l[1])) === l[2]; })) out.push({ name: name + ':' + op, v: norm(OPS[op](L[2][0], L[2][1])) });
        });
      }
    }
    lines(R, '行'); lines(C, '列');
    return out;
  };
  /* 図形の並び：spec = {id, len, attrs:{k:['const',v] | ['prog',base,step,mod] | ['cycle',[..]]}} */
  function seqVal(rule, i) {
    switch (rule[0]) {
      case 'const': return rule[1];
      case 'prog': var v = rule[1] + rule[2] * i; return rule[3] ? ((v % rule[3]) + rule[3]) % rule[3] : v;
      case 'cycle': return rule[1][i % rule[1].length];
      case 'list': return rule[1][i];
    }
    throw new Error('unknown figseq rule ' + rule[0]);
  }
  H.figseq = function (spec) {
    var len = spec.len || 4, tiles = [], pools = {}, i, k;
    for (i = 0; i <= len; i++) { var t = {}; for (k in spec.attrs) { t[k] = seqVal(spec.attrs[k], i); (pools[k] = pools[k] || []); if (pools[k].indexOf(t[k]) < 0) pools[k].push(t[k]); } tiles.push(t); }
    var ans = tiles[len], ch = withChoices(spec.id, ans, pools, 4);
    return { tiles: tiles.slice(0, len), ans: ans, choices: ch.choices, answer: ch.answer };
  };
  H.figseqFits = function (vals, mod) {
    var out = [], n = vals.length, i, ok;
    function norm(v) { return mod ? ((v % mod) + mod) % mod : v; }
    ok = true; for (i = 1; i < n; i++) if (vals[i] !== vals[0]) ok = false; if (ok) out.push({ name: '同じ', v: vals[0] });
    var d = norm(vals[1] - vals[0]); ok = d !== 0; for (i = 1; i < n; i++) if (norm(vals[i] - vals[i - 1]) !== d) ok = false; if (ok && n >= 3) out.push({ name: '同じ数ずつ', v: norm(vals[n - 1] + d) });
    [2, 3].forEach(function (p) { if (n < p + 1) return; var o = true; for (i = p; i < n; i++) if (vals[i] !== vals[i - p]) o = false; var all = true; for (i = 1; i < n; i++) if (vals[i] !== vals[0]) all = false; if (o && !all) out.push({ name: p + 'つごとに くり返し', v: vals[n - p] }); });
    var d1 = []; for (i = 1; i < n; i++) d1.push(vals[i] - vals[i - 1]);
    if (!mod && n >= 4) { var dd = d1[1] - d1[0]; ok = dd !== 0; for (i = 1; i < d1.length; i++) if (d1[i] - d1[i - 1] !== dd) ok = false; if (ok) out.push({ name: '差が等差', v: vals[n - 1] + d1[d1.length - 1] + dd }); }
    return out;
  };

  /* ---------- 手作り問題の検証用 ソルバー ---------- */
  H.product = function (spec) {
    var keys = Object.keys(spec), out = [{}];
    keys.forEach(function (k) { var nx = []; out.forEach(function (o) { spec[k].forEach(function (v) { var c = {}; for (var j in o) c[j] = o[j]; c[k] = v; nx.push(c); }); }); out = nx; });
    return out;
  };
  H.perms = function (arr) { if (arr.length <= 1) return [arr.slice()]; var out = []; arr.forEach(function (x, i) { H.perms(arr.slice(0, i).concat(arr.slice(i + 1))).forEach(function (p) { out.push([x].concat(p)); }); }); return out; };
  /* 名前 → 順位（1〜n）の世界の一覧 */
  H.ranks = function (names) { return H.perms(names).map(function (p) { var w = {}; p.forEach(function (nm, i) { w[nm] = i + 1; }); w._order = p; return w; }); };
  /* 条件を全部みたす世界で ask の値が ただ1つ → その値。そうでなければ 例外 */
  H.unique = function (worlds, constraints, ask) {
    var ok = worlds.filter(function (w) { return constraints.every(function (f) { return f(w); }); });
    if (!ok.length) throw new Error('条件をみたす場合が ない');
    var vals = {}; ok.forEach(function (w) { vals[JSON.stringify(ask(w))] = 1; });
    var ks = Object.keys(vals);
    if (ks.length !== 1) throw new Error('答えが 1つに 決まらない: ' + ks.slice(0, 6).join(' / '));
    return JSON.parse(ks[0]);
  };
  /* 「〜が わかる／わからない」と言った → 世界をしぼる。view(w)＝その人に見えているもの、prop(w)＝知りたいこと */
  H.say = function (worlds, view, prop, knows) {
    var groups = {};
    worlds.forEach(function (w) { var k = JSON.stringify(view(w)); (groups[k] = groups[k] || {})[JSON.stringify(prop(w))] = 1; });
    return worlds.filter(function (w) { return (Object.keys(groups[JSON.stringify(view(w))]).length === 1) === knows; });
  };
  /* 最少手数（幅優先）。next(state) → [state…]。state は 文字列か JSON にできるもの */
  H.bfs = function (start, next, goal, limit) {
    var key = function (s) { return typeof s === 'string' ? s : JSON.stringify(s); };
    var seen = {}, q = [start], depth = 0; seen[key(start)] = 1;
    while (q.length) {
      var nq = [];
      for (var i = 0; i < q.length; i++) {
        if (goal(q[i])) return depth;
        var ns = next(q[i]);
        for (var j = 0; j < ns.length; j++) { var k = key(ns[j]); if (!seen[k]) { seen[k] = 1; nq.push(ns[j]); } }
      }
      q = nq; depth++;
      if (limit && depth > limit) break;
    }
    return -1;
  };
  /* ニセ金さがし：天びんの 最少回数（最悪の場合）。n＝あやしいコイン、mode 'heavy'|'light'|'either'、
   * refs＝本物と わかっているコインの数、needDir＝重いか軽いかも 当てる */
  H.weighMin = function (n, mode, refs, needDir) {
    refs = refs || 0;
    var hyps = [], i;
    for (i = 0; i < n; i++) { if (mode !== 'light') hyps.push([i, 1]); if (mode !== 'heavy') hyps.push([i, -1]); }
    var total = n + refs, assigns = [], N = Math.pow(3, total);
    for (var a = 0; a < N; a++) {
      var x = a, L = 0, Rr = 0, arr = [];
      for (i = 0; i < total; i++) { var d = x % 3; x = (x - d) / 3; arr.push(d); if (d === 1) L++; else if (d === 2) Rr++; }
      if (L === Rr && L > 0 && arr.indexOf(1) < arr.indexOf(2)) assigns.push(arr);
    }
    function done(hs) { if (needDir) return hs.length <= 1; for (var j = 1; j < hs.length; j++) if (hs[j][0] !== hs[0][0]) return false; return true; }
    var memo = {};
    function can(hs, k) {
      if (done(hs)) return true;
      if (k === 0) return false;
      var key = k + ':' + hs.map(function (h) { return h[0] * 2 + (h[1] > 0 ? 1 : 0); }).join(',');
      if (key in memo) return memo[key];
      var res = false;
      for (var ai = 0; ai < assigns.length && !res; ai++) {
        var as = assigns[ai], parts = [[], [], []];
        for (var j = 0; j < hs.length; j++) { var side = as[hs[j][0]]; var o = side === 0 ? 0 : (side === 1 ? hs[j][1] : -hs[j][1]); parts[o === 0 ? 0 : o > 0 ? 1 : 2].push(hs[j]); }
        if (parts[0].length === hs.length || parts[1].length === hs.length || parts[2].length === hs.length) continue;
        if (can(parts[0], k - 1) && can(parts[1], k - 1) && can(parts[2], k - 1)) res = true;
      }
      return (memo[key] = res);
    }
    for (var k = 0; k <= 6; k++) if (can(hyps, k)) return k;
    return -1;
  };
  /* 重さのちがう n 個を 天びんで くらべる 最少回数（最悪の場合）。goal(順列の集まり) が true になるまで */
  H.sortMin = function (n, goal) {
    var idx = []; for (var i = 0; i < n; i++) idx.push(i);
    var all = H.perms(idx), memo = {};
    function can(set, k) {
      if (goal(set)) return true;
      if (k === 0) return false;
      var key = k + ':' + set.map(function (p) { return p.join(''); }).join(',');
      if (key in memo) return memo[key];
      var res = false;
      for (var a = 0; a < n && !res; a++) for (var b = a + 1; b < n && !res; b++) {
        var x = [], y = [];
        set.forEach(function (p) { (p[a] > p[b] ? x : y).push(p); });
        if (!x.length || !y.length) continue;
        if (can(x, k - 1) && can(y, k - 1)) res = true;
      }
      return (memo[key] = res);
    }
    for (var k = 0; k <= 8; k++) if (can(all, k)) return k;
    return -1;
  };
  /* 線分の 集まり（[x1,y1,x2,y2]…。同じ 直線の上に 2本 置かない）の 中に ある 三角形の 数。
   * 3本の 線分が たがいに 交わり、3つの 交点が 全部 ちがえば 三角形 1つ。 */
  H.triCount = function (L) {
    function P(a, b) {
      var d = (a[0] - a[2]) * (b[1] - b[3]) - (a[1] - a[3]) * (b[0] - b[2]); if (Math.abs(d) < 1e-9) return null;
      var t = ((a[0] - b[0]) * (b[1] - b[3]) - (a[1] - b[1]) * (b[0] - b[2])) / d, u = ((a[0] - b[0]) * (a[1] - a[3]) - (a[1] - b[1]) * (a[0] - a[2])) / d;
      if (t < -1e-9 || t > 1 + 1e-9 || u < -1e-9 || u > 1 + 1e-9) return null;
      return [a[0] + t * (a[2] - a[0]), a[1] + t * (a[3] - a[1])];
    }
    function eq(p, q) { return Math.abs(p[0] - q[0]) < 1e-6 && Math.abs(p[1] - q[1]) < 1e-6; }
    var c = 0;
    for (var i = 0; i < L.length; i++) for (var j = i + 1; j < L.length; j++) for (var k = j + 1; k < L.length; k++) { var a = P(L[i], L[j]), b = P(L[j], L[k]), d = P(L[i], L[k]); if (a && b && d && !eq(a, b) && !eq(b, d) && !eq(a, d)) c++; }
    return c;
  };
  H.range = function (a, b) { var o = []; for (var i = a; i <= b; i++) o.push(i); return o; };

  root.HL = H;
  root.HIRAMEKI = root.HIRAMEKI || { puzzles: [] };
  /* since＝その問題が「今日の1問」に 入りはじめる日（日本時間）。書かなければ 最初の 234問と 同じ日。
   * あとから 足す問題は、公開する日より 先の日を 書く（→ それより前の日の わりあては 変わらない） */
  H.DAILY_FIRST = '2026-12-23';
  root.HIRAMEKI.add = function (list, since) { list.forEach(function (p) { if (!p.since) p.since = since || H.DAILY_FIRST; root.HIRAMEKI.puzzles.push(p); }); };
  /* 今日の1問：日付 → 問題の id。
   *  - 「期」＝ since の日付で 区切る。ある日の わりあては、その日までに 始まった期の 問題だけで 決まる
   *    → 問題を 足しても（since が 先の日なら）それより前の日は 1日も 変わらない。
   *  - 最初の期（2026-12-23 だけ）は はじめの方式（hash % 数）の まま。
   *  - 次の期からは「期の中で 全問を 1回ずつ」：id を 文字順に ならべ、期の開始日と 周回の番号から 決まる乱数で まぜて、1日 1問ずつ。 */
  H.dailyId = function (puzzles, date) {
    var eras = {}, era = '';
    puzzles.forEach(function (p) { eras[p.since || H.DAILY_FIRST] = 1; });
    Object.keys(eras).sort().forEach(function (e) { if (e <= date) era = e; });
    if (!era) era = Object.keys(eras).sort()[0];
    var pool = puzzles.filter(function (p) { return (p.since || H.DAILY_FIRST) <= era; }).map(function (p) { return p.id; }).sort();
    if (era === H.DAILY_FIRST) return pool[H.hash('hirameki-daily-' + date) % pool.length];
    var day = Math.round((Date.parse(date + 'T00:00:00Z') - Date.parse(era + 'T00:00:00Z')) / 864e5);
    if (!(day >= 0)) day = 0;
    var lap = Math.floor(day / pool.length), k = day % pool.length;
    function lapOrder(n) {
      var o = H.shuffle(pool, H.rng(H.hash('hirameki-era-' + era + '-' + n)));
      if (n > 0 && pool.length > 2) { var prev = H.shuffle(pool, H.rng(H.hash('hirameki-era-' + era + '-' + (n - 1)))); if (prev[pool.length - 1] === o[0]) { var t = o[0]; o[0] = o[1]; o[1] = t; } } // 周回の つなぎ目で 2日 つづけて 同じ問題に しない
      return o;
    }
    return lapOrder(lap)[k];
  };
})(typeof window !== 'undefined' ? window : globalThis);
