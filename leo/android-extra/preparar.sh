#!/usr/bin/env bash
# Copia www a dist con el puente de Capacitor, crea android/ y pone los íconos. Sin SDK de anuncios (ver docs/광고.md).
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist android; cp -r www dist
cp node_modules/@capacitor/core/dist/capacitor.js dist/capacitor.js
sed -i 's#<script type="module" src="js/app.js">#<script src="capacitor.js"></script><script type="module" src="js/app.js">#' dist/index.html
grep -q capacitor.js dist/index.html
npx cap add android
node scripts/viejo.mjs android/app/src/main/assets/public # los WebView de fábrica de Android 11 (Chrome 83) no entienden la sintaxis de hoy
R=android/app/src/main/res
for d in mdpi hdpi xhdpi xxhdpi xxxhdpi; do cp android-extra/res/ic-$d.png $R/mipmap-$d/ic_launcher.png; cp android-extra/res/ic-$d.png $R/mipmap-$d/ic_launcher_round.png; cp android-extra/res/fg-$d.png $R/mipmap-$d/ic_launcher_foreground.png; done
sed -i 's/#FFFFFF/#F4B71E/I' $R/values/ic_launcher_background.xml
! grep -rq "gms.ads" android/app/src/main/AndroidManifest.xml
# El avance se queda en el teléfono, como dice la política de privacidad: sin copia en la nube.
sed -i 's/android:allowBackup="true"/android:allowBackup="false"/' android/app/src/main/AndroidManifest.xml
grep -q 'android:allowBackup="false"' android/app/src/main/AndroidManifest.xml
# Un recordatorio de lectura no necesita alarmas exactas: se quita ese permiso, que Google Play limita.
sed -i 's#<manifest xmlns:android="http://schemas.android.com/apk/res/android"#& xmlns:tools="http://schemas.android.com/tools"#; s#</manifest>#    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" tools:node="remove" />\n</manifest>#' android/app/src/main/AndroidManifest.xml
grep -q 'SCHEDULE_EXACT_ALARM" tools:node="remove"' android/app/src/main/AndroidManifest.xml
