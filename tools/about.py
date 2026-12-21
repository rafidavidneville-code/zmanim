# The explanation at the top of each זמן page. Paragraphs are separated by a blank line ("\n\n").
# Keep sentences short and plain. Follow the Hebrew-order rules in sheets.py.

ABOUT = {
'alos': '''עלות השחר is dawn: the first light on the eastern horizon, while the sun is still well below it. The [[gemara|גמרא]] calls this growing light “day”, so in [[halachah|הלכה]] the day begins here. A minor [[taanit|תענית]] begins at עלות השחר, and a daytime [[mitzvah|מצוה]] done after it counts, at least [[bedieved|בדיעבד]]. The proper time for most daytime mitzvot is still sunrise; dawn is the fallback for someone who must start early.

How long before sunrise is dawn? The גמרא answers with a walk. An average person walks 40 [[mil|מילין]] in a day, and the time from dawn to sunrise is four of them. (The גמרא also cites a view of five, but rejects it.) So everything depends on how long it takes to walk a מיל. The [[shulchan-aruch|שולחן ערוך]] gives 18 minutes, which makes 72 minutes; others give 22½ or 24 minutes.

There is a second question: are those minutes fixed, or a share of the day that grows in summer and shrinks in winter? And because the גמרא is describing a level of light, many today measure dawn by how far the sun is below the horizon instead. You can choose a separate עלות השחר for the start of fasts below.''',

'misheyakir': '''משיכיר means “when one recognises”. It is the first point in the morning when there is enough light to tell things apart. The [[shulchan-aruch|שולחן ערוך]] uses this moment for three things: the ברכה on ציצית, putting on [[tefillin|תפילין]], and the earliest proper time for the morning [[kriat-shema|קריאת שמע]]. If שמע is said earlier, after [[alot-hashachar|עלות השחר]], it counts only בדיעבד.

The [[mishnah|משנה]] defines the time by sight: when one can tell the blue thread of ציצית from the white. The [[gemara|גמרא]] brings other tests, such as telling a wolf from a dog, and rules like the view of אחרים: when one can recognise an acquaintance four [[amah|אמות]] away.

Because the test is something you see, none of the sources gives it in minutes. Later authorities turned it into a depth of the sun below the horizon, and their estimates differ by several minutes.''',

'netz': '''הנץ החמה is sunrise: the moment the top of the sun appears over the horizon. Daytime [[mitzvah|מצוות]] such as שופר and לולב, the [[megillah|מגילה]] and ברית מילה are done [[lechatchilah|לכתחילה]] from sunrise, and only in case of need from [[alot-hashachar|עלות השחר]]. Sunrise is also the ideal moment to begin the [[amidah|עמידה]] of [[shacharit|שחרית]].

The [[vatikin|ותיקין]] timed [[kriat-shema|קריאת שמע]] and its ברכות to end just before sunrise. That way the ברכה about redemption leads straight into the עמידה as the sun rises. The [[rambam|רמב״ם]] says to begin about a tenth of an hour before sunrise.

Most calendars use sunrise over a flat, sea-level horizon. The [[mishnah-berurah|משנה ברורה]] describes it as the moment the sun first shines on the mountaintops. Some ותיקין minyanim use the sunrise actually visible from where they stand, which can be several minutes later behind hills.''',

'shema': '''The morning [[kriat-shema|קריאת שמע]] fulfils the verse “when you rise up”. The [[mishnah|משנה]] allows it until three hours into the day, “for that is when princes rise”, and the halachah follows this. Because the obligation comes from the תורה, the deadline is taken seriously. The earliest proper time is [[misheyakir|משיכיר]], and the ideal is to finish just before sunrise, like the [[vatikin|ותיקין]].

The three hours are [[shaah-zmanit|שעות זמניות]]: each is a twelfth of the day, however long the day is. So the deadline depends on where the day starts and ends. The [[magen-avraham|מגן אברהם]] counts from עלות השחר to צאת הכוכבים. The [[gra|גר״א]] counts from sunrise to sunset, which puts his deadline roughly 35–50 minutes later.

If the time passes, the ברכות of שמע may still be said until the end of the fourth hour. שמע itself may be read all day, but no longer as the mitzvah in its proper time.''',

'tefillah': '''The [[amidah|עמידה]] of [[shacharit|שחרית]] corresponds to the morning [[tamid|תמיד]] offering, so its time follows the תמיד. In the [[mishnah|משנה]] the חכמים allow it until midday. ר׳ יהודה allows it only until four hours into the day, because he holds that the morning תמיד was offered no later than that. The [[rambam|רמב״ם]] and the [[shulchan-aruch|שולחן ערוך]] rule like ר׳ יהודה: the deadline is the end of the fourth [[shaah-zmanit|שעה זמנית]], a third of the day.

Someone who missed it may still pray until [[chatzot|חצות]]. They receive the reward for praying, though not for praying on time. After midday, the [[rema|רמ״א]] says, שחרית may no longer be said. If it was missed by mistake or for reasons beyond one’s control, it is made up by saying the עמידה of [[mincha|מנחה]] twice.

As with שמע, the four hours are counted either in the [[magen-avraham|מגן אברהם]]’s day or in the [[gra|גר״א]]’s. The same four-hour mark is the last time to eat [[chametz|חמץ]] on [[erev|ערב]] פסח.''',

'chatzos': '''חצות היום is midday: the moment halfway between sunrise and sunset, when the sun is at its highest. Every opinion agrees on it. The [[magen-avraham|מגן אברהם]] lengthens the day equally at both ends, so his midday falls at the same moment as the [[gra|גר״א]]’s.

Midday is rarely exactly 12:00 on the clock. During the year it drifts by up to about a quarter of an hour either way, and it also depends on how far east or west you are within your time zone.

Several laws depend on it. It is the final deadline for [[shacharit|שחרית]], and half an hour later [[mincha|מנחה]] may begin, at מנחה גדולה. On [[erev|ערב]] פסח it is when [[chametz|חמץ]] becomes forbidden by תורה law. And on תשעה באב, the strictest mourning practices, such as sitting on the ground, ease from midday.''',

'minchaG': '''[[mincha|מנחה]] corresponds to the afternoon [[tamid|תמיד]] offering, and its times come from the times of the תמיד. The earliest is מנחה גדולה, “the great מנחה”: six and a half [[shaah-zmanit|שעות זמניות]] into the day, half an hour after midday. One who prays from then has fulfilled the obligation.

Why then? By תורה law the תמיד could be slaughtered as soon as the sun had clearly begun to go down, half an hour after midday. It was usually brought much later. But on an [[erev|ערב]] פסח that fell on a Friday, it was brought at six and a half hours, to leave time for the פסח offerings before שבת.

The usual time of the תמיד, three hours later, gives מנחה קטנה, which the [[shulchan-aruch|שולחן ערוך]] calls the main time. Still, praying from מנחה גדולה is common and fully valid, for example at work or on a short winter afternoon. The “half hour” after midday is read either as half a שעה זמנית or as 30 clock minutes, and many calendars print whichever is later.''',

'minchaK': '''מנחה קטנה, “the small מנחה”, begins nine and a half [[shaah-zmanit|שעות זמניות]] into the day, two and a half hours before it ends. That is when the afternoon [[tamid|תמיד]] was normally offered. Each day it was held back until then, so that people’s private offerings could be brought first.

So the [[shulchan-aruch|שולחן ערוך]] calls this the main time for [[mincha|מנחה]]. The [[mishnah-berurah|משנה ברורה]] says to aim for it [[lechatchilah|לכתחילה]], though מנחה said from מנחה גדולה is valid.

מנחה קטנה lasts until [[plag|פלג המנחה]] according to ר׳ יהודה, or until evening according to the חכמים; the page on פלג המנחה explains how to choose. The [[rambam|רמב״ם]] allows מנחה until sunset. In practice many communities pray מנחה late in the afternoon and go straight on to [[maariv|ערבית]].''',

'plag': '''פלג המנחה, “half of מנחה”, is the midpoint of מנחה קטנה: 10¾ [[shaah-zmanit|שעות זמניות]] into the day, or 1¼ hours before its end. ר׳ יהודה holds in the [[mishnah|משנה]] that מנחה may be said only until this point, because the afternoon [[tamid|תמיד]] could be offered only until then. The חכמים say until evening.

For ר׳ יהודה, the time after פלג המנחה already counts as evening, so [[maariv|ערבית]] may be said from then. The [[gemara|גמרא]] does not decide between the two views: one who follows either has acted properly. But the [[mishnah-berurah|משנה ברורה]] adds that you must be consistent. Do not pray מנחה after פלג המנחה like the חכמים and then ערבית before nightfall like ר׳ יהודה, and certainly not on the same day.

פלג המנחה is also the earliest time to accept שבת, light candles and make קידוש. That is what makes early שבת in summer possible. It is also the earliest time to light the [[chanukah|חנוכה]] lights on Friday. Even when שבת starts early, the evening [[kriat-shema|קריאת שמע]] must be said again after [[tzeit|צאת הכוכבים]].''',

'shkiah': '''שקיעה is sunset: the moment the sun disappears below the horizon. After it comes [[bein-hashmashot|בין השמשות]], a twilight that the חכמים treat as a doubt. It may still be day or may already be night, so the stringencies of both apply.

So on Friday afternoon, [[melachah|מלאכה]] must stop and the candles must be lit before sunset. [[mincha|מנחה]] should be finished before it, and a fast day cannot end until well after it.

When twilight begins, and how long it lasts, is one of the great disputes about time. The [[gemara|גמרא]] in שבת gives בין השמשות three quarters of a [[mil|מיל]], but in פסחים it says four מילין pass between sunset and the stars. The [[geonim|גאונים]], the [[rambam|רמב״ם]] and the [[gra|גר״א]] start בין השמשות at the visible sunset, with night about ¾ מיל later. [[rabbeinu-tam|רבינו תם]] resolves the contradiction with two “sunsets”: for him בין השמשות begins only 3¼ מילין after the visible sunset.

In practice the [[mishnah-berurah|משנה ברורה]] rules that everyone must stop מלאכה at the visible sunset, whatever they hold about when שבת ends.''',

'candles': '''On Friday afternoon the שבת candles are lit before sunset, because lighting a fire is forbidden on שבת itself, including during [[bein-hashmashot|בין השמשות]]. In most homes the woman who lights accepts שבת with the lighting. So candle-lighting time is, in practice, when שבת begins for her. Others in the household may still do [[melachah|מלאכה]] until ברכו, but never after sunset.

There is also a [[mitzvah|מצוה]] to add time from the weekday onto שבת, called [[tosefet-shabbat|תוספת שבת]]; it is learned from יום כיפור. The custom of lighting a fixed number of minutes before sunset grew out of these two concerns: to light while it is clearly day, and to add to שבת. The number varies by city: 18 minutes in most places, 20 to 30 in some, and 40 in Jerusalem.

Candles may be lit as early as [[plag|פלג המנחה]], but only if שבת is accepted with them; lit any earlier, they do not look like lights for שבת. On the second night of [[yom-tov|יום טוב]], or when יום טוב follows שבת, candles are lit only after nightfall, from an existing flame.''',

'tzeis': '''Night begins at צאת הכוכבים, when three medium-sized stars can be seen. From then the new date begins and the evening שמע may be said. Fasts end, and so do שבת and [[yom-tov|יום טוב]].

The [[mishnah|משנה]] starts the evening [[kriat-shema|קריאת שמע]] when the כהנים could eat תרומה, and the [[gemara|גמרא]] links that moment to the coming out of the stars. Because stars are hard to tell apart, the [[shulchan-aruch|שולחן ערוך]] requires three small stars close together before ending שבת.

How long after sunset that is depends on the dispute over twilight (see שקיעה). The [[geonim|גאונים]], the [[rambam|רמב״ם]] and the [[gra|גר״א]] put nightfall a short time after sunset. [[rabbeinu-tam|רבינו תם]] puts it 72 minutes after sunset, four [[mil|מילין]] later. So many use one צאת הכוכבים for weekday matters and a later one for the end of שבת, which has its own page: מוצאי שבת. Some also use an earlier one for the end of fasts, which you can choose below.''',

"motzash": '''שבת ends at nightfall, when three small stars can be seen close together. Until then it may still be שבת, so [[melachah|מלאכה]] waits, and [[havdalah|הבדלה]] is said after it. The same time ends [[yom-tov|יום טוב]] and יום כיפור.

Why is it a separate time from צאת הכוכבים? For the end of שבת the [[shulchan-aruch|שולחן ערוך]] asks for more than usual: three small stars, not medium ones, and close together. There is also a [[mitzvah|מצוה]] to add to שבת at its end as well as at its start ([[tosefet-shabbat|תוספת שבת]]). So many communities wait longer on Saturday night than they do for the evening שמע on a weekday.

The biggest question is the dispute about twilight (see שקיעה). For the [[geonim|גאונים]] and the [[gra|גר״א]], night comes a short time after sunset. Calendars turn the three small stars into a depth of the sun, such as 8.5°, or into fixed minutes, from about 40 in Israel to 50 in New York. For [[rabbeinu-tam|רבינו תם]], night comes 72 minutes after sunset. Many [[chassidim|חסידים]] and [[sefardim|ספרדים]] wait until then, and others do so as a [[chumra|חומרא]] when they can.

You can tick more than one opinion, and each appears on your home page on Saturday night. Below you can choose which one the site uses for whatever waits for the end of שבת or יום טוב: the end of יום כיפור, candles for a second day of יום טוב, and נר חנוכה on מוצאי שבת.''',

"chanukah": '''The [[gemara|גמרא]] gives the time for lighting in one line: from sunset until the last people have left the marketplace. That is while there is still someone in the street to see the lights, so the miracle is publicised ([[pirsumei-nisa|פרסומי ניסא]]). Each end of that window raises a question.

First, which sunset? The טור and the [[shulchan-aruch|שולחן ערוך]] say “the end of sunset”, which the [[mishnah-berurah|משנה ברורה]] explains as צאת הכוכבים. Many [[rishonim|ראשונים]] understand it as the start of a second sunset, about a quarter of an hour before nightfall, and the [[gra|גר״א]] lit then, before ערבית. In Israel most people light at sunset; outside Israel many light at nightfall.

Second, is “until the marketplace empties”, about half an hour, a deadline? For the [[rambam|רמב״ם]] it is: once it has passed, you can no longer light. For תוספות and the טור it mainly tells us how long the lights must burn. Today we light indoors for the household, so you may still light later in the evening, with a ברכה, while the family is awake. The [[rema|רמ״א]] adds that you may light all night if necessary.

Either way, the lights must burn for at least half an hour, and a night with no lighting cannot be made up. Once the time has come, do not sit down to eat or learn first. Someone who will be busy later may light from [[plag|פלג המנחה]], with enough oil to last until half an hour after nightfall. ערב שבת and [[motzaei-shabbat|מוצאי שבת]] have pages of their own, linked below.''',

"chanukahFri": '''On a weekday the [[chanukah|חנוכה]] lights belong after sunset. On Friday, though, שבת has begun by then and no fire may be lit. So on [[erev|ערב]] שבת they are lit while it is still day, with the usual ברכות, and before the שבת candles.

Why before the candles? The בה״ג holds that lighting the שבת candles is itself accepting שבת, after which no fire may be lit. תוספות disagree, but lighting the חנוכה lights first satisfies both views. For a woman the order is essential, since she does accept שבת with her candles. If she has already lit them, someone else must light the חנוכה lights.

How early? Not before [[plag|פלג המנחה]], an hour and a quarter of [[shaah-zmanit|שעות זמניות]] before nightfall. It is best to pray מנחה first and then light.

Because they are lit so early, the lights need much more oil than on a weekday: lights that go out before dark publicise nothing. They must burn until at least half an hour after צאת הכוכבים. The usual small candles often do not last that long, so use larger candles or more oil, or at least make sure that one light lasts.''',

"chanukahSat": '''No fire may be lit until שבת is over. So on [[motzaei-shabbat|מוצאי שבת]] the [[chanukah|חנוכה]] lights wait for the end of שבת, at the time you chose on the מוצאי שבת page. Before lighting, say אתה חוננתנו in ערבית, or the words ברוך המבדיל בין קודש לחול.

Then comes the question of order, where two rules pull in opposite directions. The more frequent [[mitzvah|מצוה]] comes first, which favours [[havdalah|הבדלה]], said every week. But we see שבת out as late as we can, which favours lighting first and making הבדלה afterwards.

The [[shulchan-aruch|שולחן ערוך]] puts the חנוכה lights first in [[beit-knesset|בית כנסת]], and the [[rema|רמ״א]] says the same at home. The [[mishnah-berurah|משנה ברורה]] explains that delaying the end of שבת wins, and that lighting first also publicises the miracle. The ט״ז, following the מהר״ל, makes הבדלה first at home. The משנה ברורה concludes that at home either order is acceptable, while in בית כנסת the lights always come first. Choose your family’s custom below.

The חנוכה lights may not be used for anything, so they cannot serve as the הבדלה flame; use a separate candle. As on every night, they should burn for at least half an hour.''',

'chatzosL': '''חצות הלילה is midnight: twelve hours after midday, when the sun is at its lowest, and almost exactly halfway between sunset and the next sunrise.

By the letter of the law the evening [[kriat-shema|קריאת שמע]] may be said all night, until dawn. But the חכמים set midnight as the deadline, so that people would not put it off and miss it altogether. The [[shulchan-aruch|שולחן ערוך]] rules this way, and [[maariv|ערבית]] too should be said before midnight [[lechatchilah|לכתחילה]].

On ליל הסדר the [[afikoman|אפיקומן]] should be eaten before midnight, and on the first night of סוכות the meal in the [[sukkah|סוכה]]. Many say [[tikkun-chatzot|תיקון חצות]], mourning the destruction of the בית המקדש, after midnight.''',
}
