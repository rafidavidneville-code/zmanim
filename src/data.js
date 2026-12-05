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

const SF = 'https://www.sefaria.org/';

/* ===== Zmanim and their opinions =====
   Text may contain [[dictionary-slug]] or [[dictionary-slug|label]] links.
   Opinion arrays: [id, name, calculation, fn(ctx) -> epoch ms, rounding, who holds it and why]
   rounding: 'f' floor (deadlines: be early), 'c' ceil (start times: be late), 'n' nearest */
const CATS = [
  { id: 'alos', slug: 'alot-hashachar', he: 'עלות השחר', ops: [
    ['a16_1', '16.1°', 'Sun 16.1° below the horizon', c => c.dawn(16.1), 'n',
      'Converts the 72 minutes of the [[gemara|גמרא]] into the depth of the sun below the horizon at that moment in Jerusalem at the equinox (when the גמרא’s measures fit exactly). Many [[poskim|פוסקים]] and most modern [[luach|לוחות]] use it, reasoning that the גמרא describes a level of light, not a clock interval, so in summer or far from Israel the clock time has to change.'],
    ['a72', '72 minutes', '72 fixed minutes before sunrise', c => c.sr - 72 * MIN, 'n',
      'The גמרא concludes that a person walks four [[mil|מילין]] from עלות השחר to sunrise, and the [[shulchan-aruch|שולחן ערוך]] (459:2) sets a מיל at 18 minutes: 4 × 18 = 72. The [[magen-avraham|מגן אברהם]] (89:2) explains the [[rambam|רמב״ם]]’s “an hour and a fifth” this way. Held by those who apply it as fixed clock time all year, as many older calendars did.'],
    ['a72z', '72 דקות זמניות', '72 proportional minutes (a tenth of the day)', c => c.sr - 1.2 * c.hGra, 'n',
      'The same four מילין, read as a share of the day: the גמרא says a person walks ten [[parsah|פרסאות]] (40 מילין) in a day, so four מילין are a tenth of it. [[ovadia|הרב עובדיה יוסף]] and many [[sefardim|ספרדים]] therefore use 72 [[zmaniyot|דקות זמניות]], which lengthen in summer and shorten in winter.'],
    ['a90', '90 minutes', '90 fixed minutes before sunrise', c => c.sr - 90 * MIN, 'n',
      'Two routes lead to 90: the other view in the גמרא (five מילין × 18 minutes), or four מילין of 22.5 minutes each — the length of a מיל the [[gra|גר״א]] derives by spreading the 40 מילין of a day over the 15 hours from עלות השחר to צאת הכוכבים. Used mainly as a [[chumra|חומרא]], for example to stop eating before a fast.'],
    ['a90z', '90 דקות זמניות', '90 proportional minutes (15% of the day)', c => c.sr - 1.5 * c.hGra, 'n',
      'The 90-minute view counted in [[zmaniyot|דקות זמניות]], for those who measure the walk as a share of the day.'],
    ['a19_8', '19.8°', 'Sun 19.8° below the horizon (≈ 90 min)', c => c.dawn(19.8), 'n',
      'The 90-minute view converted to the sun’s depth below the horizon, in the same way as 16.1° is for 72 minutes. A [[chumra|חומרא]] used in some calendars, especially for fasts.'],
    ['a120', '120 minutes', '120 fixed minutes before sunrise', c => c.sr - 120 * MIN, 'n',
      'Five מילין of 24 minutes, the longest common estimate of a [[mil|מיל]]. A strong [[chumra|חומרא]], used by few, mostly for when a fast begins.']
  ],
    brief: 'The first light on the eastern horizon and the start of the halachic day. A daytime [[mitzvah|מצוה]] done from now counts [[bedieved|בדיעבד]], and minor fasts begin.',
    about: 'עלות השחר is the first light on the eastern horizon. The [[gemara|גמרא]] (פסחים צ״ג ע״ב–צ״ד ע״א) records two views of how long it is before sunrise — five [[mil|מילין]] or four — and concludes with four. In [[halachah|הלכה]] it starts the day: a daytime [[mitzvah|מצוה]] done after it counts, at least [[bedieved|בדיעבד]], and a minor [[taanit|תענית]] begins then. You can choose a separate עלות השחר for the start of fasts below.',
    common: 'Most calendars print 72 minutes or its degree equivalent, 16.1°. Degrees follow how dark the sky actually is, so they are generally preferred far from Jerusalem’s latitude and in summer. For fasts, some stop eating at the earlier 90-minute or 19.8° time as a [[chumra|חומרא]]; for daytime mitzvot done early, the later time is the stringent one.',
    sources: ['pes94a', 'pes93b', 'ma89_2', 'sa459_2', 'mb459_15', 'sa89_1', 'mb89_2', 'sa564_1'] },

  { id: 'misheyakir', slug: 'misheyakir', he: 'משיכיר', ops: [
    ['m11_5', '11.5°', 'Sun 11.5° below the horizon', c => c.dawn(11.5), 'n',
      'The [[gemara|גמרא]] and [[shulchan-aruch|שולחן ערוך]] define משיכיר by sight — recognising an acquaintance four [[amah|אמות]] away — and never give it in minutes, so later authorities estimated it. 11.5° (about 50 minutes before sunrise in Jerusalem at the equinox) is the earliest common estimate, printed in many Israeli [[luach|לוחות]] and relied on when necessary.'],
    ['m11', '11°', 'Sun 11° below the horizon', c => c.dawn(11), 'n',
      'A middle estimate, about 48 minutes before sunrise in Jerusalem at the equinox, used by several calendars.'],
    ['m10_2', '10.2°', 'Sun 10.2° below the horizon', c => c.dawn(10.2), 'n',
      'A later, more cautious estimate, about 44 minutes before sunrise in Jerusalem at the equinox, common in North American calendars. Waiting for it satisfies the earlier estimates too.']
  ],
    brief: 'Once there is enough light to recognise an acquaintance at four [[amah|אמות]], you may put on [[tallit|טלית]] and [[tefillin|תפילין]] with a [[berachah|ברכה]] and say the morning [[kriat-shema|קריאת שמע]].',
    about: 'משיכיר — “when one recognises” — is when there is enough light to recognise an acquaintance from four [[amah|אמות]] away. The [[gemara|גמרא]] (ברכות ט׳ ע״ב) rules this way for [[tefillin|תפילין]], and the [[shulchan-aruch|שולחן ערוך]] applies it to [[tallit|ציצית]], תפילין and the morning [[kriat-shema|קריאת שמע]]. In a pressing case, such as before travelling, one may also pray [[shacharit|שחרית]] from this time.',
    common: 'Calendars range from about 10.2° to 11.5° below the horizon. The larger the angle, the earlier the time. If your community has no set custom, the later time is the safer choice when you are not pressed for time.',
    sources: ['ber9b', 'sa58_1', 'sa18_3', 'sa30_1'] },

  { id: 'netz', slug: 'netz-hachamah', he: 'הנץ החמה', ops: [
    ['n_sea', 'Sea level', 'Sunrise over a flat, sea-level horizon', c => c.sr, 'c',
      'When the top of the sun crosses a level horizon — the standard used by most calendars. Many [[poskim|פוסקים]] hold that the halachic sunrise does not change with the height you happen to stand at.'],
    ['n_elev', 'Elevation adjusted', 'Sunrise as seen from your elevation', c => c.srE, 'c',
      'From a height you see the sun earlier. Some hold that the moment the sun is actually visible from where you are is what counts, and some [[vatikin|ותיקין]] minyanim use the visible sunrise. This adjusts for your elevation only, not for hills on the horizon.'],
    ['n_amiti', 'נץ אמיתי (1.583°)', 'The [[baal-hatanya|בעל התניא]]’s “true” sunrise', c => c.dawn(1.583), 'c',
      'The [[baal-hatanya|בעל התניא]] counts the day’s hours from the “true” sunrise. [[chabad|חב״ד]] calendars calculate it as the moment the sun’s centre is 1.583° below the horizon, and use it for their [[shaah-zmanit|שעות זמניות]].']
  ],
    brief: 'Sunrise: the ideal time to begin the [[amidah|עמידה]] of [[shacharit|שחרית]]. Those who pray [[vatikin|כוותיקין]] time it for exactly this moment.',
    about: 'הנץ החמה is sunrise. It is the ideal time to begin the [[amidah|עמידה]] of [[shacharit|שחרית]]. Praying [[vatikin|כוותיקין]] means finishing the ברכות of [[kriat-shema|קריאת שמע]] just before sunrise, so that the עמידה starts with the sun. From sunrise on, every daytime [[mitzvah|מצוה]] is done [[lechatchilah|לכתחילה]].',
    common: 'Most calendars use sea-level sunrise. Some Israeli [[luach|לוחות]] for ותיקין minyanim calculate the visible sunrise, allowing for local hills — a topographic calculation this site does not do.',
    sources: ['ber9bv', 'sa58_1', 'sa89_1'] },

  { id: 'shema', slug: 'sof-zman-kriat-shema', he: 'סוף זמן קריאת שמע', ops: [
    ['s_mga90', 'מגן אברהם · 90 min', '3 hours of a day from עלות השחר to צאת הכוכבים, 90 min each side', c => c.Z('M90', 3), 'f',
      'The [[magen-avraham|מגן אברהם]]’s way of counting, with a 90-minute עלות השחר and צאת הכוכבים. A [[chumra|חומרא]] for those who hold that עלות השחר is 90 minutes.'],
    ['s_mga16', 'מגן אברהם · 16.1°', '3 hours of a day from 16.1° to 16.1°', c => c.Z('M16', 3), 'f',
      'The [[magen-avraham|מגן אברהם]]’s count, with degree-based עלות השחר and צאת הכוכבים. Used in calendars that use degrees throughout.'],
    ['s_mga72', 'מגן אברהם · 72 min', '3 hours of a day from עלות השחר to צאת הכוכבים, 72 min each side', c => c.Z('M72', 3), 'f',
      'The [[magen-avraham|מגן אברהם]] (58:1) writes that the three hours are counted from עלות השחר, so his day runs from עלות השחר to צאת הכוכבים. The [[mishnah-berurah|משנה ברורה]] (58:4) brings his view alongside the [[gra|גר״א]]. Many keep it as the deadline [[lechatchilah|לכתחילה]] because קריאת שמע is [[deoraita|דאורייתא]].'],
    ['s_mga72z', 'מגן אברהם · 72 דקות זמניות', '3 hours, day = sunrise − 72 דקות זמניות to sunset + 72 דקות זמניות', c => c.Z('M72Z', 3), 'f',
      'The [[magen-avraham|מגן אברהם]]’s count with 72 [[zmaniyot|דקות זמניות]] on each side — the practice of [[ovadia|הרב עובדיה יוסף]] and many [[sefardim|ספרדים]].'],
    ['s_gra', 'גר״א', '3 hours of a day from sunrise to sunset', c => c.Z('GRA', 3), 'f',
      'The [[gra|גר״א]] counts the twelve hours from sunrise to sunset, arguing that at the equinox the day of twelve hours runs from sunrise to sunset (ביאור הגר״א 459:2); the [[levush|לבוש]] agrees. Most [[poskim|פוסקים]] accept it as the halachic deadline, and many rely on it once the מגן אברהם time has passed.'],
    ['s_tanya', 'בעל התניא', '3 hours of a day from נץ אמיתי to שקיעה אמיתית', c => c.Z('TANYA', 3), 'f',
      'The [[baal-hatanya|בעל התניא]]’s calculation, counting the day from “true” sunrise to “true” sunset. Followed by [[chabad|חב״ד]].']
  ],
    brief: 'The morning שמע must be said within the first three [[shaah-zmanit|שעות זמניות]] of the day. The [[magen-avraham|מגן אברהם]] and the [[gra|גר״א]] differ on how the day is counted.',
    about: 'The morning [[kriat-shema|קריאת שמע]] must be said within the first three [[shaah-zmanit|שעות זמניות]] of the day ([[mishnah|משנה]] ברכות א׳:ב׳). A שעה זמנית is a twelfth of the day, however long the day is. The question is where the day begins and ends: the [[magen-avraham|מגן אברהם]] counts from עלות השחר to צאת הכוכבים; the [[gra|גר״א]] counts from sunrise to sunset, which makes his deadline later.',
    common: 'Most calendars print both. Many try to finish שמע by the מגן אברהם time, since it is [[deoraita|דאורייתא]], and rely on the גר״א when necessary. [[chabad|חב״ד]] follows the [[baal-hatanya|בעל התניא]]; many [[sefardim|ספרדים]] use the מגן אברהם time in [[zmaniyot|דקות זמניות]].',
    sources: ['mber12', 'sa58_1', 'ma58_1', 'mb58_4', 'gra459_2'] },

  { id: 'tefillah', slug: 'sof-zman-tefillah', he: 'סוף זמן תפילה', ops: [
    ['q_mga72', 'מגן אברהם · 72 min', '4 hours of a day from עלות השחר to צאת הכוכבים, 72 min each side', c => c.Z('M72', 4), 'f',
      'The [[magen-avraham|מגן אברהם]]’s day, as for קריאת שמע. Some are careful to finish [[shacharit|שחרית]] by it.'],
    ['q_mga16', 'מגן אברהם · 16.1°', '4 hours of a day from 16.1° to 16.1°', c => c.Z('M16', 4), 'f',
      'The [[magen-avraham|מגן אברהם]]’s day with degree-based עלות השחר and צאת הכוכבים.'],
    ['q_mga72z', 'מגן אברהם · 72 דקות זמניות', '4 hours, proportional 72 each side', c => c.Z('M72Z', 4), 'f',
      'The [[sefardim|ספרדי]] calculation of the מגן אברהם’s day in [[zmaniyot|דקות זמניות]].'],
    ['q_gra', 'גר״א', '4 hours of a day from sunrise to sunset', c => c.Z('GRA', 4), 'f',
      'The [[gra|גר״א]]’s day. This is the time most people work to: [[tefillah|תפילה]] is [[deoraita|דרבנן]], so the more lenient count is widely relied on.'],
    ['q_tanya', 'בעל התניא', '4 hours of a day from נץ אמיתי to שקיעה אמיתית', c => c.Z('TANYA', 4), 'f',
      'The [[baal-hatanya|בעל התניא]]’s count, followed by [[chabad|חב״ד]].']
  ],
    brief: 'The [[shacharit|שחרית]] [[amidah|עמידה]] should be said within the first four [[shaah-zmanit|שעות זמניות]]. After that, until [[chatzot|חצות]], it still counts [[bedieved|בדיעבד]].',
    about: 'The שחרית [[amidah|עמידה]] should be said by the end of the fourth [[shaah-zmanit|שעה זמנית]], following ר׳ יהודה in the [[mishnah|משנה]] (ברכות ד׳:א׳). Someone who missed it may still pray until [[chatzot|חצות]] and is rewarded for praying, though not for praying on time. The same four-hour mark is the last time to eat [[chametz|חמץ]] on [[erev|ערב]] פסח.',
    common: 'Most people work to the [[gra|גר״א]] time, and some are stringent for the [[magen-avraham|מגן אברהם]]. Because תפילה is [[deoraita|דרבנן]], the גר״א is more widely relied on here than for קריאת שמע.',
    sources: ['mber41', 'sa89_1', 'sa443_1'] },

  { id: 'chatzos', slug: 'chatzot-hayom', he: 'חצות היום', ops: [
    ['ch', 'Solar noon', 'Halfway between sunrise and sunset', c => c.noon, 'n',
      'Every opinion agrees: both the [[gra|גר״א]]’s and the [[magen-avraham|מגן אברהם]]’s days are centred on midday, so their midpoints coincide.']
  ],
    brief: 'Midday, halfway between sunrise and sunset. The last time for [[shacharit|שחרית]], and [[mincha|מנחה]] may begin half an hour later.',
    about: 'חצות היום is midday, halfway between sunrise and sunset. It is the last time for [[shacharit|שחרית]], even [[bedieved|בדיעבד]], and [[mincha|מנחה]] may begin half an hour later. On [[erev|ערב]] פסח, [[chametz|חמץ]] becomes forbidden by תורה law from midday.',
    common: 'Every opinion agrees on this time, apart from tiny differences in how noon is calculated.',
    sources: ['sa89_1', 'sa233_1', 'sa443_1'] },

  { id: 'minchaG', slug: 'mincha-gedolah', he: 'מנחה גדולה', ops: [
    ['mg_later', 'Later of ½ שעה זמנית or 30 min', 'Whichever is later: half a שעה זמנית or 30 clock minutes after midday', c => Math.max(c.Z('GRA', 6.5), c.noon + 30 * MIN), 'c',
      'The [[mishnah-berurah|משנה ברורה]] (233:1) explains that the afternoon [[tamid|תמיד]] could be brought from “half an hour after midday”. Some read this as half a [[shaah-zmanit|שעה זמנית]], others as 30 clock minutes; many calendars print whichever is later, so the time is valid by both.'],
    ['mg_gra', 'גר״א', '6½ שעות זמניות of a sunrise-to-sunset day', c => c.Z('GRA', 6.5), 'c',
      'Six and a half hours, as the [[gemara|גמרא]] (ברכות כ״ו ע״ב) and [[shulchan-aruch|שולחן ערוך]] (233:1) state, counted in [[shaah-zmanit|שעות זמניות]] of the [[gra|גר״א]]’s day — the [[rema|רמ״א]] there says all hours of the Sages are שעות זמניות.'],
    ['mg_30', '30 min after midday', '30 fixed minutes after midday', c => c.noon + 30 * MIN, 'c',
      'For those who read the “half hour” as fixed clock time. In summer it is earlier than half a שעה זמנית.'],
    ['mg_mga72', 'מגן אברהם · 72 min', '6½ hours of a day from עלות השחר to צאת הכוכבים', c => c.Z('M72', 6.5), 'c',
      'Counted in the [[magen-avraham|מגן אברהם]]’s day; a later, more stringent time.']
  ],
    brief: 'The earliest time to pray [[mincha|מנחה]]: half a [[shaah-zmanit|שעה זמנית]] after [[chatzot|חצות]].',
    about: '[[mincha|מנחה]] corresponds to the afternoon [[tamid|תמיד]] offering, which by תורה law could be brought from half an hour after midday, once the sun had clearly begun to decline. מנחה גדולה is therefore the earliest time מנחה may be prayed.',
    common: 'Many calendars print the later of half a [[shaah-zmanit|שעה זמנית]] or 30 clock minutes, so the time is never too early. In winter, half a שעה זמנית is shorter than 30 minutes.',
    sources: ['ber26bt', 'ber26bm', 'mb233_1', 'sa233_1'] },

  { id: 'minchaK', slug: 'mincha-ketanah', he: 'מנחה קטנה', ops: [
    ['mk_gra', 'גר״א', '9½ שעות זמניות of a sunrise-to-sunset day', c => c.Z('GRA', 9.5), 'c',
      'Nine and a half hours ([[gemara|גמרא]] ברכות כ״ו ע״ב, [[shulchan-aruch|שולחן ערוך]] 233:1) of the [[gra|גר״א]]’s day. The [[mishnah-berurah|משנה ברורה]] (233:1) calls this the main time for [[mincha|מנחה]] [[lechatchilah|לכתחילה]], since the daily [[tamid|תמיד]] was usually brought then; one who prays from מנחה גדולה has still fulfilled the obligation.'],
    ['mk_mga72', 'מגן אברהם · 72 min', '9½ hours of a day from עלות השחר to צאת הכוכבים', c => c.Z('M72', 9.5), 'c',
      'The same nine and a half hours, counted in the [[magen-avraham|מגן אברהם]]’s day.']
  ],
    brief: '2½ [[shaah-zmanit|שעות זמניות]] before the end of the day. According to many, the preferred time for [[mincha|מנחה]].',
    about: 'מנחה קטנה begins 2½ [[shaah-zmanit|שעות זמניות]] before the end of the day. Because the daily [[tamid|תמיד]] was usually offered then, many [[rishonim|ראשונים]] and the [[mishnah-berurah|משנה ברורה]] treat it as the preferred time to pray [[mincha|מנחה]].',
    common: 'The [[gra|גר״א]] calculation is standard. Many communities pray מנחה after מנחה קטנה when they can.',
    sources: ['ber26bm', 'mb233_1', 'sa233_1'] },

  { id: 'plag', slug: 'plag-hamincha', he: 'פלג המנחה', ops: [
    ['p_gra', 'גר״א', '10¾ שעות זמניות of a sunrise-to-sunset day', c => c.Z('GRA', 10.75), 'c',
      '“Eleven hours less a quarter” ([[gemara|גמרא]] ברכות כ״ו ע״ב, [[shulchan-aruch|שולחן ערוך]] 233:1) of the [[gra|גר״א]]’s day. The standard time for accepting שבת early (שולחן ערוך 263:4, 267:2).'],
    ['p_mga72', 'מגן אברהם · 72 min', '10¾ hours of a day from עלות השחר to צאת הכוכבים', c => c.Z('M72', 10.75), 'c',
      'Counted in the [[magen-avraham|מגן אברהם]]’s day. It is later, so it is the stringent choice when using פלג המנחה to start שבת or [[maariv|ערבית]] early.'],
    ['p_mga16', 'מגן אברהם · 16.1°', '10¾ hours of a 16.1°-to-16.1° day', c => c.Z('M16', 10.75), 'c',
      'The [[magen-avraham|מגן אברהם]]’s count with degree-based עלות השחר and צאת הכוכבים.']
  ],
    brief: '1¼ [[shaah-zmanit|שעות זמניות]] before the end of the day: the earliest time to accept שבת and light candles, and to pray [[maariv|ערבית]] for those who follow ר׳ יהודה.',
    about: 'פלג המנחה is 1¼ [[shaah-zmanit|שעות זמניות]] before the end of the day. ר׳ יהודה holds that [[mincha|מנחה]] ends here and [[maariv|ערבית]] may begin; the חכמים hold that מנחה continues until evening. Since the [[gemara|גמרא]] left the question open, one may follow either view, as long as one is consistent. פלג המנחה is also the earliest time to accept שבת and light candles.',
    common: 'The [[gra|גר״א]] time is the one usually printed, especially for early שבת in summer. Some calendars also print the [[magen-avraham|מגן אברהם]] time.',
    sources: ['mber41', 'ber26bp', 'ber27a', 'sa233_1', 'sa263_4', 'sa267_2'] },

  { id: 'shkiah', slug: 'shkiah', he: 'שקיעה', ops: [
    ['k_sea', 'Sea level', 'Sunset over a flat, sea-level horizon', c => c.ss, 'f',
      'When the sun disappears below a level horizon. Nearly all communities treat this as the start of [[bein-hashmashot|בין השמשות]] for the restrictions of שבת, following the [[geonim|גאונים]] and the [[gra|גר״א]] (see [[mishnah-berurah|משנה ברורה]] 261:23).'],
    ['k_elev', 'Elevation adjusted', 'Sunset as seen from your elevation', c => c.ssE, 'f',
      'Later on high ground, where the sun stays visible longer. Some calendars for hill towns use the visible sunset; most halachic calendars use sea level.']
  ],
    brief: 'Sunset. [[bein-hashmashot|בין השמשות]] begins, and with it the restrictions of שבת and [[yom-tov|יום טוב]].',
    about: 'שקיעה is sunset. It begins [[bein-hashmashot|בין השמשות]], twilight of doubtful status. The restrictions of שבת and [[yom-tov|יום טוב]] apply from sunset, and [[mincha|מנחה]] should ideally be finished before it. The [[gemara|גמרא]] describes two stages of sunset: the [[geonim|גאונים]] and the [[gra|גר״א]] treat our visible sunset as the start of בין השמשות, while [[rabbeinu-tam|רבינו תם]] places it much later.',
    common: 'Almost all communities treat visible sunset as the start of שבת restrictions, whichever view they follow for when שבת ends.',
    sources: ['shab34b', 'sa261_1', 'sa261_2', 'mb261_23'] },

  { id: 'candles', slug: 'hadlakat-nerot', he: 'הדלקת נרות', single: true, special: true, ops: [
    ['c18', '18 minutes', '18 minutes before sunset', c => c.ss - 18 * MIN, 'f',
      'The widespread custom. It is commonly explained as one [[mil|מיל]] (18 minutes) of [[tosefet-shabbat|תוספת שבת]], ensuring the candles are lit well before [[bein-hashmashot|בין השמשות]].'],
    ['c20', '20 minutes', '20 minutes before sunset', c => c.ss - 20 * MIN, 'f', 'A local custom in some cities.'],
    ['c22', '22 minutes', '22 minutes before sunset', c => c.ss - 22 * MIN, 'f', 'A local custom in some cities.'],
    ['c30', '30 minutes', '30 minutes before sunset', c => c.ss - 30 * MIN, 'f', 'The custom of Haifa and some other cities.'],
    ['c40', '40 minutes', '40 minutes before sunset', c => c.ss - 40 * MIN, 'f',
      'The long-standing custom of Jerusalem, usually explained as extra caution and generous [[tosefet-shabbat|תוספת שבת]].']
  ],
    brief: 'שבת and [[yom-tov|יום טוב]] candles are lit before sunset, adding [[tosefet-shabbat|תוספת שבת]]. How early depends on your city’s custom.',
    about: 'שבת candles are lit before sunset. Adding time to שבת ([[tosefet-shabbat|תוספת שבת]]) is a [[mitzvah|מצוה]], and lighting early keeps people well away from desecrating שבת at the last minute. On the second night of [[yom-tov|יום טוב]], or when יום טוב follows שבת, candles are lit only after nightfall, from an existing flame.',
    common: 'Most communities light 18 minutes before sunset; Jerusalem lights 40 minutes before, and Haifa 30. Follow your own city’s custom. Times here use sea-level sunset.',
    sources: ['yoma81b', 'sa261_2', 'sa263_4', 'mb261_23'] },

  { id: 'tzeis', slug: 'tzeit-hakochavim', he: 'צאת הכוכבים', ops: [
    ['t13_5', 'גאונים · 13.5 min', '¾ מיל (13.5 minutes) after sunset', c => c.ss + 13.5 * MIN, 'c',
      'The [[geonim|גאונים]] and the [[gra|גר״א]] hold that [[bein-hashmashot|בין השמשות]] lasts ¾ [[mil|מיל]] after sunset, after which it is night ([[mishnah-berurah|משנה ברורה]] 261:23). With an 18-minute מיל that is 13½ minutes in Jerusalem at the equinox; in practice it is relied on mainly for rabbinic matters.'],
    ['t13_5z', 'גאונים · 13.5 דקות זמניות', '13.5 proportional minutes after sunset', c => c.ss + 0.225 * c.hGra, 'c',
      'The same ¾ מיל counted in [[zmaniyot|דקות זמניות]] — [[ovadia|הרב עובדיה יוסף]]’s צאת הכוכבים for most purposes.'],
    ['t6', '6°', 'Sun 6° below the horizon', c => c.dusk(6), 'c',
      'The [[baal-hatanya|בעל התניא]]’s צאת הכוכבים, used by [[chabad|חב״ד]].'],
    ['t7_083', '7.083°', 'Sun 7.083° (7°5′) below the horizon', c => c.dusk(7.083), 'c',
      'A calculation of when three medium stars appear — the [[gemara|גמרא]]’s definition (שבת ל״ה ע״ב). Widely used in American calendars for weekday matters.'],
    ['t8_5', '8.5°', 'Sun 8.5° below the horizon', c => c.dusk(8.5), 'c',
      'When three small stars are visible, the standard the [[shulchan-aruch|שולחן ערוך]] (293:2) requires before ending שבת. Associated with the calculations of ר׳ מאיר פוזן (אור מאיר) and widely used in Israel and Europe.'],
    ['t40', '40 minutes', '40 fixed minutes after sunset', c => c.ss + 40 * MIN, 'c',
      'Close to the times many Israeli calendars give for the end of שבת. Used by some as a simple fixed time.'],
    ['t42', '42 minutes', '42 fixed minutes after sunset', c => c.ss + 42 * MIN, 'c',
      'Used by some communities as a fixed approximation of three small stars.'],
    ['t50', '50 minutes', '50 fixed minutes after sunset', c => c.ss + 50 * MIN, 'c',
      '[[moshe-feinstein|ר׳ משה פיינשטיין]] ruled that in New York שבת ends 50 minutes after sunset, while praising those who wait 72.'],
    ['t72', 'רבינו תם · 72 min', '72 fixed minutes after sunset', c => c.ss + 72 * MIN, 'c',
      '[[rabbeinu-tam|רבינו תם]] reads the [[gemara|גמרא]]’s four מילין from sunset to צאת הכוכבים (פסחים צ״ד ע״א) together with שבת ל״ד–ל״ה as two “sunsets”: [[bein-hashmashot|בין השמשות]] begins only 3¼ מילין after visible sunset, and night falls at four מילין — 72 minutes. The [[shulchan-aruch|שולחן ערוך]] (261:2) rules this way, and many [[sefardim|ספרדים]] and [[chassidim|חסידים]] wait for it before ending שבת.'],
    ['t72z', 'רבינו תם · 72 דקות זמניות', '72 proportional minutes after sunset', c => c.ss + 1.2 * c.hGra, 'c',
      '[[rabbeinu-tam|רבינו תם]] counted in [[zmaniyot|דקות זמניות]]; used by [[ovadia|הרב עובדיה יוסף]] for ending שבת as a [[chumra|חומרא]].'],
    ['t16_1', 'רבינו תם · 16.1°', 'Sun 16.1° below the horizon', c => c.dusk(16.1), 'c',
      '[[rabbeinu-tam|רבינו תם]] converted to degrees, like 16.1° for עלות השחר. Noticeably later in summer and far from Israel.']
  ],
    brief: 'Nightfall, when three stars are visible. The new date begins, the evening [[kriat-shema|קריאת שמע]] may be said, fasts end, and — with the opinion you choose for it — שבת and [[yom-tov|יום טוב]] end.',
    about: 'Night begins when three medium stars are visible. The new date begins at צאת הכוכבים, the evening [[kriat-shema|קריאת שמע]] is said, fasts end, and שבת and [[yom-tov|יום טוב]] end ([[motzaei-shabbat|מוצאי שבת]]). Because stars are hard to tell apart, the [[shulchan-aruch|שולחן ערוך]] requires waiting for three small stars close together before ending שבת. The [[geonim|גאונים]] place nightfall a short time after sunset; [[rabbeinu-tam|רבינו תם]] holds that it is 72 minutes after sunset, four [[mil|מילין]]. Many therefore use one צאת הכוכבים for weekday matters and a later one for the end of שבת, and some use an earlier one for the end of fasts — choose those below.',
    common: 'For everyday matters most use a degree-based time of about 7°–8.5°. For the end of שבת, times range from about 40 minutes after sunset (Israel) to 50 minutes (New York) and 72 minutes ([[rabbeinu-tam|רבינו תם]]); many [[chassidim|חסידים]] and [[sefardim|ספרדים]] wait for רבינו תם.',
    sources: ['shab35b', 'pes94a', 'sa235_1', 'sa293_2', 'sa261_2', 'mb261_23'] },

  { id: 'chanukah', slug: 'ner-chanukah', he: 'הדלקת נר חנוכה', single: true, special: true, ops: [
    ['cn_ss', 'בשקיעה', 'At sunset', c => c.ss, 'n',
      'Many [[rishonim|ראשונים]] read the [[gemara|גמרא]]’s “משתשקע החמה” as the beginning of sunset, and the [[gra|גר״א]] lit before [[maariv|מעריב]] (see [[mishnah-berurah|משנה ברורה]] 672:1). Lighting at sunset is the common practice in Israel and of [[chabad|חב״ד]].'],
    ['cn_tz', 'בצאת הכוכבים', 'At nightfall, by your chosen צאת הכוכבים', c => c.tzP(), 'c',
      'The [[shulchan-aruch|שולחן ערוך]] (672:1) says to light “at the end of sunset”, which the [[mishnah-berurah|משנה ברורה]] explains as צאת הכוכבים, when people pass by and see the lights ([[pirsumei-nisa|פרסומי ניסא]]). Common among אשכנזים outside Israel.'],
    ['cn_plag', 'מפלג המנחה', 'From פלג המנחה (גר״א), when you will be busy later', c => c.Z('GRA', 10.75), 'c',
      'The שולחן ערוך (672:1) brings a view (“יש מי שאומר”) that one who will be busy may light from פלג המנחה, provided there is enough oil to burn until half an hour after nightfall.']
  ],
    brief: 'The [[chanukah|חנוכה]] lights are lit at nightfall or sunset, depending on custom, and should burn at least half an hour into the night. ערב שבת and [[motzaei-shabbat|מוצאי שבת]] have times of their own.',
    about: 'The [[gemara|גמרא]] (שבת כ״א ע״ב) says the [[mitzvah|מצוה]] is “from when the sun sets until the foot is gone from the marketplace” — about half an hour, while people are still about to see the lights ([[pirsumei-nisa|פרסומי ניסא]]). If that time passes, one may still light all night [[bedieved|בדיעבד]] while the household is awake. This page covers the weekday nights. On [[erev|ערב]] שבת and [[motzaei-shabbat|מוצאי שבת]] the lights are lit at different times, with customs of their own — each has its own page, linked below.',
    common: 'In Israel most light at sunset; outside Israel many אשכנזים light at צאת הכוכבים. Whatever the time, make sure the lights burn at least half an hour after צאת הכוכבים. Shown on the weekday nights of [[chanukah|חנוכה]].',
    sources: ['shab21b', 'sa672_1', 'mb672_1', 'sa672_2'] },

  { id: 'chanukahFri', slug: 'ner-chanukah-erev-shabbat', he: 'נר חנוכה בערב שבת', single: true, special: true, ops: [
    ['cf_cand', 'סמוך להדלקת נרות שבת', 'Shortly before your שבת candles — the time shown is your candle-lighting time, by which they must be lit', c => c.cand(), 'f',
      'The usual practice. The [[shulchan-aruch|שולחן ערוך]] (679:1) has the חנוכה lights lit first and the שבת candles straight after, and the [[mishnah-berurah|משנה ברורה]] (679:2) says it is best to pray מנחה before lighting. Lighting as late as possible also means the lights are still burning well into the night.'],
    ['cf_plag', 'מפלג המנחה', 'From פלג המנחה (your chosen פלג), the earliest time', c => c.plagP(), 'c',
      'The earliest time allowed: the [[mishnah-berurah|משנה ברורה]] (679:2) limits lighting “while it is still broad day” to after [[plag|פלג המנחה]], as in 672:1. For when you must light early — for example, before going out — with more oil, so that the lights last until half an hour after צאת הכוכבים.']
  ],
    brief: 'On [[erev|ערב]] שבת the [[chanukah|חנוכה]] lights are lit before the שבת candles — never after them, and not before [[plag|פלג המנחה]]. Pray מנחה first if possible, and use enough oil, or long enough candles, to burn until half an hour after צאת הכוכבים.',
    about: 'Once the שבת candles are lit, שבת has begun and no fire may be lit, so on [[erev|ערב]] שבת the [[chanukah|חנוכה]] lights come first and the שבת candles straight after ([[shulchan-aruch|שולחן ערוך]] 679:1). They are lit while it is still day, and the [[rema|רמ״א]] says the usual ברכות are said, but not before [[plag|פלג המנחה]], an hour and a quarter before night. Because they are lit early, they need more oil than on a weekday: enough to burn until at least half an hour after צאת הכוכבים. The usual small candles often do not last that long, so use larger candles or more oil, or at least make sure one light lasts ([[mishnah-berurah|משנה ברורה]] 679:2). The [[acharonim|אחרונים]] write that it is best to pray מנחה first and then light.',
    common: 'Most pray מנחה early and light shortly before the שבת candles. Shown on the ערב שבת of [[chanukah|חנוכה]], with the window from פלג המנחה to your candle-lighting time.',
    sources: ['sa679_1', 'mb679_2', 'sa672_1', 'mb672_1'] },

  { id: 'chanukahSat', slug: 'ner-chanukah-motzaei-shabbat', he: 'נר חנוכה במוצאי שבת', single: true, special: true, ops: [
    ['cs_first', 'נר חנוכה ואחר כך הבדלה', 'After שבת ends: light first, then make הבדלה', c => c.mz(), 'c',
      'The [[shulchan-aruch|שולחן ערוך]] (681:2): in [[beit-knesset|בית כנסת]] the lights are lit before [[havdalah|הבדלה]], and the [[rema|רמ״א]] adds that the same applies at home. Delaying the departure of שבת is better, and lighting publicises the miracle ([[mishnah-berurah|משנה ברורה]] 681:2).'],
    ['cs_havdala', 'הבדלה ואחר כך נר חנוכה', 'After שבת ends: make הבדלה first, then light', c => c.mz(), 'c',
      'The ט״ז and other [[acharonim|אחרונים]] hold that הבדלה, the more frequent [[mitzvah|מצוה]], comes first, since the more frequent comes first. The [[mishnah-berurah|משנה ברורה]] (681:3) says that at home either order is acceptable, while in בית כנסת the lights are always lit first.']
  ],
    brief: 'On [[motzaei-shabbat|מוצאי שבת]] the [[chanukah|חנוכה]] lights are lit only after שבת ends — after אתה חוננתנו in ערבית, or after saying ברוך המבדיל בין קודש לחול. A separate flame is used for [[havdalah|הבדלה]].',
    about: 'No fire may be lit until שבת is over, so on [[motzaei-shabbat|מוצאי שבת]] the [[chanukah|חנוכה]] lights are lit only after the time you use for the end of שבת (chosen on the צאת הכוכבים page), having said אתה חוננתנו in ערבית, or else ברוך המבדיל בין קודש לחול, as the [[mishnah-berurah|משנה ברורה]] writes (681:2). In [[beit-knesset|בית כנסת]] they are lit before [[havdalah|הבדלה]]. At home the [[rema|רמ״א]] says the same, but the ט״ז holds that הבדלה comes first; the משנה ברורה says either is acceptable — choose your family’s custom below. The חנוכה lights may not be used for anything, so they cannot serve as the הבדלה flame ([[shulchan-aruch|שולחן ערוך]] 681:1). As every night, they should burn for at least half an hour.',
    common: 'In בית כנסת the lights are always lit before הבדלה. At home both orders are common; follow your family’s custom. Shown on [[motzaei-shabbat|מוצאי שבת]] of [[chanukah|חנוכה]], at your מוצאי שבת time.',
    sources: ['sa681_1', 'sa681_2', 'mb681_2', 'mb681_3'] },

  { id: 'chatzosL', slug: 'chatzot-halailah', he: 'חצות הלילה', ops: [
    ['cl', 'Midpoint of the night', 'Halfway between sunset and the next sunrise', c => (c.ss + c.srNext) / 2, 'f',
      'Halfway between sunset and the following sunrise, matching how [[chatzot|חצות]] of the day is defined. Some use 12 hours after midday instead; the difference is small.']
  ],
    brief: 'Midnight, halfway between sunset and sunrise. The deadline [[lechatchilah|לכתחילה]] for the evening [[kriat-shema|קריאת שמע]], and for the [[afikoman|אפיקומן]] on ליל הסדר.',
    about: 'חצות הלילה is midnight, halfway between sunset and sunrise. It is the deadline [[lechatchilah|לכתחילה]] for the evening [[kriat-shema|קריאת שמע]] and [[maariv|ערבית]], and for eating the [[afikoman|אפיקומן]] on ליל הסדר. Some say [[tikkun-chatzot|תיקון חצות]] after midnight.',
    common: 'Most calendars give the midpoint between sunset and sunrise, almost exactly 12 hours after midday.',
    sources: ['sa235_3', 'sa477_1'] }
];
const CAT = Object.fromEntries(CATS.map(c => [c.id, c]));
const BYSLUG = Object.fromEntries(CATS.map(c => [c.slug, c]));
const OP = {}; CATS.forEach(c => c.ops.forEach(o => OP[o[0]] = { id: o[0], short: o[1], desc: o[2], fn: o[3], r: o[4], who: o[5], cat: c }));
const CAL_SOURCES = ['rambam7_1', 'sa550_3', 'sa686_2', 'sa496_1'];

const PRESETS = {
  israel: { name: 'Common in Israel', motzash: 't8_5', sel: { alos: ['a16_1'], misheyakir: ['m11_5'], netz: ['n_sea'], shema: ['s_mga72', 's_gra'], tefillah: ['q_gra'], chatzos: ['ch'], minchaG: ['mg_later'], minchaK: [], plag: ['p_gra'], shkiah: ['k_sea'], tzeis: ['t8_5'], chatzosL: [], chanukah: ['cn_ss'] } },
  diaspora: { name: 'Common in America / Europe', motzash: 't50', sel: { alos: ['a72'], misheyakir: ['m11'], netz: ['n_sea'], shema: ['s_mga72', 's_gra'], tefillah: ['q_gra'], chatzos: ['ch'], minchaG: ['mg_later'], minchaK: [], plag: ['p_gra'], shkiah: ['k_sea'], tzeis: ['t7_083'], chatzosL: [], chanukah: ['cn_tz'] } },
  sefardi: { name: 'ספרדי (ילקוט יוסף)', motzash: 't72z', sel: { alos: ['a72z'], misheyakir: ['m11_5'], netz: ['n_sea'], shema: ['s_mga72z', 's_gra'], tefillah: ['q_gra'], chatzos: ['ch'], minchaG: ['mg_gra'], minchaK: ['mk_gra'], plag: ['p_gra'], shkiah: ['k_sea'], tzeis: ['t13_5z'], chatzosL: [], chanukah: ['cn_ss'] } },
  chabad: { name: 'בעל התניא (חב״ד)', motzash: 't8_5', sel: { alos: ['a16_1'], misheyakir: ['m10_2'], netz: ['n_sea'], shema: ['s_tanya'], tefillah: ['q_tanya'], chatzos: ['ch'], minchaG: ['mg_gra'], minchaK: [], plag: ['p_gra'], shkiah: ['k_sea'], tzeis: ['t6'], chatzosL: ['cl'], chanukah: ['cn_ss'] } },
  all: { name: 'Everything', sel: Object.fromEntries(CATS.filter(c => !c.single).map(c => [c.id, c.ops.map(o => o[0])])) }
};
const MOTZASH_MAP = { h8_5: 't8_5', h7_083: 't7_083', h40: 't40', h42: 't42', h50: 't50', h72: 't72', h72z: 't72z' };

/* ===== Dictionary: [slug, Hebrew term, explanation, related zman] ===== */
const DICT = [
  ['afikoman', 'אפיקומן', 'The last piece of מצה eaten at the end of the סדר meal on ליל הסדר, ideally before [[chatzot|חצות]] of the night.'],
  ['alot-hashachar', 'עלות השחר', 'Dawn: the first light in the east, and the start of the halachic day.', 'alos'],
  ['amah', 'אמה (אמות)', 'A cubit, roughly 48–58 cm depending on the opinion. Four אמות are about two metres.'],
  ['amidah', 'עמידה', 'The central prayer of every service, said standing; also called שמונה עשרה, and often simply [[tefillah|תפילה]].'],
  ['acharonim', 'אחרונים', 'The halachic authorities after the [[shulchan-aruch|שולחן ערוך]] (from the 16th century on).'],
  ['baal-hatanya', 'בעל התניא', 'ר׳ שניאור זלמן מלאדי (1745–1812), founder of [[chabad|חב״ד]] and author of the תניא and the שולחן ערוך הרב. The [[chabad|חב״ד]] community calculates זמנים by his rulings.'],
  ['bedieved', 'בדיעבד', 'After the fact: what is acceptable once something has already been done, as opposed to [[lechatchilah|לכתחילה]], the ideal way.'],
  ['bein-hashmashot', 'בין השמשות', 'The twilight between [[shkiah|שקיעה]] and [[tzeit|צאת הכוכבים]], whose status as day or night is in doubt; the stringencies of both apply.'],
  ['beit-knesset', 'בית כנסת', 'A synagogue.'],
  ['bedikat-chametz', 'בדיקת חמץ', 'The search for [[chametz|חמץ]] by candlelight at the start of the night of י״ד ניסן, right after צאת הכוכבים.'],
  ['berachah', 'ברכה', 'A blessing, such as the one said before putting on a [[tallit|טלית]] or [[tefillin|תפילין]].'],
  ['biur-chametz', 'ביעור חמץ', 'Destroying [[chametz|חמץ]] on [[erev|ערב]] פסח. One may eat חמץ until the end of the fourth [[shaah-zmanit|שעה זמנית]] and must be destroyed by the end of the fifth; from [[chatzot|חצות]] it is forbidden by תורה law.'],
  ['chabad', 'חב״ד', 'The חסידות movement founded by the [[baal-hatanya|בעל התניא]], which follows his calculations for זמנים.'],
  ['chagim', 'חגים', 'The festivals: ראש השנה, יום כיפור, סוכות, פסח and שבועות, and in a broader sense [[chanukah|חנוכה]] and פורים.'],
  ['chametz', 'חמץ', 'Leavened grain products, which are forbidden on פסח.'],
  ['chanukah', 'חנוכה', 'The eight-day festival from כ״ה כסלו commemorating the rededication of the Temple, celebrated by lighting lights each night.', 'chanukah'],
  ['chassidim', 'חסידים', 'Followers of the חסידות movement founded by the בעל שם טוב in the 18th century. Many follow [[rabbeinu-tam|רבינו תם]] for the end of שבת.'],
  ['chatzot', 'חצות', 'The midpoint of the day or of the night.', 'chatzos'],
  ['chol-hamoed', 'חול המועד', 'The intermediate days of פסח and סוכות, between the first and last days of [[yom-tov|יום טוב]].'],
  ['chumra', 'חומרא', 'A stringency: following a stricter view than the law requires, to satisfy more opinions.'],
  ['deoraita', 'דאורייתא / דרבנן', 'Whether an obligation comes from the תורה itself (דאורייתא) or from the Rabbis (דרבנן). In cases of doubt, הלכה is stricter with תורה-level obligations.'],
  ['erev', 'ערב', 'The day before שבת or a festival, as in ערב שבת or ערב פסח.'],
  ['gemara', 'גמרא', 'The Talmud: the discussion of the [[mishnah|משנה]] by the אמוראים, completed around 500 CE. זמנים are mostly discussed in מסכתות ברכות, פסחים and שבת.'],
  ['geonim', 'גאונים', 'The heads of the Babylonian academies (c. 600–1040). In זמנים, “the גאונים” refers to the view that night falls shortly after sunset.'],
  ['gra', 'גר״א', 'The גאון of Vilna, ר׳ אליהו מווילנא (1720–1797). In זמנים, he counts the day from sunrise to sunset.'],
  ['hadlakat-nerot', 'הדלקת נרות', 'Lighting candles to welcome שבת or [[yom-tov|יום טוב]].', 'candles'],
  ['halachah', 'הלכה', 'Jewish law and practice.'],
  ['havdalah', 'הבדלה', 'The blessings over wine, spices and fire that mark the end of שבת or [[yom-tov|יום טוב]].'],
  ['kriat-shema', 'קריאת שמע', 'Saying the שמע (“Hear, O Israel”), a תורה obligation every morning and evening.', 'shema'],
  ['lechatchilah', 'לכתחילה', 'The ideal way to do something from the outset, as opposed to [[bedieved|בדיעבד]].'],
  ['levush', 'לבוש', 'The halachic code of ר׳ מרדכי יפה (16th century). In זמנים he agrees with the [[gra|גר״א]] that the day runs from sunrise to sunset.'],
  ['lulav', 'לולב (ארבעה מינים)', 'The palm branch, taken with the אתרוג, הדסים and ערבות each day of סוכות except שבת — by day, from הנץ החמה.'],
  ['megillah', 'מגילה', 'מגילת אסתר, read on פורים at night and again by day.'],
  ['luach', 'לוח (לוחות)', 'A printed calendar of זמנים and festivals, usually for a particular city or community.'],
  ['maariv', 'מעריב / ערבית', 'The evening prayer service.'],
  ['magen-avraham', 'מגן אברהם', 'A major commentary on the אורח חיים section of the [[shulchan-aruch|שולחן ערוך]] by ר׳ אברהם גומבינר (17th century, Poland). In זמנים, he counts the day from עלות השחר to צאת הכוכבים.'],
  ['melachah', 'מלאכה', 'The categories of creative work forbidden on שבת and [[yom-tov|יום טוב]].'],
  ['mil', 'מיל (מילין)', 'A distance of 2,000 [[amah|אמות]]. The [[gemara|גמרא]] measures time by how long it takes to walk one: 18, 22.5 or 24 minutes, depending on the opinion.'],
  ['mincha', 'מנחה', 'The afternoon prayer service, corresponding to the afternoon [[tamid|תמיד]] offering.'],
  ['mishnah', 'משנה', 'The first written compilation of the תורה שבעל פה, edited by ר׳ יהודה הנשיא around 200 CE.'],
  ['mishnah-berurah', 'משנה ברורה', 'The חפץ חיים’s commentary on אורח חיים (published 1884–1907), the standard reference for אשכנזי practice.'],
  ['misheyakir', 'משיכיר', 'When there is enough light to recognise an acquaintance at four [[amah|אמות]]: the earliest time for [[tallit|טלית]] and [[tefillin|תפילין]].', 'misheyakir'],
  ['mitzvah', 'מצוה (מצוות)', 'A commandment of the תורה or the Rabbis.'],
  ['molad', 'מולד', 'The calculated moment of the new moon, used to fix the start of each Hebrew month and year.'],
  ['moshe-feinstein', 'ר׳ משה פיינשטיין', 'A leading פוסק in America (1895–1986), author of אגרות משה.'],
  ['motzaei-shabbat', 'מוצאי שבת', 'The night after שבת ends. Its time is the צאת הכוכבים you choose for the end of שבת and [[yom-tov|יום טוב]].', 'tzeis'],
  ['netz', 'הנץ החמה', 'Sunrise: when the top of the sun appears over the horizon.', 'netz'],
  ['omer', 'ספירת העומר', 'Counting the 49 days from the second night of פסח until שבועות, each night after nightfall.'],
  ['ovadia', 'הרב עובדיה יוסף', 'ספרדי Chief Rabbi of Israel (1920–2013), whose rulings are collected in ילקוט יוסף. He calculates many זמנים in [[zmaniyot|דקות זמניות]].'],
  ['parsah', 'פרסה (פרסאות)', 'A distance of four [[mil|מילין]]. The [[gemara|גמרא]] says an average person walks ten פרסאות in a day.'],
  ['pirsumei-nisa', 'פרסומי ניסא', 'Publicising the miracle: the reason [[chanukah|חנוכה]] lights are lit where and when people will see them.'],
  ['plag', 'פלג המנחה', '1¼ [[shaah-zmanit|שעות זמניות]] before the end of the day, halfway through the מנחה קטנה period.', 'plag'],
  ['poskim', 'פוסקים', 'Halachic decisors: the authorities whose rulings determine practice.'],
  ['rabbeinu-tam', 'רבינו תם', 'ר׳ יעקב בן מאיר (12th century, France), a grandson of רש״י. He holds that night falls 72 minutes after sunset.'],
  ['rambam', 'רמב״ם', 'ר׳ משה בן מימון (1138–1204), author of the משנה תורה, which includes the rules of the fixed calendar.'],
  ['rema', 'רמ״א', 'ר׳ משה איסרליש (16th century, Kraków), whose glosses on the [[shulchan-aruch|שולחן ערוך]] record אשכנזי practice.'],
  ['rishonim', 'ראשונים', 'The rabbinic authorities of roughly the 11th to 15th centuries, before the [[shulchan-aruch|שולחן ערוך]].'],
  ['rosh-chodesh', 'ראש חודש', 'The first day of a Hebrew month. When the previous month has 30 days, its 30th day is also ראש חודש.'],
  ['sefardim', 'ספרדים ואשכנזים', 'Jews whose traditions come from Spain, North Africa and the Middle East (ספרדים), and from Central and Eastern Europe (אשכנזים). Their customs for זמנים sometimes differ.'],
  ['shaah-zmanit', 'שעה זמנית (שעות זמניות)', 'A twelfth of the day, whatever its length. Most daytime זמנים are counted in these hours.'],
  ['shacharit', 'שחרית', 'The morning prayer service.'],
  ['shofar', 'שופר', 'The ram’s horn blown on ראש השנה — a daytime mitzvah, from הנץ החמה.'],
  ['shkiah', 'שקיעה', 'Sunset: when the top of the sun drops below the horizon.', 'shkiah'],
  ['shulchan-aruch', 'שולחן ערוך', 'ר׳ יוסף קארו’s code of Jewish law (first printed 1565), with the [[rema|רמ״א]]’s glosses for אשכנזים. Its section אורח חיים is the one on daily life, prayer, שבת and festivals.'],
  ['sukkah', 'סוכה', 'The temporary booth lived in during סוכות. On the first night, eating in it is an obligation, after צאת הכוכבים.'],
  ['taanit', 'תענית / צום', 'A fast day. Minor fasts run from עלות השחר to צאת הכוכבים, while יום כיפור and תשעה באב run from sunset to צאת הכוכבים the next day.'],
  ['tallit', 'טלית / ציצית', 'A four-cornered garment with ציצית, worn during morning prayers.'],
  ['tamid', 'תמיד', 'The communal offering brought in the Temple every morning and afternoon.'],
  ['temimot', 'תמימות', '“Complete”: the תורה requires seven complete weeks of [[omer|ספירת העומר]], so on the first night of שבועות the חג is not accepted before צאת הכוכבים.'],
  ['tefillah', 'תפילה', 'Prayer, and specifically the [[amidah|עמידה]].', 'tefillah'],
  ['tefillin', 'תפילין', 'Leather boxes containing תורה passages, worn on the arm and head during weekday morning prayers.'],
  ['tikkun-chatzot', 'תיקון חצות', 'Prayers mourning the destruction of the Temple, said after midnight.'],
  ['tosefet-shabbat', 'תוספת שבת', 'Adding time to שבת and [[yom-tov|יום טוב]] by beginning before sunset and ending after nightfall.'],
  ['tzeit', 'צאת הכוכבים', 'Nightfall: when three stars are visible and the next halachic date begins. It also marks the end of שבת and [[yom-tov|יום טוב]].', 'tzeis'],
  ['vatikin', 'ותיקין', '“The devout”: those who time [[shacharit|שחרית]] so that the [[amidah|עמידה]] begins exactly at sunrise.'],
  ['yom-tov', 'יום טוב', 'A festival day on which [[melachah|מלאכה]] is forbidden as on שבת, except for some food preparation.'],
  ['yom-tov-sheni', 'יום טוב שני של גלויות', 'The second day of [[yom-tov|יום טוב]] kept outside Israel.'],
  ['zman', 'זמן (זמנים)', 'A halachic time of day that sets when a [[mitzvah|מצוה]] may or must be done.'],
  ['zmaniyot', 'דקות זמניות', 'Proportional minutes: a sixtieth of a [[shaah-zmanit|שעה זמנית]], longer than a clock minute in summer and shorter in winter.']
].map(([slug, he, def, see]) => ({ slug, he, def, see }));
const DICTMAP = Object.fromEntries(DICT.map(d => [d.slug, d]));

/* ===== Fasts and festivals: which times matter, and why =====
   slug (route #moed-<slug>), Hebrew name, the times shown on the site, explanation, sources */
const MOADIM = [
  { slug: 'taanit', he: 'צומות', times: [
      'תחילת הצום — [[alot-hashachar|עלות השחר]], using the opinion you choose for fasts on the עלות השחר page',
      'סוף הצום — [[tzeit|צאת הכוכבים]], using the opinion you choose for fasts on the צאת הכוכבים page'],
    about: 'צום גדליה, עשרה בטבת, תענית אסתר and שבעה עשר בתמוז — and תענית בכורות on ערב פסח — begin at dawn and end at nightfall. Eating before dawn is allowed only if you have not gone to sleep for the night, or stipulated before sleeping that you would. A fast that falls on שבת moves to Sunday; תענית אסתר moves back to Thursday instead, and so does תענית בכורות when ערב פסח is שבת. Only עשרה בטבת can fall on Friday; it is kept until צאת הכוכבים, into שבת.',
    sources: ['sa564_1', 'sa550_3', 'sa686_2', 'sa470_1'] },
  { slug: 'tisha-bav', he: 'תשעה באב', times: [
      'תחילת הצום — [[shkiah|שקיעה]] the evening before; the last meal must end before sunset',
      '[[chatzot|חצות היום]] — the קינות end shortly before; from חצות many sit on a normal seat, and [[tallit|טלית]] and [[tefillin|תפילין]] are worn at [[mincha|מנחה]]',
      'סוף הצום — [[tzeit|צאת הכוכבים]], using your choice for fasts'],
    about: 'תשעה באב is a full fast from sunset to nightfall, and its [[bein-hashmashot|בין השמשות]] is already forbidden. When the ninth of אב falls on שבת, the fast is postponed to Sunday: it begins at sunset on שבת; at [[motzaei-shabbat|מוצאי שבת]] only the ברכה over the flame is said, and [[havdalah|הבדלה]] over a cup is made after the fast.',
    sources: ['sa553_2', 'sa559_3', 'mb559_12', 'sa555_1', 'sa556_1', 'sa550_3'] },
  { slug: 'yom-kippur', he: 'יום כיפור', times: [
      '[[hadlakat-nerot|הדלקת נרות]] — before sunset, with your city’s custom',
      'תחילת הצום — before [[shkiah|שקיעה]], adding [[tosefet-shabbat|תוספת]]',
      'מוצאי יום כיפור — the צאת הכוכבים you chose for [[motzaei-shabbat|מוצאי שבת]]'],
    about: 'The fast begins before sunset: the last meal must finish early enough to add some time to the holy day. It ends at nightfall, with the same margin as the end of שבת.',
    sources: ['yoma81b', 'sa608_1', 'sa261_2'] },
  { slug: 'rosh-hashanah', he: 'ראש השנה', times: [
      '[[hadlakat-nerot|הדלקת נרות]] — first night before sunset; second night only after [[tzeit|צאת הכוכבים]], from an existing flame',
      '[[shofar|שופר]] — by day, from [[netz|הנץ החמה]] (or [[bedieved|בדיעבד]] from עלות השחר); not on שבת'],
    about: 'ראש השנה is two days everywhere, in Israel too. Because the second day is a continuation of the first, its candles and preparations wait until the first day has ended.',
    sources: ['sa588_1', 'sa496_1'] },
  { slug: 'sukkot', he: 'סוכות', times: [
      'סעודה בסוכה — on the first night only after [[tzeit|צאת הכוכבים]], ideally before [[chatzot|חצות הלילה]] (outside Israel, the second night too)',
      '[[lulav|לולב]] — by day, from הנץ החמה (from עלות השחר if you must leave early), every day except שבת'],
    about: 'Eating in the [[sukkah|סוכה]] on the first night is an obligation, like eating מצה on פסח, so it follows the same times: after nightfall and before midnight. The rest of סוכות, eating in the סוכה is not tied to a time.',
    sources: ['sa639_3', 'sa652_1'] },
  { slug: 'pesach', he: 'פסח', times: [
      '[[bedikat-chametz|בדיקת חמץ]] — at צאת הכוכבים on the night before ערב פסח (Thursday night when ערב פסח is שבת)',
      'תענית בכורות — from עלות השחר on ערב פסח',
      'סוף זמן אכילת חמץ — end of the fourth [[shaah-zmanit|שעה זמנית]] (by the מגן אברהם and by the גר״א)',
      'סוף זמן ביעור חמץ — end of the fifth שעה זמנית',
      'סוף זמן אכילת פת — from the tenth שעה זמנית, no bread or full meal',
      'קידוש and the סדר — only after [[tzeit|צאת הכוכבים]]',
      '[[afikoman|אפיקומן]] — before [[chatzot|חצות הלילה]]'],
    about: 'When ערב פסח falls on שבת the order changes: the search is on Thursday night, חמץ is burned on Friday morning, and on שבת only a little חמץ is eaten, finishing before the end of the fourth hour. Ask your רב for the details of that year.',
    sources: ['sa431_1', 'sa470_1', 'sa443_1', 'sa471_1', 'sa472_1', 'sa477_1'] },
  { slug: 'omer', he: 'ספירת העומר', times: [
      '[[omer|ספירת העומר]] — each night after [[tzeit|צאת הכוכבים]], from the second night of פסח until the night before שבועות'],
    about: 'Count at the start of the night, after nightfall; if you forgot, you may still count with a ברכה all night. If you forgot the whole night, count the next day without a ברכה, and continue on the following nights with a ברכה.',
    sources: ['sa489_1', 'sa489_2'] },
  { slug: 'shavuot', he: 'שבועות', times: [
      'ערבית and קידוש — on the first night, only after [[tzeit|צאת הכוכבים]]',
      '[[hadlakat-nerot|הדלקת נרות]] — before sunset as usual (some light after צאת הכוכבים, from an existing flame); outside Israel, the second night after צאת הכוכבים'],
    about: 'So that the 49 days of the עומר are complete ([[temimot|תמימות]]), the חג is not accepted early on the first night. Many also stay up learning all night.',
    sources: ['mb494_1'] },
  { slug: 'chanukah', he: 'חנוכה', times: [
      'הדלקת נר חנוכה — at sunset or at צאת הכוכבים, by your custom, burning at least half an hour into the night',
      'ערב שבת — before the שבת candles, not before [[plag|פלג המנחה]], ideally after מנחה, with oil to last until half an hour after צאת הכוכבים',
      'מוצאי שבת — after שבת ends (after אתה חוננתנו or ברוך המבדיל); in [[beit-knesset|בית כנסת]] before הבדלה, at home in either order'],
    about: 'Weekday nights, ערב שבת and מוצאי שבת each have their own page with the opinions, customs and sources.',
    sources: ['shab21b', 'sa672_1', 'sa672_2', 'sa679_1', 'mb679_2', 'sa681_1', 'sa681_2', 'mb681_2', 'mb681_3'] },
  { slug: 'purim', he: 'פורים', times: [
      '[[megillah|מגילה]] at night — from [[tzeit|צאת הכוכבים]] (when the fast ends), all night',
      'מגילה by day — from [[netz|הנץ החמה]] (or [[bedieved|בדיעבד]] from עלות השחר) until sunset',
      'Jerusalem and other walled cities — on the fifteenth (שושן פורים), with the same times'],
    about: 'After תענית אסתר, one may not eat before hearing the מגילה; someone weak who cannot wait may hear it from [[plag|פלג המנחה]]. When the fifteenth falls on שבת (פורים המשולש), Jerusalem reads the מגילה on Friday — check your community’s schedule.',
    sources: ['sa687_1', 'sa692_4', 'sa688_1', 'sa686_2'] },
  { slug: 'yom-tov', he: 'יום טוב', times: [
      '[[hadlakat-nerot|הדלקת נרות]] — before sunset on ערב יום טוב',
      'Second night, or יום טוב after שבת — only after [[tzeit|צאת הכוכבים]], from an existing flame',
      'מוצאי יום טוב — the צאת הכוכבים you chose for [[motzaei-shabbat|מוצאי שבת]]'],
    about: 'Outside Israel the second day of [[yom-tov|יום טוב]] has the full status of the first, so nothing may be prepared for it until the first day has ended.',
    sources: ['sa496_1', 'yoma81b'] }
];
const MOEDMAP = Object.fromEntries(MOADIM.map(m => [m.slug, m]));
