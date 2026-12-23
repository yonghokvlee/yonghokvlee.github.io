# Recorta y comprime lo que sale de cincos.py. Uso: python3 recorta.py <carpeta con png> <www/cincos>
import sys; from PIL import Image, ImageDraw, ImageEnhance, ImageChops, ImageFilter
D, S = sys.argv[1:3]
for k in 'rojo ambar azul blanco turquesa morado acero fuego'.split():
    a = ImageEnhance.Contrast(ImageEnhance.Color(Image.open(f'{D}/{k}.png').convert('RGB')).enhance(1.4 if k == 'ambar' else 1.18 if k != 'blanco' else 1.05)).enhance(1.08); n = a.width; o = Image.new('L', (n, n), 255); d = ImageDraw.Draw(o)
    for i in range(26): t = i / 26; d.ellipse([n / 2 - n / 2 * (1 - t * .2), n / 2 - n / 2 * (1 - t * .2), n / 2 + n / 2 * (1 - t * .2), n / 2 + n / 2 * (1 - t * .2)], fill=int(112 + 143 * t ** .6))
    a = ImageChops.multiply(a, Image.merge('RGB', [o] * 3)); m = Image.new('L', (n * 4, n * 4), 0); ImageDraw.Draw(m).ellipse([6, 6, n * 4 - 7, n * 4 - 7], fill=255); a.putalpha(m.resize((n, n), Image.LANCZOS)); a.resize((168, 168), Image.LANCZOS).save(f'{S}/{k}.webp', quality=90)
for k in 'trompo campana yoyo maraca pelota pajarito carrito jarrito cuna esfera'.split(): Image.open(f'{D}/{k}.png').save(f'{S}/{k}.webp', quality=88)
t = Image.open(f'{D}/tablero.png').convert('RGB'); t.save(f'{S}/tablero.webp', quality=82); W, H = t.size
m = Image.new('L', t.size, 0); ImageDraw.Draw(m).rectangle([W * .0435, W * .1465, W * .9565, H], fill=255)
for k, (r, g, b) in {'tablero2': (1.42, .42, .62), 'tablero3': (.5, .72, 1.75)}.items(): # el mismo fieltro en vino y en azul noche
    l = t.convert('L'); f = Image.merge('RGB', [l.point(lambda x, z=z: min(255, int(x * z))) for z in (r, g, b)]); t2 = t.copy(); t2.paste(f, (0, 0), m); t2.save(f'{S}/{k}.webp', quality=82)
