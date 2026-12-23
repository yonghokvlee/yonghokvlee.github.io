#!/usr/bin/env bash
# Copia www a dist con el puente de Capacitor, crea android/ y pone los íconos.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist android; cp -r www dist
cp node_modules/@capacitor/core/dist/capacitor.js dist/capacitor.js
sed -i 's#<script type="module" src="app.js">#<script src="capacitor.js"></script><script type="module" src="app.js">#' dist/index.html
# Anuncios apagados por defecto: sin ANUNCIOS=1 el SDK no entra en la app.
if [ "${ANUNCIOS:-0}" = 1 ]; then npm i --no-save @capacitor-community/admob@9.1.2; fi
npx cap add android
R=android/app/src/main/res
for d in mdpi hdpi xhdpi xxhdpi xxxhdpi; do cp android-extra/res/ic-$d.png $R/mipmap-$d/ic_launcher.png; cp android-extra/res/ic-$d.png $R/mipmap-$d/ic_launcher_round.png; cp android-extra/res/fg-$d.png $R/mipmap-$d/ic_launcher_foreground.png; done
sed -i 's/#FFFFFF/#B4122F/I' $R/values/ic_launcher_background.xml
if [ "${ANUNCIOS:-0}" = 1 ]; then
# AdMob: identificador de app de PRUEBA de Google. Cambiarlo por el real antes de publicar.
ADMOB_APP_ID="${ADMOB_APP_ID:-ca-app-pub-3940256099942544~3347511713}"
sed -i "s#</application>#    <meta-data android:name=\"com.google.android.gms.ads.APPLICATION_ID\" android:value=\"$ADMOB_APP_ID\"/>\n    </application>#" android/app/src/main/AndroidManifest.xml
grep -q "$ADMOB_APP_ID" android/app/src/main/AndroidManifest.xml
else
  ! grep -rq "gms.ads" android/app/src/main/AndroidManifest.xml
fi
# Los avisos pueden llegar unos minutos tarde: se quita el permiso de alarma exacta que añade el complemento.
M=android/app/src/main/AndroidManifest.xml
grep -q 'xmlns:tools' $M || sed -i 's#<manifest #<manifest xmlns:tools="http://schemas.android.com/tools" #' $M
sed -i 's#</manifest>#    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" tools:node="remove"/>\n</manifest>#' $M
grep -q 'SCHEDULE_EXACT_ALARM" tools:node="remove"' $M
