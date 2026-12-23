#!/usr/bin/env bash
# Copia www a dist con el puente de Capacitor, crea android/ y pone íconos y ajustes nativos.
# Sin anuncios en el primer lanzamiento.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist android; cp -r www dist
cp node_modules/@capacitor/core/dist/capacitor.js dist/capacitor.js
sed -i 's#<script type="module" src="js/app.js">#<script src="capacitor.js"></script><script type="module" src="js/app.js">#' dist/index.html
grep -q capacitor.js dist/index.html
npx cap add android
R=android/app/src/main/res; A=android/app/src/main/AndroidManifest.xml
for d in mdpi hdpi xhdpi xxhdpi xxxhdpi; do cp android-extra/res/ic-$d.png $R/mipmap-$d/ic_launcher.png; cp android-extra/res/ic-$d.png $R/mipmap-$d/ic_launcher_round.png; cp android-extra/res/fg-$d.png $R/mipmap-$d/ic_launcher_foreground.png; done
sed -i 's/#FFFFFF/#1F3458/I' $R/values/ic_launcher_background.xml
# Vertical, con vibración y sin internet: la app no lo necesita.
sed -i 's#<activity#<activity android:screenOrientation="portrait"#' $A
sed -i 's#<uses-permission android:name="android.permission.INTERNET" />#<uses-permission android:name="android.permission.INTERNET" tools:node="remove" /><uses-permission android:name="android.permission.VIBRATE" />#; s#<manifest #<manifest xmlns:tools="http://schemas.android.com/tools" #' $A
grep -q VIBRATE $A
