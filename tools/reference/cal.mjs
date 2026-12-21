// Our holidays, fasts, ראש חודש and the עומר next to Hebcal's, for 40 years, in Israel and abroad
import { createRequire } from 'module'; import * as H from '@hebcal/core';
const E = createRequire(import.meta.url)('./engine.cjs')   // (a copy of src/engine.js: cp ../../src/engine.js engine.cjs);
const PAIRS = [ // [Hebcal description, our English name, days to add to Hebcal's date]
  [/^Erev Rosh Hashana$/, /^Erev Rosh Hashanah$/], [/^Rosh Hashana \d+$/, /^Rosh Hashanah I$/], [/^Rosh Hashana II$/, /^Rosh Hashanah II$/],
  [/^Tzom Gedaliah$/, /^Tzom Gedaliah$/], [/^Erev Yom Kippur$/, /^Erev Yom Kippur$/], [/^Yom Kippur$/, /^Yom Kippur$/],
  [/^Erev Sukkot$/, /^Erev Sukkot$/], [/^Sukkot I$/, /^Sukkot I$/], [/^Sukkot II$/, /^Sukkot II$/], [/^Sukkot (II|III|IV|V|VI) \(CH''M\)$/, /^Chol HaMoed Sukkot$/],
  [/^Sukkot VII \(Hoshana Raba\)$/, /^Hoshana Rabbah$/], [/^Shmini Atzeret$/, /^Shemini Atzeret( \/ Simchat Torah)?$/], [/^Simchat Torah$/, /^(Simchat Torah|Shemini Atzeret \/ Simchat Torah)$/],
  [/^Chanukah: 1 Candle$/, /^Erev Chanukah$/], [/^Chanukah: (\d) Candles$/, /^Chanukah \d$/, 0, m => +m[1] - 1], [/^Chanukah: 8th Day$/, /^Chanukah 8$/],
  [/^Asara B'Tevet$/, /^Asara B’Tevet$/], [/^Tu BiShvat$/, /^Tu BiShvat$/], [/^Purim Katan$/, /^Purim Katan$/], [/^Shushan Purim Katan$/, /^Shushan Purim Katan$/],
  [/^Ta'anit Esther$/, /^Ta’anit Esther$/], [/^Purim$/, /^Purim$/], [/^Shushan Purim$/, /^Shushan Purim/],
  [/^Ta'anit Bechorot$/, /^Ta’anit Bechorot/], [/^Erev Pesach$/, /^Erev Pesach$/], [/^Pesach I$/, /^Pesach I$/], [/^Pesach II$/, /^Pesach II$/],
  [/^Pesach (II|III|IV|V|VI) \(CH''M\)$/, /^Chol HaMoed Pesach$/], [/^Pesach VII$/, /^Pesach VII$/], [/^Pesach VIII$/, /^Pesach VIII$/],
  [/^Yom HaShoah$/, /^Yom HaShoah$/], [/^Yom HaZikaron$/, /^Yom HaZikaron$/], [/^Yom HaAtzma'ut$/, /^Yom HaAtzmaut$/], [/^Pesach Sheni$/, /^Pesach Sheni$/],
  [/^Lag BaOmer$/, /^Lag BaOmer$/], [/^Yom Yerushalayim$/, /^Yom Yerushalayim$/], [/^Erev Shavuot$/, /^Erev Shavuot$/], [/^Shavuot( I)?$/, /^Shavuot( I)?$/], [/^Shavuot II$/, /^Shavuot II$/],
  [/^Tzom Tammuz$/, /^Shiva Asar B’Tammuz$/], [/^Erev Tish'a B'Av$/, /^(Erev Tisha B’Av|Shabbat — Tisha B’Av postponed)$/], [/^Tish'a B'Av( \(observed\))?$/, /^Tisha B’Av/], [/^Tu B'Av$/, /^Tu B’Av$/],
  [/^Rosh Chodesh (.+)$/, /^Rosh Chodesh /], [/^Purim Meshulash$/, /^Purim Meshulash/]];
const norm = s => s.replace(/Adar I$/, 'Adar I').replace(/[’']/g, '').replace(/Sh'vat|Shvat/, 'Shvat');
let bad = 0, checked = 0;
for (const il of [true, false]) for (let hy = 5770; hy <= 5810; hy++) {
  const ev = H.HebrewCalendar.calendar({ year: hy, isHebrewYear: true, il, omer: true, sedrot: false, noModern: false, noMinorFast: false, noSpecialShabbat: true, noRoshChodesh: false, shabbatMevarchim: false, yomKippurKatan: false, molad: false });
  const seen = new Set();
  for (const e of ev) {
    const d = e.getDesc(), rd = e.getDate().abs();
    if (/^Omer/.test(d) || e.getFlags() & H.flags.OMER_COUNT) { const n = e.omer; const ours = E.eventsFor(rd - 1, il).omer; checked++; if (ours !== n) { bad++; console.log(il ? 'IL' : 'abroad', hy, 'omer', n, 'on', e.getDate().greg().toISOString().slice(0, 10), 'ours tonight:', ours); } continue; }
    const p = PAIRS.find(([re]) => re.test(d)); if (!p) continue;
    const [re, our, off = 0, f] = p, m = d.match(re), at = rd + off - (f ? 0 : 0);
    const ours = E.eventsFor(at, il).map(x => x.name);
    checked++; seen.add(at + '|' + our);
    if (!ours.some(n => our.test(n))) { bad++; console.log(il ? 'IL' : 'abroad', hy, `Hebcal "${d}" on ${e.getDate().greg().toISOString().slice(0, 10)}; ours that day: [${ours.join(', ')}]`); }
  }
  // the other way: each of our named days (except types Hebcal leaves out) on a day Hebcal has it
  const first = E.rdFromHeb(hy, 7, 1) - 1, last = E.rdFromHeb(hy + 1, 7, 1) - 2;
  for (let rd = first; rd <= last; rd++) for (const x of E.eventsFor(rd, il)) {
    if (!PAIRS.some(([, our]) => our.test(x.name))) { if (!/Bedikat/.test(x.name)) console.log('  (not compared)', x.name); continue; }
    const hits = PAIRS.filter(([, our]) => our.test(x.name));
    const hd = new H.HDate(rd), descs = H.HebrewCalendar.getHolidaysOnDate(hd, il) || [];
    const ok = descs.some(e => hits.some(([re]) => re.test(e.getDesc())));
    checked++; if (!ok) { bad++; console.log(il ? 'IL' : 'abroad', hy, `ours "${x.name}" on ${new Date((rd - 719163) * 864e5).toISOString().slice(0, 10)}; Hebcal that day: [${descs.map(e => e.getDesc()).join(', ')}]`); }
  }
}
console.log('checked', checked, 'differences', bad);
