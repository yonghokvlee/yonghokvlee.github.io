#!/usr/bin/env bash
# Instala el APK de publicación en el emulador, lo recorre y mide cuánto tarda en abrir.
set -euxo pipefail
export PATH="$HOME/.maestro/bin:$PATH" MAESTRO_CLI_NO_ANALYTICS=1
mkdir -p pruebas
# Que el aviso de otra app del emulador que no responde (por ejemplo, el lanzador) no tape la nuestra. Las fallas propias se revisan al final.
adb shell settings put global hide_error_dialogs 1; adb shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS
adb install android/app/build/outputs/apk/release/app-release.apk
# Al terminar deja en el registro del trabajo lo que hace falta para entender una falla: errores, lo que se ve y una foto chica.
al_salir() {
  set +ex; adb logcat -d > pruebas/registro.txt; adb logcat -d -b crash > pruebas/fallas.txt
  echo "=== errores"; head -60 pruebas/fallas.txt; grep -E "ReactNativeJS|AndroidRuntime|SoLoader|ANR in|unknown:React" pruebas/registro.txt | tail -60
  echo "=== pantalla"; adb shell uiautomator dump /sdcard/v.xml > /dev/null; adb shell cat /sdcard/v.xml | grep -oE '(resource-id|text)="[^"]+"' | head -60
  echo "=== foto"; command -v convert > /dev/null || sudo apt-get install -y -qq imagemagick > /dev/null; adb exec-out screencap -p > pruebas/final.png; convert pruebas/final.png -resize 270x -quality 60 jpg:- | base64 -w 0; echo; echo "=== fin"
}
trap al_salir EXIT
sleep 5; maestro test tests/maestro/recorrer.yaml --test-output-dir pruebas
for _ in 1 2 3 4 5; do adb shell am start -S -W com.yonghokvlee.pidevias/.MainActivity | grep TotalTime; sleep 3; done | tee pruebas/arranque.txt
# Letra del teléfono al 130 %
adb shell settings put system font_scale 1.3; adb shell am force-stop com.yonghokvlee.pidevias; adb shell monkey -p com.yonghokvlee.pidevias -c android.intent.category.LAUNCHER 1; sleep 7
adb exec-out screencap -p > pruebas/7-letra-grande.png
test -z "$(adb logcat -d -b crash)"
test -z "$(adb logcat -d | grep 'ANR in com.yonghokvlee.pidevias')"
