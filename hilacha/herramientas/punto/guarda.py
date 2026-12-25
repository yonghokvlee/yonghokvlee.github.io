"""Reduce y guarda las imágenes que usa la app. Uso: python3 guarda.py <carpeta> <www/img>"""
import sys, glob, os
from PIL import Image
D, S = sys.argv[1:]; os.makedirs(S, exist_ok=True)
for f in sorted(glob.glob(D + '/*-luz.png')):
    n = os.path.basename(f)[:-8]; T = 360 if n in ('mono', 'corona', 'flor', 'lentes', 'capa', 'alas', 'collar', 'bolsa') else 560; r, _, _, a = Image.open(f).convert('RGBA').split(); Image.merge('RGBA', (r, r, r, a)).resize((T, T), Image.LANCZOS).save(f'{S}/{n}-luz.webp', quality=72, alpha_quality=80, method=6)
    Image.open(f[:-8] + '-mapa.png').resize((T, T), Image.NEAREST).save(f'{S}/{n}-mapa.webp', lossless=True, method=6, exact=True)
for n, e in (('cola', .72), ('cuerpo', .72), ('pies', .72), ('cabeza', .72), ('feliz', .72), ('dormida', .6), ('despierta', .6), ('caja', .8), ('tapa', .8), ('madera', .72), ('hilo', .72)):
    i = Image.open(f'{D}/g-{n}.png').convert('RGBA'); i.resize((round(i.width * e), round(i.height * e)), Image.LANCZOS).save(f'{S}/{n}.webp', quality=78, method=6)
GENTE = 'conejo pollito rana zorro oso perro cerdito vaca quetzal pinguino mapache leon koala elefante'.split()  # los vecinos se ven en grande
for f in sorted(glob.glob(D + '/d-*.png')): Image.open(f).resize((400, 400) if os.path.basename(f)[2:-4] in GENTE else (264, 264), Image.LANCZOS).save(f"{S}/{os.path.basename(f)[:-4]}.webp", quality=72, method=6)
for f in sorted(glob.glob(D + '/c-*.png')): Image.open(f).resize((320, 320) if os.path.basename(f)[2:-4] in GENTE else (200, 200), Image.LANCZOS).save(f"{S}/{os.path.basename(f)[:-4]}.webp", quality=62, method=6)
Image.open(D + '/suelo.png').save(S + '/suelo.webp', quality=80, method=6)
print(sum(os.path.getsize(f) for f in glob.glob(S + '/*')) // 1024, 'KB')
