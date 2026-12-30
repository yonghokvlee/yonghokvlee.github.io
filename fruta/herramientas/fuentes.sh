#!/bin/bash
# Recorta las letras a lo que usa el juego. Volver a correr al cambiar textos en coreano.
set -e; cd "$(dirname "$0")/.."; mkdir -p fuentes/web
KO=$(python3 -c "
import re,glob;s=''.join(open(f,encoding='utf8').read() for f in glob.glob('src/**/*.js',recursive=True)+['public/privacidad.html'])
print(''.join(sorted(set(re.findall('[\u3000-\u303f\uac00-\ud7a3]',s)))))")
LAT="U+0020-007E,U+00A1-00FF,U+2013,U+2014,U+2018-201D,U+2026,U+00D7"
pyftsubset fuentes/TitanOne.ttf --unicodes="$LAT" --flavor=woff2 --output-file=fuentes/web/titulo.woff2
python3 herramientas/renombra-titulo.py fuentes/web/titulo.woff2
pyftsubset fuentes/Baloo2.ttf --unicodes="$LAT" --flavor=woff2 --output-file=fuentes/web/texto.woff2
pyftsubset fuentes/Jua.ttf --text="$KO" --flavor=woff2 --output-file=fuentes/web/titulo-ko.woff2
pyftsubset fuentes/DongleBold.ttf --text="$KO" --flavor=woff2 --output-file=fuentes/web/texto-ko.woff2
ls -la fuentes/web
