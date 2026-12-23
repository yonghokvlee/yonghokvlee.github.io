"""Recorta Hahmlet (SIL OFL) a las letras que usa la app.
Uso: python3 herramientas/letras.py Hahmlet[wght].ttf   (necesita fonttools y brotli)
Para nombres escritos por la gente se incluye todo el latín y las 2,350 sílabas coreanas comunes."""
import pathlib, sys
from fontTools import subset
R = pathlib.Path(__file__).resolve().parent.parent / "www"
usa = {c for f in [*R.glob("*.js"), R / "index.html"] for c in f.read_text("utf8")}
latin = set(map(chr, [*range(0x20, 0x7F), *range(0xA0, 0x180)])) | set("–—‘’“”…×✓")
comunes = {bytes([a, b]).decode("euc_kr") for a in range(0xB0, 0xC9) for b in range(0xA1, 0xFF)}
# Dos archivos: quien abre la app en español no descarga el coreano completo.
partes = {"latin": latin | {c for c in usa if ord(c) < 0x1100}, "coreano": comunes | set(map(chr, range(0x3131, 0x3164))) | {c for c in usa if ord(c) >= 0x1100}}
hay = set()
for n, letras in partes.items():
    o = subset.Options(flavor="woff2", layout_features=["*"])
    f = subset.load_font(sys.argv[1], o)
    s = subset.Subsetter(o); s.populate(text="".join(sorted(letras))); s.subset(f)
    subset.save_font(f, str(R / f"fonts/hahmlet-{n}.woff2"), o)
    hay |= set(map(chr, f.getBestCmap()))
(R.parent / "tests/letras.txt").write_text("".join(sorted(hay)), "utf8")
print("letras:", len(hay), "| la app usa y no están:", "".join(sorted(c for c in usa - hay if c >= " ")))
