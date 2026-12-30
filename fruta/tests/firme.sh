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
#    Recién encendido, el servicio de alarmas a veces todavía no la guarda: se insiste hasta un minuto.
for _ in $(seq 12); do
  adb shell cmd alarm set-timezone America/Guatemala || true; sleep 1
  [ "$(adb shell getprop persist.sys.timezone | tr -d '\r')" = America/Guatemala ] && break; sleep 4
done
[ "$(adb shell getprop persist.sys.timezone | tr -d '\r')" = America/Guatemala ] || { echo "No se pudo poner la hora de Guatemala"; exit 1; }
# 4) Al terminar: junta las fotos de Maestro (las guarda en su propia carpeta) y falla si alguna pantalla quedó vacía.
#    Una pantalla lisa de 1080x2400 pesa unos 22 KB; la más sencilla de nuestras apps, más del doble.
firme_fin() {
  local r=$? f w h malas=0; mkdir -p pruebas-android
  if [ -d "$HOME/.maestro/tests" ]; then find "$HOME/.maestro/tests" -name '*.png' -exec cp -n {} pruebas-android/ \; ; fi
  for f in pruebas-android/*.png; do
    [ -f "$f" ] || continue
    read -r w h < <(python3 -c 'import struct,sys; print(*struct.unpack(">II", open(sys.argv[1],"rb").read(24)[16:24]))' "$f" 2>/dev/null || echo 0 0)
    if [ "$h" -gt 1400 ] && [ "$(stat -c %s "$f")" -lt $(( w * h / 86 )) ]; then echo "PANTALLA VACÍA: $f"; malas=1; fi
  done
  echo "fotos: $(find pruebas-android -name '*.png' | wc -l), salida: $r"
  if [ "$r" -eq 0 ] && [ "$malas" -eq 1 ]; then exit 1; fi
  exit "$r"
}
trap firme_fin EXIT
