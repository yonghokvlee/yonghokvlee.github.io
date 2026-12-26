# Texturas propias del juego: nogal, piedras y losetas. Uso: python3 scripts/3d/texturas.py www/piso
import sys, math, random; import numpy as np; from PIL import Image, ImageDraw, ImageFilter
S = sys.argv[1]; R = np.random.default_rng(7)
def rej(n): return R.random((n, n, n)).astype('f4')
def ruido(G, x, y, z): # ruido de valor en 3D, suave y repetible
    n = G.shape[0]; X = [np.floor(v).astype(int) for v in (x, y, z)]; f = [v - i for v, i in zip((x, y, z), X)]; f = [t * t * (3 - 2 * t) for t in f]; o = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1): o = o + G[(X[0] + a) % n, (X[1] + b) % n, (X[2] + c) % n] * (f[0] if a else 1 - f[0]) * (f[1] if b else 1 - f[1]) * (f[2] if c else 1 - f[2])
    return o
G = rej(64)
def fbm(x, y, z, o=5): return sum(ruido(G, x * 2 ** i + 7 * i, y * 2 ** i + 3 * i, z * 2 ** i) * .5 ** (i + 1) for i in range(o)) / (1 - .5 ** o)
h = lambda c: np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], 'f4')
def rampa(t, cs):
    p = np.linspace(0, 1, len(cs)); return np.stack([np.interp(t, p, [h(c)[k] for c in cs]) for k in range(3)], -1)
def guarda(a, n, q=86): Image.fromarray(np.clip(a, 0, 255).astype('u1')).save(f'{S}/{n}.webp', quality=q)
def madera(n, cs, tablas=4, N=1024): # tablas cortadas de un tronco: anillos vistos de lado, poros y brillo
    y, x = np.mgrid[0:N, 0:N].astype('f4') / N; o = np.zeros((N, N, 3), 'f4')
    for k in range(tablas):
        u = x * tablas - k; m = (u >= 0) & (u < 1); X = (u[m] - .5) * 1.5 + R.uniform(-.5, .5); Y = y[m] * 6 + k * 9.3; Z = R.uniform(.5, 1.3)
        q = fbm(X * .8 + k * 5, Y * .22, 0 * X + k, 4); d = np.hypot(X + (q - .5) * 1.1, Z + (fbm(X * .5, Y * .13, 0 * X + 9 + k, 3) - .5) * .9); a = (d * 11) % 1
        an = np.where(a < .82, a / .82, (1 - a) / .18) ** 1.6; fib = fbm(X * 60, Y * 1.3, 0 * X + k, 3); poro = (ruido(G, X * 95, Y * 5 + k, 0 * X) > .8) * (.35 + .65 * an)
        t = .22 + .34 * (1 - an) + .3 * (fib - .5) + .5 * (q - .5) + R.uniform(-.05, .05); c = rampa(np.clip(t, 0, 1), cs) * (1 - .32 * poro)[:, None]
        b = np.minimum(u[m], 1 - u[m]); c *= np.clip(.35 + b * 90, 0, 1)[:, None] ** .6; o[m] = c
    guarda(o, n)
madera('arce', ['#D9AE74', '#C99A5E', '#B78449', '#9A6A36']); madera('canto', ['#5A3420', '#40230F', '#2A160B'], 1, 512)
def piedra(n, cs, esc=1.5, tor=1.4, veta=None, fv=.5): # se calcula sobre la esfera para que no haya costura
    H, W = 256, 512; v, u = np.mgrid[0:H, 0:W].astype('f4'); a = u / W * 2 * math.pi; b = v / (H - 1) * math.pi; x, y, z = np.sin(b) * np.cos(a) * esc + 9, np.cos(b) * esc * .6 + 9, np.sin(b) * np.sin(a) * esc + 9
    q = fbm(x, y, z); w = fbm(x + q * tor, y + 4, z - q * tor, 6); c = rampa(np.clip((w - .28) / .44, 0, 1), cs)
    if veta: k = np.clip(1 - np.abs(fbm(x * .9 + 3, y, z + q, 5) - .5) * 34, 0, 1)[..., None] * fv; c = c * (1 - k) + h(veta) * k
    guarda(c, n, 90)
def concha(n): # almeja: rayitas de crecimiento paralelas, casi blancas
    H, W = 256, 512; v, u = np.mgrid[0:H, 0:W].astype('f4'); a = u / W * 2 * math.pi; b = v / (H - 1) * math.pi; x, y, z = np.sin(b) * np.cos(a), np.cos(b), np.sin(b) * np.sin(a)
    q = fbm(x * 1.2 + 9, y + 9, z * 1.2 + 9, 3); l = .5 + .5 * np.sin((x * 1.0 + z * .25 + (q - .5) * .55) * 34); c = rampa(np.clip(.62 + .38 * (1 - l ** 5), 0, 1), ['#D8D0BF', '#EFE9DC', '#FAF6EC']); guarda(c, n, 90)
concha('concha')
piedra('pizarra', ['#1B1E22', '#23272C', '#2C3137'], 3.2, .5)
piedra('rosa', ['#D9AFA2', '#E8C9BD', '#F3DDD3'], 1.2, 1.3, '#C98F80', .35)
piedra('granito', ['#8E9290', '#B3B5B0', '#CFCFC8'], 9, .2, '#6F7473', .3)
piedra('bruma', ['#9FB4BD', '#BACBD1', '#D6E1E3'], 1.2, 1.3, '#F3F7F6', .4)
def losetas(n=256, K=4, C=('#DACDB4', '#5F7F7C', '#B27663', '#C9A76E')):
    random.seed(4); N = n * K; a = Image.new('RGB', (N, N), C[0]); d = ImageDraw.Draw(a); c = N / 2
    for x, y in ((0, 0), (N, 0), (0, N), (N, N)):
        for r, k in ((.44, 1), (.375, 0), (.33, 2), (.2, 0), (.14, 3)): d.ellipse([x - r * N, y - r * N, x + r * N, y + r * N], fill=C[k])
    for i in range(8):
        t = i * math.pi / 4; L = .33 if i % 2 == 0 else .25; w = .075; P = [(.05 + (L - .05) * j / 12, w * math.sin(j / 12 * math.pi)) for j in range(13)]; P += [(p, -q) for p, q in P[::-1]]; d.polygon([(c + N * (math.cos(t) * p - math.sin(t) * q), c + N * (math.sin(t) * p + math.cos(t) * q)) for p, q in P], fill=C[1 if i % 2 == 0 else 2])
    d.ellipse([c - .07 * N, c - .07 * N, c + .07 * N, c + .07 * N], fill=C[3]); l = a.resize((n, n), Image.LANCZOS); o = Image.new('RGB', (n * 4, n * 4))
    for y in range(4):
        for x in range(4): f = random.uniform(.88, 1.03); o.paste(l.rotate(90 * random.randrange(4)).point(lambda v: int(min(255, v * f))), (x * n, y * n))
    d = ImageDraw.Draw(o)
    for i in range(0, 4 * n + 1, n): d.line([(i, 0), (i, 4 * n)], fill='#8D8068', width=4); d.line([(0, i), (4 * n, i)], fill='#8D8068', width=4)
    g = np.asarray(o.filter(ImageFilter.GaussianBlur(1.6)), 'f4'); y, x = np.mgrid[0:4 * n, 0:4 * n].astype('f4') / (4 * n) * 32; g = g * (.84 + .3 * fbm(x, y, x * 0, 5))[..., None]; m = g.mean((0, 1)); guarda(m + (g - m) * .62, 'losetas', 80)
losetas()
def lisas(nombre, cs, n=256, junta='#6b5847', fuerza=.3): # barro cocido y damero, loseta por loseta
    N = 4 * n; o = np.zeros((N, N, 3), 'f4'); y, x = np.mgrid[0:n, 0:n].astype('f4') / n
    for j in range(4):
        for i in range(4):
            q = fbm(x * 5 + i * 9, y * 5 + j * 7, x * 0 + i + j * 4, 5); w = fbm(x * 1.4 + i * 3, y * 1.4 + j * 5, x * 0 + 3, 3); c = h(cs[(i + j) % len(cs)]); b = np.minimum(np.minimum(x, 1 - x), np.minimum(y, 1 - y)); t = np.clip(b * 60 - .5, 0, 1)[..., None]
            o[j * n:(j + 1) * n, i * n:(i + 1) * n] = (c * (1 + fuerza * (q - .5) + fuerza * (w - .5) + R.uniform(-.06, .06))[..., None] * (.86 + .14 * np.clip(b * 14, 0, 1)[..., None])) * t + h(junta) * (1 - t)
    guarda(o, nombre, 80)
lisas('barro', ['#A8623F', '#B06B46', '#9F5B3B'], fuerza=.42); lisas('damero', ['#CFC3AC', '#5A6660'], junta='#4b4840')
