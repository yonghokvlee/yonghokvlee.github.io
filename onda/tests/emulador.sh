#!/usr/bin/env bash
# Instala la app en el emulador y la usa a través del WebView. $1 = "" (primer lanzamiento, sin internet) o "anuncio".
set -euo pipefail
. tests/firme.sh
mkdir -p pruebas; P=com.yonghokvlee.doceanimales; M="${1:-}"
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
# El permiso de avisos existe desde Android 13.
if [ "$(adb shell getprop ro.build.version.sdk | tr -d "\r")" -ge 33 ]; then adb shell pm grant $P android.permission.POST_NOTIFICATIONS; fi
if [ -z "$M" ]; then adb shell svc wifi disable; adb shell svc data disable; else sleep 10; fi
adb shell am start -n $P/.MainActivity; sleep 12
PID=$(adb shell pidof $P | tr -d '\r'); adb forward tcp:9333 localabstract:webview_devtools_remote_$PID
node tests/emulador.mjs $M | tee pruebas/resultado.txt || true
adb exec-out screencap -p > pruebas/pantalla.png
if [ -z "$M" ]; then
  # Acepta el widget en el diálogo del sistema y lo fotografía en la pantalla de inicio.
  adb shell uiautomator dump /sdcard/u.xml >/dev/null; adb pull /sdcard/u.xml pruebas/dialogo.xml >/dev/null || true
  XY=$(python3 -c "import re;s=open('pruebas/dialogo.xml').read();m=re.search(r'text=\"Add[^\"]*\"[^>]*bounds=\"\[(\d+),(\d+)\]\[(\d+),(\d+)\]',s,re.I);print((int(m[1])+int(m[3]))//2,(int(m[2])+int(m[4]))//2) if m else None" || true)
  [ -n "$XY" ] && adb shell input tap $XY; sleep 2; adb shell input keyevent KEYCODE_HOME; sleep 3; adb exec-out screencap -p > pruebas/widget.png
  adb shell dumpsys appwidget > pruebas/widget.txt; grep -q "HoyWidget" pruebas/widget.txt
  ! adb logcat -d | grep -E "OndaWidget|FATAL EXCEPTION" | tee pruebas/errores.txt | grep .
fi
grep -q "TODO BIEN" pruebas/resultado.txt
