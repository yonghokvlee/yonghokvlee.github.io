#!/usr/bin/env bash
# Firma un paquete de mentira que ya trae la firma de depuración y revisa los errores esperados.
# Usa la llave de ./llave si existe (la de Windows); si no, crea una. Todo es desechable.
set -euo pipefail
raiz=$(cd "$(dirname "$0")/.." && pwd); t=$(mktemp -d); trap 'rm -rf "$t"' EXIT
export CLAVE=solo-para-prueba LLAVE=$t/llave.pfx
nueva() { keytool -genkeypair -storetype PKCS12 -keystore "$1" -alias "$2" -dname "$3" -keyalg RSA -validity 30 -storepass:env CLAVE 2>/dev/null; }
if [ -f llave/ANDROID_UPLOAD_KEY_BASE64.txt ]; then base64 -d llave/ANDROID_UPLOAD_KEY_BASE64.txt > "$LLAVE"; else nueva "$LLAVE" subida "CN=Prueba"; fi
nueva "$t/debug.pfx" androiddebugkey "CN=Android Debug"
mkdir -p "$t/p/base" "$t/p/META-INF/com"; echo hola > "$t/p/base/a.txt"; echo queda > "$t/p/META-INF/com/x.properties"
(cd "$t/p" && zip -qr ../a.aab .)
jarsigner -storetype PKCS12 -keystore "$t/debug.pfx" -storepass:env CLAVE "$t/a.aab" androiddebugkey >/dev/null

"$raiz/firma/firmar.sh" "${1:-$t/a.aab}" "$t/b.aab"
[ -n "${1:-}" ] || unzip -Z1 "$t/b.aab" | grep -qx 'META-INF/com/x.properties'
! CLAVE=equivocada "$raiz/firma/firmar.sh" "$t/a.aab" "$t/c.aab" 2>/dev/null
! LLAVE=$t/debug.pfx "$raiz/firma/firmar.sh" "$t/a.aab" "$t/c.aab" 2>/dev/null
echo "Pruebas de firma: bien"
