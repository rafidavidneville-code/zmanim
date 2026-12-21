# Checks the location features. Needs Playwright and Chrome: python3 tools/check_location.py
# 1. Names the built-in lists give for well-known neighbourhoods.
# 2. End to end: turn on current location with a simulated GPS and check the name, accuracy and elevation shown.
# Serves the site through Playwright routing; OpenStreetMap and the elevation service are either blocked
# (as in the Claude app) or answered with a canned reply.
import asyncio, pathlib, mimetypes, json
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
PTS = {'Har Nof': (31.7860, 35.1745), 'Ramot': (31.8170, 35.1950), 'Geula': (31.7880, 35.2160), 'Rechavia': (31.7735, 35.2120), 'Gilo': (31.7330, 35.1830),
       'Bnei Brak': (32.0850, 34.8350), 'Ramat Beit Shemesh': (31.7130, 34.9830), 'Beitar Illit': (31.6970, 35.1160), 'Modiin Illit': (31.9330, 35.0430), 'Ramat Aviv': (32.1130, 34.8000),
       'Tzfat': (32.9650, 35.4960), 'Efrat': (31.6560, 35.1530), 'Haifa Carmel': (32.7990, 34.9890),
       'Borough Park': (40.6340, -73.9960), 'Williamsburg': (40.7081, -73.9571), 'Crown Heights': (40.6690, -73.9420), 'Lakewood': (40.0960, -74.2180), 'Monsey': (41.1112, -74.0685),
       'Golders Green': (51.5724, -0.1940), 'Stamford Hill': (51.5700, -0.0730), 'Gateshead': (54.9530, -1.6030), 'Antwerp': (51.2170, 4.4210), 'Prestwich': (53.5330, -2.2850)}

async def serve(route):
    path = ROOT / route.request.url.split('://', 1)[1].split('/', 1)[1].split('?')[0]
    if path.is_file(): await route.fulfill(path=str(path), content_type=mimetypes.guess_type(str(path))[0] or 'application/octet-stream')
    else: await route.fulfill(status=404, body='')

OSM = {'address': {'neighbourhood': 'הר נוף', 'suburb': 'הר נוף', 'city': 'ירושלים', 'country': 'ישראל'}}

async def run(b, name, lat, lng, acc, online, alt=None, altAcc=None, shot=None):
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, timezone_id='Asia/Jerusalem',
                              geolocation={'latitude': lat, 'longitude': lng, 'accuracy': acc}, permissions=['geolocation'])
    await ctx.route('https://zmanim.test/**', serve)
    async def osm(route):
        if online: await route.fulfill(status=200, content_type='application/json', body=json.dumps(OSM))
        else: await route.abort('blockedbyclient')
    async def elev(route):
        if online: await route.fulfill(status=200, content_type='application/json', body=json.dumps({'elevation': [812.0]}))
        else: await route.abort('blockedbyclient')
    await ctx.route('https://nominatim.openstreetmap.org/**', osm)
    await ctx.route('https://api.open-meteo.com/**', elev)
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto('https://zmanim.test/index.html#settings'); await pg.wait_for_timeout(400)
    await pg.check('#useGeo'); await pg.wait_for_timeout(2500)
    now = await pg.inner_text('#loc p.small'); info = await pg.inner_text('.geoinfo')
    await pg.goto('https://zmanim.test/index.html#today'); await pg.wait_for_timeout(500)
    home = await pg.inner_text('.daybar .small')
    await pg.click('[data-locsheet]'); await pg.wait_for_timeout(300)
    sheet = (await pg.inner_text('#sheet')).replace('\n', ' | ')
    if shot: await pg.screenshot(path=shot)
    print(f'== {name}\n  learn: {now}\n  info:  {info}\n  home:  {home}\n  sheet: {sheet[:300]}\n  errors: {errs}')
    await ctx.close()

async def names(b):
    ctx = await b.new_context(); await ctx.route('https://zmanim.test/**', serve)
    pg = await ctx.new_page(); await pg.goto('https://zmanim.test/index.html'); await pg.wait_for_timeout(300)
    await pg.evaluate("Promise.all([zmanimPlaces.loadPlaces('il'), zmanimPlaces.loadPlaces('world')])")
    print('Built-in names (no online maps):')
    for k, (la, ln) in PTS.items():
        lab = await pg.evaluate(f"zmanimPlaces.placeLabel({{lat:{la},lng:{ln},acc:10,place:zmanimPlaces.builtinPlace({la},{ln})}})")
        print(f'  {k:20s} {lab}')
    await ctx.close()

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        await names(b)
        await run(b, 'Har Nof, online', 31.7860, 35.1745, 8, True)
        await run(b, 'Har Nof, blocked (Claude app)', 31.7860, 35.1745, 8, False)
        await run(b, 'Ramat Beit Shemesh, blocked', 31.7130, 34.9830, 12, False)
        await run(b, 'Rough fix, blocked', 31.7860, 35.1745, 3000, False)
        await run(b, 'Borough Park, blocked', 40.6340, -73.9960, 10, False)
        await b.close()

asyncio.run(main())
