#!/bin/bash
# Arma el receptor de prueba con las herramientas del SDK, sin Gradle. Deja pruebas/receptor.apk
set -e; cd "$(dirname "$0")"; S=../../pruebas/rec; mkdir -p "$S"
B=$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1); P=$(ls -d "$ANDROID_HOME"/platforms/android-[0-9]* | sort -V | tail -1)/android.jar
javac -nowarn -source 8 -target 8 -bootclasspath "$P" -d "$S" Recibe.java 2>/dev/null || javac -cp "$P" --release 11 -d "$S" Recibe.java
"$B/d8" --lib "$P" --min-api 24 --output "$S" "$S"/com/whatsapp/*.class
"$B/aapt2" link -I "$P" --manifest AndroidManifest.xml -o "$S/a.apk"; ( cd "$S" && zip -q a.apk classes.dex ); "$B/zipalign" -f 4 "$S/a.apk" "$S/b.apk"
[ -f "$S/k.jks" ] || keytool -genkeypair -keystore "$S/k.jks" -storepass prueba -keypass prueba -alias p -dname CN=prueba -keyalg RSA -validity 30 >/dev/null 2>&1
"$B/apksigner" sign --ks "$S/k.jks" --ks-pass pass:prueba --out ../../pruebas/receptor.apk "$S/b.apk"; rm -r "$S"
