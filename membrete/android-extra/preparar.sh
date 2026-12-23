#!/bin/bash
# Crea android/ desde cero: iconos, copia automática de Google y sin permiso de internet.
set -e; cd "$(dirname "$0")/.."
npx cap add android; node android-extra/ajustar.mjs; npx cap sync android
