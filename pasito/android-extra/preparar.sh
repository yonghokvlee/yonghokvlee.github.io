#!/usr/bin/env bash
# Copia www a dist con el puente de Capacitor, crea android/ y pone los íconos.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist android; cp -r www dist
cp node_modules/@capacitor/core/dist/capacitor.js dist/capacitor.js
sed -i 's#<script type="module" src="app.js">#<script src="capacitor.js"></script><script type="module" src="app.js">#' dist/index.html
npx cap add android
R=android/app/src/main/res
for d in mdpi hdpi xhdpi xxhdpi xxxhdpi; do cp android-extra/res/ic-$d.png $R/mipmap-$d/ic_launcher.png; cp android-extra/res/ic-$d.png $R/mipmap-$d/ic_launcher_round.png; cp android-extra/res/fg-$d.png $R/mipmap-$d/ic_launcher_foreground.png; done
sed -i 's/#FFFFFF/#23245C/I' $R/values/ic_launcher_background.xml
# AdMob: identificador de app de PRUEBA de Google. Cambiarlo por el real antes de publicar.
ADMOB_APP_ID="${ADMOB_APP_ID:-ca-app-pub-3940256099942544~3347511713}"
sed -i "s#</application>#    <meta-data android:name=\"com.google.android.gms.ads.APPLICATION_ID\" android:value=\"$ADMOB_APP_ID\"/>\n    </application>#" android/app/src/main/AndroidManifest.xml
grep -q "$ADMOB_APP_ID" android/app/src/main/AndroidManifest.xml
