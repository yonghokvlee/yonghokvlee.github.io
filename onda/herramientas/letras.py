"""Recorta Hahmlet (SIL OFL) a las letras que usa la app.
Uso: python3 herramientas/letras.py Hahmlet[wght].ttf   (necesita fonttools y brotli)
Para nombres escritos por la gente se incluye todo el latín y las 2,350 sílabas coreanas comunes."""
import pathlib, re, sys
from fontTools import subset
R = pathlib.Path(__file__).resolve().parent.parent / "www"
usa = {c for f in [*R.glob("*.js"), R / "index.html"] for c in f.read_text("utf8")}
latin = set(map(chr, [*range(0x20, 0x7F), *range(0xA0, 0x180)])) | set("–—‘’“”…×✓")
comunes = {bytes([a, b]).decode("euc_kr") for a in range(0xB0, 0xC9) for b in range(0xA1, 0xFF)}
# Lo coreano que se ve en español e inglés (el botón de idioma, las 60 palabras y la carta) va aparte y pesa poco:
# así el archivo coreano completo se lee solo con la app en coreano o con un nombre escrito en coreano.
ve = "".join((R / f).read_text("utf8") for f in ["palabras.js", "saju.js"]) + "한국어"
palabras = {c for c in ve if ord(c) >= 0xAC00}
partes = {"palabras": palabras, "latin": latin | {c for c in usa if ord(c) < 0x1100}, "coreano": comunes | set(map(chr, range(0x3131, 0x3164))) | {c for c in usa if ord(c) >= 0x1100}}
hay = set()
for n, letras in partes.items():
    o = subset.Options(flavor="woff2", layout_features=["*"])
    f = subset.load_font(sys.argv[1], o)
    s = subset.Subsetter(o); s.populate(text="".join(sorted(letras))); s.subset(f)
    subset.save_font(f, str(R / f"fonts/hahmlet-{n}.woff2"), o)
    hay |= set(map(chr, f.getBestCmap()))
(R.parent / "tests/letras.txt").write_text("".join(sorted(hay)), "utf8")
css = R / "style.css"
rango = ",".join(f"U+{ord(c):X}" for c in sorted(palabras))
css.write_text(re.sub(r"(hahmlet-palabras[^}]*unicode-range:)[^}]*", lambda m: m[1] + rango, css.read_text("utf8")), "utf8")
print("letras:", len(hay), "| la app usa y no están:", "".join(sorted(c for c in usa - hay if c >= " ")))
