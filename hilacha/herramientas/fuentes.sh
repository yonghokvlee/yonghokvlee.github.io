#!/usr/bin/env bash
# Recorta Bagel Fat One, Nunito y Gowun Dodum (OFL, de github.com/google/fonts) a las letras que usa la app.
# Uso: herramientas/fuentes.sh <carpeta con bagel.ttf, nunito.ttf (variable) y gowun.ttf>
set -euo pipefail
cd "$(dirname "$0")/.."
fonttools varLib.instancer -q "$1/nunito.ttf" wght=700 -o /tmp/nunito-700.ttf
corta() { pyftsubset "$1" --text-file=www/js/i18n.js --unicodes="$3" --flavor=woff2 --output-file="www/fonts/$2.woff2"; }
corta "$1/bagel.ttf" bagel U+20-7E,U+A1,U+BF,U+C0-FF,U+D7
corta /tmp/nunito-700.ttf nunito U+20-7E,U+A0-FF
corta "$1/gowun.ttf" gowun U+20-7E
