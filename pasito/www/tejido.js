// El tejido de Pasito: todo el dibujo de la app sale de aquí. Dos hilos (grana y añil) sobre algodón blanco.
import { figura } from "./figuras.js";
const GRANA = "#B4122F", ANIL = "#17244F", ALGODON = "#FFFFFF";
const PAR = { len: [GRANA, ALGODON, ANIL], sen: [ANIL, ALGODON, GRANA], aba: [ALGODON, GRANA, ANIL], soc: [GRANA, ALGODON, ANIL], mot: [ALGODON, ANIL, GRANA], auto: [ANIL, ALGODON, GRANA] };
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
const mod = (a, n) => ((a % n) + n) % n;
// Dibuja una cuadrícula: f(x, y) dice qué hilo va en cada punto; 0 deja ver el fondo.
function puntos(w, h, y0, hilos, f) {
  const p = {};
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = f(x, y); if (c) p[c] = (p[c] || "") + `M${x} ${y + y0}h.9v.86h-.9z`; }
  return Object.entries(p).map(([c, d]) => `<path fill="${hilos[c]}" d="${d}"/>`).join("");
}
const borde = (x, y, H) => y === 1 || y === H - 2 ? mod(x, 4) < 2 ? 1 : 2 : 0;
// Un retazo cuadrado con el dibujo de una actividad.
const N = 29;
const cuadro = (id, area) => {
  const [g, a, b] = PAR[area], c = figura(id), x0 = Math.round((N - c.w) / 2), y0 = Math.round((N - c.h) / 2);
  return `<rect width="${N}" height="${N}" fill="${g}"/>` + puntos(N, N, 0, { 1: a, 2: b }, (x, y) => c.en(x - x0, y - y0) ? 1 : (x === 0 || y === 0 || x === N - 1 || y === N - 1) && (x + y) % 2 === 0 ? 2 : 0);
};
export const retazo = (id, area) => `<svg viewBox="0 0 ${N} ${N}" aria-hidden="true">${cuadro(id, area)}</svg>`;
// La tela del viaje: tres tramos. Lo que falta se ve apenas marcado; el que sigue, un poco más.
export const COLOR = [[GRANA, ALGODON], [ANIL, ALGODON], [ALGODON, GRANA]];
export function tela(figs, hechos, nuevo = -1) {
  const A = 37, H = 41, HUECO = ["#D9DBE3", "#9AA2BF"];
  return `<svg class="tela" viewBox="0 0 ${A * 3} ${H}" aria-hidden="true">${figs.map((id, i) => {
    const c = figura(id), x0 = Math.round((A - c.w) / 2), y0 = Math.round((H - c.h) / 2), e = hechos[i], sig = i === hechos.length;
    const hilo = e ? COLOR[e.co || 0] : ["#FFFFFF", HUECO[+sig]];
    const f = (x, y) => borde(x, y, H) ? (e || sig ? 1 : 2) : c.en(x - x0, y - y0) && (e || (x + y) % 2 === 0) ? 1 : 0;
    return `<g transform="translate(${i * A} 0)"><g${i === nuevo ? ' class="cose"' : ""}><rect width="${A}" height="${H}" fill="${hilo[0]}"/>${puntos(A, H, 0, { 1: hilo[1], 2: HUECO[0] }, f)}</g></g>`;
  }).join("")}</svg>`;
}
export const muestra = (id, co) => { const c = figura(id), x0 = Math.round((N - c.w) / 2), y0 = Math.round((N - c.h) / 2); return `<svg viewBox="0 0 ${N} ${N}" aria-hidden="true"><rect width="${N}" height="${N}" fill="${COLOR[co][0]}"/>${puntos(N, N, 0, { 1: COLOR[co][1] }, (x, y) => c.en(x - x0, y - y0) ? 1 : 0)}</svg>`; };
// Retazos: uno por juego terminado, cuatro por fila. Los que faltan quedan en algodón, con el borde marcado.
export function retazos(l) {
  const P = 31, n = Math.max(4, Math.ceil(l.length / 4) * 4);
  return `<svg viewBox="0 0 ${P * 4 - 2} ${P * n / 4 - 2}" aria-hidden="true">${Array.from({ length: n }, (_, i) => {
    const t = `<g transform="translate(${i % 4 * P} ${Math.floor(i / 4) * P})">`;
    if (!l[i]) return t + `<rect x=".25" y=".25" width="${N - .5}" height="${N - .5}" fill="none" stroke="#D9DBE3" stroke-width=".5"/></g>`;
    return t + cuadro(l[i].id, l[i].area) + "</g>";
  }).join("")}</svg>`;
}
// La portada: una mamá y su hijo se pasan una pelota de calcetín. Dibujo propio, punto por punto.
const MAMA = ["....2222222....", "...222222222...", "...221111122...", "...211111112...", "...212111212...", "...211111112...", "...210111012...", "...221000122...", "..22.11111.22..", "..2.1111111.2..", "..222222222222.", ".1111111111111.", ".2222222222222.", "11.111111111.11", "11.222222222.11", "...111111111...", "...222222222...", "...121212121...", "..22222222222..", "..12121212121..", "..22222222222..", ".2222222222222.", ".1212121212121.", ".2222222222222.", "....11...11....", "....11...11....", "...222...222..."];
const NENE = ["....222....", "..2222222..", "..2111112..", "..1211121..", "1.1011101.1", "11.10001.11", ".1..111..1.", "..1111111..", "...22222...", "...11111...", "...22222...", "...22222...", "...22.22...", "...11.11...", "..222.222.."];
const BOLA = [".111.", "11211", "12121", "11211", ".111."];
export function portada() {
  const W = 64, H = 42, piso = 37, hilos = { 1: ALGODON, 2: ANIL }, pinta = (m, x, y) => `<g transform="translate(${x} ${y})">${puntos(m[0].length, m.length, 0, hilos, (i, j) => +m[j][i] || 0)}</g>`;
  return `<svg class="portada" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="${W}" height="${H}" fill="${GRANA}"/>${puntos(W, 4, piso + 1, hilos, (x, y) => y === 0 ? 1 : y === 2 ? mod(x, 4) < 2 ? 1 : 2 : 0)}
    ${pinta(MAMA, 14, piso - 27)}<g class="salta">${pinta(NENE, 39, piso - 15)}</g><g class="bx"><g class="by">${pinta(BOLA, 29, piso - 5)}</g></g></svg>`;
}
