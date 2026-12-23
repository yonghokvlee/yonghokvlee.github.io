#!/usr/bin/env bash
# Copia www a dist con el puente de Capacitor, crea android/ y pone los íconos.
# Sin anuncios en el primer lanzamiento (ver docs).
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist android; cp -r www dist
cp node_modules/@capacitor/core/dist/capacitor.js dist/capacitor.js
sed -i 's#<script type="module" src="app.js">#<script src="capacitor.js"></script><script type="module" src="app.js">#' dist/index.html
grep -q capacitor.js dist/index.html
npx cap add android
R=android/app/src/main/res
for d in mdpi hdpi xhdpi xxhdpi xxxhdpi; do cp android-extra/res/ic-$d.png $R/mipmap-$d/ic_launcher.png; cp android-extra/res/ic-$d.png $R/mipmap-$d/ic_launcher_round.png; cp android-extra/res/fg-$d.png $R/mipmap-$d/ic_launcher_foreground.png; done
sed -i 's/#[0-9A-F]*</#FFFFFF</I' $R/values/ic_launcher_background.xml
