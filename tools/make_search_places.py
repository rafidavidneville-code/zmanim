# Builds places-search.json, the list behind the city search on the Shabbat times page (#shabbat-times):
# every town of 5,000+ in the world and every listed place in Israel, with its country, time zone and height.
#
#   npm pack cities-500-structured@1.0.1   (GeoNames cities500, CC BY 4.0), unpack it, then:
#   python3 tools/make_search_places.py package/dist/cities500.txt
import difflib, json, math, re, sys, pathlib

HEB = re.compile('^[א-ת][א-ת׳״\'" ־-]*$')
root = pathlib.Path(__file__).resolve().parent.parent
tzs, rows = [], []
for line in open(sys.argv[1], encoding='utf8'):
    f = line.rstrip('\n').split('\t')
    name, ascii_name, alts, lat, lng, cc, admin, pop, tz = f[1], f[2], f[3], float(f[4]), float(f[5]), f[8], f[10], int(f[14] or 0), f[17]
    if not tz or not (pop >= 5000 or cc in ('IL', 'PS')) or f[7] in ('PPLX', 'PPLH', 'PPLQ', 'PPLW'):
        continue
    elev = int(f[15] or f[16] or 0)
    elev = 0 if elev < 0 else elev
    # in Israel, Judea and Samaria the clock is Israel's
    if cc in ('IL', 'PS') and tz != 'Asia/Gaza':
        tz = 'Asia/Jerusalem'
    if tz not in tzs:
        tzs.append(tz)
    he = next((a for a in alts.split(',') if HEB.match(a)), '')
    rows.append([name, cc, admin if cc == 'US' else '', round(lat, 4), round(lng, 4), elev, tzs.index(tz), pop,
                 he, ascii_name if ascii_name != name else ''])
# Israel: Hebrew names from the built-in list (places-il.json), and the towns GeoNames leaves out
il = json.load(open(root / 'places-il.json', encoding='utf8'))['il']
def km(a, b, c, d):
    return math.hypot(a - c, (b - d) * math.cos(math.radians((a + c) / 2))) * 111.2
local = [r for r in rows if r[1] in ('IL', 'PS')]
for r in local:
    r[8] = ''
def norm(n):
    return re.sub('[^a-z]', '', n.lower().replace('ʼ', ''))
for en, he, lat, lng, pop, elev in il:
    # the same town: close by AND called much the same (a neighbouring village must not get this town's name)
    near = [r for r in local if km(lat, lng, r[3], r[4]) < 4 and difflib.SequenceMatcher(None, norm(en), norm(r[9] or r[0])).ratio() > 0.72]
    if near:
        r = min(near, key=lambda r: km(lat, lng, r[3], r[4]))
        if he and not r[8]:
            r[8] = he
            if en.lower() not in (r[0] + ' ' + r[9]).lower():
                r[9] = (r[9] + ' ' + en).strip()
        continue
    if 'Asia/Jerusalem' not in tzs:
        tzs.append('Asia/Jerusalem')
    rows.append([en, 'IL', '', lat, lng, max(0, elev), tzs.index('Asia/Jerusalem'), pop, he, ''])
# a few the two sources name wrongly or not at all
for r in rows:
    if r[0] == 'Battir':
        r[8] = ''
for en, he, lat, lng, elev, pop in [('Beitar Illit', 'ביתר עילית', 31.699, 35.117, 740, 60000)]:
    if not any(r[0] == en for r in rows):
        rows.append([en, 'IL', '', lat, lng, elev, tzs.index('Asia/Jerusalem'), pop, he, ''])
rows.sort(key=lambda r: -r[7])
out = {'about': 'GeoNames cities500 (CC BY 4.0), by tools/make_search_places.py.', 'tz': tzs, 'p': rows}
(root / 'places-search.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')), encoding='utf8')
print(len(rows), 'places')
