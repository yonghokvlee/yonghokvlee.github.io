"""Completa Barlow con los signos que le faltan: subíndices, ⁰ ⁺ ⁻ ⁿ, guion que no se corta, flechas, ∧ ∨ ∩ ∪. Sin ellos el teléfono pintaba H₂O o 10⁻⁹ con otra letra, más gruesa y más ancha.
Los números chicos ya venían en la letra (numerador y denominador), solo que sin su código. Barlow es OFL 1.1, sin nombre reservado: la versión cambiada sigue siendo OFL.
Uso: python3 scripts/letras.py (pide fonttools). Deja los archivos en assets/letras/."""
from pathlib import Path
from fontTools.misc.transform import Transform
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

RAIZ = Path(__file__).parent.parent
DE = RAIZ / 'node_modules/@expo-google-fonts'
NUM = 'zero one two three four five six seven eight nine'.split()

def caja(gs, g):
    b = BoundsPen(gs); gs[g].draw(b); return b.bounds

for ruta in ['barlow/400Regular/Barlow_400Regular', 'barlow/600SemiBold/Barlow_600SemiBold', 'barlow-condensed/700Bold/BarlowCondensed_700Bold']:
    f = TTFont(DE / f'{ruta}.ttf'); gs = f.getGlyphSet(); cmap = f.getBestCmap(); nuevos = {}
    def copia(cod, g, t, ancho):
        d = DecomposingRecordingPen(gs); gs[g].draw(d); p = TTGlyphPen(None); d.replay(TransformPen(p, t)); nuevos[cod] = (p.glyph(), round(ancho))
    def trazo(cod, ancho, *polis):
        p = TTGlyphPen(None)
        for pol in polis:
            p.moveTo(pol[0]); [p.lineTo(q) for q in pol[1:]]; p.closePath()
        nuevos[cod] = (p.glyph(), round(ancho))
    alto2 = caja(gs, cmap[0x2074]); cero = caja(gs, 'zero.numr'); sube = alto2[3] - caja(gs, 'four.numr')[3]
    copia(0x2011, cmap[0x2D], Transform(), gs[cmap[0x2D]].width)  # guion que no se corta: «-ecer» no debe quedar en dos renglones
    trazo(0x200A, 0.07 * f['head'].unitsPerEm)  # respiro entre «)(»
    copia(0x2070, 'zero.numr', Transform().translate(0, sube), gs['zero.numr'].width)
    baja = -0.16 * f['head'].unitsPerEm - caja(gs, 'one.dnom')[1]
    for k, n in enumerate(NUM): copia(0x2080 + k, f'{n}.dnom', Transform().translate(0, baja), gs[f'{n}.dnom'].width)
    # Un signo encogido queda flaco: se toma de una escala mayor que la de los números.
    medio = (alto2[1] + alto2[3]) / 2
    for cod, g in ((0x207A, 'plus'), (0x207B, 'minus')):
        x0, y0, x1, y1 = caja(gs, g); e = 0.66
        copia(cod, g, Transform().translate(0, medio - e * (y0 + y1) / 2).scale(e, e * (1.15 if g == 'minus' else 1)), gs[g].width * e)
    e = 0.66; copia(0x207F, 'n', Transform().translate(0, alto2[1]).scale(e), gs['n'].width * e); copia(0x2099, 'n', Transform().translate(0, -0.16 * f['head'].unitsPerEm).scale(e), gs['n'].width * e)
    x0, y0, x1, y1 = caja(gs, 'minus'); g = y1 - y0; c = (y0 + y1) / 2; w = (x1 - x0) * 1.45; h = 0.17 * f['head'].unitsPerEm; m = x0; r = round
    punta = lambda x, s: [(r(x), r(c)), (r(x - s * h), r(c + h)), (r(x - s * (h + g * .75)), r(c + h - g * .7)), (r(x - s * g * 1.45), r(c)), (r(x - s * (h + g * .75)), r(c - h + g * .7)), (r(x - s * h), r(c - h))]
    orden = lambda l, s: l if s > 0 else l[::-1]
    tallo = lambda a, b: [(r(a), r(c - g / 2)), (r(a), r(c + g / 2)), (r(b), r(c + g / 2)), (r(b), r(c - g / 2))]
    trazo(0x2192, w + 2 * m, tallo(m, m + w - g), orden(punta(m + w, 1), -1))
    trazo(0x2194, w * 1.15 + 2 * m, tallo(m + g, m + w * 1.15 - g), orden(punta(m + w * 1.15, 1), -1), orden(punta(m, -1), 1))
    H = caja(gs, 'x')[3] * 1.08; a = (x1 - x0) * 1.02; k = g * 1.12
    cuna = [(m, 0), (m + a / 2 - k * .55, H), (m + a / 2 + k * .55, H), (m + a, 0), (m + a - k * 1.12, 0), (m + a / 2, H - k * 1.5), (m + k * 1.12, 0)]
    trazo(0x2227, a + 2 * m, [(r(x), r(y)) for x, y in cuna]); trazo(0x2228, a + 2 * m, [(r(x), r(H - y)) for x, y in cuna][::-1])
    def arco(cod, vuelta):
        p = TTGlyphPen(None); q = (lambda y: r(H * 1.1 - y)) if vuelta else (lambda y: r(y)); T = H * 1.1; R = a * .92; pts = [
            ('m', (m, 0)), ('l', (m, T * .5)), ('q', (m, T), (m + R / 2, T)), ('q', (m + R, T), (m + R, T * .5)), ('l', (m + R, 0)), ('l', (m + R - g, 0)), ('l', (m + R - g, T * .5)), ('q', (m + R - g, T - g), (m + R / 2, T - g)), ('q', (m + g, T - g), (m + g, T * .5)), ('l', (m + g, 0))]
        for t, *l in pts: getattr(p, {'m': 'moveTo', 'l': 'lineTo', 'q': 'qCurveTo'}[t])(*[(r(x), q(y)) for x, y in l])
        p.closePath(); nuevos[cod] = (p.glyph(), round(R + 2 * m))
    arco(0x2229, False); arco(0x222A, True)
    # θ: el cero con su raya. El teléfono la ponía con serifas en medio de las fórmulas.
    x0, y0, x1, y1 = caja(gs, 'zero'); d = DecomposingRecordingPen(gs); gs['zero'].draw(d); p = TTGlyphPen(None); d.replay(p); cy = (y0 + y1) / 2; b = g * .5
    for k, q in enumerate([(x0 + g, cy - b), (x0 + g, cy + b), (x1 - g, cy + b), (x1 - g, cy - b)]): (p.lineTo if k else p.moveTo)((r(q[0]), r(q[1])))
    p.closePath(); nuevos[0x3B8] = (p.glyph(), round(gs['zero'].width))
    orden_g = f.getGlyphOrder()
    for cod, (gl, an) in nuevos.items():
        nombre = f'uni{cod:04X}'
        if nombre not in orden_g: orden_g.append(nombre)
        f['glyf'][nombre] = gl; gl.recalcBounds(f['glyf']); f['hmtx'][nombre] = (an, getattr(gl, 'xMin', 0))
        for t in f['cmap'].tables:
            if t.isUnicode(): t.cmap[cod] = nombre
    f.setGlyphOrder(orden_g); sale = RAIZ / 'assets/letras' / f'{Path(ruta).name}.ttf'; f.save(sale); print(sale.name, sale.stat().st_size, len(nuevos))
