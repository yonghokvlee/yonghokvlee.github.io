"""Las prendas y accesorios de Dedal, puestos sobre su cuerpo. Colores por número: los pone el nivel."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from motor import *
import motor
from gata import BRAZO, CZ
COR = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...']
CHICO = ['##.##', '#####', '.###.', '..#..']
FLOR = ['.##.##.', '.##.##.', '#.###.#', '#######', '#.###.#', '.##.##.', '.##.##.']
ZIG = ['#.....', '##...#', '.##.##', '..###.', '...#..']
GOTA = ['#...', '....', '..#.']
FI = PUNTO * 0.86

def tejido(z0, R, base, franjas=(), motivos=(), extra=None):
    """Dibujo por vueltas desde z0: franjas (desde, hasta, color) y motivos (dibujo, vuelta, color, cada, corre)."""
    def f(x, y, z):
        v = np.floor((z0 - z) / FI + 1e-3).astype(int); u = np.floor(np.arctan2(x, -y) * R / PUNTO + 0.5).astype(int); c = np.full(x.shape, base)
        for a, b, k in franjas: c = np.where((v >= a) & (v < b), k, c)
        for t, a, k, cada, corre in motivos:
            A = np.array([[q == '#' for q in r] for r in t]); r = v - a; w = np.mod(u + len(t[0]) // 2 + corre, cada); ok = (r >= 0) & (r < len(t)) & (w < len(t[0])); c = np.where(ok & A[np.clip(r, 0, len(t) - 1), np.clip(w, 0, len(t[0]) - 1)], k, c)
        return extra(x, y, z, c) if extra else c
    return (f, None)
def manga(l, hasta, col, puno):
    p = np.array(BRAZO(l)); q = [p[0], p[0] + (p[1] - p[0]) * min(1, hasta * 2)] + ([p[1] + (p[2] - p[1]) * (hasta * 2 - 1)] if hasta > 0.5 else [])
    d = q[-1] - q[-2]; d /= np.linalg.norm(d); fin = q[-1]; tubo(q, [0.27, 0.27, 0.265][:len(q)], col); tubo([fin + d * 0.08, fin + d * 0.17], 0.275, puno)
def boton(x, y, z, col, r=0.06): bola(r, r * 0.45, r, col, st=0.05, alto=0, pos=(x, y, z), mat='liso')
def pie(l): return np.array((l * 0.36, -0.22, 0.2))

def gira(antes, centro, g):
    """Da vuelta sobre su sitio a lo que se hizo después de `antes`."""
    from mathutils import Matrix; m = Matrix.Translation(centro) @ Matrix.Rotation(np.radians(g), 4, 'Z') @ Matrix.Translation(-np.array(centro))
    for o in bpy.data.objects:
        if o.name not in antes: o.matrix_world = m @ o.matrix_world
def nombres(): return {o.name for o in bpy.data.objects}

def manga_sola(l, hasta, col, puno):
    """Manga abierta hacia el lado, para que la prenda sola se reconozca."""
    a, b = np.array((l * 0.46, 0, 1.2)), np.array(hasta) * (l, 1, 1); d = (b - a) / np.linalg.norm(b - a); tubo([a, b], [0.27, 0.27], col); tubo([b + d * 0.12, b + d * 0.22], 0.285, puno)
def camisa(solo):
    torno([(0.3, 1.5), (0.44, 1.47), (0.62, 1.28), (0.72, 1.0), (0.79, 0.72), (0.8, 0.5), (0.78 + 0.03 * solo, 0.4 - 0.25 * solo)], tejido(1.5, 0.76, 0, [(0, 2, 2), (5, 6, 5), (6, 13, 3), (13, 14, 5), (17, 19, 1)], [(COR, 7 - 0, 4, 9, 0), (GOTA, 14, 6, 4, 0)]), sy=0.87)
    for l in (-1, 1): manga_sola(l, (0.92, 0, 0.98), 1, 2) if solo else manga(l, 0.42, 1, 2)
def chaqueta(solo):
    torno([(0.3, 1.5), (0.44, 1.47), (0.62, 1.28), (0.73, 1.0), (0.81, 0.7), (0.83, 0.42), (0.8 + 0.03 * solo, 0.3 - 0.2 * solo)], tejido(1.5, 0.78, 0, [(6, 11, 6), (19, 21, 3)], [(ZIG, 6, 7, 6, 0)]), sy=0.89)
    for l in (-1, 1): manga_sola(l, (1.12, 0, 0.5), 1, 3) if solo else manga(l, 0.86, 1, 3); cojin([(-0.02, 0), (l * 0.32, 0.1), (l * 0.4, -0.06), (l * 0.2, -0.24), (l * 0.03, -0.13)], 0.06, 2, T=rot(-26, 0, l * 20), pos=(l * 0.02, -0.68, 1.27), st=0.08)
    for z in (1.02, 0.82, 0.62, 0.44): boton(0, -0.89 * np.interp(z, [0.42, 0.7, 1.0, 1.28], [0.83, 0.81, 0.73, 0.62]) - 0.055, z, 5, 0.065)
def vestido(solo):
    torno([(0.3, 1.5), (0.44, 1.47), (0.62, 1.28), (0.7, 1.05), (0.72, 0.95)], tejido(1.5, 0.7, 1, [(0, 2, 5)], [(GOTA, 3, 5, 4, 0)]), sy=0.87); anillo(0.7, 0.62, 0.07, 2, pos=(0, 0, 0.93))
    torno([(0.7, 0.95), (0.8, 0.84), (0.98, 0.58), (1.1, 0.34), (1.1, 0.28)], tejido(0.95, 0.95, 0, [(6, 7, 4), (8, 10, 3)], [(CHICO, 1, 6, 7, 0)]), sy=0.87, onda=(0.05, 11))
    for l in (-1, 1): bola(0.31, 0.3, 0.27, 1, pos=(l * 0.52, -0.1, 1.2), T=rot(0, l * 25, 0))
def falda(solo):
    torno([(0.7, 1.0), (0.78, 0.88), (0.98, 0.58), (1.12, 0.32), (1.12, 0.26)], tejido(1.0, 0.95, 0, [(1, 2, 4), (7, 10, 3)], [(CHICO, 3, 5, 7, 0)]), sy=0.87, onda=(0.06, 11)); anillo(0.7, 0.62, 0.085, 1, pos=(0, 0, 0.99)); boton(0, -0.72, 0.99, 2)
def pantalon(solo):
    def parche(x, y, z, c): return np.where((abs(x + 0.42) < 0.2) & (y < 0) & (abs(z - 0.5) < 0.12), 4, c)
    if solo:
        torno([(0.72, 0.98), (0.75, 0.86), (0.79, 0.62), (0.76, 0.42), (0.5, 0.3)], tejido(0.98, 0.76, 0, [], [(GOTA, 3, 5, 5, 0)], parche), sy=0.8); anillo(0.71, 0.57, 0.08, 1, pos=(0, 0, 0.96)); boton(0, -0.66, 0.96, 3)
        for l in (-1, 1): torno([(0.34, 0.62), (0.4, 0.4), (0.4, 0), (0.42, -0.42)], tejido(0.62, 0.4, 0, [], [(GOTA, 5, 5, 5, 0)]), pos=(l * 0.4, 0, 0), T=rot(0, l * -4, 0)); anillo(0.42, 0.42, 0.085, 2, pos=(l * 0.43, 0, -0.42))
        return
    torno([(0.72, 0.98), (0.75, 0.86), (0.78, 0.62), (0.74, 0.42), (0.5, 0.3)], tejido(0.98, 0.76, 0, [], [(GOTA, 3, 5, 5, 0)], parche), sy=0.88); anillo(0.71, 0.63, 0.08, 1, pos=(0, 0, 0.96))
    for l in (-1, 1): torno([(0.3, 0.52), (0.36, 0.42), (0.37, 0.28)], 0, sy=1.05, pos=(l * 0.37, -0.16, 0)); anillo(0.35, 0.37, 0.07, 2, pos=(l * 0.37, -0.16, 0.27))
    boton(0, -0.72, 0.96, 3)
def calcetin(solo):
    if solo:
        for l in (-1, 1):
            tubo([(l * 0.42, 0, 1.0), (l * 0.42, 0, 0.5), (l * 0.55, -0.05, 0.12), (l * 1.0, -0.1, 0.02)], [0.27, 0.27, 0.31, 0.27], (lambda x, y, z: np.where(abs(x) > 1.0, 2, np.where(z > 0.5, np.where(np.mod(np.floor(z / FI), 5) < 2, 4, 0), np.where((abs(x) < 0.36) & (z < 0.2), 2, np.where(np.mod(np.floor(abs(x) / FI), 4) == 0, 5, 0)))), None)); anillo(0.27, 0.27, 0.085, 1, pos=(l * 0.42, 0, 1.06))
        return
    for l in (-1, 1):
        p = pie(l) + np.array((l * 0.06, 0, 0)) * bool(solo); bola(0.335, 0.42, 0.27, (lambda x, y, z: np.where(y < -0.24, 2, np.where(np.mod(np.floor(z / FI), 4) == 0, 5, 0)), None), p=1.15, pos=p); torno([(0.29, 0.42), (0.3, 0.3), (0.31, 0.12)], tejido(0.42, 0.3, 4, [], [(GOTA, 0, 5, 4, 0)]), pos=p + np.array((0, 0.07, 0))); anillo(0.28, 0.28, 0.075, 1, pos=p + np.array((0, 0.07, 0.4)))
def tenis(solo):
    for l in (-1, 1):
        n0 = nombres(); p = pie(l) + np.array((l * 0.3, 0, 0)) * bool(solo); bola(0.34, 0.43, 0.28, (lambda x, y, z: np.where(y < -0.25, 5, 0), None), p=1.15, pos=p); torno([(0.27, 0.36), (0.3, 0.22), (0.31, 0.1)], 1, pos=p + np.array((0, 0.09, 0))); anillo(0.27, 0.27, 0.06, 2, pos=p + np.array((0, 0.09, 0.35)))
        torno([(0.9, 0.05), (1, 0), (1, -0.06), (0.9, -0.1)], 1, sx=0.38, sy=0.47, pos=p + np.array((0, 0, -0.17)))
        for k in range(3): hebra([(-0.12, -0.2 - k * 0.075, 0.29 - k * 0.055), (0, -0.24 - k * 0.075, 0.32 - k * 0.06), (0.12, -0.2 - k * 0.075, 0.29 - k * 0.055)], 0.026, 5, pos=p)
        if solo: gira(n0, p, l * 52)
def miton(solo):
    for l in (-1, 1):
        p = np.array(BRAZO(l)[2]) - np.array((l * 0.36, 0, 0)) * bool(solo); T = rot(0, l * 8, 0); bola(0.285, 0.28, 0.29, tejido(0.29, 0.28, 0, [(0, 1, 3)], [(CHICO, 2, 4, 8, 0)]), pos=p, T=T); bola(0.11, 0.12, 0.16, 2, pos=p + np.array((-l * 0.24, -0.08, 0.06)), T=rot(0, l * -30, 0)); anillo(0.235, 0.235, 0.075, 1, pos=p + np.array((-l * 0.05, 0.05, 0.24)), T=rot(10, l * 14, 0))
def gorra(solo):
    p = (0, 0.02, CZ + 0.02); torno([(0.02, 1.24), (0.38, 1.18), (0.76, 0.96), (0.98, 0.66), (1.06, 0.36)], tejido(1.24, 1.0, 0, [(4, 5, 5), (5, 10, 3), (10, 11, 5)], [(ZIG, 5, 4, 6, 0)]), sy=0.88, pos=p); anillo(1.03, 0.9, 0.135, 1, pos=(0, 0.02, CZ + 0.42), T=rot(-5, 0, 0)); bola(0.24, 0.24, 0.24, 2, st=0.07, alto=1.5, pos=(0, 0.02, CZ + 1.4))
def bufanda(solo):
    r = lambda x, y, z: np.mod(np.floor(np.arctan2(x, -y) * 5), 3).astype(int) % 2 * 4
    anillo(0.62, 0.62, 0.17, (r, None), pos=(0, -0.03, 1.36), T=rot(-4, 0, 0)); c = (lambda x, y, z: np.floor((1.3 - z) / FI / 2).astype(int) % 4, None)
    cojin([(-0.15, 0), (0.15, 0), (0.19, -0.66 - 0.6 * solo), (-0.17, -0.66 - 0.6 * solo)], 0.1, (lambda x, y, z: np.floor(-z / FI / 2).astype(int) % 4, None), T=rot(4, 0, 12), pos=(0.24, -0.72, 1.32)); cojin([(-0.14, 0), (0.14, 0), (0.17, -0.42 - 0.55 * solo), (-0.16, -0.42 - 0.55 * solo)], 0.09, (lambda x, y, z: np.floor(-z / FI / 2).astype(int) % 4, None), T=rot(4, 0, 22), pos=(0.4, -0.64, 1.32)); bola(0.17, 0.14, 0.15, 0, pos=(0.27, -0.7, 1.32))
def delantal(solo):
    f = lambda w: np.where(w < 0.36, 34, np.where(w < 0.44, 34 + (w - 0.36) * 500, 78))
    torno([(0.58, 1.33), (0.7, 1.05), (0.79, 0.75), (0.82, 0.5), (0.85, 0.32)], tejido(1.33, 0.8, 0, [(0, 1, 3), (8, 9, 5), (12, 13, 4)], [(COR, 1, 6, 40, 0), (GOTA, 9, 1, 4, 0)]), sy=0.88, quita=lambda a, w: abs(frente(a)) > f(w))
    for l in (-1, 1): hebra([(l * 0.3, -0.5, 1.3), (l * 0.36, -0.38, 1.44), (l * 0.3, -0.1, 1.52)], 0.06, 2)
    anillo(0.79, 0.7, 0.05, 2, pos=(0, 0, 0.8), desde=70, hasta=290)
def mochila(solo):
    bola(1.2, 0.4, 0.84, tejido(0.78, 0.9, 0, [(0, 7, 2), (7, 8, 5)], [(ZIG, 2, 3, 6, 0)]), p=1.7, pos=(0, 0.75, 0.92))
    if solo: cojin([(-0.5, -0.36), (0.5, -0.36), (0.5, 0.1), (-0.5, 0.1)], 0.12, 1, pos=(0, 0.4, 0.75)); cojin([(-0.5, 0.04), (0.5, 0.04), (0.44, -0.1), (-0.44, -0.1)], 0.13, 3, pos=(0, 0.37, 0.78)); boton(0, 0.2, 0.68, 4, 0.07); hebra([(-0.2, 0.6, 1.66), (0, 0.6, 1.88), (0.2, 0.6, 1.66)], 0.06, 4)
def mono(solo):
    for l in (-1, 1): bola(0.3, 0.17, 0.25, (lambda x, y, z: np.where((np.floor(x / PUNTO) % 4 == 0) & (np.floor(z / FI) % 4 == 0), 1, 0), None), T=rot(-6, l * 14 - 10, 0), pos=(0.42 + l * 0.29, -0.44, 2.86 + l * 0.05))
    bola(0.12, 0.13, 0.14, 1, pos=(0.42, -0.58, 2.86))
def lentes(solo):
    for l in (-1, 1): anillo(0.27, 0.27, 0.045, 0, pos=(l * 0.5, -0.99, CZ - 0.12), T=rot(90, 0, l * 10), st=0.075)
    hebra([(-0.24, -1.05, CZ - 0.08), (0, -1.1, CZ - 0.03), (0.24, -1.05, CZ - 0.08)], 0.04, 1)
def corona(solo):
    T = rot(-4, 6, 0); p = np.array((0, -0.05, CZ + 0.82)); torno([(0.5, 0.2), (0.49, 0.1), (0.5, 0)], 0, pos=p, T=T); anillo(0.5, 0.5, 0.08, 1, pos=p, T=T)
    for k in range(7): a = np.radians(k * 360 / 7); q = np.array((0.5 * np.sin(a), -0.5 * np.cos(a), 0.16)); torno([(0.02, 0.32), (0.09, 0.18), (0.2, 0), (0.2, -0.06)], 0, sy=0.45, pos=p + T @ q, T=T @ rot(0, 0, k * 360 / 7)); bola(0.085, 0.085, 0.085, 1, st=0.06, pos=p + T @ (q + np.array((0, 0, 0.34))))
def alas(solo):
    for l in (-1, 1):
        E = lambda q: [(l * x * 1.3, z * 1.3) for x, z in q]
        cojin(E([(0, 0), (0.2, 0.42), (0.55, 0.7), (0.86, 0.72), (1.02, 0.52), (1.0, 0.26), (0.74, 0.02), (0.36, -0.08)]), 0.18, (lambda x, y, z: np.where((x * l - 0.86) ** 2 + (z - 0.56) ** 2 < 0.07, 1, 0), None), pos=(l * (0.5 - 0.4 * solo), 0.55, 1.1)); cojin(E([(0, 0), (0.5, 0.02), (0.76, -0.16), (0.74, -0.44), (0.5, -0.58), (0.26, -0.46), (0.1, -0.2)]), 0.16, (lambda x, y, z: np.where((x * l - 0.62) ** 2 + (z + 0.36) ** 2 < 0.045, 1, 0), None), pos=(l * (0.45 - 0.4 * solo), 0.5, 0.95))
    if solo: bola(0.14, 0.14, 0.42, 1, pos=(0, 0.45, 1.05))
def flor(solo):
    p = np.array((-0.6, -0.5, 2.72)); T = rot(-10, 0, -20)
    for k in range(5): a = np.radians(k * 72 + 18); bola(0.17, 0.09, 0.17, 0, pos=p + T @ np.array((0.21 * np.cos(a), 0, 0.21 * np.sin(a))), T=T, st=0.08)
    bola(0.12, 0.12, 0.12, 1, pos=p + T @ np.array((0, -0.07, 0)), T=T, st=0.07)
def capa(solo):
    torno([(0.5, 1.5), (0.78, 1.25), (1.16, 0.7), (1.42, 0.16), (1.4, 0.1)], tejido(1.5, 1.1, 0, [(14, 16, 1)], [(CHICO, 4, 1, 9, 0), (CHICO, 9, 1, 9, 4)]), sy=0.75, onda=(0.05, 9), pos=(0, 0.25, 0)); anillo(0.55, 0.55, 0.13, 1, pos=(0, 0.1, 1.42))
def collar(solo):
    anillo(0.55, 0.56, 0.075, 0, pos=(0, -0.05, 1.37), T=rot(8, 0, 0)); bola(0.15, 0.13, 0.15, 1, pos=(0, -0.72, 1.2), st=0.075); hebra([(-0.09, -0.85, 1.17), (0.09, -0.85, 1.17)], 0.02, 0)
def bolsa(solo):
    hebra([(-0.42, -0.32, 1.44), (-0.2, -0.62, 1.15), (0.22, -0.72, 0.85), (0.5, -0.66, 0.6)], 0.055, 0); cojin([(-0.27, -0.2), (0.27, -0.2), (0.3, 0.2), (-0.3, 0.2)], 0.17, 0, pos=(0.52, -0.62, 0.42), T=rot(0, 0, 18)); cojin([(-0.3, 0.02), (0.3, 0.02), (0.3, 0.22), (-0.3, 0.22)], 0.2, 1, pos=(0.52, -0.62, 0.42), T=rot(0, 0, 18)); boton(0.5, -0.84, 0.44, 1, 0.07)
ROPA = dict(camisa=camisa, pantalon=pantalon, vestido=vestido, gorra=gorra, calcetin=calcetin, chaqueta=chaqueta, miton=miton, bufanda=bufanda, delantal=delantal, mochila=mochila, tenis=tenis, falda=falda, mono=mono, lentes=lentes, corona=corona, alas=alas, flor=flor, capa=capa, collar=collar, bolsa=bolsa)
DETRAS = ('mochila', 'capa', 'alas')
