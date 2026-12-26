// La obra por etapas, en el orden en que se construye: qué se compra en cada una y qué ya se compró.
import { calcular, comprar, ORDEN } from './calculo.js';
export const ETAPAS = ['base', 'paredes', 'techo', 'piso', 'repello', 'ceramica'];
const HIERRO = /^v\d$|^alambre$/;
// Lo que se riega o se endurece no queda para la etapa que sigue: se redondea en cada compra. Las piezas sí se guardan
const SUELTO = ['cemento', 'arena', 'piedrin'];
const meter = (o, k, m, n = 1) => { if (n <= 0) return; const e = (o[k] ??= {}); for (const [id, q] of Object.entries(m)) e[id] = (e[id] || 0) + q * n; };

// Cada trabajo puede traer cuartos: cuántos cuartos o paredes lleva encima ese tramo, y bajo: cuántos metros quedan bajo el piso
function crudo(trabajos) {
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
// Las compras anotadas ({ et, id, n }) repartidas por etapa. Las que no dicen etapa llenan la obra en orden
export function comprado(compras, pide, entero) {
  const ks = Object.keys(pide), r = Object.fromEntries(ks.map(k => [k, {}])), sueltas = {};
  for (const { et, id, n } of compras) if (pide[et]?.[id]) r[et][id] = (r[et][id] || 0) + n; else sueltas[id] = (sueltas[id] || 0) + n;
  for (const [id, n] of Object.entries(sueltas)) {
    const de = ks.filter(k => pide[k][id]); let queda = n;
    // Compró la lista completa de una vez: alcanza, aunque por etapas se redondee más
    if (de.every(k => !r[k][id]) && n >= entero[id] - 1e-6) { for (const k of de) r[k][id] = pide[k][id]; continue; }
    for (const k of de) { const q = Math.min(queda, Math.max(0, pide[k][id] - (r[k][id] || 0))); if (q > 1e-6) { r[k][id] = (r[k][id] || 0) + q; queda -= q; } }
  }
  return r;
}
