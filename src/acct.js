
/* ---------- your account (email and password) ----------
   One account for the Tanach Reader, the Verb Atlas and this site: the Firebase project accounts-for-ai-websites,
   used through its REST API. The three sites are on one web address (rafidavidneville-code.github.io) and so share
   the browser's storage: the sign-in lives in localStorage under 'tanach:acct', where the Tanach Reader keeps it, and
   signing in or out on any of the three does it on all of them.
   Signed in, your settings, the daily checklist's ticks and your calendar events are kept in your account
   (Firestore users/<uid>/zmanim/<settings|ticks|events>, each { json: "{ data, t }" }) and merged with each device's own.
   Your Verb Atlas flashcards are read from users/<uid>/grammar/<doc>, which the Verb Atlas writes.
   If the database rules allow only the Tanach Reader's own collection, the documents are in users/<uid>/tanach
   instead, named zmanim-<name> and grammar-<doc> (the Tanach Reader ignores documents it doesn't know).
   The two places: a device used to pick one (the second, if the first was refused) and keep to it for good. A device
   that picked before the rules allowed the first, and a widget signed in after, then used different places and
   never saw each other's ticks. Now every sync reads both places, puts them together, and writes the result to each
   place it may write (the second only if it already has that document), so the app and the widgets agree whichever
   place each one reads.
   Inside the claude.ai preview outside requests are blocked, so accounts work on the website only. */
const FB = { key: 'AIzaSyD45BCoobOYMp7_lvHB3DSCWC0ZDpcusXc', project: 'accounts-for-ai-websites' };
const AKEY = 'tanach:acct';
const SITE = 'https://rafidavidneville-code.github.io/';
const WEBSITE = /(^|\.)github\.io$/.test(location.hostname) || /^(localhost|127\.0\.0\.1|zmanim\.test)$/.test(location.hostname);
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const lsSet = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
// the shared sign-in { email, uid, idToken, refreshToken, exp }, read fresh each time so a change on another site is seen
const sharedAcct = () => { const a = lsGet(AKEY, null); return a && a.uid && a.refreshToken ? a : null; };
let ZA = lsGet('zmanim.acct', {}) || {};       // this site's notes on the account: { uid, coll, err }
let SYNC = lsGet('zmanim.sync', {}) || {};     // { settingsT, sent: { name: json }, at }
// before the three sites shared one sign-in, this site kept its own copy: hand it over
if (ZA.main && ZA.main.uid) { if (WEBSITE && !sharedAcct() && ZA.main.refreshToken) lsSet(AKEY, { email: ZA.main.email || '', uid: ZA.main.uid, idToken: ZA.main.idToken, refreshToken: ZA.main.refreshToken, exp: ZA.main.exp || 0 }); ZA = { uid: ZA.main.uid, coll: ZA.main.coll }; }
const ACCT = { get main() { return WEBSITE ? sharedAcct() : null; } };
let acctState = '', acctTimer = 0, acctBusy = false, acctAgain = false;
const saveAcctLS = () => lsSet('zmanim.acct', ZA);
const saveSyncLS = () => lsSet('zmanim.sync', SYNC);

const FB_ERR = {
  EMAIL_EXISTS: 'There’s already an account with this email. Sign in instead.', EMAIL_NOT_FOUND: 'No account with this email.',
  INVALID_PASSWORD: 'That password isn’t right.', INVALID_LOGIN_CREDENTIALS: 'The email or the password isn’t right.',
  INVALID_EMAIL: 'That isn’t an email address.', MISSING_PASSWORD: 'Type a password.', USER_DISABLED: 'This account is switched off.',
  TOO_MANY_ATTEMPTS_TRY_LATER: 'Too many tries. Wait a little and try again.', NETWORK: 'Couldn’t reach the account service. Check your connection.',
};
const fbErr = e => { const m = String((e && e.message) || e); return FB_ERR[m.split(' ')[0].replace(/:$/, '')] || (/WEAK_PASSWORD/.test(m) ? 'The password needs at least 6 characters.' : m.replace(/_/g, ' ').toLowerCase()); };

async function fbCall(path, body) {
  let r; try { r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:${path}?key=${FB.key}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); }
  catch (e) { throw new Error('NETWORK'); }
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error((j.error && j.error.message) || 'NETWORK'); return j;
}
// the shared sign-in's ID token, refreshed when it is about to expire and written back for the other two sites
async function fbToken() {
  const a = sharedAcct(); if (!a) throw new Error('SIGNED_OUT');
  if (a.idToken && a.exp > Date.now() + 60000) return a.idToken;
  let r; try { r = await fetch(`https://securetoken.googleapis.com/v1/token?key=${FB.key}`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(a.refreshToken) }); }
  catch (e) { throw new Error('NETWORK'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const m = (j.error && j.error.message) || 'TOKEN';
    if (/TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND|INVALID_REFRESH_TOKEN/.test(m)) { const b = sharedAcct(); if (b && b.uid === a.uid) lsSet(AKEY, null); setTimeout(acctCheck); }
    throw new Error(m);
  }
  const b = sharedAcct(); if (!b || b.uid !== a.uid) throw new Error('SIGNED_OUT');
  Object.assign(b, { idToken: j.id_token, refreshToken: j.refresh_token || b.refreshToken, exp: Date.now() + (+j.expires_in || 3600) * 1000 }); lsSet(AKEY, b);
  return b.idToken;
}
const fsUser = () => `https://firestore.googleapis.com/v1/projects/${FB.project}/databases/(default)/documents/users/${(sharedAcct() || {}).uid}`;
async function fsReq(url, opt = {}) {
  let r; try { r = await fetch(url, Object.assign({}, opt, { headers: Object.assign({ Authorization: 'Bearer ' + await fbToken() }, opt.body ? { 'Content-Type': 'application/json' } : {}) })); }
  catch (e) { if (/SIGNED_OUT|TOKEN|INVALID|EXPIRED|USER_/.test(e.message)) throw e; throw new Error('NETWORK'); }
  if (r.status === 404) return null;
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error((j.error && (j.error.status || j.error.message)) || 'HTTP_' + r.status); e.status = r.status; throw e; }
  return j;
}
// list a collection of { json } documents; in the Tanach Reader's collection, only those named pre…
async function fsList(coll, pre) {
  const out = {}; let pt = '';
  do {
    const j = await fsReq(`${fsUser()}/${coll}?pageSize=100${pt ? '&pageToken=' + encodeURIComponent(pt) : ''}`);
    for (const d of (j && j.documents) || []) {
      let k = d.name.split('/').pop(); if (pre) { if (!k.startsWith(pre)) continue; k = k.slice(pre.length); }
      try { out[k] = JSON.parse(d.fields.json.stringValue); out[k]._u = d.updateTime; } catch (e) {}   // (_u: when it last changed)
    }
    pt = (j && j.nextPageToken) || '';
  } while (pt);
  return out;
}

/* ----- the shared sign-in: picked up on start, and when another site (in another tab) signs in or out ----- */
function acctCheck() {
  if (!WEBSITE) return;
  const a = sharedAcct(), uid = a ? a.uid : null;
  if (uid === (ZA.uid || null)) return;
  // another person, or signed out: this device's ticks, events and settings stay; the account's notes start afresh
  ZA = uid ? { uid } : {}; saveAcctLS();
  SYNC = { settingsT: SYNC.settingsT || 0 }; saveSyncLS();
  VA = null; lsSet('zmanim.va', null); acctState = '';
  if (booted) { acctChanged(); if (uid) { cloudSync(true); vaPull().catch(() => {}); } }
}
window.addEventListener('storage', e => { if (e.key === AKEY || e.key === null) acctCheck(); });

/* ----- signing in and out ----- */
async function acctSignIn(email, pw, create) {
  const j = await fbCall(create ? 'signUp' : 'signInWithPassword', { email, password: pw, returnSecureToken: true });
  lsSet(AKEY, { email: j.email || email, uid: j.localId, idToken: j.idToken, refreshToken: j.refreshToken, exp: Date.now() + (+j.expiresIn || 3600) * 1000 });
  ZA = { uid: j.localId }; saveAcctLS();
  SYNC = { settingsT: SYNC.settingsT || 0 }; saveSyncLS(); VA = null; lsSet('zmanim.va', null);
  await cloudSync(true);
  vaPull().catch(() => {});
}
// signing out here signs out the Tanach Reader and the Verb Atlas too, on this device
function acctSignOut() { lsSet(AKEY, null); ZA = {}; saveAcctLS(); SYNC = { settingsT: SYNC.settingsT || 0 }; saveSyncLS(); VA = null; lsSet('zmanim.va', null); acctState = ''; acctChanged(); }

/* ----- what is kept in the account ----- */
const NOSYNC = ['geoFix', 'useGeo', 'spotNames'];
const settingsData = () => { const o = {}; for (const k in P) if (!NOSYNC.includes(k)) o[k] = P[k]; if (P.useGeo) delete o.loc; return o; };
let lastSettingsJson = null;
// called by save(): a real change to the settings is dated, so the newest copy wins when devices are merged
function noteSettings(byUser) {
  const j = JSON.stringify(settingsData());
  if (lastSettingsJson != null && j !== lastSettingsJson && byUser) { SYNC.settingsT = Date.now(); saveSyncLS(); acctNote(); }
  lastSettingsJson = j;
}
const DOCS = ['settings', 'ticks', 'events'];
function acctNote() { if (!ACCT.main) return; clearTimeout(acctTimer); acctTimer = setTimeout(() => cloudSync(true), 1500); }
// The two places the documents can be (see the top), the first preferred; and every document kept there
const FS_PLACES = ['zmanim', 'tanach'];
const FS_DOCS = ['settings', 'ticks', 'events', 'widget', 'widget-ios'];
const placeUrl = (pl, name) => `${fsUser()}/${pl === 'tanach' ? 'tanach/zmanim-' + name : 'zmanim/' + name}`;
// One document from one place: its contents with _u (when it last changed); null if it isn't there; undefined if the
// rules don't let this site read that place
async function placeGet(pl, name) {
  try {
    const j = await fsReq(placeUrl(pl, name)); if (!j || !j.fields || !j.fields.json) return null;
    const o = JSON.parse(j.fields.json.stringValue); if (o && typeof o === 'object') o._u = j.updateTime; return o;
  } catch (e) { if (e.status === 403) return undefined; throw e; }
}
// (ifUnchanged: the time the document last changed, as read: then it is written only if no one has changed it since)
async function placePut(pl, name, payload, ifUnchanged) {
  const body = JSON.stringify({ fields: { json: { stringValue: JSON.stringify(payload) } } });
  await fsReq(placeUrl(pl, name) + '?updateMask.fieldPaths=json' + (ifUnchanged ? '&currentDocument.updateTime=' + encodeURIComponent(ifUnchanged) : ''), { method: 'PATCH', body });
}
// The same document from each place, put together: ticks and events joined, anything else the newer copy
function joinDoc(name, docs) {
  docs = docs.filter(Boolean); if (docs.length < 2) return docs[0] || null;
  if (name === 'ticks') return { data: docs.reduce((a, d) => mergeTicks(a, d.data), {}), t: Math.max(...docs.map(d => d.t || 0)) };
  if (name === 'events') return { data: docs.reduce((a, d) => mergeEvents(a, d.data), []), t: Math.max(...docs.map(d => d.t || 0)) };
  return docs.reduce((a, d) => (d.t || 0) > (a.t || 0) ? d : a);
}
// Reads every document from both places. Returns { got: { place: { name: doc } }, places: those it may use, first
// the one it writes to whatever happens }, or throws if it may use neither.
async function pullPlaces(names = FS_DOCS) {
  const got = {};
  await Promise.all(FS_PLACES.flatMap(pl => names.map(async n => { const v = await placeGet(pl, n); (got[pl] = got[pl] || {})[n] = v; })));
  const places = FS_PLACES.filter(pl => names.some(n => got[pl][n] !== undefined));
  if (!places.length) { const e = new Error('PERMISSION_DENIED'); e.status = 403; throw e; }
  const coll = places[0] === 'tanach' ? 'tanach' : undefined;
  if (ZA.coll !== coll) { if (coll) ZA.coll = coll; else delete ZA.coll; saveAcctLS(); }
  return { got, places };
}
// Writes a document to the place it is kept, and to the other place too if that already has it — each only where
// it differs. (ifUnchanged: true = only if no one changed it since it was read.)
async function pushPlaces(P2, name, payload, ifUnchanged) {
  const js = JSON.stringify(payload.data);
  for (const pl of P2.places) {
    const have = P2.got[pl][name];
    if (pl !== P2.places[0] && !have) continue;
    if (have && JSON.stringify(have.data) === js) continue;
    try { await placePut(pl, name, payload, ifUnchanged && have ? have._u : null); }
    catch (e) { if (pl === P2.places[0]) throw e; }   // (the other place: next time)
  }
}
async function cloudSync(quiet) {
  if (!ACCT.main) return;
  if (ZA.uid !== ACCT.main.uid) { acctCheck(); if (ZA.uid !== ACCT.main.uid) return; }
  if (acctBusy) { acctAgain = true; return; }
  acctBusy = true; acctState = 'syncing'; acctChanged(true);
  try {
    const P2 = await pullPlaces(), remote = {};
    for (const n of FS_DOCS) remote[n] = joinDoc(n, P2.places.map(pl => P2.got[pl][n]));
    const sent = SYNC.sent || (SYNC.sent = {}), changed = [];
    for (const name of DOCS) {
      const rm = remote[name] || null; let merged, t;
      if (name === 'settings') {
        const lt = SYNC.settingsT || 0, r = rm && rm.t || 0;
        if (rm && r > lt) { applyRemoteSettings(rm.data); SYNC.settingsT = r; changed.push(name); }
        merged = settingsData(); t = Math.max(lt, r);
      } else if (name === 'ticks') { merged = mergeTicks(TICKS, rm && rm.data); t = Date.now(); if (JSON.stringify(merged) !== JSON.stringify(TICKS)) { TICKS = merged; saveTicks(false); changed.push(name); } }
      else { merged = mergeEvents(EVENTS, rm && rm.data); t = Date.now(); if (JSON.stringify(merged) !== JSON.stringify(EVENTS)) { EVENTS = merged; saveEvents(false); changed.push(name); } }
      const js = JSON.stringify(merged);
      await pushPlaces(P2, name, { data: merged, t: t || Date.now() });   // (each place only if it differs)
      sent[name] = js;
    }
    try { await pushWidget(remote, P2); } catch (e) {}   // the widgets' data (src/widget.js)
    SYNC.at = Date.now(); saveSyncLS(); acctState = ''; if (ZA.err) { delete ZA.err; saveAcctLS(); }
    if (changed.length) cloudTookIn(changed);
    if (!quiet) zToast('Synced');
  } catch (e) {
    if (e.message === 'SIGNED_OUT' || !ACCT.main) { acctState = ''; return; }
    acctState = 'error'; ZA.err = fbErr(e); saveAcctLS();
    if (!quiet) zToast('Couldn’t sync: ' + fbErr(e));
  } finally {
    acctBusy = false; acctChanged(true);
    if (acctAgain) { acctAgain = false; setTimeout(() => cloudSync(true), 300); }
  }
}
function applyRemoteSettings(d) {
  if (!d || typeof d !== 'object') return;
  const keep = {}; for (const k of NOSYNC) keep[k] = P[k]; if (P.useGeo) keep.loc = P.loc;
  P = Object.assign({}, P, d, keep); normalise(); _f = {};
  try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {}
  lastSettingsJson = JSON.stringify(settingsData());
}
// what came in from another device: show it
function cloudTookIn() { if (typeof rerender === 'function') rerender(); }
// A tick made here goes to the account at once (only the ticks: quick), for the widgets and your other devices; the
// full sync follows as usual
let ticksPushT = 0;
function ticksPushSoon() { if (!ACCT.main) return; clearTimeout(ticksPushT); ticksPushT = setTimeout(ticksPush, 200); }
async function ticksPush() {
  if (!ACCT.main || ZA.uid !== ACCT.main.uid) return;
  try {
    const P2 = await pullPlaces(['ticks']), theirs = joinDoc('ticks', P2.places.map(pl => P2.got[pl].ticks));
    await pushPlaces(P2, 'ticks', { data: mergeTicks(TICKS, theirs && theirs.data), t: Date.now() });
  } catch (e) {}   // (the full sync tries again)
}
// Ticks made elsewhere (on a widget, or on another device) come in within 20 seconds while this page is open, and at
// once on coming back to it: only the ticks are read, which is quick. Not while you're typing or a panel is open.
async function ticksPoll() {
  if (!ACCT.main || document.hidden || acctBusy || ZA.uid !== ACCT.main.uid) return;
  const busy = () => !$('#sheetBg').hidden || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '');
  if (busy()) return;
  try {
    // (both places: a widget may keep its ticks in either)
    const P2 = await pullPlaces(['ticks']), docs = P2.places.map(pl => P2.got[pl].ticks);
    const all = joinDoc('ticks', docs), theirs = (all && all.data) || {}, merged = mergeTicks(TICKS, theirs);
    if (JSON.stringify(merged) !== JSON.stringify(TICKS) && !busy()) { TICKS = merged; saveTicks(false); cloudTookIn(['ticks']); }
    // ticks made here that the account hasn't got yet, or a place that lacks some: put right by a full sync
    if (docs.some((d, i) => (d || i === 0) && JSON.stringify(merged) !== JSON.stringify(d && d.data))) acctNote();
  } catch (e) {}
}

/* ----- your Verb Atlas flashcards, as the Verb Atlas saves them in the same account ----- */
let VA = lsGet('zmanim.va', null);   // { at, today: {…}, due: [[id, dueMs]], newLeft, week: { sunday: [[id, firstSeen, rating, times]] }, text: { id: [en, he] } }
let vaNone = false;                  // signed in, but the Verb Atlas hasn't saved anything to the account yet
const isoLocal = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const weekSunday = d => isoLocal(new Date(d.getFullYear(), d.getMonth(), d.getDate() - d.getDay()));
// what to say where the flashcards would be
const vaHint = () => !WEBSITE ? 'Open the website and sign in to see your Verb Atlas flashcards'
  : !ACCT.main ? 'Sign in to see your Verb Atlas flashcards'
  : 'Open the Verb Atlas while signed in, and your flashcards will show here';
async function vaPull() {
  if (!ACCT.main) return;
  const uid = ACCT.main.uid;
  // (where the Verb Atlas keeps them: its own collection, or the Tanach Reader's if the rules allow only that)
  let docs = null;
  try { docs = await fsList('grammar'); } catch (e) { if (e.status !== 403) throw e; }
  if (!docs || !Object.keys(docs).length) { try { docs = await fsList('tanach', 'grammar-'); } catch (e) { if (e.status !== 403) throw e; docs = docs || {}; } }
  if (!ACCT.main || ACCT.main.uid !== uid) return;
  if (!Object.keys(docs).length) { vaNone = true; VA = null; lsSet('zmanim.va', null); acctChanged(); return; }
  vaNone = false;
  const now = new Date(), end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime(), ymd = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  const due = [];
  for (const n in docs) {
    if (!/^cards-/.test(n)) continue;
    const lk = n.split('-')[1], c = (docs[n] && docs[n].c) || {};
    for (const k in c) {
      const a = String(c[k]).split(',').map(Number); if (a.length < 7) continue;
      const dueMs = a[5] * 6e4; if (dueMs < end) due.push([lk === 'x' ? k : lk + '|' + k, dueMs]);
    }
  }
  due.sort((a, b) => a[1] - b[1]);
  const pr = docs.prefs || {}, set = pr.set || {}, log = docs.log || {}, text = (docs.cardtext && docs.cardtext.text) || {};
  const newLeft = Math.max(0, (+set.newPerDay || 0) + (pr.day === ymd ? (+pr.extra || 0) - (+pr.newDone || 0) : 0));
  const week = {}, keepText = {};
  for (const w of Object.keys(log.seen || {}).sort().slice(-2)) {
    week[w] = Object.entries(log.seen[w] || {}).map(([id, v]) => { const a = String(v).split(',').map(Number); return [id, a[0] * 6e4, a[1], a[2]]; });
    for (const [id] of week[w]) if (text[id]) keepText[id] = String(text[id]).split('\t');
  }
  for (const [id] of due.slice(0, 80)) if (text[id]) keepText[id] = String(text[id]).split('\t');
  VA = { at: Date.now(), today: log.today || null, due: due.slice(0, 500), dueN: due.length, newLeft, week, text: keepText };
  lsSet('zmanim.va', VA);
  acctChanged();
}

/* ----- the account pop-up ----- */
const zToast = msg => { let t = $('#ztoast'); if (!t) { t = document.createElement('div'); t.id = 'ztoast'; t.className = 'ztoast'; t.setAttribute('role', 'status'); document.body.appendChild(t); } t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2600); };
let acctMode = 'in', acctMsg = '', acctNoteMsg = '';
// the way to the widgets page, from the account panel whether signed in or not
const acctWidgets = () => `<div class="awid"><div><b>Home-screen widgets</b><span class="small mute">Today’s ${txt('זמנים')}, this week’s ${txt('שבת')} times, the month, ${txt('לימוד יומי')} and the sun chart, on an iPad, iPhone or Android phone</span></div><a class="btn" href="#widgets">Set up widgets →</a></div>`;
function acctHtml() {
  if (!WEBSITE) return `<p>Accounts work on the website, where the site can reach your account.</p>
    <p><a class="btn pri" href="${SITE}zmanim/" target="_blank" rel="noopener">Open the Zmanim website →</a></p>
    <p class="small mute">There, sign in with the email and password you use on the Tanach Reader and the Verb Atlas. Your settings, ticks and calendar events will then follow you to every device.</p>`;
  if (!ACCT.main) {
    const up = acctMode === 'up';
    return `<p>${up ? 'Create an account' : 'Sign in'} with your email and a password. It’s one account for the Tanach Reader, the Verb Atlas and this site, so you can use the email and password you already have there.</p>
      <div class="seg" role="tablist"><button role="tab" aria-selected="${!up}" data-amode="in">Sign in</button><button role="tab" aria-selected="${up}" data-amode="up">Create account</button></div>
      <form id="aform" class="aform" novalidate>
        <label>Email<input id="aEmail" type="email" autocomplete="${up ? 'email' : 'username'}" inputmode="email" placeholder="you@example.com" required></label>
        <label>Password<input id="aPass" type="password" autocomplete="${up ? 'new-password' : 'current-password'}" ${up ? 'placeholder="At least 6 characters"' : ''} required></label>
        ${acctMsg ? `<p class="amsg warn" role="alert">${esc(acctMsg)}</p>` : ''}${acctNoteMsg ? `<p class="amsg ok" role="status">${esc(acctNoteMsg)}</p>` : ''}
        <button class="btn pri" type="submit">${up ? 'Create account' : 'Sign in'}</button>
        ${up ? '' : '<button type="button" class="linkbtn" id="aForgot">Forgot your password?</button>'}
      </form>
      <p class="small mute">Signed in, your settings, the daily checklist’s ticks and your calendar events follow you to every device, and the checklist shows your Verb Atlas flashcards.</p>
      <hr class="ahr">${acctWidgets()}<p class="small mute">The widgets show what’s in your account, so sign in first.</p>`;
  }
  const st = acctState === 'syncing' ? 'Syncing…' : acctState === 'error' ? 'Couldn’t sync: ' + (ZA.err || '') + ' Will try again.' : SYNC.at ? '✓ Synced ' + ago(SYNC.at) : 'Not synced yet';
  const va = VA ? `<p><b>Verb Atlas flashcards</b> · read ${ago(VA.at)}</p><div class="arow"><button class="btn" id="vaRefresh">Refresh flashcards</button></div>`
    : `<p><b>Verb Atlas flashcards</b> · ${vaNone ? 'none in your account yet. Open the Verb Atlas while signed in, and your flashcards will show in the daily checklist.' : 'not read yet.'}</p><div class="arow"><a class="btn" href="${SITE}grammar/#cards" target="_blank" rel="noopener">Open the Verb Atlas ↗</a><button class="btn" id="vaRefresh">Refresh</button></div>`;
  return `<p><b>${esc(ACCT.main.email || 'Signed in')}</b></p><p class="small ${acctState === 'error' ? 'warn' : 'mute'}">${esc(st)}</p>
    <div class="arow"><button class="btn" id="aSync">Sync now</button><button class="btn" id="aOut">Sign out</button></div>
    <p class="small mute">This is the same account as the Tanach Reader and the Verb Atlas. Signing in or out here does the same on them, on this device.</p>
    <hr class="ahr">${acctWidgets()}
    <hr class="ahr">${va}
    <p class="small mute">Kept in your account: your settings (except your current location), the daily checklist’s ticks and your calendar events. Signing out keeps everything on this device.</p>`;
}
function openAcct() { acctMsg = ''; acctNoteMsg = ''; openSheet(`<div class="sh-h"><div><h2 id="sheetT">Your account</h2></div>${closeX}</div><div id="acctBody">${acctHtml()}</div>`); }
function paintAcct() { const b = $('#acctBody'); if (b) b.innerHTML = acctHtml(); }
// the header button and anything on screen that shows the account
function acctChanged(quiet) {
  const btn = $('#acctBtn');
  if (btn) { const e = ACCT.main && ACCT.main.email; btn.textContent = e ? e[0].toUpperCase() : 'Sign in'; btn.classList.toggle('in', !!e); btn.setAttribute('aria-label', e ? 'Your account: ' + e : 'Sign in'); btn.dataset.state = acctState; }
  paintAcct();
  if (!quiet && typeof refreshDaily === 'function') refreshDaily();
}
document.addEventListener('submit', async e => {
  const f = e.target; if (f.id !== 'aform') return;
  e.preventDefault(); acctMsg = ''; acctNoteMsg = '';
  const em = $('#aEmail').value.trim(), pw = $('#aPass').value, up = acctMode === 'up';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { acctMsg = 'Enter your email address, like name@example.com.'; paintAcct(); return; }
  if (!pw || (up && pw.length < 6)) { acctMsg = up ? 'Choose a password of at least 6 characters.' : 'Enter your password.'; paintAcct(); return; }
  f.querySelector('[type=submit]').disabled = true;
  try { await acctSignIn(em, pw, up); acctMode = 'in'; zToast(up ? 'Your account is ready' : 'Signed in'); paintAcct(); }
  catch (x) { acctMsg = fbErr(x); paintAcct(); }
});
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'acctBtn') openAcct();
  else if (b.dataset.amode) { acctMode = b.dataset.amode; acctMsg = ''; paintAcct(); }
  else if (b.id === 'aOut') { acctSignOut(); zToast('Signed out of all three sites. What’s on this device stays here.'); }
  else if (b.id === 'aSync') cloudSync(false);
  else if (b.id === 'vaRefresh') { try { await vaPull(); zToast('Flashcards updated'); } catch (x) { zToast('Couldn’t read your flashcards: ' + fbErr(x)); } }
  else if (b.id === 'aForgot') {
    const em = ($('#aEmail') || {}).value || '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.trim())) { acctMsg = 'Type your email address above, then tap “Forgot your password?” again.'; paintAcct(); return; }
    try { await fbCall('sendOobCode', { requestType: 'PASSWORD_RESET', email: em.trim() }); acctMsg = ''; acctNoteMsg = 'A link to choose a new password is on its way to ' + em.trim() + '. Check your spam folder too.'; }
    catch (x) { acctMsg = fbErr(x); }
    paintAcct();
  }
});
