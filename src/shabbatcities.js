/* ===== Shabbat times in other places (#shabbat-times) =====
   Search any town in the world (places-search.json, tools/make_search_places.py), or choose a country for its main
   towns, and see that week's Shabbat times there, in that place's own clock. Looking never changes your own location.
   The places you keep are remembered on this device. */

// weeks when the parsha outside Israel differs from Israel's ('' = a festival there): tools/make_diaspora_parsha.mjs
const DIASPORA_PARSHA = {"2026-05-23":"","2026-05-30":"נשא","2026-06-06":"בהעלתך","2026-06-13":"שלח־לך","2026-06-20":"קורח","2026-06-27":"חוקת־בלק","2027-06-12":"","2027-06-19":"נשא","2027-06-26":"בהעלתך","2027-07-03":"שלח־לך","2027-07-10":"קורח","2027-07-17":"חוקת־בלק","2029-04-07":"","2029-04-14":"שמיני","2029-04-21":"תזריע־מצרע","2029-04-28":"אחרי מות־קדשים","2029-05-05":"אמור","2029-05-12":"בהר־בחקתי","2030-06-08":"","2030-06-15":"נשא","2030-06-22":"בהעלתך","2030-06-29":"שלח־לך","2030-07-06":"קורח","2030-07-13":"חוקת־בלק","2032-04-03":"","2032-04-10":"שמיני","2032-04-17":"תזריע־מצרע","2032-04-24":"אחרי מות־קדשים","2032-05-01":"אמור","2032-05-08":"בהר־בחקתי","2033-06-04":"","2033-06-11":"נשא","2033-06-18":"בהעלתך","2033-06-25":"שלח־לך","2033-07-02":"קורח","2033-07-09":"חוקת־בלק","2036-04-19":"","2036-04-26":"שמיני","2036-05-03":"תזריע־מצרע","2036-05-10":"אחרי מות־קדשים","2036-05-17":"אמור","2036-05-24":"בהר־בחקתי","2039-04-16":"","2039-04-23":"שמיני","2039-04-30":"תזריע־מצרע","2039-05-07":"אחרי מות־קדשים","2039-05-14":"אמור","2039-05-21":"בהר־בחקתי","2040-05-19":"","2040-05-26":"נשא","2040-06-02":"בהעלתך","2040-06-09":"שלח־לך","2040-06-16":"קורח","2040-06-23":"חוקת־בלק","2042-04-12":"","2042-04-19":"שמיני","2042-04-26":"תזריע־מצרע","2042-05-03":"אחרי מות־קדשים","2042-05-10":"אמור","2042-05-17":"בהר־בחקתי","2043-05-02":"","2043-05-09":"אחרי מות","2043-05-16":"קדשים","2043-05-23":"אמור","2043-05-30":"בהר","2043-06-06":"בחקתי","2043-06-13":"במדבר","2043-06-20":"נשא","2043-06-27":"בהעלתך","2043-07-04":"שלח־לך","2043-07-11":"קורח","2043-07-18":"חוקת","2043-07-25":"בלק","2043-08-01":"פינחס","2043-08-08":"מטות־מסעי","2046-04-28":"","2046-05-05":"אחרי מות","2046-05-12":"קדשים","2046-05-19":"אמור","2046-05-26":"בהר","2046-06-02":"בחקתי","2046-06-09":"במדבר","2046-06-16":"נשא","2046-06-23":"בהעלתך","2046-06-30":"שלח־לך","2046-07-07":"קורח","2046-07-14":"חוקת","2046-07-21":"בלק","2046-07-28":"פינחס","2046-08-04":"מטות־מסעי","2047-06-01":"","2047-06-08":"נשא","2047-06-15":"בהעלתך","2047-06-22":"שלח־לך","2047-06-29":"קורח","2047-07-06":"חוקת־בלק","2049-04-24":"","2049-05-01":"אחרי מות","2049-05-08":"קדשים","2049-05-15":"אמור","2049-05-22":"בהר","2049-05-29":"בחקתי","2049-06-05":"במדבר","2049-06-12":"נשא","2049-06-19":"בהעלתך","2049-06-26":"שלח־לך","2049-07-03":"קורח","2049-07-10":"חוקת","2049-07-17":"בלק","2049-07-24":"פינחס","2049-07-31":"מטות־מסעי","2050-05-28":"","2050-06-04":"נשא","2050-06-11":"בהעלתך","2050-06-18":"שלח־לך","2050-06-25":"קורח","2050-07-02":"חוקת־בלק"};

let SP = null, spP = null;   // the search list, loaded when the page is first opened
const loadSearch = () => spP || (spP = fetch('places-search.json').then(r => r.ok ? r.json() : Promise.reject()).catch(() => { spP = null; return null; }).then(d => (SP = d)));
let shWeek = 0, shQuery = '', shCountry = '';
const shCities = () => { const a = lsGet('zmanim.shabCities', []); return Array.isArray(a) ? a.filter(p => p && p.loc && validTz(p.loc.tz)) : []; };
const ccName = cc => { try { return new Intl.DisplayNames(['en'], { type: 'region' }).of(cc === 'PS' ? 'IL' : cc) || cc; } catch (e) { return cc; } };
const foldName = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f\u0591-\u05bd\u05bf-\u05c7'’‘ʼ`"]/g, '').replace(/[-־]/g, ' ').toLowerCase().replace(/q/g, 'k').trim();
const idOf = (name, lat, lng) => name + '|' + (+lat).toFixed(2) + '|' + (+lng).toFixed(2);
// a row of the search list as a place: its clock, whether it keeps Israel's days, and its candle-lighting custom
function placeFromRow(r) {
  const [name, cc, st, lat, lng, elev, tz, , he] = r, il = cc === 'IL' || cc === 'PS';
  const known = CITIES.find(c => kmBetween(lat, lng, c.lat, c.lng) < 6);
  return { id: idOf(name, lat, lng), name, he, sub: [st, ccName(cc)].filter(Boolean).join(', '), loc: { name, lat, lng, elev, tz: SP.tz[tz] }, il, cand: 'c' + (known ? known.candles : 18) };
}
const placeFromCity = c => ({ id: idOf(c.name, c.lat, c.lng), name: c.name, sub: c.country, loc: { name: c.name, lat: c.lat, lng: c.lng, elev: c.elev, tz: c.tz }, il: c.il, cand: 'c' + c.candles });

function searchPlaces(q, n) {
  const f = foldName(q); if (!SP || f.length < 2) return [];
  if (!SP.f) SP.f = SP.p.map(r => foldName(r[0]) + '\n' + foldName(r[9]) + '\n' + foldName(r[8]));
  // (a second word may name the country or the state: "Lakewood NJ", "Manchester UK")
  const words = f.split(/[ ,]+/), tries = [[f, '']];
  for (let i = words.length - 1; i > 0; i--) tries.push([words.slice(0, i).join(' '), words.slice(i).join(' ')]);
  for (const [nm, rest] of tries) {
    const first = [], then = [];
    for (let i = 0; i < SP.p.length && first.length < n; i++) {
      const s = SP.f[i], k = s.indexOf(nm); if (k < 0) continue;
      if (rest) { const r = SP.p[i], where = foldName([r[2], r[1], ccName(r[1]), r[1] === 'GB' ? 'uk england' : r[1] === 'US' ? 'usa america' : ''].join(' ')); if (!rest.split(' ').every(w => where.includes(w))) continue; }
      if (k === 0 || s[k - 1] === '\n') first.push(SP.p[i]); else if (then.length < n) then.push(SP.p[i]);
    }
    if (first.length || then.length) return first.concat(then).slice(0, n);
  }
  return [];
}

// the Shabbat of the week being shown, and what it is called there
const shRd = () => { const t = todayRd(); return t + (6 - dow(t)) + 7 * shWeek; };
function shTitle(rd, il) {
  const w = parshaWeek(rd), iso = isoOf(rd);
  const abroad = !il && iso in DIASPORA_PARSHA ? DIASPORA_PARSHA[iso] : null;
  if (abroad) return 'פרשת ' + abroad;
  if (abroad === null && w && w.shabbat === iso && !w.hol && w.ids.length) return 'פרשת ' + w.ids.map(id => LD.parshiot[id][0]).join('־');
  const chips = atPlace({ loc: P.loc, il }, () => widgetDay(rd, false).chips) || [];
  return chips.length ? chips[0][0] : '';
}

function shCard(pl, rd, kept) {
  const T = shabbatTimes(rd, pl), title = shTitle(rd, pl.il);
  const day = r => gDate(r, { weekday: 'short', day: 'numeric', month: 'short' });
  const line = (label, t, note) => `<div class="sc-l"><span>${label}${note ? `<small>${note}</small>` : ''}</span><b>${t}</b></div>`;
  const cands = CAT.candles.ops.map(o => o[0]);
  return `<article class="card sc"><div class="sc-h"><div><h3><bdi>${esc(pl.name)}</bdi></h3><p class="small mute">${[pl.sub && esc(pl.sub), title && txt(title)].filter(Boolean).join(' · ')}</p></div>
      ${kept ? `<button class="x" data-shdel="${esc(pl.id)}" aria-label="Remove ${esc(pl.name)}">✕</button>` : ''}</div>
    ${T.cand ? line('Candle lighting', T.cand.t, day(T.fri)) : ''}
    ${line('Sunset: Shabbat begins', T.ss, day(T.fri))}
    ${T.end ? line('Shabbat ends', T.end.t, day(rd) + ' · ' + txt(T.end.op)) : ''}
    ${T.more.map(m => line('Also', m.t, txt(m.op))).join('')}
    ${T.after ? line('Yom Tov candles', T.after.t, txt(T.after.op)) : ''}
    ${kept ? `<label class="sc-c small"><input type="checkbox" data-shwid="${esc(pl.id)}"${widgetCity() && widgetCity().id === pl.id ? ' checked' : ''}><span>In the ${txt('שבת')} widget, beside your own place</span></label>` : ''}
    ${kept ? `<label class="sc-c small">Candles <select data-shcand="${esc(pl.id)}">${cands.map(id => `<option value="${id}" ${id === pl.cand ? 'selected' : ''}>${esc(plainBidi(OP[id].short))} before sunset</option>`).join('')}</select></label>` : ''}</article>`;
}

function shResults() {
  const el = $('#shResults'); if (!el) return;
  if (foldName(shQuery).length < 2) { el.innerHTML = ''; return; }
  if (!SP) { el.innerHTML = '<p class="small mute">Loading the list of towns…</p>'; loadSearch().then(d => d ? shResults() : (el.innerHTML = '<p class="small mute">The list of towns could not be loaded. Check your connection and try again.</p>')); return; }
  const found = searchPlaces(shQuery, 10);
  el.innerHTML = found.length ? found.map(r => `<button class="sres" data-shadd="${SP.p.indexOf(r)}"><b><bdi>${esc(r[0])}</bdi></b> <span class="mute">${esc([r[2], ccName(r[1])].filter(Boolean).join(', '))}</span></button>`).join('')
    : '<p class="small mute">No town by that name. Try another spelling, or the nearest larger town.</p>';
}

// a country's largest towns (for Israel, more of them), with this week's times
function shCountryHtml(rd) {
  if (!shCountry || !SP) return '';
  const il = shCountry === 'IL', rows = SP.p.filter(r => il ? r[1] === 'IL' || r[1] === 'PS' && /[א-ת]/.test(r[8]) : r[1] === shCountry).slice(0, il ? 40 : 20);
  const body = rows.map(r => { const pl = placeFromRow(r), T = shabbatTimes(rd, pl);
    return `<tr><td><button class="linkbtn" data-shadd="${SP.p.indexOf(r)}"><bdi>${esc(pl.name)}</bdi></button>${r[2] ? ` <span class="mute small">${esc(r[2])}</span>` : ''}</td><td>${T.cand ? T.cand.t : '—'}</td><td>${T.end ? T.end.t : '—'}</td></tr>`; }).join('');
  return `<div class="card"><table class="sctab"><thead><tr><th>Town</th><th>Candles</th><th>Ends</th></tr></thead><tbody>${body}</tbody></table></div>`;
}
function shCountries() {
  if (!SP) return '<option value="">Loading…</option>';
  if (!SP.cc) SP.cc = [...new Set(SP.p.map(r => r[1] === 'PS' ? 'IL' : r[1]))].map(c => [c, ccName(c)]).sort((a, b) => a[1].localeCompare(b[1]));
  return '<option value="">Choose a country</option>' + SP.cc.map(([c, n]) => `<option value="${c}" ${c === shCountry ? 'selected' : ''}>${esc(n)}</option>`).join('');
}

function shList() {
  const rd = shRd(), here = { id: 'here', name: P.loc.name || 'Your location', sub: 'Your location', loc: P.loc, il: P.israel, cand: P.sel.candles[0] };
  const kept = shCities(), w = widgetCity(); if (w && !kept.some(p => p.id === w.id)) kept.unshift(w);   // (the widget's town, also where it was chosen on another device)
  $('#shWeekName').innerHTML = `<b>${gDate(rd, { day: 'numeric', month: 'long', year: 'numeric' })}</b><span class="small mute"><bdi class="hw">${hebDM(rd)}</bdi></span>`;
  $('#shList').innerHTML = kept.map(p => shCard(p, rd, true)).join('') + shCard(here, rd, false);
  $('#shTable').innerHTML = shCountryHtml(rd);
}
function renderShabTimes() {
  $('#v-places').innerHTML = `<h1>Shabbat times around the world</h1>
    <p class="mute">Look up any town without changing your own location. Times are in that town’s own clock.</p>
    <label class="f">Search for a city or town<input type="search" id="shSearch" value="${esc(shQuery)}" placeholder="e.g. London, Lakewood NJ, צפת" autocomplete="off"></label>
    <div id="shResults"></div>
    <label class="f">Or see a whole country<select id="shCountry">${shCountries()}</select></label>
    <div class="weekbar"><button class="btn" data-shweek="-1" aria-label="Previous week">‹</button><div id="shWeekName"></div><button class="btn" data-shweek="1" aria-label="Next week">›</button></div>
    ${shWeek ? '<p class="center"><button class="linkbtn" data-shweek="0">Back to this week</button></p>' : ''}
    <div id="shTable"></div>
    <div id="shList" class="scgrid"></div>
    <p class="small mute">The end of Shabbat follows your own choice on the <a href="#learn-motzaei-shabbat">מוצאי שבת</a> page. Candle lighting starts at the town’s usual custom where this site knows it, and otherwise 18 minutes: check your community’s. Town list from GeoNames (CC BY 4.0).</p>`;
  shList(); shResults();
  if (!SP) loadSearch().then(d => { const s = $('#shCountry'); if (d && s && current === renderShabTimes) { s.innerHTML = shCountries(); shList(); } });
}

function shKeep(pl) {
  const list = shCities().filter(p => p.id !== pl.id); list.unshift(pl); lsSet('zmanim.shabCities', list.slice(0, 12));
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-shadd], [data-shdel], [data-shweek]'); if (!b) return;
  const ds = b.dataset;
  if (ds.shadd != null) { shKeep(placeFromRow(SP.p[+ds.shadd])); shQuery = ''; shCountry = ''; renderShabTimes(); $('#shList').scrollIntoView({ block: 'nearest' }); }
  else if (ds.shdel != null) { lsSet('zmanim.shabCities', shCities().filter(p => p.id !== ds.shdel)); const w = widgetCity(); if (w && w.id === ds.shdel) { setWidgetCity(null); wCityToast(null); } shList(); }
  else { shWeek = ds.shweek === '0' ? 0 : shWeek + +ds.shweek; renderShabTimes(); }
});
document.addEventListener('input', e => { if (e.target.id === 'shSearch') { shQuery = e.target.value; shResults(); } });
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'shCountry') { shCountry = t.value; shList(); }
  else if (t.dataset && t.dataset.shcand) { const w = widgetCity(); lsSet('zmanim.shabCities', shCities().map(p => p.id === t.dataset.shcand ? Object.assign(p, { cand: t.value }) : p)); if (w && w.id === t.dataset.shcand) setWidgetCity(Object.assign({}, w, { cand: t.value })); shList(); }
  else if (t.dataset && t.dataset.shwid) { const w = widgetCity(), p = shCities().find(x => x.id === t.dataset.shwid) || (w && w.id === t.dataset.shwid ? w : null); setWidgetCity(t.checked ? p : null); wCityToast(t.checked ? p : null); shList(); }
});
