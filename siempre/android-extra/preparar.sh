#!/bin/bash
# Crea android/ desde cero: juego en un solo archivo, íconos, vertical y sin permisos de más.
set -e; cd "$(dirname "$0")/.."; command -v pyftsubset >/dev/null || python3 -m pip install --user --break-system-packages -q fonttools brotli; export PATH="$PATH:$HOME/.local/bin"
npm run build
# La app abre el juego de apretar la bolsa (prueba/apretar.js), en un solo archivo.
node prueba/armar.mjs apretar; rm -rf dist/arte dist/letras; cp dist-uno/apretar.html dist/index.html
rm -rf android; npx cap add android; node android-extra/ajustar.mjs; npx cap sync android
