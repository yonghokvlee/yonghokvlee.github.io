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
sed -i 's/#FFFFFF/#A9DDF8/I' $R/values/ic_launcher_background.xml
# Vertical, con vibración y sin internet: la app no lo necesita.
sed -i 's#<activity#<activity android:screenOrientation="portrait"#' $A
sed -i 's#<uses-permission android:name="android.permission.INTERNET" />#<uses-permission android:name="android.permission.INTERNET" tools:node="remove" /><uses-permission android:name="android.permission.VIBRATE" />#; s#<manifest #<manifest xmlns:tools="http://schemas.android.com/tools" #' $A
grep -q VIBRATE $A
# La versión que se ve en Play sale de package.json; el versionCode lo pone el flujo android-play.
V=$(node -p "require('./package.json').version"); sed -i "s/versionName \"1.0\"/versionName \"$V\"/" android/app/build.gradle
grep -q "versionName \"$V\"" android/app/build.gradle
# Se apunta a Android 16, lo que pide Play y lo que se prueba en el emulador. La plantilla no lo dice y Gradle tomaría el 37.
sed -i -E '/targetSdkVersion /d; s/^( *)minSdkVersion .*/&\n\1targetSdkVersion 36/' android/app/build.gradle; grep -q 'targetSdkVersion 36' android/app/build.gradle
