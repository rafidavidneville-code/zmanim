// זמנים widgets for iPad and iPhone, in the free Scriptable app (https://scriptable.app).
// The widgets show what the זמנים web app keeps in your account (it saves the next 30 days whenever you open it on a
// phone or tablet): today's zmanim, the calendar, or לימוד יומי. Set it up:
//   1. In Scriptable, tap +, paste this whole script, and name it "Zmanim".
//   2. Run it once (▶) and sign in with your זמנים account.
//   3. On the home screen: long-press, tap Edit → Add Widget (or +), choose Scriptable, pick a size, and add it.
//      Long-press the new widget → Edit Widget: Script = Zmanim; Parameter = zmanim, calendar or limud.
// Tapping a widget opens the זמנים site. In the לימוד יומי widget (medium or larger), tapping an item ticks it.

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
const ROWS = { small: 4, medium: 4, large: 7, extraLarge: 7 };
function text(stack, t, font, color, o = {}) {
  const x = stack.addText(String(t)); x.font = font; x.textColor = color; x.lineLimit = o.lines || 1;
  if (o.op != null) x.textOpacity = o.op; if (o.right) x.rightAlignText(); if (o.scale) x.minimumScaleFactor = o.scale;
  return x;
}
function frame(title, l1, l2, url, small) {
  const w = new ListWidget(); w.backgroundColor = C.bg; w.url = url; w.setPadding(0, 0, 0, 0);
  const h = w.addStack(); h.backgroundColor = C.field; h.centerAlignContent(); h.setPadding(7, 14, 7, 14);
  text(h, title, HEB(small ? 17 : 20, true), Color.white());
  h.addSpacer();
  const r = h.addStack(); r.layoutVertically();
  for (const l of [l1, l2]) if (l) { const row = r.addStack(); row.addSpacer(); text(row, l, Font.systemFont(11), C.sub, { scale: 0.8 }); }
  const body = w.addStack(); body.layoutVertically(); body.setPadding(5, 9, 0, 9);
  return { w, body };
}
function sep(body) { const s = body.addStack(); s.size = new Size(0, 1); s.backgroundColor = C.line; }
function foot(w, t) { w.addSpacer(); if (!t) return; const f = w.addStack(); f.setPadding(0, 14, 8, 14); text(f, t, Font.systemFont(10), C.mute); f.addSpacer(); }

function zmanimWidget(d, fam) {
  const all = d.days, i0 = all.findIndex(x => x.iso === todayIso(d.tz)), now = Date.now();
  let day = all[i0], next = day.z.findIndex(z => z[3] > now), when = day.date;
  if (next < 0 && all[i0 + 1]) { day = all[i0 + 1]; next = 0; when = 'Tomorrow'; }
  const { w, body } = frame('זמנים', when, day.hdm, SITE + '#today', fam === 'small'), n = ROWS[fam] || 4, full = fam !== 'small' && fam !== 'medium';
  const from = Math.min(Math.max(0, next - 1), Math.max(0, day.z.length - n));
  day.z.slice(from, from + n).forEach((z, j) => {
    const k = from + j, isNext = k === next, past = next >= 0 && k < next, op = past ? 0.5 : 1;
    const r = body.addStack(); r.centerAlignContent(); r.setPadding(full ? 5 : 3, 7, full ? 5 : 3, 7); r.cornerRadius = 8;
    if (isNext) r.backgroundColor = C.tint;
    const left = r.addStack(); left.layoutVertically();
    text(left, fam === 'small' ? z[0].split(' · ')[0] : z[0], HEB(fam === 'small' ? 13 : 15, true), z[4] ? C.red : C.ink, { op, scale: 0.75 });
    if (full && z[1]) text(left, z[1], Font.systemFont(10), C.mute, { op });
    r.addSpacer();
    text(r, z[2], NUM(fam === 'small' ? 15 : 19), isNext ? C.blue : C.ink, { op });
    if (j < n - 1) sep(body);
  });
  if (full) foot(w, [...(day.chips || []).map(c => c[0]), d.place].filter(Boolean).join(' · ')); else w.addSpacer();
  const nz = day.z[next]; w.refreshAfterDate = new Date(Math.min(nz ? nz[3] + 60000 : now + 3600000, now + 3600000));
  return w;
}
function calendarWidget(d, fam) {
  const all = d.days, i0 = all.findIndex(x => x.iso === todayIso(d.tz));
  const { w, body } = frame('לוח', all[i0].he, all[i0].date, SITE + '#calendar', fam === 'small'), n = fam === 'small' ? 2 : fam === 'medium' ? 3 : 7;
  let k = 0;
  for (let i = i0; i < all.length && k < n; i++) {
    const day = all[i], chips = day.chips || [], red = chips.some(c => c[1]);
    const more = [...(day.times || []).map(t => t[0] + ' ' + t[1]), ...(day.mine || []).map(m => (m[0] ? m[0] + ' ' : '') + m[1])];
    if (!chips.length && !more.length && i !== i0) continue;
    if (k) sep(body);
    const r = body.addStack(); r.centerAlignContent(); r.setPadding(3, 4, 3, 6); r.cornerRadius = 8;
    if (i === i0) r.backgroundColor = C.tint;
    const db = r.addStack(); db.layoutVertically(); db.size = new Size(34, 0);
    const a = db.addStack(); a.addSpacer(); text(a, i === i0 ? 'TODAY' : day.wd.toUpperCase(), Font.semiboldSystemFont(8), i === i0 ? C.blue : C.mute); a.addSpacer();
    const b = db.addStack(); b.addSpacer(); text(b, day.dn, NUM(17), i === i0 ? C.blue : C.ink); b.addSpacer();
    r.addSpacer(6);
    const c = r.addStack(); c.layoutVertically();
    text(c, chips.length ? chips.map(x => x[0]).join(' · ') : day.hdm, HEB(14, true), red ? C.red : C.ink, { scale: 0.8 });
    if (more.length) text(c, more.join(' · '), Font.systemFont(11), C.mute, { lines: fam === 'small' ? 1 : 2 });
    r.addSpacer();
    k++;
  }
  w.addSpacer();
  w.refreshAfterDate = new Date(Date.now() + 3 * 3600000);
  return w;
}
function limudWidget(d, fam, ticks) {
  const iso = todayIso(d.tz), day = d.days.find(x => x.iso === iso), items = day.limud || [];
  const on = k => !!(ticks && ticks.data && ticks.data[iso] && ticks.data[iso][k] && ticks.data[iso][k][0]);
  const done = items.filter(x => on(x[0])).length;
  const small = fam === 'small', medium = fam === 'medium';
  const { w, body } = frame('לימוד יומי', small ? `${done}/${items.length}` : (done === items.length && done ? 'כל הכבוד! ' : '') + `${done} of ${items.length} done`, small ? '' : day.hdm, SITE + '#daily', small);
  items.forEach(([k, he, en], j) => {
    const ok = on(k), url = fam === 'small' ? null : `scriptable:///run/${encodeURIComponent(Script.name())}?tick=${k}&iso=${iso}`;
    if (j) body.addSpacer(4);
    const r = body.addStack(); r.centerAlignContent(); r.setPadding(small || medium ? 5 : 7, 8, small || medium ? 5 : 7, 8); r.cornerRadius = 10; r.borderWidth = 1; r.borderColor = C.line;
    r.backgroundColor = ok ? C.tint : C.bg; if (url) r.url = url;
    const box = r.addStack(); box.size = new Size(20, 20); box.cornerRadius = 6; box.centerAlignContent();
    if (ok) { box.backgroundColor = C.blue; text(box, '✓', Font.boldSystemFont(13), C.onBlue); } else { box.borderWidth = 2; box.borderColor = C.blue; }
    r.addSpacer(8);
    if (medium) {   // the name, then what to learn, on one line
      text(r, he, HEB(14, true), ok ? C.mute : C.ink); r.addSpacer(8); text(r, en, Font.systemFont(11), C.mute, { scale: 0.85 });
    } else {
      const c = r.addStack(); c.layoutVertically();
      text(c, he, HEB(small ? 13 : 15, true), ok ? C.mute : C.ink, { scale: 0.8 });
      if (!small) text(c, en, Font.systemFont(11), C.mute, { lines: 2 });
    }
    r.addSpacer();
  });
  foot(w, fam === 'small' ? '' : day.date + ' · tap one to tick it');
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

/* ---------- running ---------- */
let acct = loadAcct();
const q = args.queryParameters || {};
if (q.tick && q.iso && acct) {                       // a tap on an item of the לימוד יומי widget
  try { const v = await toggleTick(acct, q.iso, q.tick); await load(acct); const n = new Notification(); n.title = v ? '✓ Ticked' : 'Unticked'; n.body = 'לימוד יומי'; await n.schedule(); }
  catch (e) { const a = new Alert(); a.title = 'Couldn’t tick it'; a.message = e.message; await a.presentAlert(); }
  Script.complete();
} else if (config.runsInWidget) {
  const kind = String(args.widgetParameter || 'zmanim').trim().toLowerCase();
  Script.setWidget(acct ? build(kind, config.widgetFamily, await load(acct)) : messageWidget('Open Scriptable and run this script to sign in.'));
  Script.complete();
} else {                                             // run in the app: sign in, or try the widgets
  if (!acct) { try { acct = await signIn(); } catch (e) { const a = new Alert(); a.title = 'Couldn’t sign in'; a.message = /INVALID|EMAIL_NOT_FOUND/.test(e.message) ? 'That email and password don’t match.' : e.message; await a.presentAlert(); } }
  if (acct) {
    const c = await load(acct), a = new Alert();
    a.title = 'זמנים widgets';
    a.message = `Signed in as ${acct.email}.` + (c.widget ? ` The widgets have ${c.widget.data.days.length} days, for ${c.widget.data.place}.` : ' Nothing for the widgets in your account yet: open the זמנים app on this device while signed in.') + (c.err ? ' (' + c.err + ')' : '');
    ['Preview זמנים', 'Preview לוח (calendar)', 'Preview לימוד יומי'].forEach(x => a.addAction(x));
    a.addDestructiveAction('Sign out'); a.addCancelAction('Done');
    const i = await a.presentAlert();
    if (i >= 0 && i <= 2) await build(['zmanim', 'calendar', 'limud'][i], 'large', c).presentLarge();
    if (i === 3) { saveAcct(null); try { fm.remove(CACHE); } catch (e) {} }
  }
  Script.complete();
}
