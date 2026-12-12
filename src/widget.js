/* ---------- what the home-screen widgets show (the Android widgets app, and Scriptable on an iPad) ----------
   The widgets don't run the zmanim engine. This page works out what they show for the next 30 days, with your choices
   and your location: the day's zmanim (one line per time, as on the Today page), the calendar (the day's holidays,
   candle lighting, fasts and your own events) and לימוד יומי. It keeps that in your account at
   users/<uid>/zmanim/widget ({ json: "{ data, t }" }), where the widgets read it, with the checklist's ticks (which the
   Android widget can also change). It is sent when something in it has changed, and only from a phone or tablet, so a
   computer elsewhere doesn't give your widgets its own location's times. */
const WIDGET_DAYS = 30;
const widgetDevice = () => { try { return standalone() || matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } };
// one day, as the widgets draw it (format 2):
//   z: [[names, opinions, time, ms, special]] — one entry per box of the Today page (zmanim at the same minute share it)
//   chips: [[text, red]] — Shabbat, chagim, fasts (red, as on the Today page) and the like
//   times: [[label, time]] — the calendar's times (candles, מוצאי שבת, fasts …); mine: [[time, title]] — your events
//   limud: [[key, Hebrew name, what to learn]] and the day's to-dos [['todo-<id>', title, time · notes, 1]]
function widgetDay(rd) {
  const iso = isoOf(rd), groups = rowsFor(rd, false), ev = eventsFor(rd, P.israel);
  const z = groups.filter(g => isFinite(g.t)).map(g => [g.items.map(r => r.nm).join(' · '), g.items.map(r => r.op).join(' · '), fmtT(g.t, g.r), rT(g.t, g.r), g.items.some(r => r.spec || r.tags.length) ? 1 : 0]);
  const chips = ev.map(e => [e.heShort || e.he, ['yt', 'major', 'fast', 'chag', 'erev'].includes(e.type) ? 1 : 0]);
  if (dow(rd) === 6) { const al = aliyahFor(rd); chips.unshift([al && al.parts.length ? 'שבת פרשת ' + al.parts.map(p => p.he).join('־') : 'שבת', 1]); }
  if (ev.omer) chips.push(['ספירת העומר הלילה: ' + ev.omer, 0]);
  const mine = eventsOn(rd).map(e => [e.allDay ? '' : e.start || '', (e.todo ? (ticked(iso, 'todo-' + e.id) ? '☑ ' : '☐ ') : '') + (e.title || '')]);
  const limud = dailyItems(rd).map(it => {
    const line = it.k === 'cards' && rd !== todayRd() ? (it.he === 'כרטיסיות' ? 'Hebrew flashcards' : it.en) : it.lines.map(l => [l.he, l.en].filter(Boolean).join(' · ')).join(' · ');
    return it.todo ? [it.k, it.he, line, 1] : [it.k, it.he, line];
  });
  return { iso, date: gDate(rd, { weekday: 'short', day: 'numeric', month: 'short' }), wd: gDate(rd, { weekday: 'short' }), dn: gFromRd(rd).d, mon: gDate(rd, { month: 'short' }),
    he: hebFull(rd), hdm: hebDM(rd), chips, times: cellTimeList(rd), z, mine, limud };
}
function widgetData() {
  const t0 = todayRd(), days = [];
  for (let rd = t0; rd < t0 + WIDGET_DAYS; rd++) days.push(widgetDay(rd));
  return { v: 2, tz: P.loc.tz, place: P.loc.name || '', h24: !!P.h24, israel: !!P.israel, scheme: P.scheme, days };
}
// called at the end of each sync; remote = the account's copy, if any
async function pushWidget(remote) {
  if (!ACCT.main || !widgetDevice()) return;
  const data = widgetData();
  if (remote && JSON.stringify(remote.data) === JSON.stringify(data)) return;
  try { await cloudPush('widget', { data, t: Date.now() }); }
  catch (e) { if (e.message === 'RETRY') await cloudPush('widget', { data, t: Date.now() }); else throw e; }
}

/* ----- the page that explains the widgets (#widgets) ----- */
const APK = 'https://github.com/rafidavidneville-code/zmanim/releases/latest/download/zmanim-widgets.apk';
function renderWidgets() {
  const signed = !!ACCT.main;
  $('#v-widgets').innerHTML = `<h1>Widgets for your home screen</h1>
    <p>Three widgets: ${txt('זמנים')} (today’s zmanim, the next one in bold), ${txt('לוח')} (the Hebrew date, coming chagim, Shabbat times and your own events) and ${txt('לימוד יומי')} (today’s checklist). They show what this app keeps in your account, so ${signed ? 'open the app on your phone or tablet now and then (it saves the next 30 days each time, with your location and choices).' : '<b>sign in first</b>: <button class="linkbtn" id="wSign">Sign in</button>. Then open the app on your phone or tablet now and then; it saves the next 30 days each time.'}</p>
    <section class="wsec"><h2>Android</h2>
      <p>Chrome can’t put a web app’s widgets on the home screen, so they come in a small app of their own.</p>
      <ol><li><a href="${APK}">Download the widgets app</a> (zmanim-widgets.apk) and open it. Android will ask you to allow Chrome to install apps: allow it, then tap Install.</li>
        <li>Open <b>Zmanim widgets</b> and sign in with this account.</li>
        <li>Tap “Add” for each widget you want (or long-press the home screen → Widgets → Zmanim widgets).</li></ol>
      <p class="small mute">Tapping a widget opens this app (if it’s installed); tapping an item of ${txt('לימוד יומי')} ticks it.</p></section>
    <section class="wsec"><h2>iPad and iPhone</h2>
      <p>Apple lets only real apps add widgets. The free <a href="https://apps.apple.com/app/scriptable/id1405459188" target="_blank" rel="noopener">Scriptable</a> app can run a small script as a widget:</p>
      <ol><li>Install Scriptable from the App Store.</li>
        <li><button class="btn" id="wCopy">Copy the widget script</button> then, in Scriptable, tap +, paste it, and name it “Zmanim”.</li>
        <li>Run it once (▶) and sign in with this account.</li>
        <li>On the home screen: long-press, tap Edit → Add Widget, choose Scriptable and a size. Long-press the new widget → Edit Widget: Script “Zmanim”, Parameter <code>zmanim</code>, <code>calendar</code> or <code>limud</code>.</li></ol>
      <p class="small mute">Tapping a widget opens the website in Safari (iPadOS doesn’t let widgets open home-screen web apps). In the ${txt('לימוד יומי')} widget, medium or larger, tapping an item ticks it.</p></section>`;
}
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'wSign') openAcct();
  if (b.id === 'wCopy') {
    try { const s = await (await fetch('widgets/scriptable.js', { cache: 'no-cache' })).text(); await navigator.clipboard.writeText(s); zToast('Copied: now paste it into Scriptable'); }
    catch (x) { zToast('Couldn’t copy it here. Open ' + SITE + 'zmanim/widgets/scriptable.js and copy it from there.'); }
  }
});
