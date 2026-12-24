# Piso de losetas de cemento, dibujado con geometría propia. Uso: python3 piso.py <salida.webp>
import sys, math, random; from PIL import Image, ImageDraw, ImageFilter, ImageChops
random.seed(4); K = 4; n = 270; C = ['#E9DDC3', '#24505A', '#B5482F', '#D9A441']
def loseta():
    a = Image.new('RGB', (n * K, n * K), C[0]); d = ImageDraw.Draw(a); N = n * K; c = N / 2
    for x, y in ((0, 0), (N, 0), (0, N), (N, N)):
        for r, k in ((.44, 1), (.37, 0), (.33, 2), (.2, 0), (.15, 3)): d.ellipse([x - r * N, y - r * N, x + r * N, y + r * N], fill=C[k])
    for i in range(8):
        t = i * math.pi / 4; L = .33 if i % 2 == 0 else .25; w = .075; p = [(c + N * (math.cos(t) * u - math.sin(t) * v), c + N * (math.sin(t) * u + math.cos(t) * v)) for u, v in [(.05, 0)] + [(.05 + (L - .05) * j / 12, w * math.sin(j / 12 * math.pi)) for j in range(1, 12)] + [(L, 0)] + [(.05 + (L - .05) * j / 12, -w * math.sin(j / 12 * math.pi)) for j in range(11, 0, -1)]]; d.polygon(p, fill=C[1 if i % 2 == 0 else 2])
    d.ellipse([c - .07 * N, c - .07 * N, c + .07 * N, c + .07 * N], fill=C[3]); return a.resize((n, n), Image.LANCZOS)
W, H = 1080, 2340; o = Image.new('RGB', (W, H)); l = loseta()
for y in range(H // n + 1):
    for x in range(W // n + 1): o.paste(l.rotate(90 * random.randrange(4)).point(lambda v, f=random.uniform(.9, 1.04): min(255, int(v * f))), (x * n, y * n))
d = ImageDraw.Draw(o)
for i in range(0, max(W, H), n): d.line([(i, 0), (i, H)], fill='#6E6350', width=3); d.line([(0, i), (W, i)], fill='#6E6350', width=3)
r = Image.effect_noise((W, H), 34).filter(ImageFilter.GaussianBlur(1.2)); o = ImageChops.multiply(o, Image.merge('RGB', [r.point(lambda v: min(255, 150 + v * 3 // 4))] * 3)).filter(ImageFilter.GaussianBlur(3.2))
s = Image.new('L', (W // 8, H // 8)); s.putdata([int(max(62, 205 - 120 * math.hypot((x / (W / 8) - .32) * 1.0, (y / (H / 8) - .3) * 1.35))) for y in range(H // 8) for x in range(W // 8)]); s = s.resize((W, H), Image.BICUBIC); o = ImageChops.multiply(o, Image.merge('RGB', [s, s.point(lambda v: int(v * .95)), s.point(lambda v: int(v * .87))])); o.save(sys.argv[1], quality=80)
