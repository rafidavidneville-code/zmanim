
/* ---------- the Shabbat sheet (#shabbat): at most 4 printed pages ----------
   1. שביעי of the week's parsha (as in the checklist: to the end of the parsha; both parshiot in a double week), each
      pasuk in English (left) and Hebrew (right), with רש״י on it in English and Hebrew.
   2. This week's flashcards from the Verb Atlas, English left and Hebrew right: every card seen Sunday to Shabbat,
      the ones you found hardest first.
   3. Shabbat's Nach Yomi, English and Hebrew.
   The texts come from the Tanach Reader's data files (same site on github.io). To keep to 4 pages the sheet first
   tightens the type (never below 10pt); then it weighs listing more of the week's flashcards (hardest first) against
   leaving out the English of רש״י, and then of the Nach (each worth about 30 cards); what was left out is said above
   the sheet. Hebrew without its English runs the full width of the page. */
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
const PAPER = { a4: [190, 277], letter: [195.9, 259.4] };   // the printable area in mm (10 mm margins)
const MM = 96 / 25.4;
let SHEET = null;   // { rd, parts, nach, cards } once loaded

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
function shabbatHtml(S, o) {
  const rd = S.rd, cards = S.cards.slice(0, o.cards);
  const verse = (num, hnum, en, he) => `<div class="pv pa"><div class="pen"><sup>${num}</sup> ${en}</div><div class="phe" dir="rtl" lang="he"><sup>${hnum}</sup> ${he}</div></div>`;
  const shevii = S.parts.map(p => `<h2 class="pa ph2"><span>${esc(ALIYOT_EN[6])} · ${esc(p.en)} · ${esc(rangeEn(p))}</span><bdi dir="rtl">שביעי · פרשת ${esc(p.he)}</bdi></h2>
    ${p.vs.map((x, i) => (x.v === 1 || i === 0 ? `<div class="pch pa">${esc(bookEn(p.book))} ${x.c} · <bdi dir="rtl">${esc(bookHe(p.book))} ${gematria(x.c)}</bdi></div>` : '')
      + verse(x.v, gematria(x.v), x.en, x.he)
      + (x.rhe.length && !o.noRashi ? `<div class="pr${o.noRashiEn ? ' pr1' : ''} pa">${o.noRashiEn ? '' : `<div class="pen"><span class="plab">Rashi</span> ${x.ren.join(' ')}</div>`}<div class="phe" dir="rtl" lang="he"><span class="plab">רש״י</span> ${x.rhe.join(' ')}</div></div>` : '')).join('')}`).join('');
  const cardsHtml = S.cards.length ? `<h2 class="pa ph2"><span>This week’s flashcards${cards.length < S.cards.length ? ` · ${cards.length} of ${S.cards.length}, hardest first` : ` · ${S.cards.length}`}</span><bdi dir="rtl">חזרה על הכרטיסיות</bdi></h2>
    <table class="pcards"><tbody>${cards.map(c => `<tr class="pa"><td class="pen">${cardEn(c.en)}</td><td class="phe" dir="rtl" lang="he">${esc(c.he)}</td></tr>`).join('')}</tbody></table>` : '';
  const nach = `<h2 class="pa ph2"><span>Nach Yomi · ${esc(nachLabel(S.nach.chs, false))}</span><bdi dir="rtl">נ״ך יומי · ${esc(nachLabel(S.nach.chs, true))}</bdi></h2>
    ${S.nv.map(ch => `<div class="pch pa">${esc(bookEn(ch.b))} ${ch.c} · <bdi dir="rtl">${esc(bookHe(ch.b))} ${gematria(ch.c)}</bdi></div>` + (o.noNachEn
      ? `<p class="prun pa psplit phe" dir="rtl" lang="he">${ch.vs.map(x => `<sup>${gematria(x.v)}</sup> ${x.he}`).join(' ')}</p>`
      : ch.vs.map(x => verse(x.v, gematria(x.v), x.en, x.he)).join(''))).join('')}`;
  const ph = S.al && S.al.parts.length ? 'שבת פרשת ' + S.al.parts.map(p => p.he).join('־') : 'שבת';
  return `<header class="phead pa"><bdi dir="rtl" class="pt">${esc(ph)}</bdi><span>${gDate(rd, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · <bdi dir="rtl">${esc(hebFull(rd))}</bdi></span></header>
    ${shevii}${cardsHtml}${nach}`;
}
// how many pages the sheet takes: each row stays whole, and a heading stays with the row after it
function countPages(el, paper) {
  const PH = PAPER[paper][1] * MM * 0.975, atoms = [...el.querySelectorAll('.pa')], top0 = el.getBoundingClientRect().top;
  let pageTop = 0, pages = 1;
  for (let i = 0; i < atoms.length; i++) {
    const r = atoms[i].getBoundingClientRect(), top = r.top - top0;
    let bot = r.bottom - top0;
    if (atoms[i].classList.contains('ph2') && atoms[i + 1]) bot = atoms[i + 1].getBoundingClientRect().bottom - top0;
    if (atoms[i].classList.contains('psplit')) { if (bot - pageTop > PH) { if (top - pageTop > PH * 0.9) { pages++; pageTop = top; } while (bot - pageTop > PH) { pages++; pageTop += PH; } } continue; }
    if (bot - pageTop > PH && top > pageTop) { pages++; pageTop = top; }
  }
  return pages;
}
const LEVELS = [[11.5, 10.5, 1.4], [11, 10, 1.35], [10.5, 10, 1.3], [10, 10, 1.25]];   // [text pt, רש״י and cards pt, line height]
// Fit to 4 pages: first smaller type (down to 10pt). Then each way of shortening is tried with the most flashcards that
// fit, and the best is kept: the English of רש״י and of the Nach are each worth about 30 cards, רש״י itself far more.
const CUTS = [[{}, 60], [{ noRashiEn: 1 }, 30], [{ noRashiEn: 1, noNachEn: 1 }, 0], [{ noRashiEn: 1, noNachEn: 1, noRashi: 1 }, -500]];
function fitSheet(S, paper) {
  const el = $('#psheet'), [w] = PAPER[paper]; el.style.width = w + 'mm';
  const tryIt = o => { const [b, r, lh] = LEVELS[o.lvl]; el.style.setProperty('--pb', b + 'pt'); el.style.setProperty('--pr', r + 'pt'); el.style.setProperty('--plh', lh); el.innerHTML = shabbatHtml(S, o); return countPages(el, paper); };
  const all = S.cards.length, last = LEVELS.length - 1;
  for (let lvl = 0; lvl < LEVELS.length; lvl++) { const o = { lvl, cards: all }; const n = tryIt(o); if (n <= 4) return Object.assign(o, { pages: n }); }
  let best = null, bestScore = -Infinity;
  for (const [cut, worth] of CUTS) {
    const base = Object.assign({ lvl: last }, cut);
    if (tryIt(Object.assign({}, base, { cards: 0 })) > 4) continue;
    let lo = 0, hi = all;                     // the most flashcards that still fit
    while (lo < hi) { const mid = Math.ceil((lo + hi) / 2); if (tryIt(Object.assign({}, base, { cards: mid })) <= 4) lo = mid; else hi = mid - 1; }
    if (lo + worth > bestScore) { bestScore = lo + worth; best = Object.assign({}, base, { cards: lo }); }
    if (lo === all) break;                   // every card fits: cutting more would only lose text
  }
  if (!best) best = { lvl: last, cards: 0, noRashiEn: 1, noNachEn: 1, noRashi: 1 };
  best.pages = tryIt(best); return best;
}
function shabbatRd() { const t = todayRd(); return t + (6 - dow(t)); }
async function renderShabbat() {
  const rd = shabbatRd(), paper = lsGet('zmanim.paper', P.loc.tz === 'America/New_York' || /^America\//.test(P.loc.tz) ? 'letter' : 'a4');
  $('#v-shabbat').innerHTML = `<div class="pbar"><a class="btn" href="#daily">← Checklist</a><button class="btn pri" id="pPrint" disabled>Print</button>
      <label class="small">Paper <select id="pPaper"><option value="a4" ${paper === 'a4' ? 'selected' : ''}>A4</option><option value="letter" ${paper === 'letter' ? 'selected' : ''}>Letter</option></select></label>
      <span class="small" id="pInfo">Getting the texts…</span></div>
    <p class="small mute" id="pCut"></p>
    <div class="pwrap"><article class="psheet" id="psheet"></article></div>`;
  if (!WEBSITE) { $('#pInfo').textContent = 'The texts come from the Tanach Reader, which this preview can’t reach.'; $('#pCut').innerHTML = `Open the sheet on the website: <a href="${SITE}zmanim/#shabbat" target="_blank" rel="noopener">rafidavidneville-code.github.io/zmanim/#shabbat</a>`; return; }
  try {
    if (!SHEET || SHEET.rd !== rd) SHEET = await loadShabbat(rd);
    SHEET.cards = weekCards(isoOf(rd));
  } catch (e) { $('#pInfo').textContent = 'Couldn’t get the texts from the Tanach Reader. Check your connection and try again.'; return; }
  if (!$('#psheet')) return;
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  const o = fitSheet(SHEET, paper), cut = [];
  if (o.cards < SHEET.cards.length) cut.push(`${SHEET.cards.length - o.cards} of this week’s ${SHEET.cards.length} flashcards (the easiest)`);
  if (o.noRashi) cut.push('רש״י'); else if (o.noRashiEn) cut.push('the English of רש״י');
  if (o.noNachEn) cut.push('the English of the Nach');
  $('#pInfo').textContent = `${o.pages} page${o.pages === 1 ? '' : 's'} · ${paper === 'a4' ? 'A4' : 'Letter'} · type ${LEVELS[o.lvl][0]}pt`;
  $('#pCut').innerHTML = (o.pages > 4 ? 'Even shortened, this week’s sheet runs to ' + o.pages + ' pages. ' : '')
    + (cut.length ? txt('To fit 4 pages, left out: ' + cut.join(', ') + '.') : '')
    + (!VA ? (!WEBSITE ? ' Open the website and sign in to add this week’s flashcards.' : !ACCT.main ? ' Sign in to add this week’s flashcards.' : ' Open the Verb Atlas while signed in to add this week’s flashcards.') : !SHEET.cards.length ? ' No flashcards were studied this week.' : '');
  $('#pPrint').disabled = false;
  let ps = $('#pgsize'); if (!ps) { ps = document.createElement('style'); ps.id = 'pgsize'; document.head.appendChild(ps); }
  ps.textContent = `@page{size:${paper === 'a4' ? 'A4' : 'letter'};margin:10mm}`;
}
document.addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.id === 'pPrint') window.print(); });
document.addEventListener('change', e => { if (e.target.id === 'pPaper') { lsSet('zmanim.paper', e.target.value); renderShabbat(); } });
