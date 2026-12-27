"""Dibuja el "4" de los números grandes. El de Shrikhand trae un gancho que se lee "24",
y en una app que cuenta invitados eso confunde. Solo contiene ese signo, es dibujo propio.
Uso: python3 scripts/cuatro.py   (necesita fonttools y brotli)"""
import math, os
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

INCL, DX = .283, 34
def p(u, y): return (u + INCL * y + DX, y)

def contorno(pen, pts):
    """pts: (u, y, radio). Cada esquina se redondea con una curva."""
    P = [(p(u, y), r) for u, y, r in pts]; n = len(P); tramos = []
    for i, (c, r) in enumerate(P):
        a, b = P[i - 1][0], P[(i + 1) % n][0]
        def hacia(q):
            d = math.dist(c, q); k = min(r, d * .49) / d
            return (round(c[0] + (q[0] - c[0]) * k), round(c[1] + (q[1] - c[1]) * k))
        tramos.append((hacia(a), (round(c[0]), round(c[1])), hacia(b)))
    pen.moveTo(tramos[0][2])
    for ini, c, fin in tramos[1:] + tramos[:1]:
        pen.lineTo(ini); pen.qCurveTo(c, fin)
    pen.closePath()

pen = TTGlyphPen(None)
contorno(pen, [(196, 666, 40), (482, 666, 34), (482, 268, 14), (560, 268, 40), (560, 132, 40), (482, 132, 14), (482, 78, 40), (540, 62, 30), (540, 0, 30), (166, 0, 30), (166, 62, 30), (236, 78, 40), (236, 132, 14), (-52, 132, 44), (-46, 262, 60)])
contorno(pen, [(262, 262, 16), (262, 498, 30), (96, 262, 24)])
g = pen.glyph()
vac = TTGlyphPen(None).glyph()
fb = FontBuilder(1000, isTTF=True)
fb.setupGlyphOrder(['.notdef', 'four']); fb.setupCharacterMap({0x34: 'four'}); fb.setupGlyf({'.notdef': vac, 'four': g})
fb.setupHorizontalMetrics({'.notdef': (500, 0), 'four': (716, fb.font['glyf']['four'].xMin)})
fb.setupHorizontalHeader(ascent=1026, descent=-432); fb.setupNameTable({'familyName': 'Cuatro Caigale', 'styleName': 'Regular'})
fb.setupOS2(sTypoAscender=1026, sTypoDescender=-432, usWinAscent=1026, usWinDescent=432); fb.setupPost()
fb.font.flavor = 'woff2'; fb.save(os.path.join(os.path.dirname(__file__), '../www/fonts/cuatro.woff2'))
