# Dibuja www/icon.svg y el primer plano de Android con la A de Besley (OFL). python3 scripts/icono.py; luego node scripts/icono.mjs
import os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
R = os.path.join(os.path.dirname(__file__), "..")
f = TTFont(R + "/www/fonts/besley-latin-600-normal.woff2"); gs = f.getGlyphSet(); g = gs[f.getBestCmap()[65]]
p = SVGPathPen(gs, ntos=lambda x: str(round(x))); g.draw(p); b = BoundsPen(gs); g.draw(b); x0, y0, x1, y1 = b.bounds
A = lambda cx, cy, w: f'<path transform="translate({cx} {cy}) scale({w/(x1-x0):.4f} {-w/(x1-x0):.4f}) translate({-(x0+x1)/2:.0f} {-(y0+y1)/2:.0f})" fill="#1B357F" d="{p.getCommands()}"/>'
ARO = "M56 5C26 3 6 22 6 50c0 27 17 45 44 45 28 0 46-18 45-45C94 24 78 8 52 7c-6 0-11 1-15 3"
aro = lambda cx, cy, d: f'<path transform="translate({cx-d/2} {cy-d/2}) scale({d/100})" d="{ARO}" fill="none" stroke="#C5372C" stroke-width="5" stroke-linecap="round"/>'
def svg(d, w, fondo=True):
    ren = "".join(f"M0 {y}H512" for y in range(64, 512, 96))
    f_ = f'<rect width="512" height="512" fill="#fff"/><path d="{ren}" stroke="#D5DEEE" stroke-width="5"/>' if fondo else ""
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">{f_}{aro(256,256,d)}{A(256,252,w)}</svg>'
open(R + "/www/icon.svg", "w").write(svg(380, 215)); open(R + "/android-extra/frente.svg", "w").write(svg(290, 164, False))
