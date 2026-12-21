
/* ---------- the daily checklist (#daily): today's aliyah, flashcards and Nach Yomi ----------
   Aliyah: Sunday ראשון … Friday שישי, Shabbat שביעי (to the end of the parsha), of the coming Shabbat's parsha by the
   Israeli calendar, as in the Tanach Reader (LEARN_DATA comes from its data). A Shabbat that is a festival has no
   parsha of its own: that week follows the next parsha. A double parsha gives each parsha's aliyah.
   Nach Yomi: all of Nach (742 chapters) from Simchat Torah to the day before the next Simchat Torah, in whole
   chapters, each day about the same number of pesukim.
   Flashcards: the Verb Atlas account (see acct.js): cards due today and new cards left. On Shabbat the item is the
   revision of every card seen that week, on the Shabbat sheet (print.js).
   Ticks are kept by date (TICKS[YYYY-MM-DD][item] = [1 or 0, when]) and merged with the account, newest first. */
const LD = LEARN_DATA;
const TANACH = WEBSITE && /github\.io$/.test(location.hostname) ? '/tanach/' : SITE + 'tanach/';
const VERB_ATLAS = WEBSITE && /github\.io$/.test(location.hostname) ? '/grammar/#cards' : SITE + 'grammar/#cards';
const ALIYOT = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שביעי'];
const ALIYOT_EN = ['Rishon', 'Sheni', 'Shlishi', 'Revi’i', 'Chamishi', 'Shishi', 'Shevi’i'];
const pad2 = n => String(n).padStart(2, '0');
const isoOf = rd => { const g = gFromRd(rd); return `${g.y}-${pad2(g.m)}-${pad2(g.d)}`; };
const rdOfIso = s => { const [y, m, d] = s.split('-').map(Number); return rdFromG(y, m, d); };
const bookHe = b => LD.books[b][0], bookEn = b => LD.books[b][1];

/* ----- the week's parsha and today's aliyah ----- */
function parshaWeek(rd) {
  const d = isoOf(rd), i = LD.shabbat.findIndex(x => x[0] >= d); if (i < 0) return null;
  let j = i; while (j < LD.shabbat.length && !LD.shabbat[j][1]) j++;
  return { shabbat: LD.shabbat[i][0], hol: LD.shabbat[i][1] ? '' : LD.shabbat[i][2], ids: j < LD.shabbat.length ? LD.shabbat[j][1] : [] };
}
function aliyahRange(id, n) {
  const [he, en, b, , , c2, v2, al] = LD.parshiot[id], [c, v] = al[n];
  let ec = c2, ev = v2;
  if (al[n + 1]) { [ec, ev] = al[n + 1]; if (--ev < 1) { ec--; ev = LD.books[b][2][ec - 1]; } }
  return { id, he, en, book: b, c, v, ec, ev };
}
function aliyahFor(rd) { const w = parshaWeek(rd); if (!w) return null; const n = dow(rd); return { n, week: w, parts: w.ids.map(id => aliyahRange(id, n)) }; }
const rangeEn = p => `${bookEn(p.book)} ${p.c}:${p.v}–${p.ec === p.c ? p.ev : p.ec + ':' + p.ev}`;
const rangeHe = p => `${bookHe(p.book)} ${gematria(p.c)}:${gematria(p.v)}–${p.ec === p.c ? '' : gematria(p.ec) + ':'}${gematria(p.ev)}`;

/* ----- Nach Yomi ----- */
const NACH = []; for (const b of LD.nach) LD.books[b][2].forEach((n, i) => NACH.push({ b, c: i + 1, n }));
const NACH_TOTAL = NACH.reduce((s, x) => s + x.n, 0);
const simchatTorah = hy => rdFromHeb(hy, 7, P.israel ? 22 : 23);
/* Two perakim a day, every day (Shabbat and Yom Tov too), in the order of the books, starting on Simchat Torah, as in
   Har Etzion's "Two Chapters a Day" (Melachim II 13–14 fell on 30 Dec 2024, day 68 from Simchat Torah 5785). All 742
   perakim take 371 days. In a leap year (383–385 days to the next Simchat Torah) Nach is finished early, and the days
   left are for catching up. In an ordinary year (354–355 days) two a day would leave 32 perakim; the last 32 days have
   a third perek, so it still ends by Simchat Torah (and the dates before then match Har Etzion's). */
const _plans = {};
function nachCycle(rd) {
  let hy = hebFromRd(rd).y; if (rd < simchatTorah(hy)) hy--;
  const start = simchatTorah(hy), end = simchatTorah(hy + 1) - 1, days = end - start + 1, key = start + ':' + days;
  if (!_plans[key]) {
    const extra = Math.max(0, NACH.length - 2 * days), plan = []; let i = 0;
    for (let d = 0; d < days; d++) {
      const n = 2 + (d >= days - extra ? 1 : 0);
      const from = Math.min(i, NACH.length); i = Math.min(i + n, NACH.length); plan.push([from, i]);
    }
    _plans[key] = plan;
  }
  return { start, end, days, plan: _plans[key], hy };
}
function nachFor(rd) {
  const cy = nachCycle(rd), [a, z] = cy.plan[rd - cy.start], chs = NACH.slice(a, z);
  return { day: rd - cy.start + 1, days: cy.days, chs, pesukim: chs.reduce((s, x) => s + x.n, 0) };
}
function nachLabel(chs, he) {
  const parts = []; let cur = null;
  for (const x of chs) { if (!cur || cur.b !== x.b) parts.push(cur = { b: x.b, a: x.c, z: x.c }); else cur.z = x.c; }
  return parts.map(p => he ? `${bookHe(p.b)} ${gematria(p.a)}${p.z !== p.a ? '–' + gematria(p.z) : ''}` : `${bookEn(p.b)} ${p.a}${p.z !== p.a ? '–' + p.z : ''}`).join(he ? ' · ' : '; ');
}

/* ----- ticks ----- */
let TICKS = lsGet('zmanim.ticks', {}) || {};
function saveTicks(note = true) {
  const cut = isoOf(todayRd() - 400); for (const d in TICKS) if (d < cut) delete TICKS[d];
  lsSet('zmanim.ticks', TICKS); if (note) { ticksPushSoon(); acctNote(); }
  if (typeof syncOpenDone === 'function') syncOpenDone();   // (a to-do without a date is done once ticked)
}
function mergeTicks(a, b) {
  const out = JSON.parse(JSON.stringify(a || {}));
  for (const d in b || {}) for (const k in b[d] || {}) { const x = (out[d] || {})[k], y = b[d][k]; if (Array.isArray(y) && (!x || y[1] > x[1])) (out[d] = out[d] || {})[k] = y; }
  return out;
}
const ticked = (iso, k) => !!(TICKS[iso] && TICKS[iso][k] && TICKS[iso][k][0]);
function setTick(iso, k, on) { (TICKS[iso] = TICKS[iso] || {})[k] = [on ? 1 : 0, Date.now()]; saveTicks(); }

/* ----- flashcards from the Verb Atlas ----- */
function cardsInfo(rd) {
  const iso = isoOf(rd), shab = dow(rd) === 6, today = iso === isoOf(todayRd());
  if (!VA) return { shab, none: true };
  if (shab) return { shab };
  const t = VA.today && VA.today.day === iso ? VA.today : null;
  const auto = !!(t && t.ready === 0 && t.studied > 0);
  return { today, t, dueN: VA.dueN, newLeft: VA.newLeft, auto, list: today ? VA.due.slice(0, 40).filter(([id]) => VA.text[id]).map(([id]) => VA.text[id]) : [] };
}
// a verb card's English without the Verb Atlas's "(language; tense; person)" at the end
const cardStem = en => String(en).replace(/\s*\([^;()]+; [^;()]+; [^;]+\)$/, '').trim();   // the person can be "third person plural (common)"
// which dialect a card is from, in a word: from its "(Biblical Hebrew; …)", or else from its id ("bh|root|…")
const DIALECT = { 'Biblical Hebrew': 'Biblical', 'Mishnaic Hebrew': 'Mishnaic', 'Talmudic Aramaic': 'Aramaic', 'Modern Hebrew': 'Modern' };
const DIALECT_ID = { bh: 'Biblical', mh: 'Mishnaic', ba: 'Aramaic', mod: 'Modern' };
function cardDialect(id, en) {
  const m = String(en).match(/\(([^;()]+); [^;()]+; [^;]+\)$/);
  return (m && DIALECT[m[1]]) || DIALECT_ID[String(id).split('|')[0]] || '';
}
// the week's cards, most in need of revision first: the hardest last rating, then the most often rated. A card that
// says the same as one already on the list (the same Hebrew, English and dialect) is left out.
function weekCards(iso) {
  if (!VA) return [];
  const w = VA.week[weekSunday(new Date(Date.parse(iso + 'T12:00:00')))] || [], seen = new Set();
  return w.filter(x => VA.text[x[0]]).sort((a, b) => a[2] - b[2] || b[3] - a[3] || a[1] - b[1])
    .map(x => ({ id: x[0], en: VA.text[x[0]][0], he: VA.text[x[0]][1], r: x[2], dia: cardDialect(x[0], VA.text[x[0]][0]) }))
    .filter(c => { const k = [c.he.trim(), cardStem(c.en).toLowerCase(), c.dia].join('\t'); return !seen.has(k) && seen.add(k); });
}

/* ----- the checklist for a day ----- */
function dailyItems(rd) {
  // (each of the first three can be switched off, and נ״ך יומי on, under "What's on your list": plans.js)
  const iso = isoOf(rd), al = dailyOn('aliyah') && aliyahFor(rd), ci = cardsInfo(rd), items = [];
  if (al) {
    const n = al.n;
    items.push({ k: 'aliyah', he: 'עליית היום · ' + ALIYOT[n], en: (n === 6 ? 'Shevi’i, to the end of the parsha' : ALIYOT_EN[n]),
      lines: al.parts.map(p => ({ he: 'פרשת ' + p.he, en: rangeEn(p), href: `${TANACH}#parsha-${p.id}-${p.c}-${p.v}` })),
      note: al.week.hol ? `This Shabbat is ${al.week.hol}, so this week follows the next parsha.` : '' });
  }
  if (!dailyOn('cards')) {}
  else if (ci.shab) {
    const wc = weekCards(iso);
    items.push({ k: 'cards', he: 'חזרה על הכרטיסיות', en: 'Revise this week’s flashcards', lines: [{ en: VA ? (wc.length ? `${wc.length} card${wc.length === 1 ? '' : 's'} seen this week, on the Shabbat sheet` : 'No cards studied this week') : vaHint() }], href: '#shabbat' });
  } else {
    const t0 = todayRd();
    const l = ci.none ? vaHint()
      : rd !== t0 ? (rd < t0 ? 'The day’s cards in the Verb Atlas' : 'What’s due shows here on the day')
      : ci.t ? (ci.t.ready ? `${ci.t.ready} ready now · ${ci.t.studied} studied today` : ci.t.studied ? `All done: ${ci.t.studied} studied today` : 'Nothing due')
      : `${ci.dueN} due today${ci.newLeft ? ` · up to ${ci.newLeft} new` : ''}`;
    items.push({ k: 'cards', he: 'כרטיסיות', en: 'Today’s Hebrew flashcards', lines: [{ en: l, href: VERB_ATLAS, link: 'Study in the Verb Atlas' }], auto: ci.auto, list: ci.list || [] });
  }
  const nach = dailyOn('nach') && nachFor(rd);
  if (nach) items.push({ k: 'nach', he: 'נ״ך יומי', en: `Nach Yomi · day ${nach.day} of ${nach.days}`,
    lines: nach.chs.length ? [{ he: nachLabel(nach.chs, true), en: nachLabel(nach.chs, false) + ` · ${nach.pesukim} pesukim`, href: `${TANACH}#${nach.chs[0].b}-${nach.chs[0].c}` }]
      : [{ en: 'All of Nach is done. Until Simchat Torah, catch up on any perakim you missed.' }] });
  // your own learning plans
  for (const p of P.plans || []) { const it = planItem(p, rd); if (it) items.push(it); }
  // your to-dos for the day, from the calendar
  for (const e of eventsOn(rd).filter(x => x.todo)) items.push({ k: 'todo-' + e.id, he: e.title, en: '', todo: e,
    lines: [e.notes || ''].filter(Boolean).map(t => ({ en: t })) });
  for (const it of items) it.done = !!(ticked(iso, it.k) || (it.auto && !(TICKS[iso] && TICKS[iso][it.k])));
  return items;
}

/* ----- drawing it ----- */
let dailyRd = null;
function chkItemHtml(it, iso, compact) {
  const lines = it.lines.map(l => `<div class="cl">${l.he ? `<bdi class="he">${esc(l.he)}</bdi>${l.en ? ' · ' : ''}` : ''}${l.en ? esc(l.en) : ''}${l.href && !compact ? ` <a href="${l.href}"${l.href[0] === '#' ? '' : ' target="_blank" rel="noopener"'}>${l.link || (l.href[0] === '#' ? 'Open' : 'Open in the Tanach Reader')} →</a>` : ''}</div>`).join('');
  const list = !compact && it.list && it.list.length ? `<details class="clist"><summary>Today’s cards (${it.list.length})</summary><table class="ctab">${it.list.map(([en, he]) => `<tr><td>${esc(en)}</td><td class="he" dir="rtl">${esc(he)}</td></tr>`).join('')}</table></details>` : '';
  return `<li class="ci${it.done ? ' done' : ''}${it.todo ? ' todo' : ''}"><button class="cbox" data-tick="${it.k}" data-iso="${iso}" aria-pressed="${it.done}" aria-label="${esc(it.en || it.he)}: ${it.done ? 'done' : 'not done'}">${it.done ? '✓' : ''}</button>
    <div class="cbody"><div class="cn">${L(it.he)} <span class="cen">${it.todo ? (todoEvery(it.todo) ? L('To-do · ' + todoShort(it.todo)) : 'To-do') : esc(it.en)}</span>${it.todo && !compact ? ` <button class="linkbtn small" data-evopen="${esc(it.todo.id)}" data-evrd="${rdOfIso(iso)}">Edit</button>` : ''}</div>${lines}${it.note && !compact ? `<div class="cl small mute">${esc(it.note)}</div>` : ''}${it.href && !compact ? `<a class="small" href="${it.href}">Open the Shabbat sheet →</a>` : ''}${list}</div></li>`;
}
// the card on the Today page
function dailyCard(rd) {
  const iso = isoOf(rd), items = dailyItems(rd), n = items.filter(i => i.done).length;
  return `<section class="dcard" id="dcard"><div class="dch"><h2>${txt('לימוד יומי')}</h2><span class="small mute">${n} of ${items.length} done</span><a class="small" href="#daily">Open the checklist →</a></div>
    <ul class="chk compact">${items.map(i => chkItemHtml(i, iso, true)).join('')}</ul></section>`;
}
function renderDaily() {
  const t = todayRd(); if (dailyRd == null) dailyRd = t;
  const rd = dailyRd, iso = isoOf(rd), items = dailyItems(rd), n = items.filter(i => i.done).length;
  const wk = []; const sun = rd - dow(rd);
  for (let d = sun; d < sun + 7; d++) { const its = dailyItems(d), k = its.filter(i => i.done).length; wk.push(`<button class="wkd${d === rd ? ' sel' : ''}${d === t ? ' today' : ''}" data-drd="${d}"><span>${d === sun + 6 ? txt('שבת') : gDate(d, { weekday: 'short' })}</span><b>${gFromRd(d).d}</b><i class="dots">${its.map(i => `<s class="${i.done ? 'on' : ''}"></s>`).join('')}</i><span class="sr">${k} of ${its.length} done</span></button>`); }
  // (in the claude.ai preview the account can't be reached: say plainly that ticks here don't reach the widgets)
  const acct = !WEBSITE ? `<p class="small notice">${txt('This copy can’t reach your account, so ticks made here stay here and ticks from your widgets don’t show. To keep them in step, use the website:')} <a href="${SITE}zmanim/#daily" target="_blank" rel="noopener">rafidavidneville-code.github.io/zmanim</a></p>`
    : ACCT.main ? `<p class="small mute">Signed in as ${esc(ACCT.main.email || '')}${acctState === 'syncing' ? ' · syncing…' : SYNC.at ? ' · synced ' + ago(SYNC.at) : ''}</p>`
    : `<p class="small mute"><button class="linkbtn" id="acctBtn2">Sign in</button> to keep your ticks on every device and see your Verb Atlas flashcards.</p>`;
  $('#v-daily').innerHTML = `<div class="dhead"><div><h1>${txt('לימוד יומי')}</h1>
      <div class="ddate">${gDate(rd, { weekday: 'long', day: 'numeric', month: 'long' })} · <bdi class="he">${hebFull(rd)}</bdi>${rd === t ? ' · today' : ''}</div></div>
      <div class="dnav"><button class="btn" data-dstep="-1" aria-label="Previous day">←</button>${rd !== t ? '<button class="btn" data-dstep="0">Today</button>' : ''}<button class="btn" data-dstep="1" aria-label="Next day">→</button></div></div>
    <div class="wk" aria-label="This week">${wk.join('')}</div>
    <p class="dprog"><b>${n} of ${items.length}</b> done${n === items.length ? ' · כל הכבוד!' : ''}</p>
    <ul class="chk">${items.map(i => chkItemHtml(i, iso, false)).join('')}</ul>
    <p class="daddtodo"><a class="btn" href="#calendar" data-calrd="${rd}">＋ Add to-dos on the Calendar</a> <span class="small mute">once until done, or coming back on days of the week or of the month</span></p>
    ${dailySetupHtml()}
    <div class="dshab"><a class="btn pri" href="#shabbat">Shabbat sheet to print →</a><span class="small mute">שביעי with רש״י, divrei Torah, this week’s flashcards and the Shabbat times, in English and Hebrew, on as few pages as possible.</span></div>
    ${acct}
    ${installHtml()}
    <p class="small"><a href="#widgets">Widgets for your home screen (Android, iPad) →</a></p>
    <details class="dremind"><summary>A daily reminder on your phone</summary>
      <p class="small">Your phone’s calendar can remind you every day. Choose a time, then add the reminder to Google Calendar (Android) or download it for any calendar app.</p>
      <div class="arow"><label class="small">Time <input type="time" id="remT" value="${esc(lsGet('zmanim.remT', '20:00'))}"></label>
      <button class="btn" data-remind="g">Add to Google Calendar</button><button class="btn" data-remind="ics">Download (.ics)</button></div></details>`;
}
/* ----- on the home screen: זמנים installs as an app, and לימוד יומי is one of its shortcuts ----- */
let installEvt = null, appInstalled = false;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; refreshDaily(); });
addEventListener('appinstalled', () => { installEvt = null; appInstalled = true; refreshDaily(); });
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
// On an iPad or iPhone a home-screen web app can't hand a link to another one (Apple doesn't allow it), and a link that
// leaves it opens Safari. So there the Tanach Reader and the Verb Atlas open inside this app instead, full screen, with
// a Back button: they're the same site, so the same account and everything saved in them is there.
const iosApp = () => !!standalone() && (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
function openInApp(url, title) {
  let v = $('#appview');
  if (!v) { v = document.createElement('div'); v.id = 'appview'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); document.body.appendChild(v); }
  v.innerHTML = `<div class="avbar"><button class="btn" id="avBack">← Back</button><span class="avt">${esc(title)}</span><a class="small" href="${esc(url)}" target="_blank" rel="noopener">Open in Safari</a></div><iframe src="${esc(url)}" title="${esc(title)}"></iframe>`;
  v.hidden = false; document.documentElement.classList.add('avon');
  history.pushState({ appview: 1 }, '');
}
function closeInApp() { const v = $('#appview'); if (!v || v.hidden) return false; v.hidden = true; v.innerHTML = ''; document.documentElement.classList.remove('avon'); return true; }
document.addEventListener('click', e => {
  if (e.target.closest && e.target.closest('#avBack')) { if (history.state && history.state.appview) history.back(); else closeInApp(); return; }
  const a = e.target.closest && e.target.closest('a[href]'); if (!a || a.closest('#appview') || !iosApp()) return;
  const u = new URL(a.getAttribute('href'), location.href);
  if (u.origin !== location.origin || !/^\/(tanach|grammar)\//.test(u.pathname)) return;
  e.preventDefault(); openInApp(u.href, /^\/tanach\//.test(u.pathname) ? 'Tanach Reader' : 'Verb Atlas');
});
window.addEventListener('popstate', () => { closeInApp(); });
// in a browser tab, ask whether the app is installed on this device (Chrome on Android and on computers can tell)
if (!standalone() && navigator.getInstalledRelatedApps) navigator.getInstalledRelatedApps().then(a => { if (a && a.length) { appInstalled = true; refreshDaily(); } }).catch(() => {});
function installHtml() {
  if (standalone() || !WEBSITE) return '';
  if (appInstalled) return `<div class="dinstall"><p class="small">${txt('זמנים is installed on this device, so open לימוד יומי there: tap the app’s icon and then לימוד יומי in the top bar, or long-press the icon and choose לימוד יומי. In Chrome you can also tap ⋮ and then “Open in זמנים”.')}</p></div>`;
  return `<div class="dinstall"><p class="small"><b>On your home screen:</b> ${txt(installEvt ? 'install the זמנים app.' : 'in Chrome, tap ⋮ and then “Install app” (or “Add to Home screen”); on an iPad or iPhone, tap Share and then “Add to Home Screen”.')} ${txt('On Android, long-press the app’s icon and drag לימוד יומי onto your home screen for a shortcut straight to the checklist.')}</p>${installEvt ? '<button class="btn pri" id="dInstall">Install the app</button>' : ''}</div>`;
}
document.addEventListener('click', async e => { const b = e.target.closest('#dInstall'); if (b && installEvt) { installEvt.prompt(); try { await installEvt.userChoice; } catch (x) {} installEvt = null; refreshDaily(); } });
function refreshDaily() {
  if ($('#v-daily') && $('#v-daily').classList.contains('on')) renderDaily();
  const c = $('#dcard'); if (c) c.outerHTML = dailyCard(todayRd());
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.tick) {
    const it = dailyItems(rdOfIso(d.iso)).find(i => i.k === d.tick); setTick(d.iso, d.tick, !(it && it.done)); refreshDaily();
    // ticked on the Calendar page: show it there too
    if ($('#v-calendar') && $('#v-calendar').classList.contains('on')) renderCal();
  }
  else if (d.dstep != null) { dailyRd = d.dstep === '0' ? todayRd() : dailyRd + +d.dstep; renderDaily(); }
  else if (d.drd) { dailyRd = +d.drd; renderDaily(); }
  else if (b.id === 'acctBtn2') openAcct();
  else if (d.remind) {
    const tm = ($('#remT') || {}).value || '20:00'; lsSet('zmanim.remT', tm);
    const ev = { id: 'daily-reminder', title: 'לימוד יומי · daily learning', date: isoOf(todayRd()), start: tm, end: '', allDay: false, repeat: 'daily', alert: 0,
      notes: 'Today’s aliyah, flashcards and Nach Yomi: ' + SITE + 'zmanim/#daily' };
    if (d.remind === 'g') window.open(gcalUrl(ev), '_blank', 'noopener'); else downloadIcs([ev], 'daily-learning.ics');
  }
});
// "Add to-dos on the Calendar": open the calendar on that day
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('[data-calrd]'); if (!a) return;
  selRd = +a.dataset.calrd; const g = gFromRd(selRd); cal = { y: g.y, m: g.m };
});
