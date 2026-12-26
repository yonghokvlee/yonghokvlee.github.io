// Revisa la agenda antes de publicarla: fuentes, fechas, idiomas y duplicados.
import { readFileSync } from 'node:fs';
import { errores, erroresAnuncio } from '../src/logica.ts';
const a = JSON.parse(readFileSync(process.argv[2] ?? 'datos/eventos.json', 'utf8'));
const ids = new Set<string>();
let mal = 0;
for (const e of a.eventos) {
  const m = errores(e);
  if (ids.has(e.id)) m.push('id repetido');
  ids.add(e.id);
  if (m.length) { mal++; console.error(`${e.id}: ${m.join('; ')}`); }
}
for (const p of a.anuncios ?? []) { const m = erroresAnuncio(p); if (m.length) { mal++; console.error(`anuncio ${p?.id}: ${m.join('; ')}`); } }
console.log(`${a.eventos.length} eventos, ${mal} con errores`);
process.exit(mal ? 1 : 0);
