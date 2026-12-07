"""Assemble index.html from the files in src/, and daily/index.html: the same page installed on its own as the
daily learning checklist (its own name, icon and manifest; it opens on the checklist)."""
from pathlib import Path

root = Path(__file__).parent
src = root / "src"
shell = (src / "shell.html").read_text()
script = "\n".join((src / f).read_text() for f in ("engine.js", "sources.js", "data.js", "learn_data.js", "app.js", "acct.js", "events.js", "learn.js", "print.js", "start.js"))
html = shell + "<script>\n{\n" + script + "\n}\n</script>\n</body>\n</html>\n"
(root / "index.html").write_text(html)

daily = html
for a, b in [
    ('<link rel="apple-touch-icon" href="icons/icon-180.png">', '<link rel="apple-touch-icon" href="../icons/daily-180.png">'),
    ('<link rel="icon" type="image/svg+xml" href="icons/favicon.svg">', '<link rel="icon" type="image/svg+xml" href="../icons/daily.svg">'),
    ('<link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">', ''),
    ('<link rel="manifest" href="manifest.json">', '<link rel="manifest" href="manifest.webmanifest">'),
    ('<a class="brand" href="#today"><b>זמנים</b></a>', '<a class="brand" href="#daily"><b>לימוד יומי</b></a>'),
    ('<a href="#dictionary" data-v="dict">Dictionary</a>', ''),
    ('<a href="#today" data-v="today">Today</a>', '<a href="#daily" data-v="daily">Checklist</a>\n    <a href="#today" data-v="today">זמנים</a>'),
    ('<script>\n{\n', '<script>\nwindow.ZDAILY = true;\n{\n'),
]:
    assert a in daily, a
    daily = daily.replace(a, b, 1)
daily = daily.replace("<title>", "<title>לימוד יומי · ", 1) if "<title>" in daily else daily
(root / "daily").mkdir(exist_ok=True)
(root / "daily" / "index.html").write_text(daily)
print("Wrote index.html and daily/index.html")
