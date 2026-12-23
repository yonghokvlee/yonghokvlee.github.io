#!/bin/bash
# Instala el APK en el emulador y lo usa con texto.
set -e; export PATH="$PATH:$HOME/.maestro/bin"; mkdir -p pruebas
adb install -r android/app/build/outputs/apk/debug/app-debug.apk; adb logcat -c
( cd pruebas && maestro test ../tests/flujo.yaml ) || { adb exec-out screencap -p > pruebas/falla.png; adb logcat -d | tail -400 > pruebas/log.txt; exit 1; }
adb logcat -d | grep -E "FATAL|chromium.*(ERROR|Uncaught)|Capacitor.*(Error|error)" > pruebas/errores.txt || true; ! grep FATAL pruebas/errores.txt
