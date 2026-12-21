/* ---------- your own learning plans, on the daily checklist ----------
   A plan is a stretch of תנ״ך — from one book and perek to another — learnt from a start day, in perakim or in pesukim,
   either finishing by a date you choose (a Hebrew or an ordinary date: the amount each day is worked out) or at a set
   amount a day (the end date is worked out). Each day's portion goes on the checklist of that day (key plan-<id>),
   with a link to it in the Tanach Reader, and so in the widgets too.
   Kept in P.plans (your settings, so they follow you to every device):
   { id, title, from: [book, perek], to: [book, perek], unit: 'perek' | 'pasuk', how: 'end' | 'rate', end: iso,
     heb: whether the end was chosen as a Hebrew date, rate: n a day, start: iso }.
   The checklist's other items each have a switch (P.daily: aliyah and cards on unless turned off; Nach Yomi off
   unless turned on). */
const BOOKS = Object.keys(LD.books);   // in the order of תנ״ך
const bookChs = b => LD.books[b][2].length;
const TANAKH_PARTS = [['תורה', 0, 5], ['נביאים', 5, 26], ['כתובים', 26, 39]];
const dailyOn = k => k === 'nach' ? !!(P.daily && P.daily.nach) : !(P.daily && P.daily[k] === false);
// the units of a plan: its perakim [{ b, c, n }], or its pesukim [{ b, c, v }]
const _units = {};
function planUnits(p) {
  const key = JSON.stringify([p.from, p.to, p.unit]);
  if (_units[key]) return _units[key];
  const chs = [], i0 = BOOKS.indexOf(p.from[0]), i1 = BOOKS.indexOf(p.to[0]);
  for (let i = i0; i <= i1 && i >= 0; i++) {
    const b = BOOKS[i], n = bookChs(b), c0 = i === i0 ? p.from[1] : 1, c1 = i === i1 ? p.to[1] : n;
    for (let c = Math.max(1, c0); c <= Math.min(n, c1); c++) chs.push({ b, c, n: LD.books[b][2][c - 1] });
  }
  const out = p.unit === 'pasuk' ? chs.flatMap(x => Array.from({ length: x.n }, (_, k) => ({ b: x.b, c: x.c, v: k + 1 }))) : chs;
  return (_units[key] = out);
}
// how the plan runs: { start, days, per (for an even share), at(d) → [a, z) of the units on day d }
function planSchedule(p) {
  const U = planUnits(p).length, start = rdOfIso(p.start);
  if (!U) return { start, days: 0, at: () => [0, 0] };
  if (p.how === 'rate') { const per = Math.max(1, +p.rate || 1); return { start, days: Math.ceil(U / per), at: d => [d * per, Math.min(U, (d + 1) * per)] }; }
  const D = Math.max(1, rdOfIso(p.end) - start + 1);
  if (U < D) return { start, days: U, at: d => [d, d + 1] };   // fewer units than days: one a day, finishing early
  return { start, days: D, at: d => [Math.floor(U * d / D), Math.floor(U * (d + 1) / D)] };
}
const planEndRd = p => { const s = planSchedule(p); return s.start + Math.max(0, s.days - 1); };
// the part of תנ״ך from one unit to another, in Hebrew or English
function unitsLabel(us, he) {
  if (!us.length) return '';
  if (us[0].v == null) return nachLabel(us, he);
  const a = us[0], z = us[us.length - 1], g = he ? gematria : String;
  const pc = (x, withBook) => (withBook ? (he ? bookHe(x.b) : bookEn(x.b)) + ' ' : '') + g(x.c) + ':' + g(x.v);
  return a.b === z.b ? `${pc(a, true)}–${a.c === z.c ? g(z.v) : pc(z, false)}` : `${pc(a, true)} – ${pc(z, true)}`;
}
function planTitle(p) {
  if (p.title) return p.title;
  const [b0, c0] = p.from, [b1, c1] = p.to;
  if (b0 === b1) return c0 === 1 && c1 === bookChs(b0) ? bookHe(b0) : `${bookHe(b0)} ${gematria(c0)}–${gematria(c1)}`;
  return `${bookHe(b0)}–${bookHe(b1)}`;
}
// the checklist item for a plan on a day, or null if the plan isn't running then
function planItem(p, rd) {
  const s = planSchedule(p), d = rd - s.start;
  if (d < 0 || d >= s.days) return null;
  const [a, z] = s.at(d), us = planUnits(p).slice(a, z);
  if (!us.length) return null;
  const pes = us[0].v == null ? us.reduce((t, x) => t + x.n, 0) : us.length;
  return { k: 'plan-' + p.id, he: planTitle(p), en: `Day ${d + 1} of ${s.days}`, plan: p,
    lines: [{ he: unitsLabel(us, true), en: unitsLabel(us, false) + ` · ${pes} ${pes === 1 ? 'pasuk' : 'pesukim'}`, href: `${TANACH}#${us[0].b}-${us[0].c}` }] };
}
// in words: what it covers and when it runs
function planSummary(p) {
  const us = planUnits(p), s = planSchedule(p), end = planEndRd(p), n = us.length, unit = p.unit === 'pasuk' ? ['pasuk', 'pesukim'] : ['perek', 'perakim'];
  const per = p.how === 'rate' ? `${Math.max(1, +p.rate || 1)} ${+p.rate === 1 ? unit[0] : unit[1]} a day`
    : n >= s.days ? `about ${Math.round(n / s.days * 10) / 10} ${unit[1]} a day` : `one ${unit[0]} a day`;
  const today = todayRd(), state = end < today ? 'Finished' : s.start > today ? 'Starts ' + gDate(s.start, { day: 'numeric', month: 'short' }) + ', finishes' : 'Finishes';
  return `${n} ${n === 1 ? unit[0] : unit[1]} · ${per} · ${state} ${gDate(end, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })} · ${hebFull(end)}`;
}

/* ----- the editor (a pop-up) ----- */
let planDraft = null;
const bookOpts = sel => TANAKH_PARTS.map(([he, a, z]) => `<optgroup label="${he}">${BOOKS.slice(a, z).map(b => `<option value="${b}" ${b === sel ? 'selected' : ''}>${esc(plainBidi(bookHe(b)))} · ${esc(bookEn(b))}</option>`).join('')}</optgroup>`).join('');
const chOpts = (b, sel) => Array.from({ length: bookChs(b) }, (_, i) => `<option value="${i + 1}" ${i + 1 === sel ? 'selected' : ''}>${gematria(i + 1)} · ${i + 1}</option>`).join('');
function hebDateOpts(rd) {
  const h = hebFromRd(rd), y0 = hebFromRd(todayRd()).y;
  const months = y => Array.from({ length: lastMonth(y) }, (_, i) => { const m = ((i + 6) % lastMonth(y)) + 1; return m; });   // from תשרי
  return {
    d: Array.from({ length: 30 }, (_, i) => `<option value="${i + 1}" ${i + 1 === h.d ? 'selected' : ''}>${gematria(i + 1)}</option>`).join(''),
    m: months(h.y).map(m => `<option value="${m}" ${m === h.m ? 'selected' : ''}>${esc(monthName(h.y, m, true))} · ${monthName(h.y, m, false)}</option>`).join(''),
    y: [0, 1, 2, 3, 4, 5].map(i => y0 + i).map(y => `<option value="${y}" ${y === h.y ? 'selected' : ''}>${gematria(y)} · ${y}</option>`).join('')
  };
}
function openPlan(id) {
  const t = todayRd(), old = (P.plans || []).find(p => p.id === id);
  planDraft = old ? JSON.parse(JSON.stringify(old)) : { id: '', title: '', from: ['joshua', 1], to: ['joshua', bookChs('joshua')], unit: 'perek', how: 'rate', rate: 2, end: isoOf(t + 60), heb: true, start: isoOf(t) };
  drawPlanSheet();
}
function drawPlanSheet() {
  const p = planDraft, endRd = rdOfIso(p.end), H = hebDateOpts(endRd);
  openSheet(`<div class="sh-h"><div><h2 id="sheetT">${p.id ? 'Edit learning plan' : 'Add a learning plan'}</h2></div>${closeX}</div>
    <form id="planform" class="evform" novalidate>
      <label class="f"><span>Name <span class="small mute">(optional)</span></span><input id="plTitle" value="${esc(p.title || '')}" placeholder="${esc(planTitle(Object.assign({}, p, { title: '' })))}"></label>
      <fieldset class="plrange"><legend>What to learn</legend>
        <div class="plrow"><label class="f"><span>From</span><select id="plB0">${bookOpts(p.from[0])}</select></label><label class="f"><span>Perek</span><select id="plC0">${chOpts(p.from[0], p.from[1])}</select></label></div>
        <div class="plrow"><label class="f"><span>To</span><select id="plB1">${bookOpts(p.to[0])}</select></label><label class="f"><span>Perek</span><select id="plC1">${chOpts(p.to[0], p.to[1])}</select></label></div>
        <p class="small mute">To the end of the perek you choose.</p></fieldset>
      <div class="f"><span>Count in</span><div class="seg"><button type="button" data-plunit="perek" aria-pressed="${p.unit !== 'pasuk'}">Perakim</button><button type="button" data-plunit="pasuk" aria-pressed="${p.unit === 'pasuk'}">Pesukim</button></div></div>
      <div class="f"><span>How</span><div class="seg"><button type="button" data-plhow="rate" aria-pressed="${p.how === 'rate'}">A set amount a day</button><button type="button" data-plhow="end" aria-pressed="${p.how === 'end'}">Finish by a date</button></div></div>
      ${p.how === 'rate' ? `<label class="f"><span>Each day</span><span class="plrate"><input id="plRate" type="number" min="1" max="999" inputmode="numeric" value="${Math.max(1, +p.rate || 1)}"> ${p.unit === 'pasuk' ? 'pesukim' : 'perakim'}</span></label>`
      : `<div class="f"><span>Finish by</span><div class="seg"><button type="button" data-plheb="1" aria-pressed="${!!p.heb}">Hebrew date</button><button type="button" data-plheb="0" aria-pressed="${!p.heb}">Ordinary date</button></div></div>
        ${p.heb ? `<div class="plrow plheb"><select id="plHd" aria-label="Day">${H.d}</select><select id="plHm" aria-label="Month">${H.m}</select><select id="plHy" aria-label="Year">${H.y}</select></div>`
        : `<label class="f"><span>Date</span><input id="plEnd" type="date" value="${p.end}" min="${p.start}"></label>`}`}
      <label class="f"><span>Start</span><input id="plStart" type="date" value="${p.start}"></label>
      <p class="plsum" id="plSum">${esc(planSummary(p))}</p>
      <div class="sh-act">${p.id ? '<button type="button" class="btn" data-pldel>Delete</button>' : ''}<button type="button" class="btn" data-close>Cancel</button><button class="btn pri" type="submit">Save</button></div>
    </form>`);
}
// read the form into the draft (keeping it sensible: the end of the range after its start, the end date after the start)
function readPlan() {
  const p = planDraft, v = id => { const e = document.getElementById(id); return e ? e.value : null; };
  p.title = (v('plTitle') || '').trim().slice(0, 60);
  const b0 = v('plB0'), b1 = v('plB1');
  if (b0) p.from = [b0, Math.min(+v('plC0') || 1, bookChs(b0))];
  if (b1) p.to = [b1, Math.min(+v('plC1') || bookChs(b1), bookChs(b1))];
  if (BOOKS.indexOf(p.to[0]) < BOOKS.indexOf(p.from[0])) p.to = [p.from[0], bookChs(p.from[0])];
  if (p.to[0] === p.from[0] && p.to[1] < p.from[1]) p.to[1] = p.from[1];
  if (v('plRate') != null) p.rate = Math.max(1, Math.min(999, Math.round(+v('plRate') || 1)));
  if (/^\d{4}-\d\d-\d\d$/.test(v('plStart') || '')) p.start = v('plStart');
  if (v('plHd') != null) { const y = +v('plHy'), m = Math.min(+v('plHm'), lastMonth(y)), d = Math.min(+v('plHd'), monthDays(y, m)); p.end = isoOf(rdFromHeb(y, m, d)); }
  else if (/^\d{4}-\d\d-\d\d$/.test(v('plEnd') || '')) p.end = v('plEnd');
  if (rdOfIso(p.end) < rdOfIso(p.start)) p.end = p.start;
}
document.addEventListener('input', e => { if (!planDraft || !e.target.closest || !e.target.closest('#planform')) return; readPlan(); const s = $('#plSum'); if (s) s.textContent = planSummary(planDraft); });
document.addEventListener('change', e => {
  if (!planDraft || !e.target.closest || !e.target.closest('#planform')) return;
  const id = e.target.id; readPlan();
  if (id === 'plB0' || id === 'plB1') {   // a new book: its perakim (the whole book, unless it is the same book at both ends)
    if (id === 'plB0') { planDraft.from[1] = 1; if (BOOKS.indexOf(planDraft.to[0]) <= BOOKS.indexOf(planDraft.from[0])) planDraft.to = [planDraft.from[0], bookChs(planDraft.from[0])]; }
    else planDraft.to[1] = bookChs(planDraft.to[0]);
    readPlanRedraw();
  } else if (/^plH[dmy]$/.test(id) || id === 'plStart') readPlanRedraw();
  const s = $('#plSum'); if (s) s.textContent = planSummary(planDraft);
});
function readPlanRedraw() { const y = $('#sheet').scrollTop; drawPlanSheet(); $('#sheet').scrollTop = y; }
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-plunit],[data-plhow],[data-plheb],[data-pldel],[data-plnew],[data-pledit],[data-dailyon]');
  if (!b) return;
  const ds = b.dataset;
  if (ds.dailyon != null) { const [k, on] = ds.dailyon.split(':'); P.daily = Object.assign({}, P.daily, { [k]: on === '1' }); save(); refreshDaily(); return; }
  if (ds.plnew != null) { openPlan(null); return; }
  if (ds.pledit != null) { openPlan(ds.pledit); return; }
  if (!planDraft) return;
  readPlan();
  if (ds.plunit) planDraft.unit = ds.plunit;
  else if (ds.plhow) planDraft.how = ds.plhow;
  else if (ds.plheb) planDraft.heb = ds.plheb === '1';
  else if (ds.pldel != null) { P.plans = (P.plans || []).filter(p => p.id !== planDraft.id); planDraft = null; save(); closeSheet(); refreshDaily(); return; }
  readPlanRedraw();
});
document.addEventListener('submit', e => {
  if (e.target.id !== 'planform') return; e.preventDefault(); readPlan();
  const p = planDraft; if (!p.id) p.id = 'p' + Date.now().toString(36);
  p.u = Date.now();
  P.plans = (P.plans || []).filter(x => x.id !== p.id).concat([p]);
  planDraft = null; save(); closeSheet(); refreshDaily();
});
// settings check: keep only plans that make sense. (It runs from app.js as the page loads, before this file's
// constants exist, so it uses LEARN_DATA itself.)
function normalisePlans() {
  if (!P.daily || typeof P.daily !== 'object') P.daily = {};
  if (!Array.isArray(P.plans)) P.plans = [];
  const iso = s => /^\d{4}-\d\d-\d\d$/.test(s || ''), books = LEARN_DATA.books;
  const okRef = r => Array.isArray(r) && books[r[0]] && r[1] >= 1 && r[1] <= books[r[0]][2].length;
  P.plans = P.plans.filter(p => p && typeof p.id === 'string' && okRef(p.from) && okRef(p.to) && iso(p.start) && (p.how === 'rate' || iso(p.end)))
    .map(p => Object.assign(p, { unit: p.unit === 'pasuk' ? 'pasuk' : 'perek', how: p.how === 'end' ? 'end' : 'rate' }));
}
// the part of the לימוד יומי page where you choose what is on your list (kept open while you change it)
let dsetupOpen = false;
document.addEventListener('toggle', e => { if (e.target.classList && e.target.classList.contains('dsetup')) dsetupOpen = e.target.open; }, true);
function dailySetupHtml() {
  const sw = (k, he, en) => `<div class="dsw"><span>${L(he)} <span class="small mute">${esc(en)}</span></span><div class="seg"><button data-dailyon="${k}:1" aria-pressed="${dailyOn(k)}">On</button><button data-dailyon="${k}:0" aria-pressed="${!dailyOn(k)}">Off</button></div></div>`;
  const plans = (P.plans || []).map(p => `<li class="pl"><div><b>${L(planTitle(p))}</b> <span class="small mute">${esc(bookEn(p.from[0]))} ${p.from[1]} to ${esc(bookEn(p.to[0]))} ${p.to[1]}, in ${p.unit === 'pasuk' ? 'pesukim' : 'perakim'}</span><div class="small">${esc(planSummary(p))}</div></div><button class="btn" data-pledit="${esc(p.id)}">Edit</button></li>`).join('');
  return `<details class="dsetup"${dsetupOpen ? ' open' : ''}><summary>What’s on your list</summary>
    ${sw('aliyah', 'עליית היום', 'the day’s aliyah of the parsha')}
    ${sw('cards', 'כרטיסיות', 'your Hebrew flashcards from the Verb Atlas')}
    ${sw('nach', 'נ״ך יומי', 'two perakim a day, from שמחת תורה')}
    <h3>Your learning plans</h3>
    <p class="small mute">${txt('Any stretch of תנ״ך, finishing by a Hebrew or ordinary date, or at a set number of perakim or pesukim a day. Each day’s portion goes on your list.')}</p>
    ${plans ? `<ul class="pls">${plans}</ul>` : ''}
    <button class="btn" data-plnew>＋ Add a learning plan</button></details>`;
}
