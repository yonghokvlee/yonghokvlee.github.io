#!/usr/bin/env bash
set -x; A=com.yonghokvlee.moldecabal; mkdir -p pruebas
. tests/firme.sh
export PATH="$PATH:$HOME/.maestro/bin"
# Los avisos de "la aplicación no responde" del propio emulador tapan la pantalla
adb shell settings put global hide_error_dialogs 1; adb shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS >/dev/null; sleep 20
adb install -r android/app/build/outputs/apk/debug/app-debug.apk; adb logcat -c || true
( cd pruebas && timeout 600 maestro test ../tests/flujo.yaml ); R=$?
if [ $R -ne 0 ]; then
  adb exec-out screencap -p > pruebas/9-fallo.png; timeout 90 maestro hierarchy > pruebas/jerarquia.txt
  grep -oE '"(text|accessibilityText)" : "[^"]+"' pruebas/jerarquia.txt | sort -u | head -60
fi
adb shell run-as $A ls -l cache/moldes | tee pruebas/pdf.txt
adb shell dumpsys package com.google.android.webview | grep -m1 versionName
adb logcat -d | grep -E "FATAL|Capacitor|chromium|moldecabal.*(died|kill|ANR|crash|finish)|lowmemorykiller|Fatal signal|ANR in|Displayed|START u0" | cut -c1-300 | grep -v "Handling local request\|Registering plugin" | tail -60 | tee pruebas/registro.txt
set +x
# Las capturas van también al registro, en pequeño, para verlas sin descargar nada
for f in $(find pruebas -name "*.png" | sort); do echo "IMG $(basename $f) $(convert $f -resize 330x -quality 55 jpg:- | base64 -w0)"; done
! grep FATAL pruebas/registro.txt && exit $R
