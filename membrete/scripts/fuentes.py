"""Prepara las letras (TTF recortadas) y la lista de caracteres que cada una cubre.
Uso: python3 scripts/fuentes.py <node_modules con @fontsource y pretendard>"""
import sys, os, json
from fontTools.ttLib import TTFont
from fontTools import subset
nm = sys.argv[1]; sal = os.path.join(os.path.dirname(__file__), '..', 'www', 'fonts')
fs = lambda f, w: f'{nm}/@fontsource/{f}/files/{f}-latin-{w}-normal.woff2'
latin = {'R': fs('public-sans', 400), 'S': fs('public-sans', 600), 'T1': fs('public-sans', 800), 'TN': fs('public-sans', 600),
         'T2': fs('libre-caslon-display', 400), 'T3': fs('barlow-condensed', 600)}
rangos = {}
def tabular(f):
    """Pone las cifras de ancho fijo como cifras normales, para que las columnas de dinero cuadren solas."""
    g = f['GSUB'].table; mapa = {}
    for r in g.FeatureList.FeatureRecord:
        if r.FeatureTag == 'tnum':
            for i in r.Feature.LookupListIndex:
                for st in g.LookupList.Lookup[i].SubTable: mapa.update(getattr(st, 'ExtSubTable', st).mapping)
    for t in f['cmap'].tables:
        for d in range(0x30, 0x3A):
            if d in t.cmap: t.cmap[d] = mapa.get(t.cmap[d], t.cmap[d])
def guardar(f, k):
    f['glyf'].padding = 4  # sin esto pdf-lib recorta mal la letra y deja huecos en blanco (se veía en coreano)
    if k in 'RS': tabular(f)
    f.flavor = None; f.save(f'{sal}/{k}.ttf')  # para el PDF
    w = TTFont(f'{sal}/{k}.ttf'); w.flavor = 'woff2'; w.save(f'{sal}/{k}.woff2')  # la misma, comprimida, para la pantalla
    c = sorted(f.getBestCmap()); r = []
    for x in c:
        if r and r[-1][1] == x - 1: r[-1][1] = x
        else: r.append([x, x])
    rangos[k] = r
    print(k, os.path.getsize(f'{sal}/{k}.ttf') // 1024, 'KB', len(c), 'tnum' if 'GSUB' in f and any(x.FeatureTag == 'tnum' for x in f['GSUB'].table.FeatureList.FeatureRecord) else '', {f['hmtx'][f.getBestCmap()[ord(d)]][0] for d in '0123456789'})
for k, p in latin.items(): guardar(TTFont(p), k)
for k, w in {'KR': 'Regular', 'KS': 'SemiBold'}.items():
    f = TTFont(f'{nm}/pretendard/dist/public/static/alternative/Pretendard-{w}.ttf')
    o = subset.Options(); o.layout_features = ['kern']; o.hinting = False
    s = subset.Subsetter(o); s.populate(unicodes=list(range(0xAC00, 0xD7A4)) + list(range(0x20, 0x180)) + list(range(0x2000, 0x2700)) + list(range(0x3000, 0x3400)))
    s.subset(f); guardar(f, k)
open(f'{sal}/../js/cobertura.js', 'w').write('// Generado por scripts/fuentes.py\nexport const COBERTURA = ' + json.dumps(rangos, separators=(',', ':')) + ';\n')
