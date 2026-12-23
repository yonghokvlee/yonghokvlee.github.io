#!/usr/bin/env bash
# Instala la app en el emulador y la usa a través del WebView. $1 = "" (primer lanzamiento, sin internet) o "anuncio".
set -euo pipefail
mkdir -p pruebas; P=com.yonghokvlee.onda; M="${1:-}"
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb shell pm grant $P android.permission.POST_NOTIFICATIONS
if [ -z "$M" ]; then adb shell svc wifi disable; adb shell svc data disable; else sleep 10; fi
adb shell am start -n $P/.MainActivity; sleep 12
PID=$(adb shell pidof $P | tr -d '\r'); adb forward tcp:9333 localabstract:webview_devtools_remote_$PID
node tests/emulador.mjs $M | tee pruebas/resultado.txt || true
adb exec-out screencap -p > pruebas/pantalla.png
grep -q "TODO BIEN" pruebas/resultado.txt
