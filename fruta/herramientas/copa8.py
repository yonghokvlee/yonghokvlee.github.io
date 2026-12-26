"""Corona del árbol gigante del fondo 8: sin ella el tronco termina en un corte plano. python3 herramientas/copa8.py <original.webp> <salida.webp>"""
import sys
import numpy as np
from PIL import Image

a = Image.open(sys.argv[1]).convert('RGBA'); k = a.width / 1400; q = lambda *v: [int(n * k) for n in v]
o = np.asarray(a).astype(np.float32)
# Las ramas entran al tronco con un corte recto: se funden con madera tomada de más arriba o más abajo.
for x0, x1, y0, y1, dy, der in [(228, 325, 395, 515, 130, 0), (222, 325, 875, 990, -150, 0), (296, 392, 290, 410, 240, 1), (296, 392, 715, 825, -130, 1), (296, 410, 1080, 1185, 130, 1)]:
    x0, x1, y0, y1, dy = q(x0, x1, y0, y1, dy); w = np.linspace(0, 1, x1 - x0) ** 0.6; w = (w[::-1] if der else w)[None, :, None]
    o[y0:y1, x0:x1] = o[y0:y1, x0:x1] * (1 - w) + o[y0 + dy:y1 + dy, x0:x1] * w
m = o[:, :, 1] + 3 < o[:, :, 0]; o[m] = np.where(np.arange(len(o))[:, None, None] < q(90)[0], 0, 1)[np.where(m)[0], 0] * o[m]  # el tronco no asoma por encima
a = Image.fromarray(o.astype(np.uint8), 'RGBA')
hoja = o.copy(); hoja[o[:, :, 1] < o[:, :, 0] + 3] = 0  # solo la mata, sin su rama
mata = Image.fromarray(hoja.astype(np.uint8), 'RGBA').crop(q(520, 60, 876, 326)); W = a.width
for cx, y, ancho, voltea in [(170, 70, 430, 1), (470, 60, 450, 0), (310, 4, 620, 0), (300, 150, 380, 1)]:
    cx, y, ancho = q(cx, y, ancho); m = mata.resize((ancho, int(mata.height * ancho / mata.width)), Image.LANCZOS); m = m.transpose(Image.FLIP_LEFT_RIGHT) if voltea else m
    for d in (-W, 0, W):  # la lámina se repite a lo ancho
        x = cx - ancho // 2 + d
        if x < W and x + ancho > 0: capa = Image.new('RGBA', a.size); capa.paste(m, (x, y)); a = Image.alpha_composite(a, capa)
a.save(sys.argv[2], quality=86, method=6)
