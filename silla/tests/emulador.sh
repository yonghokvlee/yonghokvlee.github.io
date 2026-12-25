#!/bin/bash
# La agenda debe sobrevivir a un cierre a la fuerza justo después de guardar, y la copia a una desinstalación.
set -e; export PATH="$PATH:$HOME/.maestro/bin"; mkdir -p pruebas; APP=com.yonghokvlee.sillallena
falla() { adb exec-out screencap -p > pruebas/falla.png || true; adb logcat -d > pruebas/log.txt || true; grep -E "FATAL|AndroidRuntime|Capacitor|ActivityTaskManager|ActivityManager.*$APP|chromium.*CONSOLE" pruebas/log.txt | tail -50 | cut -c1-280 || true; echo '== errores de plugins'; grep -E 'plugin error|copia: ' pruebas/log.txt | cut -c1-900 || true; maestro hierarchy | grep -oE '"(text|accessibilityText)" : "[^"]+"' | sort -u | head -40 || true; exit 1; }
adb root; sleep 3; adb wait-for-device; adb shell setprop persist.sys.timezone America/Guatemala
# A las 8 de la mañana: más tarde, el aviso de la primera cita del día ya habría pasado
adb shell settings put global auto_time 0; adb shell date "$(date +%m%d)0800$(date +%Y)"; adb shell date
# El emulador lento a veces tapa todo con «Pixel Launcher isn't responding»; los cierres de la app se siguen buscando en el registro
adb shell settings put global hide_error_dialogs 1
adb install -r android/app/build/outputs/apk/debug/app-debug.apk; adb logcat -c || true
( cd pruebas && maestro test ../tests/flujo.yaml ) || falla
# Se abre con am start, que dice si la app arrancó: launchApp de Maestro volvió al inicio sin arrancarla y sin avisar
adb shell am force-stop $APP; sleep 1; adb shell am start -W -n $APP/.MainActivity
( cd pruebas && maestro test ../tests/flujo-despues.yaml ) || falla
echo "== avisos programados"; adb shell dumpsys alarm | grep -c "$APP" | tee pruebas/alarmas.txt; [ "$(cat pruebas/alarmas.txt)" -gt 0 ] || falla
echo "== copia en Documentos después de desinstalar"; sleep 4; adb uninstall $APP; adb shell ls -l "/sdcard/Documents/Silla\ Llena/" | tee pruebas/copia.txt
F=$(adb shell ls "/sdcard/Documents/Silla\ Llena/" | tr -d '\r' | tail -1); adb pull "/sdcard/Documents/Silla Llena/$F" pruebas/copia.json
node -e "import('./www/js/core.js').then(C=>{const o=C.abre(require('fs').readFileSync('pruebas/copia.json','utf8'));if(!o||!o.s.cli.some(c=>c.n==='Karla Mendez')||!o.s.cit.length)throw new Error('copia mala');console.log('copia entera:',o.s.cit.length,'cita,',o.s.cli.length,'persona')})"
adb logcat -d | grep -E "FATAL|Uncaught" > pruebas/errores.txt || true; cat pruebas/errores.txt; ! grep FATAL pruebas/errores.txt
