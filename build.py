"""Assemble index.html from the files in src/."""
from pathlib import Path

src = Path(__file__).parent / "src"
shell = (src / "shell.html").read_text()
script = "\n".join((src / f).read_text() for f in ("engine.js", "sources.js", "data.js", "app.js"))
html = shell + "<script>\n{\n" + script + "\n}\n</script>\n</body>\n</html>\n"
(Path(__file__).parent / "index.html").write_text(html)
print("Wrote index.html")
