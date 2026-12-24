#!/usr/bin/env python3
"""ひらめきラボ 磨き（KYUPPO WORKS 設定書 v1）の テスト。 python3 tests/test_polish.py
リグの 写しが brand と 同じ・キュッポの 表情（考える／まちがい／★3／パス／くわしく）・曲と スイッチ・動きを減らす"""
import functools, http.server, json, os, socketserver, sys, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kyuppo_kit_pw
kyuppo_kit_pw.install()
from playwright.sync_api import sync_playwright
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
BRAND_RIG = '/home/claude/brand/bible/kyuppo-rig.js'
res = []
def ok(c, name, d=''):
    res.append(bool(c)); print(('  OK  ' if c else '  NG  ') + name + (('  … ' + str(d)) if d and not c else ''), flush=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(Q, directory=REPO)); srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
if os.path.exists(BRAND_RIG):
    ok(open(BRAND_RIG).read() == open(os.path.join(REPO, 'js/kyuppo-rig.js')).read(), 'リグの 写しが brand と 同じ')
m4a = os.path.join(REPO, 'audio/lab.m4a')
ok(os.path.exists(m4a) and 250000 < os.path.getsize(m4a) < 600000, '曲 audio/lab.m4a（0.25〜0.6MB）')
ANS = """(wrong) => { const c = Hirameki.cur(), v = c.v;
  if (v.type === 'choice') { let i = v.answer; if (wrong) i = v.choices.map((_, k) => k).filter(k => k !== v.answer && c.bad.indexOf(k) < 0)[0]; document.querySelector('#p-ans .choice[data-i="' + i + '"]').click(); }
  else { const s = wrong ? String(v.answer + 1) : String(v.answer); s.split('').forEach(k => document.querySelector('#p-ans .key[data-k="' + k + '"]').click()); }
  document.getElementById('btn-answer').click(); }"""
mood = lambda pg, i: pg.evaluate("document.getElementById(%s).dataset.mood" % json.dumps(i))
errs = []
with sync_playwright() as p:
    b = p.chromium.launch()
    for rm in ('no-preference', 'reduce'):
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, reduced_motion=rm)
        ctx.add_init_script("try{ if(!sessionStorage.getItem('__s')){ localStorage.setItem('hirameki.v1', JSON.stringify({tutorial:true})); sessionStorage.setItem('__s','1'); } }catch(e){}")
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(URL); pg.wait_for_selector('#scr-title:not([hidden])'); pg.wait_for_timeout(300)
        if rm == 'reduce':
            pg.evaluate("Hirameki.open('L01')"); pg.evaluate(ANS, True)
            ok(pg.evaluate("getComputedStyle(document.getElementById('p-kyu')).animationName") == 'none' and pg.evaluate("getComputedStyle(document.getElementById('hero-kyu')).animationName") == 'none', '動きを減らす：キュッポは 動かない（顔だけ 変わる）')
            ok(mood(pg, 'p-kyu') == 'worried', '動きを減らす：まちがい＝こまった 顔')
            ctx.close(); continue
        ok(mood(pg, 'hero-kyu') == 'normal' and pg.evaluate("document.getElementById('hero-kyu').naturalWidth > 0"), 'タイトル：キュッポ（リグ）')
        # 曲：最初の タップの あとに 鳴る・スイッチ
        pg.click('#btn-records'); pg.click('#btn-rec-back'); pg.wait_for_timeout(1500)
        info = pg.evaluate('HiramekiSound.music()')
        ok(info.get('unlocked') and info.get('want') == 'lab' and info.get('enabled'), '曲：タップの あと ひらめきの 小部屋', info)
        ok(abs(info.get('target', 0) - 0.13) < 1e-6, '曲：小さめの 音量（0.13）', info.get('target'))
        pg.click('#btn-bgm')
        ok(pg.evaluate('JSON.parse(localStorage.getItem("hirameki.v1")).settings.bgm') is False and 'オフ' in pg.inner_text('#btn-bgm') and not pg.evaluate('HiramekiSound.music().enabled'), '曲 オフ：曲だけ 止まる・保存')
        ok(not pg.evaluate('HiramekiSound.isMuted()'), '曲 オフでも 効果音は 鳴る')
        pg.reload(); pg.wait_for_selector('#scr-title:not([hidden])')
        ok('オフ' in pg.inner_text('#btn-bgm'), '曲の 設定が 残る')
        pg.click('#btn-bgm'); pg.click('#btn-sound')
        ok(not pg.evaluate('HiramekiSound.music().enabled') and pg.evaluate("document.getElementById('btn-bgm').disabled"), '音 オフ：曲も 消える')
        pg.click('#btn-sound')
        # 表情
        pg.evaluate("Hirameki.open('L01')")
        ok(mood(pg, 'p-kyu') == 'focused', '問題：考える 間＝しゅうちゅう')
        pg.click('#btn-hint'); ok(mood(pg, 'p-kyu') == 'wink', 'ヒント＝ウインク')
        pg.evaluate(ANS, True); ok(mood(pg, 'p-kyu') == 'worried', 'まちがい＝こまった')
        pg.wait_for_timeout(2400); ok(mood(pg, 'p-kyu') == 'focused', 'すこし たつと しゅうちゅうに もどる')
        # 大きな 考える キュッポ（360x740）：問題文・図・選択肢・時間に 重ならない
        pg.set_viewport_size({'width': 360, 'height': 740})
        OVER = '''(()=>{const k=document.getElementById('p-kyu-wrap').getBoundingClientRect(),hit=r=>r.width>0&&r.height>0&&r.left<k.right-1&&r.right>k.left+1&&r.top<k.bottom-1&&r.bottom>k.top+1;
          const tx=id=>{const rg=document.createRange();rg.selectNodeContents(document.getElementById(id));return [...rg.getClientRects()].filter(hit).length};
          const bad=tx('p-q')+tx('p-title')+[...document.querySelectorAll('#p-fig *, #p-ans .choice, #p-ans button, #p-time')].filter(e=>hit(e.getBoundingClientRect())).length;
          return [Math.round(k.width),bad,k.right<=innerWidth]})()'''
        for pid in ['L01', 'X04', 'A14', 'M68', 'T45']:
            pg.evaluate("(id)=>Hirameki.open(id)", pid); pg.wait_for_timeout(700)
            w, bad, inside = pg.evaluate(OVER)
            ok(w >= 64 and bad == 0 and inside and pg.evaluate("getComputedStyle(document.getElementById('p-kyu-say')).display") != 'none', '考える キュッポ（%s）：大きく・ふきだし つき・問題と 選択肢に 重ならない' % pid, [w, bad])
        pg.evaluate("Hirameki.open('L01')")
        ok(pg.evaluate("document.getElementById('p-kyu-wrap').classList.contains('pop')"), '問題が 始まると キュッポが ぽんと 出る')
        pg.evaluate("Hirameki.open('L01')"); pg.evaluate(ANS, False)
        ok(mood(pg, 'res-kyu') == 'proud', '★3＝えっへん')
        pg.evaluate("Hirameki.open('L01')"); pg.click('#btn-hint'); pg.evaluate(ANS, False)
        ok(mood(pg, 'res-kyu') == 'excited', '★2＝わくわく')
        pg.evaluate("Hirameki.open('T113')"); pg.click('#btn-pass')
        ok(mood(pg, 'res-kyu') == 'wink', 'パス＝ウインク')
        ok(pg.evaluate("!!document.querySelector('#res-more .more-idea img.kyu-think[data-mood=focused]')"), 'くわしく：考える キュッポ')
        ok(pg.evaluate("document.querySelector('#res-more .more-idea').innerText.trim().indexOf('考え方の カギ') === 0"), 'くわしく：キュッポの 絵が 文字に まざらない')
        ok(pg.evaluate("document.documentElement.scrollWidth <= innerWidth + .5"), 'はみ出さない')
        ctx.close()
    for w, h in ((320, 568), (375, 667)):
        ctx = b.new_context(viewport={'width': w, 'height': h}, has_touch=True)
        ctx.add_init_script("try{ localStorage.setItem('hirameki.v1', JSON.stringify({tutorial:true})); }catch(e){}")
        pg = ctx.new_page(); pg.goto(URL); pg.wait_for_selector('#scr-title:not([hidden])'); pg.wait_for_timeout(300)
        ok(pg.evaluate("[...document.querySelectorAll('.sub-actions .btn')].every(b=>b.scrollWidth<=b.clientWidth+1 && b.getBoundingClientRect().right<=innerWidth)"), '%dx%d：下の 4つの ボタンが はみ出さない' % (w, h))
        ctx.close()
    b.close()
ok(not errs, 'ページエラー 0', errs)
print('%d 件中 %d 件 OK' % (len(res), sum(res)))
sys.exit(0 if all(res) else 1)
