"""Teje cada prenda en 3D: relieve de puntos con numpy, luz con Blender (Cycles).
Uso: python3 teje.py <carpeta> [prenda...]   Lee piezas.json, deja <prenda>-luz.png y <prenda>-mapa.png."""
import sys, json, base64, numpy as np
from PIL import Image
from patrones import PATRON, pinta
from luz import ilumina
from scipy.ndimage import distance_transform_edt as dist, gaussian_filter as suave
D, N = sys.argv[1], 640; U = N / 106; quiero = sys.argv[2:]
CA, FI = 3.0, 2.45  # ancho de la columna y alto de la vuelta, en unidades de la caja de 100
lee = lambda s: np.frombuffer(base64.b64decode(s), np.uint8).reshape(N, N).astype(np.float32) / 255
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32); X, Y = (xx + .5) / U - 3, (yy + .5) / U - 2

def puntos():
    """Punto derecho: dos hebras que bajan hacia el centro de cada columna."""
    q = (X - 50) / CA + .5; c = np.floor(q); u = (q - c) * 2 - 1; a = np.abs(u); fase = Y / FI + a * .95; fila = np.floor(fase); v = fase - fila
    lado = np.sqrt(np.clip(1 - ((a - .5) / .53) ** 2, 0, 1)); largo = np.clip(1 - np.abs(v * 2 - 1) ** 3, 0, 1) ** .55
    torcido = .10 * np.sin((v * 3 + (a - .5) * 2.2) * 2 * np.pi)
    return c, fila, lado * (.35 + .65 * largo) + torcido * lado * largo

def prenda(p):
    s = lee(p['s']); dentro = s > .5; c, fila, h = puntos(); rng = np.random.default_rng(7)
    # Cada punto es de un solo color: se mira la pieza que hay en su centro.
    cx = np.clip((c * CA + 53) * U, 0, N - 1).astype(int); cy = np.clip(((fila + .05) * FI + 2) * U, 0, N - 1).astype(int)
    zonas = [lee(z)[cy, cx] > .5 for z in p['z']]; pelos = [k for k, t in enumerate(p['tipo']) if t == 2]
    for k in pelos: zonas[k] = lee(p['z'][k]) > .5  # el pelo no sigue la cuadrícula
    col, alza = pinta(PATRON[p['id']], zonas, c.astype(int), fila.astype(int), FI, np); tipo = np.zeros((N, N), int); alto = np.zeros((N, N), np.float32)
    for k, t in enumerate(p['tipo']):
        if t: tipo[zonas[k]] = t
    for m in alza: alto = np.where(m, np.sqrt(np.clip(1 - (1 - np.clip(dist(m) / U / 2.6, 0, 1)) ** 2, 0, 1)) * .9 + alto * .4, alto)
    d = dist(dentro) / U; bulto = np.sqrt(np.clip(1 - (1 - np.clip(d / 13, 0, 1)) ** 2, 0, 1)) * 8.5
    f = suave(lee(p['f']), 1.5 * U); f = f / (f.max() + 1e-6); l = suave(lee(p['c']), .45 * U); l = l / (l.max() + 1e-6)
    canal = np.where(np.mod(c, 2) == 0, 0, -1.5) * (tipo == 1)
    pelo = suave(rng.random((N, N)).astype(np.float32), 1.1); pelo = (pelo - pelo.mean()) / pelo.std() * .55 + suave(rng.random((N, N)).astype(np.float32), 6) * 22 - 11
    H = bulto + suave(alto, 2) - 1.5 * f - 1.1 * l + np.where(tipo == 2, pelo, h * 1.25 + suave(canal, 1.6))
    return dentro, col, c, fila, H.astype(np.float32), d

for p in json.load(open(D + '/piezas.json')):
    if quiero and p['id'] not in quiero: continue
    dentro, col, c, fila, H, d = prenda(p); ilumina(H, dentro, U, f"{D}/{p['id']}-luz.png")
    # Mapa: R = color de la pieza; G = turno del punto dentro de su color (se teje de abajo hacia arriba).
    clave = (fila.astype(int) + 5) * 100 + c.astype(int) + 40; turno = np.zeros((N, N), np.uint8)
    for k in range(8):
        m = (col == k) & dentro
        if not m.any(): print(p['id'], 'sin color', k); continue
        fs = np.unique(clave[m]); fs = sorted(fs, key=lambda q: (-(q // 100), (q % 100) if (q // 100) % 2 else -(q % 100))); r = {a: int(1 + 253 * n / max(1, len(fs) - 1)) for n, a in enumerate(fs)}
        if len(fs) < 12: print(p['id'], 'color', k, 'solo', len(fs), 'puntos')
        u, inv = np.unique(clave[m], return_inverse=True); turno[m] = np.array([r[a] for a in u], np.uint8)[inv]
    Image.fromarray(np.stack([(col * 30).astype(np.uint8), turno, np.where(dentro, 255, 0).astype(np.uint8)], -1)).save(f"{D}/{p['id']}-mapa.png")
