// Treinta días de feria con las reglas reales, sin pantalla: ¿qué tanto se repite?, ¿cuándo se llena el álbum?
import * as J from "../www/juego.js"; import { DICEN } from "../www/vecinos.js";
const N = 400, DIAS = 30, medio = a => a.reduce((x, y) => x + y, 0) / a.length;
for (const [quien, ve, falta] of [["cada día", .93, 0], ["cada día, distraída", .7, 0], ["cuatro de cada siete días", .93, .43]]) {
  const lleno = [], nuevas = Array.from({ length: DIAS }, () => []), cero = [];
  for (let u = 0; u < N; u++) {
    const album = {}, oidas = new Set(); let fin = null, ceros = 0, jugados = 0;
    for (let d = 0; d < DIAS; d++) {
      if (Math.random() < falta) continue; jugados++; const hoy = J.dia(new Date(2027, 0, 1 + d)), rnd = J.semilla(hoy + "u" + u), orden = J.manosDe(hoy); let gano = 0, di = [], total = 0;
      for (const mano of orden) {
        const m = J.repartir(mano, rnd), c = m.opciones[u % 3], p = Array(9).fill(false); J.acomodar(m, c); let bien = 0, r = null; const dijo = new Set();
        for (let i = 0; i < J.MAZO && !r; i++) {
          const g = J.vecinosOyen(m, i), q = c.indexOf(m.mazo[i]); if (q >= 0 && Math.random() < ve) { p[q] = true; if (++bien % J.REGALO === 0) { const x = J.falta(mano, p).forma.filter(k => !p[k]); if (x.length) p[x[0]] = true; } }
          const casi = m.vecinos.find(v => J.falta(mano, v.puestas).n === 1 && !dijo.has(v.id)); if (casi) { dijo.add(casi.id); di.push(casi.id + 0 + J.cual(hoy, orden.indexOf(mano))); }
          if (!J.falta(mano, p).n) r = "yo"; else if (g) r = g;
        }
        if (r === "yo") gano++; const h = r && r !== "yo" ? r : m.vecinos[0]; di.push(h.id + (r === "yo" ? 2 : 1) + J.cual(hoy, orden.indexOf(mano)));
      }
      nuevas[jugados - 1].push(di.filter(x => !oidas.has(x)).length / di.length); di.forEach(x => oidas.add(x)); if (!gano) ceros++;
      for (const n of J.premio(album, 1 + gano, rnd)) album[n] = (album[n] || 0) + 1; if (!fin && Object.keys(album).length === 54) fin = d + 1;
    }
    lleno.push(fin ?? 99); cero.push(ceros / jugados);
  }
  const pc = d => (100 * medio(nuevas[d].length ? nuevas[d] : [0])).toFixed(0) + "%";
  console.log(`${quien}: álbum lleno el día ${lleno.sort((a, b) => a - b)[N >> 1]} (mediana), días sin ganar nada ${(100 * medio(cero)).toFixed(0)}%, frases nuevas el día 2 ${pc(1)}, día 4 ${pc(3)}, día 7 ${pc(6)}, día 14 ${pc(13)} | frases en total ${Object.values(DICEN.es).flat(3).length}`);
}
