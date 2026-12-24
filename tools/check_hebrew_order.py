# Checks that neighbouring Hebrew words appear right-to-left on screen on every page.
# Words in different sentences or clauses, or either side of an opening bracket, quotation mark or long dash, are not neighbours:
# in English text they follow the sentence order, left to right.
# Needs Playwright and Chrome: python3 tools/check_hebrew_order.py
import asyncio, json
from playwright.async_api import async_playwright
import pathlib
U=(pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri()
CHECK = r"""
() => {
  const HEB=/[֐-׿]/, LAT=/[A-Za-z]/;
  const isBlock = el => { const d=getComputedStyle(el).display; return !/^inline/.test(d) && d!=='contents'; };
  const blockOf = n => { let e=n.parentElement; while(e && !isBlock(e)) e=e.parentElement; return e; };
  const roots=[...document.querySelectorAll('.view.on, #sheetBg:not([hidden]) .sheet')];
  const toks=[];
  for (const root of roots) {
    const w=document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n;
    while((n=w.nextNode())) {
      if (!n.parentElement.offsetParent && getComputedStyle(n.parentElement).position!=='fixed') continue;
      if (n.parentElement.closest('option,select,script,style,svg,blockquote')) continue;
      // a clause break (". ", ": ", "; ") or an opening bracket separates words: they are not neighbours
      const re=/[֐-׿]+|[A-Za-z]+|[.:;!?](?=\s|$)|[“”—(]|\s–\s/g; let m;
      while((m=re.exec(n.data))) {
        if (!HEB.test(m[0])) { toks.push({lat:true, blk:blockOf(n)}); continue; }
        const r=document.createRange(); r.setStart(n,m.index); r.setEnd(n,m.index+m[0].length);
        const b=r.getBoundingClientRect(); if(!b.width) continue;
        toks.push({w:m[0], x:b.left, y:Math.round(b.top), blk:blockOf(n)});
      }
    }
    toks.push({lat:true});
  }
  const bad=[]; let pairs=0;
  for (let i=1;i<toks.length;i++){
    const a=toks[i-1], b=toks[i];
    if (a.lat||b.lat||a.blk!==b.blk||Math.abs(a.y-b.y)>4) continue;
    pairs++;
    if (!(a.x > b.x)) bad.push(a.w+' → '+b.w);
  }
  // a right-to-left group must not swallow a clause break or half a bracket, or the sentence around it is reordered
  for (const root of roots) for (const g of root.querySelectorAll('bdi.hw')) {
    const t=g.textContent; if ((t.match(/\(/g)||[]).length!==(t.match(/\)/g)||[]).length || /[.:;!?]\s/.test(t)) bad.push('group: '+t);
  }
  return {pairs, bad: bad.slice(0,12), nbad: bad.length};
}
"""
async def check(pg, name):
    r = await pg.evaluate(CHECK)
    print(f"{name:34s} pairs={r['pairs']:4d} wrong={r['nbad']}", '' if not r['nbad'] else r['bad'])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for w in (1100, 390):
            ctx=await b.new_context(viewport={'width':w,'height':900},timezone_id='Asia/Hebron')
            pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
            print('=== width', w)
            await pg.goto(U+'#today'); await pg.wait_for_timeout(600); await check(pg,'today')
            for i in range(5): await pg.click('[data-day="1"]')
            await pg.wait_for_timeout(200); await check(pg,'today Fri (erev Chanukah)')
            await pg.click('[data-day="1"]'); await pg.wait_for_timeout(200); await check(pg,'today Shabbat Chanukah')
            await pg.locator('button.row').last.click(); await pg.wait_for_timeout(200); await check(pg,'row sheet'); await pg.keyboard.press('Escape')
            await pg.goto(U+'#calendar'); await pg.wait_for_timeout(400); await pg.click('[data-mon="1"]'); await pg.wait_for_timeout(300); await check(pg,'calendar Dec')
            for _ in range(3): await pg.click('[data-mon="1"]')
            await pg.wait_for_timeout(300); await check(pg,'calendar Mar')
            await pg.goto(U+'#daily'); await pg.wait_for_timeout(500); await check(pg,'daily checklist')
            await pg.goto(U+'#widgets'); await pg.wait_for_timeout(400); await check(pg,'widgets page')
            await pg.goto(U+'#learn'); await pg.wait_for_timeout(400); await check(pg,'learn hub')
            for part in ['special', 'settings', 'background']:
                await pg.goto(U+'#'+part); await pg.wait_for_timeout(400); await check(pg,'learn '+part)
            await pg.goto(U+'#learn'); await pg.wait_for_timeout(300)
            slugs = await pg.evaluate("CATS_SLUGS = [...document.querySelectorAll('a.zc')].map(a=>a.getAttribute('href'))")
            await pg.goto(U+'#special'); await pg.wait_for_timeout(300)
            slugs += await pg.evaluate("[...document.querySelectorAll('.spg a.zc')].map(a=>a.getAttribute('href'))")
            for s in slugs:
                await pg.goto(U+s); await pg.wait_for_timeout(250); await check(pg, s)
            await pg.goto(U+'#learn-ner-chanukah'); await pg.wait_for_timeout(300)
            n = await pg.locator('.srcbtn').count()
            for i in range(n):
                await pg.locator('.srcbtn').nth(i).click(); await pg.wait_for_timeout(150); await check(pg, 'source sheet %d' % i); await pg.keyboard.press('Escape')
            await pg.goto(U+'#moadim'); await pg.wait_for_timeout(400); await check(pg,'צומות וחגים')
            await pg.goto(U+'#dictionary'); await pg.wait_for_timeout(400); await check(pg,'dictionary')
            print('errors', errs)
            await ctx.close()
        await b.close()
asyncio.run(main())
