// chabad.org's published times (from its RSS feed, fetched 21 Dec 2026) next to each candidate opinion worked out by KosherJava
import * as K from 'kosher-zmanim';
const CH = [
 ['Jerusalem', 31.778, 35.235, 754, 'Asia/Jerusalem', '2026-12-21', { alot: '5:13', mish: '5:47', netz: '6:35', shema: '9:04', tefila: '9:55', chatzot: '11:37', mg: '12:03', mk: '14:36', plag: '15:40', shkia: '16:39', tzeit: '17:07', midnight: '23:37', hour: '51:01' }],
 ['Jerusalem', 31.778, 35.235, 754, 'Asia/Jerusalem', '2027-06-21', { alot: '4:01', mish: '4:42', netz: '5:34', shema: '9:05', tefila: '10:17', chatzot: '12:40', mg: '13:17', mk: '16:53', plag: '18:23', shkia: '19:48', tzeit: '20:16', midnight: '24:41', hour: '71:48' }],
 ['Jerusalem', 31.778, 35.235, 754, 'Asia/Jerusalem', '2026-12-26', { alot: '5:15', mish: '5:49', netz: '6:37', shema: '9:06', tefila: '9:57', chatzot: '11:39', mg: '12:06', mk: '14:39', plag: '15:43', shkia: '16:42', end: '17:22', midnight: '23:39', hour: '51:03' }],
 ['London', 51.507, -0.128, 15, 'Europe/London', '2026-12-21', { alot: '6:06', mish: '6:53', netz: '8:04', shema: '9:57', tefila: '10:38', chatzot: '11:58', mg: '12:19', mk: '14:19', plag: '15:10', shkia: '15:53', tzeit: '16:34', midnight: '23:58', hour: '40:09' }],
 ['London', 51.507, -0.128, 15, 'Europe/London', '2027-06-25', { alot: '1:02', mish: '3:09', netz: '4:44', shema: '8:50', tefila: '10:14', chatzot: '13:02', mg: '13:45', mk: '17:58', plag: '19:43', cand: '21:04', shkia: '21:22', tzeit: '22:10', midnight: '25:03', hour: '84:12' }],
 ['New York', 40.713, -74.006, 10, 'America/New_York', '2026-12-21', { alot: '5:43', mish: '6:22', netz: '7:16', shema: '9:32', tefila: '10:19', chatzot: '11:53', mg: '12:18', mk: '14:39', plag: '15:38', shkia: '16:31', tzeit: '17:03', midnight: '23:54', hour: '47:01' }],
 ['New York', 40.713, -74.006, 10, 'America/New_York', '2027-03-27', { alot: '5:21', mish: '5:58', netz: '6:48', shema: '9:52', tefila: '10:55', chatzot: '13:01', mg: '13:33', mk: '16:42', plag: '18:01', shkia: '19:15', end: '19:56', midnight: '25:00', hour: '62:56' }],
 ['Los Angeles', 34.052, -118.244, 90, 'America/Los_Angeles', '2026-10-09', { alot: '5:36', mish: '6:09', netz: '6:54', shema: '9:45', tefila: '10:43', chatzot: '12:40', mg: '13:10', mk: '16:05', plag: '17:18', cand: '18:09', shkia: '18:27', tzeit: '18:52', midnight: '24:40', hour: '58:19' }]];
const CAND = {
  alot: { '16.9° (בעל התניא)': 'getAlosBaalHatanya', '16.1°': 'getAlos16Point1Degrees', '72 min': 'getAlos72Minutes', '19.8°': 'getAlos19Point8Degrees' },
  mish: { '10.2°': 'getMisheyakir10Point2Degrees', '11°': 'getMisheyakir11Degrees', '11.5°': 'getMisheyakir11Point5Degrees' },
  netz: { 'sea level': 'getSeaLevelSunrise', 'elevation': 'getSunrise', '1.583°': 'getSunriseBaalHatanya' },
  shema: { 'בעל התניא': 'getSofZmanShmaBaalHatanya', 'גר״א': 'getSofZmanShmaGRA', 'מג״א 72': 'getSofZmanShmaMGA72Minutes' },
  tefila: { 'בעל התניא': 'getSofZmanTfilaBaalHatanya', 'גר״א': 'getSofZmanTfilaGRA' },
  chatzot: { 'transit': 'getChatzos', 'half day': 'getChatzosHayomAsHalfDay' },
  mg: { 'בעל התניא': 'getMinchaGedolaBaalHatanya', 'later of בעל התניא / 30 min': c => { const a = c.getMinchaGedolaBaalHatanya(), b = c.getMinchaGedola30Minutes(); return a > b ? a : b; }, '30 min': 'getMinchaGedola30Minutes', 'גר״א': 'getMinchaGedolaGRA' },
  mk: { 'בעל התניא': 'getMinchaKetanaBaalHatanya', 'גר״א': 'getMinchaKetanaGRA' },
  plag: { 'בעל התניא': 'getPlagHaminchaBaalHatanya', 'גר״א': 'getPlagHaminchaGRA' },
  shkia: { 'sea level': 'getSeaLevelSunset', 'elevation': 'getSunset' },
  cand: { '18 min': 'getCandleLighting' },
  tzeit: { '6°': 'getTzaisBaalHatanya', '7.083°': 'getTzaisGeonim7Point083Degrees', '8.5°': 'getTzaisGeonim8Point5Degrees' },
  end: { '8.5°': 'getTzaisGeonim8Point5Degrees', '7.083°': 'getTzaisGeonim7Point083Degrees', '6°': 'getTzaisBaalHatanya' },
  midnight: { 'solar midnight': 'getSolarMidnight' } };
const hm = (dt, tz) => { if (!dt) return '—'; const t = dt.setZone(tz); return t.toFormat('H:mm:ss'); };
for (const [name, lat, lng, elev, tz, date, pub] of CH) {
  const [y, m, d] = date.split('-').map(Number);
  const c = new K.ComprehensiveZmanimCalendar(new K.GeoLocation(name, lat, lng, elev, tz));
  c.setLocalDate(K.DateTime.fromObject({ year: y, month: m, day: d }, { zone: tz }));
  console.log(`\n== ${name} ${date}`);
  for (const [k, want] of Object.entries(pub)) {
    if (k === 'hour') { console.log(`  hour      chabad ${want} | Tanya hour ${(c.getShaahZmanisBaalHatanya() / 60000).toFixed(2)} min | GRA hour ${(c.getShaahZmanisGRA() / 60000).toFixed(2)} min`); continue; }
    const cands = Object.entries(CAND[k]).map(([lab, f]) => { let v; try { v = typeof f === 'function' ? f(c) : c[f](); } catch (e) { v = null; } return lab + ' ' + hm(v, tz); });
    console.log(`  ${k.padEnd(9)} chabad ${want.padStart(5)} | ${cands.join(' | ')}`);
  }
}
