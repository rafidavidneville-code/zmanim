const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY = 'zmanim.prefs.v1';
const clone = o => JSON.parse(JSON.stringify(o));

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
    cal: { cand: true, fast: true, sr: false, ss: false, shema: false, tz: false } };
}
let P = defaults();
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.loc && s.sel) P = Object.assign(P, s); } catch (e) {}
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
  const R = (nm, he, op, cat, t, r, kind) => out.push({ nm, he, op, cat, t, r, spec: 1, kind });
  if (H(rd + 1)) {
    if (!H(rd) || dow(rd + 1) === 6) R('Candle lighting', 'הדלקת נרות', cand.short + ' before sunset', 'candles', cand.fn(c), 'f', 'cand');
    else R('Candle lighting, not before', 'הדלקת נרות', 'after nightfall, from an existing flame (' + hav.short + ')', 'candles', hav.fn(c), 'c', 'cand');
  }
  if (H(rd) && !H(rd + 1)) {
    const yk = ev.some(e => e.majorFast), yt = ev.some(e => e.type === 'yt'), sh = dow(rd) === 6;
    R(yk ? 'Yom Kippur ends' : sh && yt ? 'Shabbat & Yom Tov end' : sh ? 'Shabbat ends' : 'Yom Tov ends', 'מוצאי שבת / יום טוב', hav.short, 'havdalah', hav.fn(c), 'c', 'cand');
  }
  const fast = ev.find(e => e.type === 'fast');
  if (fast) {
    R('Fast begins', 'תחילת הצום', fast.name + ' · dawn, ' + alos.short, 'alos', alos.fn(c), 'n', 'fast');
    R('Fast ends', 'סוף הצום', 'nightfall, ' + tz.short, 'tzeis', tz.fn(c), 'c', 'fast');
  }
  if (ev.some(e => e.fastEve)) R('Fast begins', 'תחילת הצום', 'at sunset · ' + (evN.some(e => e.majorFast) ? 'Yom Kippur' : 'Tisha B’Av'), 'shkiah', c.ss, 'f', 'fast');
  if (ev.some(e => e.type === 'major')) R('Fast ends', 'סוף הצום', 'nightfall, ' + tz.short, 'tzeis', tz.fn(c), 'c', 'fast');
  if (ev.some(e => e.chametz)) for (const [s, l] of [['M72', 'Magen Avraham'], ['GRA', 'GRA']]) {
    R('Stop eating chametz', 'סוף זמן אכילת חמץ', l + ' · 4 hours', 'tefillah', c.Z(s, 4), 'f', 'chametz');
    R('Burn chametz by', 'סוף זמן ביעור חמץ', l + ' · 5 hours', 'tefillah', c.Z(s, 5), 'f', 'chametz');
  }
  return out;
}
function rowsFor(rd, all) {
  const c = dayCtx(rd), rows = [];
  for (const cat of CATS) {
    if (cat.special) continue;
    for (const id of all ? cat.ops.map(o => o[0]) : P.sel[cat.id]) { const o = OP[id]; rows.push({ nm: cat.en, he: cat.he, op: o.short, cat: cat.id, t: o.fn(c), r: o.r }); }
  }
  rows.push(...specialRows(rd, c));
  return rows.sort((a, b) => (isFinite(a.t) ? a.t : 9e15) - (isFinite(b.t) ? b.t : 9e15));
}
function rowsHtml(rows, now) {
  const ni = now ? rows.findIndex(r => r.t > now) : -1;
  return '<ul class="list">' + rows.map((r, i) => `<li class="row${r.spec ? ' spec' : ''}${now && r.t <= now ? ' past' : ''}${i === ni ? ' next' : ''}">
    <div class="nm">${esc(r.nm)}<span class="he">${r.he}</span></div>
    <div class="op">${esc(r.op)} · <button data-learn="${r.cat}">why?</button></div>
    <div class="tm">${fmtT(r.t, r.r)}</div></li>`).join('') + '</ul>';
}
function evChips(rd) {
  const ev = eventsFor(rd, P.israel), out = [];
  if (dow(rd) === 6) out.push('<span class="chip red">Shabbat</span>');
  ev.forEach(e => out.push(`<span class="chip${['yt', 'major', 'fast', 'chag', 'erev'].includes(e.type) ? ' red' : ''}">${esc(e.name)}</span>`));
  if (ev.omer) out.push(`<span class="chip">Omer tonight: day ${ev.omer}</span>`);
  return out.join('');
}

/* ---------- Today ---------- */
let viewRd = null;
function renderToday() {
  const t = todayRd(), rd = viewRd == null ? t : viewRd, now = rd === t ? Date.now() : 0;
  const nh = hebFromRd(rd + 1);
  $('#v-today').innerHTML = `
  <div class="daybar"><div class="dates">
    <h1>${gDate(rd, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</h1>
    <div class="hdate">${hebStr(rd)}<span class="he">${hebStrHe(rd)}</span></div>
    <div class="small mute">From sunset: ${nh.d} ${monthName(nh.y, nh.m)} · <button class="locbtn" data-go="prefs">${esc(P.loc.name)}</button> · ${P.israel ? 'Israel' : 'Diaspora'} calendar</div>
    <div class="events">${evChips(rd)}</div></div>
    <div class="dnav"><button class="btn" data-day="-1" aria-label="Previous day">←</button><button class="btn" data-day="0">Today</button><button class="btn" data-day="1" aria-label="Next day">→</button></div>
  </div>
  <div class="sky" id="sky"><svg aria-label="Sky band from dawn to nightfall" role="img"></svg></div>
  ${rowsHtml(rowsFor(rd), now)}
  ${now && !rowsFor(rd).some(r => r.t > now) ? '<p><button class="btn" data-day="1">Today’s zmanim have passed. See tomorrow →</button></p>' : ''}
  <p class="foot">Showing your chosen opinions. Change them in <a href="#prefs">Preferences</a>, or tap “why?” for the sources. Deadlines are rounded earlier and start times later.</p>`;
  drawSky(rd, now);
}
let skyRO = null;
function drawSky(rd, now) {
  const box = $('#sky'), s = box && box.querySelector('svg'); if (!s) return;
  const draw = () => {
    const W = s.clientWidth, Hh = s.clientHeight, c = dayCtx(rd), base = Hh - 34;
    let sr = c.sr, ss = c.ss;
    if (!isFinite(sr) || !isFinite(ss)) { s.innerHTML = `<rect width="${W}" height="${Hh}" fill="#13204a"/><text x="16" y="30" fill="#fff" font-size="14">The sun does not rise and set normally here today.</text>`; return; }
    const al = isFinite(c.dawn(16.1)) ? c.dawn(16.1) : sr - 72 * MIN, tz = isFinite(c.dusk(8.5)) ? c.dusk(8.5) : ss + 45 * MIN, noon = c.noon;
    const a = al - 50 * MIN, b = tz + 50 * MIN, X = t => (t - a) / (b - a) * W, P_ = t => ((t - a) / (b - a) * 100).toFixed(2) + '%';
    const stops = [[a, '#0b1533'], [al, '#26306a'], [sr - 20 * MIN, '#8a6fae'], [sr, '#f3a866'], [sr + 60 * MIN, '#9fd2f6'], [noon, '#78bdf0'], [ss - 60 * MIN, '#9fd2f6'], [ss, '#f08b5b'], [ss + 20 * MIN, '#7a5a9e'], [tz, '#26306a'], [b, '#0b1533']];
    const xs = X(sr), xe = X(ss), xn = X(noon), peak = 24, ctrl = 2 * peak - base;
    let sun = '';
    if (now && now > sr && now < ss) { const u = (now - sr) / (ss - sr), y = (1 - u) ** 2 * base + 2 * u * (1 - u) * ctrl + u * u * base; sun = `<circle cx="${X(now)}" cy="${y}" r="10" fill="#ffd86b" stroke="#fff6d0" stroke-width="3"/>`; }
    const nowL = now && now > a && now < b ? `<line x1="${X(now)}" x2="${X(now)}" y1="0" y2="${Hh}" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"/><text x="${Math.min(X(now) + 6, W - 34)}" y="16" fill="#fff" font-size="13" font-weight="700">now</text>` : '';
    const narrow = W < 520, lab = (x, t, anchor) => `<text x="${x}" y="${Hh - 12}" fill="#fff" font-size="13" font-weight="600" text-anchor="${anchor || 'middle'}">${t}</text>`;
    s.innerHTML = `<defs><linearGradient id="g" x1="0" x2="1">${stops.map(([t, col]) => `<stop offset="${P_(t)}" stop-color="${col}"/>`).join('')}</linearGradient></defs>
      <rect width="${W}" height="${Hh}" fill="url(#g)"/>
      <path d="M${xs},${base} Q${xn},${ctrl} ${xe},${base}" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="2"/>
      ${nowL}${sun}
      <rect y="${base}" width="${W}" height="${Hh - base}" fill="rgba(8,12,30,.62)"/>
      ${[al, sr, noon, ss, tz].map(t => `<line x1="${X(t)}" x2="${X(t)}" y1="${base - 6}" y2="${base}" stroke="#fff" stroke-width="2"/>`).join('')}
      ${lab(xs, narrow ? 'Rise ' + fmtT(sr, 'c') : 'Sunrise ' + fmtT(sr, 'c'))}${lab(xn, narrow ? fmtT(noon) : 'Midday ' + fmtT(noon))}${lab(xe, narrow ? 'Set ' + fmtT(ss, 'f') : 'Sunset ' + fmtT(ss, 'f'))}
      ${narrow ? '' : `<text x="${X(al)}" y="${base - 12}" fill="#fff" font-size="12" text-anchor="middle">dawn</text><text x="${X(tz)}" y="${base - 12}" fill="#fff" font-size="12" text-anchor="middle">night</text>`}`;
  };
  if (skyRO) skyRO.disconnect();
  skyRO = new ResizeObserver(draw); skyRO.observe(s);
}

/* ---------- Calendar ---------- */
let cal = null, selRd = null, showAll = false;
function cellTimes(rd) {
  const c = dayCtx(rd), sp = specialRows(rd, c), out = [], cf = P.cal;
  if (cf.cand) sp.filter(r => r.kind === 'cand').forEach(r => out.push(['', r.nm.includes('Candle') ? 'Candles' : 'Ends', fmtT(r.t, r.r)]));
  if (cf.fast) sp.filter(r => r.kind === 'fast').forEach(r => out.push(['', r.nm.replace('Fast ', 'Fast '), fmtT(r.t, r.r)]));
  if (cf.sr) out.push(['', 'Sunrise', fmtT(c.sr, 'c')]);
  if (cf.shema && P.sel.shema[0]) { const o = OP[P.sel.shema[0]]; out.push(['', 'Shema', fmtT(o.fn(c), o.r)]); }
  if (cf.ss) out.push(['', 'Sunset', fmtT(c.ss, 'f')]);
  if (cf.tz && P.sel.tzeis[0]) { const o = OP[P.sel.tzeis[0]]; out.push(['', 'Nightfall', fmtT(o.fn(c), o.r)]); }
  return out.map(([i, l, t]) => `<span class="ct">${l} ${t}</span>`).join('');
}
const evCls = t => t === 'rc' ? 'ev rc' : t === 'modern' ? 'ev mod' : (t === 'minor' || t === 'chol') ? 'ev mn' : 'ev';
function evLines(rd) { return eventsFor(rd, P.israel).map(e => `<span class="${evCls(e.type)}">${esc(e.short || e.name)}</span>`).join(''); }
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
      <span><span class="hd he">${gematria(h.d)} ${monthName(h.y, h.m, true)}</span> <span class="small mute">${h.d} ${monthName(h.y, h.m)}</span><br>${sh ? '<span class="ev">Shabbat</span> ' : ''}${eventsFor(rd, P.israel).map(e => `<span class="${evCls(e.type)}">${esc(e.short || e.name)}</span>`).join(' · ')}
      <span style="display:flex;flex-wrap:wrap;gap:2px 12px">${cellTimes(rd)}</span></span></button></li>`;
  }
  const tgl = [['cand', 'Candles & Havdalah'], ['fast', 'Fast times'], ['sr', 'Sunrise'], ['shema', 'Latest Shema'], ['ss', 'Sunset'], ['tz', 'Nightfall']];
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
    ${rowsHtml(rowsFor(rd, showAll), 0)}`;
}
function renderYear(hy) {
  const items = [], a = newYear(hy), b = newYear(hy + 1);
  for (let rd = a; rd < b; rd++) for (const e of eventsFor(rd, P.israel)) {
    if (['rc', 'chol', 'erev'].includes(e.type) && !e.fastEve) continue;
    if ((e.short && e.short !== 'Chanukah 1') || e.name.startsWith('Erev Chanukah')) continue;
    if (e.type === 'erev' && e.fastEve) continue;
    items.push([rd, e.short === 'Chanukah 1' ? 'Chanukah (8 days; first candle the night before)' : e.name, e.type]);
  }
  $('#years').innerHTML = `<h2>Chagim & fasts, ${hy} · ${gematria(hy)}</h2><p class="small mute">${P.israel ? 'Israel' : 'Diaspora'} schedule. Fasts that fall on Shabbat are shown on their observed day. Tap a row to open it.</p>
  <div class="scroll" style="display:block;border:0;margin:0;padding:0"><table class="stack"><thead><tr><th>Day</th><th>Date</th><th>Hebrew date</th><th>Occasion</th></tr></thead><tbody>
  ${items.map(([rd, n, t]) => `<tr class="click" data-rd="${rd}" data-jump="1"><td>${gDate(rd, { weekday: 'short' })}</td><td class="n" style="text-align:start">${gDate(rd, { day: 'numeric', month: 'short', year: 'numeric' })}</td><td>${hebStr(rd).replace(/ \d+$/, '')}</td><td class="${['yt', 'major', 'fast'].includes(t) ? 'ev' : ''}">${esc(n)}</td></tr>`).join('')}
  </tbody></table></div>`;
}

/* ---------- Learn ---------- */
function renderLearn() {
  const rd = todayRd(), c = dayCtx(rd);
  $('#learnLoc').textContent = P.loc.name;
  $('#hGra').textContent = dur(c.hGra);
  $('#hMga').textContent = dur((c.ss - c.sr + 144 * MIN) / 12);
  $('#learnNav').innerHTML = CATS.map(k => `<button data-scroll="${k.id}">${esc(k.en)}</button>`).join('');
  $('#learnBody').innerHTML = CATS.map(k => `<article class="art" id="art-${k.id}">
    <div class="h"><h2>${esc(k.en)}</h2><span class="he">${k.he}</span><span class="mute">${esc(k.tr)}</span></div>
    <p>${esc(k.about)}</p>
    <div class="common"><b>What is commonly used, and why</b>${esc(k.common)}</div>
    <div class="scroll" style="display:block;border:0;margin:0;padding:0"><table class="stack"><thead><tr><th>Opinion</th><th>Calculation</th><th>Today</th><th>Notes</th></tr></thead><tbody>
    ${k.ops.map(o => `<tr><td><b>${esc(o[1])}</b>${P.sel[k.id].includes(o[0]) ? ' <span class="chip">your choice</span>' : ''}</td><td>${esc(o[2])}</td><td class="n">${fmtT(o[3](c), o[4])}</td><td class="mute">${esc(o[5])}</td></tr>`).join('')}
    </tbody></table></div>
    <div class="srcs">${k.sources.map(s => `<a href="${s.u}" target="_blank" rel="noopener">${esc(s.t)} ↗</a>`).join('')}</div>
  </article>`).join('') + `<article class="art"><h2>The calendar</h2><p>The fixed Hebrew calendar follows the rules set out by the Rambam: the molad, the postponements of Rosh Hashanah, and the 19-year leap cycle. Holidays outside Israel add a second day of Yom Tov. Minor fasts that fall on Shabbat move to Sunday, except Ta’anit Esther, which moves back to Thursday. Modern Israeli days follow the Chief Rabbinate’s adjustments.</p>
  <div class="srcs"><a href="${SF}Mishneh_Torah,_Sanctification_of_the_New_Month.6" target="_blank" rel="noopener">Rambam, Hilchot Kiddush HaChodesh 6–8 ↗</a><a href="${SA(550).u}" target="_blank" rel="noopener">${SA(550).t} ↗</a><a href="${SA(686).u}" target="_blank" rel="noopener">${SA(686).t} ↗</a><a href="${SA(496).u}" target="_blank" rel="noopener">${SA(496).t} (second day of Yom Tov) ↗</a></div></article>`;
}

/* ---------- Preferences ---------- */
let locMsg = '';
function renderPrefs() {
  const c = dayCtx(todayRd());
  const il = CITIES.filter(x => x.il), wo = CITIES.filter(x => !x.il);
  const opt = x => `<option value="${CITIES.indexOf(x)}" ${x.name === P.loc.name ? 'selected' : ''}>${esc(x.name)}${x.il ? '' : ', ' + esc(x.country)}</option>`;
  $('#v-prefs').innerHTML = `<h1>Preferences</h1><p class="lead">Choose your location and which opinions appear on the home page. Tick more than one to see them side by side, or none to hide that zman. Settings are saved in this browser.</p>
  <div class="set"><div><h3>Location</h3><p class="small mute">Currently ${esc(P.loc.name)} (${(+P.loc.lat).toFixed(3)}, ${(+P.loc.lng).toFixed(3)}, ${esc(P.loc.tz)}).</p></div><div>
    <div class="presets"><button class="btn pri" id="geo">Use my current location</button>
    <select id="city" aria-label="Choose a city" style="width:auto;flex:1 1 200px"><option value="">Choose a city…</option><optgroup label="Israel">${il.map(opt).join('')}</optgroup><optgroup label="Rest of the world">${wo.map(opt).join('')}</optgroup></select></div>
    <div class="msg mute" id="locMsg">${esc(locMsg)}</div>
    <details style="margin-top:12px"><summary>Enter coordinates manually</summary><div class="fields" style="margin-top:10px">
      <label class="f">Name<input type="text" id="fName" value="${esc(P.loc.name)}"></label>
      <label class="f">Latitude (N +)<input type="number" step="0.001" id="fLat" value="${P.loc.lat}"></label>
      <label class="f">Longitude (E +)<input type="number" step="0.001" id="fLng" value="${P.loc.lng}"></label>
      <label class="f">Elevation (m)<input type="number" step="1" id="fElev" value="${P.loc.elev}"></label>
      <label class="f">Time zone<input type="text" id="fTz" value="${esc(P.loc.tz)}" placeholder="e.g. Asia/Jerusalem"></label>
    </div><button class="btn" id="saveLoc" style="margin-top:10px">Save location</button></details>
  </div></div>
  <div class="set"><div><h3>Calendar &amp; display</h3><p class="small mute">Israel keeps one day of Yom Tov; the Diaspora keeps two.</p></div><div style="display:flex;flex-wrap:wrap;gap:12px">
    <div class="seg"><button data-il="1" aria-pressed="${P.israel}">Israel</button><button data-il="0" aria-pressed="${!P.israel}">Diaspora</button></div>
    <div class="seg"><button data-h24="1" aria-pressed="${P.h24}">24-hour</button><button data-h24="0" aria-pressed="${!P.h24}">12-hour</button></div></div></div>
  <div class="set"><div><h3>Start from a custom</h3><p class="small mute">Typical starting points only. Always check your own community’s luach.</p></div><div class="presets">
    ${Object.entries(PRESETS).map(([k, p]) => `<button class="btn" data-preset="${k}">${esc(p.name)}</button>`).join('')}</div></div>
  ${CATS.map(k => `<div class="set"><div><h3>${esc(k.en)} <span class="he mute">${k.he}</span></h3><p class="small mute">${k.single ? 'Choose one. Shown on the relevant days only.' : 'Tick any number.'} <button class="locbtn small" data-learn="${k.id}">Learn more</button></p></div>
    <div class="opts">${k.ops.map(o => `<label class="opt"><input type="${k.single ? 'radio' : 'checkbox'}" name="o-${k.id}" data-cat="${k.id}" value="${o[0]}" ${P.sel[k.id].includes(o[0]) ? 'checked' : ''}><span><b>${esc(o[1])}</b><br><span class="small mute">${esc(o[2])}</span></span><span class="t">${fmtT(o[3](c), o[4])}</span></label>`).join('')}</div></div>`).join('')}
  <div class="set"><div><h3>Reset</h3></div><div><button class="btn" id="reset">Restore defaults</button></div></div>`;
}
function setLoc(l, il, candles) {
  try { new Intl.DateTimeFormat('en', { timeZone: l.tz }); } catch (e) { locMsg = 'That time zone isn’t recognised. Use a name like Europe/London.'; renderPrefs(); return; }
  P.loc = l; if (il != null) P.israel = il; if (candles) P.sel.candles = ['c' + candles]; _f = {}; cal = null; selRd = null; viewRd = null; save();
}
function nearest(lat, lng) { let best = null, bd = 1e9; for (const c of CITIES) { const d = Math.hypot(c.lat - lat, (c.lng - lng) * Math.cos(lat * RAD)); if (d < bd) { bd = d; best = c; } } return { c: best, km: bd * 111 }; }

/* ---------- routing & events ---------- */
const VIEWS = { today: renderToday, calendar: renderCal, learn: renderLearn, prefs: renderPrefs };
let pendingScroll = null;
function route() {
  let v = location.hash.slice(1); if (!VIEWS[v]) v = 'today';
  document.querySelectorAll('.view').forEach(e => e.classList.toggle('on', e.id === 'v-' + v));
  document.querySelectorAll('nav a').forEach(a => a.dataset.v === v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  VIEWS[v]();
  if (v === 'learn' && pendingScroll) { const el = document.getElementById('art-' + pendingScroll); pendingScroll = null; if (el) setTimeout(() => el.scrollIntoView({ block: 'start' }), 30); }
  else window.scrollTo(0, 0);
}
function go(v) { if (location.hash.slice(1) === v) route(); else location.hash = v; }
addEventListener('hashchange', route);
document.addEventListener('click', e => {
  const b = e.target.closest('button, [data-rd]'); if (!b) return;
  const ds = b.dataset;
  if (ds.learn) { pendingScroll = ds.learn; go('learn'); }
  else if (ds.go) go(ds.go);
  else if (ds.day != null) { const t = todayRd(); viewRd = ds.day === '0' ? null : (viewRd == null ? t : viewRd) + +ds.day; if (viewRd === t) viewRd = null; renderToday(); }
  else if (ds.mon != null) { if (ds.mon === '0') { cal = null; selRd = null; } else { let m = cal.m + +ds.mon, y = cal.y; if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } cal = { y, m }; selRd = rdFromG(y, m, 1); } renderCal(); }
  else if (ds.rd) { selRd = +ds.rd; if (ds.jump) { const g = gFromRd(selRd); cal = { y: g.y, m: g.m }; renderCal(); $('#detail').scrollIntoView({ block: 'start' }); } else { renderCal(); $('#detail').scrollIntoView({ block: 'nearest' }); } }
  else if (ds.scroll) { const el = document.getElementById('art-' + ds.scroll); if (el) el.scrollIntoView({ block: 'start' }); }
  else if (ds.il != null) { P.israel = ds.il === '1'; save(); renderPrefs(); }
  else if (ds.h24 != null) { P.h24 = ds.h24 === '1'; _f = {}; save(); renderPrefs(); }
  else if (ds.preset) { const cand = P.sel.candles, hav = P.sel.havdalah; P.sel = Object.assign({ candles: cand, havdalah: hav }, clone(PRESETS[ds.preset].sel)); save(); renderPrefs(); }
  else if (b.id === 'reset') { P = defaults(); _f = {}; locMsg = ''; save(); renderPrefs(); }
  else if (b.id === 'saveLoc') {
    const lat = parseFloat($('#fLat').value), lng = parseFloat($('#fLng').value);
    if (!(Math.abs(lat) <= 90 && Math.abs(lng) <= 180)) { locMsg = 'Please enter a valid latitude and longitude.'; renderPrefs(); return; }
    setLoc({ name: $('#fName').value.trim() || 'My location', lat, lng, elev: parseFloat($('#fElev').value) || 0, tz: $('#fTz').value.trim() || P.loc.tz });
    locMsg = 'Location saved.'; renderPrefs();
  }
  else if (b.id === 'geo') {
    locMsg = 'Asking your browser for your location…'; $('#locMsg').textContent = locMsg;
    const fail = () => { locMsg = 'Your browser didn’t share a location here. Choose the nearest city or enter coordinates instead.'; renderPrefs(); };
    try {
      navigator.geolocation.getCurrentPosition(p => {
        const lat = +p.coords.latitude.toFixed(4), lng = +p.coords.longitude.toFixed(4), n = nearest(lat, lng);
        let tz = 'UTC'; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {}
        if (tz === 'Asia/Hebron' || tz === 'Asia/Gaza') tz = 'Asia/Jerusalem';
        const close = n.km < 40;
        setLoc({ name: close ? 'Near ' + n.c.name : 'My location', lat, lng, elev: close ? n.c.elev : 0, tz: close ? n.c.tz : tz }, close ? n.c.il : tz === 'Asia/Jerusalem', close ? n.c.candles : null);
        locMsg = 'Using your current location.'; renderPrefs();
      }, fail, { timeout: 10000, maximumAge: 600000 });
    } catch (err) { fail(); }
  }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'city' && t.value !== '') { const c = CITIES[+t.value]; setLoc({ name: c.name, lat: c.lat, lng: c.lng, elev: c.elev, tz: c.tz }, c.il, c.candles); locMsg = c.name + ' selected. Candle lighting set to the local custom (' + c.candles + ' min).'; renderPrefs(); }
  else if (t.dataset.cat) { const k = CAT[t.dataset.cat]; P.sel[k.id] = k.single ? [t.value] : [...document.querySelectorAll(`input[data-cat="${k.id}"]:checked`)].map(i => i.value); save(); }
  else if (t.dataset.cal) { P.cal[t.dataset.cal] = t.checked; save(); renderCal(); }
  else if (t.id === 'showAll') { showAll = t.checked; renderDetail(); }
});
setInterval(() => { if ($('#v-today').classList.contains('on') && viewRd == null) renderToday(); }, 60000);
route();
