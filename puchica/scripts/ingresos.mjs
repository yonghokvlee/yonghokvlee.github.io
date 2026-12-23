// Cuánta gente hace falta para ganar 1,000 dólares al mes con anuncios, y cuántos anuncios conviene mostrar.
// Uso: node scripts/ingresos.mjs
// OJO: jugadores virtuales. El precio por mil es el de América Latina en Android, oct-dic 2024 (Appodeal, citado por Playio):
// 1.3 dólares el de pantalla completa y 1.8 el premiado. En Estados Unidos, mismo informe: 12.3 y 13.2. Para Guatemala sola no hay dato público.
import { AHORA, BASE, calibrar, VIAJE, vida } from './vida.mjs';

const META = 1000, N = 12000, S = calibrar(BASE);
// SUPUESTO: 75 % de los cortes de verdad muestra un anuncio (hay partidas sin internet y a veces no hay anuncio que servir).
const PRECIO = { bajo: [0.6, 0.9], medio: [1.3, 1.8], alto: [2.2, 3], 'Estados Unidos': [12.3, 13.2] }, LLENA = 0.75;
export function cuentas(y, [pantalla, premiado]) {
  const porPersona = (LLENA * (y.anuncios * pantalla + y.premiados * premiado)) / 1000, porActivo = porPersona / y.activos;
  return { porActivo, activos: META / 30 / porActivo, nuevas: META / 30 / porPersona };
}
const n0 = (x) => Math.round(x).toLocaleString('en-US'), con = (tope, libres = 2, premio = 0.12) => ({ ...AHORA, anuncios: { tope, gracia: 0, libres, premio } });

console.log('Cuántos anuncios al día convienen (molestia: cada anuncio visto quita 1 %, 3 % o 6 % de las ganas de volver, y se pasa de a poco)');
console.log('tope | resultados libres el primer día | D1 | D7 | por 1,000 instalaciones: molestia 1 % | 3 % | 6 %');
for (const gracia of [0, 2, 99]) for (const tope of [1, 2, 3, 4, 6]) {
  const ys = [0.01, 0.03, 0.06].map((molesta) => vida(con(tope, gracia), { ...S, molesta }, N, 11, VIAJE));
  console.log(`${tope} | ${gracia} | ${(100 * ys[1].d1).toFixed(1)}% | ${(100 * ys[1].d7).toFixed(1)}% | ${ys.map((y) => `$${(1000 * META / 30 / cuentas(y, PRECIO.medio).nuevas).toFixed(2)}`).join(' | ')}`);
}
const sin = vida(AHORA, S, N, 11, VIAJE); console.log(`sin anuncios: D1 ${(100 * sin.d1).toFixed(1)}%, D7 ${(100 * sin.d7).toFixed(1)}%, ${sin.activos.toFixed(2)} días activos en 30`);

console.log(`\nPara ${META} dólares al mes, con tope de 4 al día y los dos primeros resultados sin anuncio`);
const y = vida(con(4), S, N, 11, VIAJE);
for (const [k, p] of Object.entries(PRECIO)) { const c = cuentas(y, p); console.log(`precio ${k}: $${(1000 * c.porActivo).toFixed(2)} por 1,000 activos al día | ${n0(c.activos)} activos al día | ${n0(c.nuevas)} instalaciones al día (${n0(30 * c.nuevas)} al mes)`); }
// Mezcla: guatemaltecos que viven en Estados Unidos (1.8 millones, Pew 2021) junto a los de aquí.
for (const parte of [0.05, 0.1, 0.2]) { const p = PRECIO.medio.map((x, i) => (1 - parte) * x + parte * PRECIO['Estados Unidos'][i]), c = cuentas(y, p); console.log(`si ${100 * parte}% juega desde Estados Unidos: ${n0(c.activos)} activos al día, ${n0(c.nuevas)} instalaciones al día`); }
