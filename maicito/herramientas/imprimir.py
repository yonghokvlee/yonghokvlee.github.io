"""Paso 2 de las cartas: las imprime como un grabado de feria. Uso: python3 imprimir.py PLANCHAS SALIDA
La plancha de color queda apenas corrida, la negra tiene orillas ásperas y le falta tinta en puntos, y todo lleva grano de papel."""
import glob, os, sys, zlib
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates, zoom
ent, sal = sys.argv[1], sys.argv[2]; os.makedirs(sal, exist_ok=True)
N = 960; azar = np.random.default_rng(7)
def ruido(s, n=N): x = gaussian_filter(azar.standard_normal((n, n)).astype(np.float32), s, mode="wrap"); return x / x.std()
fino, medio, grande = ruido(1.1), ruido(5), ruido(60); papel = ruido(.7) * .5 + ruido(2.2) * .5
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32); dx, dy = ruido(4), ruido(4)
def mover(a, x, y, fuerza): # a en 0..1
    c = [yy - y + dy * fuerza, xx - x + dx * fuerza]; return np.stack([map_coordinates(a[..., k], c, order=1, mode="nearest") for k in range(a.shape[2])], -1)
def carta(id):
    r = np.random.default_rng(zlib.crc32(id.encode())); lee = lambda k: np.asarray(Image.open(f"{ent}/{id}-{k}.png").convert("RGB"), np.float32) / 255
    color, todo = lee("color"), lee("todo"); tinta = np.array([0x1D, 0x19, 0x16], np.float32) / 255
    negra = np.clip(1 - np.abs(todo - tinta).max(-1) / .16, 0, 1)
    ang = r.uniform(0, 6.28); base = mover(color, 5 * np.cos(ang), 5 * np.sin(ang), 1.6)
    g = np.roll(np.roll(grande, r.integers(N), 0), r.integers(N), 1); f = np.roll(fino, r.integers(N), 0)
    base = base * (1 + .028 * papel[..., None] + .022 * g[..., None])                      # papel y tinta despareja
    m = gaussian_filter(negra, 1.2); m = map_coordinates(m, [yy + dy * 1.9, xx + dx * 1.9], order=1, mode="nearest")
    m = np.clip((m - .5 + .10 * medio) * 5 + .5, 0, 1)                                     # orilla de gubia
    falta = np.clip((f + .55 * g - 2.15) * 2.2, 0, 1); m = m * (1 - .8 * falta)              # puntos sin tinta
    img = base * (1 - m[..., None]) + (tinta * (1 + .05 * papel[..., None])) * m[..., None]
    im = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8))
    im.resize((640, 640), Image.LANCZOS).save(f"{sal}/{id}.webp", quality=74, method=6); im.resize((220, 220), Image.LANCZOS).save(f"{sal}/{id}-p.webp", quality=74, method=6)
if __name__ == "__main__":
    from multiprocessing import Pool
    ids = sorted(os.path.basename(x)[:-9] for x in glob.glob(f"{ent}/*-todo.png"))
    with Pool(3) as p: p.map(carta, ids)
    a = np.asarray(Image.open(f"{ent}/_grano.png"), np.float32) / 255; h, w = a.shape[:2]; a = a.copy(); a[..., :3] *= (1 + .035 * papel[:h, :w, None])
    Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).resize((160, 164), Image.LANCZOS).save(f"{sal}/grano.webp", quality=86, method=6)
