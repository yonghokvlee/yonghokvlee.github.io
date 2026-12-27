// Segunda revisión de respuestas. `mostrar` imprime las preguntas sin decir la correcta; `comparar` lee docs/ciego.txt (una letra por pregunta).
import { existsSync, readFileSync } from 'node:fs';
import { FIJAS } from '../src/data/banco.ts';
import { conSemilla, mezclar } from '../src/logic/azar.ts';
export const HOJA = mezclar(FIJAS, conSemilla(2027)).map((p, i) => ({ p, op: mezclar([p.ok, ...p.no], conSemilla(9000 + i)) }));
export function comparar() {
  if (!existsSync('docs/ciego.txt')) return ['falta docs/ciego.txt'];
  const r = new Map(readFileSync('docs/ciego.txt', 'utf8').trim().split('\n').map((l) => l.split(' ')));
  return HOJA.flatMap(({ p, op }) => { const x = r.get(p.id); return x === undefined ? [`sin revisar: ${p.q}`] : x === p.ok.replace(/ /g, '_') ? [] : [`${p.q} → ${x} / banco: ${p.ok}`]; });
}
if (process.argv[2] === 'mostrar') { const [a, b] = process.argv.slice(3).map(Number); HOJA.slice(a, b).forEach(({ p, op }, i) => console.log(`${a + i}. ${p.l ? `[${p.l.slice(0, 60)}…] ` : ''}${p.q} ${op.map((o, k) => `${'abcd'[k]})${o}`).join(' ')}`)); }
if (process.argv[2] === 'comparar') console.log(comparar());
