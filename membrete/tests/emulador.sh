#!/bin/bash
# Usa el APK de verdad: hace y comparte un PDF, lo revisa, y comprueba que las hojas vuelven tras desinstalar.
. tests/firme.sh
set -ex; export PATH="$PATH:$HOME/.maestro/bin"; mkdir -p pruebas; APP=com.yonghokvlee.hojafirmada; APK=android/app/build/outputs/apk/debug/app-debug.apk
falla() { adb shell uiautomator dump /sdcard/v.xml && adb shell cat /sdcard/v.xml | grep -oE '(text|content-desc)="[^"]+"' | head -60 || true; adb exec-out screencap -p > pruebas/falla.png || true; adb logcat -d | grep -E "$APP|Capacitor|chromium|FATAL|BackupManager" | tail -60 | cut -c1-260; exit 1; }
adb install -r $APK; adb logcat -c || true
( cd pruebas && maestro test ../tests/flujo.yaml ) || falla
# El PDF que se compartió, sacado del teléfono
adb exec-out run-as $APP sh -c 'cat cache/hojas/*.pdf' > pruebas/telefono.pdf; pdftotext -layout pruebas/telefono.pdf - | tee pruebas/telefono.txt; grep -q "Q1,850.00" pruebas/telefono.txt; grep -q "No es factura" pruebas/telefono.txt; pdftoppm -r 80 -png pruebas/telefono.pdf pruebas/telefono
# WhatsApp no se puede instalar aquí: un receptor de prueba ocupa su lugar y confirma que otra app abre el PDF completo
adb shell input keyevent BACK; bash tests/receptor/hacer.sh; adb install -r pruebas/receptor.apk
( cd pruebas && maestro test ../tests/flujo-whatsapp.yaml ) || falla
adb exec-out run-as com.whatsapp cat files/recibido.pdf > pruebas/recibido.pdf; pdftotext -layout pruebas/recibido.pdf - | grep -q "Q1,850.00"; adb uninstall com.whatsapp
# En el Android viejo basta con que abra, escriba, guarde y haga el PDF; la copia de Google ya se prueba en el nuevo
if [ -n "$CORTO" ]; then adb shell dumpsys webviewupdate | grep -i current | tee pruebas/webview.txt; adb logcat -d | grep -E "FATAL EXCEPTION|Uncaught" && falla; exit 0; fi
adb shell input keyevent BACK; adb shell input keyevent HOME; sleep 2
guardado() { adb exec-out run-as $APP sh -c 'cat shared_prefs/*.xml' 2>/dev/null | grep -c 'Marta Estrada' || true; }
[ "$(guardado)" -gt 0 ] || { echo "La app no guardó la cotización"; falla; }
# Copia y vuelta con el transporte local, como al cambiar de teléfono
adb shell bmgr enable true; adb shell bmgr transport com.android.localtransport/.LocalTransport; adb shell settings put secure backup_local_transport_parameters 'is_encrypted=true' ; adb shell bmgr backupnow $APP | tee pruebas/copia.txt; grep -q "Success" pruebas/copia.txt
adb uninstall $APP; adb logcat -c || true; adb install $APK; sleep 5
# Lo normal es que Android la traiga solo al instalar. Si el emulador se salta ese paso, se le pide la misma copia a mano
if [ "$(guardado)" -eq 0 ]; then echo "Android no trajo la copia al instalar; se pide a mano"; adb logcat -d | grep -iE "backup|restore" | tail -25 | cut -c1-220 || true; adb shell am force-stop $APP; adb shell bmgr list sets; adb shell bmgr restore 1 $APP; sleep 3; fi
( cd pruebas && maestro test ../tests/flujo-volver.yaml ) || falla
# El archivo principal dañado de verdad (a la mitad): las hojas vuelven de la copia aparte y la app lo dice
sleep 3; adb shell am force-stop $APP; adb shell "run-as $APP ls -l files/libro"; adb shell "run-as $APP sh -c 'head -c 400 shared_prefs/CapacitorStorage.xml > cache/x && cat cache/x > shared_prefs/CapacitorStorage.xml'"; [ "$(guardado)" -eq 0 ] || { echo "No se pudo dañar el archivo"; falla; }
( cd pruebas && maestro test ../tests/flujo-danado.yaml ) || falla
adb logcat -d | grep -E "FATAL|Uncaught" > pruebas/errores.txt || true; cat pruebas/errores.txt; ! grep -E "FATAL EXCEPTION" pruebas/errores.txt
