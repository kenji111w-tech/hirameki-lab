/* 「くわしく」第4弾：動く 図の 部品（scene）と、それを 使う かいせつ。
 *  部品は 手順を 実際に 動かして 図と 文を 作る。きまりに 合わない 手順・答えと ちがう 結果は 例外 → tools/verify.js で NG。
 *   scale（天びん）：皿が かたむき、コインが 皿と 机を 行き来する。かたむきは「例の 世界」の 重さから 計算。候補（ニセモノかも）を 色で 見せる。
 *   banks（川わたり）：岸と ボート。乗る 人・物を 手順ごとに 動かし、残した 岸で きまり（check）を 調べる。js/sims.js の ferry 設定も 使える。
 *   slide（スライドパズル）・hanoi（円ばんの 塔）・frogs（カエルの 入れかえ）：コマが 動く。
 *   roll（サイコロを ころがす）：盤の 上を 動き、上・まわりの 目が 変わる。 net（展開図）：面が すべって「底・かべ・ふた」の 形に ならび、向かいあう 面を 同じ 色に。
 *  scene の 部品：[x, y, 幅, 高さ, 文字, class, 回転（度）, 文字の 大きさ]（box の 単位）。app.js の sceneHTML が 描く。 */
(function (g) {
  'use strict';
  var HI = g.HIRAMEKI, M = HI.more = HI.more || {};
  var MARU = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳';
  function err(m) { throw new Error(m); }
  /* steps（intro＋本体＋outro）と こまの 番号を そろえる */
  function compose(o, body, frames, bodyAt) {
    var intro = o.intro || [], outro = o.outro || [], at = [];
    intro.forEach(function () { at.push(0); });
    bodyAt.forEach(function (f) { at.push(f); });
    outro.forEach(function () { at.push(frames.length - 1); });
    var r = { idea: o.idea, steps: intro.concat(body).concat(outro), viz: { type: 'scene', box: o._box, frames: frames, at: at } };
    if (o.table) r.table = o.table; if (o.tableAt) r.tableAt = o.tableAt; if (o.note) r.note = o.note;
    if (!r.idea) delete r.idea;
    return r;
  }

  /* ---------- 天びん ----------
   * o = { names: [コインの 名前…], base: 本物の 重さ, worlds: [{ w: [重さ…], name }]（ありうる 世界。なければ mode と n から 作る）,
   *       mode: 'heavy'|'light'|'either', truth: 例に する 世界の 番号, plan: [[[左の 番号…], [右の 番号…]], …],
   *       refs: [本物と わかって いる コインの 番号…], cls: [コインごとの class], expect: はかる 回数, one: true（最後に 候補が 1つに なる こと）, intro, outro, idea, note, table }
   *  文は「k回目：左 … 右 … → 結果。候補 …」を 自動で 作る。 */
  function scale(o) {
    var N = o.names.length, base = o.base == null ? 10 : o.base, worlds = o.worlds;
    if (!worlds) {
      worlds = [];
      for (var i = 0; i < N; i++) {
        if ((o.refs || []).indexOf(i) >= 0) continue;
        [o.mode === 'light' ? [] : [1], o.mode === 'heavy' ? [] : [-1]].forEach(function (ds) { ds.forEach(function (d) { var w = o.names.map(function () { return base; }); w[i] = base + d; worlds.push({ w: w, name: o.names[i] + 'が ' + (d > 0 ? '重い' : '軽い') }); }); });
      }
    }
    var truth = worlds[o.truth || 0], live = worlds.slice(), W = 100, Hh = 58, frames = [], body = [], bodyAt = [];
    o._box = [W, Hh];
    var cs = 7.2, gap = 0.5;
    function status(i) {
      if (o.status) return o.status(i, live);
      var ab = live.filter(function (wd) { return wd.w[i] !== base; }).length;
      if (!ab) return 'ok'; if (live.length === 1) return 'fake'; return 'cand';
    }
    function draw(L, R, tilt, label, res) {
      var it = {}, ang = tilt * 7, dy = Math.sin(ang * Math.PI / 180) * 34;
      it.base = [40, 52, 20, 4, '', 'base']; it.post = [48.6, 18, 2.8, 35, '', 'post'];
      it.beam = [14, 16.5, 72, 2.6, '', 'beam', ang];
      var ly = 22 - dy, ry = 22 + dy;
      it.panL = [3, ly + 6, 28, 7, '', 'pan']; it.panR = [69, ry + 6, 28, 7, '', 'pan'];
      it.res = [30, 0.5, 40, 7, res || '', 'res' + (res ? '' : ' off'), 0, 4.2];
      if (!res) delete it.res;
      function pile(list, x0, ytop) { list.forEach(function (c, k) { var col = k % 4, row = Math.floor(k / 4); it['c' + c] = [x0 + col * (cs + gap), ytop - (row + 1) * (cs + gap) + 6, cs, cs, o.names[c], 'coin ' + status(c) + ' ' + ((o.cls || [])[c] || ''), 0, o.names[c].length > 2 ? 2.6 : 3.6]; }); }
      pile(L, 3.6 + (28 - Math.min(4, L.length) * (cs + gap)) / 2, ly + 6);
      pile(R, 69.6 + (28 - Math.min(4, R.length) * (cs + gap)) / 2, ry + 6);
      var idle = []; for (var c = 0; c < N; c++) if (L.indexOf(c) < 0 && R.indexOf(c) < 0) idle.push(c);
      idle.forEach(function (c, k) { /* 机の 上：左右 2か所に 5つずつ */
        var side = k < 10 ? (k % 2) : 2, slot = Math.floor(k / 2) % 5, row = k >= 10 ? 1 : 0;
        var x = side === 0 ? 2 + slot * (cs + 0.4) : side === 1 ? 61.4 + slot * (cs + 0.4) : 2 + (k - 10) * (cs + 0.4);
        it['c' + c] = [x, 42 + row * 0 + (side === 2 ? -8 : 8) * 0 + 8.5 - (k >= 10 ? 8 : 0), cs, cs, o.names[c], 'coin ' + status(c) + ' ' + ((o.cls || [])[c] || ''), 0, o.names[c].length > 2 ? 2.6 : 3.6];
      });
      frames.push({ label: label, items: it });
    }
    function nm(list) { return list.map(function (c) { return o.names[c]; }).join('・'); }
    draw([], [], 0, o.startLabel || ('はじめ：' + (live.length <= 6 ? '候補は ' + live.map(function (w) { return w.name; }).join('／') : '候補は ' + live.length + '通り')));
    o.plan.forEach(function (pl, k) {
      var L = pl[0], R = pl[1], sum = function (wd, l) { return l.reduce(function (a, c) { return a + wd.w[c]; }, 0); };
      var t = Math.sign(sum(truth, L) - sum(truth, R));
      var lw = L.length && R.length ? 0 : 1;
      live = live.filter(function (wd) { return Math.sign(sum(wd, L) - sum(wd, R)) === t; });
      var rs = t > 0 ? '左が さがる（左が 重い）' : t < 0 ? '右が さがる（右が 重い）' : 'つりあう';
      var cand = live.length === 1 ? '→ ' + live[0].name + 'と 決まる。' : live.length <= 6 ? '→ 残る 候補：' + live.map(function (w) { return w.name; }).join('／') + '。' : '→ 残る 候補は ' + live.length + '通り。';
      if (!live.length) err('scale：結果に 合う 世界が ない');
      draw(L, R, -t, (k + 1) + '回目：' + rs, (k + 1) + '回目：' + (t ? (t > 0 ? '左が 重い' : '右が 重い') : 'つりあう'));
      body.push((k + 1) + '回目：左に ' + nm(L) + '、右に ' + nm(R) + '。' + rs + '。' + (o.quiet ? '' : cand) + ((o.after || [])[k] || ''));
      bodyAt.push(frames.length - 1);
    });
    if (o.one !== false && !o.worldsGiven && live.length !== 1 && !o.status) err('scale：最後に 1つに 決まらない（' + live.length + '）');
    if (o.expect != null && o.plan.length !== o.expect) err('scale：回数 ' + o.plan.length + ' ≠ ' + o.expect);
    draw([], [], 0, o.endLabel || (live.length === 1 ? '答え：' + live[0].name : 'おわり'));
    return compose(o, body, frames, bodyAt);
  }

  /* ---------- 川わたり（岸と ボート） ----------
   * o = { names, moves: [[乗る 番号…]…], cap, check(side, names) → だめなら 理由の 文（side[i]＝0 こちら / 1 向こう。boat も 見る なら boatCheck(乗る 番号, names)）,
   *       driver: 0（かならず 乗る 人。なし＝だれでも）, expect: 回数 } */
  function banks(o) {
    var N = o.names.length, side = o.names.map(function () { return 0; }), b = 0, W = 100, rowH = Math.min(7, 50 / N), Hh = Math.max(46, N * rowH + 8), frames = [], body = [], bodyAt = [];
    o._box = [W, Hh];
    var tw = 22, th = Math.min(6, rowH - 0.8), fs = Math.min(3.4, th * 0.62);
    function draw(pass, label, bad) {
      var it = { bL: [0, 0, 27, Hh, '', 'bank'], rv: [27, 0, 46, Hh, '', 'river'], bR: [73, 0, 27, Hh, '', 'bank'] };
      var bx = b ? 50 : 28, by = Hh - 7;
      it.boat = [bx, by, 22, 4.5, o.boatText || '', 'boat', 0, 2.8];
      it.tL = [1, 0.5, 25, 4, 'こちら', 'txt', 0, 2.8]; it.tR = [74, 0.5, 25, 4, '向こう', 'txt', 0, 2.8];
      for (var i = 0; i < N; i++) {
        var k = pass.indexOf(i), cls = 'who' + ((o.hl || []).indexOf(i) >= 0 ? ' k' : '') + (bad && bad.indexOf(i) >= 0 ? ' bad' : '');
        if (k >= 0) it['w' + i] = [bx, by - (k + 1) * (th + 0.8), tw, th, o.names[i], cls, 0, fs];
        else it['w' + i] = [side[i] ? 75 : 3, 5 + i * rowH, tw, th, o.names[i], cls, 0, fs];
      }
      frames.push({ label: label, items: it });
    }
    function list(s) { var a = []; for (var i = 0; i < N; i++) if (side[i] === s) a.push(o.names[i]); return a.length ? a.join('・') : 'だれも いない'; }
    draw([], o.startLabel || 'はじめ：全員 こちらの 岸');
    o.moves.forEach(function (mv, k) {
      if (!mv.length || mv.length > o.cap) err('banks：' + (k + 1) + '回目の 人数');
      if (o.driver != null && mv.indexOf(o.driver) < 0) err('banks：' + o.names[o.driver] + 'が 乗って いない');
      mv.forEach(function (i) { if (side[i] !== b) err('banks：' + o.names[i] + 'は ボートの 岸に いない'); });
      if (o.boatCheck) { var e0 = o.boatCheck(mv, o.names); if (e0) err('banks：' + (k + 1) + '回目 ボート：' + e0); }
      mv.forEach(function (i) { side[i] = 1 - b; }); b = 1 - b;
      var e = o.check && o.check(side, o.names); if (e) err('banks：' + (k + 1) + '回目の あと：' + e);
      var who = mv.map(function (i) { return o.names[i]; }).join('と ');
      body.push(MARU[k] + ' ' + who + 'が ' + (b ? '向こうへ わたる' : 'こちらへ もどる') + '。→ こちら：' + list(0) + '／向こう：' + list(1) + '。' + ((o.after || [])[k] || ''));
      draw(mv, MARU[k] + ' ' + who + (b ? ' → 向こうへ' : ' → こちらへ'));
      bodyAt.push(frames.length - 1);
    });
    if (side.some(function (s) { return !s; })) err('banks：全員 わたって いない');
    if (o.expect != null && o.moves.length !== o.expect) err('banks：回数 ' + o.moves.length + ' ≠ ' + o.expect);
    draw([], o.endLabel || ('全員 向こう岸。' + o.moves.length + '回'));
    return compose(o, body, frames, bodyAt);
  }
  /* js/sims.js の ferry 設定から（農夫は かならず 乗る・農夫の いない 岸に bad の 組を 残さない） */
  function ferry(id, moves, o) {
    var c = HI.sims[id]; if (!c || c.kind !== 'ferry') err('ferry：設定が ない ' + id);
    o.names = [c.who].concat(c.items); o.driver = 0; o.cap = c.cap + 1;
    o.moves = moves.map(function (m) { return [0].concat(m.map(function (x) { return c.items.indexOf(x) + 1; })); });
    o.moves.forEach(function (m) { if (m.indexOf(0, 1) > 0) err('ferry：知らない 名前'); });
    o.check = function (side) { for (var s = 0; s < 2; s++) { if (side[0] === s) continue; for (var j = 0; j < c.bad.length; j++) { var p = c.bad[j]; if (side[p[0] + 1] === s && side[p[1] + 1] === s) return c.why[j]; } } return null; };
    return banks(o);
  }

  /* ---------- スライドパズル：o = { rows, cols, start: [..]（0＝空き）, moves: [動かす 数…], goal: [..], expect } ---------- */
  function slide(o) {
    var R = o.rows, C = o.cols, a = o.start.slice(), cs = Math.min(22, 90 / C), W = C * cs + 4, Hh = R * cs + 4, frames = [], body = [], bodyAt = [];
    o._box = [W, Hh];
    function draw(label, mv) {
      var it = {};
      for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) it['g' + r + c] = [2 + c * cs, 2 + r * cs, cs, cs, '', 'cell'];
      a.forEach(function (v, i) { if (v) it['t' + v] = [2 + (i % C) * cs + 1, 2 + Math.floor(i / C) * cs + 1, cs - 2, cs - 2, v, 'box' + (v === mv ? ' hl' : '') + (o.goal[i] === v ? ' cb' : ''), 0, cs * 0.5]; });
      frames.push({ label: label, items: it });
    }
    draw('はじめ（水色＝もう 正しい 場所）');
    var DIR = { '-1': '右', '1': '左' };
    o.moves.forEach(function (v, k) {
      var i = a.indexOf(v), z = a.indexOf(0), dr = Math.floor(z / C) - Math.floor(i / C), dc = (z % C) - (i % C);
      if (Math.abs(dr) + Math.abs(dc) !== 1) err('slide：' + v + 'は 空きの となりに ない');
      a[z] = v; a[i] = 0;
      var d = dr ? (dr > 0 ? '下' : '上') : (dc > 0 ? '右' : '左');
      body.push(MARU[k] + ' ' + v + ' を ' + d + 'へ。' + ((o.after || [])[k] || ''));
      draw(MARU[k] + ' ' + v + ' を ' + d + 'へ', v); bodyAt.push(frames.length - 1);
    });
    if (a.join() !== o.goal.join()) err('slide：そろわない ' + a.join());
    if (o.expect != null && o.moves.length !== o.expect) err('slide：回数');
    frames.push({ label: 'そろった！ ' + o.moves.length + '回', items: frames[frames.length - 1].items });
    return compose(o, body, frames, bodyAt);
  }

  /* ---------- 円ばんの 塔：o = { pegs, n, moves: [[from, to]…]（gen で 作っても よい）, groups: [[文, 手の 数]…], adj: true（となりだけ）, target, expect } ---------- */
  function hanoi(o) {
    var P = o.pegs, st = []; for (var p = 0; p < P; p++) st.push([]); for (var d = o.n; d >= 1; d--) st[0].push(d);
    var W = 100, pw = W / P, Hh = 12 + o.n * 5.5, frames = [], body = [], bodyAt = [], cnt = {};
    o._box = [W, Hh];
    function draw(label, last) {
      var it = { floor: [1, Hh - 3, 98, 2.5, '', 'beam'] };
      for (var q = 0; q < P; q++) { it['p' + q] = [q * pw + pw / 2 - 1, 7, 2, Hh - 10, '', 'post']; it['n' + q] = [q * pw + 2, 0.5, pw - 4, 5, String.fromCharCode(65 + q), 'txt', 0, 3.4]; }
      st.forEach(function (s, q) { s.forEach(function (dk, h) { var w = 6 + dk * (pw - 9) / o.n; it['d' + dk] = [q * pw + (pw - w) / 2, Hh - 3 - (h + 1) * 5.2, w, 4.8, dk, 'coin w' + (dk === last ? ' fake' : ''), 0, 3]; }); });
      frames.push({ label: label, items: it });
    }
    draw('はじめ：A に ' + o.n + 'まい');
    var k = 0;
    o.groups.forEach(function (gp, gi) {
      var last = null;
      for (var j = 0; j < gp[1]; j++, k++) {
        var mv = o.moves[k]; if (!mv) err('hanoi：手が 足りない');
        var s = st[mv[0]], t = st[mv[1]], dk = s[s.length - 1];
        if (!dk) err('hanoi：から の くい'); if (t.length && t[t.length - 1] < dk) err('hanoi：小さい 上に 大きい'); if (o.adj && Math.abs(mv[0] - mv[1]) !== 1) err('hanoi：となりでは ない');
        t.push(s.pop()); cnt[dk] = (cnt[dk] || 0) + 1; last = dk;
      }
      body.push(gp[0] + '（' + k + '回目まで）'); draw(gp[0].replace(/。.*$/, '') + '（' + k + '回目まで）', last); bodyAt.push(frames.length - 1);
    });
    if (k !== o.moves.length) err('hanoi：groups の 合計 ' + k + ' ≠ ' + o.moves.length);
    if (st[o.target].length !== o.n) err('hanoi：全部 移って いない');
    if (o.expect != null && o.moves.length !== o.expect) err('hanoi：回数 ' + o.moves.length);
    o._count = cnt;
    return compose(o, body, frames, bodyAt);
  }
  function hanoiGen(n, a, b, c, out) { if (!n) return out; hanoiGen(n - 1, a, c, b, out); out.push([a, c]); hanoiGen(n - 1, b, a, c, out); return out; }

  /* ---------- サイコロを ころがす：d＝[上, 下, 奥, 手前, 右, 左] ---------- */
  function roll1(d, dir) { var t = d[0], b = d[1], n = d[2], s = d[3], e = d[4], w = d[5]; return dir === '右' ? [w, e, n, s, t, b] : dir === '左' ? [e, w, n, s, b, t] : dir === '奥' ? [s, n, t, b, e, w] : [n, s, b, t, e, w]; }
  function roll(o) {
    var d = o.start.slice(), pos = [0, 0], path = [[0, 0]], DV = { '右': [1, 0], '左': [-1, 0], '奥': [0, -1], '手前': [0, 1] };
    o.dirs.forEach(function (x) { pos = [pos[0] + DV[x][0], pos[1] + DV[x][1]]; path.push(pos); });
    var minx = Math.min.apply(null, path.map(function (p) { return p[0]; })), miny = Math.min.apply(null, path.map(function (p) { return p[1]; }));
    var maxx = Math.max.apply(null, path.map(function (p) { return p[0]; })), maxy = Math.max.apply(null, path.map(function (p) { return p[1]; }));
    var cs = 11, gx = 2, gy = 6, W = 100, Hh = Math.max(50, gy + (maxy - miny + 1) * cs + 4), frames = [], body = [], bodyAt = [];
    o._box = [W, Hh];
    var fx = 62, fy = 9.5, fs = 10.5; /* 右がわ：上の 面を まん中に、まわりの 面を ひらいて 見せる */
    pos = [0, 0];
    function draw(label, hl) {
      var it = { tb: [fx - fs - 4, 0, 3 * fs + 8, 4, '上から 見た サイコロ', 'txt', 0, 2.8] };
      for (var y = miny; y <= maxy; y++) for (var x = minx; x <= maxx; x++) if (path.some(function (p) { return p[0] === x && p[1] === y; })) it['g' + x + '_' + y] = [gx + (x - minx) * cs, gy + (y - miny) * cs, cs, cs, '', 'cell'];
      it.die = [gx + (pos[0] - minx) * cs + 1, gy + (pos[1] - miny) * cs + 1, cs - 2, cs - 2, d[0], 'face top', 0, 5.5];
      it.ft = [fx, fy + fs, fs, fs, d[0], 'face top', 0, 5.5];
      it.fn = [fx, fy, fs, fs * 0.9, d[2], 'face', 0, 4.5]; it.fs = [fx, fy + 2 * fs + 0.2, fs, fs * 0.9, d[3], 'face', 0, 4.5];
      it.fe = [fx + fs + 0.2, fy + fs, fs * 0.9, fs, d[4], 'face', 0, 4.5]; it.fw = [fx - fs * 0.9 - 0.2, fy + fs, fs * 0.9, fs, d[5], 'face', 0, 4.5];
      it.ln = [fx - 2, fy - 4.4 + 0.2, fs + 4, 4, '奥', 'txt', 0, 2.6]; it.ls = [fx - 2, fy + 3 * fs - 0.6, fs + 4, 4, '手前', 'txt', 0, 2.6];
      it.le = [fx + 2 * fs + 0.4, fy + fs + 3, 8, 4, '右', 'txt', 0, 2.6]; it.lw = [fx - 2 * fs - 0.6 + 2, fy + fs + 3, 8, 4, '左', 'txt', 0, 2.6];
      it.lb = [fx - fs, fy + 3 * fs + 3.6, 3 * fs, 4.4, '下（机）：' + d[1], 'txt k', 0, 2.8];
      if (hl) it.arrow = [gx, Hh - 6, 40, 5, hl, 'txt k', 0, 3.2];
      frames.push({ label: label, items: it });
    }
    draw('はじめ：上 ' + d[0] + '・手前 ' + d[3] + '・右 ' + d[4]);
    var WHY = { '右': '左の 面が 上に、上の 面が 右に', '左': '右の 面が 上に、上の 面が 左に', '奥': '手前の 面が 上に、上の 面が 奥に', '手前': '奥の 面が 上に、上の 面が 手前に' };
    o.dirs.forEach(function (x, k) {
      var prev = d; d = roll1(d, x); pos = [pos[0] + DV[x][0], pos[1] + DV[x][1]];
      body.push(MARU[k] + ' ' + x + 'へ ころがす：' + WHY[x] + ' 来る。→ 上 ' + d[0] + '・奥 ' + d[2] + '・手前 ' + d[3] + '・右 ' + d[4] + '・左 ' + d[5] + '（下 ' + d[1] + '）。');
      draw(MARU[k] + ' ' + x + 'へ → 上は ' + d[0], x + 'へ ころがす'); bodyAt.push(frames.length - 1);
    });
    if (o.expect != null && d[0] !== o.expect) err('roll：上は ' + d[0] + ' ≠ ' + o.expect);
    return compose(o, body, frames, bodyAt);
  }

  /* ---------- 展開図：cells＝{名前: [行, 列]}・base（底に する 面）・ask（たずねる 面）・expect（向かいの 面） ---------- */
  function net(o) {
    var names = Object.keys(o.cells), pos = {}; names.forEach(function (k) { pos[o.cells[k].join(',')] = k; });
    var neg = function (a) { return [-a[0], -a[1], -a[2]]; }, norm = {}, st = [[o.base, [0, 0, -1], [1, 0, 0], [0, 1, 0]]];
    while (st.length) {
      var cur = st.pop(), nm = cur[0], n = cur[1], r = cur[2], dn = cur[3]; if (norm[nm]) continue; norm[nm] = n;
      var rc = o.cells[nm];
      [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(function (m) {
        var k = pos[(rc[0] + m[0]) + ',' + (rc[1] + m[1])]; if (!k || norm[k]) return;
        if (m[1] !== 0) st.push([k, m[1] > 0 ? r : neg(r), m[1] > 0 ? neg(n) : n, dn]); else st.push([k, m[0] > 0 ? dn : neg(dn), r, m[0] > 0 ? neg(n) : n]);
      });
    }
    var PN = { '0,0,-1': '底', '0,0,1': 'ふた', '1,0,0': '右の かべ', '-1,0,0': '左の かべ', '0,1,0': '手前の かべ', '0,-1,0': '奥の かべ' };
    var XY = { '底': [1, 1], '左の かべ': [0, 1], '右の かべ': [2, 1], '奥の かべ': [1, 0], '手前の かべ': [1, 2], 'ふた': [1, 3] };
    var PAIR = { '底': 0, 'ふた': 0, '左の かべ': 1, '右の かべ': 1, '奥の かべ': 2, '手前の かべ': 2 };
    var place = {}; names.forEach(function (k) { place[k] = PN[norm[k].join(',')]; });
    var used = {}; names.forEach(function (k) { if (!place[k] || used[place[k]]) err('net：立方体に ならない'); used[place[k]] = 1; });
    var OPP = { '底': 'ふた', 'ふた': '底', '左の かべ': '右の かべ', '右の かべ': '左の かべ', '奥の かべ': '手前の かべ', '手前の かべ': '奥の かべ' };
    var ans = names.filter(function (k) { return place[k] === OPP[place[o.ask]]; })[0];
    if (o.expect != null && ans !== o.expect) err('net：' + ans + ' ≠ ' + o.expect);
    var rows = Math.max.apply(null, names.map(function (k) { return o.cells[k][0]; })) + 1, cols = Math.max.apply(null, names.map(function (k) { return o.cells[k][1]; })) + 1;
    var cs = Math.min(13, 92 / Math.max(cols, 3)), W = 100, Hh = Math.max(rows, 4) * cs + 10, frames = [], ox = (W - cols * cs) / 2, cx = (W - 3 * cs) / 2;
    o._box = [W, Hh];
    function draw(label, mode) {
      var it = {};
      names.forEach(function (k) {
        var p = mode >= 2 ? XY[place[k]] : [o.cells[k][1], o.cells[k][0]], x0 = mode >= 2 ? cx : ox;
        var cls = 'face' + (mode === 1 && k === o.base ? ' base' : '') + (mode === 3 ? ' p' + PAIR[place[k]] : '') + (mode === 4 ? (k === o.ask || k === ans ? ' p0' : '') : '');
        it['f' + k] = [x0 + p[0] * cs + 0.3, 4 + p[1] * cs + 0.3, cs - 0.6, cs - 0.6, k, cls, 0, cs * 0.42];
        if (mode >= 1) it['l' + k] = [x0 + p[0] * cs + 0.3, 4 + p[1] * cs + cs - 4.2, cs - 0.6, 3.6, place[k].replace('の かべ', ''), 'txt', 0, 2.5];
      });
      frames.push({ label: label, items: it });
    }
    draw('展開図', 0);
    draw(o.base + 'を 底に して、まわりを 立てる', 1);
    draw('立てた ところを 上から 見る形に ならべかえる', 2);
    draw('向かいあう 面（同じ 色）', 3);
    draw(o.ask + 'と 向かいあうのは ' + ans, 4);
    var walls = names.filter(function (k) { return k !== o.base; }).map(function (k) { return k + '＝' + place[k]; });
    var steps = [
      '展開図の どれか 1まいを「底」に 決めて、まわりを 折り上げる と 考える。ここでは ' + o.base + 'を 底に する。',
      '底の となりの 面は かべに なる。となりの となりは、さらに 折れて かべや ふたに なる：' + walls.join('、') + '。',
      '組み立てた 箱を 上から 見た 形に ならべると、どこと どこが 向かいあうか 見やすい。',
      '向かいあうのは「底と ふた」「左と 右の かべ」「奥と 手前の かべ」の 3組（同じ 色）。',
      o.ask + 'は ' + place[o.ask] + 'なので、向かいあうのは ' + OPP[place[o.ask]] + 'の ' + ans + '。'
    ];
    var r = { idea: o.idea || '1まいを 底に 決めて、頭の 中で 1まいずつ 折り上げる。まっすぐ 3まい ならんだ 両はしは かならず 向かいあう。', steps: steps, viz: { type: 'scene', box: o._box, frames: frames } };
    if (o.note) r.note = o.note;
    return r;
  }

  /* ---------- カエルの 入れかえ：最少の 手を 幅優先で さがして 動かす。o = { start: 'RR_LLL', goal, expect } ---------- */
  function frogs(o) {
    var S = o.start, G = o.goal, prev = {}, q = [S]; prev[S] = null;
    while (q.length) { var s = q.shift(); if (s === G) break;
      for (var i = 0; i < s.length; i++) { var c = s[i], d = c === 'R' ? 1 : c === 'L' ? -1 : 0; if (!d) continue;
        [1, 2].forEach(function (k) { var j = i + d * k; if (j < 0 || j >= s.length || s[j] !== '_') return; if (k === 2 && s[i + d] === '_') return; var t = s.split(''); t[j] = c; t[i] = '_'; t = t.join(''); if (!(t in prev)) { prev[t] = [s, i, j]; q.push(t); } }); } }
    if (!(G in prev)) err('frogs：とどかない');
    var path = []; for (var x = G; prev[x]; x = prev[x][0]) path.unshift(prev[x]);
    if (o.expect != null && path.length !== o.expect) err('frogs：' + path.length + '手');
    var n = S.length, cs = 100 / n, W = 100, Hh = cs + 10, frames = [], body = [], bodyAt = [];
    o._box = [W, Hh];
    var id = {}, cur = S.split(''), ids = cur.map(function (c, i) { return c === '_' ? null : c + i; });
    function draw(label, mv) {
      var it = {};
      for (var i = 0; i < n; i++) it['s' + i] = [i * cs + 1, Hh - 6, cs - 2, 5, i + 1, 'cell txt', 0, 3];
      ids.forEach(function (f, i) { if (f) it[f] = [i * cs + 1.5, Hh - cs - 6, cs - 3, cs - 3, f[0] === 'R' ? '→' : '←', 'coin ' + (f[0] === 'R' ? 'item' : 'w') + (f === mv ? ' fake' : ''), 0, cs * 0.45]; });
      frames.push({ label: label, items: it });
    }
    draw('はじめ：→ が 右向き、← が 左向き');
    path.forEach(function (st, k) {
      var f = ids[st[1]]; ids[st[2]] = f; ids[st[1]] = null;
      var jump = Math.abs(st[2] - st[1]) === 2;
      body.push(MARU[k] + ' ' + (f[0] === 'R' ? '右向き' : '左向き') + 'を ' + (st[1] + 1) + ' → ' + (st[2] + 1) + 'へ（' + (jump ? 'とびこえ' : '1歩') + '）。');
      draw(MARU[k] + ' ' + (st[1] + 1) + ' → ' + (st[2] + 1) + (jump ? '（とびこえ）' : '（1歩）'), f); bodyAt.push(frames.length - 1);
    });
    return compose(o, body, frames, bodyAt);
  }
  /* ---------- あかり：押すと 自分と 上下左右が 入れかわる。o = { rows, cols, on: [0/1…], presses: [[行, 列]…], expect } ---------- */
  function lights(o) {
    var R = o.rows, C = o.cols, v = o.on.slice(), cs = Math.min(18, 80 / C), W = 100, Hh = R * cs + 4, ox = (W - C * cs) / 2, frames = [], body = [], bodyAt = [];
    o._box = [W, Hh];
    function draw(label, pr) {
      var it = {};
      for (var i = 0; i < R * C; i++) { var r = Math.floor(i / C), c = i % C; it['a' + i] = [ox + c * cs + 1, 2 + r * cs + 1, cs - 2, cs - 2, pr && pr[0] === r && pr[1] === c ? '押' : '', 'face' + (v[i] ? ' top' : '') + (pr && pr[0] === r && pr[1] === c ? ' p0' : ''), 0, cs * 0.45]; }
      frames.push({ label: label, items: it });
    }
    function cnt() { return v.filter(Boolean).length; }
    draw('はじめ：ついて いる あかり ' + cnt() + 'こ（黄色）');
    o.presses.forEach(function (pr, k) {
      [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var r = pr[0] + d[0], c = pr[1] + d[1]; if (r >= 0 && r < R && c >= 0 && c < C) v[r * C + c] ^= 1; });
      body.push(MARU[k] + ' 上から ' + (pr[0] + 1) + '段目・左から ' + (pr[1] + 1) + '番目を 押す。→ ついて いるのは ' + cnt() + 'こ。' + ((o.after || [])[k] || ''));
      draw(MARU[k] + ' 押す → 残り ' + cnt() + 'こ', pr); bodyAt.push(frames.length - 1);
    });
    if (o.goalOn ? cnt() !== R * C : cnt()) err('lights：そろって いない');
    if (o.expect != null && o.presses.length !== o.expect) err('lights：回数');
    return compose(o, body, frames, bodyAt);
  }

  /* ---------- 数字の ます：o = { n, room: [たて, よこ]（部屋 なし＝null）, given: ['4...', …]（. は 空き）, star: [行, 列], fills: [[文, [[行, 列, 数]…]]…], expect } ----------
   *  入れる たびに 行・列・部屋で 同じ 数が ないか 調べる。最後に ★ の 数＝expect */
  function fill(o) {
    var n = o.n, g = o.given.map(function (r) { return r.split('').map(function (c) { return c === '.' ? 0 : +c; }); }), giv = g.map(function (r) { return r.map(Boolean); });
    var cs = Math.min(20, 88 / n), W = 100, Hh = n * cs + 4, ox = (W - n * cs) / 2, frames = [], body = [], bodyAt = [];
    o._box = [W, Hh];
    function ok(r, c, v) {
      for (var k = 0; k < n; k++) { if (k !== c && g[r][k] === v) return false; if (k !== r && g[k][c] === v) return false; }
      if (o.room) { var R0 = Math.floor(r / o.room[0]) * o.room[0], C0 = Math.floor(c / o.room[1]) * o.room[1]; for (var i = R0; i < R0 + o.room[0]; i++) for (var j = C0; j < C0 + o.room[1]; j++) if ((i !== r || j !== c) && g[i][j] === v) return false; }
      return true;
    }
    function draw(label, news) {
      var it = {};
      for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
        var st = o.star && o.star[0] === r && o.star[1] === c, nw = news && news.some(function (x) { return x[0] === r && x[1] === c; });
        var rb = o.room && (r % o.room[0] === 0) ? ' ' : '';
        it['c' + r + c] = [ox + c * cs + 0.4, 2 + r * cs + 0.4, cs - 0.8, cs - 0.8, g[r][c] || (st ? '★' : ''), 'box' + (giv[r][c] ? '' : g[r][c] ? (nw ? ' ans' : ' cb') : st ? ' q' : ''), 0, cs * 0.5];
      }
      if (o.room) { /* 部屋の 線 */
        for (var k = 1; k < n / o.room[1]; k++) it['vr' + k] = [ox + k * o.room[1] * cs - 0.6, 1.5, 1.2, n * cs + 1, '', 'beam'];
        for (k = 1; k < n / o.room[0]; k++) it['hr' + k] = [ox - 0.5, 2 + k * o.room[0] * cs - 0.6, n * cs + 1, 1.2, '', 'beam'];
      }
      frames.push({ label: label, items: it });
    }
    draw(o.startLabel || 'はじめ（白い ます＝はじめから ある 数）');
    o.fills.forEach(function (f, k) {
      f[1].forEach(function (x) { if (g[x[0]][x[1]]) err('fill：もう 入って いる'); if (!ok(x[0], x[1], x[2])) err('fill：' + x + ' が 重なる'); g[x[0]][x[1]] = x[2]; });
      body.push(f[0]); draw(f[2] || f[0].replace(/。.*$/, ''), f[1]); bodyAt.push(frames.length - 1);
    });
    if (o.star && g[o.star[0]][o.star[1]] !== o.expect) err('fill：★ ＝ ' + g[o.star[0]][o.star[1]]);
    return compose(o, body, frames, bodyAt);
  }

  HI.explainParts = { scale: scale, banks: banks, ferry: ferry, slide: slide, hanoi: hanoi, hanoiGen: hanoiGen, roll: roll, net: net, frogs: frogs, lights: lights, fill: fill };
})(typeof window !== 'undefined' ? window : globalThis);

/* ====================== かいせつ（第4弾）：天びん・移動・サイコロ・展開図 ====================== */
(function (g) {
  'use strict';
  var HI = g.HIRAMEKI, M = HI.more, X = HI.explainParts, P = {};
  (HI.puzzles || []).forEach(function (p) { P[p.id] = p; });
  function ans(id) { var p = P[id]; return p.type === 'choice' ? p.choices[p.answer] : p.answer; }
  var C4 = ['①', '②', '③', '④'];

  /* ---------- 天びん ---------- */
  M.S16 = X.scale({ names: C4, mode: 'either', truth: 4, plan: [[[0], [1]], [[0], [2]]], expect: ans('S16'),
    idea: '1回目で「本物と わかる コイン」を 作り、2回目は それを ものさしに する。',
    intro: ['ニセモノの 候補は 4まい。重いか 軽いかは わからない。'],
    outro: ['1回目が つりあえば ①② は 本物。2回目 ① 対 ③ が かたむけば ③、つりあえば ④（重い 軽いは わからなくて よい）。', '1回目が かたむけば ③④ は 本物。2回目 ① 対 ③ が かたむけば ①、つりあえば ②。どの 場合も 2回。'],
    note: '1回だけでは 結果が 3通り しか なく、4まいの どれかを 決めきれません。だから 最少は 2回です。' });
  M.S02 = X.scale({ names: C4.concat(['本']), mode: 'either', refs: [4], cls: ['', '', '', '', 'ok'], truth: 0, plan: [[[0, 1], [2, 4]], [[0], [1]]], expect: ans('S02'),
    idea: '本物（本）を 1まい まぜて、「①② 対 ③＋本」に する。かたむき方で 候補が 3つ以下に へる。',
    intro: ['候補は「①〜④ の どれかが 重い か 軽い」の 8通り。天びん 2回の 結果は 3×3＝9通り なので、うまく 分ければ 2回で 足りる。'],
    outro: ['1回目が つりあう なら ④ が ニセモノ。2回目に ④ と 本を くらべて、重いか 軽いかが わかる。', '1回目が 右に かたむく ときも 同じように、2回目に ① と ② を くらべれば 決まる。どの 場合も 2回。'] });
  M.S03 = X.scale({ names: C4, mode: 'either', truth: 7, plan: [[[0], [1]], [[0], [2]], [[0], [3]]], expect: ans('S03'),
    idea: '「候補の 数」と「天びんで 分けられる 数（1回 3通り）」を くらべる。本物が 1まいも ないと、1回目の 分け方が かたよる。',
    intro: ['候補は 4まい×重い・軽い＝8通り。', '1回目に「1まい 対 1まい」だと、つりあえば 候補が 4通り 残る。「2まい 対 2まい」だと かならず かたむき、やはり 4通り 残る。4通りは あと 1回（3通り）では 分けきれない。だから 2回では むり。'],
    outro: ['このように 1まいずつ くらべて いけば、どんな 場合でも 3回で わかる。'],
    note: '本物が 1まい あるだけで「2まい 対 1まい＋本物」の ような 分け方が でき、2回で すみます（前の 問題）。' });
  (function () {
    var w = [], pairs = [];
    for (var h = 0; h < 4; h++) for (var l = 0; l < 4; l++) if (h !== l) { var a = [10, 10, 10, 10]; a[h] = 11; a[l] = 9; w.push({ w: a, name: C4[h] + '重・' + C4[l] + '軽' }); pairs.push([h, l]); }
    var t = 0; pairs.forEach(function (p, i) { if (p[0] === 2 && p[1] === 1) t = i; });
    M.S27 = X.scale({ names: C4, worlds: w, truth: t, plan: [[[0], [1]], [[2], [3]], [[0], [2]]], expect: ans('S27'),
      idea: '答えの 候補（「重い の は どれ・軽い の は どれ」）の 数を 数え、天びんの 結果の 数と くらべる。',
      intro: ['重い 1まいの えらび方 4通り × 軽い 1まい 3通り＝12通り。2回 はかっても 結果は 3×3＝9通り。12通りは 分けきれない。'],
      outro: ['1回目・2回目が どちらも かたむいた ときだけ 候補が 2つ 残り、3回目で 決まる。どちらかが つりあえば 2回で 決まる。どの 場合も 3回 あれば 足りる。'] });
    var w3 = [], nm = ['重', 'ふつう', '軽'];
    [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].forEach(function (pm) { w3.push({ w: pm.map(function (k) { return [11, 10, 9][k]; }), name: pm.map(function (k, i) { return C4[i] + nm[k]; }).join('・') }); });
    M.S53 = X.scale({ names: ['①', '②', '③'], worlds: w3, truth: 3, plan: [[[0], [1]], [[1], [2]], [[0], [2]]], expect: ans('S53'),
      idea: '3まいの 重さは 全部 ちがうので、どう くらべても つりあわない。1回の 結果は 2通りだけ。',
      intro: ['「重い・ふつう・軽い」の ならび方は 3×2×1＝6通り。', '1回の 結果は「左が 重い／右が 重い」の 2通り（つりあわない）。2回では 2×2＝4通りで、6通りに 足りない。'],
      outro: ['3組を 全部 くらべると、重い順が 決まる。だから 3回。'] });
  })();
  M.S72 = X.scale({ names: ['20g', '1', '3', '9', '27'], cls: ['item', 'w', 'w', 'w', 'w'], worlds: [{ w: [20, 1, 3, 9, 27], name: '' }], status: function () { return ''; },
    plan: [[[0], []], [[0], [4]], [[0], [4, 2]], [[0, 3, 1], [4, 2]]],
    after: ['（左 20g・右 0g）', '27 は 20 より 7 重い。', '右は 30g。あと 10g 左に 足したい。', '左 20＋9＋1＝30g、右 27＋3＝30g。'],
    startLabel: '左の 皿に 20g の 品物', endLabel: '左の おもり：9g と 1g（合わせて 10g）',
    idea: 'おもりを「品物と 同じ 皿」に のせると、引き算に なる。いちばん 大きい 27g から 考える。',
    intro: ['1・3・9 を 全部 足しても 13g で 20g に とどかない。だから 27g を 右に 使う。'],
    outro: ['品物と 同じ 左の 皿の おもりは 9g＋1g＝10g。'] });
  M.S52 = X.scale({ names: ['5g品', '14g品', '40g品', '1', '3', '9', '27'], cls: ['item', 'item', 'item', 'w', 'w', 'w', 'w'], worlds: [{ w: [5, 14, 40, 1, 3, 9, 27], name: '' }], status: function () { return ''; },
    plan: [[[0, 4, 3], [5]], [[1, 5, 4, 3], [6]], [[2], [3, 4, 5, 6]]],
    after: ['5＝9−3−1。', '14＝27−9−3−1。', '40＝1＋3＋9＋27。'],
    idea: '4つの おもりを「右に のせる（＋）・左に のせる（−）・使わない（0）」の 3通りで 使う。3×3×3×3＝81通り。',
    intro: ['おもり 1こは 3通りの 使い方。1・3 で 1〜4g、9 を 足し引きして 5〜13g、27 を 足し引きして 14〜40g。いつも「前までの 合計×2＋1」の 重さを 足すと、すき間なく つながる。'],
    outro: ['1g・3g・9g・27g で 1〜40g が 全部 はかれる。いちばん 重いのは 27g。'] });
  M.S08 = HI.explainJug([7, 4], ['f1', 'p10', 'f1', 'p10', 'e0', 'p10', 'f1', 'p10'], [0, 5], '4L を 2回 7L へ 入れると、4L の バケツに 1L 残る。この 1L を 空の 7L に 入れ、もう 4L 足すと 5L。');
  M.S09 = HI.explainJug([10, 7, 3], ['p01', 'p12', 'p20', 'p12', 'p20', 'p12', 'p01', 'p12', 'p20'], [0, 5], '7L と 3L の 間で「7L から 3L へ 移して、3L を 10L へ もどす」を くり返すと、7L の 中身が 4 → 1 と へる。', [10, 0, 0]);
  (function () { var r = M.S09.viz.frames[8].rows; if (M.S09.steps.length !== ans('S09') || !/：5L$/.test(r[0][0]) || !/：5L$/.test(r[1][0])) throw new Error('S09：5L と 5L に ならない'); })();
  if (M.S08.steps.length !== ans('S08')) throw new Error('S08：回数');
  M.S11 = { idea: '1番は トーナメントで 決める。2番の 候補は「1番に 直接 負けた 石」だけ。',
    steps: ['① A 対 B、② C 対 D（勝った 方が 重い）。', '③ 勝った 2つを くらべる。勝った 方が 1番。ここまで 3回。', '2番は、1番に 負けた 石の どれか。1番は ①（または ②）と ③ で 2つに 勝って いるので、候補は その 2つ。', '④ 候補 2つを くらべて、勝った 方が 2番。合わせて 4回。'],
    table: [['回', 'くらべる', 'わかる こと'], ['①', 'A 対 B', '勝った 方が 1番の 候補'], ['②', 'C 対 D', '勝った 方が 1番の 候補'], ['③', '勝ちどうし', '1番が 決まる'], ['④', '1番に 負けた 2つ', '2番が 決まる']], tableAt: [[1, 2], [3], [3], [4]],
    note: '3回では、1番を 決める だけで せいいっぱい。「2番は 1番に 負けた 石の 中に いる」と 気づくのが カギです。' };
  M.S67 = { idea: '「重い方から 2つ」に 入らない 石は、だれかに 2回 負けた 石。3つの 石を「2回 負け」に するには、くらべる 回数が いる。',
    steps: ['1つの 石が「上から 2つに 入らない」と わかるには、その 石より 重い 石が 2つ ある と わからないと いけない。', '5つの うち 3つを 外す。1回 くらべると、負けた 方に「1回 負け」が 1つ つく。3つの 石に 2回ずつ＝6つ の 負けが いるが、うまく くらべれば 1回の 比べで 外す 石の 負けを 1つ ふやせる。', 'A 対 B、C 対 D、勝ちどうし（A 対 C で A が 勝ち とする）。ここで D は 2回 負け、C も B も 外す 候補。', 'あと 2回（B 対 C、その 勝ち 対 E など）で、外す 3つに それぞれ 重い 石 2つ が 見つかる。合わせて 5回。'],
    note: '4回では「2つの 重い 石」に 2回 負けた ことが はっきり しない 石が 残ります（総当たりで 確かめて あります）。' };
  M.S85 = { idea: '「A＋D＝C」「A＋C＝E」から E＝A×2＋D。E は 5 以下 なので、A と D は 小さい。',
    steps: ['E＝A＋C＝A＋(A＋D)＝A×2＋D。E は 5kg 以下で、A と D は ちがう 数。', 'ありうるのは (A, D)＝(1, 2)・(1, 3)・(2, 1) の 3通り（表）。', '(1, 3)：C＝4・E＝5・B＝2。A＋B＝3 は C＋D＝7 より 軽くて ×。(1, 2)：C＝3・E＝4・B＝5。A＋E＝5 が B＋D＝7 より 軽くて ×。', '(2, 1)：C＝3・E＝5・B＝4。全部の 条件に 合う。重い順に E・B・C・A・D。'],
    table: [['A', 'D', 'C＝A＋D', 'E＝A＋C', 'B（残り）', '合う？'], ['1', '2', '3', '4', '5', '×'], ['1', '3', '4', '5', '2', '×'], ['2', '1', '3', '5', '4', '○']], tableAt: [[], [1, 2, 3], [1, 2], [3]] };
  M.S58 = { idea: '砂時計は「落ちきった しゅんかん」に しか さわれない。その しゅんかんは いつ 来るかを 書き出す。',
    steps: ['スタート：4分と 7分を 同時に。最初に 落ちきるのは 4分の とき（4分の 方）。', '4分で 4分の 方を 返す → 8分に また 落ちきる。7分の 方は 7分に 落ちきる。', '7分の とき：4分の 方は 3分ぶん 落ちて いる。ここで 4分の 方を 返すと、3分ぶん もどって 10分に 落ちきる。8分で 7分の 方を 返すと 1分ぶん もどって 9分。', '「落ちきる」しゅんかんは 4・7・8・9・10… 分。4分の 次に 来るのは 7分か 8分 なので、6分は 作れない。'],
    viz: { type: 'bars', max: 11, frames: [
      { label: '0〜4分：4分の 方が 落ちきる', rows: [['4分の 砂時計', [['4分', 4, 1]]], ['7分の 砂時計', [['4分', 4, 0]]]] },
      { label: '4分で 4分の 方を 返す → 8分に 落ちきる', rows: [['4分の 砂時計', [['4', 4, 0], ['4→8分', 4, 1]]], ['7分の 砂時計', [['7分', 7, 1]]]] },
      { label: '7分で 4分の 方を 返す → 3分ぶん で 10分', rows: [['4分の 砂時計', [['4', 4, 0], ['3', 3, 0], ['3→10分', 3, 1]]], ['7分の 砂時計', [['7分', 7, 0]]]] },
      { label: '作れる 時刻：4・7・8・9・10分（6分は ない）', rows: [['作れる', [['4', 4, 1], ['', 3, 0], ['8', 1, 1], ['9', 1, 1], ['10', 1, 1]]], ['作れない', [['', 4, 0], ['6分', 2, 1]]]] }
    ] } };
  M.S05 = { idea: 'ビンごとに 1・2・4・8・16 つぶ と「倍・倍」に のせると、多い ぶんの g 数から どのビンが 重いか 1通りに 読める。',
    steps: ['重い ビンの つぶは 1つぶ あたり 1g 多い。だから「本当の 重さ − 全部 10g と した 重さ」が、重い ビンの つぶ数の 合計に なる。', '1・2・4・8・16 は、どれを 足しても ちがう 合計に なる（2進法）。たとえば 多い ぶんが 13g なら 8＋4＋1 で、16 つぶ の ビン でも 2 つぶ の ビン でも ない。', '重い ビンの 組み合わせは 2×2×2×2×2＝32通り（0本も ふくむ）。多い ぶんは 0g〜合計 つぶ数 g なので、合計が 31 より 少ないと 32通りを 区別できない。', 'だから 最少は 1＋2＋4＋8＋16＝31つぶ。'],
    table: [['ビン', '1', '2', '3', '4', '5'], ['のせる つぶ', '1', '2', '4', '8', '16'], ['多い ぶん 13g なら', '重い', '—', '重い', '重い', '—']], tableAt: [[1], [2], [], [1]] };
  M.S66 = { idea: '片方の 皿は 合計の 半分 18g。8g が ある 皿を 考えると、もれなく 数えられる。',
    steps: ['1〜8 の 合計は 36g。どちらの 皿も 18g。', '8g の ある 皿は、残り 3こで 10g に すれば よい。', '3こで 10 に なる 組：1＋2＋7・1＋3＋6・1＋4＋5・2＋3＋5 の 4つ。', '8g は かならず どちらかの 皿に ある ので、これで 全部。4通り。'],
    table: [['8g の 皿', 'もう 片方'], ['8・1・2・7', '3・4・5・6'], ['8・1・3・6', '2・4・5・7'], ['8・1・4・5', '2・3・6・7'], ['8・2・3・5', '1・4・6・7']], tableAt: [[], [], [1, 2, 3, 4], [1, 2, 3, 4]] };

  /* ---------- 移動 ---------- */
  M.M68 = X.ferry('M68', [['ヘビ', 'バッタ'], [], ['タカ'], ['ヘビ'], ['カエル', '草'], ['バッタ'], ['ヘビ', 'バッタ']], { expect: ans('M68'),
    idea: 'あぶない 組は「となりどうし」。1つおき（ヘビと バッタ）を 先に 運ぶと、残りは 安全な 組に なる。',
    outro: ['7回。2つずつ 運ぶ だけなら 5回ですが、あぶない 組を さける ために 1往復 ふえます。'] });
  M.M09 = X.ferry('M09', [['ネコ', 'チーズ'], [], ['イヌ', 'ネズミ']], { expect: ans('M09'), idea: 'あぶないのは となりどうし だけ。1つおきの 2つを いっしょに 運ぶ。' });
  M.M20 = X.ferry('M20', [['ネコ'], [], ['イヌ'], [], ['カナリア']], { expect: ans('M20'), idea: 'イヌは だれとでも 平気。ネコと カナリアを 2人きりに しない 順を さがす。',
    note: '③で カナリアを 運ぶと、向こう岸で ネコと 2人きりに なって しまいます。だから ③は イヌ。' });
  M.M21 = X.ferry('M21', [['ニワトリ'], [], ['キツネ'], ['ニワトリ'], ['豆'], [], ['つぼ'], [], ['ニワトリ']], { expect: ans('M21'), idea: 'ニワトリは キツネとも 豆とも 残せない。ニワトリを 1度 つれて 帰るのが カギ。' });
  M.M22 = X.banks({ names: ['おに1', 'おに2', 'おに3', 'おに4', '村人1', '村人2', '村人3', '村人4'], cap: 3, expect: ans('M22'),
    moves: [[0, 1, 2], [2], [2, 3], [3], [4, 5, 6], [2, 4], [2, 4, 7], [2], [2, 3]],
    check: function (s) { for (var b = 0; b < 2; b++) { var o = 0, v = 0; for (var i = 0; i < 8; i++) if (s[i] === b) { if (i < 4) o++; else v++; } if (v && o > v) return 'おにが 多い'; } return null; },
    boatCheck: function (m) { var o = m.filter(function (i) { return i < 4; }).length, v = m.length - o; return v && o > v ? 'ボートで おにが 多い' : null; },
    idea: '村人が いない 岸なら、おにが 何人 いても 平気。はじめに おにを 向こうへ 運んで、村人を まとめて 動かす。',
    outro: ['9回。7回 以下では、どう 組んでも どこかで おにが 多く なります（たんさくで 確かめて あります）。'] });
  M.M44 = X.banks({ names: ['父 80kg', '姉 50kg', '弟 30kg', '荷物 20kg'], cap: 3, expect: ans('M44'),
    moves: [[1, 2], [2], [0], [1], [1, 2], [2], [2, 3]],
    boatCheck: function (m) { var kg = [80, 50, 30, 20], s = m.reduce(function (a, i) { return a + kg[i]; }, 0); if (s > 80) return '重すぎる'; if (m.length === 1 && m[0] === 3) return '荷物は こげない'; return null; },
    idea: '父は 1人でしか 乗れない。父が わたった あと ボートを もどす 人が、先に 向こう岸に いないと いけない。',
    outro: ['7回。父の 前に 姉を 向こうへ 送って おくのが ポイントです。'] });
  M.M77 = X.slide({ rows: 2, cols: 3, start: [4, 0, 1, 2, 5, 3], moves: [1, 3, 5, 2, 4, 1, 2, 5], goal: [1, 2, 3, 4, 5, 0], expect: ans('M77'),
    idea: '空きますを ぐるっと 回すと、コマが 1つずつ ずれて いく。まず 1 を 左上に 入れる ことを 考える。',
    outro: ['8回。これより 少ない 手数では そろいません（たんさくで 確かめて あります）。'] });
  M.M96 = X.slide({ rows: 3, cols: 3, start: [1, 2, 3, 6, 0, 8, 4, 7, 5], moves: [6, 4, 7, 5, 8, 6, 5, 8], goal: [1, 2, 3, 4, 5, 6, 7, 8, 0], expect: ans('M96'),
    idea: '上の 段は もう そろって いる。下の 2段の 中で、空きますを 回して 6・4・7・5・8 を 回転させる。',
    outro: ['8回で そろう。これより 少ない 手数では そろいません。'] });
  M.M06 = X.frogs({ start: 'RR_LLL', goal: 'LLL_RR', expect: ans('M06'),
    idea: 'とびこえは 2つ 進める。「右向き と 左向きが すれちがう 回数」だけ とびこえが いる。',
    outro: ['11手。すれちがいの とびこえが 2×3＝6回、残りの 5つは 1歩ずつ（進む きょりの 合計 17＝6×2＋5）。'] });
  M.M41 = X.lights({ rows: 4, cols: 4, on: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], presses: [[0, 1], [1, 3], [2, 0], [3, 2]], expect: ans('M41'),
    idea: '1回 押して 消せるのは 多くて 5こ。16こ を 消すには 4回 以上 いる。4回で 重ならずに 4こずつ 消す 場所を さがす。',
    outro: ['4回。押した 場所が「風車」の 形に なって いて、どの あかりも ちょうど 1回だけ 切りかわります。'] });
  (function () {
    var mv = X.hanoiGen(4, 0, 1, 2, []);
    M.M43 = X.hanoi({ pegs: 3, n: 4, moves: mv, target: 2, expect: 15,
      groups: [['上の 3まいを B へ よける（7回）', 7], ['いちばん 大きい 4 を C へ（1回）', 1], ['3まいを C の 上へ（7回）', 7]],
      idea: '「4まい を 移す」＝「上の 3まいを よける → いちばん 大きいのを 動かす → 3まいを のせる」。小さい 円ばんほど 何度も 動く。',
      outro: ['円ばん 4 は 1回、3 は 2回、2 は 4回、1（いちばん 小さい）は 8回。1＋2＋4＋8＝15。'] });
  })();
  (function () { /* いちばん 小さい 円ばんの 回数を 実際に 数える */
    var st = [[4, 3, 2, 1], [], []], c = 0; X.hanoiGen(4, 0, 1, 2, []).forEach(function (m) { var d = st[m[0]].pop(); if (d === 1) c++; st[m[1]].push(d); });
    if (c !== ans('M43')) throw new Error('M43：' + c);
  })();
  (function () {
    var mv = [[0, 1], [0, 3], [1, 3]].concat(X.hanoiGen(3, 0, 1, 2, [])).concat([[3, 1], [3, 2], [1, 2]]);
    M.M24 = X.hanoi({ pegs: 4, n: 5, moves: mv, target: 2, expect: ans('M24'),
      groups: [['小さい 2まいを D に よける（4本 使えるので 3回）', 3], ['大きい 3まいを、残りの 3本（A・B・C）で C へ（7回）', 7], ['よけた 2まいを C の 上へ（3回）', 3]],
      idea: 'くいが 4本 あると、小さい 円ばんを 1本に「置いて おける」。残りの 3本で 大きい 円ばんを 運ぶ。',
      outro: ['3＋7＋3＝13回。たんさくで これが 最少と 確かめて あります。'] });
    var adj = []; (function go(n, a, c) { if (!n) return; go(n - 1, a, c); adj.push([a, 1]); go(n - 1, c, a); adj.push([1, c]); go(n - 1, a, c); })(3, 0, 2);
    M.M07 = X.hanoi({ pegs: 3, n: 3, moves: adj, adj: true, target: 2, expect: ans('M07'),
      groups: [['上の 2まいを C へ（8手）', 8], ['大を A → B', 1], ['2まいを C → A へ もどす（8手）', 8], ['大を B → C', 1], ['2まいを A → C へ（8手）', 8]],
      idea: 'いちばん 大きい 円ばんは A → B → C と 2回 動く。その たびに 上の 山を どかす ので、山を 3回 運ぶ ことに なる。',
      outro: ['手数は「1まい 少ない ときの 3倍＋2」。1まい 2手 → 2まい 8手 → 3まい 26手。'] });
  })();

  /* ---------- サイコロ・展開図（問題の 手順・展開図を そのまま 使う） ---------- */
  var DIE = [1, 6, 2, 5, 3, 4];
  [['T190', ['右'], 0], ['T191', ['右', '右', '奥'], 0], ['T192', ['右', '奥', '左', '手前'], 0], ['T200', ['奥'], 0], ['T201', ['右', '奥'], 3], ['T202', ['右', '右', '奥', '奥', '左'], 0]].forEach(function (r) {
    var p = P[r[0]]; if (!p || p.check.toString().indexOf(JSON.stringify(r[1]).replace(/"/g, "'").replace(/,/g, ', ')) < 0) throw new Error(r[0] + '：手順が 問題と ちがう');
    var o = X.roll({ start: DIE, dirs: r[1], idea: '「ころがす 向きの うしろに あった 面」が 上に 来る。向かいあう 面の 合計は 7。',
      intro: ['はじめ：上 1・手前 5・右 3。向かいの 面は 7 から 引いて、下 6・奥 2・左 4。'] });
    var last = o.viz.frames[o.viz.frames.length - 1].items, v = +(r[2] === 3 ? last.fs[4] : last.ft[4]);
    if (v !== p.answer) throw new Error(r[0] + '：' + v);
    o.steps.push('答え：' + (r[2] === 3 ? '手前' : '上') + 'の 面は ' + v + '。' + (r[0] === 'T192' ? '場所は もどっても、サイコロは 回って います。' : ''));
    o.viz.at.push(o.viz.frames.length - 1);
    M[r[0]] = o;
  });
  ['T193', 'T194', 'T203', 'T204', 'T205', 'T206'].forEach(function (id) {
    var p = P[id], cells = {}, ask = /opposite\(\w+, '(\w)'\)/.exec(p.check.toString())[1];
    p.q.split('\n').forEach(function (line, r0) { if (!/^[　Ａ-Ｆ]+$/.test(line)) return; for (var i = 0; i < line.length; i++) { var c = line.charCodeAt(i); if (c >= 0xFF21 && c <= 0xFF26) cells[line[i]] = [0, (i - 1) / 2, r0]; } });
    var rs = Object.keys(cells).map(function (k) { return cells[k][2]; }), r0m = Math.min.apply(null, rs);
    Object.keys(cells).forEach(function (k) { cells[k] = [cells[k][2] - r0m, cells[k][1]]; });
    var fw = function (c) { return String.fromCharCode(c.charCodeAt(0) + 0xFEE0); }, best = null, bn = -1;
    Object.keys(cells).forEach(function (k) { var n = Object.keys(cells).filter(function (j) { return Math.abs(cells[j][0] - cells[k][0]) + Math.abs(cells[j][1] - cells[k][1]) === 1; }).length; if (n > bn) { bn = n; best = k; } });
    M[id] = X.net({ cells: cells, base: best, ask: fw(ask), expect: fw(String(p.choices[p.answer])) });
  });
})(typeof window !== 'undefined' ? window : globalThis);

/* ====================== かいせつ（第4弾 つづき）：論理（難）・移動の 残り ====================== */
(function (g) {
  'use strict';
  var HI = g.HIRAMEKI, M = HI.more, X = HI.explainParts, P = {};
  (HI.puzzles || []).forEach(function (p) { P[p.id] = p; });
  function ans(id) { var p = P[id]; return p.type === 'choice' ? p.choices[p.answer] : p.answer; }
  /* つり橋：表（explain.js の bridge）＋ 岸と ライトの 図（banks） */
  function bridgeViz2(id, times, moves, total, idea) { var sideOf = times.map(function () { return 0; }); 
    var m = HI.explainBridge(times, moves, total, idea), names = times.map(function (t) { return t + '分'; });
    var mv = moves.map(function (x, k) { var used = []; return x.map(function (t) { for (var q = 0; q < times.length; q++) if (times[q] === t && sideOf[q] === k % 2 && used.indexOf(q) < 0) { used.push(q); return q; } throw new Error(id + '：' + t); }).map(function (q) { sideOf[q] = 1 - sideOf[q]; return q; }); });
    var b = X.banks({ names: names, moves: mv, cap: Math.max.apply(null, moves.map(function (x) { return x.length; })), boatText: 'ライト', startLabel: 'はじめ：全員 こちら。ライトは 1つ', endLabel: '全員 わたった：' + total + '分' });
    m.viz = b.viz; m.viz.at = b.viz.at.slice(0, moves.length).map(function (f, i) { return i + 1; });
    if (P[id].answer !== total) throw new Error(id + '：' + total);
    return m;
  }
  X.bridgeViz = bridgeViz2;
  M.M04 = bridgeViz2('M04', [2, 3, 7, 9], [[2, 3], [2], [7, 9], [3], [2, 3]], 20, 'おそい 2人（7分と 9分）を いっしょに わたらせると、7分の 人の 時間が「ただ」に なる。');
  ['M23', 'M69', 'M94'].forEach(function (id) { /* もう ある つり橋にも 図を つける（手順は 表と 同じ） */
    var m = M[id]; if (!m || !m.table) return;
    var c = HI.sims[id], rows = m.table.slice(1), moves = rows.map(function (r) { return r[1].replace(/の 人$/, '').split('・').map(function (x) { return parseInt(x, 10); }); });
    var total = parseInt(rows[rows.length - 1][3], 10), o = bridgeViz2(id, c.times, moves, total, m.idea);
    m.viz = o.viz;
  });
  (function () { /* M52：まわり方を 全部 書き出す */
    var T = ['A', 'B', 'C', 'D', 'E'], d = { AB: 3, AC: 6, AD: 5, AE: 7, BC: 4, BD: 8, BE: 6, CD: 3, CE: 5, DE: 4 };
    function L(a, b) { return d[a < b ? a + b : b + a]; }
    var seen = {}, rows = [];
    (function perm(a, rest) { if (!rest.length) { var r = ['A'].concat(a, ['A']), k = r.join(''), rk = r.slice().reverse().join(''); if (seen[rk]) return; seen[k] = 1; var s = 0, parts = []; for (var i = 0; i < 5; i++) { s += L(r[i], r[i + 1]); parts.push(L(r[i], r[i + 1])); } rows.push([r.join('→'), parts.join('＋'), s]); return; } rest.forEach(function (x, i) { perm(a.concat([x]), rest.slice(0, i).concat(rest.slice(i + 1))); }); })([], ['B', 'C', 'D', 'E']);
    rows.sort(function (a, b) { return a[2] - b[2]; });
    var mn = rows[0][2]; if (mn !== P.M52.answer || rows.length !== 12) throw new Error('M52');
    var best = []; rows.forEach(function (r, i) { if (r[2] === mn) best.push(i + 1); });
    M.M52 = { idea: '町が 5つなら、まわり方は 12通りしか ない。全部 書き出して くらべるのが いちばん 確か。',
      steps: ['A から 出て B・C・D・E を まわる 順は 4×3×2×1＝24通り。でも 同じ 道を 逆に まわる ものは 長さが 同じ なので、12通り。', '12通りの 長さを 全部 計算して、短い 順に ならべる（表）。', 'いちばん 短いのは ' + mn + 'km。2つの まわり方（表の 上の 2行）が ' + mn + 'km。'],
      table: [['まわり方', '道の 長さ', '合計（km）']].concat(rows.map(function (r) { return [r[0], r[1], String(r[2])]; })), tableAt: [[], rows.map(function (_, i) { return i + 1; }), best] };
  })();
  M.M105 = { idea: '一筆書きは「線が 奇数本 集まる 点」の 数で 決まる。0こ か 2こ なら できる。',
    steps: ['点を 通る たびに「入る 線」と「出る 線」を 1本ずつ 使う。だから とちゅうの 点には 線が 偶数本 集まって いないと いけない。', '奇数本の 点に なれるのは、書きはじめと 書きおわりの 2つだけ。', 'この 図では、3つの かどに 3本ずつ（辺 2本＋中へ 向かう 線）、辺の まん中の 3点にも 3本ずつ（辺の 2本＋かどからの 線）。', '奇数の 点が 6こ。2こ より 多いので、一筆書きは できない。'],
    table: [['点', '集まる 線', '奇数？'], ['3つの かど', '3本ずつ', '奇数'], ['辺の まん中 3つ', '3本ずつ', '奇数'], ['まん中の 交わる 点', '6本', '偶数']], tableAt: [[], [], [1, 2, 3], [1, 2]] };

  /* ---------- 論理（難）：数字の ます ---------- */
  M.L136 = X.fill({ n: 4, given: ['4...', '.3..', '2..4', '....'], star: [3, 2], expect: ans('L136'),
    idea: '「残りが 1つだけ」の 列や 段から うめる。うめた 数が 次の 手がかりに なる。',
    fills: [['3段目は 2・□・□・4。残りは 1 と 3。2番目の 列には もう 3 が あるので、3段目は 2・1・3・4。', [[2, 1, 1], [2, 2, 3]]],
      ['左はしの 列は 4・□・2・□。残りは 1 と 3。', [[1, 0, 1], [3, 0, 3]], '左はしの 列：4・1・2・3'],
      ['2番目の 列は □・3・1・□。残りは 2 と 4。4段目に 3 が あるので … 4段目は 4、1段目は 2。', [[0, 1, 2], [3, 1, 4]], '2番目の 列：2・3・1・4'],
      ['2段目は 1・3・□・□。残りは 2 と 4。右はしの 列に 4 が あるので、2段目は 1・3・4・2。', [[1, 2, 4], [1, 3, 2]]],
      ['1段目は 4・2・□・□。残りは 1 と 3。右はしの 列に 2・4 が あり、3番目の 列に 3 が あるので 4・2・1・3。', [[0, 2, 1], [0, 3, 3]]],
      ['3番目の 列は 1・4・3・★。残りは 2。★＝2。', [[3, 2, 2]], '★＝2']] });
  M.L181 = X.fill({ n: 4, room: [2, 2], given: ['..4.', '2...', '..3.', '...4'], star: [2, 3], expect: ans('L181'),
    idea: '★ の まわり（同じ 部屋・同じ 列）で、もう 決まる ますを 先に うめる。',
    fills: [['3番目の たての 列は 4・□・3・□。残りは 1 と 2。2段目には もう 2 が あるので、2段目が 1、いちばん下が 2。', [[1, 2, 1], [3, 2, 2]], '3番目の 列：4・1・3・2'],
      ['右下の 部屋は 3・★・2・4。足りないのは 1。★＝1。', [[2, 3, 1]], '★＝1']] });
  M.L190 = X.fill({ n: 4, room: [2, 2], given: ['..3.', '.3.4', '1...', '....'], star: [0, 3], expect: ans('L190'),
    idea: '★ の 部屋（右上）の 空きを 先に 決める。',
    fills: [['2段目は □・3・□・4。残りは 1 と 2。左はしの 列には もう 1 が あるので、2段目の 左は 2、右から 2番目は 1。', [[1, 0, 2], [1, 2, 1]], '2段目：2・3・1・4'],
      ['右上の 部屋は 3・★・1・4。足りないのは 2。★＝2。', [[0, 3, 2]], '★＝2']] });
  M.L182 = X.fill({ n: 3, given: ['...', '...', '.3.'], star: [0, 0], expect: ans('L182'),
    idea: '「両どなりより 小さい」ますは いちばん 小さい 1 に 決まる。',
    fills: [['上の 段の まん中は 左より 小さく、右より 小さい。だから 1。', [[0, 1, 1]]],
      ['左上が 3 だと、左の 列は 3・2・1（まん中の 段 ＞ 下の 段）。まん中の 列は 1・2・3 で、まん中の 段に 2 が 2つ。だめ。だから 左上は 2。', [[0, 0, 2]], '左上は 2'],
      ['上の 段は 2・1・3。左の 列は「まん中 ＞ 下」なので 2・3・1。あとは 自然に 決まる。', [[0, 2, 3], [1, 0, 3], [2, 0, 1], [1, 1, 2], [1, 2, 1], [2, 2, 2]], 'できあがり']] });
  M.L191 = X.fill({ n: 3, given: ['...', '1..', '...'], star: [0, 2], expect: ans('L191'),
    idea: '「上と 下の どちらよりも 大きい」ますは いちばん 大きい 3 に 決まる。',
    fills: [['右の 列の まん中の 段は、上より 大きく 下より 大きい。だから 3。', [[1, 2, 3]]],
      ['まん中の 段は 1・□・3。残りは 2。', [[1, 1, 2]]],
      ['上の 段は「左 ＞ まん中」。まん中の 列には もう 2 が あるので、上の まん中は 1 か 3。3 だと 左が 3 より 大きく ならないので 1。左は 3、右上は 2。', [[0, 1, 1], [0, 0, 3], [0, 2, 2]], '上の 段：3・1・2（★＝2）']] });

  /* ---------- 論理（難）：手がかりを 1つずつ ---------- */
  M.L17 = { idea: '「1つも ふくまれない」から 数字を 消し、△の 数を 使って 残りを しぼる。最後に「場所が ちがう」で 位置を 決める。',
    steps: ['「4 1 3」は 1つも ふくまれない。4・1・3 は 使わない。', '「8 4 2」は △ が 2つ。4 は ない ので、8 と 2 が 入って いる。', '「2 7 5」は △ が 2つ。2 の ほかに 7 か 5。7 だと、番号は 8・2・7 で「6 4 5」が 1つも 合わない（△1つ と 合わない）。だから 5。番号の 数字は 2・5・8。', '場所：2 は「2 7 5」で 1番目、「8 4 2」で 3番目が ちがう → 2番目。5 は 3番目では ない（「2 7 5」「6 4 5」）→ 1番目。8 が 3番目。', '番号は 528。'],
    table: [['メモ', '結果', 'わかる こと'], ['4 1 3', 'なし', '4・1・3 は ない'], ['8 4 2', '△2', '8 と 2 が ある'], ['2 7 5', '△2', '5 が ある（7 では ない）'], ['6 4 5', '△1', '5 で 合う']], tableAt: [[1], [2], [3, 4], [3, 2], []] };
  M.L03 = { idea: '「わからない」と 言えるのは どんな 数の ときか を 考える。言った ことで、相手の 数が しぼられる。',
    steps: ['A は B の 数を 見て いる。B が 1 なら A は 2、B が 5 なら A は 4 と すぐ わかる。A が「わからない」→ B は 2・3・4 の どれか。', 'B は それを 聞いた。B が「わからない」と 言える のは どんな とき？ A が 2 を 見せて いれば、B は 1 か 3。でも B は 1 では ない（上の こと）ので 3 と わかって しまう。A が 4 でも 同じく B は 3 と わかる。', 'A が 1 なら B は 2、5 なら B は 4 と すぐ わかる。B が「わからない」のは、A が 3 で、B が 2 か 4 の とき だけ。', 'だから A は「自分は 3」と わかった。答えは 3。'],
    table: [['A の 数', 'B から 見て B は', 'B は わかる？'], ['1', '2', 'わかる'], ['2', '1 か 3 → 3（1 は 消えた）', 'わかる'], ['3', '2 か 4', 'わからない'], ['4', '3 か 5 → 3', 'わかる'], ['5', '4', 'わかる']], tableAt: [[], [1, 2, 4, 5], [3], [3]] };
  M.L16 = { idea: '「B にも わからないはず」と A が 言い切れる 色は、1つしか ない 形を ふくまない 色。',
    steps: ['形が 1つの 色に しか ない もの：星（赤だけ）。B が「星」と 聞けば すぐ わかる。', 'A が「B にも わからない はず」と 言い切れるのは、色が 赤では ない とき（赤なら 星の かのうせいが ある）。候補は 青（丸・四角）・緑（丸・三角・ハート）。', 'B は それで わかった。丸 なら 青か 緑か 決まらない ので、丸では ない。四角（青）・三角（緑）・ハート（緑）の どれか。', 'A も わかった。緑 なら 三角か ハートか 決まらない。青 なら 四角だけ。だから 青の 四角。'],
    table: [['色', '形'], ['赤', '星・三角・ハート・四角'], ['青', '丸・四角'], ['緑', '丸・三角・ハート']], tableAt: [[1], [2, 3], [2, 3], [2]] };
  M.L35 = { idea: '「わからない」と 言える 積・和だけを 残して、のこった 組を しぼる。',
    steps: ['P が「わからない」→ 積が 2通り 以上に 分けられる 数。たとえば 4（1×4・2×2）・6（1×6・2×3）など。', 'S は 和を 知って いる。S が「わからない」と 言うのは、和に なる 組の うち 2つ以上が「P が わからない 積」の とき。', '答えの 1 と 4 なら、P は 積 4 で「1×4 か 2×2」と まよう。もし 2×2 なら S は 和 4 で「1＋3 か 2＋2」。1＋3 なら 積 3 で P は すぐ わかった はずなので、S は「2＋2」と わかって しまう。', 'S が「わからない」と 言ったので 2×2 は 消える。P は 1 と 4 と わかった。大きい方は 4。ほかの 組では この やりとりに ならない（総当たりで 確かめずみ）。'] };
  M.L156 = { idea: '後ろから 考えて、「わたせば 勝ち」の 形（相手が どう 取っても 負ける 形）を 小さい 方から さがす。',
    steps: ['(0, 0) を わたせば 勝ち（相手は 取れない＝自分が 最後に 取った）。', '(1, 2) を わたすと、相手が どう 取っても、次に こちらが 全部 取り切れる。だから (1, 2) は「わたせば 勝ち」。', '同じように 調べると、次は (3, 5)。(3, 5) から 1つの 山 だけ 取っても、両方から 同じ 数 取っても、こちらが (1, 2) か (0, 0) に もどせる。', 'いま (3, 7)。7この 山から 2こ 取って (3, 5) に すれば よい。答えは 2こ。'],
    table: [['わたせば 勝ち の 形', '小さい 山', '大きい 山'], ['1つ目', '0', '0'], ['2つ目', '1', '2'], ['3つ目', '3', '5']], tableAt: [[1], [2], [3], [3]] };
  M.L162 = { idea: '「◯◯より 前の 曜日」と 言われた 人は、木曜（いちばん 後ろ）に なれない。',
    steps: ['ピアノは 水曜。ハルは ピアノより 前 なので ピアノでは ない。ユイも 水曜では ない ので ピアノでは ない。ピアノは サキか リク。', 'リクが ピアノ（水曜）だと する。残りの 月・火・木に ハル・ユイ・サキ。', 'ハル（ピアノより 前）・ユイ（書道より 前）・サキ（サッカーより 前）は、3人とも 木曜には なれない。木曜に 入る 人が いない。むじゅん。', 'だから ピアノは サキ。'],
    table: [['人', '木曜に なれる？', 'わけ'], ['ハル', '×', 'ピアノ（水曜）より 前'], ['ユイ', '×', '書道より 前'], ['サキ', '×', 'サッカーより 前']], tableAt: [[], [], [1, 2, 3], []] };
  M.L164 = { idea: '4チームの 総当たりは 6試合。勝ち数の 合計も 6。わかった 勝ち負けを 表に うめる。',
    steps: ['A は B に 勝って 1勝 だけ。だから A は C・D に 負けた。', 'C は A・B に 勝って いる（2勝）。', 'C が D にも 勝つと C は 3勝。D は A に 勝った だけで、B と の 試合を 足しても 多くて 2勝。C と D が 同じ 勝ち数に ならない。', 'だから D が C に 勝つ。C 2勝、D も A・C に 勝って 2勝（B に 負け）で そろう。答えは D。'],
    table: [['試合', '勝ち'], ['A 対 B', 'A'], ['A 対 C', 'C'], ['A 対 D', 'D'], ['B 対 C', 'C'], ['C 対 D', 'D'], ['B 対 D', 'B']], tableAt: [[1, 2, 3], [2, 4], [5], [5, 6]] };
  M.L165 = { idea: '1つの 予想を「当たり」と 決めて、ほかの 予想が どう なるか 追いかける。むじゅんしたら 反対が 当たり。',
    steps: ['4人目の「エマ 1位」が 当たりと する。2人目の「イオ 1位」は はずれ → 「アキ 5位」が 当たり。1人目の「アキ 4位」は はずれ → 「ウタ 3位」が 当たり。', '3人目の「ウタ 5位」は はずれ → 「オト 3位」が 当たり。でも 3位は もう ウタ。むじゅん。', 'だから 4人目は「オト 2位」が 当たり。3人目は「オト 3位」が はずれ → 「ウタ 5位」。2人目は「アキ 5位」が はずれ → 「イオ 1位」。1人目は「ウタ 3位」が はずれ → 「アキ 4位」。', '残った エマが 3位。イオ・オト・エマ・アキ・ウタ。'],
    table: [['予想', '当たりの 方'], ['1人目', 'アキ 4位'], ['2人目', 'イオ 1位'], ['3人目', 'ウタ 5位'], ['4人目', 'オト 2位']], tableAt: [[], [], [1, 2, 3, 4], [1, 2, 3, 4]] };
  M.L166 = { idea: '「1つも 合わない」で 数字を 消し、「場所ちがいが ない」予想で 位置を 決める。',
    steps: ['「5362」は 1つも 合わない。5・3・6・2 は 使わない。', '「6501」の 合う 2つは 0 と 1（6・5 は ない）。', '「4182」は 場所まで 合うのが 2つで、場所ちがいは ない。1 が 入って いるので、1 は 百の位（「4182」の 1 の 場所）。すると「6501」で 場所も 合うのは 0（十の位）、1 は 場所ちがい。', '「4182」の もう 1つ 合うのは 4（千の位）。8 は 使わない。ここまで 4 1 0 □。', '「2945」で 合うのは 4 だけ（場所ちがい）なので 9 は 使わない。残る 数字は 7。番号は 4107。'],
    table: [['予想', '結果', 'わかる こと'], ['5362', '0', '5・3・6・2 は ない'], ['6501', '○1 △1', '0 と 1'], ['4182', '○2', '4 と 1 が その 場所'], ['2945', '△1', '4。9 は ない']], tableAt: [[1], [2], [3, 2], [3], [4]] };
  M.L167 = { idea: '3人とも「片方だけ 本当」。いちばん 候補が 少なく なる 人（ウ）から しらべる。',
    steps: ['ウ：「平方数」と「30 より 小さい」の 片方だけ 本当。30 より 大きい 平方数 36・49・64・81 か、30 より 小さい 平方数で ない 数。', '36・49・64・81 は、5 の倍数でも 数字の 和 8 でも ないので イの 2つが 両方 うそ。だめ。だから 数は 30 より 小さく、平方数では ない。', 'イの 片方だけ 本当：5 の倍数（10・15・20・25 → 25 は 平方数で 消える）か、数字の 和が 8（17・26）。', 'アの 片方だけ 本当：10（十の位 ＞ 一の位・偶数 → 2つとも 本当）×、15（両方 うそ）×、20（両方 本当）×、17（両方 うそ）×、26（偶数だが 十の位が 小さい）○。', '答えは 26。'],
    table: [['数', 'ア「十＞一」', 'ア「偶数」', '片方だけ？'], ['10', '○', '○', '×'], ['15', '×', '×', '×'], ['20', '○', '○', '×'], ['17', '×', '×', '×'], ['26', '×', '○', '○']], tableAt: [[], [], [], [1, 2, 3, 4, 5], [5]] };
  M.L52 = { idea: 'ハルを 1番の 席に 決めて、席に 1〜6 の 番号を つける（時計回り）。真向かいは 3つ 先。',
    steps: ['ハルを 1番。リクの 時計回りの すぐ次が ハル なので、リクは 6番。', 'サキは リクの 真向かい。6番の 真向かいは 3番。', 'トモは ハルの となり。ハルの となりは 6番（リク）と 2番 なので、トモは 2番。', '残りの 4番・5番に ユイと ナオ。ユイは リク（6番）の となりに なれないので 4番、ナオが 5番。', 'ハル → トモ → サキ → ユイ → ナオ → リク。'],
    table: [['席', '1', '2', '3', '4', '5', '6'], ['人', 'ハル', 'トモ', 'サキ', 'ユイ', 'ナオ', 'リク']] };
  M.L53 = { idea: '「好きでは ない 人」を 数える。全員 べつの 人だと 考えると、いちばん 多く なる。',
    steps: ['好きでは ない 人：犬 15人・猫 20人・鳥 25人・魚 30人。', '「どれかが 好きでは ない」人は、多くても 15＋20＋25＋30＝90人（全員 べつの 人の とき）。', '100人の うち 残りの 少なくとも 10人は、どれも「好きでは ない」に 入らない＝4つとも 好き。', '答えは 少なくとも 10人。'],
    viz: { type: 'bars', max: 100, frames: [
      { label: '100人', rows: [['100人', [['100人', 100, 0]]]] },
      { label: '好きでは ない 人を 全員 べつに ならべる', rows: [['100人', [['犬×15', 15, 1], ['猫×20', 20, 1], ['鳥×25', 25, 1], ['魚×30', 30, 1], ['残り', 10, 0]]]] },
      { label: '残った 10人は 4つとも 好き', rows: [['100人', [['どれかが 好きでは ない 90人', 90, 0], ['10人', 10, 1]]]] }
    ], at: [1, 1, 2, 2] } };
  M.L88 = { idea: '「ダイヤ → Q → A」と 3まい つづく かたまりを 先に 置く。置ける 場所は 2つだけ。',
    steps: ['ダイヤの すぐ右が Q、Q の すぐ右が A。3まい つづく。置けるのは 1〜3番目か 2〜4番目。', '2〜4番目だと、J は 1番目。スペードは J より 左に ないと いけないが、1番目より 左は ない。だめ。', 'だから 1番目 ダイヤ・2番目 Q・3番目 A。J は ダイヤでは ないので 4番目、1番目は K。', 'スペードと ハートは となりどうし では ない。残りの 2・3・4番目の うち、となりで ない 組は 2番目と 4番目。スペードは J（4番目）より 左 なので 2番目、ハートは 4番目の J。'],
    table: [['番目', '1', '2', '3', '4'], ['カード', 'K', 'Q', 'A', 'J'], ['マーク', 'ダイヤ', 'スペード', 'クラブ', 'ハート']], tableAt: [[], [], [1], [1, 2]] };
  M.L80 = { idea: '飲みものの ならびを 先に しぼる（「お茶 → 牛乳」と「水 → 白」）。そのあと ぼうし、最後に 人。',
    steps: ['ジュースの 左に 赤が いる ので、ジュースは 1番目では ない。黒は ジュースより 左 なので、ジュースは 3番目か 4番目。', '「お茶 → 牛乳」が つづき、水の 右に 白が いる（水は 右はし では ない）。あてはまる ならびは「お茶・牛乳・水・ジュース」と「水・お茶・牛乳・ジュース」。', '後の 方：白 2番目・赤 3番目・黒 1番目・青 4番目。サキは 牛乳（3番目）より 左で 1か 2番目。青（4番目）の となりに なれない。だめ。', '前の 方：白 4番目・赤 3番目。サキは 牛乳（2番目）より 左で 1番目。となりの 2番目が 青。サキは お茶。'],
    table: [['番目', '1', '2', '3', '4'], ['飲みもの', 'お茶', '牛乳', '水', 'ジュース'], ['ぼうし', '黒', '青', '赤', '白'], ['人', 'サキ', '', '', '']], tableAt: [[], [1], [], [1, 2, 3]] };
  M.L87 = { idea: '2人の 答えが「ちがう 問題」だけ 見る。同じ 答えの 問題は、正解でも 不正解でも 2人に 同じ 点が 入る。',
    steps: ['アオイと ハヤトは 2問目と 5問目だけ 答えが ちがう。ほかの 4問は 同じ 答え。', '点の 差は 5−3＝2点。ちがう 2問の 両方で アオイが 正解して いないと 2点差に ならない。だから 2問目は ○、5問目は ○ が 正解。', 'ミナは アオイと くらべると、5問目だけ ちがう（ミナは ×）。', 'アオイより 1問 少ない 4問 正解。'],
    table: [['', '1', '2', '3', '4', '5', '6', '点'], ['アオイ', '×', '○', '×', '○', '○', '○', '5'], ['ハヤト', '×', '×', '×', '○', '×', '○', '3'], ['ミナ', '×', '○', '×', '○', '×', '○', '4']], tableAt: [[1, 2], [1, 2], [1, 3], [3]] };
  M.L72 = { idea: 'かけて 40 の 組を 全部 書き出し、足した 数（番地）を ならべる。「番地を 知っても 決まらない」のは 合計が 同じ 組が ある とき。',
    steps: ['3人の 年を かけて 40 に なる 組を 全部 書き出す（表）。', '番地（合計）を 知って いても 決まらない → 同じ 合計の 組が 2つ ある。14 の (1,5,8) と (2,2,10)。', '「いちばん 下の 子は 1人だけ（ふたご では ない）」→ (2,2,10) は 下が ふたごの 2さい なので 消える。', '(1,5,8)。いちばん 上の 子は 8さい。'],
    table: [['3人の 年', '合計'], ['1・1・40', '42'], ['1・2・20', '23'], ['1・4・10', '15'], ['1・5・8', '14'], ['2・2・10', '14'], ['2・4・5', '11']], tableAt: [[1, 2, 3, 4, 5, 6], [4, 5], [4], [4]] };
  M.L98 = { idea: 'まん中を 取って 左右を 同じ 形に する。あとは 相手の まねを 反対がわで すれば、最後の 1手は かならず 自分。',
    steps: ['9まいの まん中（5番目）の 1まいを 取る。左に 4まい、右に 4まい。', '相手が 左で 1まい 取れば、自分は 右の 同じ 場所で 1まい。2まい 取れば 同じ 2まい。', 'いつも 左右が 同じ 形に もどる ので、相手が 取れる 手が あれば 自分も かならず まねできる。', '相手が 最後の コインを 取る ことは ない。最後に 取るのは 自分。答えは まん中の 1まい。'],
    viz: { type: 'bars', max: 9, frames: [
      { label: '9まい', rows: [['コイン', [['4まい', 4, 0], ['まん中', 1, 1], ['4まい', 4, 0]]]] },
      { label: 'まん中を 取る → 左右 4まいずつ', rows: [['コイン', [['4まい', 4, 0], ['', 0, 0], ['4まい', 4, 0]]]] },
      { label: '相手が 左で 取ったら、右で まねする', rows: [['コイン', [['3まい', 3, 1], ['', 0, 0], ['3まい', 3, 1]]]] }
    ], at: [1, 2, 2, 2] } };
  M.L104 = { idea: '1つの 予想を「当たり」と 決めて 追いかけ、むじゅんしたら 反対が 当たり。',
    steps: ['1人目の「エマ 3位」が 当たりと する。2人目の「エマ 5位」は はずれ → 「オト 4位」が 当たり。3人目の「アキ 3位」は はずれ（3位は エマ）→ 「イオ 4位」が 当たり。4位が 2人。むじゅん。', 'だから 1人目は「ウタ 5位」が 当たり。4人目の「ウタ 1位」は はずれ → 「イオ 2位」。', '3人目の「イオ 4位」は はずれ → 「アキ 3位」。2人目の「エマ 5位」は はずれ（5位は ウタ）→ 「オト 4位」。', '残った エマが 1位。エマ・イオ・アキ・オト・ウタ。'],
    table: [['予想', '当たりの 方'], ['1人目', 'ウタ 5位'], ['2人目', 'オト 4位'], ['3人目', 'アキ 3位'], ['4人目', 'イオ 2位']], tableAt: [[], [1, 4], [2, 3], [1, 2, 3, 4]] };
  M.L105 = { idea: '「1つも 合わない」で 数字を 消し、「場所まで 合う 2つ」の 組み合わせを 1つずつ ためす。',
    steps: ['「1348」は 1つも 合わない。1・3・4・8 は 使わない。', '「0549」は 0・5・4・9 の うち、4 が ない ので 0・5・9 の 2つが その 場所。組は「0□□9」「05□□」「□5□9」の 3通り。', '「0□□9」：「3702」の 0 は 場所ちがい。もう 1つ 場所まで 合うのは 7（百の位。一の位は 9 なので 2 では ない）。07□9。', '「2613」で 合うのは 6（1・3 は ない、2 は 使えない）。場所ちがい なので 十の位。0769。ほかの 2通りは「3702」「2613」と 合わない。', '番号は 0769（769）。'] };
  M.L106 = { idea: '6試合の 勝ち負けを 表に うめる。「勝ち数が 同じ」を 最後に 使う。',
    steps: ['A は B に 負けて 2勝。だから A は C と D に 勝った。', 'B は A に 勝ち、C に 負けた。B と D の 試合が 残る。', 'B が D に 勝つと、B は 2勝。D は A・B に 負けて、多くて 1勝。同じに ならない。だから D が B に 勝ち、B は 1勝。', 'D も 1勝で そろうには、D は C に 負けて いないと いけない。C の 勝ち。'],
    table: [['試合', '勝ち'], ['A 対 B', 'B'], ['A 対 C', 'A'], ['A 対 D', 'A'], ['B 対 C', 'C'], ['B 対 D', 'D'], ['C 対 D', 'C']], tableAt: [[1, 2, 3], [1, 4], [5], [6]] };
  M.L108 = { idea: '残りの 数ごとに「その 番の 人が 勝てるか」を 0 から 順に 表に する。負けの 数に 相手を 立たせれば 勝ち。',
    steps: ['残り 0 で 自分の 番 → もう 取れない（相手が 最後に 取った）＝負け。', '残り 1・3・4 → 全部 取って 勝ち。残り 2 → 1こしか 取れず、相手が 1 を 取る＝負け。', '同じように 調べると、負けの 数は 0・2・7・9・14・16 …（7 ごとに くり返す）。', '18 から 4こ 取ると 14（負けの 数）を 相手に わたせる。答えは 4こ。'],
    table: [['残り', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'], ['その 番の 人', '負', '勝', '負', '勝', '勝', '勝', '勝', '負', '勝', '負']], tableAt: [[1], [1], [1], [1]] };
  (function () { /* L108 の 表を 実際に 計算して たしかめる */
    var w = []; for (var n = 0; n <= 18; n++) w[n] = [1, 3, 4].some(function (k) { return k <= n && !w[n - k]; });
    var row = M.L108.table[1]; for (n = 0; n <= 9; n++) if ((row[n + 1] === '勝') !== w[n]) throw new Error('L108 表');
    if (w[14] || !w[18] || w[18 - 4]) throw new Error('L108');
  })();
  M.L114 = { idea: '「いる」と わかって いる 人を 1人 思いうかべて、その 人に 何が 言えるか 考える。',
    steps: ['1つ目から、左ききの 画家が 少なくとも 1人 いる。', '2つ目から、左ききの 人は みんな 器用。だから その 画家は 器用。', '「器用な 画家が 少なくとも 1人 いる」は かならず 言える。', '右ききの 画家の ことは 何も わからない ので、「画家は みんな 器用」も「器用で ない 画家が いる」も 言えない。'] };
  M.L118 = { idea: '「かならず」と 言うには、どんな 町でも そう なる 必要が ある。反対の 例が 1つ 作れれば「かならず」では ない。',
    steps: ['わかるのは「歌手は みんな 早口」と「早口で 方向おんちの 人が いる」。', '早口で 方向おんちの 人が 歌手か どうかは 決まらない（早口の アナウンサー かも しれない）。', '「方向おんちの 歌手が いる」町も「いない」町も、どちらも 作れる。', 'だから どれも「かならず」とは 言えない。'] };
  M.L115 = { idea: '「間に ちょうど 2人」の 2人は、5人の 列では (1番, 4番) か (2番, 5番) しか ない。',
    steps: ['ソラと ナツ、カイと ミオは、どちらも (1, 4) か (2, 5) の 組。2組で 4つの 場所を 使うので、残る 3番が レン。', 'レンの すぐ 後ろが ソラ → ソラは 4番。ナツは 1番。', 'カイと ソラの 間に 1人 → カイは 2番。ミオは 5番。', 'ナツ・カイ・レン・ソラ・ミオ。'],
    table: [['番目', '1', '2', '3', '4', '5'], ['人', 'ナツ', 'カイ', 'レン', 'ソラ', 'ミオ']], tableAt: [[1], [1], [1], [1]] };
  M.L117 = { idea: '「水泳は ユイより 後」「木曜では ない」から、水泳の 曜日を 先に 決める。',
    steps: ['サッカーは 木曜。水泳は ユイより 後で、木曜では ないので 火曜か 水曜。', 'ユイは 月曜では なく、水泳より 前 なので、ユイ 火曜・水泳 水曜。', 'ハルの 次の日が ピアノ。月・火・木の うち 次の日が ある のは 月（→ 火）。ハルが 月曜、ピアノは 火曜で ユイ。', 'サキは 木曜では ない。残りの 水曜＝水泳が サキ。リクが 木曜の サッカー、ハルは 書道。'],
    table: [['曜日', '月', '火', '水', '木'], ['習いごと', '書道', 'ピアノ', '水泳', 'サッカー'], ['人', 'ハル', 'ユイ', 'サキ', 'リク']], tableAt: [[1], [1], [1, 2], [1, 2]] };
})(typeof window !== 'undefined' ? window : globalThis);

/* ====================== かいせつ（第4弾 つづき）：数理（難） ====================== */
(function (g) {
  'use strict';
  var HI = g.HIRAMEKI, M = HI.more, P = {};
  (HI.puzzles || []).forEach(function (p) { P[p.id] = p; });
  function chk(id, v) { var p = P[id], a = p.type === 'choice' ? p.choices[p.answer] : p.answer; if (String(v) !== String(a)) throw new Error(id + '：' + v + ' ≠ ' + a); }
  function nd(n) { var c = 0; for (var i = 1; i <= n; i++) if (n % i === 0) c++; return c; }
  (function () {
    var best = 0, arg = 0, top = []; for (var n = 1; n <= 50; n++) { var d = nd(n); if (d > best) { best = d; arg = n; } }
    chk('A166', arg); [24, 30, 36, 40, 42, 48].forEach(function (n) { top.push([String(n), String(nd(n))]); });
    M.A166 = { idea: '約数が 多いのは、小さい 素数（2・3・5）を たくさん かけて できる 数。50 までで 候補を しぼって 数える。',
      steps: ['約数の 数は「素数の かけ算に 分けた 形」で 決まる。2 を 4こ と 3 を 1こ（48＝2×2×2×2×3）なら、2 の 使い方 5通り × 3 の 使い方 2通り＝10こ。', '50 までで 2・3・5 を 多く ふくむ 数：24・30・36・40・42・48 を 数える（表）。', '36＝2×2×3×3 は 3×3＝9こ。24・30・40・42 は 8こ。', '48 の 10こ（1・2・3・4・6・8・12・16・24・48）が いちばん 多い。'],
      table: [['数', '約数の 数']].concat(top), tableAt: [[], [1, 2, 3, 4, 5, 6], [1, 2, 3, 4, 5], [6]] };
  })();
  chk('A200', 37);
  M.A200 = { idea: 'ゾロ目 CCC は かならず 111×C。111＝3×37 なので、37 が かくれて いる。',
    steps: ['CCC＝C×111＝C×3×37。', 'AB×A が 37 の 倍数。A は 1けた なので 37 では わり切れない。だから AB が 37 の 倍数＝37 か 74。', '37×3＝111：A＝3・B＝7・C＝1。ちがう 数字で ぴったり。', '74×7＝518：ゾロ目では ない。答えは 37。'] };
  chk('A201', 25);
  M.A201 = { idea: '2回 かけても 一の位が 変わらない 数字は 0・1・5・6 だけ。',
    steps: ['B×B の 一の位が B に なるのは B＝0・1・5・6。', 'AB×AB が 3けた（999 以下）なので、AB は 31 以下。', '10〜31 で 一の位が 0・1・5・6 の 数を ためす：25×25＝625 だけ「下 2けたが 25」。', 'A＝2・B＝5・C＝6。答えは 25。'],
    table: [['AB', 'AB×AB', '下 2けた 同じ？'], ['11', '121', '×'], ['15', '225', '×'], ['16', '256', '×'], ['21', '441', '×'], ['25', '625', '○'], ['26', '676', '×'], ['31', '961', '×']], tableAt: [[], [], [1, 2, 3, 4, 5, 6, 7], [5]] };
  chk('A202', 495);
  M.A202 = { idea: '一の位 → 十の位 → 百の位 の 順に、くり上がりに 注意して 式を 作る。',
    steps: ['一の位：C＋B の 一の位が A。B＋C は 10 以上（くり上がる）なので B＋C＝10＋A。', '十の位：B＋C＋1（くり上がり）＝11＋A。一の位は A＋1。これが C なので C＝A＋1。また くり上がる。', '百の位：A＋A＋1＝B。', 'B＋C＝(2A＋1)＋(A＋1)＝3A＋2＝10＋A → A＝4。B＝9・C＝5。495＋459＝954。'] };
  M.A203 = { idea: '三角形が できる ⇔ 3本とも 棒の 半分より 短い。「できない」ほうを 数える。',
    steps: ['三角形が できるのは、どの 1本も 残り 2本の 合計より 短い とき。つまり どの 1本も 棒の 半分より 短い。', '「左の 1本が 半分 以上」に なるのは、2つの 点が 両方 右半分に ある とき：2分の1×2分の1＝4分の1。', '「右の 1本が 半分 以上」も 4分の1。「まん中が 半分 以上」も（点が 左半分と 右半分に 分かれて、はなれて いる とき）4分の1。', '3つは 同時には 起こらない。できない 確率は 4分の3。できる 確率は 1−4分の3＝4分の1。'],
    viz: { type: 'bars', max: 4, frames: [
      { label: '全体＝1', rows: [['確率', [['4分の4', 4, 0]]]] },
      { label: '左が 長すぎる＝4分の1', rows: [['確率', [['左', 1, 1], ['', 3, 0]]]] },
      { label: '右・まん中も 4分の1ずつ', rows: [['確率', [['左', 1, 1], ['右', 1, 1], ['中', 1, 1], ['', 1, 0]]]] },
      { label: '残り 4分の1 が 三角形 できる', rows: [['確率', [['できない', 3, 0], ['できる', 1, 1]]]] }
    ], at: [0, 1, 2, 3] } };
  (function () {
    var s = {}, dup = {}; for (var a = 1; a <= 9; a++) for (var b = a; b <= 9; b++) { var v = a * b; if (s[v]) dup[v] = 1; s[v] = 1; }
    var n = Object.keys(s).length; chk('A233', n);
    var dl = Object.keys(dup).map(Number).sort(function (x, y) { return x - y; });
    M.A233 = { idea: '表は ななめに 折ると 同じ（3×4 と 4×3）。「小さい方 × 大きい方」の 45通りだけ 見て、重なりを 引く。',
      steps: ['3×4 と 4×3 は 同じ 答え。「小さい方 ≦ 大きい方」の 組だけ 見ると、9＋8＋…＋1＝45通り。', 'その 45通りの 中で、同じ 答えが 2回 出る 数：' + dl.join('・') + ' の ' + dl.length + 'つ（たとえば 12＝2×6＝3×4）。', '45−' + dl.length + '＝' + n + '種類。'],
      table: [['2回 出る 数', 'かけ算']].concat(dl.map(function (v) { var w = []; for (var a = 1; a <= 9; a++) for (var b = a; b <= 9; b++) if (a * b === v) w.push(a + '×' + b); return [String(v), w.join('＝')]; })) };
  })();
  chk('A234', 2178);
  M.A234 = { idea: '4倍しても 4けたの まま → 千の位は 1 か 2。いちばん 下と いちばん 上の 数字から 決める。',
    steps: ['もとの 千の位は 1 か 2（3 以上だと 4倍で 5けた）。4倍した 数の 一の位に なるので 偶数。だから 2。', '4倍した 数の 千の位は もとの 一の位。2□□□×4 は 8000 台 か 9000 台。一の位×4 の 一の位が 2 に なる 数字は 3 か 8 → 8。', '2□□8×4＝8□□2。百の位を ア、十の位を イと すると、くり上がりを 考えて ためすと ア＝1・イ＝7 だけ 合う。', '2178×4＝8712。'] };
  chk('A236', 36);
  M.A236 = { idea: '三角数を 順に 書き出して、平方数（同じ 数を 2回 かけた 数）に なる ものを さがす。',
    steps: ['三角数：1・3・6・10・15・21・28・36・45 …', '平方数：1・4・9・16・25・36・49 …', '両方に 出てくるのは 1 の 次が 36（1＋2＋…＋8＝36＝6×6）。'],
    table: [['n', '1', '2', '3', '4', '5', '6', '7', '8'], ['三角数', '1', '3', '6', '10', '15', '21', '28', '36'], ['平方数？', '○', '', '', '', '', '', '', '○（6×6）']], tableAt: [[1], [2], [1, 2]] };
  (function () {
    var isP = function (n) { if (n < 2) return false; for (var i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; }, prs = [];
    for (var n = 2; n + 2 <= 100; n++) if (isP(n) && isP(n + 2)) prs.push('(' + n + ',' + (n + 2) + ')');
    chk('A237', prs.length);
    M.A237 = { idea: '100 までの 素数を 全部 書き出して、差が 2 の となりどうしを さがす。',
      steps: ['100 までの 素数：2・3・5・7・11・13・17・19・23・29・31・37・41・43・47・53・59・61・67・71・73・79・83・89・97。', '差が 2 の 組を 順に 拾う：' + prs.join('・') + '。', '全部で ' + prs.length + '組。'] };
  })();
  chk('A63', 21200);
  M.A63 = { idea: '5つの 数字は「0〜4 の 個数」なので、合計は 5（けたの 数）に なる。',
    steps: ['5けたの 数字を 全部 足すと、0〜4 の 個数の 合計＝5。', '0 が 1つも ないと、いちばん左は 0 で むじゅん。0 が 多いと 数字の 合計が 5 に ならない。0 は 2つ と ためす。', 'いちばん左は 2。2 が 1つ あるので「2 の 個数」は 1 以上。21200 なら 0 が 2つ（右の 2つ）・1 が 1つ・2 が 2つ・3 と 4 は 0こ。合計 2＋1＋2＋0＋0＝5 で ぴったり。', '答えは 21200。'],
    table: [['数字', '0', '1', '2', '3', '4'], ['個数（左から）', '2', '1', '2', '0', '0'], ['実際に 数えると', '2', '1', '2', '0', '0']], tableAt: [[], [], [1, 2], [1, 2]] };
  (function () {
    var hit = []; for (var n = 1; n < 50; n++) { var s = n * (n + 1) / 2; if (s >= 111 && s <= 999 && s % 111 === 0) hit.push(n); }
    chk('A89', hit.length === 1 ? hit[0] : -1);
    M.A89 = { idea: 'ゾロ目は 111×□＝3×37×□。1＋2＋…＋n＝n×(n＋1)÷2 にも 37 が かくれて いる はず。',
      steps: ['1＋2＋…＋n＝n×(n＋1)÷2。', '3けたの ゾロ目は 111×C＝3×37×C。だから n か n＋1 が 37 の 倍数。3けた に おさまる のは n＝36 か 37。', 'n＝36：36×37÷2＝666（ゾロ目）。n＝37：37×38÷2＝703（ちがう）。', '答えは 36。'] };
  })();
  M.A108 = { idea: '立方体の かど 2つを 結ぶ 線は「辺」「面の 対角線」「立体の 対角線」の 3種類。正三角形は 同じ 長さ 3本で できる。',
    steps: ['辺だけでは 三角形に ならない（直角に まがる）。立体の 対角線は 4本しか なく、2本 以上 つかう 三角形は できない。', '面の 対角線 3本で できる 三角形が 正三角形。', 'これは「1つの かど」の となりの 3つの かどを 結んだ 三角形。かど 1つに つき 1つ できる。', 'かどは 8つ なので 8通り。'] };
  chk('A111', 145);
  M.A111 = { idea: '1けたの「!」は 大きく ふえる：0!＝1、1!＝1、2!＝2、3!＝6、4!＝24、5!＝120、6!＝720、7!＝5040。大きすぎる 数字から 消す。',
    steps: ['7!＝5040 は 3けたを こえる。7・8・9 は 使えない。', '6!＝720 を 使うと 720 以上。でも その 数は 6 を ふくむ 7□□ に なり、7 は 使えない。むじゅん。', '5 以下の 数字の「!」の 合計で 100 以上に なるには、5!＝120 が いる。1□□ の 形で ためす。', '1!＋4!＋5!＝1＋24＋120＝145。ぴったり もとの 数。'],
    table: [['数字', '0', '1', '2', '3', '4', '5', '6', '7'], ['!', '1', '1', '2', '6', '24', '120', '720', '5040']], tableAt: [[1], [1], [1], [1]] };
  (function () {
    var q = 1, rows = [], first = 0;
    for (var n = 1; n <= 30; n++) { q *= (365 - n + 1) / 365; if (!first && 1 - q > 0.5) first = n; if ([5, 10, 15, 20, 22, 23, 30].indexOf(n) >= 0) rows.push([n + '人', '約 ' + Math.round(q * 1000) / 10 + '%', '約 ' + Math.round((1 - q) * 1000) / 10 + '%']); }
    chk('A120', first);
    M.A120 = { idea: '「同じ 誕生日の 2人が いる」は 数えにくい。反対の「全員 ちがう」確率を かけ算で 出して、1 から 引く。',
      steps: ['2人目が 1人目と ちがう 日：365分の364。3人目が 前の 2人と ちがう：365分の363 …', 'これを 順に かけた ものが「全員 ちがう」確率（表）。', '22人で「同じ 2人が いる」は 約 47.6%、23人で 約 50.7%。はじめて 半分を こえるのは 23人。', '23人でも 2人の 組は 23×22÷2＝253組 ある。組が 多いので 意外と 重なる。'],
      table: [['人数', '全員 ちがう', '同じ 2人が いる']].concat(rows), tableAt: [[], [1, 2, 3, 4], [5, 6], [6]] };
  })();
  M.A132 = { idea: '1段目に 置く 場所を 4通り ためす。置いた クイーンが 取れる ますを 消して いくと、次の 段は すぐ 決まる。',
    steps: ['1段目を 左はしに 置くと、2段目は 3番目か 4番目。どちらを えらんでも 3段目か 4段目で 置ける ますが なくなる。右はしも 同じ（左右 反対）。', '1段目を 左から 2番目に 置く：2段目は 4番目、3段目は 1番目、4段目は 3番目 と 決まる。', '1段目を 3番目に 置く：2の 左右 反対で 1通り。', '全部で 2通り。'],
    table: [['', '1', '2', '3', '4'], ['1段目', '', 'Q', '', ''], ['2段目', '', '', '', 'Q'], ['3段目', 'Q', '', '', ''], ['4段目', '', '', 'Q', '']], tableAt: [[], [1, 2, 3, 4], [1, 2, 3, 4], [1, 2, 3, 4]] };
})(typeof window !== 'undefined' ? window : globalThis);

/* ====================== 三角形を 数える：線の 図を 描いて、大きさごとに 1つずつ 赤で 見せる ====================== */
(function (g) {
  'use strict';
  var HI = g.HIRAMEKI, M = HI.more;
  function X(a, b) {
    var d = (a[0] - a[2]) * (b[1] - b[3]) - (a[1] - a[3]) * (b[0] - b[2]); if (Math.abs(d) < 1e-9) return null;
    var t = ((a[0] - b[0]) * (b[1] - b[3]) - (a[1] - b[1]) * (b[0] - b[2])) / d, u = ((a[0] - b[0]) * (a[1] - a[3]) - (a[1] - b[1]) * (a[0] - a[2])) / d;
    if (t < -1e-9 || t > 1 + 1e-9 || u < -1e-9 || u > 1 + 1e-9) return null;
    return [a[0] + t * (a[2] - a[0]), a[1] + t * (a[3] - a[1])];
  }
  function same(p, q) { return Math.abs(p[0] - q[0]) < 1e-6 && Math.abs(p[1] - q[1]) < 1e-6; }
  function seg(x1, y1, x2, y2, s, th, cls) { var dx = (x2 - x1) * s, dy = (y2 - y1) * s, len = Math.sqrt(dx * dx + dy * dy), cx = (x1 + x2) / 2 * s, cy = (y1 + y2) / 2 * s; return [cx - len / 2, cy - th / 2, len, th, '', cls, Math.atan2(dy, dx) * 180 / Math.PI]; }
  (HI.puzzles || []).forEach(function (p) {
    if (M[p.id] || !p.fig || !p.fig.lines || !/三角形は/.test(p.q) || p.type !== 'number') return;
    var L = p.fig.lines, tris = [];
    for (var i = 0; i < L.length; i++) for (var j = i + 1; j < L.length; j++) for (var k = j + 1; k < L.length; k++) {
      var a = X(L[i], L[j]), b = X(L[j], L[k]), c = X(L[i], L[k]);
      if (a && b && c && !same(a, b) && !same(b, c) && !same(a, c)) tris.push({ p: [a, b, c], area: Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2 });
    }
    if (tris.length !== p.answer) throw new Error(p.id + '：三角形 ' + tris.length);
    var groups = []; tris.sort(function (x, y) { return x.area - y.area; });
    tris.forEach(function (t) { var gp = groups[groups.length - 1]; if (gp && Math.abs(gp[0].area - t.area) < gp[0].area * 0.02) gp.push(t); else groups.push([t]); });
    var s = 100 / p.fig.box[0], W = 100, Hh = +(p.fig.box[1] * s).toFixed(2), base = {}, frames = [];
    L.forEach(function (l, q) { base['l' + q] = seg(l[0], l[1], l[2], l[3], s, 1.3, 'beam'); });
    function frame(label, t) {
      var it = {}; Object.keys(base).forEach(function (k) { it[k] = base[k]; });
      var tp = t ? t.p : groups[0][0].p;
      for (var e = 0; e < 3; e++) { var A = tp[e], B = tp[(e + 1) % 3], sg = seg(A[0], A[1], B[0], B[1], s, 2.6, 'seg' + (t ? '' : ' off')); it['h' + e] = sg; }
      frames.push({ label: label, items: it });
    }
    frame('この 図の 三角形を 数える', null);
    var small = groups[0][0].area, steps = ['大きさごとに 分けて 数えると、数えもれも 2回 数えるのも ふせげる。'], at = [0];
    groups.forEach(function (gp, n) {
      var r = gp[0].area / small, rr = Math.round(r * 10) / 10;
      var nm = n === 0 ? 'いちばん 小さい 三角形' : n === groups.length - 1 && gp.length === 1 && gp[0].area > small * 3 ? 'いちばん 大きい 三角形（全体）' : (Math.abs(r - Math.round(r)) < 0.05 ? '小さい 三角形 ' + Math.round(r) + 'つぶんの 三角形' : (n + 1) + '番目の 大きさの 三角形');
      steps.push(nm + '：' + gp.length + 'こ（赤が 1つの 例）。');
      frame(nm + '：' + gp.length + 'こ', gp[0]); at.push(frames.length - 1);
    });
    var sum = groups.map(function (gp) { return gp.length; });
    steps.push('合わせて ' + sum.join('＋') + '＝' + tris.length + 'こ。');
    frame('合計 ' + tris.length + 'こ', null); at.push(frames.length - 1);
    var conc = false; /* 3本 以上が 1点で 交わる ところが あるか */
    for (i = 0; i < L.length && !conc; i++) for (j = i + 1; j < L.length && !conc; j++) { var q0 = X(L[i], L[j]); if (!q0) continue; var n3 = 0; L.forEach(function (l) { var t = X(l, L[i]); if (l === L[i] || (t && same(t, q0))) n3++; }); if (n3 >= 3) conc = true; }
    M[p.id] = { idea: '三角形は「3本の 線が 2本ずつ 交わって できる」。小さい ものから 大きさの 順に 数える。', steps: steps, viz: { type: 'scene', box: [W, Hh], frames: frames, at: at } };
    if (conc) M[p.id].note = '3本 以上の 線が 1点で 交わる ところでは、その 3本では 三角形が できません。数えまちがいやすい ところです。';
  });
})(typeof window !== 'undefined' ? window : globalThis);

/* ====================== かいせつ（ふつう）：天びん ====================== */
(function (g) {
  'use strict';
  var HI = g.HIRAMEKI, M = HI.more, X = HI.explainParts, P = {};
  (HI.puzzles || []).forEach(function (p) { P[p.id] = p; });
  function ans(id) { var p = P[id]; return p.type === 'choice' ? p.choices[p.answer] : p.answer; }
  var C8 = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧'];
  M.S83 = X.scale({ names: C8, mode: 'heavy', truth: 6, plan: [[[0, 1, 2], [3, 4, 5]], [[6], [7]]],
    idea: '1回の 天びんは 3通りに 分ける 道具。8まいを「3・3・2」の 3つの 山に 分けると、どの 結果でも 候補が 3まい 以下に なる。',
    intro: ['1回目：3まいずつ のせて、2まい 残す。かたむけば 重い方の 3まい、つりあえば 残した 2まいが 候補。'],
    outro: ['かたむいた ときは、候補 3まいの うち 2まいを くらべれば（つりあえば 残りの 1まい）見つかる。どの 場合も 2回。', '4まいずつ だと 候補が 4まい 残り、2まいずつ・1まいずつ だと つりあった とき 4まい 以上 残る。あと 1回では 決めきれない。'] });
  if (ans('S83') !== '3まいずつ') throw new Error('S83');
  (function () {
    var w = [], C = ['①', '②', '③', '④'];
    for (var a = 0; a < 4; a++) for (var b = a + 1; b < 4; b++) { var x = [10, 10, 10, 10]; x[a] = 11; x[b] = 11; w.push({ w: x, name: C[a] + C[b] + 'が ニセモノ' }); }
    M.S26 = X.scale({ names: C, worlds: w, truth: 1, plan: [[[0], [1]], [[0], [2]]], expect: ans('S26'),
      idea: 'ニセモノの 2まいの 組は 6通り。1回目で 組を しぼり、2回目で 決める。',
      intro: ['ニセモノ 2まいの 組：①②・①③・①④・②③・②④・③④ の 6通り。2回の 結果は 9通り あるので、2回で 足りる かもしれない。'],
      outro: ['1回目に かたむけば、重い方と「③か ④」が ニセモノ。2回目 ① 対 ③ で 決まる。つりあえば「①② 両方」か「③④ 両方」で、① 対 ③ で 決まる。どの 場合も 2回。'] });
    var w3 = [];
    [0, 1, 2].forEach(function (i) { [1, -1].forEach(function (d) { var x = [10, 10, 10]; x[i] += d; w3.push({ w: x, name: ['A', 'B', 'C'][i] + 'が ' + (d > 0 ? '重い' : '軽い') }); }); });
    M.S51 = X.scale({ names: ['A', 'B', 'C'], worlds: w3, truth: 5, plan: [[[0], [1]], [[0], [2]]], expect: ans('S51'),
      idea: '候補は 3まい × 重い・軽い＝6通り。2回で 9通り 分けられるので 足りる。A を 2回 使うのが コツ。',
      outro: ['2回とも A が 同じ 向きに かたむけば A（向きで 重い・軽い）。1回目だけ かたむけば B、2回目だけ かたむけば C。'] });
  })();
  M.S42 = X.scale({ names: ['5g', '1', '3', '9'], cls: ['item', 'w', 'w', 'w'], worlds: [{ w: [5, 1, 3, 9], name: '' }], status: function () { return ''; },
    plan: [[[0], [3]], [[0, 2], [3]], [[0, 2, 1], [3]]], after: ['9 は 5 より 4 重い。左に あと 4g。', '左は 8g。あと 1g。', '5＋3＋1＝9。つりあった。'], startLabel: '左の 皿に 5g の 品物', endLabel: '左の おもり：3g と 1g（合わせて 4g）',
    idea: '品物より 重い おもりを 反対の 皿に のせ、足りない 分を 品物の 皿に 足す。',
    outro: ['品物と 同じ 左の 皿の おもりは 3＋1＝4g。'] });
  M.S82 = X.scale({ names: ['ねこ', 'ねこ', 'ねず', 'ねず', 'ねず', 'とり', 'とり', 'とり', 'とり', 'とり', 'とり'], cls: ['item', 'item', 'w', 'w', 'w', '', '', '', '', '', ''], worlds: [{ w: [9, 9, 2, 2, 2, 3, 3, 3, 3, 3, 3], name: '' }], status: function () { return ''; },
    plan: [[[0], [2, 3, 4, 5]], [[5, 6], [2, 3, 4]], [[0], [5, 6, 7]], [[0, 1], [5, 6, 7, 8, 9, 10]]],
    after: ['（はじめに わかって いる こと）', '（わかって いる こと）', 'ねずみ 3びきを とり 2わに おきかえると、ねこ 1ぴき＝とり 3わ。', 'ねこ 2ひき＝とり 6わ。'],
    idea: '同じ 重さの ものに「おきかえる」。ねずみ 3びきを とり 2わに かえる。',
    outro: ['答えは とり 6わ。'] });
  if (ans('S82') !== 6) throw new Error('S82');
  M.S25 = X.scale({ names: ['メロン', 'メロン', 'りんご', 'みかん', 'みかん', 'みかん', 'みかん', 'みかん', 'みかん'], cls: ['item', 'item', 'w', '', '', '', '', '', ''], worlds: [{ w: [3, 3, 4, 1, 1, 1, 1, 1, 1], name: '' }], status: function () { return ''; },
    plan: [[[0, 1], [2, 3, 4]], [[2], [5, 6, 7, 8]], [[0, 1], [3, 4, 5, 6, 7, 8]], [[0], [3, 4, 5]]],
    after: ['（はじめに わかって いる こと）', '（わかって いる こと）', 'りんごを みかん 4こに おきかえると、メロン 2こ＝みかん 6こ。', '半分に して、メロン 1こ＝みかん 3こ。'],
    idea: 'りんごを「みかん 4こ」に おきかえて、メロンと みかん だけの 式に する。', outro: ['答えは みかん 3こ。'] });
  if (ans('S25') !== 3) throw new Error('S25');
  M.S64 = { idea: '天びん 1回で、候補は 多くても「3つに 分けた 山の いちばん 大きい 山」の 数に しか へらない。',
    steps: ['1回の 結果は 3通り（左・右・つりあう）。だから 候補を 3つの 山に 分けて 2つを くらべると、候補は その 山 1つに しぼれる。', '9まいなら 3・3・3。1回で 3まい、もう 1回で 1まい。2回で 足りる。', '10まいを 3つの 山に 分けると、いちばん 大きい 山は 4まい 以上。運が 悪いと そこに ニセモノが ある。', '残り 1回で 調べられるのは 3まいまで。4まい 残ると 決めきれない。だから 3回。'],
    table: [['回数', 'かならず 見つけられる まい数'], ['1回', '3まい'], ['2回', '9まい'], ['3回', '27まい']], tableAt: [[1], [2], [], [2, 3]] };
  M.S21 = { idea: '1回 はかる ごとに 候補は 3分の1 に なる（3つの 山に 分けて 2つを くらべる）。',
    steps: ['1回で 3まいの 中から 見つけられる。', '2回なら 9まい（3・3・3 に 分けて 1回目、残った 3まいで 2回目）。', '3回で 27まい、4回で 81まい。', '82まいだと どう 分けても 28まい 以上の 山が でき、残り 3回では 27まいまでしか 調べられない。だから 81まい。'],
    viz: { type: 'bars', max: 81, frames: [
      { label: '1回：3まい', rows: [['まい数', [['3', 3, 1]]]] }, { label: '2回：9まい', rows: [['まい数', [['9', 9, 1]]]] },
      { label: '3回：27まい', rows: [['まい数', [['27', 27, 1]]]] }, { label: '4回：81まい（3倍ずつ）', rows: [['まい数', [['81まい', 81, 1]]]] }] } };
  M.S45 = { idea: 'ふくろ k から k まい 取ると、「足りない g 数」が そのまま ふくろの 番号に なる。',
    steps: ['取り出した コインは 1＋2＋3＋4＋5＝15まい。全部 10g なら 150g。', 'はかったら 146g。150−146＝4g 足りない。', '軽い コインは 1まいに つき 1g 軽い。4g 足りない → 軽い コインが 4まい。', '4まい 取り出したのは 4番の ふくろ。答えは 4番。'],
    table: [['ふくろ', '1', '2', '3', '4', '5'], ['取る まい数', '1', '2', '3', '4', '5'], ['軽い ときに 足りない g', '1', '2', '3', '4', '5']], tableAt: [[1], [], [2], [1, 2]] };
  M.S04 = { idea: 'ビンごとに ちがう 数の つぶを 取ると、「多い g 数」で どの ビンか わかる。',
    steps: ['1本目から 1つぶ、2本目から 2つぶ … 5本目から 5つぶ。合わせて 15つぶ。', '全部 ふつうなら 150g。', '重い つぶは 1つぶ 1g 多い。たとえば 153g なら 3g 多い → 3つぶ 取った 3本目が 重い ビン。', 'だから 1回で わかる。'] };
  M.S50 = { idea: 'A＋B＝C＋D なので、どちらの 組も 合計の 半分 5kg。',
    steps: ['1＋2＋3＋4＝10。A＋B＝C＋D＝5。5 に なる 組は「1 と 4」「2 と 3」。', 'A と B が「1 と 4」だと、B は A より 重いので A＝1kg。でも A は C より 重い はずで、1kg より 軽い 箱は ない。だめ。', 'だから A と B が「2 と 3」：A＝2・B＝3。C は A より 軽いので C＝1・D＝4。', '重い順に D・B・A・C。'],
    table: [['箱', 'A', 'B', 'C', 'D'], ['重さ', '2kg', '3kg', '1kg', '4kg']], tableAt: [[], [], [1], [1]] };
  M.S15 = { idea: 'A＋B＝C＋D を「A−D＝C−B」と 見かえる。',
    steps: ['A＋B＝C＋D から、両方から B と D を 引くと A−D＝C−B。', 'C は B より 重いので C−B は プラス。だから A−D も プラス＝A は D より 重い。', 'A は C より 重い。C は B より 重いので A は B よりも 重い。', 'A は B・C・D の 全部より 重い。いちばん 重いのは A。'] };
  (function () {
    var s = {}; [-1, 0, 1].forEach(function (a) { [-1, 0, 1].forEach(function (b) { [-1, 0, 1].forEach(function (c) { var v = 2 * a + 5 * b + 9 * c; if (v > 0) s[v] = 1; }); }); });
    var vs = Object.keys(s).map(Number).sort(function (x, y) { return x - y; }); if (vs.length !== ans('S22')) throw new Error('S22');
    M.S22 = { idea: 'おもり 1こ ごとに「品物と 反対の 皿（＋）」「品物と 同じ 皿（−）」「使わない（0）」の 3通り。全部 ためす。',
      steps: ['足すだけ：2・5・7（2＋5）・9・11（2＋9）・14（5＋9）・16（2＋5＋9）の 7通り。', '引き算も 使う：3（5−2）・4（9−5）・6（9＋2−5）・12（9＋5−2）が ふえる。', '9−2＝7、9−5−2＝2 などは もう ある 重さ。', '全部で ' + vs.join('・') + ' の ' + vs.length + '通り。'] };
  })();
  M.S06 = { idea: 'おもり 1こは「左・右・のせない」の 3通り。2こ だと はかれるのは 4g まで。',
    steps: ['おもり 2こ（a と b）で はかれるのは a・b・a＋b・b−a の 4通りまで。13通りには 足りない。', '3こなら 1g・3g・9g。1 と 3 で 1〜4g。', '9g から 1〜4g を 引くと 5〜8g、足すと 10〜13g。9g そのものも。', '1〜13g が 全部 はかれる。最少で 3個。'],
    table: [['重さ', 'のせ方'], ['2g', '品物＋1g ＝ 3g'], ['5g', '品物＋3g＋1g ＝ 9g'], ['7g', '品物＋3g ＝ 9g＋1g'], ['13g', '1g＋3g＋9g']], tableAt: [[], [1], [2, 3], [4]] };
  M.S10 = { idea: '「ならび方の 数」と「くらべる 結果の 数（1回 2通り）」を くらべる。',
    steps: ['4つの 石の ならび方は 4×3×2×1＝24通り。', '1回 くらべると 結果は 2通り。4回で 2×2×2×2＝16通り。24通りには 足りない。', '5回なら：① A 対 B、② C 対 D、③ 重い どうしを くらべる（いちばん 重い 石が 決まる）。', '残った 2つを、わかって いる ならびに 2回で さしこむ。合わせて 5回。'],
    table: [['回数', '分けられる 数', '24通りに'], ['4回', '16', '足りない'], ['5回', '32', '足りる']], tableAt: [[], [1], [2], [2]] };
  M.S80 = { idea: 'ばねばかりは「自分の 下に ぶら下がって いる もの 全部」の 重さを はかる。',
    steps: ['下の はかりの 下には おもり 100g。だから 下の はかりは 100g。', '上の はかりの 下には「下の はかり（重さ 0）＋おもり 100g」。だから 上も 100g。', '重さは 2つに 分かれる わけでは ない。どちらも 100g。'] };
  M.S81 = { idea: '「こ数 × 目もり」を 左右で そろえる（てこの つりあい）。',
    steps: ['左：4の 目もりに 2こ → 2×4＝8。2の 目もりに 1こ → 1×2＝2。合計 10。', '右：5の 目もりに □こ → □×5。', '□×5＝10 なので □＝2。答えは 2こ。'],
    viz: { type: 'bars', max: 10, frames: [
      { label: '左：2×4＝8', rows: [['左', [['2×4＝8', 8, 1]]], ['右', []]] },
      { label: '左：8＋1×2＝10', rows: [['左', [['8', 8, 0], ['2', 2, 1]]], ['右', []]] },
      { label: '右：2×5＝10 で つりあう', rows: [['左', [['8', 8, 0], ['2', 2, 0]]], ['右', [['2×5＝10', 10, 1]]]] }] } };
  M.S84 = { idea: '砂時計に さわれるのは「落ちきった しゅんかん」だけ。その しゅんかんを 順に 書き出す。',
    steps: ['スタート：3分と 5分を 同時に。最初に 落ちきるのは 3分。', '3分で 3分の 方を 返す → 6分。5分で 3分の 方（2分ぶん 落ちて いる）を 返す → 2分で 7分。5分で 3分の 方を 返す（3分で 何も しない）→ 8分。', '3分の 次に 落ちきるのは、早くても 5分。4分には だれも 落ちきらない。', 'だから 作れないのは 4分。'],
    viz: { type: 'bars', max: 9, frames: [
      { label: '0〜3分：3分の 方が 落ちきる', rows: [['3分の 砂時計', [['3分', 3, 1]]], ['5分の 砂時計', [['3分', 3, 0]]]] },
      { label: '作れる：3・5・6・7・8分', rows: [['3分の 砂時計', [['3', 3, 1], ['→6', 3, 1]]], ['5分の 砂時計', [['5', 5, 1], ['→7', 2, 1], ['→8', 1, 1]]]] },
      { label: '4分には 落ちきる 砂時計が ない', rows: [['3分の 砂時計', [['3', 3, 0], ['4分？', 1, 1]]], ['5分の 砂時計', [['5', 5, 0]]]] }], at: [0, 1, 2, 2] } };
  M.S12 = { idea: 'くむ・すてる・うつす で できる 量は、いつも 6 と 9 の「共通の かたまり」3L の 倍数。',
    steps: ['くむ → 6L か 9L（3 の 倍数）。すてる → 0L（3 の 倍数）。', 'うつす → 3 の 倍数どうしの 足し算・引き算なので、やはり 3 の 倍数。', 'だから バケツの 水は いつも 0・3・6・9L の どれか。4L は 作れない。'] };
})(typeof window !== 'undefined' ? window : globalThis);

/* ====================== かいせつ（ふつう）：移動 ====================== */
(function (g) {
  'use strict';
  var HI = g.HIRAMEKI, M = HI.more, X = HI.explainParts, P = {};
  (HI.puzzles || []).forEach(function (p) { P[p.id] = p; });
  function ans(id) { var p = P[id]; return p.type === 'choice' ? p.choices[p.answer] : p.answer; }
  function chain(id, start, ops, goal, idea, note) { /* 電卓・エレベーター：ボタンの 列を 実際に 計算 */
    var v = start, steps = [], rows = [['', 'ボタン', '画面']];
    ops.forEach(function (o, k) { var b = v; v = o[1](v); steps.push('①②③④⑤⑥⑦⑧⑨⑩⑪⑫'[k] + ' ' + o[0] + '：' + b + ' → ' + v + '。'); rows.push([String(k + 1), o[0], String(v)]); });
    if (v !== goal || ops.length !== ans(id)) throw new Error(id + '：' + v);
    var r = { idea: idea, steps: ['はじめは ' + start + '。'].concat(steps), table: rows, tableAt: [[]].concat(ops.map(function (_, k) { return [k + 1]; })) };
    if (note) r.note = note; return r;
  }
  var P5 = ['＋5', function (x) { return x + 5; }], D3 = ['÷3', function (x) { if (x % 3) throw new Error('÷3'); return x / 3; }], T3 = ['×3', function (x) { return x * 3; }], A4 = ['＋4', function (x) { return x + 4; }], T2 = ['×2', function (x) { return x * 2; }], A3 = ['＋3', function (x) { return x + 3; }];
  M.M67 = chain('M67', 1, [P5, D3, P5, P5, D3], 4, '÷3 は 3 の 倍数の ときだけ。「＋5 を 何回か → ÷3」で 小さく できる 数を さがす。', '＋5 だけでは 1・6・11 … と 進み、4 を 通りません。');
  M.M72 = chain('M72', 1, [A4, T3, A4, T3, A4], 61, '大きな 数は 後ろから 考える。61 は 3 で わり切れないので、最後は ＋4（57 から）。57÷3＝19 … と もどる。');
  M.M27 = chain('M27', 1, [A3, T2, A3, T2, A3], 25, '後ろから：25 は 奇数なので 最後は ＋3（22 から）。22÷2＝11、11−3＝8、8÷2＝4、4−3＝1。');
  M.M42 = chain('M42', 27, [['＋1', function (x) { return x + 1; }], ['÷2', function (x) { return x / 2; }], ['÷2', function (x) { return x / 2; }], ['＋1', function (x) { return x + 1; }], ['÷2', function (x) { return x / 2; }], ['÷2', function (x) { return x / 2; }], ['÷2', function (x) { return x / 2; }]], 1, '÷2 が いちばん 早く へる。奇数の ときは ＋1 か −1 で 偶数に して、4 の 倍数に なる 方を えらぶ。', '−1 から 始めても 7回（26 → 13 → 12 → 6 → 3 → 2 → 1）。6回 以下では できません。');
  M.M01 = chain('M01', 1, [7, 7, -4, 7, -4, -4, 7, -4, 7, -4, -4].map(function (d) { return [d > 0 ? '7階 上がる' : '4階 下がる', function (x) { var y = x + d; if (y < 1 || y > 20) throw new Error('M01 はみ出し'); return y; }]; }), 12, '上がる 回数 a・下がる 回数 b で 7a−4b＝11。いちばん 少ない 組は a＝5・b＝6（35−24＝11）。あとは 1〜20階から はみ出さない 順に ならべる。');
  M.M30 = { idea: '「5時間 進める」を a回、「3時間 もどす」を b回 で、5a−3b が 12 で わって 1 あまる（1時・13時・25時…）組を さがす。',
    steps: ['5a−3b が 1・13・25・−11 … に なれば 1時。', 'a＋b が 4 以下の 組を 全部 ためしても、1時に なる ものは ない（表は その 一部）。', 'a＝5（25時間 進む → 1時）、または a＝2・b＝3（10−9＝1）。どちらも 5回。'],
    table: [['A', 'B', '進む 時間', '針'], ['1', '0', '5', '5時'], ['2', '0', '10', '10時'], ['0', '3', '−9', '3時'], ['2', '1', '7', '7時'], ['2', '2', '4', '4時'], ['3', '1', '12', '12時'], ['1', '3', '−4', '8時'], ['5', '0', '25', '1時'], ['2', '3', '1', '1時']], tableAt: [[], [1, 2, 3, 4, 5, 6, 7], [8, 9]] };
  M.M80 = X.lights({ rows: 2, cols: 2, on: [1, 1, 1, 1], presses: [[0, 0], [0, 1], [1, 0], [1, 1]], expect: ans('M80'),
    idea: '同じ あかりを 2回 押すと もとに もどる。どの あかりも「奇数回」切りかわれば 消える。', outro: ['4つを 1回ずつ 押すと、どの あかりも「自分＋となり 2つ」の 3回（奇数）切りかわって 消える。'] });
  M.M25 = X.lights({ rows: 3, cols: 3, on: [1, 1, 1, 1, 1, 1, 1, 1, 1], presses: [[0, 0], [0, 2], [2, 0], [2, 2], [1, 1]], expect: ans('M25'),
    idea: 'どの あかりも 奇数回 切りかわれば 消える。4つの かどと まん中を 押す。', outro: ['かど：自分の 1回。辺の まん中：両どなりの かど 2回＋まん中 1回＝3回。まん中：自分の 1回。全部 奇数回で 消える。4回 以下では できない。'] });
  M.M10 = X.lights({ rows: 1, cols: 7, on: [0, 0, 0, 0, 0, 0, 0], presses: [[0, 0], [0, 3], [0, 6]], goalOn: true, expect: ans('M10'),
    idea: '1回で 変えられるのは 多くて 3つ。7つを つけるには 3回 以上。重ならない 3か所を さがす。', outro: ['3回で 全部 つく。2回では 多くて 6つ。'] });
  M.M45 = X.slide({ rows: 2, cols: 3, start: [4, 1, 2, 0, 5, 3], moves: [4, 1, 2, 3], goal: [1, 2, 3, 4, 5, 0], expect: ans('M45'),
    idea: '正しい 場所に ない コマは 4・1・2・3 の 4つ。どれも 1回は 動かす ので 4回 以上。空きますを ぐるっと 回すと ちょうど 4回。' });
  M.M66 = X.hanoi({ pegs: 3, n: 4, moves: X.hanoiGen(4, 0, 1, 2, []), target: 2, expect: 15,
    groups: [['上の 3まいを B へ（7回）', 7], ['8回目：いちばん 大きい 4 が C へ', 1], ['3まいを C の 上へ（7回）', 7]],
    idea: 'いちばん 大きい 円ばんが 動けるのは、上の 3まいが 全部 別の くいに よけた とき だけ。', outro: ['7＋1＋7＝15回の ちょうど まん中、8回目です。'] });
  if (ans('M66') !== 8) throw new Error('M66');
  M.M82 = X.hanoi({ pegs: 3, n: 5, moves: X.hanoiGen(5, 0, 1, 2, []), target: 2, expect: ans('M82'),
    groups: [['上の 4まいを B へ（15回）', 15], ['いちばん 大きい 5 を C へ（1回）', 1], ['4まいを C の 上へ（15回）', 15]],
    idea: '「n まい 移す」＝「上の n−1 まいを よける → いちばん 大きいのを 動かす → n−1 まいを のせる」。', outro: ['15＋1＋15＝31回。1まい ふえるごとに「2倍して 1 足す」（1・3・7・15・31）。'] });
  M.M93 = X.banks({ names: ['夫 A', '妻 a', '夫 B', '妻 b'], cap: 2, expect: ans('M93'), moves: [[1, 3], [1], [0, 2], [0], [0, 1]],
    check: function (s) { for (var b = 0; b < 2; b++) { if (s[1] === b && s[0] !== b && s[2] === b) return '妻 a が 夫 B と'; if (s[3] === b && s[2] !== b && s[0] === b) return '妻 b が 夫 A と'; } return null; },
    boatCheck: function (m) { if (m.indexOf(1) >= 0 && m.indexOf(2) >= 0) return 'a と B'; if (m.indexOf(3) >= 0 && m.indexOf(0) >= 0) return 'b と A'; return null; },
    idea: '妻 2人だけ、夫 2人だけ なら いつも 安心。まず 妻どうしで わたる。', outro: ['5回。4人を 運ぶ 最少の 回数で できます。'] });
  M.M05 = X.banks({ names: ['大人1', '大人2', '子ども1', '子ども2'], cap: 2, expect: ans('M05'), moves: [[2, 3], [2], [0], [3], [2, 3], [2], [1], [3], [2, 3]],
    boatCheck: function (m) { var ad = m.filter(function (i) { return i < 2; }).length; return ad && m.length > 1 ? '大人は 1人だけ' : null; },
    idea: '大人を 1人 運ぶ たびに「子ども 2人で 行く → 1人 もどる → 大人が 行く → 子どもが もどる」の 4回。', outro: ['大人 2人で 8回、最後に 子ども 2人で 1回。9回。'] });
  M.M29 = { idea: 'いちばん 大きい 4 を 上に 出して、まとめて 返して いちばん 下へ。次は 3 …と 大きい 順に。',
    steps: ['はじめ（上から）：3・1・4・2。', '① 上 3まいを 返す → 4・1・3・2（4 が 上に）。', '② 4まい 全部を 返す → 2・3・1・4（4 が いちばん 下）。', '③ 上 2まいを 返す → 3・2・1・4（3 が 上に）。', '④ 上 3まいを 返す → 1・2・3・4。4回。'],
    table: [['', '上から 順に'], ['はじめ', '3・1・4・2'], ['① 上 3まい', '4・1・3・2'], ['② 全部', '2・3・1・4'], ['③ 上 2まい', '3・2・1・4'], ['④ 上 3まい', '1・2・3・4']], tableAt: [[1], [2], [3], [4], [5]] };
  (function () { /* M29 の 手順を 実際に 動かす */ var a = [3, 1, 4, 2]; [3, 4, 2, 3].forEach(function (k) { a = a.slice(0, k).reverse().concat(a.slice(k)); }); if (a.join() !== '1,2,3,4' || ans('M29') !== 4) throw new Error('M29'); })();
  M.M32 = { idea: '「大きい 方が 左に ある 組」を 数える。となりを 1回 入れかえると、この 組は ちょうど 1つ へる。',
    steps: ['4・3・1・5・2 で「大きい 方が 左」の 組：(4,3)(4,1)(4,2)(3,1)(3,2)(5,2) の 6組。', 'となりの 2まいを 入れかえると、その 2まいの 順だけが 変わる。だから 組は 1つしか へらない。', 'そろった ならび（1・2・3・4・5）では 組は 0。6組 へらすので 6回。'] };
  M.M33 = { idea: '「本当は どこへ 行くか」を 矢印で つなぐと 輪に なる。3まいの 輪は 2回で 直る。',
    steps: ['2・3・1：1番目の 2 は 2番目へ、2番目の 3 は 3番目へ、3番目の 1 は 1番目へ。3まいで ひとまわりの 輪。', '1回 入れかえると 1まいは 正しい 場所に 入り、輪が 1つ 小さく なる。3まいの 輪は 2回で 直る。', '5・6・4 も 3まいの 輪で 2回。', '合わせて 4回。'] };
  M.M46 = { idea: '③ を 進められるのは B だけ。まず B の 回数を 決める。',
    steps: ['赤 → 青 → 黄 は 2つ 進む。③ を 黄色に するには B を 2回（B は ② も 進む）。', 'B 2回で ② も 2つ 進んで 黄色。', '① は まだ 赤。C を 2回 押して 黄色（A は ② も 進めて しまうので 使わない）。', '合わせて 4回。'] };
  M.M51 = { idea: '遠回りに 見える 道が 近い ことも ある。A から 近い 町の 順に「そこまでの いちばん 短い きょり」を 決めて いく。',
    steps: ['A から：C まで 2km、B まで 4km だが C を 通ると 2＋1＝3km。', 'D まで：B 経由 3＋5＝8km、C 経由 2＋8＝10km → 8km。', 'E まで：D 経由 8＋2＝10km、B 経由 3＋9＝12km、C 経由 2＋10＝12km → 10km。', 'A → C → B → D → E の 10km。'],
    table: [['町', 'A から いちばん 短い', '通る 道'], ['C', '2km', 'A–C'], ['B', '3km', 'A–C–B'], ['D', '8km', 'A–C–B–D'], ['E', '10km', 'A–C–B–D–E']], tableAt: [[1, 2], [3], [4], [4]] };
  var EU = { M100: [['星の 先 5つ', '2本ずつ', '偶数'], ['内がわの 交点 5つ', '4本ずつ', '偶数']], M101: [['てっぺん', '4本', '偶数'], ['左下・右下の かど', '2本ずつ', '偶数'], ['下の 辺の とちゅう 2点', '3本ずつ', '奇数']], M102: [['4つの かど', '3本ずつ', '奇数'], ['まん中', '4本', '偶数']], M104: [['下の 2つの かど', '3本ずつ', '奇数'], ['上の 2つの かど', '4本ずつ', '偶数'], ['屋根の てっぺん', '2本', '偶数'], ['まん中', '4本', '偶数']] };
  Object.keys(EU).forEach(function (id) {
    var odd = 0; EU[id].forEach(function (r) { if (r[2] === '奇数') odd += /2点|2つ/.test(r[0]) ? 2 : /4つ/.test(r[0]) ? 4 : 1; });
    M[id] = { idea: '一筆書きは「線が 奇数本 集まる 点」の 数で 決まる。0こ なら どこからでも、2こ なら その 片方から 始めれば できる。',
      steps: ['とちゅうの 点では「入る 線」と「出る 線」を 1本ずつ 使う。だから 偶数本 集まって いないと 通りぬけられない。', '奇数本の 点に なれるのは、書きはじめと 書きおわりの 2つだけ。', '点ごとに 集まる 線を 数える（表）。奇数の 点は ' + odd + 'こ。', odd === 0 ? 'どこから 始めても 一筆書き できて、始めた 点に もどる。' : odd === 2 ? '奇数の 点の 片方から 始めて、もう 片方で 終われば できる。' : '奇数の 点が 2こ より 多いので、一筆書きは できない。'],
      table: [['点', '集まる 線', '奇数？']].concat(EU[id]), tableAt: [[], [], EU[id].map(function (_, i) { return i + 1; }), []] };
  });
  function par(id, idea, steps, note) { M[id] = { idea: idea, steps: steps }; if (note) M[id].note = note; }
  par('M64', '何回 押しても 変わらない 性質（3 の 倍数か どうか）を さがす。', ['6 も 9 も 3 の 倍数。3 の 倍数に 足しても 引いても 3 の 倍数。', '0 から 始めると、画面は ずっと 3 の 倍数。', '20 は 3 の 倍数では ない。何回 押しても できない。'], '21 なら 6回で なります。');
  par('M35', '何回 押しても 変わらない 性質（奇数か 偶数か）を さがす。', ['奇数に 3 を かけると 奇数。奇数から 2 を 引いても 奇数。', '1（奇数）から 始めると、ずっと 奇数。', '20 は 偶数。何回 押しても できない。']);
  par('M92', '3段と 6段 しか 上がれない → 立てる 段は 3 の 倍数だけ。', ['3段も 6段も 3 の 倍数。', '立てるのは 3・6・9・12 … 段目。', '10段目は 3 の 倍数では ないので、ちょうどには 着けない。']);
  par('M76', '表の まい数が 奇数か 偶数か に 注目する。', ['2まい うら返すと、表の まい数は 2 へる・変わらない・2 ふえる の どれか。', 'はじめ 表は 3まい（奇数）。2ずつ しか 変わらないので、ずっと 奇数（3 か 1）。', '全部 裏（表 0まい）は 偶数。何回 やっても できない。']);
  par('M12', '下向きの 数が 奇数か 偶数か に 注目する。', ['4つ 返すと、下向きの 数は −4・−2・0・＋2・＋4 の どれか だけ 変わる（いつも 偶数）。', 'はじめ 下向きは 7（奇数）。偶数ずつ 変わるので、ずっと 奇数。', '0 は 偶数。何回 やっても できない。']);
  par('M65', '市松もように ぬると、ビショップは 同じ 色の ますしか 通れない。', ['ビショップは ななめに しか 動かない。ななめの となりは いつも 同じ 色。', '左下の かどから「右へ 7・上へ 6」の ます。合わせて 13（奇数）ます はなれて いるので、ちがう 色。', '何回 動いても 行けない。']);
  par('M63', '1回目に ボートに のせられるのは 1ぴき。残る 2ひきは かならず「あぶない 組」。', ['ヘビ → カエル → ナメクジ → ヘビ と、どの 2ひきも あぶない 組（三すくみ）。', '1回目に 旅人と わたれるのは 1ぴきだけ。こちらに 2ひきが 残る。', 'どの 2ひきを 残しても 片方が やられる。だから わたれない。'], '2ひき のせられる ボートなら 3回で わたれます。');
  par('M62', '「大きい コインから 使う」が いつも 最少とは かぎらない。少ない まい数から 順に ためす。', ['1まいで 8円は ない（1・4・5円）。', '2まい：4＋4＝8。できた。', '大きい 方から 使うと 5＋1＋1＋1 の 4まい。']);
  par('M03', '8まい それぞれを 奇数回 うら返す。のべ まい数を 考える。', ['どの コインも 奇数回 返す ので、のべの まい数は 8こ の 奇数の 合計＝偶数。', '3回だと のべ 9まい（奇数）。むり。', '4回（のべ 12まい）なら できる：「1・2・3」「1・2・4」「1・2・5」「6・7・8」。1 と 2 は 3回、ほかは 1回で、全部 裏。']);
  par('M81', '進む ますの 合計と、ナイトの 色の 変わり方の 2つで 回数を しぼる。', ['左下から 右上へは 右に 4・上に 4、合わせて 8ます。1回で 3ます 進む ので 3回 以上。', 'ナイトは とぶたびに ますの 色が 変わる。2つの かどは 同じ 色 なので、回数は 偶数。4回 以上。', '「右1・上2」→「右1・上2」→「右1・下2」→「右1・上2」で 4回。']);
  par('M26', '進む ますの 合計と、ナイトの 色の 変わり方の 2つで 回数を しぼる。', ['左下から 右上へは 右に 7・上に 7、合わせて 14ます。1回で 3ます なので 5回 以上。', 'ナイトは とぶたびに 色が 変わる。2つの かどは 同じ 色なので、回数は 偶数。6回 以上。', '実際に 6回で 行ける。']);
  par('M14', 'ナイトが 動ける ますを 線で つなぐと、まわりの 8ますが 1本の 輪に なる。', ['3×3 の 盤で、ナイトは まん中には 行けない。まわりの 8ますを ナイトの 動きで つなぐと 1本の 輪。', '向かいあう かど（左下と 右上）は、輪の 上で 4手 はなれて いる。', '2つの ナイトが 同じ 向きに 輪を 半周ずつ 回れば、4手＋4手＝8手で 入れかわる（追いこせないので、これより 少なくは できない）。']);
  par('M95', '「1 を 左はしに 出す」ことを 目印に、2つの 操作を ためす。', ['4321 →（B）3421：左の 2まいを 入れかえる。', '3421 →（A）4213 →（A）2134：左はしを 右へ 回す。', '2134 →（B）1234。4回。3回 以下の 組み合わせでは そろわない。']);
  par('M08', '★ を 1ます 進めるには、空きますを ★ の 進む 先へ 回りこませる 手が いる。', ['空きますは 右下。★ を 右へ 動かすには、空きますを ★ の 右に 持って くる。', '1ます 進む ごとに「空きますを 2手で 先回り → ★ が 1手」の 3手。', '★ は 右・下・右 の 3ます 進むので 3×3＝9手。']);
})(typeof window !== 'undefined' ? window : globalThis);

/* ====================== かいせつ（ふつう）：論理 ====================== */
(function (g) {
  'use strict';
  var HI = g.HIRAMEKI, M = HI.more, X = HI.explainParts, P = {};
  (HI.puzzles || []).forEach(function (p) { P[p.id] = p; });
  function ans(id) { var p = P[id]; return p.type === 'choice' ? p.choices[p.answer] : p.answer; }
  M.L135 = X.fill({ n: 4, given: ['...3', '3.4.', '...4', '..2.'], star: [1, 1], expect: ans('L135'),
    idea: '★ の 段（2段目）を うめるには、右はしの ますを 先に 決める。',
    fills: [['3番目の たての 列は □・4・□・2。いちばん上は、横に 3 が あるので 1。', [[0, 2, 1]]],
      ['右はしの たての 列は 3・□・4・□。残りは 1 と 2。いちばん下の 段には 2 が あるので、右下は 1、2段目の 右はしは 2。', [[3, 3, 1], [1, 3, 2]], '右はしの 列：3・2・4・1'],
      ['2段目は 3・★・4・2。足りないのは 1。★＝1。', [[1, 1, 1]], '★＝1']] });
  M.L180 = X.fill({ n: 4, room: [2, 2], given: ['2.4.', '..2.', '.1..', '....'], star: [1, 3], expect: ans('L180'),
    idea: '★ の 部屋（右上）を 見る。そのために いちばん上の 段の 空きを 先に 決める。',
    fills: [['いちばん上の 段の 残りは 1 と 3。左から 2番目の 列には 1 が あるので、そこは 3、右はしは 1。', [[0, 1, 3], [0, 3, 1]], '1段目：2・3・4・1'],
      ['右上の 部屋は 4・1・2・★。足りないのは 3。★＝3。', [[1, 3, 3]], '★＝3']] });
  M.L137 = X.fill({ n: 3, given: ['4..', '...', '.7.'], star: [1, 2], expect: ans('L137'),
    idea: '1〜9 の 魔方陣の まん中は かならず 5（まん中を 通る 4本の 線を 足すと、まん中が 4回・ほかが 1回ずつ）。',
    fills: [['まん中は 5。', [[1, 1, 5]]], ['まん中の たての 列：□＋5＋7＝15 → 上の まん中は 3。', [[0, 1, 3]]], ['上の 横の 列：4＋3＋□＝15 → 右上は 8。', [[0, 2, 8]]],
      ['ななめ：4＋5＋□＝15 → 右下は 6。', [[2, 2, 6]]], ['右の たての 列：8＋★＋6＝15 → ★＝1。', [[1, 2, 1]], '★＝1']] });
  M.L08 = { idea: '「◯◯の 人は △△」を つなげて、残った 組を 決める。',
    steps: ['犬の 人は コーヒー。ジュースの 人は うさぎ。', 'お茶の 人は、犬（コーヒー）でも うさぎ（ジュース）でも ない → 猫。', 'お茶が 好きなのは ケン。だから 猫は ケン。'],
    table: [['人', 'ペット', '飲みもの'], ['アオイ', '犬', 'コーヒー'], ['ケン', '猫', 'お茶'], ['ミナ', 'うさぎ', 'ジュース']], tableAt: [[1, 3], [2], [2]] };
  M.L05 = { idea: '3人の 言う「うそつきの 人数」は 全部 ちがう。だから 正直者は 多くても 1人。',
    steps: ['C が 正直者なら「3人とも うそつき」が 本当に なり、C 自身も うそつき … むじゅん。C は うそつき。', '3人の 言う 人数は 1人・2人・3人 で 全部 ちがう。2人 以上が 本当の ことは ない → 正直者は 0人か 1人。', '0人（全員 うそつき）だと C の 言葉が 本当に なって むじゅん。だから 正直者は 1人、うそつきは 2人。', '「うそつきは 2人」と 言った B が 正直者。'] };
  M.L10 = { idea: '「わたしは 正直者では ない」は、正直者も うそつきも 言えない ことば。',
    steps: ['正直者が 言えば うそに なる。うそつきが 言えば 本当に なる。だから C は 気まぐれ。', 'A が うそつきなら「気まぐれでは ない」が 本当に なって むじゅん。A は 正直者。', '残った B が うそつき（B の「A は うそつき」も ちゃんと うそ）。'] };
  M.L25 = { idea: '「A は 1位では ない」と 仮に 決めて、むじゅんが 出るか 調べる。',
    steps: ['A が 1位で ないなら、A の 話は「B は 2位」が 本当。', 'すると B は 2位で「わたしは 1位」は うそ、「C は 2位」も うそ。B の 話が 両方 うそで むじゅん。', 'だから A は 1位。A の「B は 2位」は うそ → B は 3位、C は 2位。', 'たしかめ：B は「C は 2位」だけ 本当、C は「3位では ない」だけ 本当。A・C・B。'] };
  M.L07 = { idea: '「きのう うそを ついた」と 言えるのは、うその 日と 本当の 日の 変わり目だけ。',
    steps: ['うその 日に 言う → 本当は「きのうは 本当」＝きのうは 本当の 日。うそが 始まった 日。', '本当の 日に 言う → きのうは うその 日。本当に もどった 日。', 'X：月曜（うそが 始まる）と 水曜（本当に もどる）。Y：水曜（うそが 始まる）と 土曜（本当に もどる）。', '両方に 合うのは 水曜。'],
    table: [['', '月', '火', '水', '木', '金', '土', '日'], ['X', 'うそ', 'うそ', '本当', '本当', '本当', '本当', '本当'], ['Y', '本当', '本当', 'うそ', 'うそ', 'うそ', '本当', '本当']], tableAt: [[], [], [1, 2], [1, 2]] };
  M.L11 = { idea: 'きまりを やぶるのは「偶数 なのに うらが 赤」だけ。それが かくれて いるかも しれない カードを めくる。',
    steps: ['「4」：偶数。うらが 赤なら 違反。めくる。', '「7」：奇数。うらが 何色でも きまりとは 関係ない。', '「青」：うらが 偶数でも 奇数でも 違反には ならない。', '「赤」：うらが 偶数なら 違反。めくる。めくるのは「4」と「赤」。'],
    table: [['見えて いる 面', 'めくる？'], ['4', '○'], ['7', '×'], ['青', '×'], ['赤', '○']], tableAt: [[1], [2], [3], [4]] };
  M.L27 = { idea: '正直者の 右は うそつき、うそつきの 右は 正直者。',
    steps: ['正直者が「右は うそつき」と 言えば 本当 → 右は うそつき。', 'うそつきが 言えば うそ → 右は 正直者。', 'だから 正直者・うそつきが 交互に すわる。6人なら うそつきは 3人。'], note: '5人の テーブルでは 交互に すわれないので、この 場面は 起こりません。' };
  M.L30 = { idea: '相手が k こ 取ったら 自分は 5−k こ。2人で いつも 5こ へる。',
    steps: ['1〜4こ 取れる ので、相手が 何こ 取っても 合わせて 5こに できる。', '相手の 番に 5の 倍数（20・15・10・5）を 残せば、最後の 5こも 自分が 取り切れる。', '23 から 3こ 取って 20 に する。答えは 3こ。'] };
  M.L120 = { idea: '「1つも 合わない」で 数字を 消し、「場所」で 位置を 決める。',
    steps: ['「387」は 1つも 合わない。3・8・7 は 使わない。', '「869」は 8 が ない ので、6 と 9 が 入って いる（1つは 場所も 合い、1つは 場所ちがい）。', '6 が 十の位（96□）だと、「526」で 場所も 合う 数字が なくなる。だから 9 が 一の位で 場所も 合い、6 は 百の位（6□9）。', '「526」の 6 は 場所ちがい、場所も 合うのは 十の位の 2。番号は 629。'] };
  M.L152 = { idea: '「1つも 合わない」で 数字を 消し、「場所ちがい」で 位置を しぼる。',
    steps: ['「428」は 1つも 合わない。4・2・8 は 使わない。', '「794」は 4 が ない ので 7 と 9 が 入って いて、7 は 百の位 以外、9 は 十の位 以外。', '「718」で 場所まで 合うのは 7 では ない（百の位 以外）。1 が 十の位。', '7 は 一の位、9 は 百の位。917。'] };
  M.L73 = { idea: '「場所まで 2つ 合う」予想から 候補を 書き出し、ほかの 予想で しぼる。',
    steps: ['「813」は 場所まで 合うのが 2つ：81□・8□3・□13 の どれか。', '「597」の 1つが 同じ 場所に 入る：817・893・513。', '「180」は 数字が 2つ 合って 場所は ちがう。893・513 は 合う 数字が 1つ だけ。817 なら 1 と 8 が 場所ちがいで 2つ。', '番号は 817。'] };
  M.L121 = { idea: 'C の「A は 正直者」から、A と C は 同じ なかま。',
    steps: ['C が 正直者なら A も 正直者。C が うそつきなら A も うそつき。A と C は 同じ なかま。', 'B が 正直者なら、B も A と 同じ なかま → 3人とも 正直者。でも A の「ちょうど 2人」が うそに なって むじゅん。', 'だから B は うそつき。B の 言葉は うそ → A は B と ちがう なかま＝正直者。', 'C も 正直者。正直者は A と C（ちょうど 2人で、A の 言葉とも 合う）。'] };
  M.L122 = { idea: 'うそつきは 1人だけ。2人の 言葉が ぶつかる ところを さがす。',
    steps: ['C「A だ」が 本当なら、B「E か B」も E「C か E」も うそ。うそが 2人で だめ。', 'だから うそを ついて いるのは C。ほかの 4人は 本当。', 'B「E か B」と E「C か E」の 両方に 合うのは E。', 'A「C では ない」・D「D では ない」とも 合う。犯人は E。'] };
  M.L124 = { idea: '1つの 予想を「当たり」と 決めて 追いかけ、むじゅんしたら 反対が 当たり。',
    steps: ['1人目の「アキ 1位」が 当たりと する。3人目の「アキ 3位」は はずれ → 「ウタ 2位」が 当たり。', 'すると 2人目は「ウタ 3位」も「エマ 2位」も はずれ。むじゅん。', 'だから 1人目は「ウタ 4位」が 当たり。3人目は「アキ 3位」、2人目は「エマ 2位」が 当たり。', '残った イオが 1位。イオ・エマ・アキ・ウタ。'] };
  M.L74 = { idea: '1つの 予想を「当たり」と 決めて 追いかけ、むじゅんしたら 反対が 当たり。',
    steps: ['1人目の「エマ 1位」が 当たりと する。2人目の「アキ 1位」は はずれ → 「イオ 2位」が 当たり。', '3人目は「イオ 3位」が はずれ → 「ウタ 2位」が 当たりの はず。でも 2位は イオ。むじゅん。', 'だから 1人目は「ウタ 4位」が 当たり。3人目は「ウタ 2位」が はずれ → 「イオ 3位」。2人目は「イオ 2位」が はずれ → 「アキ 1位」。', '残った エマが 2位。アキ・エマ・イオ・ウタ。'] };
  M.L125 = { idea: 'ミオと ソラは どちらも レンから「1人 はさんだ」場所。レンの 前と 後ろに 1人ずつ。',
    steps: ['ミオ・ソラは レンから 2つ はなれた 前と 後ろ。だから レンは 3番目、ミオ・ソラは 1番目と 5番目。', 'ナツは ソラより 前 なので、ソラは 5番目、ミオは 1番目。', '残りの 2・4番目に カイと ナツ。カイは ソラ（5番目）の すぐ前に なれないので 2番目、ナツが 4番目。', 'ミオ・カイ・レン・ナツ・ソラ。'],
    table: [['番目', '1', '2', '3', '4', '5'], ['人', 'ミオ', 'カイ', 'レン', 'ナツ', 'ソラ']], tableAt: [[1], [1], [1], [1]] };
  M.L160 = { idea: '「間に ちょうど 2人」は (1, 4) か (2, 5)。2通り ためす。',
    steps: ['カイ・ナツが (1, 4) 番だと、ミオ・レン（つづく 2人）は 2・3番で、レンが 3番目に なって だめ。', 'だから カイ・ナツは (2, 5) 番。', '残りの 1・3・4番。つづく 3・4番が ミオ・レン、1番が ソラ。', 'カイは ソラ（1番）の となり（2番）に なれないので 5番、ナツが 2番。ソラ・ナツ・ミオ・レン・カイ。'],
    table: [['番目', '1', '2', '3', '4', '5'], ['人', 'ソラ', 'ナツ', 'ミオ', 'レン', 'カイ']], tableAt: [[], [], [1], [1]] };
  M.L26 = { idea: 'サキは ハルの すぐ下。リクは ハルより 2階 以上 下。ハルの 階を 決めて ためす。',
    steps: ['サキは ハルの すぐ下、リクは ハルより 下 なので、リクは ハルより 2階 以上 下。ハルは 3階か 4階。', 'ハル 4階なら サキ 3階。リクと ユイは 1・2階。ユイは 1階では ないので 2階 … ユイと リクが となりあって だめ。', 'ハル 3階なら サキ 2階、リク 1階、ユイ 4階。全部 合う。', '1階から：リク・サキ・ハル・ユイ。'] };
  M.L66 = { idea: '「理科 → 算数」「国語 → 音楽」の 2つの かたまりと 社会。かたまりの 順は「算数が 音楽より 前」で 決まる。',
    steps: ['理科の 次の日が 算数、国語の 次の日が 音楽。2日ずつの かたまりが 2つ。', '算数は 音楽より 前 なので「理科・算数」が 先、「国語・音楽」が 後。', '社会が 月曜だと 国語は 木曜、水曜だと 国語は 木曜。どちらも だめ。社会は 金曜。', '理科・算数・国語・音楽・社会。'] };
  M.L51 = { idea: '「緑の 右に 鳥」なので 緑は 右はし では ない。はしっこ なら 左はし。',
    steps: ['緑は はしっこで、右どなりに 鳥の 家が ある → 緑は 左はし（1番目）。', '青は 緑の となり → 2番目。鳥も 2番目。', '赤は 右どなりに 犬の 家 → 赤 3番目・犬 4番目（黄）。', '魚は 鳥より 右で、犬では ない 3番目。残った 猫は 1番目の 緑の 家。'],
    table: [['番目', '1', '2', '3', '4'], ['色', '緑', '青', '赤', '黄'], ['ペット', '猫', '鳥', '魚', '犬']], tableAt: [[1], [1, 2], [1, 2], [1, 2]] };
  M.L67 = { idea: 'ナオは まん中 では なく、すぐ左に サキが いる → ナオは 右はし、サキは まん中。',
    steps: ['サキの すぐ右が ナオ。ナオは まん中 では ないので、ナオは 右、サキは まん中。', 'ハルは サキと ちがう 列。リクの 真後ろが ハル なので、リクは 前、ハルは 後ろ。サキ・ナオと 同じ 前の 列の 左が リク。', '後ろの 列：左に ハル。残る まん中と 右に「ユイ → トモ」。', '後ろの まん中は ユイ。'],
    table: [['', '左', 'まん中', '右'], ['後ろ', 'ハル', 'ユイ', 'トモ'], ['前', 'リク', 'サキ', 'ナオ']], tableAt: [[2], [1, 2], [1], [1]] };
  M.L85 = { idea: '「医者は ユイより 年上・ハルより 年下」から、医者は ユイでも ハルでも ない。',
    steps: ['医者は ユイより 年上なので ユイ では ない。ハルより 年下なので ハル では ない。医者は リク。', '年は ハル ＞ リク ＞ ユイ。', '先生は リクより 年上 → ハル。残った ユイが 画家。'] };
  M.L09 = { idea: 'ハルが まん中に 決まって いるので、残りの 4席を「左 2つ・右 2つ」で 考える。',
    steps: ['ハルは 3番目。リクは ハルの となり（2・4番目）では ないので、はし（1か 5番目）。', 'サキ → ユイ は つづいた 2席：1・2番目か 4・5番目。', 'トモは ハルより 左（1・2番目）。だから サキ・ユイは 4・5番目。', 'リクは 1番目、トモは 2番目。リク・トモ・ハル・サキ・ユイ。'],
    table: [['番目', '1', '2', '3', '4', '5'], ['人', 'リク', 'トモ', 'ハル', 'サキ', 'ユイ']], tableAt: [[], [], [1], [1]] };
  M.L13 = { idea: '「◯ は △ より 高い」を 1本の ならびに つなげる。',
    steps: ['C ＞ A、A ＞ B、B ＞ D なので C ＞ A ＞ B ＞ D。', 'E は C より 低く A より 高い → C と A の 間。', '高い 順に C・E・A・B・D。まん中（3番目）は A。'] };
  M.L14 = { idea: '全勝の A と、1勝の D から 決める。',
    steps: ['A は 全勝 → B・C・D は A に 負けた。', 'C は D に 勝った。D は A にも C にも 負けたので、D の 1勝は B から。', 'B は A と D に 負けた。B の 1勝は C から。'] };
  M.L47 = { idea: '3つを 早い 順に ならべて、時計どうしの「ずれの 差」を くらべる。',
    steps: ['3時00分・3時25分・3時35分。間は 25分と 10分。', '「25分 おくれ」「正しい」「10分 進み」も、正しい 時刻から 25分 前・ちょうど・10分 後。間は 25分と 10分。', 'ぴったり 合うので、まん中の 3時25分が 正しい。'] };
  M.L50 = { idea: '両方 本当に なれない 2人（素数 と 4の倍数）の どちらかが うそ。',
    steps: ['素数で 4の倍数の 数は ない。だから イか エの どちらかが うそ。ア・ウは 本当。', 'ウ（数字の 和 9）が 本当 → 9の 倍数 → 素数では ない。うそは イ。', '4の倍数で 9の倍数（36 の 倍数）の 2けた：36・72。', '十の位が 大きいのは 72。'] };
  M.L130 = { idea: 'A＝1、B＝2 … と アルファベットの 順番を 数に して 足す。',
    steps: ['ACE＝1＋3＋5＝9。BEE＝2＋5＋5＝12。CAT＝3＋1＋20＝24。どれも 合う。', 'D＝4、O＝15、G＝7。', 'DOG＝4＋15＋7＝26。'] };
  M.L133 = { idea: '月曜日は 7日 おき。4回か 5回 ある。合計 80 を 回数で わる。',
    steps: ['月曜日が 5回 なら、まん中の 日は 80÷5＝16日。2・9・16・23・30日。', '4回 なら 平均 20日。7日 おきの 4つの 日づけでは まん中の 2つが 16.5日と 23.5日に なり、だめ。', '5回で、最後の 月曜日は 30日。'] };
  M.L139 = { idea: 'まん中の ブロックほど 上に 何回も 足される。★ を 文字の まま 上まで 足す。',
    steps: ['2だん目は 7・4＋★・★＋7（下の 段から）。', '3だん目は 7＋(4＋★)＝11＋★ と (4＋★)＋(★＋7)＝11＋★×2。', 'いちばん上は 22＋★×3＝40。', '★×3＝18 なので ★＝6。'] };
  M.L153 = { idea: 'A「D じゃない」と D「A は 本当」は、そろって 本当か そろって うそ。',
    steps: ['A と D は いっしょに 本当か、いっしょに うそ。うそは ちょうど 2人。', 'A と D が うそなら、たおしたのは D。B と C は 本当 → B「A だ」と ぶつかる。だめ。', 'だから うそは B と C。C の「わたしじゃない」が うそ → たおしたのは C。'] };
  M.L154 = { idea: '「雨 → ぬれる → すべりやすい」の 矢印を 逆に たどる。',
    steps: ['雨 → ぬれる → すべりやすい と つながる。', '今日は すべりやすく ない。もし ぬれて いたら すべりやすい はず。だから ぬれて いない。', 'もし 雨なら ぬれて いる はず。だから 雨も ふって いない。', '逆に「すべりやすい 日は 雨」とは 言えない（こおって すべる 日も ある）。'] };
  M.L168 = { idea: 'C の「B は 正直者」から、B と C は 同じ なかま。',
    steps: ['C が 本当なら B は 正直者。C が うそなら B は うそつき。B と C は 同じ なかま。', 'だから B の「わたしと C は 同じ なかま」は 本当。B は 正直者、C も 正直者。', 'A の「C は うそつき」は うそ。正直者は B と C。'] };
  M.L169 = { idea: 'A と D は いっしょに 本当か いっしょに うそ。うそは 1人だけ なので 2人とも 本当。',
    steps: ['A が うそなら D も うそで 2人。だから A と D は 本当 → なくしたのは D か B。', 'D なら：C「D か A」も 本当、全員 本当で うそが 0人。だめ。', 'B なら：C「D か A」だけが うそ。ちょうど 1人。なくしたのは B。'] };
  M.L170 = { idea: '18＋15 と 足すと、両方 かって いる 人を 2回 数えて いる。',
    steps: ['どちらかを かって いる 人は 30−5＝25人。', '犬 18人＋猫 15人＝33人。25人より 8人 多い。', 'この 8人が 2回 数えられた「両方 かって いる」人。'],
    viz: { type: 'bars', max: 33, frames: [
      { label: '犬 18人＋猫 15人＝33人', rows: [['犬', [['18', 18, 0]]], ['猫', [['15', 15, 0]]]] },
      { label: '重ねると 25人', rows: [['犬', [['10', 10, 0], ['8', 8, 1]]], ['猫', [['', 10, 0], ['8', 8, 1], ['7', 7, 0]]]] },
      { label: '重なり（両方）＝8人', rows: [['犬', [['10', 10, 0], ['両方 8', 8, 1]]], ['猫', [['', 10, 0], ['両方 8', 8, 1], ['7', 7, 0]]]] }] } };
  M.L183 = { idea: 'いちばん 小さく なる えらび方から 出発して、少しだけ ふやす。',
    steps: ['いちばん 小さい 合計は 1＋2＋3＝6。', '7 に するには どれか 1つを 1 ふやす。1→2・2→3 は 同じ 数字が できて だめ。3→4 だけ。', '1・2・4 で、いちばん 大きいのは 4。'] };
  M.L184 = { idea: 'いちばん 大きく なる えらび方から 出発して、少しだけ へらす。',
    steps: ['いちばん 大きい 合計は 9＋8＋7＋6＝30。', '29 に するには どれか 1つを 1 へらす。9→8・8→7・7→6 は 同じ 数字が できて だめ。6→5 だけ。', '5・7・8・9 で、いちばん 小さいのは 5。'] };
})(typeof window !== 'undefined' ? window : globalThis);

/* ====================== かいせつ（ふつう）：ひらめき ====================== */
(function (g) {
  'use strict';
  var HI = g.HIRAMEKI, M = HI.more, P = {};
  (HI.puzzles || []).forEach(function (p) { P[p.id] = p; });
  function ans(id) { var p = P[id]; return p.type === 'choice' ? p.choices[p.answer] : p.answer; }
  function need(id, v) { if (String(ans(id)) !== String(v)) throw new Error(id + '：' + ans(id) + ' ≠ ' + v); }
  function E(id, idea, steps, extra) { M[id] = { idea: idea, steps: steps }; if (extra) Object.keys(extra).forEach(function (k) { M[id][k] = extra[k]; }); }
  need('T04', 7);
  E('T04', '「かならず」は いちばん 運が 悪い 場合で 考える。', ['運が 悪いと、いちばん 多い 赤が 続けて 出る。', '赤 6枚を 全部 引いても、まだ 色は 1つだけ。', '7枚目は かならず 赤 いがい。だから 7枚。'],
    { viz: { type: 'bars', max: 7, frames: [{ label: '赤ばかり 6枚', rows: [['引いた くつ下', [['赤×6', 6, 0]]]] }, { label: '7枚目は かならず 青か 黒', rows: [['引いた くつ下', [['赤×6', 6, 0], ['7', 1, 1]]]] }], at: [0, 0, 1] }, note: '「同じ 色 2枚」なら 4枚で 足りるのに、「ちがう 色」だと ずっと 多く なります。' });
  E('T08', '時（00〜23）と 分（00〜59）の 両方に 同じ 数字が 4つ ならぶ 時刻を 書き出す。', ['ゾロ目に なりそうなのは 00:00・11:11・22:22・33:33 …', '時は 23 まで なので 33:33 から あとは ない。', '0 の ゾロ目（00:00）も 数えて 3回。']);
  need('T03', 18);
  E('T03', '終わりから さかのぼる。1日 もどると 3分の1。', ['20日目：池 全体。', '19日目：その 3分の1。', '18日目：さらに 3分の1 で 9分の1。答えは 18日目。'],
    { viz: { type: 'bars', max: 9, frames: [{ label: '20日目：全体', rows: [['水草', [['全体', 9, 1]]]] }, { label: '19日目：3分の1', rows: [['水草', [['3分の1', 3, 1], ['', 6, 0]]]] }, { label: '18日目：9分の1', rows: [['水草', [['', 1, 1], ['', 8, 0]]]] }] } });
  (function () { var c = 0, t = []; for (var k = 1; k <= 3; k++) { var n = (4 - k + 1) * (3 - k + 1); c += n; t.push([k + '×' + k, (4 - k + 1) + '×' + (3 - k + 1) + '＝' + n + 'こ']); } need('T45', c);
    E('T45', '大きさごとに 数える。k×k の 正方形は「よこに 何か所・たてに 何か所」置けるかの かけ算。', ['1×1：よこ 4・たて 3 で 12こ。', '2×2：よこに 3か所・たてに 2か所 で 6こ。', '3×3：よこに 2か所・たてに 1か所 で 2こ。', '合計 12＋6＋2＝20こ（4×4 は 入らない）。'], { table: [['大きさ', '数']].concat(t), tableAt: [[1], [2], [3], [1, 2, 3]] }); })();
  E('T28', '1人が「母」で あり「娘」でも ある。役わりを 重ねて 数える。', ['祖母・その 娘・その 娘（孫むすめ）の 3人 家族を 考える。', '祖母は「祖母」で「母」。まん中の 人は「母」で「娘」。いちばん 下は「娘」で「孫むすめ」。', '数えると 祖母 1・母 2・娘 2・孫むすめ 1。3人で 足りるので いすは 3つ。']);
  E('T14', '上からの 切り方だけで なく、横（水平）に 切る ことも 考える。', ['上から 十字に 2回 切ると 4切れ。', '3回目を 横から 水平に 切ると、4切れが それぞれ 上下に 分かれて 8切れ。', '3回とも 上から 切ると 7切れが 限界。答えは 8切れ。']);
  (function () { var d = [31, 28, 31, 30, 31, 30]; var s = d.reduce(function (a, b) { return a + b; }, 0); if (s !== 181) throw new Error('T54');
    E('T54', '365日の まん中は 183日目（前に 182日・後ろに 182日）。', ['365＝182＋1＋182。まん中は 183日目。', '1〜6月の 日数：31＋28＋31＋30＋31＋30＝181日。', '183日目は 7月の 2日目。7月2日。'], { note: '「6月の 終わり」では ないのが 意外な ところです。' }); })();
  E('T62', '「お金の 動き」を 正しく 分ける。足しては いけない ものを 足して いる。', ['3人が 実際に はらったのは 3000−300＝2700円。', 'その 2700円の 行き先は：店に 2500円・店員の ポケットに 200円。ぴったり 合う。', '「2700＋200」は、2700円の 中に もう ある 200円を 2回 数えて いる。正しくは 2700＋300（返金）＝3000円。消えた お金は 0円。'],
    { table: [['お金', '円'], ['店', '2500'], ['店員', '200'], ['3人に 返金', '300'], ['合計', '3000']], tableAt: [[], [1, 2], [1, 2, 3, 4]] });
  E('T63', '28日なら どの 曜日も ちょうど 4回。5回 ある 曜日が あるのは 29日の 2月。', ['2月が 28日だと 4週間 ちょうどで、どの 曜日も 4回。', '日曜が 5回 あるなら うるう年（29日）で、1日と 29日が 日曜。', '2月29日が 日曜 → 3月1日は 月曜。']);
  E('T64', '最後に どちらの カップも もとの 量。入った ぶんだけ 出て いった。', ['①② の あと、どちらの カップも もとの 量に もどって いる。', 'コーヒーの カップに 入った ミルクの ぶんだけ、コーヒーが 出て いった はず。', 'その 出て いった コーヒーは ミルクの カップに ある。だから ちょうど 同じ 量。'], { note: 'まぜ方が 足りなくても 同じです。' });
  E('T65', 'うく ものは「自分の 重さ」ぶん、しずむ ものは「自分の 体積」ぶん だけ 水を おしのける。', ['ボートに のって いる 間、石は 自分の 重さぶんの 水を おしのけて いる（石は 水より 重いので、体積の 2〜3倍の 水）。', '池に しずむと、石は 自分の 体積ぶん しか おしのけない。', 'おしのける 水が へるので、水面は 少し 下がる。']);
  need('T155', 10);
  E('T155', '月ごとの 日数を 足して、何月の 終わりが 何日目か を 出す。', ['1月 31日・2月 28日・3月 31日。3月31日は 90日目。', '100日目は その 10日後。', '4月10日。'], { table: [['月の 終わり', '何日目'], ['1月31日', '31'], ['2月28日', '59'], ['3月31日', '90'], ['4月10日', '100']], tableAt: [[1, 2, 3], [4], [4]] });
  need('T156', 6);
  E('T156', '4回の うち「どの 2回を 右足に 使うか」を 決めれば、順番は 自動で 決まる。', ['右足の 2回は、先が くつ下・後が くつ。左足も 同じ。', 'だから 4回の うち 右足に 使う 2回を えらべば 順番が 決まる。', '4つから 2つ えらぶ 方法は 6通り（1・2、1・3、1・4、2・3、2・4、3・4回目）。'], { note: '24通りの うち、右足の 順が 正しいのが 半分、さらに 左足も 正しいのが 半分 → 24÷4＝6通り、とも 考えられます。' });
  E('T157', 'かどを 切ると「新しい 面が ふえる」。もとの 面は 小さく なる だけで 消えない。', ['もとの 面 6つは、かどが 欠けて 八角形に なるが、そのまま 残る。', 'かど 1つを 切ると、切り口の 三角形の 面が 1つ ふえる。8つで 8面。', '6＋8＝14面。']);
  E('T174', 'コップを 動かさなくても、中身を「注いで もどす」ことは できる。', ['ほしいのは「入・空・入・空 …」の ならび。左の 5こ（入）の うち 2番目と 4番目が「空」に、右の 5こ（空）の うち 7番目と 9番目が「入」に なれば よい。', '2番目の コップを 持ち上げ、中身を 7番目に 注いで もどす。', '4番目を 持ち上げ、9番目に 注いで もどす。持ち上げるのは 2こ。']);
  need('T175', 50);
  E('T175', '4つの かどの 三角形を 内がわへ 折ると、中の 正方形に ぴったり 重なる。', ['辺の まん中を 結ぶと、4つの かどに 直角二等辺三角形が できる。', 'その 三角形を 内がわへ 折ると、中の 正方形を ちょうど おおう。', 'つまり 中の 正方形＝かどの 三角形 4つ。全体 100cm² の 半分で 50cm²。'],
    { viz: { type: 'grid', frames: [{ label: '全体 100cm²（100ます）', n: 100, key: 0 }, { label: '中の 正方形は ちょうど 半分＝50ます', n: 100, key: 50 }], at: [0, 0, 1] } });
  E('T185', '「あげた パンの 量」を 出す。持って いた 数では ない。', ['8この パンを 3人で 同じ 量ずつ。1人 3分の8こ（2と 3分の2こ）。', 'A が あげたのは 5−3分の8＝3分の7こ。B が あげたのは 3−3分の8＝3分の1こ。', '7 対 1。金貨 8まいを A に 7まい、B に 1まい。'], { table: [['', '持って いた', '食べた', 'あげた'], ['A', '5こ（3分の15）', '3分の8', '3分の7'], ['B', '3こ（3分の9）', '3分の8', '3分の1']], tableAt: [[], [1, 2], [1, 2]] });
  (function () { var drunk = 10, empty = 10, rows = []; while (empty >= 3) { var nw = Math.floor(empty / 3); rows.push([empty + '本', nw + '本 もらう', (empty % 3) + '本']); drunk += nw; empty = nw + empty % 3; } need('T186', drunk);
    E('T186', '「飲む → 空きびんを 交換 → 飲む」を、空きびんが 3本 未満に なるまで くり返す。', ['10本 飲む。空きびん 10本 → 3本 もらう（1本 あまる）。', '3本 飲んで、空きびんは 3＋1＝4本 → 1本 もらう（1本 あまる）。', '1本 飲んで、空きびんは 2本。もう 交換できない。', '10＋3＋1＝' + drunk + '本。'], { table: [['空きびん', '交換', 'あまり']].concat(rows), tableAt: [[], [1], [2], []] }); })();
  need('T187', 160);
  E('T187', 'ひもが 通る 面を 数える。高さは 何回 通るか？', ['たて向きの 1周：上 30・前 10・下 30・後 10＝80cm。', 'よこ向きの 1周：上 20・横 10・下 20・横 10＝60cm。', '結び目 20cm を 足して 80＋60＋20＝160cm。']);
  E('T188', 'ふれあう 3まいの 中心を 結ぶと 正三角形。', ['まん中の コインと、となりあう 2まいは 3まいとも ふれあう。中心を 結ぶと、どの 辺も コイン 1まいぶんの 正三角形。', '正三角形の かどは 60°。', 'まん中の まわり 360° に 60° が 6つ。いつも 6まい。']);
  E('T197', '家を 左下に おいて、北を 上に 図を かく。', ['学校は 家の 真北 → 左上。', '駅は 学校の 真東 → 右上。公園は 駅の 真南で 家の 真東 → 右下。', '公園（右下）から 学校（左上）は 北西。']);
  E('T199', 'きょうだいは 親が 同じ。', ['母の 弟は おじ。母と おじは きょうだい。', 'だから おじの 父＝母の 父。', '母の 父は わたしの 祖父。']);
  E('T211', 'きょうだいは 親が 同じ。', ['父の 弟（おじ）と 父は 兄弟 なので、母親は 同じ。', '「わたしの 父の 母」＝「おじの 母」。', 'おじの むすこ（いとこ）から 見ても、その 人は 祖母。']);
  need('T209', 5);
  E('T209', '北へ 3m・東へ 4m・もどる 道で 直角三角形。', ['北へ 3m、右を 向いて 東へ 4m。曲がった ところが 直角。', '3・4・5 の 直角三角形（3×3＋4×4＝25＝5×5）。', 'まっすぐ もどると 5m。']);
  E('T210', '4セットで 正方形を 1周して、もとの 場所・もとの 向きに もどる。', ['右へ 90° 回って 1m を 4回 くり返すと、1m の 正方形を 1周。', '10セット＝2周（8セット）＋あと 2セット。', '2セットで 東へ 1m・南へ 1m。スタートから ななめ 1ます ぶん＝約 1.4m。']);
  need('T98', 18);
  E('T98', 'どの サイコロも「上の 面＋下の 面＝7」。', ['3こ それぞれの 上と 下を 足すと 7×3＝21。', '見えて いる 上の 面は いちばん上の「3」だけ。かくれた 5面は 21−3。', '18。とちゅうの サイコロの 向きは 関係ない。']);
  need('T70', 24);
  E('T70', '1枚の 紙の 同じ 面に ならぶ 2ページの 合計は、いつも「最後の ページ＋1」。', ['いちばん 外の 紙は「1 と 最後」、次は「2 と 最後−1」…', 'どの 紙でも、ならぶ 2ページの 合計は 同じ。', '6＋19＝25 なので、最後の ページは 24。全部で 24ページ。']);
  need('T81', 40);
  E('T81', '「かならず」は いちばん 運が 悪い 場合で 考える。', ['運が 悪いと、3つの マークの 39枚が 先に 全部 出る。', '39枚 取っても 4つ目の マークは まだ ない。', '40枚目は かならず 4つ目の マーク。40枚。']);
  E('T74', '止まった 時計は 1日に 2回 正しい。おくれる 時計は 12時間 ずれる まで 正しく ならない。', ['A：止まって いるので、1日に 2回（12時間ごとに）その 時刻が 来る。1年で 約 730回。', 'B：おくれが 12時間（720分）たまると 正しく なる。1日 1分なので 720日に 1回。', '1年の 間では A が 多い。'], { note: 'もちろん、役に 立つのは B です。' });
  need('T73', 360);
  E('T73', 'アナログ時計は 12時間 ずれると、また 同じ 場所を 指す。', ['12時間＝720分。', '1日に 2分ずつ 進むので 720÷2＝360日。', '360日後に また 正しい 時刻を 指す。']);
  need('T100', 11);
  E('T100', '色だけで なく「右手用・左手用」も そろえる 必要が ある。いちばん 運が 悪い 場合で 考える。', ['運が 悪いと、左手用 ばかり 10枚（黒 5・白 5）を 引く。1組も できない。', '11枚目は かならず 右手用。黒でも 白でも、同じ 色の 左手用が もう ある。', '答えは 11枚。'], { note: '色だけ 考えて「3枚」と すると、左右で 失敗します。' });
  need('T104', 60);
  E('T104', '「先頭が 入って から、いちばん 後ろが 出る」まで に 先頭が 進む きょり を 考える。', ['いちばん 後ろが 出る とき、先頭は トンネルの 出口から さらに 200m 先。', '先頭が 進む きょりは 1000＋200＝1200m。', '1200÷20＝60秒。'], { note: '「1000÷20＝50秒」は 列車の 長さを 忘れて います。' });
  need('T109', 9);
  E('T109', '折った 回数で、重なる 本数が 2倍ずつ ふえる。', ['1回 折ると 2本、2回で 4本、3回で 8本 重なる。', 'まん中を 切ると、もとの ロープの 8か所が 切れる。', '8か所で 切ると 8＋1＝9本。']);
  need('T107', 4);
  E('T107', 'はしの 輪を 開くより、1本を まるごと 開いて「つなぐ 部品」に する。', ['6本を 1本に つなぐには、つなぎ目が 5か所 いる。', '1本（輪 4つ）を 全部 開くと、残りは 5本 → つなぎ目は 4か所。', '開いた 4つの 輪で ちょうど 4か所を つなげる。4こ。']);
  E('T111', 'だれが 得を したかを 考える。損と 得は つりあう。', ['となりの 店は 千円札 10枚を わたし、あとで 1万円を 返して もらった。差し引き 0。', '得を したのは 客だけ：品物 2000円＋おつり 8000円＝1万円。', '店主の 損は それと 同じ 1万円。']);
  E('T112', '「5本を よく まぜて 順に 配る」のと 同じ。', ['くじを 引く 順番は、5本を まぜて 1人ずつ 配るのと 変わらない。', '当たりが 何番目に 来るかは、どこも 5分の1。', '先に 引いても 後に 引いても 同じ。']);
  E('T116', '2分の1＋4分の1＋6分の1 を 計算すると、全部 には ならない。', ['12頭で：2分の1＝6頭、4分の1＝3頭、6分の1＝2頭。', '6＋3＋2＝11頭。1頭 あまって 旅人に 返せる。', '2分の1＋4分の1＋6分の1＝12分の11。もともと 全部を 分ける ゆいごんでは なかった。']);
  need('T117', 11);
  E('T117', '新しい 切り口が、前の 切り口 全部と（ちがう 点で）交わると、いちばん 多く ふえる。', ['1回目：2切れ。', '2回目：1本と 交わって 2切れ ふえ 4切れ。3回目：2本と 交わって 3切れ ふえ 7切れ。', '4回目：3本と 交わって 4切れ ふえ 11切れ。'], { note: 'まん中の 1点で 全部 交わらせると 8切れ どまりです。' });
  need('T123', 6);
  E('T123', '焼く 面は 全部で 6つ。1回（2分）に 2つずつ 焼ける。', ['① A の 表と B の 表（2分）。', '② A の うらと C の 表（B は いったん おろす）（2分）。', '③ B の うらと C の うら（2分）。合計 6分。', '6面 ÷ 2面 ＝ 3回、2分×3＝6分 より 短くは できない。'], { table: [['', 'フライパン'], ['0〜2分', 'A表・B表'], ['2〜4分', 'A裏・C表'], ['4〜6分', 'B裏・C裏']], tableAt: [[1], [2], [3], [1, 2, 3]] });
  E('T125', '船は 水に うく。水面と いっしょに はしごも 上がる。', ['水面が 上がると、船も うき上がる。', 'はしごは 船に ついて いるので、いっしょに 上がる。', '見えて いる 段は 8段の まま。']);
  need('T126', 11);
  E('T126', '山 A の 赤と、山 B の 黒は いつも 同じ 数。', ['山 A は 26まい。赤 11まい なので 黒 15まい。', '黒は 全部で 26まい。山 B の 黒は 26−15＝11まい。', '答えは 11まい。']);
  need('T127', 6);
  E('T127', 'ペアに ならずに 残る くつ下は、色ごとに 多くて 1まい。', ['5まいだと「赤 3・青 1・白 1」で 1足ぶん しか できない ことが ある。', '6まいなら、ペアに ならずに 残るのは 多くて 3まい（各色 1まい）。', '残りの 3まい 以上が ペアに なる。ペアは 2まいずつ なので、4まい＝2足ぶん できる。6まい。']);
  E('T128', '兄弟姉妹が いないので「わたしの 母の むすめ」は 自分だけ。', ['「わたしの 母の むすめ」＝ 自分（兄弟姉妹が いない）。', 'だから「写真の 人の お母さん」は 自分。', '写真の 人は 自分の 子ども。']);
  E('T130', 'ハルが 100m 走る 間に リクは 90m 走る。', ['2回目、ハルは スタートの 10m 後ろ。ハルが 100m 走ると、ちょうど 90m 地点。', 'その とき リクも 90m 地点。ならぶ。', '残り 10m は 速い ハルが 先に 着く。ハルの 勝ち。']);
  E('T142', '直径が 2倍だと 広さは 2×2＝4倍。', ['直径 20cm は 直径 10cm の 2倍。たても よこも 2倍 なので、広さは 4倍。', '大きい 1まい＝小さい ピザ 4まいぶん。', '小さい 3まい より 多い。大きい 1まい。'], { viz: { type: 'grid', frames: [{ label: '大きい 1まい（100ます）', n: 100, key: 0 }, { label: '小さい 1まい＝4分の1（25ます）', n: 100, key: 25 }, { label: '小さい 3まい＝75ます', n: 100, key: 75 }], at: [0, 1, 2] } });
})(typeof window !== 'undefined' ? window : globalThis);

/* ====================== かいせつ（ふつう）：数理 ====================== */
(function (g) {
  'use strict';
  var HI = g.HIRAMEKI, M = HI.more, P = {};
  (HI.puzzles || []).forEach(function (p) { P[p.id] = p; });
  function ans(id) { var p = P[id]; return p.type === 'choice' ? p.choices[p.answer] : p.answer; }
  function need(id, v) { var a = ans(id), ok = typeof a === 'number' ? a === parseInt(String(v).replace(/^[^0-9]*/, ''), 10) : String(a) === String(v); if (!ok) throw new Error(id + '：' + a + ' ≠ ' + v); }
  function E(id, idea, steps, extra) { M[id] = { idea: idea, steps: steps }; if (extra) Object.keys(extra).forEach(function (k) { M[id][k] = extra[k]; }); }
  need('A01', 7);
  E('A01', '話して いる 本人は 自分を 数えない。男の子から 見た 兄弟は「男の子−1」。', ['男の子を b人、女の子を g人と する。', '男の子の 言葉：姉妹 g は 兄弟（b−1）の 2倍。女の子の 言葉：姉妹（g−1）と 兄弟 b が 同じ。', 'g−1＝b を 使って ためす：b＝3 なら g＝4。2×(3−1)＝4 で 合う。', '男 3人・女 4人で 7人。']);
  (function () { var w = [1, 1, 2, 0, 0, 0, 0]; for (var i = 3; i <= 6; i++) w[i] = i === 3 ? 0 : w[i - 1] + w[i - 2]; need('A12', w[6]);
    E('A12', '3段目を ふめないので、2段目から 4段目へ とぶ しか ない。前と 後ろに 分けて かける。', ['2段目までの のぼり方：1＋1・2 の 2通り。', '3段目を ふまずに こえるには、2段目 → 4段目（2段）。', '4段目から 6段目も 1＋1・2 の 2通り。', '2×2＝4通り。'], { table: [['段', '0', '1', '2', '3', '4', '5', '6'], ['そこまでの 行き方', '1', '1', '2', '×', '2', '2', '4']], tableAt: [[1], [1], [1], [1]] }); })();
  (function () { for (var n = 1; ; n++) if (n % 4 === 3 && n % 5 === 4 && n % 6 === 5) break; need('A10', n);
    E('A10', 'どの 場合も「あと 1枚で ぴったり」。枚数＋1 を 考える。', ['4枚ずつ で 3枚 あまる → あと 1枚で 4 で わり切れる。5・6 でも 同じ。', '枚数＋1 は 4・5・6 の どれでも わり切れる 数。いちばん 小さいのは 60。', 'タイルは 60−1＝59枚。']); })();
  need('A07', 24);
  E('A07', '1面だけ 赤いのは、面の「ふちに ふれない まん中」の 小さい 立方体。', ['大きな 立方体の 1つの 面は 4×4＝16こ。', 'ふち（辺に ふれる ところ）は 2面 以上 赤い。まん中の 2×2＝4こ だけが 1面だけ 赤い。', '面は 6つ。4×6＝24こ。'], { table: [['赤い 面', 'こ数'], ['3面（かど）', '8'], ['2面（辺）', '24'], ['1面', '24'], ['0面（中）', '8']], tableAt: [[], [3], [3]] });
  need('A11', 105);
  E('A11', '短い 針も 少しずつ 動く。9時30分なら 9 と 10 の まん中。', ['長い 針は 6 を 指す。', '短い 針は 9 と 10 の まん中（9.5）。', '6 から 9.5 まで 数字 3.5こ ぶん。数字 1こ＝30° なので 3.5×30＝105°。']);
  (function () { var c = 0; for (var h = 0; h < 24; h++) { var s = (h < 10 ? '0' : '') + h, m = +(s[1] + s[0]); if (m < 60) c++; } need('A05', c);
    E('A05', '「時」を 逆さに した 数が「分」に なる。分は 59 まで。', ['12:21 なら 時「12」の 逆さ「21」が 分。', '時を 逆さに した 数が 60 未満なら OK。00〜05時、10〜15時、20〜23時。', '06〜09時・16〜19時は 逆さが 60 以上（60・70…・61…）で だめ。', '6＋6＋4＝16回。']); })();
  E('A06', '31日＝4週間＋3日。5回 ある 曜日は 1日・2日・3日の 曜日だけ。', ['4週間（28日）で どの 曜日も 4回。のこり 3日（29・30・31日）の 曜日が 5回 ある。', 'それは 1日・2日・3日と 同じ 曜日。', '日曜は 1日でも 2日（1日が 土曜）でも ない → 日曜は 3日。', '1日は 金曜。']);
  need('A08', 29);
  E('A08', 'AB＋BA は いつも 11×(A＋B)。答えも 11 の 倍数。', ['2けたどうしの 足し算で 3けたに なるので、C は くり上がりの 1。答えは 1A1。', 'AB＋BA＝(10A＋B)＋(10B＋A)＝11×(A＋B)。1A1 は 11 の 倍数 → 121 だけ。', 'A＝2、A＋B＝11 で B＝9。29＋92＝121。']);
  (function () { var t = 0.1, n = 0; while (t <= 3776000) { t *= 2; n++; } need('A17', n);
    E('A17', '2倍を 10回 くり返すと 約 1000倍（1024倍）。', ['0.1mm を 10回 折ると 約 100mm＝10cm。', '20回で さらに 1000倍 → 約 105m。', '21回 210m・22回 419m・23回 839m・24回 1678m・25回 3355m・26回 6711m。', 'はじめて 3776m を こえるのは 26回。'],
      { viz: { type: 'bars', max: 6711, frames: [{ label: '10回：約 10cm', rows: [['厚さ', [['', 0.1, 1]]], ['富士山', [['3776m', 3776, 0]]]] }, { label: '20回：約 105m', rows: [['厚さ', [['', 105, 1]]], ['富士山', [['3776m', 3776, 0]]]] }, { label: '25回：3355m（まだ）', rows: [['厚さ', [['3355m', 3355, 1]]], ['富士山', [['3776m', 3776, 0]]]] }, { label: '26回：6711m で こえる', rows: [['厚さ', [['6711m', 6711, 1]]], ['富士山', [['3776m', 3776, 0]]]] }] } }); })();
  (function () { var open = []; for (var d = 1; d <= 50; d++) { var c = 0; for (var k = 1; k <= d; k++) if (d % k === 0) c++; if (c % 2) open.push(d); } need('A23', open.length);
    E('A23', 'とびらは「番号の 約数の 数」だけ 動く。奇数回 動けば 開いた まま。', ['k 人目は k の 倍数の とびらを 動かす。だから とびら n は、n の 約数の 数だけ 動く。', '約数は ふつう 2つずつ 組（12 なら 1×12・2×6・3×4）で 偶数こ。', '組に ならないのは 6×6 の ように 同じ 数を かけた 平方数だけ（約数が 奇数こ）。', '50 までの 平方数：' + open.join('・') + ' の ' + open.length + 'こ。']); })();
  (function () { var c = 0, n = 0; while (c < 30) { n++; if (!/[49]/.test(String(n))) c++; } need('A24', n + '号室');
    E('A24', '10ずつの まとまりで 数える。4 と 9 が 使えないので、1つの 十の 位に 8つ。', ['1けた：1・2・3・5・6・7・8 の 7つ。', '10番台・20番台：0〜9 から 4・9 を のぞいた 8つずつ。ここまで 7＋8＋8＝23部屋。', '30番台：30・31・32・33・35・36・37 … 7つ目が 30番目。', '30番目の 部屋は 37号室。']); })();
  (function () { var z = 0; for (var i = 1; i <= 30; i++) { var x = i; while (x % 5 === 0) { z++; x /= 5; } } need('A25', z);
    E('A25', '0 が 1つ できるのは 2×5 が 1組 そろう とき。2 は たくさん あるので、5 の 数を 数える。', ['5 の 倍数：5・10・15・20・25・30 の 6こ。', '25＝5×5 は 5 を 2つ ふくむ。', '5 は 全部で 7こ。0 は 7こ ならぶ。']); })();
  (function () { var a = []; for (var i = 1; i <= 10; i++) a.push(i); var k = 0, out = []; while (a.length > 1) { k = (k + 1) % a.length; out.push(a.splice(k, 1)[0]); if (k === a.length) k = 0; } need('A26', a[0]);
    E('A26', '1周ずつ、だれが ぬけるかを 書き出す。', ['1周目：2・4・6・8・10 が ぬける。残り 1・3・5・7・9。', '2周目：1 を とばして 3、5 を とばして 7 が ぬける。残り 1・5・9。', '9 を とばして 1、5 を とばして 9 が ぬける。', '残るのは ' + a[0] + '番。'], { table: [['', 'ぬける 人']].concat(out.map(function (x, i) { return [(i + 1) + '人目', x + '番']; })) }); })();
  need('A27', 30);
  E('A27', 'ハチの 行ったり来たりを 追わずに、「ハチが 飛んで いた 時間」を 考える。', ['2人は 1時間に 12＋12＝24km 近づく。24km なので ちょうど 1時間で 出会う。', 'ハチは その 1時間 ずっと 時速 30km で 飛んで いた。', 'だから ハチが 飛んだ きょりは 30km。']);
  need('A28', 148);
  E('A28', 'BBB は 111×B＝3×37×B。だから ABC＝37×B。', ['ABC×3＝BBB。BBB＝111×B なので ABC＝37×B。', '37×B（B＝1〜9）：37・74・111・148・185・222・259・296・333。', '3けたで、まん中の 数字が B と 同じ で、3つの 数字が ちがう のは 148（B＝4）。148×3＝444。']);
  need('A29', 24);
  E('A29', '「分」と「時」を 別々に いちばん 大きく する。', ['分は 59（5＋9＝14）が 最大。', '時は 23（2＋3＝5）より 19（1＋9＝10）の 方が 大きい。', '19:59 で 1＋9＋5＋9＝24。']);
  need('A30', 18);
  E('A30', '長方形は「たての 線 2本」と「よこの 線 2本」を えらぶと 1つ 決まる。', ['たての 線は 4本。2本 えらぶ 方法は 6通り。', 'よこの 線は 3本。2本 えらぶ 方法は 3通り。', '6×3＝18こ。']);
  need('A31', '4人');
  E('A31', '1人が「飲む・飲まない」で 2通り。4人なら 2×2×2×2＝16通りの 組み合わせ。', ['ジュースに 0〜15 の 番号を つけ、2進法（1・2・4・8 の 足し算）で 表す。', '「1」が 入る ジュースを 1人目、「2」を 2人目、「4」を 3人目、「8」を 4人目が 飲む。', 'おなかを こわした 人の 数を 足すと 番号に なる（たとえば 2人目と 4人目なら 2＋8＝10番）。', '3人では 8通りしか 区別 できない。4人。']);
  E('A32', '平均の 速さは「全体の きょり ÷ 全体の 時間」。上りで 使った 時間を 先に 出す。', ['2km を 時速 30km で 走るには、全部で 2÷30 時間＝4分。', '上りの 1km は 時速 15km で 4分 かかる。', '下りに 使える 時間は 0分。どんなに 飛ばしても むり。']);
  (function () { var c = 0; for (var i = 1; i <= 31; i++) c += (String(i).match(/2/g) || []).length; need('A140', c);
    E('A140', '一の位と 十の位に 分けて 数える。22 は 2回。', ['一の位が 2：2・12・22 の 3回。', '十の位が 2：20〜29 の 10回。', '3＋10＝13回（22 は 両方で 数える）。']); })();
  need('A141', 37);
  E('A141', '1周 外に 行く ごとに 6部屋ずつ ふえる。', ['まん中 1。1周目 6、2周目 12、3周目 18。', '1＋6＋12＋18＝37部屋。']);
  need('A142', '10分の7');
  E('A142', '「少なくとも 1本」は 反対の「2本とも はずれ」を 数える。', ['5本から 2本 えらぶ 組は 10通り。', 'はずれは 3本。2本とも はずれの 組は 3通り。', '残りの 7通りは 少なくとも 1本 当たり。10分の7。']);
  need('A143', '25人');
  E('A143', 'いちばん 運が 悪い 場合を 考える。どの 月も 2人ずつ なら まだ 3人に ならない。', ['12か月 × 2人＝24人 までは、どの 月も 2人ずつで「3人の 月」が ないことが ある。', '25人目は どの 月に 生まれても 3人目に なる。', 'だから 最少で 25人。']);
  need('A145', '2500通り');
  E('A145', '足して 奇数に なるのは「奇数＋偶数」の とき だけ。', ['奇数＋奇数・偶数＋偶数 は 偶数。奇数＋偶数 だけが 奇数。', '奇数の カード 50まい、偶数の カード 50まい。', '50×50＝2500通り。']);
  need('A151', '28まい');
  E('A151', '[2|5] と [5|2] は 同じ。「同じ 目」と「ちがう 目」に 分けて 数える。', ['左右が 同じ ふだ：[0|0]〜[6|6] の 7まい。', 'ちがう 目：7つの 目から 2つ えらぶ 7×6÷2＝21まい。', '7＋21＝28まい。']);
  need('A152', 364);
  E('A152', '1つの マークの 合計を 出して 4倍する。', ['1＋2＋…＋13＝(1＋13)×13÷2＝91。', 'マークは 4つ。91×4＝364。']);
  need('A158', '10こ');
  E('A158', 'どの 2本も ちがう 点で 交わる ように 引けば、交点＝「2本の 組」の 数。', ['5本から 2本 えらぶ 組は 5×4÷2＝10組。', 'どの 組も 1点で 交わり、重ならない ように すれば 10こ。'], { table: [['線の 数', '交点（最大）'], ['2本', '1'], ['3本', '3'], ['4本', '6'], ['5本', '10']], tableAt: [[], [4]] });
  need('A159', '12本');
  E('A159', '1つの 面に 対角線は 2本。', ['正方形の 面に、ななめの 線は 2本。', '面は 6つ。2×6＝12本。']);
  need('A161', '10通り');
  E('A161', '表 3まい＝裏 2まい。裏に なる 2まいを えらぶ。', ['表が 3まい なら 裏は 2まい。', '5まいから 裏の 2まいを えらぶ 方法は 5×4÷2＝10通り。']);
  need('A163', '3こ');
  E('A163', 'いちばん 大きい 999（合計 27）から 1 だけ へらす。', ['3けたの 数字の 合計は 多くて 9＋9＋9＝27。', '26 に するには、どれか 1つの 9 を 8 に する。', '899・989・998 の 3こ。']);
  need('A164', '15こ');
  E('A164', '2・3・5・7 の 倍数を 消して いく（エラトステネスの ふるい）。', ['2・3・5・7 は 素数。それ いがいの 2・3・5・7 の 倍数を 消す。', '50 までに 残るのは：2・3・5・7・11・13・17・19・23・29・31・37・41・43・47。', '15こ（49＝7×7 は 素数では ない）。']);
  need('A167', '時速 60km');
  E('A167', '電柱 21本の「間」は 20こ。', ['1本目から 21本目までの 間は 20こ。20×50m＝1000m。', '1分で 1km。60分で 60km。時速 60km。'], { note: '「21本×50m」と すると 1つ 多く 数えて しまいます（植木算）。' });
  need('A134', '15さい');
  E('A134', '10年 たっても 2人の 年の 差は 変わらない。', ['5年前の むすこを □さい と すると、父は □×5。差は □×4。', '5年後（10年 後）、むすこ □＋10、父 □×5＋10。これが 3倍：□×5＋10＝(□＋10)×3＝□×3＋30。', '□×2＝20 → □＝10。むすこは いま 15さい。', 'たしかめ：5年前 10 と 50、5年後 20 と 60。'], { table: [['', 'むすこ', '父'], ['5年前', '10', '50（5倍）'], ['いま', '15', '55'], ['5年後', '20', '60（3倍）']], tableAt: [[], [1, 3], [1, 2, 3], [1, 3]] });
  need('A184', '115度');
  E('A184', '短い 針も 10分で 少し 動く。', ['「10」から「2」までは 4目もりで 4×30＝120°。', '短い 針は 1時間（60分）で 30° 動く。10分で 5°、「10」から 「11」の 方へ 進んで いる。', '120−5＝115°。']);
  need('A185', '36通り');
  E('A185', 'まん中まで と まん中から の 2つに 分けて、かけ算。', ['まん中までは「右 2回・上 2回」の ならべ方：6通り。', 'まん中から 右上までも 6通り。', '6×6＝36通り。'], { note: '制限が なければ 70通り。その 半分 以上が まん中を 通ります。' });
})(typeof window !== 'undefined' ? window : globalThis);
