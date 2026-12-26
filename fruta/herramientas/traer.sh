#!/bin/bash
# Trae arte y sonido de la carpeta compartida del proyecto a esta carpeta.
set -e
cd "$(dirname "$0")/.."
O=/mnt/project-files/fruta/
# La carpeta compartida es lenta: si solo cambiaron unas piezas, cópialas a mano y corre laminas.py.
rm -rf arte sonido arte-fuente
mkdir -p arte sonido arte-fuente
(cd "$O"arte && tar cf - --exclude=./fuente --exclude='*.png' --exclude='*.md' .) | tar xf - -C arte
(cd "$O"sonido && tar cf - --exclude=./fuente .) | tar xf - -C sonido
cp -r "$O"arte/fuente/. arte-fuente/
cp "$O"권리.md docs/derechos.md 2>/dev/null || true
du -sh arte sonido arte-fuente
python3 herramientas/laminas.py
