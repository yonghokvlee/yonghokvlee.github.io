#!/usr/bin/env bash
# Instala el APK en el emulador, sin red, y completa la primera subida.
set -euxo pipefail
export PATH="$HOME/.maestro/bin:$PATH" MAESTRO_CLI_NO_ANALYTICS=1
mkdir -p pruebas
adb install android/app/build/outputs/apk/release/app-release.apk
maestro test tests/maestro/subir.yaml --test-output-dir pruebas
adb logcat -d -b crash > pruebas/fallas.txt; test ! -s pruebas/fallas.txt
