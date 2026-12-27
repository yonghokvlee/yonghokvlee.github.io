"""Recorta la letra coreana a los signos que usa la app. Uso: python3 scripts/fuentes.py <carpeta node_modules/@fontsource>"""
import re, sys, subprocess, pathlib, shutil
fs, w = pathlib.Path(sys.argv[1]), pathlib.Path('www')
usa = ''.join(sorted(set(re.findall(r'[\u3000-\u303f\uac00-\ud7a3]', ''.join(p.read_text() for p in w.glob('js/*.js'))))))
for n in (400, 700):
    shutil.copy(fs / f'atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-{n}-normal.woff2', w / f'fonts/atk-{n}.woff2')
    subprocess.run(['pyftsubset', fs / f'ibm-plex-sans-kr/files/ibm-plex-sans-kr-korean-{n}-normal.woff2', '--text=' + usa, '--flavor=woff2', f'--output-file={w}/fonts/plexkr-{n}.woff2'], check=True)
for n in (400, 700):  # el cero de Atkinson lleva raya y en dinero y cartas se confunde: los números son de Plex
    subprocess.run(['pyftsubset', fs / f'ibm-plex-sans-kr/files/ibm-plex-sans-kr-latin-{n}-normal.woff2', '--text=0123456789', '--flavor=woff2', f'--output-file={w}/fonts/numeros-{n}.woff2'], check=True)
shutil.copy(fs / 'alegreya/files/alegreya-latin-800-normal.woff2', w / 'fonts/alegreya-800.woff2')
subprocess.run(['pyftsubset', fs / 'gowun-batang/files/gowun-batang-korean-700-normal.woff2', '--text=' + usa, '--flavor=woff2', f'--output-file={w}/fonts/gowun-700.woff2'], check=True)
for a, b in (('alegreya', 'LICENSE-alegreya'), ('gowun-batang', 'LICENSE-gowun'), ('atkinson-hyperlegible-next', 'LICENSE-atkinson'), ('ibm-plex-sans-kr', 'LICENSE-plex')): shutil.copy(fs / a / 'LICENSE', w / 'fonts' / b)
print(len(usa), 'signos')
