// Reference times from KosherJava (kosher-zmanim) and Hebcal (@hebcal/core) for many places and dates
import * as K from 'kosher-zmanim'; import * as H from '@hebcal/core'; import fs from 'fs';
const PLACES = [
  ['Jerusalem', 31.778, 35.235, 754, 'Asia/Jerusalem', 1], ['Bnei Brak', 32.084, 34.834, 30, 'Asia/Jerusalem', 1], ['Tzfat', 32.966, 35.496, 900, 'Asia/Jerusalem', 1],
  ['New York', 40.713, -74.006, 10, 'America/New_York', 0], ['Los Angeles', 34.052, -118.244, 90, 'America/Los_Angeles', 0], ['Miami', 25.762, -80.192, 2, 'America/New_York', 0],
  ['Montreal', 45.502, -73.567, 30, 'America/Toronto', 0], ['Mexico City', 19.433, -99.133, 2240, 'America/Mexico_City', 0], ['Buenos Aires', -34.604, -58.382, 25, 'America/Argentina/Buenos_Aires', 0],
  ['London', 51.507, -0.128, 15, 'Europe/London', 0], ['Gateshead', 54.952, -1.603, 60, 'Europe/London', 0], ['Moscow', 55.756, 37.617, 150, 'Europe/Moscow', 0],
  ['Johannesburg', -26.204, 28.047, 1750, 'Africa/Johannesburg', 0], ['Melbourne', -37.814, 144.963, 30, 'Australia/Melbourne', 0], ['Sydney', -33.869, 151.209, 20, 'Australia/Sydney', 0]];
const DATES = ['2026-12-21', '2027-01-21', '2027-02-21', '2027-03-21', '2027-03-28', '2027-04-21', '2027-05-21', '2027-06-21', '2027-07-21', '2027-08-21', '2027-09-21', '2027-10-21', '2027-10-31', '2027-11-21'];
const KJ = { a16_1: 'getAlos16Point1Degrees', a72: 'getAlos72Minutes', a72z: 'getAlos72Zmanis', a90: 'getAlos90Minutes', a90z: 'getAlos90Zmanis', a19_8: 'getAlos19Point8Degrees', a120: 'getAlos120Minutes',
  a16_9: 'getAlosBaalHatanya', m11_5: 'getMisheyakir11Point5Degrees', m11: 'getMisheyakir11Degrees', m10_2: 'getMisheyakir10Point2Degrees',
  n_sea: 'getSeaLevelSunrise', n_elev: 'getSunrise', n_amiti: 'getSunriseBaalHatanya',
  s_mga90: 'getSofZmanShmaMGA90Minutes', s_mga16: 'getSofZmanShmaMGA16Point1Degrees', s_mga72: 'getSofZmanShmaMGA72Minutes', s_mga72z: 'getSofZmanShmaMGA72MinutesZmanis', s_gra: 'getSofZmanShmaGRA', s_tanya: 'getSofZmanShmaBaalHatanya',
  q_mga72: 'getSofZmanTfilaMGA72Minutes', q_mga16: 'getSofZmanTfilaMGA16Point1Degrees', q_mga72z: 'getSofZmanTfilaMGA72MinutesZmanis', q_gra: 'getSofZmanTfilaGRA', q_tanya: 'getSofZmanTfilaBaalHatanya',
  ch: 'getChatzos', ch_half: 'getChatzosHayomAsHalfDay', mg_gra: 'getMinchaGedolaGRA', mg_30: 'getMinchaGedola30Minutes', mg_mga72: 'getMinchaGedola72Minutes', mg_tanya: 'getMinchaGedolaBaalHatanya',
  mk_gra: 'getMinchaKetanaGRA', mk_mga72: 'getMinchaKetana72Minutes', mk_tanya: 'getMinchaKetanaBaalHatanya',
  p_gra: 'getPlagHaminchaGRA', p_mga72: 'getPlagHamincha72Minutes', p_mga16: 'getPlagHamincha16Point1Degrees', p_tanya: 'getPlagHaminchaBaalHatanya',
  k_sea: 'getSeaLevelSunset', k_elev: 'getSunset', c18: 'getCandleLighting',
  t6: 'getTzaisBaalHatanya', t6_45: 'getTzaisGeonim6Point45Degrees', t7_083: 'getTzaisGeonim7Point083Degrees', t8_5: 'getTzaisGeonim8Point5Degrees', t50: 'getTzais50Minutes', t72: 'getTzais72Minutes', t72z: 'getTzais72Zmanis', t16_1: 'getTzais16Point1Degrees',
  cl: 'getSolarMidnight',
  ce_gra: 'getSofZmanAchilasChametzGRA', cb_gra: 'getSofZmanBiurChametzGRA', ce_m72: 'getSofZmanAchilasChametzMGA72Minutes', cb_m72: 'getSofZmanBiurChametzMGA72Minutes', ce_m16: 'getSofZmanAchilasChametzMGA16Point1Degrees', cb_m16: 'getSofZmanBiurChametzMGA16Point1Degrees' };
const HC = { a16_1: z => z.alotHaShachar(), a72: z => z.alotHaShachar72(), m11_5: z => z.misheyakir(), m10_2: z => z.misheyakirMachmir(), n_sea: z => z.seaLevelSunrise(), n_amiti: z => z.getSunriseBaalHatanya(),
  a16_9: z => z.alosBaalHatanya(), s_gra: z => z.sofZmanShma(), s_mga72: z => z.sofZmanShmaMGA(), s_mga16: z => z.sofZmanShmaMGA16Point1(), s_tanya: z => z.sofZmanShmaBaalHatanya(),
  q_gra: z => z.sofZmanTfilla(), q_mga72: z => z.sofZmanTfillaMGA(), q_mga16: z => z.sofZmanTfillaMGA16Point1(), q_tanya: z => z.sofZmanTfilaBaalHatanya(),
  ch: z => z.chatzot(), mg_gra: z => z.minchaGedola(), mg_mga72: z => z.minchaGedolaMGA(), mg_tanya: z => z.minchaGedolaBaalHatanya(), mk_gra: z => z.minchaKetana(), mk_mga72: z => z.minchaKetanaMGA(), mk_tanya: z => z.minchaKetanaBaalHatanya(),
  p_gra: z => z.plagHaMincha(), p_tanya: z => z.plagHaminchaBaalHatanya(), k_sea: z => z.seaLevelSunset(), t6: z => z.tzaisBaalHatanya(), t7_083: z => z.tzeit(7.083), t8_5: z => z.tzeit(8.5), t72: z => z.tzeit72 ? z.tzeit72() : null };
const out = [];
for (const [name, lat, lng, elev, tz, il] of PLACES) for (const date of DATES) {
  const [y, m, d] = date.split('-').map(Number);
  const c = new K.ComprehensiveZmanimCalendar(new K.GeoLocation(name, lat, lng, elev, tz));
  c.setLocalDate(K.DateTime.fromObject({ year: y, month: m, day: d }, { zone: tz }));
  const kj = {}; for (const [id, f] of Object.entries(KJ)) { try { const v = c[f](); kj[id] = v ? v.toMillis() : null; } catch (e) { kj[id] = null; } }
  kj.mg_later = kj.mg_gra != null && kj.mg_30 != null ? Math.max(kj.mg_gra, kj.mg_30) : null;
  const loc = new H.Location(lat, lng, !!il, tz, name, '', undefined, elev);
  const z = new H.Zmanim(loc, new Date(Date.UTC(y, m - 1, d, 12)), false), zE = new H.Zmanim(loc, new Date(Date.UTC(y, m - 1, d, 12)), true);
  const hc = {}; for (const [id, f] of Object.entries(HC)) { try { const v = f(z); hc[id] = v && !isNaN(+v) ? +v : null; } catch (e) { hc[id] = 'ERR ' + e.message; } }
  hc.n_elev = +zE.sunrise(); hc.k_elev = +zE.sunset();
  out.push({ name, lat, lng, elev, tz, date, kj, hc });
}
fs.writeFileSync(new URL('./ref.json', import.meta.url), JSON.stringify(out));
console.log(out.length, 'cases');
