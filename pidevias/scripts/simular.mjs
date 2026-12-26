// Corre el motor de verdad con las 34 personas: hojas, repasos y examen de prueba. Uso: npm run simular [-- repeticiones]
// Son personas inventadas y los números de memoria y de tiempo son supuestos nuestros: sirve para comparar versiones, no para prometer nada.
import { anotar, armarExamen, azar, hojasDe, itemsDe, META, minutosPara, porRepasar, PREGUNTAS_EXAMEN, puntos, REPASO, siguientePaso, vistas } from '../src/motor.ts';
import { PERSONAS } from './personas.mjs';
const REP = Number(process.argv[2] ?? 12), HOY = 20000, media = (x) => x.reduce((a, b) => a + b, 0) / (x.length || 1);
const DIFICIL = { via: -0.08, vertical: 0.12, deberes: 0, seguridad: -0.05, riesgo: 0.1, transito: 0.02, revision: 0.05, carga: -0.08, pasajeros: 0.02 };
/** Segundos por pregunta la primera vez. Repetirla toma menos; fallarla, ocho más para leer la explicación. */
const SEG = { texto: 13, senal: 7, cruce: 11, velo: 8, calle: 11 }, LEER = 60;
/** Cuánto queda de lo aprendido al pasar un rato el mismo día, según las veces que se ha visto. */
const QUEDA = [0, 0.72, 0.86, 0.93];
function cabeza(p, r, sabeAntes) {
  const base = {}, f = {}; for (const i of itemsDe(p.lic)) base[i.id] = r() < (sabeAntes ?? Math.max(0.05, Math.min(0.95, p.sabe + (DIFICIL[i.t] ?? 0))));
  let seg = 0;
  const sabe = (id, d) => { if (base[id]) return 0.95; const x = f[id]; if (!x) return 0; const rato = seg - x.t > 300 || d > x.d ? QUEDA[Math.min(3, x.n)] : 1; return x.k * rato * 0.5 ** (((d - x.d) * p.olvida) / x.m); };
  const aprende = (id, d, cuanto, ok) => { if (base[id]) return; const x = f[id], s = sabe(id, d); f[id] = { k: Math.min(0.97, 1 - (1 - s) * (1 - cuanto)), d, t: seg, n: (x && (x.t < seg - 300 || x.d < d) ? x.n + 1 : (x?.n ?? 1)), m: Math.min(60, x ? (x.d < d ? x.m * (ok ? 1.8 : 1.2) : x.m) : 4) }; };
  return { sabe, contesta: (id, d) => { const s = sabe(id, d); return r() < s + (1 - s) / 3; }, leer: (ids, d) => { seg += LEER; ids.forEach((id) => aprende(id, d, p.aprende * 0.45, true)); }, estudia: (i, d, ok, nueva) => { seg += SEG[i.f] * (nueva ? 1 : 0.7) + (ok ? 0 : 8); aprende(i.id, d, p.aprende, ok); }, get seg() { return seg; } };
}
/** Hace lo que la app propone, como lo haría la pantalla: lo fallado vuelve unas preguntas después hasta que salga. */
let probado = null;
function sigue(m, p, d, r, c, faltan) {
  const paso = siguientePaso(m, p.lic, d, r, faltan, probado === d); if (paso.k === 'examen' && probado === d) return { m, k: 'examen' };
  // El examen de prueba también enseña: al final se ven los fallos.
  if (paso.k === 'examen') { probado = d; for (const i of armarExamen(p.lic, r)) { const ok = c.contesta(i.id, d); m = anotar(m, i.id, ok, d); c.estudia(i, d, ok, false); } return { m, k: 'prueba', n: PREGUNTAS_EXAMEN }; }
  if (paso.k === 'hoja' && !vistas(m, paso.h)) c.leer(paso.h.preguntas.map((i) => i.id), d);
  const cola = paso.k === 'hoja' ? paso.h.preguntas.filter((i) => !m[i.id]) : [...paso.items], ya = new Set();
  for (let k = 0; k < cola.length; k++) { const i = cola[k], ok = c.contesta(i.id, d); m = anotar(m, i.id, ok, d); c.estudia(i, d, ok, !ya.has(i.id) && paso.k === 'hoja'); ya.add(i.id); const veces = cola.filter((x) => x === i).length; if (!ok && veces < 3) cola.splice(k + 1 + (veces > 1 ? 9 : 5), 0, i); }
  return { m, k: paso.k, n: cola.length };
}
const examina = (p, r, c, d) => { const n = Array.from({ length: 12 }, () => (100 * armarExamen(p.lic, r).filter((i) => c.contesta(i.id, d)).length) / PREGUNTAS_EXAMEN); return { nota: media(n), pasa: media(n.map((x) => +(x >= META))) }; };
/** Quien no sabe nada: estudia un solo día y hace el examen de prueba a la mañana siguiente. */
function unDia(p, semilla, minutos, manana) {
  const r = azar(semilla), c = cabeza(p, r, 0.05); probado = null; let m = {}, llega = null;
  const dicho = minutosPara(m, p.lic, HOY);
  while (c.seg < minutos * 60) { const x = sigue(m, p, HOY, r, c, 1); m = x.m; if (llega === null && puntos(m, p.lic, HOY) >= META) llega = c.seg / 60; if (x.k === 'examen') break; }
  // Media hora de repaso la mañana del examen.
  const noche = c.seg; while (c.seg < noche + manana * 60) { const x = sigue(m, p, HOY + 1, r, c, 0); m = x.m; if (x.k === 'examen') break; }
  return { ...examina(p, r, c, HOY + 1), bolsa: puntos(m, p.lic, HOY), min: c.seg / 60, llega, dicho, hojas: hojasDe(p.lic).filter((h) => vistas(m, h) === h.preguntas.length).length / hojasDe(p.lic).length };
}
/** La persona con sus días y su paciencia, haciendo cada día lo que le toca. */
function vida(p, semilla) {
  const r = azar(semilla), c = cabeza(p, r); let m = {}, dias = 0; const ex = HOY + p.dias;
  for (let d = HOY; d < ex; d++) {
    if (d > HOY && r() < 0.12 + 0.2 * (1 - p.aguante)) continue; dias++;
    const toca = Math.min(p.min, Math.max(4, minutosPara(m, p.lic, d, 95) / (ex - d))), fin = c.seg + toca * 60;
    while (c.seg < fin) { const x = sigue(m, p, d, r, c, ex - d); m = x.m; if (x.k === 'examen') break; }
  }
  return { ...examina(p, r, c, ex), bolsa: puntos(m, p.lic, ex), min: c.seg / 60, dias };
}
const junta = (g) => PERSONAS.map((p, k) => { const x = Array.from({ length: REP }, (_, s) => g(p, 1000 * k + s + 1)); return { p, ...Object.fromEntries(Object.keys(x[0]).map((q) => [q, media(x.map((y) => y[q]).filter((y) => y !== null))])) }; });
const pinta = (t, x) => { const g = (k) => media(x.map((y) => y[k]).filter((y) => !Number.isNaN(y))); console.log(t, { pasan: `${(100 * g('pasa')).toFixed(0)}%`, nota: +g('nota').toFixed(1), puntosEnLaApp: +g('bolsa').toFixed(0), minutos: +g('min').toFixed(0), ...(x[0].hojas !== undefined && { hojas: `${(100 * g('hojas')).toFixed(0)}%`, minutosA75: +g('llega').toFixed(0), dicho: +g('dicho').toFixed(0) }), peores: [...x].sort((a, b) => a.pasa - b.pasa).slice(0, 4).map((y) => `${y.p.nombre} ${(100 * y.pasa).toFixed(0)}%`).join(', ') }); };
if (process.env.SOLO !== 'vida') for (const min of [60, 90, 120, 150, 180, 240]) pinta(`NO SABE NADA, UN DÍA, ${min} MIN EN TOTAL`, junta((p, s) => unDia(p, s, min - 30, 30)));
if (process.env.SOLO !== 'dia') { const x = junta(vida); pinta('CON SUS DÍAS', x); if (process.env.VER) for (const y of x) console.log(y.nota.toFixed(0), (100 * y.pasa).toFixed(0) + '%', y.min.toFixed(0) + ' min', y.p.nombre, y.p.lic, y.p.dias + ' d', y.p.min + ' min/d'); }
