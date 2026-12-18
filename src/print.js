
/* ---------- the Shabbat sheet (#shabbat) ----------
   Everything, every week; nothing is ever left out:
   1. שביעי of the week's parsha (as in the checklist: to the end of the parsha; both parshiot in a double week): each
      pasuk in English (left) and Hebrew (right), and under it each of רש״י's comments, English beside Hebrew.
   2. The week's parsha sheet from the Tanach Reader: your divrei Torah on the parsha, then on its haftarah (as the
      Tanach Reader's automatic sheet for the parsha has them), in two columns.
   3. Every flashcard seen in the Verb Atlas this week (Sunday to Shabbat), the hardest first: English left, Hebrew
      right, in two or three columns that run down each page.
   4. Shabbat's Nach Yomi, English beside Hebrew, a few pesukim to a row.
   5. At the foot, Shabbat's times — candle lighting, sunset (Shabbat begins) and מוצאי שבת — for the place named
      there: your location, or one of your places or a city chosen above the sheet (kept on this device).
   Each part (and רש״י) can be switched off; the choice is kept in your settings (P.sheetParts).
   The texts come from the Tanach Reader's data files (same site on github.io). The sheet is laid out here page by page,
   just as it prints: every row is measured, and the rows are packed onto pages (a row of pesukim that doesn't fit at
   the foot of a page is split pasuk by pasuk). Each section's split between English and Hebrew follows how long its
   English and Hebrew are, so neither side leaves much blank paper. The type is the largest size (11pt down to 9pt)
   that still gives the fewest pages; a larger size can be chosen. */
const TDATA = TANACH + 'data/';
const _tdata = {};
const tdata = path => _tdata[path] || (_tdata[path] = fetch(TDATA + path).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).catch(e => { delete _tdata[path]; throw e; }));
// keep only bold and italics; drop the translators' footnotes
function cleanHtml(h) {
  const d = document.createElement('div'); d.innerHTML = String(h || '');
  d.querySelectorAll('.footnote, .footnote-marker, sup').forEach(x => x.remove());
  d.querySelectorAll('br').forEach(x => x.replaceWith(' '));
  const walk = n => [...n.childNodes].map(c => c.nodeType === 3 ? esc(c.textContent) : c.nodeType === 1 ? (/^(B|STRONG)$/.test(c.tagName) ? '<b>' + walk(c) + '</b>' : c.tagName === 'I' ? '<i>' + walk(c) + '</i>' : walk(c)) : '').join('');
  return walk(d).replace(/\s+/g, ' ').trim();
}
// on the sheet a card is its English, the dialect it's from in small italics, and its Hebrew; the tense and person of
// the Verb Atlas's "(Biblical Hebrew; Perfect; third person masculine singular)" are left off, as the English says them
const cardEn = c => esc(cardStem(c.en)) + (c.dia ? ` <i class="pdia">${esc(c.dia)}</i>` : '');
const PAPER = { a4: [210, 297], letter: [215.9, 279.4] }, PM = 8, FOOT = 4.6;   // mm: paper, margins, footer
const MM = 96 / 25.4;
const SIZES = [11, 10.5, 10, 9.5, 9];   // pt, for the pesukim; רש״י is set at 86% of it and the flashcards at 88%
let SHEET = null;   // { rd, parts, nach, nv, cards } once loaded

async function loadShabbat(rd) {
  const al = aliyahFor(rd), nach = nachFor(rd), books = new Set();
  for (const p of al ? al.parts : []) books.add(p.book);
  const need = []; for (const b of books) need.push(`text/${b}.json`, `rashi/${b}.json`, `rashi-en/${b}.json`);
  for (const b of new Set(nach.chs.map(x => x.b))) need.push(`text/${b}.json`);
  const got = {}; await Promise.all(need.map(async p => { got[p] = await tdata(p); }));
  const parts = (al ? al.parts : []).map(p => {
    const t = got[`text/${p.book}.json`], rh = got[`rashi/${p.book}.json`], re = got[`rashi-en/${p.book}.json`], vs = [];
    for (let c = p.c; c <= p.ec; c++) for (let v = c === p.c ? p.v : 1; v <= (c === p.ec ? p.ev : LD.books[p.book][2][c - 1]); v++)
      vs.push({ c, v, he: cleanHtml(t.he[c - 1][v - 1]), en: cleanHtml(t.en[c - 1][v - 1]), rhe: ((rh[c - 1] || [])[v - 1] || []).map(cleanHtml), ren: ((re[c - 1] || [])[v - 1] || []).map(cleanHtml) });
    return Object.assign({}, p, { vs });
  });
  const nv = nach.chs.map(x => { const t = got[`text/${x.b}.json`]; return { b: x.b, c: x.c, vs: t.he[x.c - 1].map((h, i) => ({ v: i + 1, he: cleanHtml(h), en: cleanHtml(t.en[x.c - 1][i]) })) }; });
  return { rd, al, parts, nach, nv, cards: weekCards(isoOf(rd)), divrei: weekDivrei(await loadDivrei(), (al ? al.parts : []).map(p => p.id)) };
}
/* ----- the week's parsha sheet from the Tanach Reader: your divrei Torah on the parsha and on its haftarah -----
   The Tanach Reader keeps them in this browser (the same web address) and in your account
   (users/<uid>/tanach/divrei, { json: "{ data, tomb, t }" }); both are read, the newest copy of each wins, and one
   deleted on another device stays deleted. A dvar Torah belongs to a parsha by its tag (on.ps: "mikeitz", or
   "mikeitz:h" for its haftarah); one without tags belongs where its pasuk is (on.s, on.c, on.v). */
async function loadDivrei() {
  const by = new Map(), ts = d => d.u || d.t || 0;
  const add = d => { if (d && d.id && (!by.has(d.id) || ts(d) > ts(by.get(d.id)))) by.set(d.id, d); };
  let tomb = {};
  try { (JSON.parse(localStorage.getItem('tanach:divrei') || '[]') || []).forEach(add); } catch (e) {}
  if (ACCT.main) try {
    const j = await fsReq(`${fsUser()}/tanach/divrei`);
    if (j && j.fields && j.fields.json) { const r = JSON.parse(j.fields.json.stringValue); (r.data || []).forEach(add); tomb = r.tomb || {}; }
  } catch (e) {}
  return [...by.values()].filter(d => !(tomb[d.id] && tomb[d.id] >= ts(d)));
}
const dvRabbis = d => d.rabbis || (d.rabbi ? [d.rabbi] : []);
const dvTags = d => { const on = d.on || {}; return on.ps || (on.p ? [on.p] : []); };
function dvBelongs(d, id, haft) {
  const tags = dvTags(d), on = d.on || {};
  if (tags.length) return tags.includes(haft ? id + ':h' : id);
  const p = LD.parshiot[id]; if (haft || !p || on.s !== p[2] || !on.c) return false;
  const at = on.c * 1000 + (on.v || 1); return at >= p[3] * 1000 + p[4] && at <= p[5] * 1000 + p[6];
}
function dvTitleOf(d) {
  if (d.title && String(d.title).trim()) return String(d.title).trim();
  if (dvRabbis(d).length) return dvRabbis(d).join(' · ');
  const p = dvTags(d).map(t => LD.parshiot[String(t).split(':')[0]]).find(Boolean);
  return p ? 'Parashat ' + p[1] : 'Dvar Torah';
}
// the week's divrei Torah: for each parsha of the week, those on it, then those on its haftarah; by pasuk, then title
function weekDivrei(all, ids) {
  const out = [], seen = new Set(), key = d => [(d.on || {}).c || 0, (d.on || {}).v || 0];
  const sorted = all.slice().sort((a, b) => { const x = key(a), y = key(b); return x[0] - y[0] || x[1] - y[1] || dvTitleOf(a).localeCompare(dvTitleOf(b)); });
  for (const id of ids) for (const haft of [false, true]) {
    const l = sorted.filter(d => !seen.has(d.id) && dvBelongs(d, id, haft)); if (!l.length) continue;
    l.forEach(d => seen.add(d.id)); const p = LD.parshiot[id];
    out.push({ id, haft, en: (haft ? 'Haftarah of ' : 'Parashat ') + (p ? p[1] : id), he: (haft ? 'הפטרת ' : 'פרשת ') + (p ? p[0] : ''), list: l });
  }
  return out;
}
/* a dvar Torah's text, cut into paragraphs (each a row of its own), keeping only bold, italics, underline, sup/sub
   and line breaks */
function dvParas(d) {
  const html = d.html || String(d.text || '').split(/\n{2,}/).map(p => '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>').join('');
  const box = document.createElement('div'); box.innerHTML = html;
  const inline = n => [...n.childNodes].map(c => c.nodeType === 3 ? esc(c.textContent) : c.nodeType !== 1 ? ''
    : c.tagName === 'BR' ? '<br>' : /^(B|STRONG)$/.test(c.tagName) ? '<b>' + inline(c) + '</b>' : /^(I|EM)$/.test(c.tagName) ? '<i>' + inline(c) + '</i>'
    : /^(U|INS)$/.test(c.tagName) ? '<u>' + inline(c) + '</u>' : c.tagName === 'SUP' ? '<sup>' + inline(c) + '</sup>' : c.tagName === 'SUB' ? '<sub>' + inline(c) + '</sub>'
    : /^(SCRIPT|STYLE|TEMPLATE)$/.test(c.tagName) ? '' : inline(c)).join('');
  const out = [], para = (h, cls) => { h = h.replace(/^(\s|<br>)+|(\s|<br>)+$/g, ''); if (h) out.push({ h, cls: cls || '' }); };
  let run = '';
  const walk = parent => {
    for (const c of parent.childNodes) {
      if (c.nodeType === 1 && /^(P|DIV|H[1-6]|BLOCKQUOTE|UL|OL|LI|SECTION|ARTICLE)$/.test(c.tagName)) {
        para(run); run = '';
        if (c.tagName === 'UL' || c.tagName === 'OL') [...c.children].filter(li => li.tagName === 'LI').forEach((li, i) => para((c.tagName === 'OL' ? (i + 1) + '. ' : '• ') + inline(li), 'pdt-li'));
        else if (/^H[1-6]$/.test(c.tagName)) para('<b>' + inline(c) + '</b>');
        else if ([...c.children].some(x => /^(P|DIV|UL|OL|BLOCKQUOTE|H[1-6])$/.test(x.tagName))) walk(c);
        else para(inline(c), c.tagName === 'BLOCKQUOTE' ? 'pdt-q' : '');
      } else run += c.nodeType === 3 ? esc(c.textContent) : c.nodeType === 1 ? (c.tagName === 'BR' ? '<br>' : inline({ childNodes: [c] })) : '';
    }
  };
  walk(box); para(run);
  return out;
}
const sup = n => `<sup>${n}</sup>`;
const shabbatTitle = S => S.al && S.al.parts.length ? 'שבת פרשת ' + S.al.parts.map(p => p.he).join('־') : 'שבת';
/* The look is the Tanach Reader's sheets in their eco print: black only, no shading, boxes or bubbles — the title over a
   double rule, headings centred between lines, each passage under a reference line (an underlined label and a colon,
   the place in Hebrew, the English reference) with a rule beneath, pesukim set apart by dotted lines with their
   numbers in bold, רש״י in Rashi script under its underlined label, a dvar Torah under a rule with its byline over a dotted line. */
const sheetHead = S => `<div class="phead"><bdi class="pt" dir="rtl" lang="he">${esc(shabbatTitle(S))}</bdi><div class="pd">${gDate(S.rd, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · <bdi dir="rtl" lang="he">${esc(hebFull(S.rd))}</bdi></div><div class="prule"></div></div>`;
// no bubbles: a pasuk's number is plain bold; a label is underlined and followed by a colon
const ring = n => `<b class="pnum">${n}</b>`;
const badge = t => `<span class="pbadge"><span class="pbu">${t}</span>:</span>`;
const cardHtml = c => `<div class="pcard"><div class="pen">${cardEn(c)}</div><div class="phe" dir="rtl" lang="he">${esc(c.he)}</div></div>`;
// the sheet as rows, top to bottom; fr = the English share of the width in each section (pesukim, רש״י, Nach)
function sheetRows(S, fr) {
  const on = P.sheetParts, rows = [];
  const two = (cls, f, en, he) => `<div class="prow ${cls}" style="grid-template-columns:${f.toFixed(2)}fr ${(1 - f).toFixed(2)}fr"><div class="pen">${en}</div><div class="phe" dir="rtl" lang="he">${he}</div></div>`;
  const head = (en, he) => `<div class="ph2"><span class="ph2t"><bdi dir="rtl" lang="he">${he}</bdi> <span class="ph2e">${en}</span></span></div>`;
  // a passage's reference line: the English on the left; on the right the place in Hebrew and its badge
  const chap = (b, c, what = 'פסוקים') => ({ h: `<div class="pch"><span class="prefen">${esc(bookEn(b))} ${c}</span><bdi dir="rtl" lang="he">${badge(what)}${esc(bookHe(b))} ${gematria(c)}</bdi></div>`, keep: 1 });
  if (on.shevii) for (const p of S.parts) {
    rows.push({ h: head(`${esc(ALIYOT_EN[6])} · ${esc(p.en)} · ${esc(rangeEn(p))}`, `שביעי · פרשת ${esc(p.he)}`), keep: 1 });
    p.vs.forEach((x, i) => {
      if (x.v === 1 || i === 0) rows.push(chap(p.book, x.c));
      rows.push({ sec: 'v', h: two('pv', fr.v, sup(x.v) + ' ' + x.en, ring(gematria(x.v)) + x.he) });
      if (on.rashi) x.rhe.forEach((h, j) => rows.push({ sec: 'r', h: two('pr' + (j ? '' : ' pr1'), fr.r, x.ren[j] || '', (j ? '' : badge('רש״י')) + h) }));
    });
  }
  // the parsha sheet: two columns of divrei Torah; a title and its byline stay with what follows them
  if (on.divrei && S.divrei.length) {
    const items = [], keeps = [];
    const put = (h, keep) => { items.push(h); keeps.push(keep ? 1 : 0); };
    for (const g of S.divrei) {
      if (S.divrei.length > 1 || g.haft) put(`<div class="pdt-g"><span>${esc(g.en)}</span><bdi dir="rtl" lang="he">${esc(g.he)}</bdi></div>`, 1);
      for (const d of g.list) {
        const t = dvTitleOf(d), rb = dvRabbis(d).join(' · '), on2 = d.on || {};
        const where = on2.c ? `${esc(bookEn(on2.s || (LD.parshiot[g.id] || [])[2] || 'genesis'))} ${on2.c}${on2.v ? ':' + on2.v : ''}` : '';
        put(`<div class="pdt-t${firstStrong(t) === 'rtl' ? ' phe' : ''}" dir="auto">${esc(t)}</div>`, 1);
        if ((rb && rb !== t) || where) put(`<div class="pdt-m" dir="auto">${[rb !== t ? esc(rb) : '', where].filter(Boolean).join(' · ')}</div>`, 1);
        for (const x of dvParas(d)) put(`<div class="pdt-p ${x.cls}${firstStrong(x.h.replace(/<[^>]+>/g, '')) === 'rtl' ? ' phe' : ''}" dir="auto">${x.h}</div>`, 0);
      }
    }
    const n = S.divrei.reduce((k, g) => k + g.list.length, 0);
    rows.push({ flow: 1, ks: [2], items, keeps, h: head(`Divrei Torah · ${S.al.parts.map(p => esc(p.en)).join('–')} · ${n}`, `דברי תורה · פרשת ${S.al.parts.map(p => esc(p.he)).join('־')}`) });
  }
  if (on.cards && S.cards.length) rows.push({ flow: 1, ks: [2, 3], items: S.cards.map(cardHtml), keeps: [], h: head(`This week’s flashcards · ${S.cards.length}, hardest first`, 'חזרה על הכרטיסיות') });
  if (on.nach && S.nv.length) {
    rows.push({ h: head(`Nach Yomi · ${esc(nachLabel(S.nach.chs, false))}`, `נ״ך יומי · ${esc(nachLabel(S.nach.chs, true))}`), keep: 1 });
    const nrow = vs => two('pnr', fr.n, vs.map(x => sup(x.v) + ' ' + x.en).join(' '), vs.map(x => ring(gematria(x.v)) + x.he).join(' '));
    for (const ch of S.nv) {
      rows.push(chap(ch.b, ch.c, 'נ״ך יומי'));
      let g = [], n = 0;
      const flush = () => { if (!g.length) return; rows.push({ sec: 'n', h: nrow(g), parts: g.length > 1 ? g.map(x => ({ h: nrow([x]) })) : null }); g = []; n = 0; };
      for (const x of ch.vs) { g.push(x); n += x.en.length; if (g.length >= 5 || n >= 420) flush(); }
      flush();
    }
  }
  if (on.times && S.times) rows.push({ h: timesHtml(S.times) });
  return rows;
}

/* ----- Shabbat's times at the foot of the sheet, for your location or another place ----- */
// the place: null = your location; else { key, loc: { name, lat, lng, elev, tz }, il, cand } (kept on this device)
const sheetPlace = () => { const p = lsGet('zmanim.sheetPlace', null); return p && p.loc && validTz(p.loc.tz) ? p : null; };
// work something out as if at another place (its location, Israel or not, and its candle-lighting custom)
function atPlace(pl, f) {
  if (!pl) return f();
  const keep = [P.loc, P.israel, P.sel.candles];
  try { P.loc = pl.loc; P.israel = !!pl.il; if (pl.cand && OP[pl.cand]) P.sel.candles = [pl.cand]; return f(); }
  finally { [P.loc, P.israel, P.sel.candles] = keep; }
}
function shabbatTimes(rd, pl = sheetPlace()) {
  return atPlace(pl, () => {
    const fri = rd - 1, cF = dayCtx(fri), cS = dayCtx(rd), sF = specialEvents(fri, cF), sS = specialEvents(rd, cS);
    const cand = sF.find(e => e.kind === 'cand'), ends = sS.filter(e => e.kind === 'end'), end = ends.find(e => e.main) || ends[0];
    const after = sS.find(e => e.kind === 'cand');   // יום טוב straight after שבת: its candles
    const f = e => e && { t: fmtT(e.t, e.r), op: e.op, nm: e.nm };
    return { name: P.loc.name || 'your location', fri, rd, cand: f(cand), ss: fmtT(cF.ss, 'f'), end: f(end), more: ends.filter(e => e !== end).map(f), after: f(after) };
  });
}
function timesHtml(T) {
  const D = rd => gDate(rd, { weekday: 'short', day: 'numeric', month: 'short' });
  const cell = (he, en, t, note) => `<div class="pt-c"><div class="pt-he" dir="rtl" lang="he">${esc(he)}</div><div class="pt-t">${t}</div><div class="pt-en">${en}${note ? ` · <span class="pt-op">${note}</span>` : ''}</div></div>`;
  const cells = [];
  if (T.cand) cells.push(cell('הדלקת נרות', 'Candle lighting, ' + D(T.fri), T.cand.t, txt(T.cand.op)));
  cells.push(cell('כניסת שבת · שקיעה', 'Shabbat begins at sunset, ' + D(T.fri), T.ss, ''));
  if (T.end) cells.push(cell(T.end.nm, 'Shabbat ends, ' + D(T.rd), T.end.t, txt(T.end.op) + (T.more.length ? ' (also ' + T.more.map(m => m.t + ' ' + txt(m.op)).join(', ') + ')' : '')));
  if (T.after) cells.push(cell('הדלקת נרות', 'יום טוב candles, ' + D(T.rd), T.after.t, txt(T.after.op)));
  return `<div class="ptimes"><div class="ph2"><span class="ph2t"><bdi dir="rtl" lang="he">זמני שבת</bdi> <span class="ph2e">Shabbat times for <span dir="auto">${esc(T.name)}</span></span></span></div><div class="pt-g">${cells.join('')}</div></div>`;
}
// the choice of place above the sheet
function placeSelect() {
  const pl = sheetPlace(), key = pl ? pl.key : 'here', il = CITIES.filter(x => x.il), wo = CITIES.filter(x => !x.il);
  const o = (v, label) => `<option value="${v}" ${v === key ? 'selected' : ''}>${esc(plainBidi(label))}</option>`;
  const known = key === 'here' || (key[0] === 'p' && P.places[+key.slice(1)] && P.places[+key.slice(1)].name === pl.loc.name) || (key[0] === 'c' && CITIES[+key.slice(1)] && CITIES[+key.slice(1)].name === pl.loc.name);
  return `<label class="ptg ptplace">Times for <select id="pPlace" aria-label="The place for the Shabbat times">
    ${known ? '' : `<option value="${esc(key)}" selected>${esc(plainBidi(pl.loc.name))}</option>`}${o('here', 'Here · ' + (P.loc.name || 'your location'))}
    ${P.places.length ? `<optgroup label="Your places">${P.places.map((p, i) => o('p' + i, p.name)).join('')}</optgroup>` : ''}
    <optgroup label="Israel">${il.map(c => o('c' + CITIES.indexOf(c), c.name)).join('')}</optgroup>
    <optgroup label="Rest of the world">${wo.map(c => o('c' + CITIES.indexOf(c), c.name + ', ' + c.country)).join('')}</optgroup></select></label>`;
}
function choosePlace(v) {
  if (v === 'here') { lsSet('zmanim.sheetPlace', null); return; }
  if (v[0] === 'p') { const p = P.places[+v.slice(1)]; if (p) lsSet('zmanim.sheetPlace', { key: v, loc: { name: p.name, lat: p.lat, lng: p.lng, elev: p.elev, tz: p.tz }, il: p.il != null ? !!p.il : inIsrael(p.lat, p.lng), cand: p.cand }); return; }
  if (v[0] === 'c') { const c = CITIES[+v.slice(1)]; if (c) lsSet('zmanim.sheetPlace', { key: v, loc: { name: c.name, lat: c.lat, lng: c.lng, elev: c.elev, tz: c.tz }, il: !!c.il, cand: 'c' + c.candles }); }
}
// heights in px of the page-one header, every row and smaller part, and each item of a two- or three-column part
function measureRows(sand, S, rows) {
  const all = []; for (const r of rows) { all.push(r); if (r.parts) all.push(...r.parts); }
  const flows = []; for (const r of rows) if (r.flow) for (const k of r.ks) flows.push([r, k]);
  sand.innerHTML = sheetHead(S) + all.map(r => r.h).join('')
    + flows.map(([r, k]) => `<div class="pcardsec"><div class="pcol">${r.items.join('')}</div>${'<div class="pcol"></div>'.repeat(k - 1)}</div>`).join('')
    + '<div>x</div>';   // one line of text, the measure of "a few lines" under a heading
  const kids = sand.children, ht = el => el.getBoundingClientRect().height;
  let i = 0; const head = ht(kids[i++]);
  for (const r of all) r.ht = ht(kids[i++]);
  for (const [r, k] of flows) (r.fh = r.fh || {})[k] = [...kids[i++].firstElementChild.children].map(ht);
  return { head, line: ht(kids[i++]) };
}
// pack the rows onto pages of H px. A part in columns fills k columns down each page (kc for the flashcards, which
// can be two or three), evened out at its end. A heading (an item marked to keep) never ends a page or a column: it
// goes with the headings right after it and at least three lines of what follows them (all of it, if that's shorter)
function packSheet(rows, m, kc, H) {
  const MINL = 3 * (m.line || 16);
  const pages = [{ items: [], used: m.head }];
  let pg = pages[0];
  const next = () => { pg = { items: [], used: 0 }; pages.push(pg); };
  const empty = () => !pg.items.length;
  const kOf = r => r.ks.length > 1 ? kc : r.ks[0];
  const q = rows.slice();
  // the height that must go with a heading, from row i on: the headings after it, then MINL of text
  const tail = i => {
    let s = 0, c = 0;
    for (let x = i; x < q.length && c < MINL; x++) {
      const r = q[x];
      if (r.flow) { if (c) break; const ch = r.fh[kOf(r)] || []; let t = 0; for (let y = 0; y < ch.length && t < MINL; y++) t += ch[y]; return s + r.ht + t; }
      if (r.keep) { if (c) break; s += r.ht; continue; }
      if (r.parts) for (const p of r.parts) { s += p.ht; c += p.ht; if (c >= MINL) break; }
      else { s += r.ht; c += r.ht; }
    }
    return s;
  };
  for (let i = 0; i < q.length; i++) {
    const r = q[i];
    if (r.flow) {
      const k = kOf(r), ch = r.fh[k], keeps = r.keeps, n = ch.length;
      // what must go with item j: it, the items kept with it, and at least MINL of what follows them
      const chain = j => { let s = 0, x = j; while (x < n && keeps[x]) s += ch[x++]; let c = 0; while (x < n && c < MINL && !(c && keeps[x])) c += ch[x++]; return s + c; };
      let j = 0, first = true;
      while (j < n) {
        const hh = first ? r.ht : 0, avail = H - pg.used - hh;
        const fill = T => { const cols = []; let jj = j; for (let c = 0; c < k && jj < n; c++) { const col = []; let s = 0;
            while (jj < n) {
              const forced = !col.length && empty() && !c;
              if (!(s + ch[jj] <= T + .5 || forced)) break;
              if (keeps[jj] && col.length && s + chain(jj) > T + .5) break;   // a title doesn't end a column
              col.push(jj); s += ch[jj]; jj++;
            }
            cols.push({ col, s }); }
          return { cols, end: jj }; };
        let f = fill(avail);
        if (f.end === j || !f.cols[0] || !f.cols[0].col.length) { if (empty()) break; next(); continue; }
        // the part's heading needs a few lines under it on this page (unless the whole part fits)
        if (first && !empty() && f.end < n && f.cols[0].s < MINL - .5) { next(); continue; }
        if (f.end === n) {   // the last columns: as even as they can be
          let lo = Math.max(...ch.slice(j)) - 1, hi = avail;
          while (hi - lo > .5) { const mid = (lo + hi) / 2; if (fill(mid).end === n) hi = mid; else lo = mid; }
          f = fill(hi);
        }
        const h = Math.max(...f.cols.map(c => c.s));
        pg.items.push({ row: r, k, cols: f.cols.map(c => c.col), head: first, ht: hh + h }); pg.used += hh + h;
        j = f.end; first = false;
        if (j < n) next();
      }
      continue;
    }
    const need = r.ht + (r.keep ? tail(i + 1) : 0);
    if (pg.used + need <= H + .5) { pg.items.push(r); pg.used += r.ht; continue; }
    if (r.parts && !empty() && pg.used + r.parts[0].ht <= H + .5) { q.splice(i, 1, ...r.parts); i--; continue; }   // split the pesukim of this row
    if (!empty()) next();
    pg.items.push(r); pg.used += r.ht;
  }
  return pages;
}
// lay the sheet out at each type size and keep the largest size that gives the fewest pages (or the size chosen)
function layoutSheet(S, paper, want) {
  const [pw, ph] = PAPER[paper], W = pw - 2 * PM, H = (ph - 2 * PM - .6 - FOOT) * MM;
  let sand = $('#psand'); if (!sand) { sand = document.createElement('div'); sand.id = 'psand'; document.body.appendChild(sand); }
  sand.className = 'pfont pbody'; sand.style.width = W + 'mm';
  // the English share of the width that makes each section shortest, found at 10pt
  sand.style.setProperty('--pb', '10pt');
  const FR = [.44, .5, .56, .62, .68], best = {};
  for (const f of FR) {
    const rows = sheetRows(S, { v: f, r: f, n: f });
    sand.innerHTML = rows.map(r => r.h).join('');
    const tot = { v: 0, r: 0, n: 0 }; [...sand.children].forEach((el, i) => { const sec = rows[i].sec; if (sec) tot[sec] += el.getBoundingClientRect().height; });
    for (const sec in tot) if (!best[sec] || tot[sec] < best[sec][1] - .5) best[sec] = [f, tot[sec]];
  }
  const fr = { v: (best.v || [.56])[0], r: (best.r || [.62])[0], n: (best.n || [.56])[0] };
  const tries = [];
  for (const size of want === 'auto' ? SIZES : [+want]) {
    sand.style.setProperty('--pb', size + 'pt');
    const rows = sheetRows(S, fr), m = measureRows(sand, S, rows), ks = rows.some(r => r.flow && r.ks.length > 1) ? [2, 3] : [2];
    let pick = null;
    for (const k of ks) { const pages = packSheet(rows, m, k, H), last = pages[pages.length - 1].used; if (!pick || pages.length < pick.pages.length || (pages.length === pick.pages.length && last < pick.last - 1)) pick = { size, k, pages, last }; }
    tries.push(pick);
  }
  sand.innerHTML = '';
  const fewest = Math.min(...tries.map(t => t.pages.length));
  return Object.assign(tries.find(t => t.pages.length === fewest), { W, H: ph - 2 * PM - .6, fr });
}
function sheetPagesHtml(S, L) {
  const n = L.pages.length, title = esc(shabbatTitle(S));
  return L.pages.map((p, i) => `<div class="ppage pfont" style="--pb:${L.size}pt;width:${L.W}mm;height:${L.H}mm">${i ? '' : sheetHead(S)}<div class="pbody">${p.items.map(it => it.cols
      ? (it.head ? it.row.h : '') + `<div class="pcardsec">${it.cols.map(col => `<div class="pcol">${col.map(j => it.row.items[j]).join('')}</div>`).join('')}${'<div class="pcol"></div>'.repeat(it.k - it.cols.length)}</div>`
      : it.h).join('')}</div><div class="pfoot"><span>${i + 1} / ${n}</span><bdi dir="rtl" lang="he">${title}</bdi></div></div>`).join('');
}
function zoomSheet() { const box = $('#ppages'), pg = box && box.querySelector('.ppage'); if (!pg) return; const z = Math.min(1, (box.clientWidth - 28) / (pg.offsetWidth || 1)); box.style.setProperty('--pz', z.toFixed(3)); }
addEventListener('resize', () => { if ($('#ppages')) zoomSheet(); });
const SHEET_PARTS = [['shevii', 'שביעי'], ['rashi', 'רש״י'], ['divrei', 'Divrei Torah'], ['cards', 'Flashcards'], ['nach', 'נ״ך יומי'], ['times', 'Shabbat times']];
const SHEET_FONTS = ['400 10pt "EB Garamond"', '600 10pt "EB Garamond"', 'italic 400 10pt "EB Garamond"', '400 10pt "Noto Serif Hebrew"', '700 10pt "Noto Serif Hebrew"', '400 10pt "Noto Rashi Hebrew"', '700 10pt "Frank Ruhl Libre"'];
function shabbatRd() { const t = todayRd(); return t + (6 - dow(t)); }
async function renderShabbat() {
  const rd = shabbatRd(), paper = lsGet('zmanim.paper', /^America\//.test(P.loc.tz) ? 'letter' : 'a4'), want = lsGet('zmanim.ptype', 'auto');
  $('#v-shabbat').innerHTML = `<div class="pbar"><a class="btn" href="#daily">← ${txt('לימוד יומי')}</a><button class="btn pri" id="pPrint" disabled>Print</button>
      <label class="small">Paper <select id="pPaper"><option value="a4" ${paper === 'a4' ? 'selected' : ''}>A4</option><option value="letter" ${paper === 'letter' ? 'selected' : ''}>Letter</option></select></label>
      <label class="small">Type <select id="pType"><option value="auto">Fewest pages</option>${SIZES.slice().reverse().map(z => `<option value="${z}" ${String(want) === String(z) ? 'selected' : ''}>${z}pt</option>`).join('')}</select></label>
      <span class="small" id="pInfo">Getting the texts…</span></div>
    <div class="ptog" role="group" aria-label="What goes on the sheet">${SHEET_PARTS.map(([k, l]) => `<label class="ptg"><input type="checkbox" data-part="${k}"${P.sheetParts[k] ? ' checked' : ''}${k === 'rashi' && !P.sheetParts.shevii ? ' disabled' : ''}> ${txt(l)}<span class="pn-n" data-n="${k}"></span></label>`).join('')}${P.sheetParts.times ? placeSelect() : ''}</div>
    <p class="small mute" id="pCut"></p>
    <div class="ppages" id="ppages"></div>`;
  if (want === 'auto') $('#pType').value = 'auto';
  if (!WEBSITE) { $('#pInfo').textContent = 'The texts come from the Tanach Reader, which this preview can’t reach.'; $('#pCut').innerHTML = `Open the sheet on the website: <a href="${SITE}zmanim/#shabbat" target="_blank" rel="noopener">rafidavidneville-code.github.io/zmanim/#shabbat</a>`; return; }
  try {
    if (!SHEET || SHEET.rd !== rd) SHEET = await loadShabbat(rd);
    SHEET.cards = weekCards(isoOf(rd));
    SHEET.times = shabbatTimes(rd);
  } catch (e) { $('#pInfo').textContent = 'Couldn’t get the texts from the Tanach Reader. Check your connection and try again.'; return; }
  if (!$('#ppages')) return;
  $('#pInfo').textContent = 'Laying out the pages…';
  try { await Promise.all(SHEET_FONTS.map(f => document.fonts.load(f, 'Aa אב'))); } catch (e) {}
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  if (!$('#ppages')) return;
  const L = layoutSheet(SHEET, paper, want);
  $('#ppages').innerHTML = sheetPagesHtml(SHEET, L); zoomSheet();
  const n = L.pages.length;
  $('#pInfo').textContent = `${n} page${n === 1 ? '' : 's'} · ${paper === 'a4' ? 'A4' : 'Letter'} · type ${L.size}pt`;
  const notes = [], on = P.sheetParts, nd = SHEET.divrei.reduce((k, g) => k + g.list.length, 0), set = (k, t) => { const e = $(`[data-n="${k}"]`); if (e) e.textContent = t; };
  set('divrei', ` (${nd})`); set('cards', VA ? ` (${SHEET.cards.length})` : '');
  if (on.divrei && !nd) notes.push(SHEET.al ? txt(`No divrei Torah on פרשת ${SHEET.al.parts.map(p => p.he).join('־')} in the Tanach Reader yet${ACCT.main ? '' : ' (sign in to bring in the ones on your other devices)'}.`) : 'No parsha this Shabbat.');
  if (on.cards) notes.push(!VA ? (!WEBSITE ? 'Open the website and sign in to add this week’s flashcards.' : !ACCT.main ? 'Sign in to add this week’s flashcards.' : 'Open the Verb Atlas while signed in to add this week’s flashcards.') : !SHEET.cards.length ? 'No flashcards were studied this week.' : '');
  if (on.nach && !SHEET.nv.length) notes.push('All of Nach is done this year: there’s no Nach Yomi until Simchat Torah.');
  if (!Object.keys(on).some(k => on[k] && k !== 'rashi')) notes.push('Everything is switched off: tick at least one part.');
  $('#pCut').innerHTML = notes.filter(Boolean).join(' ');
  $('#pPrint').disabled = false;
  let ps = $('#pgsize'); if (!ps) { ps = document.createElement('style'); ps.id = 'pgsize'; document.head.appendChild(ps); }
  ps.textContent = `@page{size:${paper === 'a4' ? 'A4' : 'letter'};margin:${PM}mm}`;
}
document.addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.id === 'pPrint') window.print(); });
document.addEventListener('change', e => {
  if (e.target.id === 'pPaper') { lsSet('zmanim.paper', e.target.value); renderShabbat(); }
  if (e.target.id === 'pType') { lsSet('zmanim.ptype', e.target.value); renderShabbat(); }
  if (e.target.id === 'pPlace') { choosePlace(e.target.value); renderShabbat(); }
  if (e.target.dataset && e.target.dataset.part) { P.sheetParts = Object.assign({}, P.sheetParts, { [e.target.dataset.part]: e.target.checked }); save(); renderShabbat(); }
});
