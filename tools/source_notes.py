"""Highlights and 'what we learn' notes for each source in make_sources.py.

key: (Hebrew phrases to highlight, matching English phrases to highlight, note)
Phrases must appear verbatim in the excerpt / translation; make_sources.py checks this.
Notes may link dictionary terms with [[slug]] or [[slug|label]].
"""

NOTES = {
    'pes93b': (
        ['''מעלות השחר ועד הנץ החמה חמשת מילין''', '''משקיעת החמה ועד צאת הכוכבים חמשת מילין'''],
        ['From עלות השחר until הנץ החמה is five מילין', 'from sunset until צאת הכוכבים is five מילין'],
        'The first view in the [[gemara|גמרא]]: five [[mil|מילין]] from עלות השחר to sunrise. With an 18-minute מיל that is 90 minutes — one source for the 90-minute עלות השחר. The גמרא goes on to reject this view (next source), but some keep 90 minutes as a [[chumra|חומרא]].'),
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
        'The morning שמע may be said from first light until the end of three hours; הלכה follows ר׳ יהושע. These are [[shaah-zmanit|שעות זמניות]], so סוף זמן קריאת שמע depends on how long the day is — and on whether it is counted from עלות השחר ([[magen-avraham|מגן אברהם]]) or from sunrise ([[gra|גר״א]]).'),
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
        'The two times for מנחה: מנחה גדולה at 6½ hours and מנחה קטנה at 9½ hours into the day — counted, like all the Sages’ hours, in [[shaah-zmanit|שעות זמניות]].'),
    'ber26bp': (
        ['''פלג המנחה אחרונה אמרו והיא י"א שעות חסר רביע'''],
        ['they meant the last half, which is eleven hours less a quarter'],
        'פלג המנחה is the midpoint of מנחה קטנה (9½ to 12 hours): 10¾ hours into the day, or 1¼ [[shaah-zmanit|שעות זמניות]] before its end.'),
    'ber27a': (
        ['''דעבד כמר עבד ודעבד כמר עבד'''],
        ['one who acts like this master has acted properly, and one who acts like that master has acted properly'],
        'The dispute over [[plag|פלג המנחה]] was never decided, so one may follow either view: pray מנחה until evening, or pray מעריב from פלג המנחה. The [[poskim|פוסקים]] add that one should not follow both views on the same day.'),
    'shab21b': (
        ['''מצותה משתשקע החמה עד שתכלה רגל מן השוק''', '''עד דכליא ריגלא דתרמודאי'''],
        ['Its mitzvah is from when the sun sets until the foot is gone from the marketplace', 'until the feet of the תרמודאי'],
        'The time for [[chanukah|נר חנוכה]] begins at sunset and lasts while people are still in the street to see it — about half an hour ([[pirsumei-nisa|פרסומי ניסא]]). This is why the lights must burn at least half an hour, and why lighting at [[shkiah|שקיעה]] or at צאת הכוכבים both have a basis.'),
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
        'The whole morning schedule for שחרית: ideally from [[netz|הנץ החמה]]; [[bedieved|בדיעבד]] from [[alot-hashachar|עלות השחר]]; until the end of four [[shaah-zmanit|שעות זמניות]] (סוף זמן תפילה); and after that, until [[chatzot|חצות]], still rewarded as prayer.'),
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
        '[[chatzot|חצות הלילה]] is the deadline [[lechatchilah|לכתחילה]] for the evening קריאת שמע; [[bedieved|בדיעבד]] it may be said until [[alot-hashachar|עלות השחר]].'),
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
        'On [[erev|ערב]] פסח, [[chametz|חמץ]] may be eaten until the end of the fourth hour (the same as סוף זמן תפילה), must be destroyed by the end of the fifth ([[biur-chametz|ביעור חמץ]]), and from the sixth — [[chatzot|חצות]] — is forbidden by תורה law. These are [[shaah-zmanit|שעות זמניות]], so the site gives them for both the [[magen-avraham|מגן אברהם]] and the [[gra|גר״א]].'),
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
        'A minor fast begins at [[alot-hashachar|עלות השחר]], not the night before. Eating before dawn is allowed only if you have not gone to sleep for the night, or stipulated before sleeping that you would eat. Which עלות השחר you follow decides when you must stop.'),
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
        ['but at the end of its setting — neither later nor earlier', 'if one is busy he may light from פלג המנחה onward', 'provided he puts in oil to last until the foot is gone from the marketplace'],
        'The main time for [[chanukah|נר חנוכה]] is “the end of sunset” — read as צאת הכוכבים or as sunset (see the משנה ברורה). One who will be busy may light from [[plag|פלג המנחה]] if the lights will last until half an hour after nightfall. These are the three options on the נר חנוכה page.'),
    'sa672_2': (
        ['''מדליק והולך עד שתכלה רגל מן השוק''', '''שהוא כמו חצי שעה'''],
        ['he goes on lighting until the foot is gone from the marketplace', 'about half an hour'],
        'The window for lighting with full [[pirsumei-nisa|פרסומי ניסא]] is about half an hour, so the lights must burn at least that long — the time shown in the נר חנוכה pop-up.'),
    'sa679_1': (
        ['''מדליקין נר חנכה תחלה ואחר כך נר שבת'''],
        ['we light the נר חנוכה first and then the שבת candle'],
        'On [[erev|ערב]] שבת the חנוכה lights are lit before the שבת candles — so on Friday the site shows them as “before הדלקת נרות”.'),
    'sa681_2': (
        ['''בבית הכנסת קדם ההבדלה''', '''וכל שכן בביתו שמדליק ואחר כך מבדיל'''],
        ['in the בית כנסת before הבדלה', 'at home, one lights and then makes הבדלה'],
        'On [[motzaei-shabbat|מוצאי שבת]] the חנוכה lights are lit only after שבת ends. In [[beit-knesset|בית כנסת]] they come before הבדלה; at home the [[rema|רמ״א]] says the same, though some make הבדלה first at home.'),
    'mb58_4': (
        ['''ומונין אלו הג' שעות מזמן עמוד השחר כן כתב המ"א''', '''ודעת הגר"א משעת הנץ החמה'''],
        ['These three hours are counted from עמוד השחר — so wrote the מגן אברהם', 'the view of the גר״א is from הנץ החמה'],
        'The two ways of counting the day, side by side: the [[magen-avraham|מגן אברהם]] from עלות השחר, the [[gra|גר״א]] from sunrise. This is why the site shows two סוף זמן קריאת שמע times.'),
    'mb89_2': (
        ['''הוא מה שמתחיל השחר להבריק במקצתו מעט מעט''', '''דקודם האיר אף בדיעבד לא יצא'''],
        ['is when the dawn begins to shine, a little at a time', 'before the east is lit up one has not fulfilled the obligation even בדיעבד'],
        'For שחרית [[bedieved|בדיעבד]] the משנה ברורה is strict: wait until the east is lit up, not just the first glimmer. When relying on [[alot-hashachar|עלות השחר]] for a daytime מצוה, the later opinion is the safer one.'),
    'mb233_1': (
        ['''כנגד תמיד של בין הערבים תקנוה''', '''התחלתו אחר שש שעות ומחצה דהיינו חצי שעה אחר חצות היום''', '''וע"כ עיקר זמן תפלת המנחה לכתחלה הוא מט' ומחצה ולמעלה'''],
        ['מנחה was instituted to correspond to the afternoon תמיד', 'after six and a half hours — half an hour after midday', 'the main time for מנחה לכתחילה is from nine and a half hours on'],
        'Why מנחה has two starting times: by תורה law the afternoon [[tamid|תמיד]] could be offered from half an hour after חצות (מנחה גדולה), but in practice it was offered at 9½ hours (מנחה קטנה). So מנחה is valid from מנחה גדולה, and best from מנחה קטנה.'),
    'mb261_23': (
        ['''והוא לערך רבע שעה''', '''וגם הגר"א הסכים לשיטתם דבה"ש מתחיל תיכף אחר תחלת השקיעה''', '''יש ליזהר מאד שלא לעשות מלאכה אחר שהחמה נתכסה מעינינו''', '''חצי שעה או עכ"פ שליש שעה קודם שקיעה'''],
        ['about a quarter of an hour', 'the גר״א agrees with them — hold that בין השמשות begins immediately after sunset', 'One must therefore be very careful not to do מלאכה once the sun has been hidden', 'half an hour, or at least a third of an hour, before sunset'],
        'Against the שולחן ערוך’s [[rabbeinu-tam|רבינו תם]], the משנה ברורה brings the many [[rishonim|ראשונים]] and the [[gra|גר״א]]: [[bein-hashmashot|בין השמשות]] begins at visible sunset and night comes about a quarter of an hour later. So in practice שבת restrictions start at [[shkiah|שקיעה]] — and stopping 20–30 minutes before sunset satisfies every view.'),
    'mb459_15': (
        ['''והוא י"ח מינוטין בס"ה'''],
        ['that is 18 minutes in all'],
        'Confirms the 18-minute [[mil|מיל]] behind the 72-minute עלות השחר and צאת הכוכבים.'),
    'mb672_1': (
        ['''היינו צאת הכוכבים שאז העם עוברין ושבין''', '''דכונת הגמרא הוא על תחלת שקיעה שניה והוא בערך רבע שעה מקודם''', '''וכן נהג הגר"א''', '''שידלוק חצי שעה אחר צאת הכוכבים'''],
        ['that is, צאת הכוכבים, when people are passing', 'many ראשונים hold the גמרא means the beginning of the second sunset, about a quarter of an hour earlier', 'and so did the גר״א', 'enough oil to burn half an hour after צאת הכוכבים'],
        'Two times for [[chanukah|נר חנוכה]]: צאת הכוכבים (the שולחן ערוך as explained here), or about a quarter of an hour earlier, as the [[gra|גר״א]] practised. Either way the lights must last until half an hour after צאת הכוכבים.'),
    'ma58_1': (
        ['''נ"ל דהכא לכ"ע מנינן מעלות השחר'''],
        ['here everyone agrees we count from עלות השחר'],
        'The source of the [[magen-avraham|מגן אברהם]] times: the three hours of קריאת שמע are counted from [[alot-hashachar|עלות השחר]], with the day ending at צאת הכוכבים — so his deadline is earlier than the [[gra|גר״א]]’s.'),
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
}
