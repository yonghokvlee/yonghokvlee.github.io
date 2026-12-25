# Emulador más firme. Se carga al principio de tests/emulador.sh:  . tests/firme.sh
# 1) Si el emulador se desconecta un momento, espera y repite. No repite ningún otro error: los de la app siguen fallando.
adb() {
  local r i e; e=$(mktemp)
  for i in 1 2 3 4; do
    r=0; command adb "$@" 2>"$e" || r=$?
    if [ "$r" -eq 0 ] || ! grep -qE 'device offline|no devices/emulators found|device .* not found|error: closed' "$e"; then break; fi
    echo "El emulador se desconectó ($i): $*" >&2
    command adb reconnect offline >/dev/null 2>&1 || true; timeout 60 "$(type -P adb)" wait-for-device || true; sleep 3
  done
  cat "$e" >&2; rm -f "$e"; return "$r"
}
# 2) «Pixel Launcher no responde» es del sistema y tapa la app.
adb shell settings put global hide_error_dialogs 1
adb shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS >/dev/null || true
# 3) Un teléfono de aquí: hora de Guatemala (de ella salen la moneda y las fechas).
adb shell cmd alarm set-timezone America/Guatemala
[ "$(adb shell getprop persist.sys.timezone | tr -d '\r')" = America/Guatemala ] || { echo "No se pudo poner la hora de Guatemala"; exit 1; }
