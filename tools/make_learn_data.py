"""Build src/learn_data.js from the Tanach Reader's data, so the daily checklist uses the same parsha calendar,
aliyot and chapters as that site.

    python3 tools/make_learn_data.py PATH/TO/tanach

LEARN_DATA = {
  parshiot: { id: [he, en, book, c1, v1, c2, v2, [[c, v] start of each of the 7 aliyot]] },
  shabbat:  [[ 'YYYY-MM-DD', [parsha ids] or 0, holiday name in Hebrew or '' ], …]   (Israel, from the Tanach Reader)
  books:    { slug: [he, en, [verses in each chapter]] }   (Torah and Nach)
  nach:     [slug, …]   (Nach in the Tanach Reader's order)
}"""
import json, re, sys
from pathlib import Path

root = Path(sys.argv[1])
idx = json.loads((root / 'data/index.json').read_text())
cal = json.loads((root / 'data/shabbat-il.json').read_text())
NIKUD = re.compile('[֑-ׇ]')

parshiot = {p['id']: [p['he'], p['en'], *p['range'], p['al']['s']] for p in idx['parshiot']}
nach = [b for sec in idx['sections'] if sec['id'] in ('neviim', 'ketuvim') for g in sec['groups'] for b in g['books']]
torah = [b for sec in idx['sections'] if sec['id'] == 'torah' for g in sec['groups'] for b in g['books']]
books = {b: [idx['books'][b]['he'], idx['books'][b]['en'], idx['books'][b]['verses']] for b in torah + nach}
shabbat = [[d, ids or 0, NIKUD.sub('', he or '')] for d, _hd, ids, _en, he in cal if d >= '2025-09-01']

data = {'parshiot': parshiot, 'shabbat': shabbat, 'books': books, 'nach': nach}
out = Path(__file__).resolve().parent.parent / 'src/learn_data.js'
out.write_text('// Built by tools/make_learn_data.py from the Tanach Reader (rafidavidneville-code/tanach) — do not edit\n'
               'const LEARN_DATA = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(out, out.stat().st_size, 'bytes;', len(parshiot), 'parshiot,', len(shabbat), 'Shabbatot,', len(nach), 'books of Nach,',
      sum(len(books[b][2]) for b in nach), 'chapters,', sum(sum(books[b][2]) for b in nach), 'pesukim')
