# Writes the explanations and source sheets from tools/sheets.py into src/data.js.
#   python3 tools/apply_sheets.py
import json, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from sheets import ABOUT, COMMON, WHO, SHEET, MOED_SHEET

P = Path(__file__).resolve().parent.parent / 'src' / 'data.js'
src = P.read_text(encoding='utf8')
known = set(re.findall(r'"(\w+)":\s*\{', (P.parent / 'sources.js').read_text(encoding='utf8')))
js = lambda v: json.dumps(v, ensure_ascii=False)


def block(start_pat, text):
    """Return (start, end) of the entry that begins with start_pat, up to the next entry."""
    a = text.index(start_pat)
    nxt = re.search(r"\n  \{ (id|slug): '", text[a + 1:])
    return a, (a + 1 + nxt.start()) if nxt else len(text)


def set_line(text, a, b, key, value):
    seg = text[a:b]
    m = re.search(rf"\n    {key}: .*?(,)?(?= \}}|\n)", seg)
    if not m:
        raise SystemExit(f'no {key} in entry at {a}')
    return text[:a] + seg[:m.start()] + f"\n    {key}: {value}" + (m.group(1) or '') + seg[m.end():] + text[b:]


def sheet_js(steps):
    for k, _ in steps:
        if k != '#' and k not in known:
            raise SystemExit(f'unknown source {k}')
    return '[\n' + ',\n'.join(f'      [{js(k)}, {js(t)}]' for k, t in steps) + ']'


for cid, steps in SHEET.items():
    a, b = block(f"  {{ id: '{cid}'", src)
    if cid in ABOUT: src = set_line(src, a, b, 'about', js(ABOUT[cid])); a, b = block(f"  {{ id: '{cid}'", src)
    if cid in COMMON: src = set_line(src, a, b, 'common', js(COMMON[cid])); a, b = block(f"  {{ id: '{cid}'", src)
    seg = src[a:b]
    seg = re.sub(r"\n    (sources|sheet): \[.*?\](?= \}|,?\n)", lambda m: '\n    sheet: ' + sheet_js(steps), seg, count=1, flags=re.S)
    src = src[:a] + seg + src[b:]

for (cid, oid), who in WHO.items():
    a, b = block(f"  {{ id: '{cid}'", src)
    seg = src[a:b]
    m = re.search(rf"\['{oid}',.*?\n      ('(?:[^'\\]|\\.)*'|\"(?:[^\"\\]|\\.)*\")\]", seg, flags=re.S)
    if not m: raise SystemExit(f'no option {oid}')
    seg = seg[:m.start(1)] + js(who) + seg[m.end(1):]
    src = src[:a] + seg + src[b:]

for slug, steps in MOED_SHEET.items():
    a, b = block(f"  {{ slug: '{slug}'", src)
    seg = src[a:b]
    seg = re.sub(r"\n    (sources|sheet): \[.*?\](?= \}|,?\n)", lambda m: '\n    sheet: ' + sheet_js(steps), seg, count=1, flags=re.S)
    src = src[:a] + seg + src[b:]

P.write_text(src, encoding='utf8')
print('updated', P)
