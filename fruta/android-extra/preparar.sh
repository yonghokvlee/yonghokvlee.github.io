#!/bin/bash
# Crea android/ desde cero: el juego adentro, íconos, vertical, pantalla completa y sin permisos de más.
set -e
cd "$(dirname "$0")/.."
rm -rf dist android
npm run build
npx cap add android
node android-extra/ajustar.mjs
npx cap sync android
