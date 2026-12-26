#!/usr/bin/env bash
# Instala Mi Cuchubal en el emulador, sin internet, y lo usa a través del WebView.
set -euo pipefail
. tests/firme.sh
mkdir -p pruebas; P=com.yonghokvlee.cuchubal
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb shell pm grant $P android.permission.POST_NOTIFICATIONS
adb shell svc wifi disable; adb shell svc data disable
adb shell am start -n $P/.MainActivity; sleep 12
PID=$(adb shell pidof $P | tr -d '\r'); adb forward tcp:9333 localabstract:webview_devtools_remote_$PID
node tests/emulador.mjs | tee pruebas/resultado.txt
adb exec-out screencap -p > pruebas/compartir.png
adb shell dumpsys activity activities | grep -iE "chooser|resolver" | head -3 | tee pruebas/compartir.txt
grep -q "TODO BIEN" pruebas/resultado.txt && test -s pruebas/compartir.txt
