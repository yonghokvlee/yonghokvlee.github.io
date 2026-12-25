#!/bin/sh
# Vuelve a grabar la voz cuando cambia un texto: tests/voz.sh carpeta-del-modelo [es-juego ko-juego ...]
# Modelo: sherpa-onnx-supertonic-3-tts-int8 (github.com/k2-fsa/sherpa-onnx, versión tts-models). Pide python con sherpa-onnx y numpy, y ffmpeg.
set -e; cd "$(dirname "$0")/.."; M=$1; shift
node --input-type=module -e '
import { JUEGOS } from "./www/juegos.js"; import { ella } from "./www/textos.js"; import { GUIA } from "./www/guia.js"; import fs from "fs"; const o = {};
for (const l of ["es", "en", "ko"]) { o[l] = { guia: GUIA[l] }; for (const j of JUEGOS) o[l][j.id] = [2, 3, 4, 5, 6, 7, 10].map(i => j[l][i].replace(/[“”«»"]/g, "")); }
o.fa = {}; for (const k in o.es) { const f = o.es[k].map(ella); if (f.join() !== o.es[k].join()) o.fa[k] = f; } // «fa»: el español para una hija
fs.writeFileSync("/tmp/frases.json", JSON.stringify(o));'
[ -f www/voz/indice.js ] && sed -n 's/^export const INDICE = \(.*\);$/\1/p' www/voz/indice.js > www/voz/indice.json
python3 tests/voz.py "$M" /tmp/frases.json www/voz "$@"
{ echo "// Dónde empieza y cuánto dura cada frase dentro de su mp3. Lo escribe tests/voz.sh."; printf 'export const INDICE = '; cat www/voz/indice.json; echo ";"; } > www/voz/indice.js; rm www/voz/indice.json
