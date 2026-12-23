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
      it.boat = [bx, by, 22, 4.5, '', 'boat'];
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
    if (cnt()) err('lights：消えて いない');
    if (o.expect != null && o.presses.length !== o.expect) err('lights：回数');
    return compose(o, body, frames, bodyAt);
  }

  HI.explainParts = { scale: scale, banks: banks, ferry: ferry, slide: slide, hanoi: hanoi, hanoiGen: hanoiGen, roll: roll, net: net, frogs: frogs, lights: lights };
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
