// Modelo de jugadores virtuales que usan retencion.mjs e ingresos.mjs. No son datos de usuarios reales.
import { PREGUNTAS } from '../src/data/trivia.ts';
import { acabado, acomodar, cabe, cambiar, jugar, LADO, nuevoViaje, tanda } from '../src/logic/parrilla.ts';
import { conSemilla, POR_DIA } from '../src/logic/reto.ts';

export const DIAS = 30;
export const normal = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
export const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];

// Peso: usuarios de Facebook en Guatemala por edad (NapoleonCat, nov. 2026). 13-17 no se publica: SUPUESTO 12 %.
// reunion: chance diaria de estar en un grupo con ganas de jugar. libre: minutos al día para juegos en el teléfono. SUPUESTOS.
export const GENTE = [
  { e: '13-17', peso: 0.12, reunion: 0.18, libre: 25 }, { e: '18-24', peso: 0.246, reunion: 0.18, libre: 18 }, { e: '25-34', peso: 0.326, reunion: 0.14, libre: 14 },
  { e: '35-44', peso: 0.149, reunion: 0.14, libre: 11 }, { e: '45+', peso: 0.159, reunion: 0.14, libre: 13 },
];
// Mediana de la industria: D1 22.91 % y sesión 4:45 (GameAnalytics T1 2024); D7 y D30 (GameAnalytics 2026).
export const MEDIANA = { d1: 0.229, d7: 0.039, d30: 0.0074 };
// [vale 0, vale 50 (mediana), vale 100 (mejor 25 %)] y cuánto pesa en el índice.
export const METAS = { d1: [0.11, 0.229, 0.30, 25], d7: [0.015, 0.039, 0.065, 25], d30: [0, 0.0074, 0.017, 30], sesion: [0, 4.75, 8.5, 20] };
export const indice = (r) => Object.entries(METAS).reduce((a, [k, [cero, m, t, p]]) => a + p * Math.max(0, Math.min(1, r[k] < m ? 0.5 * (r[k] - cero) / (m - cero) : 0.5 + 0.5 * (r[k] - m) / (t - m))), 0);

/** Duración de un viaje en La Parrilla, con un jugador torpe sobre las reglas reales. SUPUESTO: 3 segundos por bulto. */
export function minutosDeViaje(r, ruido = 14, seg = 3) {
  const feo = (g) => { let t = 0; for (let y = 0; y < LADO; y++) for (let x = 0; x < LADO; x++) { const f = !!g[y * LADO + x]; if (f) t += 0.8; if (x < LADO - 1 && f !== !!g[y * LADO + x + 1]) t++; if (y < LADO - 1 && f !== !!g[(y + 1) * LADO + x]) t++; } return t; };
  let v = nuevoViaje(tanda([], r)), n = 0;
  while (n < 500) {
    if (acabado(v)) { if (!v.cambios) break; v = cambiar(v, r); continue; }
    let mejor, b = Infinity;
    v.mano.forEach((p, i) => { if (p >= 0) for (let y = 0; y < LADO; y++) for (let x = 0; x < LADO; x++) if (cabe(v.g, p, x, y)) { const s = feo(acomodar(v.g, p, x, y).g) - ruido * Math.log(1 - r()); if (s < b) { b = s; mejor = [i, x, y]; } } });
    v = jugar(v, ...mejor, (g, t) => tanda(g, r, t)).v; n++;
  }
  return (n * seg) / 60;
}

// Lo que cambia entre versiones. sinFin: hay juego para uno que no se agota. preguntas: tamaño del banco. avisos: parte que los activa. diario: algo nuevo e igual para todos.
export const ANTES = { grupo: true, preguntas: PREGUNTAS.length, sinFin: false, avisos: 0.06, diario: 1, racha: true };
export const REF = { grupo: false, preguntas: 0, sinFin: true, avisos: 0, diario: 0, racha: false };
// recuerda y olvido: cuánto se acuerda el grupo de la app en una reunión, y qué tan rápido se le olvida. Un juego de impostor muy bajado (2.1 M de
// instalaciones) tiene 130 mil activos al mes y 112 mil instalaciones nuevas al mes (AppGoblin): casi nadie vuelve. Por eso se olvida rápido.
export const BASE = { k: 0, caida: 0, disp: 0, m0: 6, recuerda: 0.35, olvido: 1, racha: 1.15, aviso: 1.3, gancho: 1.08, molesta: 0.03 };

export function vida(V, S, n, semilla, viaje = 7, gente = GENTE) {
  const r = conSemilla(semilla), cuenta = Array(DIAS + 1).fill(0); let anuncios = 0, premiados = 0, mins = 0, ses = 0, abre = 0, solos = 0, mesas = 0;
  for (let u = 0; u < n; u++) {
    let q = r(), g = gente[0]; for (const x of gente) { g = x; if ((q -= x.peso) < 0) break; }
    const f = Math.exp(S.disp * normal(r)), avisa = r() < V.avisos; let ayer = true, vistas = 0, faltas = 0, harto = 0;
    for (let d = 0; d <= DIAS; d++) {
      const frescas = Math.max(0, V.preguntas - vistas), retoNuevo = V.preguntas && d * POR_DIA < V.preguntas;
      // Minutos de juego para uno que hoy todavía son nuevos.
      const m = Math.min(g.libre, (V.preguntas ? (retoNuevo ? 1.5 : 0.7) : 0) + Math.min(6, frescas * 0.25) + (V.sinFin ? g.libre : 0));
      let p = 1 - Math.exp(-S.k * f * (m / (m + S.m0)) * Math.pow(d + 1, -S.caida) * Math.pow(0.98, faltas));
      if (V.racha && ayer) p *= S.racha; if (avisa) p *= S.aviso; p *= S.gancho ** (V.diario + (d < (V.ruta ?? 0) ? 1 : 0));
      // Cada anuncio visto quita ganas de volver. SUPUESTO: la molestia se pasa despacio, 15 % por día.
      p *= (1 - S.molesta) ** harto; harto *= 0.85;
      // Los mismos dados para todas las versiones: así la diferencia es de la app y no de la suerte.
      const [a1, a2, a3, a4, a5] = [r(), r(), r(), r(), r()], pm = V.grupo ? g.reunion * S.recuerda * Math.min(1, f) * Math.pow(d + 1, -S.olvido) : 0;
      p = Math.min(0.97, p); const mesa = a1 < pm, solo = d === 0 || a2 < p; cuenta[d] += d ? 1 - (1 - p) * (1 - pm) : 1;
      ayer = solo || mesa;
      if (!ayer) { faltas++; continue; }
      faltas = 0;
      if (V.anuncios && d >= V.anuncios.gracia) {
        // Un corte por resultado: el reto, la carga y cada viaje. SUPUESTO: en una reunión hay cuatro cortes, y 12 % de los viajes termina con un anuncio premiado.
        const viajes = solo ? 1 + (a4 < 0.45) + (a5 < 0.2) : 0, cortes = Math.max(0, Math.min(V.anuncios.tope, (solo ? 1 + viajes : 0) + (mesa ? 4 : 0) - (d === 0 ? V.anuncios.libres ?? 0 : 0)));
        harto += cortes; anuncios += cortes; premiados += viajes * (V.anuncios.premio ?? 0);
      }
      if (d === 0) continue;
      abre++;
      // SUPUESTO: 40 % agrega una trivia; 45 % repite viaje y 20 % va por el tercero.
      if (solo) {
        const trivia = a3 < 0.4, x = Math.min(g.libre, V.sinFin ? viaje * (1 + (a4 < 0.45) + (a5 < 0.2)) : 1.5 + (trivia ? 2.5 : 0));
        mins += x; solos++; ses += 1 + (V.sinFin && a5 < 0.3); vistas += Math.min(frescas, POR_DIA + (trivia ? 10 : 0));
      }
      if (mesa) mesas++;
    }
  }
  return { activos: cuenta.reduce((a, b) => a + b, 0) / n, anuncios: anuncios / n, premiados: premiados / n, d1: cuenta[1] / n, d7: cuenta[7] / n, d30: cuenta[30] / n, sesion: mins / Math.max(1, ses), dia: mins / Math.max(1, solos), mesa: mesas / Math.max(1, abre) };
}
/** Se buscan las tres perillas con las que un juego casual normal da la mediana publicada. */
export function calibrar(S) {
  let mejor, e = Infinity;
  for (const disp of [0.8, 1.2, 1.6]) for (const caida of [0.8, 1, 1.2, 1.4, 1.6]) for (const k of [0.2, 0.35, 0.5, 0.7, 1]) {
    const x = { ...S, k, caida, disp }, y = vida(REF, x, 2500, 5), q = ['d1', 'd7', 'd30'].reduce((a, c) => a + Math.log(Math.max(1e-4, y[c]) / MEDIANA[c]) ** 2, 0);
    if (q < e) { e = q; mejor = x; }
  }
  // Un ajuste fino alrededor.
  for (let v = 0, r = conSemilla(3); v < 60; v++) { const x = { ...mejor, k: mejor.k * Math.exp(0.15 * normal(r)), caida: mejor.caida + 0.1 * normal(r), disp: Math.max(0.3, mejor.disp + 0.12 * normal(r)) }, y = vida(REF, x, 6000, 5), q = ['d1', 'd7', 'd30'].reduce((a, c) => a + Math.log(Math.max(1e-4, y[c]) / MEDIANA[c]) ** 2, 0); if (v === 0) e = q; if (q < e) { e = q; mejor = x; } }
  return mejor;
}

export const VIAJE = med(Array.from({ length: 21 }, (_, i) => minutosDeViaje(conSemilla(100 + i))));
export const AHORA = { ...ANTES, sinFin: true, diario: 2, avisos: 0.18, ruta: 22 };
