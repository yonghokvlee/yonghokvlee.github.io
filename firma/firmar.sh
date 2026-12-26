#!/usr/bin/env bash
# Cambia la firma de un .aab por la de la clave de subida. Sirve para cualquier app, sin tocar su Gradle.
# Uso: LLAVE=clave.pfx CLAVE=contraseña firma/firmar.sh entrada.aab salida.aab
set -euo pipefail
entrada=$1 salida=$2
: "${LLAVE:?falta la ruta de la llave}" "${CLAVE:?falta la contraseña}"
export CLAVE LC_ALL=C

lista=$(keytool -list -v -storetype PKCS12 -keystore "$LLAVE" -storepass:env CLAVE 2>/dev/null) || { echo "No se pudo abrir la llave: revisá la contraseña y el archivo." >&2; exit 1; }
alias=$(sed -n 's/^Alias name: //p' <<<"$lista")
[ "$(grep -c . <<<"$alias")" = 1 ] || { echo "La llave debe tener una sola entrada." >&2; exit 1; }
huella() { sed -n 's/^[[:space:]]*SHA256: //p' | head -1; }
esperada=$(huella <<<"$lista")

cp "$entrada" "$salida"
# La firma anterior (la de depuración) se quita: Play rechaza un paquete con dos firmas.
viejas=$(unzip -Z1 "$salida" | grep -E '^META-INF/([^/]+\.(SF|RSA|DSA|EC)|MANIFEST\.MF)$' || true)
[ -z "$viejas" ] || zip -qd "$salida" $viejas
jarsigner -storetype PKCS12 -keystore "$LLAVE" -storepass:env CLAVE -sigalg SHA256withRSA -digestalg SHA-256 "$salida" "$alias" >/dev/null

jarsigner -verify "$salida" | grep -q '^jar verified' || { echo "La firma no se pudo verificar." >&2; exit 1; }
cert=$(keytool -printcert -jarfile "$salida" 2>/dev/null)
[ "$(grep -c '^Signer #' <<<"$cert")" = 1 ] && [ "$(huella <<<"$cert")" = "$esperada" ] || { echo "El paquete no quedó firmado solo con la clave de subida." >&2; exit 1; }
! grep -q 'CN=Android Debug' <<<"$cert" || { echo "Esa es la llave de depuración; Play no la acepta." >&2; exit 1; }
echo "Firmado. SHA-256 de la clave de subida: $esperada"
