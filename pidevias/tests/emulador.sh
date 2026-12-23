#!/usr/bin/env bash
# Instala el APK de publicación en el emulador, lo recorre y mide cuánto tarda en abrir.
set -euxo pipefail
export PATH="$HOME/.maestro/bin:$PATH" MAESTRO_CLI_NO_ANALYTICS=1
mkdir -p pruebas
adb install android/app/build/outputs/apk/release/app-release.apk
trap 'adb logcat -d > pruebas/registro.txt; adb logcat -d -b crash > pruebas/fallas.txt' EXIT
maestro test tests/maestro/recorrer.yaml --test-output-dir pruebas
for _ in 1 2 3 4 5; do adb shell am start -S -W com.yonghokvlee.pidevias/.MainActivity | grep TotalTime; sleep 3; done | tee pruebas/arranque.txt
# Letra del teléfono al 130 %
adb shell settings put system font_scale 1.3; adb shell am force-stop com.yonghokvlee.pidevias; adb shell monkey -p com.yonghokvlee.pidevias -c android.intent.category.LAUNCHER 1; sleep 7
adb exec-out screencap -p > pruebas/7-letra-grande.png
test -z "$(adb logcat -d -b crash)"
