#!/usr/bin/env node
/* すべての問題を 機械で確かめる： node tools/verify.js [-v]
 *  - 手作りの問題：check(H) が 総当たり・探索で出した答え（1つに決まらなければ 例外）＝ answer
 *  - 数列：規則から作った次の数 ＝ answer。「よくある かんたんな規則」(HL.seqFits) が 別の答えを出さない
 *  - 図形マトリクス・図形の並び：規則から作った答えが 選択肢に ちょうど1つ。属性ごとの よくある規則が 別の値を出さない
 *  - 仲間はずれ：性質のライブラリで 1つだけ ちがうものが 答えだけ
 *  - 概算：モデルの かけ算 ≒ 答え。選択肢は 10倍きざみで、いちばん近いのが 答え
 *  - 共通：ID が ちがう・文章・ヒント1〜2・解説あり・選択肢に 同じものがない・正解が ちょうど1つ */
'use strict';
const path = require('path'), fs = require('fs');
const root = path.join(__dirname, '..');
require(path.join(root, 'js/engine.js'));
fs.readdirSync(path.join(root, 'js/puzzles')).filter(f => f.endsWith('.js')).sort().forEach(f => require(path.join(root, 'js/puzzles', f)));
require(path.join(root, 'js/sims.js'));
require(path.join(root, 'js/explain.js'));
require(path.join(root, 'js/explain2.js'));
require(path.join(root, 'js/explain3.js'));
require(path.join(root, 'js/explain4.js'));
require(path.join(root, 'js/explain5.js'));
require(path.join(root, 'js/explain6.js'));
require(path.join(root, 'js/explain7.js'));
require(path.join(root, 'js/explain8.js'));
require(path.join(root, 'js/explain9.js'));
require(path.join(root, 'js/explain10.js'));
require(path.join(root, 'js/explain11.js'));
require(path.join(root, 'js/explain12.js'));
require(path.join(root, 'js/explain-auto.js'));
require(path.join(root, 'js/explain-caps.js'));
const H = globalThis.HL, P = globalThis.HIRAMEKI.puzzles;
const verbose = process.argv.includes('-v');
const CATS = ['seq', 'matrix', 'logic', 'scale', 'move', 'lateral', 'math', 'fermi'];
let ng = 0; const ids = {}, count = {}, t0 = Date.now();
function fail(p, msg) { ng++; console.log('NG  ' + p.id + '  ' + msg); }
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

for (const p of P) {
  const errs = [];
  const E = m => errs.push(m);
  if (ids[p.id]) E('ID が 重なっている'); ids[p.id] = 1;
  if (!CATS.includes(p.cat)) E('cat が 不明: ' + p.cat);
  if (![1, 2, 3].includes(p.diff)) E('diff は 1〜3');
  if (!p.title) E('title なし');
  if (!p.ex || p.ex.length < 8) E('解説なし');
  if (!Array.isArray(p.hints) || p.hints.length < 1 || p.hints.length > 2) E('ヒントは 1〜2');
  if (/IQ/i.test(JSON.stringify([p.title, p.q, p.ex, p.hints]))) E('「IQ」という言葉は 使わない');
  try {
    const kind = p.kind || 'hand';
    if (kind === 'seq') {
      const t = H.seq(p.rule, p.show + 1), ans = t[p.show], shown = t.slice(0, p.show);
      if (p.answer !== ans) E('answer ' + p.answer + ' ≠ 規則の次の数 ' + ans);
      if (!Number.isInteger(ans) || ans < 0 || ans > 999999) E('答えが 入力できない数');
      const fits = H.seqFits(shown), bad = fits.filter(f => f.next !== ans);
      if (bad.length) E('別の かんたんな規則でも 読める: ' + bad.map(f => f.name + '→' + f.next).join(', '));
      if (verbose) console.log('    ' + p.id, shown.join(','), '→', ans, fits.map(f => f.name).join('/'));
    } else if (kind === 'matrix') {
      const m = H.matrix(p);
      const keys = m.choices.map(H.tileKey);
      if (new Set(keys).size !== keys.length) E('選択肢が 重なっている');
      if (keys.filter(k => k === H.tileKey(m.ans)).length !== 1 || keys[m.answer] !== H.tileKey(m.ans)) E('正解の選択肢が ちょうど1つ ではない');
      if (m.choices.length !== 6) E('選択肢が 6つ ではない');
      if (m.full.some(t => t.p != null && t.q != null && t.p === t.q)) E('黒い点と 白い点が 重なるマスがある');
      if (m.full.some(t => t.n != null && !(t.n >= 1 && t.n <= 6))) E('個数が 1〜6 から はみ出す マスがある');
      for (const k of Object.keys(p.attrs)) {
        const g = [0, 1, 2].map(r => [0, 1, 2].map(c => m.full[r * 3 + c][k]));
        const mod = (k === 'r' || k === 'p' || k === 'q') ? 8 : 0;
        const fits = H.matrixFits(g, mod);
        if (p.attrs[k][0] !== 'const' && !fits.length) E('属性 ' + k + ' が ライブラリの どの規則でも 読めない');
        const bad = fits.filter(f => f.v !== m.ans[k]);
        if (bad.length) E('属性 ' + k + ' が 別の規則でも 読める: ' + bad.map(f => f.name + '→' + f.v).join(', '));
      }
    } else if (kind === 'figseq') {
      const m = H.figseq(p);
      const keys = m.choices.map(H.tileKey);
      if (new Set(keys).size !== keys.length) E('選択肢が 重なっている');
      if (keys.filter(k => k === H.tileKey(m.ans)).length !== 1 || keys[m.answer] !== H.tileKey(m.ans)) E('正解の選択肢が ちょうど1つ ではない');
      if (m.choices.length !== 4) E('選択肢が 4つ ではない');
      if (m.tiles.concat([m.ans]).some(t => t.p != null && t.q != null && t.p === t.q)) E('黒い点と 白い点が 重なる図がある');
      if (m.tiles.concat([m.ans]).some(t => t.n != null && !(t.n >= 1 && t.n <= 6))) E('個数が 1〜6 から はみ出す 図がある');
      for (const k of Object.keys(p.attrs)) {
        const vals = m.tiles.map(t => t[k]);
        const mod = (k === 'r' || k === 'p' || k === 'q') ? 8 : 0;
        const fits = H.figseqFits(vals, mod);
        if (!fits.length) E('属性 ' + k + ' が どの規則でも 読めない');
        const bad = fits.filter(f => f.v !== m.ans[k]);
        if (bad.length) E('属性 ' + k + ' が 別の規則でも 読める: ' + bad.map(f => f.name + '→' + f.v).join(', '));
      }
    } else if (kind === 'oddnum') {
      const res = H.oddOut(p.nums);
      const idxs = new Set(Object.values(res));
      if (res[p.prop] !== p.answer) E('性質「' + p.prop + '」で 1つだけ ちがうのは ' + res[p.prop] + '（answer ' + p.answer + '）');
      if (idxs.size !== 1) E('ほかの性質でも 仲間はずれが 作れる: ' + JSON.stringify(res));
      if (new Set(p.nums).size !== p.nums.length) E('同じ数がある');
    } else if (kind === 'oddfig') {
      const lone = new Set();
      const ks = Object.keys(p.tiles[0]);
      for (const k of ks) {
        const cnt = {}; p.tiles.forEach(t => { cnt[t[k]] = (cnt[t[k]] || 0) + 1; });
        const vs = Object.keys(cnt);
        if (vs.length === p.tiles.length) continue; // 全部ちがう → 手がかりにならない
        p.tiles.forEach((t, i) => { if (cnt[t[k]] === 1) lone.add(i); });
      }
      if (!(lone.size === 1 && lone.has(p.answer))) E('1つだけ ちがうタイルが 答えだけ ではない: ' + [...lone]);
      if (new Set(p.tiles.map(H.tileKey)).size !== p.tiles.length) E('同じタイルがある');
    } else if (kind === 'fermi') {
      const prod = p.model.reduce((a, m) => a * m[1], 1);
      const ratio = prod / p.value;
      if (ratio < 0.5 || ratio > 2) E('モデルの積 ' + prod + ' と 答え ' + p.value + ' が はなれている');
      for (let i = 1; i < p.choices.length; i++) if (Math.abs(p.choices[i] / p.choices[i - 1] - 10) > 1e-9) E('選択肢が 10倍きざみ ではない');
      let best = 0; p.choices.forEach((c, i) => { if (Math.abs(Math.log10(c / prod)) < Math.abs(Math.log10(p.choices[best] / prod))) best = i; });
      if (best !== p.answer || p.choices[p.answer] !== p.value) E('いちばん近い選択肢 ' + best + ' ≠ answer ' + p.answer);
      if (p.truth) { const r = p.truth / p.value; if (r < 0.34 || r > 3) E('実際の値 ' + p.truth + ' と けたが ちがう'); }
      if (!p.q || !p.unit) E('q / unit なし');
    } else {
      if (!p.q || p.q.length < 15) E('問題文なし');
      if (typeof p.check !== 'function') E('check なし');
      else {
        const v = p.check(H);
        if (p.type === 'choice') {
          const keys = p.keys || p.choices;
          if (new Set(p.choices).size !== p.choices.length || new Set(keys).size !== keys.length) E('選択肢が 重なっている');
          const hit = keys.map((k, i) => String(k) === String(v) ? i : -1).filter(i => i >= 0);
          if (hit.length !== 1) E('check の答え「' + v + '」が 選択肢に ちょうど1つ ではない');
          else if (hit[0] !== p.answer) E('answer ' + p.answer + ' ≠ check の答え ' + hit[0] + '（' + v + '）');
        } else if (p.type === 'number') {
          if (v !== p.answer) E('answer ' + p.answer + ' ≠ check の答え ' + v);
          if (!Number.isInteger(p.answer) || p.answer < 0) E('答えが 入力できない数');
        } else if (p.type === 'order') {
          const ord = p.answer.map(i => p.items[i]);
          if (!eq(ord, v)) E('answer ' + ord + ' ≠ check の答え ' + v);
          if (new Set(p.answer).size !== p.items.length) E('order の answer が 並べかえ ではない');
        } else E('type が 不明: ' + p.type);
      }
    }
  } catch (e) { E('例外: ' + e.message); }
  if (errs.length) errs.forEach(m => fail(p, m));
  else { count[p.cat] = count[p.cat] || { hand: 0, family: 0 }; count[p.cat][(p.kind && p.kind !== 'fermi') ? 'family' : 'hand']++; if (verbose) console.log('OK  ' + p.id + '  ' + p.title); }
}
/* ---------- 「くわしく」（js/explain.js）：id が ある・形が 正しい・中身が ある ---------- */
{
  const MORE = globalThis.HIRAMEKI.more || {}, X = { id: 'くわしく' };
  for (const id of Object.keys(MORE)) {
    const m = MORE[id], bad = [];
    if (!ids[id]) bad.push('問題が ない');
    if (!Array.isArray(m.steps) || m.steps.length < 2 || m.steps.some(t => typeof t !== 'string' || t.length < 6)) bad.push('steps は 2つ以上の 文');
    if (m.idea != null && typeof m.idea !== 'string') bad.push('idea は 文');
    if (m.note != null && typeof m.note !== 'string') bad.push('note は 文');
    if (m.table && !(Array.isArray(m.table) && m.table.length >= 2 && m.table.every(r => Array.isArray(r) && r.length === m.table[0].length && r.every(c => typeof c === 'string')))) bad.push('table は 同じ 列数の 文字の 表');
    if (m.bars && !(Array.isArray(m.bars) && m.bars.every(b => typeof b[0] === 'string' && Array.isArray(b[1]) && b[1].every(s => typeof s[0] === 'string' && s[1] > 0)))) bad.push('bars の 形');
    if (m.tableAt && !(m.table && Array.isArray(m.tableAt) && m.tableAt.length === (m.steps || []).length && m.tableAt.every(a => Array.isArray(a) && a.every(k => Number.isInteger(k) && k >= 1 && k < m.table.length)))) bad.push('tableAt は steps と 同じ 数・table の 行の 番号');
    if (m.viz) {
      const z = m.viz;
      if (!['bars', 'grid', 'scene', 'tiles'].includes(z.type) || !Array.isArray(z.frames) || !z.frames.length) bad.push('viz の type / frames');
      else {
        if (z.at && !(z.at.length === (m.steps || []).length && z.at.every(f => Number.isInteger(f) && f >= 0 && f < z.frames.length))) bad.push('viz.at は steps と 同じ 数・frames の 番号');
        if (!z.at && z.frames.length !== (m.steps || []).length) bad.push('viz.at が ないなら frames は steps と 同じ 数');
        for (const f of z.frames) {
          if (typeof f.label !== 'string') bad.push('viz の label');
          if (z.type === 'scene' && !(Array.isArray(z.box) && z.box[0] > 0 && z.box[1] > 0 && f.items && typeof f.items === 'object' && Object.keys(f.items).every(k => { const it = f.items[k]; return Array.isArray(it) && it.length >= 5 && it.slice(0, 4).every(Number.isFinite) && it[2] > 0 && it[3] > 0 && (it[6] ? (it[0] + it[2] / 2 >= 0 && it[0] + it[2] / 2 <= z.box[0] && it[1] + it[3] / 2 >= 0 && it[1] + it[3] / 2 <= z.box[1]) : (it[0] >= -0.01 && it[1] >= -0.01 && it[0] + it[2] <= z.box[0] + 0.01 && it[1] + it[3] <= z.box[1] + 0.01)); }))) bad.push('scene の items（[x, y, 幅, 高さ, 文字, class…]・box の 中）');
          if (z.type === 'tiles' && !(Array.isArray(f.cells) && f.cells.length >= 2 && f.cells.every(t => t === null || (t && typeof t === 'object')) && (!f.hl || f.hl.every(k => k >= 0 && k < f.cells.length)) && (!f.tags || f.tags.length === f.cells.length))) bad.push('tiles の cells / hl / tags');
          if (z.type === 'grid' && !(f.n >= 1 && f.n <= 100 && f.key >= 0 && f.key <= f.n)) bad.push('grid の n / key');
          if (z.type === 'bars' && !(z.max > 0 && Array.isArray(f.rows) && f.rows.length && f.rows.every(r => typeof r[0] === 'string' && Array.isArray(r[1]) && r[1].every(s => typeof s[0] === 'string' && s[1] >= 0) && r[1].reduce((a, s) => a + s[1], 0) <= z.max + 1e-9))) bad.push('bars の rows（量の 合計は max まで）');
        }
      }
    }
    if (m.caps != null && !(Array.isArray(m.caps) && m.caps.length === (m.steps || []).length && m.caps.every(c => c === null || (typeof c === 'string' && c.length >= 2 && c.length <= 25)))) bad.push('caps（字幕）は steps と 同じ 数・25字 まで（null は 自動）');
    (m.steps || []).forEach((t, i) => { if (m.caps && m.caps[i]) return; const inf = {}, c = globalThis.HIRAMEKI.autoCap(t, inf); if (inf.cut) bad.push('字幕が「…」で 切れる（explain-caps.js に 書く）：手順 ' + i + '「' + c + '」'); else if (c.length > 33) bad.push('字幕が 長い：手順 ' + i); });
    Object.keys(m).forEach(k => { if (!['idea', 'steps', 'table', 'bars', 'note', 'viz', 'tableAt', 'caps'].includes(k)) bad.push('知らない 項目 ' + k); });
    if (/IQ/i.test(JSON.stringify(m))) bad.push('「IQ」という言葉は 使わない');
    bad.forEach(b => fail(X, id + '：' + b));
  }
  const per = {}; for (const p of P) { per[p.cat] = per[p.cat] || [0, 0]; per[p.cat][1]++; if (MORE[p.id]) per[p.cat][0]++; }
  const BASIC = globalThis.HIRAMEKI.moreBasic || {}, perB = {}; for (const p of P) if (BASIC[p.id]) perB[p.cat] = (perB[p.cat] || 0) + 1;
  for (const p of P) if (!MORE[p.id]) fail(X, p.id + '：くわしく が ない（どの 問題にも 要る）');
  console.log('くわしく：' + Object.keys(MORE).length + ' 問（自動 ' + Object.keys(globalThis.HIRAMEKI.moreAuto || {}).length + '・かいせつから 仮 ' + Object.keys(BASIC).length + '）　' + CATS.map(c => c + ' ' + (per[c][0] - (perB[c] || 0)) + '+仮' + (perB[c] || 0) + '/' + per[c][1]).join('・'));
}

/* ---------- 今日の1問の わりあてが 動いていないか（tests/daily_golden.json と くらべる） ----------
 * 書き直す：node tools/verify.js --daily-golden（新しい since の期を 足したときだけ。前の期の日は 変わらないことを 先に確かめる） */
(function () {
  const gp = path.join(root, 'tests/daily_golden.json');
  const eras = [...new Set(P.map(p => p.since || H.DAILY_FIRST))].sort();
  const dayStr = i => new Date(Date.parse(H.DAILY_FIRST + 'T00:00:00Z') + i * 864e5).toISOString().slice(0, 10);
  const days = {}; for (let i = 0; i < 800; i++) days[dayStr(i)] = H.dailyId(P, dayStr(i));
  const D = { id: 'daily' };
  // 1) 期の区切りより前の日は、あとの期の問題を 全部 ぬいても 同じ
  eras.slice(1).forEach(e => { const older = P.filter(p => (p.since || H.DAILY_FIRST) < e); for (let i = 0; dayStr(i) < e; i++) if (H.dailyId(older, dayStr(i)) !== days[dayStr(i)]) { fail(D, e + ' より前の日 ' + dayStr(i) + ' が 新しい問題で 変わる'); break; } });
  // 2) 2つ目の期からは 1周の間 同じ問題が 出ない・2日つづけて 同じに ならない
  const lastEra = eras[eras.length - 1];
  if (lastEra !== H.DAILY_FIRST) { const seen = {}; let n = 0; for (let i = 0; i < 800 && n < P.length; i++) { const d = dayStr(i); if (d < lastEra) continue; if (seen[days[d]]) { fail(D, d + ' で 1周の とちゅうに 同じ問題 ' + days[d]); break; } seen[days[d]] = 1; n++; } }
  for (let i = 1; i < 800; i++) if (dayStr(i) >= (eras[1] || '9999') && days[dayStr(i)] === days[dayStr(i - 1)]) fail(D, dayStr(i) + ' が 前の日と 同じ問題');
  // 3) 保存してある わりあてと 同じ（保存したときに なかった期の 開始日より 前の日は 全部）
  if (process.argv.includes('--daily-golden')) {
    if (fs.existsSync(gp)) { const old = JSON.parse(fs.readFileSync(gp, 'utf8')); const cut = eras.find(e => !old.eras.includes(e)) || (process.argv.includes('--force') ? '' : '9999'); for (const d in old.days) if (d < cut && old.days[d] !== days[d]) { console.log('NG  前の期の日 ' + d + ' が 変わるので 書き直さない（' + old.days[d] + ' → ' + days[d] + '）'); process.exit(1); } }
    fs.writeFileSync(gp, JSON.stringify({ eras, count: P.length, days }, null, 0).replace(/","/g, '",\n"') + '\n'); console.log('tests/daily_golden.json を 書きました（' + eras.join(' / ') + '）');
  } else if (!fs.existsSync(gp)) fail(D, 'tests/daily_golden.json が ない（--daily-golden で 作る）');
  else {
    const old = JSON.parse(fs.readFileSync(gp, 'utf8'));
    const cut = eras.find(e => !old.eras.includes(e)) || '9999';
    let bad = 0, first = '';
    for (const d in old.days) if (d < cut && old.days[d] !== days[d]) { bad++; first = first || d + '：' + old.days[d] + ' → ' + days[d]; }
    if (bad) fail(D, '今日の1問の わりあてが ' + bad + '日ぶん 変わった（' + first + '）。問題を 足すときは 新しい since（公開日より 先の日）を つける。わざと 変えたなら --daily-golden --force');
    else if (cut !== '9999') fail(D, '新しい期 ' + cut + ' が ある。前の日は 同じ。node tools/verify.js --daily-golden で 保存しなおす');
  }
  console.log('今日の1問：期 ' + eras.join(' / ') + '・' + H.DAILY_FIRST + ' → ' + days[H.DAILY_FIRST]);
})();
console.log('\n分野ごとの数（手作り / 規則から作る）');
let tot = 0, hand = 0;
for (const c of CATS) { const k = count[c] || { hand: 0, family: 0 }; tot += k.hand + k.family; hand += k.hand; console.log('  ' + c.padEnd(8) + String(k.hand).padStart(4) + ' /' + String(k.family).padStart(4)); }
console.log('\n' + P.length + ' 問中 ' + (P.length - new Set([]).size - 0) + ' 問を確かめ、NG ' + ng + ' 件。OK ' + tot + ' 問（手作り ' + hand + '）。' + (Date.now() - t0) + 'ms');
process.exit(ng ? 1 : 0);
