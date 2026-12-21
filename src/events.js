
/* ---------- your own calendar events ----------
   EVENTS: [{ id, title, date: 'YYYY-MM-DD', allDay, start: 'HH:MM', end: 'HH:MM', repeat, days, until, alert, notes, todo, u, del }]
   todo: a to-do, which also goes on the לימוד יומי checklist of each day it's on (ticked there like the rest, key
   'todo-<id>'). A to-do has no time and no alert.
   Every to-do lasts until it's ticked: date is the day it starts (the day it was made, or a later day you choose), and
   it's on the list of every day from then until it's ticked — on that day it shows ticked, and after that it's gone.
   A to-do has no end date and no event-style repeat (until and repeat are ignored for to-dos; older ones made with
   them keep them in case they're turned back into events). Instead it can come back (every): 'week' on the days of
   the week in days, 'month' on day mday of each month, 'hmonth' on day hday of each Hebrew month (in a shorter month,
   on its last day). Each time it comes back it's on the list from that day until it's ticked, or until the next
   time comes (key 'todo-<id>', ticked on the day you tick it). done: the day it was ticked (also found from the ticks; kept on the
   to-do so it lasts after old ticks are cleared). open: set on to-dos made since this (older ones count as open too).
   To-dos aren't in the month grid, the widgets' month or the calendar file, which are for things on a date.
   date … until: the period. With repeat 'none' and an until date the event or to-do is on every day of the period
   (a trip, a week of something); with a repeat, until is the last day it can repeat (none: no end).
   repeat: none | daily | days (on the days of the week in days: [0 = Sunday … 6 = Shabbat]) | weekly | monthly |
   yearly | hebrew (every year on the same Hebrew date: birthdays, yahrzeits). The older 'weekdays' (Sun–Fri) is still
   read, and becomes days [0–5] when edited. alert: minutes before (−1 = none; all-day events: before 09:00 that day).
   The phone sends the notification: each event can be added to Google Calendar (Android) or downloaded as an .ics
   file with the alert set, and the whole list can be downloaded at once. Kept in the account with the rest
   (merged by id, the newest change first; a deletion is remembered for half a year). */
let EVENTS = lsGet('zmanim.events', []) || [];
function saveEvents(note = true) {
  const cut = Date.now() - 180 * 864e5;
  EVENTS = EVENTS.filter(e => !(e.del && e.u < cut));
  lsSet('zmanim.events', EVENTS); if (note) acctNote();
}
function mergeEvents(a, b) {
  const m = new Map(); for (const e of b || []) if (e && e.id) m.set(e.id, e);
  for (const e of a || []) if (e && e.id && (!m.has(e.id) || (e.u || 0) >= (m.get(e.id).u || 0))) m.set(e.id, e);
  return [...m.values()].sort((x, y) => (x.date + (x.start || '')).localeCompare(y.date + (y.start || '')) || x.id.localeCompare(y.id));
}
const liveEvents = () => EVENTS.filter(e => !e.del);
const REPEATS = [['none', 'Does not repeat'], ['daily', 'Every day'], ['days', 'On certain days of the week'], ['weekly', 'Every week'], ['monthly', 'Every month'], ['yearly', 'Every year'], ['hebrew', 'Every year on the Hebrew date']];
const WDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Shabbat'];
const ALERTS = [[-1, 'No alert'], [0, 'At the time'], [5, '5 minutes before'], [10, '10 minutes before'], [15, '15 minutes before'], [30, '30 minutes before'], [60, '1 hour before'], [120, '2 hours before'], [1440, '1 day before']];
const isOpen = e => !!(e && e.todo);   // (every to-do: it lasts until it's ticked)
// to-dos that come back: how often (see the top)
const TODO_EVERY = [['', 'Once, until it’s ticked'], ['week', 'On days of the week'], ['month', 'On a day of each month'], ['hmonth', 'On a day of each Hebrew month']];
const todoEvery = e => e && e.todo && ['week', 'month', 'hmonth'].includes(e.every) ? e.every : '';
// is rd one of the days a to-do comes back? (a day of the month past a short month's end: its last day)
function todoHits(e, rd) {
  switch (todoEvery(e)) {
    case 'week': return (e.days || []).includes(dow(rd));
    case 'month': { const d = gFromRd(rd).d, n = +e.mday || 1; return d === n || (d < n && gFromRd(rd + 1).d === 1); }
    case 'hmonth': { const d = hebFromRd(rd).d, n = +e.hday || 1; return d === n || (d < n && hebFromRd(rd + 1).d === 1); }
  }
  return false;
}
// the day this turn of a to-do began, on or before rd (null before its first day)
function todoOcc(e, rd) {
  const r0 = rdOfIso(e.date); if (!(rd >= r0)) return null;
  if (!todoEvery(e)) return r0;
  for (let d = rd; d >= Math.max(r0, rd - 31); d--) if (todoHits(e, d)) return d;
  return null;
}
// in a few words, for the list: 'every Tue and Thu', 'on the 15th of each month', 'on ט״ו of each Hebrew month'
function todoShort(e) {
  const l = [...new Set(e.days || [])].sort(), n = e.every === 'month' ? +e.mday || 1 : +e.hday || 1;
  return e.every === 'week' ? (l.length === 7 ? 'every day' : 'every ' + l.map(d => WDAYS[d]).join(', ')) : e.every === 'month' ? 'on the ' + n + ordinal(n) + ' of each month' : e.every === 'hmonth' ? 'on ' + gematria(n) + ' of each Hebrew month' : '';
}
// (for the widgets: the first day of the turn shown on day rd)
const todoFrom = (e, rd) => todoEvery(e) ? isoOf(todoOcc(e, rd)) : e.date;
// the day an open to-do was ticked ('' if not yet): the first tick from its first day on; else the day kept on it,
// unless that day's tick has since been taken off
function openDoneIso(e) {
  const k = 'todo-' + e.id; let best = '';
  for (const iso in TICKS) if (iso >= e.date && ticked(iso, k) && (!best || iso < best)) best = iso;
  return best || (e.done && !(TICKS[e.done] && TICKS[e.done][k]) ? e.done : '');
}
// keep each open to-do's done day in step with the ticks (ticked here, on a widget, or on another device)
function syncOpenDone() {
  let ch = false;
  for (const e of liveEvents()) if (isOpen(e) && !todoEvery(e)) { const d = openDoneIso(e); if ((e.done || '') !== d) { if (d) e.done = d; else delete e.done; e.u = Date.now(); ch = true; } }
  if (ch) saveEvents();
}
// does the event happen on day rd?
function occursOn(e, rd) {
  if (isOpen(e) && todoEvery(e)) {
    // from the day it came back until it's ticked (it shows ticked on that day), or until it comes back again
    const occ = todoOcc(e, rd); if (occ == null) return false;
    for (let d = occ; d < rd; d++) if (ticked(isoOf(d), 'todo-' + e.id)) return false;
    return true;
  }
  if (isOpen(e)) { if (rd < rdOfIso(e.date)) return false; const d = openDoneIso(e); return !d || rd <= rdOfIso(d); }
  const r0 = rdOfIso(e.date); if (rd < r0 || (e.until && rd > rdOfIso(e.until))) return false;
  if (e.repeat === 'days') return (e.days || []).includes(dow(rd));
  if (rd === r0) return true;
  const g0 = gFromRd(r0), g = gFromRd(rd);
  switch (e.repeat) {
    case 'none': case undefined: case '': return !!e.until;   // a period: every day of it
    case 'daily': return true;
    case 'weekdays': return dow(rd) !== 6;
    case 'weekly': return dow(rd) === dow(r0);
    case 'monthly': return g.d === g0.d;
    case 'yearly': return g.d === g0.d && g.m === g0.m;
    case 'hebrew': { const h0 = hebFromRd(r0), h = hebFromRd(rd); return h.d === h0.d && hmonthMatch(h0, h); }
    default: return false;
  }
}
// Adar of an ordinary year becomes Adar II in a leap year; in an ordinary year, Adar I and Adar II are both Adar
function hmonthMatch(h0, h) {
  if (h0.m !== 12 && h0.m !== 13) return h.m === h0.m;
  const want = !isLeap(h.y) ? 12 : !isLeap(h0.y) ? 13 : h0.m;
  return h.m === want;
}
const eventsOn = rd => liveEvents().filter(e => occursOn(e, rd)).sort((a, b) => (a.allDay ? '' : a.start || '').localeCompare(b.allDay ? '' : b.start || ''));
const evTime = e => e.allDay ? 'All day' : e.start + (e.end ? '–' + e.end : '');
const evRepeats = e => (e.repeat && e.repeat !== 'none') || !!e.until;
// in words: when it happens
function whenSummary(e) {
  const names = l => l.length === 1 ? l[0] : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1];
  if (isOpen(e) && todoEvery(e)) {
    const r0 = /^\d{4}-\d\d-\d\d$/.test(e.date || '') ? rdOfIso(e.date) : todayRd(), from = r0 > todayRd() ? ', from ' + gDate(r0, { weekday: 'short', day: 'numeric', month: 'short' }) : '';
    const each = ' Each time, it stays on your list until you tick it or until it comes round again.';
    if (e.every === 'week') { const l = [...new Set(e.days || [])].sort(); return l.length ? (l.length === 7 ? 'Every day' : 'Every ' + names(l.map(d => WDAYS[d]))) + from + '.' + each : 'Choose the days of the week.'; }
    if (e.every === 'month') { const n = +e.mday || 1; return 'On the ' + n + ordinal(n) + ' of every month' + (n > 28 ? ' (on the last day, in a shorter month)' : '') + from + '.' + each; }
    const n = +e.hday || 1; return 'On day ' + n + ' (' + gematria(n) + ') of every Hebrew month' + (n === 30 ? ' (on the 29th, in a month of 29 days)' : '') + from + '.' + each;
  }
  if (isOpen(e)) {
    const d = openDoneIso(e), D = rd => gDate(rd, { weekday: 'short', day: 'numeric', month: 'short' });
    if (d) return 'Done on ' + D(rdOfIso(d)) + '.';
    const r0 = /^\d{4}-\d\d-\d\d$/.test(e.date || '') ? rdOfIso(e.date) : todayRd();
    return r0 > todayRd() ? 'From ' + D(r0) + ' it stays on your list every day until you tick it.' : 'It stays on your list every day until you tick it.';
  }
  if (!/^\d{4}-\d\d-\d\d$/.test(e.date || '')) return '';
  const r0 = rdOfIso(e.date), D = rd => gDate(rd, { weekday: 'short', day: 'numeric', month: 'short' }) + (gFromRd(rd).y !== gFromRd(todayRd()).y ? ' ' + gFromRd(rd).y : '');
  const u = e.until && e.until > e.date ? rdOfIso(e.until) : null, till = u ? ' until ' + D(u) : ', with no end';
  switch (e.repeat) {
    case 'daily': return 'Every day from ' + D(r0) + till + '.';
    case 'days': { const l = [...new Set(e.days || [])].sort(); return l.length ? (l.length === 7 ? 'Every day' : 'Every ' + names(l.map(d => WDAYS[d]))) + ' from ' + D(r0) + till + '.' : 'Choose the days of the week.'; }
    case 'weekly': return 'Every ' + WDAYS[dow(r0)] + ' from ' + D(r0) + till + '.';
    case 'monthly': return 'On the ' + gFromRd(r0).d + ordinal(gFromRd(r0).d) + ' of every month from ' + D(r0) + till + '.';
    case 'yearly': return 'Every year on ' + gDate(r0, { day: 'numeric', month: 'long' }) + (u ? till : '') + '.';
    case 'hebrew': return hebNote(e);
    default: return u ? 'Every day from ' + D(r0) + ' to ' + D(u) + ' (' + (u - r0 + 1) + ' days).' : 'Just on ' + D(r0) + '.';
  }
}
const ordinal = n => (n % 100 >= 11 && n % 100 <= 13) ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th';
// lines in a calendar day
const todoBox = (e, rd) => e.todo ? (ticked(isoOf(rd), 'todo-' + e.id) ? '☑ ' : '☐ ') : '';
// (a to-do without a date isn't in the grid: it's on the day's list)
const myEvLines = (rd, max = 3) => { const l = eventsOn(rd).filter(e => !isOpen(e)); return l.slice(0, max).map(e => `<span class="myev${e.todo ? ' todo' : ''}">${todoBox(e, rd)}${e.allDay ? '' : '<b>' + esc(e.start) + '</b> '}${txt(e.title)}</span>`).join('') + (l.length > max ? `<span class="myev more">+${l.length - max} more</span>` : ''); };
function myEvList(rd) {
  // the day's events, then its to-do list: לימוד יומי and your to-dos together, ticked here as on the checklist
  const evs = eventsOn(rd).filter(e => !e.todo), iso = isoOf(rd), items = dailyItems(rd), done = items.filter(i => i.done).length;
  return `<div class="myevs"><div class="myevh"><h4>Events</h4><button class="btn" data-evnew="${rd}">＋ Event</button></div>
    ${evs.length ? '<ul>' + evs.map(e => `<li><button class="myevrow" data-evopen="${esc(e.id)}" data-evrd="${rd}"><span class="t">${esc(evTime(e))}</span><span class="n">${txt(e.title)}</span>${evRepeats(e) ? `<span class="r" title="${esc(whenSummary(e))}">↻</span>` : ''}</button></li>`).join('') + '</ul>' : '<p class="small mute">No events.</p>'}
    <div class="myevh myevh2"><h4>To do <span class="small mute">${done} of ${items.length} done</span></h4><button class="btn" data-evnew="${rd}" data-evtodo>＋ To-do</button></div>
    <ul class="chk compact calchk">${items.map(i => chkItemHtml(i, iso, false)).join('')}</ul></div>`;
}
// the next events from today, for the Today page and the calendar
function upcoming(days = 14, max = 6) {
  const t = todayRd(), out = [];
  for (let rd = t; rd < t + days && out.length < max; rd++) for (const e of eventsOn(rd)) if (out.length < max) out.push([rd, e]);
  return out;
}
const upcomingHtml = () => { const u = upcoming(); return u.length ? `<section class="upc"><h3>Coming up</h3><ul>${u.map(([rd, e]) => `<li${e.todo ? ' class="evtodo-li"' : ''}>${e.todo ? tickBox(e, rd) : ''}<button class="myevrow" data-evopen="${esc(e.id)}" data-evrd="${rd}"><span class="t">${rd === todayRd() ? 'Today' : gDate(rd, { weekday: 'short', day: 'numeric', month: 'short' })} · ${e.todo ? 'To-do' : esc(evTime(e))}</span><span class="n">${txt(e.title)}</span></button></li>`).join('')}</ul></section>` : ''; };
// a to-do's box, to tick it right here (the same tick as on the לימוד יומי checklist for that day)
function tickBox(e, rd) {
  const iso = isoOf(rd), on = ticked(iso, 'todo-' + e.id);
  return `<button class="cbox evtick${on ? ' on' : ''}" data-tick="todo-${esc(e.id)}" data-iso="${iso}" aria-pressed="${on}" aria-label="${esc(e.title)}: ${on ? 'done' : 'not done'}">${on ? '✓' : ''}</button>`;
}

/* ----- the editor ----- */
let evDraft = null;
function openEvent(id, rd, todo) {
  const e = id ? EVENTS.find(x => x.id === id) : null;
  const d0 = rd != null ? rd : todayRd();
  // (a new to-do has no date: it stays on the list until it's ticked, unless you give it a date or a period)
  evDraft = e ? Object.assign({}, e) : { id: 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), title: '', date: isoOf(todo ? todayRd() : d0), open: !!todo, allDay: !!todo, start: '09:00', end: todo ? '' : '10:00', repeat: 'none', days: [dow(d0)], until: '', alert: todo ? -1 : 30, notes: '', todo: !!todo };
  if (evDraft.repeat === 'weekdays') Object.assign(evDraft, { repeat: 'days', days: [0, 1, 2, 3, 4, 5] });
  if (!Array.isArray(evDraft.days) || !evDraft.days.length) evDraft.days = [dow(rdOfIso(evDraft.date) || d0)];
  if (!evDraft.mday) evDraft.mday = gFromRd(rdOfIso(evDraft.date) || d0).d;
  if (!evDraft.hday) evDraft.hday = hebFromRd(rdOfIso(evDraft.date) || d0).d;
  const ev = todoEvery(evDraft);
  const occ = rd != null ? rd : rdOfIso(evDraft.date), what = evDraft.todo ? 'to-do' : 'event', td = evDraft.todo;
  openSheet(`<div class="sh-h"><div><h2 id="sheetT">${e ? (evDraft.todo ? 'To-do' : 'Event') : 'New ' + what}</h2></div>${closeX}</div>
    <form id="evform" class="evform" novalidate>
      <label>Title<input id="evTitle" value="${esc(evDraft.title)}" maxlength="120" required placeholder="${evDraft.todo ? 'What to do' : 'What’s happening'}"></label>
      <label class="tg evtodo"><input type="checkbox" id="evTodo" ${td ? 'checked' : ''}><span>${txt('A to-do: put it on the לימוד יומי checklist of each day it’s on')}</span></label>
      <div class="evrow"><label><span><span class="evfrom">${td ? 'Starts' : 'From'}</span> <span class="mute evopt" ${td ? '' : 'hidden'}>(optional)</span></span><input type="date" id="evDate" value="${td ? (evDraft.date > isoOf(todayRd()) ? esc(evDraft.date) : '') : esc(evDraft.date)}"${td ? ` min="${isoOf(todayRd())}"` : ''}></label>
        <label class="evsched" ${td ? 'hidden' : ''}><span>Until <span class="mute">(optional)</span></span><input type="date" id="evUntil" value="${esc(evDraft.until || '')}"></label></div>
      <p class="small mute evtodohint" ${td ? '' : 'hidden'}>A to-do stays on your list every day until you tick it. It can come back on days of the week or on a day of each month. To start it on a later day, choose the day.</p>
      <label class="evtodoonly" ${td ? '' : 'hidden'}>Comes back<select id="evEvery">${TODO_EVERY.map(([k, n]) => `<option value="${k}" ${ev === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="evtodoonly evmday" ${td && ev === 'month' ? '' : 'hidden'}>Day of the month<select id="evMday">${Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}" ${+evDraft.mday === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join('')}</select></label>
      <label class="evtodoonly evhday" ${td && ev === 'hmonth' ? '' : 'hidden'}>Day of the Hebrew month<select id="evHday">${Array.from({ length: 30 }, (_, i) => `<option value="${i + 1}" ${+evDraft.hday === i + 1 ? 'selected' : ''}>${gematria(i + 1)} · ${i + 1}</option>`).join('')}</select></label>
      <div class="evrow evtime" ${td ? 'hidden' : ''}><label class="tg"><input type="checkbox" id="evAll" ${evDraft.allDay ? 'checked' : ''}>All day</label></div>
      <div class="evrow evtime" id="evTimes" ${td || evDraft.allDay ? 'hidden' : ''}><label>Starts<input type="time" id="evStart" value="${esc(evDraft.start || '')}"></label><label>Ends<input type="time" id="evEnd" value="${esc(evDraft.end || '')}"></label></div>
      <label class="evsched" ${td ? 'hidden' : ''}>Repeats<select id="evRep">${REPEATS.map(([k, n]) => `<option value="${k}" ${evDraft.repeat === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <div class="evdays" id="evDays" role="group" aria-label="Days of the week" ${td ? (ev === 'week' ? '' : 'hidden') : evDraft.repeat === 'days' ? '' : 'hidden'}>${WDAYS.map((n, i) => `<label class="evday"><input type="checkbox" value="${i}" ${evDraft.days.includes(i) ? 'checked' : ''}>${n}</label>`).join('')}</div>
      <p class="small evwhen" id="evWhen">${esc(whenSummary(evDraft))}</p>
      <label class="evtime" ${td ? 'hidden' : ''}>Alert<select id="evAlert">${ALERTS.map(([k, n]) => `<option value="${k}" ${+evDraft.alert === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label>Notes<textarea id="evNotes" rows="3" maxlength="1000">${esc(evDraft.notes || '')}</textarea></label>
      <p class="amsg warn" id="evMsg" hidden></p>
      <div class="arow"><button class="btn pri" type="submit">Save</button>${e ? '<button class="btn" type="button" id="evDel">Delete</button>' : ''}</div>
      <div class="evphone evtime" ${td ? 'hidden' : ''}><p class="small"><b>Get a notification on your phone:</b> after saving, add the event to your phone’s calendar, which sends the alert.</p>
        <div class="arow"><button class="btn" type="button" data-evg="${occ}">Add to Google Calendar</button><button class="btn" type="button" data-evics>Download for any calendar (.ics)</button></div>
        <p class="small mute">On Android, Google Calendar uses its own default alert, so set the alert there if it differs. ${evDraft.repeat === 'hebrew' ? 'A Hebrew-date event goes to Google Calendar for one year at a time; the .ics file holds the next 20 years.' : ''}</p></div>
    </form>`);
  if (!e) setTimeout(() => { const t = $('#evTitle'); if (t) t.focus(); }, 30);
}
function hebNote(e) { if (e.repeat !== 'hebrew' || !e.date) return ''; const r = rdOfIso(e.date); return 'On ' + hebDM(r) + ' each year (next: ' + gDate(nextHebrew(e, todayRd()), { day: 'numeric', month: 'long', year: 'numeric' }) + ').'; }
function nextHebrew(e, from) { for (let rd = Math.max(from, rdOfIso(e.date)); rd < from + 400; rd++) if (occursOn(e, rd)) return rd; return rdOfIso(e.date); }
function readDraft() {
  const v = id => ($('#' + id) || {}).value;
  const todo = !!($('#evTodo') && $('#evTodo').checked);
  // a to-do starts on the day chosen (today or later), else on the day it started before (if that's past), else today;
  // it has no end date and no repeat
  const today = isoOf(todayRd()), was = evDraft.todo && /^\d{4}-\d\d-\d\d$/.test(evDraft.date || '') ? evDraft.date : '';
  let date = v('evDate') || '';
  if (todo) date = date && date > today ? date : was && was <= today && !date ? was : today;
  Object.assign(evDraft, { title: (v('evTitle') || '').trim(), todo, date, allDay: todo || $('#evAll').checked, start: v('evStart') || '', end: v('evEnd') || '', repeat: todo ? 'none' : v('evRep'),
    days: [...document.querySelectorAll('#evDays input:checked')].map(x => +x.value), until: todo ? '' : v('evUntil') || '', alert: todo ? -1 : +v('evAlert'), notes: (v('evNotes') || '').trim(),
    every: todo ? v('evEvery') || '' : '', mday: +v('evMday') || evDraft.mday, hday: +v('evHday') || evDraft.hday });
  if (!evDraft.every) delete evDraft.every;
  if (evDraft.until && evDraft.until <= evDraft.date) evDraft.until = '';
  if (todo) evDraft.open = true; else { delete evDraft.open; delete evDraft.done; }
  if (todoEvery(evDraft)) delete evDraft.done;   // (each time it comes back has its own tick)
  return evDraft;
}
function saveDraft() {
  const e = readDraft(), m = $('#evMsg');
  const bad = !e.title ? (e.todo ? 'Write what to do.' : 'Give the event a title.') : !/^\d{4}-\d\d-\d\d$/.test(e.date) ? 'Choose the date it starts.'
    : !e.allDay && !/^\d\d:\d\d$/.test(e.start) ? 'Choose a start time, or tick All day.' : (e.repeat === 'days' || todoEvery(e) === 'week') && !e.days.length ? 'Choose at least one day of the week.' : '';
  if (bad) { m.textContent = bad; m.hidden = false; return false; }
  if (e.repeat !== 'days' && todoEvery(e) !== 'week') delete e.days;
  if (todoEvery(e) !== 'month') delete e.mday;
  if (todoEvery(e) !== 'hmonth') delete e.hday;
  if (!e.allDay && e.end && e.end <= e.start) e.end = '';
  e.u = Date.now(); delete e.del;
  const i = EVENTS.findIndex(x => x.id === e.id); if (i < 0) EVENTS.push(Object.assign({}, e)); else EVENTS[i] = Object.assign({}, e);
  EVENTS = mergeEvents(EVENTS, []); saveEvents(); return true;
}
const afterEventChange = () => { if (typeof current === 'function') current(); };
// the parts of the form for how it repeats: an event's Repeats and days, or a to-do's Comes back and its day
function evRepeatParts() {
  const td = $('#evTodo').checked, every = td ? $('#evEvery').value : '';
  document.querySelectorAll('#evform .evtodoonly').forEach(x => { x.hidden = !td; });
  $('#evform .evmday').hidden = every !== 'month'; $('#evform .evhday').hidden = every !== 'hmonth';
  $('#evDays').hidden = td ? every !== 'week' : $('#evRep').value !== 'days';
}

/* ----- to the phone's calendar ----- */
const icsDate = (iso, hm) => iso.replace(/-/g, '') + (hm ? 'T' + hm.replace(':', '') + '00' : '');
const addMin = (hm, n) => { const t = (+hm.slice(0, 2)) * 60 + (+hm.slice(3)) + n; return pad2(Math.floor((t % 1440) / 60)) + ':' + pad2(t % 60); };
const nextIso = iso => isoOf(rdOfIso(iso) + 1);
const RRULE = { daily: 'FREQ=DAILY', weekdays: 'FREQ=WEEKLY;BYDAY=SU,MO,TU,WE,TH,FR', weekly: 'FREQ=WEEKLY', monthly: 'FREQ=MONTHLY', yearly: 'FREQ=YEARLY' };
const BYDAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
// a timed event over a period repeats daily; an all-day one is one long event (see icsEvent)
const ruleOf = e => e.repeat === 'days' ? 'FREQ=WEEKLY;BYDAY=' + [...new Set(e.days || [])].sort().map(d => BYDAY[d]).join(',') : (!e.repeat || e.repeat === 'none') && e.until && !e.allDay ? 'FREQ=DAILY' : RRULE[e.repeat];
const rrule = e => ruleOf(e) ? 'RRULE:' + ruleOf(e) + (e.until ? ';UNTIL=' + icsDate(e.until) + (e.allDay ? '' : 'T235959') : '') : '';
// the first day it happens (for days of the week, the first chosen day on or after the start)
const firstIso = e => { if (e.repeat !== 'days') return e.date; for (let rd = rdOfIso(e.date), k = 0; k < 7; k++, rd++) if (occursOn(e, rd)) return isoOf(rd); return e.date; };
const longAllDay = e => e.allDay && (!e.repeat || e.repeat === 'none') && e.until && e.until > e.date;
// Google Calendar's "new event" page, filled in (opens the app on Android)
function gcalUrl(e, occRd) {
  const date = e.repeat === 'hebrew' ? isoOf(nextHebrew(e, occRd != null ? occRd : todayRd())) : firstIso(e);
  const end = e.allDay ? icsDate(nextIso(longAllDay(e) ? e.until : date)) : icsDate(date, e.end || addMin(e.start, 60));
  const q = new URLSearchParams({ action: 'TEMPLATE', text: e.title, dates: (e.allDay ? icsDate(date) : icsDate(date, e.start)) + '/' + end, details: e.notes || '', ctz: P.loc.tz });
  if (rrule(e) && !longAllDay(e)) q.set('recur', rrule(e));
  return 'https://calendar.google.com/calendar/render?' + q.toString();
}
const icsText = s => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const fold = l => { const out = []; let s = l; while (s.length > 74) { out.push(s.slice(0, 74)); s = ' ' + s.slice(74); } out.push(s); return out.join('\r\n'); };
function icsEvent(e, date, uidSuffix) {
  const L2 = ['BEGIN:VEVENT', 'UID:' + e.id + (uidSuffix || '') + '@zmanim', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''), 'SUMMARY:' + icsText(e.title)];
  if (e.allDay) L2.push('DTSTART;VALUE=DATE:' + icsDate(date), 'DTEND;VALUE=DATE:' + icsDate(nextIso(!uidSuffix && longAllDay(e) ? e.until : date)));
  else L2.push(`DTSTART;TZID=${P.loc.tz}:${icsDate(date, e.start)}`, `DTEND;TZID=${P.loc.tz}:${icsDate(date, e.end || addMin(e.start, 60))}`);
  if (!uidSuffix && rrule(e) && !longAllDay(e)) L2.push(rrule(e));
  if (e.notes) L2.push('DESCRIPTION:' + icsText(e.notes));
  if (+e.alert >= 0) L2.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsText(e.title), 'TRIGGER:' + (e.allDay ? (+e.alert >= 1440 ? '-PT15H' : 'PT9H') : '-PT' + (+e.alert) + 'M'), 'END:VALARM');
  L2.push('END:VEVENT'); return L2;
}
function icsFor(list) {
  const out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//zmanim//rafidavidneville-code//EN', 'CALSCALE:GREGORIAN'];
  for (const e of list) {
    if (e.repeat === 'hebrew') { let rd = nextHebrew(e, Math.max(todayRd(), rdOfIso(e.date))); for (let k = 0; k < 20; k++) { out.push(...icsEvent(e, isoOf(rd), '-' + isoOf(rd))); rd = nextHebrew(e, rd + 300); } }
    else out.push(...icsEvent(e, firstIso(e)));
  }
  out.push('END:VCALENDAR'); return out.map(fold).join('\r\n') + '\r\n';
}
async function downloadIcs(list, name) {
  const text = icsFor(list);
  // inside the claude.ai preview a page may save a file only through the platform's downloads capability
  if (window.claude && typeof window.claude.use === 'function') {
    let dl = null; try { dl = await window.claude.use('downloads'); } catch (e) {}
    if (dl) { try { await dl.save({ filename: name || 'events.ics', data: text }); } catch (e) { if (!e || e.code !== 'declined') zToast('This preview couldn’t save the file. Open the website to download it.'); } return; }
  }
  const blob = new Blob([text], { type: 'text/calendar;charset=utf-8' }), a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name || 'events.ics'; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.evnew != null) openEvent(null, +d.evnew, 'evtodo' in d);
  else if (d.evopen) openEvent(d.evopen, d.evrd != null ? +d.evrd : null);
  else if (b.id === 'evDel') { const ev = EVENTS.find(x => x.id === evDraft.id); if (ev) { ev.del = 1; ev.u = Date.now(); saveEvents(); } closeSheet(); afterEventChange(); zToast(evDraft.todo ? 'To-do deleted' : 'Event deleted'); }
  else if (d.evg != null) { if (!saveDraft()) return; window.open(gcalUrl(evDraft, +d.evg), '_blank', 'noopener'); afterEventChange(); }
  else if ('evics' in d) { if (!saveDraft()) return; downloadIcs([evDraft], (evDraft.title.replace(/[^\w\u0590-\u05ff -]+/g, '').trim() || 'event') + '.ics'); afterEventChange(); }
  else if ('evexport' in d) { const l = liveEvents().filter(e => !isOpen(e)); if (!l.length) { zToast('No events yet'); return; } downloadIcs(l, 'my-events.ics'); }
});
document.addEventListener('submit', e => { if (e.target.id !== 'evform') return; e.preventDefault(); if (saveDraft()) { closeSheet(); afterEventChange(); if (typeof refreshDaily === 'function') refreshDaily(); zToast(evDraft.todo ? 'To-do saved: it’s on לימוד יומי for the day' : 'Event saved'); } });
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'evAll') { const x = $('#evTimes'); if (x) x.hidden = t.checked; }
  if (t.id === 'evTodo') {
    const h = $('#sheetT'); if (h) h.textContent = /^New/.test(h.textContent) ? 'New ' + (t.checked ? 'to-do' : 'event') : t.checked ? 'To-do' : 'Event';
    // a to-do has no time and no alert
    document.querySelectorAll('#evform .evtime').forEach(x => { x.hidden = t.checked; });
    // a to-do: only an optional start day (today or later); no end date and no repeat
    const f = $('#evform .evfrom'), o = $('#evform .evopt'), hint = $('#evform .evtodohint'), dt = $('#evDate');
    if (f) f.textContent = t.checked ? 'Starts' : 'From'; if (o) o.hidden = !t.checked; if (hint) hint.hidden = !t.checked;
    document.querySelectorAll('#evform .evsched').forEach(x => { x.hidden = t.checked; });
    if (t.checked) { dt.min = isoOf(todayRd()); if (dt.value && dt.value <= dt.min) dt.value = ''; }
    else { dt.removeAttribute('min'); if (!dt.value) dt.value = isoOf(todayRd()); }
    if (!t.checked) { const x = $('#evTimes'); if (x) x.hidden = $('#evAll').checked; }
  }
  if (/^ev(Todo|Rep|Every)$/.test(t.id)) evRepeatParts();
  if (evDraft && t.closest && t.closest('#evform') && /^ev(Rep|Date|Until|Todo|Every|Mday|Hday)$|^$/.test(t.id)) { readDraft(); const w = $('#evWhen'); if (w) w.textContent = whenSummary(evDraft); }
});
