"""Puts the page together. Run from anywhere: python3 src/build.py"""
from pathlib import Path

src = Path(__file__).parent
read = lambda name: (src / name).read_text(encoding="utf-8")

html = read("page.html").replace("<!--HERO-->", read("hero.svg")).replace("<!--SAMPLE-->", read("sample.html"))
for mark, name in [("LIFE", "life.js"), ("ENGINE", "engine.js"), ("NAV", "nav.js"), ("SCENES", "scenes.js"), ("ART", "art.js"), ("SCENE", "scene.js"), ("MAP", "map.js"), ("QR", "qr.js"), ("SHARE", "share.js"), ("APP", "app.js")]:
    html = html.replace(f"/*{mark}*/", read(name).replace("</script", "<\\/script"))
(src.parent / "index.html").write_text(html, encoding="utf-8")
print("Wrote index.html")
