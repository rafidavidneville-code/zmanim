
/* ---------- your own calendar events ----------
   EVENTS: [{ id, title, date: 'YYYY-MM-DD', allDay, start: 'HH:MM', end: 'HH:MM', repeat, until, alert, notes, todo, u, del }]
   todo: a to-do, which also goes on that day's לימוד יומי checklist (ticked there like the rest, key 'todo-<id>').
   repeat: none | daily | weekdays | weekly | monthly | yearly | hebrew (every year on the same Hebrew date: birthdays,
   yahrzeits). alert: minutes before (−1 = none; all-day events: before 09:00 that day).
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
const REPEATS = [['none', 'Does not repeat'], ['daily', 'Every day'], ['weekdays', 'Every weekday (Sun–Fri)'], ['weekly', 'Every week'], ['monthly', 'Every month'], ['yearly', 'Every year'], ['hebrew', 'Every year on the Hebrew date']];
const ALERTS = [[-1, 'No alert'], [0, 'At the time'], [5, '5 minutes before'], [10, '10 minutes before'], [15, '15 minutes before'], [30, '30 minutes before'], [60, '1 hour before'], [120, '2 hours before'], [1440, '1 day before']];
// does the event happen on day rd?
function occursOn(e, rd) {
  const r0 = rdOfIso(e.date); if (rd < r0 || (e.until && rd > rdOfIso(e.until))) return false;
  if (rd === r0) return true;
  const g0 = gFromRd(r0), g = gFromRd(rd);
  switch (e.repeat) {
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
// lines in a calendar day
const todoBox = (e, rd) => e.todo ? (ticked(isoOf(rd), 'todo-' + e.id) ? '☑ ' : '☐ ') : '';
const myEvLines = (rd, max = 3) => { const l = eventsOn(rd); return l.slice(0, max).map(e => `<span class="myev${e.todo ? ' todo' : ''}">${todoBox(e, rd)}${e.allDay ? '' : '<b>' + esc(e.start) + '</b> '}${txt(e.title)}</span>`).join('') + (l.length > max ? `<span class="myev more">+${l.length - max} more</span>` : ''); };
function myEvList(rd) {
  const l = eventsOn(rd);
  return `<div class="myevs"><div class="myevh"><h4>Your events and to-dos</h4><span class="arow"><button class="btn" data-evnew="${rd}">＋ Event</button><button class="btn" data-evnew="${rd}" data-evtodo>＋ To-do</button></span></div>
    ${l.length ? '<ul>' + l.map(e => `<li><button class="myevrow" data-evopen="${esc(e.id)}" data-evrd="${rd}"><span class="t">${e.todo ? todoBox(e, rd) + (e.allDay ? 'To-do' : esc(e.start)) : esc(evTime(e))}</span><span class="n">${txt(e.title)}</span>${e.repeat && e.repeat !== 'none' ? '<span class="r" title="Repeats">↻</span>' : ''}</button></li>`).join('') + '</ul>' : '<p class="small mute">Nothing planned.</p>'}</div>`;
}
// the next events from today, for the Today page and the calendar
function upcoming(days = 14, max = 6) {
  const t = todayRd(), out = [];
  for (let rd = t; rd < t + days && out.length < max; rd++) for (const e of eventsOn(rd)) if (out.length < max) out.push([rd, e]);
  return out;
}
const upcomingHtml = () => { const u = upcoming(); return u.length ? `<section class="upc"><h3>Coming up</h3><ul>${u.map(([rd, e]) => `<li><button class="myevrow" data-evopen="${esc(e.id)}" data-evrd="${rd}"><span class="t">${rd === todayRd() ? 'Today' : gDate(rd, { weekday: 'short', day: 'numeric', month: 'short' })} · ${esc(evTime(e))}</span><span class="n">${txt(e.title)}</span></button></li>`).join('')}</ul></section>` : ''; };

/* ----- the editor ----- */
let evDraft = null;
function openEvent(id, rd, todo) {
  const e = id ? EVENTS.find(x => x.id === id) : null;
  evDraft = e ? Object.assign({}, e) : { id: 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), title: '', date: isoOf(rd != null ? rd : todayRd()), allDay: !!todo, start: '09:00', end: todo ? '' : '10:00', repeat: 'none', until: '', alert: todo ? -1 : 30, notes: '', todo: !!todo };
  const occ = rd != null ? rd : rdOfIso(evDraft.date), what = evDraft.todo ? 'to-do' : 'event';
  openSheet(`<div class="sh-h"><div><h2 id="sheetT">${e ? (evDraft.todo ? 'To-do' : 'Event') : 'New ' + what}</h2></div>${closeX}</div>
    <form id="evform" class="evform" novalidate>
      <label>Title<input id="evTitle" value="${esc(evDraft.title)}" maxlength="120" required placeholder="${evDraft.todo ? 'What to do' : 'What’s happening'}"></label>
      <label class="tg evtodo"><input type="checkbox" id="evTodo" ${evDraft.todo ? 'checked' : ''}>${txt('A to-do: put it on the לימוד יומי checklist for the day')}</label>
      <div class="evrow"><label>Date<input type="date" id="evDate" value="${esc(evDraft.date)}" required></label>
        <label class="tg"><input type="checkbox" id="evAll" ${evDraft.allDay ? 'checked' : ''}>All day</label></div>
      <div class="evrow" id="evTimes" ${evDraft.allDay ? 'hidden' : ''}><label>Starts<input type="time" id="evStart" value="${esc(evDraft.start || '')}"></label><label>Ends<input type="time" id="evEnd" value="${esc(evDraft.end || '')}"></label></div>
      <div class="evrow"><label>Repeats<select id="evRep">${REPEATS.map(([k, n]) => `<option value="${k}" ${evDraft.repeat === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        <label>Until<input type="date" id="evUntil" value="${esc(evDraft.until || '')}"></label></div>
      <p class="small mute" id="evHeb">${esc(hebNote(evDraft))}</p>
      <label>Alert<select id="evAlert">${ALERTS.map(([k, n]) => `<option value="${k}" ${+evDraft.alert === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label>Notes<textarea id="evNotes" rows="3" maxlength="1000">${esc(evDraft.notes || '')}</textarea></label>
      <p class="amsg warn" id="evMsg" hidden></p>
      <div class="arow"><button class="btn pri" type="submit">Save</button>${e ? '<button class="btn" type="button" id="evDel">Delete</button>' : ''}</div>
      <div class="evphone"><p class="small"><b>Get a notification on your phone:</b> after saving, add the event to your phone’s calendar, which sends the alert.</p>
        <div class="arow"><button class="btn" type="button" data-evg="${occ}">Add to Google Calendar</button><button class="btn" type="button" data-evics>Download for any calendar (.ics)</button></div>
        <p class="small mute">On Android, Google Calendar uses its own default alert, so set the alert there if it differs. ${evDraft.repeat === 'hebrew' ? 'A Hebrew-date event goes to Google Calendar for one year at a time; the .ics file holds the next 20 years.' : ''}</p></div>
    </form>`);
  if (!e) setTimeout(() => { const t = $('#evTitle'); if (t) t.focus(); }, 30);
}
function hebNote(e) { if (e.repeat !== 'hebrew' || !e.date) return ''; const r = rdOfIso(e.date); return 'On ' + hebDM(r) + ' each year (next: ' + gDate(nextHebrew(e, todayRd()), { day: 'numeric', month: 'long', year: 'numeric' }) + ').'; }
function nextHebrew(e, from) { for (let rd = Math.max(from, rdOfIso(e.date)); rd < from + 400; rd++) if (occursOn(e, rd)) return rd; return rdOfIso(e.date); }
function readDraft() {
  const v = id => ($('#' + id) || {}).value;
  Object.assign(evDraft, { title: (v('evTitle') || '').trim(), todo: !!($('#evTodo') && $('#evTodo').checked), date: v('evDate'), allDay: $('#evAll').checked, start: v('evStart') || '', end: v('evEnd') || '', repeat: v('evRep'), until: v('evUntil') || '', alert: +v('evAlert'), notes: (v('evNotes') || '').trim() });
  if (evDraft.until && evDraft.until < evDraft.date) evDraft.until = '';
  return evDraft;
}
function saveDraft() {
  const e = readDraft(), m = $('#evMsg');
  if (!e.title || !/^\d{4}-\d\d-\d\d$/.test(e.date) || (!e.allDay && !/^\d\d:\d\d$/.test(e.start))) { m.textContent = !e.title ? (e.todo ? 'Write what to do.' : 'Give the event a title.') : !e.allDay ? 'Choose a date and a start time.' : 'Choose a date.'; m.hidden = false; return false; }
  if (!e.allDay && e.end && e.end <= e.start) e.end = '';
  e.u = Date.now(); delete e.del;
  const i = EVENTS.findIndex(x => x.id === e.id); if (i < 0) EVENTS.push(Object.assign({}, e)); else EVENTS[i] = Object.assign({}, e);
  EVENTS = mergeEvents(EVENTS, []); saveEvents(); return true;
}
const afterEventChange = () => { if (typeof current === 'function') current(); };

/* ----- to the phone's calendar ----- */
const icsDate = (iso, hm) => iso.replace(/-/g, '') + (hm ? 'T' + hm.replace(':', '') + '00' : '');
const addMin = (hm, n) => { const t = (+hm.slice(0, 2)) * 60 + (+hm.slice(3)) + n; return pad2(Math.floor((t % 1440) / 60)) + ':' + pad2(t % 60); };
const nextIso = iso => isoOf(rdOfIso(iso) + 1);
const RRULE = { daily: 'FREQ=DAILY', weekdays: 'FREQ=WEEKLY;BYDAY=SU,MO,TU,WE,TH,FR', weekly: 'FREQ=WEEKLY', monthly: 'FREQ=MONTHLY', yearly: 'FREQ=YEARLY' };
const rrule = e => RRULE[e.repeat] ? 'RRULE:' + RRULE[e.repeat] + (e.until ? ';UNTIL=' + icsDate(e.until) + (e.allDay ? '' : 'T235959') : '') : '';
// Google Calendar's "new event" page, filled in (opens the app on Android)
function gcalUrl(e, occRd) {
  const date = e.repeat === 'hebrew' ? isoOf(nextHebrew(e, occRd != null ? occRd : todayRd())) : e.date;
  const end = e.allDay ? icsDate(nextIso(date)) : icsDate(date, e.end || addMin(e.start, 60));
  const q = new URLSearchParams({ action: 'TEMPLATE', text: e.title, dates: (e.allDay ? icsDate(date) : icsDate(date, e.start)) + '/' + end, details: e.notes || '', ctz: P.loc.tz });
  if (rrule(e)) q.set('recur', rrule(e));
  return 'https://calendar.google.com/calendar/render?' + q.toString();
}
const icsText = s => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const fold = l => { const out = []; let s = l; while (s.length > 74) { out.push(s.slice(0, 74)); s = ' ' + s.slice(74); } out.push(s); return out.join('\r\n'); };
function icsEvent(e, date, uidSuffix) {
  const L2 = ['BEGIN:VEVENT', 'UID:' + e.id + (uidSuffix || '') + '@zmanim', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''), 'SUMMARY:' + icsText(e.title)];
  if (e.allDay) L2.push('DTSTART;VALUE=DATE:' + icsDate(date), 'DTEND;VALUE=DATE:' + icsDate(nextIso(date)));
  else L2.push(`DTSTART;TZID=${P.loc.tz}:${icsDate(date, e.start)}`, `DTEND;TZID=${P.loc.tz}:${icsDate(date, e.end || addMin(e.start, 60))}`);
  if (!uidSuffix && rrule(e)) L2.push(rrule(e));
  if (e.notes) L2.push('DESCRIPTION:' + icsText(e.notes));
  if (+e.alert >= 0) L2.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsText(e.title), 'TRIGGER:' + (e.allDay ? (+e.alert >= 1440 ? '-PT15H' : 'PT9H') : '-PT' + (+e.alert) + 'M'), 'END:VALARM');
  L2.push('END:VEVENT'); return L2;
}
function icsFor(list) {
  const out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//zmanim//rafidavidneville-code//EN', 'CALSCALE:GREGORIAN'];
  for (const e of list) {
    if (e.repeat === 'hebrew') { let rd = nextHebrew(e, Math.max(todayRd(), rdOfIso(e.date))); for (let k = 0; k < 20; k++) { out.push(...icsEvent(e, isoOf(rd), '-' + isoOf(rd))); rd = nextHebrew(e, rd + 300); } }
    else out.push(...icsEvent(e, e.date));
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
  else if ('evexport' in d) { const l = liveEvents(); if (!l.length) { zToast('No events yet'); return; } downloadIcs(l, 'my-events.ics'); }
});
document.addEventListener('submit', e => { if (e.target.id !== 'evform') return; e.preventDefault(); if (saveDraft()) { closeSheet(); afterEventChange(); if (typeof refreshDaily === 'function') refreshDaily(); zToast(evDraft.todo ? 'To-do saved: it’s on לימוד יומי for the day' : 'Event saved'); } });
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'evAll') { const x = $('#evTimes'); if (x) x.hidden = t.checked; }
  if (t.id === 'evTodo') { const h = $('#sheetT'); if (h) h.textContent = /^New/.test(h.textContent) ? 'New ' + (t.checked ? 'to-do' : 'event') : t.checked ? 'To-do' : 'Event'; }
  if ((t.id === 'evRep' || t.id === 'evDate') && evDraft) { readDraft(); const h = $('#evHeb'); if (h) h.textContent = hebNote(evDraft); }
});
