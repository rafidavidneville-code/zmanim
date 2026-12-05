# Builds places-il.json and places-world.json: the built-in list of towns and neighbourhoods used to name the current location
# when the site cannot reach OpenStreetMap (for example inside the Claude app, which blocks outside requests).
#
#   python3 tools/make_places.py CITIES500_TXT MUNICIPALITIES_DIR WOF_DIR [WOF_DIR …]
#
# MUNICIPALITIES_DIR  a checkout of https://github.com/idoivri/israel-municipalities-polygons (2016):
#               municipalities.geojson, the boundary of every city, local council and regional council in Israel,
#               in Hebrew, plus folders with the outlines of towns in Judea and Samaria.
# WOF_DIR       checkouts of https://github.com/whosonfirst-data/whosonfirst-data-admin-il and -admin-ps
#               (CC BY 4.0; includes GeoNames and Quattroshapes data): towns with Hebrew names, populations and
#               elevations, and some neighbourhoods (a few with boundaries).
# CITIES500_TXT GeoNames cities500.txt (CC BY 4.0), e.g. from the npm package cities-500-structured@1.0.1.
#               Everywhere else: every place near the communities in the city list, and towns of 15,000+.
import json, glob, math, re, sys, os

HEB = re.compile('[א-ת]')
c500, muni_path, wof_dirs = sys.argv[1], sys.argv[2], sys.argv[3:]
here = os.path.dirname(os.path.abspath(__file__))
data_js = open(os.path.join(here, '..', 'src', 'data.js'), encoding='utf8').read()
cities = [(float(a), float(b), int(il)) for a, b, il in
          re.findall(r"\['[^']+', '[^']+', (-?[\d.]+), (-?[\d.]+), -?\d+, '[^']+', (\d), \d+\]", data_js)]
assert len(cities) > 20, 'could not read CITIES from src/data.js'

def km(a, b, c, d):
    return math.hypot(a - c, (b - d) * math.cos(math.radians((a + c) / 2))) * 111.2

def simplify(pts, tol):
    if len(pts) < 4: return pts
    (x1, y1), (x2, y2) = pts[0], pts[-1]
    dmax, idx = 0, 0
    for i in range(1, len(pts) - 1):
        x, y = pts[i]
        dx, dy = x2 - x1, y2 - y1
        n = math.hypot(dx, dy) or 1e-12
        dist = abs(dy * x - dx * y + x2 * y1 - y2 * x1) / n if (dx or dy) else math.hypot(x - x1, y - y1)
        if dist > dmax: dmax, idx = dist, i
    if dmax <= tol: return [pts[0], pts[-1]]
    return simplify(pts[:idx + 1], tol)[:-1] + simplify(pts[idx:], tol)

def rings(geom):
    polys = [geom['coordinates']] if geom['type'] == 'Polygon' else geom['coordinates'] if geom['type'] == 'MultiPolygon' else []
    out = []
    for poly in polys:
        r = simplify([(round(x, 5), round(y, 5)) for x, y in poly[0]], 0.00015)
        if len(r) >= 4: out.append([round(v, 4) for p in r for v in (p[1], p[0])])  # flat lat,lng list
    return out

def current(p):
    return p.get('mz:is_current') != 0 and not p.get('edtf:deprecated')

NIQQUD = re.compile('[\u0591-\u05c7\u200e\u200f\u202a-\u202e\u2066-\u2069]')
def he_name(p):
    for k in ('name:heb_x_preferred', 'name:heb_x_variant'):
        for n in p.get(k) or []:
            n = NIQQUD.sub('', n).strip()
            if HEB.search(n) and not re.search('[A-Za-z]', n): return n
    return ''
# Some Hebrew names in the data belong to a different place. Keep a neighbourhood's Hebrew name only when its
# first letter could begin the English name (e.g. 'Kiryat Shmu’el' is not 'גבעת שמואל').
FIRST = {'א': 'aeiou', 'ב': 'bv', 'ג': 'gj', 'ד': 'd', 'ה': 'hae', 'ו': 'vwou', 'ז': 'z', 'ח': 'hck', 'ט': 't', 'י': 'yije',
         'כ': 'kch', 'ל': 'l', 'מ': 'm', 'נ': 'n', 'ס': 's', 'ע': 'aeiou', 'פ': 'pf', 'צ': 'tzcs', 'ק': 'kqc', 'ר': 'r', 'ש': 'sc', 'ת': 't'}
def he_matches(he, en):
    e = re.sub("[^a-z]", '', en.lower()[:3])
    return bool(he and e) and e[0] in FIRST.get(he[0], '')

towns, tid, hoods = [], {}, []
files = [f for d in wof_dirs for f in sorted(glob.glob(os.path.join(d, 'data', '**', '*.geojson'), recursive=True))]
for f in files:
    if '-alt-' in f: continue
    d = json.load(open(f, encoding='utf8')); p = d['properties']; pt = p.get('wof:placetype')
    if pt not in ('locality', 'neighbourhood') or not current(p): continue
    if (p.get('gn:fcode') or p.get('gn:feature_code') or '') in ('PPLH', 'PPLQ', 'PPLW'): continue  # historical or abandoned
    lat = p.get('lbl:latitude', p['geom:latitude']); lng = p.get('lbl:longitude', p['geom:longitude'])
    en = ((p.get('name:eng_x_preferred') or [None])[0] or p['wof:name']).strip()
    if pt == 'locality':
        tid[p['wof:id']] = len(towns)
        towns.append([en, he_name(p), round(lat, 4), round(lng, 4), int(p.get('wof:population') or p.get('gn:population') or 0), int(p.get('gn:dem') or -999)])
    else:
        he = he_name(p)
        hoods.append([en, he if he_matches(he, en) else '', round(lat, 4), round(lng, 4), int(p.get('gn:dem') or -999), rings(d['geometry'])])

# drop duplicate neighbourhoods (the same name twice within 1.5 km), keeping the one with a boundary
hoods.sort(key=lambda h: -len(h[5]))
kept = []
for h in hoods:
    key = h[1] or h[0].lower()
    if any((k[1] or k[0].lower()) == key and km(h[2], h[3], k[2], k[3]) < 1.5 for k in kept): continue
    kept.append(h)
hoods = kept

# fill missing town elevations from the nearest GeoNames place
world, seen = [], set()
rows = [l.rstrip('\n').split('\t') for l in open(c500, encoding='utf8')]
ilrows = [(float(r[4]), float(r[5]), int(r[16]) if r[16].lstrip('-').isdigit() else -999) for r in rows if r[8] in ('IL', 'PS')]
ilpop = [(float(r[4]), float(r[5]), int(r[14] or 0)) for r in rows if r[8] in ('IL', 'PS')]
for t in towns:
    if t[5] == -999 and ilrows:
        best = min(ilrows, key=lambda r: km(t[2], t[3], r[0], r[1]))
        if km(t[2], t[3], best[0], best[1]) < 4: t[5] = best[2]
    if not t[4] and ilpop:  # many towns lack a population; take GeoNames' for the same spot
        best = min(ilpop, key=lambda r: km(t[2], t[3], r[0], r[1]))
        if km(t[2], t[3], best[0], best[1]) < 1.5: t[4] = best[2]
# GeoNames towns the other data lacks (e.g. Beitar Illit), with a Hebrew name from GeoNames' alternate names
for r in rows:
    if r[8] not in ('IL', 'PS') or r[6] != 'P': continue
    lat, lng = float(r[4]), float(r[5])
    if any(abs(t[2] - lat) < 0.02 and km(lat, lng, t[2], t[3]) < 1.0 for t in towns): continue
    he = next((NIQQUD.sub('', n).strip() for n in r[3].split(',') if HEB.search(n) and not re.search('[A-Za-z]', n)), '')
    towns.append([r[1], he, round(lat, 4), round(lng, 4), int(r[14] or 0), int(r[16]) if r[16].lstrip('-').isdigit() else -999])
# the same town can appear in both files: keep the first
uniq = []
for t in towns:
    if any((u[1] and u[1] == t[1] or u[0] == t[0]) and km(t[2], t[3], u[2], u[3]) < 3 for u in uniq): continue
    uniq.append(t)
towns = uniq
diaspora = [(a, b) for a, b, il in cities if not il]
for r in rows:
    if r[8] in ('IL', 'PS') or r[6] != 'P': continue
    lat, lng, pop = float(r[4]), float(r[5]), int(r[14] or 0)
    near = any(abs(lat - a) < 0.6 and km(lat, lng, a, b) < 50 for a, b in diaspora)
    if not near and pop < 15000: continue
    dem = int(r[16]) if r[16].lstrip('-').isdigit() else -999
    world.append([r[1], round(lat, 4), round(lng, 4), pop, dem])

# municipal boundaries; a regional council (no town of the same name inside it) is named by its nearest village instead
norm = lambda n: re.sub('[^\u05d0-\u05ea]', '', n.replace('קריית', 'קרית'))
munis = []
feats = json.load(open(os.path.join(muni_path, 'municipalities.geojson'), encoding='utf8'))['features']
main = {f['properties'].get('MUN_HEB') for f in feats}
for g in sorted(glob.glob(os.path.join(muni_path, '*', '*.geojson'))):  # towns in Judea and Samaria
    g = json.load(open(g, encoding='utf8'))
    for f in g.get('features', [g]):
        n = f['properties'].get('MUN_HEB') or f['properties'].get('name') or ''
        if n and n not in main and not re.search('אזור תעשי|בית עלמין', n):
            feats.append({'properties': {'MUN_HEB': n, 'town': 1}, 'geometry': f['geometry']})
for f in feats:
    he = re.sub(r'\s*-\s*', '-', NIQQUD.sub('', f['properties'].get('MUN_HEB') or '').strip())
    if not he or he == 'ללא שיפוט': continue
    rs = []
    for r in rings(f['geometry']):
        pts = [(r[i + 1], r[i]) for i in range(0, len(r), 2)]
        r2 = simplify(pts, 0.0006)
        if len(r2) >= 4: rs.append([round(v, 4) for q in r2 for v in (q[1], q[0])])
    if not rs: continue
    lats = [v for r in rs for v in r[0::2]]; lngs = [v for r in rs for v in r[1::2]]
    en = re.sub('[^a-z]', '', (f['properties'].get('MUN_ENG') or '').lower())
    munis.append([he, 0 if f['properties'].get('town') else 1, [min(lats), min(lngs), max(lats), max(lngs)], rs, en])
enorm = lambda n: re.sub('[^a-z]', '', n.lower())
def same(t, m):
    if t[1] and norm(t[1]) == norm(m[0]): return True
    e = enorm(t[0]); return len(e) > 3 and len(m[4]) > 3 and (e in m[4] or m[4] in e)
for m in munis:  # a town of the same name within 15 km of any piece of the same council; its elevation
    boxes = [n[2] for n in munis if n[0] == m[0]]
    match = [t for t in towns if same(t, m) and any(b[0] - 0.15 <= t[2] <= b[2] + 0.15 and b[1] - 0.15 <= t[3] <= b[3] + 0.15 for b in boxes)]
    if m[1] == 1: m[1] = 0 if match else 1
    m[4] = next((t[5] for t in match if t[5] > -999), -999)

out = {
    'about': 'Built-in place names for naming your location. Israel: municipal boundaries (israel-municipalities-polygons, 2016) and Who’s On First (CC BY 4.0, including GeoNames and Quattroshapes). Elsewhere: GeoNames cities500 (CC BY 4.0). Built by tools/make_places.py.',
    'muni': munis, 'il': towns, 'hood': [h[:4] + [h[5], h[4]] for h in hoods], 'w': world}
about = out.pop('about'); world = out.pop('w')
path = os.path.join(here, '..', 'places-il.json')
json.dump(dict(about=about, **out), open(path, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
wpath = os.path.join(here, '..', 'places-world.json')
json.dump({'about': about, 'w': world}, open(wpath, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print('regional councils (named by their nearest village):', ', '.join(m[0] for m in munis if m[1]))
print(f'municipalities {len(munis)} ({sum(len(r)//2 for m in munis for r in m[3])} boundary points); towns in Israel {len(towns)} ({sum(1 for t in towns if t[1])} with Hebrew names), neighbourhoods {len(hoods)} '
      f'({sum(1 for h in hoods if h[5])} with boundaries), elsewhere {len(world)}; {os.path.getsize(path)/1e6:.2f} MB + {os.path.getsize(wpath)/1e6:.2f} MB')
