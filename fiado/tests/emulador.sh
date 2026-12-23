#!/bin/bash
# Instala el APK en el emulador y lo usa con texto.
set -e; export PATH="$PATH:$HOME/.maestro/bin"; mkdir -p pruebas
adb install -r android/app/build/outputs/apk/debug/app-debug.apk; adb logcat -c
( cd pruebas && maestro test ../tests/flujo.yaml ) || { adb exec-out screencap -p > pruebas/falla.png; adb logcat -d | tail -400 > pruebas/log.txt; ~/.maestro/bin/maestro hierarchy | grep -oE '"(text|accessibilityText)" : "[^"]+"' | sort -u | head -40; exit 1; }
adb root; sleep 3; adb wait-for-device; adb shell settings put global auto_time 0; adb shell setprop persist.sys.timezone America/Guatemala; adb shell "date $(TZ=America/Guatemala date -d '+5 days' +%m%d)1800$(date +%Y).00"; adb logcat -c
( cd pruebas && maestro test ../tests/flujo-cierre.yaml ) || { maestro hierarchy | grep -oE '"(text|accessibilityText|package)" : "[^"]+"' | sort -u | head -40; adb logcat -d | grep -E 'Capacitor|chromium|FATAL|ANR' | tail -40; exit 1; }
sleep 3; echo "== avisos programados"; adb shell dumpsys alarm | grep -c apuntemelo || true
adb logcat -d | grep -E "FATAL|chromium.*(ERROR|Uncaught)|Capacitor.*(Error|error)" > pruebas/errores.txt || true; cat pruebas/errores.txt; ! grep FATAL pruebas/errores.txt
