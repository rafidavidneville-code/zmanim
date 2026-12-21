# Our times next to KosherJava's and Hebcal's, worked out by their own libraries, for 15 places on 14 dates.
#   cd tools/reference && npm install && node gen.mjs && cd ../.. && python3 tools/compare_reference.py
# Also: node tools/reference/cal.mjs (the calendar against Hebcal, 40 years; copy src/engine.js to engine.cjs first)
# and node tools/reference/chabad.mjs (chabad.org's published times, fetched 21 Dec 2026, next to each opinion).
# "missing" where ours has a time and theirs none: the darkest point of the night, shown when the sun doesn't reach an angle.
import asyncio, json, sys, math, pathlib
from collections import defaultdict
from playwright.async_api import async_playwright
REF = json.load(open(pathlib.Path(__file__).resolve().parent / 'reference' / 'ref.json'))
SITE = 'https://zmanim.test/'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        ctx = await b.new_context()
        html = (pathlib.Path(__file__).resolve().parent.parent / 'index.html').read_text(encoding='utf-8')
        await ctx.route(SITE + '**', lambda r: r.fulfill(body=html, content_type='text/html') if r.request.url.split('#')[0] == SITE else r.fulfill(status=404))
        pg = await ctx.new_page(); await pg.goto(SITE); await pg.wait_for_timeout(500)
        ours = await pg.evaluate("""(ref) => ref.map(c => { const Z = window.zmanimCalc, [y, m, d] = c.date.split('-').map(Number);
            const loc = { name: c.name, lat: c.lat, lng: c.lng, elev: c.elev, tz: c.tz }; const v = Z.dayCtx(Z.rdFromG(y, m, d), loc);
            for (const k in v) if (!isFinite(v[k])) v[k] = null; return v; })""", REF)
        await b.close()
    stats = defaultdict(lambda: {'n': 0, 'max': 0, 'worst': '', 'miss': []})
    for case, o in zip(REF, ours):
        for src in ('kj', 'hc'):
            for oid, want in case[src].items():
                mine = o.get('ch' if oid == 'ch_half' else oid, 'absent')
                if mine == 'absent' or isinstance(want, str): continue
                s = stats[(src, oid)]
                if (mine is None) != (want is None):
                    s['miss'].append(f"{case['name']} {case['date']}: ours {'none' if mine is None else 'a time'}, theirs {'none' if want is None else 'a time'}"); continue
                if mine is None: continue
                dd = (mine - want) / 1000; s['n'] += 1
                if abs(dd) > abs(s['max']): s['max'] = dd; s['worst'] = f"{case['name']} {case['date']}"
    bad = 0
    for (src, oid), s in sorted(stats.items(), key=lambda kv: (kv[0][1], kv[0][0])):
        flag = abs(s['max']) > (30 if src == 'hc' else 5)
        bad += flag or bool(s['miss'])
        print(f"{oid:9} {'KosherJava' if src == 'kj' else 'Hebcal':10} n={s['n']:3}  largest {s['max']:+8.1f} s ({s['worst']}){'   <-- CHECK' if flag else ''}")
        for mm in s['miss'][:4]: print('            missing:', mm)
        if len(s['miss']) > 4: print('            … and', len(s['miss']) - 4, 'more')
    print('to check:', bad)
asyncio.run(main())
