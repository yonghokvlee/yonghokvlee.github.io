"""Reduce y guarda los dibujos de peluche que usa la app. Uso: python3 guarda.py <ropa> <dibujos> <www/img>"""
import sys, glob, os, numpy as np
from PIL import Image
R, D, S = sys.argv[1:]; os.makedirs(S, exist_ok=True); W = lambda n: f'{S}/{n}.webp'
for f in sorted(glob.glob(R + '/[!_]*-luz.png')):
    n = os.path.basename(f)[:-8]; T = 480; r, _, _, a = Image.open(f).split(); Image.merge('RGBA', (r, r, r, a)).resize((T, T), Image.LANCZOS).save(W(n + '-luz'), quality=68, alpha_quality=80, method=6)
    m = np.asarray(Image.open(f[:-8] + '-mapa.png').resize((T, T), Image.NEAREST)).copy(); m[..., 1] = np.where(m[..., 3] > 0, m[..., 1] // 4 * 4 + 1, 0); m[..., 0] *= m[..., 3] > 0; m[..., 3] = 255; Image.fromarray(m[..., :3]).save(W(n + '-mapa'), lossless=True, method=6)
for n in ('feliz', 'triste', 'parpadea'): Image.open(f'{R}/g-{n}.png').resize((720, 720), Image.LANCZOS).save(W(n), quality=80, method=6)
for n in ('dormida', 'despierta'): Image.open(f'{R}/g-{n}.png').resize((330, 270), Image.LANCZOS).save(W(n), quality=80, method=6)
Image.open(f'{R}/g-madera.png').resize((230, 322), Image.LANCZOS).save(W('madera'), quality=82, method=6)
GENTE = 'conejo pollito rana zorro oso perro cerdito vaca quetzal pinguino mapache leon koala elefante'.split()  # los vecinos se ven en grande
SUELO = ('florecita', 'margarita', 'trebol', 'mata')  # adornos chicos del piso
for f in sorted(glob.glob(D + '/[dc]-*.png')):
    n = os.path.basename(f)[:-4]; g = n[2:] in GENTE; T = 96 if n[2:] in SUELO else (400 if g else 280) if n[0] == 'd' else (320 if g else 200); Image.open(f).resize((T, T), Image.LANCZOS).save(W(n), quality=74 if n[0] == 'd' else 62, method=6)
print(sum(os.path.getsize(f) for f in glob.glob(S + '/*')) // 1024, 'KB')
