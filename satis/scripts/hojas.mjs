// Hojas para revisar a ciegas: cada lección con sus preguntas, sin decir la correcta. Uso: node scripts/hojas.mjs carpeta [materia]
// La clave queda aparte, en clave-<materia>.txt; no se la des a quien revisa.
import { mkdirSync, writeFileSync } from 'node:fs';
import { SUBTEMAS } from '../src/data/alcance.ts';
import { POR_ID } from '../src/data/banco.ts';
import { DETALLES } from '../src/data/detalles.ts';
import { LECCIONES } from '../src/data/lecciones.ts';
import { DE_SUBTEMA } from '../src/logic/alcance.ts';
import { diceFigura } from '../src/logic/figuras.ts';
import { conSemilla, mezclar } from '../src/logic/azar.ts';
const [dir, sola] = process.argv.slice(2), r = conSemilla(271);
mkdirSync(dir, { recursive: true });
for (const m of Object.keys(SUBTEMAS)) {
  if (sola && sola !== m) continue;
  let hoja = '', clave = '', n = 0;
  SUBTEMAS[m].forEach((unidad, t) => unidad.forEach((nombre, s) => {
    const [idea, ejemplo] = LECCIONES[m][t][s], mas = DETALLES[m]?.[`${t}.${s}`] ?? [];
    hoja += `\n## ${m} ${t}.${s} ${nombre}\nLECCIÓN: ${idea} / Ejemplo: ${ejemplo}\n${mas.length ? `También entra: ${mas.join(' | ')}\n` : ''}`;
    for (const id of DE_SUBTEMA[m][t][s]) {
      const f = POR_ID.get(id).fija; if (!f) continue;
      const op = mezclar([f.ok, ...f.no], r);
      hoja += `${++n}. ${f.l ? `[LECTURA: ${f.l}] ` : ''}${f.f ? `[FIGURA: ${diceFigura(f.f)}] ` : ''}${f.q}\n   ${op.map((x, i) => `${'abcd'[i]}) ${x}`).join('  ')}\n`;
      clave += `${n} ${'abcd'[op.indexOf(f.ok)]} ${id}\n`;
    }
  }));
  writeFileSync(`${dir}/${m}.txt`, hoja); writeFileSync(`${dir}/clave-${m}.txt`, clave);
}
