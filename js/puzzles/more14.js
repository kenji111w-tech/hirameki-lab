/* 追加の 手作り問題（第11弾）：天びん・移動・数理。形は NOTES.md を 見てください。「今日の1問」には 2026-12-24 から 入る。 */
(function (root) {
  'use strict';
  var SINCE = '2026-12-24';
  function slide9(H, st) {
    var nb = function (i) { var r = Math.floor(i / 3), c = i % 3, o = []; if (r > 0) o.push(i - 3); if (r < 2) o.push(i + 3); if (c > 0) o.push(i - 1); if (c < 2) o.push(i + 1); return o; };
    return H.bfs(st, function (s) { var i = s.indexOf('_'); return nb(i).map(function (j) { var a = s.split(''); a[i] = a[j]; a[j] = '_'; return a.join(''); }); }, function (s) { return s === '12345678_'; }, 40);
  }
  root.HIRAMEKI.add([
    /* ---------- 天びん・計量 ---------- */
    {
      id: 'S80', cat: 'scale', diff: 2, title: 'たてに つないだ ばねばかり',
      q: 'ばねばかりを 2つ、たてに つなぎました（上の はかりの フックに、下の はかりを つるす）。いちばん 下の フックに 100g の おもりを つるします。\n\nばねばかり 自身の 重さは 考えない とき、2つの はかりの 目もりは？',
      type: 'choice', choices: ['上 100g・下 100g', '上 200g・下 100g', '上 50g・下 50g', '上 100g・下 0g'], keys: ['100,100', '200,100', '50,50', '100,0'], answer: 0,
      hints: ['下の はかりは、おもりを ささえている。', '上の はかりは、「下の はかり＋おもり」を ささえている。下の はかりの 重さは 0 と 考える。'],
      ex: '下の はかりは おもり 100g を ささえるので 100g。上の はかりは「下の はかり（重さ 0）＋おもり」を ささえるので、やはり 100g。重さは「半分ずつ」には なりません。',
      check: function () { var w = 100, self = 0, lower = w, upper = w + self; return upper + ',' + lower; }
    },
    {
      id: 'S81', cat: 'scale', diff: 2, title: 'おもりが 3つの モビール',
      q: 'まん中を 糸で つった ぼうが あります。「おもりの こ数 × まん中からの 目もり」の 合計が 左右で 同じに なると つりあいます。\n\n左がわには、「4」の 目もりに おもり 2こ、「2」の 目もりに おもり 1こ。\n\n右がわの「5」の 目もりに、同じ おもりを 何こ つるせば つりあう？',
      type: 'number', answer: 2, unit: 'こ',
      hints: ['左がわは 2×4＋1×2。'],
      ex: '左は 2×4＋1×2＝10。右は □×5＝10 なので 2こ。',
      check: function (H) { return H.unique(H.range(1, 20), [function (n) { return n * 5 === 2 * 4 + 1 * 2; }], function (n) { return n; }); }
    },
    {
      id: 'S82', cat: 'scale', diff: 2, title: 'ねこ・ねずみ・とり',
      q: '天びんで ぬいぐるみを くらべました（同じ 種類は 同じ 重さ）。\n\n・ねこ 1ぴき ＝ ねずみ 3びき ＋ とり 1わ\n・とり 2わ ＝ ねずみ 3びき\n\nねこ 2ひきは、とり 何わと つりあう？',
      type: 'number', answer: 6, unit: 'わ',
      hints: ['1つ目の 式の「ねずみ 3びき」を、とり 2わに おきかえる。'],
      ex: 'ねずみ 3びきは とり 2わ なので、ねこ 1ぴき＝とり 3わ。ねこ 2ひきは とり 6わ。',
      check: function (H) { return H.unique(H.product({ c: H.range(1, 60), m: H.range(1, 20), b: H.range(1, 30), k: H.range(1, 20) }), [function (w) { return w.c === 3 * w.m + w.b; }, function (w) { return 2 * w.b === 3 * w.m; }, function (w) { return 2 * w.c === w.k * w.b; }], function (w) { return w.k; }); }
    },
    {
      id: 'S83', cat: 'scale', diff: 2, title: '最初に 何まいずつ のせる？',
      q: '見た目が 同じ 8まいの コインの うち、1まいだけ 少し 重い ニセモノが あります。天びんを 2回だけ 使って、かならず ニセモノを 見つけたい。\n\n1回目は、左右の 皿に 何まいずつ のせれば よい？',
      type: 'choice', choices: ['1まいずつ', '2まいずつ', '3まいずつ', '4まいずつ'], keys: ['1', '2', '3', '4'], answer: 2,
      hints: ['1回目の あと、候補が 3まい 以下に しぼれて いないと、残り 1回では 見つからない。', '4まいずつ だと 候補は 4まい。2まいずつ だと、つりあった とき 候補は 4まい。'],
      ex: '3まいずつ のせて、2まい 残します。かたむけば 重い方の 3まい、つりあえば 残した 2まいが 候補。どちらも 残り 1回で 見つかります。4まいずつ・2まいずつ・1まいずつ だと、運が 悪いと 候補が 4まい 以上 残って しまいます。',
      check: function () {
        var memo = {}; function can(m, k) { if (m <= 1) return true; if (k === 0) return false; var key = m + ',' + k; if (key in memo) return memo[key]; var r = false; for (var a = 1; 2 * a <= m && !r; a++) if (can(a, k - 1) && can(m - 2 * a, k - 1)) r = true; return (memo[key] = r); }
        var good = [1, 2, 3, 4].filter(function (a) { return can(a, 1) && can(8 - 2 * a, 1); }); if (good.length !== 1) throw new Error('1つ ではない'); return String(good[0]);
      }
    },
    {
      id: 'S84', cat: 'scale', diff: 2, title: '3分と 5分の 砂時計',
      q: '3分の 砂時計と 5分の 砂時計が あります。はじめに 2つを 同時に ひっくり返して スタート。そのあとは、「どちらかの 砂が 落ちきった しゅんかん」に だけ、好きな 砂時計を（とちゅうの ものも）ひっくり返せます。\n\nスタートから 数えて「ちょうど その 時間に 砂が 落ちきる」ように できない のは、次の どれ？',
      type: 'choice', choices: ['4分', '6分', '7分', '8分'], keys: ['4', '6', '7', '8'], answer: 0,
      hints: ['6分＝3分を 2回。8分＝5分＋3分。7分は、5分の ときに 3分の 方を もう1度 ひっくり返す。', '3分の 次に 砂が 落ちきるのは、早くても 5分。'],
      ex: '6分：3分で 3分の 方を ひっくり返す（3＋3）。7分：さらに 5分の ときに 3分の 方を もう1度 返す（下に たまった 2分ぶんが 落ちる：5＋2）。8分：3分の ときは 何も せず、5分の ときに 3分の 方を ひっくり返す（5＋3）。でも 3分の 次に 砂が 落ちきるのは 早くても 5分で、4分は 作れません。',
      check: function () {
        var caps = [3, 5], T = 10, seen = {}, times = {}, st = [[0, [0, 0]]];
        while (st.length) { var cur = st.pop(), t = cur[0], top = cur[1], key = t + ':' + top.join(','); if (seen[key]) continue; seen[key] = 1; for (var m = 0; m < 4; m++) { var nt = top.map(function (x, i) { return m >> i & 1 ? caps[i] - x : x; }), run = nt.filter(function (x) { return x > 0; }); if (!run.length) continue; var dt = Math.min.apply(null, run); if (t + dt > T) continue; times[t + dt] = 1; st.push([t + dt, nt.map(function (x) { return Math.max(0, x - dt); })]); } }
        var no = ['4', '6', '7', '8'].filter(function (k) { return !times[k]; }); if (no.length !== 1) throw new Error('できない ものが 1つ ではない'); return no[0];
      }
    },
    {
      id: 'S85', cat: 'scale', diff: 3, title: '1kg〜5kg の 5つの 箱',
      q: '5つの 箱 A・B・C・D・E の 重さは、1kg・2kg・3kg・4kg・5kg の どれか（全部 ちがう）。天びんで 次のことが わかりました。\n\n・A＋D と C は つりあう\n・A＋C と E は つりあう\n・A＋B は C＋D より 重い\n・A＋E は B＋D より 重い\n\n重い順に ならべてください。',
      type: 'order', items: ['A', 'B', 'C', 'D', 'E'], answer: [4, 1, 2, 0, 3],
      hints: ['C＝A＋D、E＝A＋C＝A×2＋D。E は 5kg 以下 なので、A と D は 小さい。', '(A, D) は (1, 2)・(1, 3)・(2, 1) の どれか。残りの 2つの 手がかりで しぼる。'],
      ex: 'E＝A×2＋D が 5 以下 なので、(A, D)＝(1, 2)・(1, 3)・(2, 1)。(1, 3) は C＝4・E＝5・B＝2 で、A＋B＝3 が C＋D＝7 より 軽くて だめ。(1, 2) は C＝3・E＝4・B＝5 で、A＋E＝5 が B＋D＝7 より 軽くて だめ。(2, 1) なら C＝3・E＝5・B＝4 で 全部 合います。重い順に E・B・C・A・D。',
      check: function (H) {
        var ws = H.perms([1, 2, 3, 4, 5]).map(function (p) { return { A: p[0], B: p[1], C: p[2], D: p[3], E: p[4] }; });
        return H.unique(ws, [function (w) { return w.A + w.D === w.C; }, function (w) { return w.A + w.C === w.E; }, function (w) { return w.A + w.B > w.C + w.D; }, function (w) { return w.A + w.E > w.B + w.D; }], function (w) { return ['A', 'B', 'C', 'D', 'E'].sort(function (x, y) { return w[y] - w[x]; }); });
      }
    },
    /* ---------- 移動・手数 ---------- */
    {
      id: 'M90', cat: 'move', diff: 1, title: 'グリコの 階段',
      q: 'じゃんけんで 勝つと 階段を 上がれる 遊び。グーで 勝つと 3段（グ・リ・コ）、チョキで 勝つと 6段（チ・ヨ・コ・レ・イ・ト）、パーで 勝つと 6段（パ・イ・ナ・ツ・プ・ル）。\n\nちょうど 15段目に 着くには、最少で 何回 勝てば よい？',
      type: 'number', answer: 3, unit: '回',
      hints: ['6段ずつ 2回で 12段。あと 3段。'],
      ex: '6＋6＋3＝15。チョキか パーで 2回、グーで 1回の 3回。2回では 多くても 12段です。',
      check: function (H) { return H.bfs(0, function (s) { return [s + 3, s + 6].filter(function (x) { return x <= 15; }); }, function (s) { return s === 15; }, 20); }
    },
    {
      id: 'M91', cat: 'move', diff: 1, title: '9ますの スライドパズル',
      q: '3×3 の わくに、1〜8 の 数字の コマと、空きます（□）が 1つ あります。空きますの となりの コマを、空きますへ すべらせて 動かせます。\n\nいまの ならび：\n　□　1　3\n　4　2　5\n　7　8　6\n\nこれを\n　1　2　3\n　4　5　6\n　7　8　□\nに するには、最少で 何回 コマを 動かす？',
      type: 'number', answer: 4, unit: '回',
      hints: ['正しい 場所に いない コマは 1・2・5・6 の 4つ。'],
      ex: '1 を 左へ → 2 を 上へ → 5 を 左へ → 6 を 上へ。4回。ずれている コマが 4つ あるので、これより 少なくは できません。',
      check: function (H) { return slide9(H, '_13425786'); }
    },
    {
      id: 'M92', cat: 'move', diff: 2, title: 'グリコで 10段目',
      q: 'じゃんけんで 勝つと 階段を 上がれる 遊び。グーで 勝つと 3段、チョキで 勝つと 6段、パーで 勝つと 6段 上がります（下がる ことは ない）。\n\nちょうど 10段目に 着くには、最少で 何回 勝てば よい？',
      type: 'choice', choices: ['2回', '3回', '4回', 'ちょうどには 着けない'], keys: ['2', '3', '4', 'no'], answer: 3,
      hints: ['3段と 6段。どちらも ある数の 倍数。'],
      ex: '3段も 6段も 3 の倍数 なので、立てるのは 3・6・9・12 … 段目だけ。10段目には ちょうどには 着けません。',
      check: function (H) { var d = H.bfs(0, function (s) { return [s + 3, s + 6].filter(function (x) { return x <= 10; }); }, function (s) { return s === 10; }, 20); return d === -1 ? 'no' : String(d); }
    },
    {
      id: 'M93', cat: 'move', diff: 2, title: '2組の 夫婦と ボート',
      q: '2組の 夫婦（夫 A と 妻 a、夫 B と 妻 b）が、2人乗りの ボートで 川を わたります（だれでも こげる）。\n\nただし、どちらの 妻も「自分の 夫が いない 場所で、ほかの 夫と いっしょに なる」のは いやがります（岸でも ボートの 上でも）。\n\n4人 全員が わたるには、ボートは 最少で 何回 川を わたる？（行きも 帰りも 1回と 数える）',
      type: 'number', answer: 5, unit: '回',
      hints: ['4人を 2人乗りで 運ぶには、少なくとも「行き 3回・帰り 2回」の 5回。', 'まず 妻 2人が わたり、1人が もどる。'],
      ex: '①妻 a・b が わたる ②a が もどる ③夫 A・B が わたる（向こうは A・B・b。b の 夫も いるので よい）④A が もどる ⑤A と a が わたる。5回。4人を 運ぶ 最少の 回数で できます。',
      check: function (H) {
        var n = 2, N = 4, full = 15; // ビット 0,1＝夫、2,3＝妻
        var ok = function (m) { for (var i = 0; i < n; i++) if ((m >> (n + i) & 1) && !(m >> i & 1)) for (var j = 0; j < n; j++) if (j !== i && (m >> j & 1)) return false; return true; };
        return H.bfs([full, 1], function (s) { var o = [], here = s[1] ? s[0] : full ^ s[0]; for (var sub = 1; sub <= full; sub++) { if ((sub & here) !== sub) continue; var c = 0; for (var i = 0; i < N; i++) c += sub >> i & 1; if (c > 2 || !ok(sub)) continue; var left = s[1] ? s[0] ^ sub : s[0] | sub; if (ok(left) && ok(full ^ left)) o.push([left, 1 - s[1]]); } return o; }, function (s) { return s[0] === 0; }, 40);
      }
    },
    {
      id: 'M94', cat: 'move', diff: 2, title: '3人の つり橋',
      q: '夜、3人が つり橋を わたります。橋は 1度に 2人まで。あかりは 1つしか なく、わたるときは かならず 持って 行きます。\n\nわたるのに かかる 時間は、2分・5分・8分（2人で わたるときは おそい方に 合わせる）。\n\n3人 全員が わたり終えるまで、最短で 何分？',
      type: 'number', answer: 15, unit: '分',
      hints: ['あかりを 持って もどるのは、いちばん 速い 2分の 人。'],
      ex: '①2分と 5分が わたる（5）②2分が もどる（2）③2分と 8分が わたる（8）。合計 15分。3人の ときは、いちばん 速い 人が 送りむかえ するのが いちばん 早い です。',
      check: function () {
        var ts = [2, 5, 8], n = 3, full = 7, dist = {}, pq = [[0, full, 1]]; dist[full + ',1'] = 0;
        while (pq.length) { pq.sort(function (a, b) { return a[0] - b[0]; }); var cur = pq.shift(), d = cur[0], mask = cur[1], side = cur[2]; if (mask === 0) return d; if (d > dist[mask + ',' + side]) continue; var here = side ? mask : full ^ mask; for (var sub = 1; sub <= full; sub++) { if ((sub & here) !== sub) continue; var c = 0, t = 0; for (var i = 0; i < n; i++) if (sub >> i & 1) { c++; t = Math.max(t, ts[i]); } if (c > 2) continue; var nm = side ? mask ^ sub : mask | sub, k = nm + ',' + (1 - side); if (!(k in dist) || dist[k] > d + t) { dist[k] = d + t; pq.push([d + t, nm, 1 - side]); } } }
        return -1;
      }
    },
    {
      id: 'M95', cat: 'move', diff: 2, title: '2つの 動かし方',
      q: '4まいの カードが「4・3・2・1」の 順に ならんでいます。できる 操作は 2つだけ。\n\nA：左はしの カードを、右はしへ 回す\nB：左の 2まいを 入れかえる\n\n「1・2・3・4」の 順に するには、最少で 何回？',
      type: 'number', answer: 4, unit: '回',
      hints: ['B → A → A → B の 順に ためしてみよう。'],
      ex: '4321 →(B) 3421 →(A) 4213 →(A) 2134 →(B) 1234。4回。3回 以下の 組み合わせでは そろいません。',
      check: function (H) { return H.bfs('4321', function (s) { return [s.slice(1) + s[0], s[1] + s[0] + s.slice(2)]; }, function (s) { return s === '1234'; }, 30); }
    },
    {
      id: 'M96', cat: 'move', diff: 3, title: '9ますの スライドパズル（難）',
      q: '3×3 の わくに、1〜8 の 数字の コマと、空きます（□）が 1つ あります。空きますの となりの コマを、空きますへ すべらせて 動かせます。\n\nいまの ならび：\n　1　2　3\n　6　□　8\n　4　7　5\n\nこれを\n　1　2　3\n　4　5　6\n　7　8　□\nに するには、最少で 何回 コマを 動かす？',
      type: 'number', answer: 8, unit: '回',
      hints: ['上の 段は そろっている。下の 2段だけで 考える。', 'まず 6 を 右へ 動かして、4 を 上へ。'],
      ex: '6 を 右へ → 4 を 上へ → 7 を 左へ → 5 を 左へ → 8 を 下へ → 6 を 右へ → 5 を 上へ → 8 を 左へ。8回。これより 少ない 手数では そろいません（たんさくで 確かめて あります）。',
      check: function (H) { return slide9(H, '1236_8475'); }
    },
    /* ---------- 数理 ---------- */
    {
      id: 'A220', cat: 'math', diff: 1, title: '10さいまでの ろうそく',
      q: '誕生日の ケーキに、年の 数だけ ろうそくを 立てます（1さいで 1本、2さいで 2本 …）。\n\n1さいから 10さいまでの 誕生日で、使った ろうそくは 全部で 何本？',
      type: 'number', answer: 55, unit: '本',
      hints: ['1＋2＋…＋10。1 と 10、2 と 9 … を 組に する。'],
      ex: '1＋10、2＋9、…、5＋6 と 組に すると 11 が 5組。55本。',
      check: function () { var s = 0; for (var i = 1; i <= 10; i++) s += i; return s; }
    },
    {
      id: 'A221', cat: 'math', diff: 1, title: '奇数を 足していく',
      q: '1＋3＋5＋7＋…＋19（1 から 19 までの 奇数を 全部 足す）は いくつ？',
      type: 'number', answer: 100, unit: '',
      hints: ['1、1＋3＝4、1＋3＋5＝9、1＋3＋5＋7＝16。何か 気づく？', '1 から 19 までの 奇数は 10こ。'],
      ex: '奇数を 1 から 順に 足すと、1・4・9・16 … と「こ数 × こ数」に なります。奇数は 10こ なので 10×10＝100。',
      check: function () { var s = 0; for (var i = 1; i <= 19; i += 2) s += i; return s; }
    },
    {
      id: 'A222', cat: 'math', diff: 1, title: 'いちばん 大きい 7 の倍数',
      q: '3けたの 整数の 中で、7 で わり切れる いちばん 大きい 数は？',
      type: 'number', answer: 994, unit: '',
      hints: ['999÷7＝142 あまり 5。'],
      ex: '999 を 7 で わると 5 あまるので、999−5＝994（＝7×142）。',
      check: function () { for (var n = 999; n >= 100; n--) if (n % 7 === 0) return n; }
    },
    {
      id: 'A223', cat: 'math', diff: 1, title: '数字が ちがう いちばん 大きい 奇数',
      q: '4けたの 奇数で、4つの 数字が 全部 ちがう もの。その中で いちばん 大きい 数は？',
      type: 'number', answer: 9875, unit: '',
      hints: ['上の けたから 大きい 数字を 使いたい。9・8・7 …', '9876 は 偶数。一の位を 奇数に する。'],
      ex: '上から 9・8・7 と ならべ、一の位は 残った 数字の 中で いちばん 大きい 奇数の 5。9875。（9876 は 偶数、9877 は 7 が 2つ）',
      check: function () { for (var n = 9999; n >= 1000; n--) { var s = String(n); if (n % 2 && s[0] !== s[1] && s[0] !== s[2] && s[0] !== s[3] && s[1] !== s[2] && s[1] !== s[3] && s[2] !== s[3]) return n; } }
    },
    {
      id: 'A224', cat: 'math', diff: 1, title: '3まいの カードの 差',
      q: '2・5・8 の 3まいの カードを ならべて、3けたの 数を 作ります。\n\nいちばん 大きい 数と、いちばん 小さい 数の 差は いくつ？',
      type: 'number', answer: 594, unit: '',
      hints: ['いちばん 大きいのは 852、いちばん 小さいのは 258。'],
      ex: '852−258＝594。',
      check: function (H) { var v = H.perms([2, 5, 8]).map(function (p) { return p[0] * 100 + p[1] * 10 + p[2]; }); return Math.max.apply(null, v) - Math.min.apply(null, v); }
    },
    {
      id: 'A225', cat: 'math', diff: 1, title: 'ゾロ目の 素数',
      q: '11・22・33・…・99 の「2けたの ゾロ目」の 中に、素数（1 と 自分でしか わり切れない 数）は いくつ ある？',
      type: 'number', answer: 1, unit: 'こ',
      hints: ['2けたの ゾロ目は、どれも 11 で わり切れる。'],
      ex: 'ゾロ目は 11×1、11×2、…、11×9。11 いがいは「11 × 何か」なので 素数では ありません。素数は 11 だけ。',
      check: function (H) { return [11, 22, 33, 44, 55, 66, 77, 88, 99].filter(H.isPrime).length; }
    },
    {
      id: 'A226', cat: 'math', diff: 2, title: 'カレンダーの 3×3',
      q: 'カレンダーの 上で、たて 3ます・よこ 3ます の 正方形の わくで 9つの 日づけを 囲みました。囲んだ 9つの 数を 全部 足すと 135 でした。\n\nわくの まん中の 日づけは 何日？',
      type: 'number', answer: 15, unit: '日',
      hints: ['まん中の 数の 左と 右は「−1 と ＋1」、上と 下は「−7 と ＋7」。', '9つの 平均は まん中の 数。'],
      ex: 'まん中を はさんで 向かいあう 2つ（左と 右、上と 下、ななめどうし）は、足すと まん中の 2倍。だから 9つの 合計は まん中の 9倍。135÷9＝15日。',
      check: function (H) { return H.unique(H.range(9, 23), [function (c) { var s = 0; for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) s += c + 7 * dy + dx; return s === 135; }], function (c) { return c; }); }
    },
    {
      id: 'A227', cat: 'math', diff: 2, title: '6174 まで 何回？',
      q: '4けたの 数で、こんな 操作を します：「4つの 数字を 大きい順に ならべた 数」から「小さい順に ならべた 数」を 引く。\n\n3524 から 始めると、5432−2345＝3087。これを くり返すと、やがて 6174 に なって 動かなく なります。\n\n3524 から 6174 に なるまで、この 操作を 何回 する？（最初の 5432−2345 も 1回と 数える）',
      type: 'number', answer: 3, unit: '回',
      hints: ['2回目：3087 → 8730−0378。'],
      ex: '①5432−2345＝3087 ②8730−0378＝8352 ③8532−2358＝6174。3回。6174 は 7641−1467＝6174 で、自分に もどります（4つとも 同じ 数字で なければ、どの 4けたの 数から 始めても 7回 以内に 6174 に 着きます）。',
      check: function () { var n = 3524, k = 0; while (n !== 6174 && k < 20) { var d = ('000' + n).slice(-4).split('').sort(); n = +d.slice().reverse().join('') - +d.join(''); k++; } return k; }
    },
    {
      id: 'A228', cat: 'math', diff: 2, title: '半分か、3倍して 1 足すか',
      q: 'ある 数から 始めて、「偶数なら 半分に する」「奇数なら 3倍して 1 を 足す」を くり返します。\n\n6 から 始めると、6 → 3 → 10 → 5 → … と 進みます。\n\n6 から 始めて、はじめて 1 に なるまでに、この 操作を 何回 する？',
      type: 'number', answer: 8, unit: '回',
      hints: ['6 → 3 → 10 → 5 → 16 → …', '16 から 先は 半分、半分、半分、半分。'],
      ex: '6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1。矢印は 8本 なので 8回。どんな 数から 始めても かならず 1 に 着くか どうかは、まだ だれにも 証明 されて いません。',
      check: function () { var n = 6, k = 0; while (n !== 1) { n = n % 2 ? 3 * n + 1 : n / 2; k++; } return k; }
    },
    {
      id: 'A229', cat: 'math', diff: 2, title: '3 の倍数を 全部 足す',
      q: '1 から 100 までの 整数の うち、3 の倍数（3・6・9・…・99）を 全部 足すと いくつ？',
      type: 'number', answer: 1683, unit: '',
      hints: ['3 の倍数は 33こ。3×(1＋2＋…＋33)。', '1＋2＋…＋33＝33×34÷2＝561。'],
      ex: '3＋6＋…＋99＝3×(1＋2＋…＋33)＝3×561＝1683。',
      check: function () { var s = 0; for (var n = 3; n <= 100; n += 3) s += n; return s; }
    },
    {
      id: 'A230', cat: 'math', diff: 2, title: '九九で 一の位が 0',
      q: '九九の 表（1×1 から 9×9 までの 81この かけ算）の 中で、答えの 一の位が 0 に なる ものは 何こ ある？（2×5 と 5×2 は 別々に 数える）',
      type: 'number', answer: 8, unit: 'こ',
      hints: ['一の位が 0 ＝ 10 の倍数。「5」と「偶数」を かけた とき。'],
      ex: '10 の倍数に なるのは、5 に 偶数（2・4・6・8）を かけた とき。5×2・5×4・5×6・5×8 と、その 逆の 4つで、合わせて 8こ。',
      check: function () { var c = 0; for (var a = 1; a <= 9; a++) for (var b = 1; b <= 9; b++) if (a * b % 10 === 0) c++; return c; }
    },
    {
      id: 'A231', cat: 'math', diff: 2, title: 'かけて 100万を こえる',
      q: '1×2×3×4×… と、1 から 順に 整数を かけて いきます。\n\n答えが はじめて 100万を こえるのは、いくつまで かけた とき？',
      type: 'number', answer: 10, unit: '',
      hints: ['1×2×…×6＝720、×7 で 5040、×8 で 40320。'],
      ex: '8 まで かけて 40320、9 まで で 362880、10 まで で 3628800。10 まで かけた とき、はじめて 100万を こえます。',
      check: function () { var f = 1, n = 0; while (f <= 1e6) { n++; f *= n; } return n; }
    },
    {
      id: 'A232', cat: 'math', diff: 3, title: '九九の 答えを 全部 足す',
      q: '九九の 表（1×1 から 9×9 まで）の 81この 答えを 全部 足すと いくつ？',
      type: 'number', answer: 2025, unit: '',
      hints: ['1の段の 合計は 1＋2＋…＋9＝45。2の段の 合計は その 2倍。', '全部の 段で 45×(1＋2＋…＋9)。'],
      ex: '1の段の 合計は 45、2の段は 45×2、…、9の段は 45×9。全部で 45×(1＋2＋…＋9)＝45×45＝2025。',
      check: function () { var s = 0; for (var a = 1; a <= 9; a++) for (var b = 1; b <= 9; b++) s += a * b; return s; }
    },
    {
      id: 'A233', cat: 'math', diff: 3, title: '九九に 出てくる 数',
      q: '九九の 表（1×1 から 9×9 まで）には 81この 答えが ならんでいますが、12（＝2×6＝3×4）の ように 同じ 数が 何回も 出てきます。\n\n九九の 答えに 出てくる「ちがう 数」は、全部で 何種類？',
      type: 'number', answer: 36, unit: '種類',
      hints: ['表は ななめの 線で 上下 対しょう。ななめの 線（9こ）と、その 上がわ（36こ）だけ 見れば よい。', 'その 45この 中で、まだ 重なって いる ものを さがす（4＝1×4＝2×2 など）。'],
      ex: '対しょうな ので、「小さい方 × 大きい方」の 45通り だけ 見ます。その中で 同じ 答えに なるのは 4・6・8・9・12・16・18・24・36 の 9つ（どれも 2通りずつ）。45−9＝36種類。',
      check: function () { var s = {}; for (var a = 1; a <= 9; a++) for (var b = 1; b <= 9; b++) s[a * b] = 1; return Object.keys(s).length; }
    },
    {
      id: 'A234', cat: 'math', diff: 3, title: '4倍すると 逆さまに',
      q: 'ある 4けたの 数を 4倍 すると、もとの 数の 数字を 逆の 順に ならべた 4けたの 数に なります。\n\nもとの 数は いくつ？',
      type: 'number', answer: 2178, unit: '',
      hints: ['4倍 しても 4けた なので、千の位は 1 か 2。4倍 した 数（偶数）の 一の位が それ なので、千の位は 2。', '2□□8 の 形（8×4＝32 で 一の位が 2）。'],
      ex: '千の位は 2（4倍 した 数の 一の位に なるので 偶数）。一の位は 8（2×4＝8 が 千の位に 来る・8×4＝32）。2□□8×4＝8□□2 に 合うのは 2178 だけ。2178×4＝8712。',
      check: function (H) { return H.unique(H.range(1000, 2499), [function (n) { return n * 4 === +String(n).split('').reverse().join(''); }], function (n) { return n; }); }
    },
    {
      id: 'A235', cat: 'math', diff: 3, title: '7分の1 の 100けた目',
      q: '1÷7 を 小数で 書くと 0.142857142857… と、「142857」の 6つの 数字が ずっと くり返します。\n\n小数点から 数えて 100番目の 数字は？',
      type: 'number', answer: 8, unit: '',
      hints: ['6つで ひとまわり。100÷6＝16 あまり 4。'],
      ex: '6つで ひとまわり なので、96番目で ちょうど 16回 くり返し終わります。100番目は 次の まわりの 4番目。1・4・2・8 で 8。',
      check: function () { var r = 1, d = 0; for (var i = 0; i < 100; i++) { r *= 10; d = Math.floor(r / 7); r %= 7; } return d; }
    },
    {
      id: 'A236', cat: 'math', diff: 3, title: '三角数で 平方数',
      q: '1、1＋2＝3、1＋2＋3＝6、1＋2＋3＋4＝10 … と、1 から 順に 足して できる 数を「三角数」と いいます。\n\n三角数の 中で、「同じ 数を 2回 かけた 数（4・9・16 など）」でも ある ものは、1 の 次は いくつ？',
      type: 'number', answer: 36, unit: '',
      hints: ['三角数を 書き出す：1・3・6・10・15・21・28・36・45 …'],
      ex: '1＋2＋…＋8＝36＝6×6。1 の 次は 36 です（その 次は 1225＝35×35 まで ありません）。',
      check: function () { for (var n = 2; n < 1000; n++) { var t = n * (n + 1) / 2; if (Math.sqrt(t) % 1 === 0) return t; } }
    },
    {
      id: 'A237', cat: 'math', diff: 3, title: 'ふたごの 素数',
      q: '3 と 5、5 と 7、11 と 13 の ように、差が 2 の 素数の 組を「ふたご素数」と いいます。\n\n2つとも 100 以下の ふたご素数の 組は、全部で 何組 ある？',
      type: 'number', answer: 8, unit: '組',
      hints: ['(3,5) (5,7) (11,13) (17,19) の 次は？', '(29,31) (41,43) (59,61) …'],
      ex: '(3,5)・(5,7)・(11,13)・(17,19)・(29,31)・(41,43)・(59,61)・(71,73) の 8組。',
      check: function (H) { var c = 0; for (var p = 2; p + 2 <= 100; p++) if (H.isPrime(p) && H.isPrime(p + 2)) c++; return c; }
    }
  ], SINCE);
})(typeof window !== 'undefined' ? window : globalThis);
