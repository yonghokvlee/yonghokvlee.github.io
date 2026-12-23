// Miles de ferias con las reglas reales: ¿cuánto dura una mano, cuánto gana la gente, cuántas veces queda a una?
import * as J from "../www/juego.js";
const N = +process.argv[2] || 4000, CICLO = +process.argv[3] || 2.25; // segundos por carta (medidos en la app)
const TIPOS = { atenta: { ve: .98, tarda: 1.1 }, normal: { ve: .93, tarda: 1.6 }, mayor: { ve: .85, tarda: 2.6 }, distraida: { ve: .7, tarda: 2.4 } };
const out = {}, cero = {};
for (const [t, u] of Object.entries(TIPOS)) for (const mano of J.MANOS) {
  let gana = 0, dur = 0, casi = 0, nadie = 0, volada = 0, hueco = 0, cambios = 0;
  for (let k = 0; k < N; k++) {
    const rnd = J.semilla(t + mano + k), m = J.repartir(mano, rnd), c = m.opciones[k % 3], _ = J.acomodar(m, c), p = Array(9).fill(false); let pend = [], fin = null, i = 0, bien = 0, seco = 0, mayor = 0, lider = null; const gratis = () => { const x = J.falta(mano, p).forma.filter(k => !p[k]); if (x.length) { p[x[Math.floor(Math.random() * x.length)]] = true; } };
    for (; i < J.MAZO && !fin; i++) {
      // lo que se le pasó, lo ve después al revisar su cartón
      pend = pend.filter(x => { if (Math.random() < .35) { p[x] = true; return false; } return true; });
      const q = c.indexOf(m.mazo[i]), antes = !J.falta(mano, p).n;
      const g = J.vecinosOyen(m, i); if (antes) { fin = "yo"; break; }
      if (q >= 0) { if (Math.random() < u.ve) { if (!p[q]) { p[q] = true; if (++bien % J.REGALO === 0) gratis(); } if (u.tarda < J.VOLADA / 1000) volada++; } else { pend.push(q); }; }
      if (q >= 0) seco = 0; else mayor = Math.max(mayor, ++seco); const l = [J.falta(mano, p).n, ...m.vecinos.map(v => J.falta(mano, v.puestas).n)], ya = l.indexOf(Math.min(...l)); if (ya !== lider) { if (lider != null) cambios++; lider = ya; }
      const listo = !J.falta(mano, p).n;
      if (g) { fin = listo && u.tarda < .9 + 1.5 ? "yo" : "otro"; } else if (listo) fin = "yo";
    }
    hueco += mayor * CICLO; dur += (i + 1) * CICLO; if (fin === "yo") gana++; else { if (!fin) nadie++; if (J.falta(mano, p).n === 1) casi++; }
  }
  (out[t] ??= []).push(`${mano}: gana ${(gana / N * 100).toFixed(0)}%, ${(dur / N).toFixed(0)} s, sin nada que hacer ${(hueco / N).toFixed(0)} s, cambia quien va ganando ${(cambios / N).toFixed(1)}, a una ${(casi / Math.max(1, N - gana) * 100).toFixed(0)}% de las que pierde`);
}
console.log(JSON.stringify(out, null, 1));
