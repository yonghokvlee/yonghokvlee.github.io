#!/usr/bin/env bash
# Instala el APK en el emulador, juega los tres juegos y prueba la inclinación con el sensor simulado.
set -euxo pipefail
export PATH="$HOME/.maestro/bin:$PATH" MAESTRO_CLI_NO_ANALYTICS=1
mkdir -p pruebas
adb install android/app/build/outputs/apk/release/app-release.apk
maestro test tests/maestro/jugar.yaml --test-output-dir pruebas
sensor() { adb emu sensor set acceleration "$1"; sleep 1.5; }
sensor 9.8:0:0
maestro test tests/maestro/inclinar-1.yaml --test-output-dir pruebas
sensor 0:0:-9.8; sensor 9.8:0:0   # pantalla al suelo: cabal
sensor 0:0:9.8;  sensor 9.8:0:0   # pantalla al cielo: paso
sensor 0:0:-9.8; sensor 9.8:0:0   # cabal
maestro test tests/maestro/inclinar-2.yaml --test-output-dir pruebas
adb logcat -d -b crash > pruebas/fallas.txt; test ! -s pruebas/fallas.txt
