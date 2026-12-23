// Una persona virtual jugando ¡Suban, suban! con las reglas reales. La usan sesion.mjs, vida.mjs y quedarse.mjs.
import { atorado, empezar, estrellasDe, gano, llamar, nivelDe, puede, solucion } from '../src/logic/subir.ts';

/** Un nivel: cuánto tarda, en qué segundo se va cada camioneta, cuántas veces regresó y la cadena más larga.
 * SUPUESTOS: `ruido` dice qué tan seguido llama sin pensar; escoger una camioneta toma `seg`; y cada llamada tarda lo que tarda la gente en correr. */
export function nivel(p, r, clave) {
  const n = nivelDe(clave), piensa = Math.max(0.15, 1 - p.ruido / 30), ev = [], t = []; let e = empezar(n), s = 1.5, u = 0, mejor = 0, pila = [], forzar = false;
  while (!gano(e)) {
    if (atorado(n, e)) { u++; s += 3; do { e = pila.pop(); t.pop(); } while (pila.length && !solucion(n, e)); forzar = true; continue; }
    const l = n.filas.flatMap((_, f) => (puede(n, e, f) ? [f] : [])), plan = forzar || r() < piensa ? solucion(n, e)?.[0] : undefined; forzar = false;
    const f = plan ?? l[Math.floor(r() * l.length)], x = llamar(n, e, f); s += (l.length > 1 ? p.seg : 1) * (0.6 + 0.8 * r());
    for (const q of x.pasos) if (q.q === 'sale') ev.push([s + 0.4 + q.r * 0.062, 'camioneta']);
    s += Math.min(1.6, 0.3 + (x.pasos.at(-1)?.r ?? 0) * 0.062); mejor = Math.max(mejor, x.cadena); pila.push(e); t.push(f); e = x.e;
  }
  return { s: s + 2, ev, u, mejor, gente: n.g.filter((c) => c >= 0).length, est: estrellasDe({ k: clave, t, u, s: 0 }) };
}
