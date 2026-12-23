#!/usr/bin/env bash
set -x; A=com.yonghokvlee.moldecabal; mkdir -p pruebas
export PATH="$PATH:$HOME/.maestro/bin"
adb install -r android/app/build/outputs/apk/debug/app-debug.apk; adb logcat -c || true
( cd pruebas && maestro test ../tests/flujo.yaml ); R=$?
adb shell run-as $A ls -l cache/moldes | tee pruebas/pdf.txt
for f in $(adb shell run-as $A ls cache/moldes | tr -d '\r'); do adb exec-out run-as $A cat cache/moldes/$f > pruebas/$f; done
adb logcat -d | grep -E "FATAL|Uncaught|Capacitor.*(Error|error)" | tee pruebas/errores.txt
[ $R -eq 0 ] || { maestro hierarchy > pruebas/jerarquia.txt; adb exec-out screencap -p > pruebas/fallo.png; }
! grep FATAL pruebas/errores.txt && exit $R
