// Miles de viajes con las reglas reales, sin pantalla: ¿cuánto dura uno, hasta dónde llega la gente, qué poder sirve?
import * as J from "../www/juego.js"; import * as R from "../www/viaje.js";
const N = +process.argv[2] || 2000, CARTA = +process.argv[3] || 2.25, ENTRE = 9; // segundos: por carta y entre manos, medidos en la app
export const TIPOS = { atenta: { ve: .97, tarda: 1.1 }, normal: { ve: .92, tarda: 1.6 }, mayor: { ve: .84, tarda: 2.6 }, distraida: { ve: .7, tarda: 2.4 } };
export function mano(V, u, az = Math.random) {
  const m = R.preparar(V), c = m.carton, p = Array(9).fill(false); let bien = 0, pend = []; const libre = () => { const f = J.falta(m.mano, p).forma.filter(k => !p[k]); if (f.length) p[f[Math.floor(az() * f.length)]] = true; };
  for (let k = 0; k < m.gratis; k++) libre(); let i = 0;
  for (; i < J.MAZO; i++) {
    pend = pend.filter(x => { if (az() < .35) { p[x] = true; return false; } return true; }); if (!J.falta(m.mano, p).n) return { gano: true, i, V };
    const g = J.vecinosOyen(m, i), q = c.indexOf(m.mazo[i]); R.distraer(m);
    if (q >= 0) { const ve = u.ve * (m.manas.includes("rapido") ? .93 : 1) * (m.tapadas.includes(q) ? .85 : 1); if (az() < ve) { if (!p[q]) { p[q] = true; V.maices += R.vale(V, u.tarda < 2); if (++bien % m.cada === 0) libre(); } } else pend.push(q); }
    R.acercar(m, p, i); if (m.cambios && i === 4) { const k = [...J.falta(m.mano, p).forma].find(k => !p[k] && m.mazo.indexOf(c[k]) > i + 5 || m.mazo.indexOf(c[k]) < 0); if (k != null) R.cambiar(m, k, i); }
    const listo = !J.falta(m.mano, p).n; if (g) return { gano: listo && u.tarda < 3.5, i, V }; if (listo) return { gano: true, i, V };
  } return { gano: false, nadie: true, i, V };
}
if (process.argv[1].endsWith("viaje.mjs")) for (const [t, u] of Object.entries(TIPOS)) {
  const min = [], hasta = Array(8).fill(0), gana = Array.from({ length: 6 }, () => [0, 0]), usa = {}; let completo = 0;
  for (let k = 0; k < N; k++) {
    const V = R.nuevo(0, t + k); let s = 0, x;
    do { const pu = V.pueblo, r = mano(V, u); s += (r.i + 1) * CARTA + ENTRE; gana[pu][1]++; if (r.gano) gana[pu][0]++; x = R.cerrar(V, r.gano, r.nadie); if (x === "poder" || x === "pueblo") { const o = R.ofrecer(V), y = o[Math.floor(Math.random() * o.length)]; R.tomar(V, y); usa[y] = (usa[y] || 0) + 1; } } while (x !== "fin" && x !== "vuelta");
    min.push(s / 60); if (x === "vuelta") completo++; else hasta[V.pueblo]++;
  }
  min.sort((a, b) => a - b); const q = f => min[Math.floor(N * f)].toFixed(0);
  console.log(`${t}: un viaje dura ${q(.5)} min (la cuarta parte menos de ${q(.25)}, la cuarta parte más de ${q(.75)}); completa el mapa ${(completo / N * 100).toFixed(0)}%; se queda en cada pueblo ${hasta.slice(0, 6).map(x => (x / N * 100).toFixed(0)).join("/")}%; gana la mano por pueblo ${gana.map(([a, b]) => (a / b * 100).toFixed(0)).join("/")}%`);
}
