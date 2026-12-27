#!/usr/bin/env bash
# Copia www a dist con el puente de Capacitor, crea android/ y pone íconos y ajustes nativos.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist android; cp -r www dist
cp node_modules/@capacitor/core/dist/capacitor.js dist/capacitor.js
sed -i 's#<script type="module" src="app.js">#<script src="capacitor.js"></script><script type="module" src="app.js">#' dist/index.html
npx cap add android
# Los teléfonos que no actualizan su WebView (Android 11 de fábrica, Chrome 83) no entienden la sintaxis de hoy: se traduce solo la copia de Android.
node scripts/viejo.mjs android/app/src/main/assets/public
R=android/app/src/main/res; A=android/app/src/main/AndroidManifest.xml
for d in mdpi hdpi xhdpi xxhdpi xxxhdpi; do cp android-extra/res/ic-$d.png $R/mipmap-$d/ic_launcher.png; cp android-extra/res/ic-$d.png $R/mipmap-$d/ic_launcher_round.png; cp android-extra/res/fg-$d.png $R/mipmap-$d/ic_launcher_foreground.png; done
sed -i 's/#FFFFFF/#B92F23/I' $R/values/ic_launcher_background.xml
# Los datos se quedan en el teléfono (lo dice la app) y la app no necesita internet.
sed -i 's/android:allowBackup="true"/android:allowBackup="false"/; s#<activity#<activity android:screenOrientation="portrait"#' $A
sed -i 's#<uses-permission android:name="android.permission.INTERNET" />#<uses-permission android:name="android.permission.INTERNET" tools:node="remove" />#; s#<manifest #<manifest xmlns:tools="http://schemas.android.com/tools" #' $A
# Los botones de volumen del teléfono mueven la voz desde el primer momento.
cat > android/app/src/main/java/com/yonghokvlee/maicito/MainActivity.java <<'J'
package com.yonghokvlee.maicito;

import android.media.AudioManager;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle estado) {
        super.onCreate(estado);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
    }
}
J
