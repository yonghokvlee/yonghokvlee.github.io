// Lo que se guarda en el teléfono: por cuál bolsa va y cómo llegó cada cosa a cada fiesta.
import { POR_FIESTA, MINIMO } from './fiestas.js';
export const ENTERO = 1,
  ROTO = 2,
  PERDIDO = 3;
export const EN_FOTO = 15; // cuántos invitados caben en la foto
export const nuevo = () => ({ n: 0, r: {}, max: 0 });
export const deFiesta = (a, i) => Array.from({ length: POR_FIESTA }, (_, k) => a.r[i * POR_FIESTA + k] || null);
export const enteras = (a, i) => deFiesta(a, i).filter(v => v && v[0] === ENTERO).length;
export const puntos = (a, i) => deFiesta(a, i).reduce((s, v) => s + (v ? v[1] : 0), 0);
export const invitados = (a, i) => puntos(a, i);
export const hayFiesta = (a, i) => enteras(a, i) >= MINIMO;
// Se queda con lo mejor: una cosa que ya llegó entera no se pierde por repetir la bolsa.
export function anotar(a, n, estado, p, forma = null, como = null) {
  const v = a.r[n],
    peor = v && v[0] === ENTERO && estado !== ENTERO;
  a.r[n] = [peor ? ENTERO : estado, Math.max(v ? v[1] : 0, p), peor ? v[2] : forma];
  const c = peor ? v[3] : como; // con quién encima y qué tan rota llegó la bolsa
  if (c) a.r[n].push(c);
  return a;
}
// Cuántos invitados trae una bolsa: 1 porque lo pedido llegó entero, 1 si nada se dañó y 2 por cada extra: aunque algo se dañe al meterlo, vale la pena.
export const valor = (cosas, seDano) => 1 + (!seDano && cosas.every(c => c.sana) ? 1 : 0) + 2 * cosas.filter(c => c.extra && c.sana).length;
export const siguienteRota = (a, i) => deFiesta(a, i).findIndex(v => !v || v[0] !== ENTERO);
const K = 'cabe.avance';
export const leer = () => {
  try {
    const a = JSON.parse(localStorage.getItem(K));
    if (a && Number.isInteger(a.n) && a.n >= 0 && a.r && typeof a.r === 'object') return { ...nuevo(), ...a };
  } catch {}
  return nuevo();
};
export const guardar = a => {
  try {
    localStorage.setItem(K, JSON.stringify(a));
  } catch {}
};

// Si se cerró el juego en la foto: sigue la otra fiesta, o la primera cosa que falta.
export function retomar(a) {
  if (!a.r[a.n]) return a;
  const i = (a.n / POR_FIESTA) | 0;
  if (hayFiesta(a, i)) a.n = (i + 1) * POR_FIESTA;
  if (hayFiesta(a, i) && a.vi === i) return a; // esa foto ya la vio completa: sigue la otra fiesta
  a.f = i; // le falta ver la foto: se le enseña al volver
  return a;
}
