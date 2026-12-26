#!/bin/bash
# Abre el juego en el WebView del emulador, juega un poco y falla si la pantalla se queda quieta. Se corre desde esta carpeta.
. ./firme.sh
set -e; mkdir -p pruebas; A=org.chromium.webview_shell
adb shell pm path $A || { echo "Esta imagen no trae el probador de WebView"; exit 1; }
adb shell dumpsys webviewupdate | grep -i "current webview" | tee pruebas/webview.txt
python3 -m http.server 8123 >/dev/null 2>&1 & S=$!; adb reverse tcp:8123 tcp:8123; adb logcat -c || true
read -r W H < <(adb shell wm size | grep -oE '[0-9]+x[0-9]+' | tail -1 | tr x ' ')
foto() { adb exec-out screencap -p > "pruebas/$1.png"; echo "$1 $(stat -c %s "pruebas/$1.png")"; }
adb shell am start -W -n $A/.WebViewBrowserActivity -a android.intent.action.VIEW -d "http://localhost:8123/index.html?l=es"; sleep 15
toca() { adb shell input tap $((W / 2)) $((H * $1 / 100)); }; aprieta() { adb shell input swipe $((W / 2)) $((H * 80 / 100)) $((W / 2)) $((H * 80 / 100)) "$1"; }
foto 1-portada; sleep 2; foto 2-portada; toca 88; sleep 2; foto 3-cuento; toca 60; sleep 2; toca 60; sleep 2; toca 60; sleep 3; foto 4-juego
for i in 1 2 3 4 5 6; do aprieta 500; sleep 0.4; done; foto 5-juego; sleep 12; foto 6-despues
adb logcat -d > pruebas/log.txt; kill $S || true; grep -E "chromium.*CONSOLE" pruebas/log.txt | cut -c1-250 | sort -u | head -8 || true
adb shell dumpsys activity activities | grep -E "ResumedActivity" | grep -q $A || { echo "SE CERRÓ"; exit 1; }
python3 - <<'P'
from PIL import Image, ImageChops
import sys
F=['1-portada','2-portada','3-cuento','4-juego','5-juego','6-despues']; I=[Image.open('pruebas/%s.png'%f).convert('L') for f in F]; w,h=I[0].size
I=[i.crop((0,h//4,w,h*9//10)).resize((100,160)) for i in I]; mal=0
for a,b,n in zip(I,I[1:],F[1:]):
    d=sum(x>12 for x in ImageChops.difference(a,b).getdata())/16000; print(n,'cambió',round(d*100,1),'%'); mal+=d<(.002 if n=='2-portada' else .05)
sys.exit(print('PANTALLA QUIETA') or 1 if mal else 0)
P
! grep -E "chromium.*Uncaught" pruebas/log.txt
