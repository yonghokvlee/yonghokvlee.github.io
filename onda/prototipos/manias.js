// La maña de cada animal: qué se le nota antes de moverse. d: -1 izquierda, 1 derecha, siempre vistas desde quien juega.
// Cada función recibe la fase (0, 1, 2) y devuelve { d, uno, dos } : lo que muestra en el primer y el segundo golpe.
import { adivina } from "./mente.js";
const lado = () => Math.random() < .5 ? -1 : 1, azar = l => l[Math.floor(Math.random() * l.length)], ent = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const MANIA = {
  // tigre: los ojos se le van para donde va. Luego engaña con una primera mirada. Al final los cierra y lo delata la oreja.
  2: f => { const d = lado(); return f === 0 ? { d, uno: V => V.ojos(0), dos: V => V.ojos(d) } : f === 1 ? { d, uno: V => V.ojos(-d), dos: V => V.ojos(d) } : { d, uno: V => V.cierra(), dos: V => V.oreja(d) }; },
  // caballo: patea el suelo. Impar, izquierda; par, derecha.
  6: f => { const n = f === 0 ? ent(1, 2) : f === 1 ? ent(1, 4) : ent(2, 5); return { d: n % 2 ? -1 : 1, uno: V => V.patea(n, f), dos: () => {}, extra: 1 }; },
  // buey: resopla por el lado al que va. Luego se hace esperar, y al final el primer resoplido es mentira.
  1: f => { const d = lado(); return { d, uno: V => f === 2 && V.soplo(-d), dos: V => f === 1 ? setTimeout(() => V.soplo(d), 420) : V.soplo(d), extra: f === 1 ? 1 : 0 }; },
  // conejo: una oreja se dobla un instante. Luego se doblan las dos y una vuelve. Al final manda la primera.
  3: f => { const d = lado(); return f === 0 ? { d, uno: () => {}, dos: V => V.oreja(d, 260) } : f === 1 ? { d, uno: V => { V.oreja(1); V.oreja(-1); }, dos: V => V.oreja(-d, 0) } : { d, uno: V => V.oreja(d, 200), dos: V => V.oreja(-d, 200) }; },
  // serpiente: saca la lengua. Una vez, para ese lado; dos veces, para el otro.
  5: f => { const d = lado(), doble = f > 0 && Math.random() < .5; return { d, uno: V => V.lengua(doble ? -d : f === 2 && !doble ? d : 0), dos: V => V.lengua(doble ? -d : f === 2 && !doble ? 0 : d) }; },
  // mono: enseña para dónde cree que uno va. Hay que hacer lo contrario. Al final ya no lo enseña.
  8: (f, h, ataca) => { const p = adivina(h); return { d: ataca ? -p : p, uno: V => f < 2 && V.globo(p), dos: V => { V.cuenta(); f === 1 && V.globo(0); }, mente: true }; },
  // dragón: truena por un lado y él huye para el otro.
  4: f => { const d = lado(); return { d, uno: V => f && V.rayo(f === 1 ? -d : d, .55), dos: V => V.rayo(-d, 1) }; },
  // rata: no avisa, pero sigue un orden que se repite.
  0: (f, h, a, m) => { if (m.f !== f) { m.f = f; m.i = 0; const s = lado(); m.l = [[s, -s], [s, s, -s], [s, s, -s, -s]][f]; } return { d: m.l[m.i++ % m.l.length], uno: () => {}, dos: V => V.pasos(m.l.length, (m.i - 1) % m.l.length) }; },
  // cabra: dice un lado y se va al otro. Luego solo miente cuando la palabra sale en rojo.
  7: f => { const d = lado(), miente = f === 0 || Math.random() < .5; return { d, uno: () => {}, dos: V => V.palabra(miente ? -d : d, miente) }; },
  // gallo: suelta una pluma. Se va para donde cae. Luego caen dos y solo la roja dice la verdad.
  9: f => { const d = lado(); return { d, uno: V => { V.pluma(d, "#E8302A", f); if (f) V.pluma(-d, "#fff", f); }, dos: () => {}, extra: 1 }; },
  // perro: no le quita la vista a la mano. Se va para el lado contrario de donde uno la tiene.
  10: () => ({ d: 0, uno: () => {}, dos: () => {}, cebo: true, extra: 1 }),
  // cerdo: le caen monedas de los dos lados y corre adonde hay más. Después siguen cayendo.
  11: f => { const d = lado(), a = ent(3, 4) + f, b = a - 2; return f ? { d, uno: V => V.monedas(-d, a, b), dos: V => V.caen(d, f + 2) } : { d, uno: V => V.monedas(d, a, b), dos: () => {} }; },
  11: f => { const d = lado(), a = [ent(3, 4), ent(4, 5), ent(5, 7)][f], b = a - [2, 1, 1][f]; return { d, uno: V => V.monedas(d, a, b), dos: () => {} }; },
};
export const META = { 1: 4 }, meta = i => META[i] ?? 4;
