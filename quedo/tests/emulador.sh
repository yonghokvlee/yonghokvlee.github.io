#!/usr/bin/env bash
# Instala el APK en el emulador y lo usa de verdad, sin internet.
set -euo pipefail
. tests/firme.sh
mkdir -p pruebas; P=com.yonghokvlee.mequedo
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb shell svc wifi disable; adb shell svc data disable; adb logcat -c
foto() { adb exec-out screencap -p > "pruebas/$1.png"; }
abrir() { adb shell am start -n $P/.MainActivity; sleep "$1"; PID=$(adb shell pidof $P | tr -d '\r'); adb forward tcp:9333 localabstract:webview_devtools_remote_$PID; }
# La página de privacidad dice que no pide ningún permiso; internet lo pone Capacitor
adb shell dumpsys package $P | sed -n '/requested permissions/,/install permissions/p' | tee pruebas/permisos.txt; ! grep -E 'NOTIFICATIONS|ALARM|LOCATION|BOOT|WAKE' pruebas/permisos.txt
abrir 14; foto 1-inicio
paso() { node tests/emulador.mjs "$1" 2>&1 | tee -a pruebas/resultado.txt || true; foto "$2"; }
paso apuntar 2-cuenta
adb shell am force-stop $P; abrir 9; paso volver 4-despues
adb shell input keyevent 4; sleep 2; paso atras 5-atras
paso danar 5-b-antes; adb shell am force-stop $P; abrir 9; foto 5-c-danado; paso salvado 5-d-salvado
adb shell am force-stop $P; adb shell settings put system font_scale 2.0; sleep 3; abrir 9; paso letra 5-e-letra; adb shell am force-stop $P; adb shell settings put system font_scale 1.0; sleep 3; abrir 9
paso compartir 6-compartir; sleep 3; foto 7-hoja-compartir
# Cuentan los errores de la app y los que ella le cause al sistema, no los de otros programas del teléfono
U=$(adb shell pm list packages -U $P | tr -d '\r' | sed -n "s/^package:$P uid://p"); test -n "$U"; echo "uid de la app: $U"
{ adb logcat -d --uid="$U" | grep -E "FATAL EXCEPTION|Uncaught"; adb logcat -d | grep -E "Uncaught.*UID $U\b|ANR in $P"; } | tee pruebas/errores.txt || true
test ! -s pruebas/errores.txt
test "$(grep -c 'TODO BIEN' pruebas/resultado.txt)" = 7
