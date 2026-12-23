/* 追加の 手作り問題（第6弾）：ひらめき・数理・論理・天びん・移動・概算。形は NOTES.md を 見てください。「今日の1問」には 2026-12-24 から 入る。
 * L115〜L117 の 手がかりは、乱数で 候補を作り「答えが 1つ・どの手がかりも 必要」な組を えらんだもの。 */
(function (root) {
  'use strict';
  var SINCE = '2026-12-24';
  var DAYS = ['日曜日', '月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日'];
  function ch(v) { return [v / 100, v / 10, v, v * 10, v * 100]; }
  var F = function (o) { o.cat = 'fermi'; o.kind = 'fermi'; o.type = 'fermi'; if (!o.choices) { o.choices = ch(o.value); o.answer = 2; } return o; };
  /* 「かならず 言えるのは どれ？」：k この 性質を 持つ／持たない ものが いる 世界を 全部 作り（どの性質にも 当てはまる ものが 1つは いる）、
   * 前提が 全部 成り立つ 世界の すべてで 成り立つ 選択肢が ちょうど 1つ → その番号。m.types＝いる ものの 型（ビット）、m.x＝「この〜」の 型 */
  function syl(k, premises, options) {
    var T = 1 << k, models = [];
    for (var set = 1; set < (1 << T); set++) {
      var types = []; for (var t = 0; t < T; t++) if (set >> t & 1) types.push(t);
      var okp = true; for (var p = 0; p < k; p++) if (!types.some(function (ty) { return ty >> p & 1; })) okp = false;
      if (!okp) continue;
      types.forEach(function (x) { models.push({ types: types, x: x }); });
    }
    var good = models.filter(function (m) { return premises.every(function (f) { return f(m); }); });
    if (!good.length) throw new Error('前提が 成り立たない');
    var valid = []; options.forEach(function (f, i) { if (good.every(f)) valid.push(i); });
    if (valid.length !== 1) throw new Error('かならず 言える 選択肢が ' + valid.length + 'こ');
    return valid[0];
  }
  function has(t, p) { return !!(t >> p & 1); }
  function all(m, p, q, neg) { return m.types.every(function (t) { return !has(t, p) || (has(t, q) !== !!neg); }); } // p なら q（neg：q でない）
  function some(m, f) { return m.types.some(f); }
  root.HIRAMEKI.add([
    /* ---------- ひらめき ---------- */
    {
      id: 'T141', cat: 'lateral', diff: 1, title: '3回 つづけて 表',
      q: 'ふつうの コインを 投げたら、3回 つづけて 表が 出ました。\n\n4回目に 表が 出る 確率は？',
      type: 'choice', choices: ['2分の1 より 大きい', 'ちょうど 2分の1', '2分の1 より 小さい'], keys: ['more', 'half', 'less'], answer: 1,
      hints: ['コインは 前に 何が 出たかを 覚えて いない。'],
      ex: 'コインに 記おくは ありません。前に 何回 表が つづいても、次に 表が 出る 確率は いつも 2分の1。「そろそろ 裏が 出る はず」は 思いこみです。',
      check: function () { var h = 0, n = 0; for (var m = 0; m < 16; m++) { if ((m & 7) !== 7) continue; n++; if (m >> 3 & 1) h++; } return h * 2 === n ? 'half' : h * 2 > n ? 'more' : 'less'; }
    },
    {
      id: 'T143', cat: 'lateral', diff: 1, title: 'かならず 同じ 誕生日',
      q: '誕生日は、2月29日も 入れて 366通り あります。\n\n「この中に、誕生日（月と日）が 同じ 2人が かならず いる」と 言い切るには、最少で 何人 集まれば よい？',
      type: 'number', answer: 367, unit: '人',
      hints: ['366人が 全員 ちがう 誕生日、という ことは ありうる。'],
      ex: '366人までは、全員の 誕生日が ちがう ことが ありえます。367人目は、どの日に 生まれていても だれかと 重なります。答えは 367人。',
      check: function () { var s = {}; for (var d = 0; d < 366; d++) { var x = new Date(Date.UTC(2024, 0, 1 + d)); s[x.getUTCMonth() + '/' + x.getUTCDate()] = 1; } return Object.keys(s).length + 1; }
    },
    {
      id: 'T142', cat: 'lateral', diff: 2, title: '大きい 1まいか 小さい 3まいか',
      q: '同じ 厚さの 丸い ピザが あります。同じ ねだんで、どちらかを えらべます。\n\n・直径 20cm の ピザ 1まい\n・直径 10cm の ピザ 3まい\n\nたくさん 食べられるのは どちら？',
      type: 'choice', choices: ['大きい 1まい', '小さい 3まい', 'どちらも 同じ'], keys: ['big', 'small', 'same'], answer: 0,
      hints: ['直径が 2倍に なると、広さは 2倍では ない。'],
      ex: '直径が 2倍だと、たても よこも 2倍なので 広さは 4倍。大きい 1まいは 小さい ピザ 4まいぶん。小さい 3まい より 多く 食べられます。',
      check: function () { var big = 10 * 10, small = 3 * 5 * 5; return big > small ? 'big' : big < small ? 'small' : 'same'; }
    },
    {
      id: 'T140', cat: 'lateral', diff: 3, title: '目かくしで 表を 同じ 数に',
      q: '机の 上に 100まいの コインが あり、ちょうど 10まいが 表、残りは 裏です。あなたは 目かくしを していて、さわっても 表か 裏かは わかりません。\n\n「コインを 何まいか えらんで 別の 山に 分け、その 山の コインを 全部 ひっくり返す」と、2つの 山の「表の 数」が かならず 同じに なります。\n\n何まい 分ければ よい？',
      type: 'number', answer: 10, unit: 'まい',
      hints: ['分けた 山に 表が h まい 入ったと する。残りの 山の 表は 10−h まい。', '分けた 山を 全部 ひっくり返すと、表は「分けた まい数 − h」まいに なる。'],
      ex: '10まい 分けます。その中に 表が h まい あれば、残りの 山の 表は 10−h まい。分けた 10まいを 全部 ひっくり返すと、表は 10−h まい。どの 10まいを えらんでも、かならず 同じに なります。',
      check: function (H) { return H.unique(H.range(1, 99), [function (k) { for (var h = Math.max(0, k - 90); h <= Math.min(k, 10); h++) if (k - h !== 10 - h) return false; return true; }], function (k) { return k; }); }
    },
    {
      id: 'T144', cat: 'lateral', diff: 3, title: 'トンネルの 中の 人',
      q: 'トンネルの 中を 人が 歩いています。いまいる 場所は、入口から トンネル 全体の 5分の2 の ところ。\n\nそのとき、後ろ（入口の 外）から 列車が 近づいて きました。人は、入口へ 走って もどっても、出口へ 走って にげても、どちらも ぎりぎり「列車と 同時に」トンネルの はしに 着きます。\n\n列車の 速さは、人が 走る 速さの 何倍？',
      type: 'number', answer: 5, unit: '倍',
      hints: ['入口へ もどる 場合：人が 5分の2 走る 間に、列車は 入口に 着く。', '出口へ にげる 場合で、人が 同じ 5分の2 だけ 走った とき、列車は ちょうど 入口。人は 出口まで あと 5分の1。'],
      ex: '人が トンネルの 5分の2 を 走る 間に、列車は 入口に 着きます。出口へ にげる 場合、その とき 人は 5分の4 地点に いて、出口まで あと 5分の1。この 間に 列車は トンネル 全体（5分の5）を 走って 追いつくので、速さは 5倍です。',
      check: function (H) { // トンネルの 長さ 5、人は 入口から 2。列車は 入口の 手前 D。速さは 人の k 倍
        return H.unique(H.product({ k: H.range(1, 40), D: H.range(1, 200) }), [function (w) { return 2 * w.k === w.D; }, function (w) { return 3 * w.k === w.D + 5; }], function (w) { return w.k; });
      }
    },
    /* ---------- 数理 ---------- */
    {
      id: 'A127', cat: 'math', diff: 1, title: '1回で 決まる じゃんけん',
      q: '2人で じゃんけんを 1回 します（グー・チョキ・パーは 同じ 確率で 出す）。\n\nあいこに ならず、1回で 勝ち負けが 決まる 確率は？',
      type: 'choice', choices: ['3分の1', '2分の1', '3分の2', '9分の8'], keys: ['3/9', '4.5/9', '6/9', '8/9'], answer: 2,
      hints: ['出し方は 3×3＝9通り。あいこは 何通り？'],
      ex: '9通りの うち、あいこは「グーグー・チョキチョキ・パーパー」の 3通り。残りの 6通りで 勝ち負けが 決まるので、9分の6＝3分の2。',
      check: function () { var c = 0; for (var a = 0; a < 3; a++) for (var b = 0; b < 3; b++) if (a !== b) c++; return c + '/9'; }
    },
    {
      id: 'A129', cat: 'math', diff: 1, title: '20cm の ひもで 囲む',
      q: '長さ 20cm の ひもを 全部 使って、長方形（正方形も ふくむ）を 作ります。たて・よこは どちらも 1cm きざみの 長さに します。\n\nいちばん 広く 囲めるとき、広さは 何cm²？',
      type: 'number', answer: 25, unit: 'cm²',
      hints: ['たて＋よこ＝10cm。1×9、2×8、3×7 … と ためそう。'],
      ex: 'たて＋よこ＝10cm。1×9＝9、2×8＝16、3×7＝21、4×6＝24、5×5＝25。たてと よこが 同じ（正方形）の とき いちばん 広く なります。',
      check: function () { var best = 0; for (var a = 1; a < 10; a++) best = Math.max(best, a * (10 - a)); return best; }
    },
    {
      id: 'A121', cat: 'math', diff: 2, title: '少なくとも 1回は 6',
      q: 'サイコロを 2回 ふります。\n\n少なくとも 1回は 6 が 出る 確率は？',
      type: 'choice', choices: ['6分の1', '3分の1（＝36分の12）', '36分の11', '2分の1'], keys: ['6/36', '12/36', '11/36', '18/36'], answer: 2,
      hints: ['「6分の1＋6分の1＝3分の1」だと、2回とも 6 の 場合を 2回 数えている。', '「1回も 6 が 出ない」のは 5×5＝25通り。'],
      ex: '36通りの うち、1回も 6 が 出ないのは 5×5＝25通り。残りの 11通りが「少なくとも 1回は 6」。36分の11 です（3分の1 より 少し 小さい）。',
      check: function () { var c = 0; for (var a = 1; a <= 6; a++) for (var b = 1; b <= 6; b++) if (a === 6 || b === 6) c++; return c + '/36'; }
    },
    {
      id: 'A123', cat: 'math', diff: 2, title: '毎年 7% ふえる',
      q: 'ある町の 人口は、毎年「前の年の 7%」ずつ ふえて います。\n\n人口が はじめて 2倍を こえるのは、何年後？',
      type: 'number', answer: 11, unit: '年後',
      hints: ['7% を 足していく だけなら 100÷7＝約 14年。でも、ふえた ぶんにも 7% が つく。', '1.07 を 何回 かけると 2 を こえる？ 10回で 約 1.97。'],
      ex: '毎年 1.07倍。10年で 約 1.97倍、11年で 約 2.10倍。11年後に はじめて 2倍を こえます。「72 を ふえる 割合（%）で わると、2倍に なる 年数の めやす」（72÷7＝約 10年）という 便利な 目安も あります。',
      check: function () { var x = 1, n = 0; while (x <= 2) { x *= 1.07; n++; } return n; }
    },
    {
      id: 'A126', cat: 'math', diff: 2, title: '池の 魚の 数',
      q: '池の 魚を 50ぴき つかまえ、しるしを つけて 池に もどしました。\n\n何日か して よく まざった ころ、40ぴき つかまえたら、その中に しるしの ついた 魚が 4ひき いました。\n\n池の 魚は、全部で およそ 何びき と 考えられる？',
      type: 'number', answer: 500, unit: 'ひき',
      hints: ['つかまえた 40ぴきの うち、しるしつきは 10分の1。', '池 全体でも、しるしつき（50ぴき）は 10分の1 くらいの はず。'],
      ex: '2回目に つかまえた 魚の 10分の1 が しるしつき。池 全体でも 同じ 割合だと 考えると、しるしつきの 50ぴきが 全体の 10分の1。全体は 約 500ぴき。生きものの 数を 調べる ときに 実際に 使われる 方法です。',
      check: function (H) { return H.unique(H.range(50, 5000), [function (n) { return 50 * 40 === 4 * n; }], function (n) { return n; }); }
    },
    {
      id: 'A128', cat: 'math', diff: 2, title: '「0」を 書く回数',
      q: '1 から 100 までの 整数を 全部 書きます。\n\n数字の「0」は、全部で 何回 書く？',
      type: 'number', answer: 11, unit: '回',
      hints: ['10, 20, …, 90 で 9回。', '100 には 0 が 2つ。'],
      ex: '10・20・…・90 に 1回ずつで 9回。100 に 2回。合わせて 11回。「10回」と 答えると、100 の 2つ目の 0 を 忘れています。',
      check: function () { var c = 0; for (var n = 1; n <= 100; n++) c += String(n).split('').filter(function (d) { return d === '0'; }).length; return c; }
    },
    {
      id: 'A130', cat: 'math', diff: 2, title: '100年間の うるう年',
      q: 'うるう年は 4年に 1度（4 で わりきれる 年）。ただし、100 で わりきれる 年は、400 で わりきれない かぎり うるう年では ありません。\n\n2001年から 2100年までの 100年間に、うるう年は 何回 ある？',
      type: 'number', answer: 24, unit: '回',
      hints: ['4 で わりきれる 年は 2004, 2008, …, 2100 の 25回。', '2100年は うるう年？'],
      ex: '4 で わりきれる 年は 25回 ありますが、2100年は 100 で わりきれて 400 で わりきれないので うるう年では ありません。25−1＝24回。（2000年は 400 で わりきれるので うるう年でした）',
      check: function () { var c = 0; for (var y = 2001; y <= 2100; y++) if (new Date(Date.UTC(y, 1, 29)).getUTCMonth() === 1) c++; return c; }
    },
    {
      id: 'A131', cat: 'math', diff: 2, title: '日曜日が 53回 ある年',
      q: 'うるう年では ない 年（365日）で、日曜日が 53回 ありました。\n\nこの年の 1月1日は 何曜日？',
      type: 'choice', choices: DAYS, answer: 0,
      hints: ['365日＝52週間と 1日。どの 曜日も 52回は ある。', '1日だけ あまる。その 1日は いつ？'],
      ex: '365＝7×52＋1。どの 曜日も 52回ずつ あり、あまりの 1日ぶん だけ 53回に なります。その 曜日は 1月1日（と 12月31日）の 曜日。だから 1月1日は 日曜日です。',
      check: function () { var hit = []; for (var st = 0; st < 7; st++) { var c = [0, 0, 0, 0, 0, 0, 0]; for (var d = 0; d < 365; d++) c[(st + d) % 7]++; if (c[0] === 53) hit.push(st); } if (hit.length !== 1) throw new Error('決まらない'); return DAYS[hit[0]]; }
    },
    {
      id: 'A120', cat: 'math', diff: 3, title: '同じ 誕生日の 2人',
      q: '何人か 集まった とき、「誕生日（月と日）が 同じ 2人が いる」確率を 考えます（1年は 365日、どの日に 生まれる 確率も 同じと する）。\n\nこの 確率が はじめて 2分の1 を こえるのは、何人 集まった とき？',
      type: 'number', answer: 23, unit: '人',
      hints: ['「自分と 同じ 誕生日の 人」では なく、「だれか 2人が 同じ」。組の 数は 人数より ずっと 多い。', '「全員 ちがう」確率を 計算する：365/365 × 364/365 × 363/365 × …'],
      ex: '「全員の 誕生日が ちがう」確率は 365/365 × 364/365 × 363/365 × … と かけて いきます。23人で これが 約 0.493 に なり、「同じ 2人が いる」確率は 約 0.507。23人でも 2人の 組は 253組 も あるので、意外と 重なります。',
      check: function () { var p = 1; for (var n = 1; n < 366; n++) { p *= (365 - (n - 1)) / 365; if (1 - p > 0.5) return n; } }
    },
    {
      id: 'A122', cat: 'math', diff: 3, title: '検査で「病気」と 出たら',
      q: 'ある 病気には、100人に 1人が かかっています。この 病気の 検査は、\n・病気の 人を 調べると 99% の 確率で「病気」と 出る\n・病気で ない 人を 調べても 1% の 確率で まちがって「病気」と 出る\n\nだれでも 同じように 検査を 受けた とき、「病気」と 出た 人が 本当に 病気である 確率は？',
      type: 'choice', choices: ['約 99%', '約 90%', '約 50%', '約 1%'], keys: ['99', '90', '50', '1'], answer: 2,
      hints: ['1万人が 検査を 受けたと して、人数で 考えよう。病気の 人は 100人。', '病気で ない 9900人の うち、まちがって「病気」と 出るのは 何人？'],
      ex: '1万人の うち 病気は 100人で、99人が「病気」と 出ます。病気で ない 9900人の 1%＝99人も「病気」と 出ます。「病気」と 出た 198人の うち 本当に 病気なのは 99人。ちょうど 半分です。病気の 人が 少ないと、まちがいの 方も 同じくらい 出てきます。',
      check: function () { var N = 10000, sick = N / 100, tp = sick * 99 / 100, fp = (N - sick) / 100, r = Math.round(100 * tp / (tp + fp)); return String(r); }
    },
    {
      id: 'A124', cat: 'math', diff: 3, title: '年れいを 2回 かけた 年',
      q: 'ある人には、「その年の 西暦」が「その年の 誕生日で なった 年れいを 2回 かけた 数」と ぴったり 同じに なる 年が あります。この人は 1950年 よりも 後に 生まれ、もう 生まれています（いまは 2026年）。\n\nこの人が 生まれたのは 西暦 何年？',
      type: 'number', answer: 1980, unit: '年',
      hints: ['同じ数を 2回 かけて 西暦らしい 数に なるのは？ 44×44＝1936、45×45＝2025、46×46＝2116。'],
      ex: '45×45＝2025。2025年に 45さいに なる 人は 1980年 生まれ。44×44＝1936年に 44さいなら 1892年 生まれ、46×46＝2116年に 46さいなら 2070年 生まれで、どちらも 条件に 合いません。',
      check: function (H) { return H.unique(H.product({ b: H.range(1951, 2026), x: H.range(1, 120) }), [function (w) { return w.b + w.x === w.x * w.x; }], function (w) { return w.b; }); }
    },
    {
      id: 'A125', cat: 'math', diff: 3, title: '牛と のびる 牧草',
      q: '牧場の 草は、毎日 同じ 速さで のびます。牛は どれも 同じ 量を 食べます。\n\nこの 牧場に 牛を 10頭 放すと、20日で 草を 食べつくします。15頭 放すと、10日で 食べつくします。\n\nでは、25頭 放すと 何日で 食べつくす？',
      type: 'number', answer: 5, unit: '日',
      hints: ['牛 1頭が 1日に 食べる 量を「1」と する。10頭×20日＝200、15頭×10日＝150。この差は 何？', '差の 50 は、10日ぶんの「のびた 草」。草は 1日に 5 ずつ のびる。はじめの 草は 100。'],
      ex: '牛 1頭の 1日ぶんを 1 と すると、20日で 食べた 量は 200、10日で 食べた 量は 150。差の 50 は 10日ぶんに のびた 草なので、1日に 5 のびます。はじめの 草は 150−50＝100。25頭なら、毎日 5 のびる 分を 5頭が 食べ、残り 20頭が はじめの 100 を 5日で 食べつくします。',
      check: function (H) { return H.unique(H.product({ g: H.range(1, 400), r: H.range(0, 30), d: H.range(1, 60) }), [function (w) { return w.g + 20 * w.r === 200; }, function (w) { return w.g + 10 * w.r === 150; }, function (w) { return w.g + w.d * w.r === 25 * w.d; }], function (w) { return w.d; }); }
    },
    {
      id: 'A132', cat: 'math', diff: 3, title: '4つの クイーン',
      q: 'チェスの クイーンは、たて・よこ・ななめに 何ますでも 進めます。\n\n4×4 の 盤に 4つの クイーンを、どの 2つも おたがいに 取れない（同じ たて・よこ・ななめの 線に のらない）ように 置きます。\n\n置き方は 何通り？（回したり うら返したり して 重なる ものも 別々に 数える）',
      type: 'number', answer: 2, unit: '通り',
      hints: ['どの 横の 列にも、どの たての 列にも、ちょうど 1つずつ。', 'かどに 置くと うまく いかない。1段目は 左から 2番目か 3番目。'],
      ex: '1段目を 左から 2番目に 置くと、2段目は 4番目、3段目は 1番目、4段目は 3番目 と 決まります。1段目を 3番目に 置くと その 左右 反対。かどから 始めると 行きづまるので、この 2通りだけです。',
      check: function (H) { return H.perms([0, 1, 2, 3]).filter(function (p) { for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) if (Math.abs(p[i] - p[j]) === j - i) return false; return true; }).length; }
    },
    /* ---------- 論理 ---------- */
    {
      id: 'L111', cat: 'logic', diff: 1, title: 'コックは 早起き',
      q: 'この 町では「コックは みんな 早起き」です。そして「タロは 早起きでは ない」。\n\nここから かならず 言えるのは どれ？',
      type: 'choice', choices: ['タロは コックだ', 'タロは コックでは ない', '早起きの 人は みんな コックだ', 'コックで ない 人は みんな 早起きでは ない'], keys: ['0', '1', '2', '3'], answer: 1,
      hints: ['もし タロが コックだったら、どうなる？'],
      ex: 'タロが コックなら 早起きの はず。でも タロは 早起きでは ない。だから タロは コックでは ありません。「早起きなら コック」や「コックで ないなら 早起きで ない」は、もとの 文からは 言えません（早起きの パン屋が いても よい）。',
      check: function () { // 性質 0＝コック、1＝早起き。x＝タロ
        return String(syl(2, [function (m) { return all(m, 0, 1); }, function (m) { return !has(m.x, 1); }],
          [function (m) { return has(m.x, 0); }, function (m) { return !has(m.x, 0); }, function (m) { return all(m, 1, 0); }, function (m) { return m.types.every(function (t) { return has(t, 0) || !has(t, 1); }); }]));
      }
    },
    {
      id: 'L112', cat: 'logic', diff: 2, title: '雨の日は バス',
      q: 'ハルは「雨の日は かならず バスで 学校へ 行く」と 決めています。\n\nここから かならず 言えるのは どれ？',
      type: 'choice', choices: ['バスで 行った 日は、かならず 雨だった', '雨で ない 日は、かならず バスで 行かない', 'バスで 行かなかった 日は、かならず 雨では なかった', 'バスで 行った 日は、かならず 雨では なかった'], keys: ['0', '1', '2', '3'], answer: 2,
      hints: ['晴れの日に バスで 行っても、決まりは やぶって いない。', '「バスで 行かなかった」のに 雨だったら、決まりを やぶった ことに なる。'],
      ex: '決まりは 雨の日の ことだけ。晴れの日に バスに 乗っても かまわないので、「バスなら 雨」「雨で なければ バスで ない」とは 言えません。でも、バスで 行かなかった 日が 雨だったら 決まりに 反します。だから その日は 雨では なかった、と 言えます。',
      check: function () { // 「日」の 性質 0＝雨、1＝バス
        return String(syl(2, [function (m) { return all(m, 0, 1); }],
          [function (m) { return all(m, 1, 0); }, function (m) { return m.types.every(function (t) { return has(t, 0) || !has(t, 1); }); }, function (m) { return m.types.every(function (t) { return has(t, 1) || !has(t, 0); }); }, function (m) { return all(m, 1, 0, true); }]));
      }
    },
    {
      id: 'L113', cat: 'logic', diff: 2, title: '鈴の 入った 箱',
      q: '倉庫の 箱に ついて、次の ことが わかっています。\n\n・赤い 箱には、かならず 鈴が 入っている\n・鈴が 入っている 箱は、どれも 重い\n・目の前の「この箱」は 重い\n\nここから かならず 言えるのは どれ？',
      type: 'choice', choices: ['この箱は 赤い', 'この箱には 鈴が 入っている', '赤い 箱は どれも 重い', '重い 箱は どれも 赤い'], keys: ['0', '1', '2', '3'], answer: 2,
      hints: ['重い 箱が、鈴の ほかの 理由で 重い ことも ある。', '赤い 箱 → 鈴 → 重い、と つなげると？'],
      ex: '赤い 箱には 鈴が あり、鈴が あれば 重いので、「赤い 箱は どれも 重い」は かならず 言えます。でも 逆は 言えません。この箱は、石が 入っていて 重い だけ かもしれないので、赤いとも 鈴入りとも 決まりません。',
      check: function () { // 性質 0＝赤い、1＝鈴、2＝重い。x＝この箱
        return String(syl(3, [function (m) { return all(m, 0, 1); }, function (m) { return all(m, 1, 2); }, function (m) { return has(m.x, 2); }],
          [function (m) { return has(m.x, 0); }, function (m) { return has(m.x, 1); }, function (m) { return all(m, 0, 2); }, function (m) { return all(m, 2, 0); }]));
      }
    },
    {
      id: 'L110', cat: 'logic', diff: 2, title: 'うそを つく 曜日',
      q: 'ふたごの ロボット アルと ベルは、決まった 曜日に だけ うそを つきます（ほかの 曜日は 本当の ことを 言う）。\n\n・アルが うそを つくのは 月・水・金\n・ベルが うそを つくのは 火・木・土\n\nある日、2人は こう 言いました。\nアル「きのう、ぼくは うそを ついたよ」\nベル「きのう、わたしは 本当の ことを 言ったわ」\n\n今日は 何曜日？',
      type: 'choice', choices: DAYS, answer: 1,
      hints: ['ベルの 言葉から 考えよう。今日が ベルの「本当の日」なら、きのうも「本当の日」の はず。', 'ベルの 本当の日が 2日 つづくのは、日曜 → 月曜 だけ。'],
      ex: 'ベルが 今日 本当の ことを 言っているなら、きのうも 今日も ベルの 本当の日。それは 日曜 → 月曜 だけ なので、今日は 月曜日。ベルが 今日 うそつきなら「きのうも うその日」の はずですが、ベルの うその日は 2日 つづきません。月曜日は アルの うその日で、「きのう うそを ついた」は うそ（日曜は 本当の日）。ぴったり 合います。',
      check: function (H) {
        var A = [1, 3, 5], B = [2, 4, 6], lie = function (L, d) { return L.indexOf((d + 7) % 7) >= 0; };
        return H.unique(H.range(0, 6), [function (d) { return (lie(A, d - 1) === true) === !lie(A, d); }, function (d) { return (lie(B, d - 1) === false) === !lie(B, d); }], function (d) { return DAYS[d]; });
      }
    },
    {
      id: 'L116', cat: 'logic', diff: 2, title: '5人の 円卓',
      q: '円い テーブルに ハル・リク・ユイ・サキ・トモ の 5人が 同じ 間かくで すわっています。\n\n・リクから 時計回りに 見て、すぐ次が サキ\n・ユイから 時計回りに 見て、2つ先が サキ\n・ハルと ユイは となりどうし ではない\n\nハルから 時計回りに、5人を 順に ならべてください。',
      type: 'order', items: ['ハル', 'リク', 'ユイ', 'サキ', 'トモ'], answer: [0, 4, 2, 1, 3],
      hints: ['はじめの 2つから、時計回りに「ユイ → リク → サキ」と 3人が つづく。', '残りの 2席（サキの 次と、ユイの 手前）に ハルと トモ。ユイの となりに なれないのは？'],
      ex: '時計回りに「ユイ・リク・サキ」が つづきます。サキの 次と、その次（ユイの 手前）が ハルと トモ。ハルは ユイの となりに なれないので、サキの 次が ハル、その次が トモ。ハルから 時計回りに ハル・トモ・ユイ・リク・サキ。',
      check: function (H) {
        var ws = H.perms(['リク', 'ユイ', 'サキ', 'トモ']).map(function (p) { var o = ['ハル'].concat(p), w = { _o: o }; o.forEach(function (n, i) { w[n] = i; }); return w; });
        return H.unique(ws, [function (w) { return (w.リク + 1) % 5 === w.サキ; }, function (w) { return (w.ユイ + 2) % 5 === w.サキ; }, function (w) { var d = (w.ハル - w.ユイ + 5) % 5; return d === 2 || d === 3; }], function (w) { return w._o; });
      }
    },
    {
      id: 'L114', cat: 'logic', diff: 3, title: '左ききの 画家',
      q: 'ある 村に ついて、次の 2つが わかっています。\n\n・画家の 中には、左ききの 人が いる\n・左ききの 人は、みんな 手先が 器用だ\n\nここから かならず 言えるのは どれ？',
      type: 'choice', choices: ['画家は みんな 器用だ', '器用な 人は みんな 左ききだ', '器用な 画家が 少なくとも 1人 いる', '左ききで ない 画家は 器用では ない'], keys: ['0', '1', '2', '3'], answer: 2,
      hints: ['「左ききの 画家」が 少なくとも 1人 いる。その人は 器用？'],
      ex: '左ききの 画家が 1人は いて、左ききなら 器用。だから「器用な 画家が 少なくとも 1人 いる」は かならず 言えます。右ききの 画家の ことは 何も わからないので、「みんな 器用」とも「器用では ない」とも 言えません。',
      check: function () { // 性質 0＝画家、1＝左きき、2＝器用
        return String(syl(3, [function (m) { return some(m, function (t) { return has(t, 0) && has(t, 1); }); }, function (m) { return all(m, 1, 2); }],
          [function (m) { return all(m, 0, 2); }, function (m) { return all(m, 2, 1); }, function (m) { return some(m, function (t) { return has(t, 0) && has(t, 2); }); }, function (m) { return m.types.every(function (t) { return !(has(t, 0) && !has(t, 1)) || !has(t, 2); }); }]));
      }
    },
    {
      id: 'L118', cat: 'logic', diff: 3, title: '歌手と 早口',
      q: 'ある 町に ついて、次の 2つが わかっています。\n\n・歌手は みんな 早口だ\n・早口の 人の 中には、方向おんちの 人が いる\n\nここから かならず 言えるのは どれ？',
      type: 'choice', choices: ['方向おんちの 歌手が いる', '方向おんちの 人は みんな 早口だ', '歌手に 方向おんちは いない', '上の 3つは どれも「かならず」とは 言えない'], keys: ['0', '1', '2', '3'], answer: 3,
      hints: ['早口で 方向おんちの 人は、歌手 かもしれないし、歌手で ない かもしれない。'],
      ex: '早口で 方向おんちの 人が いる、と わかる だけ。その人が 歌手か どうかは 決まりません（早口の アナウンサー かも しれない）。だから「方向おんちの 歌手が いる」とも「いない」とも 言えません。早口で ない 方向おんちの 人も いて かまいません。どれも かならず とは 言えません。',
      check: function () { // 性質 0＝歌手、1＝早口、2＝方向おんち。はじめの 3つの どれも「かならず」では ない ことを 確かめる
        var T = [function (m) { return some(m, function (t) { return has(t, 0) && has(t, 2); }); }, function (m) { return all(m, 2, 1); }, function (m) { return !some(m, function (t) { return has(t, 0) && has(t, 2); }); }];
        var prem = [function (m) { return all(m, 0, 1); }, function (m) { return some(m, function (t) { return has(t, 1) && has(t, 2); }); }];
        var valid = []; T.forEach(function (f, i) { try { if (syl(3, prem, [f, function () { return false; }]) === 0) valid.push(i); } catch (e) {} });
        if (valid.length > 1) throw new Error('2つ以上 言える'); return String(valid.length ? valid[0] : 3);
      }
    },
    {
      id: 'L115', cat: 'logic', diff: 3, title: '5人の 行列',
      q: 'ソラ・ミオ・カイ・レン・ナツ の 5人が 1列に ならんでいます。\n\n・ソラと ナツの 間に ちょうど 2人\n・カイと ミオの 間に ちょうど 2人\n・カイと ソラの 間に ちょうど 1人\n・レンの すぐ後ろは ソラ\n\n先頭から 順に ならべてください。',
      type: 'order', items: ['ソラ', 'ミオ', 'カイ', 'レン', 'ナツ'], answer: [4, 2, 3, 0, 1],
      hints: ['「間に 2人」に なれるのは、1番目と 4番目、または 2番目と 5番目 だけ。', 'ソラ・ナツ が 片方の 組、カイ・ミオ が もう片方の 組。ソラの 前には レンが いる。'],
      ex: '「間に 2人」は (1番,4番) か (2番,5番)。ソラ・ナツ が (1,4) の 組なら、ソラは 前に レンが いるので 4番、ナツ 1番。カイは ソラと 2つ ちがいで 2番、ミオ 5番、レン 3番。ソラ・ナツ が (2,5) の 組だと、どう 置いても 合いません。ナツ・カイ・レン・ソラ・ミオ。',
      check: function (H) {
        return H.unique(H.ranks(['ソラ', 'ミオ', 'カイ', 'レン', 'ナツ']), [function (w) { return Math.abs(w.ソラ - w.ナツ) === 3; }, function (w) { return Math.abs(w.カイ - w.ミオ) === 3; }, function (w) { return Math.abs(w.カイ - w.ソラ) === 2; }, function (w) { return w.レン + 1 === w.ソラ; }], function (w) { return w._order; });
      }
    },
    {
      id: 'L117', cat: 'logic', diff: 3, title: '4人の 習いごと',
      q: 'ハル・リク・ユイ・サキ は、水泳・ピアノ・書道・サッカー を 1つずつ 習っています。習う日は 月・火・水・木 の どれかで、4人とも ちがう 曜日です。\n\n・サッカーは 木曜日\n・ユイの 習いごとは 月曜日 ではない\n・ユイの 習いごとは 水泳より 前の 曜日\n・ハルの 習いごとの 次の日が ピアノ\n・サキの 習いごとは 木曜日 ではない\n\nサキの 習いごとは？',
      type: 'choice', choices: ['水泳', 'ピアノ', '書道', 'サッカー'], answer: 0,
      hints: ['ユイは 月曜で なく、水泳より 前。水泳は 木曜（サッカー）では ないので、水泳は 水曜、ユイは 火曜。', 'ハルの 次の日が ピアノ。ハルが 水曜だと ピアノが 木曜に なって しまう。'],
      ex: '水泳は ユイより 後で、木曜では ないので 水曜。ユイは 火曜。ハルの 次の日が ピアノなので、ハルは 月曜（ピアノは 火曜で ユイ）。サキは 木曜では ないので 水曜＝水泳。（リクが 木曜の サッカー、ハルは 書道）',
      check: function (H) {
        var ws = []; H.perms(['水泳', 'ピアノ', '書道', 'サッカー']).forEach(function (s) { H.perms([0, 1, 2, 3]).forEach(function (d) { ws.push({ s: s, d: d }); }); }); // 0 ハル・1 リク・2 ユイ・3 サキ。d＝曜日（0 月〜3 木）
        var day = function (w, k) { return w.d[w.s.indexOf(k)]; };
        return H.unique(ws, [function (w) { return day(w, 'サッカー') === 3; }, function (w) { return w.d[2] !== 0; }, function (w) { return w.d[2] < day(w, '水泳'); }, function (w) { return w.d[0] + 1 === day(w, 'ピアノ'); }, function (w) { return w.d[3] !== 3; }], function (w) { return w.s[3]; });
      }
    },
    /* ---------- 天びん・計量 ---------- */
    {
      id: 'S56', cat: 'scale', diff: 1, title: '23g を はかる',
      q: '1g・2g・4g・8g・16g の おもりが 1こずつ あります。天びんの 片方の皿に 23g の 品物、もう片方の皿に おもりを のせて、ぴったり つりあわせます。\n\n使う おもりは 何こ？',
      type: 'number', answer: 4, unit: 'こ',
      hints: ['大きい おもりから 順に、入るだけ 使う。23−16＝7。'],
      ex: '23＝16＋4＋2＋1。8g だけ 使わないので 4こ。この 5つの おもりでは、どの 重さも 作り方は 1通りしか ありません。',
      check: function (H) { return H.unique(H.range(0, 31), [function (m) { var s = 0; for (var i = 0; i < 5; i++) if (m >> i & 1) s += 1 << i; return s === 23; }], function (m) { var c = 0; for (var i = 0; i < 5; i++) c += m >> i & 1; return c; }); }
    },
    {
      id: 'S57', cat: 'scale', diff: 2, title: '9L・5L・2L の 入れもの',
      q: '9L の 入れものに ジュースが いっぱい 入っています。ほかに 空の 5L と 2L の 入れものが あります（どれも 目もりは なし）。\n\n1回の 操作で、「ある 入れものから 別の 入れものへ、相手が いっぱいに なるか 自分が 空に なるまで」移せます。\n\n9L の 入れものに ちょうど 8L を 残すには、最少で 何回？',
      type: 'number', answer: 5, unit: '回',
      hints: ['取りのぞきたいのは 1L だけ。5L と 2L で「1L」を 作るには？', '5L から 2L を 2回 くみ出すと 1L 残る。'],
      ex: '①9L → 5L（4・5・0）②5L → 2L（4・3・2）③2L → 9L（6・3・0）④5L → 2L（6・1・2）⑤2L → 9L（8・1・0）。5L の 入れものに 1L だけ 残して、あとは 9L に もどします。5回。',
      check: function (H) {
        var caps = [9, 5, 2];
        return H.bfs([9, 0, 0], function (s) { var o = []; for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) if (i !== j) { var m = Math.min(s[i], caps[j] - s[j]); if (m > 0) { var t = s.slice(); t[i] -= m; t[j] += m; o.push(t); } } return o; }, function (s) { return s[0] === 8; }, 40);
      }
    },
    {
      id: 'S58', cat: 'scale', diff: 3, title: '4分と 7分の 砂時計',
      q: '4分の 砂時計と 7分の 砂時計が あります。はじめに 2つを 同時に ひっくり返して スタート。そのあとは、「どちらかの 砂が 落ちきった しゅんかん」に だけ、好きな 砂時計を（とちゅうの ものも）ひっくり返せます。\n\nスタートから 数えて「ちょうど その 時間に 砂が 落ちきる」ように できない のは、次の どれ？',
      type: 'choice', choices: ['6分', '8分', '9分', '10分'], keys: ['6', '8', '9', '10'], answer: 0,
      hints: ['8分＝4分を 2回。9分・10分は、7分が 落ちた ときに 4分の 方を どうするか。', '7分の とき、4分の 砂時計（4分で 1度 ひっくり返した）は 上に 1分ぶん、下に 3分ぶん。'],
      ex: '8分：4分で 4分の 方を ひっくり返す（4＋4）。10分：さらに 7分の ときに 4分の 方を もう1度 ひっくり返す（下に たまった 3分ぶんが 落ちる：7＋3）。9分：4分で 4分の 方を、7分で 7分の 方を ひっくり返し、8分（4分の 方が 落ちきる）で 7分の 方を もう1度 返す（1分ぶん だけ もどる：8＋1）。6分は むり：4分の ときに どちらを ひっくり返しても、次に 落ちきるのは 7分か 8分です。',
      check: function () {
        var caps = [4, 7], T = 12, seen = {}, times = {}, st = [[0, [0, 0]]];
        while (st.length) {
          var cur = st.pop(), t = cur[0], top = cur[1], key = t + ':' + top.join(','); if (seen[key]) continue; seen[key] = 1;
          for (var m = 0; m < 4; m++) { var nt = top.map(function (x, i) { return m >> i & 1 ? caps[i] - x : x; }), run = nt.filter(function (x) { return x > 0; }); if (!run.length) continue; var dt = Math.min.apply(null, run); if (t + dt > T) continue; times[t + dt] = 1; st.push([t + dt, nt.map(function (x) { return Math.max(0, x - dt); })]); }
        }
        var no = ['6', '8', '9', '10'].filter(function (k) { return !times[k]; }); if (no.length !== 1) throw new Error('できない ものが 1つ ではない'); return no[0];
      }
    },
    /* ---------- 移動・手数 ---------- */
    {
      id: 'M53', cat: 'move', diff: 1, title: '3つの カップ',
      q: '左・まん中・右に 3つの カップが ふせて あり、右の カップの 中に 玉が 入っています。次の 順に カップを 入れかえました（玉は カップと いっしょに 動く）。\n\n①左と まん中 ②まん中と 右 ③左と 右 ④左と まん中\n\n玉が 入っている カップは、いま どこ？',
      type: 'choice', choices: ['左', 'まん中', '右'], answer: 0,
      hints: ['玉の 入った カップ だけを 目で 追おう。①では 動かない。'],
      ex: '①左と まん中：玉（右）は 動かない。②まん中と 右：玉は まん中へ。③左と 右：動かない。④左と まん中：玉は 左へ。',
      check: function () { var pos = 2;[[0, 1], [1, 2], [0, 2], [0, 1]].forEach(function (s) { if (pos === s[0]) pos = s[1]; else if (pos === s[1]) pos = s[0]; }); return ['左', 'まん中', '右'][pos]; }
    },
    {
      id: 'M50', cat: 'move', diff: 1, title: 'となりの 2まいを うら返す',
      q: '4まいの コインが 横1列に「表・裏・表・裏」と ならんでいます。\n\n1回の 操作で、「となりあった 2まい」を 同時に うら返せます。\n\n4まい 全部を 表に するには、最少で 何回？',
      type: 'number', answer: 2, unit: '回',
      hints: ['まん中の 2まい（裏・表）を うら返すと「表・表・裏・裏」。'],
      ex: 'まん中の 2まいを うら返すと「表・表・裏・裏」。右の 2まいを うら返すと「表・表・表・表」。2回。1回では 裏の 2まい（となりあって いない）を 同時に 直せません。',
      check: function (H) { return H.bfs('HTHT', function (s) { var o = []; for (var i = 0; i < 3; i++) { var a = s.split(''); a[i] = a[i] === 'H' ? 'T' : 'H'; a[i + 1] = a[i + 1] === 'H' ? 'T' : 'H'; o.push(a.join('')); } return o; }, function (s) { return s === 'HHHH'; }, 20); }
    },
    {
      id: 'M51', cat: 'move', diff: 2, title: 'いちばんの 近道',
      q: '5つの 町 A・B・C・D・E を 道が つないでいます。道の 長さ（km）は 次の とおり（どちら向きにも 通れる）。\n\nA–B 4　A–C 2　B–C 1　B–D 5\nB–E 9　C–D 8　C–E 10　D–E 2\n\nA から E まで、いちばん 短い 行き方で 何km？',
      type: 'number', answer: 10, unit: 'km',
      hints: ['A から B へは、まっすぐ（4km）より C を 通る 方（2＋1＝3km）が 近い。', 'B から E へは、まっすぐ（9km）より D を 通る 方（5＋2＝7km）が 近い。'],
      ex: 'A → C → B → D → E で 2＋1＋5＋2＝10km。A–C–E は 12km、A–B–E は 13km、A–C–D–E は 12km。遠回りに 見える 道の 方が 近い ことが あります。',
      check: function () {
        var E = { AB: 4, AC: 2, BC: 1, BD: 5, BE: 9, CD: 8, CE: 10, DE: 2 }, d = { A: 0 }, done = {};
        for (;;) { var u = null; 'ABCDE'.split('').forEach(function (n) { if (!done[n] && n in d && (u === null || d[n] < d[u])) u = n; }); if (u === null) break; done[u] = 1; Object.keys(E).forEach(function (e) { if (e.indexOf(u) < 0) return; var v = e.replace(u, ''); if (!(v in d) || d[v] > d[u] + E[e]) d[v] = d[u] + E[e]; }); }
        return d.E;
      }
    },
    {
      id: 'M52', cat: 'move', diff: 3, title: '5つの 町を ひとまわり',
      q: '5つの 町 A・B・C・D・E は、どの 2つも 道で つながっています。道の 長さ（km）は 次の とおり。\n\nA–B 3　A–C 6　A–D 5　A–E 7\nB–C 4　B–D 8　B–E 6\nC–D 3　C–E 5　D–E 4\n\nA を 出発して、ほかの 4つの 町を 1回ずつ まわり、A に もどります。いちばん 短い まわり方で、全部で 何km？',
      type: 'number', answer: 21, unit: 'km',
      hints: ['短い 道（3km が 2本、4km が 2本）を できるだけ 使いたい。', 'A–B（3）・B–C（4）・C–D（3）・D–E（4）と つなぐと、最後は E–A（7）。'],
      ex: 'A → B → C → D → E → A で 3＋4＋3＋4＋7＝21km。A → B → C → E → D → A（3＋4＋5＋4＋5）も 21km。全部で 12通りの まわり方を 調べても、21km より 短い ものは ありません。',
      check: function (H) {
        var D = { AB: 3, AC: 6, AD: 5, AE: 7, BC: 4, BD: 8, BE: 6, CD: 3, CE: 5, DE: 4 }, g = function (a, b) { return D[a < b ? a + b : b + a]; }, best = 1e9;
        H.perms(['B', 'C', 'D', 'E']).forEach(function (p) { var r = ['A'].concat(p, ['A']), s = 0; for (var i = 0; i < 5; i++) s += g(r[i], r[i + 1]); best = Math.min(best, s); });
        return best;
      }
    },
    /* ---------- 概算 ---------- */
    F({ id: 'F60', diff: 1, title: '音が 1km 進む 時間', q: '音は 空気の中を 1秒に 約 340m 進みます。1km 先まで とどくのに、およそ 何秒？', unit: '秒', value: 3,
      model: [['1km ＝ 1000m', 1000], ['÷ 1秒に 340m', 1 / 340]],
      hints: ['340m × 3 ＝ 約 1km。'], ex: '1000÷340＝約 3秒。かみなりが 光ってから 音が するまで 3秒なら、約 1km 先に 落ちた ことに なります。' }),
    F({ id: 'F61', diff: 1, title: '1万歩は 何km？', q: '1万歩 歩くと、およそ 何km？（1歩 70cm）', unit: 'km', value: 7,
      model: [['1万歩', 1e4], ['× 1歩 0.0007km', 0.0007]],
      hints: ['1万歩 × 0.7m ＝ 7000m。'], ex: '0.7m×1万＝7000m＝7km。時速 4km で 歩くと 2時間 近く かかります。' }),
    F({ id: 'F62', diff: 1, title: '千羽鶴を 折る 時間', q: '折り鶴を 1羽 折るのに 3分 かかります。1人で 千羽鶴（1000羽）を 折ると、およそ 何時間？', unit: '時間', value: 50,
      model: [['1000羽', 1000], ['× 1羽 3分 ＝ 0.05時間', 0.05]],
      hints: ['1時間で 20羽。'], ex: '1時間に 20羽 なので、1000羽で 50時間。毎日 1時間ずつ 折ると 2か月 近く かかります。' }),
    F({ id: 'F63', diff: 1, title: '光は 1秒で 地球 何周？', q: '光は 1秒に 約 30万km 進みます。地球 1周（約 4万km）を、1秒で およそ 何周 できる 速さ？', unit: '周', value: 7,
      model: [['1秒に 30万km', 3e5], ['÷ 地球 1周 4万km', 1 / 4e4]],
      hints: ['30万 ÷ 4万。'], ex: '30万÷4万＝7.5。「光は 1秒で 地球を 7周半」と よく 言われます。' }),
    F({ id: 'F64', diff: 1, title: 'マラソンを 歩くと', q: 'マラソンの きょり（約 42km）を、時速 4km で 休まず 歩くと、およそ 何時間？', unit: '時間', value: 10,
      model: [['42km', 42], ['÷ 時速 4km', 1 / 4]],
      hints: ['40÷4＝10。'], ex: '42÷4＝約 10時間半。トップ選手は これを 2時間あまりで 走るので、歩く 速さの 約 5倍です。' }),
    F({ id: 'F65', diff: 2, title: '月の 光が とどくまで', q: '月で はね返った 光が 地球に とどくまで、およそ 何秒？（月まで 約 38万km、光は 1秒に 約 30万km）', unit: '秒', value: 1, truth: 1.3,
      model: [['月まで 38万km', 3.8e5], ['÷ 光の速さ 秒速 30万km', 1 / 3e5]],
      hints: ['38万 ÷ 30万。'], ex: '38万÷30万＝約 1.3秒。月を 見上げた とき、見えているのは 約 1.3秒 前の 月です（太陽は 約 8分 前）。' }),
    F({ id: 'F66', diff: 2, title: '1億まで 数えると', q: '1秒に 1つずつ、休まずに 1 から 1億まで 数えると、およそ 何年 かかる？', unit: '年', value: 3,
      model: [['1億秒', 1e8], ['÷ 1年の 秒数 約 3150万', 1 / 3.15e7]],
      hints: ['1年は 約 3000万秒。'], ex: '1億秒÷約 3150万秒＝約 3.2年。ねむらずに 数えても 3年 以上。大きな 数を 言うのに 1秒 以上 かかるので、本当は もっと かかります。' }),
    F({ id: 'F67', diff: 2, title: '新幹線で 月まで', q: '時速 300km の 新幹線で、月まで（約 38万km）休まず 走ると、およそ 何日 かかる？', unit: '日', value: 50,
      model: [['月まで 38万km', 3.8e5], ['÷ 時速 300km ＝ 時間', 1 / 300], ['÷ 1日 24時間', 1 / 24]],
      hints: ['38万÷300＝約 1270時間。'], ex: '38万km÷時速 300km＝約 1270時間＝約 53日。2か月 足らずで 着く 計算です（歩くと 約 11年）。' }),
    F({ id: 'F68', diff: 2, title: '赤道の 上の 速さ', q: '地球は 1日に 1回 まわります。赤道（1周 約 4万km）の 上に 立っている 人は、地球の 回転で 1時間に およそ 何km 動いている？', unit: 'km', value: 2000, truth: 1670,
      model: [['赤道 1周 4万km', 4e4], ['÷ 24時間', 1 / 24]],
      hints: ['4万 ÷ 24。'], ex: '4万km÷24時間＝時速 約 1670km。ジェット機（時速 約 900km）の 2倍 近い 速さで、わたしたちは 毎日 まわって います。' }),
    F({ id: 'F69', diff: 2, title: '自転車で 日本を たてに', q: '日本列島の 北の はしから 南の はしまで（約 3000km）を、自転車で 時速 15km・1日 6時間ずつ 走ると、およそ 何日 かかる？', unit: '日', value: 30,
      model: [['3000km', 3000], ['÷ 1日に 走る 15km×6時間＝90km', 1 / 90]],
      hints: ['1日に 15×6＝90km。'], ex: '1日に 90km 進むので、3000÷90＝約 33日。およそ 1か月の 旅に なります。' }),
    F({ id: 'F70', diff: 2, title: '80年は 何秒？', q: '80年は、およそ 何秒？', unit: '秒', value: 3e9,
      model: [['1年の 秒数 約 3150万', 3.15e7], ['× 80年', 80]],
      hints: ['1年は 約 3000万秒。'], ex: '約 3150万秒×80＝約 25億秒。10億秒は 約 32年 なので、80年で 25億秒ほど。けたで 言えば「数十億秒」です。' }),
    F({ id: 'F71', diff: 3, title: '地球が 1年で 進む きょり', q: '地球は 太陽の まわりを 1年で 1周します。太陽までの きょり（円の 半径）は 約 1億5000万km。地球が 1年で 進む きょりは、およそ 何km？', unit: 'km', value: 1e9, truth: 9.4e8,
      model: [['半径 1億5000万km × 2', 3e8], ['× 円周率 3.14', 3.14]],
      hints: ['円の まわりの 長さ ＝ 直径 × 3.14。', '直径は 3億km。'], ex: '直径 3億km×3.14＝約 9億4000万km。およそ 10億km を 1年で 進むので、地球は 1秒に 約 30km も 動いています。' })
  ], SINCE);
})(typeof window !== 'undefined' ? window : globalThis);
