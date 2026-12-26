// Telas a escala real: las medidas del estampado están en milímetros, igual que los moldes.
// Las tramas "tejido" y "rayas" parten de las de Textures.js (MIT, github.com/riccardoscalco/textures).
export const COLORES = ['#17233C', '#C4203A', '#1C6B57', '#D79A00', '#7A4E8A', '#8A5A3C'];
const B = '#FFFDF8';
const D = {
  lisa: () => [20, c => `<rect width="20" height="20" fill="${c}"/><path d="M0 20L20 0" stroke="#fff" stroke-opacity=".07" stroke-width="3"/>`],
  cuadritos: () => [24, c => `<rect width="24" height="24" fill="${B}"/><path d="M0 0h12v24H0z" fill="${c}" fill-opacity=".45"/><path d="M0 0h24v12H0z" fill="${c}" fill-opacity=".45"/>`],
  rayas: () => [20, c => `<rect width="20" height="20" fill="${B}"/><path d="M5 0v20" stroke="${c}" stroke-width="7"/><path d="M14 0v20" stroke="${c}" stroke-width="1.6"/>`],
  lunares: () => [36, c => `<rect width="36" height="36" fill="${c}"/><circle cx="9" cy="9" r="5" fill="${B}"/><circle cx="27" cy="27" r="5" fill="${B}"/>`],
  flores: () => { const f = (x, y, c, g) => `<g transform="translate(${x} ${y}) rotate(${g})">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-5.500" rx="3.300" ry="5" transform="rotate(${a})" fill="${c}"/>`).join('')}<circle r="2.200" fill="#FFC629"/><path d="M4 9q6 1 8 7M8 11q5-1 6-4" fill="none" stroke="#1C6B57" stroke-width="1.500"/></g>`; return [64, c => `<rect width="64" height="64" fill="${B}"/>${f(16, 15, c, 0)}${f(47, 43, c, 40)}<circle cx="46" cy="12" r="1.800" fill="${c}"/><circle cx="14" cy="48" r="1.800" fill="${c}"/>`]; },
  escoces: () => [80, c => `<rect width="80" height="80" fill="${c}"/><path d="M20 0v80M0 20h80" stroke="#000" stroke-opacity=".28" stroke-width="24"/><path d="M52 0v80M0 52h80" stroke="${B}" stroke-opacity=".8" stroke-width="2.500"/><path d="M62 0v80M0 62h80" stroke="#FFC629" stroke-opacity=".85" stroke-width="2"/>`],
  mezclilla: () => [6, () => `<rect width="6" height="6" fill="#2F4A73"/><path d="M-1 7L7 -1M-1 1L1 -1M5 7L7 5" stroke="#7F98BD" stroke-width="1"/>`],
  espiga: () => [28, c => `<rect width="28" height="28" fill="${c}"/><path d="${[-14, 0, 14, 28].map(y => `M0 ${y}l14 14l14-14`).join('')}" fill="none" stroke="${B}" stroke-opacity=".85" stroke-width="3"/><path d="M0 0v28M14 0v28" stroke="${c}" stroke-width="2.500"/>`],
};
export const TELAS = Object.keys(D);
export const DEFECTO = { faldaElastico: ['flores', 1], gabacha: ['cuadritos', 2], pantalon: ['mezclilla', 0], vestido: ['lunares', 1], paletones: ['escoces', 2], camisa: ['lisa', 6], camisaVestir: ['rayas', 6], vestidoRecto: ['lisa', 1], faldaPisos: ['flores', 0], vestidoSuelto: ['espiga', 0], playera: ['rayas', 0], polo: ['lisa', 0], circular: ['espiga', 1], faldaRecta: ['lisa', 1], bata: ['lisa', 6], blusa: ['flores', 3], capucha: ['lisa', 3], pantalonVestir: ['lisa', 5], basico: ['lisa', 6], filipina: ['lisa', 0], jumper: ['escoces', 0], licra: ['lisa', 4], chumpa: ['lisa', 2], chaleco: ['lisa', 5] };
export const colorDe = i => i === 6 ? '#F6F4EE' : COLORES[i] || COLORES[0];
// Patrón SVG. `k`: cuántas unidades del dibujo mide un milímetro.
export function patron(id, tela, k = 1) {
  if (tela.foto) return `<pattern id="${id}" width="${200 * k}" height="${200 * k}" patternUnits="userSpaceOnUse"><image href="${tela.foto}" width="${200 * k}" height="${200 * k}" preserveAspectRatio="xMidYMid slice"/></pattern>`;
  const [n, f] = (D[tela.d] || D.lisa)(); return `<pattern id="${id}" width="${n}" height="${n}" patternUnits="userSpaceOnUse" patternTransform="scale(${k})">${f(tela.c === 6 && tela.d !== 'lisa' ? '#9A9484' : colorDe(tela.c))}</pattern>`;
}
// Un retazo suelto como imagen, para vestir el probador 3D. `n`: cuántos milímetros mide de lado.
export function muestraTela(tela) {
  if (tela.foto) return { n: 200, svg: tela.foto };
  const [n, f] = (D[tela.d] || D.lisa)(), px = Math.round(n * Math.max(4, 320 / n));
  return { n, svg: 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 ${n} ${n}">${f(tela.c === 6 && tela.d !== 'lisa' ? '#9A9484' : colorDe(tela.c))}</svg>`) };
}
