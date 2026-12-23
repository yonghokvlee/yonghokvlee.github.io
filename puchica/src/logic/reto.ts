import { barajar } from './mazo.ts';

export const POR_DIA = 5;
const INICIO = Date.UTC(2026, 11, 22);

/** La semana de un día, de lunes a domingo. */
export const semanaDe = (n: number) => Math.floor((n + 1) / 7);
/** Número del reto según la fecha local del teléfono. El 23 de diciembre de 2026 es el 1. */
export const numeroDe = (f: Date) => Math.round((Date.UTC(f.getFullYear(), f.getMonth(), f.getDate()) - INICIO) / 86400000);

export function conSemilla(s: number) {
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Las mismas cinco para todos, sin internet, y sin repetir hasta dar la vuelta completa. */
export function delDia(ids: readonly string[], numero: number, porDia = POR_DIA): string[] {
  const dias = Math.floor(ids.length / porDia), n = Math.max(0, numero);
  const vuelta = Math.floor(n / dias), i = n % dias;
  return barajar(ids, conSemilla(7919 * (vuelta + 1))).slice(i * porDia, (i + 1) * porDia);
}
/** El reto abre y cierra con una escena de risa; en medio van tres de saber. */
export function conRisa(p: readonly { q: string; risa?: true }[], numero: number): string[] {
  const de = (risa: boolean) => p.filter((x) => !!x.risa === risa).map((x) => x.q), [a, b] = delDia(de(true), numero, 2);
  return [a, ...delDia(de(false), numero, 3), b];
}

/** Faltar un solo día no rompe la racha: se te guarda el asiento. */
export function seguirRacha(racha: number, ultimo: number, hoy: number): number {
  if (hoy <= ultimo) return racha;
  return ultimo >= 0 && hoy - ultimo <= 2 ? racha + 1 : 1;
}

/** Una racha de tres o más que se rompió hace una semana o menos todavía se puede recuperar. */
export const rescatable = (racha: number, ultimo: number, hoy: number) => (ultimo >= 0 && hoy - ultimo > 2 && hoy - ultimo <= 8 && racha >= 3 ? racha : 0);

export const cuadros = (res: string) => [...res].map((c) => (c === '1' ? '🟨' : '🟥')).join('');
