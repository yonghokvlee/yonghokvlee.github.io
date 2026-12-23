#!/usr/bin/env bash
# Instala el APK en el emulador, sin red, y completa la primera subida.
set -euxo pipefail
export PATH="$HOME/.maestro/bin:$PATH" MAESTRO_CLI_NO_ANALYTICS=1
mkdir -p pruebas
# Si algo falla, el registro cuenta qué había en la pantalla y qué dijo la app.
contar() {
  set +e; echo "== pantalla"; adb shell uiautomator dump /sdcard/v.xml >/dev/null; adb exec-out cat /sdcard/v.xml | grep -oE '(text|resource-id|content-desc|package)="[^"]+"' | uniq | head -60
  echo "== cierres"; adb logcat -d -b crash | tail -60; echo "== arranque"; adb logcat -d -s ActivityManager:W ActivityTaskManager:I | grep -i "satis\|anr" | tail -20; echo "== app"; adb logcat -d -s ReactNativeJS:V ReactNative:W AndroidRuntime:E unknown:E ExpoModulesCore:W | tail -60
}
trap 'e=$?; [ $e = 0 ] || contar; exit $e' EXIT
# Un cartel del sistema («Pixel Launcher isn't responding») tapaba la app: se esconden esos carteles, y al final se revisa que la nuestra no se haya trabado.
adb shell settings put global hide_error_dialogs 1
adb install android/app/build/outputs/apk/release/app-release.apk
maestro test tests/maestro/subir.yaml --test-output-dir pruebas
adb shell dumpsys alarm > pruebas/alarmas.txt; grep -q com.yonghokvlee.satis pruebas/alarmas.txt
# Otra vez desde cero con la letra grande del teléfono: todo se tiene que poder tocar igual.
adb shell settings put system font_scale 1.3
# El cambio reinicia las pantallas abiertas del sistema: se espera a que termine y se mide el arranque en frío.
adb shell am force-stop com.yonghokvlee.satis; sleep 20; adb shell am start -W -n com.yonghokvlee.satis/.MainActivity; adb shell am force-stop com.yonghokvlee.satis
maestro test tests/maestro/subir.yaml --test-output-dir pruebas/letra-grande
adb logcat -d -b crash > pruebas/fallas.txt; test ! -s pruebas/fallas.txt
if adb logcat -d -b events -s am_anr | grep com.yonghokvlee.satis; then exit 1; fi
