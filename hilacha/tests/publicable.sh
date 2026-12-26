#!/usr/bin/env bash
# La app que se va a subir (release, reducida por R8) en Android 16: abre, responde al toque y no se cae.
# Sin depuración no se puede mirar por dentro, así que se comparan las fotos.
set -euo pipefail
mkdir -p pruebas; P=app.patiolila.hilacha
adb install -r pruebas/publicable.apk
adb shell settings put global hide_error_dialogs 1
adb shell svc wifi disable; adb shell svc data disable
adb shell am start -S -W -n $P/.MainActivity; sleep 25
read -r W H < <(adb shell wm size | tail -1 | sed 's/.*: //; s/x/ /; s/\r//')
foto() { adb exec-out screencap -p > "pruebas/pub-$1.png"; }
foto 1-inicio
adb shell input tap $((W / 2)) $((H * 915 / 1000)); sleep 9 # el botón Jugar de la portada
foto 2-juego
for y in 45 50 55 60 65 70; do for x in 30 45 60 75; do adb shell input tap $((W * x / 100)) $((H * y / 100)); sleep 1; done; done; sleep 3
foto 3-jugado
adb shell input tap $((W * 59 / 100)) $((H * 60 / 100)); sleep 9; foto 4-ganado # el hilo rojo, que los suelta a todos
adb shell input keyevent KEYCODE_BACK; sleep 3; foto 5-atras
adb shell pidof $P
if adb logcat -d | grep -E "ANR in $P|FATAL EXCEPTION|chromium.*Uncaught"; then echo "la app publicable falló"; exit 1; fi
# Sin la barra de estado, que cambia sola con el reloj, y contando los puntos distintos.
cambia() { convert "pruebas/pub-$1.png" -gravity north -chop 0x8% a.png; convert "pruebas/pub-$2.png" -gravity north -chop 0x8% b.png; n=$(compare -metric AE -fuzz 5% a.png b.png null: 2>&1 | awk '{ printf "%.0f", $1 }' || true); echo "$1 y $2: $n puntos distintos"; [ "$n" -gt 50000 ] || { echo "PANTALLA QUIETA"; exit 1; }; }
# Las fotos, chiquitas, también en el registro: así se pueden ver sin bajar el artefacto.
for f in pruebas/pub-*.png; do echo "FOTO $(basename "$f") $(convert "$f" -resize 270x -quality 60 jpg:- | base64 -w0)"; done
# Una pantalla casi negra es un cuadro sin pintar.
for f in 1-inicio 2-juego 3-jugado 4-ganado 5-atras; do l=$(convert "pruebas/pub-$f.png" -colorspace Gray -format '%[fx:int(100*mean)]' info:); echo "$f: luz $l"; [ "$l" -gt 25 ] || { echo "PANTALLA NEGRA"; exit 1; }; done
cambia 1-inicio 2-juego; cambia 2-juego 3-jugado; cambia 3-jugado 4-ganado
echo "TODO BIEN"
