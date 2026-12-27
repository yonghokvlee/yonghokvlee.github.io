import type { Auto, Brazo, ClaseAuto, Escena } from './data/tipos.ts';
/** Todo se dibuja en un cuadro de 360 x 360 con el cruce al centro. Se maneja por la derecha. */
export const LADO = 360, MEDIA = 48, CARRIL = 24;
export const TALLA: Record<ClaseAuto, [number, number]> = { carro: [27, 50], pickup: [28, 56], bus: [33, 84], moto: [16, 36], bici: [14, 34], ambulancia: [30, 60], peaton: [20, 20], tuctuc: [26, 42], jeep: [28, 50] };
const GIRO: Record<Brazo, number> = { S: 0, O: 90, N: 180, E: 270 };
const VUELTA: Brazo[] = ['S', 'O', 'N', 'E'];
export type Punto = { x: number; y: number; g: number };
const girar = (p: Punto, grados: number): Punto => { const r = (grados * Math.PI) / 180, x = p.x - 180, y = p.y - 180; return { x: 180 + x * Math.cos(r) - y * Math.sin(r), y: 180 + x * Math.sin(r) + y * Math.cos(r), g: p.g + grados }; };
export const enBrazo = (b: Brazo, x: number, y: number) => girar({ x, y, g: 0 }, GIRO[b]);
const recta = (a: Punto, b: Punto, n: number) => Array.from({ length: n }, (_, i): Punto => ({ x: a.x + ((b.x - a.x) * i) / n, y: a.y + ((b.y - a.y) * i) / n, g: a.g }));
const arco = (cx: number, cy: number, r: number, de: number, a: number, n: number, sentido: 1 | -1) => Array.from({ length: n }, (_, i): Punto => { const t = de + ((a - de) * i) / n, w = (t * Math.PI) / 180; return { x: cx + r * Math.cos(w), y: cy + r * Math.sin(w), g: t + (sentido > 0 ? 180 : 0) }; });
/** Puntos por donde pasa un vehículo, del alto hasta salir del dibujo. */
export function camino(e: Escena, v: Auto): Punto[] {
  const hacia = (VUELTA.indexOf(v.a) - VUELTA.indexOf(v.de) + 4) % 4, g = GIRO[v.de], largo = TALLA[v.k][1];
  if (v.k === 'peaton') return recta({ x: 243, y: 262, g: 0 }, { x: 243, y: 92, g: 0 }, 20).map((p) => girar(p, g));
  if (e.glorieta) {
    if (v.id === 'B') return [...arco(180, 180, 54, 196, 60, 14, -1).map((p) => ({ ...p, g: p.g })), ...recta({ x: 216, y: 210, g: 90 }, { x: 440, y: 204, g: 90 }, 10)].map((p) => girar(p, g - 90));
    return [...recta({ x: 204, y: 268 + largo / 2, g: 0 }, { x: 204, y: 236, g: 0 }, 6), ...arco(180, 180, 54, 64, -64, 14, -1), ...recta({ x: 204, y: 130, g: 0 }, { x: 204, y: -70, g: 0 }, 10)].map((p) => girar(p, g));
  }
  const /* junto a una bici, el carro se arrima al centro para que no se encimen */ junto = v.k !== 'bici' && e.autos.some((o) => o.k === 'bici' && o.de === v.de), dx = v.k === 'bici' ? 18 : junto ? -6 : 0, y0 = v.k === 'bici' ? 262 : 256 + largo / 2, sale = { x: 204 + dx, y: y0, g: 0 };
  const p = hacia === 3 ? [...recta(sale, { x: 204, y: 232, g: 0 }, 8), ...arco(232, 232, 28, 180, 270, 10, 1).map((q) => ({ ...q, g: q.g - 180 - 180 })), ...recta({ x: 232, y: 204, g: 90 }, { x: 440, y: 204, g: 90 }, 12)]
    : hacia === 1 ? [...recta(sale, { x: 204, y: 204, g: 0 }, 10), ...arco(156, 204, 48, 0, -90, 12, -1), ...recta({ x: 156, y: 156, g: -90 }, { x: -80, y: 156, g: -90 }, 12)]
      : recta(sale, { x: 204 + dx, y: -80, g: 0 }, 24);
  return p.map((q) => girar(q, g));
}
const mueve = (b: Brazo, k: number): Brazo => VUELTA[(VUELTA.indexOf(b) + k) % 4];
const cruza = (x: 'NS' | 'EO' | undefined, k: number) => (x && k % 2 ? (x === 'NS' ? 'EO' : 'NS') : x);
/** La misma situación vista desde otro lado, para que no se aprenda el dibujo de memoria. */
export function rotar(e: Escena, k: number): Escena {
  if (e.fija || !k) return e;
  return { ...e, autos: e.autos.map((v) => ({ ...v, de: mueve(v.de, k), a: mueve(v.a, k) })), postes: e.postes?.map((p) => ({ ...p, b: mueve(p.b, k) })), tierra: cruza(e.tierra, k) };
}
