/* ---------- what you can do from each זמן ----------
   For each זמן: the mitzvot and prayers whose time starts or ends then, with an explanation and sources.
   k (kind): from = its time starts, best = its best time, need = allowed from now when needed,
             early = the earliest it counts, until = its last time, near = just before this time, avoid = not before praying.
   today: shown in the line under the זמן on the home page. day: only on the days it returns true.
   on: when it applies (shown on the זמן's page). learnOnly: only on the זמן's page (on the day it is shown as a tag). */
const CD_KINDS = { from: 'Starts', best: 'Best time', need: 'If needed', early: 'At the earliest', until: 'Last time', near: 'Just before', avoid: 'Avoid' };
const CD_DAY_MITZVOT = 'On ראש השנה, סוכות and פורים';
const CANDO = {
  chatzosL: [
    { k: 'from', he: 'ברכות השחר', today: 1, src: ['sa47_13', 'mb47_30', 'mb47_31'],
      en: 'Someone up after חצות הלילה may say the morning ברכות now, even if he will sleep again, and does not say them again in the morning. Until he gets up for the day, אלקי נשמה is said without its closing ברכה and המעביר שינה without the Name. הנותן לשכוי בינה is best left until it is light. Before חצות it is too early for these ברכות.' },
    { k: 'from', he: 'ברכות התורה', today: 1, src: ['sa47_13'],
      en: 'Someone who gets up before daylight to learn says ברכות התורה first, and does not say them again in the morning.' },
    { k: 'near', he: 'תיקון חצות', src: ['sa1_3', 'mb1_9'],
      en: 'A little before חצות is the time for [[tikkun-chatzot|תיקון חצות]]: mourning the destruction of the בית המקדש. From חצות on, the night is for learning Torah.' },
    { k: 'until', he: 'קריאת שמע של ערבית', today: 1, src: ['sa235_3'],
      en: 'The evening שמע should be said before חצות הלילה. If you missed it, you may still say it until עלות השחר.' }
  ],
  alos: [
    { k: 'early', he: 'שחרית', today: 1, src: ['sa89_1'],
      en: 'שחרית is best begun at sunrise, but [[bedieved|בדיעבד]] it counts from עלות השחר — for example when you must set out early.' },
    { k: 'early', he: 'קריאת שמע', today: 1, src: ['sa58_4'],
      en: 'The morning שמע said from עלות השחר counts [[bedieved|בדיעבד]], even if you were not pressed for time.' },
    { k: 'early', he: 'מצוות היום', learnOnly: 1, on: CD_DAY_MITZVOT, src: ['sa588_1', 'sa652_1', 'sa687_1'],
      en: 'The mitzvot of the day — [[shofar|שופר]], [[lulav|לולב]] and the day reading of the [[megillah|מגילה]] — are best done from sunrise; [[bedieved|בדיעבד]] they count from עלות השחר.' },
    { k: 'until', he: 'קריאת שמע של ערבית', src: ['sa235_3'],
      en: 'The very last time for the evening שמע of the night that is ending.' },
    { k: 'avoid', he: 'אכילה · מלאכה', src: ['sa89_3', 'mb89_8'],
      en: 'From עלות השחר, do not eat, start work or set out on a journey before praying שחרית. Water may be drunk, and medicine taken.' }
  ],
  misheyakir: [
    { k: 'from', he: 'ציצית', today: 1, day: D => !D.tb, on: 'Every day except תשעה באב, when the טלית is put on at מנחה', src: ['sa18_3', 'mb18_10'],
      en: 'The ברכה on the [[tallit|טלית]] and ציצית is said from משיכיר, when there is light enough to tell תכלת from white. When time is pressing, some allow it from עלות השחר.' },
    { k: 'from', he: 'תפילין', today: 1, day: D => !D.holy && !D.chol && !D.tb, on: 'On weekdays, not on שבת, יום טוב or חול המועד', src: ['sa30_1', 'sa31_1', 'sa31_2'],
      en: '[[tefillin|תפילין]] are put on from משיכיר, the same time as ציצית. They are not worn on שבת or יום טוב; on חול המועד customs differ.' },
    { k: 'from', he: 'קריאת שמע', today: 1, src: ['sa58_1'],
      en: 'The earliest time for the morning שמע. The [[vatikin|ותיקין]] timed it to finish just before sunrise, so that the עמידה begins as the sun rises.' }
  ],
  netz: [
    { k: 'best', he: 'שחרית', today: 1, src: ['sa89_1', 'ber9bv'],
      en: 'The best time to begin the [[amidah|עמידה]] of שחרית. The [[vatikin|ותיקין]] finished שמע and its ברכות just before sunrise and began the עמידה with it, joining גאולה to תפילה.' },
    { k: 'best', he: 'מצוות היום', learnOnly: 1, on: CD_DAY_MITZVOT, src: ['sa588_1', 'sa652_1', 'sa687_1'],
      en: '[[shofar|שופר]], [[lulav|לולב]] and the day reading of the [[megillah|מגילה]] are done from sunrise. On those days they appear as tags on this time.' }
  ],
  shema: [
    { k: 'until', he: 'קריאת שמע', today: 1, src: ['sa58_1', 'sa58_6'],
      en: 'The morning שמע should be said by now, the end of the third [[shaah-zmanit|שעה זמנית]]. If you missed it, say it with its ברכות until סוף זמן תפילה, and after that without them, all day.' }
  ],
  tefillah: [
    { k: 'until', he: 'שחרית', today: 1, src: ['sa89_1'],
      en: 'The עמידה of שחרית should be said by now, the end of the fourth [[shaah-zmanit|שעה זמנית]]. Said later, until חצות, it still earns the reward of prayer, though not of praying on time.' }
  ],
  chatzos: [
    { k: 'until', he: 'שחרית בדיעבד', today: 1, src: ['sa89_1'],
      en: 'After חצות it is too late for שחרית, even [[bedieved|בדיעבד]].' },
    { k: 'until', he: 'מוסף', day: D => D.musaf, on: 'On שבת, ראש חודש, יום טוב and חול המועד', src: ['sa286_1'],
      en: c => `מוסף should be said by the end of the seventh [[shaah-zmanit|שעה זמנית]], an hour after חצות. By the hours of the [[gra|גר״א]] that is ${fmtT(c.Z('GRA', 7), 'f')} today. Said later it still counts.` },
    { k: 'avoid', he: 'סעודה גדולה', src: ['sa232_2', 'mb232_7', 'sa232_2r'],
      en: 'From חצות, half an hour before מנחה גדולה, do not begin a large meal, a haircut or a bath until you have prayed [[mincha|מנחה]], in case it is forgotten. A small meal is allowed, as the רמ״א records is the custom.' }
  ],
  minchaG: [
    { k: 'from', he: 'מנחה', today: 1, src: ['sa233_1', 'mb233_1'],
      en: '[[mincha|מנחה]] may be prayed from now, half an hour after חצות. Its main time begins at מנחה קטנה.' }
  ],
  minchaK: [
    { k: 'best', he: 'מנחה', today: 1, src: ['sa233_1'],
      en: 'The main time for [[mincha|מנחה]] begins now and lasts until sunset.' }
  ],
  plag: [
    { k: 'from', he: 'קבלת שבת', today: 1, day: D => D.fri, on: 'On Friday', src: ['sa267_2', 'sa263_4'],
      en: 'On Friday you may accept שבת from פלג המנחה, light candles and pray ערבית, and then eat the meal.' },
    { k: 'from', he: 'הדלקת נרות', today: 1, day: D => D.fri, on: 'On Friday', src: ['sa263_4'],
      en: 'Candles may be lit from פלג המנחה, as long as you accept שבת with them.' },
    { k: 'need', he: 'ערבית', today: 1, day: D => !D.fri && !D.holy, on: 'In time of need, on a weekday', src: ['sa233_1r', 'sa235_1r'],
      en: 'By ר׳ יהודה the day ends at [[plag|פלג המנחה]], so in time of need ערבית may be prayed from now. Then מנחה must be said before פלג that day, and שמע is said again after צאת הכוכבים.' }
  ],
  shkiah: [
    { k: 'until', he: 'מנחה', today: 1, src: ['mb233_14'],
      en: '[[mincha|מנחה]] should be finished before sunset. In real need some allow it until a quarter of an hour before צאת הכוכבים.' }
  ],
  tzeis: [
    { k: 'from', he: 'קריאת שמע', today: 1, src: ['sa235_1', 'sa235_3', 'sa235_1r'],
      en: 'Night has begun: the time for the evening שמע. Say it as soon as you can, and before חצות הלילה. If you prayed ערבית earlier, say שמע again now.' },
    { k: 'from', he: 'ערבית', today: 1, day: D => !D.motz, on: 'Except at the end of שבת or יום טוב, when it waits for your מוצאי שבת time', src: ['sa235_1'],
      en: 'ערבית is said from now, with שמע and its ברכות.' }
  ],
  motzash: [
    { k: 'from', he: 'ערבית · הבדלה · מלאכה', today: 1, src: ['sa293_2', 'sa293_1'],
      en: 'שבת or יום טוב has ended by the time you chose. ערבית is said, then [[havdalah|הבדלה]]. [[melachah|מלאכה]] is allowed once the end of שבת has been marked, in ערבית or by saying ברוך המבדיל בין קודש לחול.' }
  ]
};
// What applies on a day
function cdDay(rd, c) {
  const il = P.israel, ev = eventsFor(rd, il), d = dow(rd), has = f => ev.some(f), holy = isHoly(rd, il);
  return { c, d, holy, fri: d === 5, chol: has(e => e.type === 'chol'), tb: has(e => e.type === 'major'),
    musaf: d === 6 || has(e => ['yt', 'chol', 'rc'].includes(e.type)), motz: holy && !isHoly(rd + 1, il) };
}
const cdItems = (cat, D) => (CANDO[cat] || []).filter(i => !i.learnOnly && (!i.day || i.day(D)));
const cdEn = (i, c) => typeof i.en === 'function' ? i.en(c) : i.en;
const cdLab = i => CD_KINDS[i.k] + ':';
// The line under a זמן on the home page: one line for each kind, e.g. "Starts: ציצית · תפילין · קריאת שמע"
function cdLine(r) {
  if (!r.cdShow || P.cando === false) return '';
  const by = new Map();
  for (const i of r.cd) if (i.today) { if (!by.has(i.k)) by.set(i.k, []); by.get(i.k).push(i.he); }
  if (!by.size) return '';
  return `<span class="cdl">${[...by].map(([k, hs]) => `<span class="cdg"><span class="cdk">${CD_KINDS[k]}:</span> ${txt(hs.join(' · '))}</span>`).join('')}</span>`;
}
// In the pop-up for a זמן
function cdSheetHtml(r) {
  if (!r.cd || !r.cd.length) return '';
  return `<div class="cds"><h3 class="sub">What you can do</h3>${r.cd.map(i => `<p><span class="cdk">${cdLab(i)}</span> <b>${txt(i.he)}</b><br>${rich(cdEn(i, r.cdD.c))}</p>`).join('')}</div>`;
}
// On the זמן's own page, with sources
function cdLearnHtml(id, c) {
  const items = CANDO[id]; if (!items) return '';
  return `<h2 style="margin-top:30px">What you can do at this time</h2>
    <p class="small mute">${txt('Shown in brief under this זמן on your home page, on the days it applies. Tap a source to read it.')}</p>
    <div class="cdlist">${items.map(i => `<div class="cdi"><div class="cdh"><span class="cdk">${cdLab(i)}</span> <b>${txt(i.he)}</b>${i.on ? `<span class="small mute"> · ${txt(i.on)}</span>` : ''}</div>
      <p>${rich(cdEn(i, c))}</p>${srcChips(i.src)}</div>`).join('')}</div>`;
}
