#!/usr/bin/env bash
# Instala el APK en el emulador y lo usa de verdad a través del WebView, primero sin internet.
set -euo pipefail
mkdir -p pruebas; . tests/firme.sh; P=com.yonghokvlee.cartas
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb shell pm grant $P android.permission.POST_NOTIFICATIONS
adb shell svc wifi disable; adb shell svc data disable; adb logcat -c
adb shell am start -n $P/.MainActivity; sleep 12
foto() { adb exec-out screencap -p > "pruebas/$1.png"; }
puente() { PID=$(adb shell pidof $P | tr -d '\r'); adb forward tcp:9333 localabstract:webview_devtools_remote_$PID; }
puente; foto 1-inicio
node tests/emulador.mjs cachar mandar | tee pruebas/resultado.txt || true
sleep 3; foto 1b-compartir; adb shell dumpsys activity activities | grep -m1 -E "topResumed.*(Chooser|Resolver)" | tee pruebas/compartir.txt || true
adb shell input keyevent BACK; sleep 2
node tests/emulador.mjs usar | tee -a pruebas/resultado.txt || true
foto 2-resultado
adb shell dumpsys alarm | grep -c "$P" | tee pruebas/alarmas.txt || true
# se cierra por completo y nada se pierde
adb shell am force-stop $P; adb shell am start -n $P/.MainActivity; sleep 8; puente
node tests/emulador.mjs volver | tee -a pruebas/resultado.txt || true
foto 3-despues
# WhatsApp sale de la app hacia el enlace
node tests/emulador.mjs mandar | tee -a pruebas/resultado.txt || true
sleep 4; adb shell dumpsys activity activities | grep -m3 -iE "wa\.me|topResumed" | tee pruebas/whatsapp.txt || true; foto 4-whatsapp
# "Uncaught remote exception" de JavaBinder viene de los servicios del sistema (sale al abrir Chrome), no de esta app
adb logcat -d | grep -E "FATAL EXCEPTION|Uncaught" | grep -v "JavaBinder: .*Uncaught remote exception" | tee pruebas/errores.txt || true
test ! -s pruebas/errores.txt
test "$(grep -c 'TODO BIEN' pruebas/resultado.txt)" = 4
test -s pruebas/compartir.txt
! grep -q "topResumed.*$P" pruebas/whatsapp.txt
