"""Assemble index.html from the files in src/.
(לימוד יומי is now a page of the app, #daily. daily/index.html is a static page kept for the home-screen icon of the old
separate checklist app: it sends a browser on to ../#daily, and tells that old app's icon to make way for the main app.)"""
from pathlib import Path

root = Path(__file__).parent
src = root / "src"
shell = (src / "shell.html").read_text()
script = "\n".join((src / f).read_text() for f in ("engine.js", "sources.js", "data.js", "learn_data.js", "cando.js", "uses.js", "app.js", "acct.js", "events.js", "learn.js", "plans.js", "print.js", "widget.js", "shabbatcities.js", "start.js"))
html = shell + "<script>\n{\n" + script + "\n}\n</script>\n</body>\n</html>\n"
(root / "index.html").write_text(html)

print("Wrote index.html")
