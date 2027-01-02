// זמנים widgets for iPad and iPhone, in the free Scriptable app (https://scriptable.app).
// The widgets show what the זמנים web app keeps in your account (the next 30 days, for this device's place, saved by
// the app on any device — iPad, phone or computer — as soon as an event, a to-do or a setting changes): today's
// zmanim, the calendar, or לימוד יומי. Each widget reads it again whenever iPadOS refreshes it (it asks for every 5–30
// minutes; iPadOS decides). Set it up (once: after that the script keeps
// itself up to date from the site):
//   1. In Scriptable, delete any old "Zmanim" script first. Tap +, tap in the empty page, Paste. The last line must be
//      "// end of the Zmanim widget script" — if it isn't, the copy was cut short: delete it and paste again.
//   2. Tap the name at the top and call it "Zmanim". Run it once (▶) and sign in with your זמנים account.
//   3. On the home screen: press and hold, tap Edit → Add Widget, choose Scriptable, pick a size, and add it.
//      Press and hold the new widget → Edit Widget → Script: pick one of the scripts this one makes when it runs —
//      Zmanim (every זמן of the day: Large or Extra Large), Zmanim – שבת (this week's Shabbat times: Small or
//      Medium), Zmanim – month (the month as a calendar: Medium or larger), Zmanim – לימוד יומי (the whole checklist:
//      Medium or larger) or Zmanim – sun (the sun chart: any size). A widget in a size too small for all of it says so.
//   After that, nothing more to do: the scripts keep themselves up to date from the site.
// Tapping a widget opens the זמנים site. In the לימוד יומי widget (medium or larger), tapping an item ticks it (iPadOS
// opens Scriptable for a moment to do it).

const VERSION = 20270102;   // the site's copy is fetched now and then; a newer one is saved over this script

const KEY = 'AIzaSyD45BCoobOYMp7_lvHB3DSCWC0ZDpcusXc', PROJECT = 'accounts-for-ai-websites';
const SITE = 'https://rafidavidneville-code.github.io/zmanim/';
const DOCS = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const KC = 'zmanim.account';   // in the Keychain: { uid, email, refresh, idToken, exp, coll }
const fm = FileManager.local(), CACHE = fm.joinPath(fm.documentsDirectory(), 'zmanim-widget-cache.json');
const BG = new Color('#1b4aa0'), WHITE = Color.white(), SOFT = new Color('#c9d7f5'), DIM = new Color('#ffffff', 0.55);

/* ---------- the account ---------- */
const loadAcct = () => { try { return Keychain.contains(KC) ? JSON.parse(Keychain.get(KC)) : null; } catch (e) { return null; } };
const saveAcct = a => a ? Keychain.set(KC, JSON.stringify(a)) : (Keychain.contains(KC) && Keychain.remove(KC));
async function send(method, url, body, opts = {}) {
  const r = new Request(url); r.method = method; r.timeoutInterval = 20;
  r.headers = Object.assign({}, opts.token ? { Authorization: 'Bearer ' + opts.token } : {}, body != null ? { 'Content-Type': opts.form ? 'application/x-www-form-urlencoded' : 'application/json' } : {});
  if (body != null) r.body = opts.form ? body : JSON.stringify(body);
  let j = {}; try { j = await r.loadJSON(); } catch (e) { j = {}; }
  const code = r.response ? r.response.statusCode : 0;
  if (code < 200 || code > 299) { const e = new Error((j && j.error && j.error.message) || ('HTTP ' + code)); e.code = code; throw e; }
  return j;
}
async function signIn() {
  const a = new Alert();
  a.title = 'זמנים widgets';
  a.message = 'Sign in with your זמנים account (the same one as the Tanach Reader and the Verb Atlas).';
  a.addTextField('Email'); a.addSecureTextField('Password');
  a.addAction('Sign in'); a.addCancelAction('Cancel');
  if (await a.presentAlert() === -1) return null;
  const j = await send('POST', `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${KEY}`, { email: a.textFieldValue(0).trim(), password: a.textFieldValue(1), returnSecureToken: true });
  const acct = { uid: j.localId, email: j.email, refresh: j.refreshToken, idToken: j.idToken, exp: Date.now() + (+j.expiresIn || 3600) * 1000 };
  saveAcct(acct); return acct;
}
async function token(a) {
  if (a.idToken && a.exp > Date.now() + 60000) return a.idToken;
  const j = await send('POST', `https://securetoken.googleapis.com/v1/token?key=${KEY}`, 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(a.refresh), { form: true });
  Object.assign(a, { idToken: j.id_token, refresh: j.refresh_token || a.refresh, exp: Date.now() + (+j.expires_in || 3600) * 1000 });
  saveAcct(a); return a.idToken;
}
// The account's documents can be in two places: users/<uid>/zmanim/<name>, or users/<uid>/tanach/zmanim-<name> where
// the account's rules allow only the Tanach Reader's collection. Both are read and put together (the app writes to
// both where it can), so a tick reaches the app whichever place it reads.
const PLACES = ['zmanim', 'tanach'];
const placePath = (a, pl, name) => pl === 'tanach' ? `users/${a.uid}/tanach/zmanim-${name}` : `users/${a.uid}/zmanim/${name}`;
// one place's copy: its contents; null if it isn't there; undefined if the rules don't allow that place
async function getPlace(a, pl, name) {
  try { const j = await send('GET', `${DOCS}/${placePath(a, pl, name)}`, null, { token: await token(a) }); return JSON.parse(j.fields.json.stringValue); }
  catch (e) { if (e.code === 404) return null; if (e.code === 403) return undefined; throw e; }
}
function mergeTicks(a, b) {
  const out = JSON.parse(JSON.stringify(a || {}));
  for (const d in b || {}) for (const k in b[d] || {}) { const x = (out[d] || {})[k], y = b[d][k]; if (Array.isArray(y) && (!x || y[1] > x[1])) (out[d] = out[d] || {})[k] = y; }
  return out;
}
// both places' copies ({ zmanim, tanach }), and the two put together: the ticks joined, anything else the newer copy
async function getBoth(a, name) {
  const [x, y] = await Promise.all(PLACES.map(pl => getPlace(a, pl, name)));
  if (x === undefined && y === undefined) { const e = new Error('The account’s rules don’t allow these documents'); e.code = 403; throw e; }
  const have = [x, y].filter(Boolean);
  const doc = have.length < 2 ? have[0] || null
    : name === 'ticks' ? { data: mergeTicks(x.data, y.data), t: Math.max(x.t || 0, y.t || 0) }
    : (y.t || 0) > (x.t || 0) ? y : x;
  return { doc, by: { zmanim: x, tanach: y } };
}
const getDoc = async (a, name) => (await getBoth(a, name)).doc;
// what the widgets show, and the checklist's ticks; kept on this device for when there's no connection
async function load(a) {
  let c = {}; try { if (fm.fileExists(CACHE)) c = JSON.parse(fm.readString(CACHE)); } catch (e) {}
  if (a) {
    try {
      // this device's own copy (saved by the זמנים app on an iPad or iPhone), else the one from an Android phone
      const [wi, wa, t] = await Promise.all([getDoc(a, 'widget-ios'), getDoc(a, 'widget'), getDoc(a, 'ticks')]);
      const has = x => x && x.data && x.data.days && x.data.days.some(y => y.iso === todayIso(x.data.tz) && y.z);
      const w = has(wi) ? wi : has(wa) ? wa : wi || wa;
      if (w) c.widget = w; if (t) c.ticks = t; c.at = Date.now();
      fm.writeString(CACHE, JSON.stringify(c));
    } catch (e) { c.err = e.message; }
  }
  return c;
}
// a tap on an item: it becomes what the tap asked for (on: 1 ticked, 0 not — the opposite of what the widget showed,
// so a widget not yet redrawn after a change elsewhere still does what you saw), or the opposite of the account's
// state if the link has no on (a widget drawn by an older script). Written to the place the app prefers (the first it
// may use) and to the other place too if that already has the ticks.
async function toggleTick(a, iso, k, on) {
  const { doc, by } = await getBoth(a, 'ticks'), t = doc || { data: {}, t: 0 };
  t.data = t.data || {}; const day = t.data[iso] = t.data[iso] || {};
  day[k] = [on === '1' ? 1 : on === '0' ? 0 : day[k] && day[k][0] ? 0 : 1, Date.now()]; t.t = Date.now();
  const places = PLACES.filter(pl => by[pl] !== undefined), writes = places.filter((pl, i) => i === 0 || by[pl])
    .map(pl => ({ update: { name: `projects/${PROJECT}/databases/(default)/documents/${placePath(a, pl, 'ticks')}`, fields: { json: { stringValue: JSON.stringify(t) } } }, updateMask: { fieldPaths: ['json'] } }));
  await send('POST', `${DOCS}:commit`, { writes }, { token: await token(a) });
  return day[k][0];
}

/* ---------- drawing: the זמנים site's look (its תכלת colours, light and dark) ---------- */
const dyn = (l, d) => Color.dynamic(new Color(l), new Color(d));
const C = { bg: dyn('#ffffff', '#0c1222'), ink: dyn('#141a2e', '#e8ecf6'), mute: dyn('#5a6278', '#9aa3ba'), tint: dyn('#eef3fc', '#141d36'),
  line: dyn('#dfe4ef', '#26304a'), field: dyn('#1b4aa0', '#13285c'), sub: dyn('#c9d7f5', '#a9bde8'), blue: dyn('#1b4aa0', '#8fb1ff'),
  red: dyn('#c22d2d', '#ff7a7a'), onBlue: dyn('#ffffff', '#0c1222') };
// the site sets names and times in Frank Ruhl Libre; on an iPad the nearest are New Peninim (Hebrew) and Georgia (numbers)
const HEB = (size, bold) => new Font(bold ? 'NewPeninimMT-Bold' : 'NewPeninimMT', size);
const NUM = size => new Font('Georgia-Bold', size);
const todayIso = tz => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
// the widget's size in points, from Apple's table for this screen (the nearest listed one), 4% lower and 2% narrower to
// be safe (content taller than the widget is cut off, top and bottom); and how tall a line of type is.
// Rows are given fixed heights that share out the height (their text centred, shrinking if it must), so the layout
// fills the widget without relying on flexible spacers: on iPadOS each of those is at least 8 points, and a few of
// them between rows pushed the content past the widget's edges.
const SIZE = (() => {
  const fallback = { small: [155, 155], medium: [330, 155], large: [330, 345], extraLarge: [690, 345] };
  try {
    const sz = Device.screenSize(), a = Math.min(sz.width, sz.height), b = Math.max(sz.width, sz.height);
    // [screen's short side, long side, small, medium width, large height, extra large width]
    const T = Device.isPad() ? [[1024, 1366, 170, 378.5, 378.5, 795], [1032, 1376, 170, 378.5, 378.5, 795], [834, 1194, 155, 342, 342, 715.5], [820, 1180, 155, 342, 342, 715.5],
        [834, 1112, 150, 328.5, 328.5, 689], [810, 1080, 146, 320.5, 320.5, 673], [768, 1024, 141, 305.5, 305.5, 634.5], [744, 1133, 141, 305.5, 305.5, 634.5]]
      : [[440, 956, 170, 364, 382, 0], [430, 932, 170, 364, 382, 0], [428, 926, 170, 364, 382, 0], [414, 896, 169, 360, 379, 0], [414, 736, 159, 348, 357, 0], [402, 874, 158, 338, 354, 0],
        [393, 852, 158, 338, 354, 0], [390, 844, 158, 338, 354, 0], [375, 812, 155, 329, 345, 0], [375, 667, 148, 321, 324, 0], [360, 780, 155, 329, 345, 0], [320, 568, 141, 292, 311, 0]];
    const t = T.reduce((p, q) => Math.abs(q[0] - a) + Math.abs(q[1] - b) < Math.abs(p[0] - a) + Math.abs(p[1] - b) ? q : p);
    const wd = x => Math.floor(x * 0.98), ht = x => Math.floor(x * 0.96);
    return { small: [wd(t[2]), ht(t[2])], medium: [wd(t[3]), ht(t[2])], large: [wd(t[3]), ht(t[4])], extraLarge: [wd(t[5] || 2 * t[3] + 30), ht(t[4])] };
  } catch (e) { return fallback; }
})();
const LH = (size, heb) => size * (heb ? 1.28 : 1.22);
const HEAD = small => small ? 30 : 40;
const PIN = '📍 ';   // before the place the times are for
const BOT = small => small ? 12 : 14;   // the margin under the last row: comfortably clear of the widget's rounded edge
const SP = 8;   // the least a flexible spacer takes on iPadOS: the one at the end (which keeps everything at the top) is part of that margin
// the end of a widget: the margin under the last row, and a flexible spacer that takes up whatever is left
function close(w, body, top, side, small) { body.setPadding(top, side, BOT(small) - SP, side); w.addSpacer(); }
const TW = (t, size, heb) => String(t || '').length * size * (heb ? 0.5 : 0.48);
const COLW = (W, cols) => (W - 18 - 8 * (cols - 1)) / cols;
function text(stack, t, font, color, o = {}) {
  const x = stack.addText(String(t)); x.font = font; x.textColor = color; x.lineLimit = o.lines || 1;
  if (o.op != null) x.textOpacity = o.op; if (o.right) x.rightAlignText(); if (o.scale) x.minimumScaleFactor = o.scale;
  return x;
}
function frame(title, l1, l2, url, small) {
  const w = new ListWidget(); w.backgroundColor = C.bg; w.url = url; w.setPadding(0, 0, 0, 0);
  const h = w.addStack(); h.backgroundColor = C.field; h.centerAlignContent(); h.setPadding(small ? 5 : 7, 14, small ? 5 : 7, 14);
  text(h, title, HEB(small ? (title.length > 8 ? 15 : 17) : 20, true), Color.white(), { scale: title.length > 8 ? 0.6 : 0.8 });
  h.addSpacer(8);
  const r = h.addStack(); r.layoutVertically();
  const lines = small ? [l2 || l1] : [l1, l2];
  for (const l of lines) if (l) { const row = r.addStack(); row.addSpacer(); text(row, l, Font.systemFont(11), C.sub, { scale: 0.7 }); }
  const body = w.addStack(); body.layoutVertically(); body.setPadding(4, 9, 0, 9);
  return { w, body };
}
// rows into the body: one column, or two side by side (down the first, then the second)
function columns(body, n, cols, draw, colW) {
  if (cols < 2) { for (let i = 0; i < n; i++) draw(body, i, i === n - 1, i === 0); return; }
  const pair = body.addStack(), per = Math.ceil(n / 2);
  for (let c = 0; c < 2; c++) {
    if (c) pair.addSpacer(8);
    const col = pair.addStack(); col.layoutVertically(); if (colW) col.size = new Size(colW, 0);
    for (let i = c * per; i < Math.min(n, (c + 1) * per); i++) draw(col, i, i === Math.min(n, (c + 1) * per) - 1, i === c * per);
  }
}
function sep(body) { const s = body.addStack(); s.size = new Size(0, 1); s.backgroundColor = C.line; }
const FOOT = 22;   // the footer line's height, beyond the margin under the rows
function foot(w, t) { w.addSpacer(); if (!t) return; const f = w.addStack(); f.setPadding(2, 14, BOT(false) - 2, 14); text(f, t, Font.systemFont(10), C.mute); f.addSpacer(); }

/* Each widget is fitted to its size: it takes the largest type at which everything that matters fits, uses two
   columns on a wide widget when that shows more, and leaves off what doesn't fit rather than cutting a row in half.
   Names that are too long for their line shrink (minimumScaleFactor) before they are shortened. */
function zmanimWidget(d, fam) {
  const all = d.days, i0 = all.findIndex(x => x.iso === todayIso(d.tz)), now = Date.now();
  let day = all[i0], next = day.z.findIndex(z => z[3] > now), when = day.date;
  if (next < 0 && all[i0 + 1] && all[i0 + 1].z) { day = all[i0 + 1]; next = 0; when = 'Tomorrow'; }
  const [W, H] = SIZE[fam] || SIZE.large;
  // the header says where the times are for (the place this device's app last saved), under the date. (A pin, not
  // "Times for": a Hebrew place name then reads right to left on a line of its own.)
  const { w, body } = frame('זמנים', [when, day.hdm].filter(Boolean).join(' · '), d.place ? PIN + d.place : day.hdm, SITE + '#today', false);
  const avail = H - HEAD(false) - 4 - BOT(false), n = day.z.length;
  // [name, opinion (0: beside the name, if there's room), time, padding]: the largest that shows every זמן of the day,
  // in one column; never smaller than 10.5 points
  const levels = [[15, 10, 19, 5], [14, 9.5, 17, 3], [14, 0, 17, 3], [13, 0, 15.5, 2], [12, 0, 14, 1.25], [11, 0, 13, 0.75], [10.5, 0, 12, 0.4]];
  const rowH = l => 2 * l[3] + Math.max(LH(l[0], 1) + (l[1] ? LH(l[1]) : 0), LH(l[2])) + 1;
  let l = levels.find(l => n * rowH(l) <= avail), start = 0, list = day.z;
  if (!l) {   // (more zmanim than ever fit: from the last one gone)
    l = levels[levels.length - 1]; const per = Math.max(1, Math.floor((avail - 14) / rowH(l)));
    start = Math.max(0, Math.min(next - 1, n - per)); list = day.z.slice(start, start + per);
  }
  const cw = W - 18, moreH = list.length < n ? 15 : 0, withFoot = avail - list.length * rowH(l) - moreH >= FOOT + 4;
  // each row an equal share of the height (with its line under it): no gap left at the bottom, nothing pushed off
  const rh = (avail - moreH - (withFoot ? FOOT : 0) - (list.length - 1)) / list.length;
  list.forEach((z, j) => {
    const k = start + j, isNext = k === next, op = next >= 0 && k < next ? 0.5 : 1;
    const r = body.addStack(); r.centerAlignContent(); r.setPadding(l[3], 6, l[3], 6); r.cornerRadius = 7; r.size = new Size(0, rh);
    if (isNext) r.backgroundColor = C.tint;
    const left = r.addStack(); left.layoutVertically();
    const room = cw - 14 - TW(z[2], l[2]) - 8, name = TW(z[0], l[0], 1) * 0.7 > room && z[0].includes(' · ') ? z[0].split(' · ')[0] : z[0];
    // no line for the opinion: beside the name if there's room (so two times for the same זמן can be told apart)
    const opSize = Math.max(8.5, l[0] * 0.72), beside = !l[1] && z[1] && TW(name, l[0], 1) + 8 + TW(z[1], opSize) <= room;
    const nameRow = beside ? left.addStack() : left;
    if (beside) nameRow.centerAlignContent();
    text(nameRow, name, HEB(l[0], true), z[4] ? C.red : C.ink, { op, scale: 0.7 });
    if (beside) { nameRow.addSpacer(6); text(nameRow, HB(z[1]), Font.systemFont(opSize), C.mute, { op }); }
    if (l[1] && z[1]) text(left, HB(z[1]), Font.systemFont(l[1]), C.mute, { op, scale: 0.8 });
    r.addSpacer();
    text(r, z[2], NUM(l[2]), isNext ? C.blue : C.ink, { op, scale: 0.7 });
    if (j < list.length - 1) sep(body);
  });
  if (list.length < n) { const m = body.addStack(); m.setPadding(2, 6, 0, 6); text(m, `${n - list.length} more: tap to see the whole day`, Font.systemFont(10.5), C.mute); }
  const chipLine = (day.chips || []).map(c => c[0]).join(' · ');
  if (withFoot && chipLine) foot(w, chipLine); else close(w, body, 4, 9, false);
  // (at the next זמן, and every 15 minutes for changes made on another device)
  const nz = day.z[next]; w.refreshAfterDate = new Date(Math.min(nz ? nz[3] + 60000 : now + 15 * MIN, now + 15 * MIN));
  return w;
}
// An item that keeps its own direction (Hebrew or English) inside a line of the other, and a count of the rest
const ISO = t => '\u2068' + t + '\u2069', CNT = n => '\u2066+' + n + '\u2069';
// As many whole items as fit in this many lines of this width; the rest are counted ("+2"), so nothing is cut
// in the middle. shrink: how far iOS may shrink the text to make it fit.
function fitItems(items, size, heb, width, lines, shrink) {
  const budget = width * (lines - 0.15 * (lines - 1)) / shrink;
  let s = '';
  for (let j = 0; j < items.length; j++) {
    const next = s ? s + ' · ' + items[j] : items[j], rest = items.length - j - 1;
    if (s && TW(next + (rest ? ' · ' + CNT(rest) : ''), size, heb) > budget) {
      const withCount = s + ' · ' + CNT(items.length - j);
      return TW(withCount, size, heb) <= budget ? withCount : s;   // (only the first item can be too long for its count)
    }
    s = next;
  }
  return s;
}
const isoDow = iso => new Date(iso + 'T12:00:00Z').getUTCDay();
const DAY2 = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sh'];
// the month, laid out like a calendar
function monthWidget(d, fam, ticks) {
  const on = (iso, k) => !!(ticks && ticks.data && ticks.data[iso] && ticks.data[iso][k] && ticks.data[iso][k][0]);
  const all = d.days, today = todayIso(d.tz), ym = today.slice(0, 7), byIso = {};
  for (const x of all) byIso[x.iso] = x;
  const [y, m] = ym.split('-').map(Number), n = new Date(Date.UTC(y, m, 0)).getUTCDate(), lead = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(), weeks = Math.ceil((lead + n) / 7);
  const [W, H] = SIZE[fam] || SIZE.large, compact = fam === 'medium', wide = fam === 'extraLarge';
  // the Hebrew months it spans: "כסלו–טבת תשפ״ז"
  const hm = x => { if (!x || !x.he) return null; const p = x.he.split(' '); return [p.slice(1, -1).join(' '), p[p.length - 1]]; };
  const h1 = hm(byIso[ym + '-01']), h2 = hm(byIso[ym + '-' + String(n).padStart(2, '0')]);
  const heb = !h1 || !h2 ? '' : h1[0] === h2[0] ? h1.join(' ') : h1[1] === h2[1] ? `${h1[0]}–${h2[0]} ${h2[1]}` : `${h1.join(' ')} – ${h2.join(' ')}`;
  const greg = new Intl.DateTimeFormat('en-GB', { month: compact ? 'short' : 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, 15)));
  const { w, body } = frame('חודש', compact ? '' : greg, compact ? greg + ' · ' + heb : heb, SITE + '#calendar', compact);
  body.setPadding(compact ? 2 : 4, 9, 0, 9);
  const avail = H - HEAD(compact) - (compact ? 2 : 4) - BOT(compact), cw = (W - 18) / 7, hdrH = compact ? 11 : 15, rh = Math.floor((avail - hdrH) / weeks * 10) / 10;
  const hr = body.addStack();
  for (let k = 0; k < 7; k++) { const c = hr.addStack(); c.size = new Size(cw, hdrH); c.centerAlignContent(); text(c, compact ? DAY2[k][0] : wide ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Shabbat'][k] : DAY2[k], Font.semiboldSystemFont(compact ? 8.5 : 10), k === 6 ? C.red : C.mute); }
  // the day's words, short: the parsha on Shabbat, else the first chag or fast, else your first event or to-do
  // (a to-do's box from the ticks as they are now, not as the data was saved)
  const box = (x, e) => e[2] && String(e[2]).startsWith('todo-') ? (on(x.iso, e[2]) ? '☑ ' : '☐ ') + String(e[1]).replace(/^[☐☑] /, '') : e[1];
  const note = x => { const ch = (x.chips || []).map(c => c[0]); if (ch.length && /^שבת פרשת /.test(ch[0])) ch[0] = ch[0].slice(9); else if (ch[0] === 'שבת') ch.shift(); return [...ch, ...(x.mine || []).map(e => box(x, e))]; };
  for (let r = 0; r < weeks; r++) {
    const row = body.addStack();
    for (let k = 0; k < 7; k++) {
      const dn = r * 7 + k - lead + 1, cell = row.addStack(); cell.size = new Size(cw, rh); cell.layoutVertically(); cell.centerAlignContent();
      if (dn < 1 || dn > n) continue;
      const iso = ym + '-' + String(dn).padStart(2, '0'), x = byIso[iso] || { dn }, isToday = iso === today, red = (x.chips || []).some(c => c[1]) || k === 6;
      const hd = x.hdm ? x.hdm.split(' ')[0] : '', words = note(x), col = isToday ? C.onBlue : red ? C.red : C.ink;
      if (compact) {   // one line: the day and its Hebrew date, in the middle of the cell
        cell.addSpacer(Math.max(0, (rh - 15) / 2));
        const t = cell.addStack(); t.centerAlignContent(); t.setPadding(1, 3, 1, 3); t.cornerRadius = 5; if (isToday) t.backgroundColor = C.blue;
        text(t, dn, NUM(10), col); if (hd) { t.addSpacer(2); text(t, hd, HEB(8.5, false), isToday ? C.onBlue : C.mute); }
        if (words.length && !isToday) { t.addSpacer(1); text(t, '•', Font.boldSystemFont(8), C.blue); }
      } else {
        cell.addSpacer(2);
        const t = cell.addStack(); t.centerAlignContent(); t.setPadding(1, 5, 1, 5); t.cornerRadius = 6; if (isToday) t.backgroundColor = C.blue;
        text(t, dn, NUM(wide ? 14 : 14), col);
        if (wide && hd) { t.addSpacer(4); text(t, hd, HEB(10.5, false), isToday ? C.onBlue : C.mute); }
        if (!wide && hd) text(cell, hd, HEB(9.5, false), C.mute);
        if (words.length) text(cell, wide ? words.slice(0, 2).join(' · ') : words[0], HEB(wide ? 9 : 8, true), red && (x.chips || []).length ? C.red : C.blue, { scale: 0.6, lines: wide && rh > 44 ? 2 : 1 });
      }
    }
  }
  close(w, body, compact ? 2 : 4, 9, compact);
  w.refreshAfterDate = new Date(Date.now() + 10 * MIN);   // (events and to-dos added or ticked elsewhere)
  return w;
}
/* ---------- שבת: this week's Shabbat times (it moves on to the next week on Sunday) ----------
   With one more town (d.city2, s.o2: chosen in the app), its times stand in a second column of the same rows, under its
   name on the line of the parsha; your own place's are under the pin. The widget is no larger for it. */
function shabbatWidget(d, fam) {
  const today = todayIso(d.tz), s = (d.shabbat || []).find(x => x.iso >= today), small = fam === 'small';
  if (!s) return messageWidget('Open the זמנים app on this device once while signed in: it saves the Shabbat times for this widget.');
  const [W, H] = SIZE[fam] || SIZE.medium;
  const o = d.city2 && s.o2 || null, pm = t => o ? String(t || '–').replace(/\s*PM$/i, '') : t, at = e => pm(e && e[0]);   // (beside each other: 4:06, without PM)
  // (small, with two towns: the parsha goes up into the header, and its line is for the towns' names)
  const up = o && small, { w, body } = frame(up ? s.title.replace(/^שבת (?=פרשת )/, '').replace(/^פרשת (?=.{9})/, '') : 'שבת', small ? '' : s.date + ' · ' + s.he, small ? s.date : (d.place ? PIN + d.place : ''), SITE + '#calendar', small);
  // [Hebrew, short Hebrew (small), English, time]
  const rows = [];
  if (s.cand || o && o.cand) rows.push(['הדלקת נרות', o ? 'נרות' : 'הדלקת נרות', 'Candle lighting · ' + s.fd, at(s.cand), o && at(o.cand)]);
  rows.push(['כניסת שבת · שקיעה', 'שקיעה', 'Shabbat begins at sunset', pm(s.ss), o && pm(o.ss)]);
  if (s.end || o && o.end) { const e = s.end || o.end; rows.push([e[2] || 'מוצאי שבת', o ? 'מוצ״ש' : e[2] || 'מוצאי שבת', 'Shabbat ends · ' + s.sd + (o ? '' : ' · ' + e[1]), at(s.end), o && at(o.end)]); }
  if (s.after || o && o.after) rows.push(['הדלקת נרות · יום טוב', o ? 'נרות יו״ט' : 'נרות יום טוב', 'יום טוב candles · ' + s.sd, at(s.after), o && at(o.after)]);
  const avail = H - HEAD(small) - (small ? 4 : 5) - BOT(small), titleH = small ? 19 : 22, pad = small ? 3 : 2;
  const rowH = (avail - titleH - (rows.length - 1)) / rows.length, tm = Math.min(o && small ? 13 : 18, (rowH - 2 * pad - 1) / 1.22), he = Math.min(14, tm * (o && small ? 0.95 : 0.8));
  // (the two columns of times: as wide as the longest in them, Georgia's figures being 0.71 of the type's size when bold, 0.61 when not)
  const c1 = Math.ceil(Math.max(...rows.map(r => String(r[3]).length)) * tm * 0.64) + 2, c2 = o ? Math.ceil(Math.max(...rows.map(r => String(r[4]).length)) * tm * 0.57) + (small ? 3 : 12) : 0;
  const cell = (row, wd, f) => { const q = row.addStack(); q.size = new Size(wd, 0); q.centerAlignContent(); f(q); };   // (centred, without a spacer: one takes 8 points at least)
  const t = body.addStack(); t.centerAlignContent(); t.size = new Size(0, titleH - (small ? 2 : 4));
  if (!up) text(t, s.title, HEB(small ? 13 : 15, true), C.red, { scale: 0.7 });
  if (!small && s.other.length) { t.addSpacer(6); text(t, s.other.join(' · '), HEB(12, false), C.blue, { scale: 0.7 }); }
  t.addSpacer();
  if (o) {   // (a long name of a town goes out over half of the other column, whose pin makes way for it)
    const hb = /[\u0590-\u05ff]/.test(d.city2), ns = hb ? (small ? 10.5 : 12) : (small ? 9 : 10.5), nw = Math.min(Math.max(c2, Math.ceil(String(d.city2).length * ns * (hb ? 0.5 : 0.56)) + 2), c2 + c1 * 0.5);
    cell(t, c1 + c2 - nw, q => text(q, '📍', Font.systemFont(small ? 8.5 : 10), C.mute)); cell(t, nw, q => text(q, d.city2, hb ? HEB(ns, true) : Font.semiboldSystemFont(ns), C.mute, { scale: 0.5 }));
  }
  body.addSpacer(small ? 2 : 4);
  rows.forEach((r, k) => {
    if (k) sep(body);
    const row = body.addStack(); row.centerAlignContent(); row.setPadding(pad, 0, pad, 0); row.size = new Size(0, rowH);   // an equal share of the height
    text(row, small ? r[1] : r[0], HEB(he, true), C.ink, { scale: 0.75 });
    if (!small) { row.addSpacer(8); text(row, HB(r[2]), Font.systemFont(10.5), C.mute, { scale: 0.7 }); }
    row.addSpacer();
    if (!o) { text(row, r[3], NUM(tm), k === 0 ? C.blue : C.ink, { scale: 0.7 }); return; }
    cell(row, c1, q => text(q, r[3], NUM(tm), k === 0 ? C.blue : C.ink, { scale: 0.7 }));
    cell(row, c2, q => text(q, r[4], new Font('Georgia', tm), k === 0 ? C.blue : C.ink, { scale: 0.7 }));
  });
  close(w, body, small ? 4 : 5, 12, small);
  // it moves on to the next Shabbat on Sunday; every 30 minutes it looks for a change of settings made elsewhere
  w.refreshAfterDate = new Date(Math.min(Date.now() + 30 * MIN, new Date(s.iso + 'T23:59:00').getTime() + 2 * 60000));
  return w;
}

/* ---------- the sun: the Today page's sun chart, with the sun where it is now ---------- */
const MIN = 60000;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (p, q, f) => '#' + rgb(p).map((v, i) => Math.round(v + (rgb(q)[i] - v) * f).toString(16).padStart(2, '0')).join('');
function skyAt(stops, t) {
  if (t <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) { const [t0, c0] = stops[i - 1], [t1, c1] = stops[i]; return mix(c0, c1, t1 > t0 ? (t - t0) / (t1 - t0) : 1); }
  return stops[stops.length - 1][1];
}
// the sun's height (degrees) at time t, between the 15-minute samples
function altAt(day, t) {
  const [a, b] = day.sky, f = Math.max(0, Math.min(96, (t - a) / (b - a) * 96)), i = Math.min(95, Math.floor(f));
  return (day.sun[i] + (day.sun[i + 1] - day.sun[i]) * (f - i)) / 10;
}
// Hebrew words inside an English line, each kept whole and in order (Unicode isolates)
const HB = t => '\u200E' + String(t).replace(/[\u0590-\u05FF]+(?:[\s־][\u0590-\u05FF]+)*/g, m => '\u2068' + m + '\u2069');
const fmtDur = ms => { const m = Math.round(ms / MIN), h = Math.floor(m / 60); return (h ? h + ' h ' : '') + (m % 60) + ' min'; };
const fmtNow = (d, t) => new Intl.DateTimeFormat(d.h24 ? 'en-GB' : 'en-US', { timeZone: d.tz, hour: 'numeric', minute: '2-digit', hour12: !d.h24 }).format(new Date(t)).toLowerCase();
function sunChart(d, day, cw, ch, now) {
  const [a, b, sr, ss, noon, al, tz] = day.sky, at = (base, m) => base == null ? null : base + m * MIN;
  const dc = new DrawContext(); dc.size = new Size(cw, ch); dc.opaque = false; dc.respectScreenScale = true;
  let mx = -90, mn = 90; for (const v of day.sun) { mx = Math.max(mx, v / 10); mn = Math.min(mn, v / 10); }
  const foot = ch < 90 ? 13 : 17, top = 7, bot = ch - foot, span = bot - top, hi = Math.max(mx, 1), lo = Math.min(mn, -1);
  const hy = Math.min(top + span * 0.78, Math.max(top + span * 0.42, top + span * hi / (hi - lo)));
  const su = (hy - top) / hi, sd = (bot - hy) / -lo, X = t => (t - a) / (b - a) * cw, Y = v => v >= 0 ? hy - v * su : hy - v * sd;
  // the sky's colours through the day, as on the Today page
  let stops = [[a, '#0b1533'], [al, '#26306a'], [at(sr, -20), '#8a6fae'], [sr, '#f3a866'], [at(sr, 60), '#9fd2f6'], [noon, '#78bdf0'], [at(ss, -60), '#9fd2f6'], [ss, '#f08b5b'], [at(ss, 20), '#7a5a9e'], [tz, '#26306a'], [b, '#0b1533']]
    .filter(([t]) => t != null && t >= a && t <= b).sort((p, q) => p[0] - q[0]);
  if (sr == null) stops = mx > 0 ? [[a, '#78bdf0'], [b, '#78bdf0']] : [[a, '#0b1533'], [b, '#0b1533']];
  for (let x = 0; x < cw; x += 2) { dc.setFillColor(new Color(skyAt(stops, a + (x + 1) / cw * (b - a)))); dc.fillRect(new Rect(x, 0, 2.6, ch)); }
  dc.setFillColor(new Color('#060a1a', 0.58)); dc.fillRect(new Rect(0, hy, cw, ch - hy));
  dc.setFillColor(new Color('#ffffff', 0.6)); dc.fillRect(new Rect(0, hy - 0.5, cw, 1));
  // the sun's path: solid above the horizon, dashed below
  const pt = i => new Point(i / 96 * cw, Y(day.sun[i] / 10)), dash = Math.max(1, Math.round(4 / (cw / 96)));
  let run = [];
  const flush = () => { if (run.length > 1) { const p = new Path(); p.addLines(run); dc.addPath(p); dc.setStrokeColor(Color.white()); dc.setLineWidth(cw < 200 ? 2 : 2.5); dc.strokePath(); } run = []; };
  for (let i = 0; i <= 96; i++) {
    if (day.sun[i] >= 0) { if (!run.length && i) run.push(pt(i - 1)); run.push(pt(i)); continue; }
    if (run.length) { run.push(pt(i)); flush(); }
    if (i < 96 && Math.floor(i / dash) % 2 === 0) { const p = new Path(); p.move(pt(i)); p.addLine(pt(i + 1)); dc.addPath(p); dc.setStrokeColor(new Color('#ffffff', 0.45)); dc.setLineWidth(cw < 200 ? 1.5 : 2); dc.strokePath(); }
  }
  flush();
  // the zmanim, white dots (pink for the special ones)
  const r = cw < 200 ? 2.5 : 3.4;
  for (const z of day.z) {
    if (!(z[3] >= a && z[3] <= b)) continue;
    const x = X(z[3]), y = Y(altAt(day, z[3])), box = new Rect(x - r, y - r, 2 * r, 2 * r);
    dc.setFillColor(new Color(z[4] ? '#ffb3a8' : '#ffffff')); dc.fillEllipse(box);
    dc.setStrokeColor(new Color('#080c1e', 0.65)); dc.setLineWidth(1.2); dc.strokeEllipse(box);
  }
  // the hours
  const step = cw < 420 ? 6 : 3;
  dc.setFont(Font.systemFont(ch < 90 ? 8.5 : 10)); dc.setTextColor(new Color('#ffffff', 0.8)); dc.setTextAlignedCenter();
  for (let h = step; h < 24; h += step) dc.drawTextInRect(d.h24 ? String(h).padStart(2, '0') : (h % 12 || 12) + (h < 12 ? 'am' : 'pm'), new Rect(X(a + h * 3600000) - 20, ch - foot + 2, 40, foot));
  // the sun now
  if (now >= a && now <= b) {
    const x = X(now), v = altAt(day, now), y = Y(v), up = v > -0.833, R = cw < 200 ? 6 : 8.5;
    dc.setFillColor(new Color('#ffffff', 0.85)); for (let yy = 0; yy < ch - foot; yy += 8) dc.fillRect(new Rect(x - 0.75, yy, 1.5, 4));
    if (up) { dc.setFillColor(new Color('#ffd86b', 0.28)); dc.fillEllipse(new Rect(x - 2 * R, y - 2 * R, 4 * R, 4 * R)); }
    dc.setFillColor(new Color(up ? '#ffd86b' : '#1b2550')); dc.fillEllipse(new Rect(x - R, y - R, 2 * R, 2 * R));
    dc.setStrokeColor(new Color(up ? '#fff6d0' : '#cfd8ff')); dc.setLineWidth(2.2); dc.strokeEllipse(new Rect(x - R, y - R, 2 * R, 2 * R));
  }
  return dc.getImage();
}
// what the Today page writes under the chart: the time, the sun's height, the part of the day, the next זמן
function sunRead(d, i0, now) {
  const day = d.days[i0], [, , sr, ss, , al, tz] = day.sky, v = altAt(day, now);
  const phase = HB(sr != null && ss != null && now >= sr && now < ss ? 'שעה זמנית ' + (Math.floor((now - sr) / ((ss - sr) / 12)) + 1) + ' of 12 (גר״א)'
    : al != null && sr != null && now >= al && now < sr ? 'Between עלות השחר and הנץ החמה'
    : tz != null && ss != null && now >= ss && now < tz ? 'Between שקיעה and צאת הכוכבים' : 'Night');
  let next = day.z.find(z => z[3] > now), tmrw = false;
  if (!next && d.days[i0 + 1]) { next = d.days[i0 + 1].z[0]; tmrw = true; }
  return { time: fmtNow(d, now), sun: `Sun ${Math.abs(v).toFixed(1)}° ${v >= 0 ? 'above' : 'below'} the horizon`, short: `${Math.abs(v).toFixed(0)}° ${v >= 0 ? 'up' : 'down'}`, phase,
    next: next ? { name: next[0].split(' · ')[0], time: next[2], when: tmrw ? 'tomorrow' : 'in ' + fmtDur(next[3] - now), red: next[4] } : null,
    day: [['הנץ', day.skyT[0]], ['חצות', day.skyT[1]], ['שקיעה', day.skyT[2]]].filter(x => x[1]).map(x => x.join(' ')).join(' · '),
    light: sr != null && ss != null ? fmtDur(ss - sr) + ' of daylight' : '' };
}
function sunWidget(d, fam) {
  const all = d.days, i0 = all.findIndex(x => x.iso === todayIso(d.tz)), day = all[i0], now = Date.now();
  const [W, H] = SIZE[fam] || SIZE.medium, small = fam === 'small';
  const { w, body } = frame('השמש', day.date, day.hdm, SITE + '#today', small);
  if (!day.sun || !day.sky) { text(body, 'Open the זמנים app on this device once: it then saves the sun chart for this widget.', Font.systemFont(12), C.ink, { lines: 4 }); w.addSpacer(); return w; }
  const avail = H - HEAD(small) - 4 - BOT(small), r = sunRead(d, i0, now), cwAll = W - 18;
  const nextLine = (st, size, lines) => {
    if (!r.next) return;
    const row = st.addStack(); row.centerAlignContent();
    text(row, 'Next', Font.systemFont(size), C.mute); row.addSpacer(4);
    text(row, r.next.name, HEB(size + 1, true), r.next.red ? C.red : C.ink, { scale: 0.7 });
    row.addSpacer(4); text(row, r.next.time, NUM(size), C.blue);
    if (lines > 1) text(st, r.next.when, Font.systemFont(size - 1), C.mute, { scale: 0.8 }); else { row.addSpacer(4); text(row, '· ' + r.next.when, Font.systemFont(size - 1), C.mute, { scale: 0.7 }); }
    if (lines <= 1) row.addSpacer();
  };
  const timeLine = (st, size) => { const row = st.addStack(); row.centerAlignContent(); text(row, r.time, NUM(size), C.ink); row.addSpacer(6); text(row, 'Now', Font.semiboldSystemFont(size * 0.5), C.blue); row.addSpacer(); };
  // the chart; on medium and larger widgets, tapping a part of the day opens the app's chart at that moment
  const pic = (st, cw, ch) => {
    const img = sunChart(d, day, cw, ch, now);
    if (small) { const im = st.addImage(img); im.imageSize = new Size(cw, ch); im.cornerRadius = 10; return; }
    const z = st.addStack(); z.size = new Size(cw, ch); z.backgroundImage = img; z.cornerRadius = 10;
    const N = cw > 400 ? 24 : 12, [a, b] = day.sky, zw = (b - a) / N;
    for (let k = 0; k < N; k++) { const c = z.addStack(); c.size = new Size(cw / N, ch); c.url = `${SITE}?t=${Math.round(a + (k + 0.5) * zw)}&w=${Math.round(zw)}#today`; }
  };
  if (small) {
    pic(body, cwAll, avail - 36);
    body.addSpacer(3);
    const row = body.addStack(); row.centerAlignContent(); text(row, r.time, NUM(13), C.ink); row.addSpacer(5); text(row, r.short, Font.systemFont(10.5), C.mute); row.addSpacer();
    if (r.next) {   // the next זמן: its name and time
      const nr = body.addStack(); nr.centerAlignContent();
      text(nr, r.next.name, HEB(11.5, true), r.next.red ? C.red : C.ink, { scale: 0.65 }); nr.addSpacer(4); nr.addSpacer(); text(nr, r.next.time, NUM(11.5), C.blue);
    }
  } else if (fam === 'medium') {
    const row = body.addStack(), side = 128; row.topAlignContent();
    pic(row, cwAll - side - 10, avail);
    row.addSpacer(10);
    const t = row.addStack(); t.layoutVertically(); t.size = new Size(side, avail);
    timeLine(t, 18); t.addSpacer(2);
    text(t, r.sun, Font.systemFont(10), C.ink, { lines: 2, scale: 0.8 });
    text(t, r.phase, Font.systemFont(10), C.mute, { scale: 0.7 }); t.addSpacer(3);
    nextLine(t, 10.5, 2);
  } else {
    const wide = fam === 'extraLarge', side = wide ? 220 : 0;
    const row = body.addStack(); row.topAlignContent();
    const textH = 112, ch = wide ? avail : avail - textH - 6;
    pic(row, cwAll - (wide ? side + 14 : 0), ch);
    let t = body;
    if (wide) { row.addSpacer(14); t = row.addStack(); t.layoutVertically(); t.size = new Size(side, 0); } else body.addSpacer(6);
    timeLine(t, 24); t.addSpacer(2);
    text(t, r.sun + ' · ' + r.phase, Font.systemFont(12), C.ink, { lines: wide ? 3 : 1, scale: 0.75 }); t.addSpacer(6);
    nextLine(t, 13, wide ? 2 : 1); t.addSpacer(6);
    text(t, r.day, HEB(13, false), C.ink, { scale: 0.7 });
    if (r.light) text(t, r.light, Font.systemFont(11.5), C.mute);
    if (wide) {   // and the rest of the day's zmanim
      t.addSpacer(10);
      const rest = day.z.filter(z => z[3] > now).slice(r.next && !r.next.when.startsWith('tomorrow') ? 1 : 0, 6);
      for (const z of rest) { const zr = t.addStack(); zr.centerAlignContent(); text(zr, z[0].split(' · ')[0], HEB(12.5, true), z[4] ? C.red : C.ink, { scale: 0.7 }); zr.addSpacer(); text(zr, z[2], NUM(12.5), C.ink); t.addSpacer(3); }
    }
  }
  close(w, body, 4, 9, small);
  w.refreshAfterDate = new Date(now + 10 * MIN);
  return w;
}

function limudWidget(d, fam, ticks) {
  const iso = todayIso(d.tz), day = d.days.find(x => x.iso === iso), T = (ticks && ticks.data) || {};
  // (a to-do without a date — it carries its first day — is gone once it was ticked on an earlier day)
  const doneBefore = it => !!it[4] && Object.keys(T).some(x => x >= it[4] && x < iso && T[x][it[0]] && T[x][it[0]][0]);
  const items = (day.limud || []).filter(it => !doneBefore(it));
  const on = k => !!(ticks && ticks.data && ticks.data[iso] && ticks.data[iso][k] && ticks.data[iso][k][0]);
  const done = items.filter(x => on(x[0])).length, n = items.length;
  const [W, H] = SIZE[fam] || SIZE.medium, small = fam === 'small';
  const { w, body } = frame('לימוד יומי', small ? `${done}/${n}` : (done === n && done ? 'כל הכבוד! ' : '') + `${done} of ${n} done`, small ? '' : day.hdm, SITE + '#daily', small);
  const avail = H - HEAD(small) - 4 - BOT(small);
  // [card, two lines, name size, what-to-learn size (0: none), box, padding, gap, narrowest column]
  // the whole list, in one column; never smaller than 11 points
  const levels = [[1, 1, 15, 11, 20, 7, 4], [1, 1, 15, 11, 20, 5, 3], [1, 1, 14, 10.5, 18, 4, 3], [1, 0, 14, 11, 18, 4, 4], [0, 0, 13, 10.5, 16, 2, 2], [0, 0, 12, 0, 14, 1, 1], [0, 0, 11, 0, 13, 0.5, 0.5],
    [0, 0, 10.5, 0, 12, 0.25, 0.25], [0, 0, 10, 0, 11, 0, 0]];
  // a row: its name on one line, or two when it would be cut (and then without what to learn beside it)
  const shape = (l, cw, it) => {
    const tw = cw - 14 - l[4] - 7, heb = /[֐-׿]/.test(it[1]);
    // (English in the Hebrew font is wider than the rough estimate)
    const nameW = TW(it[1], l[2], heb) * (heb ? 1 : 1.18), nameLines = nameW * 0.82 > tw ? 2 : 1;
    const subLines = !l[3] || !it[2] ? 0 : l[1] ? Math.min(2, Math.ceil(TW(it[2], l[3]) / tw)) : (nameLines === 1 && cw >= 180 && tw - nameW * (heb ? 1.2 : 1) > 70 ? 1 : 0);
    const h = l[6] + 2 * l[5] + Math.max(l[4], nameLines * LH(l[2], 1) + (l[1] ? subLines * LH(l[3]) : 0)) + (l[0] ? 2 : 0);
    return { nameLines, subLines, h };
  };
  const cols = 1, cw = COLW(W, 1), tallest = (l, count) => { let t = -l[6]; for (let j = 0; j < count; j++) t += shape(l, cw, items[j]).h; return t; };   // (no gap above the first)
  // (at the smallest, the items may be squeezed to 85% of their height, their text shrinking, before any is left off)
  const pick = levels.find(l => tallest(l, n) <= avail), l = pick || levels[levels.length - 1];
  let shown = n; if (!pick && tallest(l, n) * 0.85 > avail) while (shown > 1 && tallest(l, shown) * 0.85 > avail - 16) shown--;
  // each item a fixed height: its own, scaled so the list fills the height (up to half as tall again; then the gaps
  // grow a little, up to 10 points more); if the list would be too tall, the items and their text shrink instead
  const moreH = shown < n ? 16 : 0, own = j => shape(l, cw, items[j]).h - l[6], sum = Array.from({ length: shown }, (_, j) => own(j)).reduce((a, b) => a + b, 0);
  const room = avail - moreH - (shown - 1) * l[6], f = Math.max(0.85, Math.min(1.5, room / sum)), gapX = shown > 1 ? Math.max(0, Math.min(10, (room - sum * f) / (shown - 1))) : 0;
  columns(body, shown, cols, (st, j, isLast, first) => {
    const [k, he, en] = items[j], ok = on(k), url = small ? null : `scriptable:///run/${encodeURIComponent(Script.name())}?tick=${encodeURIComponent(k)}&iso=${iso}&on=${ok ? 0 : 1}`, sh = shape(l, cw, items[j]);
    if (!first) st.addSpacer(l[6] + gapX);
    const r = st.addStack(); r.centerAlignContent(); r.setPadding(l[5], 7, l[5], 7); r.cornerRadius = 9; r.size = new Size(0, own(j) * f);
    if (l[0]) { r.borderWidth = 1; r.borderColor = C.line; r.backgroundColor = ok ? C.tint : C.bg; }
    if (url) r.url = url;
    const bs = Math.min(l[4], own(j) * f - 2 * l[5] - 1);   // (no taller than its row)
    const box = r.addStack(); box.size = new Size(bs, bs); box.cornerRadius = bs * 0.3; box.centerAlignContent();
    if (ok) { box.backgroundColor = C.blue; text(box, '✓', Font.boldSystemFont(bs * 0.62), C.onBlue); } else { box.borderWidth = bs < 13 ? 1.5 : 2; box.borderColor = C.blue; }
    r.addSpacer(7);
    if (l[1] || sh.nameLines > 1) {
      const c = r.addStack(); c.layoutVertically();
      text(c, he, HEB(l[2], true), ok ? C.mute : C.ink, { lines: sh.nameLines, scale: 0.8 });
      if (l[1] && sh.subLines) text(c, en, Font.systemFont(l[3]), C.mute, { lines: sh.subLines });
    } else {
      text(r, he, HEB(l[2], true), ok ? C.mute : C.ink, { scale: 0.7 });
      if (sh.subLines) { r.addSpacer(6); text(r, en, Font.systemFont(l[3]), C.mute, { scale: 0.7 }); }
    }
    r.addSpacer();
  }, cols > 1 ? cw : 0);
  if (shown < n) { const m = body.addStack(); m.setPadding(3, 4, 0, 4); text(m, `+ ${n - shown} more: a larger size shows them all`, Font.systemFont(11), C.mute); }
  close(w, body, 4, 9, small);
  w.refreshAfterDate = new Date(Date.now() + 5 * MIN);   // (ticks made in the app or on the phone come in at the next refresh)
  return w;
}
function messageWidget(t) { const { w, body } = frame('זמנים', '', '', SITE); body.setPadding(10, 14, 0, 14); text(body, t, Font.systemFont(13), C.ink, { lines: 5 }); w.addSpacer(); return w; }

// The sizes each widget comes in, so that all of it fits. Scriptable offers every size, so a widget put in another
// size says which to use.
const SIZES_OK = { zmanim: ['large', 'extraLarge'], shabbat: ['small', 'medium'], month: ['medium', 'large', 'extraLarge'], limud: ['medium', 'large', 'extraLarge'], sun: ['small', 'medium', 'large', 'extraLarge'] };
const FAM_NAME = { small: 'Small', medium: 'Medium', large: 'Large', extraLarge: 'Extra Large' };
const TITLES = { zmanim: 'זמנים', shabbat: 'שבת', month: 'חודש', limud: 'לימוד יומי', sun: 'השמש' };
function sizeWidget(kind, fam) {
  const ok = SIZES_OK[kind].map(f => FAM_NAME[f]), small = fam === 'small', what = { zmanim: 'every זמן of the day', month: 'the whole month' }[kind] || 'all of it';
  const { w, body } = frame(TITLES[kind], '', '', SITE, small); body.setPadding(8, 12, 0, 12);
  text(body, HB(`Too small for ${what}. This widget comes in ${ok.length > 1 ? ok.slice(0, -1).join(', ') + ' or ' + ok[ok.length - 1] : ok[0]}.`), Font.systemFont(small ? 12 : 13), C.ink, { lines: 5 });
  body.addSpacer(4); text(body, 'Remove this one and add it again in one of those sizes.', Font.systemFont(small ? 11 : 12), C.mute, { lines: 3 });
  w.addSpacer(); return w;
}
function build(kind, fam, c) {
  const d = c.widget && c.widget.data;
  if (!d || !d.days || !d.days.length || (d.v || 1) < 2) return messageWidget('Open the זמנים app on this device once while signed in; it saves what this widget shows.');
  if (!d.days.some(x => x.iso === todayIso(d.tz))) return messageWidget('Open the זמנים app to bring this widget up to date.');
  if (SIZES_OK[kind] && fam && !SIZES_OK[kind].includes(fam)) return sizeWidget(kind, fam);
  return kind === 'shabbat' ? shabbatWidget(d, fam) : kind === 'month' ? monthWidget(d, fam, c.ticks) : kind === 'limud' ? limudWidget(d, fam, c.ticks) : kind === 'sun' ? sunWidget(d, fam) : zmanimWidget(d, fam);
}
// which widget: the Parameter if there is one, else the script's name ("Zmanim – לוח" and so on)
function kindOf(param, name) {
  const s = (String(param || '').trim() || String(name || '')).toLowerCase();
  if (/sun|chart|diagram|sky|שמש/.test(s)) return 'sun';
  if (/month|חודש/.test(s)) return 'month';
  if (/shabbat|שבת|calendar|week|לוח|שבוע/.test(s)) return 'shabbat';   // (the לוח widget has become the שבת one)
  if (/limud|checklist|לימוד/.test(s)) return 'limud';
  return 'zmanim';   // (also "Zmanim – all", from before: every זמן is now the only kind)
}

/* ---------- one script for each widget, so a widget is picked from the list of scripts ---------- */
// Scriptable keeps a script's icon in comment lines at the very top; these are kept when the script updates itself.
const META = /^\/\/ Variables used by Scriptable\.\n\/\/ These must be at the very top of the file\. Do not edit\.\n(?:\/\/ [^\n]*\n)?/;
const COPIES = [['Zmanim – שבת', 'star-of-david', 'shabbat'], ['Zmanim – month', 'calendar-alt', 'month'], ['Zmanim – לימוד יומי', 'check-square', 'limud'], ['Zmanim – sun', 'sun', 'sun']];
const scriptFm = () => module.filename.includes('/Mobile Documents/') ? FileManager.iCloud() : FileManager.local();
function makeCopies() {
  try {
    const lfm = FileManager.local(), stamp = lfm.joinPath(lfm.documentsDirectory(), 'zmanim-widget-copies.txt');
    if (lfm.fileExists(stamp) && Number(lfm.readString(stamp)) >= VERSION) return [];
    const sfm = scriptFm(), me = module.filename, dir = me.slice(0, me.lastIndexOf('/')), code = sfm.readString(me).replace(META, ''), made = [];
    for (const [name, glyph] of COPIES) {
      const path = sfm.joinPath(dir, name + '.js');
      if (path === me || sfm.fileExists(path)) continue;
      sfm.writeString(path, `// Variables used by Scriptable.\n// These must be at the very top of the file. Do not edit.\n// icon-color: deep-blue; icon-glyph: ${glyph};\n` + code);
      made.push(name);
    }
    lfm.writeString(stamp, String(VERSION));
    return made;
  } catch (e) { return []; }
}

/* ---------- keeping this script up to date ---------- */
// At most every 12 hours, fetch this script from the site; if it's newer, complete, and free of syntax errors, save it
// over this one. It takes effect the next time the script runs.
async function selfUpdate() {
  try {
    const lfm = FileManager.local(), stamp = lfm.joinPath(lfm.documentsDirectory(), 'zmanim-widget-checked-2.txt');
    if (lfm.fileExists(stamp) && Date.now() - Number(lfm.readString(stamp)) < 3600000) return false;
    lfm.writeString(stamp, String(Date.now()));
    const r = new Request(SITE + 'widgets/scriptable.js'); r.timeoutInterval = 10;
    const code = await r.loadString();
    if (!r.response || r.response.statusCode !== 200 || !code.trimEnd().endsWith('// end of the Zmanim widget script')) return false;
    const v = Number((code.match(/^const VERSION = (\d+);/m) || [])[1] || 0);
    if (!(v > VERSION)) return false;
    try { new (Object.getPrototypeOf(async function () {}).constructor)(code); } catch (e) { if (e instanceof SyntaxError) return false; }
    const me = module.filename, mfm = scriptFm(), meta = (mfm.readString(me).match(META) || [''])[0];
    mfm.writeString(me, meta + code.replace(META, ''));
    return true;
  } catch (e) { return false; }
}
// Bring the other Zmanim scripts (the ones this made, and any copy of it) up to this version, each keeping its icon,
// so one update reaches every widget.
function syncSiblings() {
  try {
    const sfm = scriptFm(), me = module.filename, dir = me.slice(0, me.lastIndexOf('/')), mine = sfm.readString(me).replace(META, '');
    for (const f of sfm.listContents(dir)) {
      if (!/\.js$/.test(f)) continue;
      const path = sfm.joinPath(dir, f); if (path === me) continue;
      let txt = ''; try { txt = sfm.readString(path) || ''; } catch (e) { continue; }   // (not downloaded from iCloud yet)
      if (!txt.trimEnd().endsWith('// end of the Zmanim widget script')) continue;
      const v = Number((txt.match(/^const VERSION = (\d+);/m) || [])[1] || 0);
      if (v < VERSION) sfm.writeString(path, (txt.match(META) || [''])[0] + mine);
    }
  } catch (e) {}
}

/* ---------- running ---------- */
let acct = loadAcct();
const q = args.queryParameters || {};
if (q.tick && q.iso && acct) {                       // a tap on an item of the לימוד יומי widget
  try { const v = await toggleTick(acct, q.iso, q.tick, q.on); await load(acct); const n = new Notification(); n.title = v ? '✓ Ticked' : 'Unticked'; n.body = 'לימוד יומי'; await n.schedule(); }
  catch (e) { const a = new Alert(); a.title = 'Couldn’t tick it'; a.message = e.message; await a.presentAlert(); }
  Script.complete();
} else if (config.runsInWidget) {
  await selfUpdate(); makeCopies(); syncSiblings();
  const kind = kindOf(args.widgetParameter, Script.name());
  const c = acct ? await load(acct) : null;
  Script.setWidget(c ? build(kind, config.widgetFamily, c) : messageWidget('Open Scriptable and run this script to sign in.'));
  Script.complete();
} else {                                             // run in the app: sign in, or try the widgets
  const updated = await selfUpdate(), made = makeCopies(); syncSiblings();
  if (!acct) { try { acct = await signIn(); } catch (e) { const a = new Alert(); a.title = 'Couldn’t sign in'; a.message = /INVALID|EMAIL_NOT_FOUND/.test(e.message) ? 'That email and password don’t match.' : e.message; await a.presentAlert(); } }
  if (acct) {
    const c = await load(acct), a = new Alert();
    a.title = 'זמנים widgets';
    a.message = `Signed in as ${acct.email}.` + (c.widget ? ` The widgets have ${c.widget.data.days.length} days, for ${c.widget.data.place}.` : ' Nothing for the widgets in your account yet: open the זמנים app on this device while signed in.') + (c.err ? ' (' + c.err + ')' : '') + (updated ? ' This script has just updated itself to the newest version: it takes effect the next time it runs.' : '')
      + (made.length ? `\n\nMade a script for each widget: ${made.join(', ')}. When you edit a widget, pick one of them as its Script.` : '');
    ['Preview זמנים', 'Preview שבת', 'Preview the month', 'Preview לימוד יומי', 'Preview the sun'].forEach(x => a.addAction(x));
    a.addDestructiveAction('Sign out'); a.addCancelAction('Done');
    const i = await a.presentAlert();
    if (i >= 0 && i <= 4) { const k = ['zmanim', 'shabbat', 'month', 'limud', 'sun'][i], wd = build(k, k === 'shabbat' ? 'medium' : 'large', c); await (k === 'shabbat' ? wd.presentMedium() : wd.presentLarge()); }
    if (i === 5) { saveAcct(null); try { fm.remove(CACHE); } catch (e) {} }
  }
  Script.complete();
}

// end of the Zmanim widget script
