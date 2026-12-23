#!/usr/bin/env bash
# Crea android/ desde cero, con los iconos y sin permisos de más.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf android
npx cap add android
node android-extra/ajustar.mjs
npx cap sync android
