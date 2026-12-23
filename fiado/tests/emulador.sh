#!/bin/bash
# Instala el APK en el emulador, lo abre y cierra varias veces y lo usa con texto.
set -e; export PATH="$PATH:$HOME/.maestro/bin"; mkdir -p pruebas; APP=com.yonghokvlee.apuntemelo
diagnostico() {
  adb exec-out screencap -p > pruebas/falla.png || true; adb logcat -d -b all > pruebas/log.txt || true
  echo "== qué pasó con la app"; grep -E "FATAL|AndroidRuntime|am_crash|am_kill|am_proc_died|am_anr|Force stopping|has died|ANR in|lowmemorykiller|START u0|am_finish|exitApp" pruebas/log.txt | grep -E "$APP|AndroidRuntime|FATAL|lowmem" | tail -40 | cut -c1-280
  echo "== web"; grep -E "Capacitor|chromium" pruebas/log.txt | tail -25 | cut -c1-280
  echo "== pantalla"; maestro hierarchy | grep -oE '"(text|accessibilityText)" : "[^"]+"' | sort -u | head -25 || true
}
# El iniciador del emulador a veces no responde y su aviso tapa la app; los fallos de la app se buscan en el log
adb shell settings put global hide_error_dialogs 1
adb install -r android/app/build/outputs/apk/debug/app-debug.apk; adb logcat -b all -c || true
for i in 1 2 3 4 5 6; do
  adb shell am start -W -n $APP/.MainActivity | grep -E "Status|TotalTime|LaunchState" | tr '\n' ' '; sleep 6
  if adb shell dumpsys activity activities | grep -E "ResumedActivity" | grep -q $APP; then echo "abierta $i"; else echo "SE CERRÓ $i"; diagnostico; exit 1; fi
  adb shell am force-stop $APP; sleep 1
done
( cd pruebas && maestro test ../tests/flujo.yaml ) || { diagnostico; exit 1; }
adb root; sleep 3; adb wait-for-device; adb shell settings put global auto_time 0; adb shell setprop persist.sys.timezone America/Guatemala; adb shell "date $(TZ=America/Guatemala date -d '+5 days' +%m%d)1800$(date +%Y).00"; sleep 5
( cd pruebas && maestro test ../tests/flujo-cierre.yaml ) || { diagnostico; exit 1; }
( cd pruebas && maestro test ../tests/flujo-copia.yaml ) || { diagnostico; exit 1; }
sleep 3; adb shell bmgr enable true; adb shell bmgr transport com.android.localtransport/.LocalTransport; adb shell am force-stop $APP; adb shell bmgr backupnow $APP
adb uninstall $APP; adb install android/app/build/outputs/apk/debug/app-debug.apk; sleep 3
( cd pruebas && maestro test ../tests/flujo-vuelve.yaml ) || { diagnostico; exit 1; }
echo "copia recuperada"; sleep 3; echo "== avisos programados"; adb shell dumpsys alarm | grep -c apuntemelo || true
adb logcat -d | grep -E "FATAL|chromium.*(ERROR|Uncaught)|Capacitor.*(Error|error)" > pruebas/errores.txt || true; cat pruebas/errores.txt; ! grep FATAL pruebas/errores.txt
if adb logcat -d -b events | grep -E "am_anr|am_crash" | grep $APP; then exit 1; fi
