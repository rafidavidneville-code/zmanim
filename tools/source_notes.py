"""Highlights and 'what we learn' notes for each source in make_sources.py.

key: (Hebrew phrases to highlight, matching English phrases to highlight, note)
Phrases must appear verbatim in the excerpt / translation; make_sources.py checks this.
Notes may link dictionary terms with [[slug]] or [[slug|label]].
"""

NOTES = {
    'pes93b': (
        ['''מעלות השחר ועד הנץ החמה חמשת מילין''', '''משקיעת החמה ועד צאת הכוכבים חמשת מילין'''],
        ['From עלות השחר until הנץ החמה is five מילין', 'from sunset until צאת הכוכבים is five מילין'],
        'The first view in the [[gemara|גמרא]] puts five [[mil|מילין]] between עלות השחר and sunrise. With an 18-minute מיל that is 90 minutes, which is one source for the 90-minute עלות השחר. The גמרא goes on to reject this view (next source), but some keep 90 minutes as a [[chumra|חומרא]].'),
    'pes94a': (
        ['''ומעלות השחר עד הנץ החמה ארבעת מילין''', '''משקיעת החמה ועד צאת הכוכבים ארבעת מילין''', '''תיובתא דעולא תיובתא'''],
        ['From עלות השחר until הנץ החמה is four מילין', 'from sunset until צאת הכוכבים is four מילין', 'This refutes רבא and עולא — a refutation'],
        'ר׳ יהודה’s four [[mil|מילין]] refutes the five-מיל view, so הלכה follows four. At 18 minutes a מיל, that is the 72 minutes behind the classic עלות השחר and [[rabbeinu-tam|רבינו תם]]’s צאת הכוכבים. And since a day’s walk is ten [[parsah|פרסאות]] (40 מילין), four מילין is also a tenth of the day — the basis for counting 72 [[zmaniyot|דקות זמניות]].'),
    'ber9b': (
        ['''ואחרים אומרים משיראה את חברו רחוק ד' אמות ויכירנו''', '''אמר רב הונא הלכה כאחרים''', '''לתפילין כאחרים''', '''לק"ש כותיקין'''],
        ['from when one can see his friend four אמות away and recognise him', 'the halachah follows אחרים', 'for תפילין, like אחרים', 'for קריאת שמע, like the ותיקין'],
        'This defines [[misheyakir|משיכיר]]: enough light to recognise an acquaintance at four [[amah|אמות]], and הלכה follows it. From then [[tefillin|תפילין]] may be put on; for [[kriat-shema|קריאת שמע]] the ideal is to time it like the [[vatikin|ותיקין]], finishing at sunrise.'),
    'ber9bv': (
        ['''ותיקין היו גומרין אותה עם הנץ החמה''', '''כדי שיסמוך גאולה לתפלה'''],
        ['the ותיקין would finish it with הנץ החמה', 'so as to join גאולה to תפילה'],
        'Praying [[vatikin|כוותיקין]] means finishing קריאת שמע and its ברכות (ending with גאל ישראל) just as the sun rises, so that the [[amidah|עמידה]] begins at [[netz|הנץ החמה]] with no break. That is why sunrise is the ideal start for שחרית.'),
    'mber12': (
        ['''משיכיר בין תכלת ללבן''', '''רבי יהושע אומר עד שלש שעות''', '''הקורא מכאן ואילך לא הפסיד'''],
        ['From when one can tell תכלת from white', 'ר׳ יהושע says: until three hours', 'One who reads it later loses nothing'],
        'The morning שמע may be said from first light until the end of three hours; הלכה follows ר׳ יהושע. These are [[shaah-zmanit|שעות זמניות]], so סוף זמן קריאת שמע depends on how long the day is. It also depends on where the day starts: at עלות השחר for the [[magen-avraham|מגן אברהם]], or at sunrise for the [[gra|גר״א]].'),
    'mber41': (
        ['''רבי יהודה אומר עד ארבע שעות''', '''תפלת המנחה עד הערב''', '''רבי יהודה אומר עד פלג המנחה'''],
        ['ר׳ יהודה says, until four hours', 'The תפילה of מנחה, until evening', 'ר׳ יהודה says, until פלג המנחה'],
        'Two rulings come from this [[mishnah|משנה]]. For שחרית we follow ר׳ יהודה: four hours (סוף זמן תפילה). For מנחה, the חכמים say until evening and ר׳ יהודה until [[plag|פלג המנחה]] — which is why פלג המנחה divides מנחה from the earliest מעריב for those who follow ר׳ יהודה.'),
    'ber26bt': (
        ['''תפלות כנגד תמידין תקנום'''],
        ['the תפילות were instituted to correspond to the תמידין'],
        'Because the תפילות correspond to the daily [[tamid|תמיד]] offerings, their times follow the times of the תמיד. That is why מנחה begins when the afternoon תמיד could be brought — half an hour after חצות.'),
    'ber26bm': (
        ['''מנחה גדולה משש שעות ומחצה ולמעלה''', '''מנחה קטנה מתשע שעות ומחצה ולמעלה'''],
        ['From six and a half hours onward', 'From nine and a half hours onward'],
        'The two times for מנחה are מנחה גדולה, at 6½ hours, and מנחה קטנה, at 9½ hours into the day — counted, like all the Sages’ hours, in [[shaah-zmanit|שעות זמניות]].'),
    'ber26bp': (
        ['''פלג המנחה אחרונה אמרו והיא י"א שעות חסר רביע'''],
        ['they meant the last half, which is eleven hours less a quarter'],
        'פלג המנחה is the midpoint of מנחה קטנה (9½ to 12 hours): 10¾ hours into the day, or 1¼ [[shaah-zmanit|שעות זמניות]] before its end.'),
    'ber27a': (
        ['''דעבד כמר עבד ודעבד כמר עבד'''],
        ['one who acts like this master has acted properly, and one who acts like that master has acted properly'],
        'The dispute over [[plag|פלג המנחה]] was never decided, so one may follow either view: pray מנחה until evening, or pray מעריב from פלג המנחה. The [[poskim|פוסקים]] add that one should not follow both views on the same day.'),
    'shab21b': (
        ["מצותה משתשקע החמה עד שתכלה רגל מן השוק"],
        ['Its mitzvah is from when the sun sets until the last people have left the marketplace'],
        'One sentence sets both ends of the time for [[chanukah|נר חנוכה]]: it begins at sunset and lasts while people are still in the street to see the lights ([[pirsumei-nisa|פרסומי ניסא]]). Everything after this asks what each end means.'),
    'shab34b': (
        ['''אלא תלתא ריבעי מילא'''],
        ['three quarters of a מיל'],
        '[[bein-hashmashot|בין השמשות]] lasts three quarters of a [[mil|מיל]] — 13½ minutes with an 18-minute מיל. For the [[geonim|גאונים]] and the [[gra|גר״א]] it starts at visible sunset, so night comes about 13½ minutes later; for [[rabbeinu-tam|רבינו תם]] it starts only 3¼ מילין after sunset.'),
    'shab35b': (
        ['''כוכב אחד יום שנים בין השמשות שלשה לילה''', '''אלא בינונים'''],
        ['one star — day; two — בין השמשות; three — night', 'but the medium ones'],
        'Night — [[tzeit|צאת הכוכבים]] — is when three medium stars are visible. Because it is hard to judge which stars are “medium”, the [[shulchan-aruch|שולחן ערוך]] requires three small stars to end שבת, and modern calendars turn the sight of the stars into a depth of the sun below the horizon (e.g. 7.083° or 8.5°).'),
    'yoma81b': (
        ['''מתחיל ומתענה מבעוד יום''', '''מכאן שמוסיפין מחול על הקודש'''],
        ['One begins fasting while it is still day', 'we add from the weekday onto the holy day'],
        'The source of [[tosefet-shabbat|תוספת שבת]]: we add time to holy days, starting before sunset and ending after nightfall. Lighting candles before [[shkiah|שקיעה]], and waiting after צאת הכוכבים before ending שבת, both come from here.'),
    'yoma81b2': (
        ['ביציאתו מנין', 'מערב עד ערב', 'כל מקום שנאמר שבות'],
        ['how do we know its end?', '“from evening to evening”', 'Wherever rest is commanded'],
        'The other half of [[tosefet-shabbat|תוספת שבת]]: time is added at the end of a holy day as well as at its start, and this applies to every שבת and [[yom-tov|יום טוב]]. It is one reason many wait a little after nightfall before ending שבת.'),
    'sa293_1': (
        ['כדי להוסיף מחל על הקדש'],
        ['so as to add from the weekday onto the holy day'],
        'Adding to שבת at its end is a practical rule: ערבית on Saturday night is not rushed. So the end of שבת is usually given a little later than the weekday צאת הכוכבים.'),
    'sa18_3': (
        ['''משיכיר בין תכלת שבה ללבן שבה'''],
        ['From when one can tell its תכלת from its white'],
        'The ברכה on [[tallit|ציצית]] is said once there is light enough to tell תכלת from white — about [[misheyakir|משיכיר]]. Before then one does not yet say the ברכה.'),
    'sa30_1': (
        ['''משיראה את חברו הרגיל עמו קצת ברחוק ארבע אמות ויכירנו'''],
        ['from when one can see a friend he is used to, a little way off at four אמות, and recognise him'],
        '[[tefillin|תפילין]] may be put on from [[misheyakir|משיכיר]], when an acquaintance can be recognised at four [[amah|אמות]] — the times on the משיכיר page.'),
    'sa58_1': (
        ['''ונמשך זמנה עד סוף ג' שעות שהוא רביע היום''', '''ומצוה מן המבחר לקרותה כותיקים''', '''כדי שיסים קריאת שמע וברכותיה עם הנץ החמה'''],
        ['it continues until the end of three hours, a quarter of the day', 'The choicest way is to read it like the ותיקין', 'so as to finish קריאת שמע and its ברכות with הנץ החמה'],
        'Two זמנים are fixed here: [[misheyakir|משיכיר]] as the start of the morning קריאת שמע, and the end of three hours — a quarter of the day — as its deadline (סוף זמן קריאת שמע). The best way is to finish just before sunrise, like the [[vatikin|ותיקין]].'),
    'sa89_1': (
        ['''מצותה שיתחיל עם הנץ החמה''', '''ואם התפלל משעלה עמוד השחר והאיר פני המזרח, יצא''', '''ונמשך זמנה עד סוף ד' שעות, שהוא שליש היום''', '''שכר תפלה מיהא אכא'''],
        ['its mitzvah is to begin with הנץ החמה', 'if one prayed from when עמוד השחר rose and lit up the east, he has fulfilled his obligation', 'Its time lasts until the end of four hours, a third of the day', 'he does get the reward of prayer'],
        'This sets the whole morning schedule for שחרית. It begins ideally at [[netz|הנץ החמה]], or [[bedieved|בדיעבד]] at [[alot-hashachar|עלות השחר]]. It ends after four [[shaah-zmanit|שעות זמניות]], which is the time called סוף זמן תפילה. After that, until [[chatzot|חצות]], prayer is still rewarded.'),
    'sa233_1': (
        ['''לאחר ו' שעות ומחצה ולמעלה, יצא''', '''ועקר זמנה מט' שעות ומחצה ולמעלה''', '''ולרבי יהודה עד פלג המנחה''', '''והם נקראים שעות זמניות'''],
        ['from six and a half hours onward has fulfilled his obligation', 'Its main time is from nine and a half hours onward', 'according to ר׳ יהודה until פלג המנחה', 'called שעות זמניות'],
        'This סעיף sets מנחה גדולה (6½ hours), מנחה קטנה (9½) and פלג המנחה (10¾). The [[rema|רמ״א]] adds the rule behind almost every זמן on this site: the Sages’ “hours” are [[shaah-zmanit|שעות זמניות]] — twelfths of the actual day, longer in summer and shorter in winter.'),
    'sa235_1': (
        ['''משעת יציאת שלשה כוכבים קטנים'''],
        ['from when three small stars come out'],
        'The evening קריאת שמע may only be said from [[tzeit|צאת הכוכבים]]. Anyone who prays an early מעריב says it again after nightfall.'),
    'sa235_3': (
        ['''מיד בצאת הכוכבים''', '''וזמנה עד חצי הלילה''', '''עד שלא עלה עמוד השחר, יצא ידי חובתו'''],
        ['immediately at צאת הכוכבים', 'its time lasts until midnight', 'before עמוד השחר rose, he has fulfilled his obligation'],
        '[[chatzot|חצות הלילה]] is the deadline [[lechatchilah|לכתחילה]] for the evening קריאת שמע, though [[bedieved|בדיעבד]] it may be said until [[alot-hashachar|עלות השחר]].'),
    'sa261_1': (
        ['''כדי שעור הלוך ג' רביעי מיל אחר שקיעת החמה''', '''ושעור מיל הוא שליש שעה פחות חלק ל\''''],
        ['the time to walk three quarters of a מיל after sunset', 'a מיל is a third of an hour less a thirtieth'],
        'The [[rema|רמ״א]] defines [[bein-hashmashot|בין השמשות]] as ¾ [[mil|מיל]] after sunset, and a מיל as 18 minutes (20 less 2) — together, the 13½ minutes used for the גאונים’ צאת הכוכבים.'),
    'sa261_2': (
        ['''שצריך להוסיף מחל על הקדש''', '''מתחלת השקיעה שאין השמש נראית על הארץ''', '''ג' מילין ורביע''', '''ושעור זמן בין השמשות הוא ג' רביעי מיל''', '''מפלג המנחה ואילך, הרשות בידו'''],
        ['one must add from the weekday onto the holy day', 'from the beginning of sunset, when the sun is no longer seen over the land', 'three and a quarter מילין', 'The length of בין השמשות is three quarters of a מיל', 'from פלג המנחה on, he may'],
        'The שולחן ערוך follows [[rabbeinu-tam|רבינו תם]]: after visible sunset there are 3¼ [[mil|מילין]] of day before [[bein-hashmashot|בין השמשות]], which lasts another ¾ מיל — four מילין, 72 minutes, until night. This is the source of the 72-minute צאת הכוכבים. The [[rema|רמ״א]] allows accepting שבת from [[plag|פלג המנחה]].'),
    'sa263_4': (
        ['''ובלבד שיהא מפלג המנחה ולמעלה''', '''שהוא שעה ורביע קדם הלילה'''],
        ['provided it is from פלג המנחה onward', 'an hour and a quarter before night'],
        'שבת candles may not be lit before [[plag|פלג המנחה]] — 1¼ [[shaah-zmanit|שעות זמניות]] before the end of the day — and lighting that early means accepting שבת then.'),
    'sa267_2': (
        ['''ובפלג המנחה יכול להדליק ולקבל שבת בתפלת ערבית ולאכל מיד'''],
        ['from פלג המנחה one may light, accept שבת in ערבית, and eat immediately'],
        'An early שבת is possible from [[plag|פלג המנחה]]: light, pray ערבית and eat. The evening קריאת שמע is then repeated after צאת הכוכבים.'),
    'sa293_2': (
        ['''עד שיראו שלשה כוכבים קטנים''', '''ולא יהיו מפזרים אלא רצופים'''],
        ['until three small stars are seen', 'not scattered, but close together'],
        'For the end of שבת the standard is stricter than for other matters: three small stars, close together. That is why the time chosen for [[motzaei-shabbat|מוצאי שבת]] is usually later than the weekday צאת הכוכבים.'),
    'sa443_1': (
        ['''חמץ מו' שעות ולמעלה ביום י"ד, אסור בהנאה''', '''ואסרוהו חכמים שתי שעות קדם דהינו מתחלת שעה חמישית''', '''ומיהו כל שעה חמישית מתר בהנאה'''],
        ['from six hours onward on the fourteenth [of ניסן] is forbidden even to benefit from', 'the Sages forbade it two hours earlier, from the beginning of the fifth hour', 'throughout the fifth hour one may still benefit from it'],
        '[[chametz|חמץ]] may be eaten on [[erev|ערב]] פסח until the end of the fourth hour, the same time as סוף זמן תפילה. It must be destroyed by the end of the fifth hour ([[biur-chametz|ביעור חמץ]]), and from the sixth, which begins at [[chatzot|חצות]], it is forbidden by תורה law. These are [[shaah-zmanit|שעות זמניות]], so the site gives them for both the [[magen-avraham|מגן אברהם]] and the [[gra|גר״א]].'),
    'sa459_2': (
        ['''רביעית שעה וחלק מעשרים מן השעה'''],
        ['a quarter of an hour plus a twentieth of an hour'],
        'A [[mil|מיל]] is 18 minutes (15 + 3). Four מילין give 72 minutes and ¾ מיל gives 13½ — the building blocks of the עלות השחר and צאת הכוכבים times.'),
    'sa477_1': (
        ['''קדם חצות'''],
        ['before midnight'],
        'The [[afikoman|אפיקומן]] should be eaten before [[chatzot|חצות הלילה]] — one practical use of the חצות הלילה time.'),
    'sa564_1': (
        ['''אוכל ושותה עד שיעלה עמוד השחר''', '''והוא שלא ישן שנת קבע''', '''אלא אם כן התנה לאכל או לשתות'''],
        ['one may eat and drink until עמוד השחר rises', 'provided he did not go to sleep for the night', 'unless he had stipulated that he would'],
        'A minor fast begins at [[alot-hashachar|עלות השחר]], not the night before. You may eat before dawn only if you have not gone to sleep for the night, or if you said before going to sleep that you would eat when you woke. The עלות השחר you follow decides when you must stop.'),
    'sa550_3': (
        ['''נדחין לאחר השבת'''],
        ['are postponed until after שבת'],
        'When צום גדליה, שבעה עשר בתמוז or תשעה באב falls on שבת, it moves to Sunday — the calendar here applies this. (עשרה בטבת never falls on שבת.)'),
    'sa686_2': (
        ['''מקדימין להתענות ביום חמישי'''],
        ['we fast early, on Thursday'],
        'תענית אסתר is the exception: when פורים is on Sunday the fast cannot be on שבת, and cannot be pushed later because Sunday is פורים itself, so it moves back to Thursday.'),
    'sa496_1': (
        ['''שעושין שני ימים טובים מספק''', '''כל מה שאסור בראשון אסור בשני'''],
        ['two days of יום טוב are kept because of doubt', 'whatever is forbidden on the first day is forbidden on the second'],
        'Outside Israel the second day of [[yom-tov|יום טוב]] has the full status of the first. So the calendar marks both days as יום טוב, and candles on the second night are lit after צאת הכוכבים.'),
    'sa672_1': (
        ['''אלא עם סוף שקיעתה, לא מאחרים ולא מקדימים''', '''שאם הוא טרוד יכול להדליק מפלג המנחה ולמעלה''', '''ובלבד שיתן בה שמן עד שתכלה רגל מן השוק'''],
        ['but at the end of its setting — neither later nor earlier', 'if one is busy he may light from פלג המנחה onward', 'provided he puts in oil to last until the last people have left the marketplace'],
        'The main time for [[chanukah|נר חנוכה]] is “the end of sunset” — read as צאת הכוכבים or as sunset (see the משנה ברורה). One who will be busy may light from [[plag|פלג המנחה]] if the lights will last until half an hour after nightfall. These are the three options on the נר חנוכה page.'),
    'sa672_2': (
        ["מדליק והולך עד שתכלה רגל מן השוק", "שהוא כמו חצי שעה", "מדליק והולך כל הלילה", "אין לו תשלומין"],
        ['he may still light until the last people have left the marketplace', 'about half an hour', 'he may still light all night', 'it cannot be made up'],
        'The miracle is publicised ([[pirsumei-nisa|פרסומי ניסא]]) for about half an hour, so the lights must burn at least that long. If that half hour has passed, the [[rema|רמ״א]] still allows lighting all night. But a night with no lighting at all cannot be made up.'),
    'sa679_1': (
        ['''מדליקין נר חנכה תחלה ואחר כך נר שבת'''],
        ['we light the נר חנוכה first and then the שבת candle'],
        'On [[erev|ערב]] שבת the חנוכה lights are lit while it is still day, and before the שבת candles. The [[rema|רמ״א]] adds that the ברכות are said as usual.'),
    'sa681_2': (
        ['''בבית הכנסת קדם ההבדלה''', '''וכל שכן בביתו שמדליק ואחר כך מבדיל'''],
        ['in the בית כנסת before הבדלה', 'at home, one lights and then makes הבדלה'],
        'On [[motzaei-shabbat|מוצאי שבת]] the חנוכה lights are lit only after שבת ends. In [[beit-knesset|בית כנסת]] they come before הבדלה; at home the [[rema|רמ״א]] says the same, though some make הבדלה first at home.'),
    'mb58_4': (
        ['''ומונין אלו הג' שעות מזמן עמוד השחר כן כתב המ"א''', '''ודעת הגר"א משעת הנץ החמה'''],
        ['These three hours are counted from עמוד השחר — so wrote the מגן אברהם', 'the view of the גר״א is from הנץ החמה'],
        'The two ways of counting the day, side by side: the [[magen-avraham|מגן אברהם]] counts from עלות השחר, and the [[gra|גר״א]] from sunrise. This is why the site shows two סוף זמן קריאת שמע times.'),
    'mb89_2': (
        ['''הוא מה שמתחיל השחר להבריק במקצתו מעט מעט''', '''דקודם האיר אף בדיעבד לא יצא'''],
        ['is when the dawn begins to shine, a little at a time', 'before the east is lit up one has not fulfilled the obligation even בדיעבד'],
        'For שחרית [[bedieved|בדיעבד]] the משנה ברורה is strict: wait until the east is lit up, not just the first glimmer. When relying on [[alot-hashachar|עלות השחר]] for a daytime מצוה, the later opinion is the safer one.'),
    'mb233_1': (
        ['''כנגד תמיד של בין הערבים תקנוה''', '''התחלתו אחר שש שעות ומחצה דהיינו חצי שעה אחר חצות היום''', '''וע"כ עיקר זמן תפלת המנחה לכתחלה הוא מט' ומחצה ולמעלה'''],
        ['מנחה was instituted to correspond to the afternoon תמיד', 'after six and a half hours — half an hour after midday', 'the main time for מנחה לכתחילה is from nine and a half hours on'],
        'This is why מנחה has two starting times. By תורה law the afternoon [[tamid|תמיד]] could be offered from half an hour after חצות, the time of מנחה גדולה. In practice it was offered at 9½ hours, the time of מנחה קטנה. So מנחה is valid from מנחה גדולה, and best from מנחה קטנה.'),
    'mb261_23': (
        ['''והוא לערך רבע שעה''', '''וגם הגר"א הסכים לשיטתם דבה"ש מתחיל תיכף אחר תחלת השקיעה''', '''יש ליזהר מאד שלא לעשות מלאכה אחר שהחמה נתכסה מעינינו''', '''חצי שעה או עכ"פ שליש שעה קודם שקיעה'''],
        ['about a quarter of an hour', 'the גר״א agrees with them — hold that בין השמשות begins immediately after sunset', 'One must therefore be very careful not to do מלאכה once the sun has been hidden', 'half an hour, or at least a third of an hour, before sunset'],
        'Against the שולחן ערוך, which follows [[rabbeinu-tam|רבינו תם]], the משנה ברורה brings the many [[rishonim|ראשונים]] and the [[gra|גר״א]], who hold that [[bein-hashmashot|בין השמשות]] begins at visible sunset and night comes about a quarter of an hour later. So in practice שבת restrictions start at [[shkiah|שקיעה]] — and stopping 20–30 minutes before sunset satisfies every view.'),
    'mb459_15': (
        ['''והוא י"ח מינוטין בס"ה'''],
        ['that is 18 minutes in all'],
        'This confirms the 18-minute [[mil|מיל]] behind the 72-minute עלות השחר and צאת הכוכבים.'),
    'mb672_1': (
        ['''היינו צאת הכוכבים שאז העם עוברין ושבין''', '''דכונת הגמרא הוא על תחלת שקיעה שניה והוא בערך רבע שעה מקודם''', '''וכן נהג הגר"א''', '''שידלוק חצי שעה אחר צאת הכוכבים'''],
        ['that is, צאת הכוכבים, when people are passing', 'many ראשונים hold the גמרא means the beginning of the second sunset, about a quarter of an hour earlier', 'and so did the גר״א', 'enough oil to burn half an hour after צאת הכוכבים'],
        'This gives two times for [[chanukah|נר חנוכה]]. One is צאת הכוכבים, which is how the משנה ברורה reads the שולחן ערוך. The other is about a quarter of an hour earlier, as the [[gra|גר״א]] did. Either way the lights must last until half an hour after צאת הכוכבים.'),
    'ma58_1': (
        ['''נ"ל דהכא לכ"ע מנינן מעלות השחר'''],
        ['here everyone agrees we count from עלות השחר'],
        'This is the source of the [[magen-avraham|מגן אברהם]] times. The three hours of קריאת שמע are counted from [[alot-hashachar|עלות השחר]], with the day ending at צאת הכוכבים — so his deadline is earlier than the [[gra|גר״א]]’s.'),
    'ma89_2': (
        ['''קודם עלות השמש שעה וחומש שעה''', '''מע"ה עד הנץ החמה ד' מילין'''],
        ['an hour and a fifth before the sun rises', 'from עלות השחר to הנץ החמה is four מילין'],
        'The [[rambam|רמב״ם]]’s “an hour and a fifth” (72 minutes) matches four [[mil|מילין]] of 18 minutes — the classic 72-minute [[alot-hashachar|עלות השחר]].'),
    'gra459_2': (
        ['''י"ב שעות מנץ החמה עד השקיעה''', '''ומע"ה עד צ"ה הוא ט"ו שעות'''],
        ['there are twelve hours from הנץ החמה to sunset', 'from עלות השחר to צאת הכוכבים is fifteen hours'],
        'The [[gra|גר״א]]’s argument: on an average (equinox) day, the twelve hours run from sunrise to sunset, so that is how the halachic day is counted. And if the 40 מילין of a day’s walk fill the 15 hours from עלות השחר to צאת הכוכבים, a [[mil|מיל]] is 22.5 minutes — giving a 90-minute עלות השחר.'),
    'rambam7_1': (
        ['''לא באחד בשבת ולא ברביעי בשבת ולא בערב שבת''', '''סימן להם אד"ו'''],
        ['never fixed on Sunday, Wednesday or Friday', 'the sign for them is אד״ו'],
        'ראש השנה never falls on Sunday, Wednesday or Friday (לא אד״ו ראש). This rule, with the [[molad|מולד]] and the other postponements, is built into the calendar on this site.'),

    # ---- fasts and festivals ----
    'sa431_1': (
        ['''בתחלת ליל י"ד בניסן בודקים את החמץ לאור הנר'''],
        ['At the start of the night of the fourteenth of ניסן we search for חמץ by the light of a candle'],
        '[[bedikat-chametz|בדיקת חמץ]] is done at the very start of the night of י״ד ניסן — right after [[tzeit|צאת הכוכבים]] on the evening before ערב פסח. When ערב פסח falls on שבת, the search is brought forward to Thursday night.'),
    'sa470_1': (
        ['''הבכורות מתענין בערב פסח'''],
        ['The firstborn fast on ערב פסח'],
        '[[taanit|תענית]] בכורות is a minor fast for firstborn on ערב פסח, from עלות השחר. Most firstborn today are exempted by taking part in a סיום. When ערב פסח is on שבת, it is moved back to Thursday.'),
    'sa471_1': (
        ['''אסור לאכל פת משעה עשירית ולמעלה'''],
        ['It is forbidden to eat bread from the tenth hour onward'],
        'On ערב פסח, no bread-based meal from the start of the tenth [[shaah-zmanit|שעה זמנית]] (after nine hours, about three before sunset), so the מצה at the סדר is eaten with appetite.'),
    'sa472_1': (
        ['''כדי לאכל מיד כשתחשך''', '''אבל לא יאמר קדוש עד שתחשך'''],
        ['so that he can eat as soon as it is dark', 'he should not say קידוש until it is dark'],
        'The סדר may not begin before night: קידוש is said only after [[tzeit|צאת הכוכבים]], because the מצה and the four cups belong to the night of פסח.'),
    'sa489_1': (
        ['''בליל שני אחר תפלת ערבית מתחילין לספר העמר''', '''הולך וסופר כל הלילה'''],
        ['On the second night, after ערבית, we begin counting the עומר', 'he may go on counting all night'],
        '[[omer|ספירת העומר]] is counted at night, from the second night of פסח. The best time is the start of the night; if you forgot, you may still count with a ברכה all night.'),
    'sa489_2': (
        ['''והמדקדקים אינם סופרים עד צאת הכוכבים, וכן ראוי לעשות'''],
        ['The meticulous do not count until צאת הכוכבים, and that is proper'],
        'Count after [[tzeit|צאת הכוכבים]], not during [[bein-hashmashot|בין השמשות]]. The [[mishnah-berurah|משנה ברורה]] explains that one who counted during בין השמשות has fulfilled the mitzvah, but it is proper to wait.'),
    'mb494_1': (
        ['''ומאחרין להתפלל ערבית בכניסת שבועות בצאת הכוכבים כדי שיהיו ימי הספירה מ"ט יום תמימות'''],
        ['We delay ערבית on the night שבועות begins until צאת הכוכבים'],
        'On the first night of שבועות the ערבית prayer, and so קידוש, is delayed until [[tzeit|צאת הכוכבים]], so that the 49 days of the עומר are “complete” ([[temimot|תמימות]]) before the חג is accepted.'),
    'sa553_2': (
        ['''ואין אוכלים אלא מבעוד יום''', '''ובין השמשות שלו אסור כיום הכפורים'''],
        ['One eats only while it is still day', 'its בין השמשות is forbidden, as on יום כיפור'],
        'תשעה באב begins at [[shkiah|שקיעה]] the evening before: the last meal must be finished before sunset, and [[bein-hashmashot|בין השמשות]] is already part of the fast.'),
    'sa555_1': (
        ['''ובמנחה מניחים ציצית ותפלין'''],
        ['at מנחה we put on ציצית and תפילין'],
        'On תשעה באב the [[tallit|טלית]] and [[tefillin|תפילין]] are worn only at [[mincha|מנחה]], after the most intense mourning of the morning.'),
    'sa556_1': (
        ['''כשרואה הנר אומר: בורא מאורי האש''', '''ובליל מוצאי תשעה באב מבדיל על הכוס'''],
        ['on seeing a flame one says בורא מאורי האש', 'On the night after תשעה באב one makes הבדלה over a cup'],
        'When תשעה באב is postponed to Sunday, the fast begins at sunset on שבת. At [[motzaei-shabbat|מוצאי שבת]] only the ברכה over the flame is said; [[havdalah|הבדלה]] over wine waits until the fast ends.'),
    'sa559_3': (
        ['''יושבים בבית הכנסת לארץ עד תפלת מנחה''', '''ומאריכין עם הקינות עד מעט קדם חצות'''],
        ['we sit on the ground in the בית כנסת until מנחה', 'to draw out the קינות until a little before חצות'],
        'The deepest mourning of תשעה באב lasts until [[chatzot|חצות]]: the קינות are said until shortly before midday, and the custom is to sit low until then.'),
    'mb559_12': (
        ['''דאז רשאי לישב על הספסל'''],
        ['when one may sit on a bench'],
        'From [[chatzot|חצות היום]] on תשעה באב one may sit on a normal seat — the practical reason חצות matters on this day.'),
    'sa588_1': (
        ['''זמן תקיעת שופר ביום ולא בלילה''', '''ומצותה משעת הנץ החמה ואילך''', '''ואם תקע משעלה עמוד השחר יצא'''],
        ['The time for blowing the שופר is by day, not by night', 'Its mitzvah is from הנץ החמה onward', 'if one blew from when עמוד השחר rose, he has fulfilled his obligation'],
        '[[shofar|שופר]] on ראש השנה is a daytime mitzvah: ideally from [[netz|הנץ החמה]], but [[bedieved|בדיעבד]] from [[alot-hashachar|עלות השחר]]. It is not blown on שבת.'),
    'sa608_1': (
        ['''אוכלים ומפסיקים קדם בין השמשות שצריך להוסיף מחל על הקדש'''],
        ['We eat and stop before בין השמשות, because one must add from the weekday onto the holy day'],
        'On ערב יום כיפור, eating must stop before sunset, adding some time ([[tosefet-shabbat|תוספת]]). The fast — and candle lighting — come before [[shkiah|שקיעה]].'),
    'sa639_3': (
        ['''אכילה בסכה בליל יום טוב הראשון, חובה''', '''ולא יאכל בלילה הראשונה עד שיהא ודאי לילה''', '''ויאכל קדם חצות לילה'''],
        ['Eating in the סוכה on the first night of יום טוב is an obligation', 'He should not eat on the first night until it is definitely night', 'should eat before midnight'],
        'On the first night of סוכות, the [[sukkah|סוכה]] meal begins only after [[tzeit|צאת הכוכבים]] and should be eaten before [[chatzot|חצות הלילה]] — like the מצה on פסח.'),
    'sa652_1': (
        ['''מצות לולב ביום ולא בלילה''', '''וזמנו הוא משתנץ החמה''', '''נוטלו משעלה עמוד השחר'''],
        ['The mitzvah of לולב is by day, not by night', 'Its time is from הנץ החמה', 'may take it from when עמוד השחר rises'],
        '[[lulav|לולב]] is taken by day, from [[netz|הנץ החמה]] (from [[alot-hashachar|עלות השחר]] if you must leave early), on every day of סוכות except שבת.'),
    'mb679_2': (
        ['''ודוקא אחר פלג המנחה''', '''דצריך ליתן בה שמן עד שידלק חצי שעה אחר צאת הכוכבים''', '''דנכון לכתחלה שיתפלל מנחה תחלה ואח"כ ידליק'''],
        ['but only after פלג המנחה', 'one must put in enough oil to burn half an hour after צאת הכוכבים', 'one should pray מנחה first and then light'],
        'On ערב שבת, the [[chanukah|חנוכה]] lights are lit between [[plag|פלג המנחה]] and the שבת candles, with enough oil (or long enough candles) to burn until half an hour after צאת הכוכבים. If possible, pray מנחה first.'),
    'sa681_1': (
        ['''במוצאי שבת אין מבדילין בנר חנכה'''],
        ['On מוצאי שבת we do not make הבדלה over the נר חנוכה'],
        'The [[chanukah|חנוכה]] lights may not be used for anything — not even for the [[havdalah|הבדלה]] flame — so a separate flame is used for הבדלה.'),
    'mb681_2': (
        ['''כל מה דנוכל לאחר לצאת מן השבת עדיף טפי''', '''ואם שכח אתה חוננתנו יאמר המבדיל בין קודש לחול ואח"כ ידליק'''],
        ['whatever lets us delay leaving שבת is better', 'If one forgot אתה חוננתנו, he says המבדיל בין קודש לחול and then lights'],
        'On [[motzaei-shabbat|מוצאי שבת]] the חנוכה lights are lit only after שבת ends: having said אתה חוננתנו in ערבית, or else ברוך המבדיל בין קודש לחול, before lighting.'),
    'mb681_3': (
        ['''ס"ל דמצות הבדלה קודמת לנר חנוכה משום דהיא תדירה''', '''ובבית דעביד כמר עביד ודעביד כמר עביד'''],
        ['holding that הבדלה comes before נר חנוכה because it is more frequent', 'at home, one may follow either view'],
        'At home, the שולחן ערוך and the רמ״א have the [[chanukah|חנוכה]] lights lit first and then [[havdalah|הבדלה]], while the ט״ז makes הבדלה first. The משנה ברורה says either order is acceptable, so follow your family’s custom.'),
    'sa687_1': (
        ['''ושל לילה, זמנה כל הלילה''', '''ושל יום, זמנה כל היום מהנץ החמה עד סוף היום''', '''ואם קראה משעלה עמוד השחר, יצא'''],
        ['The night reading may be done all night', 'the day reading all day, from הנץ החמה until the end of the day', 'if one read it from when עמוד השחר rose, he has fulfilled his obligation'],
        'The [[megillah|מגילה]] is read twice: at night, from [[tzeit|צאת הכוכבים]] all night; and by day, from [[netz|הנץ החמה]] (or [[bedieved|בדיעבד]] from עלות השחר) until sunset.'),
    'sa688_1': (
        ['''כרכים המקפים חומה מימות יהושע בן נון''', '''קורין בט"ו'''],
        ['Cities surrounded by a wall since the days of יהושע בן נון', 'read on the fifteenth'],
        'In walled cities — in practice Jerusalem — the מגילה is read on the fifteenth, שושן פורים, with the same times.'),
    'sa692_4': (
        ['''יכול לשמע קריאתה מבעוד יום מפלג המנחה ולמעלה'''],
        ['may hear the reading while it is still day, from פלג המנחה onward'],
        'In real need — for example someone weak who cannot wait to break the fast of תענית אסתר — the night reading of the [[megillah|מגילה]] may be heard from [[plag|פלג המנחה]].'),
    # ---- added for the source sheets (Dec 2026) ----
    'mber11': (
        ["משעה שהכהנים נכנסים לאכול בתרומתן", "וחכמים אומרים עד חצות", "כדי להרחיק אדם מן העבירה"],
        ['From the time the כהנים go in to eat their תרומה', 'The חכמים say: until midnight', 'To keep a person far from transgression'],
        'Night begins when כהנים who had immersed may eat תרומה — the גמרא shows this means [[tzeit|צאת הכוכבים]]. The חכמים then set midnight as a fence, although by the letter of the law the time lasts until dawn. This mishnah is the source both for nightfall as the start of the night and for [[chatzot|חצות]] הלילה as a deadline.'),
    'ber2b': (
        ["סימן לדבר צאת הכוכבים"],
        ['the sign of the matter is צאת הכוכבים'],
        'The day is fully over — and night has begun — when the stars come out. So halachic night, for the evening [[kriat-shema|קריאת שמע]], the end of שבת and fasts, and the new date, is marked by the stars, not by sunset.'),
    'ber26a': (
        ["עד חצות יהבי ליה שכר תפלה בזמנה", "שכר תפלה בזמנה לא יהבי ליה"],
        ['Until midday he is given the reward of prayer in its time', 'not the reward of prayer in its time'],
        'Praying on time and praying at all are two different things. The later [[poskim|פוסקים]] draw the lines more tightly: full reward only until four hours, the reward of prayer until midday, and after midday שחרית can only be made up in [[mincha|מנחה]].'),
    'ber26b': (
        ["שהרי תמיד של שחר קרב והולך עד חצות", "שהרי תמיד של בין הערבים קרב והולך עד פלג המנחה"],
        ['Because the morning תמיד could be offered until midday', 'because the afternoon תמיד could be offered until פלג המנחה'],
        'Each prayer’s time is borrowed from the [[tamid|תמיד]] it replaces. ר׳ יהודה and the חכמים disagree about how late each תמיד could be brought, and that is why they disagree about the deadlines for שחרית and [[mincha|מנחה]].'),
    'meg20a': (
        ["עד שתנץ החמה", "וכולן שעשו משעלה עמוד השחר — כשר"],
        ['until הנץ החמה', 'if done from when עמוד השחר rose, are valid'],
        'Daytime [[mitzvah|מצוות]] are done [[lechatchilah|לכתחילה]] from sunrise, but count [[bedieved|בדיעבד]] from dawn. That is why [[netz|הנץ החמה]] is the proper start of the day for שופר, לולב, מגילה and ברית מילה, and [[alot-hashachar|עלות השחר]] the start in case of need.'),
    'meg20b': (
        ["למאיר ובא קראו ״יום״"],
        ['what grows ever lighter He called “day”'],
        'Once the sky has begun to brighten it is already “day”. That is why the strict start of the day is [[alot-hashachar|עלות השחר]], not sunrise — a fast begins then, and a daytime mitzvah done after it counts.'),
    'mpes51': (
        ["תמיד נשחט בשמנה ומחצה וקרב בתשע ומחצה", "נשחט בשש ומחצה"],
        ['The תמיד was slaughtered at eight and a half [hours] and offered at nine and a half', 'it was slaughtered at six and a half'],
        'The afternoon [[tamid|תמיד]] had a usual time and an earliest time. Its usual offering, at nine and a half hours, is the origin of מנחה קטנה; the earliest it was ever slaughtered, at six and a half hours, is the origin of מנחה גדולה.'),
    'rmb_ks1_9': (
        ["משעת יציאת הכוכבים עד חצי הלילה", "כדי להרחיק אדם מן הפשיעה"],
        ['from when the stars come out until midnight', 'to keep a person far from negligence'],
        'The [[rambam|רמב״ם]] fixes both ends of the night’s שמע: it begins with the stars and should be said by midnight, though בדיעבד it may be said until dawn.'),
    'rmb_ks1_11': (
        ["כדי שיגמר לקרות ולברך ברכה אחרונה עם הנץ החמה", "שעונתה עד סוף שלש שעות ביום"],
        ['so as to finish reading and say the last ברכה with הנץ החמה', 'its time lasts until the end of three hours of the day'],
        'The ideal is the [[vatikin|ותיקין]]’ timing: finish שמע and its ברכות as the sun rises. The deadline is the end of the third hour; the [[rambam|רמב״ם]] does not say here from when the hours are counted, which is exactly where the [[magen-avraham|מגן אברהם]] and the [[gra|גר״א]] later differ.'),
    'rmb_tef3_1': (
        ["וזמנה עד סוף שעה רביעית שהיא שלישית היום", "אבל לא יצא ידי חובת תפלה בזמנה"],
        ['its time lasts until the end of the fourth hour, which is a third of the day', 'but not the obligation of prayer in its time'],
        'The [[rambam|רמב״ם]] rules like ר׳ יהודה: four hours. After that, until midday, the prayer still counts, but the separate rabbinic mitzvah of praying on time has been lost.'),
    'rmb_tef3_2': (
        ["והיא הנקראת מנחה קטנה", "וזו היא הנקראת מנחה גדולה", "עד שישאר מן היום שעה ורביע", "ויש לו להתפלל אותה עד שתשקע החמה"],
        ['this is called מנחה קטנה', 'this is called מנחה גדולה', 'until an hour and a quarter of the day remains', 'one may pray it until the sun sets'],
        'The [[rambam|רמב״ם]] takes both names from the [[tamid|תמיד]]. Its usual time gives מנחה קטנה, and the earliest it was ever brought gives מנחה גדולה. מנחה ideally ends at [[plag|פלג המנחה]], but may be said until the sun sets: until sunset, not nightfall.'),
    'rmb_shab5_4': (
        ["משתשקע החמה עד שיראו שלשה כוכבים בינונים", "ספק מן היום ספק מן הלילה", "הרי זה לילה ודאי"],
        ['From when the sun sets until three medium stars are seen', 'perhaps day, perhaps night', 'it is definitely night'],
        'The [[rambam|רמב״ם]] agrees with the [[geonim|גאונים]] that [[bein-hashmashot|בין השמשות]] starts at the visible sunset and ends with three medium stars. This is the view behind most calendars’ צאת הכוכבים, as against [[rabbeinu-tam|רבינו תם]].'),
    'tos35a': (
        ["ארבע מילין", "דהתם מיירי בתחילת שקיעה והכא משתשקע מסוף שקיעה"],
        ['four מילין', 'there it speaks of the beginning of sunset, and here “from when the sun has set” means the end of sunset'],
        'This is [[rabbeinu-tam|רבינו תם]]’s answer: there are two “sunsets”. The visible sunset is only the beginning; בין השמשות starts at the end of sunset, 3¼ מילין later, and lasts ¾ מיל, so night falls four מילין (72 minutes) after the visible sunset. The [[shulchan-aruch|שולחן ערוך]] (261:2) rules this way; the גאונים, the רמב״ם and the [[gra|גר״א]] disagree.'),
    'sa58_4': (
        ["יצא בדיעבד"],
        ['he has fulfilled his obligation בדיעבד'],
        'The morning שמע said after [[alot-hashachar|עלות השחר]] counts after the fact, even without a pressing reason — dawn is already “when you rise”.'),
    'sa58_6': (
        ["קורא אותה בברכותיה כל שעה ד'", "קוראה בלא ברכותיה כל היום"],
        ['he reads it with its ברכות throughout the fourth hour', 'he reads it without its ברכות all day'],
        'Missing the third hour does not end everything: the ברכות of שמע may still be said until the end of the fourth hour, and שמע itself may be read all day — though not as the mitzvah of reading it in its time.'),
    'sa263_10': (
        ["כיון שהדליק נר של שבת חל עליו שבת", "מקבלת שבת בהדלקה"],
        ['once one has lit the שבת lamp, שבת has begun for him', 'the woman who lights accepts שבת with the lighting'],
        'Lighting the candles is not just a preparation: the woman who lights accepts שבת then, unless she stipulated otherwise. So the candle-lighting time is, in practice, when שבת begins for her.'),
    'mb89_1': (
        ["היא השעה שהחמה מתחלת לזרוח בראשי ההרים", "ימתינו מלהתפלל עד הנץ"],
        ['the moment the sun begins to shine on the mountaintops', 'they should wait to pray until הנץ'],
        'The [[mishnah-berurah|משנה ברורה]] defines [[netz|הנץ]] by the first light on the mountaintops, and asks people who come to the בית כנסת early to wait for it before the [[amidah|עמידה]], unless they must leave early.'),
    'mb233_6': (
        ["תרתי דסתרי", 'מנחה אחר פלג כרבנן וערבית קודם צה"כ'],
        ['self-contradictory (תרתי דסתרי)', 'pray מנחה after פלג like the Sages and ערבית before צאת הכוכבים'],
        'Whichever view of [[plag|פלג המנחה]] you follow, follow it consistently: treating the same time as day for מנחה and as night for ערבית is a contradiction — certainly on the same day.'),
    # ---- נר חנוכה, ערב שבת and מוצאי שבת (Dec 2026) ----
    'shab21b2': (
        ["עד דכליא ריגלא דתרמודאי"],
        ['until the תרמודאי'],
        'The end of the time is set by people, not by the sun: the last traders leaving the market. Later authorities put this at about half an hour after nightfall.'),
    'shab21b3': (
        ["דאי לא אדליק מדליק", 'וא"נ לשיעורה'],
        ['if he has not yet lit, he may still light', 'or else, it tells us how much oil to put in'],
        'The גמרא leaves two readings of “until the marketplace empties”: the last time one may still light, or how long the lights must burn. The ראשונים divide over which to follow, and the halachah ends up using both.'),
    'rmb_chan4_5': (
        ["אלא עם שקיעתה לא מאחרין ולא מקדימין", "וכמה הוא זמן זה כמו חצי שעה או יתר", "עבר זמן זה אינו מדליק"],
        ['but at its setting — neither later nor earlier', 'About half an hour, or more', 'Once that time has passed, he does not light'],
        'The [[rambam|רמב״ם]] reads the גמרא strictly: the time is sunset, the window lasts about half an hour, and after that the chance to light is gone. Whichever way one reads it, the oil must last that half hour.'),
    'tos21b': (
        ["ולר\"י נראה דעתה אין לחוש מתי ידליק", "שהרי מדליקין מבפנים"],
        ['it seems to ר״י that nowadays there is no concern about when one lights', 'since we light indoors'],
        'Once the lights moved indoors, the half hour of passers-by no longer decides the time. This is the source for lighting later in the evening, when the family is home.'),
    'tur672': (
        ["מצותה מסוף שקיעת החמה עד חצי שעה מן הלילה", 'ומ"מ עדיין זמנה כל הלילה', "ומ\"מ נכון להדליק"],
        ['Its mitzvah is from the end of sunset until half an hour into the night', 'its time still lasts all night', 'it is right to light'],
        'The טור joins the readings: the main mitzvah is the half hour after the end of sunset; בדיעבד the time lasts all night; and since the lights are seen by the household, light while they are awake. He also introduces the phrase “the end of sunset”, which raises the next question.'),
    'mb672_3': (
        ["הוא שעה ורביע קודם צה\"כ", "ויכול לברך ג\"כ"],
        ['an hour and a quarter before צאת הכוכבים', 'He may also say the ברכה'],
        'פלג המנחה here is counted back from nightfall in [[shaah-zmanit|שעות זמניות]], and lighting that early is a full mitzvah, with its ברכה.'),
    'mb672_4': (
        ["דאם לא ידלוק בלילה ליכא פרסומי ניסא", "יחזור ויתן בה שמן וידליק"],
        ['for if it does not burn into the night, there is no publicising of the miracle', 'he should add oil and light it again'],
        'Lighting early only works if the lights are still burning when it is dark. If there was not enough oil, top it up and relight — without a second ברכה.'),
    'mb672_5': (
        ["לעולם בעי שיעור הידוע"],
        ['the known measure [half an hour] is always needed'],
        'Today the lights must always burn at least half an hour, whenever they are lit — even late at night.'),
    'mb672_10': (
        ["וידליק כשבני הבית מקובצים יחד", "ואפילו ללמוד אסור משהגיע זמנה"],
        ['he should light when the household is gathered together', 'From when its time has come it is forbidden even to learn'],
        'Lighting later is not a licence to put it off: light when the family is together, and once the time has come, do not start learning, eating or sleeping first.'),
    'mb672_11': (
        ["והיינו דוקא אם בני הבית נעורים", "מן הנכון שיקיצם"],
        ['but only if the household is awake', 'it is proper to wake them'],
        'The ברכה depends on someone seeing the lights. Late at night, with everyone asleep, one lights without a ברכה — so it is better to wake the family.'),
    'tur679': (
        ["ידליק של חנוכה ברישא", "שאין הקבלה תלויה בהדלקה"],
        ['one lights the חנוכה lamp first', 'accepting שבת does not depend on the lighting'],
        'Why the order matters: according to the בה״ג, lighting the שבת candles is accepting שבת, after which no fire may be lit. תוספות disagree, but the חנוכה lights come first to satisfy both.'),
    'mb679_1': (
        ["אבל אשה המדלקת", "אלא תאמר לאחר להדליק"],
        ['but a woman who lights', 'but ask someone else to light them'],
        'For a man the order is a precaution; for a woman who has lit the שבת candles it is decisive, since she has accepted שבת. If she lit them first, someone else lights the חנוכה lights.'),
    'zev10_1': (
        ["כל התדיר מחברו, קודם את חברו"],
        ['Whatever is more frequent than another comes before the other'],
        'The rule of frequency (תדיר ושאינו תדיר): [[havdalah|הבדלה]] comes every week, חנוכה once a year — so on its own, this rule puts הבדלה first.'),
    'pes105b': (
        ["אפוקי יומא מאחרינן ליה"],
        ['taking out the day, we delay it'],
        'The opposite pull: שבת is seen out as late as possible. Lighting the חנוכה lights before [[havdalah|הבדלה]] keeps שבת a little longer — which is why the שולחן ערוך puts them first.'),
    'taz681': (
        ["להבדיל קודם", "דתדיר קודם לאינו תדיר", "ראוי לו להבדיל בביתו ברישא"],
        ['to make הבדלה first', 'the more frequent comes before the less frequent', 'should, at home, make הבדלה first'],
        'The ט״ז follows the rule of frequency, as the מהר״ל did in practice: in בית כנסת keep the custom of lighting first, but at home make [[havdalah|הבדלה]] first.'),
    'tur681': (
        ["אין מבדילין בנר של חנוכה שאין נהנין לאורו"],
        ['we do not make הבדלה over the חנוכה lamp, since one may not benefit from its light'],
        'The ברכה over fire in [[havdalah|הבדלה]] needs a flame one may use; the חנוכה lights are only to be seen. So a separate candle is needed.'),
    # ---- for "What you can do from this time" ----
    'sa1_3': (
        ['שיהא מיצר ודואג על חרבן בית המקדש'],
        ['feel pain and grief over the destruction of the בית המקדש'],
        'The source of [[tikkun-chatzot|תיקון חצות]]: mourning the destruction of the בית המקדש. The משנה ברורה (next) puts it just before [[chatzot|חצות הלילה]].'),
    'mb1_9': (
        ['וזמן חצות הוא תמיד באמצעות הלילה ממש', 'נכון יותר שיהיה קודם חצות מעט', 'ומחצות ואילך יעסוק בתורה'],
        ['The time of חצות is always the very middle of the night', 'better a little before חצות', 'from חצות on one should learn Torah'],
        'חצות הלילה is the middle of the night, twelve hours after midday — the time on the חצות הלילה page. Mourning (תיקון חצות) is best a little before it, and learning Torah after it.'),
    'sa47_13': (
        ['המשכים קדם אור היום ללמד, מברך ברכת התורה', 'מברך כל סדר הברכות', 'שימתין מלאמרם עד שיאור היום'],
        ['One who gets up before daylight to learn says ברכות התורה', 'says the whole order of the morning ברכות', 'which he waits to say until it is light'],
        'ברכות התורה and the morning ברכות need not wait for daylight: one who is up before it says them then. Only הנותן לשכוי בינה (thanking for telling day from night) and the passage of the תמיד wait until it is light.'),
    'mb47_30': (
        ['ואפילו במשכים אחר חצות לילה', 'ושוב לא יצטרך לברך אותם כשיקום בבוקר', 'ברכת אלקי נשמה יאמר בלי חתימה והמעביר שינה יאמר בלי הזכרת השם'],
        ['Even one who gets up after חצות הלילה', 'need not say them again when he gets up in the morning', 'he says אלקי נשמה without its closing ברכה, and המעביר שינה without the Name'],
        'From [[chatzot|חצות הלילה]] the night counts as the start of the morning for these ברכות: someone up after חצות may say them, even if he will sleep again. Two of them, about waking, are said in part then and in full on getting up.'),
    'mb47_31': (
        ['ודוקא שיברך אותה מחצות לילה ואילך', 'אבל קודם חצות אפילו בדיעבד יחזור ויברך'],
        ['but only if he said it from חצות הלילה on', 'Before חצות, even בדיעבד he says it again'],
        'חצות הלילה is the earliest time for the morning ברכות: said before it they do not count, even בדיעבד.'),
    'sa89_3': (
        ['אסור לו להתעסק בצרכיו או לילך לדרך עד שיתפלל', 'ולא לאכל ולא לשתות', 'אבל מים מתר לשתות קדם תפלה'],
        ['He may not attend to his own affairs or set out on a journey until he has prayed', 'Nor may he eat or drink', 'but water may be drunk before praying'],
        'Once the time for שחרית has come (from [[alot-hashachar|עלות השחר]], next source), one does not eat, start work or set out on a journey before praying. Water, and food or drink taken as medicine, are allowed.'),
    'mb89_8': (
        ['היינו מעמוד השחר'],
        ['that is, from עמוד השחר'],
        'The rules of the time before שחרית — not eating, not starting work — begin at [[alot-hashachar|עלות השחר]].'),
    'sa286_1': (
        ['ואין לאחרה יותר מעד סוף שבע שעות', 'מפני שזמנה כל היום'],
        ['it should not be put off beyond the end of seven hours', 'since its time is the whole day'],
        'מוסף should be said by the end of the seventh [[shaah-zmanit|שעה זמנית]] — one שעה זמנית after [[chatzot|חצות היום]]. Said later it still counts.'),
    'sa232_2': (
        ['ולא לאכל, אפלו סעדה קטנה סמוך למנחה גדולה', 'והוא שיהא שהות ביום להתפלל'],
        ['nor eat — even a small meal — close to מנחה גדולה', 'provided there is time left in the day to pray'],
        'Close to the time for מנחה one does not begin a meal, a haircut, a bath or anything else that may go on, in case מנחה is forgotten. Something already begun may be finished if there will still be time to pray.'),
    'mb232_7': (
        ['היינו חצי שעה קודם', 'שהוא מחצי היום ומעלה'],
        ['means half an hour before it', 'from midday on'],
        '“Close to מנחה” starts at [[chatzot|חצות היום]], half an hour before [[mincha|מנחה גדולה]].'),
    'sa31_1': (
        ['בשבת ויום טוב אסור להניח תפלין'],
        ['On שבת and יום טוב one may not put on תפילין'],
        'No [[tefillin|תפילין]] on שבת or [[yom-tov|יום טוב]], so they are not listed at משיכיר on those days.'),
    'sa31_2': (
        ['בחל המועד גם כן אסור להניח תפלין', 'וכן נוהגין בכל גלילות אלו להניחם במועד'],
        ['On חול המועד too it is forbidden to put on תפילין', 'the custom in all these lands is to put them on during the festival'],
        'On [[chol-hamoed|חול המועד]] customs differ: Sefardim, חסידים and the custom in ארץ ישראל is not to put on [[tefillin|תפילין]]; many Ashkenazim outside ארץ ישראל do. This site leaves them off the list on those days.'),
    'mb233_14': (
        ['לכתחלה צריך כל אדם ליזהר להתפלל קודם שקיעת החמה דוקא', 'ובדיעבד יוכל לסמוך על דעת המקילים'],
        ['לכתחילה everyone must take care to pray before sunset', 'בדיעבד one may rely on the lenient view'],
        '[[mincha|מנחה]] should be finished before [[shkiah|שקיעה]]. In real need, some allow it after sunset until a quarter of an hour before [[tzeit|צאת הכוכבים]].'),
    'sa232_2r': (
        ['ונהגו להקל כשתי הסברות', 'מיהו בסעדה גדולה יש להחמיר'],
        ['The custom is to be lenient in line with both views', 'with a large meal one should be strict'],
        'The custom is lenient: a small meal is fine even close to [[mincha|מנחה קטנה]], but a large meal is avoided from close to מנחה גדולה. If time is running short once מנחה קטנה has come, one stops even a large meal to pray.'),
    'sa233_1r': (
        ['והוא שיעשה לעולם כחד מינייהו', 'אין להתפלל תפלת ערבית קדם שקיעת החמה', 'ובשעת הדחק, יכול להתפלל תפלת ערבית מפלג המנחה ולמעלה'],
        ['provided he always acts like one of them', 'ערבית should not be prayed before sunset', 'in time of need he may pray ערבית from פלג המנחה'],
        'From [[plag|פלג המנחה]] ערבית may be said in time of need, as ר׳ יהודה holds; but then מנחה must be said before פלג that day, not after it.'),
    'sa235_1r': (
        ['ואם קראה קדם לכן, חוזר וקורא אותה בלא ברכות', 'וכשיגיע זמן, קורא קריאת שמע בלא ברכות'],
        ['If he read it earlier, he reads it again without its ברכות', 'when its time comes, he reads קריאת שמע without its ברכות'],
        'Someone who said ערבית before [[tzeit|צאת הכוכבים]] says שמע again once the stars are out.'),
    'mb18_10': (
        ['אם השעה דחוקה המיקל להניח מע"ה ואילך אין גוערין בו', 'לכתחלה בודאי נכון מאד להמתין מלברך עד שיכיר בין תכלת ללבן'],
        ['If time is pressing, one who is lenient', 'לכתחילה it is certainly very proper to wait before saying the ברכה'],
        'The ברכה on [[tallit|ציצית]] waits for [[misheyakir|משיכיר]]; when time is pressing, some allow it from [[alot-hashachar|עלות השחר]].'),
    # ---- for "Which time for what" ----
    'sa562_1': (
        ['שלא השלימו עד צאת הכוכבים', 'שיראה ג\' כוכבים בינונים'],
        ['which was not kept until צאת הכוכבים', 'when three medium stars are seen'],
        'A fast ends at [[tzeit|צאת הכוכבים]]: three medium stars.'),
    'mb562_1': (
        ['היינו בין הארבע צומות'],
        ['whether one of the four fasts'],
        'This holds for all four fasts — תשעה באב among them.'),
    'mb562_3': (
        ['אין לעשות מלאכה עד שיראו ג\' כוכבים קטנים ורצופים', 'וה"ה לענין מוצאי יוה"כ', 'אבל בענינינו סגי בבינונים ואפילו מפוזרים'],
        ['no מלאכה may be done until three small stars are seen close together', 'the same applies to the end of יום כיפור', 'for our matter — a fast — medium stars are enough'],
        'Why a fast may end earlier than שבת: a minor fast needs only three medium stars, while the end of שבת and of יום כיפור waits for three small stars close together.'),
    'mb489_14': (
        ['דבה"ש הוא ספק לילה', 'ולהכי המדקדקים ממתינים עד צה"כ שהוא בודאי לילה'],
        ['בין השמשות is a doubt whether it is night', 'the meticulous wait until צאת הכוכבים, when it is certainly night'],
        'The [[omer|עומר]] could be counted from [[bein-hashmashot|בין השמשות]], but it is better to wait for [[tzeit|צאת הכוכבים]], when it is surely night.'),
    'mb489_18': (
        ['אם יצאו הכוכבים מותר לו לספור', 'ואפילו הוא במו"ש'],
        ['once the stars are out, one may count', 'even on מוצאי שבת'],
        'On [[motzaei-shabbat|מוצאי שבת]] the עומר may be counted once the stars are out, even before הבדלה.'),
    'mb443_3': (
        ['הטעם משום יום המעונן'],
        ['the reason is a cloudy day'],
        'Why חמץ is forbidden two hours before the תורה forbids it: on a cloudy day people may be mistaken about the time.'),
    'mb443_8': (
        ['וחושבין את היום מעלות השחר עד צאת הכוכבים', 'ודעת הגר"א כמותם', 'ולכתחלה טוב להחמיר'],
        ['many later authorities count the day from עלות השחר to צאת הכוכבים', 'this is the view of the גר״א', 'לכתחילה it is good to be strict'],
        'The hours of ערב פסח are counted by the [[magen-avraham|מגן אברהם]]’s day or the [[gra|גר״א]]’s. The גר״א’s gives a later time; the משנה ברורה advises keeping the earlier one לכתחילה.'),
    'mb261_19': (
        ['בין בכניסתו ובין ביציאתו', 'דכל מקום שנאמר שבות כמו שבת ויו"ט גם כן צריך להוסיף'],
        ['both as it comes in and as it goes out', 'wherever rest is commanded, as on שבת and יום טוב, one must also add'],
        'Time is added to שבת, [[yom-tov|יום טוב]] and יום כיפור as they end, not only as they begin ([[tosefet-shabbat|תוספת]]).'),
    'mb431_1': (
        ['תיכף אחר יציאת הכוכבים', 'כדי שלא יתרשל או שלא ישכח'],
        ['right after the stars come out', 'so as not to become lax or forget'],
        '[[bedikat-chametz|בדיקת חמץ]] starts straight after [[tzeit|צאת הכוכבים]].'),
    'mb687_1': (
        ['משעת צאת הכוכבים'],
        ['from צאת הכוכבים'],
        'The night reading of the [[megillah|מגילה]] begins at [[tzeit|צאת הכוכבים]].'),
}
