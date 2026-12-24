"""Build src/sources.js: short excerpts of the sources (Hebrew, from Sefaria's public export
of public-domain editions) with our own English translations and Sefaria links.

Usage: python3 tools/make_sources.py /path/to/sefaria-json-dir
The directory must contain the JSON files named in FILES below.
"""
import json, re, sys
from pathlib import Path

D = Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/sf')
FILES = {'sa': 'sa.json', 'mb': 'mbm.json', 'ma': 'ma.json', 'gra': 'gra.json', 'mish': 'mish.json', 'rambam': 'rambam.json',
         'mishpes': 'mish_pes.json', 'ks': 'rmb_ks.json', 'chan': 'rmb_chan.json', 'taz': 'taz.json', 'zev': 'mish_zev.json', 'tef': 'rmb_tef.json', 'rshab': 'rmb_shab.json', 'tos_shab': 'tos_shab.json'}
_cache = {}


def load(name):
    if name not in _cache:
        t = json.load(open(D / name))['text']
        if isinstance(t, dict):  # complex texts: take the main (unnamed) node
            t = t.get('') or max((v for v in t.values() if isinstance(v, list)), key=len)
        _cache[name] = t
    return _cache[name]


def clean(s):
    s = re.sub(r'<[^>]+>', '', s)
    s = re.sub(r'[֑-ֽֿ-ׂׄ-ׇ]', '', s)  # niqqud and cantillation
    return re.sub(r'\s+', ' ', s).strip()


def seg(kind, *idx):
    if kind == 'talmud':
        tr, d, j = idx
        T = load(tr + '.json'); n = int(d[:-1]); i = 2 * (n - 1) + (0 if d[-1] == 'a' else 1)
        return clean(T[i][j])
    A = load(FILES[kind])
    for k in idx:
        A = A[k - 1]
    if isinstance(A, list):
        A = ' '.join(A)
    return clean(A)


def cut(text, start=None, end=None):
    a = text.index(start) if start else 0
    b = text.index(end, a) + len(end) if end else len(text)
    return text[a:b].strip()


GEM = None


def gem(n):
    ones = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט']; tens = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ']
    hund = ['', 'ק', 'ר', 'ש', 'ת', 'תק', 'תר', 'תש', 'תת', 'תתק']
    s = hund[n // 100]; n %= 100
    s += 'טו' if n == 15 else 'טז' if n == 16 else tens[n // 10] + ones[n % 10]
    return s[:-1] + '״' + s[-1] if len(s) > 1 else s + '׳'


SF = 'https://www.sefaria.org/'
TR_HE = {'Pesachim': 'פסחים', 'Berakhot': 'ברכות', 'Shabbat': 'שבת', 'Yoma': 'יומא', 'Megillah': 'מגילה'}


def talmud(key, tr, d, segs, en, start=None, end=None):
    text = ' '.join(seg('talmud', tr, d, j) for j in segs)
    ref = f'{tr}.{d}.{segs[0] + 1}' + (f'-{segs[-1] + 1}' if len(segs) > 1 else '')
    n = int(d[:-1])
    return key, {'n': f'גמרא {TR_HE[tr]} {gem(n)} {"ע״א" if d[-1] == "a" else "ע״ב"}', 'u': SF + ref, 'he': cut(text, start, end), 'en': en}


def sa(key, s, k, en, start=None, end=None):
    return key, {'n': f'שולחן ערוך, אורח חיים {gem(s)}:{gem(k)}', 'u': f'{SF}Shulchan_Arukh,_Orach_Chayim.{s}.{k}', 'he': cut(seg('sa', s, k), start, end), 'en': en}


def mb(key, s, k, en, start=None, end=None):
    return key, {'n': f'משנה ברורה {gem(s)}:{gem(k)}', 'u': f'{SF}Mishnah_Berurah.{s}.{k}', 'he': cut(seg('mb', s, k), start, end), 'en': en}


def multi(key, n, u, parts, en):
    return key, {'n': n, 'u': u, 'he': ' … '.join(parts), 'en': en}


S = dict([
    talmud('pes93b', 'Pesachim', '93b', [10],
           'How far does a person walk in a day? Ten פרסאות. From עלות השחר until הנץ החמה is five מילין, and from sunset until צאת הכוכבים is five מילין.',
           'כמה מהלך אדם ביום', 'ועד צאת הכוכבים חמשת מילין'),
    talmud('pes94a', 'Pesachim', '94a', [5],
           'An objection: ר׳ יהודה says the thickness of the sky is a tenth of the day. Proof: how far does an average person walk in a day? Ten פרסאות. From עלות השחר until הנץ החמה is four מילין, and from sunset until צאת הכוכבים is four מילין; so the sky’s thickness is a tenth of the day. This refutes רבא and עולא — a refutation.'),
    talmud('ber9b', 'Berakhot', '9b', [11, 12],
           'It was taught: ר׳ מאיר says, from when one can tell a wolf from a dog; ר׳ עקיבא says, a donkey from a wild donkey; and אחרים say, from when one can see his friend four אמות away and recognise him. רב הונא said: the halachah follows אחרים. אביי said: for תפילין, like אחרים; for קריאת שמע, like the ותיקין, as ר׳ יוחנן said: the ותיקין would finish it with הנץ החמה.'),
    talmud('ber9bv', 'Berakhot', '9b', [13],
           'It was also taught so: the ותיקין would finish it with הנץ החמה, so as to join גאולה to תפילה, and so pray in the day.'),
    ('mber12', {'n': 'משנה ברכות א׳:ב׳', 'u': SF + 'Mishnah_Berakhot.1.2', 'he': seg('mish', 1, 2),
                'en': 'From when may one recite שמע in the morning? From when one can tell תכלת from white. ר׳ אליעזר says: תכלת from leek-green; and one finishes it by הנץ החמה. ר׳ יהושע says: until three hours, for that is when princes rise. One who reads it later loses nothing; he is like one reading from the תורה.'}),
    ('mber41', {'n': 'משנה ברכות ד׳:א׳', 'u': SF + 'Mishnah_Berakhot.4.1', 'he': seg('mish', 4, 1),
                'en': 'The morning תפילה may be said until midday; ר׳ יהודה says, until four hours. The תפילה of מנחה, until evening; ר׳ יהודה says, until פלג המנחה. The evening תפילה has no fixed time, and מוסף may be said all day; ר׳ יהודה says, until seven hours.'}),
    talmud('ber26bt', 'Berakhot', '26b', [3],
           'ר׳ יוסי ברבי חנינא said: the תפילות were instituted by the אבות. ר׳ יהושע בן לוי said: the תפילות were instituted to correspond to the תמידין.'),
    talmud('ber26bm', 'Berakhot', '26b', [11],
           'Which is מנחה גדולה? From six and a half hours onward. Which is מנחה קטנה? From nine and a half hours onward.'),
    talmud('ber26bp', 'Berakhot', '26b', [12],
           'They asked: does ר׳ יהודה mean the first half of [מנחה קטנה] or the last half? Come and hear, as it was taught: ר׳ יהודה says, they meant the last half, which is eleven hours less a quarter.'),
    talmud('ber27a', 'Berakhot', '27a', [13],
           'Now that the halachah has not been stated either way, one who acts like this master has acted properly, and one who acts like that master has acted properly.',
           'השתא דלא אתמר הלכתא'),
    talmud('shab21b', 'Shabbat', '21b', [2],
           'Its mitzvah is from when the sun sets until the last people have left the marketplace.',
           'מצותה משתשקע החמה', 'עד שתכלה רגל מן השוק'),
    talmud('shab34b', 'Shabbat', '34b', [5],
           'How long is בין השמשות? רבה said in the name of רב יהודה in the name of שמואל: three parts of a מיל. What are three parts? If three halves, let it say a מיל and a half; if three thirds, let it say a מיל. Rather, three quarters of a מיל.',
           'שיעור ביה"ש בכמה', 'אלא תלתא ריבעי מילא'),
    talmud('shab35b', 'Shabbat', '35b', [1],
           'רב יהודה said in the name of שמואל: one star — day; two — בין השמשות; three — night. … ר׳ יוסי said: not the large stars seen by day, nor the small ones seen only at night, but the medium ones.',
           None, 'אלא בינונים'),
    talmud('yoma81b', 'Yoma', '81b', [1],
           '“And you shall afflict yourselves on the ninth of the month” — could one begin fasting on the ninth? The verse says “in the evening”. If in the evening, could it be after dark? It says “on the ninth”. How so? One begins fasting while it is still day. From here we learn that we add from the weekday onto the holy day.',
           '(ויקרא כג, לב) ועניתם', 'מכאן שמוסיפין מחול על הקודש'),
    sa('sa18_3', 18, 3, 'From when does one say the ברכה on ציצית in the morning? From when one can tell its תכלת from its white.', None, 'ללבן שבה'),
    sa('sa30_1', 30, 1, 'The time to put them on in the morning is from when one can see a friend he is used to, a little way off at four אמות, and recognise him.'),
    sa('sa58_1', 58, 1, 'The time for the morning קריאת שמע is from when one can see a friend he is used to, a little way off at four אמות, and recognise him; and it continues until the end of three hours, a quarter of the day. The choicest way is to read it like the ותיקין (students; רש״י: humble people who cherish mitzvot), who aimed to read it a little before הנץ החמה (sunrise, as in “the pomegranates bloomed”), so as to finish קריאת שמע and its ברכות with הנץ החמה and join the תפילה to it immediately at sunrise. Whoever can manage this has a very great reward.',
       None, 'שכרו מרבה מאד'),
    sa('sa89_1', 89, 1, 'The time of the morning תפילה: its mitzvah is to begin with הנץ החמה, as it says “they will fear You with the sun”; and if one prayed from when עמוד השחר rose and lit up the east, he has fulfilled his obligation. Its time lasts until the end of four hours, a third of the day. If one erred or transgressed and prayed after four hours, until midday, although he does not get the reward of praying on time, he does get the reward of prayer.',
       None, 'שכר תפלה מיהא אכא'),
    sa('sa233_1', 233, 1, 'One who prayed מנחה from six and a half hours onward has fulfilled his obligation. Its main time is from nine and a half hours onward — until night according to the Sages, and according to ר׳ יהודה until פלג המנחה, the end of eleven hours less a quarter. רמ״א: We measure these hours by the length of the day: even if the day is long, we divide it into twelve hours, called שעות זמניות; and wherever the Sages gave a measure in hours, we use these hours.',
       None, 'משערינן לשעות אלו'),
    sa('sa235_1', 235, 1, 'The time for the night קריאת שמע is from when three small stars come out.', None, 'שלשה כוכבים קטנים'),
    sa('sa235_3', 235, 3, 'לכתחילה one should recite קריאת שמע immediately at צאת הכוכבים, and its time lasts until midnight; if he delayed and recited it before עמוד השחר rose, he has fulfilled his obligation.'),
    sa('sa261_1', 261, 1, 'Doubtful darkness, which is בין השמשות (רמ״א: the time to walk three quarters of a מיל after sunset; a מיל is a third of an hour less a thirtieth, i.e. 18 minutes)…', None, "פחות חלק ל')"),
    sa('sa261_2', 261, 2, 'Some say one must add from the weekday onto the holy day. The time for this addition is from the beginning of sunset, when the sun is no longer seen over the land, until בין השמשות; this time is three and a quarter מילין. One may make all of it an addition, or part of it, as long as he adds some time that is definitely day. The length of בין השמשות is three quarters of a מיל, a walk of 1,500 אמות, before night. רמ״א: If one wishes to accept שבת early, from פלג המנחה on, he may.',
       None, 'הרשות בידו'),
    sa('sa263_4', 263, 4, 'One should not light while it is still broad day, for then it is not evident that he lights in honour of שבת; nor should he light late. If he wishes to light while it is broad day and accept שבת at once, he may, since accepting שבת makes it no longer “early” — provided it is from פלג המנחה onward, an hour and a quarter before night.',
       None, 'שעה ורביע קדם הלילה'),
    sa('sa267_2', 267, 2, 'On שבת we pray ערבית earlier than on weekdays, and from פלג המנחה one may light, accept שבת in ערבית, and eat immediately.', None, 'ולאכל מיד'),
    sa('sa293_2', 293, 2, 'One must be careful not to do מלאכה until three small stars are seen — not scattered, but close together; on a cloudy day one should wait until all doubt is gone.'),
    sa('sa443_1', 443, 1, 'חמץ from six hours onward on the fourteenth [of ניסן] is forbidden even to benefit from … and the Sages forbade it two hours earlier, from the beginning of the fifth hour; yet throughout the fifth hour one may still benefit from it.',
       None, 'כל שעה חמישית מתר בהנאה'),
    sa('sa459_2', 459, 2, 'A מיל is a quarter of an hour plus a twentieth of an hour [= 18 minutes].', 'ושעור מיל', 'מן השעה'),
    sa('sa477_1', 477, 1, '…and he should be careful to eat it [the אפיקומן] before midnight.', 'ויהא זהיר', 'קדם חצות'),
    sa('sa564_1', 564, 1, 'On any fast where one may eat the night before, communal or private, one may eat and drink until עמוד השחר rises — provided he did not go to sleep for the night. If he did, he may not eat or drink again unless he had stipulated that he would.',
       None, 'אלא אם כן התנה לאכל או לשתות'),
    sa('sa550_3', 550, 3, 'All four of these fasts, if they fall on שבת, are postponed until after שבת.', None, 'נדחין לאחר השבת'),
    sa('sa686_2', 686, 2, 'We fast on the thirteenth of אדר; if פורים falls on Sunday, we fast early, on Thursday.', None, 'ביום חמישי'),
    sa('sa496_1', 496, 1, 'In the Diaspora, where two days of יום טוב are kept because of doubt, whatever is forbidden on the first day is forbidden on the second.', None, 'אסור בשני'),
    sa('sa672_1', 672, 1, 'We do not light the נר חנוכה before the sun sets, but at the end of its setting — neither later nor earlier. Some say that if one is busy he may light from פלג המנחה onward, provided he puts in oil to last until the last people have left the marketplace.'),
    multi('sa672_2', 'שולחן ערוך, אורח חיים תרע״ב:ב׳', SF + 'Shulchan_Arukh,_Orach_Chayim.672.2',
          [cut(seg('sa', 672, 2), None, 'הלכך צריך לתן בה שמן כזה השעור'), cut(seg('sa', 672, 2), 'הגה: יש אומרים', 'אין לו תשלומין')],
          'If one forgot, or deliberately did not light at sunset, he may still light until the last people have left the marketplace — about half an hour, when people are coming and going and the miracle is publicised (פרסומי ניסא); therefore he must put in oil for this length of time. … רמ״א: Some say that nowadays, when we light indoors, one need not be careful to light before the marketplace empties; still, it is good to be careful today too. But that is לכתחילה: if this time passed and he has not lit, he may still light all night; and if the whole night passed without lighting, it cannot be made up.'),
    sa('sa679_1', 679, 1, 'On ערב שבת we light the נר חנוכה first and then the שבת candle. רמ״א: and one says the ברכות as on a weekday, even though lighting while it is still broad day.'),
    sa('sa681_2', 681, 2, 'The נר חנוכה is lit in the בית כנסת before הבדלה. רמ״א: and all the more so at home, one lights and then makes הבדלה, since he already heard הבדלה in the בית כנסת.'),
    mb('mb58_4', 58, 4, '“Three hours” — that is when princes rise, so it is still called “when you rise up”. These three hours are counted from עמוד השחר — so wrote the מגן אברהם; the view of the גר״א is from הנץ החמה. לכתחילה it makes no difference, since one may not delay in any case.'),
    mb('mb89_2', 89, 2, '“עמוד השחר” is when the dawn begins to shine, a little at a time. The שולחן ערוך implies that before the east is lit up one has not fulfilled the obligation even בדיעבד, and many אחרונים agree, against the מגן אברהם.',
       None, 'דלא כמ"א'),
    mb('mb233_1', 233, 1, 'Because מנחה was instituted to correspond to the afternoon תמיד, whose slaughter by Torah law may begin after six and a half hours — half an hour after midday. But so that individual offerings could be brought first, they would delay it each day until nine and a half hours … Therefore the main time for מנחה לכתחילה is from nine and a half hours on; yet one who prayed from six and a half hours on has fulfilled his obligation, since the essential Torah time of the תמיד begins then.',
       None, 'מתחיל מאותו זמן'),
    mb('mb261_23', 261, 23, '“Three quarters of a מיל” — about a quarter of an hour. The שולחן ערוך here brings the view of רבינו תם and his followers, but many ראשונים — and the גר״א agrees with them — hold that בין השמשות begins immediately after sunset, from when the sun is hidden from our eyes, and lasts three quarters of a מיל; then the three medium stars come out, and it is night by Torah law for all purposes. One must therefore be very careful not to do מלאכה once the sun has been hidden … One who is strict and stops מלאכה half an hour, or at least a third of an hour, before sunset is praiseworthy, for he satisfies all the ראשונים.',
       None, 'ידי שיטת כל הראשונים'),
    mb('mb459_15', 459, 15, '“A quarter of an hour etc.” — that is 18 minutes in all.', None, 'בס"ה'),
    mb('mb672_1', 672, 1, '“At the end of its setting” — that is, צאת הכוכבים, when people are passing and see the lights in his home, and the miracle is publicised. On ערב שבת we light earlier, as below in 679. The שולחן ערוך follows the טור, who understands the גמרא’s “from when the sun sets” as the end of sunset; but in truth many ראשונים hold the גמרא means the beginning of the second sunset, about a quarter of an hour earlier. See the ביאור הלכה, where we explain that those who pray מעריב on time (after צאת הכוכבים) should לכתחילה light before מעריב — and so did the גר״א [but he should put in enough oil to burn half an hour after צאת הכוכבים].',
       None, 'חצי שעה אחר צאת הכוכבים]'),
    ('ma58_1', {'n': 'מגן אברהם נ״ח:א׳', 'u': SF + 'Magen_Avraham.58.1', 'he': seg('ma', 58, 1),
                'en': '“Three hours” — it seems to me that here everyone agrees we count from עלות השחר; so it is implied in the גמרא (3a), see תוספות there … and see what I wrote in 233.'}),
    multi('ma89_2', 'מגן אברהם פ״ט:ב׳', SF + 'Magen_Avraham.89.2',
          [cut(seg('ma', 89, 2), None, 'ר"ל קודם הנץ החמה'), cut(seg('ma', 89, 2), 'ונ"ל דפסק', 'לאידך מ"ד')],
          '“From when עלות השחר rose” — that is the light that sparkles on the eastern edge an hour and a fifth before the sun rises [רמב״ם], meaning before הנץ החמה … It seems to me he rules that from עלות השחר to הנץ החמה is four מילין, since the גמרא concludes with a refutation of the other view.'),
    ('gra459_2', {'n': 'ביאור הגר״א תנ״ט:ב׳', 'u': SF + 'Beur_HaGra_on_Shulchan_Arukh,_Orach_Chayim.459.2',
                  'he': cut(seg('gra', 459, 2), 'ושיעור מיל כו', 'ט"ו שעות'),
                  'en': '“And a מיל is etc.” — so wrote the תרומת הדשן, reckoning by ten פרסאות a day. But this is very puzzling and a great error: we say [in Pesachim] that the ten פרסאות are from עלות השחר to צאת הכוכבים, so for him the twelve hours of an average day would run from עלות השחר to צאת הכוכבים. That is a great mistake, for all the astronomers have written that at the equinoxes, the average days, there are twelve hours from הנץ החמה to sunset, and from עלות השחר to צאת הכוכבים is fifteen hours.'}),
    ('rambam7_1', {'n': 'רמב״ם, הלכות קידוש החודש ז׳:א׳', 'u': SF + 'Mishneh_Torah,_Sanctification_of_the_New_Month.7.1',
                   'he': cut(seg('rambam', 7, 1), None, 'סימן להם אד"ו'),
                   'en': 'By this calculation, ראש חודש תשרי is never fixed on Sunday, Wednesday or Friday; the sign for them is אד״ו.'}),
])

# ---- fasts and festivals ----
S.update(dict([
    sa('sa431_1', 431, 1, 'At the start of the night of the fourteenth of ניסן we search for חמץ by the light of a candle, in holes and cracks, in every place where חמץ is usually brought.'),
    sa('sa470_1', 470, 1, 'The firstborn fast on ערב פסח, whether firstborn of the father or of the mother.', None, 'בין בכור מאם.'),
    sa('sa471_1', 471, 1, 'It is forbidden to eat bread from the tenth hour onward, so that one will eat the מצה with appetite.', None, 'כדי שיאכל מצה לתאבון'),
    sa('sa472_1', 472, 1, 'His table should be set while it is still day, so that he can eat as soon as it is dark … but he should not say קידוש until it is dark.'),
    sa('sa489_1', 489, 1, 'On the second night, after ערבית, we begin counting the עומר; if one forgot to count at the start of the night, he may go on counting all night.', None, 'הולך וסופר כל הלילה'),
    sa('sa489_2', 489, 2, 'If on a cloudy day they erred and said the ברכה and counted, they count again when it is dark. The meticulous do not count until צאת הכוכבים, and that is proper.'),
    mb('mb494_1', 494, 1, 'We delay ערבית on the night שבועות begins until צאת הכוכבים, so that the days of the count are forty-nine complete days (תמימות).', None, 'מ"ט יום תמימות'),
    sa('sa553_2', 553, 2, 'תשעה באב: its night is like its day in every respect. One eats only while it is still day, and its בין השמשות is forbidden, as on יום כיפור.', None, 'אסור כיום הכפורים'),
    sa('sa555_1', 555, 1, 'The custom is not to put on תפילין or טלית at שחרית on תשעה באב … and at מנחה we put on ציצית and תפילין and say the ברכות over them.'),
    sa('sa556_1', 556, 1, 'When the night of תשעה באב falls on Saturday night, on seeing a flame one says בורא מאורי האש, without the ברכה over spices. On the night after תשעה באב one makes הבדלה over a cup, without a flame or spices.'),
    sa('sa559_3', 559, 3, 'On the night and day of תשעה באב we sit on the ground in the בית כנסת until מנחה. רמ״א: Today the custom is to sit on benches as soon as we leave the בית כנסת after שחרית, and to draw out the קינות until a little before חצות.', None, 'עד מעט קדם חצות.'),
    mb('mb559_12', 559, 12, '…and with this, the time extends until חצות, when one may sit on a bench.'),
    sa('sa588_1', 588, 1, 'The time for blowing the שופר is by day, not by night. Its mitzvah is from הנץ החמה onward; if one blew from when עמוד השחר rose, he has fulfilled his obligation.', None, 'ואם תקע משעלה עמוד השחר יצא'),
    sa('sa608_1', 608, 1, 'We eat and stop before בין השמשות, because one must add from the weekday onto the holy day; this addition has no fixed measure, but before בין השמשות — 1,500 אמות before night — one must add something, a little or a lot.'),
    sa('sa639_3', 639, 3, 'Eating in the סוכה on the first night of יום טוב is an obligation; even a כזית of bread fulfils it. … רמ״א: He should not eat on the first night until it is definitely night, and should eat before midnight.', None, 'ויאכל קדם חצות לילה'),
    sa('sa652_1', 652, 1, 'The mitzvah of לולב is by day, not by night, and the whole day is valid … Its time is from הנץ החמה, and its main mitzvah is at the time of הלל; one who must set out early on a journey may take it from when עמוד השחר rises.', None, 'נוטלו משעלה עמוד השחר.'),
    mb('mb679_2', 679, 2, '“While it is still broad day” — but only after פלג המנחה, an hour and a quarter before night, as in 672. And the אחרונים write that one must put in enough oil to burn half an hour after צאת הכוכבים (and the same with candles) … and that לכתחילה one should pray מנחה first and then light.'),
    sa('sa681_1', 681, 1, 'On מוצאי שבת we do not make הבדלה over the נר חנוכה, since one may not benefit from its light, and one does not say the ברכה over a flame until one benefits from its light.'),
    mb('mb681_2', 681, 2, '“Before הבדלה” — although הבדלה is the more frequent mitzvah, whatever lets us delay leaving שבת is better, and the lighting also publicises the miracle. If one forgot אתה חוננתנו, he says המבדיל בין קודש לחול and then lights.', None, 'ואח"כ ידליק'),
    mb('mb681_3', 681, 3, 'Know that the ט״ז and several אחרונים who follow him disagree with the שולחן ערוך and רמ״א, holding that הבדלה comes before נר חנוכה because it is more frequent. … So in the בית כנסת one should not change the custom of lighting first and then making הבדלה; and at home, one may follow either view.', 'ודע דט"ז'),
    sa('sa687_1', 687, 1, 'One must read the מגילה at night and read it again by day. The night reading may be done all night; the day reading all day, from הנץ החמה until the end of the day; and if one read it from when עמוד השחר rose, he has fulfilled his obligation.'),
    sa('sa688_1', 688, 1, 'Cities surrounded by a wall since the days of יהושע בן נון, even if no longer walled, read on the fifteenth.', None, 'קורין בט"ו'),
    sa('sa692_4', 692, 4, 'Someone under some pressure, who cannot go to the בית כנסת and would have to wait until after the congregation has read, and for whom fasting so long is hard, may hear the reading while it is still day, from פלג המנחה onward. רמ״א: But he may not eat before hearing the מגילה, even if the fast is hard for him.'),
]))

# ---- added for the source sheets (Dec 2026) ----
def rambam(key, kind, book_he, book_en, ch, hal, en, start=None, end=None, parts=None):
    he = ' … '.join(cut(seg(kind, ch, h), a, b) for h, a, b in parts) if parts else cut(seg(kind, ch, hal), start, end)
    return key, {'n': f'רמב״ם, הלכות {book_he} {gem(ch)}:{gem(hal)}', 'u': f'{SF}Mishneh_Torah,_{book_en}.{ch}.{hal}', 'he': he, 'en': en}


S.update(dict([
    multi('mber11', 'משנה ברכות א׳:א׳', SF + 'Mishnah_Berakhot.1.1',
          [cut(seg('mish', 1, 1), None, 'עד שיעלה עמוד השחר.'), cut(seg('mish', 1, 1), 'אם כן למה אמרו', 'מן העבירה')],
          'From when may one recite שמע in the evening? From the time the כהנים go in to eat their תרומה, until the end of the first watch — so says ר׳ אליעזר. The חכמים say: until midnight. רבן גמליאל says: until עמוד השחר rises. … If so, why did the חכמים say “until midnight”? To keep a person far from transgression.'),
    talmud('ber2b', 'Berakhot', '2b', [3],
           'Then they resolved it from a ברייתא, which teaches: “the sign of the matter is צאת הכוכבים.” Learn from this that [“and the sun sets”] means the setting of the sun itself, and “and he is pure” means the day has cleared away.'),
    talmud('ber26a', 'Berakhot', '26a', [15],
           'Does one go on praying [שחרית] all day? Until midday he is given the reward of prayer in its time; from then on he is given the reward of prayer, but not the reward of prayer in its time.'),
    talmud('ber26b', 'Berakhot', '26b', [7, 8],
           'It was taught in support of ר׳ יהושע בן לוי: why did they say the morning תפילה may be said until midday? Because the morning תמיד could be offered until midday. ר׳ יהודה says until four hours, because the morning תמיד could be offered until four hours. And why did they say the מנחה prayer may be said until evening? Because the afternoon תמיד could be offered until evening. ר׳ יהודה says until פלג המנחה, because the afternoon תמיד could be offered until פלג המנחה.'),
    talmud('meg20a', 'Megillah', '20a', [6],
           'MISHNAH: We do not read the מגילה, circumcise, immerse, or sprinkle [purifying water] — and a woman keeping a day for a day does not immerse — until הנץ החמה. But all of them, if done from when עמוד השחר rose, are valid.'),
    talmud('meg20b', 'Megillah', '20b', [1],
           '“All of them, if done from when עמוד השחר rose, are valid.” From where do we know this? רבא said: the verse says “And God called the light day” — what grows ever lighter He called “day”.'),
    ('mpes51', {'n': 'משנה פסחים ה׳:א׳', 'u': SF + 'Mishnah_Pesachim.5.1', 'he': seg('mishpes', 5, 1),
                'en': 'The תמיד was slaughtered at eight and a half [hours] and offered at nine and a half. On ערב פסח it was slaughtered at seven and a half and offered at eight and a half, whether on a weekday or on שבת. When ערב פסח fell on ערב שבת, it was slaughtered at six and a half and offered at seven and a half, and the פסח after it.'}),
    rambam('rmb_ks1_9', 'ks', 'קריאת שמע', 'Reading_the_Shema', 1, 9,
           'What is the time for the night קריאת שמע? Its mitzvah is from when the stars come out until midnight. If one delayed and recited it before עמוד השחר rose, he has fulfilled his obligation, for they said “until midnight” only to keep a person far from negligence.'),
    rambam('rmb_ks1_11', 'ks', 'קריאת שמע', 'Reading_the_Shema', 1, 11,
           'And what is its time by day? Its mitzvah is to begin reading before הנץ החמה, so as to finish reading and say the last ברכה with הנץ החמה — about a tenth of an hour before the sun rises. If one delayed and read קריאת שמע after the sun rose, he has fulfilled his obligation, for its time lasts until the end of three hours of the day, for one who delayed.'),
    rambam('rmb_tef3_1', 'tef', 'תפילה', 'Prayer_and_the_Priestly_Blessing', 3, 1,
           'The morning תפילה: its mitzvah is to begin praying with הנץ החמה, and its time lasts until the end of the fourth hour, which is a third of the day. If one transgressed or erred and prayed after four hours, until midday, he has fulfilled the obligation of prayer, but not the obligation of prayer in its time. For just as prayer is a mitzvah from the תורה, so it is a mitzvah from the words of the Sages to pray it in its time, as the Sages and prophets instituted.'),
    rambam('rmb_tef3_2', 'tef', 'תפילה', 'Prayer_and_the_Priestly_Blessing', 3, 2,
           'We have already said that the time of מנחה was fixed to correspond to the afternoon תמיד. Because the תמיד was offered every day at nine and a half hours, they fixed its time from nine and a half hours, and this is called מנחה קטנה. And because on an ערב פסח that fell on ערב שבת they slaughtered the תמיד at six and a half hours, they said that one who prays after six and a half hours has fulfilled his obligation; from that time its obligation begins, and this is called מנחה גדולה. … So you have learned that the time of מנחה גדולה is from six and a half hours until nine and a half, and the time of מנחה קטנה from nine and a half hours until an hour and a quarter of the day remains; and one may pray it until the sun sets.',
           parts=[(2, None, None), (4, None, None)]),
    rambam('rmb_shab5_4', 'rshab', 'שבת', 'Sabbath', 5, 4,
           'From when the sun sets until three medium stars are seen is the time called בין השמשות everywhere. It is a doubt — perhaps day, perhaps night — and we rule strictly in every case; therefore one may not light [the שבת lamp] then. … These stars are not the large ones seen by day, nor the small ones seen only at night, but medium ones. Once these three medium stars are seen, it is definitely night.',
           parts=[(4, None, 'ולפיכך אין מדליקין בו.'), (4, 'וכוכבים אלו', 'הרי זה לילה ודאי')]),
    ('tos35a', {'n': 'תוספות שבת ל״ה ע״א, ד״ה תרי תילתי מיל', 'u': SF + 'Tosafot_on_Shabbat.35a.1.1',
                'he': ' … '.join([cut(clean(load('tos_shab.json')[68][0][0]), None, 'ארבע מילין'),
                                  cut(clean(load('tos_shab.json')[68][0][0]), 'ואומר ר"ת', 'בעובי הרקיע')]),
                'en': '“Two thirds of a מיל” — this is difficult: here it implies that from sunset until night is only three quarters of a מיל, yet ר׳ יהודה himself holds in פסחים (94a) that from sunset until צאת הכוכבים is four מילין. … And רבינו תם says: there it speaks of the beginning of sunset, and here “from when the sun has set” means the end of sunset, after the sun has entered the thickness of the sky.'}),
    sa('sa58_4', 58, 4, 'If one read it from when עמוד השחר rose, even if he was not under pressure, he has fulfilled his obligation בדיעבד.', None, 'יצא בדיעבד:'),
    sa('sa58_6', 58, 6, 'Although its time lasts until the end of the third hour, if the third hour passed and he has not read it, he reads it with its ברכות throughout the fourth hour, a third of the day, but he does not get the reward of reading it in its time. If the fourth hour has passed and he has not read it, he reads it without its ברכות all day.'),
    multi('sa263_10', 'שולחן ערוך, אורח חיים רס״ג:י׳', SF + 'Shulchan_Arukh,_Orach_Chayim.263.10',
          [cut(seg('sa', 263, 10), None, 'ונאסר במלאכה.'), cut(seg('sa', 263, 10), 'הגה: והמנהג', 'מקבלת שבת בהדלקה')],
          'According to the בה״ג, once one has lit the שבת lamp, שבת has begun for him and he is forbidden to do מלאכה. … רמ״א: The custom is that the woman who lights accepts שבת with the lighting.'),
    mb('mb89_1', 89, 1, '“With הנץ” — that is the moment the sun begins to shine on the mountaintops. It is right and proper to be careful about this לכתחילה, even in the days of סליחות and in winter, when people rise early and come to the בית כנסת early in the morning: they should wait to pray until הנץ.', None, 'ימתינו מלהתפלל עד הנץ'),
    mb('mb233_6', 233, 6, '“Always like one of them” — that is, he should not act one way one time and the other way another time, because that is self-contradictory (תרתי דסתרי), even on the next day; and all the more so he should not, on one day, pray מנחה after פלג like the Sages and ערבית before צאת הכוכבים.'),
]))
S['rmb_tef3_2']['n'] = 'רמב״ם, הלכות תפילה ג׳:ב׳, ד׳'

# ---- נר חנוכה, ערב שבת and מוצאי שבת (Dec 2026) ----
TUR = None
def tur(key, siman, en, parts=((None, None),)):
    global TUR
    if TUR is None: TUR = json.load(open(D / 'tur.json'))['text']['Orach Chayim']['']
    text = clean(TUR[siman - 1] if isinstance(TUR[siman - 1], str) else ' '.join(TUR[siman - 1]))
    return key, {'n': f'טור, אורח חיים {gem(siman)}', 'u': f'{SF}Tur,_Orach_Chayim.{siman}', 'he': ' … '.join(cut(text, a, b) for a, b in parts), 'en': en}


S.update(dict([
    talmud('shab21b2', 'Shabbat', '21b', [3],
           '“Until the last people have left the marketplace” — when is that? רבה בר בר חנה said in the name of ר׳ יוחנן: until the תרמודאי [the last traders to leave] have gone.'),
    talmud('shab21b3', 'Shabbat', '21b', [2],
           'Does this not mean that if it went out, he must light it again? No — it means that if he has not yet lit, he may still light; or else, it tells us how much oil to put in.',
           'מאי לאו', 'לשיעורה'),
    rambam('rmb_chan4_5', 'chan', 'מגילה וחנוכה', 'Scroll_of_Esther_and_Hanukkah', 4, 5,
           'The חנוכה lights are not lit before the sun sets, but at its setting — neither later nor earlier. If one forgot, or deliberately did not light at sunset, he may still light until the last people have left the marketplace. How long is that? About half an hour, or more. Once that time has passed, he does not light. And he must put enough oil in the lamp for it to go on burning until the last people have left the marketplace.',
           parts=[(5, None, 'עבר זמן זה אינו מדליק.'), (5, 'וצריך שיתן שמן', 'דולקת והולכת עד שתכלה רגל מן השוק')]),
    ('tos21b', {'n': 'תוספות שבת כ״א ע״ב, ד״ה דאי לא אדליק מדליק', 'u': SF + 'Tosafot_on_Shabbat.21b.3.1',
                'he': clean(load('tos_shab.json')[41][2][0]),
                'en': '“If he has not lit, he may light” — but after that the time has passed. ר׳ יוסף פורת says one should be careful to light at nightfall straight away, without delaying too long; still, if he was late he should light because of the doubt, since the גמרא gave another answer. And it seems to ר״י that nowadays there is no concern about when one lights, for our only recognition is for the household, since we light indoors.'}),
    tur('tur672', 672, 'Its mitzvah is from the end of sunset until half an hour into the night, when people are coming and going and see [the lights] in their homes and the miracle is publicised; therefore one must put in oil for this length of time. … Even so, its time still lasts all night — unlike the רמב״ם. … And תוספות wrote that we need not be precise about the time the Sages gave, since they gave it only for those who lit outside … but we, who light in the house, where the lights are seen only by the household, need not be particular about the time. … Still, it is right to light while the household is awake.',
        [(None, 'צריך ליתן בה שמן כזה השיעור'), ('ומ"מ עדיין זמנה כל הלילה', 'ודלא כהרמב"ם ז"ל'),
         ('והתוספות כתבו', 'אלא להם שהיו מדליקין בחוץ'), ('אבל אנו שמדליקין בבית', 'אין להקפיד על הזמן'),
         ('ומ"מ נכון להדליק', 'בעוד בני הבית נעורין')]),
    mb('mb672_3', 672, 3, '“From פלג המנחה” — that is an hour and a quarter before צאת הכוכבים, and we reckon the hour by the shortness of the day, that is, in שעות זמניות. He may also say the ברכה.'),
    mb('mb672_4', 672, 4, '“He must put in oil until…” — for if it does not burn into the night, there is no publicising of the miracle. If he put in oil only for half an hour, as usual every day, he should add oil and light it again, but not say the ברכה again.'),
    mb('mb672_5', 672, 5, '“Therefore he must put in…” — this implies that if he lit some time after sunset, he need only put in oil until the marketplace empties. But that is by the law of the תלמוד, when the lights were for passers-by to see; nowadays, when only the household sees them, the known measure [half an hour] is always needed — and even one who lights after the marketplace has emptied needs this measure.'),
    mb('mb672_10', 672, 10, '“He need not” — and he should light when the household is gathered together. From when its time has come it is forbidden even to learn, and all the more so to eat or sleep; and if he began, he stops.'),
    mb('mb672_11', 672, 11, '“All night” — until עמוד השחר, and with a ברכה; but only if the household is awake. If they are asleep, he should not say the ברכה over it but light without one … If he comes home before dawn and finds the household asleep, it is proper to wake them so that he can light with a ברכה.'),
    tur('tur679', 679, 'The בה״ג wrote: with the שבת lamp and the חנוכה lamp, one lights the חנוכה lamp first; for if he lit the שבת lamp first, he would be forbidden to light the חנוכה lamp, having accepted שבת. And תוספות wrote that accepting שבת does not depend on the lighting, and one may light the שבת lamp first and then the חנוכה lamp, as long as he has not accepted שבת.'),
    mb('mb679_1', 679, 1, '“The נר חנוכה first” — to satisfy the view that if he lit the שבת candle first he has accepted שבת and is forbidden to do מלאכה. But most פוסקים disagree, holding that accepting שבת does not depend on lighting; so if he lit the שבת candle without accepting שבת in his mind, he may light afterwards. All this is for a man who lights; but a woman who lights — since the custom is that she accepts שבת with her lighting — should not then light the חנוכה lights, but ask someone else to light them.',
       None, 'אלא תאמר לאחר להדליק'),
    ('zev10_1', {'n': 'משנה זבחים י׳:א׳', 'u': SF + 'Mishnah_Zevachim.10.1', 'he': cut(seg('zev', 10, 1), None, 'מוספי שבת קודמין למוספי ראש חדש'),
                 'en': 'Whatever is more frequent than another comes before the other: the daily offerings come before the מוספין; the מוספין of שבת before the מוספין of ראש חודש.'}),
    talmud('pes105b', 'Pesachim', '105b', [2],
           'We distinguish between bringing in the day and taking out the day: bringing in the day, the earlier we can, the better, and we show it love; taking out the day, we delay it, so that it should not seem a burden to us.',
           'שאני לן', 'כטונא'),
    ('taz681', {'n': 'ט״ז, אורח חיים תרפ״א:א׳', 'u': SF + 'Turei_Zahav_on_Shulchan_Arukh,_Orach_Chayim.681.1',
                'he': ' … '.join([cut(clean(load('taz.json')[680][0]), 'ואני שמעתי', 'להבדיל קודם'),
                                  cut(clean(load('taz.json')[680][0]), 'דשפיר יש למיעבד כן', 'קודם לאינו תדיר'),
                                  cut(clean(load('taz.json')[680][0]), 'הגם כי כבר נהגו', 'והדר להדליק נ"ח')]),
                'en': 'I have heard that the מהר״ל of Prague ruled in practice like the second view, to make הבדלה first. … It is right to do so and put הבדלה before the נר חנוכה, for the משנה (זבחים, כל התדיר) teaches that the more frequent comes before the less frequent. … Although the custom in בתי כנסת is already to light the חנוכה lights first, whoever grasps the matter properly should, at home, make הבדלה first and then light the נר חנוכה.'}),
    tur('tur681', 681, 'The ירושלמי: on מוצאי שבת we do not make הבדלה over the חנוכה lamp, since one may not benefit from its light, and one does not say the ברכה over a flame until one benefits from its light.'),
]))

S.update(dict([
    talmud('yoma81b2', 'Yoma', '81b', [2],
           'This teaches only its beginning; how do we know its end? The verse says “from evening to evening”. This teaches only יום כיפור; how do we know ימים טובים? The verse says “you shall rest”. How do we know שבתות? The verse says “your rest”. How so? Wherever rest is commanded, we add from the weekday onto the holy day.'),
    sa('sa293_1', 293, 1, 'ערבית [on מוצאי שבת] is said late, so as to add from the weekday onto the holy day.'),
    # ---- for "What you can do from this time" on the זמן pages ----
    sa('sa1_3', 1, 3, 'Every God-fearing person should feel pain and grief over the destruction of the בית המקדש.'),
    mb('mb1_9', 1, 9, 'The time of חצות is always the very middle of the night, in every place, even when the nights are long or short: twelve hours after midday. The time to mourn the destruction is better a little before חצות, and from חצות on one should learn Torah.',
       'וזמן חצות הוא תמיד', 'ומחצות ואילך יעסוק בתורה'),
    sa('sa47_13', 47, 13, 'One who gets up before daylight to learn says ברכות התורה, and need not say them again when he goes to the synagogue. One who gets up before daylight says the whole order of the morning ברכות, except הנותן לשכוי בינה and the passage of the תמיד (see above, 1:6), which he waits to say until it is light.',
       'המשכים קדם אור היום ללמד', 'עד שיאור היום'),
    mb('mb47_30', 47, 30, 'Even one who gets up after חצות הלילה for some purpose, and means to go back to sleep properly afterwards, may say all these ברכות, and need not say them again when he gets up in the morning — except that he says אלקי נשמה without its closing ברכה, and המעביר שינה without the Name; then, when he gets up in the morning, he says them properly, with the Name and kingship.',
       'ואפילו במשכים אחר חצות לילה', 'בהזכרת שם ומלכות כראוי'),
    mb('mb47_31', 47, 31, 'The later authorities agreed that this ברכה too may be said before daylight. Some say that לכתחילה one should take care not to say it before it is light unless he heard a rooster; בדיעבד he has fulfilled his obligation even if he did not hear one — but only if he said it from חצות הלילה on. Before חצות, even בדיעבד he says it again, even if he heard a rooster.',
       'והאחרונים הסכימו', 'ואפילו אם שמע קול תרנגול'),
    sa('sa89_3', 89, 3, 'He may not attend to his own affairs or set out on a journey until he has prayed the שמונה עשרה. Some are lenient once he has said some of the ברכות, before ברוך שאמר, but it is good to be strict about this. Nor may he eat or drink; but water may be drunk before praying, on weekdays, שבת and יום טוב alike, and food and drink taken as medicine are allowed.'),
    mb('mb89_8', 89, 8, '“The time of prayer” — that is, from עמוד השחר.', 'היינו מעמוד השחר', 'היינו מעמוד השחר'),
    sa('sa286_1', 286, 1, 'The time of מוסף is straight after שחרית, and it should not be put off beyond the end of seven hours. One who prays it after seven hours is called negligent; even so, he has fulfilled his obligation, since its time is the whole day.',
       'זמן תפלת מוסף', 'מפני שזמנה כל היום'),
    sa('sa232_2', 232, 2, 'One should not sit down for a haircut close to מנחה until he has prayed; nor go into the bathhouse or a tannery, nor sit in judgement, nor eat — even a small meal — close to מנחה גדולה. If he began any of these he need not stop, even though he began when it was forbidden — provided there is time left in the day to pray after he finishes his meal or work; but if there will not be time to pray afterwards, he must stop at once.',
       'לא ישב אדם להסתפר', 'צריך להפסיק מיד'),
    sa('sa31_1', 31, 1, 'On שבת and יום טוב one may not put on תפילין, because those days are themselves a sign; to put on another sign would belittle theirs.'),
    sa('sa31_2', 31, 2, 'On חול המועד too it is forbidden to put on תפילין, for this same reason: the days of חול המועד are also a sign. רמ״א: Some say one is obliged to wear תפילין on חול המועד, and the custom in all these lands is to put them on during the festival with a ברכה — but the ברכה is not said aloud in the synagogue, as it is on the rest of the year’s days.'),
    mb('mb233_14', 233, 14, 'Although the מחבר and the רמ״א imply that we, who pray ערבית after צאת הכוכבים, may pray מנחה even after sunset, until close to צאת הכוכבים, many authorities disagree and hold that מנחה is only before sunset. So לכתחילה everyone must take care to pray before sunset — to finish his prayer while the sun has not yet disappeared from view — and it is better to pray on time alone than afterwards with a congregation. בדיעבד one may rely on the lenient view and pray after sunset, until a quarter of an hour before צאת הכוכבים.',
       'ודע דאף שמהמחבר', 'עד רבע שעה קודם צה"כ'),
    sa('sa232_2r', 232, 2, 'רמ״א: … The custom is to be lenient in line with both views: a large meal close to מנחה גדולה, and a small meal close to מנחה קטנה. The reason may be that nowadays people are called to the synagogue, so there is no fear that one will neglect to pray. … Still, with a large meal one should be strict even close to מנחה גדולה; and even if he began earlier, when מנחה קטנה comes and the time is passing, he must get up and pray.',
       'ונהגו להקל כשתי הסברות', 'צריך לקום ולהתפלל'),
    sa('sa233_1r', 233, 1, 'The conclusion is that one who acts like either opinion has acted rightly — provided he always acts like one of them: if he follows the Sages and prays מנחה until night, he cannot then pray ערבית from פלג המנחה; if he follows ר׳ יהודה and prays ערבית from פלג המנחה, he must take care not to pray מנחה at that time. Now that the custom is to pray מנחה until night, ערבית should not be prayed before sunset; but if one prayed ערבית from פלג המנחה, he has בדיעבד fulfilled his obligation, and in time of need he may pray ערבית from פלג המנחה.',
       'ואסיקנא', 'יכול להתפלל תפלת ערבית מפלג המנחה ולמעלה'),
    sa('sa235_1r', 235, 1, 'If he read it earlier, he reads it again without its ברכות. If the congregation reads קריאת שמע while it is still day, he reads קריאת שמע and its ברכות with them and prays with them; and when its time comes, he reads קריאת שמע without its ברכות.',
       'ואם קראה קדם לכן', 'קורא קריאת שמע בלא ברכות'),
    mb('mb18_10', 18, 10, 'If time is pressing, one who is lenient and puts it on [with a ברכה] from עמוד השחר on is not rebuked. At any rate, לכתחילה it is certainly very proper to wait before saying the ברכה until one can tell תכלת from white. בדיעבד, even if he said the ברכה before עמוד השחר, he does not say it again.',
       'ובפמ"ג כתב', 'לא יחזור ויברך'),
    mb('mb232_7', 232, 7, '“Close to מנחה” means half an hour before it, which is the start of the seventh hour, from midday on. Whether the day is long or short, by this view “close to מנחה” always means after midday.',
       'היינו חצי שעה קודם', 'אחר חצי היום'),
]))
# ---- for "Which time for what" (times for particular purposes) ----
S.update(dict([
    sa('sa562_1', 562, 1, 'Any fast over which the sun has not set — that is, which was not kept until צאת הכוכבים, when three medium stars are seen, or the moon shines strongly and lights up the earth — is not a fast.',
       'כל תענית', 'אינו תענית'),
    mb('mb562_1', 562, 1, '“Any fast” — whether one of the four fasts or a private fast.', 'היינו בין הארבע צומות', 'איזה תענית יחיד'),
    mb('mb562_3', 562, 3, '“Medium” — large stars are not enough, since they can be seen even by day. In סימן רצ״ג, for מוצאי שבת, the שולחן ערוך rules that no מלאכה may be done until three small stars are seen close together; that is because of the strictness of שבת, and the same applies to the end of יום כיפור. But for our matter — a fast — medium stars are enough, even scattered.',
       'אבל גדולים לא מהני', 'ואפילו מפוזרים'),
    mb('mb489_14', 489, 14, '“The meticulous” — by the letter of the law one could be lenient and count once it is dark, even before צאת הכוכבים: בין השמשות is a doubt whether it is night, and a rabbinic doubt is treated leniently, and counting the עומר nowadays is rabbinic according to most authorities. Still, it is not right to put oneself into a doubt לכתחילה, so the meticulous wait until צאת הכוכבים, when it is certainly night.',
       'ר"ל דמן הדין', 'שהוא בודאי לילה'),
    mb('mb489_18', 489, 18, 'The later authorities wrote that once the stars are out, one may count even before praying ערבית — even on מוצאי שבת, since it is night for every purpose. One may even say קידוש or הבדלה before praying; only מלאכה is forbidden until one has made הבדלה.',
       'כתבו האחרונים', 'עד שיבדיל'),
    mb('mb443_3', 443, 3, '“Two hours before” — the reason is a cloudy day, when people may be mistaken by two hours, since the sun is not shining.',
       'הטעם משום יום המעונן', 'שאין שמש זורחת'),
    mb('mb443_8', 443, 8, '“Until a third of the day” — many later authorities count the day from עלות השחר to צאת הכוכבים. Some count it from sunrise to sunset, and until a third of that one may eat חמץ — a leniency here — and this is the view of the גר״א. לכתחילה it is good to be strict like the first view.',
       'וחושבין את היום', 'ולכתחלה טוב להחמיר'),
    mb('mb261_19', 261, 19, '“One must add” — both as it comes in and as it goes out, as in סימן רצ״ג. This time carries no prohibition or כרת, only a positive commandment of the תורה. The גמרא learns it from the verse on יום כיפור: “you shall afflict yourselves on the ninth of the month in the evening; from evening to evening you shall rest your rest.” One begins the fast while it is still day, to add from the weekday onto the holy day; and as it goes out one adds as well, since it says “from evening to evening.” And from “you shall rest your rest” we learn that wherever rest is commanded, as on שבת and יום טוב, one must also add and refrain from מלאכה.',
       'בין בכניסתו ובין ביציאתו', 'ולשבות ממלאכה'),
    mb('mb431_1', 431, 1, '“At the start of the night” — that is, right after the stars come out, while there is still a little daylight, one should begin searching, so as not to become lax or forget.',
       'תיכף אחר יציאת הכוכבים', 'או שלא ישכח'),
    mb('mb687_1', 687, 1, '“To read the מגילה at night” — from צאת הכוכבים.', 'משעת צאת הכוכבים', 'משעת צאת הכוכבים'),
]))
# the later part of a סעיף, cited next to its start: named so the two buttons differ
S['sa232_2r']['n'] = 'רמ״א, אורח חיים רל״ב:ב׳'
S['sa233_1r']['n'] = 'שולחן ערוך, אורח חיים רל״ג:א׳, סופו'
S['sa235_1r']['n'] = 'שולחן ערוך, אורח חיים רל״ה:א׳, סופו'


# ---- highlights and "what we learn" notes ----
sys.path.insert(0, str(Path(__file__).resolve().parent))
from source_notes import NOTES
ON, OFF = '\ue000', '\ue001'  # highlight markers, turned into <mark> by the page


def highlight(text, phrases, key, lang):
    spans = []
    for ph in phrases:
        i = text.find(ph)
        if i < 0:
            raise SystemExit(f'{key}: {lang} highlight not found: {ph!r}')
        spans.append((i, i + len(ph)))
    spans.sort()
    for (a, b), (c, d) in zip(spans, spans[1:]):
        if c < b:
            raise SystemExit(f'{key}: overlapping {lang} highlights')
    for a, b in reversed(spans):
        text = text[:a] + ON + text[a:b] + OFF + text[b:]
    return text


missing = [k for k in S if k not in NOTES]
if missing:
    raise SystemExit(f'no notes for: {missing}')
for k, (hl_he, hl_en, learn) in NOTES.items():
    S[k]['he'] = highlight(S[k]['he'], hl_he, k, 'Hebrew')
    S[k]['en'] = highlight(S[k]['en'], hl_en, k, 'English')
    S[k]['learn'] = learn

# ---- who's who, and the setting of each passage (tools/people.py) ----
from people import PEOPLE, AUTHOR, WHO, CTX
for k in list(WHO) + list(CTX):
    if k not in S:
        raise SystemExit(f'people.py: no source {k}')
for k, v in S.items():
    pre = max((p for p in AUTHOR if k.startswith(p)), key=len, default=None)
    who = [list(x) for x in WHO.get(k, [])]
    ids = [x[0] for x in who]
    if k.startswith('sa') and 'רמ״א' in v['en'] and 'rema' not in ids:
        who.append(['rema', ''])                       # a gloss of the רמ״א in it
    if pre and AUTHOR[pre] not in ids:
        who.insert(0, [AUTHOR[pre], ''])               # whose words these are
    for pid, _ in who:
        if pid not in PEOPLE:
            raise SystemExit(f'{k}: no one called {pid} in PEOPLE')
    v['who'] = who
    if k in CTX:
        v['ctx'] = CTX[k]

out = Path(__file__).resolve().parent.parent / 'src' / 'sources.js'
out.write_text('/* Generated by tools/make_sources.py. Hebrew: Sefaria export of public-domain editions (Torat Emet, Vilna, Wikisource). English: our own translation. */\nconst SOURCES = ' + json.dumps(S, ensure_ascii=False, indent=0) + ';\n'
               + '// who\'s who on the source sheets: id: [Hebrew name, who they are] (tools/people.py)\nconst PEOPLE = ' + json.dumps({k: list(v) for k, v in PEOPLE.items()}, ensure_ascii=False, indent=0) + ';\n')
print(f'wrote {len(S)} sources to {out}')
for k, v in S.items():
    print(k, '|', v['he'].count(ON), 'he /', v['en'].count(ON), 'en highlights')
