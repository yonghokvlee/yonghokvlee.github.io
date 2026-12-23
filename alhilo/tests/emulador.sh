#!/usr/bin/env bash
set -x; A=com.yonghokvlee.alhilo; mkdir -p pruebas
export PATH="$PATH:$HOME/.maestro/bin"
# Los avisos de "la aplicación no responde" del propio emulador tapan la pantalla
adb shell settings put global hide_error_dialogs 1; adb shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS >/dev/null; sleep 20
adb install -r android/app/build/outputs/apk/debug/app-debug.apk; adb logcat -c || true
( cd pruebas && maestro test ../tests/flujo.yaml ); R=$?
[ $R -ne 0 ] && { adb exec-out screencap -p > pruebas/9-fallo.png; maestro hierarchy | grep -oE '"(text|accessibilityText)" : "[^"]+"' | sort -u | head -60; }
adb logcat -d | grep -E "FATAL|Capacitor|chromium" | cut -c1-300 | tail -40 | tee pruebas/registro.txt
set +x
# Las capturas van también al registro, en pequeño, para verlas sin descargar nada
for f in $(find pruebas -name "*.png" | sort); do echo "IMG $(basename $f) $(convert $f -resize 330x -quality 55 jpg:- | base64 -w0)"; done
! grep FATAL pruebas/registro.txt && exit $R
