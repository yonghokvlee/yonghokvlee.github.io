// La obra por etapas, en el orden en que se construye: qué se compra en cada una y qué ya se compró.
import { calcular, comprar, ORDEN } from './calculo.js';
export const ETAPAS = ['base', 'paredes', 'techo', 'piso', 'repello', 'ceramica'];
const HIERRO = /^v\d$|^alambre$/;
// Un saco abierto se endurece: el cemento se redondea en cada compra. La arena, el piedrín y las piezas que sobran sirven para la etapa que sigue
const SUELTO = ['cemento'];
const meter = (o, k, m, n = 1) => { if (n <= 0) return; const e = (o[k] ??= {}); for (const [id, q] of Object.entries(m)) e[id] = (e[id] || 0) + q * n; };

// Cada trabajo puede traer cuartos: cuántos cuartos o paredes lleva encima ese tramo, y bajo: cuántos metros quedan bajo el piso
export function crudo(trabajos) {
  const o = {}, hayBase = trabajos.some(t => t.que === 'cimiento' || t.bajo);
  for (const t of trabajos) {
    const v = t.veces || 1, { m, d } = calcular(t);
    if (t.tipo === 'cuarto') for (const [k, e] of Object.entries(d.etapas)) meter(o, k, e, v);
    else if (t.tipo === 'pared') { const solo = calcular({ ...t, bajo: 0 }).m; meter(o, 'paredes', solo, v); if (t.bajo) meter(o, 'base', Object.fromEntries(Object.entries(m).map(([id, n]) => [id, n - (solo[id] || 0)])), v); }
    else if (t.tipo === 'columna') {
      const que = t.que || 'columna', hierro = Object.fromEntries(Object.entries(m).filter(([id]) => HIERRO.test(id))), mezcla = Object.fromEntries(Object.entries(m).filter(([id]) => !HIERRO.test(id)));
      // El hierro de las columnas se para antes de fundir el cimiento; su concreto se funde por tramos.
      // De las soleras, una por cuarto va a nivel del piso y cierra el cimiento
      const abajo = !hayBase ? 0 : que === 'cimiento' ? 1 : que === 'columna' ? Math.min(1, (t.enterrado || 0) / t.largo) : t.piezas * v > (t.cuartos || 1) ? (t.cuartos || 1) / (t.piezas * v) : 0, fierro = hayBase && que === 'columna' ? 1 : abajo;
      meter(o, 'base', mezcla, v * abajo); meter(o, 'paredes', mezcla, v * (1 - abajo)); meter(o, 'base', hierro, v * fierro); meter(o, 'paredes', hierro, v * (1 - fierro));
    } else meter(o, t.tipo, m, v);
  } return o;
}
// total: lo que pide la lista completa, ya con lo que se descuenta por columnas, soleras y pedazos de hierro
export function repartir(trabajos, total) {
  const o = crudo(trabajos), r = {};
  for (const id of ORDEN) {
    if (!(total[id] > 0)) continue;
    const de = ETAPAS.filter(k => o[k]?.[id] > 1e-9), suma = de.reduce((a, k) => a + o[k][id], 0); if (!de.length) continue;
    const donde = HIERRO.test(id) ? 'base' : 'paredes', quita = o[donde]?.[id] ? Math.min(o[donde][id], Math.max(0, suma - total[id])) : 0, queda = suma - quita;
    let va = 0, antes = 0;
    de.forEach((k, i) => {
      const parte = total[id] * (o[k][id] - (k === donde ? quita : 0)) / queda; let n;
      if (SUELTO.includes(id)) n = parte > 1e-6 ? comprar(id, parte) : 0;
      else { va += parte; const hasta = comprar(id, i === de.length - 1 ? total[id] : va); n = hasta - antes; antes = hasta; }
      if (n > 1e-6) (r[k] ??= {})[id] = +n.toFixed(2);
    });
  }
  return Object.fromEntries(ETAPAS.filter(k => r[k]).map(k => [k, r[k]]));
}
// Las compras anotadas ({ et, id, n }) repartidas por etapa. Lo que sobra de una, o no dice etapa, sirve para las que siguen
export function comprado(compras, pide) {
  const ks = Object.keys(pide), r = Object.fromEntries(ks.map(k => [k, {}])), libre = {};
  for (const { et, id, n } of compras) {
    const cabe = Math.min(n, Math.max(0, (pide[et]?.[id] || 0) - (r[et]?.[id] || 0))); if (cabe) r[et][id] = (r[et][id] || 0) + cabe;
    if (id && n > cabe) libre[id] = (libre[id] || 0) + n - cabe;
  }
  for (const [id, n] of Object.entries(libre)) { let queda = n; for (const k of ks) { const q = Math.min(queda, (pide[k][id] || 0) - (r[k][id] || 0)); if (q > 1e-6) { r[k][id] = +((r[k][id] || 0) + q).toFixed(2); queda -= q; } } }
  return r;
}
