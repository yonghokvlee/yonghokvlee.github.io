// Revisa el banco de preguntas y los textos. Uso: npm run banco
import { readFileSync } from 'node:fs';
import { P1 } from '../src/data/preguntas1.ts';
import { P2 } from '../src/data/preguntas2.ts';
import { P3 } from '../src/data/preguntas3.ts';
import { P4 } from '../src/data/preguntas4.ts';
import { P5 } from '../src/data/preguntas5.ts';
import { P6 } from '../src/data/preguntas6.ts';
import { P7 } from '../src/data/preguntas7.ts';
import { CALLES, CRUCES, VELOS } from '../src/data/cruces.ts';
import { OTRAS } from '../src/data/otras.ts';
import { MANDA, SENALES } from '../src/data/senales.ts';
import { MULTAS } from '../src/data/multas.ts';
import { TELEFONOS } from '../src/textos.ts';
import { bloquesDe, ITEMS, itemsDe, PREGUNTAS_EXAMEN, REPARTO } from '../src/motor.ts';
import { NUEVAS } from '../src/data/nuevas.ts';
import { TRUCOS } from '../src/data/trucos.ts';
import { ARTICULOS } from '../src/data/articulos.ts';
import { A_MANO, partir, item as buscar } from '../src/motor.ts';
import { HOJAS } from '../src/data/hojas.ts';
const malo = [], L = ['es', 'en', 'ko'], P = [...P1, ...P2, ...P3, ...P4, ...P5, ...P6, ...P7], dibujos = readFileSync('src/ui/Senal.tsx', 'utf8'), ids = ITEMS.map((i) => i.id);
const no = (c, m) => { if (c) malo.push(m); };
no(new Set(ids).size !== ids.length, 'ids repetidos'); const enHojas = HOJAS.flatMap((h) => h.items.split(/\s+/).filter(Boolean));
for (const i of ids) no(enHojas.filter((x) => x === i).length !== 1, `${i}: tiene que estar en una sola hoja`); for (const x of enHojas) no(!ids.includes(x), `hoja con pregunta que no existe: ${x}`);
for (const lic of ['C', 'M', 'B', 'A']) { no(Object.values(REPARTO[lic]).reduce((a, b) => a + b, 0) !== PREGUNTAS_EXAMEN, `${lic}: el reparto no suma ${PREGUNTAS_EXAMEN}`); for (const b of bloquesDe(lic)) no(itemsDe(lic, b).length < 1.5 * REPARTO[lic][b], `${lic}: pocas preguntas de ${b}`); console.log(`${lic}: ${itemsDe(lic).length} preguntas`); }
for (const i of ITEMS) no(!['C', 'M', 'B', 'A'].some((l) => itemsDe(l).includes(i)), `${i.id}: no le sale a nadie`);
for (const i of ITEMS) no(!/^[RLMG]\d+$/.test(i.a), `${i.id}: fuente ${i.a}`);
for (const p of P) for (const l of L) { const [q, o, x] = p[l]; no(!q || !x, `${p.id} ${l}: vacío`); no(o.length !== 3 || new Set(o).size !== 3, `${p.id} ${l}: opciones`); no(q.length > 130, `${p.id} ${l}: pregunta larga (${q.length})`); no(l !== 'ko' && /[\uac00-\ud7a3]/.test(q + o + x), `${p.id} ${l}: coreano donde no va`); }
for (const c of CRUCES) { const v = c.escena.autos.map((a) => a.id).sort().join(); no([...c.orden].sort().join() !== v, `${c.id}: orden ${c.orden} no usa todos (${v})`); for (const l of L) no(!c[l][0] || !c[l][1], `${c.id} ${l}`); }
for (const v of VELOS) no(v.r % 10 || v.r < 20 || v.r > 110, `${v.id}: ${v.r}`);
for (const k of CALLES) no(k.lugares.filter((x) => x === 'libre').length !== 1 || k.lugares.length !== 3, `${k.id}: lugares`);
for (const s of SENALES) { no(!new RegExp(`\\b${s.id}: \\(\\) =>`).test(dibujos), `señal sin dibujo: ${s.id}`); (s.parecida ?? []).forEach((x) => no(!SENALES.some((y) => y.id === x) || x === s.id, `${s.id}: parecida ${x}`)); }
for (const p of P) no(!OTRAS[p.id] || OTRAS[p.id] === p.es[0], `${p.id}: falta la pregunta con otras palabras`); for (const [k, x] of Object.entries(OTRAS)) no(!P.some((p) => p.id === k) || x.length > 130, `otras: ${k}`);
for (const [k, x] of Object.entries(MANDA)) for (const l of L) no(!SENALES.some((s) => s.id === k) || x[l].length !== 3 || new Set(x[l]).size !== 3, `manda ${k} ${l}`);
for (const p of NUEVAS) { no(ids.includes(p.id), `${p.id}: está en el banco`); for (const x of ['C', 'M', 'B', 'A']) no(!REPARTO[x][p.t], `${p.id}: ${p.t} no le toca a ${x}`); no(!/^[RLMG]\d+$/.test(p.a), `${p.id}: fuente`); for (const l of L) no(p[l][1].length !== 3 || new Set(p[l][1]).size !== 3 || !p[l][2] || p[l][0].length > 130, `${p.id} ${l}`); }
// Cada trozo escogido a mano tiene que estar en el artículo que cita su pregunta.
for (const [k, x] of Object.entries(A_MANO)) no(!partir(ARTICULOS[buscar(k)?.a] ?? '').some((y) => y.includes(x)), `artículo sin el trozo: ${k} ${x}`);
for (const [k, x] of Object.entries(TRUCOS)) for (const l of L) no(!ids.includes(k) || !x[l], `truco ${k} ${l}`);
for (const m of MULTAS) { const nivel = { 100: 'R180', 200: 'R181', 300: 'R182', 400: 'R183', 500: 'R184' }[m.q]; no(nivel && nivel !== m.a, `multa ${m.es}: Q${m.q} no es ${m.a}`); }
no(new Set(TELEFONOS.map((t) => t[1])).size !== TELEFONOS.length, 'teléfonos repetidos');
// Si la correcta fuera siempre la más larga, se podría adivinar sin leer.
for (const l of L) { const larga = P.filter((p) => { const n = p[l][1].map((x) => x.length); return n[0] > n[1] && n[0] > n[2]; }).length / P.length; console.log(`${l}: la correcta es la más larga en ${Math.round(larga * 100)}% (al azar sería 33%)`); no(larga > 0.5, `${l}: la correcta se nota por larga`); }
console.log(`${ITEMS.length} preguntas, ${SENALES.length} señales, ${MULTAS.length} multas`); malo.forEach((m) => console.log('MAL', m)); process.exit(malo.length ? 1 : 0);
