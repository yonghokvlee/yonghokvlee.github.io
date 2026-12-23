// Una persona virtual jugando ¡Suban, suban! con las reglas reales. La usan sesion.mjs y vida.mjs.
import { empezar, estrellasDe, gano, conPaso, nivelDe, solucion, tocar } from '../src/logic/subir.ts';

/** Un nivel: cuánto tarda, en qué segundo se va cada camioneta y cuántas veces regresó.
 * SUPUESTOS: `ruido` dice qué tan seguido toca sin pensar; tocar a alguien toma la mitad de lo que tomaba acomodar un bulto (`seg`); regresar, un segundo. */
export function nivel(p, r, clave) {
  const n = nivelDe(clave), piensa = Math.max(0.15, 1 - p.ruido / 30), ev = []; let e = empezar(n), s = 1.5, u = 0, plan = solucion(n, e), pila = [];
  while (!gano(n, e)) {
    const l = conPaso(n, e), si = l.find((i) => e.g[i] === n.buses[e.b]);
    const i = si ?? (plan && r() < piensa ? plan[0] : l[Math.floor(r() * l.length)]), x = i === undefined ? null : tocar(n, e, i);
    if (!x) { do { e = pila.pop(); u++; s += 1; plan = solucion(n, e); } while (!plan && pila.length); piensaMas(); continue; }
    s += p.seg * 0.5 * (0.6 + 0.8 * r()); if (x.e.b > e.b) ev.push([s, 'camioneta']);
    pila.push(e); plan = plan && plan[0] === i ? plan.slice(1) : solucion(n, x.e); e = x.e;
  }
  return { s: s + 2, ev, u, gente: n.g.filter((c) => c >= 0).length, est: estrellasDe({ u }) };
  // Después de trabarse, sigue la jugada buena: ya vio qué no servía.
  function piensaMas() { const x = plan && tocar(n, e, plan[0]); if (x) { s += p.seg; if (x.e.b > e.b) ev.push([s, 'camioneta']); pila.push(e); e = x.e; plan = plan.slice(1); } }
}
