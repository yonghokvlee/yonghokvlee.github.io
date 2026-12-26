#!/usr/bin/env bash
# Instala la app en el emulador, sin internet, y juega los primeros pisos a través del WebView.
set -euo pipefail
. tests/firme.sh
mkdir -p pruebas; P=com.yonghokvlee.almuerzo
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb shell svc wifi disable; adb shell svc data disable
adb shell am start -n $P/.MainActivity; sleep 12
PID=$(adb shell pidof $P | tr -d '\r'); adb forward tcp:9333 localabstract:webview_devtools_remote_$PID
adb exec-out screencap -p > pruebas/0-inicio.png
node tests/emulador.mjs | tee pruebas/resultado.txt || true
adb exec-out screencap -p > pruebas/9-final.png
grep -q "TODO BIEN" pruebas/resultado.txt
