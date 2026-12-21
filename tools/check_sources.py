# Checks every source sheet: each source shows its highlights (Hebrew and English) and its "what we learn"
# note, every source is used somewhere, and the Hebrew reads in the right order. Also opens the calendar
# source pop-ups on the Learn page and those under "What you can do at this time" on each זמן page. Visits every
# זמן page and every page in Learn → Special times.
# Needs Playwright and Chrome: python3 tools/check_sources.py
import asyncio, json, sys, pathlib
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from source_notes import NOTES
from playwright.async_api import async_playwright
CHECK = open(HERE / 'check_hebrew_order.py').read().split('CHECK = r"""')[1].split('"""')[0]
U = (HERE.parent / 'index.html').as_uri()
_js = (HERE.parent / 'src' / 'sources.js').read_text(encoding='utf8')
SOURCES = json.loads(_js[_js.index('{'):_js.index('};\n') + 1])   # (PEOPLE follows it)

CARDS = """()=>[...document.querySelectorAll('.ss')].map(s=>({
  key: s.dataset.src,
  he: s.querySelectorAll('.src-he mark').length,
  en: [...s.querySelectorAll('.src-en mark')].map(m=>m.textContent).join(''),
  learn: !!s.querySelector('.learn p'), lead: (s.querySelector('.ss-lead')||{}).textContent||''}))"""


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for w in (1100, 390):
            ctx = await b.new_context(viewport={'width': w, 'height': 900}, timezone_id='Asia/Hebron')
            pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(U + '#learn'); await pg.wait_for_timeout(400)
            pages = ['#moadim'] + await pg.evaluate("[...document.querySelectorAll('a.zc')].map(a=>a.getAttribute('href'))")
            # and Special times: each time's own page
            await pg.goto(U + '#special'); await pg.wait_for_timeout(400)
            pages += await pg.evaluate("[...document.querySelectorAll('.spg a.zc')].map(a=>a.getAttribute('href'))")
            seen, problems, wrong, cards = set(), [], 0, 0
            for h in dict.fromkeys(pages):
                await pg.goto(U + h); await pg.wait_for_timeout(200)
                await pg.evaluate("document.querySelectorAll('details.ssd').forEach(d=>d.open=true)")
                for c in await pg.evaluate(CARDS):
                    cards += 1
                    k = c['key']; seen.add(k)
                    nh = len(NOTES[k][0]); en_expected = ''.join(NOTES[k][1]).replace(' ', '')
                    if c['he'] != nh or c['en'].replace(' ', '') != en_expected or not c['learn'] or len(c['lead']) < 8:
                        problems.append((h, k, c['he'], nh))
                o = await pg.evaluate(CHECK); wrong += o['nbad']
                if o['nbad']: problems.append((h, 'order', o['bad'][:3]))
                # the sources under "What you can do at this time", and on "Which time for what", open as pop-ups
                # with their highlights and note
                SB = '.cdlist .srcbtn, .usec .srcbtn'
                for i in range(await pg.locator(SB).count()):
                    k = await pg.locator(SB).nth(i).get_attribute('data-src'); seen.add(k)
                    await pg.locator(SB).nth(i).click(); await pg.wait_for_timeout(80)
                    ok = await pg.evaluate("[document.querySelectorAll('#sheet .src-he mark').length, !!document.querySelector('#sheet .learn p')]")
                    if ok[0] != len(NOTES[k][0]) or not ok[1]: problems.append((h, 'pop-up', k, ok))
                    o = await pg.evaluate(CHECK); wrong += o['nbad']
                    if o['nbad']: problems.append((h, k, 'order', o['bad'][:3]))
                    await pg.keyboard.press('Escape')
            # the calendar sources (Learn → Background) still open as pop-ups
            await pg.goto(U + '#background'); await pg.wait_for_timeout(300)
            for i in range(await pg.locator('.srcbtn').count()):
                k = await pg.locator('.srcbtn').nth(i).get_attribute('data-src'); seen.add(k)
                await pg.locator('.srcbtn').nth(i).click(); await pg.wait_for_timeout(80)
                if not await pg.evaluate("!!document.querySelector('#sheet .learn p')"): problems.append(('popup', k))
                await pg.keyboard.press('Escape')
            unused = sorted(set(NOTES) - seen)
            print(f'width {w}: {cards} source cards on {len(set(pages))} pages, sources used {len(seen & set(NOTES))}/{len(NOTES)}, '
                  f'problems {len(problems)}, Hebrew order wrong {wrong}, errors {errs}')
            if unused: print('   not used anywhere:', unused)
            for pr in problems[:8]: print('  ', pr)
            await ctx.close()
        await b.close()

asyncio.run(main())
