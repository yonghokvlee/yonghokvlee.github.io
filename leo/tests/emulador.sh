#!/usr/bin/env bash
# Instala la app en el emulador, sin internet, y la usa de verdad a través del WebView.
set -euo pipefail
. tests/firme.sh
mkdir -p pruebas; P=com.yonghokvlee.primerrenglon
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb shell pm grant $P android.permission.POST_NOTIFICATIONS
adb shell svc wifi disable; adb shell svc data disable
adb shell am start -W -n $P/.MainActivity
# Espera a que el WebView exista de verdad: el emulador recién encendido a veces tarda más de 12 s.
PID=""; for _ in $(seq 45); do PID=$(adb shell pidof $P | tr -d '\r' || true); [ -n "$PID" ] && adb shell cat /proc/net/unix | grep -q "webview_devtools_remote_$PID" && break; PID=""; sleep 2; done
if [ -z "$PID" ]; then adb exec-out screencap -p > pruebas/1-inicio.png; echo "La app no abrió"; adb logcat -d -t 400 | grep -iE "AndroidRuntime|$P|lowmemory|ANR|chromium" | tail -60; exit 1; fi
sleep 8; adb exec-out screencap -p > pruebas/1-inicio.png
adb forward tcp:9333 localabstract:webview_devtools_remote_$PID
node tests/emulador.mjs | tee pruebas/resultado.txt || true
adb exec-out screencap -p > pruebas/2-final.png
adb shell dumpsys alarm | grep -c "$P" | tee pruebas/alarmas.txt || true
grep -q "TODO BIEN" pruebas/resultado.txt
! grep -q "AD_ID" pruebas/paquete.txt # la primera versión no lleva SDK de anuncios
! grep -q "SCHEDULE_EXACT_ALARM" pruebas/paquete.txt # el recordatorio usa alarmas normales
