// Miles de ferias con las reglas reales: ¿cuánto dura una mano, cuánto gana la gente, cuántas veces queda a una?
import * as J from "../www/juego.js";
const N = +process.argv[2] || 4000, CICLO = 2.25; // segundos por carta (medidos en la app)
const TIPOS = { atenta: { ve: .98, tarda: 1.1 }, normal: { ve: .93, tarda: 1.6 }, mayor: { ve: .85, tarda: 2.6 }, distraida: { ve: .7, tarda: 2.4 } };
const out = {};
for (const [t, u] of Object.entries(TIPOS)) for (const mano of J.MANOS) {
  let gana = 0, dur = 0, casi = 0, nadie = 0, volada = 0;
  for (let k = 0; k < N; k++) {
    const rnd = J.semilla(t + mano + k), m = J.repartir(mano, rnd), c = m.opciones[k % 3], p = Array(9).fill(false); let pend = [], fin = null, i = 0;
    for (; i < J.MAZO && !fin; i++) {
      // lo que se le pasó, lo ve después al revisar su cartón
      pend = pend.filter(x => { if (Math.random() < .35) { p[x] = true; return false; } return true; });
      const q = c.indexOf(m.mazo[i]), antes = !J.falta(mano, p).n;
      const g = J.vecinosOyen(m, i); if (antes) { fin = "yo"; break; }
      if (q >= 0) { if (Math.random() < u.ve) { p[q] = true; if (u.tarda < J.VOLADA / 1000) volada++; } else pend.push(q); }
      const listo = !J.falta(mano, p).n;
      if (g) { fin = listo && u.tarda < .9 + 1.5 ? "yo" : "otro"; } else if (listo) fin = "yo";
    }
    dur += (i + 1) * CICLO; if (fin === "yo") gana++; else { if (!fin) nadie++; if (J.falta(mano, p).n === 1) casi++; }
  }
  (out[t] ??= []).push(`${mano}: gana ${(gana / N * 100).toFixed(0)}%, ${(dur / N).toFixed(0)} s, a una ${(casi / Math.max(1, N - gana) * 100).toFixed(0)}% de las que pierde`);
}
console.log(JSON.stringify(out, null, 1));
