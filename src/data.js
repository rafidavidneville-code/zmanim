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
   Text may contain [[dictionary-slug]] or [[dictionary-slug|label]] links.
   r: rounding — 'f' floor (deadlines: be early), 'c' ceil (start times: be late), 'n' nearest */
const CATS = [
  { id: 'alos', slug: 'alot-hashachar', tr: 'Alot HaShachar', he: 'עלות השחר', en: 'Dawn', ops: [
    ['a16_1', '16.1°', 'Sun 16.1° below the horizon', c => c.dawn(16.1), 'n', 'Where the sun is 72 minutes before sunrise in Jerusalem around the equinox. Scales the 72-minute shiur to your latitude and season.'],
    ['a72', '72 minutes', '72 fixed minutes before sunrise', c => c.sr - 72 * MIN, 'n', '4 [[mil]] × 18 minutes per mil.'],
    ['a72z', '72 zmaniyot', '72 proportional minutes (1/10 of the day)', c => c.sr - 1.2 * c.hGra, 'n', '[[zmaniyot|Proportional minutes]]: longer in summer, shorter in winter. Used by Rav Ovadia Yosef and many [[sefardim|Sefardim]].'],
    ['a90', '90 minutes', '90 fixed minutes before sunrise', c => c.sr - 90 * MIN, 'n', '4 [[mil]] × 22.5 minutes per mil.'],
    ['a90z', '90 zmaniyot', '90 proportional minutes', c => c.sr - 1.5 * c.hGra, 'n', ''],
    ['a19_8', '19.8°', 'Sun 19.8° below the horizon (≈90 min)', c => c.dawn(19.8), 'n', 'Degree equivalent of 90 minutes in Jerusalem at the equinox.'],
    ['a120', '120 minutes', '120 fixed minutes before sunrise', c => c.sr - 120 * MIN, 'n', 'A very stringent shiur, sometimes used to end the night for eating before a fast.']
  ],
    brief: 'The first light on the eastern horizon and the start of the halachic day. A daytime [[mitzvah]] done from now counts [[bedieved|bedi’eved]], and minor fasts begin.',
    about: 'Alot HaShachar is the first light on the eastern horizon. The [[gemara|Gemara]] says a person can walk four [[mil]] between dawn and sunrise. In [[halachah]] it is the start of the day: a daytime [[mitzvah]] done after dawn counts, at least [[bedieved|bedi’eved]], and a minor [[taanit|ta’anit]] begins then.',
    common: 'Most calendars print 72 minutes or its degree equivalent, 16.1°. Degrees follow how dark the sky actually is, so they are generally preferred far from Jerusalem’s latitude and in summer. For fasts, some stop eating at the earlier 90-minute or 19.8° time as a stringency. For daytime mitzvot done early, the later time is the stringent one.',
    sources: [GM('Pesachim', '93b'), GM('Pesachim', '94a'), SA(89, 1), SA(459, 2), SA(564)] },

  { id: 'misheyakir', slug: 'misheyakir', tr: 'Misheyakir', he: 'משיכיר', en: 'Earliest tallit & tefillin', ops: [
    ['m11_5', '11.5°', 'Sun 11.5° below the horizon', c => c.dawn(11.5), 'n', 'The earliest of the common times. Printed in many Israeli calendars.'],
    ['m11', '11°', 'Sun 11° below the horizon', c => c.dawn(11), 'n', ''],
    ['m10_2', '10.2°', 'Sun 10.2° below the horizon', c => c.dawn(10.2), 'n', 'A later, more cautious time, common in North American calendars.']
  ],
    brief: 'Once there is enough light to recognise an acquaintance at four [[amah|amot]], you may put on [[tallit]] and [[tefillin]] with a [[berachah]] and say the morning [[kriat-shema|Shema]].',
    about: 'Misheyakir means “when one recognises”: when there is enough light to recognise an acquaintance from four [[amah|amot]] away. From then on one may put on [[tallit]] and [[tefillin]] with a [[berachah]] and recite the morning [[kriat-shema|Shema]]. In a pressing case, such as before travelling, one may also daven [[shacharit|Shacharit]] from this time.',
    common: 'Calendars range from about 10.2° to 11.5° below the horizon. The larger the angle, the earlier the time. If your community has no set custom, the later time (10.2°) is the safer choice when you are not pressed for time.',
    sources: [GM('Berakhot', '9b'), SA(18, 3), SA(30, 1), SA(58, 1), MB(58)] },

  { id: 'netz', slug: 'netz-hachamah', tr: 'Netz HaChamah', he: 'הנץ החמה', en: 'Sunrise', ops: [
    ['n_sea', 'Sea level', 'Sunrise at sea level', c => c.sr, 'c', 'Standard astronomical sunrise, including atmospheric refraction.'],
    ['n_elev', 'Elevation adjusted', 'Sunrise seen from your elevation', c => c.srE, 'c', 'Earlier when you are high up, because you see further over the horizon.'],
    ['n_amiti', 'Netz amiti (1.583°)', '[[baal-hatanya|Ba’al HaTanya]]’s “true” sunrise', c => c.dawn(1.583), 'c', 'Used by Chabad as the start of the day when counting [[shaah-zmanit|sha’ot zmaniyot]].']
  ],
    brief: 'Sunrise: the ideal time to begin the [[amidah|Amidah]] of [[shacharit|Shacharit]]. Those who daven [[vatikin|k’vatikin]] time it for exactly this moment.',
    about: 'Netz HaChamah is sunrise. It is the ideal time to begin the [[amidah|Amidah]] of [[shacharit|Shacharit]]. Davening [[vatikin|k’vatikin]] means finishing the blessings of Shema just before sunrise, so that the Amidah starts with the sun. From sunrise on, every daytime [[mitzvah]] is done [[lechatchilah]].',
    common: 'Most calendars use sea-level sunrise. Some Israeli [[luach|luchot]] for vatikin minyanim calculate the visible sunrise, allowing for local mountains. That is a topographic calculation this site does not do.',
    sources: [GM('Berakhot', '9b'), SA(58, 1), SA(89, 1)] },

  { id: 'shema', slug: 'sof-zman-kriat-shema', tr: 'Sof Zman Kriat Shema', he: 'סוף זמן קריאת שמע', en: 'Latest time for Shema', ops: [
    ['s_mga90', 'Magen Avraham · 90 min', '3 hours of a dawn-to-nightfall day (90 min)', c => c.Z('M90', 3), 'f', ''],
    ['s_mga16', 'Magen Avraham · 16.1°', '3 hours of a 16.1°–16.1° day', c => c.Z('M16', 3), 'f', ''],
    ['s_mga72', 'Magen Avraham · 72 min', '3 hours of a dawn-to-nightfall day (72 min)', c => c.Z('M72', 3), 'f', 'The most widely printed [[magen-avraham|Magen Avraham]] time.'],
    ['s_mga72z', 'Magen Avraham · 72 zmaniyot', '3 hours, day = sunrise−72 zmaniyot to sunset+72 zmaniyot', c => c.Z('M72Z', 3), 'f', '[[sefardim|Sefardi]] practice following Rav Ovadia Yosef.'],
    ['s_gra', 'GRA', '3 hours of a sunrise-to-sunset day', c => c.Z('GRA', 3), 'f', 'The [[gra|Vilna Gaon]] and the Levush. The main halachic baseline.'],
    ['s_tanya', 'Ba’al HaTanya', '3 hours of a netz amiti–shkiah amiti day', c => c.Z('TANYA', 3), 'f', 'Chabad practice.']
  ],
    brief: 'The morning Shema must be said within the first three [[shaah-zmanit|sha’ot zmaniyot]] of the day. The [[magen-avraham|Magen Avraham]] and the [[gra|GRA]] differ on how the day is counted.',
    about: 'The morning [[kriat-shema|Shema]] must be said within the first three [[shaah-zmanit|sha’ot zmaniyot]] of the day. A sha’ah zmanit is one-twelfth of the day, however long the day is. The question is where the day begins and ends. The [[magen-avraham|Magen Avraham]] counts from dawn to nightfall. The [[gra|GRA]] counts from sunrise to sunset, which makes his deadline later.',
    common: 'Most calendars print both. Many people try to finish Shema by the Magen Avraham time, since Shema is a Torah obligation ([[deoraita|de’oraita]]), and rely on the GRA when necessary. Chabad follows the [[baal-hatanya|Ba’al HaTanya]]. Many [[sefardim|Sefardim]] use the Magen Avraham time in [[zmaniyot|proportional minutes]].',
    sources: [MS('Berakhot', 1, 2), SA(58, 1), MB(58, 4), SA(459, 2)] },

  { id: 'tefillah', slug: 'sof-zman-tefillah', tr: 'Sof Zman Tefillah', he: 'סוף זמן תפילה', en: 'Latest time for Shacharit', ops: [
    ['q_mga72', 'Magen Avraham · 72 min', '4 hours of a dawn-to-nightfall day (72 min)', c => c.Z('M72', 4), 'f', ''],
    ['q_mga16', 'Magen Avraham · 16.1°', '4 hours of a 16.1°–16.1° day', c => c.Z('M16', 4), 'f', ''],
    ['q_mga72z', 'Magen Avraham · 72 zmaniyot', '4 hours (proportional 72)', c => c.Z('M72Z', 4), 'f', ''],
    ['q_gra', 'GRA', '4 hours of a sunrise-to-sunset day', c => c.Z('GRA', 4), 'f', ''],
    ['q_tanya', 'Ba’al HaTanya', '4 hours of a netz amiti–shkiah amiti day', c => c.Z('TANYA', 4), 'f', '']
  ],
    brief: 'The [[shacharit|Shacharit]] [[amidah|Amidah]] should be said within the first four [[shaah-zmanit|sha’ot zmaniyot]]. After that, until [[chatzot]], it still counts [[bedieved|bedi’eved]].',
    about: 'The Shacharit [[amidah|Amidah]] should be said by the end of the fourth [[shaah-zmanit|sha’ah zmanit]], following R. Yehudah in the [[mishnah|Mishnah]]. Someone who missed it may still daven until [[chatzot]] and is rewarded for prayer, though not for praying on time. The same four-hour mark is the last time to eat [[chametz]] on [[erev|Erev]] Pesach.',
    common: 'Most people work to the [[gra|GRA]] time, and some are stringent for the [[magen-avraham|Magen Avraham]]. Because davening is a rabbinic obligation ([[deoraita|derabbanan]]), the GRA is more widely relied on here than for Shema.',
    sources: [MS('Berakhot', 4, 1), SA(89, 1), MB(89), SA(443, 1)] },

  { id: 'chatzos', slug: 'chatzot-hayom', tr: 'Chatzot HaYom', he: 'חצות היום', en: 'Midday', ops: [
    ['ch', 'Solar noon', 'Halfway between sunrise and sunset', c => c.noon, 'n', 'The same for the GRA and the Magen Avraham, because both days are centred on noon.']
  ],
    brief: 'Midday, halfway between sunrise and sunset. The last time for [[shacharit|Shacharit]]; [[mincha|Mincha]] may begin half an hour later.',
    about: 'Chatzot HaYom is midday, halfway between sunrise and sunset. It is the last time for [[shacharit|Shacharit]], even [[bedieved|bedi’eved]], and [[mincha|Mincha]] may begin half an hour later. On [[erev|Erev]] Pesach, [[chametz]] becomes forbidden by Torah law from midday.',
    common: 'Every opinion agrees on this time, apart from tiny differences in how noon is calculated.',
    sources: [SA(89, 1), SA(233, 1), SA(443, 1)] },

  { id: 'minchaG', slug: 'mincha-gedolah', tr: 'Mincha Gedolah', he: 'מנחה גדולה', en: 'Earliest Mincha', ops: [
    ['mg_later', 'Later of ½ hour or 30 min', 'Whichever is later: half a seasonal hour or 30 clock minutes after midday', c => Math.max(c.Z('GRA', 6.5), c.noon + 30 * MIN), 'c', 'A common stringency: in winter a seasonal half-hour is shorter than 30 minutes.'],
    ['mg_gra', 'GRA', '6.5 seasonal hours (sunrise–sunset)', c => c.Z('GRA', 6.5), 'c', ''],
    ['mg_30', '30 min after midday', '30 fixed minutes after midday', c => c.noon + 30 * MIN, 'c', ''],
    ['mg_mga72', 'Magen Avraham · 72 min', '6.5 seasonal hours (dawn–nightfall)', c => c.Z('M72', 6.5), 'c', '']
  ],
    brief: 'The earliest time to daven [[mincha|Mincha]]: half a [[shaah-zmanit|sha’ah zmanit]] after [[chatzot]].',
    about: '[[mincha|Mincha]] corresponds to the afternoon [[tamid]] offering. That offering could be brought from half an hour after midday, once the sun had clearly begun to decline. Mincha Gedolah is therefore the earliest time Mincha may be davened.',
    common: 'Many calendars print the later of half a [[shaah-zmanit|sha’ah zmanit]] or 30 clock minutes, so the time is never too early. In winter, half a sha’ah zmanit is shorter than 30 minutes.',
    sources: [GM('Berakhot', '26b'), MS('Berakhot', 4, 1), SA(233, 1)] },

  { id: 'minchaK', slug: 'mincha-ketanah', tr: 'Mincha Ketanah', he: 'מנחה קטנה', en: 'Preferred Mincha', ops: [
    ['mk_gra', 'GRA', '9.5 seasonal hours (sunrise–sunset)', c => c.Z('GRA', 9.5), 'c', ''],
    ['mk_mga72', 'Magen Avraham · 72 min', '9.5 seasonal hours (dawn–nightfall)', c => c.Z('M72', 9.5), 'c', '']
  ],
    brief: '2½ [[shaah-zmanit|sha’ot zmaniyot]] before the end of the day. According to many [[rishonim|Rishonim]], the preferred time for [[mincha|Mincha]].',
    about: 'Mincha Ketanah, “small Mincha”, begins 2½ [[shaah-zmanit|sha’ot zmaniyot]] before the end of the day. According to many [[rishonim|Rishonim]], this is the preferred time to daven [[mincha|Mincha]].',
    common: 'The [[gra|GRA]] calculation is standard. Many shuls daven Mincha after Mincha Ketanah when they can.',
    sources: [GM('Berakhot', '26b'), SA(233, 1)] },

  { id: 'plag', slug: 'plag-hamincha', tr: 'Plag HaMincha', he: 'פלג המנחה', en: 'Earliest Shabbat & Ma’ariv', ops: [
    ['p_gra', 'GRA', '10.75 seasonal hours (sunrise–sunset)', c => c.Z('GRA', 10.75), 'c', ''],
    ['p_mga72', 'Magen Avraham · 72 min', '10.75 seasonal hours (dawn–nightfall)', c => c.Z('M72', 10.75), 'c', ''],
    ['p_mga16', 'Magen Avraham · 16.1°', '10.75 seasonal hours (16.1° day)', c => c.Z('M16', 10.75), 'c', '']
  ],
    brief: '1¼ [[shaah-zmanit|sha’ot zmaniyot]] before the end of the day. The earliest time to accept Shabbat and light candles, and to daven [[maariv|Ma’ariv]] for those who follow R. Yehudah.',
    about: 'Plag HaMincha is 1¼ [[shaah-zmanit|sha’ot zmaniyot]] before the end of the day. R. Yehudah holds that [[mincha|Mincha]] ends here and [[maariv|Ma’ariv]] may begin. The Chachamim hold that Mincha continues until evening. Since the [[gemara|Gemara]] left the question open, one may follow either view, as long as one is consistent. Plag HaMincha is also the earliest time to accept Shabbat and light candles.',
    common: 'The [[gra|GRA]] time is the one usually printed, especially for early Shabbat in summer. Some calendars also print the [[magen-avraham|Magen Avraham]] time.',
    sources: [MS('Berakhot', 4, 1), GM('Berakhot', '27a'), SA(233, 1), SA(263, 4)] },

  { id: 'shkiah', slug: 'shkiah', tr: 'Shkiah', he: 'שקיעה', en: 'Sunset', ops: [
    ['k_sea', 'Sea level', 'Sunset at sea level', c => c.ss, 'f', ''],
    ['k_elev', 'Elevation adjusted', 'Sunset seen from your elevation', c => c.ssE, 'f', 'Later when you are high up.']
  ],
    brief: 'Sunset. [[bein-hashmashot|Bein hashmashot]] begins, and with it the restrictions of Shabbat and [[yom-tov|Yom Tov]].',
    about: 'Shkiah is sunset. It begins [[bein-hashmashot|bein hashmashot]], twilight of uncertain status. The restrictions of Shabbat and [[yom-tov|Yom Tov]] apply from sunset, and [[mincha|Mincha]] should ideally be finished before it. The [[gemara|Gemara]] describes two stages of sunset. The [[geonim|Geonim]] and the [[gra|GRA]] treat our visible sunset as the start of twilight. [[rabbeinu-tam|Rabbeinu Tam]] places twilight much later.',
    common: 'Almost all communities treat visible sunset as the start of Shabbat restrictions, whichever view they follow for when Shabbat ends.',
    sources: [GM('Shabbat', '34b'), GM('Shabbat', '35a'), SA(261, 1), SA(261, 2), MB(261)] },

  { id: 'candles', slug: 'hadlakat-nerot', tr: 'Hadlakat Nerot', he: 'הדלקת נרות', en: 'Candle lighting', single: true, special: true, ops: [
    ['c18', '18 minutes', '18 minutes before sunset', c => c.ss - 18 * MIN, 'f', 'The custom in most communities around the world.'],
    ['c20', '20 minutes', '20 minutes before sunset', c => c.ss - 20 * MIN, 'f', ''],
    ['c22', '22 minutes', '22 minutes before sunset', c => c.ss - 22 * MIN, 'f', ''],
    ['c30', '30 minutes', '30 minutes before sunset', c => c.ss - 30 * MIN, 'f', 'Haifa and some other cities.'],
    ['c40', '40 minutes', '40 minutes before sunset', c => c.ss - 40 * MIN, 'f', 'The longstanding custom of Jerusalem.']
  ],
    brief: 'Shabbat and [[yom-tov|Yom Tov]] candles are lit before sunset, adding [[tosefet-shabbat|tosefet Shabbat]]. How early depends on your city’s custom.',
    about: 'Shabbat candles are lit before sunset. Adding time to Shabbat ([[tosefet-shabbat|tosefet Shabbat]]) is a [[mitzvah]], and lighting early keeps people well away from desecrating Shabbat at the last minute. On the second night of [[yom-tov|Yom Tov]], or when Yom Tov follows Shabbat, candles are lit only after nightfall, from an existing flame.',
    common: 'Most communities light 18 minutes before sunset. Jerusalem lights 40 minutes before, and Haifa 30. Follow your own city’s custom. Times here use sea-level sunset.',
    sources: [GM('Yoma', '81b'), SA(261, 2), SA(263), MB(261)] },

  { id: 'tzeis', slug: 'tzeit-hakochavim', tr: 'Tzeit HaKochavim', he: 'צאת הכוכבים', en: 'Nightfall', ops: [
    ['t13_5', 'Geonim · 13.5 min', '¾ mil (13.5 minutes) after sunset', c => c.ss + 13.5 * MIN, 'c', 'The earliest view. Generally relied on only for rabbinic matters.'],
    ['t13_5z', 'Geonim · 13.5 zmaniyot', '13.5 proportional minutes after sunset', c => c.ss + 0.225 * c.hGra, 'c', 'Rav Ovadia Yosef’s nightfall for most purposes.'],
    ['t6', '6°', 'Sun 6° below the horizon', c => c.dusk(6), 'c', '[[baal-hatanya|Ba’al HaTanya]] / Chabad nightfall.'],
    ['t7_083', '7.083°', 'Sun 7.083° (7°5′) below the horizon', c => c.dusk(7.083), 'c', 'Three medium stars. Common in American calendars.'],
    ['t8_5', '8.5°', 'Sun 8.5° below the horizon', c => c.dusk(8.5), 'c', 'Three small stars (Ohr Meir). Widely used in Israel and Europe.'],
    ['t42', '42 minutes', '42 fixed minutes after sunset', c => c.ss + 42 * MIN, 'c', ''],
    ['t50', '50 minutes', '50 fixed minutes after sunset', c => c.ss + 50 * MIN, 'c', 'Rav Moshe Feinstein’s ruling for New York.'],
    ['t72', 'Rabbeinu Tam · 72 min', '72 fixed minutes after sunset', c => c.ss + 72 * MIN, 'c', '4 [[mil]] after sunset.'],
    ['t72z', 'Rabbeinu Tam · 72 zmaniyot', '72 proportional minutes after sunset', c => c.ss + 1.2 * c.hGra, 'c', ''],
    ['t16_1', 'Rabbeinu Tam · 16.1°', 'Sun 16.1° below the horizon', c => c.dusk(16.1), 'c', 'Degree equivalent of 72 minutes.']
  ],
    brief: 'Nightfall, when three stars are visible. The new date begins, the evening [[kriat-shema|Shema]] may be said, and fasts end.',
    about: 'Night begins when three medium stars are visible. Shabbat ends, the evening [[kriat-shema|Shema]] is said and the new date begins at nightfall. Because stars are hard to tell apart, the [[shulchan-aruch|Shulchan Aruch]] requires waiting for three small stars close together before ending Shabbat. The [[geonim|Geonim]] place nightfall a short time after sunset. [[rabbeinu-tam|Rabbeinu Tam]] holds that it is 72 minutes after sunset, four [[mil]].',
    common: 'For everyday matters most use a degree-based time of about 7°–8.5°. Many [[chassidim|Chassidim]] and [[sefardim|Sefardim]] wait for Rabbeinu Tam’s time to end Shabbat. Others treat it as a stringency for Torah-level matters.',
    sources: [GM('Shabbat', '35b'), GM('Pesachim', '94a'), SA(235, 1), SA(261, 2), SA(293, 2)] },

  { id: 'havdalah', slug: 'motzaei-shabbat', tr: 'Motza’ei Shabbat', he: 'מוצאי שבת', en: 'Shabbat & Yom Tov end', single: true, special: true, ops: [
    ['h8_5', '8.5°', 'Sun 8.5° below the horizon', c => c.dusk(8.5), 'c', 'Common in Israel and Europe.'],
    ['h7_083', '7.083°', 'Sun 7.083° below the horizon', c => c.dusk(7.083), 'c', ''],
    ['h40', '40 minutes', '40 minutes after sunset', c => c.ss + 40 * MIN, 'c', ''],
    ['h42', '42 minutes', '42 minutes after sunset', c => c.ss + 42 * MIN, 'c', ''],
    ['h50', '50 minutes', '50 minutes after sunset', c => c.ss + 50 * MIN, 'c', 'Common in New York.'],
    ['h72', 'Rabbeinu Tam · 72 min', '72 minutes after sunset', c => c.ss + 72 * MIN, 'c', ''],
    ['h72z', 'Rabbeinu Tam · 72 zmaniyot', '72 proportional minutes', c => c.ss + 1.2 * c.hGra, 'c', '']
  ],
    brief: 'Shabbat or [[yom-tov|Yom Tov]] ends at nightfall, with an added margin. After this you may do [[melachah]] and make [[havdalah|Havdalah]].',
    about: 'Shabbat and [[yom-tov|Yom Tov]] end at nightfall. In practice everyone adds a margin, so as not to end Shabbat during uncertain twilight and to add time to Shabbat as it leaves ([[tosefet-shabbat|tosefet Shabbat]]). The time chosen here appears on Saturday nights, at the end of Yom Tov and at the end of Yom Kippur.',
    common: 'Times range from about 40 minutes after sunset (degree-based, Israel) to 50 minutes (New York) and 72 minutes ([[rabbeinu-tam|Rabbeinu Tam]]).',
    sources: [SA(293, 2), GM('Shabbat', '35b'), SA(261, 2)] },

  { id: 'chatzosL', slug: 'chatzot-halailah', tr: 'Chatzot HaLailah', he: 'חצות הלילה', en: 'Midnight', ops: [
    ['cl', 'Midpoint of the night', 'Halfway between sunset and next sunrise', c => (c.ss + c.srNext) / 2, 'f', '']
  ],
    brief: 'Midnight, halfway between sunset and sunrise. The rabbinic deadline for the evening [[kriat-shema|Shema]], and for the [[afikoman]] on Seder night.',
    about: 'Chatzot HaLailah is midnight, halfway between sunset and sunrise. It is the rabbinic deadline for the evening [[kriat-shema|Shema]] and [[maariv|Ma’ariv]], and for eating the [[afikoman]] on Seder night. Some say [[tikkun-chatzot|Tikkun Chatzot]] after midnight.',
    common: 'Most calendars give the midpoint between sunset and sunrise, which is almost exactly 12 hours after midday.',
    sources: [SA(235, 3), SA(1, 2), SA(477, 1)] }
];
const CAT = Object.fromEntries(CATS.map(c => [c.id, c]));
const BYSLUG = Object.fromEntries(CATS.map(c => [c.slug, c]));
const OP = {}; CATS.forEach(c => c.ops.forEach(o => OP[o[0]] = { id: o[0], short: o[1], desc: o[2], fn: o[3], r: o[4], note: o[5], cat: c }));

const PRESETS = {
  israel: { name: 'Common in Israel', sel: { alos: ['a16_1'], misheyakir: ['m11_5'], netz: ['n_sea'], shema: ['s_mga72', 's_gra'], tefillah: ['q_gra'], chatzos: ['ch'], minchaG: ['mg_later'], minchaK: [], plag: ['p_gra'], shkiah: ['k_sea'], tzeis: ['t8_5'], chatzosL: [], havdalah: ['h8_5'] } },
  diaspora: { name: 'Common in America / Europe', sel: { alos: ['a72'], misheyakir: ['m11'], netz: ['n_sea'], shema: ['s_mga72', 's_gra'], tefillah: ['q_gra'], chatzos: ['ch'], minchaG: ['mg_later'], minchaK: [], plag: ['p_gra'], shkiah: ['k_sea'], tzeis: ['t7_083'], chatzosL: [], havdalah: ['h50'] } },
  sefardi: { name: 'Sefardi (Yalkut Yosef style)', sel: { alos: ['a72z'], misheyakir: ['m11_5'], netz: ['n_sea'], shema: ['s_mga72z', 's_gra'], tefillah: ['q_gra'], chatzos: ['ch'], minchaG: ['mg_gra'], minchaK: ['mk_gra'], plag: ['p_gra'], shkiah: ['k_sea'], tzeis: ['t13_5z'], chatzosL: [], havdalah: ['h72z'] } },
  chabad: { name: 'Ba’al HaTanya (Chabad style)', sel: { alos: ['a16_1'], misheyakir: ['m10_2'], netz: ['n_sea'], shema: ['s_tanya'], tefillah: ['q_tanya'], chatzos: ['ch'], minchaG: ['mg_gra'], minchaK: [], plag: ['p_gra'], shkiah: ['k_sea'], tzeis: ['t6'], chatzosL: ['cl'], havdalah: ['h8_5'] } },
  all: { name: 'Everything', sel: Object.fromEntries(CATS.filter(c => !c.single).map(c => [c.id, c.ops.map(o => o[0])])) }
};

/* ===== Dictionary ===== */
const DICT = [
  ['afikoman', 'Afikoman', 'אפיקומן', 'The last matzah of the Seder', 'The piece of matzah eaten at the end of the Seder meal on Pesach night, ideally before [[chatzot]] of the night.'],
  ['alot-hashachar', 'Alot HaShachar', 'עלות השחר', 'Dawn', 'Dawn: the first light in the east, and the start of the halachic day.', 'alos'],
  ['amah', 'Amah (pl. Amot)', 'אמה', 'Cubit', 'A cubit, roughly 48–58 cm depending on the opinion. Four amot are about two metres.'],
  ['amidah', 'Amidah', 'עמידה', 'The standing prayer', 'The central prayer of every service, said standing; also called Shemoneh Esrei. Often simply called [[tefillah]].'],
  ['baal-hatanya', 'Ba’al HaTanya', 'בעל התניא', 'R. Shneur Zalman of Liadi', 'R. Shneur Zalman of Liadi (1745–1812), founder of Chabad and author of the Tanya and the Shulchan Aruch HaRav. Chabad calculates zmanim according to his rulings.'],
  ['bedieved', 'Bedi’eved', 'בדיעבד', 'After the fact', 'What is acceptable once something has already been done, as opposed to [[lechatchilah]], the ideal way.'],
  ['bein-hashmashot', 'Bein HaShmashot', 'בין השמשות', 'Twilight', 'The twilight between [[shkiah]] and [[tzeit|nightfall]], whose status as day or night is in doubt. Stringencies of both apply.'],
  ['berachah', 'Berachah', 'ברכה', 'Blessing', 'A blessing, such as the one said before putting on [[tallit]] or [[tefillin]].'],
  ['biur-chametz', 'Biur Chametz', 'ביעור חמץ', 'Destroying chametz', 'Destroying [[chametz]] on [[erev|Erev]] Pesach. Chametz may be eaten until the end of the fourth [[shaah-zmanit|sha’ah zmanit]] and must be destroyed by the end of the fifth, before it becomes forbidden by Torah law at [[chatzot]].'],
  ['chagim', 'Chagim', 'חגים', 'Festivals', 'The Jewish festivals: Rosh Hashanah, Yom Kippur, Sukkot, Pesach and Shavuot, and also Chanukah and Purim in a broader sense.'],
  ['chametz', 'Chametz', 'חמץ', 'Leavened food', 'Leavened grain products, which are forbidden on Pesach.'],
  ['chassidim', 'Chassidim', 'חסידים', 'Chassidic Jews', 'Followers of the Chassidic movement founded by the Ba’al Shem Tov in the 18th century. Many follow [[rabbeinu-tam|Rabbeinu Tam]] for the end of Shabbat.'],
  ['chatzot', 'Chatzot', 'חצות', 'Midday or midnight', 'The midpoint of the day or of the night.', 'chatzos'],
  ['chol-hamoed', 'Chol HaMoed', 'חול המועד', 'Intermediate festival days', 'The intermediate days of Pesach and Sukkot, between the first and last days of [[yom-tov|Yom Tov]].'],
  ['deoraita', 'De’oraita / Derabbanan', 'דאורייתא / דרבנן', 'Torah law / rabbinic law', 'Whether an obligation comes from the Torah itself or from the Rabbis. In cases of doubt, halachah is stricter with Torah-level obligations.'],
  ['erev', 'Erev', 'ערב', 'Eve', 'The day before Shabbat or a festival, as in Erev Shabbat or Erev Pesach.'],
  ['gemara', 'Gemara', 'גמרא', 'Talmud', 'The Talmud: the discussion and analysis of the [[mishnah|Mishnah]] by the Amoraim, completed around 500 CE. Zmanim are mostly discussed in tractates Berachot, Pesachim and Shabbat.'],
  ['geonim', 'Geonim', 'גאונים', 'Babylonian sages', 'The heads of the Babylonian academies (c. 600–1040). In zmanim, “the Geonim” refers to the view that night falls shortly after sunset.'],
  ['gra', 'GRA', 'הגר״א', 'The Vilna Gaon', 'R. Eliyahu of Vilna (1720–1797), the Vilna Gaon. In zmanim, he counts the day from sunrise to sunset.'],
  ['hadlakat-nerot', 'Hadlakat Nerot', 'הדלקת נרות', 'Candle lighting', 'Lighting candles to welcome Shabbat or [[yom-tov|Yom Tov]].', 'candles'],
  ['halachah', 'Halachah', 'הלכה', 'Jewish law', 'Jewish law and practice.'],
  ['havdalah', 'Havdalah', 'הבדלה', 'Separation', 'The blessings over wine, spices and fire that mark the end of Shabbat or [[yom-tov|Yom Tov]].'],
  ['kriat-shema', 'Kriat Shema', 'קריאת שמע', 'Reciting the Shema', 'Saying the Shema (“Hear, O Israel”), a Torah obligation every morning and evening.', 'shema'],
  ['lechatchilah', 'Lechatchilah', 'לכתחילה', 'Ideally', 'The ideal way to do something from the outset, as opposed to [[bedieved|bedi’eved]].'],
  ['luach', 'Luach (pl. Luchot)', 'לוח', 'Calendar', 'A printed calendar of zmanim and festivals, usually for a particular city or community.'],
  ['maariv', 'Ma’ariv', 'מעריב', 'Evening prayer', 'The evening prayer service, also called Arvit.'],
  ['magen-avraham', 'Magen Avraham', 'מגן אברהם', 'R. Avraham Gombiner', 'A major commentary on the Orach Chaim section of the [[shulchan-aruch|Shulchan Aruch]] by R. Avraham Gombiner (17th century, Poland). In zmanim, he counts the day from dawn to nightfall.'],
  ['melachah', 'Melachah', 'מלאכה', 'Forbidden work', 'The categories of creative work forbidden on Shabbat and [[yom-tov|Yom Tov]].'],
  ['mil', 'Mil', 'מיל', 'A distance, and the time to walk it', 'A distance of 2,000 [[amah|amot]]. The Gemara measures time by how long it takes to walk one: 18, 22.5 or 24 minutes, depending on the opinion.'],
  ['mincha', 'Mincha', 'מנחה', 'Afternoon prayer', 'The afternoon prayer service, corresponding to the afternoon [[tamid]] offering.'],
  ['mishnah', 'Mishnah', 'משנה', 'The Mishnah', 'The first written compilation of the Oral Torah, edited by R. Yehudah HaNasi around 200 CE.'],
  ['mishnah-berurah', 'Mishnah Berurah', 'משנה ברורה', 'The Chafetz Chaim’s commentary', 'The Chafetz Chaim’s commentary on Orach Chaim (published 1884–1907), the standard reference for Ashkenazi practice.'],
  ['misheyakir', 'Misheyakir', 'משיכיר', 'When one recognises', 'When there is enough light to recognise an acquaintance at four [[amah|amot]]: the earliest time for [[tallit]] and [[tefillin]].', 'misheyakir'],
  ['mitzvah', 'Mitzvah (pl. Mitzvot)', 'מצוה', 'Commandment', 'A commandment of the Torah or the Rabbis.'],
  ['molad', 'Molad', 'מולד', 'New moon', 'The calculated moment of the new moon, used to fix the start of each Hebrew month and year.'],
  ['motzaei-shabbat', 'Motza’ei Shabbat', 'מוצאי שבת', 'Saturday night', 'The night after Shabbat ends.', 'havdalah'],
  ['netz', 'Netz HaChamah', 'הנץ החמה', 'Sunrise', 'Sunrise: when the top of the sun appears over the horizon.', 'netz'],
  ['omer', 'Sefirat HaOmer', 'ספירת העומר', 'Counting the Omer', 'Counting the 49 days from the second night of Pesach until Shavuot, each night after nightfall.'],
  ['plag', 'Plag HaMincha', 'פלג המנחה', 'Half of Mincha', '1¼ [[shaah-zmanit|sha’ot zmaniyot]] before the end of the day, halfway through the Mincha Ketanah period.', 'plag'],
  ['rabbeinu-tam', 'Rabbeinu Tam', 'רבינו תם', 'R. Yaakov ben Meir', 'R. Yaakov ben Meir (12th century, France), a grandson of Rashi. He holds that night falls 72 minutes after sunset.'],
  ['rishonim', 'Rishonim', 'ראשונים', 'Early authorities', 'The rabbinic authorities of roughly the 11th to 15th centuries, before the [[shulchan-aruch|Shulchan Aruch]].'],
  ['rosh-chodesh', 'Rosh Chodesh', 'ראש חודש', 'New month', 'The first day of a Hebrew month. When the previous month has 30 days, its 30th day is also Rosh Chodesh.'],
  ['sefardim', 'Sefardim & Ashkenazim', 'ספרדים ואשכנזים', 'The two main traditions', 'Jews whose traditions come from Spain, North Africa and the Middle East (Sefardim), and from Central and Eastern Europe (Ashkenazim). Their customs for zmanim sometimes differ.'],
  ['shaah-zmanit', 'Sha’ah Zmanit (pl. Sha’ot Zmaniyot)', 'שעה זמנית', 'Seasonal hour', 'One-twelfth of the day, whatever its length. Most daytime zmanim are counted in these hours.'],
  ['shacharit', 'Shacharit', 'שחרית', 'Morning prayer', 'The morning prayer service.'],
  ['shkiah', 'Shkiah', 'שקיעה', 'Sunset', 'Sunset: when the top of the sun drops below the horizon.', 'shkiah'],
  ['shulchan-aruch', 'Shulchan Aruch', 'שולחן ערוך', 'The Code of Jewish Law', 'R. Yosef Karo’s code of Jewish law (first printed 1565), with R. Moshe Isserles’ (Rema) glosses for Ashkenazim. Orach Chaim is the section on daily life, prayer, Shabbat and festivals.'],
  ['taanit', 'Ta’anit / Tzom', 'תענית / צום', 'Fast', 'A fast day. Minor fasts run from dawn to nightfall. Yom Kippur and Tisha B’Av run from sunset to nightfall the next day.'],
  ['tallit', 'Tallit', 'טלית', 'Prayer shawl', 'A four-cornered garment with tzitzit, worn during morning prayers.'],
  ['tamid', 'Tamid', 'תמיד', 'Daily offering', 'The communal offering brought in the Temple every morning and afternoon.'],
  ['tefillah', 'Tefillah', 'תפילה', 'Prayer', 'Prayer, and specifically the [[amidah|Amidah]].', 'tefillah'],
  ['tefillin', 'Tefillin', 'תפילין', 'Phylacteries', 'Leather boxes containing Torah passages, worn on the arm and head during weekday morning prayers.'],
  ['tikkun-chatzot', 'Tikkun Chatzot', 'תיקון חצות', 'Midnight lament', 'Prayers mourning the destruction of the Temple, said after midnight.'],
  ['tosefet-shabbat', 'Tosefet Shabbat', 'תוספת שבת', 'Adding to Shabbat', 'Adding time to Shabbat and [[yom-tov|Yom Tov]] by beginning before sunset and ending after nightfall.'],
  ['tzeit', 'Tzeit HaKochavim', 'צאת הכוכבים', 'Nightfall', 'Nightfall: when three stars are visible and the next halachic date begins.', 'tzeis'],
  ['vatikin', 'Vatikin', 'ותיקין', 'The devout', '“The devout”: those who time [[shacharit|Shacharit]] so that the [[amidah|Amidah]] begins exactly at sunrise.'],
  ['yom-tov', 'Yom Tov', 'יום טוב', 'Festival day', 'A festival day on which [[melachah]] is forbidden as on Shabbat, except for some food preparation.'],
  ['yom-tov-sheni', 'Yom Tov Sheni', 'יום טוב שני של גלויות', 'Second festival day', 'The second day of [[yom-tov|Yom Tov]] kept outside Israel.'],
  ['zman', 'Zman (pl. Zmanim)', 'זמן', 'Halachic time', 'A halachic time of day that sets when a [[mitzvah]] may or must be done.'],
  ['zmaniyot', 'Dakot Zmaniyot', 'דקות זמניות', 'Proportional minutes', 'One-sixtieth of a [[shaah-zmanit|sha’ah zmanit]]: longer than a clock minute in summer and shorter in winter.']
].map(([slug, t, he, en, def, see]) => ({ slug, t, he, en, def, see }));
const DICTMAP = Object.fromEntries(DICT.map(d => [d.slug, d]));
