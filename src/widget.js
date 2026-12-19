/* ---------- what the home-screen widgets show (the Android widgets app, and Scriptable on an iPad) ----------
   The widgets don't run the zmanim engine. This page works out what they show for the next 30 days, with your choices
   and a device's location: the day's zmanim (one line per time, as on the Today page), the calendar (the day's holidays,
   candle lighting, fasts and your own events) and לימוד יומי. It keeps that in your account at
   users/<uid>/zmanim/widget ({ json: "{ data, t }" }) for Android, and widget-ios for an iPad or iPhone, where the
   widgets read it, with the checklist's ticks (which the widgets can also change).
   Each copy is for its device's place (kept in it as loc), and the app on any device keeps both up to date: whenever
   something in them changes (an event, a to-do, a setting), it works out its own device's copy with its location, and
   the other device's copy with the place saved in it — so a widget shows a change made on another device without the
   app being opened on its own device. A computer brings both up to date but never gives one its own location. */
const WIDGET_DAYS = 30;   // full days (zmanim, the sun, לימוד יומי) from today; the calendar's days cover this month and the next
const widgetDevice = () => { try { return standalone() || matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } };
// one day, as the widgets draw it (format 2):
//   z: [[names, opinions, time, ms, special]] — one entry per box of the Today page (zmanim at the same minute share it)
//   chips: [[text, red]] — Shabbat, chagim, fasts (red, as on the Today page) and the like
//   times: [[label, time]] — the calendar's times (candles, מוצאי שבת, fasts …); mine: [[time, title, to-do's key]] — your events
//   limud: [[key, Hebrew name, what to learn]] and the day's to-dos [['todo-<id>', title, time · notes, 1]] (a to-do
//   without a date adds its first day: [… , 1, 'YYYY-MM-DD'], and a widget leaves it out once ticked on an earlier day)
//   sun: the sun's height every 15 minutes from midnight to midnight (97 values, tenths of a degree), for the sun chart
//   sky: [midnight, next midnight, sunrise, sunset, midday, עלות 16.1°, צאת 8.5°] (ms, null if none) — the sky's colours
//   skyT: [הנץ, חצות, שקיעה] as the Today page writes them
// and shabbat: [{ iso, fri, title, he, date, fd, sd, cand: [time, how], ss, end: [time, opinion, name], more, after, other }]
//   — each week's Shabbat times here, for the שבת widget
function widgetDay(rd, full = true) {
  const iso = isoOf(rd), groups = full ? rowsFor(rd, false) : [], ev = eventsFor(rd, P.israel);
  const z = groups.filter(g => isFinite(g.t)).map(g => [g.items.map(r => r.nm).join(' · '), g.items.map(r => r.op).join(' · '), fmtT(g.t, g.r), rT(g.t, g.r), g.items.some(r => r.spec || r.tags.length) ? 1 : 0]);
  const chips = ev.map(e => [e.heShort || e.he, ['yt', 'major', 'fast', 'chag', 'erev'].includes(e.type) ? 1 : 0]);
  if (dow(rd) === 6) { const al = aliyahFor(rd); chips.unshift([al && al.parts.length ? 'שבת פרשת ' + al.parts.map(p => p.he).join('־') : 'שבת', 1]); }
  if (ev.omer) chips.push(['ספירת העומר הלילה: ' + ev.omer, 0]);
  // (a to-do carries its key, so a widget can draw its box from the ticks as they are now)
  const mine = eventsOn(rd).filter(e => !isOpen(e)).map(e => e.todo ? [e.allDay ? '' : e.start || '', (ticked(iso, 'todo-' + e.id) ? '☑ ' : '☐ ') + (e.title || ''), 'todo-' + e.id] : [e.allDay ? '' : e.start || '', e.title || '']);
  const limud = !full ? [] : dailyItems(rd).map(it => {
    const line = it.k === 'cards' && rd !== todayRd() ? (it.he === 'כרטיסיות' ? 'Hebrew flashcards' : it.en) : it.lines.map(l => [l.he, l.en].filter(Boolean).join(' · ')).join(' · ');
    // (a to-do without a date also carries its first day: a widget leaves it out once it's been ticked on an earlier day)
    return it.todo ? (isOpen(it.todo) ? [it.k, it.he, line, 1, it.todo.date] : [it.k, it.he, line, 1]) : [it.k, it.he, line];
  });
  return { iso, date: gDate(rd, { weekday: 'short', day: 'numeric', month: 'short' }), wd: gDate(rd, { weekday: 'short' }), dn: gFromRd(rd).d, mon: gDate(rd, { month: 'short' }),
    he: hebFull(rd), hdm: hebDM(rd), chips, times: cellTimeList(rd), mine, ...(full ? { z, limud, ...widgetSky(rd) } : {}) };
}
function widgetSky(rd) {
  const c = dayCtx(rd), a = localMidnight(rd), b = localMidnight(rd + 1), { lat, lng } = P.loc, ms = t => isFinite(t) ? Math.round(t) : null;
  const sun = []; for (let i = 0; i <= 96; i++) sun.push(Math.round(sunAltitude(a + (b - a) * i / 96, lat, lng) * 10));
  return { sun, sky: [a, b, ms(c.sr), ms(c.ss), ms(c.noon), ms(c.dawn(16.1)), ms(c.dusk(8.5))],
    skyT: [isFinite(c.sr) ? fmtT(c.sr, 'c') : '', isFinite(c.noon) ? fmtT(c.noon) : '', isFinite(c.ss) ? fmtT(c.ss, 'f') : ''] };
}
function widgetData() {
  // the calendar widgets show this week (from Sunday) and this month as a grid, so the days start at the 1st of the
  // month (or this week's Sunday, if earlier) and run to the end of next month; days before today and after the next
  // 30 carry only what the calendar needs
  const t0 = todayRd(), g = gFromRd(t0), from = Math.min(rdFromG(g.y, g.m, 1), t0 - dow(t0));
  const to = Math.max(t0 + WIDGET_DAYS, rdFromG(g.m === 12 ? g.y + 1 : g.y, g.m === 12 ? 2 : g.m === 11 ? 1 : g.m + 2, 1)), days = [];
  for (let rd = from; rd < to; rd++) days.push(widgetDay(rd, rd >= t0 && rd < t0 + WIDGET_DAYS));
  // each week's Shabbat times, here (for the שבת widget, which moves on to the next week on Sunday)
  const shabbat = [];
  for (let rd = t0 + (6 - dow(t0)); rd < to; rd += 7) {
    const T = shabbatTimes(rd, null), ch = widgetDay(rd, false).chips || [];
    shabbat.push({ iso: isoOf(rd), fri: isoOf(rd - 1), title: ch.length ? ch[0][0] : 'שבת', he: hebDM(rd), date: (gFromRd(rd - 1).m === gFromRd(rd).m ? gFromRd(rd - 1).d : gDate(rd - 1, { day: 'numeric', month: 'short' })) + '–' + gDate(rd, { day: 'numeric', month: 'short' }),
      fd: gDate(rd - 1, { weekday: 'short', day: 'numeric', month: 'short' }), sd: gDate(rd, { weekday: 'short', day: 'numeric', month: 'short' }),
      cand: T.cand ? [T.cand.t, T.cand.op] : null, ss: T.ss, end: T.end ? [T.end.t, T.end.op, T.end.nm] : null, more: T.more.map(m => [m.t, m.op]), after: T.after ? [T.after.t, T.after.op] : null,
      other: ch.slice(1).map(c => c[0]) });
  }
  const { name, lat, lng, elev, tz } = P.loc;
  return { v: 2, loc: { name: name || '', lat, lng, elev: +elev || 0, tz }, tz: P.loc.tz, place: P.loc.name || '', h24: !!P.h24, israel: !!P.israel, scheme: P.scheme, days, shabbat };
}
// An iPad or iPhone keeps its own copy (widget-ios), and an Android phone the one the Android widgets read (widget),
// so each device's widgets show the times and place of that device, not of whichever device was used last
const appleDevice = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const widgetDoc = () => appleDevice() ? 'widget-ios' : 'widget';
// The place a copy was worked out for: { loc, il } for atPlace() (print.js), or null if it isn't known. A copy saved
// before copies kept their place is matched by its place's name to this device's place or to one of your places.
function widgetPlaceOf(d) {
  if (!d) return null;
  let loc = d.loc;
  if (!loc) {
    const l = [P.loc, ...(P.places || [])].find(x => x && (x.name || '') === (d.place || '') && x.tz === d.tz);
    if (!l) return null;
    loc = { name: l.name || '', lat: l.lat, lng: l.lng, elev: +l.elev || 0, tz: l.tz };
  }
  if (!isFinite(loc.lat) || !isFinite(loc.lng) || !validTz(loc.tz)) return null;
  // Israel or not: as set here, unless that device is on the other side of the border
  const there = inIsrael(loc.lat, loc.lng);
  return { loc, il: there === inIsrael(P.loc.lat, P.loc.lng) ? !!P.israel : there };
}
// called at the end of each sync; remote = the account's documents
async function pushWidget(remote) {
  if (!ACCT.main) return;
  const own = widgetDevice() ? widgetDoc() : null;
  for (const name of ['widget', 'widget-ios']) {
    const doc = remote && remote[name], d = doc && doc.data;
    let data = null;
    if (name === own) data = widgetData();
    else { const pl = widgetPlaceOf(d); if (pl) data = atPlace(pl, widgetData); }
    if (!data || (d && JSON.stringify(d) === JSON.stringify(data))) continue;
    // the other device's copy only if it hasn't changed since it was read (that device may have just saved its new place)
    const pre = name === own ? null : doc._u;
    try { await cloudPush(name, { data, t: Date.now() }, pre); if (name !== own) widgetRetry = 0; }
    catch (e) {
      if (e.message === 'RETRY') await cloudPush(name, { data, t: Date.now() }, pre);
      else if (name === own) throw e;
      // the other device's copy changed meanwhile: read it again and bring it up to date in a few seconds (twice at most)
      else if (widgetRetry++ < 2) setTimeout(() => cloudSync(true), 4000);
    }
  }
}
let widgetRetry = 0;

/* ----- the page that explains the widgets (#widgets) ----- */
const APK = 'https://github.com/rafidavidneville-code/zmanim/releases/latest/download/zmanim-widgets.apk';
function renderWidgets() {
  const signed = !!ACCT.main;
  $('#v-widgets').innerHTML = `<h1>Widgets for your home screen</h1>
    <p>Five widgets, each in the sizes where all of it fits: ${txt('זמנים')} (every זמן of the day, the next one in bold: large), ${txt('שבת')} (this week’s Shabbat times — candle lighting, sunset and the end of Shabbat — moving on to the next week every Sunday: small or medium), ${txt('חודש')} (the month laid out like a calendar: medium or larger), ${txt('לימוד יומי')} (the whole checklist with your to-dos: medium or larger) and ${txt('השמש')} (the sun chart from the Today page: any size; on Android tap the chart to move the sun, or ◀ Now ▶ to step between zmanim; on an iPad, tapping a part of the day opens the app’s chart at that moment). They show what this app keeps in your account, so ${signed ? 'open the app on your phone or tablet now and then (it saves the next 30 days each time, with your location and choices).' : '<b>sign in first</b>: <button class="linkbtn" id="wSign">Sign in</button>. Then open the app on your phone or tablet now and then; it saves the next 30 days each time.'}
      Each device’s widgets show the place and times of that device, from this app on it: on an iPad, open this app on the iPad with current location on to get your neighbourhood’s times there.
      A tick anywhere reaches the others by itself: this app picks it up within 20 seconds, the Android widgets within a few minutes of using the phone, and the iPad widgets when iPadOS next refreshes them (usually within minutes).</p>
    <section class="wsec"><h2>Android</h2>
      <p>Chrome can’t put a web app’s widgets on the home screen, so they come in a small app of their own.</p>
      <ol><li><a href="${APK}">Download the widgets app</a> (zmanim-widgets.apk) and open it. Android will ask you to allow Chrome to install apps: allow it, then tap Install.</li>
        <li>Open <b>Zmanim widgets</b> and sign in with this account.</li>
        <li>Tap “Add” for each widget you want (or long-press the home screen → Widgets → Zmanim widgets).</li></ol>
      <p class="small mute">Tapping a widget opens this app (if it’s installed); tapping an item of ${txt('לימוד יומי')} ticks it.</p></section>
    <section class="wsec"><h2>iPad and iPhone</h2>
      <p>Apple lets only real apps add widgets. The free <a href="https://apps.apple.com/app/scriptable/id1405459188" target="_blank" rel="noopener">Scriptable</a> app can run a small script as a widget. You set it up once: after that the script keeps itself up to date from this site.</p>
      <ol><li>Install <b>Scriptable</b> from the App Store.</li>
        <li><button class="btn" id="wCopy">Copy the widget script</button>
          <div class="small mute">If it says it couldn’t copy: <a href="${SITE}zmanim/widgets/scriptable.js" target="_blank" rel="noopener">open the script</a>, press and hold on the text, tap <b>Select All</b>, then <b>Copy</b>.</div></li>
        <li>Open Scriptable. <b>If you already have a script called Zmanim, delete it first</b> (press and hold it → Delete). Pasting into the old script leaves two copies in it, and Scriptable then says “SyntaxError”.</li>
        <li>Tap <b>+</b> at the top right. Tap once in the empty page and tap <b>Paste</b>. Scroll to the bottom: the very last line should be <code>// end of the Zmanim widget script</code>. If it isn’t, the copy was cut short: delete the script and paste again.</li>
        <li>Tap the name at the top (“Untitled Script”), type <b>Zmanim</b>, and tap <b>Done</b>.</li>
        <li>Tap <b>▶</b> at the bottom right and sign in with this account.</li>
        <li>Running it also makes a script for each widget: <b>Zmanim</b> (every זמן: Large or Extra Large), <b>Zmanim – שבת</b> (Small or Medium), <b>Zmanim – month</b> (Medium or larger), <b>Zmanim – לימוד יומי</b> (Medium or larger) and <b>Zmanim – sun</b> (any size). A widget put in a size too small for all of it says which sizes to use. From then on the scripts keep themselves up to date: nothing more to paste.</li>
        <li>Add a widget: on the home screen press and hold an empty spot → <b>Edit</b> → <b>Add Widget</b> → <b>Scriptable</b> → pick a size → <b>Add Widget</b>. Then press and hold the new widget → <b>Edit Widget</b> → <b>Script</b>, and pick the one you want from the list. Add a widget for each one you want; nothing needs typing.</li></ol>
      <p class="small mute">Tapping a widget opens the website in Safari: iPadOS always opens Scriptable first for a moment (that is the flash of Scriptable you may see), and doesn’t let a widget, or one web app, open another home-screen web app. Leave Scriptable on its list of scripts, not in a script, and the moment shows the list instead of code. Inside the installed זמנים app, though, the Tanach Reader and the Verb Atlas open in the app itself. In the ${txt('לימוד יומי')} widget, medium or larger, tapping an item ticks it.</p></section>`;
  // fetch the script now, so the Copy button can copy it straight away (Safari only copies during the tap itself)
  wScript = null;
  fetch('widgets/scriptable.js', { cache: 'no-cache' }).then(r => r.ok ? r.text() : null).then(t => { if (t && t.trimEnd().endsWith('// end of the Zmanim widget script')) wScript = t; }).catch(() => {});
}
let wScript = null;
// copy with a hidden text box, the old way (works during a tap where the clipboard API isn't allowed)
function copyOld(t) {
  const ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
  document.body.appendChild(ta); ta.focus(); ta.select(); ta.setSelectionRange(0, t.length);
  let ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
  ta.remove(); return ok;
}
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'wSign') openAcct();
  if (b.id === 'wCopy') {
    const done = t => zToast('Copied the whole script (' + t.split('\n').length + ' lines). Now paste it into a new, empty script in Scriptable.');
    const fail = () => zToast('Couldn’t copy it here: tap “open the script” just below, then Select All and Copy.');
    if (wScript) {
      const t = wScript;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(() => done(t), () => copyOld(t) ? done(t) : fail());
      else if (copyOld(t)) done(t); else fail();
    } else if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
      // not fetched yet: Safari lets the copy wait for the download if it's handed over during the tap
      const p = fetch('widgets/scriptable.js', { cache: 'no-cache' }).then(r => r.text());
      navigator.clipboard.write([new ClipboardItem({ 'text/plain': p.then(t => new Blob([t], { type: 'text/plain' })) })]).then(() => p.then(done), fail);
    } else fail();
  }
});
