"""Genera js/creditos.js y recorta las fuentes a las letras que usa la app.
Uso: python3 preparar.py carpeta-con-los-ttf   (fonttools, brotli)"""
import json, pathlib, subprocess, sys
raiz = pathlib.Path(__file__).resolve().parent.parent
cred = json.loads((raiz / 'fotos-creditos.json').read_text())
corto = {k: {x: v[x] for x in ('autor', 'lic', 'url')} for k, v in cred.items() if (raiz / 'www/fotos' / f'{k}.jpg').exists()}
(raiz / 'www/js/creditos.js').write_text('// Generado por herramientas/preparar.py\nexport const CREDITOS = ' + json.dumps(corto, ensure_ascii=False, indent=1) + ';\n')
letras = ''.join(sorted({c for f in (raiz / 'www/js').glob('*.js') for c in f.read_text()} | set(map(chr, range(32, 383)))))
(pathlib.Path('/tmp') / 'letras.txt').write_text(letras)
for f in pathlib.Path(sys.argv[1]).glob('*.ttf'):
    subprocess.run(['pyftsubset', str(f), '--text-file=/tmp/letras.txt', '--flavor=woff2', '--layout-features=*', f'--output-file={raiz}/www/fuentes/{f.stem}.woff2'], check=True)
