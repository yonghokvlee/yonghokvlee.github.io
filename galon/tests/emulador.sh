#!/usr/bin/env bash
# Instala el APK en un emulador y comprueba que abre, que se puede marcar un precio y que responde.
set -eu
mkdir -p pruebas
P=app.patiolila.gasolina
ver() { for _ in 1 2 3; do adb shell uiautomator dump /sdcard/v.xml >/dev/null 2>&1 && adb pull /sdcard/v.xml "pruebas/$1.xml" >/dev/null 2>&1 || { sleep 2; continue; }; grep -q 'android:id/aerr_wait' "pruebas/$1.xml" && ! grep -q 'Galón Justo' "pruebas/$1.xml" || break; esperar_sistema "$1"; done; adb exec-out screencap -p > "pruebas/$1.png"; }
# Toca «Wait» en el aviso de otra app del sistema
esperar_sistema() { local b; b=$(grep -o 'resource-id="android:id/aerr_wait"[^>]*bounds="[^"]*"' "pruebas/$1.xml" | grep -o '\[[0-9]*,[0-9]*\]\[[0-9]*,[0-9]*\]' | tr '][,' '   '); set -- $b; adb shell input tap $((($1 + $3) / 2)) $((($2 + $4) / 2)); sleep 3; }
tocar() { local b; b=$(grep -o "resource-id=\"$1\"[^>]*bounds=\"[^\"]*\"" pruebas/$2.xml | grep -o '\[[0-9]*,[0-9]*\]\[[0-9]*,[0-9]*\]' | tr '][,' '   '); set -- $b; adb shell input tap $((($1 + $3) / 2)) $((($2 + $4) / 2)); sleep 1; }
# El emulador recién encendido suele mostrar «Pixel Launcher isn't responding» encima de todo. Se ocultan esos avisos del sistema; una caída o un bloqueo de esta app se busca al final en el registro
adb shell settings put global hide_error_dialogs 1
adb shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS >/dev/null 2>&1 || true
adb install -r android/app/build/outputs/apk/release/app-release.apk
adb logcat -c
adb shell am start -W -n "$P/.MainActivity"
# Si algo falla, deja en el registro del trabajo lo que había en pantalla y el error de la app
trap 'r=$?; [ $r -eq 0 ] || { echo "== falló con $r; en pantalla:"; for f in pruebas/*.xml; do echo "$f"; grep -oE "(text|resource-id|package)=\"[^\"]+\"" "$f" | sort -u | head -40; done; echo "== caídas, enteras"; adb logcat -d -b crash | head -160; adb logcat -d | grep -E "AndroidRuntime|ReactNative|ANR in|$P" | tail -60; }' EXIT
for _ in 1 2 3 4 5 6; do sleep 8; ver lamina; grep -q 'resource-id="intro-saltar"' pruebas/lamina.xml && break; done
grep -q 'resource-id="intro-saltar"' pruebas/lamina.xml
tocar intro-saltar lamina
for _ in 1 2 3; do sleep 3; ver inicio; grep -q 'resource-id="limite"' pruebas/inicio.xml && break; done
# Marca el límite que la misma app muestra, así la prueba sirve con cualquier precio
P4=$(grep -o '<node[^>]*resource-id="limite"[^>]*' pruebas/inicio.xml | grep -o 'Q[0-9][0-9]\.[0-9][0-9]' | head -1 | tr -dc 0-9); echo "precio: $P4"; [ ${#P4} -eq 4 ]
# Pide el permiso al tocar el botón y, con un punto en la capital, dice cuál conviene
adb shell cmd location set-location-enabled true || true
tocar cerca inicio; sleep 2; ver ubicacion
grep -q 'permission_allow_foreground_only_button' pruebas/ubicacion.xml
( for _ in $(seq 30); do adb emu geo fix -90.51 14.61 >/dev/null 2>&1; sleep 1; done ) &
tocar 'com.android.permissioncontroller:id/permission_allow_foreground_only_button' ubicacion
for _ in 1 2 3 4; do sleep 5; ver cerca; grep -q 'resource-id="mejor"' pruebas/cerca.xml && break; done; wait
grep -q 'resource-id="mejor"' pruebas/cerca.xml || { adb shell dumpsys location | head -60; exit 1; }
tocar ir-revisar cerca; ver teclado
for t in $(echo "$P4" | grep -o .); do tocar "t-$t" teclado; done
ver respuesta
adb logcat -d | grep -E "FATAL EXCEPTION|ReactNativeJS" | tail -30 > pruebas/registro.txt || true
! grep -q "FATAL EXCEPTION" pruebas/registro.txt
grep -q 'resource-id="respuesta"' pruebas/respuesta.xml
# Las otras secciones abren, y los avisos piden permiso y quedan encendidos
for k in precios calcular cargas; do tocar "ir-$k" respuesta; ver "$k"; grep -q "resource-id=\"$k\"" "pruebas/$k.xml"; done
tocar ir-precios respuesta; ver precios; tocar avisos precios; sleep 2; ver permiso
if grep -q permission_allow_button pruebas/permiso.xml; then tocar 'com.android.permissioncontroller:id/permission_allow_button' permiso; sleep 2; fi
ver avisos; grep -q 'resource-id="ajustes"' pruebas/avisos.xml && exit 1
adb shell dumpsys jobscheduler | grep -q "$P" && echo "revisión en segundo plano programada"
adb logcat -d | grep -E "FATAL EXCEPTION|ANR in $P" && exit 1
adb logcat -d | grep -i "FirebaseApp" | tail -3 || true
# Una vez se cayó al abrir, en código nativo y sin repetirse (27 dic): se abre en frío muchas veces para no dejarlo pasar
for n in $(seq 25); do adb shell am force-stop "$P"; adb shell am start -W -n "$P/.MainActivity" >/dev/null; sleep 4; [ -n "$(adb shell pidof "$P")" ] || { echo "se cayó al abrir, vez $n"; exit 1; }; done
[ "$(adb logcat -d -b crash | grep -c "$P" || true)" -eq 0 ]
echo "responde al precio"
