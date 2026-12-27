"""Junta la app en un solo HTML para probarla con un enlace.
Uso: python3 una-pagina.py ruta-a-esbuild salida.html"""
import base64, json, pathlib, re, subprocess, sys
www = pathlib.Path(__file__).resolve().parent.parent / 'www'
b64 = lambda f: base64.b64encode((www / f).read_bytes()).decode()
js = subprocess.run([sys.argv[1], str(www / 'js/app.js'), '--bundle', '--minify', '--format=iife', '--charset=utf8', '--target=chrome73'], capture_output=True, text=True, check=True).stdout
js = js.replace('src="fotos/${', 'src="${FOTOS[').replace('}.jpg" alt', ']}" alt')
assert 'FOTOS[' in js and 'fotos/' not in js
fotos = {f.stem: 'data:image/jpeg;base64,' + b64(f'fotos/{f.name}') for f in sorted((www / 'fotos').glob('*.jpg'))}
css = re.sub(r'url\((fuentes/[^)]+)\)', lambda m: f'url(data:font/woff2;base64,{b64(m[1])})', (www / 'estilo.css').read_text())
html = (www / 'index.html').read_text()
html = html.replace('<link rel="stylesheet" href="estilo.css">', f'<style>{css}</style>')
html = html.replace('<script type="module" src="js/app.js"></script>', f'<script>const FOTOS={json.dumps(fotos)};{js.replace("</script", "<" + chr(92) + "/script")}</script>')
pathlib.Path(sys.argv[2]).write_text(html)
