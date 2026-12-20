/* ---------- which time for what ----------
   Times of the year that use a זמן for a particular purpose — the end of a fast, ספירת העומר, the last time to eat
   חמץ — each with its own choice and the reasons it may differ, on the page #times-for. By default each follows your
   main choice (or another purpose's: the end of תשעה באב follows the end of minor fasts). Kept in P.use[key]: an
   option's id, or for the hours of ערב פסח a list of day systems; three older choices keep their own places in P
   (USE_STORE). specialEvents() (app.js) asks useId() / useSys() and marks each tag or row with its purpose (use), so its
   pop-up links back here. */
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
    sub: 'The minor fasts: צום גדליה · עשרה בטבת · תענית אסתר · י״ז בתמוז. Also תענית בכורות.',
    why: 'A minor [[taanit|תענית]] begins at [[alot-hashachar|עלות השחר]]. Until then you may eat, if you have not gone to sleep for the night or stipulated before sleeping that you would. You may want a different עלות השחר here from the one you keep for the morning: an earlier one to be safe, or a later one, as these fasts are rabbinic.',
    src: ['sa564_1'] },
  fastEnd: { he: 'סוף הצום', cat: 'tzeis', def: firstTzeis, defL: 'your first צאת הכוכבים',
    sub: 'The same minor fasts',
    why: 'A fast ends at [[tzeit|צאת הכוכבים]], when three medium stars are out. The stricter measure — three small stars close together — applies only to the end of שבת and יום כיפור, because of their strictness. So many end a minor fast at an earlier צאת הכוכבים than the one they keep for the end of שבת.',
    src: ['sa562_1', 'mb562_3'] },
  tbEnd: { he: 'סוף תשעה באב', cat: 'tzeis', def: () => useId('fastEnd'), defL: 'the end of minor fasts',
    sub: 'The end of the fast of תשעה באב',
    why: 'תשעה באב is one of the four fasts, and the same rule applies to it: it ends at צאת הכוכבים, with three medium stars. So most end it at the same time as the other fasts. Choose a later time here if your custom is to wait longer on תשעה באב.',
    src: ['mb562_1', 'mb562_3'] },
  eveEnd: { he: 'תחילת תשעה באב ויום כיפור', cat: 'shkiah', def: () => 'k_sea', defL: 'sea-level sunset',
    sub: 'The last time to eat on the eve of these fasts',
    why: 'These fasts begin at sunset the evening before: [[bein-hashmashot|בין השמשות]] is already part of the fast. On ערב יום כיפור one also adds a little time before it ([[tosefet-shabbat|תוספת]]), so stop eating a few minutes earlier still. Sea-level sunset is earlier than the sunset seen from a height, so it is the safer choice in high places.',
    src: ['sa553_2', 'sa608_1'] },
  ykEnd: { he: 'מוצאי יום כיפור', cat: 'motzash', def: () => useId('motz'), defL: 'the end of שבת',
    sub: 'The end of יום כיפור',
    why: 'יום כיפור is a fast from the תורה, and like שבת it ends only when three small stars are seen close together; time is also added to it as it ends ([[tosefet-shabbat|תוספת]]). So most use their time for the end of שבת.',
    src: ['mb562_3', 'mb261_19'] },
  // ----- שבת and יום טוב
  motz: { he: 'מוצאי שבת', cat: 'motzash', def: () => P.sel.motzash[0] || 'ms8_5', defL: 'your first מוצאי שבת',
    sub: 'The time used for whatever waits for the end of שבת',
    why: '[[melachah|מלאכה]] waits until three small stars are seen close together, and time is added to שבת as it ends. This time is used for [[havdalah|הבדלה]], for candles when יום טוב begins on Saturday night, for נר חנוכה on מוצאי שבת and for night mitzvot on Saturday night. Every opinion you tick on the מוצאי שבת page is also shown on Saturday night.',
    src: ['sa293_2', 'mb261_19'] },
  ytEnd: { he: 'מוצאי יום טוב', cat: 'motzash', def: () => useId('motz'), defL: 'the end of שבת',
    sub: 'The end of יום טוב on a weekday night',
    why: 'Time is added to [[yom-tov|יום טוב]] as it ends, as on שבת, so most end both at the same time. Choose another time here if your calendar gives a different one for the end of יום טוב. It is also used for candles on the second night of יום טוב.',
    src: ['mb261_19'] },
  // ----- night mitzvot
  omer: { he: 'ספירת העומר', cat: 'tzeis', def: firstTzeis, defL: 'your first צאת הכוכבים', anyNight: true,
    sub: 'Each night from the second night of פסח until שבועות',
    why: 'By the letter of the law the [[omer|עומר]] could be counted from [[bein-hashmashot|בין השמשות]], since counting it today is rabbinic according to most authorities. But the meticulous wait for צאת הכוכבים, when it is surely night — so some choose a later צאת הכוכבים here. On מוצאי שבת you may count from this time, even before הבדלה.',
    src: ['sa489_2', 'mb489_14', 'mb489_18'] },
  megillahNight: { he: 'מגילה בלילה', cat: 'tzeis', def: () => useId('fastEnd'), defL: 'the end of minor fasts',
    sub: 'The night reading on פורים',
    why: 'The night reading of the [[megillah|מגילה]] begins at צאת הכוכבים. It usually follows תענית אסתר, and one may not eat before hearing it, so most read it at the time the fast ends.',
    src: ['sa687_1', 'mb687_1', 'sa692_4'] },
  bedika: { he: 'בדיקת חמץ', cat: 'tzeis', def: firstTzeis, defL: 'your first צאת הכוכבים',
    sub: 'The night of י״ד ניסן',
    why: '[[bedikat-chametz|בדיקת חמץ]] is done at the start of the night of the fourteenth — straight after צאת הכוכבים, while a little daylight is left, so that it is not put off or forgotten. So most use an early צאת הכוכבים here.',
    src: ['sa431_1', 'mb431_1'] },
  seder: { he: 'קידוש וסדר', cat: 'tzeis', def: firstTzeis, defL: 'your first צאת הכוכבים',
    sub: 'The first night of פסח, and the second outside Israel',
    why: 'קידוש at the סדר is said only once it is dark, as the מצה and the four cups belong to the night. Some choose a later צאת הכוכבים here, to be sure it is night.',
    src: ['sa472_1'] },
  sukkah: { he: 'סעודה בסוכה', cat: 'tzeis', def: firstTzeis, defL: 'your first צאת הכוכבים',
    sub: 'The first night of סוכות, and the second outside Israel',
    why: 'On the first night one eats in the [[sukkah|סוכה]] only once it is definitely night, and before [[chatzot|חצות]]. So some choose a later צאת הכוכבים here.',
    src: ['sa639_3'] },
  shavuot: { he: 'ערבית וקידוש בשבועות', cat: 'tzeis', def: firstTzeis, defL: 'your first צאת הכוכבים',
    sub: 'The first night of שבועות',
    why: 'ערבית and קידוש wait until צאת הכוכבים, so that the 49 days of the עומר are complete ([[temimot|תמימות]]). Some wait for a later צאת הכוכבים to be sure.',
    src: ['mb494_1'] },
  // ----- ערב פסח: hours counted by the day systems you choose (each one ticked is shown)
  chametzEat: { he: 'סוף זמן אכילת חמץ', sys: 4, def: () => ['M72', 'GRA'],
    sub: 'ערב פסח: the end of the fourth שעה זמנית',
    why: '[[chametz|חמץ]] may be eaten until the end of the fourth [[shaah-zmanit|שעה זמנית]]. The Sages forbade it two hours before the תורה does, in case people are mistaken about the time on a cloudy day. Many authorities count the hours by the day from עלות השחר to צאת הכוכבים, as the [[magen-avraham|מגן אברהם]] does; the [[gra|גר״א]] by the day from sunrise to sunset, which gives a later time. The משנה ברורה advises keeping the earlier time לכתחילה.',
    src: ['sa443_1', 'mb443_3', 'mb443_8'] },
  chametzBurn: { he: 'סוף זמן ביעור חמץ', sys: 5, def: () => ['M72', 'GRA'],
    sub: 'ערב פסח: the end of the fifth שעה זמנית',
    why: 'By the end of the fifth hour, [[chametz|חמץ]] must be burned, sold or given away ([[biur-chametz|ביעור חמץ]]); from the sixth hour it is forbidden even to benefit from. The hours are counted by the same two kinds of day.',
    src: ['sa443_1', 'mb443_8'] },
  breadEnd: { he: 'סוף זמן אכילת פת', sys: 9, def: () => ['GRA'],
    sub: 'ערב פסח: from the start of the tenth שעה זמנית',
    why: 'From the start of the tenth hour no bread or full meal is eaten, so that the מצה at the סדר is eaten with appetite. A little fruit or vegetables is allowed. When ערב פסח is on שבת this is not shown.',
    src: ['sa471_1'] }
};
const USE_GROUPS = [
  { he: 'צומות', items: ['fastStart', 'fastEnd', 'tbEnd', 'eveEnd', 'ykEnd'] },
  { he: 'שבת ויום טוב', items: ['motz', 'ytEnd'],
    links: [['hadlakat-nerot', 'הדלקת נרות', 'Minutes before sunset, chosen on its own page']] },
  { he: 'מצוות הלילה', note: 'On a night after שבת or יום טוב, these also wait for it to end (at your time for its end, if that is later) — except ספירת העומר, which may be counted once the stars are out.',
    items: ['omer', 'megillahNight', 'bedika', 'seder', 'sukkah', 'shavuot'] },
  { he: 'ערב פסח', note: 'Tick one or more ways of counting the day: each one ticked is shown on your home page on ערב פסח.', items: ['chametzEat', 'chametzBurn', 'breadEnd'] },
  { he: 'חנוכה', note: 'נר חנוכה is chosen on its own pages, one for each kind of night.',
    links: [['ner-chanukah', 'נר חנוכה', 'On weekday nights'], ['ner-chanukah-erev-shabbat', 'נר חנוכה בערב שבת', 'On Friday'], ['ner-chanukah-motzaei-shabbat', 'נר חנוכה במוצאי שבת', 'On Saturday night']] }
];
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
  const map = {}, need = new Set(Object.keys(USES)), t0 = todayRd();
  for (let rd = t0; rd < t0 + 400 && need.size; rd++) {
    const ev = eventsFor(rd, P.israel);
    if (!ev.length && !ev.omer && dow(rd) !== 6 && !eventsFor(rd + 1, P.israel).length) continue;   // (nothing on an ordinary weekday)
    const sp = specialEvents(rd, dayCtx(rd));
    for (const k of [...need]) {
      const hits = sp.filter(e => e.use === k && (e.kind !== 'end' || e.main));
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
function useCard(k, c, hl) {
  const u = USES[k];
  return `<div class="usec${k === hl ? ' hit' : ''}" id="use-${k}"><h3>${txt(u.he)}</h3><p class="small mute">${rich(u.sub)}</p>
    ${useControl(k, c)}${useNextHtml(k)}<p>${rich(u.why)}</p>${srcChips(u.src)}</div>`;
}
function renderUses(hl) {
  const c = dayCtx(todayRd());
  $('#v-learn').innerHTML = `<div class="zpage"><a class="back" href="#learn">← All ${txt('זמנים')}</a>
    <div class="zh"><h1>Which time for what</h1></div>
    <p class="lead">${rich('Some times of the year use a [[zman|זמן]] for a particular purpose: the end of a fast, ספירת העומר, the last time to eat חמץ. Each can have its own time here, with the reasons it may differ. Unless you choose otherwise, each follows your main choice on that זמן’s page. Times shown are for ' + P.loc.name + '.')}</p>
    <nav class="mnav" aria-label="Kinds of time">${USE_GROUPS.map((g, i) => `<a href="#times-for-g${i}">${txt(g.he)}</a>`).join('')}</nav>
    ${USE_GROUPS.map((g, i) => `<section class="art useg" id="use-g${i}"><h2>${txt(g.he)}</h2>${g.note ? `<p class="small mute">${rich(g.note)}</p>` : ''}
      ${(g.items || []).map(k => useCard(k, c, hl)).join('')}
      ${g.links ? `<div class="zgrid">${g.links.map(([s, he, sub]) => `<a class="zc" href="#learn-${s}"><span class="zn">${txt(he)}</span><span class="zs">${txt(sub)} →</span></a>`).join('')}</div>` : ''}</section>`).join('')}</div>`;
}
// On a זמן's page: the purposes that use one of its options
function usesPanel(catId, c) {
  const ks = Object.keys(USES).filter(k => USES[k].cat === catId);
  const sys = catId === 'tefillah' || catId === 'shema';
  if (!ks.length && !sys) return '';
  return `<div class="panel motz"><h3 style="margin:0 0 4px">${txt('Times for particular purposes')}</h3>
    ${ks.map(k => `${useControl(k, c)}<p class="small mute" style="margin:4px 0 0">${rich(USES[k].sub)} · <a href="#times-for-${k}">Why it may differ →</a></p>`).join('')}
    ${sys ? `<p class="small mute">${rich('The hours of ערב פסח — the last time to eat חמץ and to burn it — have their own choice of how the day is counted.')} <a href="#times-for-chametzEat">Choose →</a></p>` : ''}
    <p class="small" style="margin-top:10px"><a href="#times-for">All the times for particular purposes →</a></p></div>`;
}
// The purposes a fast or festival uses (on the צומות וחגים page)
const MOED_USES = { taanit: ['fastStart', 'fastEnd'], 'tisha-bav': ['eveEnd', 'tbEnd'], 'yom-kippur': ['eveEnd', 'ykEnd'], sukkot: ['sukkah'],
  pesach: ['bedika', 'chametzEat', 'chametzBurn', 'breadEnd', 'seder'], omer: ['omer'], shavuot: ['shavuot'], purim: ['megillahNight'], 'yom-tov': ['ytEnd'] };
// (a Hebrew list, so it reads right to left: the links in one right-to-left run)
const moedUsesHtml = slug => MOED_USES[slug] ? `<p class="small useln">Choose the time used for: <span dir="rtl">${MOED_USES[slug].map(k => `<a href="#times-for-${k}"><bdi>${esc(USES[k].he)}</bdi></a>`).join(' · ')}</span></p>` : '';
