# Opens every source pop-up and checks highlights, notes and Hebrew word order.
# Needs Playwright and Chrome: python3 tools/check_sources.py
import asyncio, json, sys, pathlib
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from source_notes import NOTES
from playwright.async_api import async_playwright
CHECK=open(HERE / 'check_hebrew_order.py').read().split('CHECK = r"""')[1].split('"""')[0]
U=(HERE.parent / 'index.html').as_uri()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for w in (1100,390):
            ctx=await b.new_context(viewport={'width':w,'height':900},timezone_id='Asia/Hebron'); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.goto(U+'#learn'); await pg.wait_for_timeout(400)
            pages=['#learn','#moadim']+await pg.evaluate("[...document.querySelectorAll('a.zc')].map(a=>a.getAttribute('href'))")
            seen={}; problems=[]; wrong=0
            for pgh in pages:
                await pg.goto(U+pgh); await pg.wait_for_timeout(200)
                keys=await pg.evaluate("[...document.querySelectorAll('.srcbtn')].map(b=>b.dataset.src)")
                for i,k in enumerate(keys):
                    await pg.locator('.srcbtn').nth(i).click(); await pg.wait_for_timeout(80)
                    r=await pg.evaluate("""()=>({he:document.querySelectorAll('#sheet .src-he mark').length,
                        enText:[...document.querySelectorAll('#sheet .src-en mark')].map(m=>m.textContent).join(''),
                        learn:!!document.querySelector('#sheet .learn p'), learnLinks:document.querySelectorAll('#sheet .learn a.term').length})""")
                    o=await pg.evaluate(CHECK); wrong+=o['nbad']
                    nh=len(NOTES[k][0]); en_expected=''.join(NOTES[k][1]).replace(' ','')
                    if r['he']!=nh or r['enText'].replace(' ','')!=en_expected or not r['learn'] or o['nbad']:
                        problems.append((k,r,o['bad']))
                    seen[k]=1
                    await pg.keyboard.press('Escape')
            print(f'width {w}: sources opened {len(seen)}/{len(NOTES)}, problems {len(problems)}, Hebrew order wrong {wrong}, errors {errs}')
            for pr in problems[:8]: print('  ',pr)
            await ctx.close()
        await b.close()
asyncio.run(main())
