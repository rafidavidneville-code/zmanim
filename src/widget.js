/* ---------- what the home-screen widgets show (the Android widgets app, and Scriptable on an iPad) ----------
   The widgets don't run the zmanim engine. This page works out what they show for the next 30 days, with your choices
   and your location: the day's zmanim (one line per time, as on the Today page), the calendar (the day's holidays,
   candle lighting, fasts and your own events) and לימוד יומי. It keeps that in your account at
   users/<uid>/zmanim/widget ({ json: "{ data, t }" }), where the widgets read it, with the checklist's ticks (which the
   Android widget can also change). It is sent when something in it has changed, and only from a phone or tablet, so a
   computer elsewhere doesn't give your widgets its own location's times. */
const WIDGET_DAYS = 30;
const widgetDevice = () => { try { return standalone() || matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } };
function widgetDay(rd) {
  const iso = isoOf(rd), groups = rowsFor(rd, false);
  // a name appears with its opinion only when you follow two opinions for it
  const seen = {}; for (const g of groups) for (const r of g.items) seen[r.nm] = (seen[r.nm] || 0) + 1;
  const z = groups.filter(g => isFinite(g.t)).map(g => [g.items.map(r => r.nm + (seen[r.nm] > 1 ? ' · ' + r.op : '')).join(' · '), fmtT(g.t, g.r), rT(g.t, g.r)]);
  const chips = eventsFor(rd, P.israel).map(e => e.heShort || e.he);
  if (dow(rd) === 6) { const al = aliyahFor(rd); chips.unshift(al && al.parts.length ? 'שבת פרשת ' + al.parts.map(p => p.he).join('־') : 'שבת'); }
  const ev = eventsFor(rd, P.israel); if (ev.omer) chips.push('ספירת העומר הלילה: ' + ev.omer);
  const mine = eventsOn(rd).map(e => [e.allDay ? '' : e.start || '', e.title || '']);
  const limud = dailyItems(rd).map(it => {
    const line = it.k === 'cards' && rd !== todayRd() ? (it.he === 'כרטיסיות' ? 'Hebrew flashcards' : it.en) : it.lines.map(l => [l.he, l.en].filter(Boolean).join(' · ')).join(' · ');
    return [it.k, it.he, line];
  });
  return { iso, date: gDate(rd, { weekday: 'short', day: 'numeric', month: 'short' }), he: hebFull(rd), chips, times: cellTimeList(rd), z, mine, limud };
}
function widgetData() {
  const t0 = todayRd(), days = [];
  for (let rd = t0; rd < t0 + WIDGET_DAYS; rd++) days.push(widgetDay(rd));
  return { v: 1, tz: P.loc.tz, place: P.loc.name || '', h24: !!P.h24, israel: !!P.israel, days };
}
// called at the end of each sync; remote = the account's copy, if any
async function pushWidget(remote) {
  if (!ACCT.main || !widgetDevice()) return;
  const data = widgetData();
  if (remote && JSON.stringify(remote.data) === JSON.stringify(data)) return;
  try { await cloudPush('widget', { data, t: Date.now() }); }
  catch (e) { if (e.message === 'RETRY') await cloudPush('widget', { data, t: Date.now() }); else throw e; }
}
