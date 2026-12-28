"""Junta todo en un solo HTML que funciona sin internet. Uso: python scripts/armar.py"""
import base64, json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
b64 = lambda p: base64.b64encode((R / p).read_bytes()).decode()
lee = lambda p: (R / p).read_text()
fuentes = [('Saira Stencil One', 'saira-stencil', '400'), ('Onest', 'onest', '100 900'), ('Black Han Sans', 'black-han-sans', '400')]
css = '\n'.join(f'@font-face{{font-family:"{n}";font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{b64(f"fuentes/{f}.woff2")}) format("woff2")}}' for n, f, w in fuentes)
datos = dict(modelo=json.loads(lee('datos/modelo.json')), pesos=b64('datos/modelo.bin'), objetos=json.loads(lee('datos/objetos.json')), pesosObjetos=b64('datos/objetos.bin'), pista=b64('datos/pista.aac'), ejemplo='data:image/jpeg;base64,' + b64('datos/ejemplo.jpg'))
js = ['js/lib/mp4-muxer.js', 'js/textos.js', 'js/recorte.js', 'js/objetos.js', 'js/dibujo.js', 'js/calle.js', 'js/video.js', 'js/app.js']
cod = f'<script>const DATOS = {json.dumps(datos, separators=(",", ":"))};</script>\n' + '\n'.join(f'<script>\n{lee(j)}\n</script>' for j in js)
h = lee('index.src.html').replace('/*FUENTES*/', css).replace('<!--CODIGO-->', cod)
(R / 'index.html').write_text(h)
print('index.html', len(h) // 1024, 'KB')
