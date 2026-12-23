import type { Brazo, ClaseAuto } from './data/tipos.ts';
import { TALLA } from './geometria.ts';
import type { Azar } from './motor.ts';
/** Dirigir el tránsito: con un toque se cambia a quién le toca pasar. Aquí van las reglas del juego, sin pantalla, para poder probarlas. */
export type Eje = 'NS' | 'EO';
export type Vehiculo = { id: number; k: ClaseAuto; color: string; de: Brazo; y: number; v: number; espera: number; entro: boolean };
export type Clima = 'dia' | 'noche' | 'lluvia';
export type Turno = { n: number; meta: number; cada: number; paciencia: number; clima: Clima };
export type Juego = { turno: Turno; t: number; verde: Eje; ambar: number; autos: Vehiculo[]; sigue: number; prox: number; cargado: Eje; pasaron: number; vidas: number; fallo: { por: 'choque' | 'espera'; x: number; y: number; t: number } | null; fin: 'gano' | 'perdio' | null };
export const VIDAS = 3, AMBAR = 0.9;
const ALTO = 264, SALE = -70, NACE = 440, FRENO = 240, ACELERA = 190;
const RAPIDEZ: Partial<Record<ClaseAuto, number>> = { bus: 92, pickup: 122, moto: 150, ambulancia: 160, tuctuc: 100 };
const COLORES = ['#C8322B', '#2468B0', '#E8E6DD', '#2F7D5B', '#7A3E8E', '#E0862B'], BUSES = ['#C8322B', '#1F7F8C', '#2F7D5B'];
export const ejeDe = (b: Brazo): Eje => (b === 'N' || b === 'S' ? 'NS' : 'EO');
export const turno = (n: number): Turno => { const cada = Math.max(0.8, 1.8 - n * 0.085); return { n, cada, meta: Math.round(34 / cada), paciencia: Math.max(7.5, 13 - n * 0.4), clima: n % 5 === 0 ? 'lluvia' : n % 3 === 0 ? 'noche' : 'dia' }; };
export const empezar = (n: number): Juego => ({ turno: turno(n), t: 0, verde: 'NS', ambar: 0, autos: [], sigue: 1, prox: 0.2, cargado: 'EO', pasaron: 0, vidas: VIDAS, fallo: null, fin: null });
export const cambiarLuz = (j: Juego): Juego => (j.fin || j.ambar > 0 ? j : { ...j, verde: j.verde === 'NS' ? 'EO' : 'NS', ambar: AMBAR });
/** Centro y medidas en el dibujo de 360 x 360. */
export function lugar(v: Vehiculo) { const [w, h] = TALLA[v.k], y = v.y + h / 2; const [x0, y0] = v.de === 'S' ? [204, y] : v.de === 'N' ? [156, 360 - y] : v.de === 'O' ? [360 - y, 204] : [y, 156]; return { x: x0, y: y0, g: { S: 0, O: 90, N: 180, E: 270 }[v.de], w: ejeDe(v.de) === 'NS' ? w : h, h: ejeDe(v.de) === 'NS' ? h : w }; }
const nace = (j: Juego, r: Azar): Vehiculo | null => {
  const n = j.turno.n, eje: Eje = r() < 0.64 ? j.cargado : j.cargado === 'NS' ? 'EO' : 'NS', de: Brazo = eje === 'NS' ? (r() < 0.5 ? 'N' : 'S') : r() < 0.5 ? 'E' : 'O';
  const cola = j.autos.filter((v) => v.de === de), ultimo = Math.max(0, ...cola.map((v) => v.y + TALLA[v.k][1]));
  const x = r(), k: ClaseAuto = n >= 4 && x < 0.05 && !j.autos.some((v) => v.k === 'ambulancia') ? 'ambulancia' : n >= 2 && x < 0.2 ? 'bus' : x < 0.42 ? 'moto' : x < 0.55 ? 'tuctuc' : x < 0.72 ? 'pickup' : 'carro';
  return { id: j.sigue, k, color: k === 'bus' ? BUSES[Math.floor(r() * 3)] : COLORES[Math.floor(r() * 6)], de, y: Math.max(NACE, ultimo + 10), v: (RAPIDEZ[k] ?? 130) * 0.8, espera: 0, entro: false };
};
/** Avanza el juego `dt` segundos. `y` es la distancia del frente del vehículo: baja hasta salir por el otro lado. */
export function avanzar(j: Juego, dt: number, r: Azar): Juego {
  if (j.fin) return j;
  const t = j.t + dt, ambar = Math.max(0, j.ambar - dt), suave = j.turno.clima === 'lluvia' ? 0.62 : 1, antes = new Map<Brazo, Vehiculo>(); let { pasaron, vidas, fallo, prox, sigue, cargado } = j;
  if (fallo && t - fallo.t > 1.1) fallo = null;
  let autos = [...j.autos].sort((a, b) => a.y - b.y).map((v): Vehiculo => {
    const tope = (RAPIDEZ[v.k] ?? 130) * (j.turno.clima === 'lluvia' ? 0.86 : 1), delante = antes.get(v.de), mio = ejeDe(v.de) === j.verde;
    let libre = delante ? v.y - (delante.y + TALLA[delante.k][1]) - 9 : 1e4;
    if (!v.entro) { const hasta = v.y - ALTO, frena = (v.v * v.v) / (2 * FRENO * suave); const pasa = mio ? ambar <= 0 : ambar > 0 && hasta < frena * 0.9; if (!pasa) libre = Math.min(libre, hasta); }
    const quiere = libre <= 0.5 ? 0 : Math.min(tope, Math.sqrt(2 * FRENO * suave * libre)), vel = quiere < v.v ? Math.max(quiere, v.v - 3 * FRENO * dt) : Math.min(quiere, v.v + ACELERA * suave * dt);
    const x = { ...v, v: vel, y: v.y - Math.max(0, Math.min(vel * dt, Math.max(0, libre))), espera: vel < 12 && !v.entro ? v.espera + dt : Math.max(0, v.espera - dt * 2) };
    if (x.y < ALTO - 3) x.entro = true; antes.set(v.de, x); return x;
  });
  // Choque: dos vehículos de calles distintas en el mismo lugar del cruce.
  const dentro = autos.filter((v) => v.entro && v.y > 60).map((v) => ({ v, p: lugar(v) })); let choca: typeof dentro | null = null;
  for (const a of dentro) for (const b of dentro) if (!choca && ejeDe(a.v.de) === 'NS' && ejeDe(b.v.de) === 'EO' && Math.abs(a.p.x - b.p.x) < (a.p.w + b.p.w) / 2 - 7 && Math.abs(a.p.y - b.p.y) < (a.p.h + b.p.h) / 2 - 7) choca = [a, b];
  if (choca) { const [a, b] = choca; vidas--; fallo = { por: 'choque', x: (a.p.x + b.p.x) / 2, y: (a.p.y + b.p.y) / 2, t }; autos = autos.filter((v) => v !== a.v && v !== b.v); }
  const harto = autos.find((v) => v.espera > limite(j.turno, v));
  if (harto && !choca) { vidas--; const p = lugar(harto); fallo = { por: 'espera', x: p.x, y: p.y, t }; autos = autos.map((v) => (ejeDe(v.de) === ejeDe(harto.de) ? { ...v, espera: 0 } : v)); }
  autos = autos.filter((v) => { if (v.y > SALE) return true; pasaron++; return false; });
  prox -= dt;
  if (prox <= 0) { if (r() < 0.16) cargado = cargado === 'NS' ? 'EO' : 'NS'; const v = nace({ ...j, autos, sigue, cargado }, r); if (v && autos.filter((x) => x.de === v.de).length < 7) { autos.push(v); sigue++; } prox = j.turno.cada * (0.6 + 0.8 * r()); }
  return { ...j, t, ambar, autos, pasaron, vidas, fallo, prox, sigue, cargado, fin: vidas <= 0 ? 'perdio' : pasaron >= j.turno.meta ? 'gano' : null };
}
export const limite = (t: Turno, v: Vehiculo) => (v.k === 'ambulancia' ? 5.5 : t.paciencia);
