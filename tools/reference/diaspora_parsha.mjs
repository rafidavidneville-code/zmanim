// The weeks when the parsha outside Israel differs from Israel's, for DIASPORA_PARSHA in src/shabbatcities.js:
// (cd tools/reference && npm i && node diaspora_parsha.mjs)
import { HebrewCalendar } from '@hebcal/core';
import fs from 'fs';
const s = fs.readFileSync(new URL('../../src/learn_data.js', import.meta.url), 'utf8');
const D = JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1));
const week = il => { const m = {}; for (const e of HebrewCalendar.calendar({ start: new Date(D.shabbat[0][0]), end: new Date(D.shabbat.at(-1)[0]), sedrot: true, il, noHolidays: true })) {
  if (e.getDesc().startsWith('Parashat')) { const g = e.getDate().greg(); const iso = [g.getFullYear(), String(g.getMonth() + 1).padStart(2, '0'), String(g.getDate()).padStart(2, '0')].join('-'); m[iso] = e.render('he-x-NoNikud').replace(/[\u0591-\u05bd\u05bf-\u05c7]/g, '').replace(/^פרשת /, ''); } } return m; };
const I = week(true), A = week(false), out = {};
for (const k of new Set([...Object.keys(I), ...Object.keys(A)])) if (I[k] !== A[k]) out[k] = A[k] || '';
console.log(JSON.stringify(Object.fromEntries(Object.entries(out).sort())));
