"""Los catorce vecinos: el mismo muñeco sentado, cada uno con su cabeza, sus orejas y su suéter."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from motor import *
Z = 1.5; TINTA = '#3a2a28'
def rayas(a, b): return (lambda x, y, z: np.where(np.mod(np.floor(z / 0.17), 2) == 0, 1, 0), [a, b])
def cuerpo(piel, sueter, pies=None, manos=None, panza=None):
    torno([(0.02, 0.62), (0.42, 0.58), (0.6, 0.3), (0.7, 0), (0.7, -0.24), (0.5, -0.42), (0.02, -0.46)], sueter, sy=0.88, pos=(0, 0, 0.48))
    if panza: bola(0.42, 0.2, 0.38, panza, pos=(0, -0.5, 0.45))
    for l in (-1, 1):
        s = sueter if isinstance(sueter, str) else sueter[1][0]; tubo([(l * 0.5, -0.15, 0.82), (l * 0.68, -0.34, 0.6)], [0.19, 0.2], s); bola(0.17, 0.17, 0.17, manos or piel, pos=(l * 0.7, -0.42, 0.47)); bola(0.24, 0.32, 0.23, pies or piel, pos=(l * 0.36, -0.55, 0.2), T=rot(0, 0, l * 14))
def cabeza(col, rx=0.94, rz=0.8, p=1.1): bola(rx, 0.82, rz, col, p=p, pos=(0, 0, Z))
def cara(sep=0.4, h=-0.02, y=-0.8, r=0.145, blush='#ff9a9a', boca=True, zb=-0.33, yb=None):
    for l in (-1, 1): ojo(l * sep, y + 0.06, Z + h, r); bola(0.15, 0.05, 0.09, blush, st=0.07, pos=(l * (sep + 0.24), y + 0.2, Z + h - 0.24), T=rot(0, 0, l * 32))
    if boca:
        Y = yb if yb is not None else y - 0.02
        for l in (-1, 1): hebra([(0, Y, Z + zb + 0.07), (l * 0.03, Y, Z + zb), (l * 0.1, Y + 0.01, Z + zb - 0.02), (l * 0.15, Y + 0.03, Z + zb + 0.02)], 0.019, TINTA)
def hocico(col, nariz, rx=0.3, rz=0.2, z=-0.22, y=-0.72, n=0.085): bola(rx, 0.2, rz, col, st=0.08, pos=(0, y, Z + z)); bola(n, n * 0.8, n * 0.75, nariz, st=0.05, pos=(0, y - 0.19, Z + z + 0.08))
def redondas(col, dentro, x=0.62, z=0.66, r=0.26):
    for l in (-1, 1): bola(r, r * 0.6, r, col, pos=(l * x, 0, Z + z)); bola(r * 0.6, r * 0.3, r * 0.6, dentro, st=0.075, pos=(l * x, -r * 0.5, Z + z))
def puntas(col, dentro, x=0.56, z=0.46, h=0.56, a=0.34, punta=None, g=-14):
    for l in (-1, 1):
        T = rot(6, l * 20, 0) @ rot(0, l * -g * -1, 0); P = np.array((l * x, 0, Z + z)); torno([(0.01, h), (a * 0.25, h * 0.9), (a * 0.6, h * 0.6), (a * 0.92, h * 0.2), (a, -0.1)], (lambda x, y, z: np.where(z > h * 0.55, 1, 0), [col, punta or col]), sy=0.5, T=T, pos=P); cojin([(-a * 0.5, 0.04), (-a * 0.3, h * 0.4), (0, h * 0.62), (a * 0.3, h * 0.4), (a * 0.5, 0.04)], 0.08, dentro, T=T @ rot(-12, 0, 0), pos=P + T @ np.array((0, -a * 0.46, 0)), st=0.075)

def pollito():
    y = '#ffd34f'; cuerpo(y, '#ff7d6b', pies='#ff9d3c'); cabeza(y, 0.92, 0.84); cara(blush='#ff9d7a', boca=False); torno([(0.002, 0.21), (0.11, 0.06), (0.17, -0.04)], '#ff9336', sy=0.7, sx=1.1, st=0.07, T=rot(98, 0, 0), pos=(0, -0.8, Z - 0.17))
    for a, h in ((-28, 0.3), (0, 0.38), (28, 0.3)): bola(0.09, 0.08, h * 0.62, y, pos=(a * 0.006, 0, Z + 0.95), T=rot(0, a, 0))
def conejo():
    p = '#ffd3de'; cuerpo(p, '#7cc7f2'); cabeza(p); cara(zb=-0.3); bola(0.07, 0.06, 0.05, '#f0708a', st=0.05, pos=(0, -0.84, Z - 0.17))
    for l in (-1, 1): bola(0.22, 0.15, 0.52, p, pos=(l * 0.34, 0.05, Z + 1.08), T=rot(4, l * 9, 0)); bola(0.12, 0.08, 0.36, '#ff9fb8', st=0.075, pos=(l * 0.35, -0.08, Z + 1.05), T=rot(4, l * 9, 0))
def rana():
    v = '#8ad06b'; cuerpo(v, '#ffd34f'); cabeza(v, 1.0, 0.72)
    for l in (-1, 1): bola(0.3, 0.28, 0.3, v, pos=(l * 0.48, -0.12, Z + 0.62)); ojo(l * 0.49, -0.4, Z + 0.64, 0.165); bola(0.16, 0.05, 0.1, '#ff9a9a', st=0.07, pos=(l * 0.66, -0.62, Z - 0.1), T=rot(0, 0, l * 32))
    hebra([(-0.34, -0.79, Z - 0.05), (-0.17, -0.86, Z - 0.15), (0, -0.88, Z - 0.18), (0.17, -0.86, Z - 0.15), (0.34, -0.79, Z - 0.05)], 0.024, TINTA)
def oso(): c = '#b9804f'; cuerpo(c, rayas('#ff7d6b', '#fff1d8')); cabeza(c); redondas(c, '#eec18f'); hocico('#f3d3a6', '#4a3230'); cara(yb=-0.94, zb=-0.36)
def cerdito():
    c = '#ffb3c0'; cuerpo(c, '#a98be0'); cabeza(c); cara(boca=False); puntas(c, '#ff8fa6', h=0.4, a=0.28, g=6); bola(0.24, 0.16, 0.17, '#ff93a8', st=0.075, pos=(0, -0.8, Z - 0.2))
    for l in (-1, 1): bola(0.045, 0.03, 0.06, '#c9546f', st=0.04, pos=(l * 0.09, -0.96, Z - 0.2))
def zorro():
    c = '#f5873c'; cuerpo(c, '#4fb7a5', pies='#5b4a4a', manos='#5b4a4a'); cabeza((lambda x, y, z: np.where((z < 0.02 - 0.0 * x) & (abs(x) > 0.16 + (z + 0.1) * -0.1) | (z < -0.3), 1, 0), [c, '#fff4e4'])); puntas(c, '#fff4e4', punta='#5b4a4a', h=0.62); cara(zb=-0.34); bola(0.09, 0.08, 0.07, TINTA, st=0.05, pos=(0, -0.84, Z - 0.19)); tubo([(0.4, 0.45, 0.2), (1.0, 0.5, 0.4), (1.05, 0.45, 0.95)], [0.16, 0.28, 0.1], (lambda x, y, z: np.where(z > 0.72, 1, 0), [c, '#fff4e4']))
def vaca():
    b = '#fff8ec'; cuerpo(b, '#ff9fcb'); cabeza((lambda x, y, z: np.where(((x + 0.6) ** 2 + (z - 0.25) ** 2 < 0.2) | ((x - 0.75) ** 2 + (z - 0.5) ** 2 < 0.12), 1, 0), [b, '#5b4a4a'])); bola(0.42, 0.24, 0.24, '#ffc2cb', pos=(0, -0.66, Z - 0.32), st=0.085); cara(boca=False)
    for l in (-1, 1): bola(0.05, 0.03, 0.06, '#d3788c', st=0.04, pos=(l * 0.15, -0.9, Z - 0.28)); torno([(0.02, 0.26), (0.08, 0.16), (0.1, -0.05)], '#f0d2a0', T=rot(0, l * 18, 0), pos=(l * 0.32, 0, Z + 0.78), st=0.07); bola(0.3, 0.12, 0.16, b if l < 0 else '#5b4a4a', pos=(l * 0.98, 0.05, Z + 0.4), T=rot(0, l * 14, 0))
def perro():
    c = '#f3c98d'; cuerpo(c, rayas('#58b7e6', '#fff1d8')); cabeza((lambda x, y, z: np.where((x - 0.42) ** 2 + (z - 0.12) ** 2 < 0.12, 1, 0), [c, '#a86f45'])); hocico('#fff4e4', '#4a3230', z=-0.24); cara(yb=-0.92, zb=-0.38); bola(0.08, 0.05, 0.1, '#ff7f8f', st=0.05, pos=(0, -0.88, Z - 0.46))
    for l in (-1, 1): bola(0.24, 0.14, 0.46, '#a86f45', pos=(l * 0.92, -0.02, Z + 0.12), T=rot(0, l * -14, 0))
def pinguino():
    n = '#4a5f8a'; cuerpo(n, n, pies='#ff9d3c', panza='#fff8ec'); cabeza((lambda x, y, z: np.where((y < 0) & (((abs(x) - 0.3) / 0.42) ** 2 + ((z + 0.08) / 0.46) ** 2 < 1), 1, 0), [n, '#fff8ec'])); cara(boca=False); torno([(0.002, 0.18), (0.1, 0.05), (0.14, -0.04)], '#ff9d3c', sy=0.7, st=0.06, T=rot(98, 0, 0), pos=(0, -0.8, Z - 0.17)); anillo(0.55, 0.52, 0.13, '#ff7d6b', pos=(0, -0.02, 0.93)); bola(0.14, 0.09, 0.24, '#ff7d6b', pos=(0.3, -0.6, 0.72))
def koala(): c = '#aab3c4'; cuerpo(c, '#8ad06b'); cabeza(c); redondas(c, '#ffc9d3', x=0.9, z=0.34, r=0.4); cara(boca=True, zb=-0.4); bola(0.15, 0.12, 0.2, '#4a4a58', st=0.06, pos=(0, -0.8, Z - 0.13))
def mapache():
    c = '#a9a6b5'; cuerpo(c, '#ff9d3c'); cabeza((lambda x, y, z: np.where((abs(x) > 0.1) & (((abs(x) - 0.46) / 0.42) ** 2 + ((z + 0.05 + (abs(x) - 0.4) * 0.35) / 0.24) ** 2 < 1), 1, np.where(z < -0.22, 2, 0)), [c, '#565064', '#fff4e4'])); redondas(c, '#565064', z=0.62, r=0.24); hocico('#fff4e4', '#3a2f38', rx=0.22, rz=0.15); cara(zb=-0.36, yb=-0.92); tubo([(0.4, 0.45, 0.25), (1.0, 0.5, 0.4), (1.1, 0.45, 0.95)], [0.18, 0.24, 0.16], (lambda x, y, z: np.where(np.mod(np.floor((z + x * 0.6) / 0.2), 2) == 0, 1, 0), [c, '#565064']))
def elefante():
    c = '#9fc3e6'; cuerpo(c, '#ffd34f'); cabeza(c); cara(boca=False)
    for l in (-1, 1): bola(0.46, 0.14, 0.52, c, pos=(l * 1.02, 0.12, Z + 0.05), T=rot(0, l * 8, l * 16)); bola(0.3, 0.1, 0.35, '#ffc9d3', st=0.085, pos=(l * 1.04, 0.0, Z + 0.03), T=rot(0, l * 8, l * 16))
    tubo([(0, -0.74, Z - 0.1), (0, -1.02, Z - 0.32), (0.06, -1.14, Z - 0.55), (0.24, -1.16, Z - 0.6)], [0.17, 0.15, 0.12, 0.11], c)
def leon():
    c = '#ffcf6b'; cuerpo(c, '#58b7e6')
    for k in range(13): a = np.radians(k * 360 / 13 - 90); bola(0.27, 0.2, 0.27, '#e2813a', pos=(0.86 * np.cos(a), 0.16, Z + 0.02 + 0.78 * np.sin(a)))
    cabeza(c, 0.82, 0.74); redondas(c, '#ffb59a', x=0.56, z=0.62, r=0.2); hocico('#fff1d8', '#b5563a', rx=0.26, rz=0.17); cara(sep=0.36, yb=-0.92, zb=-0.35)
def quetzal():
    v = '#35b89a'; cuerpo(v, '#ff6b5e', pies='#ffc04d'); cabeza(v, 0.88, 0.8); cara(boca=False); torno([(0.002, 0.18), (0.1, 0.05), (0.15, -0.04)], '#ffc04d', sy=0.8, st=0.06, T=rot(100, 0, 0), pos=(0, -0.8, Z - 0.17))
    for k, a in enumerate((-36, -18, 0, 18, 36)): bola(0.08, 0.07, 0.24 - abs(a) * 0.002, '#7fe0a8' if k % 2 else '#2a9d86', pos=(a * 0.009, 0, Z + 0.92 - abs(a) * 0.002), T=rot(0, a, 0))
    for l, h in ((0, 0), (0.22, 0.1)): tubo([(0.45 + l, 0.5, 0.5), (1.0 + l * 0.6, 0.55, 0.28 + h), (1.32 + l * 0.2, 0.5, 0.7 + h * 3)], [0.12, 0.1, 0.07], '#2a9d86' if l else '#4fc9ec')
AMIGOS = dict(pollito=pollito, conejo=conejo, rana=rana, oso=oso, cerdito=cerdito, zorro=zorro, vaca=vaca, perro=perro, pinguino=pinguino, koala=koala, mapache=mapache, elefante=elefante, leon=leon, quetzal=quetzal)
