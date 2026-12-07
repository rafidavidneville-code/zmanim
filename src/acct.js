
/* ---------- your account (email and password) ----------
   The same accounts as the Tanach Reader: its Firebase project (accounts-for-ai-websites), used through the REST API.
   Signed in, your settings, the daily checklist's ticks and your calendar events are kept in your account
   (Firestore users/<uid>/zmanim/<settings|ticks|events>, each { json: "{ data, t }" }) and merged with each device's own.
   If the database rules allow only the Tanach Reader's own collection, the same documents go to
   users/<uid>/tanach/zmanim-<name> instead (the Tanach Reader ignores documents it doesn't know).
   The Verb Atlas (rafidavidneville-code/grammar) keeps its accounts in its own Firebase project (verb-atlas-9d820): the
   site signs in there with the same email and password to read your flashcards (users/<uid>/data/…), or you connect
   it with its own password.
   On rafidavidneville-code.github.io the three sites share the browser's storage, so a sign-in on the Tanach Reader
   or the Verb Atlas is picked up here, and signing in here also signs in the Tanach Reader if it isn't signed in.
   Inside the claude.ai preview outside requests are blocked, so accounts work on the website only. */
const FB = {
  main: { key: 'AIzaSyD45BCoobOYMp7_lvHB3DSCWC0ZDpcusXc', project: 'accounts-for-ai-websites' },
  va: { key: 'AIzaSyD2VZIkkq_Hoc_qmf-G_xW6bQG5TAoslbc', project: 'verb-atlas-9d820' },
};
const SITE = 'https://rafidavidneville-code.github.io/';
const WEBSITE = /(^|\.)github\.io$/.test(location.hostname) || /^(localhost|127\.0\.0\.1|zmanim\.test)$/.test(location.hostname);
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const lsSet = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let ACCT = lsGet('zmanim.acct', {}) || {};     // { main: { email, uid, idToken, refreshToken, exp, coll }, va: { … }, vaMsg }
let SYNC = lsGet('zmanim.sync', {}) || {};     // { settingsT, sent: { name: json }, at }
let acctState = '', acctTimer = 0, acctBusy = false, acctAgain = false;
const saveAcctLS = () => lsSet('zmanim.acct', ACCT);
const saveSyncLS = () => lsSet('zmanim.sync', SYNC);

const FB_ERR = {
  EMAIL_EXISTS: 'There’s already an account with this email. Sign in instead.', EMAIL_NOT_FOUND: 'No account with this email.',
  INVALID_PASSWORD: 'That password isn’t right.', INVALID_LOGIN_CREDENTIALS: 'The email or the password isn’t right.',
  INVALID_EMAIL: 'That isn’t an email address.', MISSING_PASSWORD: 'Type a password.', USER_DISABLED: 'This account is switched off.',
  TOO_MANY_ATTEMPTS_TRY_LATER: 'Too many tries. Wait a little and try again.', NETWORK: 'Couldn’t reach the account service. Check your connection.',
};
const fbErr = e => { const m = String((e && e.message) || e); return FB_ERR[m.split(' ')[0].replace(/:$/, '')] || (/WEAK_PASSWORD/.test(m) ? 'The password needs at least 6 characters.' : m.replace(/_/g, ' ').toLowerCase()); };

async function fbCall(w, path, body) {
  let r; try { r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:${path}?key=${FB[w].key}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); }
  catch (e) { throw new Error('NETWORK'); }
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error((j.error && j.error.message) || 'NETWORK'); return j;
}
async function fbToken(w) {
  const a = ACCT[w]; if (!a) throw new Error('SIGNED_OUT');
  if (a.idToken && a.exp > Date.now() + 60000) return a.idToken;
  let r; try { r = await fetch(`https://securetoken.googleapis.com/v1/token?key=${FB[w].key}`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(a.refreshToken) }); }
  catch (e) { throw new Error('NETWORK'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const m = (j.error && j.error.message) || 'TOKEN'; if (/TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND|INVALID_REFRESH_TOKEN/.test(m)) { delete ACCT[w]; saveAcctLS(); } throw new Error(m); }
  Object.assign(a, { idToken: j.id_token, refreshToken: j.refresh_token, exp: Date.now() + (+j.expires_in || 3600) * 1000 }); saveAcctLS();
  return a.idToken;
}
const fsUser = w => `https://firestore.googleapis.com/v1/projects/${FB[w].project}/databases/(default)/documents/users/${ACCT[w].uid}`;
async function fsReq(w, url, opt = {}) {
  let r; try { r = await fetch(url, Object.assign({}, opt, { headers: Object.assign({ Authorization: 'Bearer ' + await fbToken(w) }, opt.body ? { 'Content-Type': 'application/json' } : {}) })); }
  catch (e) { if (/SIGNED_OUT|TOKEN|INVALID|EXPIRED/.test(e.message)) throw e; throw new Error('NETWORK'); }
  if (r.status === 404) return null;
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error((j.error && (j.error.status || j.error.message)) || 'HTTP_' + r.status); e.status = r.status; throw e; }
  return j;
}
// Firestore's typed values → plain values
const fsVal = v => !v ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? +v.integerValue : 'doubleValue' in v ? v.doubleValue
  : 'booleanValue' in v ? v.booleanValue : 'mapValue' in v ? fsMap(v.mapValue.fields) : 'arrayValue' in v ? (v.arrayValue.values || []).map(fsVal) : 'timestampValue' in v ? v.timestampValue : null;
const fsMap = f => { const o = {}; for (const k in f || {}) o[k] = fsVal(f[k]); return o; };

/* ----- sign-ins already made on the other sites (same storage on github.io) ----- */
function adoptSignIns() {
  if (!WEBSITE) return;
  if (!ACCT.main) {
    const t = lsGet('tanach:acct', null);
    if (t && t.uid && t.refreshToken) { ACCT.main = { email: t.email || '', uid: t.uid, idToken: t.idToken, refreshToken: t.refreshToken, exp: t.exp || 0 }; saveAcctLS(); }
  }
  if (!ACCT.va && !ACCT.vaOff && window.indexedDB) adoptVerbAtlas();
}
// the Verb Atlas uses the Firebase SDK, which keeps its sign-in in IndexedDB (firebaseLocalStorageDb)
function adoptVerbAtlas() {
  let q; try { q = indexedDB.open('firebaseLocalStorageDb'); } catch (e) { return; }
  q.onupgradeneeded = () => { try { q.transaction.abort(); } catch (e) {} };   // it isn't there: don't create it
  q.onerror = () => {};
  q.onsuccess = () => {
    const db = q.result;
    try {
      const g = db.transaction('firebaseLocalStorage', 'readonly').objectStore('firebaseLocalStorage').get(`firebase:authUser:${FB.va.key}:[DEFAULT]`);
      g.onsuccess = () => {
        const u = g.result && (g.result.value || g.result), tm = u && u.stsTokenManager;
        if (u && u.uid && tm && tm.refreshToken && !ACCT.va) {
          ACCT.va = { email: u.email || '', uid: u.uid, idToken: tm.accessToken, refreshToken: tm.refreshToken, exp: tm.expirationTime || 0 }; saveAcctLS();
          vaPull().catch(() => {});
        }
        db.close();
      };
      g.onerror = () => db.close();
    } catch (e) { db.close(); }
  };
}

/* ----- signing in and out ----- */
async function acctSignIn(email, pw, create) {
  const j = await fbCall('main', create ? 'signUp' : 'signInWithPassword', { email, password: pw, returnSecureToken: true });
  ACCT.main = { email: j.email, uid: j.localId, idToken: j.idToken, refreshToken: j.refreshToken, exp: Date.now() + (+j.expiresIn || 3600) * 1000 };
  SYNC = { settingsT: SYNC.settingsT || 0 }; saveSyncLS(); saveAcctLS();
  // the Tanach Reader shares this account: sign it in too, unless someone is signed in there already
  if (!lsGet('tanach:acct', null)) lsSet('tanach:acct', { email: j.email, uid: j.localId, idToken: j.idToken, refreshToken: j.refreshToken, exp: ACCT.main.exp });
  // the Verb Atlas has its own accounts: try the same email and password there
  if (!ACCT.va) { try { await vaSignIn(email, pw); } catch (e) { ACCT.vaMsg = /INVALID|NOT_FOUND|PASSWORD/.test(e.message) ? 'nomatch' : 'error'; saveAcctLS(); } }
  await cloudSync(true);
}
async function vaSignIn(email, pw) {
  const j = await fbCall('va', 'signInWithPassword', { email, password: pw, returnSecureToken: true });
  ACCT.va = { email: j.email, uid: j.localId, idToken: j.idToken, refreshToken: j.refreshToken, exp: Date.now() + (+j.expiresIn || 3600) * 1000 };
  delete ACCT.vaMsg; delete ACCT.vaOff; saveAcctLS();
  await vaPull();
}
function acctSignOut() { delete ACCT.main; delete ACCT.va; ACCT.vaOff = 1; SYNC = { settingsT: SYNC.settingsT || 0 }; saveSyncLS(); saveAcctLS(); VA = null; lsSet('zmanim.va', null); acctState = ''; acctChanged(); }
function vaDisconnect() { delete ACCT.va; ACCT.vaOff = 1; saveAcctLS(); VA = null; lsSet('zmanim.va', null); acctChanged(); }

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
function acctNote() { if (!ACCT.main || !WEBSITE) return; clearTimeout(acctTimer); acctTimer = setTimeout(() => cloudSync(true), 1500); }
const docUrl = (name, coll) => `${fsUser('main')}/${coll === 'tanach' ? 'tanach/zmanim-' + name : 'zmanim/' + name}`;
async function cloudPullMain() {
  const coll = ACCT.main.coll || 'zmanim', out = {};
  const j = await fsReq('main', `${fsUser('main')}/${coll}?pageSize=50`);
  for (const d of (j && j.documents) || []) {
    let k = d.name.split('/').pop(); if (coll === 'tanach') { if (!k.startsWith('zmanim-')) continue; k = k.slice(7); }
    try { out[k] = JSON.parse(d.fields.json.stringValue); } catch (e) {}
  }
  return out;
}
async function cloudPush(name, payload) {
  const body = JSON.stringify({ fields: { json: { stringValue: JSON.stringify(payload) } } });
  try { await fsReq('main', docUrl(name, ACCT.main.coll) + '?updateMask.fieldPaths=json', { method: 'PATCH', body }); }
  catch (e) {
    // the database rules may allow only the Tanach Reader's own collection: keep the documents there instead
    if (e.status === 403 && ACCT.main.coll !== 'tanach') { ACCT.main.coll = 'tanach'; saveAcctLS(); throw new Error('RETRY'); }
    throw e;
  }
}
async function cloudSync(quiet) {
  if (!ACCT.main || !WEBSITE) return;
  if (acctBusy) { acctAgain = true; return; }
  acctBusy = true; acctState = 'syncing'; acctChanged(true);
  try {
    let remote;
    try { remote = await cloudPullMain(); }
    catch (e) { if (e.status === 403 && ACCT.main.coll !== 'tanach') { ACCT.main.coll = 'tanach'; saveAcctLS(); remote = await cloudPullMain(); } else throw e; }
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
      if (!rm || JSON.stringify(rm.data) !== js) {
        try { await cloudPush(name, { data: merged, t: t || Date.now() }); }
        catch (e) { if (e.message === 'RETRY') await cloudPush(name, { data: merged, t: t || Date.now() }); else throw e; }
      }
      sent[name] = js;
    }
    SYNC.at = Date.now(); saveSyncLS(); acctState = '';
    if (changed.length) cloudTookIn(changed);
    if (!quiet) zToast('Synced');
  } catch (e) {
    acctState = 'error'; ACCT.err = fbErr(e); saveAcctLS();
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

/* ----- your Verb Atlas flashcards ----- */
let VA = lsGet('zmanim.va', null);   // { at, today: {…}, due: [[id, dueMs]], newLeft, week: { sunday: [[id, firstSeen, rating, times]] }, text: { id: [en, he] } }
const isoLocal = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const weekSunday = d => isoLocal(new Date(d.getFullYear(), d.getMonth(), d.getDate() - d.getDay()));
async function vaPull() {
  if (!ACCT.va || !WEBSITE) return;
  const j = await fsReq('va', `${fsUser('va')}/data?pageSize=100`);
  const docs = {}; for (const d of (j && j.documents) || []) docs[d.name.split('/').pop()] = fsMap(d.fields);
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
  VA = { at: Date.now(), email: ACCT.va.email, today: log.today || null, due: due.slice(0, 500), dueN: due.length, newLeft, week, text: keepText };
  lsSet('zmanim.va', VA);
  acctChanged();
}

/* ----- the account pop-up ----- */
const zToast = msg => { let t = $('#ztoast'); if (!t) { t = document.createElement('div'); t.id = 'ztoast'; t.className = 'ztoast'; t.setAttribute('role', 'status'); document.body.appendChild(t); } t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2600); };
let acctMode = 'in', acctMsg = '', acctNoteMsg = '';
function acctHtml() {
  if (!WEBSITE) return `<p>Accounts work on the website, where the site can reach your account.</p>
    <p><a class="btn pri" href="${SITE}zmanim/" target="_blank" rel="noopener">Open the Zmanim website →</a></p>
    <p class="small mute">There, sign in with the email and password you use on the Tanach Reader. Your settings, ticks and calendar events will then follow you to every device.</p>`;
  if (!ACCT.main) {
    const up = acctMode === 'up';
    return `<p>${up ? 'Create an account' : 'Sign in'} with your email and a password. It’s the same account as the Tanach Reader, so you can use the email and password you already have there.</p>
      <div class="seg" role="tablist"><button role="tab" aria-selected="${!up}" data-amode="in">Sign in</button><button role="tab" aria-selected="${up}" data-amode="up">Create account</button></div>
      <form id="aform" class="aform" novalidate>
        <label>Email<input id="aEmail" type="email" autocomplete="${up ? 'email' : 'username'}" inputmode="email" placeholder="you@example.com" required></label>
        <label>Password<input id="aPass" type="password" autocomplete="${up ? 'new-password' : 'current-password'}" ${up ? 'placeholder="At least 6 characters"' : ''} required></label>
        ${acctMsg ? `<p class="amsg warn" role="alert">${esc(acctMsg)}</p>` : ''}${acctNoteMsg ? `<p class="amsg ok" role="status">${esc(acctNoteMsg)}</p>` : ''}
        <button class="btn pri" type="submit">${up ? 'Create account' : 'Sign in'}</button>
        ${up ? '' : '<button type="button" class="linkbtn" id="aForgot">Forgot your password?</button>'}
      </form>
      <p class="small mute">Signed in, your settings, the daily checklist’s ticks and your calendar events follow you to every device, and the checklist can show your Verb Atlas flashcards.</p>`;
  }
  const st = acctState === 'syncing' ? 'Syncing…' : acctState === 'error' ? 'Couldn’t sync: ' + (ACCT.err || '') + ' Will try again.' : SYNC.at ? '✓ Synced ' + ago(SYNC.at) : 'Not synced yet';
  const va = ACCT.va
    ? `<p><b>Verb Atlas</b> · connected as ${esc(ACCT.va.email || 'you')}${VA ? ' · read ' + ago(VA.at) : ''}</p><div class="arow"><button class="btn" id="vaRefresh">Refresh flashcards</button><button class="btn" id="vaOff">Disconnect</button></div>`
    : `<p><b>Verb Atlas</b> · not connected${ACCT.vaMsg === 'nomatch' ? ' (the same email and password didn’t work there)' : ''}. Connect it to see your flashcards in the daily checklist.</p>
      <form id="vaform" class="aform" novalidate><label>Verb Atlas email<input id="vaEmail" type="email" autocomplete="username" value="${esc(ACCT.main.email || '')}"></label>
      <label>Verb Atlas password<input id="vaPass" type="password" autocomplete="current-password"></label>${acctMsg ? `<p class="amsg warn" role="alert">${esc(acctMsg)}</p>` : ''}
      <button class="btn pri" type="submit">Connect Verb Atlas</button></form>`;
  return `<p><b>${esc(ACCT.main.email || 'Signed in')}</b></p><p class="small ${acctState === 'error' ? 'warn' : 'mute'}">${esc(st)}</p>
    <div class="arow"><button class="btn" id="aSync">Sync now</button><button class="btn" id="aOut">Sign out</button></div>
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
  const f = e.target; if (f.id !== 'aform' && f.id !== 'vaform') return;
  e.preventDefault(); acctMsg = ''; acctNoteMsg = '';
  if (f.id === 'aform') {
    const em = $('#aEmail').value.trim(), pw = $('#aPass').value, up = acctMode === 'up';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { acctMsg = 'Enter your email address, like name@example.com.'; paintAcct(); return; }
    if (!pw || (up && pw.length < 6)) { acctMsg = up ? 'Choose a password of at least 6 characters.' : 'Enter your password.'; paintAcct(); return; }
    f.querySelector('[type=submit]').disabled = true;
    try { await acctSignIn(em, pw, up); acctMode = 'in'; zToast(up ? 'Your account is ready' : 'Signed in'); paintAcct(); }
    catch (x) { acctMsg = fbErr(x); paintAcct(); }
  } else {
    const em = $('#vaEmail').value.trim(), pw = $('#vaPass').value;
    if (!em || !pw) { acctMsg = 'Enter the email and password you use on the Verb Atlas.'; paintAcct(); return; }
    f.querySelector('[type=submit]').disabled = true;
    try { await vaSignIn(em, pw); zToast('Verb Atlas connected'); paintAcct(); }
    catch (x) { acctMsg = fbErr(x); paintAcct(); }
  }
});
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'acctBtn') openAcct();
  else if (b.dataset.amode) { acctMode = b.dataset.amode; acctMsg = ''; paintAcct(); }
  else if (b.id === 'aOut') { acctSignOut(); zToast('Signed out. What’s on this device stays here.'); }
  else if (b.id === 'aSync') cloudSync(false);
  else if (b.id === 'vaOff') vaDisconnect();
  else if (b.id === 'vaRefresh') { try { await vaPull(); zToast('Flashcards updated'); } catch (x) { zToast('Couldn’t reach the Verb Atlas: ' + fbErr(x)); } }
  else if (b.id === 'aForgot') {
    const em = ($('#aEmail') || {}).value || '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.trim())) { acctMsg = 'Type your email address above, then tap “Forgot your password?” again.'; paintAcct(); return; }
    try { await fbCall('main', 'sendOobCode', { requestType: 'PASSWORD_RESET', email: em.trim() }); acctMsg = ''; acctNoteMsg = 'A link to choose a new password is on its way to ' + em.trim() + '. Check your spam folder too.'; }
    catch (x) { acctMsg = fbErr(x); }
    paintAcct();
  }
});
