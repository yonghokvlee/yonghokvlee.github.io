#!/usr/bin/env bash
# Copia www a dist con el puente de Capacitor, crea android/ y pone los íconos.
# Sin anuncios por defecto. Con ANUNCIOS=1 agrega AdMob (identificadores de prueba si no se dan los reales).
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist android; cp -r www dist
cp node_modules/@capacitor/core/dist/capacitor.js dist/capacitor.js
sed -i 's#<script type="module" src="app.js">#<script src="capacitor.js"></script><script type="module" src="app.js">#' dist/index.html
grep -q capacitor.js dist/index.html
if [ "${ANUNCIOS:-0}" = 1 ]; then
  npm i --no-save @capacitor-community/admob@9.1.2
  sed -i 's/ENCENDIDO = false/ENCENDIDO = true/' dist/ads.js; grep -q "ENCENDIDO = true" dist/ads.js
  # Capacitor solo reconoce plugins listados en package.json; el archivo se devuelve a su estado al terminar.
  cp package.json /tmp/onda-package.json; trap 'cp /tmp/onda-package.json package.json' EXIT
  node -e 'const f=require("fs"),p=JSON.parse(f.readFileSync("package.json"));p.dependencies["@capacitor-community/admob"]="9.1.2";f.writeFileSync("package.json",JSON.stringify(p,null,2))'
fi
npx cap add android
R=android/app/src/main/res
for d in mdpi hdpi xhdpi xxhdpi xxxhdpi; do cp android-extra/res/ic-$d.png $R/mipmap-$d/ic_launcher.png; cp android-extra/res/ic-$d.png $R/mipmap-$d/ic_launcher_round.png; cp android-extra/res/fg-$d.png $R/mipmap-$d/ic_launcher_foreground.png; done
sed -i 's/#FFFFFF/#D6322B/I' $R/values/ic_launcher_background.xml
if [ "${ANUNCIOS:-0}" = 1 ]; then
  ADMOB_APP_ID="${ADMOB_APP_ID:-ca-app-pub-3940256099942544~3347511713}"
  sed -i "s#</application>#    <meta-data android:name=\"com.google.android.gms.ads.APPLICATION_ID\" android:value=\"$ADMOB_APP_ID\"/>\n    </application>#" android/app/src/main/AndroidManifest.xml
  grep -q "$ADMOB_APP_ID" android/app/src/main/AndroidManifest.xml
fi
