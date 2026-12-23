#!/usr/bin/env bash
# Instala la app en el emulador, sin internet, y la usa de verdad a través del WebView.
set -euo pipefail
mkdir -p pruebas; P=com.yonghokvlee.primerrenglon
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb shell pm grant $P android.permission.POST_NOTIFICATIONS
adb shell svc wifi disable; adb shell svc data disable
adb shell am start -n $P/.MainActivity; sleep 12
adb exec-out screencap -p > pruebas/1-inicio.png
PID=$(adb shell pidof $P | tr -d '\r'); adb forward tcp:9333 localabstract:webview_devtools_remote_$PID
node tests/emulador.mjs | tee pruebas/resultado.txt || true
adb exec-out screencap -p > pruebas/2-final.png
adb shell dumpsys alarm | grep -c "$P" | tee pruebas/alarmas.txt || true
grep -q "TODO BIEN" pruebas/resultado.txt
! grep -q "AD_ID" pruebas/paquete.txt # la primera versión no lleva SDK de anuncios
! grep -q "SCHEDULE_EXACT_ALARM" pruebas/paquete.txt # el recordatorio usa alarmas normales
