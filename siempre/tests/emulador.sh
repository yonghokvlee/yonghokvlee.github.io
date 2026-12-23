#!/bin/bash
# Abre el juego en el emulador, juega un poco, lo cierra y revisa que no se caiga.
set -e; A=com.yonghokvlee.lodesiempre; mkdir -p pruebas; adb install -r android/app/build/outputs/apk/debug/app-debug.apk; adb logcat -b all -c || true
adb shell settings put global hide_error_dialogs 1; read -r W H < <(adb shell wm size | grep -oE '[0-9]+x[0-9]+' | tail -1 | tr x ' ')
foto() { adb exec-out screencap -p > "pruebas/$1.png"; }
for k in 1 2 3; do adb shell am start -W -n $A/.MainActivity | grep -E "Status|TotalTime"; sleep 9; adb shell dumpsys activity activities | grep ResumedActivity | grep -q $A || { echo "SE CERRÓ $k"; adb logcat -d | grep -E "FATAL|AndroidRuntime|$A" | tail -40; exit 1; }; foto "abre-$k"; [ $k -lt 3 ] && adb shell am force-stop $A; sleep 1; done
adb shell input swipe $((W/2)) $((H*30/100)) $((W/2)) $((H*5/100)) 200; sleep 2; foto intro; adb shell input tap $((W/2)) $((H*43/100)); sleep 3; foto juega-1
for i in $(seq 1 14); do for x in 1 3 5 7; do adb shell input tap $((W*x/8)) $((H*62/100)); adb shell input tap $((W*x/8)) $((H*81/100)); done; done; foto juega-2
adb shell input keyevent KEYCODE_HOME; sleep 2; adb shell am start -n $A/.MainActivity; sleep 3; foto vuelve
adb logcat -d > pruebas/log.txt; grep -E "chromium.*(Uncaught|ERROR:CONSOLE)" pruebas/log.txt && exit 1; ! adb logcat -d -b events | grep -E "am_anr|am_crash" | grep $A
