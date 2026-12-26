"""Dedal, la gata, tejida como muñeco, y el carrete de madera. Uso: python3 gata.py <carpeta> [capa...]"""
import sys, numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt as dist, gaussian_filter as suave
from luz import ilumina
D = sys.argv[1]; quiero = sys.argv[2:]
hexa = lambda s: np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)], float)
B, N, O, R = [[hexa(x) for x in q] for q in (('#f6ecdb', '#b39a7c', '#ffffff'), ('#4a4040', '#1c1718', '#85777a'), ('#ec8a35', '#9c4a0c', '#ffc688'), ('#f0a2a6', '#a8565e', '#ffd3d3'))]
MADERA = [hexa(x) for x in ('#d99a5b', '#7a4418', '#ffd9a4')]; GRIS = [hexa(x) for x in ('#9e9e9e', '#000000', '#ffffff')]

def bez(p, n=40):
    p = np.array(p, float).reshape(-1, 2); t = np.linspace(0, 1, n)[:, None]
    return p[0] * (1 - t) ** 3 + 3 * p[1] * (1 - t) ** 2 * t + 3 * p[2] * (1 - t) * t ** 2 + p[3] * t ** 3
class Hoja:
    """Lienzo en unidades propias que devuelve máscaras."""
    def __init__(s, w, h, U): s.w, s.h, s.U = w, h, U; s.H, s.W = int(h * U), int(w * U)
    def _m(s, f): im = Image.new('L', (s.W * 2, s.H * 2)); f(ImageDraw.Draw(im), s.U * 2); return np.asarray(im.resize((s.W, s.H), Image.BILINEAR)) > 127
    def eli(s, x, y, a, b, g=0):
        t = np.linspace(0, 2 * np.pi, 90); q = np.stack([x + a * np.cos(t) * np.cos(g) - b * np.sin(t) * np.sin(g), y + a * np.cos(t) * np.sin(g) + b * np.sin(t) * np.cos(g)], -1); return s.pol(q)
    def pol(s, q): return s._m(lambda d, e: d.polygon([tuple(p * e) for p in np.array(q, float).reshape(-1, 2)], fill=255))
    def linea(s, q, g):
        q = np.array(q, float).reshape(-1, 2)
        def f(d, e):
            for a, b in zip(q[:-1], q[1:]):
                for t in np.linspace(0, 1, 12): x, y = (a + (b - a) * t) * e; r = g / 2 * e; d.ellipse([x - r, y - r, x + r, y + r], fill=255)
        return s._m(f)

def punto(h, CA=5.2, FI=4.2, cx=0):
    yy, xx = np.mgrid[0:h.H, 0:h.W].astype(np.float32); X, Y = xx / h.U - cx, yy / h.U
    q = X / CA + .5; c = np.floor(q); a = np.abs((q - c) * 2 - 1); t = Y / FI + a * .95; f = np.floor(t); v = t - f
    r = np.sqrt(np.clip(1 - ((a - .5) / .53) ** 2, 0, 1)) * (.35 + .65 * np.clip(1 - np.abs(v * 2 - 1) ** 3, 0, 1) ** .55)
    return np.clip((c * CA + cx) * h.U, 0, h.W - 1).astype(int), np.clip((f + .05) * FI * h.U, 0, h.H - 1).astype(int), r

def tinte(luz, col):
    """col: [H,W,3 tonos,3]. Igual que en la app: sombra, color y luz según el brillo."""
    t = luz[..., None]; b, s, c = col[..., 0, :], col[..., 1, :], col[..., 2, :]
    return np.where(t < .62, s * .45 + (b - s * .45) * (t / .62), b + (c - b) * np.clip((t - .62) / .38, 0, 1))

def capa(nombre, h, partes, cara=None, alto=1.9, cx=0, ca=5.2):
    """partes: (máscara, radio del canto, grueso, altura base, tonos, manchas[(máscara, tonos)])"""
    if quiero and nombre not in quiero: return
    px, py, r = punto(h, ca, ca * .81, cx); H = np.zeros((h.H, h.W), np.float32); dentro = np.zeros((h.H, h.W), bool); col = np.zeros((h.H, h.W, 3, 3))
    for m, rad, gr, z, tono, manchas in partes:
        d = dist(m) / h.U; H = np.where(m, z + np.sqrt(np.clip(1 - (1 - np.clip(d / rad, 0, 1)) ** 2, 0, 1)) * gr + r * alto, H); dentro |= m; col[m] = np.array(tono)
        for q, t in manchas: col[m & q[py, px]] = np.array(t)
    f = f'{D}/_{nombre}.png'; ilumina(H.astype(np.float32), dentro, h.U, f); L = np.asarray(Image.open(f)).astype(float)
    o = tinte(L[..., 0] / 255, col); im = Image.fromarray(np.concatenate([o, L[..., 3:]], -1).clip(0, 255).astype('uint8'), 'RGBA')
    if cara: im = cara(im, h.U)
    im.save(f'{D}/g-{nombre}.png'); print(nombre)

def pinta(im, U, f):
    c = Image.new('RGBA', (im.width * 3, im.height * 3)); f(ImageDraw.Draw(c), U * 3); return Image.alpha_composite(im, c.resize(im.size, Image.LANCZOS))
def trazo(d, e, q, g, c):
    q = np.array(q, float).reshape(-1, 2) * e; r = g / 2 * e
    for a, b in zip(q[:-1], q[1:]):
        for t in np.linspace(0, 1, 40): x, y = a + (b - a) * t; d.ellipse([x - r, y - r, x + r, y + r], fill=c)
def ojo(d, e, x, y, r):
    """Ojo de vidrio de muñeco: iris verde, pupila y dos brillos."""
    for k, c in ((1.16, (28, 20, 18, 255)), (1, (122, 168, 40, 255)), (.86, (176, 214, 74, 255)), (.62, (206, 232, 116, 255))): d.ellipse([(x - r * k) * e, (y - r * k + (1 - k) * r * .4) * e, (x + r * k) * e, (y + r * k + (1 - k) * r * .4) * e], fill=c)
    d.ellipse([(x - r * .6) * e, (y - r * .8) * e, (x + r * .6) * e, (y + r * .8) * e], fill=(20, 14, 14, 255))
    d.ellipse([(x + r * .1) * e, (y - r * .72) * e, (x + r * .56) * e, (y - r * .26) * e], fill=(255, 255, 255, 245)); d.ellipse([(x - r * .5) * e, (y + r * .3) * e, (x - r * .26) * e, (y + r * .54) * e], fill=(255, 255, 255, 170))
T = (52, 36, 34, 255)
def cara(x, y, k, feliz):
    def f(d, e):
        for q in (-1, 1):
            if feliz: trazo(d, e, [(x + k * (q * 24 + 10.5 * np.cos(a)), y + k * (8 - 9.5 * np.sin(a))) for a in np.linspace(.25, np.pi - .25, 14)], 3.6 * k, T)
            else: ojo(d, e, x + q * 24 * k, y + 2 * k, 12 * k)
            for a, b in ((21, 17), (25.5, 28)): trazo(d, e, [(x + q * 40 * k, y + a * k), (x + q * 66 * k, y + b * k)], 1.1 * k, (255, 250, 240, 215))
        d.polygon([(p[0] * e, p[1] * e) for p in ((x - 7 * k, y + 13 * k), (x + 7 * k, y + 13 * k), (x, y + 20.5 * k))], fill=(222, 104, 122, 255))
        trazo(d, e, bez([x, y + 20 * k, x - 1 * k, y + 29 * k, x - 10 * k, y + 29 * k, x - 13 * k, y + 24 * k], 14), 2.4 * k, T); trazo(d, e, bez([x, y + 20 * k, x + 1 * k, y + 29 * k, x + 10 * k, y + 29 * k, x + 13 * k, y + 24 * k], 14), 2.4 * k, T)
    return lambda im, U: pinta(im, U, f)

h = Hoja(200, 300, 3)
cola = np.concatenate([bez([122, 236, 190, 250, 192, 196, 170, 164])]); capa('cola', h, [(h.linea(cola, 21), 10, 9, 0, O, [(h.eli(171, 168, 16, 18), N)])], cx=100)
brazo = lambda q: h.linea([(100 + q * 33, 130), (100 + q * 56, 166), (100 + q * 64, 206)], 25)
tronco = h.pol(np.concatenate([bez([70, 108, 54, 150, 52, 200, 58, 236]), bez([58, 236, 74, 254, 126, 254, 142, 236]), bez([142, 236, 148, 200, 146, 150, 130, 108])]))
pierna = lambda q: h.linea([(100 + q * 24, 222), (100 + q * 25, 276)], 31)
capa('cuerpo', h, [(pierna(-1), 14, 11, 0, B, [(h.eli(62, 262, 14, 15), O)]), (pierna(1), 14, 11, 0, B, [(h.eli(140, 240, 18, 14), N)]), (tronco, 34, 24, 2, B, [(h.eli(144, 176, 26, 34, .2), O), (h.eli(62, 216, 22, 22), N)]), (brazo(-1), 12, 10, 14, B, [(h.eli(52, 158, 16, 14), N)]), (brazo(1), 12, 10, 14, O, [(h.eli(164, 206, 18, 16), B)])], cx=100)
capa('pies', h, [(h.eli(100 + q * 28, 284, 21, 13), 12, 10, 0, B, []) for q in (-1, 1)], cx=100)
ore = lambda q: h.linea([(100 + q * 20, 34), (100 + q * 42, 14), (100 + q * 48, 48), (100 + q * 20, 34)], 13) | h.pol([100 + q * 18, 40, 100 + q * 43, 10, 100 + q * 50, 58])
oin = lambda q: h.pol([100 + q * 30, 42, 100 + q * 41, 20, 100 + q * 45, 52])
cab = h.eli(100, 74, 57, 47); testa = [(ore(-1), 7, 7, 0, N, [(oin(-1), R)]), (ore(1), 7, 7, 0, O, [(oin(1), R)]), (cab, 38, 30, 0, B, [(h.eli(54, 40, 38, 27, .3), N), (h.eli(150, 46, 34, 30), O)])]
for n, f in (('cabeza', False), ('feliz', True)): capa(n, h, testa, cara(100, 74, 1, f), cx=100)
# Enrollada, vista desde arriba.
e = Hoja(88, 72, 7)
lomo = e.eli(48, 34, 33, 25, .06); rabo = e.linea(np.concatenate([bez([76, 40, 78, 66, 46, 68, 32, 58])]), 11)
def bola(n, feliz): capa(n, e, [(lomo, 22, 13, 0, B, [(e.eli(64, 22, 19, 14, .5), O), (e.eli(42, 11, 15, 10, -.2), N), (e.eli(74, 48, 13, 10), N)]), (rabo, 5, 5, 9, O, [(e.eli(32, 58, 9, 9), N)]), *[(e.linea([(26 + q * 6, 27), (26 + q * 12, 18), (26 + q * 14, 30), (26 + q * 6, 27)], 5), 3, 3, 10, t, []) for q, t in ((-1, N), (1, O))], (e.eli(26, 38, 17.5, 14.5), 12, 9, 10, B, [(e.eli(12, 28, 12, 9, .4), N), (e.eli(40, 28, 10, 9), O)])], cara(26, 38, .3, feliz), alto=.9, cx=26, ca=2.6)
bola('dormida', True); bola('despierta', False)
# Carrete: madera torneada, y aparte el hilo enrollado, sin color.
c = Hoja(80, 112, 4); yy, xx = np.mgrid[0:c.H, 0:c.W].astype(np.float32); X, Y = xx / 4 - 40, yy / 4 - 56
cil = lambda r: np.sqrt(np.clip(r * r - X * X, 0, None))
def carrete():
    a = np.abs(Y); disco = 36 - 3.2 * np.clip((np.abs(a - 43.5) - 3.6) / 2.9, 0, 1) ** 2 * 2.2; r = np.where(a > 37, np.where(a <= 50, disco, 0), 13 + np.clip((a - 32) / 5, 0, 1) ** 2 * 6); den = np.abs(X) < r - .2
    rng = np.random.default_rng(3); veta = suave(rng.random((c.H, c.W)), (1.2, 26)); veta = (veta - veta.mean()) / veta.std()
    ilumina((cil(r) * .8).astype(np.float32), den, 4, f'{D}/_madera.png'); L = np.asarray(Image.open(f'{D}/_madera.png')).astype(float); luz = np.clip(L[..., 0] / 255 + veta * .022 - np.where(np.abs(a - 43.5) < .5, .10, 0), 0, 1)
    Image.fromarray(np.concatenate([tinte(luz, np.broadcast_to(np.array(MADERA), (c.H, c.W, 3, 3))), L[..., 3:]], -1).clip(0, 255).astype('uint8'), 'RGBA').save(f'{D}/g-madera.png')
    P = 6.0; v = np.mod(Y / P + X * .012, 1) * 2 - 1; lado = np.sqrt(np.clip(1 - v ** 2, 0, 1)); tor = np.sin((X * .16 + Y / P * 1.2) * 2 * np.pi) * .22
    ilumina((cil(32) * .7 + lado * 2.6 + tor * lado).astype(np.float32), np.abs(X) < 31.5, 4, f'{D}/g-hilo.png')
if not quiero or 'carrete' in quiero: carrete(); print('carrete')

# Caja de regalo, con listón. La tapa va aparte para que salte.
ROJO, ORO = [[hexa(x) for x in q] for q in (('#e2382d', '#8a1512', '#ff8f7c'), ('#ffc22e', '#b06c00', '#ffe9a0'))]
j = Hoja(100, 60, 5); capa('caja', j, [(j.pol([9, 2, 91, 2, 87, 56, 13, 56]), 7, 9, 0, ROJO, []), (j.pol([43, 0, 57, 0, 56, 58, 44, 58]), 3, 2.4, 9, ORO, [])], cx=50, ca=3.6, alto=1.5)
t = Hoja(100, 56, 5); lazo = lambda q: t.linea(np.concatenate([bez([50, 30, 50 + q * 12, 2, 50 + q * 36, 2, 50 + q * 30, 20]), bez([50 + q * 30, 20, 50 + q * 26, 30, 50 + q * 14, 32, 50, 30])]), 7)
capa('tapa', t, [(t.pol([4, 32, 96, 32, 96, 53, 4, 53]), 7, 9, 0, ROJO, []), (t.pol([43, 32, 57, 32, 57, 54, 43, 54]), 3, 2.4, 8, ORO, []), (lazo(-1), 3.5, 5, 12, ORO, []), (lazo(1), 3.5, 5, 12, ORO, []), (t.eli(50, 29, 7, 6), 5, 5, 16, ORO, [])], cx=50, ca=3.6, alto=1.5)
