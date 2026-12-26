// Revisa los avisos: uno al día como mucho, nada si ya se practicó, y nada después del examen. Uso: npm run avisos [-- es|en|ko]
import { hojasDe, numDia } from '../src/motor.ts';
import { planear } from '../src/recordatorio.ts';
const malo = [], no = (c, m) => { if (c) malo.push(m); }, ver = process.argv[2] ?? 'es';
const dia = (n, h = 10) => new Date(2027, 0, 10 + n, h), iso = (f) => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`, HOY = numDia(dia(0));
const mem = (temas, hace, dura) => Object.fromEntries(hojasDe('C').slice(0, temas).flatMap((h) => h.preguntas).map((q, k) => [q.id, { s: dura, d: 5, u: HOY - hace, v: HOY - hace + dura, n: 1, p: k % 4 ? 1 : 0, c: k % 4 ? 1 : 0 }]));
const base = { idioma: ver, lic: 'C', eligioLic: true, racha: { n: 1, ultimo: HOY, mejor: 1 }, notas: [], examen: null, vence: null, sonido: true, avisos: true, mem: {} };
const CASOS = { 'nuevo, sin nada visto': [{}, false], 'practicó hoy, sin fecha': [{ mem: mem(2, 0, 2) }, true], 'no ha practicado hoy, a las 7 a. m.': [{ mem: mem(5, 1, 1), hora: 7 }, false], 'examen en 5 días': [{ mem: mem(6, 0, 2), examen: iso(dia(5)) }, true], 'examen mañana, ya practicó': [{ mem: mem(19, 0, 2), examen: iso(dia(1)) }, true], 'examen hoy': [{ mem: mem(19, 0, 1), examen: iso(dia(0)) }, false], 'el examen ya pasó': [{ mem: mem(3, 2, 1), examen: iso(dia(-2)) }, false], 'todo fresco': [{ mem: mem(20, 0, 30) }, true], 'avisos apagados': [{ mem: mem(3, 2, 1), avisos: false }, false] };
for (const [n, [x, hizo]] of Object.entries(CASOS)) {
  const e = { ...base, ...x }, a = planear(e, hizo, dia(0)); console.log(`\n${n}`); for (const y of a) console.log(`  día ${numDia(y.cuando) - HOY}, ${y.cuando.toTimeString().slice(0, 5)}  ${y.t}  |  ${y.d}`);
  const dias = a.map((y) => numDia(y.cuando)); no(new Set(dias).size !== dias.length, `${n}: dos avisos el mismo día`); no(hizo && dias.includes(HOY), `${n}: avisa aunque ya practicó`); no(a.some((y) => y.cuando < dia(0)), `${n}: aviso en el pasado`);
  if (e.examen) { const ex = numDia(new Date(`${e.examen}T09:00`)); no(ex < HOY ? a.length : dias.some((d) => d > ex), `${n}: avisa después del examen`); } no(!e.avisos && a.length, `${n}: avisa apagado`); no(a.length > 9, `${n}: demasiados`); no(a.some((y) => y.t.length > 62), `${n}: título largo`);
}
malo.forEach((m) => console.log('MAL', m)); if (!malo.length) console.log('\nAvisos bien'); process.exit(malo.length ? 1 : 0);
