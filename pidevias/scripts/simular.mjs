// Corre el motor de verdad con las 34 personas. Mide si aprenden, si la nota que ven es cierta y si se repite.
// Lo que NO mide: si divierte o si se ve bien. Eso se revisa a ojo y con gente de verdad. Uso: npm run simular [-- repeticiones]
import { anotar, armarExamen, armarVuelta, azar, bloquesDe, cuantasSabe, faltanParaMeta, itemsDe, LARGO, META, notaEstimada, PREGUNTAS_EXAMEN, probabilidad, REPARTO } from '../src/motor.ts';
import { vueltasPorDia } from '../src/plan.ts';
import { PERSONAS } from './personas.mjs';
const REP = Number(process.argv[2] ?? 30), HOY = 20000, media = (x) => x.reduce((a, b) => a + b, 0) / (x.length || 1);
const DIFICIL = { via: -0.08, vertical: 0.12, horizontal: 0, deberes: 0, transito: 0.02, seguridad: -0.05, riesgo: 0.1, vehiculo: 0, moto: 0, equipo: 0, revision: 0.05, carga: -0.08, pasajeros: 0.02 }, SEG = { texto: 19, senal: 9, cruce: 17, velo: 13, calle: 13 };
function vida(p, semilla) {
  const r = azar(semilla), fuerza = {}, base = {}; for (const i of itemsDe(p.lic)) base[i.id] = r() < Math.max(0.05, Math.min(0.95, p.sabe + DIFICIL[i.t]));
  // Cabeza de la persona: cada repaso suma a lo que ya quedaba; curva de olvido propia, distinta de la que usa la app para programar.
  const sabe = (id, dia) => { if (base[id]) return 0.95; const f = fuerza[id]; return f ? f.k * Math.pow(0.5, ((dia - f.d) * p.olvida) / f.m) : 0; };
  const contesta = (id, dia) => { const s = sabe(id, dia); return r() < s + (1 - s) / 3; };
  let m = {}, seg = 0, vueltas = 0, repes = 0, vistasHoy, animo = 1, dejo = null; const curva = [], formas = [];
  const examen = p.dias + HOY, dias = [];
  for (let d = HOY; d < examen; d++) {
    if (d > HOY && r() < 0.12 + 0.2 * (1 - p.aguante)) continue; // hay días en que no se puede
    const quiere = Math.min(vueltasPorDia({ examen: new Date(examen * 864e5 + 6e7).toISOString().slice(0, 10), mem: m, lic: p.lic }, d), Math.max(1, Math.floor(p.min / 2.7))); vistasHoy = new Set();
    for (let v = 0; v < quiere; v++) {
      const items = armarVuelta(m, p.lic, d, r, undefined, examen - d); vueltas++; formas.push(new Set(items.map((i) => i.f)).size); let bien = 0;
      for (const i of [...items]) { const ok = contesta(i.id, d); seg += SEG[i.f]; if (vistasHoy.has(i.id)) repes++; vistasHoy.add(i.id); m = anotar(m, i.id, ok, d); bien += ok; const f = fuerza[i.id]; if (!base[i.id]) fuerza[i.id] = { k: Math.min(0.97, 1 - (1 - sabe(i.id, d)) * (1 - p.aprende)), d, m: Math.min(60, (f ? f.m * (ok ? 2 : 1.25) : 4)) }; }
      const pct = bien / items.length; // cansa fallar mucho y también que todo sea fácil
      animo += pct < 0.45 ? -0.05 : pct > 0.95 ? -0.01 : 0.01;
    }
    dias.push(d); curva.push(notaEstimada(m, p.lic, d)); if (animo < 0.55 * (1 - p.aguante) + 0.2) { dejo = d - HOY; break; }
  }
  // Lo que sacaría de verdad: el mismo reparto por temas del examen.
  const pesada = (f) => bloquesDe(p.lic).reduce((s, t) => s + (REPARTO[p.lic][t] / PREGUNTAS_EXAMEN) * media(itemsDe(p.lic, t).map(f)), 0) * 100, real = (dia) => pesada((i) => { const s = sabe(i.id, dia); return s + (1 - s) / 3; });
  if (process.env.VER) { const g = {}; for (const i of itemsDe(p.lic)) { const s2 = sabe(i.id, examen), v = m[i.id] ? (m[i.id].n > 1 ? 'repasada' : 'una vez') : 'no vista'; (g[v] ??= []).push(s2 + (1 - s2) / 3); } for (const k in g) (globalThis.G ??= {})[k] = [...(globalThis.G[k] ?? []), ...g[k]]; const e = {}; for (const i of itemsDe(p.lic)) if (m[i.id]) (e[m[i.id].n > 1 ? 'repasada' : 'una vez'] ??= []).push(probabilidad(m, i.id, examen)); e['p'] = Object.values(m).map((x) => x.p); for (const k in e) (globalThis.E ??= {})[k] = [...(globalThis.E[k] ?? []), ...e[k]]; }
  const sinApp = pesada((i) => (base[i.id] ? 0.967 : 1 / 3));
  const examenes = Array.from({ length: 8 }, () => { const e = armarExamen(p.lic, r); return (100 * e.filter((i) => contesta(i.id, examen)).length) / PREGUNTAS_EXAMEN; });
  return { sinApp, real: real(examen), dicha: notaEstimada(m, p.lic, examen), pasa: media(examenes.map((n) => +(n >= META))), min: seg / 60, vueltas, repes: repes / (vueltas * LARGO), formas: media(formas), vistas: Object.keys(m).length / itemsDe(p.lic).length, sabidas: cuantasSabe(m, p.lic, examen) / itemsDe(p.lic).length, primera: curva[0], dejo, dias: dias.length };
}
// La promesa de la app: ¿pasa quien memoriza todo?, ¿y quien se detiene en la línea? Cada quien estudia sin límite de días hasta llegar y hace el examen al día siguiente.
function hasta(p, semilla, donde) {
  const r = azar(semilla), sabeYa = {}, f = {}; for (const i of itemsDe(p.lic)) sabeYa[i.id] = r() < Math.max(0.05, Math.min(0.95, p.sabe + DIFICIL[i.t]));
  const sabe = (id, d) => (sabeYa[id] ? 0.95 : f[id] ? f[id].k * 0.5 ** (((d - f[id].d) * p.olvida) / f[id].m) : 0), contesta = (id, d) => { const s = sabe(id, d); return r() < s + (1 - s) / 3; };
  let m = {}, vueltas = 0, d = HOY; const listo = () => (donde === 'todo' ? cuantasSabe(m, p.lic, d) >= itemsDe(p.lic).length * 0.97 : faltanParaMeta(m, p.lic, d, META + 10) === 0);
  for (; d < HOY + 90; d++) { for (let v = 0; v < 5 && !listo(); v++) { vueltas++; const cola = armarVuelta(m, p.lic, d, r), n = cola.length; for (let k = 0; k < cola.length; k++) { const i = cola[k], ok = contesta(i.id, d); m = anotar(m, i.id, ok, d); if (!ok && k < n) cola.push(i); if (!sabeYa[i.id]) f[i.id] = { k: Math.min(0.97, 1 - (1 - sabe(i.id, d)) * (1 - p.aprende)), d, m: Math.min(60, f[i.id] ? f[i.id].m * (ok ? 1.6 : 1.2) : 4) }; } } if (listo()) break; }
  const notas = Array.from({ length: 10 }, () => 2 * armarExamen(p.lic, r).filter((i) => contesta(i.id, d + 1)).length);
  return { llego: +listo(), vueltas, dias: d - HOY + 1, nota: media(notas), pasa: media(notas.map((n) => +(n >= META))) };
}
if (process.env.SOLO !== 'vida') for (const donde of ['linea', 'todo']) { const x = PERSONAS.map((p, k) => { const y = Array.from({ length: 6 }, (_, s) => hasta(p, 7000 + 50 * k + s, donde)); return { p, llego: media(y.map((z) => z.llego)), vueltas: media(y.map((z) => z.vueltas)), dias: media(y.map((z) => z.dias)), nota: media(y.map((z) => z.nota)), pasa: media(y.map((z) => z.pasa)) }; }), g = (k) => media(x.map((y) => y[k])), peor = [...x].sort((a, b) => a.pasa - b.pasa).slice(0, 3); console.log(donde === 'todo' ? 'MEMORIZA TODO' : 'SE DETIENE EN LA LÍNEA', { llegan: `${(g('llego') * 100).toFixed(0)}%`, vueltas: +g('vueltas').toFixed(0), dias: +g('dias').toFixed(0), nota: +g('nota').toFixed(1), pasan: `${(g('pasa') * 100).toFixed(0)}%`, peores: peor.map((y) => `${y.p.nombre} ${(y.pasa * 100).toFixed(0)}%`).join(', ') }); }
if (process.env.SOLO === 'promesa') process.exit(0);
const t0 = Date.now(), filas = PERSONAS.map((p, k) => { const x = Array.from({ length: REP }, (_, s) => vida(p, 1000 * k + s + 1)); return { p, sinApp: media(x.map((y) => y.sinApp)), real: media(x.map((y) => y.real)), dicha: media(x.map((y) => y.dicha)), error: media(x.map((y) => Math.abs(y.dicha - y.real))), pasa: media(x.map((y) => y.pasa)), min: media(x.map((y) => y.min)), repes: media(x.map((y) => y.repes)), formas: media(x.map((y) => y.formas)), vistas: media(x.map((y) => y.vistas)), sabidas: media(x.map((y) => y.sabidas)), primera: media(x.map((y) => y.primera)), dejo: media(x.map((y) => +(y.dejo !== null))) }; });
const f = (x, d = 0) => x.toFixed(d).padStart(5);
console.log('sin  | real | dicha| error| pasa%| min  | vistas| memor| dejó%');
for (const x of filas) console.log(f(x.sinApp), '|', f(x.real), '|', f(x.dicha), '|', f(x.error, 1), '|', f(x.pasa * 100), '|', f(x.min), '|', f(x.vistas * 100), '|', f(x.sabidas * 100), '|', f(x.dejo * 100), ' ', x.p.nombre, `(${x.p.lic}, ${x.p.dias} d, ${x.p.min} min)`);
const M = (k) => media(filas.map((x) => x[k]));
console.log('\nPROMEDIO', { sinApp: +M('sinApp').toFixed(1), real: +M('real').toFixed(1), dicha: +M('dicha').toFixed(1), errorNota: +M('error').toFixed(1), pasan: +(M('pasa') * 100).toFixed(0), minutos: +M('min').toFixed(0), repetidasMismoDia: +(M('repes') * 100).toFixed(1), formasPorVuelta: +M('formas').toFixed(2), bancoVisto: +(M('vistas') * 100).toFixed(0), memorizado: +(M('sabidas') * 100).toFixed(0), primeraNota: +M('primera').toFixed(0) }, `${((Date.now() - t0) / 1000).toFixed(0)} s`);
if (process.env.VER) for (const [n, o] of [['real', globalThis.G], ['dicha', globalThis.E]]) console.log(n, Object.fromEntries(Object.entries(o).map(([k, x]) => [k, +media(x).toFixed(3)])));
