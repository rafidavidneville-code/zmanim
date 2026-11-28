/* ===== Locations ===== */
const CITIES = [
  ['Jerusalem', 'Israel', 31.778, 35.235, 754, 'Asia/Jerusalem', 1, 40],
  ['Bnei Brak', 'Israel', 32.084, 34.834, 30, 'Asia/Jerusalem', 1, 18],
  ['Tel Aviv', 'Israel', 32.080, 34.781, 20, 'Asia/Jerusalem', 1, 18],
  ['Haifa', 'Israel', 32.794, 34.990, 250, 'Asia/Jerusalem', 1, 30],
  ['Beit Shemesh', 'Israel', 31.747, 34.988, 300, 'Asia/Jerusalem', 1, 18],
  ['Modi’in', 'Israel', 31.898, 35.010, 280, 'Asia/Jerusalem', 1, 18],
  ['Efrat / Gush Etzion', 'Israel', 31.653, 35.150, 900, 'Asia/Jerusalem', 1, 18],
  ['Tzfat', 'Israel', 32.966, 35.496, 900, 'Asia/Jerusalem', 1, 18],
  ['Be’er Sheva', 'Israel', 31.252, 34.791, 260, 'Asia/Jerusalem', 1, 18],
  ['New York', 'USA', 40.713, -74.006, 10, 'America/New_York', 0, 18],
  ['Brooklyn', 'USA', 40.650, -73.950, 10, 'America/New_York', 0, 18],
  ['Lakewood', 'USA', 40.096, -74.218, 20, 'America/New_York', 0, 18],
  ['Monsey', 'USA', 41.111, -74.068, 150, 'America/New_York', 0, 18],
  ['Baltimore', 'USA', 39.290, -76.612, 30, 'America/New_York', 0, 18],
  ['Miami', 'USA', 25.762, -80.192, 2, 'America/New_York', 0, 18],
  ['Chicago', 'USA', 41.878, -87.630, 180, 'America/Chicago', 0, 18],
  ['Los Angeles', 'USA', 34.052, -118.244, 90, 'America/Los_Angeles', 0, 18],
  ['Toronto', 'Canada', 43.653, -79.383, 76, 'America/Toronto', 0, 18],
  ['Montreal', 'Canada', 45.502, -73.567, 30, 'America/Toronto', 0, 18],
  ['Mexico City', 'Mexico', 19.433, -99.133, 2240, 'America/Mexico_City', 0, 18],
  ['Buenos Aires', 'Argentina', -34.604, -58.382, 25, 'America/Argentina/Buenos_Aires', 0, 18],
  ['São Paulo', 'Brazil', -23.551, -46.633, 760, 'America/Sao_Paulo', 0, 18],
  ['London', 'UK', 51.507, -0.128, 15, 'Europe/London', 0, 18],
  ['Manchester', 'UK', 53.480, -2.242, 40, 'Europe/London', 0, 18],
  ['Gateshead', 'UK', 54.952, -1.603, 60, 'Europe/London', 0, 18],
  ['Paris', 'France', 48.857, 2.352, 35, 'Europe/Paris', 0, 18],
  ['Antwerp', 'Belgium', 51.219, 4.402, 10, 'Europe/Brussels', 0, 18],
  ['Amsterdam', 'Netherlands', 52.370, 4.895, 0, 'Europe/Amsterdam', 0, 18],
  ['Zurich', 'Switzerland', 47.377, 8.541, 410, 'Europe/Zurich', 0, 18],
  ['Moscow', 'Russia', 55.756, 37.617, 150, 'Europe/Moscow', 0, 18],
  ['Johannesburg', 'South Africa', -26.204, 28.047, 1750, 'Africa/Johannesburg', 0, 18],
  ['Melbourne', 'Australia', -37.814, 144.963, 30, 'Australia/Melbourne', 0, 18],
  ['Sydney', 'Australia', -33.869, 151.209, 20, 'Australia/Sydney', 0, 18]
].map(([name, country, lat, lng, elev, tz, il, candles]) => ({ name, country, lat, lng, elev, tz, il: !!il, candles }));

/* ===== Sources (Sefaria) ===== */
const SF = 'https://www.sefaria.org/';
const SA = (s, k) => ({ t: 'Shulchan Aruch, Orach Chaim ' + s + (k ? ':' + k : ''), u: SF + 'Shulchan_Arukh,_Orach_Chayim.' + s + (k ? '.' + k : '') });
const MB = (s, k) => ({ t: 'Mishnah Berurah ' + s + (k ? ':' + k : ''), u: SF + 'Mishnah_Berurah.' + s + (k ? '.' + k : '') });
const GM = (t, daf) => ({ t: 'Talmud Bavli, ' + t + ' ' + daf, u: SF + t.replace(/ /g, '_') + '.' + daf });
const MS = (t, p, m) => ({ t: 'Mishnah ' + t + ' ' + p + ':' + m, u: SF + 'Mishnah_' + t + '.' + p + '.' + m });

/* ===== Zmanim and their opinions =====
   r: rounding — 'f' floor (deadlines: be early), 'c' ceil (start times: be late), 'n' nearest */
const CATS = [
  { id: 'alos', en: 'Dawn', he: 'עלות השחר', tr: 'Alot HaShachar', ops: [
    ['a16_1', '16.1°', 'Sun 16.1° below the horizon', c => c.dawn(16.1), 'n', 'The angle the sun is at 72 minutes before sunrise in Jerusalem around the equinox. Scales the 72-minute shiur to your latitude and season.'],
    ['a72', '72 minutes', '72 fixed minutes before sunrise', c => c.sr - 72 * MIN, 'n', '4 mil × 18 minutes per mil.'],
    ['a72z', '72 zmaniyot', '72 proportional minutes (1/10 of the day)', c => c.sr - 1.2 * c.hGra, 'n', 'Proportional minutes: longer in summer, shorter in winter. Used by Rav Ovadia Yosef and many Sefardim.'],
    ['a90', '90 minutes', '90 fixed minutes before sunrise', c => c.sr - 90 * MIN, 'n', '4 mil × 22.5 minutes per mil.'],
    ['a90z', '90 zmaniyot', '90 proportional minutes', c => c.sr - 1.5 * c.hGra, 'n', ''],
    ['a19_8', '19.8°', 'Sun 19.8° below the horizon (≈90 min)', c => c.dawn(19.8), 'n', 'Degree equivalent of 90 minutes in Jerusalem at the equinox.'],
    ['a120', '120 minutes', '120 fixed minutes before sunrise', c => c.sr - 120 * MIN, 'n', 'A very stringent shiur, sometimes used to end the night for eating before a fast.']
  ],
    about: 'Dawn is the first light on the eastern horizon. The Gemara says a person walks four mil between dawn and sunrise. Halachically it is the start of the day. A daytime mitzvah done after dawn counts, at least after the fact (bedi’eved), and a minor fast begins then.',
    common: 'Most calendars print 72 minutes or its degree equivalent, 16.1°. Degrees track how dark the sky actually is, so they are generally preferred far from Jerusalem’s latitude and in summer. For fasts, some are stringent and stop eating at the earlier 90-minute / 19.8° time. For daytime mitzvot done early, the later time is the stringent one.',
    sources: [GM('Pesachim', '93b'), GM('Pesachim', '94a'), SA(89, 1), SA(459, 2), SA(564)] },

  { id: 'misheyakir', en: 'Earliest tallit & tefillin', he: 'משיכיר', tr: 'Misheyakir', ops: [
    ['m11_5', '11.5°', 'Sun 11.5° below the horizon', c => c.dawn(11.5), 'n', 'The earliest of the common times. Printed in many Israeli calendars.'],
    ['m11', '11°', 'Sun 11° below the horizon', c => c.dawn(11), 'n', ''],
    ['m10_2', '10.2°', 'Sun 10.2° below the horizon', c => c.dawn(10.2), 'n', 'A later, more cautious time, common in North American calendars.']
  ],
    about: 'Misheyakir is when there is enough light to recognise an acquaintance from four amot away. From then on one may put on tallit and tefillin with a berachah and recite Shema. In a pressing case one may also daven at this time, for example before travelling.',
    common: 'Calendars differ between about 10.2° and 11.5°. The larger the angle, the earlier the time. If your community has no set custom, the later time (10.2°) is the safer choice when you are not pressed for time.',
    sources: [GM('Berakhot', '9b'), SA(18, 3), SA(30, 1), SA(58, 1), MB(58)] },

  { id: 'netz', en: 'Sunrise', he: 'הנץ החמה', tr: 'Netz HaChamah', ops: [
    ['n_sea', 'Sea level', 'Sunrise at sea level', c => c.sr, 'c', 'Standard astronomical sunrise, including atmospheric refraction.'],
    ['n_elev', 'Elevation adjusted', 'Sunrise seen from your elevation', c => c.srE, 'c', 'Earlier when you are high up, because you see further over the horizon.'],
    ['n_amiti', 'Netz amiti (1.583°)', 'Ba’al HaTanya’s “true” sunrise', c => c.dawn(1.583), 'c', 'Used by Chabad as the start of the day when counting seasonal hours.']
  ],
    about: 'Sunrise is the ideal time to begin the Amidah of Shacharit. Davening k’vatikin means finishing the berachot of Shema just before sunrise, so that the Amidah starts at sunrise. From sunrise on, every daytime mitzvah is performed in its ideal time.',
    common: 'Most calendars use sea-level sunrise. Some Israeli luchot for vatikin minyanim calculate the visible sunrise, taking local mountains into account. That is a topographic calculation this site does not do.',
    sources: [GM('Berakhot', '9b'), SA(58, 1), SA(89, 1)] },

  { id: 'shema', en: 'Latest Shema', he: 'סוף זמן קריאת שמע', tr: 'Sof Zman Kriat Shema', ops: [
    ['s_mga90', 'Magen Avraham · 90 min', '3 hours of a dawn-to-nightfall day (90 min)', c => c.Z('M90', 3), 'f', ''],
    ['s_mga16', 'Magen Avraham · 16.1°', '3 hours of a 16.1°–16.1° day', c => c.Z('M16', 3), 'f', ''],
    ['s_mga72', 'Magen Avraham · 72 min', '3 hours of a dawn-to-nightfall day (72 min)', c => c.Z('M72', 3), 'f', 'The most widely printed Magen Avraham time.'],
    ['s_mga72z', 'Magen Avraham · 72 zmaniyot', '3 hours, day = sunrise−72 zmaniyot to sunset+72 zmaniyot', c => c.Z('M72Z', 3), 'f', 'Sefardi practice following Rav Ovadia Yosef.'],
    ['s_gra', 'GRA', '3 hours of a sunrise-to-sunset day', c => c.Z('GRA', 3), 'f', 'Vilna Gaon and Levush. The main halachic baseline.'],
    ['s_tanya', 'Ba’al HaTanya', '3 hours of a netz amiti–shkiah amiti day', c => c.Z('TANYA', 3), 'f', 'Chabad practice.']
  ],
    about: 'The morning Shema must be recited within the first three seasonal hours of the day. A seasonal hour (sha’ah zmanit) is one-twelfth of the day, however long the day is. The disagreement is over where the day begins and ends. The Magen Avraham counts from dawn to nightfall. The GRA (Vilna Gaon) counts from sunrise to sunset, which makes his deadline later.',
    common: 'Most calendars print both. Many people try to finish Shema by the Magen Avraham time, especially as a stringency for a Torah obligation, and rely on the GRA when necessary. Chabad uses the Ba’al HaTanya’s calculation. Many Sefardim use the Magen Avraham time in proportional minutes.',
    sources: [MS('Berakhot', 1, 2), SA(58, 1), MB(58, 4), SA(459, 2)] },

  { id: 'tefillah', en: 'Latest Shacharit', he: 'סוף זמן תפילה', tr: 'Sof Zman Tefillah', ops: [
    ['q_mga72', 'Magen Avraham · 72 min', '4 hours of a dawn-to-nightfall day (72 min)', c => c.Z('M72', 4), 'f', ''],
    ['q_mga16', 'Magen Avraham · 16.1°', '4 hours of a 16.1°–16.1° day', c => c.Z('M16', 4), 'f', ''],
    ['q_mga72z', 'Magen Avraham · 72 zmaniyot', '4 hours (proportional 72)', c => c.Z('M72Z', 4), 'f', ''],
    ['q_gra', 'GRA', '4 hours of a sunrise-to-sunset day', c => c.Z('GRA', 4), 'f', ''],
    ['q_tanya', 'Ba’al HaTanya', '4 hours of a netz amiti–shkiah amiti day', c => c.Z('TANYA', 4), 'f', '']
  ],
    about: 'The Shacharit Amidah should be prayed by the end of the fourth seasonal hour, following R. Yehudah in the Mishnah. If someone missed it, they may still pray until midday and receive reward for prayer, though not for praying on time. The same four-hour mark is the last time to eat chametz on Erev Pesach.',
    common: 'Most people work to the GRA time. Some are stringent for the Magen Avraham time. Because davening is a rabbinic obligation, the lenient GRA view is more widely relied on here than for Shema.',
    sources: [MS('Berakhot', 4, 1), SA(89, 1), MB(89), SA(443, 1)] },

  { id: 'chatzos', en: 'Midday', he: 'חצות היום', tr: 'Chatzot', ops: [
    ['ch', 'Solar noon', 'Halfway between sunrise and sunset', c => c.noon, 'n', 'The same for the GRA and Magen Avraham, because both days are centred on noon.']
  ],
    about: 'Midday is the end of the time for Shacharit, even after the fact. Mincha may be prayed from half an hour after midday. On Erev Pesach, chametz becomes forbidden by Torah law from midday.',
    common: 'Every opinion agrees on this time, apart from tiny differences in how noon is calculated.',
    sources: [SA(89, 1), SA(233, 1), SA(443, 1)] },

  { id: 'minchaG', en: 'Earliest Mincha', he: 'מנחה גדולה', tr: 'Mincha Gedolah', ops: [
    ['mg_later', 'Later of ½ hour or 30 min', 'Whichever is later: half a seasonal hour or 30 clock minutes after midday', c => Math.max(c.Z('GRA', 6.5), c.noon + 30 * MIN), 'c', 'Common stringency: in winter a seasonal half-hour is shorter than 30 minutes.'],
    ['mg_gra', 'GRA', '6.5 seasonal hours (sunrise–sunset)', c => c.Z('GRA', 6.5), 'c', ''],
    ['mg_30', '30 min after midday', '30 fixed minutes after midday', c => c.noon + 30 * MIN, 'c', ''],
    ['mg_mga72', 'Magen Avraham · 72 min', '6.5 seasonal hours (dawn–nightfall)', c => c.Z('M72', 6.5), 'c', '']
  ],
    about: 'Mincha corresponds to the afternoon tamid offering. That offering could be brought from half an hour after midday, once the sun had clearly begun to decline. Mincha Gedolah is the earliest time Mincha may be prayed.',
    common: 'Many calendars print the later of half a seasonal hour or 30 fixed minutes, so that the time is never too early.',
    sources: [GM('Berakhot', '26b'), MS('Berakhot', 4, 1), SA(233, 1)] },

  { id: 'minchaK', en: 'Mincha Ketanah', he: 'מנחה קטנה', tr: 'Mincha Ketanah', ops: [
    ['mk_gra', 'GRA', '9.5 seasonal hours (sunrise–sunset)', c => c.Z('GRA', 9.5), 'c', ''],
    ['mk_mga72', 'Magen Avraham · 72 min', '9.5 seasonal hours (dawn–nightfall)', c => c.Z('M72', 9.5), 'c', '']
  ],
    about: 'Mincha Ketanah, “small Mincha”, begins 2.5 seasonal hours before the end of the day. According to many Rishonim this is the preferred time to daven Mincha.',
    common: 'The GRA calculation is standard. Many shuls daven Mincha after Mincha Ketanah when they can.',
    sources: [GM('Berakhot', '26b'), SA(233, 1)] },

  { id: 'plag', en: 'Plag HaMincha', he: 'פלג המנחה', tr: 'Plag HaMincha', ops: [
    ['p_gra', 'GRA', '10.75 seasonal hours (sunrise–sunset)', c => c.Z('GRA', 10.75), 'c', ''],
    ['p_mga72', 'Magen Avraham · 72 min', '10.75 seasonal hours (dawn–nightfall)', c => c.Z('M72', 10.75), 'c', ''],
    ['p_mga16', 'Magen Avraham · 16.1°', '10.75 seasonal hours (16.1° day)', c => c.Z('M16', 10.75), 'c', '']
  ],
    about: 'Plag HaMincha is 1¼ seasonal hours before the end of the day. R. Yehudah holds that Mincha ends here and Ma’ariv may begin. The Chachamim hold that Mincha continues until evening. Since the Gemara left the question open, one may follow either view, as long as one is consistent. The earliest time to accept Shabbat and light candles is also Plag HaMincha.',
    common: 'The GRA time is the usual one printed, especially for early Shabbat in summer. Some print the Magen Avraham time as well.',
    sources: [MS('Berakhot', 4, 1), GM('Berakhot', '27a'), SA(233, 1), SA(263, 4)] },

  { id: 'shkiah', en: 'Sunset', he: 'שקיעה', tr: 'Shkiah', ops: [
    ['k_sea', 'Sea level', 'Sunset at sea level', c => c.ss, 'f', ''],
    ['k_elev', 'Elevation adjusted', 'Sunset seen from your elevation', c => c.ssE, 'f', 'Later when you are high up.']
  ],
    about: 'Sunset begins bein hashmashot, twilight of uncertain status. Shabbat and Yom Tov restrictions apply from sunset. Mincha should ideally be finished before sunset. The Gemara describes a process of two “sunsets”. The Geonim and GRA treat our visible sunset as the beginning of the night’s arrival. Rabbeinu Tam places it much later.',
    common: 'Almost all communities treat visible sunset as the start of Shabbat restrictions, regardless of which view they follow for when Shabbat ends.',
    sources: [GM('Shabbat', '34b'), GM('Shabbat', '35a'), SA(261, 1), SA(261, 2), MB(261)] },

  { id: 'candles', en: 'Candle lighting', he: 'הדלקת נרות', tr: 'Hadlakat Nerot', single: true, special: true, ops: [
    ['c18', '18 minutes', '18 minutes before sunset', c => c.ss - 18 * MIN, 'f', 'The custom in most communities around the world.'],
    ['c20', '20 minutes', '20 minutes before sunset', c => c.ss - 20 * MIN, 'f', ''],
    ['c22', '22 minutes', '22 minutes before sunset', c => c.ss - 22 * MIN, 'f', ''],
    ['c30', '30 minutes', '30 minutes before sunset', c => c.ss - 30 * MIN, 'f', 'Haifa and some other cities.'],
    ['c40', '40 minutes', '40 minutes before sunset', c => c.ss - 40 * MIN, 'f', 'The longstanding custom of Jerusalem.']
  ],
    about: 'Shabbat candles are lit before sunset. Adding time to Shabbat (tosefet Shabbat) is a mitzvah, and lighting early keeps people well away from desecrating Shabbat at the last minute. On the second night of Yom Tov, or on Yom Tov leading into a weekday night, candles are lit only after nightfall, from an existing flame.',
    common: 'Most communities light 18 minutes before sunset. Jerusalem lights 40 minutes before, and Haifa 30. Follow your own city’s custom. This site uses sea-level sunset.',
    sources: [GM('Yoma', '81b'), SA(261, 2), SA(263), MB(261)] },

  { id: 'tzeis', en: 'Nightfall', he: 'צאת הכוכבים', tr: 'Tzeit HaKochavim', ops: [
    ['t13_5', 'Geonim · 13.5 min', '¾ mil (13.5 minutes) after sunset', c => c.ss + 13.5 * MIN, 'c', 'Earliest view. Generally only relied on for rabbinic matters.'],
    ['t13_5z', 'Geonim · 13.5 zmaniyot', '13.5 proportional minutes after sunset', c => c.ss + 0.225 * c.hGra, 'c', 'Rav Ovadia Yosef’s nightfall for most purposes.'],
    ['t6', '6°', 'Sun 6° below the horizon', c => c.dusk(6), 'c', 'Ba’al HaTanya / Chabad nightfall.'],
    ['t7_083', '7.083°', 'Sun 7.083° (7°5′) below the horizon', c => c.dusk(7.083), 'c', 'Three medium stars. Common in American calendars.'],
    ['t8_5', '8.5°', 'Sun 8.5° below the horizon', c => c.dusk(8.5), 'c', 'Three small stars (Ohr Meir). Widely used in Israel and Europe.'],
    ['t42', '42 minutes', '42 fixed minutes after sunset', c => c.ss + 42 * MIN, 'c', ''],
    ['t50', '50 minutes', '50 fixed minutes after sunset', c => c.ss + 50 * MIN, 'c', 'Rav Moshe Feinstein’s ruling for New York.'],
    ['t72', 'Rabbeinu Tam · 72 min', '72 fixed minutes after sunset', c => c.ss + 72 * MIN, 'c', '4 mil after sunset.'],
    ['t72z', 'Rabbeinu Tam · 72 zmaniyot', '72 proportional minutes after sunset', c => c.ss + 1.2 * c.hGra, 'c', ''],
    ['t16_1', 'Rabbeinu Tam · 16.1°', 'Sun 16.1° below the horizon', c => c.dusk(16.1), 'c', 'Degree equivalent of 72 minutes.']
  ],
    about: 'Night begins when three medium stars are visible. Shabbat ends, the evening Shema is said, and the new date begins at nightfall. Because stars are hard to tell apart, the Shulchan Aruch requires waiting for three small stars close together before ending Shabbat. The Geonim place nightfall a short time after sunset. Rabbeinu Tam holds that it is 72 minutes after sunset (4 mil).',
    common: 'For everyday matters most use a degree-based time around 7°–8.5°. Many Chassidim and Sefardim wait until Rabbeinu Tam’s time to end Shabbat. Others treat that as a stringency for Torah-level matters.',
    sources: [GM('Shabbat', '35b'), GM('Pesachim', '94a'), SA(235, 1), SA(261, 2), SA(293, 2)] },

  { id: 'havdalah', en: 'Shabbat / Yom Tov ends', he: 'מוצאי שבת', tr: 'Motza’ei Shabbat', single: true, special: true, ops: [
    ['h8_5', '8.5°', 'Sun 8.5° below the horizon', c => c.dusk(8.5), 'c', 'Common in Israel and Europe.'],
    ['h7_083', '7.083°', 'Sun 7.083° below the horizon', c => c.dusk(7.083), 'c', ''],
    ['h40', '40 minutes', '40 minutes after sunset', c => c.ss + 40 * MIN, 'c', ''],
    ['h42', '42 minutes', '42 minutes after sunset', c => c.ss + 42 * MIN, 'c', ''],
    ['h50', '50 minutes', '50 minutes after sunset', c => c.ss + 50 * MIN, 'c', 'Common in New York.'],
    ['h72', 'Rabbeinu Tam · 72 min', '72 minutes after sunset', c => c.ss + 72 * MIN, 'c', ''],
    ['h72z', 'Rabbeinu Tam · 72 zmaniyot', '72 proportional minutes', c => c.ss + 1.2 * c.hGra, 'c', '']
  ],
    about: 'Shabbat and Yom Tov end at nightfall. In practice, everyone adds a margin so as not to end Shabbat during uncertain twilight, and to add time to Shabbat as it leaves. The time chosen here appears on Saturday nights, at the end of Yom Tov, and at the end of Yom Kippur.',
    common: 'Times range from about 40 minutes after sunset (degree-based, Israel) to 50 minutes (New York) and 72 minutes (Rabbeinu Tam).',
    sources: [SA(293, 2), GM('Shabbat', '35b'), SA(261, 2)] },

  { id: 'chatzosL', en: 'Midnight', he: 'חצות הלילה', tr: 'Chatzot HaLailah', ops: [
    ['cl', 'Midpoint of the night', 'Halfway between sunset and next sunrise', c => (c.ss + c.srNext) / 2, 'f', '']
  ],
    about: 'Midnight is the rabbinic deadline for the evening Shema and Ma’ariv, and for eating the afikoman on Seder night. Some say Tikkun Chatzot after midnight.',
    common: 'Most calendars give the midpoint between sunset and sunrise. That is almost exactly 12 hours after midday.',
    sources: [SA(235, 3), SA(1, 2), SA(477, 1)] }
];
const CAT = Object.fromEntries(CATS.map(c => [c.id, c]));
const OP = {}; CATS.forEach(c => c.ops.forEach(o => OP[o[0]] = { id: o[0], short: o[1], desc: o[2], fn: o[3], r: o[4], note: o[5], cat: c }));

const PRESETS = {
  israel: { name: 'Common in Israel', sel: { alos: ['a16_1'], misheyakir: ['m11_5'], netz: ['n_sea'], shema: ['s_mga72', 's_gra'], tefillah: ['q_gra'], chatzos: ['ch'], minchaG: ['mg_later'], minchaK: [], plag: ['p_gra'], shkiah: ['k_sea'], tzeis: ['t8_5'], chatzosL: [], havdalah: ['h8_5'] } },
  diaspora: { name: 'Common in America / Europe', sel: { alos: ['a72'], misheyakir: ['m11'], netz: ['n_sea'], shema: ['s_mga72', 's_gra'], tefillah: ['q_gra'], chatzos: ['ch'], minchaG: ['mg_later'], minchaK: [], plag: ['p_gra'], shkiah: ['k_sea'], tzeis: ['t7_083'], chatzosL: [], havdalah: ['h50'] } },
  sefardi: { name: 'Sefardi (Yalkut Yosef style)', sel: { alos: ['a72z'], misheyakir: ['m11_5'], netz: ['n_sea'], shema: ['s_mga72z', 's_gra'], tefillah: ['q_gra'], chatzos: ['ch'], minchaG: ['mg_gra'], minchaK: ['mk_gra'], plag: ['p_gra'], shkiah: ['k_sea'], tzeis: ['t13_5z'], chatzosL: [], havdalah: ['h72z'] } },
  chabad: { name: 'Ba’al HaTanya (Chabad style)', sel: { alos: ['a16_1'], misheyakir: ['m10_2'], netz: ['n_sea'], shema: ['s_tanya'], tefillah: ['q_tanya'], chatzos: ['ch'], minchaG: ['mg_gra'], minchaK: [], plag: ['p_gra'], shkiah: ['k_sea'], tzeis: ['t6'], chatzosL: ['cl'], havdalah: ['h8_5'] } },
  all: { name: 'Everything', sel: Object.fromEntries(CATS.filter(c => !c.single).map(c => [c.id, c.ops.map(o => o[0])])) }
};
