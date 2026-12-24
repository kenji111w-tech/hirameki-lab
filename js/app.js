/* キュッポのひらめきラボ：画面と進行（問題は js/puzzles/*.js、部品は js/engine.js）
 * 記録：localStorage['hirameki.v1']（hirameki. で始まるキーだけを使う） */
(function () {
  'use strict';
  var H = window.HL, ALL = window.HIRAMEKI.puzzles, KD = window.KyuDaily, SND = window.HiramekiSound;
  var KEY = 'hirameki.v1', GAME = 'キュッポのひらめきラボ';
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var CATS = [
    { id: 'seq', name: '数のならび', short: '数', desc: '次に来る数・仲間はずれの数' },
    { id: 'matrix', name: '図形のきまり', short: '図形', desc: '3×3 の？に入る図・図のならび' },
    { id: 'logic', name: '論理パズル', short: '論理', desc: 'うそつき・順番当て・条件から推理' },
    { id: 'scale', name: '天びん・計量', short: '天びん', desc: 'ニセ金さがし・水のはかり分け' },
    { id: 'move', name: '移動・手数', short: '移動', desc: '川わたり・入れかえ・最少の手数' },
    { id: 'lateral', name: 'ひらめき', short: 'ひらめき', desc: '思いこみを はずすと 解ける' },
    { id: 'math', name: '数理パズル', short: '数理', desc: '小さな算数で あっと おどろく' },
    { id: 'fermi', name: '概算', short: '概算', desc: 'だいたい どのくらい？を「けた」で当てる' }
  ];
  var CAT = {}; CATS.forEach(function (c) { CAT[c.id] = c; c.list = []; });
  var BY_ID = {};
  ALL.forEach(function (p) { BY_ID[p.id] = p; });
  [1, 2, 3].forEach(function (d) { ALL.forEach(function (p) { if (p.diff === d && CAT[p.cat]) CAT[p.cat].list.push(p); }); });
  CATS.forEach(function (c) { c.list.forEach(function (p, i) { p._no = i + 1; }); });

  /* ---------- 記録 ---------- */
  var RECENT_MAX = 40; // ランダムで「さいきん 出た問題」を おぼえておく数
  function blank() { return { v: 1, settings: { se: true, bgm: true }, solved: {}, passed: {}, seen: {}, daily: null, streak: { last: '', n: 0, best: 0 }, tutorial: false, recent: [] }; }
  function load() {
    var s = blank();
    try {
      var r = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (r && typeof r === 'object' && !Array.isArray(r)) {
        if (r.settings && typeof r.settings === 'object') { s.settings.se = r.settings.se !== false; s.settings.bgm = r.settings.bgm !== false; }
        if (r.solved && typeof r.solved === 'object' && !Array.isArray(r.solved)) Object.keys(r.solved).forEach(function (id) {
          var o = r.solved[id]; if (!BY_ID[id] || !o || typeof o !== 'object') return;
          var st = Math.max(1, Math.min(3, o.stars | 0)); s.solved[id] = { stars: st, ms: Math.max(0, +o.ms || 0), date: typeof o.date === 'string' ? o.date.slice(0, 10) : '' };
        });
        if (r.passed && typeof r.passed === 'object' && !Array.isArray(r.passed)) Object.keys(r.passed).forEach(function (id) { if (BY_ID[id] && !s.solved[id]) s.passed[id] = 1; });
        if (r.seen && typeof r.seen === 'object' && !Array.isArray(r.seen)) Object.keys(r.seen).forEach(function (id) { if (BY_ID[id]) s.seen[id] = 1; });
        var d = r.daily;
        if (d && typeof d === 'object' && typeof d.date === 'string' && BY_ID[d.id]) s.daily = { date: d.date.slice(0, 10), id: d.id, hints: Math.max(0, Math.min(2, d.hints | 0)), miss: Math.max(0, Math.min(9, d.miss | 0)), bad: Array.isArray(d.bad) ? d.bad.filter(function (x) { return typeof x === 'number'; }).slice(0, 9) : [], done: !!d.done, ok: !!d.ok, pass: !!d.pass, stars: Math.max(0, Math.min(3, d.stars | 0)), ms: Math.max(0, +d.ms || 0) };
        var k = r.streak;
        if (k && typeof k === 'object') s.streak = { last: typeof k.last === 'string' ? k.last.slice(0, 10) : '', n: Math.max(0, k.n | 0), best: Math.max(0, k.best | 0) };
        s.tutorial = !!r.tutorial;
        if (Array.isArray(r.recent)) s.recent = r.recent.filter(function (id) { return typeof id === 'string' && BY_ID[id]; }).slice(-RECENT_MAX);
      }
    } catch (e) {}
    return s;
  }
  var store = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  function totalStars(list) { return (list || ALL).reduce(function (a, p) { return a + (store.solved[p.id] ? store.solved[p.id].stars : 0); }, 0); }
  function cleared(list) { return (list || ALL).filter(function (p) { return store.solved[p.id]; }).length; }
  function isOpen(cat, i) { return i < cleared(cat.list) + 3 || !!store.solved[cat.list[i].id]; }

  /* ---------- 問題の見せ方 ---------- */
  function fmtNum(v) {
    function r(x) { return String(Math.round(x * 100) / 100); }
    if (v >= 1e12) return r(v / 1e12) + '兆'; if (v >= 1e8) return r(v / 1e8) + '億'; if (v >= 1e4) return r(v / 1e4) + '万'; return Number(r(v)).toLocaleString('ja-JP');
  }
  function figHTML(f) {
    var o = '', x, y;
    if (!f) return '';
    if (f.grid) { var w = f.grid[0], h = f.grid[1], u = 40; o = '<svg class="fig" viewBox="-4 -4 ' + (w * u + 8) + ' ' + (h * u + 8) + '"><rect x="0" y="0" width="' + w * u + '" height="' + h * u + '" fill="#fff"/>'; for (x = 0; x <= w; x++) o += '<line x1="' + x * u + '" y1="0" x2="' + x * u + '" y2="' + h * u + '" stroke="#18213A" stroke-width="3" stroke-linecap="round"/>'; for (y = 0; y <= h; y++) o += '<line x1="0" y1="' + y * u + '" x2="' + w * u + '" y2="' + y * u + '" stroke="#18213A" stroke-width="3" stroke-linecap="round"/>'; return o + '</svg>'; }
    if (f.slide) { o = '<svg class="fig" viewBox="-4 -4 188 128">'; for (y = 0; y < 2; y++) for (x = 0; x < 3; x++) { var star = x === 0 && y === 0, emp = x === 2 && y === 1; o += '<rect x="' + (x * 60 + 3) + '" y="' + (y * 60 + 3) + '" width="54" height="54" rx="9" fill="' + (emp ? 'none' : star ? '#FFE58A' : '#fff') + '" stroke="' + (emp ? '#C9D2DE' : '#18213A') + '" stroke-width="3"' + (emp ? ' stroke-dasharray="5 6"' : '') + '/>'; if (star) o += '<text x="30" y="43" text-anchor="middle" font-size="34" fill="#18213A">★</text>'; } return o + '</svg>'; }
    if (f.calc) { return '<div class="calc">' + f.calc.map(function (row) { return row === '-' ? '<hr>' : '<div>' + row.split('').map(function (ch) { return '<span>' + (ch === ' ' ? '&nbsp;' : esc(ch)) + '</span>'; }).join('') + '</div>'; }).join('') + '</div>'; }
    if (f.lines) { var bx = f.box || [200, 180]; o = '<svg class="fig" viewBox="0 0 ' + bx[0] + ' ' + bx[1] + '">'; f.lines.forEach(function (l) { o += '<line x1="' + l[0] + '" y1="' + l[1] + '" x2="' + l[2] + '" y2="' + l[3] + '" stroke="#18213A" stroke-width="3" stroke-linecap="round"/>'; }); return o + '</svg>'; }
    if (f.tri6) { var P = [[100, 18], [182, 160], [18, 160], [141, 89], [100, 160], [59, 89]]; o = '<svg class="fig" viewBox="0 0 200 180"><polygon points="100,18 182,160 18,160" fill="none" stroke="#18213A" stroke-width="3"/>'; P.forEach(function (p, i) { o += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="16" fill="' + (i < 3 ? '#FFE58A' : '#fff') + '" stroke="#18213A" stroke-width="3"/>'; }); return o + '</svg>'; }
    return '';
  }
  /* 問題 → 画面に出す形 {q, fig, type, choices[{html,tile}], cols, answer, unit, items} */
  function view(p) {
    var v = { q: p.q || '', fig: figHTML(p.fig), type: p.type, unit: p.unit || '' }, m;
    if (p.kind === 'seq') {
      var t = H.seq(p.rule, p.show);
      v.q = '？に 入る数は？'; v.fig = '<div class="seq-row">' + t.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '<span class="qm">？</span></div>'; v.answer = p.answer;
    } else if (p.kind === 'oddnum') {
      v.q = '1つだけ 仲間はずれの数が あります。どれ？'; v.type = 'choice'; v.choices = p.nums.map(function (n) { return { html: String(n) }; }); v.cols = 5; v.answer = p.answer;
    } else if (p.kind === 'matrix') {
      m = H.matrix(p); v.q = '「？」に 入る図は どれ？（横にも たてにも きまりが あります）';
      v.fig = '<div class="mx">' + m.cells.map(function (c) { return '<div class="cell' + (c ? '' : ' qm') + '">' + H.tileSVG(c) + '</div>'; }).join('') + '</div>';
      v.type = 'choice'; v.choices = m.choices.map(function (c) { return { tile: c }; }); v.cols = 3; v.answer = m.answer;
    } else if (p.kind === 'figseq') {
      m = H.figseq(p); v.q = '左から順に ならんでいます。「？」に 入る図は どれ？';
      v.fig = '<div class="fs">' + m.tiles.concat([null]).map(function (c) { return '<div class="cell' + (c ? '' : ' qm') + '">' + H.tileSVG(c) + '</div>'; }).join('') + '</div>';
      v.type = 'choice'; v.choices = m.choices.map(function (c) { return { tile: c }; }); v.cols = 4; v.answer = m.answer;
    } else if (p.kind === 'oddfig') {
      v.q = '1つだけ 仲間はずれの図が あります。どれ？'; v.type = 'choice'; v.choices = p.tiles.map(function (c) { return { tile: c }; }); v.cols = p.tiles.length > 5 ? 4 : 5; v.answer = p.answer;
    } else if (p.kind === 'fermi') {
      v.type = 'choice'; v.fermi = true; v.choices = p.choices.map(function (c, i) { return { html: p.labels ? p.labels[i] : '約 ' + fmtNum(c) + ' ' + p.unit }; }); v.cols = 1; v.answer = p.answer;
    } else if (p.type === 'choice') {
      v.choices = p.choices.map(function (c) { return { html: esc(c) }; }); v.answer = p.answer;
      var mx = Math.max.apply(null, p.choices.map(function (c) { return c.length; }));
      v.cols = mx <= 3 ? Math.min(p.choices.length, 4) : mx <= 7 ? 2 : 1; if (p.choices.length === 7) v.cols = 4; if (p.choices.length === 5 && mx <= 3) v.cols = 5;
    } else if (p.type === 'order') { v.items = p.items; v.answer = p.answer; }
    else { v.answer = p.answer; }
    return v;
  }
  function answerHTML(p, v) {
    if (v.type === 'choice') { var c = v.choices[v.answer]; return c.tile ? H.tileSVG(c.tile) : c.html; }
    if (v.type === 'order') return v.answer.map(function (i) { return esc(v.items[i]); }).join(' → ');
    return esc(p.digits ? ('000000' + v.answer).slice(-p.digits) : v.answer) + (v.unit ? ' ' + esc(v.unit) : '');
  }

  /* ---------- 画面の切りかえ ---------- */
  var SCREENS = ['scr-title', 'scr-chapters', 'scr-list', 'scr-play', 'scr-result', 'scr-records'];
  function show(id) { if (id !== 'scr-result' && morePlaying) morePause(); SCREENS.forEach(function (s) { $(s).hidden = s !== id; }); window.scrollTo(0, 0); }
  var toastT = 0;
  function toast(t) { var e = $('toast'); e.textContent = t; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { e.hidden = true; }, 1800); }
  function starsHTML(n, max) { return '<b>' + '★'.repeat(n) + '</b>' + '★'.repeat((max || 3) - n); }
  function timeStr(ms) { var s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }

  /* ---------- キュッポ（ラボの 案内役。顔は 共通リグ js/kyuppo-rig.js。文字に「1」が まざらないよう <img data:> で 入れる） ---------- */
  var RIG = window.KyuppoRig, KYU_SRC = {};
  function kyuSrc(name) { return KYU_SRC[name] || (KYU_SRC[name] = RIG ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(RIG.svg(name, { size: 120 })) : ''); }
  function kyuImg(name, cls) { return RIG ? '<img class="kyu ' + (cls || '') + '" src="' + kyuSrc(name) + '" alt="" aria-hidden="true" data-mood="' + name + '">' : ''; }
  function kyuSet(id, name, pose) {
    var e = $(id); if (!e || !RIG) return;
    e.src = kyuSrc(name); e.dataset.mood = name; e.classList.remove('kp-cheer', 'kp-flinch');
    if (pose) { void e.offsetWidth; e.classList.add('kp-' + pose); }
  }
  var kyuBackT = 0;
  function kyuSay(name, pose, ms) { clearTimeout(kyuBackT); kyuSet('p-kyu', name, pose); kyuBackT = setTimeout(function () { if (cur && !cur.done) kyuSet('p-kyu', 'focused'); }, ms || 1500); }
  // まばたき（3.8 秒ごと 0.14 秒。タイトルと 問題の キュッポ）
  setInterval(function () {
    ['hero-kyu', 'p-kyu'].forEach(function (id) {
      var e = $(id); if (!e || !RIG || e.offsetParent === null) return;
      var m = e.dataset.mood; if (m !== 'normal') return;
      e.src = kyuSrc('blink'); setTimeout(function () { if (e.dataset.mood === m) e.src = kyuSrc(m); }, 140);
    });
  }, 3800);

  /* ---------- タイトル ---------- */
  function dailyId(date) { return H.dailyId(ALL, date); }
  function todayDaily() { return store.daily && store.daily.date === KD.jstDate() ? store.daily : null; }
  function drawHero() {
    var c = $('hero-cv'), g = c.getContext('2d'), W = c.width, Hh = c.height;
    g.clearRect(0, 0, W, Hh);
    // 電球
    g.save(); g.translate(400, 108);
    g.strokeStyle = '#F5C21B'; g.lineWidth = 7; g.lineCap = 'round';
    for (var i = 0; i < 7; i++) { var a = -Math.PI + i * Math.PI / 6; g.beginPath(); g.moveTo(Math.cos(a) * 84, Math.sin(a) * 84); g.lineTo(Math.cos(a) * 104, Math.sin(a) * 104); g.stroke(); }
    g.fillStyle = '#FFE58A'; g.strokeStyle = '#23262E'; g.lineWidth = 6; g.lineJoin = 'round';
    g.beginPath(); g.arc(0, 0, 62, Math.PI * 0.75, Math.PI * 0.25); g.lineTo(26, 78); g.lineTo(-26, 78); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); if (g.roundRect) g.roundRect(-26, 78, 52, 34, 8); else g.rect(-26, 78, 52, 34); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-26, 95); g.lineTo(26, 95); g.stroke();
    g.fillStyle = '#2F4A8A'; g.font = '900 64px sans-serif'; g.textAlign = 'center'; g.fillText('!', 0, 26);
    g.restore();
    // ？たち
    g.fillStyle = '#C3CBDD'; g.font = '900 54px sans-serif'; g.textAlign = 'center';
    g.fillText('?', 56, 86); g.font = '900 36px sans-serif'; g.fillText('?', 286, 60); g.fillText('?', 520, 230);
  }
  function renderTitle() {
    $('stage-sub').textContent = cleared() + ' / ' + ALL.length + ' 問・★ ' + totalStars();
    var d = todayDaily();
    $('daily-sub').textContent = d && d.done ? (d.ok ? 'せいかい ' + '★'.repeat(d.stars) + '・また あした' : d.pass ? 'パス・また あした' : 'ざんねん・また あした') : d ? 'とちゅう・1日1回' : 'まだ・1日1回';
    $('btn-sound').textContent = store.settings.se ? '音 オン' : '音 オフ'; $('btn-sound').setAttribute('aria-pressed', store.settings.se ? 'true' : 'false');
    $('btn-bgm').textContent = store.settings.bgm ? '曲 オン' : '曲 オフ'; $('btn-bgm').setAttribute('aria-pressed', store.settings.bgm ? 'true' : 'false'); $('btn-bgm').disabled = !store.settings.se;
    SND.setMuted(!store.settings.se); if (SND.setBgm) SND.setBgm(store.settings.bgm);
    drawHero(); kyuSet('hero-kyu', 'normal');
  }
  function goTitle() { renderTitle(); show('scr-title'); }

  /* ---------- 分野・一覧 ---------- */
  var ICON = {
    seq: '<text x="50" y="66" text-anchor="middle" font-size="40" font-weight="900" fill="#18213A">1 2 ?</text>',
    matrix: H.tileInner({ s: 1, n: 3, f: 1 }),
    logic: '<circle cx="38" cy="50" r="26" fill="none" stroke="#18213A" stroke-width="6"/><circle cx="62" cy="50" r="26" fill="#FFE58A" fill-opacity=".8" stroke="#18213A" stroke-width="6"/>',
    scale: '<path d="M50 22v56M26 80h48M18 36h64" stroke="#18213A" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M6 58 18 36 30 58Z M70 58 82 36 94 58Z" fill="#FFE58A" stroke="#18213A" stroke-width="5" stroke-linejoin="round"/>',
    move: '<path d="M12 66q12-12 24 0t24 0 24 0" stroke="#8FA3C7" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M22 50h56l-10 16H32Z" fill="#FFE58A" stroke="#18213A" stroke-width="5" stroke-linejoin="round"/><path d="M50 50V20l20 14-20 8" fill="#fff" stroke="#18213A" stroke-width="5" stroke-linejoin="round"/>',
    lateral: '<path d="M50 14a26 26 0 0 1 14 48v12H36V62a26 26 0 0 1 14-48Z" fill="#FFE58A" stroke="#18213A" stroke-width="6" stroke-linejoin="round"/><path d="M38 84h24" stroke="#18213A" stroke-width="6" stroke-linecap="round"/>',
    math: '<path d="M22 32h22M33 21v22M58 26l18 18M76 26 58 44M22 68h22M58 62h20M58 76h20" stroke="#18213A" stroke-width="7" stroke-linecap="round"/>',
    fermi: '<text x="50" y="64" text-anchor="middle" font-size="46" font-weight="900" fill="#18213A">≒</text><circle cx="50" cy="50" r="38" fill="none" stroke="#8FA3C7" stroke-width="5" stroke-dasharray="6 8"/>'
  };
  function renderChapters() {
    $('ch-stars').textContent = '★ ' + totalStars();
    var box = $('ch-list'); box.innerHTML = '';
    RAND.forEach(function (r, i) { var n = randPool(i).length, b = $('btn-rand-' + i); b.querySelector('small').textContent = n + ' 問'; });
    CATS.forEach(function (c) {
      var n = cleared(c.list), b = el('button', 'btn ch');
      b.innerHTML = '<span class="ico"><svg viewBox="0 0 100 100">' + ICON[c.id] + '</svg></span><span><b>' + c.name + '</b><span class="desc">' + c.desc + '</span></span><span class="prog">' + n + ' / ' + c.list.length + '<small>★ ' + totalStars(c.list) + '</small></span><span class="bar"><i style="width:' + (100 * n / c.list.length) + '%"></i></span>';
      b.dataset.cat = c.id;
      b.onclick = function () { SND.tap(); openList(c.id); };
      box.appendChild(b);
    });
  }
  /* ---------- ランダム：全部の分野から 1問ずつ（さいきん 出た問題は さける） ---------- */
  var RAND = [{ name: 'まぜこぜ' }, { name: 'かんたん' }, { name: 'ふつう' }, { name: 'むずかしい' }];
  function randPool(level) { return ALL.filter(function (p) { return CAT[p.cat] && (!level || p.diff === level); }); }
  function pickRandom(level, rnd) {
    rnd = rnd || Math.random;
    var pool = randPool(level), recent = store.recent || [];
    // さいきんの 40問（プールが 小さければ その半分まで）を さける
    var avoid = recent.slice(-Math.min(RECENT_MAX, Math.floor(pool.length / 2)));
    var fresh = pool.filter(function (p) { return avoid.indexOf(p.id) < 0; });
    if (!fresh.length) fresh = pool.filter(function (p) { return p.id !== recent[recent.length - 1]; });
    if (!fresh.length) fresh = pool;
    // まだ クリアしていない問題を 少し 多めに（3回に 2回）
    var todo = fresh.filter(function (p) { return !store.solved[p.id]; });
    var from = todo.length && (todo.length === fresh.length || rnd() < 2 / 3) ? todo : fresh;
    return from[Math.floor(rnd() * from.length) % from.length];
  }
  function startRandom(level) {
    level = level >= 1 && level <= 3 ? level : 0;
    var p = pickRandom(level); if (!p) return;
    store.recent = (store.recent || []).filter(function (id) { return id !== p.id; }).concat([p.id]).slice(-RECENT_MAX);
    startPuzzle(p, 'random', level);
  }
  var curCat = 'seq';
  function openList(cid) {
    curCat = cid; var c = CAT[cid];
    $('list-title').textContent = c.name; $('list-stars').textContent = '★ ' + totalStars(c.list) + ' / ' + c.list.length * 3;
    $('list-lead').textContent = c.desc;
    var g = $('q-grid'); g.innerHTML = ''; var last = 0;
    c.list.forEach(function (p, i) {
      if (p.diff !== last) { last = p.diff; g.appendChild(el('div', 'diff-sep', ['', 'やさしい', 'ふつう', 'むずかしい'][p.diff] + ' ' + '★'.repeat(p.diff))); }
      var s = store.solved[p.id], ps = !s && store.passed[p.id], open = isOpen(c, i), b = el('button', 'btn q-cell' + (s ? ' done' : ps ? ' passed' : '') + (open ? '' : ' lock'));
      b.innerHTML = (i + 1) + '<small>' + (s ? starsHTML(s.stars) : ps ? 'パス' : open ? '・・・' : 'まだ') + '</small>';
      b.dataset.id = p.id; b.disabled = !open; b.setAttribute('aria-label', c.name + ' ' + (i + 1) + (s ? ' クリア ほし' + s.stars : ps ? ' パスした問題' : ''));
      b.onclick = function () { SND.tap(); startPuzzle(p, 'stage'); };
      g.appendChild(b);
    });
    show('scr-list');
  }

  /* ---------- 問題を 解く ---------- */
  var cur = null, timer = 0;
  function elapsed() { return cur ? cur.acc + (cur.t0 ? Date.now() - cur.t0 : 0) : 0; }
  function tick() { if (cur) $('p-time').textContent = timeStr(elapsed()); }
  document.addEventListener('visibilitychange', function () { if (!cur || cur.done) return; if (document.hidden) { cur.acc = elapsed(); cur.t0 = 0; } else cur.t0 = Date.now(); });
  function startPuzzle(p, mode, level) {
    var v = view(p), c = CAT[p.cat];
    cur = { p: p, v: v, mode: mode, level: level || 0, hints: 0, miss: 0, bad: [], sel: null, num: '', order: [], acc: 0, t0: Date.now(), done: false };
    if (mode === 'daily') { var d = todayDaily(); if (d && d.id === p.id) { cur.hints = d.hints; cur.miss = d.miss; cur.bad = d.bad.slice(); cur.acc = d.ms; } }
    cur.maxMiss = v.fermi ? 1 : v.type === 'choice' ? Math.min(3, v.choices.length - 1) : 3;
    $('p-name').textContent = (mode === 'daily' ? '今日の1問・' : mode === 'random' ? 'ランダム・' : '') + c.short + ' ' + p._no;
    $('p-diff').textContent = '★'.repeat(p.diff) + '☆'.repeat(3 - p.diff);
    $('p-title').textContent = p.title; $('p-q').textContent = v.q; $('p-fig').innerHTML = v.fig;
    $('p-msg').textContent = ''; passArm(false); kyuSet('p-kyu', 'focused');
    renderHints(); renderAnswer(); updateBar(); renderSim();
    show('scr-play'); $('p-body').scrollTop = 0;
    clearInterval(timer); timer = setInterval(tick, 500); tick();
    if (!store.seen[p.id]) { store.seen[p.id] = 1; }
    if (mode === 'daily') saveDailyProgress();
    save();
  }
  /* ---------- うごかして ためす（js/sims.js の 表に ある 問題だけ） ---------- */
  var SIMS = window.HIRAMEKI.sims || {};
  function simStart(c) {
    if (c.kind === 'ferry') return { n: 0, side: 0, pos: c.items.map(function () { return 0; }), boat: [], msg: '', done: false }; // pos：0 こちら岸・1 向こう岸。boat：ボートに のせた ものの 番号
    if (c.kind === 'bridge') return { n: 0, side: 0, pos: c.times.map(function () { return 0; }), sel: [], msg: '', done: false };
    return { n: 0, v: c.init.slice(), msg: '', done: false };
  }
  function simAct(c, st, act, i, j) {
    if (act === 'reset') return simStart(c);
    st.msg = '';
    if (c.kind === 'ferry') {
      if (act === 'pick') { var k = st.boat.indexOf(i); if (k >= 0) st.boat.splice(k, 1); else if (st.pos[i] === st.side) { if (st.boat.length >= c.cap) st.msg = 'ボートに のせられるのは ' + c.cap + 'つ まで'; else st.boat.push(i); } }
      else if (act === 'go') {
        var stay = c.items.map(function (_, t) { return st.pos[t] === st.side && st.boat.indexOf(t) < 0; }), why = '';
        c.bad.forEach(function (b, t) { if (stay[b[0]] && stay[b[1]] && !why) why = c.why[t]; });
        if (why) { st.msg = 'あぶない！ ' + why; return st; }
        st.boat.forEach(function (t) { st.pos[t] = 1 - st.side; }); st.boat = []; st.side = 1 - st.side; st.n++;
        if (st.pos.every(function (x) { return x === 1; })) { st.done = true; st.msg = 'ぜんぶ わたれた！ ボートが わたったのは ' + st.n + '回'; }
      }
    } else if (c.kind === 'bridge') {
      if (act === 'pick') { var q = st.sel.indexOf(i); if (q >= 0) st.sel.splice(q, 1); else if (st.pos[i] === st.side) { if (st.sel.length >= c.cap) st.msg = '1度に わたれるのは ' + c.cap + '人 まで'; else st.sel.push(i); } }
      else if (act === 'go') {
        if (!st.sel.length) { st.msg = c.light + 'を 持って わたる 人を えらぼう'; return st; }
        st.n += Math.max.apply(null, st.sel.map(function (t) { return c.times[t]; })); st.sel.forEach(function (t) { st.pos[t] = 1 - st.side; }); st.sel = []; st.side = 1 - st.side;
        if (st.pos.every(function (x) { return x === 1; })) { st.done = true; st.msg = '全員 わたれた！ かかった 時間は ' + st.n + '分'; }
      }
    } else {
      var before = st.v.join(',');
      if (act === 'fill' && c.tap) st.v[i] = c.caps[i];
      else if (act === 'empty' && c.tap) st.v[i] = 0;
      else if (act === 'pour') { var m = Math.min(st.v[i], c.caps[j] - st.v[j]); st.v[i] -= m; st.v[j] += m; }
      if (st.v.join(',') !== before) st.n++; else st.msg = '水の 量は 変わらない';
      var ok = c.goal ? (c.goal[0] < 0 ? st.v.indexOf(c.goal[1]) >= 0 : st.v[c.goal[0]] === c.goal[1]) : c.goal2 ? st.v.filter(function (x) { return x === c.goal2; }).length === 2 : false;
      if (ok) { st.done = true; st.msg = 'できた！ ここまで ' + st.n + '回'; }
    }
    return st;
  }
  function simHTML(c, st) {
    var o = '', chip = function (cls, act, i, label, on) { return '<button class="sim-chip' + (cls ? ' ' + cls : '') + (on ? ' on' : '') + '" data-act="' + act + '" data-i="' + i + '">' + label + '</button>'; };
    if (c.kind === 'ferry' || c.kind === 'bridge') {
      var fer = c.kind === 'ferry', names = fer ? c.items : c.times.map(function (t) { return t + '分'; }), picked = fer ? st.boat : st.sel;
      var bank = function (side) {
        var h = '<div class="sim-bank' + (st.side === side ? ' here' : '') + '"><small>' + (side ? '向こう岸' : 'こちら岸') + (st.side === side ? '（' + (fer ? c.who + 'と ボート' : c.light) + '）' : '') + '</small><div class="sim-row">';
        names.forEach(function (nm, i) { if (st.pos[i] === side && (!fer || picked.indexOf(i) < 0)) h += chip('', 'pick', i, esc(nm), !fer && picked.indexOf(i) >= 0); });
        return h + '</div></div>';
      };
      o += bank(0);
      if (fer) { o += '<div class="sim-boat"><small>ボート（' + esc(c.who) + '＋' + c.cap + 'つ まで）</small><div class="sim-row">'; picked.forEach(function (i) { o += chip('', 'pick', i, esc(names[i]), true); }); o += '</div></div>'; }
      o += bank(1);
      o += '<div class="sim-foot"><span class="sim-count">' + (fer ? 'わたった 回数 <b>' + st.n + '</b> 回' : 'かかった 時間 <b>' + st.n + '</b> 分') + '</span><button class="btn small" data-act="go"' + (st.done ? ' disabled' : '') + '>' + (st.side ? '← もどる' : 'わたる →') + '</button><button class="btn small" data-act="reset">さいしょから</button></div>';
    } else {
      o += '<div class="sim-jugs">';
      c.caps.forEach(function (cap, i) {
        o += '<div class="sim-jug"><div class="sim-tank"><i style="height:' + (100 * st.v[i] / cap) + '%"></i><b>' + st.v[i] + '</b></div><small>' + cap + 'L の 入れもの</small>';
        if (c.tap) o += '<button class="sim-chip" data-act="fill" data-i="' + i + '">くむ</button><button class="sim-chip" data-act="empty" data-i="' + i + '">すてる</button>';
        c.caps.forEach(function (cap2, j) { if (i !== j) o += '<button class="sim-chip" data-act="pour" data-i="' + i + '" data-j="' + j + '">' + cap2 + 'L へ</button>'; });
        o += '</div>';
      });
      o += '</div><div class="sim-foot"><span class="sim-count">操作 <b>' + st.n + '</b> 回</span><button class="btn small" data-act="reset">さいしょから</button></div>';
    }
    return o + '<p class="sim-msg' + (st.done ? ' ok' : '') + '" id="sim-msg" aria-live="polite">' + esc(st.msg) + '</p>';
  }
  function renderSim() {
    var c = cur && SIMS[cur.p.id], box = $('p-sim'); if (!box) return;
    box.hidden = !c; if (!c) { box.innerHTML = ''; return; }
    if (!cur.sim) cur.sim = { open: false, st: simStart(c) };
    box.innerHTML = '<button class="btn small sim-toggle" id="sim-toggle" aria-expanded="' + cur.sim.open + '">' + (cur.sim.open ? 'とじる ▲' : 'うごかして ためす ▼') + '</button>' + (cur.sim.open ? '<div class="sim-panel" id="sim-panel">' + simHTML(c, cur.sim.st) + '<p class="sim-note">ここは 練習用。答えは 下に 入力してね（★には 関係しません）。</p></div>' : '');
  }
  function saveDailyProgress() { store.daily = { date: KD.jstDate(), id: cur.p.id, hints: cur.hints, miss: cur.miss, bad: cur.bad.slice(), done: false, ok: false, stars: 0, ms: Math.round(elapsed()) }; save(); }
  function renderHints() {
    var box = $('p-hints'); box.innerHTML = '';
    for (var i = 0; i < cur.hints; i++) box.appendChild(el('div', 'hint', '<b>ヒント' + (i + 1) + '</b>' + esc(cur.p.hints[i])));
    var left = cur.p.hints.length - cur.hints;
    $('hint-left').textContent = left > 0 ? 'あと ' + left + 'つ' : 'もう ない'; $('btn-hint').disabled = left <= 0;
  }
  function updateBar() {
    var ok = cur.v.type === 'choice' ? cur.sel != null : cur.v.type === 'order' ? cur.order.length === cur.v.items.length : cur.num.length > 0;
    $('btn-answer').disabled = !ok;
  }
  function renderAnswer() {
    var box = $('p-ans'), v = cur.v; box.innerHTML = '';
    if (v.type === 'choice') {
      var g = el('div', 'choices cols' + (v.cols || 1));
      v.choices.forEach(function (c, i) {
        var b = el('button', 'btn choice' + (c.tile ? ' tilec' : '') + (cur.bad.indexOf(i) >= 0 ? ' bad' : '') + (cur.sel === i ? ' sel' : ''), c.tile ? H.tileSVG(c.tile) : c.html);
        b.dataset.i = i; b.disabled = cur.bad.indexOf(i) >= 0; b.setAttribute('aria-label', 'えらぶ ' + (i + 1));
        b.onclick = function () { cur.sel = i; SND.pick(); $('p-msg').textContent = ''; renderAnswer(); updateBar(); };
        g.appendChild(b);
      });
      box.appendChild(g);
    } else if (v.type === 'order') {
      box.appendChild(el('div', 'order-lab', 'こたえ（タップで もどす）'));
      var slots = el('div', 'order-slots'); slots.id = 'order-slots';
      cur.order.forEach(function (idx, k) { var b = el('button', 'btn chip', '<i>' + (k + 1) + '</i>' + esc(v.items[idx])); b.onclick = function () { cur.order.splice(k, 1); SND.tap(); renderAnswer(); updateBar(); }; slots.appendChild(b); });
      box.appendChild(slots);
      var pool = el('div', 'order-pool');
      v.items.forEach(function (name, idx) { var b = el('button', 'btn chip' + (cur.order.indexOf(idx) >= 0 ? ' used' : ''), esc(name)); b.dataset.i = idx; b.onclick = function () { if (cur.order.indexOf(idx) < 0) { cur.order.push(idx); SND.pick(); $('p-msg').textContent = ''; renderAnswer(); updateBar(); } }; pool.appendChild(b); });
      box.appendChild(pool);
    } else {
      var nb = el('div', 'numbox', '<div class="numdisp" id="numdisp">' + esc(cur.num) + '</div>' + (v.unit ? '<span class="numunit">' + esc(v.unit) + '</span>' : ''));
      box.appendChild(nb);
      var kp = el('div', 'keypad');
      ['1', '2', '3', '4', '5', '⌫', '6', '7', '8', '9', '0', 'C'].forEach(function (k) {
        var b = el('button', 'btn key', k); b.dataset.k = k; b.setAttribute('aria-label', k === '⌫' ? '1文字 消す' : k === 'C' ? '全部 消す' : k);
        b.onclick = function () {
          if (k === 'C') cur.num = ''; else if (k === '⌫') cur.num = cur.num.slice(0, -1); else if (cur.num.length < 6) cur.num = (cur.num === '0' && !cur.p.digits ? '' : cur.num) + k;
          SND.tap(); $('p-msg').textContent = ''; $('numdisp').textContent = cur.num; updateBar();
        };
        kp.appendChild(b);
      });
      box.appendChild(kp);
    }
  }
  function useHint() {
    if (!cur || cur.hints >= cur.p.hints.length) return;
    cur.hints++; SND.hint(); renderHints(); kyuSay('wink', 'cheer', 1400);
    if (cur.mode === 'daily') saveDailyProgress();
    var hs = $('p-hints'); if (hs.lastChild && hs.lastChild.scrollIntoView) hs.lastChild.scrollIntoView({ block: 'nearest' });
  }
  function submit() {
    if (!cur || cur.done) return;
    var v = cur.v, ok = false, near = false;
    if (v.type === 'choice') { if (cur.sel == null) return; ok = cur.sel === v.answer; if (v.fermi && !ok && Math.abs(cur.sel - v.answer) === 1) near = true; }
    else if (v.type === 'order') { ok = cur.order.length === v.answer.length && cur.order.every(function (x, i) { return x === v.answer[i]; }); }
    else { if (!cur.num.length) return; ok = parseInt(cur.num, 10) === v.answer && (!cur.p.digits || cur.num.length === cur.p.digits); }
    if (ok || near) return finish(true, near);
    cur.miss++;
    if (v.type === 'choice') { cur.bad.push(cur.sel); cur.sel = null; }
    if (cur.miss >= cur.maxMiss) return finish(false, false);
    SND.wrong(); kyuSay('worried', 'flinch', 2200);
    $('p-msg').textContent = 'ちがうようです。もう1度 考えてみよう。';
    var a = $('p-ans'); a.classList.remove('shake'); void a.offsetWidth; a.classList.add('shake');
    if (v.type === 'choice') renderAnswer(); else if (v.type === 'order') { cur.order = []; renderAnswer(); } else { cur.num = ''; $('numdisp').textContent = ''; }
    updateBar();
    if (cur.miss >= 2) $('p-msg').textContent = 'ちがうようです。むずかしければ「パス」で 答えと かいせつを 見られます。';
    if (cur.mode === 'daily') saveDailyProgress();
  }
  /* パス：答えと かいせつを 見る。クリアには ならない（★なし・あとで もう1度 挑戦できる）。今日の1問は「今日の分は 終わり」に なるので、1回 たしかめる */
  var passT = 0;
  function passArm(on) { clearTimeout(passT); var b = $('btn-pass'); b.classList.toggle('armed', !!on); b.innerHTML = on ? 'もう1度 おす<small>答えを 見る</small>' : 'パス<small>答えを 見る</small>'; if (on) passT = setTimeout(function () { passArm(false); }, 4000); }
  function pass() {
    if (!cur || cur.done) return;
    if (cur.mode === 'daily' && !$('btn-pass').classList.contains('armed')) { SND.tap(); passArm(true); toast('今日の1問を パスしますか？ もう1度 おすと 答えを 見ます'); return; }
    passArm(false); finish(false, false, true);
  }
  var lastResult = null;
  function finish(ok, near, passed) {
    var p = cur.p, ms = Math.round(elapsed()); cur.done = true; clearInterval(timer);
    var stars = !ok ? 0 : near ? 1 : Math.max(1, 3 - cur.hints - cur.miss);
    var prev = store.solved[p.id], newBest = false, today = KD.jstDate();
    if (ok) {
      if (!prev || stars > prev.stars) { store.solved[p.id] = { stars: stars, ms: ms, date: today }; newBest = !!prev; }
      else if (ms < prev.ms && stars === prev.stars) prev.ms = ms;
      delete store.passed[p.id];
    } else if (passed && !prev) store.passed[p.id] = 1;
    if (cur.mode === 'daily') {
      store.daily = { date: today, id: p.id, hints: cur.hints, miss: cur.miss, bad: cur.bad.slice(), done: true, ok: ok, pass: !!passed, stars: stars, ms: ms };
      var k = store.streak, y = KD.jstDate(Date.now() - 864e5);
      if (k.last !== today) { k.n = k.last === y ? k.n + 1 : 1; k.last = today; k.best = Math.max(k.best, k.n); }
    }
    save();
    lastResult = { id: p.id, mode: cur.mode, level: cur.level, ok: ok, near: near, pass: !!passed, stars: stars, ms: ms, hints: cur.hints, miss: cur.miss, date: today, newBest: newBest };
    if (ok) { (near ? SND.near : SND.correct)(); for (var i = 0; i < stars; i++) SND.star(i); } else if (passed) SND.page(); else SND.wrong();
    showResult(lastResult);
  }
  /* くわしく：じゅんばんに 考える かいせつ（js/explain.js。ある 問題だけ）。まちがい・パスの ときは はじめから ひらく */
  var MORE = window.HIRAMEKI.more || {};
  function vizHTML(z, f) {
    var fr = z.frames[f], o = '<p class="viz-label">' + esc(fr.label || '') + '</p>';
    if (z.type === 'grid') { o += '<div class="viz-grid">'; for (var i = 0; i < 100; i++) o += '<i class="' + (i < fr.key ? 'k' : '') + (i >= fr.n ? ' off' : '') + '"></i>'; return o + '</div>'; }
    if (z.type === 'scene') return o + sceneHTML(z, f);
    if (z.type === 'tiles') { /* 図形の ます：cells（null＝？）・hl（強調する ますの 番号）・cols */
      o += '<div class="viz-tiles" style="grid-template-columns:repeat(' + (fr.cols || 3) + ',1fr)">';
      fr.cells.forEach(function (t, i) { o += '<b class="' + (fr.hl && fr.hl.indexOf(i) >= 0 ? 'k' : '') + (fr.dim && fr.dim.indexOf(i) >= 0 ? ' dim' : '') + '" data-t="' + esc(JSON.stringify(t)) + '">' + window.HL.tileSVG(t, 'vt') + (fr.tags && fr.tags[i] ? '<em>' + esc(fr.tags[i]) + '</em>' : '') + '</b>'; });
      return o + '</div>';
    }
    var rows = 0; z.frames.forEach(function (x) { rows = Math.max(rows, x.rows.length); });
    for (var r = 0; r < rows; r++) {
      var row = fr.rows[r], segs = 0; z.frames.forEach(function (x) { if (x.rows[r]) segs = Math.max(segs, x.rows[r][1].length); });
      var sum = row ? row[1].reduce(function (a, s) { return a + s[1]; }, 0) : 0;
      o += '<div class="viz-row' + (row ? '' : ' off') + '"><span>' + esc(row ? row[0] : '') + '</span><div class="viz-bar" style="width:' + (sum / z.max * 100) + '%">';
      for (var k = 0; k < segs; k++) { var sg = row && row[1][k]; o += '<i class="' + (sg && sg[2] ? 'k' : '') + '" style="flex-grow:' + (sg ? sg[1] : 0) + '">' + (sg ? esc(sg[0]) : '') + '</i>'; }
      o += '</div></div>';
    }
    return o;
  }
  /* scene：部品（コイン・皿・岸・ボート・数の 箱・サイコロの 面…）を 位置で 置く 図。どの こまも 同じ 部品（keys の 順）を 持ち、
     ない 部品は 近くの こまの 位置で 消える（off）。こまが 変わると 位置・大きさ・かたむき・色が transition で 動く */
  function sceneKeys(z) { if (z._keys) return z._keys; var ks = [], seen = {}; z.frames.forEach(function (fr) { Object.keys(fr.items).forEach(function (k) { if (!seen[k]) { seen[k] = 1; ks.push(k); } }); }); return (z._keys = ks); }
  function sceneHTML(z, f) {
    var W = z.box[0], H = z.box[1], o = '<div class="viz-scene" style="aspect-ratio:' + W + '/' + H + '">';
    sceneKeys(z).forEach(function (k) {
      var it = z.frames[f].items[k], off = !it;
      if (off) for (var d = 1; d < z.frames.length && !it; d++) it = (z.frames[f - d] && z.frames[f - d].items[k]) || (z.frames[f + d] && z.frames[f + d].items[k]);
      var fs = it[7] || Math.min(it[3] * 0.62, 7);
      o += '<i class="sc ' + (it[5] || '') + (off ? ' off' : '') + '" style="left:' + (it[0] / W * 100).toFixed(2) + '%;top:' + (it[1] / H * 100).toFixed(2) + '%;width:' + (it[2] / W * 100).toFixed(2) + '%;height:' + (it[3] / H * 100).toFixed(2) + '%;font-size:' + (fs / W * 100).toFixed(2) + 'cqw;transform:rotate(' + (it[6] || 0) + 'deg)">' + esc(it[4] == null ? '' : String(it[4])) + '</i>';
    });
    return o + '</div>';
  }
  function moreHTML(m) {
    var o = '';
    if (m.idea) o += '<p class="more-idea">' + kyuImg('focused', 'kyu-think') + '<b>考え方の カギ</b>' + esc(m.idea) + '</p>';
    /* 画面（図＋字幕）→ 再生の バー → ⏸▶・◀・↺ → 手順の 文（全部 読める）→ つぎへ・ぜんぶ */
    var n = m.steps.length;
    o += '<div class="more-screen' + (m.viz ? '' : ' stage') + '" tabindex="0" aria-label="図（タップで 一時停止／再生）">' + (m.viz ? '<div class="more-viz" aria-live="polite"></div>' : '<p class="more-stage-no"></p>') + '<p class="more-cap" aria-live="polite"></p></div>';
    o += '<div class="more-seekw"><input type="range" class="more-seek" min="0" max="' + (n - 1) + '" step="1" value="0" aria-label="手順の 位置（左右で もどす・進める）"><div class="more-ticks" aria-hidden="true">' + m.steps.map(function (t, k) { return '<i style="left:' + (n > 1 ? k / (n - 1) * 100 : 0) + '%"></i>'; }).join('') + '</div><div class="more-prog" aria-hidden="true"><i></i></div></div>';
    o += '<div class="more-play-row"><button class="btn small more-prev" aria-label="1つ もどる">◀</button><button class="btn small more-play" aria-pressed="false">▶ 自動で 再生</button><button class="btn small more-restart" aria-label="はじめから">↺</button></div>';
    o += '<ol class="more-steps">' + m.steps.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol><div class="more-nav"><button class="btn small more-next">▶ つぎへ</button><button class="btn small more-all">ぜんぶ 見る</button></div>';
    if (m.table) o += '<div class="more-tw"><table class="more-table">' + m.table.map(function (row, i) { return '<tr>' + row.map(function (c, j) { return (i === 0 || j === 0 ? '<th>' : '<td>') + esc(c) + (i === 0 || j === 0 ? '</th>' : '</td>'); }).join('') + '</tr>'; }).join('') + '</table></div>';
    if (m.bars) o += '<div class="more-bars">' + m.bars.map(function (b) { return '<div class="more-bar"><span>' + esc(b[0]) + '</span><div>' + b[1].map(function (s) { return '<i class="' + (s[2] ? 'k' : '') + '" style="flex:' + s[1] + '">' + esc(s[0]) + '</i>'; }).join('') + '</div></div>'; }).join('') + '</div>';
    if (m.note) o += '<p class="more-note">' + esc(m.note) + '</p>';
    return o;
  }
  /* 1つずつ 進める：「▶ つぎへ」で 次の 手順を 出し、図（viz）と 表の 強調を その 手順の こまに する。最後まで 行くと「↺ はじめから」 */
  var morePos = 0;
  function moreStill() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function moreSet(m, i) {
    var body = $('res-more-body'), n = m.steps.length; morePos = i = Math.max(0, Math.min(n - 1, i));
    [].forEach.call(body.querySelectorAll('.more-steps li'), function (li, k) { li.classList.toggle('wait', k > i); li.classList.toggle('now', k === i && n > 1); });
    if (m.viz) {
      var f = m.viz.at ? m.viz.at[i] : Math.min(i, m.viz.frames.length - 1), box = body.querySelector('.more-viz'), tmp = el('div', '', vizHTML(m.viz, f));
      if (!box.firstChild) box.innerHTML = tmp.innerHTML;
      else { /* 同じ 形の まま、ことば・幅・クラスだけ 入れかえる（CSS の transition で 動く） */
        var SEL = '.viz-label, .viz-row, .viz-row > span, .viz-bar, .viz-bar i, .viz-grid i, .viz-scene > i, .viz-tiles > b', A = box.querySelectorAll(SEL), B = tmp.querySelectorAll(SEL);
        [].forEach.call(A, function (a, k) { var b = B[k]; if (!b) return; a.className = b.className; if (b.getAttribute('style') != null) a.setAttribute('style', b.getAttribute('style'));
          if (b.dataset.t != null) { if (a.dataset.t !== b.dataset.t) { a.dataset.t = b.dataset.t; a.innerHTML = b.innerHTML; } else if (a.innerHTML !== b.innerHTML) a.innerHTML = b.innerHTML; }
          else if (!b.children.length && a.textContent !== b.textContent) a.textContent = b.textContent; });
      }
      box.dataset.frame = f;
    }
    var hl = m.tableAt ? m.tableAt[i] || [] : [];
    [].forEach.call(body.querySelectorAll('.more-table tr'), function (tr, k) { tr.classList.toggle('hl', hl.indexOf(k) >= 0); });
    var nx = body.querySelector('.more-next'), all = body.querySelector('.more-all'), pv = body.querySelector('.more-prev');
    if (nx) { nx.textContent = i >= n - 1 ? '↺ はじめから' : '▶ つぎへ（' + (i + 1) + ' / ' + n + '）'; nx.hidden = n < 2; all.hidden = i >= n - 1; }
    if (pv) pv.disabled = i <= 0;
    var cap = body.querySelector('.more-cap'); if (cap) { var c = moreCap(m, i); if (cap.textContent !== c) { cap.textContent = c; cap.classList.remove('pop'); void cap.offsetWidth; cap.classList.add('pop'); } }
    var no = body.querySelector('.more-stage-no'); if (no) no.textContent = '手順 ' + (i + 1) + ' / ' + n;
    var sk = body.querySelector('.more-seek'); if (sk) { sk.value = i; sk.setAttribute('aria-valuetext', '手順 ' + (i + 1) + ' / ' + n + '：' + moreCap(m, i)); }
    [].forEach.call(body.querySelectorAll('.more-ticks i'), function (t, k) { t.classList.toggle('done', k <= i); });
  }
  /* 字幕：図の 中に 出す 短い 説明（25字 まで）。caps が あれば それ、なければ 手順の 文から「式・答えの ある 文」を えらんで 短く する */
  function autoCap(t) {
    t = String(t || '').replace(/\s+/g, ' ').trim();
    var fit = function (x) { return x.length <= 25; };
    var ss = t.replace(/。/g, '。\n').split('\n').map(function (x) { return x.replace(/。$/, '').trim(); }).filter(Boolean);
    ss = ss.map(function (x) { var y = x.replace(/（[^（）]*）/g, '').replace(/\s+/g, ' ').trim(); return y.length >= 4 ? y : x; });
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
    return (k >= 6 ? x.slice(0, k) : x.slice(0, 23)) + '…';
  }
  function moreCap(m, i) { return (m.caps && m.caps[i]) || autoCap(m.steps[i]); }
  /* 自動で 再生：動画の ように、手順の 文と 図の こまを 1つずつ 自動で 進める。1手順は 文の 長さで 2.4〜7秒。最後で 止まる。
     ⏸／▶・◀ 1つ もどる・↺ はじめから。画面を はなれる・とじる・次の 問題 → 止まる。動きを減らす 設定では 出さない（全部の 手順を 動かさずに 出す） */
  var moreTimer = 0, morePlaying = false, moreCur = null, moreRate = 1; /* moreRate はテスト用（はやおくり） */
  /* 1手順の 時間：字幕（図の 中の 短い 文）の 長さで 決める＋下の 文の 長さを 少し。2.6〜8秒 */
  function moreDur(t, cap) { if (cap == null) cap = autoCap(t); return Math.max(2600, Math.min(8000, 1700 + 150 * String(cap).length + 20 * String(t || '').length)); }
  function moreProg(ms) {
    var bar = document.querySelector('#res-more-body .more-prog i'); if (!bar) return;
    bar.style.transition = 'none'; bar.style.width = '0%'; void bar.offsetWidth;
    if (ms > 0) { bar.style.transition = 'width ' + ms + 'ms linear'; bar.style.width = '100%'; }
  }
  function moreTick() {
    clearTimeout(moreTimer); moreTimer = 0;
    var m = moreCur; if (!morePlaying || !m) return;
    var ms = moreDur(m.steps[morePos], moreCap(m, morePos)) / moreRate; moreProg(ms);
    moreTimer = setTimeout(function () {
      if (!morePlaying || moreCur !== m) return;
      if (morePos >= m.steps.length - 1) { morePause(true); return; }
      moreSet(m, morePos + 1); moreFollow(); moreTick();
    }, ms);
  }
  function moreFollow() { var li = document.querySelectorAll('#res-more-body .more-steps li')[morePos]; if (li && li.scrollIntoView && morePos > 0) li.scrollIntoView({ block: 'nearest' }); }
  function morePlayBtn() {
    var b = document.querySelector('#res-more-body .more-play'); if (!b || !moreCur) return;
    var end = morePos >= moreCur.steps.length - 1;
    b.textContent = morePlaying ? '⏸ 止める' : end ? '▶ もう一度 再生' : morePos > 0 ? '▶ つづきを 再生' : '▶ 自動で 再生';
    b.setAttribute('aria-pressed', morePlaying ? 'true' : 'false'); b.classList.toggle('on', morePlaying);
    var row = document.querySelector('#res-more-body .more-play-row'); if (row) row.classList.toggle('playing', morePlaying);
  }
  function morePlay() {
    var m = moreCur; if (!m || moreStill()) return;
    if (morePos >= m.steps.length - 1) moreSet(m, 0);
    morePlaying = true; morePlayBtn(); moreTick();
  }
  function morePause(atEnd) { clearTimeout(moreTimer); moreTimer = 0; var was = morePlaying; morePlaying = false; if (!atEnd || !was) moreProg(0); morePlayBtn(); }
  document.addEventListener('visibilitychange', function () { if (document.hidden && morePlaying) morePause(); });
  function renderMore(p, open) {
    var d = $('res-more'), m = MORE[p.id], body = $('res-more-body');
    if (!m) { morePause(); moreCur = null; d.hidden = true; body.innerHTML = ''; return; }
    morePause(); moreCur = m;
    body.innerHTML = moreHTML(m); d.hidden = false; d.open = !!open;
    var after = function () { morePlayBtn(); if (morePlaying) moreTick(); };
    body.querySelector('.more-next').onclick = function () { SND.page(); moreSet(m, morePos >= m.steps.length - 1 ? 0 : morePos + 1); moreFollow(); if (morePos >= m.steps.length - 1) morePause(true); after(); };
    body.querySelector('.more-prev').onclick = function () { SND.tap(); moreSet(m, morePos - 1); after(); };
    body.querySelector('.more-restart').onclick = function () { SND.tap(); moreSet(m, 0); if (moreStill()) moreSet(m, m.steps.length - 1); after(); };
    body.querySelector('.more-all').onclick = function () { SND.tap(); morePause(); moreSet(m, m.steps.length - 1); after(); };
    body.querySelector('.more-play').onclick = function () { SND.tap(); if (morePlaying) morePause(); else morePlay(); };
    var sk = body.querySelector('.more-seek'), scr = body.querySelector('.more-screen');
    sk.oninput = function () { moreSet(m, +sk.value); after(); };
    scr.onclick = function () { if (moreStill()) return; SND.tap(); if (morePlaying) morePause(); else morePlay(); };
    scr.onkeydown = function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); scr.onclick(); } };
    var still = moreStill(), few = m.steps.length < 2; body.querySelector('.more-play-row').hidden = still || few; body.querySelector('.more-seekw').hidden = still || few;
    if (still && !m.viz) scr.hidden = true;
    if (!d._kw) { d._kw = 1; d.addEventListener('toggle', function () { if (!d.open && morePlaying) morePause(); }); }
    moreSet(m, still ? m.steps.length - 1 : 0); morePlayBtn();
  }
  function showResult(r) {
    var p = BY_ID[r.id], v = view(p), c = CAT[p.cat];
    $('res-mode').textContent = (r.mode === 'daily' ? '今日の1問 ' + r.date.replace(/-/g, '/') + '・' : r.mode === 'random' ? 'ランダム（' + RAND[r.level || 0].name + '）・' : '') + c.name + ' ' + p._no + '「' + p.title + '」';
    var mk = $('res-mark'); mk.textContent = r.ok ? (r.near ? 'おしい！（けたが 1つ ちがい）' : 'せいかい！') : r.pass ? 'パス' : 'ざんねん…'; mk.className = 'res-mark ' + (r.ok ? 'ok' : r.pass ? 'pass' : 'ng'); if (r.near) mk.style.fontSize = '24px'; else mk.style.fontSize = '';
    kyuSet('res-kyu', !r.ok ? (r.pass ? 'wink' : 'worried') : r.near ? 'happy' : r.stars >= 3 ? 'proud' : r.stars === 2 ? 'excited' : 'happy', r.ok ? 'cheer' : r.pass ? '' : 'flinch');
    $('res-stars').innerHTML = starsHTML(r.stars); $('res-stars').setAttribute('aria-label', 'ほし ' + r.stars);
    $('res-sub').textContent = 'じかん ' + timeStr(r.ms) + '・ヒント ' + r.hints + '・まちがい ' + r.miss;
    $('res-ans').innerHTML = answerHTML(p, v);
    $('res-ex').textContent = p.ex;
    renderMore(p, !r.ok);
    var md = $('res-model');
    if (p.kind === 'fermi') {
      var prod = p.model.reduce(function (a, m) { return a * m[1]; }, 1);
      md.innerHTML = '<div><span><b>考え方の 一例</b></span></div>' + p.model.map(function (m) { return '<div><span>' + esc(m[0]) + '</span></div>'; }).join('') + '<div><span>→ およそ</span><b>' + fmtNum(Number(prod.toPrecision(2))) + ' ' + esc(p.unit) + '</b></div>' + (p.truth ? '<div><span>実際の値（めやす）</span><b>約 ' + fmtNum(p.truth) + ' ' + esc(p.unit) + '</b></div>' : '');
      md.hidden = false;
    } else { md.hidden = true; md.innerHTML = ''; }
    var nx = r.mode === 'stage' ? nextOf(p) : null;
    $('btn-next').hidden = !nx && r.mode !== 'random'; $('btn-next').dataset.id = nx ? nx.id : '';
    $('btn-next').textContent = r.mode === 'random' ? 'つぎの ランダム' : 'つぎの問題';
    $('btn-res-list').textContent = r.mode === 'daily' ? 'タイトルへ' : r.mode === 'random' ? 'ステージへ' : '一覧へ';
    $('res-note').textContent = r.mode === 'daily' ? '今日の1問は 1日1回。あしたは 別の問題です。' + (store.streak.n > 1 ? '（' + store.streak.n + '日 つづけて 挑戦中）' : '') : r.ok ? '' : (r.pass ? 'パスした問題は クリアに なりません（★なし）。' : '') + (r.mode === 'random' ? 'この問題は 分野の 一覧からも 挑戦できます。' : 'この問題は 一覧から もう1度 挑戦できます。');
    show('scr-result');
  }
  function nextOf(p) {
    var c = CAT[p.cat], i = c.list.indexOf(p), j;
    for (j = i + 1; j < c.list.length; j++) if (isOpen(c, j) && !store.solved[c.list[j].id]) return c.list[j];
    for (j = 0; j < i; j++) if (isOpen(c, j) && !store.solved[c.list[j].id]) return c.list[j];
    return null;
  }
  function quit() { if (!cur) return; if (cur.mode === 'daily' && !cur.done) saveDailyProgress(); clearInterval(timer); var m = cur.mode, cat = cur.p.cat; cur = null; if (m === 'daily') goTitle(); else if (m === 'random') { renderChapters(); show('scr-chapters'); } else openList(cat); }
  function openDaily() {
    var d = todayDaily();
    if (d && d.done) { lastResult = { id: d.id, mode: 'daily', ok: d.ok, pass: !!d.pass, near: false, stars: d.stars, ms: d.ms, hints: d.hints, miss: d.miss, date: d.date, newBest: false }; showResult(lastResult); toast('今日の1問は もう 終わりました'); return; }
    startPuzzle(BY_ID[d ? d.id : dailyId(KD.jstDate())], 'daily');
  }

  /* ---------- 結果の画像 ---------- */
  var THEME = { bg: '#EEF2F7', line: '#DDE4EE', ink: '#18213A', sub: '#4A5672', accent: '#F5C21B', panel: '#FFFFFF' };
  function saveResultImage() {
    var r = lastResult; if (!r) return;
    var p = BY_ID[r.id], c = CAT[p.cat];
    var cv = KD.card({ game: GAME, mode: r.mode === 'daily' ? '今日の1問' : r.mode === 'random' ? 'ランダム' : 'ステージ', date: r.date, score: r.ok ? timeStr(r.ms) : '—', unit: r.ok ? ' でクリア' : ' ざんねん', stars: r.stars, starMax: 3,
      lines: [c.name + ' ' + p._no + '「' + p.title + '」', 'ヒント ' + r.hints + '・まちがい ' + r.miss, 'ぜんぶで ' + cleared() + ' / ' + ALL.length + ' 問クリア（★ ' + totalStars() + '）'], theme: THEME });
    return KD.save(cv, 'hirameki-' + r.date + '-' + p.id + '.png', GAME, GAME + ' ' + c.name + ' ' + p._no + ' ' + '★'.repeat(r.stars)).then(function (how) { if (how === 'download') toast('画像を 保存しました'); return how; });
  }
  function saveRecordImage() {
    var lines = CATS.slice(0, 5).map(function (c) { return c.name + '  ' + cleared(c.list) + ' / ' + c.list.length + '  ★' + totalStars(c.list); });
    var cv = KD.card({ game: GAME, mode: '記録', date: KD.jstDate(), score: cleared(), unit: ' / ' + ALL.length + ' 問', rank: ['★' + totalStars(), 'あつめた ほし'], lines: lines, theme: THEME });
    return KD.save(cv, 'hirameki-kiroku-' + KD.jstDate() + '.png', GAME, GAME + ' ' + cleared() + '問クリア ★' + totalStars()).then(function (how) { if (how === 'download') toast('画像を 保存しました'); return how; });
  }

  /* ---------- 記録 ---------- */
  function renderRecords() {
    $('rec-stars').textContent = '★ ' + totalStars();
    $('rec-stats').innerHTML = '<div><b>' + cleared() + '</b><span>クリア（全 ' + ALL.length + ' 問）</span></div><div><b>' + totalStars() + '</b><span>あつめた ★</span></div><div><b>' + store.streak.best + '</b><span>今日の1問 最長 連続日数</span></div>';
    var box = $('rec-list'); box.innerHTML = '';
    CATS.forEach(function (c) { box.appendChild(el('div', 'rec-row', '<div>' + c.name + '</div><span>' + cleared(c.list) + ' / ' + c.list.length + '</span><span class="st">★ ' + totalStars(c.list) + '</span>')); });
    $('btn-reset').textContent = '記録を 消す'; resetArmed = false;
    show('scr-records');
  }
  var resetArmed = false;

  /* ---------- 遊び方 ---------- */
  var HOWTO = [
    '<b>じっくり 考える 頭の体操</b>です。時間制限は ありません。<br>問題を 読んで、紙に書いても、だれかと 相談しても OK。',
    '答え方は 3つ。<br>・<b>えらぶ</b>（えらんでから「こたえる」）<br>・<b>数を入れる</b>（数字ボタン）<br>・<b>順番に ならべる</b>（名前を 順に タップ）',
    'こまったら <b>ヒント</b>（1問に 2つまで）。<br>ヒントと まちがいが 少ないほど <b>★</b> が 多く もらえます（最大 ★3）。<br>わからなければ <b>パス</b>で 答えと かいせつを 見られます（あとで また 挑戦できます）。',
    '答えたあとは <b>かいせつ</b>で なっとく。<b>くわしく</b>が ある 問題は、図と 手順で 1つずつ たしかめられます。<br><b>今日の1問</b>は 毎日 かわる 1日1回の 問題です。結果は 画像で 保存できます。'
  ];
  var howtoI = 0, howtoThen = null;
  function howtoRender() { $('howto-page').innerHTML = HOWTO[howtoI]; $('howto-dots').innerHTML = HOWTO.map(function (_, i) { return i === howtoI ? '<b>●</b>' : '●'; }).join(''); $('howto-next').textContent = howtoI === HOWTO.length - 1 ? 'はじめる' : 'つぎへ'; }
  function openHowto(then) { howtoI = 0; howtoThen = typeof then === 'function' ? then : null; howtoRender(); $('howto').hidden = false; }
  function closeHowto() { $('howto').hidden = true; if (!store.tutorial) { store.tutorial = true; save(); } var f = howtoThen; howtoThen = null; if (f) f(); }
  function firstTime(then) { if (store.tutorial) then(); else openHowto(then); }

  /* ---------- ボタン ---------- */
  $('btn-stage').onclick = function () { SND.tap(); firstTime(function () { renderChapters(); show('scr-chapters'); }); };
  $('btn-daily').onclick = function () { SND.tap(); firstTime(openDaily); };
  $('btn-records').onclick = function () { SND.tap(); renderRecords(); };
  $('btn-howto').onclick = function () { SND.tap(); openHowto(); };
  $('btn-sound').onclick = function () { store.settings.se = !store.settings.se; save(); renderTitle(); SND.tap(); };
  $('btn-bgm').onclick = function () { store.settings.bgm = !store.settings.bgm; save(); renderTitle(); SND.tap(); };
  $('btn-ch-back').onclick = function () { SND.tap(); goTitle(); };
  $('btn-list-back').onclick = function () { SND.tap(); renderChapters(); show('scr-chapters'); };
  $('btn-rec-back').onclick = function () { SND.tap(); goTitle(); };
  $('btn-quit').onclick = function () { SND.tap(); quit(); };
  $('p-sim').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button') : null; if (!b || !cur || !cur.sim) return;
    var c = SIMS[cur.p.id]; if (!c) return;
    if (b.id === 'sim-toggle') { cur.sim.open = !cur.sim.open; SND.tap(); renderSim(); return; }
    var act = b.dataset.act; if (!act) return;
    cur.sim.st = simAct(c, cur.sim.st, act, +b.dataset.i, +b.dataset.j); SND.tap(); renderSim();
  });
  $('btn-hint').onclick = useHint;
  $('btn-answer').onclick = submit;
  $('btn-pass').onclick = pass;
  $('btn-next').onclick = function () { SND.tap(); var r = lastResult; if (r && r.mode === 'random') { startRandom(r.level); return; } var p = BY_ID[$('btn-next').dataset.id]; if (p) startPuzzle(p, 'stage'); };
  RAND.forEach(function (_, i) { $('btn-rand-' + i).onclick = function () { SND.tap(); startRandom(i); }; });
  $('btn-res-list').onclick = function () { SND.tap(); var r = lastResult; cur = null; if (r && r.mode === 'stage') openList(BY_ID[r.id].cat); else if (r && r.mode === 'random') { renderChapters(); show('scr-chapters'); } else goTitle(); };
  $('btn-save').onclick = function () { SND.tap(); saveResultImage(); };
  $('btn-rec-save').onclick = function () { SND.tap(); saveRecordImage(); };
  $('btn-reset').onclick = function () {
    if (!resetArmed) { resetArmed = true; $('btn-reset').textContent = 'もう1度 押すと 消えます'; return; }
    var se = store.settings.se, bgm = store.settings.bgm; store = blank(); store.settings.se = se; store.settings.bgm = bgm; store.tutorial = true; save(); renderRecords(); toast('記録を 消しました');
  };
  $('howto-next').onclick = function () { SND.page(); if (howtoI < HOWTO.length - 1) { howtoI++; howtoRender(); } else closeHowto(); };
  $('howto-skip').onclick = function () { SND.tap(); closeHowto(); };

  /* ---------- キュッポ工房キット（なくても動く） ---------- */
  var K = window.KyuppoBrand = window.KyuppoBrand || {};
  function tutorialFromKit() { if ($('howto').hidden) openHowto(); }
  K.onTutorial = tutorialFromKit;
  if (/[?&]tutorial=1(&|$)/.test(location.search)) addEventListener('load', function () { setTimeout(function () { if (!K.ready && $('howto').hidden) tutorialFromKit(); }, 0); });

  /* テスト・デバッグ用 */
  window.Hirameki = {
    puzzles: ALL, cats: CATS, store: function () { return store; }, view: view, dailyId: dailyId, cur: function () { return cur; }, last: function () { return lastResult; },
    open: function (id, mode) { startPuzzle(BY_ID[id], mode || 'stage'); }, fmtNum: fmtNum, pickRandom: pickRandom, startRandom: startRandom, randPool: randPool, sims: SIMS, more: MORE, moreHTML: moreHTML, moreDur: moreDur, moreCap: moreCap, autoCap: autoCap, morePlaying: function () { return morePlaying; }, moreRate: function (r) { moreRate = r || 1; }, simStart: simStart, simAct: simAct
  };
  goTitle();
})();
