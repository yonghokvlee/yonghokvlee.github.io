#!/usr/bin/env bash
# Crea android/ desde cero con el complemento de impresión, los iconos y sin permisos de más.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf android
npx cap add android
J=android/app/src/main/java/com/yonghokvlee/moldecabal
cp android-extra/java/*.java "$J/"
node android-extra/ajustar.mjs
npx cap sync android
# Los WebView de fábrica de Android 11 (Chrome 83) no entienden la sintaxis nueva: se traduce solo la copia de Android
node scripts/viejo.mjs android/app/src/main/assets/public
