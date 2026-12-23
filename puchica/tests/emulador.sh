#!/usr/bin/env bash
# Instala el APK en el emulador, juega los tres juegos y prueba la inclinación con el sensor simulado.
set -euxo pipefail
export PATH="$HOME/.maestro/bin:$PATH" MAESTRO_CLI_NO_ANALYTICS=1
mkdir -p pruebas
# Si algo falla, que el registro diga por qué: cierres de la app y qué había en pantalla.
trap 'echo "--- cierres"; adb logcat -d -b crash | tail -40; echo "--- app"; adb logcat -d | grep -E "ReactNativeJS|ANR in|ActivityManager: Process com.yonghokvlee" | tail -30; adb shell dumpsys window | grep -E "mCurrentFocus|mFocusedApp"; echo "::error title=Dónde falló::$BASH_COMMAND | $(grep -hE "FAILED|not found|not visible|Assertion|Element" pruebas/maestro.txt | tail -4 | tr "\n" " ") | $(adb logcat -d -b crash | grep -m2 -E "Exception|Error" | tr "\n" " ")"' ERR
# El lanzador del emulador a veces se traba al arrancar y su aviso tapa la app. Los de la app se revisan al final.
adb shell settings put global hide_error_dialogs 1
adb install android/app/build/outputs/apk/release/app-release.apk
maestro test tests/maestro/jugar.yaml --test-output-dir pruebas 2>&1 | tee -a pruebas/maestro.txt
maestro test tests/maestro/coreano.yaml --test-output-dir pruebas 2>&1 | tee -a pruebas/maestro.txt
sensor() { adb emu sensor set acceleration "$1"; sleep 1.5; }
sensor 9.8:0:0
maestro test tests/maestro/inclinar-1.yaml --test-output-dir pruebas 2>&1 | tee -a pruebas/maestro.txt
sensor 0:0:-9.8; sensor 9.8:0:0   # ensayo: al suelo
sensor 0:0:9.8;  sensor 9.8:0:0   # ensayo: al cielo
maestro test tests/maestro/cuenta.yaml --test-output-dir pruebas 2>&1 | tee -a pruebas/maestro.txt
sensor 0:0:-9.8; sensor 9.8:0:0   # pantalla al suelo: cabal
sensor 0:0:9.8;  sensor 9.8:0:0   # pantalla al cielo: paso
sensor 0:0:-9.8; sensor 9.8:0:0   # cabal
maestro test tests/maestro/inclinar-2.yaml --test-output-dir pruebas 2>&1 | tee -a pruebas/maestro.txt
# El aviso diario queda programado para siete días, y de verdad sale a las siete.
maestro test tests/maestro/avisos.yaml --test-output-dir pruebas 2>&1 | tee -a pruebas/maestro.txt
adb shell dumpsys alarm > pruebas/alarmas.txt; test "$(grep -cE 'Alarm\{.*com.yonghokvlee.puchica' pruebas/alarmas.txt)" -ge 7
adb logcat -d -b crash > pruebas/fallas.txt; test ! -s pruebas/fallas.txt
if adb logcat -d | grep "ANR in com.yonghokvlee.puchica"; then exit 1; fi
