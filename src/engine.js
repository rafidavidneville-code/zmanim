/* ===== Astronomy (NOAA solar algorithm) ===== */
const RAD = Math.PI / 180, MIN = 60000, DAYMS = 86400000;
function solar(jc) {
  const L0 = ((280.46646 + jc * (36000.76983 + jc * 0.0003032)) % 360 + 360) % 360;
  const M = 357.52911 + jc * (35999.05029 - 0.0001537 * jc);
  const e = 0.016708634 - jc * (0.000042037 + 0.0000001267 * jc);
  const C = Math.sin(M * RAD) * (1.914602 - jc * (0.004817 + 0.000014 * jc)) + Math.sin(2 * M * RAD) * (0.019993 - 0.000101 * jc) + Math.sin(3 * M * RAD) * 0.000289;
  const om = 125.04 - 1934.136 * jc;
  const app = L0 + C - 0.00569 - 0.00478 * Math.sin(om * RAD);
  const eps0 = 23 + (26 + (21.448 - jc * (46.815 + jc * (0.00059 - jc * 0.001813))) / 60) / 60;
  const eps = eps0 + 0.00256 * Math.cos(om * RAD);
  const decl = Math.asin(Math.sin(eps * RAD) * Math.sin(app * RAD)) / RAD;
  let y = Math.tan(eps * RAD / 2); y *= y;
  const eot = 4 * (y * Math.sin(2 * L0 * RAD) - 2 * e * Math.sin(M * RAD) + 4 * e * y * Math.sin(M * RAD) * Math.cos(2 * L0 * RAD) - 0.5 * y * y * Math.sin(4 * L0 * RAD) - 1.25 * e * e * Math.sin(2 * M * RAD)) / RAD;
  return { decl, eot };
}
// UTC epoch ms when the sun's centre is at `zenith` degrees on civil date y-m-d; NaN if it never gets there
function sunEvent(y, m, d, lat, lng, zenith, rising) {
  const base = Date.UTC(y, m - 1, d), jd0 = base / DAYMS + 2440587.5;
  let t = (720 - 4 * lng) / 1440;
  for (let i = 0; i < 4; i++) {
    const { decl, eot } = solar((jd0 + t - 2451545) / 36525);
    const cosH = (Math.cos(zenith * RAD) - Math.sin(lat * RAD) * Math.sin(decl * RAD)) / (Math.cos(lat * RAD) * Math.cos(decl * RAD));
    if (cosH > 1 || cosH < -1) return NaN;
    const H = Math.acos(cosH) / RAD, noon = 720 - 4 * lng - eot;
    t = (noon + (rising ? -4 * H : 4 * H)) / 1440;
  }
  return base + t * DAYMS;
}
// Geometric altitude of the sun's centre (degrees) at UTC epoch ms
function sunAltitude(ms, lat, lng) {
  const { decl, eot } = solar((ms / DAYMS + 2440587.5 - 2451545) / 36525);
  const utcMin = (((ms % DAYMS) + DAYMS) % DAYMS) / MIN;
  const tst = (((utcMin + eot + 4 * lng) % 1440) + 1440) % 1440, ha = tst / 4 - 180;
  const cz = Math.sin(lat * RAD) * Math.sin(decl * RAD) + Math.cos(lat * RAD) * Math.cos(decl * RAD) * Math.cos(ha * RAD);
  return 90 - Math.acos(Math.max(-1, Math.min(1, cz))) / RAD;
}
function solarNoon(y, m, d, lng) {
  const base = Date.UTC(y, m - 1, d), jd0 = base / DAYMS + 2440587.5;
  let t = (720 - 4 * lng) / 1440;
  for (let i = 0; i < 3; i++) { const { eot } = solar((jd0 + t - 2451545) / 36525); t = (720 - 4 * lng - eot) / 1440; }
  return base + t * DAYMS;
}

/* ===== Hebrew calendar (after Reingold & Dershowitz, Calendrical Calculations) ===== */
const HEPOCH = -1373427;
const isLeap = y => ((7 * y + 1) % 19) < 7;
const lastMonth = y => isLeap(y) ? 13 : 12;
const _el = {};
function elapsed(y) {
  if (_el[y] != null) return _el[y];
  const me = Math.floor((235 * y - 234) / 19), parts = 12084 + 13753 * me;
  let day = 29 * me + Math.floor(parts / 25920);
  if ((3 * (day + 1)) % 7 < 3) day++;
  return (_el[y] = day);
}
function yearDelay(y) { const l = elapsed(y - 1), p = elapsed(y), n = elapsed(y + 1); return n - p === 356 ? 2 : p - l === 382 ? 1 : 0; }
const newYear = y => HEPOCH + elapsed(y) + yearDelay(y);
const yearDays = y => newYear(y + 1) - newYear(y);
function monthDays(y, m) {
  if ([2, 4, 6, 10, 13].includes(m)) return 29;
  if (m === 12 && !isLeap(y)) return 29;
  if (m === 8 && yearDays(y) % 10 !== 5) return 29;
  if (m === 9 && yearDays(y) % 10 === 3) return 29;
  return 30;
}
function rdFromHeb(y, m, d) {
  let r = newYear(y) + d - 1;
  if (m < 7) { for (let i = 7; i <= lastMonth(y); i++) r += monthDays(y, i); for (let i = 1; i < m; i++) r += monthDays(y, i); }
  else for (let i = 7; i < m; i++) r += monthDays(y, i);
  return r;
}
function hebFromRd(rd) {
  const approx = Math.floor((rd - HEPOCH) / (35975351 / 98496)) + 1;
  let y = approx - 1; while (newYear(y + 1) <= rd) y++;
  let m = rd < rdFromHeb(y, 1, 1) ? 7 : 1;
  while (rd > rdFromHeb(y, m, monthDays(y, m))) m = m === lastMonth(y) ? 1 : m + 1;
  return { y, m, d: rd - rdFromHeb(y, m, 1) + 1 };
}
const rdFromG = (y, m, d) => Math.floor(Date.UTC(y, m - 1, d) / DAYMS) + 719163;
function gFromRd(rd) { const t = new Date((rd - 719163) * DAYMS); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; }
const dow = rd => ((rd % 7) + 7) % 7; // 0 = Sunday

const HMONTH = ['', 'Nisan', 'Iyar', 'Sivan', 'Tammuz', 'Av', 'Elul', 'Tishrei', 'Cheshvan', 'Kislev', 'Tevet', 'Shevat', 'Adar', 'Adar II'];
const HMONTH_HE = ['', 'ניסן', 'אייר', 'סיון', 'תמוז', 'אב', 'אלול', 'תשרי', 'חשון', 'כסלו', 'טבת', 'שבט', 'אדר', 'אדר ב׳'];
function monthName(y, m, he) { if (m === 12 && isLeap(y)) return he ? 'אדר א׳' : 'Adar I'; return (he ? HMONTH_HE : HMONTH)[m]; }
function gematria(n) {
  const ones = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'], tens = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'], hund = ['', 'ק', 'ר', 'ש', 'ת', 'תק', 'תר', 'תש', 'תת', 'תתק'];
  n %= 1000; let s = hund[Math.floor(n / 100)]; n %= 100;
  if (n === 15) s += 'טו'; else if (n === 16) s += 'טז'; else s += tens[Math.floor(n / 10)] + ones[n % 10];
  return s.length > 1 ? s.slice(0, -1) + '״' + s.slice(-1) : s + '׳';
}

/* ===== Holidays ===== */
// types: yt (yom tov), major (major fast), fast (minor fast), chag (festive, work allowed), rc, modern, erev, chol, minor
const _hol = {};
function holidays(hy, israel) {
  const key = hy + (israel ? 'i' : 'd'); if (_hol[key]) return _hol[key];
  const map = {}, add = (rd, name, he, type, extra) => (map[rd] = map[rd] || []).push(Object.assign({ name, he, type }, extra || {}));
  const H = (m, d) => rdFromHeb(hy, m, d), adar = isLeap(hy) ? 13 : 12;
  // Tishrei (start of hy)
  add(rdFromHeb(hy, 7, 1), 'Rosh Hashanah I', 'ראש השנה א׳', 'yt');
  add(rdFromHeb(hy, 7, 2), 'Rosh Hashanah II', 'ראש השנה ב׳', 'yt');
  let g = rdFromHeb(hy, 7, 3); if (dow(g) === 6) g++;
  add(g, 'Tzom Gedaliah', 'צום גדליה', 'fast');
  add(rdFromHeb(hy, 7, 9), 'Erev Yom Kippur', 'ערב יום כיפור', 'erev', { fastEve: true });
  add(rdFromHeb(hy, 7, 10), 'Yom Kippur', 'יום כיפור', 'yt', { majorFast: true });
  add(rdFromHeb(hy, 7, 14), 'Erev Sukkot', 'ערב סוכות', 'erev', { sukkahNight: 1 });
  add(rdFromHeb(hy, 7, 15), 'Sukkot I', 'סוכות א׳', 'yt', israel ? {} : { sukkahNight: 2 });
  if (israel) for (let d = 16; d <= 20; d++) add(rdFromHeb(hy, 7, d), 'Chol HaMoed Sukkot', 'חול המועד סוכות', 'chol');
  else { add(rdFromHeb(hy, 7, 16), 'Sukkot II', 'סוכות ב׳', 'yt'); for (let d = 17; d <= 20; d++) add(rdFromHeb(hy, 7, d), 'Chol HaMoed Sukkot', 'חול המועד סוכות', 'chol'); }
  add(rdFromHeb(hy, 7, 21), 'Hoshana Rabbah', 'הושענא רבה', 'chol');
  if (israel) add(rdFromHeb(hy, 7, 22), 'Shemini Atzeret / Simchat Torah', 'שמיני עצרת ושמחת תורה', 'yt');
  else { add(rdFromHeb(hy, 7, 22), 'Shemini Atzeret', 'שמיני עצרת', 'yt'); add(rdFromHeb(hy, 7, 23), 'Simchat Torah', 'שמחת תורה', 'yt'); }
  // Chanukah
  const ch = rdFromHeb(hy, 9, 25);
  add(ch - 1, 'Erev Chanukah', 'ערב חנוכה', 'minor', { chanukahEve: 1 });
  for (let i = 0; i < 8; i++) add(ch + i, 'Chanukah ' + (i + 1), 'חנוכה – יום ' + gematria(i + 1), 'chag', { short: 'Chanukah ' + (i + 1), heShort: 'חנוכה ' + gematria(i + 1), chanukahDay: i + 1 });
  add(rdFromHeb(hy, 10, 10), 'Asara B’Tevet', 'עשרה בטבת', 'fast');
  add(rdFromHeb(hy, 11, 15), 'Tu BiShvat', 'ט״ו בשבט', 'minor');
  if (isLeap(hy)) { add(rdFromHeb(hy, 12, 14), 'Purim Katan', 'פורים קטן', 'minor'); add(rdFromHeb(hy, 12, 15), 'Shushan Purim Katan', 'שושן פורים קטן', 'minor'); }
  let te = rdFromHeb(hy, adar, 13); if (dow(te) === 6) te -= 2;
  add(te, 'Ta’anit Esther', 'תענית אסתר', 'fast');
  add(rdFromHeb(hy, adar, 14), 'Purim', 'פורים', 'chag', { purim: 14 });
  // when the 15th is שבת (פורים המשולש), Jerusalem reads the מגילה on Friday the 14th with everyone, and has its
  // סעודה and משלוח מנות on Sunday the 16th
  const sp = rdFromHeb(hy, adar, 15), tri = dow(sp) === 6;
  add(sp, 'Shushan Purim (Jerusalem)', 'שושן פורים (ירושלים)', 'chag', tri ? { purim: 15, meshulash: true } : { purim: 15 });
  if (tri) add(sp + 1, 'Purim Meshulash (Jerusalem)', 'פורים משולש (ירושלים)', 'chag', { meshulash: true });
  // Nisan
  let tb = rdFromHeb(hy, 1, 14); if (dow(tb) === 6) tb -= 2;
  add(tb, 'Ta’anit Bechorot (firstborn)', 'תענית בכורות', 'fast', { firstborn: true });
  const ep = rdFromHeb(hy, 1, 14);
  add(ep - (dow(ep) === 6 ? 2 : 1), 'Bedikat Chametz (tonight)', 'בדיקת חמץ', 'minor', { bedika: 1 });
  add(ep, 'Erev Pesach', 'ערב פסח', 'erev', { chametz: true, seder: 1 });
  add(rdFromHeb(hy, 1, 15), 'Pesach I', 'פסח א׳', 'yt', israel ? {} : { seder: 2 });
  if (israel) { for (let d = 16; d <= 20; d++) add(rdFromHeb(hy, 1, d), 'Chol HaMoed Pesach', 'חול המועד פסח', 'chol'); add(rdFromHeb(hy, 1, 21), 'Pesach VII', 'שביעי של פסח', 'yt'); }
  else { add(rdFromHeb(hy, 1, 16), 'Pesach II', 'פסח ב׳', 'yt'); for (let d = 17; d <= 20; d++) add(rdFromHeb(hy, 1, d), 'Chol HaMoed Pesach', 'חול המועד פסח', 'chol'); add(rdFromHeb(hy, 1, 21), 'Pesach VII', 'שביעי של פסח', 'yt'); add(rdFromHeb(hy, 1, 22), 'Pesach VIII', 'אחרון של פסח', 'yt'); }
  let ys = rdFromHeb(hy, 1, 27); if (dow(ys) === 5) ys--; else if (dow(ys) === 0) ys++;
  add(ys, 'Yom HaShoah', 'יום השואה', 'modern');
  let ya = rdFromHeb(hy, 2, 5); if (dow(ya) === 5) ya -= 1; else if (dow(ya) === 6) ya -= 2; else if (dow(ya) === 1) ya += 1;
  add(ya - 1, 'Yom HaZikaron', 'יום הזיכרון', 'modern'); add(ya, 'Yom HaAtzmaut', 'יום העצמאות', 'modern');
  add(rdFromHeb(hy, 2, 14), 'Pesach Sheni', 'פסח שני', 'minor');
  add(rdFromHeb(hy, 2, 18), 'Lag BaOmer', 'ל״ג בעומר', 'chag');
  add(rdFromHeb(hy, 2, 28), 'Yom Yerushalayim', 'יום ירושלים', 'modern');
  add(rdFromHeb(hy, 3, 5), 'Erev Shavuot', 'ערב שבועות', 'erev', { shavuotEve: 1 });
  add(rdFromHeb(hy, 3, 6), israel ? 'Shavuot' : 'Shavuot I', 'שבועות', 'yt');
  if (!israel) add(rdFromHeb(hy, 3, 7), 'Shavuot II', 'שבועות ב׳', 'yt');
  let t17 = rdFromHeb(hy, 4, 17); if (dow(t17) === 6) t17++;
  add(t17, 'Shiva Asar B’Tammuz', 'שבעה עשר בתמוז', 'fast');
  let av = rdFromHeb(hy, 5, 9); if (dow(av) === 6) av++;
  add(av - 1, av - 1 === rdFromHeb(hy, 5, 9) ? 'Shabbat — Tisha B’Av postponed' : 'Erev Tisha B’Av', 'ערב תשעה באב', 'erev', { fastEve: true });
  add(av, 'Tisha B’Av' + (av !== rdFromHeb(hy, 5, 9) ? ' (observed)' : ''), 'תשעה באב' + (av !== rdFromHeb(hy, 5, 9) ? ' נדחה' : ''), 'major');
  add(rdFromHeb(hy, 5, 15), 'Tu B’Av', 'ט״ו באב', 'minor');
  // ערב ראש השנה, the last day of this year (the eve of next year's ראש השנה)
  add(rdFromHeb(hy + 1, 7, 1) - 1, 'Erev Rosh Hashanah', 'ערב ראש השנה', 'erev');
  // Rosh Chodesh
  for (let m = 1; m <= lastMonth(hy); m++) {
    if (m === 7) continue;
    const nm = monthName(hy, m);
    const prev = m === 1 ? lastMonth(hy) : m - 1;
    if (monthDays(hy, prev) === 30 || m === 8) {
      // 30th of previous month (for Cheshvan, 30 Tishrei is always present)
      add(rdFromHeb(hy, m, 1) - 1, 'Rosh Chodesh ' + nm, 'ראש חודש ' + monthName(hy, m, true), 'rc');
    }
    add(rdFromHeb(hy, m, 1), 'Rosh Chodesh ' + nm, 'ראש חודש ' + monthName(hy, m, true), 'rc');
  }
  // Omer
  const om = rdFromHeb(hy, 1, 15);
  for (let i = 1; i <= 49; i++) (map[om + i - 1] = map[om + i - 1] || []).omer = i;
  return (_hol[key] = map);
}
function eventsFor(rd, israel) {
  const h = hebFromRd(rd), a = holidays(h.y, israel)[rd] || [];
  const out = a.filter(e => e.type !== 'skip').slice();
  out.omer = a.omer;
  return out;
}
function isYomTov(rd, israel) { return eventsFor(rd, israel).some(e => e.type === 'yt'); }
function isHoly(rd, israel) { return dow(rd) === 6 || isYomTov(rd, israel); }
if (typeof module !== 'undefined' && module.exports) module.exports = { sunEvent, solarNoon, hebFromRd, rdFromHeb, rdFromG, gFromRd, dow, eventsFor, gematria, monthName, isHoly };
