# Zmanim & Luach

A single-page website for halachic times (zmanim) and a Jewish calendar alongside the secular calendar.

- **Today**: your chosen zmanim for your location, in time order. Zmanim that fall at the same minute share one box. On the right days it adds candle lighting, the end of Shabbat and Yom Tov, fast start and end, ner Chanukah (weekday nights, Erev Shabbat and Motzaei Shabbat each have their own page and choices), bedikat and biur chametz, the seder and afikoman, the Omer count, shofar, lulav, sukkah, megillah and Tisha B'Av chatzot. Tap any zman for a short explanation and a link to its page.
- **Calendar**: secular month grid with Hebrew dates, chagim, Shabbatot, fasts, Rosh Chodesh and Omer; tap any day for its zmanim.
- **Learn**: the settings hub (location, saved places, current location, Israel/Diaspora, 12/24-hour, presets) and a card for each zman. Each zman has its own page (`#learn-<name>`): a full explanation, what is commonly followed and why, each opinion with who holds it, where you choose your opinions, and a **source sheet** — the sources in order, from the משנה and גמרא through the ראשונים to the שולחן ערוך and later authorities, each introduced by the question the previous source raised, the Hebrew, our translation (key phrases highlighted) and what we learn from it. A switch shows both languages, Hebrew only or English only.
- **צומות וחגים** (`#moadim`, `#moed-<name>`): what times matter on each fast and festival and why, each with its own source sheet. Fast start and end use the opinions chosen on the alot and tzeit pages; the end of Shabbat, Yom Tov and Yom Kippur uses the Motzaei Shabbat page (`#learn-motzaei-shabbat`), which has its own opinions, separate from tzeit hakochavim.
- **Dictionary**: the Hebrew and Aramaic terms used on the site. Terms in the text link to their entries (`#dict-<term>`).

- **Sun chart**: a 24-hour chart of the sun's height above or below the horizon, with your zmanim marked on it. Drag or hover across it (or use the arrow keys, and Page Up/Page Down to jump between zmanim) to see the time, the sun's angle, the sha'ah zmanit and the next zman.
- **Appearance**: five colour schemes (Techelet, Jerusalem stone, Kinneret, Dusk, Black & white), each with light and dark versions, plus Automatic/Light/Dark.

Settings are saved in the browser.

## Add to Home Screen
`manifest.json` and the files in `icons/` let the site be installed as an app. Open the hosted site (for example on GitHub Pages) in Safari and choose Share → Add to Home Screen, or use Install app in Chrome. The PNG icons are rendered from `icons/icon.svg` (`icon-maskable.svg` keeps the artwork in Android's safe zone). The manifest's shortcuts (long-press the app's icon) open לימוד יומי, the Calendar and the Shabbat sheet; on Android a shortcut can be dragged onto the home screen as an icon of its own. It also asks for links into the app (`/zmanim/…`) to open in the installed app (`launch_handler`, `handle_links`), and lets a browser tab find out that the app is installed (`related_applications`), so the checklist can point there.

## Running it
Open `index.html` in a browser. No build step or server is needed.

Checks (Playwright with Chrome): `python3 tools/check_times.py` compares every opinion it can, to the second, with Hebcal's published times for Jerusalem (sea level and 786 m), London, New York, Los Angeles and Melbourne in summer and winter (`tools/hebcal_reference.json`; all agree within a few seconds); `python3 tools/check_sources.py` checks every source sheet (highlights, notes, a lead-in for each source, every source used) and Hebrew word order; `python3 tools/check_hebrew_order.py` checks Hebrew word order across the pages. To host it, enable GitHub Pages on this repository (Settings → Pages → deploy from the `main` branch, root folder).

## Location

With “Use my current location” on, the site takes one precise reading: it watches the device’s GPS for up to 12 seconds and keeps the most accurate fix, stopping as soon as it is within 15 m or stops improving. It shows how accurate the fix is (for example “±8 m”) and names the spot by neighbourhood and town, in Hebrew in Israel:

1. **OpenStreetMap** (Nominatim reverse geocoding), wherever the page may contact other sites, for example on GitHub Pages.
2. **Built-in lists** (`places-il.json`, `places-world.json`), wherever outside requests are blocked, for example inside the Claude app. In Israel and Judea and Samaria the town comes from municipal boundaries and the neighbourhood from Who’s On First, which knows a few hundred neighbourhoods (most in Jerusalem, Tel Aviv and Haifa). Elsewhere names come from GeoNames, including neighbourhoods of the main communities (Borough Park, Stamford Hill and so on). Rebuild them with `tools/make_places.py`.
3. **Your own name for a spot**, which always wins within 200 m.

Elevation, used by the elevation-adjusted sunrise and sunset, comes from the GPS altitude when the device reports it accurately, otherwise from Open-Meteo’s terrain data, otherwise from the town’s height in the built-in list.

`python3 tools/check_location.py` checks the built-in names for well-known neighbourhoods and runs the whole flow with a simulated GPS.

Data credits: © OpenStreetMap contributors (ODbL; also the source of the municipal boundaries in [israel-municipalities-polygons](https://github.com/idoivri/israel-municipalities-polygons), so `places-il.json` is available under the ODbL), [Who’s On First](https://whosonfirst.org) (CC BY 4.0), [GeoNames](https://www.geonames.org) (CC BY 4.0), [Open-Meteo](https://open-meteo.com) elevation (Copernicus DEM).

## Your account, the daily checklist and your calendar

**Account (email and password).** One account for the [Tanach Reader](https://rafidavidneville-code.github.io/tanach/), the [Verb Atlas](https://rafidavidneville-code.github.io/grammar/) and this site: the Firebase project `accounts-for-ai-websites`, used through the REST API (`src/acct.js`). The three sites are on one web address and so share the browser's storage; the sign-in is kept in local storage under `tanach:acct`, where the Tanach Reader keeps it, and signing in or out on any of the three does it on all of them, also in tabs that are already open. Signed in, your settings (except your current location), the checklist's ticks and your calendar events are kept at `users/<uid>/zmanim/settings|ticks|events` (each `{ json: "{ data, t }" }`) and merged with each device's own, newest first. If the database rules only allow the Tanach Reader's own collection, the same documents go to `users/<uid>/tanach/zmanim-<name>` instead. Inside the claude.ai preview outside requests are blocked, so accounts work on the website only.

**Verb Atlas flashcards.** The Verb Atlas saves your progress in the same account, at `users/<uid>/grammar/*` (or `users/<uid>/tanach/grammar-*` under the narrower rules), each document as one JSON string. This site reads the card shards (cards due today), `prefs` (new cards a day), and the `log` and `cardtext` documents (cards seen each week with their English and Hebrew, and today's numbers). Progress from the Verb Atlas's old accounts (Firebase project `verb-atlas-9d820`) is brought over by the Verb Atlas itself, so the flashcards show here once you have opened the Verb Atlas while signed in.

**Daily checklist** (`#daily`, and a card on the Today page; `src/learn.js`):
- **Today's aliyah**: Sunday ראשון … Friday שישי, Shabbat שביעי to the end of the parsha, of the coming Shabbat's parsha by the Israeli calendar — the Tanach Reader's own calendar and aliyot (`src/learn_data.js`, built by `python3 tools/make_learn_data.py PATH/TO/tanach`). A Shabbat that is a festival has no parsha of its own: that week follows the next parsha. Links open the aliyah in the Tanach Reader.
- **Hebrew flashcards**: cards due today and new cards left in the Verb Atlas (or, once you've studied there today, cards ready now and studied today); ticked by itself when the Verb Atlas has nothing left for today. Today's due cards are listed with both sides. On Shabbat this item is the revision of the week's cards, on the Shabbat sheet.
- **Nach Yomi**: two perakim a day, every day, in the order of the books (742 perakim from Yehoshua to Divrei HaYamim), starting on Simchat Torah — as in Har Etzion's "Two Chapters a Day" (whose dates it matches: Melachim II 13–14 on 30 Dec 2024). That takes 371 days: in a leap year Nach is finished early and the days left until Simchat Torah are for catching up; in an ordinary year the last 32 days have a third perek, so it still ends by Simchat Torah.
- A week strip, ticks for any day, and "A daily reminder on your phone" (Google Calendar or .ics, repeating daily).

**לימוד יומי in the app.** The checklist is a page of the app (`#daily`), in the top bar. `daily/` was once a separate app for it; `daily/index.html` now sends a browser on to `../#daily`, and when it is opened from that old app's icon it says how to swap the icon for the main app.

**Your calendar events** (`src/events.js`): ＋ Event on the Calendar page or in any day; timed or all-day; repeating every day, weekday, week, month, year, or every year on the same Hebrew date (birthdays, yahrzeits; Adar ↔ Adar II in leap years); an alert time and notes. They show in the month grid, the day list and detail, "Coming up", and on the Today page. Notifications come from your phone's calendar: each event has "Add to Google Calendar" (opens the Google Calendar app on Android, repeat included) and "Download (.ics)" with the alert set (a Hebrew-date event gives its next 20 dates); "Download all your events (.ics)" is under the day detail.

**To-dos** (also `src/events.js`): ＋ To-do on the Calendar page, in a day's detail, or under the לימוד יומי checklist ("＋ Add a to-do"), or tick "A to-do" in any event. A to-do is an event with `todo: true` (a date, an optional time, a repeat, notes): it shows in the calendar with its box, and it goes on that day's לימוד יומי checklist after the aliyah, the flashcards and the Nach Yomi, ticked like them (key `todo-<id>`, kept in your account) — and so in the widgets too.

**Shabbat sheet** (`#shabbat`, `src/print.js`): everything, every week, nothing left out — שביעי with every comment of רש״י, each pasuk and comment in English (left) and Hebrew (right); the week's parsha sheet from the Tanach Reader (your divrei Torah on the parsha and then on its haftarah, as its automatic parsha sheet has them, read from this browser and from your account) in two columns; every flashcard seen this week (Sunday to Shabbat, the hardest first), English left and Hebrew right, in two or three columns that run down each page; and Shabbat's Nach Yomi in English and Hebrew, a few pesukim to a row. Each part, and רש״י, has a switch above the sheet (kept in your settings, `sheetParts`). Texts are fetched from the Tanach Reader's data files (`/tanach/data/text|rashi|rashi-en/<book>.json`). The sheet is laid out in the browser page by page, exactly as it prints (A4 or Letter, 8 mm margins): every row is measured, rows are packed onto pages (a row of Nach that doesn't fit at the foot of a page is split pasuk by pasuk; a dvar Torah's title stays with its text), and each section's English/Hebrew split follows its texts so neither side leaves much blank paper. The type is the largest size from 11pt down to 9pt that gives the fewest pages (רש״י at 86% of it, the flashcards at 88%, divrei Torah at 92%), or a size you choose. The tests check the on-screen pages against Chrome's printed PDF.

**Widgets** (`#widgets`, `src/widget.js`): three home-screen widgets — זמנים (today's zmanim, the next in bold), לוח (the Hebrew date, coming chagim, Shabbat times, fasts and your own events) and לימוד יומי (the checklist; tap an item to tick it). The widgets don't run the zmanim engine: whenever the page runs on a phone or tablet and you're signed in, it works out the next 30 days with your location and choices and keeps them in your account (`users/<uid>/zmanim/widget`, sent only when it has changed; a computer doesn't send it, so it can't give your widgets its own location). Each widget fits itself to its size: the text is measured (Android) or estimated (iPad), the type gets smaller and the rows tighter when space is short, a wide widget gets two columns, long names shrink a little or take two lines, and a row is never cut in half — what doesn't fit is left off, and the לימוד יומי widget says how many more there are. On Android 12 and later each widget is drawn for every size the home screen can give it. Android: `android/` is a small app (Kotlin, no libraries) with the three widgets, drawn like the site (its תכלת header, Frank Ruhl Libre for names and times, the next זמן tinted and the past ones faded, the checklist's cards and boxes, light and dark); it signs in to the same account, reads that document and the ticks, and opens taps in the installed web app if there is one. `.github/workflows/android.yml` builds it on every change and puts `zmanim-widgets.apk` on the latest release. iPad and iPhone: `widgets/scriptable.js` is a script for the free Scriptable app that draws the same three widgets, in the same style, from the same data. It is pasted once (the Widgets page fetches it ahead so its Copy button works in Safari, and its last line, `// end of the Zmanim widget script`, shows the paste is whole); after that it updates itself: at most every 12 hours it fetches the site's copy and, if its `VERSION` is higher, the download is complete and it has no syntax errors, saves it over itself. Raise `VERSION` with every change. The widgets' data is format 2: each box of the Today page as [names, opinions, time, ms, special].

Tests (Playwright, with Firebase and the Tanach data stood in for by routes): sign-in and sync between two devices, one sign-in across the three sites (also between open tabs), the fallback collections, bringing over the Verb Atlas's old progress, Verb Atlas numbers, events and their .ics/Google links, and the printed page count across several weeks.

## Source layout
`index.html` is the built page. Its parts are kept in `src/`:
- `shell.html`: markup and styles
- `engine.js`: solar calculations (NOAA algorithm) and the Hebrew calendar (after Reingold & Dershowitz)
- `data.js`: cities, zmanim opinions (with who holds each and why), explanations and the dictionary. Text can link a dictionary term with `[[slug]]` or `[[slug|label]]`. Hebrew terms are written in Hebrew script.
- `sources.js`: generated by `tools/make_sources.py` — short excerpts of each source (Hebrew from Sefaria's export of public-domain editions, vowel points removed), our own English translations, and Sefaria links. Highlights and the "What we learn from this" note for each source live in `tools/source_notes.py`; the generator checks every highlighted phrase appears exactly in its passage.
- `app.js`: the pages and interactions
- `acct.js`, `events.js`, `learn.js`, `print.js`, `widget.js`, `start.js`: your account and sync, your calendar events, לימוד יומי, the Shabbat sheet, the widgets' data, and starting up

The explanation at the top of each zman page is written in `tools/about.py` (paragraphs separated by a blank line), and the source sheets (the order of the sources and the sentence introducing each) in `tools/leadins.py`. `tools/sheets.py` gathers them, and `python3 tools/apply_sheets.py` copies them into `src/data.js`; it can be run again after any edit. Keep sentences short and plain, and follow the Hebrew-order rules at the top of `tools/sheets.py`.

To regenerate `sources.js` (104 sources), download the Sefaria JSON files named in `tools/make_sources.py` into a folder and run `python3 tools/make_sources.py <folder>`.

Rebuild `index.html` after editing `src/`:

```sh
python3 build.py
```

## Disclaimer
Times are astronomical calculations, normally accurate to about a minute. A spot check against chabad.org's Tel Aviv times for 4 December 2026 agreed to within a minute on every zman. Follow your community's luach and your rav for practical halachah.
