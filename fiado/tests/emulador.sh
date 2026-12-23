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
# Google Play Services se actualiza y reinicia solo después de arrancar el emulador, y Android cierra con él a toda app
# conectada a su proveedor de fuentes (WebView lo usa). No es una falla de la app: se espera a que se calme y, si aun así
# el log dice exactamente ese motivo, se cuenta y se repite. Cualquier otro cierre hace fallar la prueba.
v=""; quieto=0
for k in $(seq 1 40); do n=$(adb shell pidof com.google.android.gms.persistent || true); [ -n "$n" ] && [ "$n" = "$v" ] && quieto=$((quieto+1)) || quieto=0; v="$n"; [ $quieto -ge 9 ] && break; sleep 5; done
echo "servicios de Google estables: $quieto"
por_google() { adb logcat -d -b events | grep am_kill | grep "$APP" | tail -1 | grep -q "FontsProvider in dying proc com.google.android.gms"; }
i=1; cierres=0
while [ $i -le 6 ]; do
  adb shell am start -W -n $APP/.MainActivity | grep -E "Status|TotalTime|LaunchState" | tr '\n' ' '; sleep 6
  if adb shell dumpsys activity activities | grep -E "ResumedActivity" | grep -q $APP; then echo "abierta $i"; i=$((i+1))
  elif por_google && [ $cierres -lt 2 ]; then cierres=$((cierres+1)); echo "CERRADA POR GOOGLE PLAY SERVICES ($cierres)"
  else echo "SE CERRÓ $i"; diagnostico; exit 1; fi
  adb shell am force-stop $APP; sleep 1
done
( cd pruebas && maestro test ../tests/flujo.yaml ) || { por_google && echo "CERRADA POR GOOGLE PLAY SERVICES, se repite" && ( cd pruebas && maestro test ../tests/flujo.yaml ); } || { diagnostico; exit 1; }
# El lector de fotos responde sin los alfabetos que se quitaron (si falla se dice al final, para ver también la copia)
adb shell am start -W -n $APP/.MainActivity > /dev/null; sleep 5; foto=bien; node tests/lectura.mjs || { foto=mal; adb logcat -d | grep -iE "NoClassDef|mlkit|TextRecog" | tail -20 | cut -c1-250; }
adb root; sleep 3; adb wait-for-device; adb shell settings put global auto_time 0; adb shell setprop persist.sys.timezone America/Guatemala; adb shell "date $(TZ=America/Guatemala date -d '+5 days' +%m%d)1800$(date +%Y).00"; sleep 5
( cd pruebas && maestro test ../tests/flujo-cierre.yaml ) || { diagnostico; exit 1; }
( cd pruebas && maestro test ../tests/flujo-avisos.yaml ) || { diagnostico; exit 1; }
( cd pruebas && maestro test ../tests/flujo-clave.yaml ) || { diagnostico; exit 1; }
( cd pruebas && maestro test ../tests/flujo-copia.yaml ) || { diagnostico; exit 1; }
sleep 3; adb shell bmgr enable true; adb shell bmgr transport com.android.localtransport/.LocalTransport; adb shell input keyevent KEYCODE_HOME; sleep 2
# (con force-stop Android la marca como detenida y no la copia)
adb shell bmgr backupnow $APP | tee pruebas/copia.txt; grep -q "$APP with result: Success" pruebas/copia.txt || { adb shell dumpsys package $APP | grep -iE "flags=|stopped"; exit 1; }
adb uninstall $APP; adb install android/app/build/outputs/apk/debug/app-debug.apk; sleep 3
( cd pruebas && maestro test ../tests/flujo-vuelve.yaml ) || { diagnostico; exit 1; }
echo "copia recuperada"; sleep 3; echo "== avisos programados"; adb shell dumpsys alarm | grep -c apuntemelo || true
adb logcat -d | grep -E "FATAL|chromium.*(ERROR|Uncaught)|Capacitor.*(Error|error)" > pruebas/errores.txt || true; cat pruebas/errores.txt; ! grep FATAL pruebas/errores.txt
if adb logcat -d -b events | grep -E "am_anr|am_crash" | grep $APP; then exit 1; fi
[ $foto = bien ] || { echo "la foto no se leyó"; exit 1; }
