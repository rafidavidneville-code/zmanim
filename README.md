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
`manifest.json` and the files in `icons/` let the site be installed as an app. Open the hosted site (for example on GitHub Pages) in Safari and choose Share → Add to Home Screen, or use Install app in Chrome. The PNG icons are rendered from `icons/icon.svg` (`icon-maskable.svg` keeps the artwork in Android's safe zone).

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

## Source layout
`index.html` is the built page. Its parts are kept in `src/`:
- `shell.html`: markup and styles
- `engine.js`: solar calculations (NOAA algorithm) and the Hebrew calendar (after Reingold & Dershowitz)
- `data.js`: cities, zmanim opinions (with who holds each and why), explanations and the dictionary. Text can link a dictionary term with `[[slug]]` or `[[slug|label]]`. Hebrew terms are written in Hebrew script.
- `sources.js`: generated by `tools/make_sources.py` — short excerpts of each source (Hebrew from Sefaria's export of public-domain editions, vowel points removed), our own English translations, and Sefaria links. Highlights and the "What we learn from this" note for each source live in `tools/source_notes.py`; the generator checks every highlighted phrase appears exactly in its passage.
- `app.js`: the pages and interactions

The explanation at the top of each zman page is written in `tools/about.py` (paragraphs separated by a blank line), and the source sheets (the order of the sources and the sentence introducing each) in `tools/leadins.py`. `tools/sheets.py` gathers them, and `python3 tools/apply_sheets.py` copies them into `src/data.js`; it can be run again after any edit. Keep sentences short and plain, and follow the Hebrew-order rules at the top of `tools/sheets.py`.

To regenerate `sources.js` (104 sources), download the Sefaria JSON files named in `tools/make_sources.py` into a folder and run `python3 tools/make_sources.py <folder>`.

Rebuild `index.html` after editing `src/`:

```sh
python3 build.py
```

## Disclaimer
Times are astronomical calculations, normally accurate to about a minute. A spot check against chabad.org's Tel Aviv times for 4 December 2026 agreed to within a minute on every zman. Follow your community's luach and your rav for practical halachah.
