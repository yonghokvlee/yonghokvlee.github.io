#!/usr/bin/env bash
# Instala Pasito en el emulador y lo usa de verdad a través del WebView.
set -euo pipefail
mkdir -p pruebas; P=com.yonghokvlee.pasito
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb shell pm grant $P android.permission.POST_NOTIFICATIONS
adb shell svc wifi disable; adb shell svc data disable
adb shell am start -n $P/.MainActivity; sleep 12
PID=$(adb shell pidof $P | tr -d '\r'); adb forward tcp:9333 localabstract:webview_devtools_remote_$PID
node tests/emulador.mjs | tee pruebas/resultado.txt || true
adb exec-out screencap -p > pruebas/pantalla.png
adb shell dumpsys alarm | grep -c "$P" | tee pruebas/alarmas.txt
grep -q "TODO BIEN" pruebas/resultado.txt
if [ "${ANUNCIOS:-0}" = 1 ]; then
# Segunda parte: con internet, el anuncio de prueba sale solo al terminar.
adb shell svc wifi enable; adb shell svc data enable; sleep 15
node tests/emulador.mjs anuncio | tee pruebas/anuncio.txt || true
adb shell dumpsys activity activities | grep -m3 -i "AdActivity" | tee pruebas/adactivity.txt || true
adb exec-out screencap -p > pruebas/anuncio.png
grep -q "TODO BIEN" pruebas/anuncio.txt
else
  ! grep -q "AD_ID" pruebas/paquete.txt # la primera versión no lleva SDK de anuncios
fi
