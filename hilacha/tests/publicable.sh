#!/usr/bin/env bash
# La app que se va a subir (release, reducida por R8) en Android 16: abre, responde al toque y no se cae.
# Sin depuración no se puede mirar por dentro, así que se comparan las fotos.
set -euo pipefail
mkdir -p pruebas; P=com.yonghokvlee.hilacha
adb install -r pruebas/publicable.apk
adb shell settings put global hide_error_dialogs 1
adb shell svc wifi disable; adb shell svc data disable
adb shell am start -S -W -n $P/.MainActivity; sleep 25
read -r W H < <(adb shell wm size | tail -1 | sed 's/.*: //; s/x/ /; s/\r//')
foto() { adb exec-out screencap -p > "pruebas/pub-$1.png"; }
foto 1-inicio
adb shell input tap $((W / 2)) $((H * 50 / 100)); sleep 6
for y in 66 70 74; do adb shell input tap $((W / 2)) $((H * y / 100)); sleep 2; done; sleep 5
foto 2-juego
for y in 45 50 55 60 65 70; do for x in 30 45 60 75; do adb shell input tap $((W * x / 100)) $((H * y / 100)); sleep 1; done; done; sleep 3
foto 3-jugado
adb shell input keyevent KEYCODE_BACK; sleep 3; foto 4-atras
adb shell pidof $P
if adb logcat -d | grep -E "ANR in $P|FATAL EXCEPTION|chromium.*Uncaught"; then echo "la app publicable falló"; exit 1; fi
[ "$(md5sum pruebas/pub-*.png | cut -d' ' -f1 | sort -u | wc -l)" -ge 3 ] || { echo "PANTALLA QUIETA"; exit 1; }
# Las fotos, chiquitas, también en el registro: así se pueden ver sin bajar el artefacto.
if command -v convert >/dev/null; then for f in pruebas/pub-*.png; do echo "FOTO $(basename "$f") $(convert "$f" -resize 270x -quality 60 jpg:- | base64 -w0)"; done; else echo "sin convert"; fi
echo "TODO BIEN"
