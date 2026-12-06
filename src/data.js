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
    about: "עלות השחר is the first light on the eastern horizon, while the sun is still well below it. The [[gemara|גמרא]] calls this growing light “day”, so in [[halachah|הלכה]] the day begins here: a daytime [[mitzvah|מצוה]] done after עלות השחר counts, at least [[bedieved|בדיעבד]], and a minor [[taanit|תענית]] begins then. The proper time for most daytime mitzvot is still sunrise; עלות השחר is the fallback for someone who must start early. How long before sunrise is it? The גמרא measures it as a walk: an average person walks ten [[parsah|פרסאות]] in a day — that is, 40 [[mil|מילין]] — and from עלות השחר to sunrise is four מילין (the view it accepts) or five. Everything then depends on how long a מיל takes — 18 minutes according to the [[shulchan-aruch|שולחן ערוך]], which gives 72 minutes, or 22½ or 24 minutes according to others — and on whether the four מילין are fixed minutes or a fixed share of the day. Because the גמרא is describing a level of light, many today measure it by how far the sun is below the horizon instead. You can choose a separate עלות השחר for the start of fasts below.",
    common: 'Most calendars print 72 minutes or its degree equivalent, 16.1°. Degrees follow how dark the sky actually is, so they are generally preferred far from Jerusalem’s latitude and in summer. For fasts, some stop eating at the earlier 90-minute or 19.8° time as a [[chumra|חומרא]]; for daytime mitzvot done early, the later time is the stringent one.',
    sheet: [
      ["#", "How long before sunrise?"],
      ["pes93b", "The starting point: the גמרא measures dawn to sunrise as part of a day’s walk of ten פרסאות. The first view gives five מילין."],
      ["pes94a", "A few lines later ר׳ יהודה says four מילין, a tenth of the day — and the גמרא ends with his view, refuting the other."],
      ["ma89_2", "Which does the halachah follow? The מגן אברהם reads the רמב״ם’s “an hour and a fifth” as four מילין."],
      ["sa459_2", "How long is one מיל? The שולחן ערוך gives its walking time in the laws of baking מצה."],
      ["mb459_15", "The משנה ברורה spells out the sum: 18 minutes. Four of them make 72 minutes."],
      ["gra459_2", "The גר״א disagrees about the day of ten פרסאות: it runs from dawn to nightfall, fifteen hours at the equinox. That makes a מיל 22½ minutes and four מילין 90 minutes."],
      ["#", "Is dawn already “day”?"],
      ["meg20a", "Why it matters: daytime mitzvot done from עלות השחר count."],
      ["meg20b", "The reason: light that keeps growing is already called “day”."],
      ["#", "In practice"],
      ["sa89_1", "For the עמידה of שחרית: the proper time is sunrise, but one who prayed after עלות השחר, once the east was lit, has fulfilled his obligation."],
      ["mb89_2", "The first glimmer is not enough: the east must be lit."],
      ["sa58_4", "The same for the morning שמע."],
      ["sa564_1", "And for minor fasts: one may eat until עלות השחר, as long as one has not gone to sleep for the night."]] },

  { id: 'misheyakir', slug: 'misheyakir', he: 'משיכיר', ops: [
    ['m11_5', '11.5°', 'Sun 11.5° below the horizon', c => c.dawn(11.5), 'n',
      'The [[gemara|גמרא]] and [[shulchan-aruch|שולחן ערוך]] define משיכיר by sight — recognising an acquaintance four [[amah|אמות]] away — and never give it in minutes, so later authorities estimated it. 11.5° (about 50 minutes before sunrise in Jerusalem at the equinox) is the earliest common estimate, printed in many Israeli [[luach|לוחות]] and relied on when necessary.'],
    ['m11', '11°', 'Sun 11° below the horizon', c => c.dawn(11), 'n',
      'A middle estimate, about 48 minutes before sunrise in Jerusalem at the equinox, used by several calendars.'],
    ['m10_2', '10.2°', 'Sun 10.2° below the horizon', c => c.dawn(10.2), 'n',
      'A later, more cautious estimate, about 44 minutes before sunrise in Jerusalem at the equinox, common in North American calendars. Waiting for it satisfies the earlier estimates too.']
  ],
    brief: 'Once there is enough light to recognise an acquaintance at four [[amah|אמות]], you may put on [[tallit|טלית]] and [[tefillin|תפילין]] with a [[berachah|ברכה]] and say the morning [[kriat-shema|קריאת שמע]].',
    about: "משיכיר — “when one recognises” — is the first point of the morning when there is enough light to tell things apart. The [[mishnah|משנה]] sets the earliest time for the morning [[kriat-shema|קריאת שמע]] as when one can tell the blue thread of ציצית from the white; the [[gemara|גמרא]] brings other tests of light — a wolf from a dog, a donkey from a wild donkey — and rules like אחרים: when one can recognise an acquaintance four [[amah|אמות]] away. The [[shulchan-aruch|שולחן ערוך]] uses this one moment for three things: the ברכה on ציצית, putting on [[tefillin|תפילין]], and the earliest proper time for the morning שמע (said earlier, after [[alot-hashachar|עלות השחר]], it counts only בדיעבד). Because the test is visual, none of the sources gives it in minutes; later authorities estimated it as a depth of the sun below the horizon, and their estimates differ by several minutes.",
    common: 'Calendars range from about 10.2° to 11.5° below the horizon. The larger the angle, the earlier the time. If your community has no set custom, the later time is the safer choice when you are not pressed for time.',
    sheet: [
      ["mber12", "The משנה sets the earliest time for the morning שמע by sight: when one can tell the blue of ציצית from the white."],
      ["ber9b", "A ברייתא offers other tests of light. The גמרא rules like אחרים — recognising an acquaintance at four אמות — and אביי applies it to תפילין."],
      ["sa18_3", "The שולחן ערוך uses the time for ציצית…"],
      ["sa30_1", "…for תפילין…"],
      ["sa58_1", "…and for the morning שמע, which may be said from then, though ideally just before sunrise."],
      ["sa58_4", "Said earlier, after עלות השחר, it still counts בדיעבד."]] },

  { id: 'netz', slug: 'netz-hachamah', he: 'הנץ החמה', ops: [
    ['n_sea', 'Sea level', 'Sunrise over a flat, sea-level horizon', c => c.sr, 'c',
      'When the top of the sun crosses a level horizon — the standard used by most calendars. Many [[poskim|פוסקים]] hold that the halachic sunrise does not change with the height you happen to stand at.'],
    ['n_elev', 'Elevation adjusted', 'Sunrise as seen from your elevation', c => c.srE, 'c',
      'From a height you see the sun earlier. Some hold that the moment the sun is actually visible from where you are is what counts, and some [[vatikin|ותיקין]] minyanim use the visible sunrise. This adjusts for your elevation only, not for hills on the horizon.'],
    ['n_amiti', 'נץ אמיתי (1.583°)', 'The [[baal-hatanya|בעל התניא]]’s “true” sunrise', c => c.dawn(1.583), 'c',
      'The [[baal-hatanya|בעל התניא]] counts the day’s hours from the “true” sunrise. [[chabad|חב״ד]] calendars calculate it as the moment the sun’s centre is 1.583° below the horizon, and use it for their [[shaah-zmanit|שעות זמניות]].']
  ],
    brief: 'Sunrise: the ideal time to begin the [[amidah|עמידה]] of [[shacharit|שחרית]]. Those who pray [[vatikin|כוותיקין]] time it for exactly this moment.',
    about: "הנץ החמה is sunrise — the moment the top of the sun appears over the horizon. It is the proper start of the halachic day: daytime [[mitzvah|מצוות]] such as שופר, לולב, [[megillah|מגילה]] and ברית מילה are done [[lechatchilah|לכתחילה]] from sunrise, and only in case of need from [[alot-hashachar|עלות השחר]]. It is also the ideal moment to begin the [[amidah|עמידה]] of [[shacharit|שחרית]]. The [[vatikin|ותיקין]] timed [[kriat-shema|קריאת שמע]] and its ברכות to end just before sunrise, so that the ברכה of redemption leads straight into the עמידה as the sun rises; the [[rambam|רמב״ם]] says to begin about a tenth of an hour before. Most calendars use sunrise over a flat, sea-level horizon. The [[mishnah-berurah|משנה ברורה]] describes it as the moment the sun first shines on the mountaintops, and some ותיקין minyanim use the visible sunrise from where they stand, which can be minutes later behind hills.",
    common: 'Most calendars use sea-level sunrise. Some Israeli [[luach|לוחות]] for ותיקין minyanim calculate the visible sunrise, allowing for local hills — a topographic calculation this site does not do.',
    sheet: [
      ["ber9bv", "The source for praying at sunrise: the ותיקין finished שמע with הנץ החמה, joining the ברכה of redemption to the עמידה."],
      ["rmb_ks1_11", "The רמב״ם gives the timing: begin שמע shortly before sunrise so as to finish its last ברכה with it."],
      ["sa58_1", "The שולחן ערוך calls this the choicest way, with a very great reward."],
      ["sa89_1", "For the עמידה itself, the mitzvah is to begin with sunrise — “they will fear You with the sun”."],
      ["mb89_1", "What counts as sunrise, and why to wait for it even when the minyan meets early."],
      ["meg20a", "Sunrise is also the proper start of every daytime mitzvah; dawn is only the fallback."]] },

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
    about: "The morning [[kriat-shema|קריאת שמע]] fulfils “when you rise up”. The [[mishnah|משנה]] gives it until three hours, “for that is when princes rise”, and the halachah follows this; since the obligation is from the תורה, the deadline is taken seriously. Its earliest proper time is [[misheyakir|משיכיר]], and the ideal is to finish just before sunrise, like the [[vatikin|ותיקין]]. The three hours are [[shaah-zmanit|שעות זמניות]] — each a twelfth of the day, whatever the day’s length — so the deadline depends on where the day starts and ends. The [[magen-avraham|מגן אברהם]] counts from עלות השחר to צאת הכוכבים; the [[gra|גר״א]] counts from sunrise to sunset, which puts his deadline roughly 35–50 minutes later. If the time passes, the ברכות of שמע may still be said until the end of the fourth hour, and שמע itself may be read all day — but no longer as the mitzvah in its time.",
    common: 'Most calendars print both. Many try to finish שמע by the מגן אברהם time, since it is [[deoraita|דאורייתא]], and rely on the גר״א when necessary. [[chabad|חב״ד]] follows the [[baal-hatanya|בעל התניא]]; many [[sefardim|ספרדים]] use the מגן אברהם time in [[zmaniyot|דקות זמניות]].',
    sheet: [
      ["#", "The time in the sources"],
      ["mber12", "The משנה: from when one can tell תכלת from white, until three hours, “for that is when princes rise”."],
      ["rmb_ks1_11", "The רמב״ם rules accordingly: ideally finish with sunrise; for one who delayed, the end of three hours."],
      ["sa58_1", "The שולחן ערוך: from משיכיר until the end of three hours, “a quarter of the day”."],
      ["sa58_6", "And if the three hours have passed? The ברכות may still be said in the fourth hour, and שמע read all day — but not “in its time”."],
      ["#", "Three hours of which day?"],
      ["ma58_1", "The מגן אברהם counts the hours from עלות השחר, so his day runs from dawn to nightfall."],
      ["gra459_2", "The גר״א argues that the twelve hours of an average day run from sunrise to sunset; dawn to nightfall is fifteen."],
      ["mb58_4", "The משנה ברורה brings both views. They are the two deadlines printed in most calendars."]] },

  { id: 'tefillah', slug: 'sof-zman-tefillah', he: 'סוף זמן תפילה', ops: [
    ['q_mga72', 'מגן אברהם · 72 min', '4 hours of a day from עלות השחר to צאת הכוכבים, 72 min each side', c => c.Z('M72', 4), 'f',
      "The [[magen-avraham|מגן אברהם]]’s day, as for קריאת שמע. Those who keep his time for שמע often aim to finish the [[amidah|עמידה]] by his time too."],
    ['q_mga16', 'מגן אברהם · 16.1°', '4 hours of a day from 16.1° to 16.1°', c => c.Z('M16', 4), 'f',
      'The [[magen-avraham|מגן אברהם]]’s day with degree-based עלות השחר and צאת הכוכבים.'],
    ['q_mga72z', 'מגן אברהם · 72 דקות זמניות', '4 hours, proportional 72 each side', c => c.Z('M72Z', 4), 'f',
      'The [[sefardim|ספרדי]] calculation of the מגן אברהם’s day in [[zmaniyot|דקות זמניות]].'],
    ['q_gra', 'גר״א', '4 hours of a day from sunrise to sunset', c => c.Z('GRA', 4), 'f',
      "The [[gra|גר״א]]’s day. This is the time most people work to: the deadline for [[tefillah|תפילה]] is rabbinic, so the later count is widely relied on."],
    ['q_tanya', 'בעל התניא', '4 hours of a day from נץ אמיתי to שקיעה אמיתית', c => c.Z('TANYA', 4), 'f',
      'The [[baal-hatanya|בעל התניא]]’s count, followed by [[chabad|חב״ד]].']
  ],
    brief: 'The [[shacharit|שחרית]] [[amidah|עמידה]] should be said within the first four [[shaah-zmanit|שעות זמניות]]. After that, until [[chatzot|חצות]], it still counts [[bedieved|בדיעבד]].',
    about: "The [[amidah|עמידה]] of [[shacharit|שחרית]] corresponds to the morning [[tamid|תמיד]] offering, and its time follows the תמיד. The חכמים in the [[mishnah|משנה]] allow it until midday; ר׳ יהודה says until four hours, because that is how late he holds the morning תמיד was offered. The [[rambam|רמב״ם]] and the [[shulchan-aruch|שולחן ערוך]] rule like ר׳ יהודה: the deadline is the end of the fourth [[shaah-zmanit|שעה זמנית]], a third of the day. Someone who missed it may still pray until [[chatzot|חצות]] and receives the reward of prayer, though not of praying on time; after midday the [[rema|רמ״א]] says שחרית may no longer be said, and if it was missed by mistake or through circumstances it is made up by saying the עמידה of [[mincha|מנחה]] twice. As with שמע, the four hours are counted either in the [[magen-avraham|מגן אברהם]]’s day or in the [[gra|גר״א]]’s. The same four-hour mark is the last time to eat [[chametz|חמץ]] on [[erev|ערב]] פסח.",
    common: "Most people work to the [[gra|גר״א]] time, and some are strict for the [[magen-avraham|מגן אברהם]]. The deadline for תפילה is rabbinic, so the later count is relied on more widely here than for קריאת שמע.",
    sheet: [
      ["mber41", "The משנה: the חכמים allow the morning תפילה until midday, and ר׳ יהודה until four hours."],
      ["ber26b", "Why: each prayer follows its תמיד, and they disagree about how late the morning תמיד was offered."],
      ["ber26a", "Praying late is not the same as not praying: until midday there is still the reward of prayer."],
      ["rmb_tef3_1", "The רמב״ם rules like ר׳ יהודה. After four hours, until midday, the prayer counts — but not as prayer in its time."],
      ["sa89_1", "The שולחן ערוך: from sunrise, or בדיעבד from dawn, until the end of four hours; late prayer until midday still earns the reward of prayer."],
      ["sa443_1", "The same hours return on ערב פסח: חמץ may be eaten until the end of the fourth hour, and benefited from until the end of the fifth."]] },

  { id: 'chatzos', slug: 'chatzot-hayom', he: 'חצות היום', ops: [
    ['ch', 'Solar noon', 'Halfway between sunrise and sunset', c => c.noon, 'n',
      'Every opinion agrees: both the [[gra|גר״א]]’s and the [[magen-avraham|מגן אברהם]]’s days are centred on midday, so their midpoints coincide.']
  ],
    brief: 'Midday, halfway between sunrise and sunset. The last time for [[shacharit|שחרית]], and [[mincha|מנחה]] may begin half an hour later.',
    about: "חצות היום is midday: the moment halfway between sunrise and sunset, when the sun is at its highest. The [[magen-avraham|מגן אברהם]]’s day is extended equally at both ends, so his midday falls at the same moment as the [[gra|גר״א]]’s and every opinion agrees on it. It is rarely exactly 12:00 on the clock: it drifts by up to about a quarter of an hour either way during the year, and depends on how far east or west you are in your time zone. Several laws hang on it. It is the final deadline for [[shacharit|שחרית]]: the חכמים in the [[mishnah|משנה]] allowed it until midday, and after midday the [[rema|רמ״א]] does not allow it at all. [[mincha|מנחה]] may begin half an hour later, at מנחה גדולה. On [[erev|ערב]] פסח, [[chametz|חמץ]] becomes forbidden by תורה law from midday. And on תשעה באב, sitting on the ground and some other mourning practices ease from midday.",
    common: 'Every opinion agrees on this time, apart from tiny differences in how noon is calculated.',
    sheet: [
      ["mber41", "The משנה: the חכמים allow the morning תפילה until midday."],
      ["ber26b", "Because the morning תמיד could be offered until midday."],
      ["ber26a", "Until midday one still receives the reward of prayer."],
      ["sa89_1", "The שולחן ערוך: after four hours, until midday, one may still pray."],
      ["mb233_1", "From half an hour after midday the afternoon תמיד could be slaughtered, so מנחה may begin."],
      ["sa443_1", "On ערב פסח, from the sixth hour — midday — חמץ is forbidden even to benefit from."],
      ["mb559_12", "On תשעה באב the time of sitting on the ground lasts until midday."]] },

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
    about: "[[mincha|מנחה]] was instituted to correspond to the afternoon [[tamid|תמיד]], and its times are taken from the תמיד. By תורה law the תמיד could be slaughtered as soon as the sun had clearly begun to decline — half an hour after midday — and on an [[erev|ערב]] פסח that fell on Friday it actually was, at six and a half hours, to leave time for the פסח offerings before שבת. That earliest time is מנחה גדולה, “the great מנחה”: one who prays מנחה from six and a half [[shaah-zmanit|שעות זמניות]] has fulfilled the obligation. The usual time of the תמיד, three hours later, gives מנחה קטנה, which the [[shulchan-aruch|שולחן ערוך]] calls the main time. Praying from מנחה גדולה is common — at work, or on a short winter afternoon — and fully valid. The “half hour” after midday is read either as half a שעה זמנית or as 30 clock minutes, and many calendars print whichever is later.",
    common: 'Many calendars print the later of half a [[shaah-zmanit|שעה זמנית]] or 30 clock minutes, so the time is never too early. In winter, half a שעה זמנית is shorter than 30 minutes.',
    sheet: [
      ["ber26bt", "The starting point: the prayers were instituted to correspond to the daily offerings."],
      ["mpes51", "The afternoon תמיד was usually slaughtered at eight and a half hours — but on an ערב פסח that fell on Friday as early as six and a half."],
      ["ber26bm", "Hence the two מנחות: מנחה גדולה from six and a half hours, מנחה קטנה from nine and a half."],
      ["rmb_tef3_2", "The רמב״ם explains both names from the תמיד, and sets the times."],
      ["sa233_1", "The שולחן ערוך: one who prayed from six and a half hours has fulfilled his obligation; the hours are שעות זמניות."],
      ["mb233_1", "The משנה ברורה: the תורה time of the תמיד begins half an hour after midday, so מנחה said from then counts."]] },

  { id: 'minchaK', slug: 'mincha-ketanah', he: 'מנחה קטנה', ops: [
    ['mk_gra', 'גר״א', '9½ שעות זמניות of a sunrise-to-sunset day', c => c.Z('GRA', 9.5), 'c',
      'Nine and a half hours ([[gemara|גמרא]] ברכות כ״ו ע״ב, [[shulchan-aruch|שולחן ערוך]] 233:1) of the [[gra|גר״א]]’s day. The [[mishnah-berurah|משנה ברורה]] (233:1) calls this the main time for [[mincha|מנחה]] [[lechatchilah|לכתחילה]], since the daily [[tamid|תמיד]] was usually brought then; one who prays from מנחה גדולה has still fulfilled the obligation.'],
    ['mk_mga72', 'מגן אברהם · 72 min', '9½ hours of a day from עלות השחר to צאת הכוכבים', c => c.Z('M72', 9.5), 'c',
      'The same nine and a half hours, counted in the [[magen-avraham|מגן אברהם]]’s day.']
  ],
    brief: '2½ [[shaah-zmanit|שעות זמניות]] before the end of the day. According to many, the preferred time for [[mincha|מנחה]].',
    about: "מנחה קטנה, “the small מנחה”, begins nine and a half [[shaah-zmanit|שעות זמניות]] into the day — two and a half hours before its end. That is when the afternoon [[tamid|תמיד]] was normally offered: each day it was held back until then so that individuals’ offerings could be brought before it. The [[shulchan-aruch|שולחן ערוך]] therefore calls this the main time for [[mincha|מנחה]], and the [[mishnah-berurah|משנה ברורה]] says to aim for it [[lechatchilah|לכתחילה]], though מנחה said from מנחה גדולה is valid. מנחה קטנה lasts until [[plag|פלג המנחה]] according to ר׳ יהודה, or until evening according to the חכמים — see פלג המנחה for how one chooses — and the [[rambam|רמב״ם]] allows מנחה until sunset. In practice many communities pray מנחה late in the afternoon and go straight on to [[maariv|ערבית]].",
    common: 'The [[gra|גר״א]] calculation is standard. Many communities pray מנחה after מנחה קטנה when they can.',
    sheet: [
      ["mpes51", "The afternoon תמיד was normally slaughtered at eight and a half hours and offered at nine and a half."],
      ["ber26bm", "The גמרא names the time from nine and a half hours מנחה קטנה."],
      ["rmb_tef3_2", "The רמב״ם: because the תמיד was offered daily at nine and a half hours, that is the time of מנחה — until פלג המנחה, though one may pray until sunset."],
      ["sa233_1", "The שולחן ערוך: the main time of מנחה is from nine and a half hours."],
      ["mb233_1", "Why the תמיד waited until then, and why this is the time to aim for לכתחילה."]] },

  { id: 'plag', slug: 'plag-hamincha', he: 'פלג המנחה', ops: [
    ['p_gra', 'גר״א', '10¾ שעות זמניות of a sunrise-to-sunset day', c => c.Z('GRA', 10.75), 'c',
      '“Eleven hours less a quarter” ([[gemara|גמרא]] ברכות כ״ו ע״ב, [[shulchan-aruch|שולחן ערוך]] 233:1) of the [[gra|גר״א]]’s day. The standard time for accepting שבת early (שולחן ערוך 263:4, 267:2).'],
    ['p_mga72', 'מגן אברהם · 72 min', '10¾ hours of a day from עלות השחר to צאת הכוכבים', c => c.Z('M72', 10.75), 'c',
      'Counted in the [[magen-avraham|מגן אברהם]]’s day. It is later, so it is the stringent choice when using פלג המנחה to start שבת or [[maariv|ערבית]] early.'],
    ['p_mga16', 'מגן אברהם · 16.1°', '10¾ hours of a 16.1°-to-16.1° day', c => c.Z('M16', 10.75), 'c',
      'The [[magen-avraham|מגן אברהם]]’s count with degree-based עלות השחר and צאת הכוכבים.']
  ],
    brief: '1¼ [[shaah-zmanit|שעות זמניות]] before the end of the day: the earliest time to accept שבת and light candles, and to pray [[maariv|ערבית]] for those who follow ר׳ יהודה.',
    about: "פלג המנחה, “half of מנחה”, is the midpoint of מנחה קטנה: 10¾ [[shaah-zmanit|שעות זמניות]] into the day, 1¼ hours before its end. ר׳ יהודה holds in the [[mishnah|משנה]] that מנחה may be said only until this point, because the afternoon [[tamid|תמיד]] could be offered only until then; the חכמים say until evening. For ר׳ יהודה the time after פלג המנחה already counts as evening, so [[maariv|ערבית]] may be said from then. The [[gemara|גמרא]] does not decide, and rules that one who follows either view has acted properly. The [[mishnah-berurah|משנה ברורה]] adds that one must be consistent: not pray מנחה after פלג המנחה like the חכמים and then ערבית before nightfall like ר׳ יהודה, certainly not on the same day. פלג המנחה is also the earliest time to accept שבת, light candles and make קידוש, which is what makes early שבת in summer possible, and the earliest time to light the [[chanukah|חנוכה]] lights on Friday. Even then, the evening [[kriat-shema|קריאת שמע]] must be said again after [[tzeit|צאת הכוכבים]].",
    common: 'The [[gra|גר״א]] time is the one usually printed, especially for early שבת in summer. Some calendars also print the [[magen-avraham|מגן אברהם]] time.',
    sheet: [
      ["#", "A dispute about the end of the day"],
      ["mber41", "The משנה: מנחה until evening, or for ר׳ יהודה until פלג המנחה."],
      ["ber26b", "Each view follows how late the afternoon תמיד could be offered."],
      ["ber26bp", "Which point is פלג המנחה? The middle of מנחה קטנה: eleven hours less a quarter."],
      ["ber27a", "The גמרא leaves the dispute open: whoever follows either view has acted properly."],
      ["rmb_tef3_2", "The רמב״ם: מנחה קטנה until an hour and a quarter of the day remains, though one may pray until sunset."],
      ["sa233_1", "The שולחן ערוך brings both views, and the רמ״א explains that the hours are שעות זמניות."],
      ["mb233_6", "Whichever view you follow, follow it consistently."],
      ["#", "Early שבת"],
      ["sa263_4", "Candles may be lit early — from פלג המנחה — if שבת is accepted with them."],
      ["sa267_2", "From פלג המנחה one may accept שבת in ערבית and eat straight away."],
      ["sa235_1", "But the evening שמע belongs to the night: whoever prays early says it again after nightfall."]] },

  { id: 'shkiah', slug: 'shkiah', he: 'שקיעה', ops: [
    ['k_sea', 'Sea level', 'Sunset over a flat, sea-level horizon', c => c.ss, 'f',
      'When the sun disappears below a level horizon. Nearly all communities treat this as the start of [[bein-hashmashot|בין השמשות]] for the restrictions of שבת, following the [[geonim|גאונים]] and the [[gra|גר״א]] (see [[mishnah-berurah|משנה ברורה]] 261:23).'],
    ['k_elev', 'Elevation adjusted', 'Sunset as seen from your elevation', c => c.ssE, 'f',
      'Later on high ground, where the sun stays visible longer. Some calendars for hill towns use the visible sunset; most halachic calendars use sea level.']
  ],
    brief: 'Sunset. [[bein-hashmashot|בין השמשות]] begins, and with it the restrictions of שבת and [[yom-tov|יום טוב]].',
    about: "שקיעה is sunset: the moment the sun disappears below the horizon. From sunset begins [[bein-hashmashot|בין השמשות]], twilight that the חכמים treat as a doubt — perhaps still day, perhaps already night — so the strictness of both applies. On Friday afternoon, [[melachah|מלאכה]] must stop and the candles must be lit before sunset; [[mincha|מנחה]] should be finished before it; and a fast day cannot end until well after it. When twilight begins and how long it lasts is one of the great disputes about time. The [[gemara|גמרא]] in שבת gives בין השמשות three quarters of a [[mil|מיל]], but in פסחים it says four מילין pass between sunset and the stars. The [[geonim|גאונים]], the [[rambam|רמב״ם]] and the [[gra|גר״א]] take the visible sunset as the start of בין השמשות and nightfall about ¾ מיל later; [[rabbeinu-tam|רבינו תם]] resolves the contradiction with two “sunsets”, putting the start of בין השמשות a full 3¼ מילין after the visible sunset. The [[mishnah-berurah|משנה ברורה]] rules that everyone must stop מלאכה at the visible sunset, whatever they hold about when שבת ends.",
    common: 'Almost all communities treat visible sunset as the start of שבת restrictions, whichever view they follow for when שבת ends.',
    sheet: [
      ["#", "Two measures of twilight"],
      ["shab34b", "The גמרא in שבת gives בין השמשות three quarters of a מיל."],
      ["pes94a", "But in פסחים, from sunset until the stars is four מילין."],
      ["tos35a", "רבינו תם reconciles them with two sunsets: בין השמשות starts only at the second, 3¼ מילין after the first."],
      ["rmb_shab5_4", "The רמב״ם, with the גאונים, has בין השמשות begin at the visible sunset and end with three medium stars."],
      ["#", "The halachah"],
      ["sa261_1", "The שולחן ערוך: בין השמשות is a time of doubt, and the רמ״א measures it as ¾ מיל."],
      ["sa261_2", "The שולחן ערוך follows רבינו תם, and lets the time after sunset be used to add to שבת."],
      ["mb261_23", "The משנה ברורה: many ראשונים and the גר״א hold that בין השמשות begins at the visible sunset — so stop מלאכה before it."],
      ["rmb_tef3_2", "Sunset also closes the day for מנחה, which may be said until the sun sets."]] },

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
    about: "On Friday afternoon the שבת lamp — today, candles — is lit in honour of שבת before sunset, because lighting a fire is forbidden on שבת itself, including [[bein-hashmashot|בין השמשות]]. In most homes the woman who lights accepts שבת with the lighting, so the candle-lighting time is, in practice, when שבת begins for her; others in the household may still do [[melachah|מלאכה]] until ברכו, though never after sunset. There is also a [[mitzvah|מצוה]] of [[tosefet-shabbat|תוספת שבת]], adding time from the weekday onto שבת, learned from the fast of יום כיפור. The custom of lighting a fixed number of minutes before sunset grew out of these concerns: to light while it is clearly day, and to add to שבת. It varies by city — 18 minutes in most places, 20 to 30 in some, and 40 in Jerusalem. Candles may be lit as early as [[plag|פלג המנחה]], but only if שבת is accepted with them; lit earlier, they do not look like lights for שבת. On the second night of [[yom-tov|יום טוב]], or when יום טוב follows שבת, candles are lit only after nightfall, from an existing flame.",
    common: 'Most communities light 18 minutes before sunset; Jerusalem lights 40 minutes before, and Haifa 30. Follow your own city’s custom. Times here use sea-level sunset.',
    sheet: [
      ["yoma81b", "The source for adding to a holy day: the fast of יום כיפור begins while it is still day."],
      ["sa261_2", "The שולחן ערוך applies it to every שבת: add some time that is definitely day."],
      ["sa263_4", "Not too early, though: candles lit in broad daylight do not look like lights for שבת — unless שבת is accepted with them, from פלג המנחה."],
      ["sa263_10", "Lighting the candles is, for the one who lights, accepting שבת."],
      ["mb261_23", "Why leave a margin before sunset: many hold that בין השמשות begins at the visible sunset."]] },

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
    about: "Night begins at צאת הכוכבים, when three medium-sized stars can be seen. The [[mishnah|משנה]] starts the evening [[kriat-shema|קריאת שמע]] when the כהנים could eat תרומה, and the [[gemara|גמרא]] identifies that moment with the coming out of the stars. From then the new date begins, the evening שמע is said, fasts end, and שבת and [[yom-tov|יום טוב]] end. Because stars are hard to tell apart, the [[shulchan-aruch|שולחן ערוך]] requires waiting for three small stars close together before ending שבת. How long after sunset this is depends on the dispute over twilight (see שקיעה): the [[geonim|גאונים]], the [[rambam|רמב״ם]] and the [[gra|גר״א]] put nightfall a short time after sunset; [[rabbeinu-tam|רבינו תם]] puts it 72 minutes after, four [[mil|מילין]]. Many therefore use one צאת הכוכבים for weekday matters and a later one for the end of שבת ([[motzaei-shabbat|מוצאי שבת]]), and some use an earlier one for the end of fasts — choose those below.",
    common: 'For everyday matters most use a degree-based time of about 7°–8.5°. For the end of שבת, times range from about 40 minutes after sunset (Israel) to 50 minutes (New York) and 72 minutes ([[rabbeinu-tam|רבינו תם]]); many [[chassidim|חסידים]] and [[sefardim|ספרדים]] wait for רבינו תם.',
    sheet: [
      ["#", "What makes it night"],
      ["mber11", "The משנה: the evening שמע begins when the כהנים go in to eat their תרומה."],
      ["ber2b", "The גמרא: the sign of that moment is the coming out of the stars."],
      ["shab35b", "How many stars, and which: one is day, two is בין השמשות, three medium stars are night."],
      ["#", "How long after sunset?"],
      ["shab34b", "The גמרא in שבת gives בין השמשות three quarters of a מיל after sunset."],
      ["pes94a", "The גמרא in פסחים gives four מילין from sunset until the stars."],
      ["tos35a", "רבינו תם: both are true, counted from two different sunsets — so night falls four מילין, 72 minutes, after the visible sunset."],
      ["rmb_shab5_4", "The רמב״ם: from the visible sunset until three medium stars is בין השמשות, and then it is definitely night."],
      ["#", "The halachah"],
      ["sa235_1", "The evening שמע: from three small stars."],
      ["sa293_2", "The end of שבת: three small stars, close together — and on a cloudy day, wait until there is no doubt."],
      ["sa261_2", "The שולחן ערוך follows רבינו תם’s timing."],
      ["mb261_23", "The משנה ברורה brings the גאונים and the גר״א: it is night about ¾ מיל after the visible sunset."]] },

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
    sheet: [
      ["shab21b", "The גמרא: the mitzvah is from sunset until the marketplace empties."],
      ["sa672_1", "The שולחן ערוך: light at the end of sunset — or, if busy, from פלג המנחה with enough oil."],
      ["mb672_1", "What “the end of sunset” means: צאת הכוכבים, or about a quarter of an hour earlier according to many ראשונים."],
      ["sa672_2", "If one did not light then, he may still light while people are about, roughly half an hour."]] },

  { id: 'chanukahFri', slug: 'ner-chanukah-erev-shabbat', he: 'נר חנוכה בערב שבת', single: true, special: true, ops: [
    ['cf_cand', 'סמוך להדלקת נרות שבת', 'Shortly before your שבת candles — the time shown is your candle-lighting time, by which they must be lit', c => c.cand(), 'f',
      'The usual practice. The [[shulchan-aruch|שולחן ערוך]] (679:1) has the חנוכה lights lit first and the שבת candles straight after, and the [[mishnah-berurah|משנה ברורה]] (679:2) says it is best to pray מנחה before lighting. Lighting as late as possible also means the lights are still burning well into the night.'],
    ['cf_plag', 'מפלג המנחה', 'From פלג המנחה (your chosen פלג), the earliest time', c => c.plagP(), 'c',
      'The earliest time allowed: the [[mishnah-berurah|משנה ברורה]] (679:2) limits lighting “while it is still broad day” to after [[plag|פלג המנחה]], as in 672:1. For when you must light early — for example, before going out — with more oil, so that the lights last until half an hour after צאת הכוכבים.']
  ],
    brief: 'On [[erev|ערב]] שבת the [[chanukah|חנוכה]] lights are lit before the שבת candles — never after them, and not before [[plag|פלג המנחה]]. Pray מנחה first if possible, and use enough oil, or long enough candles, to burn until half an hour after צאת הכוכבים.',
    about: 'Once the שבת candles are lit, שבת has begun and no fire may be lit, so on [[erev|ערב]] שבת the [[chanukah|חנוכה]] lights come first and the שבת candles straight after ([[shulchan-aruch|שולחן ערוך]] 679:1). They are lit while it is still day, and the [[rema|רמ״א]] says the usual ברכות are said, but not before [[plag|פלג המנחה]], an hour and a quarter before night. Because they are lit early, they need more oil than on a weekday: enough to burn until at least half an hour after צאת הכוכבים. The usual small candles often do not last that long, so use larger candles or more oil, or at least make sure one light lasts ([[mishnah-berurah|משנה ברורה]] 679:2). The [[acharonim|אחרונים]] write that it is best to pray מנחה first and then light.',
    common: 'Most pray מנחה early and light shortly before the שבת candles. Shown on the ערב שבת of [[chanukah|חנוכה]], with the window from פלג המנחה to your candle-lighting time.',
    sheet: [
      ["sa679_1", "On ערב שבת the חנוכה lights come first, then the שבת candles."],
      ["mb679_2", "But not before פלג המנחה, with oil to last half an hour after צאת הכוכבים, and ideally after מנחה."],
      ["sa672_1", "The same earliest time, פלג המנחה, as for someone busy on a weekday."],
      ["mb672_1", "Why the lights must last into the night: their real time is after sunset."]] },

  { id: 'chanukahSat', slug: 'ner-chanukah-motzaei-shabbat', he: 'נר חנוכה במוצאי שבת', single: true, special: true, ops: [
    ['cs_first', 'נר חנוכה ואחר כך הבדלה', 'After שבת ends: light first, then make הבדלה', c => c.mz(), 'c',
      'The [[shulchan-aruch|שולחן ערוך]] (681:2): in [[beit-knesset|בית כנסת]] the lights are lit before [[havdalah|הבדלה]], and the [[rema|רמ״א]] adds that the same applies at home. Delaying the departure of שבת is better, and lighting publicises the miracle ([[mishnah-berurah|משנה ברורה]] 681:2).'],
    ['cs_havdala', 'הבדלה ואחר כך נר חנוכה', 'After שבת ends: make הבדלה first, then light', c => c.mz(), 'c',
      'The ט״ז and other [[acharonim|אחרונים]] hold that הבדלה, the more frequent [[mitzvah|מצוה]], comes first, since the more frequent comes first. The [[mishnah-berurah|משנה ברורה]] (681:3) says that at home either order is acceptable, while in בית כנסת the lights are always lit first.']
  ],
    brief: 'On [[motzaei-shabbat|מוצאי שבת]] the [[chanukah|חנוכה]] lights are lit only after שבת ends — after אתה חוננתנו in ערבית, or after saying ברוך המבדיל בין קודש לחול. A separate flame is used for [[havdalah|הבדלה]].',
    about: 'No fire may be lit until שבת is over, so on [[motzaei-shabbat|מוצאי שבת]] the [[chanukah|חנוכה]] lights are lit only after the time you use for the end of שבת (chosen on the צאת הכוכבים page), having said אתה חוננתנו in ערבית, or else ברוך המבדיל בין קודש לחול, as the [[mishnah-berurah|משנה ברורה]] writes (681:2). In [[beit-knesset|בית כנסת]] they are lit before [[havdalah|הבדלה]]. At home the [[rema|רמ״א]] says the same, but the ט״ז holds that הבדלה comes first; the משנה ברורה says either is acceptable — choose your family’s custom below. The חנוכה lights may not be used for anything, so they cannot serve as the הבדלה flame ([[shulchan-aruch|שולחן ערוך]] 681:1). As every night, they should burn for at least half an hour.',
    common: 'In בית כנסת the lights are always lit before הבדלה. At home both orders are common; follow your family’s custom. Shown on [[motzaei-shabbat|מוצאי שבת]] of [[chanukah|חנוכה]], at your מוצאי שבת time.',
    sheet: [
      ["sa681_1", "The חנוכה lights cannot serve as the הבדלה flame, since one may not use their light."],
      ["sa681_2", "In בית כנסת they are lit before הבדלה, and the רמ״א says the same at home."],
      ["mb681_2", "Why: whatever delays the departure of שבת is better, and lighting publicises the miracle. Say ברוך המבדיל first."],
      ["mb681_3", "The ט״ז puts הבדלה first; the משנה ברורה allows either order at home."]] },

  { id: 'chatzosL', slug: 'chatzot-halailah', he: 'חצות הלילה', ops: [
    ['cl', 'Midpoint of the night', 'Halfway between sunset and the next sunrise', c => (c.ss + c.srNext) / 2, 'f',
      'Halfway between sunset and the following sunrise, matching how [[chatzot|חצות]] of the day is defined. Some use 12 hours after midday instead; the difference is small.']
  ],
    brief: 'Midnight, halfway between sunset and sunrise. The deadline [[lechatchilah|לכתחילה]] for the evening [[kriat-shema|קריאת שמע]], and for the [[afikoman|אפיקומן]] on ליל הסדר.',
    about: "חצות הלילה is midnight: halfway between sunset and the following sunrise, almost exactly twelve hours after midday. By the letter of the law the evening [[kriat-shema|קריאת שמע]] may be said all night, until dawn; but the חכמים set midnight as the deadline, to keep people from putting it off and missing it altogether. The [[shulchan-aruch|שולחן ערוך]] rules this way, and [[maariv|ערבית]] too should be said before midnight [[lechatchilah|לכתחילה]]. On ליל הסדר the [[afikoman|אפיקומן]] should be eaten before midnight, and on the first night of סוכות the meal in the [[sukkah|סוכה]]. Many say [[tikkun-chatzot|תיקון חצות]], mourning the destruction of the בית המקדש, after midnight.",
    common: 'Most calendars give the midpoint between sunset and sunrise, almost exactly 12 hours after midday.',
    sheet: [
      ["mber11", "The משנה: the חכמים set midnight as the deadline for the evening שמע, “to keep a person far from transgression”, while רבן גמליאל allows it until dawn."],
      ["rmb_ks1_9", "The רמב״ם: the mitzvah is from the stars until midnight, but whoever read it before dawn has fulfilled the obligation."],
      ["sa235_3", "The שולחן ערוך rules the same."],
      ["sa477_1", "On ליל הסדר the אפיקומן is eaten before midnight."],
      ["sa639_3", "On the first night of סוכות the meal in the סוכה is eaten before midnight."]] }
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
    sheet: [
      ["sa564_1", "A minor fast begins at dawn; one may eat until then if one has not gone to sleep."],
      ["sa550_3", "A fast that falls on שבת moves to after שבת…"],
      ["sa686_2", "…except תענית אסתר, which moves back to Thursday."],
      ["sa470_1", "The firstborn fast on ערב פסח."]] },
  { slug: 'tisha-bav', he: 'תשעה באב', times: [
      'תחילת הצום — [[shkiah|שקיעה]] the evening before; the last meal must end before sunset',
      '[[chatzot|חצות היום]] — the קינות end shortly before; from חצות many sit on a normal seat, and [[tallit|טלית]] and [[tefillin|תפילין]] are worn at [[mincha|מנחה]]',
      'סוף הצום — [[tzeit|צאת הכוכבים]], using your choice for fasts'],
    about: 'תשעה באב is a full fast from sunset to nightfall, and its [[bein-hashmashot|בין השמשות]] is already forbidden. When the ninth of אב falls on שבת, the fast is postponed to Sunday: it begins at sunset on שבת; at [[motzaei-shabbat|מוצאי שבת]] only the ברכה over the flame is said, and [[havdalah|הבדלה]] over a cup is made after the fast.',
    sheet: [
      ["sa553_2", "The fast begins at sunset, like יום כיפור, and בין השמשות is already forbidden."],
      ["sa559_3", "Sitting on the ground, and reciting קינות until near midday."],
      ["mb559_12", "From midday one may sit on a bench."],
      ["sa555_1", "טלית and תפילין are put on at מנחה."],
      ["sa556_1", "When the fast begins on Saturday night: the flame at night, and הבדלה after the fast."],
      ["sa550_3", "When the ninth of אב is שבת, the fast moves to Sunday."]] },
  { slug: 'yom-kippur', he: 'יום כיפור', times: [
      '[[hadlakat-nerot|הדלקת נרות]] — before sunset, with your city’s custom',
      'תחילת הצום — before [[shkiah|שקיעה]], adding [[tosefet-shabbat|תוספת]]',
      'מוצאי יום כיפור — the צאת הכוכבים you chose for [[motzaei-shabbat|מוצאי שבת]]'],
    about: 'The fast begins before sunset: the last meal must finish early enough to add some time to the holy day. It ends at nightfall, with the same margin as the end of שבת.',
    sheet: [
      ["yoma81b", "The source for adding to the fast: it begins while it is still day."],
      ["sa608_1", "So the last meal must end before בין השמשות, with some time added."],
      ["sa261_2", "The same addition applies to every שבת."]] },
  { slug: 'rosh-hashanah', he: 'ראש השנה', times: [
      '[[hadlakat-nerot|הדלקת נרות]] — first night before sunset; second night only after [[tzeit|צאת הכוכבים]], from an existing flame',
      '[[shofar|שופר]] — by day, from [[netz|הנץ החמה]] (or [[bedieved|בדיעבד]] from עלות השחר); not on שבת'],
    about: 'ראש השנה is two days everywhere, in Israel too. Because the second day is a continuation of the first, its candles and preparations wait until the first day has ended.',
    sheet: [
      ["sa588_1", "שופר is blown by day, from sunrise; בדיעבד from dawn."],
      ["sa496_1", "Whatever is forbidden on the first day is forbidden on the second."]] },
  { slug: 'sukkot', he: 'סוכות', times: [
      'סעודה בסוכה — on the first night only after [[tzeit|צאת הכוכבים]], ideally before [[chatzot|חצות הלילה]] (outside Israel, the second night too)',
      '[[lulav|לולב]] — by day, from הנץ החמה (from עלות השחר if you must leave early), every day except שבת'],
    about: 'Eating in the [[sukkah|סוכה]] on the first night is an obligation, like eating מצה on פסח, so it follows the same times: after nightfall and before midnight. The rest of סוכות, eating in the סוכה is not tied to a time.',
    sheet: [
      ["sa639_3", "The first night in the סוכה: once it is definitely night, and before midnight."],
      ["sa652_1", "לולב is taken by day, from sunrise, or from dawn for someone setting out early."]] },
  { slug: 'pesach', he: 'פסח', times: [
      '[[bedikat-chametz|בדיקת חמץ]] — at צאת הכוכבים on the night before ערב פסח (Thursday night when ערב פסח is שבת)',
      'תענית בכורות — from עלות השחר on ערב פסח',
      'סוף זמן אכילת חמץ — end of the fourth [[shaah-zmanit|שעה זמנית]] (by the מגן אברהם and by the גר״א)',
      'סוף זמן ביעור חמץ — end of the fifth שעה זמנית',
      'סוף זמן אכילת פת — from the tenth שעה זמנית, no bread or full meal',
      'קידוש and the סדר — only after [[tzeit|צאת הכוכבים]]',
      '[[afikoman|אפיקומן]] — before [[chatzot|חצות הלילה]]'],
    about: 'When ערב פסח falls on שבת the order changes: the search is on Thursday night, חמץ is burned on Friday morning, and on שבת only a little חמץ is eaten, finishing before the end of the fourth hour. Ask your רב for the details of that year.',
    sheet: [
      ["sa431_1", "The search for חמץ, at the start of the night of the fourteenth."],
      ["sa443_1", "חמץ may be eaten until the end of the fourth hour, and benefited from until the end of the fifth."],
      ["sa470_1", "The firstborn fast on ערב פסח."],
      ["sa471_1", "No bread from the tenth hour, so the מצה is eaten with appetite."],
      ["sa472_1", "The table is set by day, but קידוש waits until dark."],
      ["sa477_1", "The אפיקומן is eaten before midnight."]] },
  { slug: 'omer', he: 'ספירת העומר', times: [
      '[[omer|ספירת העומר]] — each night after [[tzeit|צאת הכוכבים]], from the second night of פסח until the night before שבועות'],
    about: 'Count at the start of the night, after nightfall; if you forgot, you may still count with a ברכה all night. If you forgot the whole night, count the next day without a ברכה, and continue on the following nights with a ברכה.',
    sheet: [
      ["sa489_1", "Count at the start of the night, or at any time during it."],
      ["sa489_2", "Ideally after צאת הכוכבים."]] },
  { slug: 'shavuot', he: 'שבועות', times: [
      'ערבית and קידוש — on the first night, only after [[tzeit|צאת הכוכבים]]',
      '[[hadlakat-nerot|הדלקת נרות]] — before sunset as usual (some light after צאת הכוכבים, from an existing flame); outside Israel, the second night after צאת הכוכבים'],
    about: 'So that the 49 days of the עומר are complete ([[temimot|תמימות]]), the חג is not accepted early on the first night. Many also stay up learning all night.',
    sheet: [
      ["mb494_1", "ערבית waits until צאת הכוכבים, so that the count is complete."]] },
  { slug: 'chanukah', he: 'חנוכה', times: [
      'הדלקת נר חנוכה — at sunset or at צאת הכוכבים, by your custom, burning at least half an hour into the night',
      'ערב שבת — before the שבת candles, not before [[plag|פלג המנחה]], ideally after מנחה, with oil to last until half an hour after צאת הכוכבים',
      'מוצאי שבת — after שבת ends (after אתה חוננתנו or ברוך המבדיל); in [[beit-knesset|בית כנסת]] before הבדלה, at home in either order'],
    about: 'Weekday nights, ערב שבת and מוצאי שבת each have their own page with the opinions, customs and sources.',
    sheet: [
      ["shab21b", "The time of the mitzvah: from sunset, while people are about."],
      ["sa672_1", "At the end of sunset, or from פלג המנחה if busy."],
      ["sa672_2", "Later, while people are still about."],
      ["sa679_1", "ערב שבת: the חנוכה lights before the שבת candles."],
      ["mb679_2", "Not before פלג המנחה, with enough oil."],
      ["sa681_1", "מוצאי שבת: not the הבדלה flame."],
      ["sa681_2", "Before הבדלה in בית כנסת, and for the רמ״א at home too."],
      ["mb681_2", "Why the lights come first."],
      ["mb681_3", "The other view, and the custom at home."]] },
  { slug: 'purim', he: 'פורים', times: [
      '[[megillah|מגילה]] at night — from [[tzeit|צאת הכוכבים]] (when the fast ends), all night',
      'מגילה by day — from [[netz|הנץ החמה]] (or [[bedieved|בדיעבד]] from עלות השחר) until sunset',
      'Jerusalem and other walled cities — on the fifteenth (שושן פורים), with the same times'],
    about: 'After תענית אסתר, one may not eat before hearing the מגילה; someone weak who cannot wait may hear it from [[plag|פלג המנחה]]. When the fifteenth falls on שבת (פורים המשולש), Jerusalem reads the מגילה on Friday — check your community’s schedule.',
    sheet: [
      ["sa686_2", "תענית אסתר moves to Thursday when פורים is on Sunday."],
      ["sa687_1", "The מגילה is read at night and again by day — by day from sunrise, בדיעבד from dawn."],
      ["meg20a", "The source: daytime mitzvot from sunrise, valid from dawn."],
      ["sa692_4", "In need, the night reading may be heard from פלג המנחה."],
      ["sa688_1", "Walled cities read on the fifteenth."]] },
  { slug: 'yom-tov', he: 'יום טוב', times: [
      '[[hadlakat-nerot|הדלקת נרות]] — before sunset on ערב יום טוב',
      'Second night, or יום טוב after שבת — only after [[tzeit|צאת הכוכבים]], from an existing flame',
      'מוצאי יום טוב — the צאת הכוכבים you chose for [[motzaei-shabbat|מוצאי שבת]]'],
    about: 'Outside Israel the second day of [[yom-tov|יום טוב]] has the full status of the first, so nothing may be prepared for it until the first day has ended.',
    sheet: [
      ["yoma81b", "Adding to the holy day applies to יום טוב too."],
      ["sa496_1", "Outside Israel the second day has the same rules as the first."]] }
];
const MOEDMAP = Object.fromEntries(MOADIM.map(m => [m.slug, m]));
