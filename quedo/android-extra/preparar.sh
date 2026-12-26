#!/usr/bin/env bash
# Crea android/ desde cero, con los íconos y sin permisos de más.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf android
npx cap add android
node android-extra/ajustar.mjs
npx cap sync android
# Los teléfonos con Android 11 que nunca actualizaron traen Chrome 83: la copia de Android se pasa a su sintaxis.
node scripts/viejo.mjs android/app/src/main/assets/public
