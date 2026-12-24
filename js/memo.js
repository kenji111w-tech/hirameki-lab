/* ✏️ メモ：問題の 上に 指・マウス・ペンで 書ける すきとおった メモ（計算の 書きつけ用）。保存は しない。
 *  ひらく：問題の 上に 書ける（問題は 下に 見える）。とじる：書いた ものは 見えた まま、さわっても 問題の 操作が できる（メモは 指を 通す）。
 *  次の 問題で 消える。道具：ペン／消しゴム／全部けす／とじる。Esc でも とじる。 */
(function (g) {
  'use strict';
  var body, box, cvs, ctx, bar, btn, tool = 'pen', on = false, drawn = false, dpr = 1, last = null, mid = null, pid = null;
  function $(id) { return document.getElementById(id); }
  function setup() {
    body = $('p-body'); box = $('memo'); cvs = $('memo-cv'); bar = $('memo-bar'); btn = $('btn-memo');
    if (!body || !box || !cvs) return false;
    ctx = cvs.getContext('2d');
    btn.onclick = function () { on ? close() : open(); };
    $('memo-pen').onclick = function () { setTool('pen'); };
    $('memo-eraser').onclick = function () { setTool('eraser'); };
    $('memo-clear').onclick = function () { clear(); };
    $('memo-close').onclick = function () { close(); };
    cvs.addEventListener('pointerdown', down); cvs.addEventListener('pointermove', move);
    cvs.addEventListener('pointerup', up); cvs.addEventListener('pointercancel', up); cvs.addEventListener('lostpointercapture', up);
    document.addEventListener('keydown', function (e) { if (on && e.key === 'Escape') close(); });
    return true;
  }
  /* キャンバスを 問題の 中身 全体（スクロール ぶんも）に 合わせる。大きさが 変わったら 書いた ものを 写す */
  function fit() {
    var w = body.clientWidth, h = Math.max(body.scrollHeight, body.clientHeight), r = Math.min(2, g.devicePixelRatio || 1);
    if (cvs.width === Math.round(w * r) && cvs.height === Math.round(h * r)) return;
    var old = null; if (drawn && cvs.width && cvs.height) { old = document.createElement('canvas'); old.width = cvs.width; old.height = cvs.height; old.getContext('2d').drawImage(cvs, 0, 0); }
    dpr = r; cvs.width = Math.round(w * r); cvs.height = Math.round(h * r); cvs.style.width = w + 'px'; cvs.style.height = h + 'px'; box.style.height = h + 'px';
    ctx.setTransform(1, 0, 0, 1, 0, 0); if (old) ctx.drawImage(old, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  }
  function setTool(t) { tool = t; $('memo-pen').setAttribute('aria-pressed', t === 'pen'); $('memo-eraser').setAttribute('aria-pressed', t === 'eraser'); box.dataset.tool = t; }
  function open() { if (!box && !setup()) return; on = true; box.hidden = false; box.classList.add('on'); bar.hidden = false; fit(); btn.setAttribute('aria-pressed', 'true'); btn.classList.add('on'); var sp = $('scr-play'); if (sp) sp.classList.add('memo-on'); }
  function close() { if (!box) return; on = false; up(); box.classList.remove('on'); bar.hidden = true; box.hidden = !drawn; btn.setAttribute('aria-pressed', 'false'); btn.classList.remove('on'); var sp = $('scr-play'); if (sp) sp.classList.remove('memo-on'); }
  function clear() { if (!ctx) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cvs.width, cvs.height); ctx.restore(); drawn = false; }
  function reset() { if (!box && !setup()) return; close(); clear(); box.hidden = true; setTool('pen'); }
  function pt(e) { var r = cvs.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function style() { ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over'; ctx.strokeStyle = '#2F4A8A'; ctx.lineWidth = tool === 'eraser' ? 22 : 3; }
  function down(e) { if (!on || pid !== null) return; e.preventDefault(); pid = e.pointerId; try { cvs.setPointerCapture(pid); } catch (x) {} last = mid = pt(e); style(); ctx.beginPath(); ctx.arc(last[0], last[1], ctx.lineWidth / 2, 0, Math.PI * 2); ctx.fillStyle = '#2F4A8A'; if (tool === 'pen') ctx.fill(); else { ctx.fill(); } drawn = true; }
  function move(e) {
    if (pid === null || e.pointerId !== pid) return; e.preventDefault();
    var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; if (!evs.length) evs = [e];
    style();
    evs.forEach(function (ev) { var p = pt(ev), m = [(last[0] + p[0]) / 2, (last[1] + p[1]) / 2]; ctx.beginPath(); ctx.moveTo(mid[0], mid[1]); ctx.quadraticCurveTo(last[0], last[1], m[0], m[1]); ctx.stroke(); last = p; mid = m; });
  }
  function up() { if (pid === null) return; if (last && mid) { style(); ctx.beginPath(); ctx.moveTo(mid[0], mid[1]); ctx.lineTo(last[0], last[1]); ctx.stroke(); } try { cvs.releasePointerCapture(pid); } catch (x) {} pid = null; }
  function empty() { if (!ctx || !cvs.width) return true; var d = ctx.getImageData(0, 0, cvs.width, cvs.height).data; for (var i = 3; i < d.length; i += 4) if (d[i]) return false; return true; }
  g.HiramekiMemo = { open: open, close: close, clear: clear, reset: reset, isOpen: function () { return on; }, isEmpty: empty, setup: setup };
})(window);
