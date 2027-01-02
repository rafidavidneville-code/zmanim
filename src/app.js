const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY = 'zmanim.prefs.v1';
const clone = o => JSON.parse(JSON.stringify(o));
const TERM = /\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g;

/* ---------- Hebrew inside English text ----------
   Neighbouring Hebrew — words, dictionary links, and anything between them that contains no Latin letters
   (spaces, punctuation, numbers) — is grouped into ONE right-to-left unit, so the words keep their Hebrew order. */
const HEB = /[֐-׿יִ-ﭏ]/, LAT = /[A-Za-zÀ-ɏ]/, STRONG = /[A-Za-zÀ-ɏ֐-׿יִ-ﭏ]/;
const label0 = slug => { const d = DICTMAP[slug]; return d ? d.he.replace(/ \(.*\)$/, '').split(' / ')[0] : slug; };
const plain = s => String(s || '').replace(TERM, (m, slug, label) => label || label0(slug));
const firstSentence = s => { const t = plain(s), i = t.indexOf('. '); return i > 0 ? t.slice(0, i + 1) : t; };
const firstStrong = s => { const m = plain(s).match(STRONG); return m ? (HEB.test(m[0]) ? 'rtl' : 'ltr') : null; };
function bidiItems(src, links) {
  //  …  mark highlighted stretches (see tools/make_sources.py); each piece remembers whether it is highlighted
  const items = [], re = new RegExp(TERM.source, 'g'); let last = 0, m, mk = false;
  const pushText = str => {
    for (const part of str.split(/([])/)) {
      if (part === '') { mk = true; continue; }
      if (part === '') { mk = false; continue; }
      const r = /[֐-׿יִ-ﭏ]+/g; let i = 0, mm;
      while ((mm = r.exec(part))) { if (mm.index > i) items.push({ k: 'x', s: part.slice(i, mm.index), m: mk }); items.push({ k: 'h', s: mm[0], m: mk }); i = r.lastIndex; }
      if (i < part.length) items.push({ k: 'x', s: part.slice(i), m: mk });
    }
  };
  if (links) while ((m = re.exec(src))) { pushText(src.slice(last, m.index)); items.push({ k: 'l', slug: m[1], s: m[2] || label0(m[1]), m: mk }); last = re.lastIndex; }
  pushText(src.slice(last));
  return items;
}
const isHe = it => !!it && (it.k === 'h' || (it.k === 'l' && HEB.test(it.s)));
const isNeutral = it => !!it && it.k === 'x' && !LAT.test(it.s);
function itemHtml(it) {
  const d = it.k === 'l' && DICTMAP[it.slug];
  const h = d ? `<a class="term" href="#dict-${it.slug}" title="${esc(firstSentence(d.def))}">${esc(it.s)}</a>` : esc(it.s);
  return it.m ? `<mark>${h}</mark>` : h;
}
function bidiHtml(items) {
  let out = '';
  for (let i = 0; i < items.length; i++) {
    if (!isHe(items[i])) { out += itemHtml(items[i]); continue; }
    // join Hebrew pieces with the neutral text between them, but not across a clause break (". ", ": ", "; "), nor a
    // quotation mark or long dash: those belong to the English sentence, and joining across them turned words
    // round (“ברייתות, “ר׳ יהודה” came out in the wrong order). Commas stay joined, so a Hebrew list reads right to left
    let j = i;
    while (isNeutral(items[j + 1]) && !/[.:;!?]\s|[“”—]|\s–\s/.test(items[j + 1].s) && isHe(items[j + 2])) j += 2;
    const opens = k => { let n = 0; for (let q = i; q <= k; q++) n += (items[q].s.match(/\(/g) || []).length - (items[q].s.match(/\)/g) || []).length; return n; };
    const closes = items[j + 1] && items[j + 1].k === 'x' && items[j + 1].s.startsWith(')');
    // keep brackets inside the group balanced: take the closing bracket in, or stop the group before the unclosed one
    if (opens(j) > 0 && !closes) while (j > i && opens(j) > 0) j -= 2;
    let g = '';
    for (let q = i; q <= j; q++) g += itemHtml(items[q]);
    if (opens(j) > 0 && closes) { g += ')'; items[j + 1] = { k: 'x', s: items[j + 1].s.slice(1) }; }
    out += `<bdi dir="rtl" class="hw">${g}</bdi>`; i = j;
  }
  return out;
}
const txt = s => bidiHtml(bidiItems(String(s == null ? '' : s), false));
// The same for plain text, where no HTML can go (a menu's options): each Hebrew stretch is isolated with Unicode's
// right-to-left isolate (U+2067 … U+2069), so brackets and numbers next to it keep to the English order — without
// it "נץ אמיתי (1.583°)" in a menu showed its brackets the wrong way round
const plainBidi = s => String(s == null ? '' : s).replace(/[֐-׿](?:[֐-׿\s"'״׳־–,.-]*[֐-׿])?/g, m => '\u2067' + m + '\u2069');
const rich = s => bidiHtml(bidiItems(String(s || ''), true));
// A label that starts with Hebrew is laid out right-to-left as a whole (numbers and Latin inside keep their own direction)
// (inside a right-to-left label, a run of Latin letters and numbers such as "72 min" is kept left to right: without
// that, the space between a number and a word takes the label's direction and "72 min" shows as "min 72")
const ltrRuns = h => h.replace(/(^|>)([^<]+)(?=<|$)/g, (m, a, t) => a + t.replace(/[A-Za-z0-9][A-Za-z0-9.,:°½'’%\/ ()-]*[A-Za-z0-9°½%)]|[A-Za-z0-9]/g,
  (x, off, str) => str[off - 1] === '&' || str[off - 1] === '#' || !/[A-Za-z]/.test(x) || !/\s/.test(x.trim()) && !/\d/.test(x) ? x : `<bdi dir="ltr">${x}</bdi>`));
const L = s => firstStrong(s) === 'rtl' ? `<bdi dir="rtl" class="lab">${ltrRuns(txt(s))}</bdi>` : txt(s);

/* ---------- preferences ---------- */
function guessCity() {
  let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  if (tz === 'Asia/Hebron' || tz === 'Asia/Gaza' || tz === 'Asia/Tel_Aviv') tz = 'Asia/Jerusalem';
  return CITIES.find(c => c.tz === tz) || CITIES[0];
}
function defaults() {
  const c = guessCity(), pr = PRESETS[c.il ? 'israel' : 'diaspora'], sel = clone(pr.sel);
  sel.candles = ['c' + c.candles];
  return { loc: { name: c.name, lat: c.lat, lng: c.lng, elev: c.elev, tz: c.tz }, israel: c.il, h24: c.country !== 'USA', sel, motzUse: '',
    cal: { cand: true, chan: true, fast: true, moed: true, sr: false, ss: false, shema: false, tz: false }, useGeo: false, geoFix: null, places: [], wcity: null, spotNames: [], sheetLang: 'both', scheme: 'techelet', mode: 'auto',
    sheetParts: { shevii: true, rashi: true, divrei: true, cards: true, nach: true, times: true } };   // what goes on the Shabbat sheet
}
const validTz = tz => { try { new Intl.DateTimeFormat('en', { timeZone: tz }); return true; } catch (e) { return false; } };
let P = defaults();
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.loc && s.sel) P = Object.assign(P, s); } catch (e) {}
function normalise() {
  const d = defaults();
  if (!validTz(P.loc.tz)) P.loc = d.loc;
  if (!Array.isArray(P.places)) P.places = [];
  if (!Array.isArray(P.spotNames)) P.spotNames = [];
  if (!['both', 'he', 'en'].includes(P.sheetLang)) P.sheetLang = 'both';
  P.cal = Object.assign({}, d.cal, P.cal || {});
  P.sheetParts = Object.assign({}, d.sheetParts, P.sheetParts || {});
  // older settings kept the מוצאי שבת choice elsewhere
  if (P.sel.havdalah) { if (!P.sel.motzash && MOTZASH_MAP[P.sel.havdalah[0]]) P.sel.motzash = [MOTZASH_MAP[P.sel.havdalah[0]]]; delete P.sel.havdalah; }
  if ('motzash' in P) { if (!P.sel.motzash && MOTZASH_MAP[P.motzash]) P.sel.motzash = [MOTZASH_MAP[P.motzash]]; delete P.motzash; }
  if (P.motzUse && (!OP[P.motzUse] || OP[P.motzUse].cat.id !== 'motzash')) P.motzUse = '';
  if (P.fastStart && (!OP[P.fastStart] || OP[P.fastStart].cat.id !== 'alos')) P.fastStart = '';
  if (P.fastEnd && (!OP[P.fastEnd] || OP[P.fastEnd].cat.id !== 'tzeis')) P.fastEnd = '';
  normaliseUses();   // the other times for particular purposes (uses.js)
  normalisePlans();  // what's on the לימוד יומי list, and your learning plans (plans.js)
  for (const c of CATS) { P.sel[c.id] = (P.sel[c.id] || d.sel[c.id] || []).filter(id => OP[id] && OP[id].cat === c); if ((c.single || c.id === 'motzash') && !P.sel[c.id].length) P.sel[c.id] = (d.sel[c.id] || [c.ops[0][0]]).slice(); }
}
normalise();
var booted = false; // set by start.js once every part of the page is ready
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} if (booted) noteSettings(true); };
save();

/* ---------- appearance ---------- */
const SCHEMES = [
  { id: 'techelet', name: 'תכלת', field: '#1b4aa0', fieldD: '#13285c', bg: '#ffffff', accent: '#1b4aa0', red: '#c22d2d', ink: '#141a2e' },
  { id: 'stone', name: 'Jerusalem stone', field: '#4b5a26', fieldD: '#2a3118', bg: '#f4f0e8', accent: '#55691f', red: '#b0352a', ink: '#2a261f' },
  { id: 'kinneret', name: 'כנרת', field: '#0b5a6a', fieldD: '#0a3640', bg: '#ffffff', accent: '#0b6d80', red: '#c22d2d', ink: '#0f2328' },
  { id: 'dusk', name: 'Dusk', field: '#4a2353', fieldD: '#2a1330', bg: '#fdf9fc', accent: '#86358a', red: '#c4392a', ink: '#24152a' },
  { id: 'mono', name: 'Black & white', field: '#000000', fieldD: '#161616', bg: '#ffffff', accent: '#000000', red: '#c00000', ink: '#000000' }
];
if (!SCHEMES.some(s => s.id === P.scheme)) P.scheme = 'techelet';
if (!['auto', 'light', 'dark'].includes(P.mode)) P.mode = 'auto';
function applyAppearance() {
  const r = document.documentElement, s = SCHEMES.find(x => x.id === P.scheme);
  r.dataset.scheme = P.scheme; r.dataset.mode = P.mode;
  let dark = P.mode === 'dark';
  if (P.mode === 'auto') { const th = r.dataset.theme; try { dark = th ? th === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) {} }
  const m = document.getElementById('themeColor'); if (m) m.setAttribute('content', dark ? s.fieldD : s.field);
}
applyAppearance();
try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyAppearance); } catch (e) {}

/* ---------- time helpers ---------- */
let _f = {};
// The time as shown, to the minute: deadlines round down, start times up
const rT = (ms, r) => r === 'f' ? Math.floor(ms / MIN) * MIN : r === 'c' ? Math.ceil(ms / MIN) * MIN : Math.round(ms / MIN) * MIN;
function fmtT(ms, r) {
  if (!isFinite(ms)) return '—';
  const t = rT(ms, r), k = P.loc.tz + P.h24;
  if (!_f[k]) _f[k] = new Intl.DateTimeFormat(P.h24 ? 'en-GB' : 'en-US', { timeZone: P.loc.tz, hour: 'numeric', minute: '2-digit', hour12: !P.h24 });
  return _f[k].format(t);
}
function todayRd() {
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: P.loc.tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()).split('-').map(Number);
  return rdFromG(y, m, d);
}
const gDate = (rd, o) => { const g = gFromRd(rd); return new Date(Date.UTC(g.y, g.m - 1, g.d)).toLocaleDateString('en-GB', Object.assign({ timeZone: 'UTC' }, o)); };
const hebDM = rd => { const h = hebFromRd(rd); return gematria(h.d) + ' ' + monthName(h.y, h.m, true); };
const hebFull = rd => hebDM(rd) + ' ' + gematria(hebFromRd(rd).y);
const dur = ms => isFinite(ms) ? Math.floor(ms / MIN) + ' min ' + Math.round((ms % MIN) / 1000) + ' s' : '—';

// How far below the horizon the sun is when it sets as seen from a height of h metres: the geometric dip of the
// horizon, acos(R / (R + h)), with R = 6356.9 km, as in KosherJava and Hebcal
const dip = h => Math.acos(6356.9 / (6356.9 + h / 1000)) / RAD;
function dayCtx(rd) {
  const g = gFromRd(rd), { lat, lng } = P.loc, el = Math.max(0, +P.loc.elev || 0), memo = {};
  const m = (k, f) => k in memo ? memo[k] : (memo[k] = f());
  const S = (z, r, gg) => { gg = gg || g; return sunEvent(gg.y, gg.m, gg.d, lat, lng, z, r); };
  const c = {
    rd,
    get sr() { return m('sr', () => S(90.833, true)); },
    get ss() { return m('ss', () => S(90.833, false)); },
    get srE() { return m('srE', () => S(90.833 + dip(el), true)); },
    get ssE() { return m('ssE', () => S(90.833 + dip(el), false)); },
    get noon() { return m('noon', () => solarNoon(g.y, g.m, g.d, lng)); },
    get hGra() { return (c.ss - c.sr) / 12; },
    get srNext() { return m('srN', () => S(90.833, true, gFromRd(rd + 1))); },
    get noonNext() { return m('noonN', () => { const n = gFromRd(rd + 1); return solarNoon(n.y, n.m, n.d, lng); }); },
    dawn: d => m('d' + d, () => S(90 + d, true)),
    dusk: d => m('k' + d, () => S(90 + d, false)),
    // (the same, or if the sun doesn't get that low tonight, the darkest point of the night: before the day, or after it)
    dawnL: d => { const t = c.dawn(d); return isFinite(t) || !isFinite(c.sr) ? t : c.noon - 12 * 60 * MIN; },
    duskL: d => { const t = c.dusk(d); return isFinite(t) || !isFinite(c.ss) ? t : c.noon + 12 * 60 * MIN; },
    tzP: () => m('tzP', () => OP[P.sel.tzeis[0] || 't8_5'].fn(c)),
    cand: () => m('cand', () => OP[P.sel.candles[0] || 'c18'].fn(c)),
    plagP: () => m('plagP', () => OP[P.sel.plag[0] || 'p_gra'].fn(c)),
    mz: () => m('mz', () => OP[motzUseId()].fn(c))
  };
  const D = { GRA: () => [c.sr, c.ss], M72: () => [c.sr - 72 * MIN, c.ss + 72 * MIN], M72Z: () => [c.sr - 1.2 * c.hGra, c.ss + 1.2 * c.hGra],
    M16: () => [c.dawn(16.1), c.dusk(16.1)], M90: () => [c.sr - 90 * MIN, c.ss + 90 * MIN], TANYA: () => [c.dawn(1.583), c.dusk(1.583)] };
  c.Z = (sys, h) => { const [a, b] = D[sys](); return a + (b - a) * h / 12; };
  return c;
}

/* ---------- the day's special times ----------
   Candle lighting, the end of שבת and יום טוב (מוצאי שבת), נר חנוכה and the hours of ערב פסח are rows of their own
   (standalone). The others are the time of a purpose (סוף הצום, ספירת העומר …) at one of a זמן's opinions. On the home
   page each is named in full: on the same line as a regular זמן at the same moment, otherwise on a line of its own
   (rowsFor). */
// Briefs for the tags; each links to its section on the צומות וחגים page
const FAST_BRIEF = 'A minor [[taanit|תענית]] begins at [[alot-hashachar|עלות השחר]] and ends at [[tzeit|צאת הכוכבים]]. Eating before dawn is allowed only if you have not gone to sleep for the night, or stipulated before sleeping that you would.';
const TB_BRIEF = 'תשעה באב begins at [[shkiah|שקיעה]] the evening before — the last meal must end before sunset, and [[bein-hashmashot|בין השמשות]] is already part of the fast — and lasts until [[tzeit|צאת הכוכבים]].';
const YK_BRIEF = 'On ערב יום כיפור, eating must stop before sunset, adding some time ([[tosefet-shabbat|תוספת]]); candles are lit before sunset too. The fast ends at the time you chose on the מוצאי שבת page.';
// the times chosen for particular purposes (uses.js; the page "Which time for what")
const fastStartId = () => useId('fastStart');
const fastEndId = () => useId('fastEnd');
// The מוצאי שבת time used for whatever waits for the end of שבת (default: the first ticked)
const motzUseId = () => useId('motz');
function specialEvents(rd, c) {
  const il = P.israel, H = r => isHoly(r, il), out = [], d = dow(rd), h = hebFromRd(rd);
  const ev = eventsFor(rd, il), evN = eventsFor(rd + 1, il), has = f => ev.some(f), hasN = f => evN.some(f);
  const cand = OP[P.sel.candles[0]];
  // the end of today's holy day, if it is one (יום כיפור, שבת or יום טוב); after it, night mitzvot wait for it to end
  const mzId = H(rd) ? holyEndId(rd) : motzUseId(), mz = OP[mzId];
  const later = (a, b) => OP[a].fn(c) >= OP[b].fn(c) ? a : b;
  const nightFor = k => H(rd) && !USES[k].anyNight ? later(useId(k), mzId) : useId(k);
  // (use: the purpose whose time it is, so its pop-up links to its choice)
  const tag = (op, label, kind, brief, href, use) => out.push({ op, label, kind, brief, href, use, t: OP[op].fn(c), r: OP[op].r });
  const row = o => out.push(Object.assign({ standalone: true }, o));
  // candles and the end of שבת / יום טוב
  if (H(rd + 1)) {
    if (!H(rd) || dow(rd + 1) === 6) row({ kind: 'cand', cat: 'candles', nm: 'הדלקת נרות', op: cand.short + ' before sunset', desc: cand.desc, t: cand.fn(c), r: 'f',
      brief: hasN(e => e.majorFast) ? YK_BRIEF : undefined, href: hasN(e => e.majorFast) ? '#moed-yom-kippur' : undefined });
    else row({ kind: 'cand', cat: 'candles', nm: 'הדלקת נרות', op: 'After ' + mz.short, desc: 'After the first day ends, at your time for its end, from a flame that was already burning', opId: mzId, t: mz.fn(c), r: mz.r, use: dow(rd) === 6 ? 'motz' : 'ytEnd',
      brief: 'When [[yom-tov|יום טוב]] follows שבת or another יום טוב day, candles are lit only after the first day has ended, from a flame that was already burning.', href: '#moed-yom-tov' });
  }
  if (H(rd) && !H(rd + 1)) {
    const yk = has(e => e.majorFast), yt = has(e => e.type === 'yt'), sh = d === 6;
    const nm = yk ? 'מוצאי יום כיפור' : sh && yt ? 'מוצאי שבת ויום טוב' : sh ? 'מוצאי שבת' : 'מוצאי יום טוב';
    const brief = (yk ? 'יום כיפור ends' : sh && yt ? 'שבת and [[yom-tov|יום טוב]] end' : sh ? 'שבת ends' : '[[yom-tov|יום טוב]] ends') + ' when three small stars can be seen close together, and many wait longer. After it, [[melachah|מלאכה]] is permitted once [[havdalah|הבדלה]] has been said.';
    // every opinion ticked on the מוצאי שבת page, and the one used for other times (if it is not among them)
    for (const id of [...new Set([mzId, ...P.sel.motzash])]) {
      const o = OP[id];
      row({ kind: 'end', cat: 'motzash', nm, op: o.short, desc: o.desc, opId: id, main: id === mzId, t: o.fn(c), r: o.r, brief, href: yk ? '#moed-yom-kippur' : yt ? '#moed-yom-tov' : undefined,
        use: id === mzId ? (yk ? 'ykEnd' : sh ? 'motz' : 'ytEnd') : undefined });
    }
  }
  // fasts
  const fast = ev.find(e => e.type === 'fast');
  if (fast && fast.firstborn) tag(fastStartId(), 'תענית בכורות', 'fast', '[[taanit|תענית]] בכורות is a minor fast for firstborn on ערב פסח, from [[alot-hashachar|עלות השחר]]. Most firstborn today are exempted by taking part in a סיום.', '#moed-pesach', 'fastStart');
  else if (fast) { tag(fastStartId(), 'תחילת הצום', 'fast', FAST_BRIEF, '#moed-taanit', 'fastStart'); tag(fastEndId(), 'סוף הצום', 'fast', FAST_BRIEF, '#moed-taanit', 'fastEnd'); }
  if (has(e => e.fastEve)) { const yk = hasN(e => e.majorFast); tag(useId('eveEnd'), 'תחילת הצום', 'fast', yk ? YK_BRIEF : TB_BRIEF, yk ? '#moed-yom-kippur' : '#moed-tisha-bav', 'eveEnd'); }
  if (has(e => e.type === 'major')) {
    tag(useId('tbChatzot'), 'חצות בתשעה באב', 'moed', 'The קינות are said until shortly before [[chatzot|חצות]]; from חצות many sit on a normal seat. [[tallit|טלית]] and [[tefillin|תפילין]] are put on at [[mincha|מנחה]].', '#moed-tisha-bav', 'tbChatzot');
    tag(useId('tbEnd'), 'סוף הצום', 'fast', TB_BRIEF, '#moed-tisha-bav', 'tbEnd');
  }
  // פסח
  if (has(e => e.bedika)) tag(nightFor('bedika'), 'בדיקת חמץ', 'moed', '[[bedikat-chametz|בדיקת חמץ]] is done at the start of the night of י״ד ניסן, right after צאת הכוכבים' + (dow(rd + 2) === 6 ? ' — this year on Thursday night, because ערב פסח falls on שבת.' : '.'), '#moed-pesach', 'bedika');
  if (has(e => e.chametz)) {
    // the hours of ערב פסח, by each way of counting the day you chose (the earliest marked first, for the calendar)
    const hours = (use, cat, nm, h, desc, brief) => useSys(use).map(s => ({ s, t: c.Z(s, h) })).sort((a, b) => a.t - b.t).forEach((x, i) =>
      row({ kind: 'chametz', cat, nm, op: SYSTEMS[x.s][0], desc, t: x.t, r: 'f', href: '#moed-pesach', use, first: i === 0, brief }));
    hours('chametzEat', 'tefillah', 'סוף זמן אכילת חמץ', 4, 'End of the fourth שעה זמנית',
      'On [[erev|ערב]] פסח, [[chametz|חמץ]] may be eaten until the end of the fourth [[shaah-zmanit|שעה זמנית]] — the same time as סוף זמן תפילה.');
    hours('chametzBurn', 'tefillah', 'סוף זמן ביעור חמץ', 5, 'End of the fifth שעה זמנית',
      '[[chametz|חמץ]] must be burned or otherwise destroyed ([[biur-chametz|ביעור חמץ]]) by the end of the fifth [[shaah-zmanit|שעה זמנית]]; from [[chatzot|חצות]] it is forbidden by תורה law.');
    if (d !== 6) hours('breadEnd', 'minchaK', 'סוף זמן אכילת פת', 9, 'Start of the tenth שעה זמנית, after nine hours',
      'From the start of the tenth [[shaah-zmanit|שעה זמנית]] on ערב פסח, no bread or full meal, so that the מצה at the סדר is eaten with appetite. A little fruit or vegetables is allowed.');
  }
  if (has(e => e.seder)) {
    tag(nightFor('seder'), 'קידוש וסדר', 'moed', 'The סדר may begin — and קידוש may be said — only after [[tzeit|צאת הכוכבים]].', '#moed-pesach', 'seder');
    tag(useId('afikoman'), 'אפיקומן לפני חצות', 'moed', 'The [[afikoman|אפיקומן]] should be eaten before [[chatzot|חצות הלילה]].', '#moed-pesach', 'afikoman');
  }
  // ספירת העומר
  if (ev.omer) tag(nightFor('omer'), 'ספירת העומר: ' + ev.omer, 'moed', 'Tonight’s count is ' + ev.omer + '. [[omer|ספירת העומר]] is counted after [[tzeit|צאת הכוכבים]]; if you forgot, you may still count with a ברכה all night.', '#moed-omer', 'omer');
  // שבועות
  if (has(e => e.shavuotEve)) tag(nightFor('shavuot'), 'ערבית וקידוש', 'moed', 'On the first night of שבועות, ערבית and קידוש wait until [[tzeit|צאת הכוכבים]], so the 49 days of the עומר are complete ([[temimot|תמימות]]).', '#moed-shavuot', 'shavuot');
  // סוכות and ראש השנה
  if (has(e => e.sukkahNight)) {
    tag(nightFor('sukkah'), 'סעודה בסוכה', 'moed', 'On the first night' + (has(e => e.sukkahNight === 2) ? 's' : '') + ' of סוכות, the [[sukkah|סוכה]] meal begins only after [[tzeit|צאת הכוכבים]].', '#moed-sukkot', 'sukkah');
    tag(useId('sukkahChatzot'), 'אכילה בסוכה לפני חצות', 'moed', 'The first-night meal in the [[sukkah|סוכה]] should be eaten before [[chatzot|חצות הלילה]].', '#moed-sukkot', 'sukkahChatzot');
  }
  if (h.m === 7 && h.d >= 15 && h.d <= 21 && d !== 6) tag(useId('lulav'), 'נטילת לולב', 'moed', '[[lulav|לולב]] is taken by day, from [[netz|הנץ החמה]] (from [[alot-hashachar|עלות השחר]] if you must leave early), every day of סוכות except שבת.', '#moed-sukkot', 'lulav');
  if (h.m === 7 && h.d <= 2 && d !== 6) tag(useId('shofar'), 'תקיעת שופר', 'moed', '[[shofar|שופר]] is blown by day: ideally from [[netz|הנץ החמה]], [[bedieved|בדיעבד]] from [[alot-hashachar|עלות השחר]]. It is not blown on שבת.', '#moed-rosh-hashanah', 'shofar');
  // פורים
  // (on פורים המשולש Jerusalem reads with everyone on the 14th, so the 15th has no reading)
  const pn = evN.find(e => e.purim && !e.meshulash), pd = ev.find(e => e.purim && !e.meshulash);
  if (pn) tag(nightFor('megillahNight'), 'מגילה בלילה' + (pn.purim === 15 ? ' (ירושלים)' : ''), 'moed', 'The [[megillah|מגילה]] is read at night, from [[tzeit|צאת הכוכבים]] and all night' + (pn.purim === 15 ? ' — in Jerusalem and other walled cities, on the night of the fifteenth.' : '.'), '#moed-purim', 'megillahNight');
  if (pd) {
    tag(useId('megillahDay'), 'מגילה ביום' + (pd.purim === 15 ? ' (ירושלים)' : ''), 'moed', 'The day reading of the [[megillah|מגילה]] is from [[netz|הנץ החמה]] (or [[bedieved|בדיעבד]] from עלות השחר) until sunset.', '#moed-purim', 'megillahDay');
    tag(useId('megillahEnd'), 'סוף זמן קריאת המגילה' + (pd.purim === 15 ? ' (ירושלים)' : ''), 'moed', 'The day reading of the [[megillah|מגילה]] must be finished by sunset.', '#moed-purim', 'megillahEnd');
  }
  // חנוכה
  const eve = ev.find(e => e.chanukahEve), day = ev.find(e => e.chanukahDay && e.chanukahDay < 8);
  const n = eve ? 1 : day ? day.chanukahDay + 1 : 0;
  if (n) {
    const latest = c.tzP() + 30 * MIN, first = n === 1 ? ' Tonight is the first light: three ברכות, including שהחיינו.' : '';
    const plagT = fmtT(c.plagP(), 'c'), candT = fmtT(c.cand(), 'f');
    let cat = 'chanukah', nm = 'הדלקת נר חנוכה', co, how, brief;
    if (d === 5) {
      cat = 'chanukahFri'; nm = 'נר חנוכה בערב שבת'; co = OP[P.sel.chanukahFri[0] || 'cf_cand'];
      how = 'Between פלג המנחה (' + plagT + ') and the שבת candles (' + candT + ')';
      brief = CAT.chanukahFri.brief + ' Today: from ' + plagT + ', and by ' + candT + '; the lights must burn until at least ' + fmtT(latest, 'c') + '.' + first;
    } else if (d === 6) {
      cat = 'chanukahSat'; nm = 'נר חנוכה במוצאי שבת'; co = OP[P.sel.chanukahSat[0] || 'cs_first'];
      how = 'After שבת ends (' + mz.short + '), ' + (co.id === 'cs_havdala' ? 'after הבדלה' : 'before הבדלה');
      brief = CAT.chanukahSat.brief + (co.id === 'cs_havdala' ? ' Your custom: הבדלה first, then the חנוכה lights.' : ' Your custom: the חנוכה lights first, then הבדלה.') + first;
    } else {
      co = OP[P.sel.chanukah[0] || 'cn_ss']; how = co.desc;
      brief = CAT.chanukah.brief + ' Tonight the lights should burn until at least ' + fmtT(latest, 'c') + ' (half an hour after צאת הכוכבים).' + first;
    }
    row({ kind: 'chanukah', cat, nm, op: 'נר ' + gematria(n) + ' · ' + co.short, desc: how, t: co.fn(c), r: co.r, brief });
  }
  return out;
}
function rowsFor(rd, all) {
  const c = dayCtx(rd), rows = [];
  // (an angle the sun doesn't reach tonight: the darkest point of the night, said so)
  const lowOp = (id, op, desc) => OP[id] && OP[id].low && OP[id].low(c) ? [op + ' · darkest point', LOW_NOTE] : [op, desc];
  const mk = id => { const o = OP[id], [op, desc] = lowOp(id, o.short, o.desc); rows.push({ nm: o.cat.he, op, desc, cat: o.cat.id, opId: id, t: o.fn(c), r: o.r, tags: [] }); };
  for (const cat of CATS) { if (cat.special) continue; for (const id of all ? cat.ops.map(o => o[0]) : P.sel[cat.id]) mk(id); }
  // the special times: named after what they are for
  for (const e of specialEvents(rd, c)) {
    if (e.standalone) { const r = Object.assign({ tags: [], spec: 1 }, e); if (e.opId) [r.op, r.desc] = lowOp(e.opId, r.op, r.desc); rows.push(r); continue; }
    const o = OP[e.op], [op, desc] = lowOp(e.op, o.short, o.desc);
    rows.push({ nm: e.label, op, desc, cat: o.cat.id, opId: e.op, t: e.t, r: e.r, spec: 1, kind: e.kind, brief: e.brief, href: e.href, use: e.use, tags: [] });
  }
  // one at the very moment of a regular זמן is rounded as that זמן is, so the two share a line
  const reg = rows.filter(r => !r.spec && isFinite(r.t));
  for (const r of rows) if (r.spec && isFinite(r.t)) { const m = reg.find(x => Math.abs(x.t - r.t) < 1000); if (m) r.r = m.r; }
  // what you can do from each זמן (cando.js); the line under the name goes on the earliest row of each זמן
  const D = cdDay(rd, c), first = {};
  for (const r of rows) if (CANDO[r.cat] && (!r.spec || r.kind === 'end')) {
    r.cd = cdItems(r.cat, D); r.cdD = D;
    if (r.cd.length && isFinite(r.t) && (!first[r.cat] || r.t < first[r.cat].t)) first[r.cat] = r;
  }
  for (const r of Object.values(first)) r.cdShow = 1;
  return groupRows(rows);
}
// זמנים that fall at the same minute share one box: { t, r, items: [rows] }
function groupRows(rows) {
  const by = new Map(), out = [];
  for (const r of rows) {
    const k = isFinite(r.t) ? rT(r.t, r.r) : 'x' + out.length;
    if (by.has(k)) by.get(k).items.push(r); else { const g = { t: r.t, r: r.r, k, items: [r] }; by.set(k, g); out.push(g); }
  }
  for (const g of out) {
    g.items.sort((a, b) => a.t - b.t); g.t = g.items[0].t; g.r = g.items[0].r;
    // lines: each regular זמן, with any special time at that minute beside it (the same opinion's first);
    // special times with no regular זמן at their minute share a line of their own
    const lines = g.items.filter(r => !r.spec).map(r => [r]);
    for (const r of g.items.filter(x => x.spec)) {
      const l = lines.find(l => !l[0].spec && l[0].opId && l[0].opId === r.opId) || lines.find(l => !l[0].spec) || lines.find(l => l[0].spec);
      if (l) l.push(r); else lines.push([r]);
    }
    g.lines = lines;
  }
  const at = g => isFinite(g.t) ? g.k : 9e15;
  return out.sort((a, b) => at(a) - at(b) || a.t - b.t);
}
const LISTS = {};
function opHtml(r) {
  const h = txt(r.op) + r.tags.map(t => ` <span class="tag">${txt(t.label)}</span>`).join('');
  const d = firstStrong(r.op) || (r.tags.length ? 'rtl' : null);
  return d === 'rtl' ? `<bdi dir="rtl" class="lab">${ltrRuns(h)}</bdi>` : h;   // (“72 min” stays left to right)
}
// One box per time; a box holds every זמן that falls at that minute, a line for each, and each special time on the
// line of the זמן it falls at, its name the same size (in red)
const lineOps = l => [...new Set(l.map(r => r.op))];
// (each name kept whole where it fits; what you can do from then, for all of them)
const lineCd = l => { const c = l.filter(r => r.cdShow); return c.length < 2 ? cdLine(c[0] || l[0]) : cdLine({ cdShow: 1, cd: c.flatMap(r => r.cd).filter((i, n, a) => a.findIndex(j => j.k === i.k && j.he === i.he) === n) }); };
const zLineHtml = l => `<span class="it${l.some(r => r.spec) ? ' spec' : ''}"><span class="nm">${l.length > 1 ? `<bdi dir="rtl">${l.map(r => `<span class="lnm${r.spec ? ' snm' : ''}">${txt(r.nm)}</span>`).join(' · ')}</bdi>` : `<span${l[0].spec ? ' class="snm"' : ''}>${L(l[0].nm)}</span>`}</span><span class="op">${lineOps(l).map(op => opHtml({ op, tags: [] })).join(' · ')}</span>${lineCd(l)}</span>`;
const gName = g => g.items.map(r => r.nm).join(' · ');
const gLabel = g => g.items.length > 1 ? gName(g) : g.items[0].nm + ' · ' + g.items[0].op;
function rowsHtml(groups, now, key) {
  LISTS[key] = groups;
  const ni = now ? groups.findIndex(g => g.t > now) : -1;
  return '<ul class="list">' + groups.map((g, i) => `<li><button class="row${(g.lines || g.items).length > 1 ? ' multi' : ''}${now && g.t <= now ? ' past' : ''}${i === ni ? ' next' : ''}" data-list="${key}" data-i="${i}">
    <span class="its">${(g.lines || g.items.map(r => [r])).map(zLineHtml).join('')}</span>
    <span class="tm">${fmtT(g.t, g.r)}</span></button></li>`).join('') + '</ul>';
}
function evChips(rd) {
  const ev = eventsFor(rd, P.israel), out = [];
  if (dow(rd) === 6) out.push('<span class="chip red" dir="rtl">' + txt('שבת') + '</span>');
  ev.forEach(e => out.push(`<span class="chip${['yt', 'major', 'fast', 'chag', 'erev'].includes(e.type) ? ' red' : ''}" dir="rtl">${txt(e.he)}</span>`));
  if (ev.omer) out.push(`<span class="chip" dir="rtl">${txt('ספירת העומר הלילה: ' + ev.omer)}</span>`);
  return out.join('');
}

/* ---------- sheet (pop-up) ---------- */
let sheetReturn = null;
function openSheet(html) {
  sheetReturn = document.activeElement;
  $('#sheet').innerHTML = html; $('#sheetBg').hidden = false; $('#sheet').scrollTop = 0;
  const f = $('#sheet [data-close]'); if (f) f.focus();
}
function closeSheet() {
  if ($('#sheetBg').hidden) return;
  $('#sheetBg').hidden = true; $('#sheet').innerHTML = '';
  if (sheetReturn && document.contains(sheetReturn)) sheetReturn.focus();
}
const closeX = '<button class="x" data-close aria-label="Close">×</button>';
const useLink = u => u ? ` <a class="small" href="#${useHref(u)}">About this time, and choosing it →</a>` : '';
const tagsHtml = r => r.tags.map(t => `<div class="sh-tag"><span class="tag">${L(t.label)}</span><p>${rich(t.brief)}</p>${t.href ? `<a class="small" href="${t.href}">More about this →</a>` : ''}${useLink(t.use)}</div>`).join('');
function openZmanSheet(g) {
  if (g.items.length > 1) return openGroupSheet(g);
  const r = g.items[0], k = CAT[r.cat], href = r.use ? '#' + useHref(r.use) : r.href || '#learn-' + k.slug;
  openSheet(`<div class="sh-h"><div><h2 id="sheetT">${txt(r.nm)}</h2></div>${closeX}</div>
    <div class="sh-time"><span class="big">${fmtT(r.t, r.r)}</span><span><b>${L(r.op)}</b><br><span class="small mute">${rich(r.desc)}</span></span></div>
    ${tagsHtml(r)}
    <p>${rich(r.brief || k.brief)}</p>${cdSheetHtml(r)}
    <div class="sh-act"><a class="btn pri" href="${href}">${r.use ? 'About this time, and choosing it' : r.href ? 'Learn more' : 'More about ' + txt(k.he)} →</a>${r.use && r.href ? `<a class="btn" href="${r.href}">${txt('צומות וחגים')} →</a>` : ''}${/^chanukah/.test(r.cat || '') ? `<a class="btn" href="#moed-chanukah">${txt('חנוכה')} times →</a>` : ''}<button class="btn" data-close>Close</button></div>`);
}
// Several זמנים at the same minute: one section each
function openGroupSheet(g) {
  const n = g.items.length, word = ['', 'One', 'Two', 'Three', 'Four', 'Five'][n] || n;
  openSheet(`<div class="sh-h"><div><h2 id="sheetT">${word} ${txt('זמנים')} at ${fmtT(g.t, g.r)}</h2></div>${closeX}</div>
    <div class="sh-time"><span class="big">${fmtT(g.t, g.r)}</span><span class="sh-names">${g.items.map(r => `<b>${L(r.nm)}</b>`).join('')}</span></div>
    ${g.items.map(r => { const k = CAT[r.cat], href = r.use ? '#' + useHref(r.use) : r.href || '#learn-' + k.slug;
      return `<section class="sh-sec"><h3${r.spec ? ' class="snm"' : ''}>${L(r.nm)}</h3><p class="small"><b>${L(r.op)}</b><br><span class="mute">${rich(r.desc)}</span></p>
        ${tagsHtml(r)}<p>${rich(r.brief || k.brief)}</p>${cdSheetHtml(r)}<a class="small" href="${href}">${r.use ? 'About this time, and choosing it' : r.href ? 'Learn more' : 'More about ' + txt(k.he)} →</a></section>`; }).join('')}
    <div class="sh-act"><button class="btn" data-close>Close</button></div>`);
}
// The setting of a passage, and who's who in it (tools/people.py). met: the people already introduced on this sheet —
// someone met before gets only what they hold here; someone new, who they are too.
function srcWhoHtml(s, met) {
  const ctx = s.ctx ? `<p class="ss-ctx"><b>The setting:</b> ${rich(s.ctx)}</p>` : '';
  const rows = (s.who || []).map(([id, here]) => {
    const p = PEOPLE[id]; if (!p) return '';
    const first = !met || !met.has(id); if (met) met.add(id);
    if (!first && !here) return '';
    // (the name on a line of its own, so it never sits beside the Hebrew that may begin the description)
    return `<li><b>${txt(p[0])}</b>${first ? `<span class="whod">${rich(p[1])}</span>` : ' <span class="mute">(above)</span>'}${here ? `<span class="whoh"><span class="here">In this source:</span> ${rich(here)}</span>` : ''}</li>`;
  }).filter(Boolean);
  return ctx + (rows.length ? `<div class="ss-who"><b>Who’s who</b><ul>${rows.join('')}</ul></div>` : '');
}
function openSourceSheet(key) {
  const s = SOURCES[key]; if (!s) return;
  openSheet(`<div class="sh-h"><div><h2 id="sheetT"><bdi>${esc(s.n)}</bdi></h2></div>${closeX}</div>
    ${srcWhoHtml(s, null)}
    <blockquote class="src-he" dir="rtl" lang="he">${esc(s.he).replace(//g, '<mark>').replace(//g, '</mark>')}</blockquote>
    <h3 class="sub">Translation</h3><p class="src-en">${txt(s.en)}</p>
    ${s.learn ? `<div class="learn"><b>What we learn from this</b><p>${rich(s.learn)}</p></div>` : ''}
    <p class="small mute">Hebrew text from Sefaria’s public-domain editions. Translation, highlights and notes by this site.</p>
    <div class="sh-act"><a class="btn pri" href="${s.u}" target="_blank" rel="noopener">Read in full on Sefaria ↗</a><button class="btn" data-close>Close</button></div>`);
}
// A source sheet: the sources in order, each introduced by a line saying why it comes next, then the
// Hebrew, our translation (both with the key phrases highlighted) and what we learn from it.
const marks = h => h.replace(/\uE000/g, '<mark>').replace(/\uE001/g, '</mark>');
const SHEET_LANGS = [['both', 'Both'], ['he', 'עברית'], ['en', 'English']];
function sheetHtml(steps) {
  let n = 0; const met = new Set();   // (who's who: introduced once per sheet)
  const cards = steps.map(([k, lead]) => {
    if (k === '#') return `<h3 class="ss-h">${txt(lead)}</h3>`;
    const s = SOURCES[k]; if (!s) return '';
    return `<article class="ss" data-src="${k}"><p class="ss-lead"><span class="num" aria-hidden="true">${++n}</span><span>${rich(lead)}</span></p>
      <div class="ss-card"><div class="ss-top"><bdi class="ss-title" dir="rtl">${esc(s.n)}</bdi><a class="small" href="${s.u}" target="_blank" rel="noopener">Sefaria ↗</a></div>
        ${srcWhoHtml(s, met)}
        <div class="ss-texts"><blockquote class="src-he" dir="rtl" lang="he">${marks(esc(s.he))}</blockquote><p class="src-en">${marks(txt(s.en))}</p></div>
        ${s.learn ? `<div class="learn"><b>What we learn</b><p>${rich(s.learn)}</p></div>` : ''}</div></article>`;
  }).join('');
  return `<div class="ssheet" data-lang="${P.sheetLang}"><div class="ss-tools"><span class="small mute">Show</span><div class="seg" role="group" aria-label="Languages">${SHEET_LANGS.map(([v, l]) => `<button data-sheetlang="${v}" aria-pressed="${P.sheetLang === v}">${L(l)}</button>`).join('')}</div></div>${cards}
    <p class="small mute ss-foot">Hebrew from Sefaria’s public-domain editions. Translations, highlights and notes by this site.</p></div>`;
}
// Explanations may have several paragraphs, separated by a blank line
const paras = (t, cls = '') => t.split(/\n\n+/).map((p, i) => `<p${i === 0 && cls ? ` class="${cls}"` : ''}>${rich(p)}</p>`).join('');
const srcChips = keys => `<div class="srcs">${keys.map(k => SOURCES[k] ? `<button class="srcbtn" data-src="${k}"><bdi>${esc(SOURCES[k].n)}</bdi></button>` : '').join('')}</div>`;
function openLocSheet() {
  const on = P.useGeo;
  const pp = placeParts();
  openSheet(`<div class="sh-h" id="shLoc"><div><h2 id="sheetT">Location</h2><div class="locbig">${L(pp.main)}</div>${pp.sub ? `<div class="loclabel">${L(pp.sub)}</div>` : ''}</div>${closeX}</div>
    ${on ? `<p class="small mute">${geoDetails()}</p><div class="msg" id="shLocMsg" aria-live="polite">${locating ? esc(locMsg) : ''}</div><div class="sh-act" style="margin-top:6px"><button class="btn" data-geoupdate ${locating ? 'disabled' : ''}>Update location</button><button class="btn" data-geooff>Stop using current location</button></div><p class="small mute">Saved places are unavailable while current location is on.</p>` : ''}
    <div class="sh-places${on ? ' off' : ''}">${P.places.length ? P.places.map((p, i) => `<button class="btn" data-place="${i}" aria-pressed="${isActive(p)}" ${on ? 'disabled' : ''}>${esc(p.name)}</button>`).join('') : '<p class="mute">No saved places yet. Save places in Learn → Location.</p>'}</div>
    <div class="sh-act"><button class="btn pri" data-scrollto="loc">Manage locations →</button><button class="btn" data-close>Close</button></div>`);
}

/* ---------- Today ---------- */
let viewRd = null;
function renderToday() {
  const t = todayRd(), rd = viewRd == null ? t : viewRd, now = rd === t ? Date.now() : 0, rows = rowsFor(rd);
  $('#v-today').innerHTML = `
  <div class="daybar"><div class="dates">
    <h1>${gDate(rd, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</h1>
    <div class="hdate"><bdi class="he">${hebFull(rd)}</bdi></div>
    <div class="small mute">From sunset: <bdi class="hw">${hebDM(rd + 1)}</bdi> · <button class="linkbtn" data-locsheet>${L(P.loc.name)}</button>${P.useGeo ? ' (current location' + (P.geoFix && P.geoFix.acc ? ', ±' + fmtM(P.geoFix.acc) : '') + ')' : ''}</div>
    <div class="events">${evChips(rd)}</div></div>
    <div class="dnav"><button class="btn" data-day="-1" aria-label="Previous day">←</button><button class="btn" data-day="0">Today</button><button class="btn" data-day="1" aria-label="Next day">→</button></div>
  </div>
  <div class="skyread" id="skyread" aria-live="polite"></div>
  <div class="sky"><svg id="skysvg" tabindex="0" role="slider" aria-label="The sun through the day. Drag, or use the arrow keys; Page Up and Page Down jump between zmanim." aria-valuemin="0" aria-valuemax="1440"></svg></div>
  ${rowsHtml(rows, now, 'home')}
  ${now && !rows.some(r => r.t > now) ? '<p><button class="btn" data-day="1">Today’s זמנים have passed. See tomorrow →</button></p>' : ''}
  <p class="hint">${txt('Tap any זמן for a short explanation. Drag across the sky to explore the day.')}</p>`;
  initSky(rd, now, rows);
}

/* ---------- interactive sun chart ---------- */
let SKY = null, skyRO = null, _tzf = {};
// a moment to show on the chart when the page opens (the iPad sun widget opens ?t=<ms>&w=<ms>#today): the nearest
// זמן within half of w, else that moment
let skyAsk = (() => { try { const q = new URLSearchParams(location.search), t = +q.get('t'); if (!t) return null; history.replaceState(null, '', location.pathname + location.hash); return { t, w: +q.get('w') || 0 }; } catch (e) { return null; } })();
const fmtDur = ms => { const m = Math.round(ms / MIN), h = Math.floor(m / 60); return (h ? h + ' h ' : '') + (m % 60) + ' min'; };
function tzOffsetMin(ms) {
  const tz = P.loc.tz;
  if (!_tzf[tz]) _tzf[tz] = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
  const o = {}; _tzf[tz].formatToParts(ms).forEach(p => o[p.type] = p.value);
  return Math.round((Date.UTC(+o.year, +o.month - 1, +o.day, +o.hour % 24, +o.minute, +o.second) - ms) / MIN);
}
function localMidnight(rd) { const g = gFromRd(rd), u = Date.UTC(g.y, g.m - 1, g.d), t = u - tzOffsetMin(u) * MIN; return u - tzOffsetMin(t) * MIN; }
function initSky(rd, now, rows) {
  const svg = $('#skysvg'); if (!svg) return;
  const c = dayCtx(rd), a = localMidnight(rd), b = localMidnight(rd + 1), { lat, lng } = P.loc;
  const marks = rows.map((r, i) => ({ r, i })).filter(m => isFinite(m.r.t) && m.r.t >= a && m.r.t <= b);
  const S = SKY = { rd, now, marks, a, b, c, svg, scrub: null, snap: null, drag: false,
    al: OP[P.sel.alos[0] || 'a16_1'].fn(c), tz: c.tzP(), alt: t => sunAltitude(t, lat, lng) };
  if (skyAsk && skyAsk.t >= a && skyAsk.t <= b) {
    let m = null, best = skyAsk.w / 2 + 1;
    for (const x of marks) { const d = Math.abs(x.r.t - skyAsk.t); if (d < best) { best = d; m = x; } }
    S.scrub = m ? m.r.t : skyAsk.t; S.snap = m; skyAsk = null;
    setTimeout(() => svg.scrollIntoView({ block: 'center' }), 60);
  }
  const draw = () => {
    const W = svg.clientWidth, H = svg.clientHeight; if (!W || SKY !== S) return;
    const N = Math.max(60, Math.round(W / 3)), pts = [];
    let mx = -90, mn = 90;
    for (let i = 0; i <= N; i++) { const t = a + (b - a) * i / N, v = S.alt(t); pts.push([t, v]); mx = Math.max(mx, v); mn = Math.min(mn, v); }
    const top = 14, bot = H - 26, span = bot - top, hi = Math.max(mx, 1), lo = Math.min(mn, -1);
    const hy = Math.min(top + span * 0.78, Math.max(top + span * 0.42, top + span * hi / (hi - lo)));
    const su = (hy - top) / hi, sd = (bot - hy) / -lo;
    const X = t => (t - a) / (b - a) * W, Y = v => v >= 0 ? hy - v * su : hy - v * sd;
    Object.assign(S, { W, H, X, Y });
    const d = pts.map(([t, v], i) => (i ? 'L' : 'M') + X(t).toFixed(1) + ',' + Y(v).toFixed(1)).join('');
    const sr = c.sr, ss = c.ss, al = c.dawn(16.1), tz = c.dusk(8.5);
    let stops = [[a, '#0b1533'], [al, '#26306a'], [sr - 20 * MIN, '#8a6fae'], [sr, '#f3a866'], [sr + 60 * MIN, '#9fd2f6'], [c.noon, '#78bdf0'], [ss - 60 * MIN, '#9fd2f6'], [ss, '#f08b5b'], [ss + 20 * MIN, '#7a5a9e'], [tz, '#26306a'], [b, '#0b1533']]
      .filter(([t]) => isFinite(t) && t >= a && t <= b).sort((p, q) => p[0] - q[0]);
    if (!isFinite(sr)) stops = mx > 0 ? [[a, '#78bdf0'], [b, '#78bdf0']] : [[a, '#0b1533'], [b, '#0b1533']];
    const step = W < 420 ? 6 : 3, ticks = [];
    for (let h = step; h < 24; h += step) { const t = a + h * 3600000, l = P.h24 ? String(h).padStart(2, '0') : (h % 12 || 12) + (h < 12 ? 'am' : 'pm'); ticks.push(`<text x="${X(t)}" y="${H - 8}" fill="rgba(255,255,255,.78)" font-size="12" text-anchor="middle">${l}</text>`); }
    svg.innerHTML = `<defs><linearGradient id="skyg" x1="0" x2="1">${stops.map(([t, col]) => `<stop offset="${((t - a) / (b - a) * 100).toFixed(2)}%" stop-color="${col}"/>`).join('')}</linearGradient>
      <clipPath id="skyAbove"><rect width="${W}" height="${hy}"/></clipPath><clipPath id="skyBelow"><rect y="${hy}" width="${W}" height="${H - hy}"/></clipPath></defs>
      <rect width="${W}" height="${H}" fill="url(#skyg)"/>
      <rect y="${hy}" width="${W}" height="${H - hy}" fill="rgba(6,10,26,.58)"/>
      <line x1="0" x2="${W}" y1="${hy}" y2="${hy}" stroke="rgba(255,255,255,.6)" stroke-width="1"/>
      <path d="${d}" fill="none" stroke="#fff" stroke-width="2.5" clip-path="url(#skyAbove)"/>
      <path d="${d}" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="2" stroke-dasharray="3 4" clip-path="url(#skyBelow)"/>
      ${marks.map(m => `<circle cx="${X(m.r.t).toFixed(1)}" cy="${Y(S.alt(m.r.t)).toFixed(1)}" r="3.8" fill="${m.r.items.some(r => r.spec || r.tags.length) ? '#ffb3a8' : '#fff'}" stroke="rgba(8,12,30,.65)" stroke-width="1.5"/>`).join('')}
      ${ticks.join('')}<g id="skydyn"></g>`;
    updateSky();
  };
  if (skyRO) skyRO.disconnect();
  skyRO = new ResizeObserver(draw); skyRO.observe(svg);
  const xOf = e => { const r = svg.getBoundingClientRect(); return Math.max(0, Math.min(S.W, e.clientX - r.left)); };
  svg.addEventListener('pointerdown', e => { S.drag = true; try { svg.setPointerCapture(e.pointerId); } catch (_) {} scrubX(xOf(e)); });
  svg.addEventListener('pointermove', e => { if (S.drag || e.pointerType === 'mouse') scrubX(xOf(e)); });
  svg.addEventListener('pointerup', () => { S.drag = false; });
  svg.addEventListener('pointercancel', () => { S.drag = false; clearScrub(); });
  svg.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !S.drag) clearScrub(); });
  svg.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown', 'Escape'].includes(e.key)) return;
    e.preventDefault();
    if (e.key === 'Escape') return clearScrub();
    const base = S.scrub != null ? S.scrub : (S.now || c.noon);
    if (e.key === 'PageUp' || e.key === 'PageDown') {
      const m = e.key === 'PageDown' ? S.marks.find(m => m.r.t > base + 1000) : S.marks.slice().reverse().find(m => m.r.t < base - 1000);
      if (m) { S.scrub = m.r.t; S.snap = m; updateSky(); } return;
    }
    let t = e.key === 'Home' ? a : e.key === 'End' ? b - MIN : base + (e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 60 : 5) * MIN;
    t = Math.max(a, Math.min(b, t));
    const m = S.marks.find(m => Math.abs(m.r.t - t) < 2.5 * MIN);
    S.scrub = m ? m.r.t : t; S.snap = m || null; updateSky();
  });
}
function scrubX(x) {
  const S = SKY; if (!S || !S.X) return;
  let t = S.a + x / S.W * (S.b - S.a), snap = null, best = 11;
  for (const m of S.marks) { const dd = Math.abs(S.X(m.r.t) - x); if (dd < best) { best = dd; snap = m; } }
  S.scrub = snap ? snap.r.t : t; S.snap = snap; updateSky();
}
function clearScrub() { if (!SKY) return; SKY.scrub = null; SKY.snap = null; updateSky(); }
function updateSky() {
  const S = SKY, out = $('#skyread'); if (!S || !S.X || !out) return;
  const c = S.c, t = S.scrub != null ? S.scrub : (S.now || null), g = S.svg.querySelector('#skydyn');
  if (g) {
    if (t == null) g.innerHTML = '';
    else {
      const x = S.X(t), v = S.alt(t), y = S.Y(v), up = v > -0.833;
      g.innerHTML = `<line x1="${x}" x2="${x}" y1="0" y2="${S.H - 24}" stroke="#fff" stroke-width="1.5" stroke-opacity=".9"${S.scrub == null ? ' stroke-dasharray="4 4"' : ''}/>
        ${up ? `<circle cx="${x}" cy="${y}" r="17" fill="#ffd86b" opacity=".28"/>` : ''}
        <circle cx="${x}" cy="${y}" r="8.5" fill="${up ? '#ffd86b' : '#1b2550'}" stroke="${up ? '#fff6d0' : '#cfd8ff'}" stroke-width="2.5"/>`;
    }
  }
  if (t == null) {
    const dl = c.ss - c.sr;
    out.innerHTML = `<span class="srt">${isFinite(dl) ? fmtDur(dl) : '—'}</span><span class="srl">of daylight</span>
      <span class="srd"><bdi dir="rtl" class="lab">${txt('הנץ ' + fmtT(c.sr, 'c') + ' · חצות ' + fmtT(c.noon) + ' · שקיעה ' + fmtT(c.ss, 'f'))}</bdi></span>
      <span class="srd">Drag across the sky to explore the day.</span>`;
  } else {
    const v = S.alt(t), next = S.marks.find(m => m.r.t > t + 1000);
    const phase = isFinite(c.sr) && t >= c.sr && t < c.ss ? 'שעה זמנית ' + (Math.floor((t - c.sr) / c.hGra) + 1) + ' of 12 (גר״א)'
      : isFinite(S.al) && t >= S.al && t < c.sr ? 'Between עלות השחר and הנץ החמה'
      : isFinite(S.tz) && t >= c.ss && t < S.tz ? 'Between שקיעה and צאת הכוכבים' : 'Night';
    const label = S.snap ? gLabel(S.snap.r) : S.scrub == null ? 'Now' : '';
    const btn = S.scrub != null ? `<button class="btn srnow" data-skynow>${S.now ? 'Now' : 'Reset'}</button>` : '';
    out.innerHTML = `<span class="srt">${fmtT(t, S.snap ? S.snap.r.r : 'n')}</span><span class="srl">${L(label)}</span>${btn}
      <span class="srd">Sun ${Math.abs(v).toFixed(1)}° ${v >= 0 ? 'above' : 'below'} the horizon · ${txt(phase)}</span>
      <span class="srd">${next ? 'Next: ' + L(gName(next.r)) + ' ' + fmtT(next.r.t, next.r.r) + (S.scrub == null ? ' (in ' + fmtDur(next.r.t - t) + ')' : '') : txt('No more זמנים this day')}</span>`;
  }
  S.svg.setAttribute('aria-valuenow', String(Math.round(((t == null ? c.noon : t) - S.a) / MIN)));
  S.svg.setAttribute('aria-valuetext', out.textContent.replace(/\s+/g, ' ').replace(/ (Now|Reset)$/, '').trim());
  document.querySelectorAll('#v-today .row.hl').forEach(e => e.classList.remove('hl'));
  if (S.snap) { const el = document.querySelector(`#v-today .row[data-i="${S.snap.i}"]`); if (el) el.classList.add('hl'); }
}

/* ---------- Calendar ---------- */
let cal = null, selRd = null, showAll = false;
const SHORT = { 'מוצאי שבת': 'מוצ״ש', 'מוצאי יום טוב': 'מוצאי יו״ט', 'מוצאי שבת ויום טוב': 'מוצ״ש ויו״ט', 'מוצאי יום כיפור': 'מוצאי יוה״כ', 'הדלקת נרות': 'נרות' };
function cellTimeList(rd) {
  const c = dayCtx(rd), sp = specialEvents(rd, c), out = [], cf = P.cal;
  if (cf.cand) sp.filter(e => e.kind === 'cand' || (e.kind === 'end' && e.main)).forEach(e => out.push([e.kind === 'cand' ? 'נרות' : SHORT[e.nm] || e.nm, fmtT(e.t, e.r)]));
  if (cf.chan) sp.filter(e => e.kind === 'chanukah').forEach(e => out.push(['נר חנוכה', fmtT(e.t, e.r)]));
  if (cf.fast) sp.filter(e => e.kind === 'fast').forEach(e => out.push([e.label, fmtT(e.t, e.r)]));
  if (cf.moed) sp.filter(e => e.kind === 'moed' || (e.kind === 'chametz' && e.use === 'chametzBurn' && e.first)).forEach(e => out.push([e.standalone ? 'ביעור חמץ' : e.label.replace(/^ספירת העומר: /, 'עומר '), fmtT(e.t, e.r)]));
  if (cf.sr) out.push(['הנץ', fmtT(c.sr, 'c')]);
  if (cf.shema && P.sel.shema[0]) { const o = OP[P.sel.shema[0]]; out.push(['סוף זמן ק״ש', fmtT(o.fn(c), o.r)]); }
  if (cf.ss) out.push(['שקיעה', fmtT(c.ss, 'f')]);
  if (cf.tz && P.sel.tzeis[0]) { const o = OP[P.sel.tzeis[0]]; out.push(['צאה״כ', fmtT(o.fn(c), o.r)]); }
  // times that fall at the same minute share one line
  const m = new Map(); for (const [l, t] of out) m.set(t, m.has(t) ? m.get(t) + ' · ' + l : l);
  return [...m].map(([t, l]) => [l, t]);
}
const cellTimes = rd => cellTimeList(rd).map(([l, t]) => `<span class="ct" dir="rtl">${txt(l + ' ' + t)}</span>`).join('');
const evCls = t => t === 'rc' ? 'ev rc' : t === 'modern' ? 'ev mod' : (t === 'minor' || t === 'chol') ? 'ev mn' : 'ev';
const evLines = (rd, sep) => eventsFor(rd, P.israel).map(e => `<span class="${evCls(e.type)}">${txt(e.heShort || e.he)}</span>`).join(sep || '');
function renderCal() {
  const t = todayRd();
  if (!cal) { const g = gFromRd(t); cal = { y: g.y, m: g.m }; }
  if (selRd == null) selRd = t;
  const first = rdFromG(cal.y, cal.m, 1), last = rdFromG(cal.y + (cal.m === 12 ? 1 : 0), cal.m === 12 ? 1 : cal.m + 1, 1) - 1;
  const start = first - dow(first), end = last + (6 - dow(last)), h1 = hebFromRd(first), h2 = hebFromRd(last);
  const title = new Date(Date.UTC(cal.y, cal.m - 1, 1)).toLocaleDateString('en-GB', { timeZone: 'UTC', month: 'long', year: 'numeric' });
  const sub = monthName(h1.y, h1.m, true) + (h1.y !== h2.y ? ' ' + gematria(h1.y) : '') + ' – ' + monthName(h2.y, h2.m, true) + ' ' + gematria(h2.y);
  let cells = '', ag = '';
  for (let rd = start; rd <= end; rd++) {
    const g = gFromRd(rd), h = hebFromRd(rd), out = rd < first || rd > last, sh = dow(rd) === 6;
    const hl = gematria(h.d) + (h.d === 1 || rd === start ? ' ' + monthName(h.y, h.m, true) : '');
    cells += `<button class="cell${out ? ' out' : ''}${sh ? ' shab' : ''}${rd === t ? ' today' : ''}${rd === selRd ? ' sel' : ''}" data-rd="${rd}">
      <span class="tp"><span class="gd">${g.d}</span><bdi class="hd he">${hl}</bdi></span>${sh ? '<span class="ev">' + txt('שבת') + '</span>' : ''}${evLines(rd)}${out ? '' : myEvLines(rd, 2) + cellTimes(rd)}</button>`;
    if (!out) ag += `<li class="${sh ? 'shab' : ''}${rd === selRd ? ' sel' : ''}"><button data-rd="${rd}"><span class="ad">${g.d}<small>${gDate(rd, { weekday: 'short' })}</small></span>
      <span><bdi class="hd he">${hebDM(rd)}</bdi><br><bdi dir="rtl" class="lab">${sh ? '<span class="ev">' + txt('שבת') + '</span>' + (eventsFor(rd, P.israel).length ? ' · ' : '') : ''}${evLines(rd, ' · ')}</bdi>
      ${myEvLines(rd, 3)}<span style="display:flex;flex-wrap:wrap;gap:2px 12px">${cellTimes(rd)}</span></span></button></li>`;
  }
  const tgl = [['cand', 'נרות ומוצאי שבת'], ['chan', 'נר חנוכה'], ['fast', 'צומות'], ['moed', 'זמני החג'], ['sr', 'הנץ החמה'], ['shema', 'סוף זמן ק״ש'], ['ss', 'שקיעה'], ['tz', 'צאת הכוכבים']];
  $('#v-calendar').innerHTML = `
  <div class="calhead"><h2>${title}<span class="sub"><bdi class="he">${sub}</bdi></span></h2>
    <button class="btn" data-mon="-1" aria-label="Previous month">←</button><button class="btn" data-mon="0">This month</button><button class="btn" data-mon="1" aria-label="Next month">→</button><button class="btn pri" data-evnew="${selRd}">＋ Event</button><button class="btn" data-evnew="${selRd}" data-evtodo>＋ To-do</button></div>
  <div class="toggles" aria-label="Show in each day">${tgl.map(([k, l]) => `<label class="tg"><input type="checkbox" data-cal="${k}" ${P.cal[k] ? 'checked' : ''}>${txt(l)}</label>`).join('')}</div>
  <div class="grid">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', txt('שבת')].map(d => `<div class="dh">${d}</div>`).join('')}${cells}</div>
  <ul class="agenda">${ag}</ul>
  <div class="detail" id="detail"></div>
  <div class="years" id="years"></div>`;
  renderDetail(); renderYear(hebFromRd(first + 14).y);
}
function renderDetail() {
  const rd = selRd, d = $('#detail'); if (!d) return;
  d.innerHTML = `<div class="daybar" style="margin-bottom:10px"><div class="dates"><h3>${gDate(rd, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</h3>
    <div class="hdate"><bdi class="he">${hebFull(rd)}</bdi></div><div class="events">${evChips(rd)}</div></div>
    <label class="tg"><input type="checkbox" id="showAll" ${showAll ? 'checked' : ''}>Show every opinion</label></div>
    ${myEvList(rd)}
    ${rowsHtml(rowsFor(rd, showAll), 0, 'detail')}
    <p class="small"><button class="linkbtn" data-evexport>Download all your events (.ics)</button> to add them to any calendar app.</p>`;
}
function renderYear(hy) {
  const items = [], a = newYear(hy), b = newYear(hy + 1);
  for (let rd = a; rd < b; rd++) for (const e of eventsFor(rd, P.israel)) {
    if (['rc', 'chol', 'erev'].includes(e.type) || e.chanukahEve || (e.chanukahDay && e.chanukahDay > 1)) continue;
    items.push([rd, e.chanukahDay ? 'חנוכה (ח׳ ימים)' : e.he, e.type]);
  }
  $('#years').innerHTML = `<h2>${txt('חגים and צומות in ' + gematria(hy))}</h2><p class="small mute">${P.israel ? 'Israel' : 'Diaspora'} schedule. Fasts that fall on ${txt('שבת')} are shown on their observed day. Tap a row to open it.</p>
  <table><thead><tr><th>Day</th><th>Date</th><th>${txt('תאריך')}</th><th>Occasion</th></tr></thead><tbody>
  ${items.map(([rd, n, t]) => `<tr class="click" data-rd="${rd}" data-jump="1"><td>${gDate(rd, { weekday: 'short' })}</td><td class="n">${gDate(rd, { day: 'numeric', month: 'short', year: 'numeric' })}</td><td><bdi class="hw">${hebDM(rd)}</bdi></td><td class="${['yt', 'major', 'fast'].includes(t) ? 'ev' : ''}">${L(n)}</td></tr>`).join('')}
  </tbody></table>`;
}

/* ---------- Learn hub ---------- */
let locMsg = '', lastDeleted = null;
const isActive = p => p.name === P.loc.name && Math.abs(p.lat - P.loc.lat) < 1e-4 && Math.abs(p.lng - P.loc.lng) < 1e-4;
function locPanel() {
  const on = P.useGeo, il = CITIES.filter(x => x.il), wo = CITIES.filter(x => !x.il);
  const opt = x => `<option value="${CITIES.indexOf(x)}" ${x.name === P.loc.name && !on ? 'selected' : ''}>${esc(plainBidi(x.name))}${x.il ? '' : ', ' + esc(x.country)}</option>`;
  return `<section class="panel" id="loc"><h2>Location</h2>
    <p class="small mute">Now: <b>${L(P.loc.name)}</b> · ${(+P.loc.lat).toFixed(on ? 5 : 3)}, ${(+P.loc.lng).toFixed(on ? 5 : 3)} · ${esc(P.loc.tz)} · ${P.israel ? 'Israel' : 'Diaspora'} calendar</p>
    <label class="switch"><input type="checkbox" role="switch" id="useGeo" ${on ? 'checked' : ''}><span>Use my current location</span></label>
    ${on && P.geoFix ? `<p class="small mute geoinfo">${geoDetails()} Your browser is only asked again when you tap <button class="linkbtn" id="geoUpdate" ${locating ? 'disabled' : ''}>Update location</button>.</p>${spotForm()}` : ''}
    <div class="msg" id="locMsg" aria-live="polite">${esc(locMsg)}${lastDeleted ? ' <button class="linkbtn" id="undoDel">Undo</button>' : ''}</div>
    <fieldset id="pick" ${on ? 'disabled' : ''} class="${on ? 'off' : ''}"><legend class="sr">Choose a location</legend>
      <h3 class="sub">My places</h3>
      <div class="places">${P.places.length ? P.places.map((p, i) => `<span class="place${isActive(p) ? ' on' : ''}"><button data-place="${i}">${esc(p.name)}</button><button data-delplace="${i}" aria-label="Delete ${esc(p.name)}">×</button></span>`).join('') : '<span class="mute small">No saved places yet. Choose a city or enter coordinates, then save it below.</span>'}</div>
      <h3 class="sub">Or choose a city</h3>
      <select id="city" aria-label="Choose a city"><option value="">Choose a city…</option><optgroup label="Israel">${il.map(opt).join('')}</optgroup><optgroup label="Rest of the world">${wo.map(opt).join('')}</optgroup></select>
      <details style="margin-top:12px"><summary>Enter coordinates</summary><div class="fields" style="margin-top:10px">
        <label class="f">Name<input type="text" id="fName" value="${esc(P.loc.name)}"></label>
        <label class="f">Latitude (N +)<input type="number" step="0.001" id="fLat" value="${P.loc.lat}"></label>
        <label class="f">Longitude (E +)<input type="number" step="0.001" id="fLng" value="${P.loc.lng}"></label>
        <label class="f">Elevation (m)<input type="number" step="1" id="fElev" value="${P.loc.elev}"></label>
        <label class="f">Time zone<input type="text" id="fTz" value="${esc(P.loc.tz)}" placeholder="e.g. Asia/Jerusalem"></label>
      </div><button class="btn" id="saveLoc" style="margin-top:10px">Use these coordinates</button></details>
    </fieldset>
    <div class="saveplace"><label class="f">Save the current location as a place<input type="text" id="placeName" placeholder="e.g. Home, Parents"></label><button class="btn pri" id="savePlace">Save place</button></div>
    <p class="small mute" style="margin-top:14px">Place names © OpenStreetMap contributors, Who’s On First and GeoNames. Elevation from Open-Meteo.</p>
  </section>`;
}
// The Learn tab, in three parts (one at a time, chosen by the tabs at its top):
// the זמנים (#learn), location and settings (#settings), and background (#background)
const LEARN_PARTS = [['learn', 'זמנים'], ['special', 'Special times'], ['settings', 'Location & settings'], ['background', 'Background']];
// the זמנים of every day in groups, by the time of day (each id in CATS once; the special ones — candles, מוצאי שבת,
// נר חנוכה — are in Special times, with the times that rely on a זמן: SPECIAL_GROUPS in uses.js)
const LEARN_GROUPS = [['Morning', ['alos', 'misheyakir', 'netz', 'shema', 'tefillah']], ['Afternoon', ['chatzos', 'minchaG', 'minchaK', 'plag']],
  ['Evening and night', ['shkiah', 'tzeis', 'chatzosL']]];
const LEARN_ORDER = LEARN_GROUPS.flatMap(([, ids]) => ids);
function renderLearnHome(part = 'learn') {
  const c = dayCtx(todayRd());
  const tabs = `<nav class="ltabs" aria-label="Parts of Learn">${LEARN_PARTS.map(([h, l]) => `<a href="#${h}"${h === part ? ' aria-current="page"' : ''}>${L(l)}</a>`).join('')}</nav>`;
  const card = k => {
    const s = P.sel[k.id], o = OP[s[0] || k.ops[0][0]];
    return `<a class="zc" href="#learn-${k.slug}"><span class="zt${s.length ? '' : ' dim'}">${fmtT(o.fn(c), o.r)}</span>
      <span class="zn">${txt(k.he)}</span>
      <span class="zs">${s.length ? (k.single ? 'Your custom:' : s.length > 1 ? 'Your choices:' : 'Your choice:') + s.map(id => `<span class="zch">${L(OP[id].short)}</span>`).join('') : 'Not on your home page'}</span></a>`;   // (each choice on a line of its own, so none is split)
  };
  const ideas = [
    ['שעה זמנית', `Most daytime זמנים are counted in [[shaah-zmanit|שעות זמניות]]: a twelfth of the day, whatever its length. In summer one may be 75 minutes and in winter 45. Today’s גר״א hour in ${P.loc.name} is ${dur(c.hGra)}, and the מגן אברהם (72-minute) hour is ${dur((c.ss - c.sr + 144 * MIN) / 12)}.`],
    ['גר״א or מגן אברהם', 'The main disagreement is where the day starts and ends. The [[gra|גר״א]] counts from sunrise to sunset; the [[magen-avraham|מגן אברהם]] counts from עלות השחר to צאת הכוכבים. Because his day starts earlier, his morning deadlines are earlier too.'],
    ['Minutes or degrees', 'The [[gemara|גמרא]] measures twilight in walking time: a [[mil|מיל]] takes 18, 22.5 or 24 minutes. That fits Jerusalem around the equinox. Elsewhere and in other seasons, many authorities convert it to the sun’s depth below the horizon (72 minutes ≈ 16.1°), so the time matches the actual darkness.']
  ];
  const parts = {
    learn: `<p class="lead">${rich('Open any [[zman|זמן]] to read who holds each opinion and why, what is commonly followed, and the sources. Your choices there decide what the home page shows. Underlined Hebrew terms link to the')} <a href="#dictionary">dictionary</a>.</p>
      <section class="block"><p class="small mute">${rich('Start from a custom, then fine-tune each זמן on its own page. These are typical starting points only: always check your own community’s [[luach|לוח]].')}</p>
      <div class="presets">${Object.entries(PRESETS).map(([k, p]) => `<button class="btn" data-preset="${k}">${L(p.name)}</button>`).join('')}<button class="linkbtn" id="reset">Restore defaults</button></div>
      <div class="msg" id="presetMsg"></div>
      ${LEARN_GROUPS.map(([h, ids]) => `<h2 class="lg">${txt(h)}</h2><div class="zgrid">${ids.filter(id => CAT[id]).map(id => card(CAT[id])).join('')}</div>`).join('')}
      ${CATS.some(k => !k.special && !LEARN_ORDER.includes(k.id)) ? `<div class="zgrid">${CATS.filter(k => !k.special && !LEARN_ORDER.includes(k.id)).map(card).join('')}</div>` : ''}
      <a class="zc moedcard" href="#special"><span class="zn">Special times</span><span class="zs">${txt('Candles, the end of שבת and of fasts, נר חנוכה, ספירת העומר, the hours of ערב פסח and more: each with its own page →')}</span></a></section>`,
    special: specialHomeHtml(),
    settings: `<p class="lead">${txt('Where you are, and how times and dates are shown. Times on every page are for this place.')}</p>
      ${locPanel()}
      <section class="panel"><h2>Calendar & display</h2><p class="small mute">${rich('Israel keeps one day of [[yom-tov|יום טוב]]; outside Israel two are kept ([[yom-tov-sheni|יום טוב שני של גלויות]]).')}</p>
      <div class="presets"><div class="seg"><button data-il="1" aria-pressed="${P.israel}">Israel</button><button data-il="0" aria-pressed="${!P.israel}">Diaspora</button></div>
      <div class="seg"><button data-h24="1" aria-pressed="${P.h24}">24-hour</button><button data-h24="0" aria-pressed="${!P.h24}">12-hour</button></div></div>
      <p class="small mute" style="margin:14px 0 6px">${txt('Under each זמן on the home page, what you can do from then — such as ציצית, תפילין or מנחה.')}</p>
      <div class="seg" role="group" aria-label="What you can do"><button data-cando="1" aria-pressed="${P.cando !== false}">Show what you can do</button><button data-cando="0" aria-pressed="${P.cando === false}">Hide it</button></div></section>
      <section class="panel" id="look"><h2>Appearance</h2><p class="small mute">Choose a colour scheme. Each has a light and a dark version; Automatic follows your device.</p>
      <div class="swatches">${SCHEMES.map(s => `<button class="sw" data-scheme="${s.id}" aria-pressed="${P.scheme === s.id}"><span class="swp" style="--a:${s.field};--b:${s.bg};--c:${s.accent};--d:${s.red};--e:${s.ink}" aria-hidden="true"><b></b><span><i></i><i></i><em></em></span></span>${L(s.name)}</button>`).join('')}</div>
      <div class="seg" aria-label="Light or dark">${[['auto', 'Automatic'], ['light', 'Light'], ['dark', 'Dark']].map(([k, l]) => `<button data-mode="${k}" aria-pressed="${P.mode === k}">${l}</button>`).join('')}</div></section>`,
    background: `<p class="lead">${txt('The ideas behind the times, how the Hebrew calendar works, and how the times here are worked out.')}</p>
      <section class="block"><h2>Key ideas</h2><div class="intro">${ideas.map(([h, p]) => `<div><h3>${txt(h)}</h3><p>${rich(p)}</p></div>`).join('')}</div></section>
      <section class="block"><h2>The calendar</h2><p style="max-width:70ch">${rich('The fixed Hebrew calendar follows the rules set out by the [[rambam|רמב״ם]]: the [[molad|מולד]], the postponements of ראש השנה, and the 19-year leap cycle. Outside Israel a second day of [[yom-tov|יום טוב]] is kept. Minor fasts that fall on שבת move to Sunday, except תענית אסתר, which moves back to Thursday. Modern Israeli days follow the Chief Rabbinate’s adjustments.')}</p>
      ${srcChips(CAL_SOURCES)}</section>
      <section class="block"><h2>How the times are worked out</h2><p style="max-width:70ch">${txt('Times are calculated astronomically (NOAA solar algorithm). Every opinion was checked against KosherJava, the calculation library behind most זמנים apps, and Hebcal, in 15 cities on 14 days through the year: they agree to within 3 seconds. chabad.org’s published times for Jerusalem, London, New York and Los Angeles agree to within a minute, with the חב״ד choices, and the dates of the חגים, fasts and ראש חודש match Hebcal’s for 40 years, in Israel and outside it. Where the sun does not get as far below the horizon as an opinion needs, as in London in June, the darkest point of the night is shown, as chabad.org does. Real conditions, such as hills and the air, can shift what you see by a minute or two. Deadlines are rounded earlier and start times later; עלות השחר is rounded earlier because a fast begins then.')}</p></section>`
  };
  $('#v-learn').innerHTML = `<h1>Learn & set your ${txt('זמנים')}</h1>${tabs}${parts[part]}
    <p class="foot">${txt('This is a learning and planning tool: for practical הלכה, follow your community’s לוח and your רב.')}</p>`;
}

/* ---------- Zman page ---------- */
const CHAN_PAGES = [['chanukah', 'Weekday nights'], ['chanukahFri', 'Friday'], ['chanukahSat', 'Saturday night']];
const chanLinks = skip => CHAN_PAGES.filter(([id]) => id !== skip).map(([id, l]) => `<a class="zc" href="#learn-${CAT[id].slug}"><span class="zn">${txt(CAT[id].he)}</span><span class="zs">${l} →</span></a>`).join('');
const chanRel = k => /^chanukah/.test(k.id) ? `<h2 style="margin-top:30px">${txt('נר חנוכה')} on other nights</h2><div class="zgrid">${chanLinks(k.id)}</div>` : '';
function renderZman(k) {
  const c = dayCtx(todayRd()), sp = k.special, ord = sp ? SPECIAL_ORDER : LEARN_ORDER, i = ord.indexOf(sp ? '@' + k.id : k.id);
  // (the previous and next pages in this זמן's part of Learn)
  const link = (it, cls, small) => it ? `<a${cls ? ` class="${cls}"` : ''} href="#${sp ? itemHref(it) : 'learn-' + CAT[it].slug}"><small>${small}</small>${txt(sp ? itemName(it) : CAT[it].he)}</a>` : '';
  $('#v-learn').innerHTML = `<div class="zpage"><a class="back" href="#${sp ? 'special' : 'learn'}">← All ${sp ? 'special times' : txt('זמנים')}</a>
    <div class="zh"><h1>${txt(k.he)}</h1></div>
    <div class="about">${paras(k.about, 'lead')}</div>
    <div class="common"><b>What is commonly used, and why</b>${rich(k.common)}</div>
    ${cdLearnHtml(k.id, c)}
    <h2 style="margin-top:30px">${k.single ? 'Choose your custom' : 'The opinions: who holds them and why'}</h2>
    <p class="small mute">${k.single ? 'Choose one. It appears on your home page on the days it applies.' : k.id === 'motzash' ? txt('Tick one or more. Each appears on your home page on Saturday night and when יום טוב ends.') : txt('Tick any number to show them on your home page, or none to hide this זמן.')} Times are for ${esc(P.loc.name)} today.</p>
    <div class="opts">${k.ops.map(o => `<label class="opt"><input type="${k.single ? 'radio' : 'checkbox'}" name="o-${k.id}" data-cat="${k.id}" value="${o[0]}" ${P.sel[k.id].includes(o[0]) ? 'checked' : ''}>
      <span class="ob"><b>${L(o[1])}</b><span class="small mute">${rich(o[2])}</span><span class="who">${rich(o[5])}</span>${OP[o[0]].low && OP[o[0]].low(c) ? `<span class="who unote"><b>Today:</b> ${LOW_NOTE}</span>` : ''}</span><span class="t">${fmtT(o[3](c), o[4])}</span></label>`).join('')}</div>
    ${usesPanel(k.id, c)}${chanRel(k)}
    <h2 style="margin-top:34px">Source sheet</h2>
    <p class="small mute">${rich('The sources in order, from the משנה and גמרא through the ראשונים to the שולחן ערוך and later authorities.')}</p>
    ${sheetHtml(k.sheet)}
    <nav class="pn" aria-label="Other zmanim">${link(ord[i - 1], '', '← Previous')}${link(ord[i + 1], 'nx', 'Next →')}</nav></div>`;
}

/* ---------- Fasts and festivals ---------- */
const srcCount = sheet => { const n = sheet.filter(x => x[0] !== '#').length; return `${n} source${n === 1 ? '' : 's'}`; };
function renderMoadim(hl) {
  $('#v-learn').innerHTML = `<div class="zpage"><a class="back" href="#learn">← All ${txt('זמנים')}</a>
    <div class="zh"><h1>${txt('צומות וחגים')}</h1></div>
    <p class="lead">${rich('The times that matter on each fast and festival, and why. On the day itself they appear on your home page — as red tags on the relevant [[zman|זמן]], or as rows of their own — and in the calendar under “זמני החג”.')}</p>
    <nav class="mnav" aria-label="Fasts and festivals">${MOADIM.map(m => `<a href="#moed-${m.slug}">${txt(m.he)}</a>`).join('')}</nav>
    ${MOADIM.map(m => `<section class="art moed${m.slug === hl ? ' hit' : ''}" id="moed-${m.slug}"><h2>${txt(m.he)}</h2>
      <ul class="mtimes">${m.times.map(t => `<li>${rich(t)}</li>`).join('')}</ul>
      ${moedUsesHtml(m.slug)}${paras(m.about)}${m.slug === 'chanukah' ? `<div class="zgrid">${chanLinks()}</div>` : ''}
      <details class="ssd"><summary>Source sheet · ${srcCount(m.sheet)}</summary>${sheetHtml(m.sheet)}</details></section>`).join('')}</div>`;
}

/* ---------- Dictionary ---------- */
function renderDict(hl) {
  const list = DICT.slice().sort((a, b) => a.he.localeCompare(b.he, 'he'));
  const letters = [...new Set(list.map(d => d.he[0]))];
  $('#v-dict').innerHTML = `<h1>Dictionary</h1>
    <p class="lead">${txt('The Hebrew and Aramaic terms used on this site, in א–ב order, with links to the זמנים they describe.')}</p>
    <input type="search" id="dq" class="dq" placeholder="Search in Hebrew or English" aria-label="Search the dictionary">
    <div class="letters" dir="rtl">${letters.map(l => `<a href="#dict-${list.find(d => d.he[0] === l).slug}">${l}</a>`).join('')}</div>
    <div id="dlist">${list.map(d => `<div class="de${d.slug === hl ? ' hit' : ''}" id="d-${d.slug}" data-s="${esc((d.he + ' ' + plain(d.def)).toLowerCase())}">
      <h3><bdi class="he">${esc(d.he)}</bdi></h3><p>${rich(d.def)}</p>
      ${d.see ? `<a class="go" href="#learn-${CAT[d.see].slug}">${txt(CAT[d.see].he)}: times and opinions →</a>` : ''}</div>`).join('')}
    <h2 class="dwho" id="d-whos-who">Who’s who</h2><p class="small mute">${txt('The Sages, authorities and works quoted on the source sheets, in א–ב order.')}</p>
    ${Object.entries(PEOPLE).sort((a, b) => a[1][0].localeCompare(b[1][0], 'he')).map(([id, [he, who]]) => `<div class="de" id="d-who-${id}" data-s="${esc((he + ' ' + plain(who)).toLowerCase())}"><h3><bdi class="he">${esc(he)}</bdi></h3><p>${rich(who)}</p></div>`).join('')}</div>
    <p class="mute" id="dnone" hidden>No terms match.</p>`;
}

/* ---------- location actions ---------- */
function setLoc(l, il, cand) {
  if (!validTz(l.tz)) { locMsg = 'That time zone isn’t recognised. Use a name like Europe/London.'; return false; }
  P.loc = l; if (il != null) P.israel = il; if (cand && OP[cand]) P.sel.candles = [cand];
  _f = {}; cal = null; selRd = null; viewRd = null; save(); return true;
}
function nearest(lat, lng) { let best = null, bd = 1e9; for (const c of CITIES) { const d = Math.hypot(c.lat - lat, (c.lng - lng) * Math.cos(lat * RAD)); if (d < bd) { bd = d; best = c; } } return { c: best, km: bd * 111 }; }
const ago = t => { if (!t) return 'a while ago'; const m = Math.round((Date.now() - t) / MIN); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' days ago'; };

/* ---------- Naming the current location ----------
   1. OpenStreetMap (online): neighbourhood and town, in Hebrew in Israel. Works wherever the page may reach other sites.
   2. The built-in lists, places-il.json and places-world.json (tools/make_places.py): used when outside requests
      are blocked, e.g. in the Claude app. Each is loaded only when needed.
   3. A name the user gave this spot, which always wins. */
const PLACES = {}, placesP = {};
const loadPlaces = key => placesP[key] || (placesP[key] = fetch(`places-${key}.json`).then(r => r.ok ? r.json() : null).catch(() => null).then(d => (PLACES[key] = d)));
const kmBetween = (a, b, c, d) => Math.hypot(a - c, (b - d) * Math.cos((a + c) / 2 * RAD)) * 111.2;
const inIsrael = (lat, lng) => lat > 29.4 && lat < 33.4 && lng > 34.2 && lng < 35.95;
const reach = pop => Math.max(0.8, 0.011 * Math.sqrt(pop || 400)); // rough radius of a town in km, from its population
function inRing(lat, lng, r) { // r is a flat [lat, lng, lat, lng, …] outline
  let ins = false;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
    const yi = r[i], xi = r[i + 1], yj = r[j], xj = r[j + 1];
    if ((yi > lat) !== (yj > lat) && lng < (xj - xi) * (lat - yi) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
}
function builtinPlace(lat, lng) {
  const sc = (la, ln, pop, f) => kmBetween(lat, lng, la, ln) / Math.max(0.8, f * Math.sqrt(pop || 400));
  if (inIsrael(lat, lng)) {
    const D = PLACES.il; if (!D) return null;
    // neighbourhood: inside a mapped boundary, or within 350 m of a listed one
    let hood = null, hd = 1e9;
    for (const h of D.hood) {
      if (Math.abs(h[2] - lat) > 0.06) continue;
      if (h[4].some(r => inRing(lat, lng, r))) { hood = h; hd = 0; break; }
      const d = kmBetween(lat, lng, h[2], h[3]); if (d < hd) { hd = d; hood = h; }
    }
    if (hd > 0.35) hood = null;
    // the city or council whose boundary the spot is in
    // (a regional council's outline can surround a town it doesn't include, so a town's boundary wins)
    let muni = null;
    for (const m of D.muni) {
      const bx = m[2]; if (lat < bx[0] || lat > bx[2] || lng < bx[1] || lng > bx[3]) continue;
      if (m[3].some(r => inRing(lat, lng, r)) && (!muni || muni[1] && !m[1])) muni = m;
    }
    // the nearest town, measured against its rough extent (from its population); also the nearest known elevation
    let town = null, best = 1e9, elev = null, ed = 1e9;
    for (const t of D.il) {
      if (Math.abs(t[2] - lat) > 0.4) continue;
      const d = kmBetween(lat, lng, t[2], t[3]), s = sc(t[2], t[3], t[4], 0.013);
      if (t[5] > -999 && d < ed) { ed = d; elev = t[5]; }
      if (s < best) { best = s; town = t; }
    }
    const tName = town ? town[1] || town[0] : '';
    // a city or local council names the spot; in a regional council the village does, if the spot is in one
    const city = muni && !muni[1] ? muni[0] : town && best <= 1.6 ? tName : muni ? muni[0] : tName;
    if (!city) return null;
    // elevation: the neighbourhood's, else the named town's, else the nearest town's within 3 km
    const el = hood && hood[5] > -999 ? hood[5] : muni && !muni[1] && muni[4] > -999 ? muni[4] : ed < 3 ? elev : null;
    return { hood: hood ? hood[1] || hood[0] : '', city, near: !muni && !hood && best > 1.6 ? kmBetween(lat, lng, town[2], town[3]) : 0, elevTown: el };
  }
  const W = PLACES.world; if (!W) return null;
  // elsewhere: the local place (a suburb or town) and, if it lies inside a big city, that city too
  let place = null, ps = 1e9, cont = null, cr = 1e9, any = null, as = 1e9;
  const near = W.w.filter(w => Math.abs(w[1] - lat) < 1);
  for (const w of near) { const s = sc(w[1], w[2], w[3], 0.011); if (s < as) { as = s; any = w; } if (s <= 1 && w[3] < 300000 && s < ps) { ps = s; place = w; } }
  if (!any) return null;
  if (!place) { place = any; ps = as; }
  for (const w of near) { // the big city that best covers the spot
    if (w === place || w[3] < 300000 || w[3] < 3 * place[3]) continue;
    const s = sc(w[1], w[2], w[3], 0.011); if (s <= 1 && s < cr) { cr = s; cont = w; }
  }
  return { hood: cont && ps <= 1 ? place[0] : '', city: cont && ps <= 1 ? cont[0] : place[0], near: ps > 1.6 ? kmBetween(lat, lng, place[1], place[2]) : 0, elevTown: place[4] > -999 && ps <= 1.6 ? place[4] : null };
}
const timeout = (pr, ms) => Promise.race([pr, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
async function osmPlace(lat, lng) {
  const he = inIsrael(lat, lng);
  const r = await timeout(fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=17&addressdetails=1&lat=${lat}&lon=${lng}&accept-language=${he ? 'he' : 'en'}`), 7000);
  const a = (await r.json()).address || {};
  const city = (a.city === 'New York' || a.city === 'City of New York') && a.borough ? a.borough : a.city || a.town || a.village || a.municipality || a.hamlet || a.county || '';
  let hood = a.neighbourhood || a.suburb || a.quarter || a.city_district || a.residential || '';
  if (hood === city) hood = '';
  return hood || city ? { hood, city } : null;
}
// a second map service (Photon, from OpenStreetMap's data), for when the first is busy or unreachable
async function photonPlace(lat, lng) {
  const r = await timeout(fetch(`https://photon.komoot.io/reverse?lat=${lat}&lon=${lng}&limit=1${inIsrael(lat, lng) ? '' : '&lang=en'}`), 7000);
  const p = ((((await r.json()).features || [])[0]) || {}).properties || {};
  const city = p.city || p.town || p.village || p.county || '';
  let hood = p.district || p.locality || p.suburb || (['district', 'locality'].includes(p.type) ? p.name : '') || '';
  if (hood === city) hood = '';
  return hood || city ? { hood, city } : null;
}
async function mapElevation(lat, lng) {
  const r = await timeout(fetch(`https://api.open-meteo.com/v1/elevation?latitude=${lat}&longitude=${lng}`), 6000);
  const e = (await r.json()).elevation; return Array.isArray(e) && isFinite(e[0]) ? Math.round(e[0]) : null;
}
async function describePlace(lat, lng) {
  const key = inIsrael(lat, lng) ? 'il' : 'world', got = await loadPlaces(key);
  const b = builtinPlace(lat, lng) || {};
  const pl = { hood: b.hood || '', city: b.city || '', near: b.near || 0, src: got ? 'builtin' : '', elevTown: b.elevTown == null ? null : b.elevTown, elevMap: null };
  const named = osmPlace(lat, lng).catch(() => null).then(x => x && x.hood ? x : photonPlace(lat, lng).then(y => y && (y.hood || !x) ? y : x, () => x));
  const [o, e] = await Promise.allSettled([named, mapElevation(lat, lng)]);
  if (o.status === 'fulfilled' && o.value) Object.assign(pl, o.value, { near: 0, src: 'osm' });
  if (e.status === 'fulfilled' && e.value != null) pl.elevMap = e.value;
  return pl;
}
const spotName = g => { const s = (P.spotNames || []).find(x => kmBetween(x.lat, x.lng, g.lat, g.lng) < 0.2); return s ? s.name : ''; };
const fmtKm = d => d < 10 ? d.toFixed(1) + ' km' : Math.round(d) + ' km';
const fmtM = m => m >= 1000 ? (m / 1000).toFixed(m < 10000 ? 1 : 0) + ' km' : Math.round(m) + ' m';
// The neighbourhood on its own line and the town under it, when both are known well enough
function placeParts() {
  const g = P.geoFix;
  if (!P.useGeo || !g || spotName(g) || !g.place || !g.place.hood || g.acc > 500) return { main: P.loc.name, sub: '' };
  return { main: g.place.hood, sub: g.place.city };
}
function placeLabel(g) {
  const own = spotName(g); if (own) return own;
  const pl = g.place; if (!pl || !pl.city) return 'Current location';
  if (g.acc > 1500) return 'Around ' + pl.city;                     // too rough to name a neighbourhood
  if (pl.hood && !(g.acc > 500)) return pl.hood + ', ' + pl.city;
  if (pl.near) return 'Near ' + pl.city + ' (' + fmtKm(pl.near) + ')';
  return pl.city;
}
// Elevation, best first: GPS altitude when the device reports it well, then a terrain map, then the nearest town.
function geoElev(g, n) {
  if (g.alt != null && g.altAcc != null && g.altAcc <= 25) return { m: g.alt, src: 'from your device’s GPS' };
  const pl = g.place || {};
  if (pl.elevMap != null) return { m: pl.elevMap, src: 'from a terrain map' };
  if (pl.elevTown != null) return { m: pl.elevTown, src: 'the town’s height (no exact reading here)' };
  if (n && n.km < 15) return { m: n.c.elev, src: 'of ' + n.c.name };
  return { m: 0, src: 'unknown, so sea level is used' };
}
function applyGeo() {
  const g = P.geoFix; if (!g) return;
  const n = nearest(g.lat, g.lng), close = n.km < 40;
  let tz = 'UTC'; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) {}
  if (tz === 'Asia/Hebron' || tz === 'Asia/Gaza') tz = 'Asia/Jerusalem';
  // the city's usual candle-lighting time is applied only on arriving near a different city, never on a refresh
  const newCity = g.city !== n.c.name; g.city = n.c.name;
  setLoc({ name: placeLabel(g), lat: g.lat, lng: g.lng, elev: geoElev(g, n).m, tz: close ? n.c.tz : tz },
    close ? n.c.il : tz === 'Asia/Jerusalem', close && newCity ? 'c' + n.c.candles : null);
}
// One precise reading: watch the GPS for up to `ms`, keep the most accurate fix, stop early once it is within 15 m.
function getFix(ms, progress) {
  return new Promise((resolve, reject) => {
    let best = null, id = null, done = false, tm = null, tick = null, improved = 0;
    const t0 = Date.now();
    const end = err => { if (done) return; done = true; clearTimeout(tm); clearInterval(tick); try { navigator.geolocation.clearWatch(id); } catch (e) {} best ? resolve(best) : reject(err || new Error('no position')); };
    // stop once the reading stops improving: after 5 s, if it hasn't got better for 3 s
    tick = setInterval(() => { if (best && Date.now() - t0 > 5000 && Date.now() - improved > 3000) end(); }, 500);
    try {
      id = navigator.geolocation.watchPosition(p => {
        const c = p.coords, f = { lat: +c.latitude.toFixed(6), lng: +c.longitude.toFixed(6), acc: Math.max(1, Math.round(c.accuracy || 0)),
          alt: c.altitude == null ? null : Math.round(c.altitude), altAcc: c.altitudeAccuracy == null ? null : Math.round(c.altitudeAccuracy) };
        if (!best || f.acc < best.acc - 2) improved = Date.now();
        if (!best || f.acc <= best.acc) best = f;
        if (progress) progress(best);
        if (best.acc <= 15) end();
      }, e => { if (e.code === 1 || e.code === 3) end(e); }, { enableHighAccuracy: true, maximumAge: 0, timeout: ms });
      tm = setTimeout(end, ms);
    } catch (e) { end(e); }
  });
}
let locating = false;
const showLocMsg = () => { for (const id of ['#locMsg', '#shLocMsg']) { const m = $(id); if (m) m.textContent = locMsg; } };
// Ask the browser for the position. Only called when the user turns the switch on or taps "Update location",
// or silently when the browser reports that location is already allowed (so no prompt can appear).
function locate(silent) {
  if (locating) return; locating = true;
  if (!silent) { locMsg = 'Finding your location…'; showLocMsg(); }
  getFix(silent ? 8000 : 12000, silent ? null : f => { locMsg = 'Finding your location… accurate to ' + fmtM(f.acc) + (f.acc > 15 ? ' so far' : ''); showLocMsg(); })
    .then(f => {
      locating = false;
      if (!P.useGeo) return;
      const old = P.geoFix;
      // a rough reading (no GPS this time) that agrees with the last precise one: keep the precise one and its
      // neighbourhood, as you most likely haven't moved
      if (old && old.acc <= 500 && f.acc > 500 && kmBetween(f.lat, f.lng, old.lat, old.lng) * 1000 <= Math.min(f.acc, 3000)) {
        P.geoFix = Object.assign({}, old, { t: Date.now() });
        if (!silent) locMsg = 'Your device gave only a rough position this time, so your last precise one (accurate to ' + fmtM(old.acc) + ') is kept.';
        save(); rerender(); refreshSheet(); return;
      }
      const moved = !old || kmBetween(f.lat, f.lng, old.lat, old.lng) > 0.04;
      P.geoFix = Object.assign({}, f, { t: Date.now(), place: moved ? null : old.place, city: old && old.city });
      applyGeo();
      locMsg = f.acc > 1500 ? 'Your device gave only a rough position (accurate to ' + fmtM(f.acc) + '). Turn on precise location for this browser to see your neighbourhood.' : silent ? locMsg : 'Using your current location.';
      save(); rerender(); refreshSheet();
      if (moved || !old.place || old.place.src !== 'osm') describePlace(f.lat, f.lng).then(pl => {
        if (!P.useGeo || !P.geoFix || P.geoFix.lat !== f.lat || P.geoFix.lng !== f.lng) return;
        P.geoFix.place = pl; applyGeo(); save(); rerender(); refreshSheet();
      });
    }, () => {
      locating = false;
      if (silent) return; // keep the last known position quietly
      if (P.geoFix) locMsg = 'Couldn’t update your location, so your last known position is still used.';
      else { P.useGeo = false; locMsg = 'Your browser didn’t share a location, so this has been turned off. Choose a place or city instead.'; }
      save(); rerender(); refreshSheet();
    });
}
// On opening the site: never prompt. Use the saved position, and refresh it quietly only if the browser
// already has permission and the saved position is more than 30 minutes old.
function refreshIfAllowed() {
  if (!P.useGeo || !P.geoFix) return;
  // no name yet, or only one from the built-in list (the map services weren't reached): ask them again, now and then
  const g0 = P.geoFix, pl0 = g0.place;
  if (!pl0 || (pl0.src !== 'osm' && !(g0.lookT > Date.now() - 10 * MIN))) {
    g0.lookT = Date.now();
    describePlace(g0.lat, g0.lng).then(pl => {
      const g = P.geoFix; if (!P.useGeo || !g || g.lat !== g0.lat || g.lng !== g0.lng) return;
      if (!g.place || pl.src === 'osm') { g.place = pl; applyGeo(); save(); rerender(); }
    });
  }
  if (P.geoFix.t && Date.now() - P.geoFix.t < 30 * MIN) return;
  try { navigator.permissions.query({ name: 'geolocation' }).then(s => { if (s.state === 'granted') locate(true); }, () => {}); } catch (e) {}
}
// What the site knows about the current position, for the location panel and pop-up
function geoDetails() {
  const g = P.geoFix; if (!P.useGeo || !g) return '';
  const el = geoElev(g, nearest(g.lat, g.lng)), pl = g.place, own = spotName(g);
  const src = own ? 'You named this spot.' : !pl ? 'Looking up the name…' : pl.src === 'osm' ? 'Name from OpenStreetMap.'
    : pl.src === 'builtin' ? 'Name from the built-in list of towns and neighbourhoods (this page can’t reach online maps here).' : 'No place names available here.';
  return `${g.acc ? 'Accurate to ' + fmtM(g.acc) + ' · ' : ''}${el.m} m above sea level, ${el.src} · updated ${ago(g.t)}. ${src}`;
}
const spotForm = () => {
  const g = P.geoFix; if (!P.useGeo || !g) return '';
  const own = spotName(g);
  return `<details class="spot"><summary>${own ? 'Change your name for this spot' : 'Not the right name? Name this spot'}</summary>
    <div class="saveplace"><label class="f">Name for this spot<input type="text" id="spotName" value="${esc(own)}" placeholder="e.g. Home, or your neighbourhood"></label><button class="btn pri" id="saveSpot">Save name</button>${own ? '<button class="btn" id="delSpot">Use the map’s name</button>' : ''}</div>
    <p class="small mute">Used whenever you’re within 200 m of here.</p></details>`;
};
function refreshSheet() { if ($('#shLoc')) openLocSheet(); }
window.zmanimPlaces = { loadPlaces, builtinPlace, placeLabel }; // for tools/check_places.py
// for tools/check_times.py: the calculation, without the page
window.zmanimCalc = { OP, CATS, rdFromG, gFromRd, eventsFor, dayCtx: (rd, loc) => { const keep = P.loc; P.loc = loc; try { const c = dayCtx(rd), out = {}; for (const id in OP) out[id] = OP[id].fn(c); return out; } finally { P.loc = keep; } } };

/* ---------- routing, history & Back ---------- */
let current = () => {}, pendingScroll = null, restoreY = null;
const NAV = [{ h: location.hash.slice(1) || 'today', y: 0 }];
let goingBack = false;
function rerender() { current(); }
function updateBack() { const b = $('#navBack'); if (b) b.hidden = NAV.length < 2; }
function route() {
  closeSheet();
  const h = location.hash.slice(1);
  let v = 'today', fn = renderToday, scrollTo = null;
  if (h === 'calendar') { v = 'calendar'; fn = renderCal; }
  else if (h === 'daily') { v = 'daily'; fn = renderDaily; }
  else if (h === 'shabbat-times') { v = 'places'; fn = renderShabTimes; }
  else if (h === 'shabbat') { v = 'shabbat'; fn = renderShabbat; }
  else if (h === 'widgets') { v = 'widgets'; fn = renderWidgets; }
  else if (h === 'learn' || h === 'special' || h === 'settings' || h === 'background') { v = 'learn'; fn = () => renderLearnHome(h); }
  else if (h.startsWith('learn-') && BYSLUG[h.slice(6)]) { v = 'learn'; const k = BYSLUG[h.slice(6)]; fn = () => renderZman(k); }
  else if (h === 'moadim') { v = 'learn'; fn = () => renderMoadim(null); }
  // (the old one-page list of purposes, and its groups: the special times; the time used for the end of שבת: its page)
  else if (h === 'times-for' || /^times-for-(g\d)$/.test(h)) { v = 'learn'; fn = () => renderLearnHome('special'); }
  else if (h === 'times-for-motz') { v = 'learn'; fn = () => renderZman(CAT.motzash); }
  else if (h.startsWith('times-for-') && USES[h.slice(10)]) { v = 'learn'; const k = h.slice(10); fn = () => renderUse(k); }
  else if (h.startsWith('moed-') && MOEDMAP[h.slice(5)]) { v = 'learn'; const s = h.slice(5); fn = () => renderMoadim(s); scrollTo = 'moed-' + s; }
  else if (h === 'dictionary') { v = 'dict'; fn = () => renderDict(null); }
  else if (h.startsWith('dict-') && DICTMAP[h.slice(5)]) { v = 'dict'; const s = h.slice(5); fn = () => renderDict(s); scrollTo = 'd-' + s; }
  if (v === 'learn' && pendingScroll) { scrollTo = pendingScroll; pendingScroll = null; }
  document.querySelectorAll('.view').forEach(e => e.classList.toggle('on', e.id === 'v-' + v));
  document.documentElement.classList.toggle('psh', v === 'shabbat');
  const nv = v === 'shabbat' ? 'daily' : v === 'widgets' ? 'today' : v;   // the Shabbat sheet belongs to לימוד יומי
  document.querySelectorAll('nav a').forEach(a => a.dataset.v === nv ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  current = fn; fn();
  const y = restoreY; restoreY = null;
  const el = y == null && scrollTo && document.getElementById(scrollTo);
  if (y != null) setTimeout(() => window.scrollTo(0, y), 0);
  else if (el) setTimeout(() => el.scrollIntoView({ block: 'start' }), 30);
  else window.scrollTo(0, 0);
  updateBack();
}
function go(h) { if (location.hash.slice(1) === h) route(); else location.hash = h; }
function goBack() {
  if (NAV.length < 2) return;
  NAV.pop(); const prev = NAV[NAV.length - 1];
  goingBack = true; restoreY = prev.y;
  if (location.hash.slice(1) === prev.h) { goingBack = false; route(); } else location.hash = prev.h;
}
addEventListener('hashchange', () => {
  const h = location.hash.slice(1) || 'today';
  if (goingBack) goingBack = false;
  else if (NAV.length > 1 && NAV[NAV.length - 2].h === h) { NAV.pop(); restoreY = NAV[NAV.length - 1].y; } // browser Back
  else { NAV[NAV.length - 1].y = window.scrollY; NAV.push({ h, y: 0 }); }
  route();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
document.addEventListener('click', e => {
  if (e.target.id === 'sheetBg') { closeSheet(); return; }
  const b = e.target.closest('button, [data-rd]'); if (!b) return;
  const ds = b.dataset;
  if ('close' in ds) closeSheet();
  else if (b.id === 'navBack') goBack();
  else if (ds.src) openSourceSheet(ds.src);
  else if (ds.list) openZmanSheet(LISTS[ds.list][+ds.i]);
  else if ('skynow' in ds) clearScrub();
  else if ('locsheet' in ds) openLocSheet();
  else if ('geoupdate' in ds || b.id === 'geoUpdate') { locate(false); refreshSheet(); }
  else if (b.id === 'saveSpot' && P.geoFix) {
    const name = $('#spotName').value.trim().slice(0, 40), g = P.geoFix;
    P.spotNames = (P.spotNames || []).filter(x => kmBetween(x.lat, x.lng, g.lat, g.lng) >= 0.2);
    if (name) P.spotNames.push({ lat: g.lat, lng: g.lng, name });
    P.spotNames = P.spotNames.slice(-50); applyGeo(); locMsg = name ? 'This spot is now called ' + name + '.' : 'Name removed.'; save(); rerender();
  }
  else if (b.id === 'delSpot' && P.geoFix) { const g = P.geoFix; P.spotNames = (P.spotNames || []).filter(x => kmBetween(x.lat, x.lng, g.lat, g.lng) >= 0.2); applyGeo(); locMsg = 'Using the map’s name again.'; save(); rerender(); }
  else if ('geooff' in ds) { P.useGeo = false; locMsg = 'Current location turned off. Choose a place or city.'; save(); rerender(); openLocSheet(); }
  else if (ds.scrollto) { closeSheet(); pendingScroll = ds.scrollto; go('settings'); }
  else if (ds.place != null) { const p = P.places[+ds.place]; if (p && !P.useGeo) { setLoc({ name: p.name, lat: p.lat, lng: p.lng, elev: p.elev, tz: p.tz }, p.il, p.cand); locMsg = p.name + ' selected.'; lastDeleted = null; closeSheet(); rerender(); } }
  else if (ds.delplace != null) { const i = +ds.delplace; lastDeleted = { p: P.places[i], i }; P.places.splice(i, 1); locMsg = 'Deleted ' + lastDeleted.p.name + '.'; save(); rerender(); }
  else if (b.id === 'undoDel' && lastDeleted) { P.places.splice(lastDeleted.i, 0, lastDeleted.p); locMsg = 'Restored ' + lastDeleted.p.name + '.'; lastDeleted = null; save(); rerender(); }
  else if (b.id === 'savePlace') {
    const name = ($('#placeName').value.trim() || P.loc.name).slice(0, 40);
    const p = { name, lat: +P.loc.lat, lng: +P.loc.lng, elev: +P.loc.elev || 0, tz: P.loc.tz, il: P.israel, cand: P.sel.candles[0] };
    const i = P.places.findIndex(x => x.name.toLowerCase() === name.toLowerCase());
    if (i >= 0) P.places[i] = p; else P.places.push(p);
    if (!P.useGeo) P.loc = Object.assign({}, P.loc, { name });
    locMsg = (i >= 0 ? 'Updated ' : 'Saved ') + name + '.'; lastDeleted = null; save(); rerender();
  }
  else if (b.id === 'saveLoc') {
    const lat = parseFloat($('#fLat').value), lng = parseFloat($('#fLng').value);
    if (!(Math.abs(lat) <= 90 && Math.abs(lng) <= 180)) { locMsg = 'Please enter a valid latitude and longitude.'; rerender(); return; }
    if (setLoc({ name: $('#fName').value.trim() || 'My location', lat, lng, elev: parseFloat($('#fElev').value) || 0, tz: $('#fTz').value.trim() || P.loc.tz })) locMsg = 'Location set. Save it as a place below to switch back quickly.';
    rerender();
  }
  else if (ds.day != null) { const t = todayRd(); viewRd = ds.day === '0' ? null : (viewRd == null ? t : viewRd) + +ds.day; if (viewRd === t) viewRd = null; renderToday(); }
  else if (ds.mon != null) { if (ds.mon === '0') { cal = null; selRd = null; } else { let m = cal.m + +ds.mon, y = cal.y; if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } cal = { y, m }; selRd = rdFromG(y, m, 1); } renderCal(); }
  else if (ds.rd) { selRd = +ds.rd; if (ds.jump) { const g = gFromRd(selRd); cal = { y: g.y, m: g.m }; } renderCal(); $('#detail').scrollIntoView({ block: ds.jump ? 'start' : 'nearest' }); }
  else if (ds.scheme) { P.scheme = ds.scheme; save(); applyAppearance(); document.querySelectorAll('.sw').forEach(x => x.setAttribute('aria-pressed', x.dataset.scheme === P.scheme)); }
  else if (ds.mode) { P.mode = ds.mode; save(); applyAppearance(); document.querySelectorAll('button[data-mode]').forEach(x => x.setAttribute('aria-pressed', x.dataset.mode === P.mode)); }
  else if (ds.il != null) { P.israel = ds.il === '1'; save(); rerender(); }
  else if (ds.h24 != null) { P.h24 = ds.h24 === '1'; _f = {}; save(); rerender(); }
  else if (ds.cando != null) { P.cando = ds.cando === '1'; save(); rerender(); }
  else if (ds.sheetlang) { // switch languages in place, keeping the reader's position
    P.sheetLang = ds.sheetlang; save();
    for (const sh of document.querySelectorAll('.ssheet')) sh.dataset.lang = P.sheetLang;
    for (const x of document.querySelectorAll('[data-sheetlang]')) x.setAttribute('aria-pressed', x.dataset.sheetlang === P.sheetLang);
  }
  else if (ds.preset) {
    const pr = PRESETS[ds.preset];
    P.sel = Object.assign({ candles: P.sel.candles, chanukah: P.sel.chanukah, chanukahFri: P.sel.chanukahFri, chanukahSat: P.sel.chanukahSat }, clone(pr.sel)); if (pr.sel.motzash) P.motzUse = '';
    normalise(); save(); rerender(); $('#presetMsg').textContent = pr.name + ' applied.';
  }
  else if (b.id === 'reset') { const keep = P.places, look = [P.scheme, P.mode]; P = defaults(); P.places = keep; [P.scheme, P.mode] = look; _f = {}; locMsg = ''; save(); rerender(); $('#presetMsg').textContent = 'Defaults restored. Your saved places and appearance were kept.'; }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'useGeo') { P.useGeo = t.checked; lastDeleted = null; if (P.useGeo) { save(); rerender(); locate(); } else { locMsg = 'Current location turned off. Choose a place or city.'; save(); rerender(); } }
  else if (t.id === 'city' && t.value !== '') { const c = CITIES[+t.value]; if (setLoc({ name: c.name, lat: c.lat, lng: c.lng, elev: c.elev, tz: c.tz }, c.il, 'c' + c.candles)) locMsg = c.name + ' selected. Candle lighting set to the local custom (' + c.candles + ' min).'; lastDeleted = null; rerender(); }
  else if (t.dataset.use) { useSet(t.dataset.use, t.value); save(); rerender(); }
  else if (t.dataset.usesys) {   // the ways of counting the day for an hour of ערב פסח: at least one
    const k = t.dataset.usesys, on = [...document.querySelectorAll(`input[data-usesys="${k}"]:checked`)].map(i => i.value);
    if (!on.length) { t.checked = true; return; }
    useSet(k, SYS_ORDER.filter(x => on.includes(x))); save(); rerender();
  }
  else if (t.dataset.cat) {
    const k = CAT[t.dataset.cat], on = [...document.querySelectorAll(`input[data-cat="${k.id}"]:checked`)].map(i => i.value);
    if (k.id === 'motzash' && !on.length) { t.checked = true; return; } // the end of שבת always needs a time
    P.sel[k.id] = k.single ? [t.value] : on; save();
  }
  else if (t.dataset.cal) { P.cal[t.dataset.cal] = t.checked; save(); renderCal(); }
  else if (t.id === 'showAll') { showAll = t.checked; renderDetail(); }
});
document.addEventListener('input', e => {
  if (e.target.id !== 'dq') return;
  const q = e.target.value.trim().toLowerCase(); let n = 0;
  document.querySelectorAll('#dlist .de').forEach(d => { const hit = !q || d.dataset.s.includes(q); d.hidden = !hit; if (hit) n++; });
  $('#dnone').hidden = n > 0;
});
