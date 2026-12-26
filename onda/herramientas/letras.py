# Arma las tipografías del juego solo con las letras que se usan. Uso: letras.py CARPETA_FONTSOURCE archivo.js... SALIDA
# Lilita One, Jua y Gothic A1 (las tres con licencia OFL 1.1), tomadas de los paquetes @fontsource.
import glob, io, re, sys
from fontTools import merge, subset
from fontTools.ttLib import TTFont

origen, *archivos, salida = sys.argv[1:]
usados = {ord(c) for a in archivos for c in open(a, encoding="utf8").read()} | set(range(32, 127)) | {ord(c) for c in "áéíóúüñÁÉÍÓÚÑ¿¡…“”‘’"}
usados -= {10, 9}
for paquete, peso, nombre in [("lilita-one", 400, "lilita"), ("jua", 400, "jua"), ("gothic-a1", 600, "gothic")]:
    partes, faltan = [], set(usados)
    if nombre == "jua":
        faltan = {c for c in usados if c >= 0x1100}
    for f in sorted(glob.glob(f"{origen}/{paquete}/files/*-{peso}-normal.woff2"), key=lambda f: "latin" not in f):
        t = TTFont(f)
        toma = faltan & set(t.getBestCmap())
        if not toma:
            continue
        faltan -= toma
        o = subset.Options(); o.layout_features = []; o.hinting = False; o.notdef_outline = True
        s = subset.Subsetter(o); s.populate(unicodes=toma); s.subset(t)
        t.flavor = None; b = io.BytesIO(); t.save(b); b.seek(0); partes.append(b)
    junto = merge.Merger().merge(partes) if len(partes) > 1 else TTFont(partes[0])
    junto.flavor = "woff2"; junto.save(f"{salida}/{nombre}.woff2")
    print(nombre, len(partes), "partes; sin letra:", "".join(map(chr, sorted(faltan)))[:80])
