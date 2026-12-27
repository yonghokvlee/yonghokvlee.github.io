#!/bin/bash
# Abre el juego en el emulador, juega un poco, lo cierra y revisa que no se caiga.
. tests/firme.sh
adb shell settings put secure immersive_mode_confirmations confirmed || true
set -e; A=com.yonghokvlee.plucoco; mkdir -p pruebas-android
adb install -r android/app/build/outputs/apk/debug/app-debug.apk; adb logcat -b all -c || true
# El emulador dibuja sin tarjeta gráfica: a 1080x2400 cada cuadro tarda 300 ms y la cola roza los 5 s con que Android declara "no responde".
# A 720x1600, la pantalla de un teléfono económico, se prueba lo mismo con menos de la mitad de los píxeles.
adb shell wm size 720x1600; adb shell wm density 280; sleep 3
read -r W H < <(adb shell wm size | grep -oE '[0-9]+x[0-9]+' | tail -1 | tr x ' ')
foto() { adb exec-out screencap -p > "pruebas-android/$1.png"; echo "$1 $(stat -c %s "pruebas-android/$1.png")"; }
toca() { adb shell input tap $(( $1 * W / 100 )) $(( $2 * H / 100 )); }
for k in 1 2 3; do
  adb shell am start -W -n $A/.MainActivity | grep -E "Status|TotalTime"; sleep 10
  adb shell dumpsys activity activities | grep ResumedActivity | grep -q $A || { echo "SE CERRÓ $k"; adb logcat -d | grep -E "FATAL|AndroidRuntime|$A" | tail -40; exit 1; }
  # El emulador puede tardar más de 10 s en pintar la portada: se espera hasta 40 s más a que deje de estar en blanco.
  for q in $(seq 10); do foto "abre-$k"; [ "$(stat -c %s "pruebas-android/abre-$k.png")" -gt 100000 ] && break; sleep 4; done; if [ $k -lt 3 ]; then adb shell am force-stop $A; sleep 1; fi
done
cat > /tmp/naranja.py <<'P'
# Busca el botón naranja: el centro de los píxeles naranjas de la mitad de abajo.
import struct, sys, zlib
d = open(sys.argv[1], 'rb').read(); w, h, _, tipo = struct.unpack('>IIBB', d[16:26]); n = 4 if tipo == 6 else 3; i = 8; z = b''
while i < len(d):
    l, t = struct.unpack('>I4s', d[i:i + 8]); z += d[i + 8:i + 8 + l] if t == b'IDAT' else b''; i += 12 + l
r = zlib.decompress(z); a = bytearray(w * n); X = Y = c = 0
for y in range(h):
    f = r[y * (w * n + 1)]; x = bytearray(r[y * (w * n + 1) + 1:(y + 1) * (w * n + 1)])
    for k in range(w * n):
        p = x[k - n] if k >= n else 0; u = a[k]; q = a[k - n] if k >= n else 0
        if f == 1: x[k] = x[k] + p & 255
        elif f == 2: x[k] = x[k] + u & 255
        elif f == 3: x[k] = x[k] + (p + u >> 1) & 255
        elif f == 4:
            e = p + u - q; A, B, C = abs(e - p), abs(e - u), abs(e - q); x[k] = x[k] + (p if A <= B and A <= C else u if B <= C else q) & 255
    a = x
    if y > h // 2 and y % 6 == 0:
        F = [k for k in range(0, w, 6) if x[k * n] > 235 and 125 < x[k * n + 1] < 175 and x[k * n + 2] < 80]
        if len(F) * 6 > w * 0.24: X += sum(F); Y += y * len(F); c += len(F)  # solo filas anchas: el coatí también es naranja
print(X // c, Y // c) if c > 40 else print(0, 0)
P
# Sin botón, el registro tiene que decir por qué: qué ventana está delante, si algo dejó de responder, qué dijo la página y cómo se veía.
sin_boton() {
  adb shell dumpsys window | grep -E "mCurrentFocus|mFocusedApp|Application Not Responding|Application Error" | sort -u || true
  adb logcat -d -b events | grep -E "am_anr|am_crash|am_proc_died|am_kill" | tail -15 | cut -c1-240 || true
  adb logcat -d | grep -iE "chromium|capacitor|context.?lost|Fatal signal|lowmemorykiller" | tail -30 | cut -c1-240 || true
  adb shell uptime || true; echo "FOTO $1 (1/6)"; python3 /tmp/mini.py "pruebas-android/$1.png" | base64 -w 200; echo "FIN FOTO"
}
sed 's/^    if y > .*/    if y % 6 == 0: filas.append(b"\\0" + bytes(v for k in range(0, w, 6) for v in x[k * n:k * n + 3]))/; /^        F = /d; /^        if len/d; /^print/d; s/^r = /filas = []; r = /' /tmp/naranja.py > /tmp/mini.py
cat >> /tmp/mini.py <<'P'
t = lambda k, q: struct.pack('>I', len(q)) + k + q + struct.pack('>I', zlib.crc32(k + q))
sys.stdout.buffer.write(b'\x89PNG\r\n\x1a\n' + t(b'IHDR', struct.pack('>IIBBBBB', len(range(0, w, 6)), len(filas), 8, 2, 0, 0, 0)) + t(b'IDAT', zlib.compress(b''.join(filas), 9)) + t(b'IEND', b''))
P
# Espera a que aparezca un botón naranja y lo toca (el emulador es mucho más lento que un teléfono).
naranja() { for q in $(seq 12); do foto "$1" >/dev/null; B=$(python3 /tmp/naranja.py "pruebas-android/$1.png"); [ "$B" != "0 0" ] && break; sleep 4; done; echo "$1: botón $B"; [ "$B" != "0 0" ] || { sin_boton "$1"; exit 1; }; adb shell input tap $B; }
# La cortina entre escenas es de un solo color: se espera a que termine de abrirse (hasta 30 s más) antes de juzgar la foto.
naranja portada; sleep 14; for q in $(seq 10); do foto intro; [ "$(stat -c %s pruebas-android/intro.png)" -gt 100000 ] && break; sleep 3; done; toca 50 50; sleep 6; naranja elegir; sleep 25; foto arbol
# Mano derecha: saltar y soltar, unas cuantas veces.
adb shell dumpsys gfxinfo $A reset >/dev/null || true
for v in 1 2 3 4 5 6; do toca 80 70; sleep 1; toca 80 70; sleep 1; done; foto juega
adb shell dumpsys gfxinfo $A | grep -E "Total frames|Janky|percentile" | tee pruebas-android/cuadros.txt || true
# Qué cuadros tardaron y, si hubo congelón, en qué estaba cada hilo.
adb logcat -d | grep -o "CUADRO.*" | cut -c1-150 | tail -40 || true
if adb logcat -d -b events | grep am_anr | grep -q $A; then adb root >/dev/null 2>&1 || true; sleep 3; adb shell 'cat $(ls -t /data/anr/* | head -1)' | grep -A 22 -E '^"(main|RenderThread|GPU|Chrome_InProcGp|CrGpuMain|Chrome_InProcRe)' | cut -c1-170 | head -130 || true; fi
# (también en Android 11, con un WebView de 2020) Un juego quieto también deja la aplicación "abierta": lo dibujado tiene que cambiar.
adb shell dumpsys webviewupdate | grep -i "current webview" || true
[ "$(md5sum pruebas-android/portada.png pruebas-android/intro.png pruebas-android/arbol.png pruebas-android/juega.png | cut -d' ' -f1 | sort -u | wc -l)" = 4 ] || { echo "PANTALLA QUIETA"; adb logcat -d | grep -iE "chromium|capacitor" | tail -40; exit 1; }
adb shell input keyevent KEYCODE_HOME; sleep 2; adb shell am start -n $A/.MainActivity; sleep 3; foto vuelve
adb shell input keyevent KEYCODE_BACK; sleep 2; foto atras; adb shell dumpsys activity activities | grep ResumedActivity | grep -q $A || { echo "ATRÁS CERRÓ EL JUEGO"; adb logcat -d | grep -iE "capacitor|chromium|ActivityTaskManager.*plucoco" | tail -40; exit 1; }
adb logcat -d > pruebas-android/log.txt; if grep -E "chromium.*(Uncaught|ERROR:CONSOLE)" pruebas-android/log.txt; then exit 1; fi
# Si se congeló, el registro dice quién: el juego, el dibujo del emulador o el sistema.
if adb logcat -d -b events | grep -E "am_anr|am_crash" | grep $A; then
  grep -iE "context.?lost|GL_OUT_OF_MEMORY|gpu process|render ?thread|Davey|skipped [0-9]+ frames|lowmemorykiller|tombstone|Fatal signal|SwiftShader|emuglGL|chromium" pruebas-android/log.txt | tail -40 | cut -c1-240
  adb shell uptime || true; exit 1
fi
