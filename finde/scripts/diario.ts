// Simula a 120 familias que abren la app cada mañana durante 14 días. ¿Encuentran algo nuevo sin perder lo que les queda bien?
import { readFileSync } from 'node:fs';
import { elegir, evaluar, ZONAS, type Contexto } from '../src/elegir.ts';
import { sumar, type Evento } from '../src/logica.ts';
const evs: Evento[] = JSON.parse(readFileSync('datos/eventos.json', 'utf8')).eventos;
let s = 77; const al = <T>(l: T[]): T => { s = (s * 1103515245 + 12345) % 2147483648; return l[Math.floor(s / 2147483648 * l.length)]; };
const DIAS = 14, conMemoria = process.argv[2] !== 'sin';
let nuevos = 0, total = 0, iguales = 0, distintos = 0, puntos = 0, mejor = 0, posibles = 0;
for (let f = 0; f < 120; f++) {
  const base = { edad: al([0, 1, 2, 3, 4, 5, 6, 7, 8]), zona: al(Object.keys(ZONAS)), siesta: al([null, null, '12-14', '13-15']), gratis: al([true, false, false, false]) };
  const inicio = sumar('2026-12-26', al([...Array(10).keys()])), vistos: Record<string, string[]> = {}, todos = new Set<string>(), alcanzables = new Set<string>();
  let ayer: string[] = [];
  for (let d = 0; d < DIAS; d++) {
    const fecha = sumar(inicio, d), c: Contexto = { ...base, fecha, hoy: fecha, ahora: 480, lluvia: al([true, false, false, false, false]) };
    const ids = elegir(evs, conMemoria ? { ...c, vistos } : c), ideal = elegir(evs, c);
    puntos += ids.reduce((a, x) => a + evaluar(x.evento, c)!.puntos, 0); mejor += ideal.reduce((a, x) => a + x.puntos, 0);
    const hoy = ids.map((x) => x.evento.id);
    evs.forEach((e) => { const x = evaluar(e, c); if (x?.periodo.de && !(c.lluvia && e.techo === false) && !(c.edad! < (e.desdeAntes ?? 0))) alcanzables.add(e.id); });
    if (d) { total += hoy.length; nuevos += hoy.filter((x) => !ayer.includes(x)).length; if (hoy.length && hoy.every((x) => ayer.includes(x))) iguales++; }
    hoy.forEach((x) => { todos.add(x); }); vistos[fecha] = hoy; ayer = hoy;
  }
  distintos += todos.size; posibles += alcanzables.size;
}
const pct = (x: number) => +(100 * x).toFixed(1);
console.log(JSON.stringify({ memoria: conMemoria, novedadDiaria: pct(nuevos / total), diasIdenticos: pct(iguales / (120 * (DIAS - 1))), lugaresVistosDeLosPosibles: pct(distintos / posibles), calidadFrenteAlIdeal: pct(puntos / mejor) }));
