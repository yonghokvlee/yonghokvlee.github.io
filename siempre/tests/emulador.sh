#!/bin/bash
# Abre el juego en el emulador, juega un poco, lo cierra y revisa que no se caiga.
. tests/firme.sh
set -e; A=com.yonghokvlee.aquesicabe; mkdir -p pruebas; adb install -r android/app/build/outputs/apk/debug/app-debug.apk; adb logcat -b all -c || true
adb shell settings put global hide_error_dialogs 1; read -r W H < <(adb shell wm size | grep -oE '[0-9]+x[0-9]+' | tail -1 | tr x ' ')
foto() { adb exec-out screencap -p > "pruebas/$1.png"; echo "$1 $(stat -c %s "pruebas/$1.png")"; }
for k in 1 2 3; do adb shell am start -W -n $A/.MainActivity | grep -E "Status|TotalTime"; sleep 9; adb shell dumpsys activity activities | grep ResumedActivity | grep -q $A || { echo "SE CERRÓ $k"; adb logcat -d | grep -E "FATAL|AndroidRuntime|$A" | tail -40; exit 1; }; foto "abre-$k"; [ $k -lt 3 ] && adb shell am force-stop $A; sleep 1; done
# Medidas del juego (390 x 780, centrado) a puntos de la pantalla.
px() { echo $(( $1 * W / 390 )); }; O=$(( (H * 390 / W - 780) / 2 )); [ $O -lt 0 ] && O=0; py() { echo $(( ($1 + O) * W / 390 )); }
toca() { adb shell input tap "$(px $1)" "$(py $2)"; }; empuja() { adb shell input swipe "$(px $1)" "$(py 210)" "$(px $1)" "$(py $2)" 600; }
toca 195 420; sleep 2; foto cartel; empuja 150 440; sleep 1; foto empuja-1; empuja 230 440; sleep 2
adb shell dumpsys gfxinfo $A reset >/dev/null || true
for v in 1 2 3 4 5; do for i in 1 2 3; do for x in 72 195 318; do toca $x 636; done; done; foto "llena-$v"; empuja 120 380; empuja 270 380; sleep 1; toca 195 728; sleep 3; toca 195 690; sleep 1; done
foto juega; adb shell dumpsys gfxinfo $A | grep -E "Total frames|Janky|percentile" | tee pruebas/cuadros.txt || true
adb shell input keyevent KEYCODE_HOME; sleep 2; adb shell am start -n $A/.MainActivity; sleep 3; foto vuelve
# Si la pantalla no cambió entre la portada, la primera y la última bolsa, el juego está quieto aunque la app siga abierta.
[ "$(md5sum pruebas/abre-3.png pruebas/llena-1.png pruebas/llena-5.png | cut -d' ' -f1 | sort -u | wc -l)" = 3 ] || QUIETO=1
adb logcat -d > pruebas/log.txt; adb shell dumpsys webviewupdate | grep -i "current webview" || true; grep -iE "CONSOLE|Capacitor/Console" pruebas/log.txt | cut -c1-300 | sort | uniq -c | head -8 || true
[ -z "${QUIETO:-}" ] || { echo "PANTALLA QUIETA"; exit 1; }
 grep -E "chromium.*(Uncaught|ERROR:CONSOLE)" pruebas/log.txt && exit 1; ! adb logcat -d -b events | grep -E "am_anr|am_crash" | grep $A
