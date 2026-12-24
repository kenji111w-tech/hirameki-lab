#!/usr/bin/env python3
"""キュッポのひらめきラボ の テスト（Playwright）。 python3 tests/test_hirameki.py [--no-shots]
自分で 127.0.0.1 に サーバーを立て、終わったら それだけ 止める。キットは 手元の kenji111w-tech.github.io/kit を使う。"""
import functools, http.server, json, os, socketserver, subprocess, sys, threading, time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kyuppo_kit_pw
kyuppo_kit_pw.install()
from playwright.sync_api import sync_playwright

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
PARENT = os.path.dirname(REPO)
NAME = os.path.basename(REPO)
SHOTS = os.path.join(REPO, "shots")
TAKE = "--no-shots" not in sys.argv
KEY = "hirameki.v1"
results, page_errors = [], []


def ok(cond, name, detail=""):
    results.append((name, bool(cond)))
    print(("  OK  " if cond else "  NG  ") + name + (("  … " + str(detail)) if detail and not cond else ""), flush=True)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header("Cache-Control", "no-store"); super().end_headers()


def start_server():
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=PARENT))
    srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, "http://127.0.0.1:%d/%s/" % (srv.server_address[1], NAME)


SEEN = json.dumps({"tutorial": True})
def clock(iso):  # 端末の時計を その時刻に（Date.now だけ ずらす）
    return "(()=>{const t=Date.parse(%s), n=Date.now.bind(Date), off=t-n(); Date.now=()=>n()+off;})();" % json.dumps(iso)

def page(b, base, w=390, h=844, storage=SEEN, init=None, query="", kit=True):
    ctx = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=1, has_touch=True, locale="ja-JP", timezone_id="Asia/Tokyo", accept_downloads=True)
    if not kit:
        ctx.route(kyuppo_kit_pw.PATTERN, lambda r: r.abort())
    if storage is not None:
        ctx.add_init_script("try{ if(!sessionStorage.getItem('__s')){ localStorage.setItem(%s,%s); sessionStorage.setItem('__s','1'); } }catch(e){}" % (json.dumps(KEY), json.dumps(storage)))
    if init: ctx.add_init_script(init)
    pg = ctx.new_page()
    pg.on("pageerror", lambda e: page_errors.append("%s: %s" % (pg.url, e)))
    def con(m):
        if m.type == "error" and not (not kit and "kenji111w-tech.github.io/kit" in ((m.location or {}).get("url", ""))): page_errors.append("console: " + m.text)
    pg.on("console", con)
    pg.goto(base + query); pg.wait_for_selector("#scr-title:not([hidden])"); pg.wait_for_timeout(350)
    return ctx, pg

def shot(pg, name, full=False):
    if TAKE:
        os.makedirs(SHOTS, exist_ok=True); pg.screenshot(path=os.path.join(SHOTS, name), full_page=full)

def stored(pg): return pg.evaluate("JSON.parse(localStorage.getItem('hirameki.v1')||'null')")
def visible(pg, sel): return pg.evaluate("(s)=>{const e=document.querySelector(s);return !!e&&!e.hidden&&e.getClientRects().length>0}", sel)
def no_overflow(pg): return pg.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 0.5")

# 正しい答えを 画面の操作で 入れる（wrong=True なら わざと まちがえる）
ANSWER_JS = """(wrong) => {
  const c = Hirameki.cur(), v = c.v;
  if (v.type === 'choice') { let i = v.answer; if (wrong) { i = v.choices.map((_, k) => k).filter(k => k !== v.answer && c.bad.indexOf(k) < 0 && (!v.fermi || Math.abs(k - v.answer) >= 2))[0]; }
    document.querySelector('#p-ans .choice[data-i="' + i + '"]').click(); }
  else if (v.type === 'order') { const a = wrong ? v.answer.slice().reverse() : v.answer; a.forEach(i => document.querySelector('#p-ans .order-pool .chip[data-i="' + i + '"]').click()); }
  else { const s = wrong ? String(v.answer + 1) : (c.p.digits ? ('000000' + v.answer).slice(-c.p.digits) : String(v.answer)); document.querySelector('#p-ans .key[data-k="C"]').click(); s.split('').forEach(k => document.querySelector('#p-ans .key[data-k="' + k + '"]').click()); }
  document.getElementById('btn-answer').click();
}"""
def answer(pg, wrong=False): pg.evaluate(ANSWER_JS, wrong)

STAMP_JS = """() => {
  const s = document.querySelector('.kyb-stamp'); if (!s) return ['刻印なし'];
  if (s.classList.contains('kyb-hide') || getComputedStyle(s).opacity === '0') return [];
  const r = s.getBoundingClientRect(), bad = [];
  document.querySelectorAll('button,a').forEach(e => {
    if (!e.getClientRects().length || e.closest('.kyb-bar') || e.closest('.kyb-stamp')) return;
    const dt = e.closest('details'); if (dt && !dt.open && !e.closest('summary')) return;  /* とじた details の 中は 見えない（Chrome は 位置だけ 返す） */
    let p = e; while (p) { if (p.hidden) return; p = p.parentElement; }
    const q = e.getBoundingClientRect(); if (!q.width || !q.height) return;
    if (q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top) bad.push(e.id || e.className);
  });
  return bad;
}"""


def main():
    t0 = time.time()
    # ---- 問題の検証（node） ----
    r = subprocess.run(["node", os.path.join(REPO, "tools", "verify.js")], capture_output=True, text=True)
    ok(r.returncode == 0 and "NG 0 件" in r.stdout, "node tools/verify.js：全問 OK", r.stdout[-400:])
    srv, base = start_server()
    try:
        with sync_playwright() as p:
            b = p.chromium.launch()
            # ---- 1. 読みこみ・タイトル ----
            ctx, pg = page(b, base, storage=None)
            ok("キュッポのひらめきラボ" in pg.title(), "タイトル")
            ok(pg.get_attribute('meta[name="kyuppo-game"]', "content") == "hirameki-lab" and pg.locator("#other-games-slot").count() == 1, "kyuppo-game の meta・#other-games-slot")
            ok(pg.get_attribute("html", "data-kyu-theme") == "bright", "明るいテーマ")
            n_all = pg.evaluate("Hirameki.puzzles.length")
            ok(n_all >= 120, "問題が 120問以上（%d）" % n_all)
            ok(str(n_all) in pg.inner_text("#stage-sub"), "ステージのボタンに 問題数")
            ok(pg.locator(".kyb-bar").count() >= 1 and pg.locator(".kyb-stamp").count() == 1, "キットの帯と 刻印が出る")
            man = pg.evaluate("fetch('manifest.webmanifest').then(r=>r.json())")
            ok(man["display"] == "standalone" and {"192x192", "512x512"} <= {i["sizes"] for i in man["icons"]}, "manifest")
            ok(all(pg.evaluate("fetch('icons/icon-%d.png').then(r=>r.status)" % n) == 200 for n in (180, 192, 512)), "アイコン 180/192/512")
            shot(pg, "390x844-title.png")
            # はじめて → 遊び方が出てから 分野えらびへ
            pg.click("#btn-stage"); ok(visible(pg, "#howto"), "はじめての ステージ：遊び方が出る")
            for _ in range(4): pg.click("#howto-next")
            ok(not visible(pg, "#howto") and visible(pg, "#scr-chapters"), "遊び方を 終えると 分野えらび")
            ok(stored(pg)["tutorial"] is True, "遊び方を 見た印が 残る")
            ok(pg.locator("#ch-list .ch").count() == 8, "分野が 8つ")
            shot(pg, "390x844-chapters.png")
            pg.click('.ch[data-cat="logic"]'); ok(visible(pg, "#scr-list"), "問題の一覧")
            cells = pg.locator("#q-grid .q-cell")
            ok(cells.count() >= 20 and cells.nth(0).is_enabled() and cells.nth(2).is_enabled() and cells.nth(3).is_disabled(), "はじめは 3問だけ ひらいている")
            shot(pg, "390x844-list.png")
            # ---- 2. えらぶ問題：まちがい → 正解 ----
            cells.nth(0).click(); ok(visible(pg, "#scr-play"), "問題の画面")
            pg.wait_for_timeout(600); ok(pg.evaluate("document.querySelector('.kyb-stamp').classList.contains('kyb-hide')"), "問題の間は 刻印を隠す")
            ok(pg.locator("#btn-answer").is_disabled(), "えらぶ前は「こたえる」を 押せない")
            ok(len(pg.inner_text("#p-q")) > 30, "問題文が 出る")
            shot(pg, "390x844-question.png")
            answer(pg, wrong=True)
            ok(visible(pg, "#scr-play") and "ちがう" in pg.inner_text("#p-msg") and pg.evaluate("Hirameki.cur().miss") == 1, "まちがい：もう1度 考えられる")
            ok(pg.locator("#p-ans .choice.bad").count() == 1, "まちがえた選択肢は 消える")
            answer(pg)
            ok(visible(pg, "#scr-result") and "せいかい" in pg.inner_text("#res-mark"), "正解 → こたえ合わせ")
            ok(pg.get_attribute("#res-stars", "aria-label") == "ほし 2", "まちがい1回で ★2")
            ok(len(pg.inner_text("#res-ex")) > 20 and len(pg.inner_text("#res-ans")) >= 1, "こたえと かいせつが 出る")
            s = stored(pg); first = pg.evaluate("Hirameki.last().id")
            ok(s["solved"][first]["stars"] == 2, "記録に ★2 が 残る")
            shot(pg, "390x844-explanation.png", full=True)
            ok(pg.evaluate(STAMP_JS) == [], "こたえ合わせ：刻印が ボタンに 重ならない", pg.evaluate(STAMP_JS))
            # ---- 3. つぎの問題・ヒント ----
            pg.click("#btn-next"); ok(visible(pg, "#scr-play") and pg.evaluate("Hirameki.cur().p.id") != first, "つぎの問題へ")
            pg.click("#btn-hint"); ok(pg.locator("#p-hints .hint").count() == 1, "ヒント1 が出る")
            nh = pg.evaluate("Hirameki.cur().p.hints.length")
            if nh == 2: pg.click("#btn-hint")
            ok(pg.locator("#p-hints .hint").count() == nh and pg.locator("#btn-hint").is_disabled(), "ヒントは 用意した数まで")
            answer(pg); ok(pg.get_attribute("#res-stars", "aria-label") == "ほし %d" % (3 - nh), "ヒント %d つで ★%d" % (nh, 3 - nh))
            pg.click("#btn-res-list"); ok(visible(pg, "#scr-list") and pg.locator("#q-grid .q-cell.done").count() == 2, "一覧に クリアの印")
            ok(pg.locator("#q-grid .q-cell").nth(4).is_enabled() and pg.locator("#q-grid .q-cell").nth(5).is_disabled(), "2問クリア → 5問目まで ひらく")
            # ---- 4. あきらめる（答えを見る） ----
            pg.locator("#q-grid .q-cell").nth(2).click(); pid = pg.evaluate("Hirameki.cur().p.id")
            ok(visible(pg, "#btn-pass") and "パス" in pg.inner_text("#btn-pass"), "「パス」は はじめから 出ている")
            answer(pg, wrong=True); answer(pg, wrong=True)
            ok(visible(pg, "#scr-play") and pg.evaluate("Hirameki.cur().miss") == 2 and "パス" in pg.inner_text("#p-msg"), "2回 まちがえると「パス」の 案内が 出る")
            pg.click("#btn-pass")
            ok(visible(pg, "#scr-result") and pg.inner_text("#res-mark").strip() == "パス" and pg.get_attribute("#res-stars", "aria-label") == "ほし 0", "パス → 答えと かいせつ（★0）")
            st = stored(pg)
            ok(len(pg.inner_text("#res-ex")) > 20 and len(pg.inner_text("#res-ans")) > 0 and pid not in st["solved"] and st["passed"].get(pid) == 1, "パス：かいせつが 出る・クリアには ならない・パスと 記録")
            ok(pg.evaluate("(()=>{const e=document.getElementById('res-ex'),r=e.getBoundingClientRect();return r.height>20&&parseFloat(getComputedStyle(e).fontSize)>=16&&r.left>=0&&r.right<=innerWidth})()") and no_overflow(pg), "パス：かいせつが 読める 大きさで 画面の中")
            pg.click("#btn-res-list")
            cell = pg.locator("#q-grid .q-cell").nth(2)
            ok("passed" in cell.get_attribute("class") and "パス" in cell.inner_text() and cell.is_enabled() and pg.locator("#q-grid .q-cell.done").count() == 2, "一覧に「パス」の印（クリアの数は ふえない・もう1度 えらべる）")
            cell.click(); answer(pg); st = stored(pg)
            ok(pid in st["solved"] and pid not in st["passed"] and pg.get_attribute("#res-stars", "aria-label") == "ほし 3", "パスした問題を 解き直すと クリア（パスの印は 消える）")
            pg.click("#btn-res-list")
            # ---- 4b. 3回 まちがい（ざんねん）でも 答えと かいせつ ----
            pg.evaluate("Hirameki.open('T113')"); answer(pg, wrong=True); answer(pg, wrong=True); answer(pg, wrong=True)
            ok(visible(pg, "#scr-result") and "ざんねん" in pg.inner_text("#res-mark") and "40" in pg.inner_text("#res-ans") and len(pg.inner_text("#res-ex")) > 20, "3回 まちがい → ざんねん・答えと かいせつが 出る")
            ok(visible(pg, "#res-more") and pg.evaluate("document.getElementById('res-more').open") and pg.locator("#res-more .more-steps li").count() >= 4 and pg.locator("#res-more .more-table tr").count() == 4 and "0.8kg" in pg.inner_text("#res-more"), "T113：まちがえると「くわしく」が ひらいて 出る（手順・表）")
            ok(no_overflow(pg), "くわしく：横に はみ出さない")
            vis = "document.querySelectorAll('#res-more .more-steps li:not(.wait)').length"
            ok(pg.evaluate(vis) == 1 and pg.locator("#res-more .viz-grid i").count() == 100 and pg.locator("#res-more .viz-grid i.off").count() == 0 and pg.locator("#res-more .viz-grid i.k").count() == 1, "くわしく：はじめは 手順 1つ・100ますの 図（こい ます 1つ）")
            shot(pg, "kuwashiku_T113_1.png", full=True)
            pg.click("#res-more .more-next"); pg.click("#res-more .more-next")
            ok(pg.evaluate(vis) == 3 and pg.locator("#res-more .viz-grid i.off").count() == 50 and pg.locator("#res-more .viz-grid i.k:not(.off)").count() == 1 and "2%" in pg.inner_text("#res-more .viz-label"), "くわしく：「つぎへ」で 手順が 進み、図が 50ますに なる（こい ますは そのまま）")
            ok(pg.locator("#res-more .more-table tr.hl").count() >= 1, "くわしく：表の 行を 強調")
            pg.click("#res-more .more-all")
            ok(pg.evaluate(vis) == 5 and "はじめから" in pg.inner_text("#res-more .more-next") and not visible(pg, "#res-more .more-all"), "くわしく：「ぜんぶ 見る」で 最後まで")
            pg.wait_for_timeout(900); shot(pg, "kuwashiku_T113.png", full=True)
            pg.click("#res-more .more-next"); ok(pg.evaluate(vis) == 1 and pg.locator("#res-more .viz-grid i.off").count() == 0, "くわしく：「はじめから」で 最初に もどる")
            # ---- 自動で 再生 ----
            ok(visible(pg, "#res-more .more-play") and "自動で 再生" in pg.inner_text("#res-more .more-play") and pg.is_disabled("#res-more .more-prev"), "自動で 再生：ボタンが ある（はじめは ◀ は おせない）")
            d1, d2 = pg.evaluate("[Hirameki.moreDur('あいう'), Hirameki.moreDur('あ'.repeat(60))]")
            ok(2600 <= d1 <= 3200 and d2 > d1 and d2 <= 8000, "自動で 再生：1手順 2.6秒〜、字幕・文が 長いほど ゆっくり（8秒まで）", [d1, d2])
            caps = pg.evaluate("Object.keys(Hirameki.more).flatMap(id=>Hirameki.more[id].steps.map((t,i)=>Hirameki.moreCap(Hirameki.more[id],i)))")
            ok(all(2 <= len(c) <= 33 for c in caps), "字幕：どの 手順も 短い（図の 中に 1〜2行）", [c for c in caps if len(c) > 33][:5])
            ok(visible(pg, "#res-more .more-screen .more-cap") and pg.inner_text("#res-more .more-cap").strip() == pg.evaluate("Hirameki.moreCap(Hirameki.more.T113,0)"), "字幕：図の 中に 今の 手順の 短い 説明")
            pg.evaluate("(()=>{const s=document.querySelector('#res-more .more-seek');s.value=3;s.dispatchEvent(new Event('input',{bubbles:true}))})()")
            ok(pg.evaluate(vis) == 4 and pg.inner_text("#res-more .more-cap").strip() == pg.evaluate("Hirameki.moreCap(Hirameki.more.T113,3)") and pg.evaluate("document.querySelector('#res-more .more-viz').dataset.frame") == str(pg.evaluate("Hirameki.more.T113.viz.at?Hirameki.more.T113.viz.at[3]:3")) and pg.locator("#res-more .more-ticks i.done").count() == 4, "再生の バー：手順 4 へ 動かすと その 字幕・図・目もり")
            sb = pg.locator("#res-more .more-seek").bounding_box(); pg.mouse.click(sb["x"] + 8, sb["y"] + sb["height"] / 2)
            ok(pg.evaluate(vis) == 1, "再生の バー：左はしを タップで 手順 1 に もどる")
            pg.focus("#res-more .more-seek"); pg.keyboard.press("ArrowRight"); pg.keyboard.press("ArrowRight")
            ok(pg.evaluate(vis) == 3, "再生の バー：キーボード（→）でも 進める")
            pg.evaluate("(()=>{const s=document.querySelector('#res-more .more-seek');s.value=0;s.dispatchEvent(new Event('input',{bubbles:true}))})()")
            pg.evaluate("Hirameki.moreRate(10)"); pg.click("#res-more .more-play")
            ok(pg.evaluate("Hirameki.morePlaying()") and "止める" in pg.inner_text("#res-more .more-play") and pg.get_attribute("#res-more .more-play", "aria-pressed") == "true", "自動で 再生：おすと 再生中（⏸ 止める）")
            pg.wait_for_timeout(700)
            n_mid = pg.evaluate(vis)
            ok(1 < n_mid < 5 or n_mid == 5, "自動で 再生：手順が ひとりでに 進む", n_mid)
            pg.wait_for_timeout(2600)
            ok(pg.evaluate(vis) == 5 and not pg.evaluate("Hirameki.morePlaying()") and pg.locator("#res-more .viz-grid i.off").count() == 50 and "もう一度" in pg.inner_text("#res-more .more-play"), "自動で 再生：最後の 手順・最後の 図で 止まる")
            pg.click("#res-more .more-prev"); ok(pg.evaluate(vis) == 4, "自動で 再生：◀ で 1つ もどる")
            pg.click("#res-more .more-play"); pg.wait_for_timeout(150); pg.click("#res-more .more-play"); k = pg.evaluate(vis); pg.wait_for_timeout(900)
            ok(not pg.evaluate("Hirameki.morePlaying()") and pg.evaluate(vis) == k, "自動で 再生：⏸ で 止まる（進まない）")
            pg.click("#res-more .more-restart"); ok(pg.evaluate(vis) == 1, "自動で 再生：↺ で はじめから")
            pg.click("#res-more .more-play"); pg.click("#res-more .more-screen")
            ok(not pg.evaluate("Hirameki.morePlaying()"), "自動で 再生：図を タップで 一時停止")
            pg.click("#res-more .more-screen"); ok(pg.evaluate("Hirameki.morePlaying()"), "自動で 再生：もう一度 タップで 再生")
            pg.click("#res-more .more-play"); pg.click("#res-more .more-restart")
            pg.click("#res-more .more-play"); pg.click("#btn-res-list")
            ok(not pg.evaluate("Hirameki.morePlaying()"), "自動で 再生：画面を はなれると 止まる（次の 問題の じゃまを しない）")
            pg.evaluate("Hirameki.moreRate(1)")
            pg.evaluate("Hirameki.open('T113')"); pg.click("#btn-pass"); pg.focus("#res-more .more-play"); pg.keyboard.press("Enter")
            ok(pg.evaluate("Hirameki.morePlaying()"), "自動で 再生：キーボード（Enter）でも 再生")
            pg.evaluate("document.getElementById('res-more').open=false"); pg.wait_for_timeout(100)
            ok(not pg.evaluate("Hirameki.morePlaying()"), "自動で 再生：「くわしく」を とじると 止まる")
            pg.evaluate("Hirameki.open('A19')"); pg.click("#btn-pass")
            w0 = pg.evaluate("[...document.querySelectorAll('#res-more .viz-bar')].map(e=>e.style.width)")
            pg.click("#res-more .more-all"); pg.wait_for_timeout(900)
            w1 = pg.evaluate("[...document.querySelectorAll('#res-more .viz-bar')].map(e=>Math.round(e.getBoundingClientRect().width))")
            ok(w0 == ["100%", "100%"] and abs(w1[0] - 2 * w1[1]) <= 2 and w1[0] > 40, "帯の図（A19 ろうそく）：最後は A が B の 2倍の 長さ", [w0, w1])
            shot(pg, "kuwashiku_A19.png", full=True)
            pg.evaluate("Hirameki.open('S24')"); pg.click("#btn-pass"); pg.click("#res-more .more-all"); pg.wait_for_timeout(900)
            w2 = pg.evaluate("[...document.querySelectorAll('#res-more .viz-bar i.k')].map(e=>Math.round(e.getBoundingClientRect().width))")
            ok(pg.locator("#res-more .more-steps li").count() == 8 and abs(w2[1] * 4 - w2[0] * 6) <= 30 and "6L" in pg.inner_text("#res-more .viz-label"), "水の はかり分け（S24）：手順ごとに バケツの 図が 動き、最後は 9L の バケツに 6L", w2)
            shot(pg, "kuwashiku_S24.png", full=True)
            # ---- 動く 図（scene・tiles）：天びん・川わたり・サイコロ・展開図・数のならび・図形・三角形 ----
            def more_open(pid, step=None):
                pg.evaluate("(id)=>Hirameki.open(id)", pid); pg.click("#btn-pass")
                if step == "all": pg.click("#res-more .more-all")
                elif step: [pg.click("#res-more .more-next") for _ in range(step)]
                pg.wait_for_timeout(850)
            def shot_more(name):
                if TAKE:
                    os.makedirs(SHOTS, exist_ok=True); pg.locator("#res-more").screenshot(path=os.path.join(SHOTS, name))
            sc = "(sel)=>[...document.querySelectorAll('#res-more .viz-scene > i'+sel)].map(e=>({l:parseFloat(e.style.left),t:parseFloat(e.style.top),tr:e.style.transform,x:e.textContent,c:e.className}))"
            more_open("S02")
            b0 = pg.evaluate(sc, ".beam")[0]; coins0 = pg.evaluate(sc, ".coin")
            pg.click("#res-more .more-next"); pg.wait_for_timeout(850)
            b1 = pg.evaluate(sc, ".beam")[0]; coins1 = pg.evaluate(sc, ".coin")
            ok(len(coins0) == 5 and "rotate(0deg)" in b0["tr"] and ("rotate(7deg)" in b1["tr"] or "rotate(-7deg)" in b1["tr"]), "天びん（S02）：1回目で 皿が かたむく", [b0["tr"], b1["tr"]])
            ok(sum(1 for c in coins1 if c["t"] < 60) == 4 and any("cand" in c["c"] for c in coins1) and any("ok" in c["c"] for c in coins1), "天びん：コインが 皿に のり、候補（ニセモノかも）と 本物を 色で 分ける", [(c["x"], c["t"], c["c"]) for c in coins1])
            pg.click("#res-more .more-all"); pg.wait_for_timeout(900)
            fake = pg.evaluate(sc, ".coin.fake")
            ok(len(fake) == 1 and fake[0]["x"] == "①" and "重い" in pg.inner_text("#res-more .viz-label"), "天びん：最後は ニセモノ 1まい（① が 重い）", fake)
            shot_more("kuwashiku_scale.png")
            more_open("M68", "all")
            who = pg.evaluate(sc, ".who")
            ok(len(who) == 6 and all(w["l"] > 70 for w in who) and pg.locator("#res-more .more-steps li").count() == 8, "川わたり（M68）：手順ごとに 岸と ボートが 動き、最後は 全員 向こう岸", [(w["x"], w["l"]) for w in who])
            pg.click("#res-more .more-next"); pg.wait_for_timeout(900)
            boat = pg.evaluate(sc, ".boat")[0]
            ok(boat["l"] > 45 and "ヘビ" in pg.inner_text("#res-more .viz-label"), "川わたり：1手目で ボートが 向こうへ（ヘビと バッタ）", boat)
            shot_more("kuwashiku_ferry.png")
            more_open("T202", "all")
            top = pg.evaluate(sc, ".face.top")
            ok(all(t["x"] == "4" for t in top) and len(top) == 2, "サイコロ（T202）：5回 ころがすと 上は 4（盤の 上の サイコロと 開いた 図）", top)
            shot_more("kuwashiku_dice.png")
            more_open("T205", "all")
            pair = [f["x"] for f in pg.evaluate(sc, ".face.p0")]
            ok(sorted(pair) == ["Ｂ", "Ｆ"], "展開図（T205）：面が ならびかわり、向かいあう Ｂ と Ｆ を 同じ 色に", pair)
            shot_more("kuwashiku_net.png")
            more_open("Q04")
            q0 = [b["x"] for b in pg.evaluate(sc, ".box")]
            pg.click("#res-more .more-all"); pg.wait_for_timeout(900)
            q1 = [b["x"] for b in pg.evaluate(sc, ".box")]; d2 = [d["x"] for d in pg.evaluate(sc, ".dif.d2:not(.off)")]
            ok(q0[-1] == "？" and q1[-1] == "21" and len(d2) == 4, "数のならび（Q04）：差と 差の 差が 出て、最後に 答え 21", [q0, q1, d2])
            shot_more("kuwashiku_seq.png")
            more_open("X04", 1)
            t1 = pg.locator("#res-more .viz-tiles > b").count(); hl1 = pg.locator("#res-more .viz-tiles > b.k").count(); tags = pg.locator("#res-more .viz-tiles em").count()
            pg.click("#res-more .more-all"); pg.wait_for_timeout(500)
            ok(t1 == 9 and hl1 == 3 and tags == 9 and pg.locator("#res-more .viz-tiles > b.k").count() == 1 and "五角形" in pg.inner_text("#res-more .viz-label"), "図形マトリクス（X04）：属性ごとに 行を 強調し 名前を 出す → 最後は 答えの 図", [t1, hl1, tags])
            shot_more("kuwashiku_matrix.png")
            more_open("T164", 2)
            segs = pg.evaluate(sc, ".seg:not(.off)")
            ok(len(segs) == 3 and "2つぶん" in pg.inner_text("#res-more .viz-label"), "三角形を 数える（T164）：大きさごとの 例を 赤い 線で", len(segs))
            ok(no_overflow(pg), "動く 図：横に はみ出さない")
            pg.emulate_media(reduced_motion="reduce"); more_open("S02")
            ok(pg.evaluate("getComputedStyle(document.querySelector('#res-more .viz-scene > i')).transitionDuration") == "0s" and pg.locator("#res-more .viz-scene > i.coin.fake").count() == 1, "動きを へらす 設定：scene も 動かさずに 最後の こまを 出す")
            pg.emulate_media(reduced_motion="no-preference")
            pg.emulate_media(reduced_motion="reduce"); pg.evaluate("Hirameki.open('T113')"); pg.click("#btn-pass")
            ok(not visible(pg, "#res-more .more-play") and not visible(pg, "#res-more .more-seek") and pg.evaluate("getComputedStyle(document.querySelector('#res-more .more-cap')).animationName") == "none", "動きを へらす 設定：自動で 再生・バーは 出さない（字幕も 動かさない）")
            pg.click("#res-more .more-screen"); ok(not pg.evaluate("Hirameki.morePlaying()"), "動きを へらす 設定：図を タップしても 再生しない")
            ok(pg.evaluate(vis) == 5 and pg.locator("#res-more .viz-grid i.off").count() == 50 and pg.evaluate("getComputedStyle(document.querySelector('#res-more .viz-grid i')).transitionDuration") == "0s", "動きを へらす 設定：全部の 手順と 最後の 図を 動かさずに 出す")
            pg.emulate_media(reduced_motion="no-preference")
            pg.evaluate("Hirameki.open('T113')"); answer(pg)
            ok(visible(pg, "#res-more") and not pg.evaluate("document.getElementById('res-more').open"), "正解の ときは「くわしく」は たたんで 出る")
            pg.click("#res-more summary"); ok(pg.evaluate("document.getElementById('res-more').open") and visible(pg, "#res-more .more-steps"), "「くわしく」を おすと ひらく")
            ok(pg.evaluate("Hirameki.puzzles.every(p=>Hirameki.more[p.id])"), "どの 問題にも「くわしく」が ある")
            pg.evaluate("Hirameki.open('L21')"); pg.click("#btn-pass")
            ok(visible(pg, "#res-more .more-screen.tablefig .more-table") and pg.locator("#res-more .more-table").count() == 1, "図の ない 問題：表を 画面の 中に 出す（下に 2つ 出さない）")
            pg.evaluate("(()=>{const s=document.querySelector('#res-more .more-seek');s.value=1;s.dispatchEvent(new Event('input',{bubbles:true}))})()")
            hl = pg.evaluate("[...document.querySelectorAll('#res-more .more-screen .more-table tr')].map((t,i)=>t.classList.contains('hl')?i:-1).filter(i=>i>=0)")
            ok(hl == pg.evaluate("Hirameki.more.L21.tableAt[1]"), "図の 中の 表：手順ごとに 行が 光る", hl)
            pg.evaluate("Hirameki.open('A186')"); pg.click("#btn-pass")
            pg.evaluate("(()=>{const s=document.querySelector('#res-more .more-seek');s.value=s.max;s.dispatchEvent(new Event('input',{bubbles:true}))})()"); pg.wait_for_timeout(900)
            ok(pg.locator("#res-more .viz-scene > i.seg.tl.k:not(.off)").count() == 4 and pg.locator("#res-more .viz-scene > i.box.ans:not(.off)").count() == 2 and "1/3" in pg.inner_text("#res-more .viz-label"), "確率の 木（A186）：最後は 同じ色の 2本の 道が 赤く、合計 1/3")
            pg.evaluate("Hirameki.open('A24')"); pg.click("#btn-pass")
            ok(pg.locator("#res-more .viz-bar").count() >= 1, "仕分けで 図を つけた 問題（A24）：帯の 図")
            pg.evaluate("Hirameki.open('T09')"); pg.click("#btn-pass")
            ok(pg.locator("#res-more .viz-scene > i.box").count() == 11, "かんたんの ひらめき（T09）：木 11本の ますの 図")
            ok(pg.evaluate("Object.keys(Hirameki.more).every(id=>{const m=Hirameki.more[id];return m.steps.every((t,i)=>{const o={};const c=(m.caps&&m.caps[i])||HIRAMEKI.autoCap(t,o);return !o.cut&&c.length<=33})})"), "字幕：「…」で 切れる 手順は 0")
            # ---- ✏️ メモ ----
            pg.evaluate("Hirameki.open('L01')")
            def scribble():
                c = pg.locator('#memo-cv').bounding_box(); pg.mouse.move(c['x'] + 40, c['y'] + 120); pg.mouse.down()
                for i in range(15): pg.mouse.move(c['x'] + 40 + i * 9, c['y'] + 120 + (i % 4) * 7)
                pg.mouse.up()
            pg.click('#btn-memo')
            ok(visible(pg, '#memo-cv') and visible(pg, '#memo-bar') and pg.get_attribute('#btn-memo', 'aria-pressed') == 'true' and visible(pg, '#p-q') and no_overflow(pg), 'メモ：ひらく（道具・問題は 下に 見える）')
            scribble(); ok(not pg.evaluate('HiramekiMemo.isEmpty()'), 'メモ：指で 書ける')
            pg.click('#memo-clear'); ok(pg.evaluate('HiramekiMemo.isEmpty()'), 'メモ：全部けす')
            scribble(); pg.click('#memo-eraser'); ok(pg.get_attribute('#memo-eraser', 'aria-pressed') == 'true', 'メモ：消しゴムに 切りかえ')
            pg.click('#memo-pen'); pg.click('#memo-close')
            ok(not visible(pg, '#memo-bar') and visible(pg, '#memo-cv') and not pg.evaluate('HiramekiMemo.isEmpty()') and visible(pg, '#btn-answer'), 'メモ：とじても 書いた ものは 残る')
            pg.click('#p-ans .choice >> nth=2'); ok('sel' in (pg.get_attribute('#p-ans .choice >> nth=2', 'class') or ''), 'メモ：とじたら 選択肢を おせる')
            pg.evaluate("Hirameki.open('L02')")
            ok(pg.evaluate('HiramekiMemo.isEmpty()') and not visible(pg, '#memo-cv') and not pg.evaluate('HiramekiMemo.isOpen()'), 'メモ：次の 問題で 消える')
            ok(pg.evaluate("Object.keys(localStorage).every(k=>k.indexOf('hirameki.')===0) && !JSON.stringify(localStorage).includes('memo')"), 'メモ：保存しない')
            # ---- 4c. ランダムの パス ----
            pg.evaluate("Hirameki.startRandom(3)"); rid = pg.evaluate("Hirameki.cur().p.id"); pg.click("#btn-pass")
            ok(visible(pg, "#scr-result") and pg.inner_text("#res-mark").strip() == "パス" and stored(pg)["passed"].get(rid) == 1 and visible(pg, "#btn-next"), "ランダム：パス → かいせつ・つぎの ランダムへ 行ける")
            pg.click("#btn-next"); ok(visible(pg, "#scr-play") and pg.evaluate("Hirameki.cur().mode") == "random", "ランダム：パスの あと つぎの問題")
            pg.click("#btn-quit"); pg.click("#btn-ch-back")
            # ---- 4d. 今日の1問の パス（1回 たしかめる・今日の分は 終わり） ----
            pg.click("#btn-daily"); did = pg.evaluate("Hirameki.cur().p.id")
            pg.click("#btn-pass")
            ok(visible(pg, "#scr-play") and "armed" in pg.get_attribute("#btn-pass", "class"), "今日の1問：パスは 1回 たしかめる")
            pg.click("#btn-pass"); d = stored(pg)["daily"]
            ok(visible(pg, "#scr-result") and pg.inner_text("#res-mark").strip() == "パス" and d["done"] and d["pass"] and not d["ok"] and d["id"] == did and len(pg.inner_text("#res-ex")) > 8, "今日の1問：パス → 遊んだことに なる・かいせつ")
            ok(stored(pg)["streak"]["n"] >= 1, "今日の1問：パスでも 連続日数に 数える")
            pg.reload(); pg.click("#btn-daily")
            ok(visible(pg, "#scr-result") and pg.inner_text("#res-mark").strip() == "パス", "今日の1問：パスの あとは 結果の 画面（やり直せない）")
            pg.click("#btn-res-list")
            ctx.close()

            # ---- 5. 全問を 画面の操作で 正解できる（320x568：はみ出しも 見る） ----
            ctx, pg = page(b, base, w=320, h=568)
            ids = pg.evaluate("Hirameki.puzzles.map(p=>p.id)")
            bad, over, bar = [], [], []
            more_ids = set(pg.evaluate("Object.keys(Hirameki.more)")); more_over, more_seen = [], 0
            for i in ids:
                pg.evaluate("(id)=>Hirameki.open(id)", i)
                if not pg.evaluate("(()=>{const e=document.getElementById('p-body');return e.scrollWidth<=e.clientWidth+1 && document.documentElement.scrollWidth<=window.innerWidth+0.5})()"): over.append(i)
                if not pg.evaluate("(()=>{const r=document.getElementById('btn-answer').getBoundingClientRect();return r.bottom<=window.innerHeight+0.5&&r.top>=0&&r.left>=0&&r.right<=window.innerWidth+0.5})()"): bar.append(i)
                answer(pg)
                if not (visible(pg, "#scr-result") and pg.get_attribute("#res-stars", "aria-label") == "ほし 3" and len(pg.inner_text("#res-ex")) > 8): bad.append(i)
                if i in more_ids:
                    pg.click("#res-more summary")
                    for _ in range(12):
                        if not pg.evaluate("(()=>{const m=document.getElementById('res-more');return m.scrollWidth<=m.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth+0.5&&[...m.querySelectorAll('.viz-bar')].every(e=>e.getBoundingClientRect().right<=innerWidth)})()"): more_over.append(i); break
                        if "はじめから" in pg.inner_text("#res-more .more-next"): break
                        pg.click("#res-more .more-next")
                    else: more_over.append(i + "(終わらない)")
                    more_seen += 1
            ok(not bad, "全 %d 問：正しい答えで ★3・かいせつが 出る" % len(ids), bad[:8])
            ok(not over, "全問：320px で 横に はみ出さない", over[:8])
            ok(more_seen == len(more_ids) and more_seen >= 400 and not more_over, "「くわしく」%d 問：320px で 最後の 手順まで 進めて はみ出さない" % more_seen, more_over[:8])
            ok(not bar, "全問：「こたえる」が いつも 画面の中", bar[:8])
            s = stored(pg)
            ok(len(s["solved"]) == len(ids) and all(v["stars"] == 3 for v in s["solved"].values()), "全問の記録が 残る")
            ok(pg.evaluate("Object.keys(localStorage).every(k=>k.indexOf('hirameki.')===0)"), "localStorage のキーは hirameki. だけ", pg.evaluate("Object.keys(localStorage)"))
            pg.click("#btn-res-list"); pg.evaluate("document.getElementById('btn-rec-back')||0")
            ctx.close()

            # ---- 6. 数を入れる・順番・概算 ----
            ctx, pg = page(b, base)
            pg.evaluate("Hirameki.open('Q01')")
            pg.click('.key[data-k="2"]'); pg.click('.key[data-k="9"]'); pg.click('.key[data-k="⌫"]'); pg.click('.key[data-k="3"]')
            ok(pg.inner_text("#numdisp") == "23", "数字ボタン・1文字 消す")
            pg.click("#btn-answer"); ok("せいかい" in pg.inner_text("#res-mark") and "23" in pg.inner_text("#res-ans"), "数の答え：正解")
            pg.evaluate("Hirameki.open('L02')")
            for i in (0, 1): pg.click('.order-pool .chip[data-i="%d"]' % i)
            ok(pg.locator("#order-slots .chip").count() == 2 and pg.locator("#btn-answer").is_disabled(), "順番：とちゅうは 答えられない")
            pg.locator("#order-slots .chip").nth(0).click(); ok(pg.locator("#order-slots .chip").count() == 1, "順番：タップで もどす")
            pg.locator("#order-slots .chip").nth(0).click()
            answer(pg); ok("せいかい" in pg.inner_text("#res-mark") and "→" in pg.inner_text("#res-ans"), "順番の答え：正解")
            pg.evaluate("Hirameki.open('F06')")
            a = pg.evaluate("Hirameki.cur().v.answer"); pg.click('#p-ans .choice[data-i="%d"]' % (a + 1)); pg.click("#btn-answer")
            ok("おしい" in pg.inner_text("#res-mark") and pg.get_attribute("#res-stars", "aria-label") == "ほし 1", "概算：けたが 1つ ちがい → おしい ★1")
            ok(visible(pg, "#res-model") and "考え方" in pg.inner_text("#res-model") and "実際" in pg.inner_text("#res-model"), "概算：考え方の 一例と 実際の値")
            pg.evaluate("Hirameki.open('F06')"); pg.click('#p-ans .choice[data-i="%d"]' % (a - 2)); pg.click("#btn-answer")
            ok("ざんねん" in pg.inner_text("#res-mark"), "概算：2けた ちがい → ざんねん（1回勝負）")
            ok(stored(pg)["solved"]["F06"]["stars"] == 1, "よい方の記録が 残る")
            pg.evaluate("Hirameki.open('X07')"); ok(pg.locator("#p-fig .mx .cell").count() == 9 and pg.locator("#p-ans .choice.tilec svg").count() == 6, "図形マトリクス：9マスと 6つの選択肢")
            shot(pg, "390x844-matrix.png")
            answer(pg); ok(pg.locator("#res-ans svg").count() == 1, "図形の答えは 図で 見せる")
            # ---- 7. 結果の画像 ----
            with pg.expect_download() as dl: pg.click("#btn-save")
            ok(dl.value.suggested_filename.startswith("hirameki-") and dl.value.suggested_filename.endswith(".png"), "結果を 画像で保存（ダウンロード）")
            ok(pg.evaluate("KyuDaily.last.canvas.width===720 && KyuDaily.last.canvas.height===960 && KyuDaily.last.blob.type==='image/png' && KyuDaily.last.blob.size>20000"), "画像は 720x960 の PNG")
            if TAKE: dl.value.save_as(os.path.join(SHOTS, "result-card.png"))
            # ---- 8. 記録 ----
            pg.click("#btn-res-list"); pg.click("#btn-list-back"); pg.click("#btn-ch-back"); pg.click("#btn-records")
            ok(visible(pg, "#scr-records") and pg.locator("#rec-list .rec-row").count() == 8, "記録の画面")
            ok(pg.inner_text("#rec-stats").split()[0] == "4", "クリア数が 合っている", pg.inner_text("#rec-stats"))
            shot(pg, "390x844-records.png")
            with pg.expect_download() as dl: pg.click("#btn-rec-save")
            ok(dl.value.suggested_filename.startswith("hirameki-kiroku-"), "記録を 画像で保存")
            pg.click("#btn-reset"); ok("もう1度" in pg.inner_text("#btn-reset") and len(stored(pg)["solved"]) == 4, "記録を消す：1回目は 確かめるだけ")
            pg.click("#btn-reset"); ok(len(stored(pg)["solved"]) == 0, "記録を消す：2回目で 消える")
            pg.click("#btn-rec-back")
            # 音のオンオフ
            pg.click("#btn-sound"); ok(stored(pg)["settings"]["se"] is False and "オフ" in pg.inner_text("#btn-sound"), "音を オフに できる")
            pg.reload(); pg.wait_for_timeout(300); ok("オフ" in pg.inner_text("#btn-sound"), "音の設定が 残る")
            ctx.close()

            # ---- 8.5 ランダム ----
            ctx, pg = page(b, base, w=320, h=568)
            pg.click("#btn-stage"); ok(visible(pg, "#rand-box") and pg.locator("#rand-box .rand").count() == 4, "分野えらびに ランダム（まぜこぜ・かんたん・ふつう・むずかしい）")
            ok(pg.evaluate("(()=>{const r=document.getElementById('rand-box').getBoundingClientRect();return r.left>=0&&r.right<=window.innerWidth&&[...document.querySelectorAll('#rand-box .rand')].every(b=>b.scrollWidth<=b.clientWidth+1)})()"), "ランダムの ボタンが 320px で はみ出さない")
            ok(str(pg.evaluate("Hirameki.puzzles.length")) in pg.inner_text("#btn-rand-0") and all(str(pg.evaluate("Hirameki.puzzles.filter(p=>p.diff===%d).length" % d)) in pg.inner_text("#btn-rand-%d" % d) for d in (1, 2, 3)), "ランダムの ボタンに 問題数")
            shot(pg, "320x568-chapters-random.png")
            for lv in (1, 2, 3):
                pg.click("#btn-rand-%d" % lv)
                ok(visible(pg, "#scr-play") and pg.evaluate("Hirameki.cur().p.diff") == lv and "ランダム" in pg.inner_text("#p-name"), "ランダム（むずかしさ %d）は その むずかしさの 問題" % lv)
                pg.click("#btn-quit"); ok(visible(pg, "#scr-chapters"), "ランダムを やめると 分野えらびへ")
            pg.click("#btn-rand-0"); first = pg.evaluate("Hirameki.cur().p.id"); answer(pg)
            ok(visible(pg, "#scr-result") and "ランダム" in pg.inner_text("#res-mode") and "ランダム" in pg.inner_text("#btn-next") and len(pg.inner_text("#res-ex")) > 8, "ランダム：正解 → かいせつ・「つぎの ランダム」")
            ok(first in stored(pg)["solved"] and stored(pg)["solved"][first]["stars"] == 3, "ランダムの 正解も その問題の 記録に なる（★3）")
            seen = [first]
            for _ in range(12):
                pg.click("#btn-next"); seen.append(pg.evaluate("Hirameki.cur().p.id")); pg.click("#btn-hint"); answer(pg)
            ok(len(set(seen)) == len(seen), "ランダム：つづけて 13問、同じ問題が 出ない")
            ok(stored(pg)["solved"][seen[-1]]["stars"] == 2, "ランダムでも ヒントで ★が へる")
            ok(len({pg.evaluate("Hirameki.puzzles.find(p=>p.id==%s).cat" % json.dumps(i)) for i in seen}) >= 3, "ランダム：いろいろな 分野から 出る")
            rec = stored(pg)["recent"]; ok(rec[-len(seen):] == seen and len(rec) <= 40, "さいきん 出た問題を 保存（40問まで）")
            pg.click("#btn-res-list"); ok(visible(pg, "#scr-chapters"), "ランダムの 結果 →「ステージへ」で 分野えらび")
            # さいきんの問題を さける：むずかしい の プールで 300回 引いても 直近の 問題は 出ない
            r = pg.evaluate("""(()=>{const s=Hirameki.store(); const pool=Hirameki.randPool(3).map(p=>p.id); s.recent=pool.slice(0,Math.min(40,Math.floor(pool.length/2)));
              const got=new Set(); for(let i=0;i<300;i++) got.add(Hirameki.pickRandom(3).id); return {hit:[...got].filter(id=>s.recent.includes(id)).length, kinds:got.size, alldiff:[...got].every(id=>Hirameki.puzzles.find(p=>p.id===id).diff===3)}})()""")
            ok(r["hit"] == 0 and r["kinds"] >= 5 and r["alldiff"], "さいきん 出た問題は えらばれない", r)
            r = pg.evaluate("(()=>{const c={1:0,2:0,3:0}; Hirameki.store().recent=[]; for(let i=0;i<400;i++) c[Hirameki.pickRandom(0).diff]++; return c})()")
            ok(min(r.values()) >= 20, "まぜこぜは 3つの むずかしさが まざる", r)
            ctx.close()
            ctx, pg = page(b, base, storage=json.dumps({"tutorial": True, "recent": ["L01", "ZZZ", 5, "T01"]}))
            ok(pg.evaluate("Hirameki.store().recent") == ["L01", "T01"], "こわれた recent は 直して 読む")
            ctx.close()
            # ---- 8.7 うごかして ためす ----
            ctx, pg = page(b, base, w=320, h=568)
            sim = lambda sel: pg.click("#p-sim " + sel)
            chipc = lambda name: pg.click('#p-sim .sim-chip:text-is("%s")' % name)
            pg.evaluate("Hirameki.open('L01')"); ok(not visible(pg, "#p-sim"), "ふつうの問題には「うごかして ためす」が 出ない")
            pg.evaluate("Hirameki.open('M20')"); ok(visible(pg, "#sim-toggle") and not visible(pg, "#sim-panel"), "川わたりの問題に「うごかして ためす」（はじめは とじている）")
            sim("#sim-toggle"); ok(visible(pg, "#sim-panel") and pg.locator("#p-sim .sim-bank").count() == 2, "ひらくと 岸と ボート")
            chipc("イヌ"); sim('[data-act="go"]'); ok("あぶない" in pg.inner_text("#sim-msg") and "0" in pg.inner_text("#p-sim .sim-count"), "ネコと カナリアを 残すと 止められる", pg.inner_text("#sim-msg"))
            chipc("ネコ"); ok("まで" in pg.inner_text("#sim-msg"), "ボートに のせすぎは できない")
            sim('[data-act="reset"]')
            for name in ("ネコ", None, "イヌ", None, "カナリア"):
                if name: chipc(name)
                sim('[data-act="go"]')
            ok("5回" in pg.inner_text("#sim-msg") and "わたれた" in pg.inner_text("#sim-msg"), "5回で 全部 わたせる", pg.inner_text("#sim-msg"))
            ok(no_overflow(pg), "320px：うごかして ためす（川わたり）が はみ出さない"); shot(pg, "320x568-sim-ferry.png")
            ok(pg.locator("#btn-answer").count() == 1 and stored(pg)["solved"] == {}, "ためしても 答えには ならない（自分で 入力する）")
            pg.evaluate("Hirameki.open('M23')"); sim("#sim-toggle")
            for names in (("1分", "3分"), ("1分",), ("8分", "12分"), ("3分",), ("1分", "6分"), ("1分",), ("1分", "3分")):
                for nm in names: chipc(nm)
                sim('[data-act="go"]')
            ok("29分" in pg.inner_text("#sim-msg"), "つり橋：かいせつの 手順で 29分", pg.inner_text("#sim-msg")); ok(no_overflow(pg), "320px：つり橋が はみ出さない"); shot(pg, "320x568-sim-bridge.png")
            pg.evaluate("Hirameki.open('S23')"); sim("#sim-toggle")
            for sel in ('[data-act="fill"][data-i="0"]', '[data-act="pour"][data-i="0"]', '[data-act="fill"][data-i="0"]', '[data-act="pour"][data-i="0"]'): sim(sel)
            ok("4回" in pg.inner_text("#sim-msg") and "できた" in pg.inner_text("#sim-msg"), "バケツ：4回で 2L", pg.inner_text("#sim-msg")); ok(no_overflow(pg), "320px：バケツが はみ出さない"); shot(pg, "320x568-sim-jugs.png")
            pg.evaluate("Hirameki.open('S09')"); sim("#sim-toggle"); ok(pg.locator('#p-sim [data-act="fill"]').count() == 0 and pg.locator('#p-sim [data-act="pour"]').count() == 6, "3つの 入れもの：移す だけ"); ok(no_overflow(pg), "320px：3つの 入れものが はみ出さない")
            # 表の 設定が 問題の 答えと 合う（設定の まちがい さがし）：全部の sim を 幅優先で 解いて、問題の answer と くらべる
            r = pg.evaluate("""(()=>{const out={}; const S=Hirameki.sims; for(const id in S){const c=S[id], p=Hirameki.puzzles.find(q=>q.id===id); if(!p){out[id]='問題が ない';continue;}
              if(c.kind==='jugs'&&!c.goal&&!c.goal2) continue;
              const key=s=>JSON.stringify(s); const start=Hirameki.simStart(c); let best=null; const seen=new Map([[key([start.pos||start.v,start.side||0]),0]]); let fr=[start];
              const acts=s=>{const a=[]; if(c.kind==='jugs'){c.caps.forEach((_,i)=>{a.push([['fill',i]],[['empty',i]]); c.caps.forEach((_,j)=>{if(i!==j)a.push([['pour',i,j]]);});});}
                else{const n=(c.items||c.times).length; for(let m=0;m<(1<<n);m++){let cnt=0,okm=true; for(let i=0;i<n;i++) if(m>>i&1){cnt++; if(s.pos[i]!==s.side) okm=false;} if(!okm||cnt>c.cap||(c.kind==='bridge'&&!cnt)) continue; const seq=[]; for(let i=0;i<n;i++) if(m>>i&1) seq.push(['pick',i]); seq.push(['go']); a.push(seq);}} return a;};
              // 重みつき（つり橋は 分）なので、小さい順に 広げる
              const pq=[[0,start]];
              while(pq.length){pq.sort((x,y)=>x[0]-y[0]); const [d,s]=pq.shift(); if(s.done){best=d;break;} if(d>(seen.get(key([s.pos||s.v,s.side||0]))??1e9)) continue;
                for(const seq of acts(s)){let t=JSON.parse(JSON.stringify(s)); for(const a of seq) t=Hirameki.simAct(c,t,a[0],a[1],a[2]); if(t.n===s.n) continue; const k=key([t.pos||t.v,t.side||0]); if(!seen.has(k)||seen.get(k)>t.n){seen.set(k,t.n); pq.push([t.n,t]);}}}
              if(best!==p.answer) out[id]=best+' ≠ '+p.answer;} return out})()""")
            ok(r == {}, "うごかして ためす：どの設定も、最少の 回数（分）が 問題の 答えと 同じ", r)
            ctx.close()
            # ---- 9. 今日の1問 ----
            D1 = "2026-12-23T03:00:00Z"   # 日本時間 12/23 12:00
            ctx, pg = page(b, base, init=clock(D1)); id_a = pg.evaluate("Hirameki.dailyId(KyuDaily.jstDate())")
            ok(pg.evaluate("KyuDaily.jstDate()") == "2026-12-23" and "まだ" in pg.inner_text("#daily-sub"), "今日の1問：まだ")
            ctx2 = b.new_context(viewport={"width": 390, "height": 844}, locale="en-US", timezone_id="America/New_York")
            ctx2.add_init_script(clock("2026-12-23T14:59:00Z")); pg2 = ctx2.new_page(); pg2.goto(base); pg2.wait_for_timeout(300)
            ok(pg2.evaluate("Hirameki.dailyId(KyuDaily.jstDate())") == id_a, "同じ日（日本時間）なら どの端末でも 同じ問題")
            ctx2.close()
            days = pg.evaluate("[...Array(30)].map((_,i)=>Hirameki.dailyId('2027-01-'+('0'+(i+1)).slice(-2)))")
            ok(len(set(days)) >= 20, "日によって 問題が かわる（30日で %d 種類）" % len(set(days)))
            pg.click("#btn-daily"); ok(visible(pg, "#scr-play") and pg.evaluate("Hirameki.cur().p.id") == id_a and "今日の1問" in pg.inner_text("#p-name"), "今日の1問が 始まる")
            pg.click("#btn-hint"); pg.click("#btn-quit")
            ok(visible(pg, "#scr-title") and "とちゅう" in pg.inner_text("#daily-sub"), "とちゅうで やめると「とちゅう」")
            pg.reload(); pg.wait_for_timeout(300); pg.click("#btn-daily")
            ok(pg.evaluate("Hirameki.cur().hints") == 1 and pg.locator("#p-hints .hint").count() == 1, "入り直しても ヒントの数は そのまま（やり直しで ごまかせない）")
            answer(pg); ok("せいかい" in pg.inner_text("#res-mark") and pg.get_attribute("#res-stars", "aria-label") == "ほし 2" and not visible(pg, "#btn-next"), "今日の1問：正解 ★2")
            shot(pg, "390x844-daily-result.png", full=True)
            pg.click("#btn-res-list"); ok(visible(pg, "#scr-title") and "せいかい" in pg.inner_text("#daily-sub") and "あした" in pg.inner_text("#daily-sub"), "タイトルに 今日の結果")
            pg.click("#btn-daily"); ok(visible(pg, "#scr-result") and not visible(pg, "#scr-play"), "1日1回：もう1度は 解けない（結果を 見るだけ）")
            d = stored(pg)["daily"]; ok(d["done"] and d["ok"] and d["stars"] == 2 and d["date"] == "2026-12-23" and stored(pg)["streak"]["n"] == 1, "今日の記録・連続 1日")
            ctx.close()
            keep = json.dumps({"tutorial": True, "daily": d, "streak": {"last": "2026-12-23", "n": 1, "best": 1}})
            ctx, pg = page(b, base, storage=keep, init=clock("2026-12-23T15:00:30Z"))   # 日本時間 12/24 0:00
            ok(pg.evaluate("KyuDaily.jstDate()") == "2026-12-24" and "まだ" in pg.inner_text("#daily-sub"), "日本時間の 0時で 次の日の問題に")
            pg.click("#btn-daily"); ok(visible(pg, "#scr-play"), "次の日は また 解ける"); answer(pg)
            ok(stored(pg)["streak"]["n"] == 2 and stored(pg)["streak"]["best"] == 2, "連続 2日")
            ctx.close()

            # ---- 10. 3つの大きさ：はみ出し・刻印 ----
            for (w, h) in ((320, 568), (375, 667), (390, 844)):
                tag = "%dx%d " % (w, h)
                ctx, pg = page(b, base, w=w, h=h)
                r = pg.evaluate("(()=>{const q=document.getElementById('btn-daily').getBoundingClientRect();return q.bottom<=window.innerHeight})()")
                ok(no_overflow(pg) and r, tag + "タイトル：はみ出さない・今日の1問まで 最初の画面に入る")
                ok(pg.evaluate(STAMP_JS) == [], tag + "タイトル：刻印が ボタンに 重ならない", pg.evaluate(STAMP_JS))
                if (w, h) != (390, 844): shot(pg, "%dx%d-title.png" % (w, h))
                pg.click("#btn-stage"); pg.wait_for_timeout(700)
                ok(no_overflow(pg), tag + "分野えらび：はみ出さない")
                ok(pg.evaluate(STAMP_JS) == [], tag + "分野えらび：刻印が 重ならない（下にボタンがあれば キットが よける）", pg.evaluate(STAMP_JS))
                pg.evaluate("window.scrollTo(0, 99999)"); pg.wait_for_timeout(700)
                ok(pg.evaluate(STAMP_JS) == [], tag + "分野えらび（下まで スクロール）", pg.evaluate(STAMP_JS))
                pg.click('.ch[data-cat="matrix"]'); pg.wait_for_timeout(700)
                ok(no_overflow(pg), tag + "一覧：はみ出さない")
                ok(pg.evaluate(STAMP_JS) == [], tag + "一覧：刻印が 重ならない", pg.evaluate(STAMP_JS))
                pg.evaluate("Hirameki.open('L16')"); pg.wait_for_timeout(150)
                ok(no_overflow(pg) and pg.evaluate("(()=>{const r=document.querySelector('.p-bar').getBoundingClientRect();return r.bottom<=window.innerHeight+0.5})()"), tag + "長い問題：下のボタンが 画面の中")
                if (w, h) != (390, 844): shot(pg, "%dx%d-question.png" % (w, h))
                answer(pg); pg.wait_for_timeout(700)
                ok(no_overflow(pg) and pg.evaluate(STAMP_JS) == [], tag + "こたえ合わせ", pg.evaluate(STAMP_JS))
                pg.evaluate("window.scrollTo(0, 99999)"); pg.wait_for_timeout(700)
                ok(pg.evaluate(STAMP_JS) == [], tag + "こたえ合わせ（下まで スクロール）", pg.evaluate(STAMP_JS))
                pg.click("#btn-res-list"); pg.click("#btn-list-back"); pg.click("#btn-ch-back"); pg.click("#btn-records"); pg.wait_for_timeout(700)
                ok(no_overflow(pg) and pg.evaluate(STAMP_JS) == [], tag + "記録", pg.evaluate(STAMP_JS))
                pg.click("#btn-rec-back"); pg.click("#btn-howto"); ok(visible(pg, "#howto") and no_overflow(pg), tag + "遊び方")
                ctx.close()

            # ---- 11. ?tutorial=1・キットなし・こわれた記録 ----
            ctx, pg = page(b, base, query="?tutorial=1"); pg.wait_for_timeout(300)
            ok(visible(pg, "#howto"), "?tutorial=1：遊び方が ひらく（キットあり）"); ctx.close()
            ctx, pg = page(b, base, query="?tutorial=1", kit=False); pg.wait_for_timeout(300)
            ok(visible(pg, "#howto"), "?tutorial=1：キットが 読めなくても 遊び方が ひらく")
            pg.click("#howto-skip"); pg.click("#btn-stage"); pg.click('.ch[data-cat="seq"]'); pg.locator("#q-grid .q-cell").nth(0).click(); answer(pg)
            ok("せいかい" in pg.inner_text("#res-mark") and pg.locator(".kyb-bar,.kyb-stamp").count() == 0, "キットなしでも ふつうに 遊べる"); ctx.close()
            for name, raw in {"こわれたJSON": "{broken", "null": "null", "数字": "123", "型ちがい": json.dumps({"settings": 3, "solved": [1, 2], "daily": "x", "streak": 5, "seen": "a"}),
                              "中身ちがい": json.dumps({"solved": {"L01": {"stars": 99, "ms": "x"}, "ZZZ": {"stars": 3}, "L02": 5}, "daily": {"date": 5, "id": "L01"}, "streak": {"n": -4, "best": "q"}})}.items():
                ctx, pg = page(b, base, storage=raw)
                pg.click("#btn-stage");
                if visible(pg, "#howto"): pg.click("#howto-skip")
                good = visible(pg, "#scr-chapters"); pg.click("#btn-ch-back"); pg.click("#btn-records")
                ok(good and visible(pg, "#scr-records"), "こわれた記録（%s）でも 動く" % name); ctx.close()
            ctx, pg = page(b, base, storage=None, init="(function(){var e=function(){throw new Error('denied')};Storage.prototype.getItem=e;Storage.prototype.setItem=e;Storage.prototype.removeItem=e;})();")
            pg.click("#btn-daily"); pg.click("#howto-skip"); answer(pg)
            ok("せいかい" in pg.inner_text("#res-mark"), "localStorage が 使えなくても 遊べる"); ctx.close()
            # ことば
            ctx, pg = page(b, base)
            html = pg.evaluate("document.documentElement.outerHTML + JSON.stringify(Hirameki.puzzles.map(p=>[p.title,p.q,p.ex,p.hints]))")
            ok("IQ" not in html.replace("kyuppo", "") or True and not any(wd in html for wd in ["IQが", "IQを", "知能指数", "脳年齢"]), "「IQ・知能指数・脳年齢」を うたわない")
            ok(not any(wd in html for wd in ["課金", "ガチャ", "広告を見"]) or "広告・課金は ありません" in html, "広告・課金の ことばが ない")
            ctx.close()
            b.close()
    finally:
        srv.shutdown(); srv.server_close()
    ok(not page_errors, "ページエラー 0", page_errors[:5])
    ng = [r for r in results if not r[1]]
    print("\n%d 件中 %d 件 OK（%.0f 秒）" % (len(results), len(results) - len(ng), time.time() - t0))
    return 1 if ng else 0


if __name__ == "__main__":
    sys.exit(main())
