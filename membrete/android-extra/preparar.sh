#!/bin/bash
# Crea android/ desde cero: iconos, copia automática de Google y sin permiso de internet.
set -e; cd "$(dirname "$0")/.."
npx cap add android; node android-extra/ajustar.mjs; npx cap sync android
# Android 11 sale de fábrica con Chrome 83: la copia de Android (no www) se pasa a sintaxis y CSS que ese navegador entiende
node scripts/viejo.mjs android/app/src/main/assets/public
