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

/* ---------- drawing ---------- */
const todayIso = tz => { const p = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); return p; };
const ROWS = { small: 5, medium: 5, large: 12, extraLarge: 12 };
function frame(title, sub, url) {
  const w = new ListWidget(); w.backgroundColor = BG; w.url = url;
  w.setPadding(12, 14, 10, 14);
  const h = w.addStack(); h.centerAlignContent();
  if (sub) { const s = h.addText(sub); s.font = Font.systemFont(11); s.textColor = SOFT; s.lineLimit = 1; }
  h.addSpacer();
  const t = h.addText(title); t.font = Font.boldSystemFont(14); t.textColor = WHITE; t.lineLimit = 1; t.rightAlignText();
  w.addSpacer(6);
  return w;
}
function line(w, left, right, o = {}) {   // a time (or date) on the left, the Hebrew on the right
  const s = w.addStack(); s.centerAlignContent();
  if (o.url) s.url = o.url;
  const size = o.size || 13;
  if (left) { const a = s.addText(left); a.font = o.bold ? Font.boldMonospacedSystemFont(size) : Font.monospacedSystemFont(size); a.textColor = o.dim ? DIM : WHITE; a.lineLimit = 1; }
  s.addSpacer(8);
  const b = s.addText(right); b.font = o.bold ? Font.boldSystemFont(size) : Font.systemFont(size); b.textColor = o.dim ? DIM : (o.soft ? SOFT : WHITE);
  b.lineLimit = o.lines || 1; b.rightAlignText(); b.minimumScaleFactor = 0.8;
  w.addSpacer(2);
}
function note(w, text) { const t = w.addText(text); t.font = Font.systemFont(12); t.textColor = SOFT; t.rightAlignText(); }
function foot(w, text) { if (!text) return; w.addSpacer(); const t = w.addText(text); t.font = Font.systemFont(10); t.textColor = SOFT; t.lineLimit = 1; t.rightAlignText(); }

function zmanimWidget(d, fam) {
  const all = d.days, i0 = all.findIndex(x => x.iso === todayIso(d.tz)), now = Date.now();
  let day = all[i0], next = day.z.findIndex(z => z[2] > now), title = day.he, sub = day.date;
  if (next < 0 && all[i0 + 1]) { day = all[i0 + 1]; next = 0; title = day.he; sub = 'Tomorrow'; }
  const w = frame(title, sub, SITE + '#today'), n = ROWS[fam] || 5;
  const from = Math.min(Math.max(0, next - 1), Math.max(0, day.z.length - n));
  day.z.slice(from, from + n).forEach((z, j) => line(w, z[1], z[0], { bold: from + j === next, dim: next >= 0 && from + j < next, size: fam === 'small' ? 12 : 13 }));
  foot(w, (day.chips || []).join(' · ') || d.place);
  const nz = day.z[next]; w.refreshAfterDate = new Date(Math.min(nz ? nz[2] + 60000 : now + 3600000, now + 3600000));
  return w;
}
function calendarWidget(d, fam) {
  const all = d.days, i0 = all.findIndex(x => x.iso === todayIso(d.tz));
  const w = frame(all[i0].he, all[i0].date, SITE + '#calendar'), n = Math.max(2, Math.floor((ROWS[fam] || 5) * 0.75));
  let k = 0;
  for (let i = i0; i < all.length && k < n; i++) {
    const day = all[i], parts = [...(day.chips || []), ...(day.times || []).map(t => t[0] + ' ' + t[1]), ...(day.mine || []).map(m => (m[0] ? m[0] + ' ' : '') + m[1])];
    if (!parts.length && i !== i0) continue;
    line(w, i === i0 ? 'Today' : i === i0 + 1 ? 'Tmrw' : day.date.replace(/^\w+ /, ''), parts.join(' · ') || '—', { bold: i === i0, lines: fam === 'small' ? 1 : 2, size: 12 });
    k++;
  }
  w.refreshAfterDate = new Date(Date.now() + 3 * 3600000);
  return w;
}
function limudWidget(d, fam, ticks) {
  const iso = todayIso(d.tz), day = d.days.find(x => x.iso === iso), items = day.limud || [];
  const on = k => !!(ticks && ticks.data && ticks.data[iso] && ticks.data[iso][k] && ticks.data[iso][k][0]);
  const done = items.filter(x => on(x[0])).length;
  const w = frame('לימוד יומי', `${done} / ${items.length}`, SITE + '#daily');
  for (const [k, he, en] of items) {
    const url = fam === 'small' ? null : `scriptable:///run/${encodeURIComponent(Script.name())}?tick=${k}&iso=${iso}`;
    line(w, on(k) ? '☑' : '☐', he, { url, bold: true, size: 14 });
    if (fam !== 'small') line(w, '', en, { url, soft: true, size: 11, lines: 1 });
  }
  foot(w, fam === 'small' ? day.he : day.date + ' · ' + day.he + ' · tap one to tick it');
  w.refreshAfterDate = new Date(Date.now() + 1800000);
  return w;
}
function messageWidget(text) { const w = frame('זמנים', '', SITE); note(w, text); return w; }

function build(kind, fam, c) {
  const d = c.widget && c.widget.data;
  if (!d || !d.days || !d.days.length) return messageWidget('Open the זמנים app on this device once while signed in; it saves what this widget shows.');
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
