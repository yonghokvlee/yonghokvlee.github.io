#!/bin/bash
# Exporta todo en paralelo, tres navegadores a la vez.
cd "$(dirname "$0")"; printf '%s\n' coati capibara rana jaguar armadillo perezoso 'tuca tortuga pepinos' frutas arbol inicio arbol2 arbol3 arbol4 arbol5 arbol6 arbol7 arbol8 zona2 zona3 zona4 zona5 zona6 zona7 zona8 cielo mar selva 'cerca_abajo cerca_arriba' | xargs -P3 -I{} sh -c 'node sacar.cjs {}'
