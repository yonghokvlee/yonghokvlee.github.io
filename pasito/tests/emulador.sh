#!/usr/bin/env bash
# Instala Pasito en el emulador y lo usa de verdad a través del WebView.
set -euo pipefail
mkdir -p pruebas; P=com.yonghokvlee.pasito
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb shell pm grant $P android.permission.POST_NOTIFICATIONS
adb shell svc wifi disable; adb shell svc data disable
adb shell am start -n $P/.MainActivity; sleep 12
PID=$(adb shell pidof $P | tr -d '\r'); adb forward tcp:9333 localabstract:webview_devtools_remote_$PID
node tests/emulador.mjs | tee pruebas/resultado.txt
adb exec-out screencap -p > pruebas/pantalla.png
adb shell dumpsys alarm | grep -c "$P" | tee pruebas/alarmas.txt
grep -q "TODO BIEN" pruebas/resultado.txt
