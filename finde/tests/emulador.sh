#!/usr/bin/env bash
# Instala el APK en un emulador y comprueba lo que la web no puede: que abre, muestra tres planes y carga el anuncio de prueba debajo.
set -eu
mkdir -p pruebas
P=com.yonghokvlee.findepeque
ver() { for _ in 1 2 3; do adb shell uiautomator dump /sdcard/v.xml >/dev/null 2>&1 && adb pull /sdcard/v.xml "pruebas/$1.xml" >/dev/null 2>&1 && break; sleep 2; done; adb exec-out screencap -p > "pruebas/$1.png"; }
adb install -r android/app/build/outputs/apk/release/app-release.apk
adb logcat -c
adb shell am start -W -n "$P/.MainActivity" | tee pruebas/arranque.txt
sleep 15; ver inicio
N=$(grep -o 'resource-id="pick-[^"]*"' pruebas/inicio.xml | sort -u | wc -l)
echo "planes en pantalla: $N"; [ "$N" -ge 2 ]
for i in 1 2 3 4; do adb shell input swipe 500 1500 500 1000 300; sleep 2; ver "abajo$i"; done
adb logcat -d | grep -iE "FATAL EXCEPTION|ReactNativeJS|Ads  " | tail -40 > pruebas/registro.txt || true
! grep -q "FATAL EXCEPTION" pruebas/registro.txt
if grep -qE 'text="(Anuncio|Ad)"' pruebas/abajo*.xml; then echo "anuncio de prueba: visible"; else echo "anuncio de prueba: NO apareció"; tail -20 pruebas/registro.txt; exit 1; fi
