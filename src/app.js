const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY = 'zmanim.prefs.v1';
const clone = o => JSON.parse(JSON.stringify(o));
const TERM = /\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g;

/* ---------- linked Hebrew terms ---------- */
const LC = new Set(['afikoman', 'amah', 'berachah', 'chametz', 'halachah', 'lechatchilah', 'luach', 'melachah', 'mil', 'mitzvah', 'molad', 'tallit', 'tamid', 'tefillah', 'tefillin', 'zman', 'zmaniyot']);
const label0 = slug => { const d = DICTMAP[slug]; if (!d) return slug; const t = d.t.replace(/ \(pl\..*\)$/, '').split(' / ')[0]; return LC.has(slug) ? t.toLowerCase() : t; };
const plain = s => String(s || '').replace(TERM, (m, slug, label) => label || label0(slug));
const firstSentence = s => { const t = plain(s), i = t.indexOf('. '); return i > 0 ? t.slice(0, i + 1) : t; };
function rich(s) {
  return esc(s || '').replace(TERM, (m, slug, label) => {
    const d = DICTMAP[slug], l = label || esc(label0(slug));
    return d ? `<a class="term" href="#dict-${slug}" title="${esc(firstSentence(d.def))}">${l}</a>` : l;
  });
}

/* ---------- preferences ---------- */
function guessCity() {
  let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  if (tz === 'Asia/Hebron' || tz === 'Asia/Gaza' || tz === 'Asia/Tel_Aviv') tz = 'Asia/Jerusalem';
  return CITIES.find(c => c.tz === tz) || CITIES[0];
}
function defaults() {
  const c = guessCity(), sel = clone(PRESETS[c.il ? 'israel' : 'diaspora'].sel);
  sel.candles = ['c' + c.candles];
  return { loc: { name: c.name, lat: c.lat, lng: c.lng, elev: c.elev, tz: c.tz }, israel: c.il, h24: c.country !== 'USA', sel,
    cal: { cand: true, fast: true, sr: false, ss: false, shema: false, tz: false }, useGeo: false, geoFix: null, places: [] };
}
const validTz = tz => { try { new Intl.DateTimeFormat('en', { timeZone: tz }); return true; } catch (e) { return false; } };
let P = defaults();
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.loc && s.sel) P = Object.assign(P, s); } catch (e) {}
if (!validTz(P.loc.tz)) P.loc = defaults().loc;
if (!Array.isArray(P.places)) P.places = [];
for (const c of CATS) { P.sel[c.id] = (P.sel[c.id] || []).filter(id => OP[id]); if (c.single && !P.sel[c.id].length) P.sel[c.id] = [c.ops[0][0]]; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} };

/* ---------- time helpers ---------- */
let _f = {};
function fmtT(ms, r) {
  if (!isFinite(ms)) return '—';
  const t = r === 'f' ? Math.floor(ms / MIN) * MIN : r === 'c' ? Math.ceil(ms / MIN) * MIN : Math.round(ms / MIN) * MIN;
  const k = P.loc.tz + P.h24;
  if (!_f[k]) _f[k] = new Intl.DateTimeFormat(P.h24 ? 'en-GB' : 'en-US', { timeZone: P.loc.tz, hour: 'numeric', minute: '2-digit', hour12: !P.h24 });
  return _f[k].format(t);
}
function todayRd() {
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: P.loc.tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()).split('-').map(Number);
  return rdFromG(y, m, d);
}
const gDate = (rd, o) => { const g = gFromRd(rd); return new Date(Date.UTC(g.y, g.m - 1, g.d)).toLocaleDateString('en-GB', Object.assign({ timeZone: 'UTC' }, o)); };
const hebStr = rd => { const h = hebFromRd(rd); return h.d + ' ' + monthName(h.y, h.m) + ' ' + h.y; };
const hebStrHe = rd => { const h = hebFromRd(rd); return gematria(h.d) + ' ' + monthName(h.y, h.m, true) + ' ' + gematria(h.y); };
const dur = ms => isFinite(ms) ? Math.floor(ms / MIN) + ' min ' + Math.round((ms % MIN) / 1000) + ' s' : '—';

function dayCtx(rd) {
  const g = gFromRd(rd), { lat, lng } = P.loc, el = Math.max(0, +P.loc.elev || 0), memo = {};
  const m = (k, f) => k in memo ? memo[k] : (memo[k] = f());
  const S = (z, r, gg) => { gg = gg || g; return sunEvent(gg.y, gg.m, gg.d, lat, lng, z, r); };
  const c = {
    rd,
    get sr() { return m('sr', () => S(90.833, true)); },
    get ss() { return m('ss', () => S(90.833, false)); },
    get srE() { return m('srE', () => S(90.833 + 0.0347 * Math.sqrt(el), true)); },
    get ssE() { return m('ssE', () => S(90.833 + 0.0347 * Math.sqrt(el), false)); },
    get noon() { return m('noon', () => solarNoon(g.y, g.m, g.d, lng)); },
    get hGra() { return (c.ss - c.sr) / 12; },
    get srNext() { return m('srN', () => S(90.833, true, gFromRd(rd + 1))); },
    dawn: d => m('d' + d, () => S(90 + d, true)),
    dusk: d => m('k' + d, () => S(90 + d, false))
  };
  const D = { GRA: () => [c.sr, c.ss], M72: () => [c.sr - 72 * MIN, c.ss + 72 * MIN], M72Z: () => [c.sr - 1.2 * c.hGra, c.ss + 1.2 * c.hGra],
    M16: () => [c.dawn(16.1), c.dusk(16.1)], M90: () => [c.sr - 90 * MIN, c.ss + 90 * MIN], TANYA: () => [c.dawn(1.583), c.dusk(1.583)] };
  c.Z = (sys, h) => { const [a, b] = D[sys](); return a + (b - a) * h / 12; };
  return c;
}

/* ---------- rows for a day ---------- */
function specialRows(rd, c) {
  const il = P.israel, H = r => isHoly(r, il), out = [];
  const cand = OP[P.sel.candles[0]], hav = OP[P.sel.havdalah[0]];
  const ev = eventsFor(rd, il), evN = eventsFor(rd + 1, il);
  const alos = OP[(P.sel.alos || [])[0] || 'a72'], tz = OP[(P.sel.tzeis || [])[0] || 't8_5'];
  const R = o => out.push(Object.assign({ spec: 1 }, o));
  if (H(rd + 1)) {
    if (!H(rd) || dow(rd + 1) === 6) R({ nm: 'Hadlakat Nerot', he: 'הדלקת נרות', en: 'Candle lighting', op: cand.short + ' before sunset', desc: cand.desc, cat: 'candles', t: cand.fn(c), r: 'f', kind: 'cand' });
    else R({ nm: 'Hadlakat Nerot', he: 'הדלקת נרות', en: 'Candle lighting, after nightfall', op: 'not before ' + hav.short, desc: 'From an existing flame, after nightfall (' + hav.desc + ')', cat: 'candles', t: hav.fn(c), r: 'c', kind: 'cand',
      brief: 'When [[yom-tov|Yom Tov]] follows Shabbat or another Yom Tov day, candles are lit only after nightfall, from a flame that was already burning.' });
  }
  if (H(rd) && !H(rd + 1)) {
    const yk = ev.some(e => e.majorFast), yt = ev.some(e => e.type === 'yt'), sh = dow(rd) === 6;
    const [nm, he, en] = yk ? ['Motza’ei Yom Kippur', 'מוצאי יום כיפור', 'Yom Kippur ends'] : sh && yt ? ['Motza’ei Shabbat & Yom Tov', 'מוצאי שבת ויום טוב', 'Shabbat & Yom Tov end'] : sh ? ['Motza’ei Shabbat', 'מוצאי שבת', 'Shabbat ends'] : ['Motza’ei Yom Tov', 'מוצאי יום טוב', 'Yom Tov ends'];
    R({ nm, he, en, op: hav.short, desc: hav.desc, cat: 'havdalah', t: hav.fn(c), r: 'c', kind: 'cand' });
  }
  const fastBrief = 'A minor [[taanit|ta’anit]] begins at [[alot-hashachar|Alot HaShachar]] and ends at [[tzeit|Tzeit HaKochavim]]. Eating before dawn is allowed if you planned to before going to sleep.';
  const fast = ev.find(e => e.type === 'fast');
  if (fast) {
    R({ nm: 'Techilat HaTzom', he: 'תחילת הצום', en: 'Fast begins · ' + fast.name, op: 'dawn, ' + alos.short, desc: alos.desc, cat: 'alos', t: alos.fn(c), r: 'n', kind: 'fast', brief: fastBrief, href: '#dict-taanit' });
    R({ nm: 'Sof HaTzom', he: 'סוף הצום', en: 'Fast ends', op: 'nightfall, ' + tz.short, desc: tz.desc, cat: 'tzeis', t: tz.fn(c), r: 'c', kind: 'fast', brief: fastBrief, href: '#dict-taanit' });
  }
  const majBrief = 'Yom Kippur and Tisha B’Av begin at [[shkiah]] the evening before and last until [[tzeit|nightfall]] the next day.';
  if (ev.some(e => e.fastEve)) R({ nm: 'Techilat HaTzom', he: 'תחילת הצום', en: 'Fast begins · ' + (evN.some(e => e.majorFast) ? 'Yom Kippur' : 'Tisha B’Av'), op: 'at sunset', desc: 'Sea-level sunset', cat: 'shkiah', t: c.ss, r: 'f', kind: 'fast', brief: majBrief, href: '#dict-taanit' });
  if (ev.some(e => e.type === 'major')) R({ nm: 'Sof HaTzom', he: 'סוף הצום', en: 'Fast ends', op: 'nightfall, ' + tz.short, desc: tz.desc, cat: 'tzeis', t: tz.fn(c), r: 'c', kind: 'fast', brief: majBrief, href: '#dict-taanit' });
  if (ev.some(e => e.chametz)) for (const [s, l] of [['M72', 'Magen Avraham'], ['GRA', 'GRA']]) {
    R({ nm: 'Sof Zman Achilat Chametz', he: 'סוף זמן אכילת חמץ', en: 'Stop eating chametz', op: l, desc: 'End of the 4th sha’ah zmanit (' + l + ')', cat: 'tefillah', t: c.Z(s, 4), r: 'f', kind: 'chametz',
      brief: 'On [[erev|Erev]] Pesach, [[chametz]] may be eaten until the end of the fourth [[shaah-zmanit|sha’ah zmanit]].', href: '#dict-biur-chametz' });
    R({ nm: 'Sof Zman Biur Chametz', he: 'סוף זמן ביעור חמץ', en: 'Destroy chametz by', op: l, desc: 'End of the 5th sha’ah zmanit (' + l + ')', cat: 'tefillah', t: c.Z(s, 5), r: 'f', kind: 'chametz',
      brief: '[[chametz|Chametz]] must be burned or otherwise destroyed ([[biur-chametz|biur chametz]]) by the end of the fifth [[shaah-zmanit|sha’ah zmanit]], before it becomes forbidden at [[chatzot]].', href: '#dict-biur-chametz' });
  }
  return out;
}
function rowsFor(rd, all) {
  const c = dayCtx(rd), rows = [];
  for (const cat of CATS) {
    if (cat.special) continue;
    for (const id of all ? cat.ops.map(o => o[0]) : P.sel[cat.id]) { const o = OP[id]; rows.push({ nm: cat.tr, he: cat.he, en: cat.en, op: o.short, desc: o.desc, cat: cat.id, t: o.fn(c), r: o.r }); }
  }
  rows.push(...specialRows(rd, c));
  return rows.sort((a, b) => (isFinite(a.t) ? a.t : 9e15) - (isFinite(b.t) ? b.t : 9e15));
}
const LISTS = {};
function rowsHtml(rows, now, key) {
  LISTS[key] = rows;
  const ni = now ? rows.findIndex(r => r.t > now) : -1;
  return '<ul class="list">' + rows.map((r, i) => `<li><button class="row${r.spec ? ' spec' : ''}${now && r.t <= now ? ' past' : ''}${i === ni ? ' next' : ''}" data-list="${key}" data-i="${i}">
    <span class="nm">${esc(r.nm)}<span class="he">${r.he}</span></span>
    <span class="op">${esc(r.en)} · ${esc(r.op)}</span>
    <span class="tm">${fmtT(r.t, r.r)}</span></button></li>`).join('') + '</ul>';
}
function evChips(rd) {
  const ev = eventsFor(rd, P.israel), out = [];
  if (dow(rd) === 6) out.push('<span class="chip red">Shabbat</span>');
  ev.forEach(e => out.push(`<span class="chip${['yt', 'major', 'fast', 'chag', 'erev'].includes(e.type) ? ' red' : ''}">${esc(e.name)}</span>`));
  if (ev.omer) out.push(`<span class="chip">Omer tonight: day ${ev.omer}</span>`);
  return out.join('');
}

/* ---------- sheet ---------- */
let sheetReturn = null;
function openSheet(html) {
  sheetReturn = document.activeElement;
  $('#sheet').innerHTML = html; $('#sheetBg').hidden = false;
  const f = $('#sheet [data-close]'); if (f) f.focus();
}
function closeSheet() {
  if ($('#sheetBg').hidden) return;
  $('#sheetBg').hidden = true; $('#sheet').innerHTML = '';
  if (sheetReturn && document.contains(sheetReturn)) sheetReturn.focus();
}
function openZmanSheet(r) {
  const k = CAT[r.cat], href = r.href || '#learn-' + k.slug;
  const more = r.href ? 'Learn more' : 'Learn more about ' + k.tr;
  openSheet(`<div class="sh-h"><div><h2 id="sheetT">${esc(r.nm)}</h2><div class="he">${r.he}</div><div class="mute">${esc(r.en)}</div></div><button class="x" data-close aria-label="Close">×</button></div>
    <div class="sh-time"><span class="big">${fmtT(r.t, r.r)}</span><span><b>${esc(r.op)}</b><br><span class="small mute">${rich(r.desc)}</span></span></div>
    <p>${rich(r.brief || k.brief)}</p>
    <div class="sh-act"><a class="btn pri" href="${href}">${esc(more)} →</a><button class="btn" data-close>Close</button></div>`);
}
function openLocSheet() {
  const on = P.useGeo;
  openSheet(`<div class="sh-h"><div><h2 id="sheetT">Location</h2><div class="mute">${esc(P.loc.name)}</div></div><button class="x" data-close aria-label="Close">×</button></div>
    ${on ? '<p><b>Using your current location.</b> Your saved places are unavailable while this is on.</p><button class="btn" data-geooff>Stop using current location</button>' : ''}
    <div class="sh-places${on ? ' off' : ''}">${P.places.length ? P.places.map((p, i) => `<button class="btn" data-place="${i}" aria-pressed="${isActive(p)}" ${on ? 'disabled' : ''}>${esc(p.name)}</button>`).join('') : '<p class="mute">No saved places yet. Save places in Learn → Location.</p>'}</div>
    <div class="sh-act"><button class="btn pri" data-scrollto="loc">Manage locations →</button><button class="btn" data-close>Close</button></div>`);
}

/* ---------- Today ---------- */
let viewRd = null;
function renderToday() {
  const t = todayRd(), rd = viewRd == null ? t : viewRd, now = rd === t ? Date.now() : 0;
  const nh = hebFromRd(rd + 1), rows = rowsFor(rd);
  $('#v-today').innerHTML = `
  <div class="daybar"><div class="dates">
    <h1>${gDate(rd, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</h1>
    <div class="hdate">${hebStr(rd)}<span class="he">${hebStrHe(rd)}</span></div>
    <div class="small mute">From sunset: ${nh.d} ${monthName(nh.y, nh.m)} · <button class="linkbtn" data-locsheet>${esc(P.loc.name)}</button>${P.useGeo ? ' (current location)' : ''}</div>
    <div class="events">${evChips(rd)}</div></div>
    <div class="dnav"><button class="btn" data-day="-1" aria-label="Previous day">←</button><button class="btn" data-day="0">Today</button><button class="btn" data-day="1" aria-label="Next day">→</button></div>
  </div>
  <div class="sky" id="sky"><svg aria-label="Sky band from Alot HaShachar to Tzeit HaKochavim" role="img"></svg></div>
  ${rowsHtml(rows, now, 'home')}
  ${now && !rows.some(r => r.t > now) ? '<p><button class="btn" data-day="1">Today’s zmanim have passed. See tomorrow →</button></p>' : ''}
  <p class="hint">Tap any zman for a short explanation.</p>`;
  drawSky(rd, now);
}
let skyRO = null;
function drawSky(rd, now) {
  const box = $('#sky'), s = box && box.querySelector('svg'); if (!s) return;
  const draw = () => {
    const W = s.clientWidth, Hh = s.clientHeight, c = dayCtx(rd), base = Hh - 30;
    const sr = c.sr, ss = c.ss;
    if (!W) return;
    if (!isFinite(sr) || !isFinite(ss)) { s.innerHTML = `<rect width="${W}" height="${Hh}" fill="#13204a"/><text x="16" y="30" fill="#fff" font-size="14">The sun does not rise and set normally here today.</text>`; return; }
    const al = isFinite(c.dawn(16.1)) ? c.dawn(16.1) : sr - 72 * MIN, tz = isFinite(c.dusk(8.5)) ? c.dusk(8.5) : ss + 45 * MIN, noon = c.noon;
    const a = al - 50 * MIN, b = tz + 50 * MIN, X = t => (t - a) / (b - a) * W, pc = t => ((t - a) / (b - a) * 100).toFixed(2) + '%';
    const stops = [[a, '#0b1533'], [al, '#26306a'], [sr - 20 * MIN, '#8a6fae'], [sr, '#f3a866'], [sr + 60 * MIN, '#9fd2f6'], [noon, '#78bdf0'], [ss - 60 * MIN, '#9fd2f6'], [ss, '#f08b5b'], [ss + 20 * MIN, '#7a5a9e'], [tz, '#26306a'], [b, '#0b1533']];
    const xs = X(sr), xe = X(ss), xn = X(noon), peak = 18, ctrl = 2 * peak - base;
    let sun = '';
    if (now && now > sr && now < ss) { const u = (now - sr) / (ss - sr), y = (1 - u) ** 2 * base + 2 * u * (1 - u) * ctrl + u * u * base; sun = `<circle cx="${X(now)}" cy="${y}" r="9" fill="#ffd86b" stroke="#fff6d0" stroke-width="3"/>`; }
    const nowL = now && now > a && now < b ? `<line x1="${X(now)}" x2="${X(now)}" y1="0" y2="${Hh}" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"/><text x="${Math.min(X(now) + 6, W - 34)}" y="16" fill="#fff" font-size="13" font-weight="700">now</text>` : '';
    const narrow = W < 520, lab = (x, t) => `<text x="${x}" y="${Hh - 10}" fill="#fff" font-size="13" font-weight="600" text-anchor="middle">${t}</text>`;
    s.innerHTML = `<defs><linearGradient id="g" x1="0" x2="1">${stops.map(([t, col]) => `<stop offset="${pc(t)}" stop-color="${col}"/>`).join('')}</linearGradient></defs>
      <rect width="${W}" height="${Hh}" fill="url(#g)"/>
      <path d="M${xs},${base} Q${xn},${ctrl} ${xe},${base}" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="2"/>
      ${nowL}${sun}
      <rect y="${base}" width="${W}" height="${Hh - base}" fill="rgba(8,12,30,.62)"/>
      ${[al, sr, noon, ss, tz].map(t => `<line x1="${X(t)}" x2="${X(t)}" y1="${base - 6}" y2="${base}" stroke="#fff" stroke-width="2"/>`).join('')}
      ${lab(xs, (narrow ? '' : 'Netz ') + fmtT(sr, 'c'))}${lab(xn, (narrow ? '' : 'Chatzot ') + fmtT(noon))}${lab(xe, (narrow ? '' : 'Shkiah ') + fmtT(ss, 'f'))}
      ${narrow ? '' : `<text x="${X(al)}" y="${base - 12}" fill="#fff" font-size="12" text-anchor="middle">Alot</text><text x="${X(tz)}" y="${base - 12}" fill="#fff" font-size="12" text-anchor="middle">Tzeit</text>`}`;
  };
  if (skyRO) skyRO.disconnect();
  skyRO = new ResizeObserver(draw); skyRO.observe(s);
}

/* ---------- Calendar ---------- */
let cal = null, selRd = null, showAll = false;
function cellTimes(rd) {
  const c = dayCtx(rd), sp = specialRows(rd, c), out = [], cf = P.cal;
  if (cf.cand) sp.filter(r => r.kind === 'cand').forEach(r => out.push([r.cat === 'candles' ? 'Nerot' : 'Havdalah', fmtT(r.t, r.r)]));
  if (cf.fast) sp.filter(r => r.kind === 'fast').forEach(r => out.push([r.nm === 'Sof HaTzom' ? 'Fast ends' : 'Fast begins', fmtT(r.t, r.r)]));
  if (cf.sr) out.push(['Netz', fmtT(c.sr, 'c')]);
  if (cf.shema && P.sel.shema[0]) { const o = OP[P.sel.shema[0]]; out.push(['Shema', fmtT(o.fn(c), o.r)]); }
  if (cf.ss) out.push(['Shkiah', fmtT(c.ss, 'f')]);
  if (cf.tz && P.sel.tzeis[0]) { const o = OP[P.sel.tzeis[0]]; out.push(['Tzeit', fmtT(o.fn(c), o.r)]); }
  return out.map(([l, t]) => `<span class="ct">${l} ${t}</span>`).join('');
}
const evCls = t => t === 'rc' ? 'ev rc' : t === 'modern' ? 'ev mod' : (t === 'minor' || t === 'chol') ? 'ev mn' : 'ev';
const evLines = (rd, sep) => eventsFor(rd, P.israel).map(e => `<span class="${evCls(e.type)}">${esc(e.short || e.name)}</span>`).join(sep || '');
function renderCal() {
  const t = todayRd();
  if (!cal) { const g = gFromRd(t); cal = { y: g.y, m: g.m }; }
  if (selRd == null) selRd = t;
  const first = rdFromG(cal.y, cal.m, 1), last = rdFromG(cal.y + (cal.m === 12 ? 1 : 0), cal.m === 12 ? 1 : cal.m + 1, 1) - 1;
  const start = first - dow(first), end = last + (6 - dow(last)), h1 = hebFromRd(first), h2 = hebFromRd(last);
  const title = new Date(Date.UTC(cal.y, cal.m - 1, 1)).toLocaleDateString('en-GB', { timeZone: 'UTC', month: 'long', year: 'numeric' });
  const sub = monthName(h1.y, h1.m) + (h1.y !== h2.y ? ' ' + h1.y : '') + ' – ' + monthName(h2.y, h2.m) + ' ' + h2.y;
  let cells = '', ag = '';
  for (let rd = start; rd <= end; rd++) {
    const g = gFromRd(rd), h = hebFromRd(rd), out = rd < first || rd > last, sh = dow(rd) === 6;
    const hl = gematria(h.d) + (h.d === 1 || rd === start ? ' ' + monthName(h.y, h.m, true) : '');
    cells += `<button class="cell${out ? ' out' : ''}${sh ? ' shab' : ''}${rd === t ? ' today' : ''}${rd === selRd ? ' sel' : ''}" data-rd="${rd}">
      <span class="tp"><span class="gd">${g.d}</span><span class="hd he">${hl}</span></span>${sh ? '<span class="ev">Shabbat</span>' : ''}${evLines(rd)}${out ? '' : cellTimes(rd)}</button>`;
    if (!out) ag += `<li class="${sh ? 'shab' : ''}${rd === selRd ? ' sel' : ''}"><button data-rd="${rd}"><span class="ad">${g.d}<small>${gDate(rd, { weekday: 'short' })}</small></span>
      <span><span class="hd he">${gematria(h.d)} ${monthName(h.y, h.m, true)}</span> <span class="small mute">${h.d} ${monthName(h.y, h.m)}</span><br>${sh ? '<span class="ev">Shabbat</span> ' : ''}${evLines(rd, ' · ')}
      <span style="display:flex;flex-wrap:wrap;gap:2px 12px">${cellTimes(rd)}</span></span></button></li>`;
  }
  const tgl = [['cand', 'Nerot & Havdalah'], ['fast', 'Fasts (tzomot)'], ['sr', 'Netz'], ['shema', 'Sof Zman Shema'], ['ss', 'Shkiah'], ['tz', 'Tzeit HaKochavim']];
  $('#v-calendar').innerHTML = `
  <div class="calhead"><h2>${title}<span class="sub">${sub}</span></h2>
    <button class="btn" data-mon="-1" aria-label="Previous month">←</button><button class="btn" data-mon="0">This month</button><button class="btn" data-mon="1" aria-label="Next month">→</button></div>
  <div class="toggles" aria-label="Show in each day">${tgl.map(([k, l]) => `<label class="tg"><input type="checkbox" data-cal="${k}" ${P.cal[k] ? 'checked' : ''}>${l}</label>`).join('')}</div>
  <div class="grid">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Shabbat'].map(d => `<div class="dh">${d}</div>`).join('')}${cells}</div>
  <ul class="agenda">${ag}</ul>
  <div class="detail" id="detail"></div>
  <div class="years" id="years"></div>`;
  renderDetail(); renderYear(hebFromRd(first + 14).y);
}
function renderDetail() {
  const rd = selRd, d = $('#detail'); if (!d) return;
  d.innerHTML = `<div class="daybar" style="margin-bottom:10px"><div class="dates"><h3>${gDate(rd, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</h3>
    <div class="hdate">${hebStr(rd)}<span class="he">${hebStrHe(rd)}</span></div><div class="events">${evChips(rd)}</div></div>
    <label class="tg"><input type="checkbox" id="showAll" ${showAll ? 'checked' : ''}>Show every opinion</label></div>
    ${rowsHtml(rowsFor(rd, showAll), 0, 'detail')}`;
}
function renderYear(hy) {
  const items = [], a = newYear(hy), b = newYear(hy + 1);
  for (let rd = a; rd < b; rd++) for (const e of eventsFor(rd, P.israel)) {
    if (['rc', 'chol', 'erev'].includes(e.type)) continue;
    if ((e.short && e.short !== 'Chanukah 1') || e.name.startsWith('Erev Chanukah')) continue;
    items.push([rd, e.short === 'Chanukah 1' ? 'Chanukah (8 days; first candle the night before)' : e.name, e.type]);
  }
  $('#years').innerHTML = `<h2>Chagim & fasts, ${hy} · <span class="he">${gematria(hy)}</span></h2><p class="small mute">${P.israel ? 'Israel' : 'Diaspora'} schedule. Fasts that fall on Shabbat are shown on their observed day. Tap a row to open it.</p>
  <table><thead><tr><th>Day</th><th>Date</th><th>Hebrew date</th><th>Occasion</th></tr></thead><tbody>
  ${items.map(([rd, n, t]) => `<tr class="click" data-rd="${rd}" data-jump="1"><td>${gDate(rd, { weekday: 'short' })}</td><td class="n">${gDate(rd, { day: 'numeric', month: 'short', year: 'numeric' })}</td><td>${hebStr(rd).replace(/ \d+$/, '')}</td><td class="${['yt', 'major', 'fast'].includes(t) ? 'ev' : ''}">${esc(n)}</td></tr>`).join('')}
  </tbody></table>`;
}

/* ---------- Learn hub ---------- */
let locMsg = '', lastDeleted = null;
const isActive = p => p.name === P.loc.name && Math.abs(p.lat - P.loc.lat) < 1e-4 && Math.abs(p.lng - P.loc.lng) < 1e-4;
function locPanel() {
  const on = P.useGeo, il = CITIES.filter(x => x.il), wo = CITIES.filter(x => !x.il);
  const opt = x => `<option value="${CITIES.indexOf(x)}" ${x.name === P.loc.name && !on ? 'selected' : ''}>${esc(x.name)}${x.il ? '' : ', ' + esc(x.country)}</option>`;
  return `<section class="panel" id="loc"><h2>Location</h2>
    <p class="small mute">Now: <b>${esc(P.loc.name)}</b> · ${(+P.loc.lat).toFixed(3)}, ${(+P.loc.lng).toFixed(3)} · ${esc(P.loc.tz)} · ${P.israel ? 'Israel' : 'Diaspora'} calendar</p>
    <label class="switch"><input type="checkbox" role="switch" id="useGeo" ${on ? 'checked' : ''}><span>Use my current location</span></label>
    <div class="msg" id="locMsg">${esc(locMsg)}${lastDeleted ? ' <button class="linkbtn" id="undoDel">Undo</button>' : ''}</div>
    <fieldset id="pick" ${on ? 'disabled' : ''} class="${on ? 'off' : ''}"><legend class="sr">Choose a location</legend>
      <h3 class="sub">My places</h3>
      <div class="places">${P.places.length ? P.places.map((p, i) => `<span class="place${isActive(p) ? ' on' : ''}"><button data-place="${i}">${esc(p.name)}</button><button data-delplace="${i}" aria-label="Delete ${esc(p.name)}">×</button></span>`).join('') : '<span class="mute small">No saved places yet. Choose a city or enter coordinates, then save it below.</span>'}</div>
      <h3 class="sub">Or choose a city</h3>
      <select id="city" aria-label="Choose a city"><option value="">Choose a city…</option><optgroup label="Israel">${il.map(opt).join('')}</optgroup><optgroup label="Rest of the world">${wo.map(opt).join('')}</optgroup></select>
      <details style="margin-top:12px"><summary>Enter coordinates</summary><div class="fields" style="margin-top:10px">
        <label class="f">Name<input type="text" id="fName" value="${esc(P.loc.name)}"></label>
        <label class="f">Latitude (N +)<input type="number" step="0.001" id="fLat" value="${P.loc.lat}"></label>
        <label class="f">Longitude (E +)<input type="number" step="0.001" id="fLng" value="${P.loc.lng}"></label>
        <label class="f">Elevation (m)<input type="number" step="1" id="fElev" value="${P.loc.elev}"></label>
        <label class="f">Time zone<input type="text" id="fTz" value="${esc(P.loc.tz)}" placeholder="e.g. Asia/Jerusalem"></label>
      </div><button class="btn" id="saveLoc" style="margin-top:10px">Use these coordinates</button></details>
    </fieldset>
    <div class="saveplace"><label class="f">Save the current location as a place<input type="text" id="placeName" placeholder="e.g. Home, Shul, Parents"></label><button class="btn pri" id="savePlace">Save place</button></div>
  </section>`;
}
function renderLearnHome() {
  const c = dayCtx(todayRd());
  const card = k => {
    const s = P.sel[k.id], o = OP[s[0] || k.ops[0][0]];
    return `<a class="zc" href="#learn-${k.slug}"><span class="zt${s.length ? '' : ' dim'}">${fmtT(o.fn(c), o.r)}</span>
      <span class="zn">${esc(k.tr)}</span><span class="he">${k.he}</span><span class="ze">${esc(k.en)}</span>
      <span class="zs">${s.length ? (k.single ? 'Your custom: ' : 'Your choice: ') + s.map(id => esc(OP[id].short)).join(', ') : 'Not on your home page'}</span></a>`;
  };
  const ideas = [
    ['Sha’ah zmanit', `Most daytime zmanim are counted in [[shaah-zmanit|sha’ot zmaniyot]], seasonal hours: one-twelfth of the day, whatever its length. In summer an hour may be 75 minutes and in winter 45. Today’s GRA hour in ${P.loc.name} is ${dur(c.hGra)}, and the Magen Avraham (72-minute) hour is ${dur((c.ss - c.sr + 144 * MIN) / 12)}.`],
    ['GRA or Magen Avraham', 'The main disagreement is where the day starts and ends. The [[gra|GRA]] counts from sunrise to sunset. The [[magen-avraham|Magen Avraham]] counts from dawn to nightfall. Because his day starts earlier, his morning deadlines are earlier too.'],
    ['Minutes or degrees', 'The [[gemara|Gemara]] measures twilight in walking time: a [[mil]] takes 18, 22.5 or 24 minutes. That fits Jerusalem around the equinox. Elsewhere and in other seasons, many authorities convert it to the sun’s depth below the horizon (72 minutes ≈ 16.1°), so the time matches the actual darkness.']
  ];
  $('#v-learn').innerHTML = `<h1>Learn & set your zmanim</h1>
    <p class="lead">${rich('Set your location here, then open any [[zman]] to read the opinions behind it, what is commonly followed and why, and the sources. Your choices there decide what the home page shows. Underlined Hebrew terms link to the')} <a href="#dictionary">dictionary</a>.</p>
    ${locPanel()}
    <section class="panel"><h2>Calendar & display</h2><p class="small mute">${rich('Israel keeps one day of [[yom-tov|Yom Tov]]; outside Israel two are kept ([[yom-tov-sheni|Yom Tov Sheni]]).')}</p>
      <div class="presets"><div class="seg"><button data-il="1" aria-pressed="${P.israel}">Israel</button><button data-il="0" aria-pressed="${!P.israel}">Diaspora</button></div>
      <div class="seg"><button data-h24="1" aria-pressed="${P.h24}">24-hour</button><button data-h24="0" aria-pressed="${!P.h24}">12-hour</button></div></div></section>
    <section class="block"><h2>The zmanim of the day</h2>
      <p class="small mute">${rich('Start from a custom, then fine-tune each zman on its own page. These are typical starting points only: always check your own community’s [[luach]].')}</p>
      <div class="presets">${Object.entries(PRESETS).map(([k, p]) => `<button class="btn" data-preset="${k}">${esc(p.name)}</button>`).join('')}<button class="linkbtn" id="reset">Restore defaults</button></div>
      <div class="msg" id="presetMsg"></div>
      <div class="zgrid">${CATS.map(card).join('')}</div></section>
    <section class="block"><h2>Key ideas</h2><div class="intro">${ideas.map(([h, p]) => `<div><h3>${esc(h)}</h3><p>${rich(p)}</p></div>`).join('')}</div></section>
    <section class="block"><h2>The calendar</h2><p style="max-width:70ch">${rich('The fixed Hebrew calendar follows the rules set out by the Rambam: the [[molad]], the postponements of Rosh Hashanah, and the 19-year leap cycle. Outside Israel a second day of [[yom-tov|Yom Tov]] is kept ([[yom-tov-sheni|Yom Tov Sheni]]). Minor fasts that fall on Shabbat move to Sunday, except Ta’anit Esther, which moves back to Thursday. Modern Israeli days follow the Chief Rabbinate’s adjustments.')}</p>
      <div class="srcs"><a href="${SF}Mishneh_Torah,_Sanctification_of_the_New_Month.6" target="_blank" rel="noopener">Rambam, Hilchot Kiddush HaChodesh 6–8 ↗</a>${[SA(550), SA(686), SA(496)].map(s => `<a href="${s.u}" target="_blank" rel="noopener">${esc(s.t)} ↗</a>`).join('')}</div></section>
    <p class="foot">Times are calculated astronomically (NOAA solar algorithm), typically to within a minute. Real conditions, such as mountains, refraction and local custom, vary. Deadlines are rounded earlier and start times later. This is a learning and planning tool: for practical halachah, follow your community’s luach and your rav.</p>`;
}

/* ---------- Zman page ---------- */
function renderZman(k) {
  const c = dayCtx(todayRd()), i = CATS.indexOf(k), prev = CATS[i - 1], next = CATS[i + 1];
  $('#v-learn').innerHTML = `<div class="zpage"><a class="back" href="#learn">← All zmanim</a>
    <div class="zh"><h1>${esc(k.tr)}</h1><span class="he">${k.he}</span></div>
    <p class="gloss">${esc(k.en)}</p>
    <p class="lead">${rich(k.about)}</p>
    <div class="common"><b>What is commonly used, and why</b>${rich(k.common)}</div>
    <h2 style="margin-top:30px">${k.single ? 'Choose your custom' : 'Choose your opinions'}</h2>
    <p class="small mute">${k.single ? 'Choose one. It appears on your home page on the days it applies.' : 'Tick any number to show them on your home page, or none to hide this zman.'} Times are for ${esc(P.loc.name)} today.</p>
    <div class="opts">${k.ops.map(o => `<label class="opt"><input type="${k.single ? 'radio' : 'checkbox'}" name="o-${k.id}" data-cat="${k.id}" value="${o[0]}" ${P.sel[k.id].includes(o[0]) ? 'checked' : ''}>
      <span class="ob"><b>${esc(o[1])}</b><span class="small mute">${rich(o[2])}</span>${o[5] ? `<span class="small">${rich(o[5])}</span>` : ''}</span><span class="t">${fmtT(o[3](c), o[4])}</span></label>`).join('')}</div>
    <h2 style="margin-top:30px">Sources</h2>
    <div class="srcs">${k.sources.map(s => `<a href="${s.u}" target="_blank" rel="noopener">${esc(s.t)} ↗</a>`).join('')}</div>
    <nav class="pn" aria-label="Other zmanim">${prev ? `<a href="#learn-${prev.slug}"><small>← Previous</small>${esc(prev.tr)}</a>` : ''}${next ? `<a class="nx" href="#learn-${next.slug}"><small>Next →</small>${esc(next.tr)}</a>` : ''}</nav></div>`;
}

/* ---------- Dictionary ---------- */
function renderDict(hl) {
  const list = DICT.slice().sort((a, b) => a.t.localeCompare(b.t));
  const letters = [...new Set(list.map(d => d.t[0].toUpperCase()))];
  $('#v-dict').innerHTML = `<h1>Dictionary</h1>
    <p class="lead">The Hebrew and Aramaic terms used on this site, with links to the zmanim they describe.</p>
    <input type="search" id="dq" class="dq" placeholder="Search terms" aria-label="Search the dictionary">
    <div class="letters">${letters.map(l => `<a href="#dict-${list.find(d => d.t[0].toUpperCase() === l).slug}">${l}</a>`).join('')}</div>
    <div id="dlist">${list.map(d => `<div class="de${d.slug === hl ? ' hit' : ''}" id="d-${d.slug}" data-s="${esc((d.t + ' ' + d.en + ' ' + plain(d.def) + ' ' + d.he).toLowerCase())}">
      <h3>${esc(d.t)} <span class="he">${d.he}</span></h3><p class="en">${esc(d.en)}</p><p>${rich(d.def)}</p>
      ${d.see ? `<a class="go" href="#learn-${CAT[d.see].slug}">${esc(CAT[d.see].tr)}: times and opinions →</a>` : ''}</div>`).join('')}</div>
    <p class="mute" id="dnone" hidden>No terms match.</p>`;
}

/* ---------- location actions ---------- */
function setLoc(l, il, cand) {
  if (!validTz(l.tz)) { locMsg = 'That time zone isn’t recognised. Use a name like Europe/London.'; return false; }
  P.loc = l; if (il != null) P.israel = il; if (cand && OP[cand]) P.sel.candles = [cand];
  _f = {}; cal = null; selRd = null; viewRd = null; save(); return true;
}
function nearest(lat, lng) { let best = null, bd = 1e9; for (const c of CITIES) { const d = Math.hypot(c.lat - lat, (c.lng - lng) * Math.cos(lat * RAD)); if (d < bd) { bd = d; best = c; } } return { c: best, km: bd * 111 }; }
function applyGeo(lat, lng) {
  const n = nearest(lat, lng), close = n.km < 40;
  let tz = 'UTC'; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) {}
  if (tz === 'Asia/Hebron' || tz === 'Asia/Gaza') tz = 'Asia/Jerusalem';
  setLoc({ name: close ? 'Near ' + n.c.name : 'Current location', lat, lng, elev: close ? n.c.elev : 0, tz: close ? n.c.tz : tz },
    close ? n.c.il : tz === 'Asia/Jerusalem', close ? 'c' + n.c.candles : null);
}
function locate() {
  locMsg = 'Finding your location…'; const m = $('#locMsg'); if (m) m.textContent = locMsg;
  const fail = () => {
    if (P.geoFix) { applyGeo(P.geoFix.lat, P.geoFix.lng); locMsg = 'Couldn’t update your location, so your last known position is used. Turn this off to choose a place instead.'; }
    else { P.useGeo = false; locMsg = 'Your browser didn’t share a location here, so this has been turned off. Choose a place or city instead.'; }
    save(); rerender();
  };
  try {
    navigator.geolocation.getCurrentPosition(p => {
      if (!P.useGeo) return;
      const lat = +p.coords.latitude.toFixed(4), lng = +p.coords.longitude.toFixed(4);
      P.geoFix = { lat, lng }; applyGeo(lat, lng); locMsg = 'Using your current location.'; save(); rerender();
    }, fail, { timeout: 12000, maximumAge: 600000 });
  } catch (err) { fail(); }
}

/* ---------- routing & events ---------- */
let current = () => {}, pendingScroll = null;
function rerender() { current(); }
function route() {
  closeSheet();
  const h = location.hash.slice(1);
  let v = 'today', fn = renderToday, scrollTo = null;
  if (h === 'calendar') { v = 'calendar'; fn = renderCal; }
  else if (h === 'learn') { v = 'learn'; fn = renderLearnHome; }
  else if (h.startsWith('learn-') && BYSLUG[h.slice(6)]) { v = 'learn'; const k = BYSLUG[h.slice(6)]; fn = () => renderZman(k); }
  else if (h === 'dictionary') { v = 'dict'; fn = () => renderDict(null); }
  else if (h.startsWith('dict-') && DICTMAP[h.slice(5)]) { v = 'dict'; const s = h.slice(5); fn = () => renderDict(s); scrollTo = 'd-' + s; }
  if (v === 'learn' && pendingScroll) { scrollTo = pendingScroll; pendingScroll = null; }
  document.querySelectorAll('.view').forEach(e => e.classList.toggle('on', e.id === 'v-' + v));
  document.querySelectorAll('nav a').forEach(a => a.dataset.v === v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  current = fn; fn();
  const el = scrollTo && document.getElementById(scrollTo);
  if (el) setTimeout(() => el.scrollIntoView({ block: 'start' }), 30); else window.scrollTo(0, 0);
}
function go(h) { if (location.hash.slice(1) === h) route(); else location.hash = h; }
addEventListener('hashchange', route);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
document.addEventListener('click', e => {
  if (e.target.id === 'sheetBg') { closeSheet(); return; }
  const b = e.target.closest('button, [data-rd]'); if (!b) return;
  const ds = b.dataset;
  if ('close' in ds) closeSheet();
  else if (ds.list) openZmanSheet(LISTS[ds.list][+ds.i]);
  else if ('locsheet' in ds) openLocSheet();
  else if ('geooff' in ds) { P.useGeo = false; locMsg = 'Current location turned off. Choose a place or city.'; save(); rerender(); openLocSheet(); }
  else if (ds.scrollto) { closeSheet(); pendingScroll = ds.scrollto; go('learn'); }
  else if (ds.place != null) { const p = P.places[+ds.place]; if (p && !P.useGeo) { setLoc({ name: p.name, lat: p.lat, lng: p.lng, elev: p.elev, tz: p.tz }, p.il, p.cand); locMsg = p.name + ' selected.'; lastDeleted = null; closeSheet(); rerender(); } }
  else if (ds.delplace != null) { const i = +ds.delplace; lastDeleted = { p: P.places[i], i }; P.places.splice(i, 1); locMsg = 'Deleted ' + lastDeleted.p.name + '.'; save(); rerender(); }
  else if (b.id === 'undoDel' && lastDeleted) { P.places.splice(lastDeleted.i, 0, lastDeleted.p); locMsg = 'Restored ' + lastDeleted.p.name + '.'; lastDeleted = null; save(); rerender(); }
  else if (b.id === 'savePlace') {
    const name = ($('#placeName').value.trim() || P.loc.name).slice(0, 40);
    const p = { name, lat: +P.loc.lat, lng: +P.loc.lng, elev: +P.loc.elev || 0, tz: P.loc.tz, il: P.israel, cand: P.sel.candles[0] };
    const i = P.places.findIndex(x => x.name.toLowerCase() === name.toLowerCase());
    if (i >= 0) P.places[i] = p; else P.places.push(p);
    if (!P.useGeo) P.loc = Object.assign({}, P.loc, { name });
    locMsg = (i >= 0 ? 'Updated ' : 'Saved ') + name + '.'; lastDeleted = null; save(); rerender();
  }
  else if (b.id === 'saveLoc') {
    const lat = parseFloat($('#fLat').value), lng = parseFloat($('#fLng').value);
    if (!(Math.abs(lat) <= 90 && Math.abs(lng) <= 180)) { locMsg = 'Please enter a valid latitude and longitude.'; rerender(); return; }
    if (setLoc({ name: $('#fName').value.trim() || 'My location', lat, lng, elev: parseFloat($('#fElev').value) || 0, tz: $('#fTz').value.trim() || P.loc.tz })) locMsg = 'Location set. Save it as a place below to switch back quickly.';
    rerender();
  }
  else if (ds.day != null) { const t = todayRd(); viewRd = ds.day === '0' ? null : (viewRd == null ? t : viewRd) + +ds.day; if (viewRd === t) viewRd = null; renderToday(); }
  else if (ds.mon != null) { if (ds.mon === '0') { cal = null; selRd = null; } else { let m = cal.m + +ds.mon, y = cal.y; if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } cal = { y, m }; selRd = rdFromG(y, m, 1); } renderCal(); }
  else if (ds.rd) { selRd = +ds.rd; if (ds.jump) { const g = gFromRd(selRd); cal = { y: g.y, m: g.m }; } renderCal(); $('#detail').scrollIntoView({ block: ds.jump ? 'start' : 'nearest' }); }
  else if (ds.il != null) { P.israel = ds.il === '1'; save(); rerender(); }
  else if (ds.h24 != null) { P.h24 = ds.h24 === '1'; _f = {}; save(); rerender(); }
  else if (ds.preset) { const keep = { candles: P.sel.candles, havdalah: P.sel.havdalah }; P.sel = Object.assign(keep, clone(PRESETS[ds.preset].sel)); save(); rerender(); $('#presetMsg').textContent = PRESETS[ds.preset].name + ' applied.'; }
  else if (b.id === 'reset') { const keep = P.places; P = defaults(); P.places = keep; _f = {}; locMsg = ''; save(); rerender(); $('#presetMsg').textContent = 'Defaults restored. Your saved places were kept.'; }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'useGeo') { P.useGeo = t.checked; lastDeleted = null; if (P.useGeo) { save(); rerender(); locate(); } else { locMsg = 'Current location turned off. Choose a place or city.'; save(); rerender(); } }
  else if (t.id === 'city' && t.value !== '') { const c = CITIES[+t.value]; if (setLoc({ name: c.name, lat: c.lat, lng: c.lng, elev: c.elev, tz: c.tz }, c.il, 'c' + c.candles)) locMsg = c.name + ' selected. Candle lighting set to the local custom (' + c.candles + ' min).'; lastDeleted = null; rerender(); }
  else if (t.dataset.cat) { const k = CAT[t.dataset.cat]; P.sel[k.id] = k.single ? [t.value] : [...document.querySelectorAll(`input[data-cat="${k.id}"]:checked`)].map(i => i.value); save(); }
  else if (t.dataset.cal) { P.cal[t.dataset.cal] = t.checked; save(); renderCal(); }
  else if (t.id === 'showAll') { showAll = t.checked; renderDetail(); }
});
document.addEventListener('input', e => {
  if (e.target.id !== 'dq') return;
  const q = e.target.value.trim().toLowerCase(); let n = 0;
  document.querySelectorAll('#dlist .de').forEach(d => { const hit = !q || d.dataset.s.includes(q); d.hidden = !hit; if (hit) n++; });
  $('#dnone').hidden = n > 0;
});
setInterval(() => { if ($('#v-today').classList.contains('on') && viewRd == null && $('#sheetBg').hidden) renderToday(); }, 60000);
route();
if (P.useGeo) locate();
