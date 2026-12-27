"""python3 limpia.py ../../www/img : quita de los mapas de color (*-mapa.webp) los bordes de uno o dos pixeles
que deja el suavizado de Blender (entre el color 0 y el 5 aparecían rayitas del 1 al 4). Cada pixel toma el color que más se repite a su alrededor."""
import sys, glob
import numpy as np
from PIL import Image
for f in sorted(glob.glob(sys.argv[1] + '/*-mapa.webp')):
    a = np.array(Image.open(f).convert('RGB')); r = a[..., 0]; luz = np.array(Image.open(f.replace('-mapa', '-luz')).convert('RGBA'))[..., 3] > 0; q = r.astype(int) // 30; cambio = 0
    for vuelta in range(3):
        votos = np.zeros((8,) + q.shape)
        for k in range(8):
            m = np.pad(((q == k) & luz).astype(float), 3); s = m.cumsum(0).cumsum(1); s = np.pad(s, ((1, 0), (1, 0)))
            votos[k] = s[7:, 7:] - s[:-7, 7:] - s[7:, :-7] + s[:-7, :-7]
        nuevo = np.where(luz, votos.argmax(0), q); cambio += int((nuevo != q).sum()); q = nuevo
    a[..., 0] = q * 30; Image.fromarray(a).save(f, lossless=True, quality=100, method=6); print(f.split('/')[-1], cambio, f'{cambio / luz.sum():.1%}')
