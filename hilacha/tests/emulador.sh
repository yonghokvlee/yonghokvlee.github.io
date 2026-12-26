#!/usr/bin/env bash
# Instala Hilacha en el emulador, sin internet, y juega con toques de verdad.
set -euo pipefail
mkdir -p pruebas; P=com.yonghokvlee.hilacha
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
if grep -q "permission.INTERNET" pruebas/paquete.txt; then echo "la app pide internet"; exit 1; fi
# El aviso de "no responde" del lanzador del emulador puede tapar la app y comerse los toques.
adb shell settings put global hide_error_dialogs 1
adb shell svc wifi disable; adb shell svc data disable
conectar() { adb shell am start -S -W -n $P/.MainActivity | tee -a pruebas/arranque.txt; sleep "$1"; adb forward --remove-all; adb forward tcp:9333 localabstract:webview_devtools_remote_"$(adb shell pidof $P | tr -d '\r')"; }
conectar 12
adb exec-out screencap -p > pruebas/inicio.png
adb shell dumpsys window | grep -E 'mCurrentFocus|mFocusedApp' || true
node tests/emulador.mjs juega | tee pruebas/juega.txt
adb exec-out screencap -p > pruebas/nudo.png
# Se cierra a la fuerza: al abrir, el avance sigue ahí.
adb shell am force-stop $P; sleep 2; conectar 10
node tests/emulador.mjs sigue | tee pruebas/sigue.txt
adb exec-out screencap -p > pruebas/sigue.png
# Atrás desde un nudo vuelve al inicio sin cerrar la app.
adb shell input keyevent KEYCODE_BACK; sleep 2
node tests/emulador.mjs inicio | tee pruebas/atras.txt
if adb logcat -d | grep "ANR in $P"; then echo "la app dejó de responder"; exit 1; fi
# Que la prueba no dé por buena una pantalla que nunca cambió.
adb shell dumpsys webviewupdate | grep -i "current webview" || true
[ "$(md5sum pruebas/inicio.png pruebas/nudo.png pruebas/sigue.png | cut -d' ' -f1 | sort -u | wc -l)" = 3 ] || { echo "PANTALLA QUIETA"; exit 1; }
if adb logcat -d | grep -E "chromium.*Uncaught"; then echo "error de JavaScript"; exit 1; fi
for f in juega sigue atras; do grep -q "TODO BIEN" pruebas/$f.txt; done
