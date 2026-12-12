// זמנים widgets for iPad and iPhone, in the free Scriptable app (https://scriptable.app).
// The widgets show what the זמנים web app keeps in your account (it saves the next 30 days whenever you open it on a
// phone or tablet): today's zmanim, the calendar, or לימוד יומי. Set it up (once: after that the script keeps
// itself up to date from the site):
//   1. In Scriptable, delete any old "Zmanim" script first. Tap +, tap in the empty page, Paste. The last line must be
//      "// end of the Zmanim widget script" — if it isn't, the copy was cut short: delete it and paste again.
//   2. Tap the name at the top and call it "Zmanim". Run it once (▶) and sign in with your זמנים account.
//   3. On the home screen: press and hold, tap Edit → Add Widget, choose Scriptable, pick a size, and add it.
//      Press and hold the new widget → Edit Widget: Script = Zmanim; Parameter = zmanim, calendar or limud.
// Tapping a widget opens the זמנים site. In the לימוד יומי widget (medium or larger), tapping an item ticks it.

const VERSION = 20261212;   // the site's copy is fetched now and then; a newer one is saved over this script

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
const docPath = (a, name) => a.coll === 'tanach' ? `users/${a.uid}/tanach/zmanim-${name}` : `users/${a.uid}/zmanim/${name}`;
async function getDoc(a, name) {
  try {
    const j = await send('GET', `${DOCS}/${docPath(a, name)}`, null, { token: await token(a) });
    return JSON.parse(j.fields.json.stringValue);
  } catch (e) {
    if (e.code === 404) return null;
    if (e.code === 403 && a.coll !== 'tanach') { a.coll = 'tanach'; saveAcct(a); return getDoc(a, name); }
    throw e;
  }
}
// what the widgets show, and the checklist's ticks; kept on this device for when there's no connection
async function load(a) {
  let c = {}; try { if (fm.fileExists(CACHE)) c = JSON.parse(fm.readString(CACHE)); } catch (e) {}
  if (a) {
    try {
      const [w, t] = await Promise.all([getDoc(a, 'widget'), getDoc(a, 'ticks')]);
      if (w) c.widget = w; if (t) c.ticks = t; c.at = Date.now();
      fm.writeString(CACHE, JSON.stringify(c));
    } catch (e) { c.err = e.message; }
  }
  return c;
}
async function toggleTick(a, iso, k) {
  const t = (await getDoc(a, 'ticks')) || { data: {}, t: 0 };
  t.data = t.data || {}; const day = t.data[iso] = t.data[iso] || {};
  day[k] = [day[k] && day[k][0] ? 0 : 1, Date.now()]; t.t = Date.now();
  const write = { update: { name: `projects/${PROJECT}/databases/(default)/documents/${docPath(a, 'ticks')}`, fields: { json: { stringValue: JSON.stringify(t) } } }, updateMask: { fieldPaths: ['json'] } };
  await send('POST', `${DOCS}:commit`, { writes: [write] }, { token: await token(a) });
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
// the widget's size in points (iPads differ a little; these err on the small side), and how tall a line of type is
const SIZE = { small: [155, 155], medium: [330, 155], large: [330, 345], extraLarge: [690, 345] };
const LH = (size, heb) => size * (heb ? 1.28 : 1.22);
const HEAD = small => small ? 30 : 40;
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
  text(h, title, HEB(small ? 17 : 20, true), Color.white(), { scale: 0.8 });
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
function foot(w, t) { w.addSpacer(); if (!t) return; const f = w.addStack(); f.setPadding(0, 14, 8, 14); text(f, t, Font.systemFont(10), C.mute); f.addSpacer(); }

/* Each widget is fitted to its size: it takes the largest type at which everything that matters fits, uses two
   columns on a wide widget when that shows more, and leaves off what doesn't fit rather than cutting a row in half.
   Names that are too long for their line shrink (minimumScaleFactor) before they are shortened. */
function zmanimWidget(d, fam) {
  const all = d.days, i0 = all.findIndex(x => x.iso === todayIso(d.tz)), now = Date.now();
  let day = all[i0], next = day.z.findIndex(z => z[3] > now), when = day.date;
  if (next < 0 && all[i0 + 1]) { day = all[i0 + 1]; next = 0; when = 'Tomorrow'; }
  const [W, H] = SIZE[fam] || SIZE.medium, small = fam === 'small';
  const { w, body } = frame('זמנים', when, day.hdm, SITE + '#today', small);
  const avail = H - HEAD(small) - 8;
  // [name, opinion (0: none), time, padding]
  const levels = [[15, 10, 19, 5], [14, 9.5, 17, 3], [14, 0, 17, 3], [12.5, 0, 15, 2], [11.5, 0, 13.5, 1]];
  const rowH = l => 2 * l[3] + Math.max(LH(l[0], 1) + (l[1] ? LH(l[1]) : 0), LH(l[2])) + 1;
  const colsOk = COLW(W, 2) >= 140 ? [1, 2] : [1], start0 = Math.max(0, next - 1), want = day.z.length - start0;
  let pick = null;
  for (const l of levels) { for (const cols of colsOk) { const per = Math.floor(avail / rowH(l)); if (per * cols >= want) { pick = [l, cols, per]; break; } } if (pick) break; }
  if (!pick) { const l = levels[levels.length - 1]; pick = [l, colsOk[colsOk.length - 1], Math.max(1, Math.floor(avail / rowH(l)))]; }
  const [l, cols, per] = pick, cap = per * cols, start = Math.max(0, start0 - Math.max(0, cap - want)), list = day.z.slice(start, start + cap);
  const cw = COLW(W, cols);
  columns(body, list.length, cols, (st, j, last) => {
    const z = list[j], k = start + j, isNext = k === next, op = next >= 0 && k < next ? 0.5 : 1;
    const r = st.addStack(); r.centerAlignContent(); r.setPadding(l[3], 6, l[3], 6); r.cornerRadius = 7;
    if (isNext) r.backgroundColor = C.tint;
    const left = r.addStack(); left.layoutVertically();
    const room = cw - 14 - TW(z[2], l[2]) - 8, name = TW(z[0], l[0], 1) * 0.7 > room && z[0].includes(' · ') ? z[0].split(' · ')[0] : z[0];
    text(left, name, HEB(l[0], true), z[4] ? C.red : C.ink, { op, scale: 0.7 });
    if (l[1] && z[1]) text(left, z[1], Font.systemFont(l[1]), C.mute, { op, scale: 0.8 });
    r.addSpacer();
    text(r, z[2], NUM(l[2]), isNext ? C.blue : C.ink, { op });
    if (!last) sep(st);
  }, cols > 1 ? cw : 0);
  const used = Math.ceil(list.length / cols) * rowH(l);
  if (avail - used >= 18) foot(w, [...(day.chips || []).map(c => c[0]), d.place].filter(Boolean).join(' · ')); else w.addSpacer();
  const nz = day.z[next]; w.refreshAfterDate = new Date(Math.min(nz ? nz[3] + 60000 : now + 3600000, now + 3600000));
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
function calendarWidget(d, fam) {
  const all = d.days, i0 = all.findIndex(x => x.iso === todayIso(d.tz));
  const [W, H] = SIZE[fam] || SIZE.medium, small = fam === 'small';
  const { w, body } = frame('לוח', all[i0].he, all[i0].date, SITE + '#calendar', small);
  const avail = H - HEAD(small) - 8;
  const list = [];
  for (let i = i0; i < all.length; i++) {
    const day = all[i], chips = day.chips || [];
    // the Hebrew times first, then your events and to-dos
    const more = [...(day.times || []).map(t => ISO(t[0] + ' ' + t[1])), ...(day.mine || []).map(m => ISO((m[0] ? m[0] + ' ' : '') + m[1]))];
    if (chips.length || more.length || i === i0) list.push({ i, day, chips: chips.map(c => c[0]), red: chips.some(c => c[1]), more });
  }
  // [weekday, day number, first line, second line, lines of it, padding] — the last one is a single line
  const levels = [[8, 17, 14, 11, 2, 4], [8, 15, 13, 10.5, 1, 3], [0, 13, 12, 0, 0, 2]];
  const textW = l => W - 18 - (l[4] ? 34 : 24) - 12 - 6;
  const lines = (x, l) => {
    const head = x.chips.length ? x.chips : [x.day.hdm];
    if (!l[4]) return [fitItems([...head, ...x.more], l[2], true, textW(l), 1, 0.9), ''];
    return [fitItems(head, l[2], true, textW(l), 1, 0.9),
      x.more.length ? fitItems(x.more, l[3], false, textW(l), l[4], l[4] === 1 ? 0.9 : 1) : x.chips.length ? x.day.hdm : ''];
  };
  const rowH = (x, l) => {
    if (!l[4]) return 2 * l[5] + Math.max(LH(l[1]), LH(l[2], 1)) + 1;
    const t2 = lines(x, l)[1];
    return 2 * l[5] + Math.max(LH(l[0]) + LH(l[1]), LH(l[2], 1) + (t2 ? Math.min(l[4], Math.ceil(TW(t2, l[3]) / (textW(l) * 0.94))) : 0) * LH(l[3])) + 1;
  };
  const fits = l => { let s = 0, n = 0; for (const x of list) { s += rowH(x, l); if (s > avail) break; n++; } return n; };
  const l = levels.find(l => fits(l) >= Math.min(list.length, l[4] === 2 ? 5 : 4)) || levels[levels.length - 1];
  const shown = list.slice(0, Math.max(1, fits(l)));
  shown.forEach((x, k) => {
    if (k) sep(body);
    const r = body.addStack(); r.centerAlignContent(); r.setPadding(l[5], 4, l[5], 6); r.cornerRadius = 7;
    if (x.i === i0) r.backgroundColor = C.tint;
    const db = r.addStack(); db.layoutVertically(); db.size = new Size(l[4] ? 34 : 24, 0);
    if (l[4]) { const a = db.addStack(); a.addSpacer(); text(a, x.i === i0 ? 'TODAY' : x.day.wd.toUpperCase(), Font.semiboldSystemFont(l[0]), x.i === i0 ? C.blue : C.mute); a.addSpacer(); }
    const b = db.addStack(); b.addSpacer(); text(b, x.day.dn, NUM(l[1]), x.i === i0 ? C.blue : C.ink); b.addSpacer();
    r.addSpacer(6);
    const c = r.addStack(); c.layoutVertically();
    const [t1, t2] = lines(x, l);
    if (!l[4]) text(c, t1, HEB(l[2], true), x.red ? C.red : C.ink, { scale: 0.75 });
    else {
      text(c, t1, HEB(l[2], true), x.red ? C.red : C.ink, { scale: 0.8 });
      if (t2) text(c, t2, Font.systemFont(l[3]), C.mute, { lines: l[4], scale: l[4] === 1 ? 0.8 : 1 });
    }
    r.addSpacer();
  });
  w.addSpacer();
  w.refreshAfterDate = new Date(Date.now() + 3 * 3600000);
  return w;
}
function limudWidget(d, fam, ticks) {
  const iso = todayIso(d.tz), day = d.days.find(x => x.iso === iso), items = day.limud || [];
  const on = k => !!(ticks && ticks.data && ticks.data[iso] && ticks.data[iso][k] && ticks.data[iso][k][0]);
  const done = items.filter(x => on(x[0])).length, n = items.length;
  const [W, H] = SIZE[fam] || SIZE.medium, small = fam === 'small';
  const { w, body } = frame('לימוד יומי', small ? `${done}/${n}` : (done === n && done ? 'כל הכבוד! ' : '') + `${done} of ${n} done`, small ? '' : day.hdm, SITE + '#daily', small);
  const avail = H - HEAD(small) - 8;
  // [card, two lines, name size, what-to-learn size (0: none), box, padding, gap, narrowest column]
  const levels = [[1, 1, 15, 11, 20, 7, 4, 200], [1, 0, 14, 11, 18, 4, 4, 200], [0, 0, 13, 10.5, 16, 2, 2, 140], [0, 0, 12, 0, 14, 1, 1, 120]];
  // a row: its name on one line, or two when it would be cut (and then without what to learn beside it)
  const shape = (l, cw, it) => {
    const tw = cw - 14 - l[4] - 7, heb = /[֐-׿]/.test(it[1]);
    const nameLines = TW(it[1], l[2], heb) * 0.8 > tw ? 2 : 1;
    const subLines = !l[3] || !it[2] ? 0 : l[1] ? Math.min(2, Math.ceil(TW(it[2], l[3]) / tw)) : (nameLines === 1 && cw >= 180 && tw - TW(it[1], l[2], heb) * (heb ? 1.2 : 1) > 70 ? 1 : 0);
    const h = l[6] + 2 * l[5] + Math.max(l[4], nameLines * LH(l[2], 1) + (l[1] ? subLines * LH(l[3]) : 0)) + (l[0] ? 2 : 0);
    return { nameLines, subLines, h };
  };
  const tallest = (l, cols, count) => { const cw = COLW(W, cols), per = Math.ceil(count / cols); let t = 0; for (let c = 0; c < cols; c++) { let s = 0; for (let j = c * per; j < Math.min(count, (c + 1) * per); j++) s += shape(l, cw, items[j]).h; t = Math.max(t, s); } return t; };
  let pick = null;
  for (const l of levels) { for (const cols of [1, 2]) if ((cols === 1 || COLW(W, 2) >= l[7]) && tallest(l, cols, n) <= avail) { pick = [l, cols]; break; } if (pick) break; }
  const last = levels[levels.length - 1], [l, cols] = pick || [last, COLW(W, 2) >= last[7] ? 2 : 1];
  let shown = n; if (!pick) while (shown > 1 && tallest(l, cols, shown) > avail - 16) shown--;
  const cw = COLW(W, cols);
  columns(body, shown, cols, (st, j, isLast, first) => {
    const [k, he, en] = items[j], ok = on(k), url = small ? null : `scriptable:///run/${encodeURIComponent(Script.name())}?tick=${encodeURIComponent(k)}&iso=${iso}`, sh = shape(l, cw, items[j]);
    if (!first) st.addSpacer(l[6]);
    const r = st.addStack(); r.centerAlignContent(); r.setPadding(l[5], 7, l[5], 7); r.cornerRadius = 9;
    if (l[0]) { r.borderWidth = 1; r.borderColor = C.line; r.backgroundColor = ok ? C.tint : C.bg; }
    if (url) r.url = url;
    const box = r.addStack(); box.size = new Size(l[4], l[4]); box.cornerRadius = l[4] * 0.3; box.centerAlignContent();
    if (ok) { box.backgroundColor = C.blue; text(box, '✓', Font.boldSystemFont(l[4] * 0.62), C.onBlue); } else { box.borderWidth = 2; box.borderColor = C.blue; }
    r.addSpacer(7);
    if (l[1] || sh.nameLines > 1) {
      const c = r.addStack(); c.layoutVertically();
      text(c, he, HEB(l[2], true), ok ? C.mute : C.ink, { lines: sh.nameLines, scale: 0.8 });
      if (l[1] && sh.subLines) text(c, en, Font.systemFont(l[3]), C.mute, { lines: sh.subLines });
    } else {
      text(r, he, HEB(l[2], true), ok ? C.mute : C.ink, { scale: 0.8 });
      if (sh.subLines) { r.addSpacer(6); text(r, en, Font.systemFont(l[3]), C.mute, { scale: 0.75 }); }
    }
    r.addSpacer();
  }, cols > 1 ? cw : 0);
  if (shown < n) { const m = body.addStack(); m.setPadding(3, 4, 0, 4); text(m, `+ ${n - shown} more · tap to open the checklist`, Font.systemFont(11), C.mute); }
  w.addSpacer();
  w.refreshAfterDate = new Date(Date.now() + 1800000);
  return w;
}
function messageWidget(t) { const { w, body } = frame('זמנים', '', '', SITE); body.setPadding(10, 14, 0, 14); text(body, t, Font.systemFont(13), C.ink, { lines: 5 }); w.addSpacer(); return w; }

function build(kind, fam, c) {
  const d = c.widget && c.widget.data;
  if (!d || !d.days || !d.days.length || (d.v || 1) < 2) return messageWidget('Open the זמנים app on this device once while signed in; it saves what this widget shows.');
  if (!d.days.some(x => x.iso === todayIso(d.tz))) return messageWidget('Open the זמנים app to bring this widget up to date.');
  return kind === 'calendar' ? calendarWidget(d, fam) : kind === 'limud' ? limudWidget(d, fam, c.ticks) : zmanimWidget(d, fam);
}

/* ---------- keeping this script up to date ---------- */
// At most every 12 hours, fetch this script from the site; if it's newer, complete, and free of syntax errors, save it
// over this one. It takes effect the next time the script runs.
async function selfUpdate() {
  try {
    const lfm = FileManager.local(), stamp = lfm.joinPath(lfm.documentsDirectory(), 'zmanim-widget-checked.txt');
    if (lfm.fileExists(stamp) && Date.now() - Number(lfm.readString(stamp)) < 12 * 3600000) return false;
    lfm.writeString(stamp, String(Date.now()));
    const r = new Request(SITE + 'widgets/scriptable.js'); r.timeoutInterval = 10;
    const code = await r.loadString();
    if (!r.response || r.response.statusCode !== 200 || !code.trimEnd().endsWith('// end of the Zmanim widget script')) return false;
    const v = Number((code.match(/^const VERSION = (\d+);/m) || [])[1] || 0);
    if (!(v > VERSION)) return false;
    try { new (Object.getPrototypeOf(async function () {}).constructor)(code); } catch (e) { if (e instanceof SyntaxError) return false; }
    const me = module.filename, mfm = me.includes('/Mobile Documents/') ? FileManager.iCloud() : FileManager.local();
    mfm.writeString(me, code);
    return true;
  } catch (e) { return false; }
}

/* ---------- running ---------- */
let acct = loadAcct();
const q = args.queryParameters || {};
if (q.tick && q.iso && acct) {                       // a tap on an item of the לימוד יומי widget
  try { const v = await toggleTick(acct, q.iso, q.tick); await load(acct); const n = new Notification(); n.title = v ? '✓ Ticked' : 'Unticked'; n.body = 'לימוד יומי'; await n.schedule(); }
  catch (e) { const a = new Alert(); a.title = 'Couldn’t tick it'; a.message = e.message; await a.presentAlert(); }
  Script.complete();
} else if (config.runsInWidget) {
  await selfUpdate();
  const kind = String(args.widgetParameter || 'zmanim').trim().toLowerCase();
  Script.setWidget(acct ? build(kind, config.widgetFamily, await load(acct)) : messageWidget('Open Scriptable and run this script to sign in.'));
  Script.complete();
} else {                                             // run in the app: sign in, or try the widgets
  const updated = await selfUpdate();
  if (!acct) { try { acct = await signIn(); } catch (e) { const a = new Alert(); a.title = 'Couldn’t sign in'; a.message = /INVALID|EMAIL_NOT_FOUND/.test(e.message) ? 'That email and password don’t match.' : e.message; await a.presentAlert(); } }
  if (acct) {
    const c = await load(acct), a = new Alert();
    a.title = 'זמנים widgets';
    a.message = `Signed in as ${acct.email}.` + (c.widget ? ` The widgets have ${c.widget.data.days.length} days, for ${c.widget.data.place}.` : ' Nothing for the widgets in your account yet: open the זמנים app on this device while signed in.') + (c.err ? ' (' + c.err + ')' : '') + (updated ? ' This script has just updated itself to the newest version: it takes effect the next time it runs.' : '');
    ['Preview זמנים', 'Preview לוח (calendar)', 'Preview לימוד יומי'].forEach(x => a.addAction(x));
    a.addDestructiveAction('Sign out'); a.addCancelAction('Done');
    const i = await a.presentAlert();
    if (i >= 0 && i <= 2) await build(['zmanim', 'calendar', 'limud'][i], 'large', c).presentLarge();
    if (i === 3) { saveAcct(null); try { fm.remove(CACHE); } catch (e) {} }
  }
  Script.complete();
}

// end of the Zmanim widget script
