"""Recorta la letra coreana a los caracteres que usa la app: python3 tests/letra.py CARPETA_CON_Pretendard-Regular.otf
Correr otra vez al cambiar textos en coreano. Necesita: pip install fonttools brotli"""
import glob, re, sys
from fontTools import subset
from fontTools.ttLib import TTFont
txt = "".join(open(f, encoding="utf8").read() for f in glob.glob("www/*.js") + ["www/privacidad.html"])
han = sorted(set(re.findall(r"[\u1100-\u11ff\u3130-\u318f\uac00-\ud7a3]", txt + "월화수목금토일년요년월일")))
for w, n in (("Regular", 400), ("Bold", 700)):
    f = TTFont(f"{sys.argv[1]}/Pretendard-{w}.otf")
    s = subset.Subsetter(subset.Options(layout_features=["kern"], name_IDs=["*"], notdef_outline=True))
    s.populate(text="".join(han)); s.subset(f)
    # La OFL reserva el nombre original: la versión recortada lleva otro.
    for r in f["name"].names:
        if r.nameID in (1, 3, 4, 6, 16): r.string = "PasitoKR" if r.nameID == 6 else "Pasito KR"
    if "CFF " in f:
        c = f["CFF "].cff; c.fontNames[0] = "PasitoKR"; c.topDictIndex[0].FullName = c.topDictIndex[0].FamilyName = "Pasito KR"
    f.flavor = "woff2"; f.save(f"www/fonts/pasito-kr-{n}.woff2")
print(len(han), "caracteres")
