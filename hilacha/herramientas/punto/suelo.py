"""Un cuadro de tejido que se repite sin costura: el suelo de las escenas del mapa. Uso: python3 suelo.py <carpeta>"""
import sys, numpy as np
from PIL import Image
from luz import ilumina
sys.argv, D = sys.argv[:1] + [sys.argv[1], 'ninguna'], sys.argv[1]
from gata import punto, Hoja
CA, FI, U = 5, 4, 8; h = Hoja(120, 120, U); _, _, r = punto(h, CA, FI, 0); f = D + '/_suelo.png'
ilumina(r * 1.5, np.ones((h.H, h.W), bool), U, f, 48); L = np.asarray(Image.open(f)).astype(float)[..., 0]
# Se promedian varias repeticiones para borrar la luz desigual y el ruido; queda una sola que empalma.
P, Q = 20 * U, 20 * U; t = np.mean([L[y:y + Q, x:x + P] / L[y:y + Q, x:x + P].mean() for y in range(80, 720, FI * U * 2) for x in range(80, 720, CA * U) if y + Q <= 900 and x + P <= 900], 0)
v = (t - 1) * 1.5; a = np.clip(np.abs(v), 0, 1) * 255; Image.fromarray(np.stack([np.where(v > 0, 255, 20)] * 3 + [a], -1).astype('uint8'), 'RGBA').save(D + '/suelo.png'); print(t.min(), t.max())
