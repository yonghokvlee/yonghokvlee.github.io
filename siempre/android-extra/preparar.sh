#!/bin/bash
# Crea android/ desde cero: juego en un solo archivo, íconos, vertical y sin permisos de más.
set -e
cd "$(dirname "$0")/.."
export PATH="$PATH:$HOME/.local/bin"
command -v pyftsubset >/dev/null || python3 -m pip install --user --break-system-packages -q fonttools brotli
rm -rf dist-uno android
npm run build
npx cap add android
node android-extra/ajustar.mjs
npx cap sync android
