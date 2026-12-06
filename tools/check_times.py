"""Compare the site's times, to the second, with reference times from another calculator.

    python3 tools/check_times.py [REFERENCE.json]   (default: tools/hebcal_reference.json, times from hebcal.com)

REFERENCE.json: [{"name", "lat", "lng", "elev", "tz", "date": "YYYY-MM-DD", "times": {opinion id: "ISO time"}}].
Prints each difference in seconds and flags any over the tolerance (default 30 s)."""
import asyncio, json, sys
from datetime import datetime
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parent.parent
TOL = 30


async def route(r):
    path = r.request.url.split('zmanim.test/')[1].split('#')[0].split('?')[0] or 'index.html'
    f = ROOT / path
    await (r.fulfill(path=str(f)) if f.exists() else r.fulfill(status=404))


async def main(ref):
    bad = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        ctx = await b.new_context()
        await ctx.route('https://zmanim.test/**', route)
        pg = await ctx.new_page()
        await pg.goto('https://zmanim.test/index.html')
        for case in ref:
            y, m, d = map(int, case['date'].split('-'))
            loc = {k: case[k] for k in ('name', 'lat', 'lng', 'elev', 'tz')}
            ours = await pg.evaluate("([y, m, d, loc]) => { const Z = window.zmanimCalc, rd = Z.rdFromG(y, m, d); return [Z.dayCtx(rd, loc), Z.dayCtx(rd - 1, loc)]; }", [y, m, d, loc])
            print(f"== {case['name']} {case['date']}")
            for oid, iso in case['times'].items():
                prev = oid.endswith('@prev')
                o = ours[1 if prev else 0][oid.replace('@prev', '')]
                want = datetime.fromisoformat(iso).timestamp() * 1000
                diff = (o - want) / 1000 if o is not None else float('nan')
                flag = '' if abs(diff) <= TOL else '   <-- CHECK'
                bad += bool(flag)
                print(f"  {oid:12} {diff:+7.1f} s{flag}")
        await b.close()
    print('over tolerance:', bad)


asyncio.run(main(json.loads(Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).parent / 'hebcal_reference.json').read_text())))
