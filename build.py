"""Build the offline game and GitHub Pages entry point."""
from pathlib import Path
from base64 import b64encode

root = Path(__file__).resolve().parent
src = root / "src"
docs = root / "docs"
docs.mkdir(exist_ok=True)


def embed(text, files, mime):
    for name in files:
        payload = b64encode((src / name).read_bytes()).decode("ascii")
        text = text.replace(name, f"data:{mime};base64,{payload}")
    return text


html = embed((src / "menu.html").read_text(encoding="utf-8"),
             ["hero.png", "talk.png", "yell.png"], "image/png")
code = embed((src / "game.js").read_text(encoding="utf-8"),
             ["V.wav", "R.wav", "D.wav"], "audio/wav")
(docs / "index.html").write_text(html + code + "</script></html>", encoding="utf-8")
