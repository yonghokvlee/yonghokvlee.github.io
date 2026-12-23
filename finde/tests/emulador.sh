#!/usr/bin/env bash
# Instala el APK en un emulador y comprueba lo que la web no puede: que abre, muestra los planes y el juego del día, y no trae publicidad.
set -u
mkdir -p pruebas
P=com.yonghokvlee.findepeque
ver() {
  for _ in 1 2 3 4; do
    adb shell uiautomator dump /sdcard/v.xml 2>&1 | tail -1
    adb pull /sdcard/v.xml "pruebas/$1.xml" >/dev/null 2>&1 && break; sleep 3
  done
  adb exec-out screencap -p > "pruebas/$1.png"
}
# En el registro quedan los textos: así se entiende una falla sin bajar los archivos.
leer() { [ -f "pruebas/$1.xml" ] && grep -oE '(text|content-desc|resource-id)="[^"]+"' "pruebas/$1.xml" | sort -u | head -60; }
falla() { echo "FALLA: $1"; leer inicio; adb shell dumpsys activity activities | grep -E "ResumedActivity" | head -3; adb logcat -d | grep -E "FATAL|AndroidRuntime|ReactNative|SoLoader|findepeque" | tail -60; exit 1; }
adb install -r android/app/build/outputs/apk/release/app-release.apk || falla "no se instaló"
adb logcat -c
adb shell am start -W -n "$P/.MainActivity" | tee pruebas/arranque.txt
sleep 20; ver intro
# La primera vez sale la presentación: se salta tocando el centro del enlace.
read -r X Y < <(grep -oE 'resource-id="intro-saltar"[^>]*bounds="[^"]+"' pruebas/intro.xml | grep -oE '[0-9]+' | tail -4 | tr '\n' ' ' | awk '{print int(($1+$3)/2), int(($2+$4)/2)}')
[ -n "${Y:-}" ] || { leer intro; falla "falta la presentación"; }
adb shell input tap "$X" "$Y"; sleep 4; ver inicio
adb logcat -d | grep -q "FATAL EXCEPTION" && falla "la app se cerró"
grep -q "Finde Peque" pruebas/inicio.xml || falla "no se ve la pantalla de inicio"
N=$(grep -oE 'resource-id="abrir-[^"]+"' pruebas/inicio.xml | sort -u | wc -l); echo "planes a la vista: $N"
[ "$N" -ge 2 ] || falla "faltan planes"
adb shell input swipe 500 1500 500 700 300; sleep 2; ver abajo
# La pestaña «En casa» se toca en el centro de su recuadro.
read -r X Y < <(grep -oE 'resource-id="ver-casa"[^>]*bounds="[^"]+"' pruebas/inicio.xml | grep -oE '[0-9]+' | tail -4 | tr '\n' ' ' | awk '{print int(($1+$3)/2), int(($2+$4)/2)}')
[ -n "${Y:-}" ] || falla "falta la pestaña En casa"
adb shell input tap "$X" "$Y"; sleep 3; ver casa
grep -q 'resource-id="hacer-reto"' pruebas/casa.xml || { leer casa; falla "falta el juego del día"; }
grep -qE 'text="(Anuncio|Ad)"' pruebas/*.xml && falla "hay un anuncio y no debería"
adb logcat -d | grep -q "FATAL EXCEPTION" && falla "la app se cerró"
echo "todo bien"
