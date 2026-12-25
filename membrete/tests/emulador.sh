#!/bin/bash
# Usa el APK de verdad: hace y comparte un PDF, lo revisa, y comprueba que las hojas vuelven tras desinstalar.
set -ex; export PATH="$PATH:$HOME/.maestro/bin"; mkdir -p pruebas; APP=com.yonghokvlee.hojafirmada; APK=android/app/build/outputs/apk/debug/app-debug.apk
# Los avisos del propio sistema («Pixel Launcher no responde») tapan la app en el emulador recién encendido
adb shell cmd alarm set-timezone America/Guatemala || true; adb shell settings put global hide_error_dialogs 1; adb shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS || true
falla() { adb shell uiautomator dump /sdcard/v.xml && adb shell cat /sdcard/v.xml | grep -oE '(text|content-desc)="[^"]+"' | head -60 || true; adb exec-out screencap -p > pruebas/falla.png || true; adb logcat -d | grep -E "$APP|Capacitor|chromium|FATAL|BackupManager" | tail -60 | cut -c1-260; exit 1; }
adb install -r $APK; adb logcat -c || true
( cd pruebas && maestro test ../tests/flujo.yaml ) || falla
# El PDF que se compartió, sacado del teléfono
adb exec-out run-as $APP sh -c 'cat cache/hojas/*.pdf' > pruebas/telefono.pdf; pdftotext -layout pruebas/telefono.pdf - | tee pruebas/telefono.txt; grep -q "Q1,850.00" pruebas/telefono.txt; grep -q "No es factura" pruebas/telefono.txt; pdftoppm -r 80 -png pruebas/telefono.pdf pruebas/telefono
adb shell input keyevent BACK; adb shell input keyevent HOME; sleep 2
# Copia y vuelta con el transporte local, como al cambiar de teléfono
adb shell bmgr enable true; adb shell bmgr transport com.android.localtransport/.LocalTransport; adb shell settings put secure backup_local_transport_parameters 'is_encrypted=true' ; adb shell bmgr backupnow $APP | tee pruebas/copia.txt; grep -q "Success" pruebas/copia.txt
adb uninstall $APP; adb install $APK; sleep 3
( cd pruebas && maestro test ../tests/flujo-volver.yaml ) || falla
adb logcat -d | grep -E "FATAL|Uncaught" > pruebas/errores.txt || true; cat pruebas/errores.txt; ! grep -E "FATAL EXCEPTION" pruebas/errores.txt
