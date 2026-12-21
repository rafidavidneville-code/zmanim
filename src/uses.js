/* ---------- special times: which time for what ----------
   Times of the year that use a זמן for a particular purpose — the end of a fast, ספירת העומר, the last time to eat
   חמץ — each with a page of its own in Learn → Special times (#times-for-<key>): what it is, what is commonly used,
   the choice of time with what each option means here (notes), and a source sheet (sheet). By default each follows
   your main choice (or another purpose's: the end of תשעה באב follows the end of minor fasts). Kept in P.use[key]: an
   option's id, or for the hours of ערב פסח a list of day systems; three older choices keep their own places in P
   (USE_STORE). specialEvents() (app.js) asks useId() / useSys() and marks each time with its purpose (use), so its
   pop-up links to its page. Candle lighting, מוצאי שבת and נר חנוכה are זמנים with pages of their own (CATS) and are
   listed in the same tab (SPECIAL_GROUPS). */
// the ways of counting the day for שעות זמניות (dayCtx's c.Z)
const SYSTEMS = {
  M72: ['מגן אברהם · 72 min', 'A day from עלות השחר to צאת הכוכבים, 72 minutes before sunrise and after sunset'],
  M72Z: ['מגן אברהם · 72 דקות זמניות', 'A day from עלות השחר to צאת הכוכבים, 72 proportional minutes each side'],
  M90: ['מגן אברהם · 90 min', 'A day from 90 minutes before sunrise to 90 minutes after sunset'],
  M16: ['מגן אברהם · 16.1°', 'A day from the sun 16.1° below the horizon in the morning to 16.1° in the evening'],
  GRA: ['גר״א', 'A day from sunrise to sunset'],
  TANYA: ['בעל התניא', 'A day from נץ אמיתי to שקיעה אמיתית, the sun 1.583° below the horizon']
};
const SYS_ORDER = ['M72', 'M72Z', 'M90', 'M16', 'GRA', 'TANYA'];
const firstTzeis = () => P.sel.tzeis[0] || 't8_5';
const USES = {
  // ----- fasts
  fastStart: { he: 'תחילת הצום', cat: 'alos', def: () => P.sel.alos[0] || 'a72', defL: 'your first עלות השחר',
    sub: 'The minor fasts: צום גדליה · עשרה בטבת · תענית אסתר · י״ז בתמוז. Also תענית בכורות on ערב פסח.',
    why: 'A minor [[taanit|תענית]] begins at [[alot-hashachar|עלות השחר]]. Until then you may eat, if you have not gone to sleep for the night or stipulated before sleeping that you would. You may want a different עלות השחר here from the one you keep for the morning: an earlier one to be safe, or a later one, as these fasts are rabbinic.',
    common: 'Calendars print their usual עלות השחר: Hebcal 16.1°, chabad.org 16.9°, others 72 minutes. An earlier time is the stricter choice here, as you stop eating sooner, so some use 90 minutes or 19.8°. yeshiva.org.il uses the 90-minute dawn, by degrees, for whatever must be finished before dawn.',
    notes: { a16_1: 'Hebcal’s start of a fast.', a16_9: 'chabad.org’s start of a fast.', a90: 'Stricter: eating stops 18 minutes before the 72-minute time.', a19_8: 'The 90-minute dawn by degrees: the time yeshiva.org.il gives for whatever must be done before dawn.', a120: 'The strictest common time.' },
    src: ['sa564_1'],
    sheet: [
      ['sa564_1', 'A minor fast begins at dawn. Until then one may eat and drink, as long as one has not gone to sleep for the night.'],
      ['pes93b', 'How early is dawn? The גמרא measures it as part of a day’s walk: several מילין before sunrise.'],
      ['sa459_2', 'A מיל is 18 minutes, so the four מילין we follow make 72.'],
      ['#', 'Which days'],
      ['sa550_3', 'If one of these fasts falls on שבת, it is put off to Sunday.'],
      ['sa686_2', 'תענית אסתר is the exception: it is brought forward to Thursday.'],
      ['sa470_1', 'On ערב פסח the firstborn fast as well, from the same time.']] },
  fastEnd: { he: 'סוף הצום', cat: 'tzeis', def: firstTzeis, defL: 'your first צאת הכוכבים',
    sub: 'The minor fasts: צום גדליה · עשרה בטבת · תענית אסתר · י״ז בתמוז',
    why: 'A fast ends at [[tzeit|צאת הכוכבים]], when three medium stars are out. The stricter measure — three small stars close together — applies only to the end of שבת and יום כיפור, because of their strictness. So many end a minor fast at an earlier צאת הכוכבים than the one they keep for the end of שבת.',
    common: 'Calendars differ widely here. chabad.org ends every fast at 6°. Hebcal ends the minor fasts at 7.083° outside Israel, and 15 minutes after sunset in Israel. yeshiva.org.il gives 18 minutes (ר׳ זלמן ברוך מלמד) and 15 (ר׳ שריה דבליצקי). Others use their usual צאת הכוכבים. If your community announces a time, follow it.',
    notes: { t13_5: 'The גאונים’ nightfall. Some rely on it for the rabbinic fasts; most wait a little longer.', t15: 'Hebcal’s end of the minor fasts in Israel, after ר׳ שריה דבליצקי.', t18: 'yeshiva.org.il’s end of the fasts.', t6: 'chabad.org’s end of every fast.', t7_083: 'Three medium stars, which is what a fast waits for. Hebcal’s end of the minor fasts outside Israel.', t8_5: 'Three small stars: more than a fast needs, but the same as the end of שבת on many calendars.', t72: 'For those who keep רבינו תם’s time even for fasts.' },
    src: ['sa562_1', 'mb562_3'],
    sheet: [
      ['sa562_1', 'A fast lasts until the stars are out. Sunset is not enough: one waits for three medium stars.'],
      ['mb562_1', 'This applies to every fast, the four fasts for the Temple included.'],
      ['mb562_3', 'Why medium stars, when the end of שבת needs small ones? Large stars can be seen by day, and small ones are needed only for the stricter end of שבת.'],
      ['shab35b', 'The rule behind it: one star is day, two are בין השמשות, three are night.'],
      ['mb261_23', 'How long after sunset is that? For the גאונים and the גר״א, about ¾ מיל.']] },
  tbEnd: { he: 'סוף תשעה באב', cat: 'tzeis', def: () => useId('fastEnd'), defL: 'the end of minor fasts', defAt: 'fastEnd',
    sub: 'The end of the fast of תשעה באב',
    why: 'תשעה באב is one of the four fasts, and the same rule applies to it: it ends at צאת הכוכבים, with three medium stars. So most end it at the same time as the other fasts. Some are stricter on תשעה באב, because the Sages forbade even [[bein-hashmashot|בין השמשות]] on it, and end it later.',
    common: 'Most end it with the other fasts. yeshiva.org.il and Hebcal end it at 6.45°, later than their time for the minor fasts; chabad.org at 6°, as every fast.',
    notes: { t6_45: 'yeshiva.org.il’s and Hebcal’s end of תשעה באב.', t6: 'chabad.org’s.', t15: 'Earlier than most calendars give for תשעה באב.', t13_5: 'Earlier than most calendars give for תשעה באב.' },
    src: ['mb562_1', 'mb562_3'],
    sheet: [
      ['sa553_2', 'תשעה באב is stricter than the minor fasts: its night is like its day, and its בין השמשות is already forbidden.'],
      ['sa562_1', 'Every fast ends when three medium stars are out.'],
      ['mb562_1', 'That includes the four fasts for the Temple, of which תשעה באב is one.'],
      ['mb562_3', 'Medium stars, not the small ones needed at the end of שבת.']] },
  eveEnd: { he: 'תחילת תשעה באב ויום כיפור', cat: 'shkiah', def: () => 'k_sea', defL: 'sea-level sunset',
    sub: 'The last time to eat on the eve of these fasts',
    why: 'These fasts begin at sunset the evening before: [[bein-hashmashot|בין השמשות]] is already part of the fast. On ערב יום כיפור one also adds a little time before it ([[tosefet-shabbat|תוספת]]), so stop eating a few minutes earlier still. Sea-level sunset is earlier than the sunset seen from a height, so it is the safer choice in high places.',
    common: 'Most stop eating a few minutes before sea-level sunset. On ערב יום כיפור the meal ends earlier, as candles are lit and the fast is accepted before sunset.',
    notes: { k_sea: 'The earlier time in high places, so the safer time to stop eating.', k_elev: 'Later on high ground. Few calendars use it to start a fast.' },
    src: ['sa553_2', 'sa608_1'],
    sheet: [
      ['sa553_2', 'תשעה באב begins at sunset: one eats only while it is still day, and בין השמשות is already part of the fast.'],
      ['sa608_1', 'On ערב יום כיפור one stops eating before בין השמשות, adding a little time from the weekday.'],
      ['yoma81b', 'Why add time? The תורה speaks of fasting “on the ninth”, for a fast on the tenth: we begin while it is still day.'],
      ['mb261_23', 'And בין השמשות begins at the visible sunset, for the גאונים and the גר״א.']] },
  tbChatzot: { he: 'חצות בתשעה באב', cat: 'chatzos', def: () => P.sel.chatzos[0] || 'ch', defL: 'חצות היום',
    sub: 'Midday on תשעה באב',
    why: 'Until midday on תשעה באב the mourning is at its strongest: the קינות are said until shortly before [[chatzot|חצות]], and one sits on the ground. From חצות it eases a little. Many sit on a normal seat, and at [[mincha|מנחה]] [[tallit|טלית]] and [[tefillin|תפילין]] are put on.',
    common: 'Every calendar uses the same midday.',
    src: ['sa559_3', 'mb559_12'],
    sheet: [
      ['sa559_3', 'On the night and day of תשעה באב one sits on the ground until מנחה. The רמ״א adds the custom of drawing out the קינות until a little before חצות.'],
      ['mb559_12', 'With that, the time of mourning lasts until חצות, and from then one may sit on a bench.'],
      ['sa555_1', 'And at מנחה the טלית and תפילין, left off in the morning, are put on.']] },
  ykEnd: { he: 'מוצאי יום כיפור', cat: 'motzash', def: () => useId('motz'), defL: 'the end of שבת', defAt: 'motz',
    sub: 'The end of יום כיפור',
    why: 'יום כיפור is a fast from the תורה, and like שבת it ends only when three small stars are seen close together; time is also added to it as it ends ([[tosefet-shabbat|תוספת]]). So most use their time for the end of שבת.',
    common: 'Most end יום כיפור at their time for the end of שבת, or a little later. Many who end שבת earlier wait for רבינו תם on יום כיפור; yeshiva.org.il notes that ר׳ שריה דבליצקי did so.',
    notes: { ms72: 'Many wait for it on יום כיפור, even if they end שבת earlier.', ms72z: 'רבינו תם in דקות זמניות, as ספרדים who follow הרב עובדיה יוסף do.' },
    src: ['mb562_3', 'mb261_19'],
    sheet: [
      ['yoma81b', 'Time is added to יום כיפור as it begins: “you shall afflict yourselves on the ninth”.'],
      ['yoma81b2', 'And as it ends: “from evening to evening”.'],
      ['mb261_19', 'The adding applies at both ends of every holy day.'],
      ['sa293_2', 'For the end of שבת, and so of יום כיפור, one waits for three small stars close together.'],
      ['tos35a', 'For רבינו תם, night falls only 72 minutes after sunset.']] },
  // ----- שבת and יום טוב
  motz: { he: 'מוצאי שבת', cat: 'motzash', def: () => P.sel.motzash[0] || 'ms8_5', defL: 'your first מוצאי שבת',
    sub: 'The time used for whatever waits for the end of שבת',
    why: '[[melachah|מלאכה]] waits until three small stars are seen close together, and time is added to שבת as it ends. This time is used for [[havdalah|הבדלה]], for candles when יום טוב begins on Saturday night, for נר חנוכה on מוצאי שבת and for night mitzvot on Saturday night. Every opinion you tick on the מוצאי שבת page is also shown on Saturday night.',
    src: ['sa293_2', 'mb261_19'] },
  ytEnd: { he: 'מוצאי יום טוב', cat: 'motzash', def: () => useId('motz'), defL: 'the end of שבת', defAt: 'motz',
    sub: 'The end of יום טוב on a weekday night, and candles on its second night',
    why: 'Time is added to [[yom-tov|יום טוב]] as it ends, as on שבת, so most end both at the same time. Choose another time here if your calendar gives a different one for the end of יום טוב.\n\nThe same time is used for candles on the second night of יום טוב, and on a יום טוב that begins on Saturday night: they are lit only after the first day has ended, from a flame that was already burning.',
    common: 'Most end יום טוב at the same time as שבת.',
    src: ['mb261_19'],
    sheet: [
      ['yoma81b2', 'Time is added at the end of every holy day: יום טוב as well as שבת.'],
      ['mb261_19', 'This adding applies both as it comes in and as it goes out.'],
      ['sa496_1', 'Outside Israel, whatever is forbidden on the first day of יום טוב is forbidden on the second. It is a holy day of its own, so its candles wait until the first day has ended.']] },
  // ----- night mitzvot
  omer: { he: 'ספירת העומר', cat: 'tzeis', def: firstTzeis, defL: 'your first צאת הכוכבים', anyNight: true,
    sub: 'Each night from the second night of פסח until שבועות',
    why: 'By the letter of the law the [[omer|עומר]] could be counted from [[bein-hashmashot|בין השמשות]], since counting it today is rabbinic according to most authorities. But the meticulous wait for צאת הכוכבים, when it is surely night — so some choose a later צאת הכוכבים here. On מוצאי שבת you may count from this time, even before הבדלה.',
    common: 'Most count at their usual צאת הכוכבים, after ערבית. Where ערבית is prayed early, many count again at home once the stars are out.',
    notes: { t13_5: 'Enough by the letter of the law; the meticulous wait for a later time.', t15: 'Enough by the letter of the law; the meticulous wait for a later time.', t18: 'Enough by the letter of the law; the meticulous wait for a later time.' },
    src: ['sa489_2', 'mb489_14', 'mb489_18'],
    sheet: [
      ['sa489_1', 'The count is at the start of the night; one who forgot may count all night.'],
      ['sa489_2', 'If it was counted too early, one counts again when it is dark. The meticulous wait until צאת הכוכבים.'],
      ['mb489_14', 'By the letter of the law one could count once it is dark, even before צאת הכוכבים, since counting today is rabbinic for most authorities.'],
      ['mb489_18', 'Once the stars are out one may count even before ערבית, and on מוצאי שבת even before הבדלה.']] },
  megillahNight: { he: 'מגילה בלילה', cat: 'tzeis', def: () => useId('fastEnd'), defL: 'the end of minor fasts', night: true, defAt: 'fastEnd',
    sub: 'The night reading on פורים',
    why: 'The night reading of the [[megillah|מגילה]] begins at צאת הכוכבים. It usually follows תענית אסתר, and one may not eat before hearing it, so most read it at the time the fast ends.',
    common: 'Most read it at the time תענית אסתר ends, or a little after, once the community has gathered.',
    src: ['sa687_1', 'mb687_1', 'sa692_4'],
    sheet: [
      ['sa687_1', 'The מגילה is read at night and again by day. The night reading may be done all night.'],
      ['mb687_1', 'The night reading begins at צאת הכוכבים.'],
      ['sa692_4', 'Someone under pressure, who would otherwise wait too long to eat, may hear it from פלג המנחה.'],
      ['sa686_2', 'When פורים is on Sunday, the fast is brought forward to Thursday, so the reading does not follow a fast.'],
      ['sa688_1', 'In walled cities, Jerusalem among them, the reading is on the fifteenth.']] },
  megillahDay: { he: 'מגילה ביום', cat: 'netz', def: () => P.sel.netz[0] || 'n_sea', defL: 'your first הנץ החמה',
    sub: 'The day reading on פורים',
    why: 'The day reading of the [[megillah|מגילה]] is by day: ideally from [[netz|הנץ החמה]], and [[bedieved|בדיעבד]] from [[alot-hashachar|עלות השחר]], until sunset. In walled cities, Jerusalem among them, it is on the fifteenth. When the fifteenth falls on שבת (פורים המשולש), Jerusalem reads on Friday the fourteenth, with everyone else.',
    common: 'Most read it after שחרית, from sunrise.',
    src: ['sa687_1', 'meg20a'],
    sheet: [
      ['sa687_1', 'The day reading is from sunrise, or בדיעבד from dawn, and all day.'],
      ['meg20a', 'Why from dawn? Because daytime mitzvot done after עלות השחר count.'],
      ['meg20b', 'And why does dawn count as day? Because light that keeps growing is already called “day”.'],
      ['sa688_1', 'Walled cities read on the fifteenth.']] },
  megillahEnd: { he: 'סוף זמן קריאת המגילה', cat: 'shkiah', def: () => P.sel.shkiah[0] || 'k_sea', defL: 'your first שקיעה',
    sub: 'The last time for the day reading on פורים',
    why: 'The day reading of the [[megillah|מגילה]] may be done all day, until sunset. After sunset it is already [[bein-hashmashot|בין השמשות]], when it may be night.',
    common: 'Calendars use their usual sunset.',
    src: ['sa687_1'],
    sheet: [
      ['sa687_1', 'The day reading may be done all day.'],
      ['mb261_23', 'The day ends at the visible sunset: after it comes בין השמשות, a time of doubt.']] },
  bedika: { he: 'בדיקת חמץ', cat: 'tzeis', def: firstTzeis, defL: 'your first צאת הכוכבים', night: true,
    sub: 'The night of י״ד ניסן',
    why: '[[bedikat-chametz|בדיקת חמץ]] is done at the start of the night of the fourteenth — straight after צאת הכוכבים, while a little daylight is left, so that it is not put off or forgotten. So most use an early צאת הכוכבים here. When ערב פסח falls on שבת, the search is on Thursday night.',
    common: 'Most search straight after ערבית, at their usual צאת הכוכבים.',
    src: ['sa431_1', 'mb431_1'],
    sheet: [
      ['sa431_1', 'The search is at the start of the night of the fourteenth, by the light of a candle.'],
      ['mb431_1', 'That means straight after the stars come out, while a little daylight is left, so that one does not become lax or forget.']] },
  seder: { he: 'קידוש וסדר', cat: 'tzeis', def: firstTzeis, defL: 'your first צאת הכוכבים', night: true,
    sub: 'The first night of פסח, and the second outside Israel',
    why: 'קידוש at the סדר is said only once it is dark, as the מצה and the four cups belong to the night. Some choose a later צאת הכוכבים here, to be sure it is night.',
    common: 'Most begin at their usual צאת הכוכבים; some wait longer, to be sure it is night.',
    src: ['sa472_1'],
    sheet: [
      ['sa472_1', 'The table is set while it is still day, so the סדר can begin as soon as it is dark, but not before.'],
      ['shab35b', 'Dark means three stars: one is day, two are בין השמשות, three are night.'],
      ['sa477_1', 'And the meal should end in time to eat the אפיקומן before midnight.']] },
  afikoman: { he: 'אפיקומן לפני חצות', cat: 'chatzosL', def: () => 'cl', defL: 'חצות הלילה',
    sub: 'ליל הסדר',
    why: 'The [[afikoman|אפיקומן]], eaten in memory of the קרבן פסח, should be eaten before [[chatzot|חצות הלילה]], the midpoint of the night. Some authorities hold that the מצה of the סדר, too, may be eaten only until then.',
    common: 'Every calendar uses the midpoint of the night.',
    src: ['sa477_1'],
    sheet: [
      ['sa477_1', 'One should take care to eat the אפיקומן before midnight.'],
      ['mb1_9', 'Midnight is the very middle of the night, wherever one is and however long the night.']] },
  sukkah: { he: 'סעודה בסוכה', cat: 'tzeis', def: firstTzeis, defL: 'your first צאת הכוכבים', night: true,
    sub: 'The first night of סוכות, and the second outside Israel',
    why: 'On the first night one eats in the [[sukkah|סוכה]] only once it is definitely night, and before [[chatzot|חצות]]. So some choose a later צאת הכוכבים here.',
    common: 'Most begin at their usual צאת הכוכבים.',
    src: ['sa639_3'],
    sheet: [
      ['sa639_3', 'Eating in the סוכה on the first night is an obligation, like מצה on פסח. So it waits until it is definitely night.'],
      ['shab35b', 'Night means three stars.']] },
  sukkahChatzot: { he: 'אכילה בסוכה לפני חצות', cat: 'chatzosL', def: () => 'cl', defL: 'חצות הלילה',
    sub: 'The first night of סוכות',
    why: 'The first-night meal in the [[sukkah|סוכה]] is compared to the מצה of the סדר, so it too should be eaten before [[chatzot|חצות הלילה]].',
    common: 'Every calendar uses the midpoint of the night.',
    src: ['sa639_3'],
    sheet: [
      ['sa639_3', 'The רמ״א: on the first night, eat once it is definitely night, and before midnight.'],
      ['mb1_9', 'Midnight is the very middle of the night, wherever one is.']] },
  shavuot: { he: 'ערבית וקידוש בשבועות', cat: 'tzeis', def: firstTzeis, defL: 'your first צאת הכוכבים', night: true,
    sub: 'The first night of שבועות',
    why: 'ערבית and קידוש wait until צאת הכוכבים, so that the 49 days of the עומר are complete ([[temimot|תמימות]]). Some wait for a later צאת הכוכבים to be sure.',
    common: 'Most wait for their usual צאת הכוכבים.',
    src: ['mb494_1'],
    sheet: [
      ['mb494_1', 'On the night שבועות begins, ערבית waits until צאת הכוכבים, so that the forty-nine days are complete.'],
      ['sa489_1', 'Those days are counted from the second night of פסח.']] },
  // ----- by day
  lulav: { he: 'נטילת לולב', cat: 'netz', def: () => P.sel.netz[0] || 'n_sea', defL: 'your first הנץ החמה',
    sub: 'Each day of סוכות except שבת',
    why: 'The [[lulav|לולב]] is taken by day, not at night: ideally from [[netz|הנץ החמה]], and from [[alot-hashachar|עלות השחר]] for someone who must leave early. The whole day is valid, until sunset.',
    common: 'Most take it after sunrise, often at שחרית.',
    src: ['sa652_1'],
    sheet: [
      ['sa652_1', 'The לולב is taken by day, and the whole day is valid. Its time is from sunrise; one who took it from dawn has fulfilled the mitzvah.'],
      ['meg20a', 'Why from dawn? Because daytime mitzvot done after עלות השחר count.']] },
  shofar: { he: 'תקיעת שופר', cat: 'netz', def: () => P.sel.netz[0] || 'n_sea', defL: 'your first הנץ החמה',
    sub: 'ראש השנה, unless it falls on שבת',
    why: 'The [[shofar|שופר]] is blown by day, not at night: ideally from [[netz|הנץ החמה]], and [[bedieved|בדיעבד]] from [[alot-hashachar|עלות השחר]]. It is not blown on שבת.',
    common: 'In practice it is blown during the morning service, well after sunrise.',
    src: ['sa588_1'],
    sheet: [
      ['sa588_1', 'The שופר is blown by day. Its time is from sunrise; one who blew from dawn has fulfilled the mitzvah.'],
      ['meg20a', 'The same is true of every daytime mitzvah.']] },
  // ----- ערב פסח: hours counted by the day systems you choose (each one ticked is shown)
  chametzEat: { he: 'סוף זמן אכילת חמץ', sys: 4, def: () => ['M72', 'GRA'],
    sub: 'ערב פסח: the end of the fourth שעה זמנית',
    why: '[[chametz|חמץ]] may be eaten until the end of the fourth [[shaah-zmanit|שעה זמנית]]. The Sages forbade it two hours before the תורה does, in case people are mistaken about the time on a cloudy day. Many authorities count the hours by the day from עלות השחר to צאת הכוכבים, as the [[magen-avraham|מגן אברהם]] does; the [[gra|גר״א]] by the day from sunrise to sunset, which gives a later time. The משנה ברורה advises keeping the earlier time לכתחילה.',
    common: 'Most calendars print both the מגן אברהם (72 minutes) and the גר״א, and the משנה ברורה advises finishing by the earlier. yeshiva.org.il counts from the 90-minute dawn, earlier still.',
    notes: { M72: 'The earlier time most calendars print.', GRA: 'The later time, by the day from sunrise to sunset.', M90: 'yeshiva.org.il’s count for חמץ, as a חומרא.', M16: 'The מגן אברהם’s day, by degrees.', TANYA: 'חב״ד’s count.' },
    src: ['sa443_1', 'mb443_3', 'mb443_8'],
    sheet: [
      ['sa443_1', 'חמץ may be eaten until the end of the fourth hour. From the sixth it is forbidden even to benefit from, and the fifth is in between.'],
      ['mb443_3', 'Why two hours early? On a cloudy day people may be mistaken about the time by as much as that.'],
      ['mb443_8', 'Hours of which day? Many count the day from עלות השחר to צאת הכוכבים; some from sunrise to sunset. Keep the earlier time לכתחילה.'],
      ['ma58_1', 'For the morning שמע the מגן אברהם writes that everyone counts the hours from עלות השחר. Those who follow him count ערב פסח the same way.']] },
  chametzBurn: { he: 'סוף זמן ביעור חמץ', sys: 5, def: () => ['M72', 'GRA'],
    sub: 'ערב פסח: the end of the fifth שעה זמנית',
    why: 'By the end of the fifth hour, [[chametz|חמץ]] must be burned, sold or given away ([[biur-chametz|ביעור חמץ]]); from the sixth hour it is forbidden even to benefit from. The hours are counted by the same two kinds of day.',
    common: 'As for eating חמץ: both times are printed, and the earlier is kept לכתחילה.',
    notes: { M72: 'The earlier time most calendars print.', GRA: 'The later time, by the day from sunrise to sunset.', M90: 'yeshiva.org.il’s count for חמץ, as a חומרא.', M16: 'The מגן אברהם’s day, by degrees.', TANYA: 'חב״ד’s count.' },
    src: ['sa443_1', 'mb443_8'],
    sheet: [
      ['sa443_1', 'During the fifth hour חמץ may no longer be eaten but may still be used. From the sixth hour it is forbidden even to benefit from, so it is destroyed before then.'],
      ['mb443_8', 'The hours are counted in the same day as for eating it.']] },
  breadEnd: { he: 'סוף זמן אכילת פת', sys: 9, def: () => ['GRA'],
    sub: 'ערב פסח: from the start of the tenth שעה זמנית',
    why: 'From the start of the tenth hour no bread or full meal is eaten, so that the מצה at the סדר is eaten with appetite. A little fruit or vegetables is allowed. When ערב פסח is on שבת this is not shown.',
    common: 'Most use the גר״א’s day here.',
    notes: { GRA: 'The time usually printed.', M72: 'Earlier, for those who count every hour of ערב פסח by the מגן אברהם.' },
    src: ['sa471_1'],
    sheet: [
      ['sa471_1', 'From the tenth hour one does not eat bread, so that the מצה will be eaten with appetite.'],
      ['sa472_1', 'Then the table is set, ready for the night.']] }
};
// Learn → Special times: the groups, in the order of the year. Each item is a purpose (a key of USES) or '@' and a
// special זמן with a page of its own (CATS). moed: the צומות וחגים sections about these days.
const SPECIAL_GROUPS = [
  { he: 'שבת ויום טוב', moed: ['yom-tov'], items: ['@candles', '@motzash', 'ytEnd'] },
  { he: 'צומות', moed: ['taanit', 'tisha-bav', 'yom-kippur'], items: ['fastStart', 'fastEnd', 'eveEnd', 'tbChatzot', 'tbEnd', 'ykEnd'] },
  { he: 'ראש השנה וסוכות', moed: ['rosh-hashanah', 'sukkot'], items: ['shofar', 'sukkah', 'sukkahChatzot', 'lulav'] },
  { he: 'חנוכה', moed: ['chanukah'], items: ['@chanukah', '@chanukahFri', '@chanukahSat'] },
  { he: 'פורים', moed: ['purim'], items: ['megillahNight', 'megillahDay', 'megillahEnd'] },
  { he: 'פסח', moed: ['pesach'], items: ['bedika', 'chametzEat', 'chametzBurn', 'breadEnd', 'seder', 'afikoman'] },
  { he: 'ספירת העומר ושבועות', moed: ['omer', 'shavuot'], items: ['omer', 'shavuot'] }
];
const SPECIAL_ORDER = SPECIAL_GROUPS.flatMap(g => g.items);
// the page for a purpose (the time used for the end of שבת is chosen on the מוצאי שבת page)
const useHref = k => k === 'motz' ? 'learn-motzaei-shabbat' : 'times-for-' + k;
const itemHref = it => it[0] === '@' ? 'learn-' + CAT[it.slice(1)].slug : useHref(it);
const itemName = it => it[0] === '@' ? CAT[it.slice(1)].he : USES[it].he;
// older choices kept in P under their own names
const USE_STORE = { fastStart: 'fastStart', fastEnd: 'fastEnd', motz: 'motzUse' };
const useRaw = k => USE_STORE[k] ? P[USE_STORE[k]] : (P.use || {})[k];
function useSet(k, v) {
  if (USE_STORE[k]) P[USE_STORE[k]] = v || '';
  else { P.use = P.use || {}; if (v === '' || v == null) delete P.use[k]; else P.use[k] = v; }
}
// the option used for a purpose: your choice for it, or its default
function useId(k) { const u = USES[k], v = useRaw(k); return v && OP[v] && OP[v].cat.id === u.cat ? v : u.def(); }
// the day systems used for an hour of ערב פסח
function useSys(k) { const v = useRaw(k); return Array.isArray(v) && v.length && v.every(s => SYSTEMS[s]) ? v : USES[k].def(); }
// (settings check: drop anything that no longer fits)
function normaliseUses() {
  if (!P.use || typeof P.use !== 'object' || Array.isArray(P.use)) P.use = {};
  for (const [k, v] of Object.entries(P.use)) {
    const u = USES[k];
    if (!u || USE_STORE[k]) delete P.use[k];
    else if (u.sys ? !(Array.isArray(v) && v.length && v.every(s => SYSTEMS[s])) : !(OP[v] && OP[v].cat.id === u.cat)) delete P.use[k];
  }
}
// The time the holy day that ends tonight ends: יום כיפור, שבת, or יום טוב
function holyEndId(rd) { const ev = eventsFor(rd, P.israel); return ev.some(e => e.majorFast) ? useId('ykEnd') : dow(rd) === 6 ? useId('motz') : useId('ytEnd'); }

/* ----- the controls (also on each זמן's page, for the purposes that use it) ----- */
function useControl(k, c) {
  const u = USES[k];
  if (u.sys) {
    const cur = useSys(k);
    return `<div class="usys" role="group" aria-label="Ways of counting the day">${SYS_ORDER.map(s => `<label title="${esc(plainBidi(SYSTEMS[s][1]))}"><input type="checkbox" data-usesys="${k}" value="${s}" ${cur.includes(s) ? 'checked' : ''}><span>${L(SYSTEMS[s][0])}</span></label>`).join('')}</div>`;
  }
  const cat = CAT[u.cat], raw = useRaw(k), d = OP[u.def()];
  // (each with its time today)
  const opt = (v, label, o) => `<option value="${v}" ${(raw || '') === v ? 'selected' : ''}>${esc(plainBidi(label))} — ${fmtT(o.fn(c), o.r)}</option>`;
  return `<label class="f usel"><span>${txt('Time used for ' + u.he)}</span><select data-use="${k}">${opt('', 'Same as ' + u.defL + ': ' + d.short, d)}${cat.ops.map(o => opt(o[0], o[1], OP[o[0]])).join('')}</select></label>`;
}
// The next day each purpose is used, and its times there (one pass over the coming year)
let _usesNext = null;
function usesNext() {
  const key = JSON.stringify([todayRd(), P.loc, P.israel, P.sel, P.use, P.fastStart, P.fastEnd, P.motzUse]);
  if (_usesNext && _usesNext.key === key) return _usesNext.map;
  const map = {}, need = new Set([...Object.keys(USES), ...SPECIAL_ORDER.filter(k => k[0] === '@')]), t0 = todayRd();
  for (let rd = t0; rd < t0 + 400 && need.size; rd++) {
    const ev = eventsFor(rd, P.israel);
    if (!ev.length && !ev.omer && dow(rd) < 5 && !eventsFor(rd + 1, P.israel).length) continue;   // (nothing on an ordinary weekday)
    const sp = specialEvents(rd, dayCtx(rd));
    for (const k of [...need]) {
      const hits = k[0] === '@' ? sp.filter(e => e.standalone && e.cat === k.slice(1) && (e.kind !== 'end' || e.main)) : sp.filter(e => e.use === k && (e.kind !== 'end' || e.main));
      if (hits.length) { map[k] = { rd, hits }; need.delete(k); }
    }
  }
  _usesNext = { key, map };
  return map;
}
function useNextHtml(k) {
  const n = usesNext()[k];
  if (!n) return '';
  const when = gDate(n.rd, { weekday: 'short', day: 'numeric', month: 'short', year: n.rd - todayRd() > 300 ? 'numeric' : undefined });
  const ts = n.hits.map(e => (USES[k].sys ? L(e.op) + ' ' : '') + `<b>${fmtT(e.t, e.r)}</b>`).join(' · ');
  return `<p class="small usenext">Next: ${when} · ${ts}</p>`;
}
// When a purpose is next used, in words
const nextWhen = rd => gDate(rd, { weekday: 'short', day: 'numeric', month: 'short', year: rd - todayRd() > 300 ? 'numeric' : undefined });
// Learn → Special times: a card for each, with its next time
function specialCard(it) {
  const n = usesNext()[it];
  const t = n ? n.hits.map(e => fmtT(e.t, e.r)).join(' · ') : '—';
  let choice;
  if (it[0] === '@') { const k = CAT[it.slice(1)], s = P.sel[k.id]; choice = s.length ? (k.single ? 'Your custom:' : 'Your choices:') + s.map(id => `<span class="zch">${L(OP[id].short)}</span>`).join('') : ''; }
  else { const u = USES[it]; choice = u.sys ? 'Counted by:' + useSys(it).map(x => `<span class="zch">${L(SYSTEMS[x][0])}</span>`).join('') : 'Using:<span class="zch">' + L(OP[useId(it)].short) + '</span>'; }
  return `<a class="zc" href="#${itemHref(it)}"><span class="zt${n ? '' : ' dim'}">${t}</span><span class="zn">${txt(itemName(it))}</span>
    <span class="zs">${n ? 'Next: ' + nextWhen(n.rd) : 'Not in the coming year'}</span><span class="zs">${choice}</span></a>`;
}
function specialHomeHtml() {
  return `<p class="lead">${rich('Times of the year that rely on a [[zman|זמן]]: when candles are lit, when a fast ends, when the עומר is counted, the hours of ערב פסח. Each has its own page: what it is, what is commonly used and why, your choice of time, and the sources. Times shown are the next ones, for ' + P.loc.name + '.')}</p>
    ${SPECIAL_GROUPS.map(g => `<section class="block spg"><h2 class="lg">${txt(g.he)}</h2>
      <div class="zgrid">${g.items.map(specialCard).join('')}</div>
      <p class="small mute spmoed">About these days: <span dir="rtl">${g.moed.map(m => `<a href="#moed-${m}"><bdi>${esc(MOEDMAP[m].he)}</bdi></a>`).join(' · ')}</span></p></section>`).join('')}
    <section class="block"><a class="zc moedcard" href="#moadim"><span class="zn">${txt('צומות וחגים')}</span><span class="zs">Every fast and festival on one page: the times that matter on each, and why →</span></a></section>`;
}
// The page of one purpose: what it is, what is commonly used, the choice with what each option means here, the sources
function renderUse(k) {
  const u = USES[k], n = usesNext()[k], rd = n ? n.rd : todayRd(), c = dayCtx(rd), cat = CAT[u.cat];
  const on = n ? 'on ' + nextWhen(rd) + ', the next time it applies' : 'today';
  const night = u.night ? `<p class="small mute">${rich('On a night after שבת or יום טוב this also waits for it to end, at your time for its end if that is later.')}</p>` : '';
  let choose;
  if (u.sys) {
    const cur = useSys(k);
    choose = `<h2 style="margin-top:30px">Choose how the day is counted</h2>
      <p class="small mute">Tick one or more: each one ticked is shown on your home page. Times are for ${esc(P.loc.name)} ${on}.</p>
      <div class="opts">${SYS_ORDER.map(s => `<label class="opt"><input type="checkbox" data-usesys="${k}" value="${s}" ${cur.includes(s) ? 'checked' : ''}>
        <span class="ob"><b>${L(SYSTEMS[s][0])}</b><span class="small mute">${rich(SYSTEMS[s][1])}</span>${u.notes && u.notes[s] ? `<span class="who">${rich(u.notes[s])}</span>` : ''}</span><span class="t">${fmtT(c.Z(s, u.sys), 'f')}</span></label>`).join('')}</div>`;
  } else if (cat.ops.length < 2) {
    const o = OP[u.def()];
    choose = `<h2 style="margin-top:30px">How it is worked out</h2>
      <div class="opts"><div class="opt one"><span></span><span class="ob"><b>${L(o.short)}</b><span class="small mute">${rich(o.desc)}</span><span class="who">${rich(o.who)}</span></span><span class="t">${fmtT(o.fn(c), o.r)}</span></div></div>
      <p class="small mute">${rich('There is one way of working this out: the same as [[zman|' + cat.he + ']]')} (<a href="#learn-${cat.slug}">${txt(cat.he)}</a>). Times are for ${esc(P.loc.name)} ${on}.</p>`;
  } else {
    const raw = useRaw(k) || '', d = OP[u.def()];
    const opt = (v, o, name, extra) => `<label class="opt"><input type="radio" name="use-${k}" data-use="${k}" value="${v}" ${raw === v ? 'checked' : ''}>
      <span class="ob"><b>${L(name)}</b><span class="small mute">${rich(o.desc)}</span>${extra}</span><span class="t">${fmtT(o.fn(c), o.r)}</span></label>`;
    const note = id => u.notes && u.notes[id] ? `<span class="who unote"><b>Here:</b> ${rich(u.notes[id])}</span>` : '';
    choose = `<h2 style="margin-top:30px">Choose the time used</h2>
      <p class="small mute">${rich('It appears on your home page on the days it applies. Unless you choose otherwise, it follows ' + u.defL + '. Times are for ' + P.loc.name + ' ' + on + '.')}</p>
      <div class="opts">${opt('', d, 'Same as ' + u.defL + ' · ' + d.short, u.defAt ? `<span class="who">Change that on <a href="#${useHref(u.defAt)}">its page</a>, and this follows.</span>` : /^your first/.test(u.defL) ? `<span class="who">Change that on the <a href="#learn-${cat.slug}">${txt(cat.he)}</a> page, and this follows.</span>` : '')}
      ${cat.ops.map(o => opt(o[0], OP[o[0]], o[1], note(o[0]) + `<span class="who">${rich(o[5] || '')}</span>`)).join('')}</div>`;
  }
  const i = SPECIAL_ORDER.indexOf(k), prev = SPECIAL_ORDER[i - 1], next = SPECIAL_ORDER[i + 1];
  const moed = (SPECIAL_GROUPS.find(g => g.items.includes(k)) || { moed: [] }).moed;
  $('#v-learn').innerHTML = `<div class="zpage"><a class="back" href="#special">← All special times</a>
    <div class="zh"><h1>${txt(u.he)}</h1></div>
    <p class="small mute spsub">${rich(u.sub)}</p>
    <div class="about">${paras(u.about || u.why, 'lead')}</div>${night}
    ${u.common ? `<div class="common"><b>What is commonly used, and why</b>${rich(u.common)}</div>` : ''}
    ${useNextHtml(k)}
    ${choose}
    <h2 style="margin-top:34px">Source sheet</h2>
    ${u.sheet ? `<p class="small mute">${rich('The sources in order, each introduced by why it comes next.')}</p>${sheetHtml(u.sheet)}` : srcChips(u.src)}
    <p class="small spmoed">${u.sys ? '' : `Based on <a href="#learn-${cat.slug}">${txt(cat.he)}</a>. `}About these days: <span dir="rtl">${moed.map(m => `<a href="#moed-${m}"><bdi>${esc(MOEDMAP[m].he)}</bdi></a>`).join(' · ')}</span></p>
    <nav class="pn" aria-label="Other special times">${prev ? `<a href="#${itemHref(prev)}"><small>← Previous</small>${txt(itemName(prev))}</a>` : ''}${next ? `<a class="nx" href="#${itemHref(next)}"><small>Next →</small>${txt(itemName(next))}</a>` : ''}</nav></div>`;
}
// On a זמן's page: the purposes that use one of its options
function usesPanel(catId, c) {
  const ks = Object.keys(USES).filter(k => USES[k].cat === catId);
  const sys = catId === 'tefillah' || catId === 'shema';
  if (!ks.length && !sys) return '';
  return `<div class="panel motz"><h3 style="margin:0 0 4px">${txt('Times for particular purposes')}</h3>
    ${ks.map(k => `${useControl(k, c)}<p class="small mute" style="margin:4px 0 0">${rich(USES[k].sub)} · <a href="#${useHref(k)}">${k === 'motz' ? 'What it is used for' : 'Its page: why it may differ'} →</a></p>`).join('')}
    ${sys ? `<p class="small mute">${rich('The hours of ערב פסח — the last time to eat חמץ and to burn it — have their own choice of how the day is counted.')} <a href="#times-for-chametzEat">Choose →</a></p>` : ''}
    <p class="small" style="margin-top:10px"><a href="#special">All the special times →</a></p></div>`;
}
// The purposes a fast or festival uses (on the צומות וחגים page)
const MOED_USES = { taanit: ['fastStart', 'fastEnd'], 'tisha-bav': ['eveEnd', 'tbChatzot', 'tbEnd'], 'yom-kippur': ['eveEnd', 'ykEnd'], 'rosh-hashanah': ['shofar'], sukkot: ['sukkah', 'sukkahChatzot', 'lulav'],
  pesach: ['bedika', 'chametzEat', 'chametzBurn', 'breadEnd', 'seder', 'afikoman'], omer: ['omer'], shavuot: ['shavuot'], purim: ['megillahNight', 'megillahDay', 'megillahEnd'], 'yom-tov': ['motz', 'ytEnd'],
  chanukah: ['@chanukah', '@chanukahFri', '@chanukahSat'] };
// (a Hebrew list, so it reads right to left: the links in one right-to-left run)
const moedUsesHtml = slug => MOED_USES[slug] ? `<p class="small useln">Each time’s own page, with your choice: <span dir="rtl">${MOED_USES[slug].map(k => `<a href="#${itemHref(k)}"><bdi>${esc(itemName(k))}</bdi></a>`).join(' · ')}</span></p>` : '';
