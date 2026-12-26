// Lo que se guarda en el teléfono: por cuál bolsa va y cómo llegó cada cosa a cada fiesta.
import { POR_FIESTA, MINIMO } from './fiestas.js';
export const ENTERO = 1,
  ROTO = 2,
  PERDIDO = 3;
export const POR_INVITADO = 5,
  MAX_INVITADOS = 15;
export const nuevo = () => ({ n: 0, r: {}, max: 0 });
export const deFiesta = (a, i) => Array.from({ length: POR_FIESTA }, (_, k) => a.r[i * POR_FIESTA + k] || null);
export const enteras = (a, i) => deFiesta(a, i).filter(v => v && v[0] === ENTERO).length;
export const puntos = (a, i) => deFiesta(a, i).reduce((s, v) => s + (v ? v[1] : 0), 0);
export const invitados = p => Math.min(MAX_INVITADOS, (p / POR_INVITADO) | 0);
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
// Cuánto vale una bolsa: 1 por cosa entera; cada "¿y esto?" vale 2, 3, 4…; si nada se dañó, el doble.
export function valor(cosas, seDano) {
  let v = 0,
    e = 0;
  for (const c of cosas) if (c.sana) v += c.extra ? 1 + ++e : 1;
  return !seDano && cosas.every(c => c.sana) ? v * 2 : v;
}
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
  a.max = Math.max(a.max, a.n);
  return a;
}
