#!/usr/bin/env bash
# Instala el APK en el emulador, sin red, y completa la primera subida.
set -euxo pipefail
export PATH="$HOME/.maestro/bin:$PATH" MAESTRO_CLI_NO_ANALYTICS=1
mkdir -p pruebas
# Si algo falla, el registro cuenta qué había en la pantalla y qué dijo la app.
contar() {
  set +e; echo "== pantalla"; adb shell uiautomator dump /sdcard/v.xml >/dev/null; adb exec-out cat /sdcard/v.xml | grep -oE '(text|resource-id|content-desc|package)="[^"]+"' | uniq | head -60
  echo "== cierres"; adb logcat -d -b crash | tail -60; echo "== app"; adb logcat -d -s ReactNativeJS:V ReactNative:W AndroidRuntime:E unknown:E ExpoModulesCore:W | tail -60
}
trap 'e=$?; [ $e = 0 ] || contar; exit $e' EXIT
adb install android/app/build/outputs/apk/release/app-release.apk
maestro test tests/maestro/subir.yaml --test-output-dir pruebas
# Otra vez desde cero con la letra grande del teléfono: todo se tiene que poder tocar igual.
adb shell settings put system font_scale 1.3
maestro test tests/maestro/subir.yaml --test-output-dir pruebas/letra-grande
adb logcat -d -b crash > pruebas/fallas.txt; test ! -s pruebas/fallas.txt
