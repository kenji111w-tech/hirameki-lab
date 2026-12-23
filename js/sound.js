/* ひらめきラボ：効果音（WebAudio で その場で作る。音のファイルなし。考えるじゃまを しない しずかな音） */
(function () {
  'use strict';
  var ctx = null, master = null, muted = false;
  function ensure() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.4; master.connect(ctx.destination); } catch (e) { ctx = null; return null; }
    }
    return ctx;
  }
  function unlock() { var c = ensure(); if (c && c.state !== 'running') { try { c.resume(); } catch (e) {} } }
  ['pointerdown', 'touchend', 'keydown'].forEach(function (ev) { window.addEventListener(ev, unlock, { capture: true, passive: true }); });
  function tone(freq, dur, type, vol, delay, freq2) {
    var c = ctx; if (!c || muted || c.state !== 'running') return;
    var t0 = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t0);
    if (freq2) o.frequency.exponentialRampToValueAtTime(freq2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.03);
  }
  window.HiramekiSound = {
    unlock: unlock,
    setMuted: function (m) { muted = !!m; }, isMuted: function () { return muted; },
    state: function () { return ctx ? ctx.state : 'none'; },
    tap: function () { tone(660, 0.05, 'sine', 0.08); },
    pick: function () { tone(520, 0.07, 'triangle', 0.1); },
    hint: function () { tone(784, 0.12, 'sine', 0.12); tone(1175, 0.18, 'sine', 0.1, 0.09); },
    wrong: function () { tone(220, 0.16, 'sine', 0.16, 0, 180); },
    correct: function () { tone(659, 0.16, 'sine', 0.16); tone(880, 0.18, 'sine', 0.15, 0.11); tone(1319, 0.34, 'sine', 0.13, 0.22); },
    near: function () { tone(659, 0.16, 'sine', 0.14); tone(784, 0.24, 'sine', 0.12, 0.12); },
    star: function (i) { tone(1047 * Math.pow(1.19, i || 0), 0.14, 'triangle', 0.1, 0.35 + (i || 0) * 0.14); },
    page: function () { tone(440, 0.06, 'sine', 0.07); }
  };
})();
