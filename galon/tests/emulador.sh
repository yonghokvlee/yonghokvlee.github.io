#!/usr/bin/env bash
# Instala el APK en un emulador y comprueba que abre, que se puede marcar un precio y que responde.
set -eu
mkdir -p pruebas
P=com.yonghokvlee.galonjusto
ver() { for _ in 1 2 3; do adb shell uiautomator dump /sdcard/v.xml >/dev/null 2>&1 && adb pull /sdcard/v.xml "pruebas/$1.xml" >/dev/null 2>&1 && break; sleep 2; done; adb exec-out screencap -p > "pruebas/$1.png"; }
tocar() { local b; b=$(grep -o "resource-id=\"$1\"[^>]*bounds=\"[^\"]*\"" pruebas/$2.xml | grep -o '\[[0-9]*,[0-9]*\]\[[0-9]*,[0-9]*\]' | tr '][,' '   '); set -- $b; adb shell input tap $((($1 + $3) / 2)) $((($2 + $4) / 2)); sleep 1; }
adb install -r android/app/build/outputs/apk/release/app-release.apk
adb logcat -c
adb shell am start -W -n "$P/.MainActivity"
# Si algo falla, deja en el registro del trabajo lo que había en pantalla y el error de la app
trap 'r=$?; [ $r -eq 0 ] || { echo "== falló con $r; en pantalla:"; for f in pruebas/*.xml; do echo "$f"; grep -oE "(text|resource-id|package)=\"[^\"]+\"" "$f" | sort -u | head -40; done; adb logcat -d | grep -E "AndroidRuntime|ReactNative|ANR in|$P" | tail -60; }' EXIT
for _ in 1 2 3 4 5 6; do sleep 8; ver lamina; grep -q 'resource-id="intro-saltar"' pruebas/lamina.xml && break; done
grep -q 'resource-id="intro-saltar"' pruebas/lamina.xml
tocar intro-saltar lamina
for _ in 1 2 3; do sleep 3; ver inicio; grep -q 'resource-id="semana-cambio"' pruebas/inicio.xml && break; done
grep -q 'resource-id="semana-cambio"' pruebas/inicio.xml
# Marca el promedio que la misma app muestra, así la prueba sirve con cualquier precio
P4=$(grep -o '<node[^>]*resource-id="semana-precio"[^>]*' pruebas/inicio.xml | grep -o 'Q[0-9][0-9]\.[0-9][0-9]' | head -1 | tr -dc 0-9); echo "precio: $P4"; [ ${#P4} -eq 4 ]
for t in $(echo "$P4" | grep -o .); do tocar "t-$t" inicio; done
ver primera
tocar primera-a primera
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
adb logcat -d | grep -q "FATAL EXCEPTION" && exit 1
echo "responde al precio"
