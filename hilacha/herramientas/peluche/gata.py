"""Dedal, la gata calicó, en peluche: cabeza grande, cuerpo de pera y patas cortas."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from motor import *
BLANCO, NEGRO, NARANJA, ROSA = '#fff4e4', '#5b4a4a', '#f59a45', '#ffa9b0'
# Cabeza: centro z=2.02. Cuerpo: z=.75. Pies en z=0.
CZ = 2.0
def manchas(x, y, z):
    m = np.zeros(x.shape, int); m = np.where((x < -0.16 - 0.3 * (0.9 - z)) & (z > 0.2 - 0.9 * (x + 0.62) ** 2), 1, m); return np.where((x > 0.2 + 0.26 * (0.9 - z)) & (z > 0.05 - 1.0 * (x - 0.6) ** 2), 2, m)
def cuerpo_manchas(x, y, z): return np.where((x > 0.35) & (z < 0.15) & (z > -0.45), 2, np.where((x < -0.42) & (z > -0.35) & (z < 0.1), 1, 0))
PAL = [BLANCO, NEGRO, NARANJA]
BRAZO = lambda l: [(l * 0.5, -0.12, 1.08), (l * 0.74, -0.3, 0.86), (l * 0.8, -0.42, 0.62)]
def cuerpo(col=None):
    c = lambda x: col or x
    torno([(0.02, 0.62), (0.4, 0.6), (0.52, 0.35), (0.66, 0), (0.72, -0.3), (0.6, -0.56), (0.3, -0.68), (0.02, -0.7)], c((cuerpo_manchas, PAL)), sy=0.85, pos=(0, 0, 0.86))
    for l in (-1, 1):
        tubo(BRAZO(l), [0.21, 0.2, 0.215], c(BLANCO if l < 0 else (lambda x, y, z: np.where(z > 0.72, 2, 0), PAL)))
        bola(0.3, 0.38, 0.24, c(BLANCO), p=1.15, pos=(l * 0.36, -0.22, 0.2))
    tubo([(0.45, 0.4, 0.35), (0.95, 0.5, 0.35), (1.16, 0.45, 0.75), (1.02, 0.4, 1.12)], [0.17, 0.17, 0.18, 0.17], c((lambda x, y, z: np.where(z > 0.92, 1, np.where(z < 0.62, 2, 0)), PAL)))
def cabeza(col=None):
    c = lambda x: col or x
    bola(1.08, 0.92, 0.88, c((manchas, PAL)), p=1.12, pos=(0, 0, CZ))
    for l, k in ((-1, NEGRO), (1, NARANJA)):
        T = rot(6, l * 24, l * -14); p = np.array((l * 0.64, 0.02, CZ + 0.5))
        torno([(0.01, 0.62), (0.09, 0.57), (0.2, 0.4), (0.33, 0.14), (0.41, -0.12)], c(k), sy=0.5, T=T, pos=p)
        cojin([(-0.23, 0.02), (-0.15, 0.27), (0, 0.45), (0.15, 0.27), (0.23, 0.02)], 0.1, c(ROSA), T=T @ rot(-14, 0, 0), pos=p + T @ np.array((0, -0.2, 0)), st=0.075)
def cara(animo='feliz'):
    # Ojos bajos y separados, nariz y boca chicas: cara de bebé.
    y = -0.93; tinta = '#3a2a28'
    if animo in ('duerme', 'parpadea'):
        for l in (-1, 1): hebra([(l * 0.49 + a, y + 0.03 + (l * a + 0.16) * 0.14, CZ - 0.18 + a * a * 5) for a in np.linspace(-0.16, 0.16, 7)], 0.032, tinta)
    else:
        for l in (-1, 1): ojo(l * 0.5, y + 0.12, CZ - 0.12, 0.17)
    for l in (-1, 1): bola(0.17, 0.05, 0.1, '#ff9a9a', st=0.07, pos=(l * 0.77, y + 0.29, CZ - 0.37), T=rot(0, 0, l * 32))
    bola(0.075, 0.055, 0.052, '#f0757f', st=0.05, pos=(0, y - 0.02, CZ - 0.2))
    s = 1 if animo != 'triste' else -1; b = CZ - 0.31 if s > 0 else CZ - 0.38
    if s > 0:
        for l in (-1, 1): hebra([(0, y - 0.01, CZ - 0.25), (l * 0.025, y - 0.01, b), (l * 0.085, y + 0.01, b - 0.02), (l * 0.135, y + 0.03, b + 0.02)], 0.019, tinta)
    else:
        hebra([(-0.12, y + 0.01, b), (-0.06, y, b + 0.06), (0.06, y, b + 0.06), (0.12, y + 0.01, b)], 0.024, tinta)
        for l in (-1, 1): hebra([(l * 0.3, y + 0.06, CZ + 0.3), (l * 0.56, y + 0.14, CZ + 0.2)], 0.03, tinta)
    for l in (-1, 1):
        for k in (0, 1): hebra([(l * 0.78, y + 0.33, CZ - 0.12 - k * 0.14), (l * 1.25, y + 0.3, CZ - 0.05 - k * 0.2)], 0.011, '#cbb79b')
def acostada(animo):
    """Hecha bolita para dormir encima de los hilos."""
    cabeza(); cara(animo)
    for o in bpy.data.objects: o.scale = (0.8,) * 3; o.location = (-0.5, -0.55, -0.98 if animo == 'duerme' else -0.86)
    bola(1.18, 0.75, 0.66, (lambda x, y, z: np.where((x > 0.25) & (z > -0.1), 2, np.where((x < -0.1) & (z > 0.3), 1, 0)), PAL), pos=(0.35, 0.25, 0.6)); tubo([(1.35, 0.1, 0.35), (1.25, -0.55, 0.22), (0.6, -0.95, 0.2), (0.1, -1.02, 0.2)], [0.2, 0.21, 0.2, 0.19], (lambda x, y, z: np.where(x < 0.3, 1, np.where(x < 0.62, 0, 2)), PAL)); bola(0.25, 0.3, 0.19, BLANCO, pos=(-0.95, -1.0, 0.17)) if animo != 'duerme' else None
if __name__ == '__main__':
    import time; t = time.time(); limpia(); cuerpo(); cabeza(); cara(sys.argv[1] if len(sys.argv) > 1 else 'feliz'); print('malla', time.time() - t); foto('/tmp/pel/gata.png', int(sys.argv[2]) if len(sys.argv) > 2 else 700, (0, 0, 1.45), 3.6); print('total', time.time() - t)
