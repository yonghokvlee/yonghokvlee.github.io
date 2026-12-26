#!/usr/bin/env bash
# Copia www a dist con el puente de Capacitor, crea android/ y lo ajusta. Lo usa también el flujo android-play.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist android; cp -r www dist; rm dist/sw.js
cp node_modules/@capacitor/core/dist/capacitor.js dist/js/capacitor.js
sed -i 's#<script type="module"#<script src="js/capacitor.js"></script>\n&#' dist/index.html
npx cap add android
cp android-extra/java/*.java android/app/src/main/java/com/yonghokvlee/sillallena/
node android-extra/ajustar.mjs
# Los teléfonos con Android 11 sin actualizar traen Chrome 83: la copia de Android se pasa a sintaxis que ellos entienden.
node scripts/viejo.mjs android/app/src/main/assets/public
