"""ひらめきラボ 磨き（設定書 v1）の 前後の 写真（390x844）→ shots/polish/<name>_<ver>.png ＋ contact_sheet.png
使い方: python3 tools/polish/shots.py [before] [after]
before は `git archive <rev> | tar -x -C /home/claude/polish_srv_hirameki-lab/before`、after は この リポジトリへの リンク"""
import functools, http.server, socketserver, sys, threading, pathlib, json
REPO = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO / 'tests'))
import kyuppo_kit_pw as KIT
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFont
ROOT = '/home/claude/polish_srv_hirameki-lab'
OUT = REPO / 'shots' / 'polish'; OUT.mkdir(parents=True, exist_ok=True)
VERS = sys.argv[1:] or ['before', 'after']
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self): self.send_header('Cache-Control', 'no-store'); super().end_headers()
srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(Q, directory=ROOT)); srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start()
PORT = srv.server_address[1]
SEED = json.dumps({'v': 1, 'tutorial': True, 'settings': {'se': False}})
ANS = """(wrong) => { const c = Hirameki.cur(), v = c.v;
  if (v.type === 'choice') { let i = v.answer; if (wrong) i = v.choices.map((_, k) => k).filter(k => k !== v.answer && c.bad.indexOf(k) < 0)[0]; document.querySelector('#p-ans .choice[data-i="' + i + '"]').click(); }
  else if (v.type === 'order') { (wrong ? v.answer.slice().reverse() : v.answer).forEach(i => document.querySelector('#p-ans .order-pool .chip[data-i="' + i + '"]').click()); }
  else { const s = wrong ? String(v.answer + 1) : String(v.answer); s.split('').forEach(k => document.querySelector('#p-ans .key[data-k="' + k + '"]').click()); }
  document.getElementById('btn-answer').click(); }"""
def snap(pg, name, ver): pg.screenshot(path=str(OUT / ('%s_%s.png' % (name, ver))))
with sync_playwright() as p:
    b = p.chromium.launch()
    for ver in VERS:
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, locale='ja-JP', timezone_id='Asia/Tokyo')
        ctx.route(KIT.PATTERN, KIT._sync_handler)
        ctx.add_init_script("try{ if(!sessionStorage.getItem('__s')){ localStorage.setItem('hirameki.v1', %s); sessionStorage.setItem('__s','1'); } }catch(e){}" % json.dumps(SEED))
        pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('http://127.0.0.1:%d/%s/index.html' % (PORT, ver), wait_until='load'); pg.wait_for_timeout(1500)
        snap(pg, '1_title', ver)
        pg.click('#btn-stage'); pg.wait_for_timeout(400); snap(pg, '2_chapters', ver)
        pg.evaluate("Hirameki.open('L01')"); pg.wait_for_timeout(400); snap(pg, '3_question', ver)
        pg.evaluate(ANS, True); pg.wait_for_timeout(200); snap(pg, '4_wrong', ver)
        pg.evaluate("Hirameki.open('L01')"); pg.wait_for_timeout(200); pg.evaluate(ANS, False); pg.wait_for_timeout(900); snap(pg, '5_correct3', ver)
        pg.evaluate("Hirameki.open('T113')"); pg.wait_for_timeout(200); pg.click('#btn-pass'); pg.wait_for_timeout(600)
        pg.evaluate("document.getElementById('res-more').scrollIntoView({block:'start'})"); pg.wait_for_timeout(500); snap(pg, '6_kuwashiku', ver)
        pg.evaluate("Hirameki.open('S01')"); pg.wait_for_timeout(200); pg.evaluate(ANS, True); pg.wait_for_timeout(100)
        pg.evaluate(ANS, False); pg.wait_for_timeout(900); snap(pg, '7_correct2', ver)
        print(ver, 'errors', errs); ctx.close()
    b.close()
names = sorted({f.name.rsplit('_', 1)[0] for f in OUT.glob('*_*.png') if not f.name.startswith(('contact', 'faces'))})
TW = 195; TH = 422
font = ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc', 16)
COLS = 3; cellw = TW * 2 + 24; cellh = TH + 30
rows = (len(names) + COLS - 1) // COLS
sheet = Image.new('RGB', (COLS * cellw + 10, rows * cellh + 10), '#20202a'); d = ImageDraw.Draw(sheet)
for i, n in enumerate(names):
    x0 = 10 + (i % COLS) * cellw; y0 = 10 + (i // COLS) * cellh
    d.text((x0, y0), n + '（左：前／右：後）', fill='#fff', font=font)
    for j, v in enumerate(['before', 'after']):
        f = OUT / ('%s_%s.png' % (n, v))
        if f.exists(): sheet.paste(Image.open(f).convert('RGB').resize((TW, TH)), (x0 + j * (TW + 6), y0 + 24))
sheet.save(OUT / 'contact_sheet.png')
print('sheet', OUT / 'contact_sheet.png')
