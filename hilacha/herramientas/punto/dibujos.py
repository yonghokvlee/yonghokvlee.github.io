"""Teje los dibujos del mapa a partir de sus piezas de color. Uso: python3 dibujos.py <carpeta> [parte total [ids]]"""
import sys, json, base64, numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt as dist
from luz import ilumina
sys.argv, args = sys.argv[:2] + ['ninguna'], sys.argv[1:]
from gata import punto, tinte, hexa, Hoja
D = args[0]; k, n = map(int, args[1:3]) if len(args) > 2 else (0, 1); N = 424; h = Hoja(106, 106, 4); px, py, r = punto(h, 3.4, 2.8, 53)
solo = args[3].split(',') if len(args) > 3 else None
for p in [x for x in json.load(open(D + '/dibujos.json')) if not solo or x['id'] in solo][k::n]:
    H = np.zeros((N, N), np.float32); todo = np.zeros((N, N), bool); col = np.zeros((N, N, 3, 3)); z = 0
    for m, c in p['p']:
        m = np.frombuffer(base64.b64decode(m), np.uint8).reshape(N, N) > 127; d = dist(m) / 4; ancho = d.max(); b = hexa(c); tonos = np.array([b, b * .5, b + (255 - b) * .55])
        # Las piezas grandes se tejen punto por punto; las delgadas son estambre liso.
        q = m[py, px] if ancho > 5 else m; fino = ancho <= 5
        rad = min(ancho, 9); H = np.where(m, z + np.sqrt(np.clip(1 - (1 - np.clip(d / rad, 0, 1)) ** 2, 0, 1)) * min(6, rad * .9) + r * (.35 if fino else 1.25), H); z += .8; todo |= m; col[q & (m | todo)] = tonos; col[m & (col.sum((-1, -2)) == 0)] = tonos
    f = f"{D}/_d.{k}.png"; ilumina(H, todo, 4, f, 20); L = np.asarray(Image.open(f)).astype(float)
    Image.fromarray(np.concatenate([tinte(L[..., 0] / 255, col), L[..., 3:]], -1).clip(0, 255).astype('uint8'), 'RGBA').save(f"{D}/d-{p['id']}.png")
    # La misma pieza en lana cruda, antes de que el jugador le devuelva el color.
    cr = np.broadcast_to(np.stack([hexa(x) for x in ('#dccba9', '#6b5836', '#fff6e2')]), col.shape); Image.fromarray(np.concatenate([tinte(L[..., 0] / 255, cr), L[..., 3:]], -1).clip(0, 255).astype('uint8'), 'RGBA').save(f"{D}/c-{p['id']}.png")
