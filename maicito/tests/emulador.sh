#!/usr/bin/env bash
# Instala Maicito en el emulador, sin internet, y lo usa a través del WebView.
set -euo pipefail
. tests/firme.sh
mkdir -p pruebas; P=com.yonghokvlee.maicito
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
if grep -q "permission.INTERNET" pruebas/paquete.txt; then echo "la app pide internet"; exit 1; fi
# Recién encendido, el emulador tarda en soltar la red: se insiste hasta un minuto y, si no se corta, falla.
con_red() { adb shell ping -c 1 -W 3 8.8.8.8 >/dev/null 2>&1; }
for _ in $(seq 12); do adb shell svc wifi disable; adb shell svc data disable; sleep 3; con_red || break; sleep 2; done
# navigator.onLine siempre dice que sí en una app sin permiso de red; se pregunta al teléfono.
if con_red; then echo "el emulador sigue con internet"; exit 1; fi
conectar() { adb shell am start -n $P/.MainActivity; sleep "$1"; adb forward --remove-all; adb forward tcp:9333 localabstract:webview_devtools_remote_"$(adb shell pidof $P | tr -d '\r')"; }
conectar 12
node tests/emulador.mjs canta | tee pruebas/canta.txt
adb shell dumpsys window | grep -E "KEEP_SCREEN_ON" | head -3 | tee pruebas/pantalla.txt
adb shell dumpsys audio | grep -iE "$P|state:started" | head -10 | tee pruebas/audio.txt || true
adb exec-out screencap -p > pruebas/canta.png
# Otra app encima y de regreso: debe detenerse y seguir sola desde la misma carta.
node tests/emulador.mjs foto > pruebas/antes.json
adb shell input keyevent KEYCODE_HOME; sleep 8; adb shell am start -n $P/.MainActivity; sleep 6
node tests/emulador.mjs vuelve | tee pruebas/vuelve.txt
# Se cierra a la fuerza: al abrir ofrece seguir la partida.
adb shell am force-stop $P; sleep 2; conectar 10
node tests/emulador.mjs retoma | tee pruebas/retoma.txt
node tests/emulador.mjs gestos | tee pruebas/gestos.txt
adb exec-out screencap -p > pruebas/gestos.png
node tests/emulador.mjs manda | tee pruebas/manda.txt
adb exec-out screencap -p > pruebas/compartir.png
adb shell dumpsys activity activities | grep -iE "chooser|resolver" | head -3 | tee pruebas/compartir.txt
for f in canta vuelve retoma gestos manda; do grep -q "TODO BIEN" pruebas/$f.txt; done
test -s pruebas/compartir.txt && test -s pruebas/pantalla.txt
