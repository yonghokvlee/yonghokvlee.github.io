#!/usr/bin/env bash
# Recorta Zilla Slab y Hahmlet (OFL) a las letras que usa la app.
# Uso: herramientas/fuentes.sh <node_modules con @fontsource/zilla-slab> <Hahmlet variable .ttf>
set -euo pipefail
cd "$(dirname "$0")/.."
for p in 500 700; do cp "$1/@fontsource/zilla-slab/files/zilla-slab-latin-$p-normal.woff2" www/fonts/zilla-$p.woff2
  fonttools varLib.instancer -q "$2" wght=$p -o /tmp/h-$p.ttf
  pyftsubset /tmp/h-$p.ttf --text-file=www/js/i18n.js --unicodes=U+20-7E --flavor=woff2 --output-file=www/fonts/hahmlet-$p.woff2
done
