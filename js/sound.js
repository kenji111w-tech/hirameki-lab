/* ひらめきラボ：効果音（WebAudio で その場で作る。音のファイルなし。考えるじゃまを しない しずかな音）
   設定書 v1 の 4つの 家族（master 0.45・どれも やわらかい サイン／三角）：
   ①UI＝短い 1〜2音（tap・pick・page）②よい＝上がる 2〜3音（hint・near）
   ③こまる＝低い 1音＋小さな ノイズ（wrong）④大きな ほめ＝ファンファーレ 1〜2秒（correct＋star。鳴る 間 BGM を 小さく）
   BGM（audio/lab.m4a「ひらめきの 小部屋」）は kyu-music.js。音 OFF＝ぜんぶ 消す／BGM OFF＝曲だけ 消す */
(function () {
  'use strict';
  var ctx = null, master = null, muted = false, bgmOn = true, duckUntil = 0, duckT = 0;
  function ensure() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}   // iOS：消音スイッチでも 鳴る
        ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.45; master.connect(ctx.destination);
      } catch (e) { ctx = null; return null; }
    }
    return ctx;
  }
  // iOS：電話・アラーム・ほかのアプリの音で 止まったら（suspended / interrupted）、次のタップで 戻す
  function unlock() { var c = ensure(); if (c && c.state !== 'running' && !document.hidden) { try { c.resume(); } catch (e) {} } }
  ['pointerdown', 'touchend', 'keydown'].forEach(function (ev) { window.addEventListener(ev, unlock, { capture: true, passive: true }); });
  function tone(freq, dur, type, vol, delay, freq2) {
    var c = ctx; if (!c || muted || c.state !== 'running') return;
    var t0 = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t0);
    if (freq2) o.frequency.exponentialRampToValueAtTime(freq2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.03);
  }
  function noise(dur, vol, f, delay) {
    var c = ctx; if (!c || muted || c.state !== 'running') return;
    var t0 = c.currentTime + (delay || 0), n = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
    s.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = f || 900; bp.Q.value = 0.9; g.gain.value = vol || 0.05;
    s.connect(bp); bp.connect(g); g.connect(master); s.start(t0);
  }

  /* ---- BGM ---- */
  var MUS = window.KyuMusic ? window.KyuMusic.create({ tracks: { lab: { url: 'audio/lab.m4a', len: 62.608696 } }, vol: 0.13, ctx: ensure }) : null;
  function bgmSync() {
    if (!MUS) return;
    MUS.setEnabled(!muted && bgmOn);
    MUS.duck(performance.now() < duckUntil);
  }
  function fanfare(sec) { duckUntil = performance.now() + sec * 1000; bgmSync(); clearTimeout(duckT); duckT = setTimeout(bgmSync, sec * 1000 + 30); }
  if (MUS) MUS.setTrack('lab');

  window.HiramekiSound = {
    unlock: unlock,
    ctx: function () { return ensure(); },
    setMuted: function (m) { muted = !!m; bgmSync(); }, isMuted: function () { return muted; },
    setBgm: function (on) { bgmOn = !!on; bgmSync(); }, bgmOn: function () { return bgmOn; },
    music: function () { return MUS ? MUS.info() : {}; },
    state: function () { return ctx ? ctx.state : 'none'; },
    tap: function () { tone(660, 0.05, 'sine', 0.08); },                                                    // ①
    pick: function () { tone(523, 0.07, 'triangle', 0.09); tone(784, 0.06, 'sine', 0.04, 0.03); },          // ①
    page: function () { tone(440, 0.06, 'sine', 0.07); tone(587, 0.07, 'sine', 0.05, 0.05); },              // ①
    hint: function () { tone(784, 0.12, 'sine', 0.11); tone(1175, 0.2, 'sine', 0.09, 0.09); },              // ② ぴん（ひらめき）
    near: function () { tone(659, 0.16, 'sine', 0.13); tone(784, 0.26, 'sine', 0.11, 0.12); fanfare(0.8); }, // ②
    wrong: function () { tone(262, 0.2, 'triangle', 0.12, 0, 220); noise(0.09, 0.035, 600); },             // ③ やさしく
    correct: function () {                                                                                   // ④ 1.3 秒
      [[659, 0], [880, 0.1], [1047, 0.2], [1319, 0.32]].forEach(function (a) { tone(a[0], 0.22, 'triangle', 0.12, a[1]); });
      [659, 880, 1319].forEach(function (f) { tone(f, 0.9, 'sine', 0.045, 0.42); });
      fanfare(2.3);
    },
    star: function (i) { tone(1047 * Math.pow(1.19, i || 0), 0.16, 'sine', 0.09, 0.5 + (i || 0) * 0.15); tone(2093 * Math.pow(1.19, i || 0), 0.1, 'sine', 0.025, 0.5 + (i || 0) * 0.15); }
  };
})();
