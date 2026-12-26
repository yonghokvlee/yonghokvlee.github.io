#!/bin/bash
# La agenda debe sobrevivir a un cierre a la fuerza justo después de guardar, y la copia a una desinstalación.
set -e; . tests/firme.sh; export PATH="$PATH:$HOME/.maestro/bin"; mkdir -p pruebas; APP=com.yonghokvlee.sillallena
falla() { estado || true; adb exec-out screencap -p > pruebas/falla.png || true; adb logcat -d > pruebas/log.txt || true; grep -E "FATAL|AndroidRuntime|Capacitor|ActivityTaskManager|ActivityManager.*$APP|chromium.*CONSOLE" pruebas/log.txt | tail -50 | cut -c1-280 || true; echo '== errores de plugins'; grep -E 'plugin error|copia: ' pruebas/log.txt | cut -c1-900 || true; maestro hierarchy | grep -oE '"(text|accessibilityText)" : "[^"]+"' | sort -u | head -40 || true; exit 1; }
# Qué hay en pantalla, por qué terminó la app cada vez y qué cierres por error hubo
estado() { echo '== en pantalla'; adb shell dumpsys activity activities | grep -E 'topResumedActivity|mResumedActivity' || true; echo '== cierres de la app'; adb shell dumpsys activity exit-info $APP | grep -E 'reason=|description=' | head -12 || true; echo '== registro de cierres por error'; adb logcat -b crash -d | tail -30 | cut -c1-280 || true; }
murio() { adb shell dumpsys activity exit-info $APP | grep -qE 'reason=(4|5|6) ' || adb logcat -b crash -d | grep -q "$APP"; }
adelante() { adb shell dumpsys activity activities | grep -E 'topResumedActivity|mResumedActivity' | grep -q "$APP"; }
adb root; sleep 3; adb wait-for-device; 
# A las 8 de la mañana: más tarde, el aviso de la primera cita del día ya habría pasado
adb shell settings put global auto_time 0; adb shell date "$(date +%m%d)0800$(date +%Y)"; adb shell date
adb install -r android/app/build/outputs/apk/debug/app-debug.apk; adb logcat -G 16M || true; adb logcat -c || true
( cd pruebas && maestro test ../tests/flujo.yaml ) || falla
# Se abre con am start, que dice si la app arrancó: launchApp de Maestro volvió al inicio sin arrancarla y sin avisar
adb shell am force-stop $APP; sleep 1; adb shell am start -W -n $APP/.MainActivity
# Si el inicio del emulador se puso encima, se vuelve a abrir una vez. Si la app se cerró por error o estaba abierta sin mostrar los datos, falla
if ! ( cd pruebas && maestro test ../tests/flujo-despues.yaml ); then
  if murio || adelante; then falla; fi
  echo '== AVISO: el inicio del emulador tapó la app, sin cierre por error; se abre otra vez'; estado
  adb shell am start -W -n $APP/.MainActivity; ( cd pruebas && maestro test ../tests/flujo-despues.yaml ) || falla
fi
echo "== los dos archivos dañados: lo dice y ofrece la copia de Documentos"; sleep 3; adb shell am force-stop $APP; D=/data/data/$APP/files/agenda; adb shell ls -l $D
for k in a b; do adb shell "echo roto > $D/$k.json"; done
adb shell am start -W -n $APP/.MainActivity; ( cd pruebas && maestro test ../tests/flujo-danado.yaml ) || falla; adb shell ls -l $D
echo "== avisos programados"; adb shell dumpsys alarm | grep -c "$APP" | tee pruebas/alarmas.txt; [ "$(cat pruebas/alarmas.txt)" -gt 0 ] || falla
echo "== copia en Documentos después de desinstalar"; sleep 4; adb uninstall $APP; adb shell ls -l "/sdcard/Documents/Silla\ Llena/" | tee pruebas/copia.txt
# La última escrita: si Android no dejó escribir encima de la primera, hay otra con la hora en el nombre
F=$(adb shell ls -t "/sdcard/Documents/Silla\ Llena/" | tr -d '\r' | head -1); adb pull "/sdcard/Documents/Silla Llena/$F" pruebas/copia.json
node -e "import('./www/js/core.js').then(C=>{const o=C.abre(require('fs').readFileSync('pruebas/copia.json','utf8'));if(!o||!o.s.cli.some(c=>c.n==='Karla Mendez')||!o.s.cit.length)throw new Error('copia mala');console.log('copia entera:',o.s.cit.length,'cita,',o.s.cli.length,'persona')})"
adb logcat -d | grep -E "FATAL|Uncaught" > pruebas/errores.txt || true; cat pruebas/errores.txt; ! grep FATAL pruebas/errores.txt
