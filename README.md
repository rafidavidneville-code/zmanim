# Zmanim & Luach

A single-page website for halachic times (zmanim) and a Jewish calendar alongside the secular calendar.

- **Today**: your chosen zmanim for your location, in time order, with candle lighting, Shabbat/Yom Tov end, fast and Erev Pesach times on the right days.
- **Calendar**: secular month grid with Hebrew dates, chagim, Shabbatot, fasts, Rosh Chodesh and Omer; tap any day for its zmanim.
- **Learn**: every opinion for each zman, what is commonly followed and why, with links to sources on Sefaria.
- **Preferences**: location, Israel/Diaspora, 12/24-hour time, presets and per-zman opinions (saved in the browser).

## Running it
Open `index.html` in a browser. No build step or server is needed. To host it, enable GitHub Pages on this repository (Settings → Pages → deploy from the `main` branch, root folder).

## Source layout
`index.html` is the built page. Its parts are kept in `src/`:
- `shell.html`: markup and styles
- `engine.js`: solar calculations (NOAA algorithm) and the Hebrew calendar (after Reingold & Dershowitz)
- `data.js`: cities, zmanim opinions, explanations and sources
- `app.js`: the pages and interactions

Rebuild `index.html` after editing `src/`:

```sh
python3 build.py
```

## Disclaimer
Times are astronomical calculations, normally accurate to about a minute. Follow your community's luach and your rav for practical halachah.
