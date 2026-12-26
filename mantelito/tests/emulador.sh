#!/usr/bin/env bash
# Instala el APK en el emulador, sin internet, y juega de verdad a través del WebView.
. tests/firme.sh
set -euo pipefail
mkdir -p pruebas; P=com.yonghokvlee.mantelito
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb shell pm grant $P android.permission.POST_NOTIFICATIONS
adb shell svc wifi disable; adb shell svc data disable; adb logcat -c
foto() { adb exec-out screencap -p > "pruebas/$1.png"; }
abre() { adb shell am start -n $P/.MainActivity; sleep "$1"; PID=$(adb shell pidof $P | tr -d '\r'); adb forward tcp:9333 localabstract:webview_devtools_remote_$PID; }
abre 14; foto 1-inicio
node tests/emulador.mjs mitad | tee pruebas/resultado.txt || true; foto 2-mitad
sleep 7 # el WebView de Android escribe localStorage al disco cada pocos segundos
adb shell am force-stop $P; abre 8 # se cierra de golpe a media partida: nada se pierde
node tests/emulador.mjs termina | tee -a pruebas/resultado.txt || true; foto 3-novela
adb shell input keyevent KEYCODE_BACK; sleep 2; foto 4-atras
# Solo cuentan los fallos de esta app: otros procesos del sistema también escriben "Uncaught". Se imprimen aparte, con el UID de la app, para poder comparar.
N=$(adb shell dumpsys package $P | tr -d '\r' | grep -oE '(userId|appId)=[0-9]+' | head -1 | cut -d= -f2); test -n "$N"; echo "uid de la app: $N"
adb logcat -d | grep -A12 "Uncaught remote" | head -40 || true
{ adb logcat -d --uid="$N" | grep -E "FATAL EXCEPTION|Uncaught"; adb logcat -d | grep -E "(UID |Process: )($N|$P)"; } | tee pruebas/errores.txt || true
test ! -s pruebas/errores.txt
test "$(grep -c 'TODO BIEN' pruebas/resultado.txt)" = 2
