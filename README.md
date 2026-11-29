# Zmanim & Luach

A single-page website for halachic times (zmanim) and a Jewish calendar alongside the secular calendar.

- **Today**: your chosen zmanim for your location, in time order, with candle lighting, Shabbat/Yom Tov end, fast and Erev Pesach times on the right days. Tap any zman for a short explanation and a link to its page.
- **Calendar**: secular month grid with Hebrew dates, chagim, Shabbatot, fasts, Rosh Chodesh and Omer; tap any day for its zmanim.
- **Learn**: the settings hub (location, saved places, current location, Israel/Diaspora, 12/24-hour, presets) and a card for each zman. Each zman has its own page (`#learn-<name>`) explaining the opinions, what is commonly followed and why, with Sefaria sources, where you choose your opinions.
- **Dictionary**: the Hebrew and Aramaic terms used on the site. Terms in the text link to their entries (`#dict-<term>`).

Settings are saved in the browser.

## Running it
Open `index.html` in a browser. No build step or server is needed. To host it, enable GitHub Pages on this repository (Settings → Pages → deploy from the `main` branch, root folder).

## Source layout
`index.html` is the built page. Its parts are kept in `src/`:
- `shell.html`: markup and styles
- `engine.js`: solar calculations (NOAA algorithm) and the Hebrew calendar (after Reingold & Dershowitz)
- `data.js`: cities, zmanim opinions, explanations, sources and the dictionary. Text can link a dictionary term with `[[slug]]` or `[[slug|label]]`.
- `app.js`: the pages and interactions

Rebuild `index.html` after editing `src/`:

```sh
python3 build.py
```

## Disclaimer
Times are astronomical calculations, normally accurate to about a minute. Follow your community's luach and your rav for practical halachah.
