
/* ---------- the Shabbat sheet (#shabbat) ----------
   Everything, every week; nothing is ever left out:
   1. שביעי of the week's parsha (as in the checklist: to the end of the parsha; both parshiot in a double week): each
      pasuk in English (left) and Hebrew (right), and under it each of רש״י's comments, English beside Hebrew.
   2. Every flashcard seen in the Verb Atlas this week (Sunday to Shabbat), the hardest first: English left, Hebrew
      right, in two or three columns that run down each page.
   3. Shabbat's Nach Yomi, English beside Hebrew, a few pesukim to a row.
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
// the Verb Atlas's verb cards end in "(Biblical Hebrew; Perfect; third person masculine singular)": shortened for print
const LANG_AB = { 'Biblical Hebrew': 'BH', 'Talmudic Aramaic': 'Aram.', 'Mishnaic Hebrew': 'MH', 'Modern Hebrew': 'Mod.' };
const PERSON_AB = p => { const m = p.match(/^(first|second|third) person (masculine|feminine|common)? ?(singular|plural)$/); return m ? ({ first: 1, second: 2, third: 3 })[m[1]] + (m[2] ? m[2][0] : 'c') + m[3][0] : p; };
function cardEn(en) {
  const m = String(en).match(/^(.*) \(([^;()]+); ([^;()]+); ([^;()]+)\)$/);
  if (!m || !LANG_AB[m[2]]) return esc(en);
  return `${esc(m[1])} <span class="pmeta">${esc(LANG_AB[m[2]])} · ${esc(m[3].toLowerCase())} · ${esc(PERSON_AB(m[4]))}</span>`;
}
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
  return { rd, al, parts, nach, nv, cards: weekCards(isoOf(rd)) };
}
const sup = n => `<sup>${n}</sup>`;
const shabbatTitle = S => S.al && S.al.parts.length ? 'שבת פרשת ' + S.al.parts.map(p => p.he).join('־') : 'שבת';
const sheetHead = S => `<div class="phead"><div class="pd">${gDate(S.rd, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}<br><bdi dir="rtl" lang="he">${esc(hebFull(S.rd))}</bdi></div><bdi class="pt" dir="rtl" lang="he">${esc(shabbatTitle(S))}</bdi></div>`;
const cardHtml = c => `<div class="pcard"><div class="pen">${cardEn(c.en)}</div><div class="phe" dir="rtl" lang="he">${esc(c.he)}</div></div>`;
// the sheet as rows, top to bottom; fr = the English share of the width in each section (pesukim, רש״י, Nach)
function sheetRows(S, fr) {
  const rows = [];
  const two = (cls, f, en, he) => `<div class="prow ${cls}" style="grid-template-columns:${f.toFixed(2)}fr ${(1 - f).toFixed(2)}fr"><div class="pen">${en}</div><div class="phe" dir="rtl" lang="he">${he}</div></div>`;
  const head = (en, he) => `<div class="ph2"><span>${en}</span><bdi dir="rtl" lang="he">${he}</bdi></div>`;
  const chap = (b, c) => ({ h: `<div class="pch">${esc(bookEn(b))} ${c} · <bdi dir="rtl" lang="he">${esc(bookHe(b))} ${gematria(c)}</bdi></div>`, keep: 1 });
  for (const p of S.parts) {
    rows.push({ h: head(`${esc(ALIYOT_EN[6])} · ${esc(p.en)} · ${esc(rangeEn(p))}`, `שביעי · פרשת ${esc(p.he)}`), keep: 1 });
    p.vs.forEach((x, i) => {
      if (x.v === 1 || i === 0) rows.push(chap(p.book, x.c));
      rows.push({ sec: 'v', h: two('pv', fr.v, sup(x.v) + ' ' + x.en, sup(gematria(x.v)) + ' ' + x.he) });
      x.rhe.forEach((h, j) => rows.push({ sec: 'r', h: two('pr' + (j ? '' : ' pr1'), fr.r, x.ren[j] || '', h) }));
    });
  }
  if (S.cards.length) rows.push({ cards: 1, h: head(`This week’s flashcards · ${S.cards.length}, hardest first`, 'חזרה על הכרטיסיות') });
  rows.push({ h: head(`Nach Yomi · ${esc(nachLabel(S.nach.chs, false))}`, `נ״ך יומי · ${esc(nachLabel(S.nach.chs, true))}`), keep: 1 });
  const nrow = vs => two('pnr', fr.n, vs.map(x => sup(x.v) + ' ' + x.en).join(' '), vs.map(x => sup(gematria(x.v)) + ' ' + x.he).join(' '));
  for (const ch of S.nv) {
    rows.push(chap(ch.b, ch.c));
    let g = [], n = 0;
    const flush = () => { if (!g.length) return; rows.push({ sec: 'n', h: nrow(g), parts: g.length > 1 ? g.map(x => ({ h: nrow([x]) })) : null }); g = []; n = 0; };
    for (const x of ch.vs) { g.push(x); n += x.en.length; if (g.length >= 5 || n >= 420) flush(); }
    flush();
  }
  return rows;
}
// heights in px of the page-one header, every row and smaller part, and each flashcard in k columns
function measureRows(sand, S, rows, ks) {
  const all = []; for (const r of rows) { all.push(r); if (r.parts) all.push(...r.parts); }
  const cardsAt = k => `<div class="pcardsec"><div class="pcol">${S.cards.map(cardHtml).join('')}</div>${'<div class="pcol"></div>'.repeat(k - 1)}</div>`;
  sand.innerHTML = sheetHead(S) + all.map(r => r.h).join('') + ks.map(cardsAt).join('');
  const kids = sand.children, ht = el => el.getBoundingClientRect().height;
  let i = 0; const head = ht(kids[i++]);
  for (const r of all) r.ht = ht(kids[i++]);
  const cards = {}; for (const k of ks) cards[k] = [...kids[i++].firstElementChild.children].map(ht);
  return { head, cards };
}
// pack the rows onto pages of H px; the flashcards fill k columns down each page, evened out at the end
function packSheet(rows, m, k, H) {
  const pages = [{ items: [], used: m.head }], ch = m.cards[k] || [];
  let pg = pages[0];
  const next = () => { pg = { items: [], used: 0 }; pages.push(pg); };
  const empty = () => !pg.items.length;
  const firstHt = r => !r ? 0 : r.cards ? r.ht + (ch.length ? Math.min(...ch) : 0) : r.parts ? r.parts[0].ht : r.ht;
  const q = rows.slice();
  for (let i = 0; i < q.length; i++) {
    const r = q[i];
    if (r.cards) {
      let j = 0, first = true;
      while (j < ch.length) {
        const hh = first ? r.ht : 0, avail = H - pg.used - hh;
        const fill = T => { const cols = []; let jj = j; for (let c = 0; c < k && jj < ch.length; c++) { const col = []; let s = 0; while (jj < ch.length && (s + ch[jj] <= T + .5 || (!col.length && empty() && !c))) { col.push(jj); s += ch[jj]; jj++; } cols.push({ col, s }); } return { cols, end: jj }; };
        let f = fill(avail);
        if (f.end === j || (!f.cols[0] || !f.cols[0].col.length)) { if (empty()) break; next(); continue; }
        if (f.end === ch.length) {   // the last columns: as even as they can be
          let lo = Math.max(...ch.slice(j)) - 1, hi = avail;
          while (hi - lo > .5) { const mid = (lo + hi) / 2; if (fill(mid).end === ch.length) hi = mid; else lo = mid; }
          f = fill(hi);
        }
        const h = Math.max(...f.cols.map(c => c.s));
        pg.items.push({ cols: f.cols.map(c => c.col), head: first ? r : null, ht: hh + h }); pg.used += hh + h;
        j = f.end; first = false;
        if (j < ch.length) next();
      }
      continue;
    }
    const need = r.ht + (r.keep ? firstHt(q[i + 1]) : 0);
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
  const fr = { v: best.v[0], r: best.r[0], n: best.n[0] };
  const ks = S.cards.length ? [2, 3] : [2], tries = [];
  for (const size of want === 'auto' ? SIZES : [+want]) {
    sand.style.setProperty('--pb', size + 'pt');
    const rows = sheetRows(S, fr), m = measureRows(sand, S, rows, ks);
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
  const cards = S.cards.map(cardHtml);
  return L.pages.map((p, i) => `<div class="ppage pfont" style="--pb:${L.size}pt;width:${L.W}mm;height:${L.H}mm">${i ? '' : sheetHead(S)}<div class="pbody">${p.items.map(it => it.cols
      ? (it.head ? it.head.h : '') + `<div class="pcardsec">${it.cols.map(col => `<div class="pcol">${col.map(j => cards[j]).join('')}</div>`).join('')}${'<div class="pcol"></div>'.repeat(L.k - it.cols.length)}</div>`
      : it.h).join('')}</div><div class="pfoot"><span>${i + 1} / ${n}</span><bdi dir="rtl" lang="he">${title}</bdi></div></div>`).join('');
}
function zoomSheet() { const box = $('#ppages'), pg = box && box.querySelector('.ppage'); if (!pg) return; const z = Math.min(1, (box.clientWidth - 28) / (pg.offsetWidth || 1)); box.style.setProperty('--pz', z.toFixed(3)); }
addEventListener('resize', () => { if ($('#ppages')) zoomSheet(); });
const SHEET_FONTS = ['400 10pt "Source Serif 4"', '700 10pt "Source Serif 4"', 'italic 400 10pt "Source Serif 4"', '400 10pt "Noto Serif Hebrew"', '700 10pt "Noto Serif Hebrew"'];
function shabbatRd() { const t = todayRd(); return t + (6 - dow(t)); }
async function renderShabbat() {
  const rd = shabbatRd(), paper = lsGet('zmanim.paper', /^America\//.test(P.loc.tz) ? 'letter' : 'a4'), want = lsGet('zmanim.ptype', 'auto');
  $('#v-shabbat').innerHTML = `<div class="pbar"><a class="btn" href="#daily">← ${txt('לימוד יומי')}</a><button class="btn pri" id="pPrint" disabled>Print</button>
      <label class="small">Paper <select id="pPaper"><option value="a4" ${paper === 'a4' ? 'selected' : ''}>A4</option><option value="letter" ${paper === 'letter' ? 'selected' : ''}>Letter</option></select></label>
      <label class="small">Type <select id="pType"><option value="auto">Fewest pages</option>${SIZES.slice().reverse().map(z => `<option value="${z}" ${String(want) === String(z) ? 'selected' : ''}>${z}pt</option>`).join('')}</select></label>
      <span class="small" id="pInfo">Getting the texts…</span></div>
    <p class="small mute" id="pCut"></p>
    <div class="ppages" id="ppages"></div>`;
  if (want === 'auto') $('#pType').value = 'auto';
  if (!WEBSITE) { $('#pInfo').textContent = 'The texts come from the Tanach Reader, which this preview can’t reach.'; $('#pCut').innerHTML = `Open the sheet on the website: <a href="${SITE}zmanim/#shabbat" target="_blank" rel="noopener">rafidavidneville-code.github.io/zmanim/#shabbat</a>`; return; }
  try {
    if (!SHEET || SHEET.rd !== rd) SHEET = await loadShabbat(rd);
    SHEET.cards = weekCards(isoOf(rd));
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
  $('#pCut').innerHTML = (!VA ? (!WEBSITE ? 'Open the website and sign in to add this week’s flashcards.' : !ACCT.main ? 'Sign in to add this week’s flashcards.' : 'Open the Verb Atlas while signed in to add this week’s flashcards.') : !SHEET.cards.length ? 'No flashcards were studied this week.' : '');
  $('#pPrint').disabled = false;
  let ps = $('#pgsize'); if (!ps) { ps = document.createElement('style'); ps.id = 'pgsize'; document.head.appendChild(ps); }
  ps.textContent = `@page{size:${paper === 'a4' ? 'A4' : 'letter'};margin:${PM}mm}`;
}
document.addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.id === 'pPrint') window.print(); });
document.addEventListener('change', e => { if (e.target.id === 'pPaper') { lsSet('zmanim.paper', e.target.value); renderShabbat(); } if (e.target.id === 'pType') { lsSet('zmanim.ptype', e.target.value); renderShabbat(); } });
