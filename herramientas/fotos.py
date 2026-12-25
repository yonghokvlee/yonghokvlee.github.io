"""Mira las fotos que dejaron las pruebas de Android: una prueba puede pasar con la pantalla vacía.
Uso: python3 fotos.py <carpeta con una subcarpeta por app>. Imprime cada foto con su variedad y una hoja por app en base64."""
import base64, io, pathlib, sys
from PIL import Image, ImageDraw
for d in sorted(pathlib.Path(sys.argv[1]).iterdir()):
    fs = sorted(f for f in d.rglob('*') if f.suffix.lower() in ('.png', '.jpg', '.webp'))
    mini = []
    for f in fs:
        try: im = Image.open(f).convert('RGB')
        except Exception as e: print('FOTO', d.name, f.name, 'ILEGIBLE', f.stat().st_size, e); continue
        w, h = im.size
        c = im.crop((0, int(h * .06), w, int(h * .94))).resize((90, 160), Image.BOX)  # sin barras del sistema
        q = c.quantize(32).convert('RGB').getcolors(99999); parte = max(n for n, _ in q) / (90 * 160)
        print('FOTO', d.name, f.name, f'{w}x{h}', f.stat().st_size, f'mismo color {parte:.0%}', 'VACÍA?' if parte > .97 else '')
        if h > w * 1.2: mini.append((f.name, im.resize((170, int(170 * h / w)))))
    if not mini: print('SINFOTOS', d.name); continue
    paso = max(1, len(mini) / 14); mini = [mini[int(i * paso)] for i in range(min(14, len(mini)))]
    alto = max(m.size[1] for _, m in mini) + 14; hoja = Image.new('RGB', (174 * 7, alto * (1 + (len(mini) - 1) // 7)), 'white'); dr = ImageDraw.Draw(hoja)
    for i, (n, m) in enumerate(mini): x, y = i % 7 * 174, i // 7 * alto; dr.text((x + 2, y + 1), n[:26], fill='black'); hoja.paste(m, (x, y + 13))
    b = io.BytesIO(); hoja.save(b, 'JPEG', quality=62); s = base64.b64encode(b.getvalue()).decode()
    for i in range(0, len(s), 8000): print('HOJA', d.name, s[i:i + 8000])
