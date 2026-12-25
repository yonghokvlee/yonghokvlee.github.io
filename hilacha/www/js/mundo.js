// El viaje de Dedal: diez lugares cosidos en fieltro, del taller al cielo. Todo dibujado aquí.
import { PRENDAS } from './prendas.js';
import { hebra, tono, boton } from './pintura.js';

/*
 * Cada capítulo: n niveles, fondo del mapa, tela de los niveles, dibujos, prendas y ambiente de la música.
 * El último dibujo de la lista es el recuerdo que Dedal se lleva al terminar.
 */
export const CAPS = [
  { id: 'taller', n: 10, mapa: '#E4C79B', tela: { base: [48, 98, 176] }, dib: ['maquina', 'alfiletero', 'tijeras'], mus: {} },
  { id: 'azotea', n: 12, mapa: '#EE9A70', tela: { base: [176, 78, 56], pana: 1 }, dib: ['tendedero', 'tinaco', 'casa', 'maceta'], mus: { tono: 2, vel: 80 } },
  { id: 'mercado', n: 20, mapa: '#F2C14E', tela: { base: [106, 82, 164] }, dib: ['puesto', 'sandia', 'canasta', 'pina'], ropa: ['delantal', 'falda', 'camisa', 'gorra', 'vestido', 'mochila', 'tenis', 'calcetin'], mus: { tono: 5, vel: 90, lleno: 1.2 } },
  { id: 'parque', n: 25, mapa: '#8FC27A', tela: { base: [62, 130, 76] }, dib: ['arbol', 'kiosco', 'banca', 'globo'], ropa: ['tenis', 'camisa', 'pantalon', 'mochila', 'vestido', 'calcetin', 'falda', 'chaqueta'], mus: { tono: -3, vel: 84 } },
  { id: 'lago', n: 30, mapa: '#62B4CC', tela: { base: [28, 120, 154] }, dib: ['volcan', 'lancha', 'tul', 'pez'], ropa: ['camisa', 'falda', 'pantalon', 'gorra', 'vestido', 'mochila', 'chaqueta', 'delantal'], mus: { tono: 3, vel: 66, lleno: 0.85 } },
  { id: 'bosque', n: 35, mapa: '#3E8069', tela: { base: [30, 112, 94], pana: 1 }, dib: ['pino', 'buho', 'nube', 'hongo'], ropa: ['chaqueta', 'mochila', 'pantalon', 'gorra', 'calcetin', 'tenis', 'bufanda', 'camisa'], mus: { tono: -3, vel: 64, menor: 1, lleno: 0.8 } },
  { id: 'montana', n: 40, mapa: '#9FB7DA', tela: { base: [88, 118, 186] }, dib: ['cerro', 'cabana', 'copo', 'oveja'], ropa: ['bufanda', 'miton', 'gorra', 'chaqueta', 'calcetin', 'pantalon', 'mochila'], mus: { tono: 7, vel: 60, lleno: 0.75 } },
  { id: 'playa', n: 40, mapa: '#35A39C', tela: { base: [18, 132, 138] }, dib: ['palmera', 'sombrilla', 'sol', 'concha'], ropa: ['camisa', 'vestido', 'falda', 'tenis', 'mochila', 'delantal'], mus: { tono: 0, vel: 86, lleno: 1.1 } },
  { id: 'feria', n: 40, mapa: '#8456A8', tela: { base: [150, 60, 132], pana: 1 }, dib: ['rueda', 'carpa', 'luces', 'algodon'], ropa: ['vestido', 'tenis', 'chaqueta', 'falda', 'gorra', 'camisa', 'pantalon', 'bufanda'], mus: { tono: 5, vel: 98, lleno: 1.25 } },
  { id: 'cielo', n: 48, mapa: '#25346A', tela: { base: [56, 62, 150] }, dib: ['aerostatico', 'luna', 'nube', 'estrella'], ropa: ['chaqueta', 'bufanda', 'miton', 'gorra', 'pantalon', 'vestido', 'mochila', 'calcetin'], mus: { tono: 2, vel: 62, lleno: 0.8 } },
];
const LARGO = CAPS.reduce((a, c) => a + c.n, 0), VUELTA = 40;

/** Capítulo del nivel i. Después del último, los lugares se repiten con niveles nuevos. */
export function capDe(i) {
  let ini = 0; for (let k = 0; k < CAPS.length; k++) { if (i < ini + CAPS[k].n) return capitulo(k, ini); ini += CAPS[k].n; }
  const k = CAPS.length + Math.floor((i - LARGO) / VUELTA); return capitulo(k, LARGO + (k - CAPS.length) * VUELTA);
}
function capitulo(k, ini) { const c = CAPS[k % CAPS.length]; return { ...c, k, ini, n: k < CAPS.length ? c.n : VUELTA, vuelta: Math.floor(k / CAPS.length) + 1 }; }
export function capNum(k) { let ini = 0; for (let j = 0; j < k; j++) ini += j < CAPS.length ? CAPS[j].n : VUELTA; return capitulo(k, ini); }
export function prendaDe(i) {
  const c = capDe(i); if (!c.ropa) return PRENDAS[(i * 5 + Math.floor(i / 12)) % 12];
  const j = i - c.ini, id = c.ropa[(j + Math.floor(j / c.ropa.length)) % c.ropa.length]; return PRENDAS.find((p) => p.id === id);
}
export const recuerdoDe = (k) => CAPS[k % CAPS.length].dib.at(-1);

/* ---------- Dibujos de fieltro, caja de 100 ---------- */
const o = (x, y, r, s = r) => `M${x - r} ${y}a${r} ${s} 0 1 0 ${2 * r} 0a${r} ${s} 0 1 0 ${-2 * r} 0z`;
const q = (x, y, w, h, r = 0) => (r ? `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${2 * r - w}q${-r} 0 ${-r} ${-r}v${2 * r - h}q0 ${-r} ${r} ${-r}z` : `M${x} ${y}h${w}v${h}h${-w}z`);
const estrella = (x, y, R, r, n = 5) => { let s = ''; for (let i = 0; i < n * 2; i++) { const a = (i * Math.PI) / n - Math.PI / 2, k = i % 2 ? r : R; s += `${i ? 'L' : 'M'}${(x + Math.cos(a) * k).toFixed(1)} ${(y + Math.sin(a) * k).toFixed(1)}`; } return s + 'z'; };
const R = '#D9402F', A = '#F6BE33', C = '#FBF4E4', V = '#3C9A66', VO = '#22664A', Z = '#3E93C4', ZO = '#244C86', N = '#EE8233', P = '#F08DAF', M = '#8A5A34', G = '#5B6476', K = '#2B3042', MO = '#8E62C4';
const DIB = {
  maquina: [['M10 78H92V90H10z', M], ['M18 78V66H70V44H34V52H20V26Q20 18 30 18H78Q88 18 88 30V78z', ZO], [q(24, 52, 7, 14), C], [o(90, 36, 8, 14), A], [q(38, 8, 14, 10, 2), R], [q(44, 28, 30, 6, 3), A]],
  alfiletero: [[o(50, 60, 38, 28), R], ['M50 32Q34 36 30 48Q42 44 50 50Q58 44 70 48Q66 36 50 32z', V], [q(28, 12, 3, 26), C], [o(29, 12, 6), Z], [q(70, 10, 3, 28), C], [o(71, 10, 6), A], [q(50, 4, 3, 28), C], [o(51, 6, 6), P]],
  tijeras: [['M46 56L22 8Q36 12 56 50z', '#C9D1DD'], ['M54 56L78 8Q64 12 44 50z', '#E6EBF2'], ['M30 58a16 17 0 1 0 .1 0zM30 66a8 9 0 1 1 -.1 0z', R], ['M70 58a16 17 0 1 0 .1 0zM70 66a8 9 0 1 1 -.1 0z', R], [o(50, 52, 4), K]],
  tendedero: [[q(6, 14, 5, 78), M], [q(89, 14, 5, 78), M], ['M8 20Q50 34 92 20L92 23Q50 38 8 23z', C], ['M18 26L42 31V38L38 37V62H22V35L16 36z', Z], ['M48 32H64L70 66H44z', A], ['M72 29H84L86 58H79L78 42L76 58H70z', R]],
  tinaco: [[q(20, 74, 60, 8), G], [q(26, 82, 7, 14), G], [q(67, 82, 7, 14), G], ['M24 34Q24 22 50 22Q76 22 76 34V74H24z', K], [q(40, 12, 20, 11, 3), G], [q(24, 46, 52, 5), G]],
  casa: [[q(16, 44, 68, 48), C], ['M8 46L50 16L92 46z', R], [q(42, 62, 18, 30), V], [q(22, 54, 14, 14), Z], [q(66, 54, 14, 14), Z]],
  maceta: [['M28 60H72L66 92H34z', N], [q(24, 54, 52, 9, 2), R], ['M50 54Q46 34 28 28Q30 48 50 54z', V], ['M50 54Q54 34 72 28Q70 48 50 54z', VO], [q(48, 28, 4, 27), VO], [o(50, 12, 8), P], [o(39, 20, 8), P], [o(61, 20, 8), P], [o(43, 32, 8), P], [o(57, 32, 8), P], [o(50, 23, 7), A]],
  puesto: [[q(14, 38, 5, 54), M], [q(81, 38, 5, 54), M], [q(12, 64, 76, 26), N], ['M10 18H90L96 40H4z', C], ['M10 18H26L22 40H4z', R], ['M42 18H58L60 40H40z', R], ['M74 18H90L96 40H78z', R], [o(28, 60, 8), V], [o(44, 59, 8), A], [o(60, 60, 8), R], [o(74, 60, 7), MO]],
  sandia: [['M6 38H94Q90 84 50 86Q10 84 6 38z', VO], ['M14 38H86Q82 76 50 78Q18 76 14 38z', C], ['M19 38H81Q76 71 50 72Q24 71 19 38z', R], [o(36, 48, 2.5, 4), K], [o(50, 56, 2.5, 4), K], [o(64, 48, 2.5, 4), K], [o(42, 62, 2.5, 4), K], [o(59, 63, 2.5, 4), K]],
  canasta: [['M22 44Q24 8 50 8Q76 8 78 44H71Q69 15 50 15Q31 15 29 44z', M], [o(34, 42, 11), R], [o(52, 38, 12), A], [o(68, 43, 10), V], ['M12 44H88L78 88H22z', '#C88A48'], [q(12, 42, 76, 8, 2), M], [q(20, 62, 60, 5), M]],
  pina: [['M50 32Q26 26 28 4Q42 8 50 26Q58 8 72 4Q74 26 50 32z', V], ['M50 34Q44 14 50 2Q56 14 50 34z', VO], [o(50, 62, 25, 32), A], ['M30 44L68 86L71 82L34 40zM26 60L58 93L63 91L27 54zM70 44L32 86L29 82L66 40zM74 60L42 93L37 91L73 54z', N]],
  arbol: [['M44 58H56L60 94H40z', M], [o(50, 26, 24), V], [o(28, 44, 20), VO], [o(72, 44, 20), V], [o(50, 50, 20), VO], [o(38, 30, 4), R], [o(62, 26, 4), R], [o(70, 46, 4), R], [o(34, 50, 4), R]],
  kiosco: [['M50 8L90 38H10z', R], [q(47, 2, 6, 9), A], [q(14, 38, 72, 6), C], [q(18, 44, 6, 34), C], [q(47, 44, 6, 34), C], [q(76, 44, 6, 34), C], [q(12, 62, 76, 5), Z], [q(10, 78, 80, 7), G], [q(4, 85, 92, 8), K]],
  banca: [[q(12, 34, 76, 8, 3), M], [q(12, 46, 76, 8, 3), M], [q(8, 60, 84, 8, 3), '#B07A48'], [q(16, 34, 6, 54), K], [q(78, 34, 6, 54), K]],
  globo: [['M49 66Q42 80 52 98L55 97Q47 80 53 66z', C], ['M50 4Q80 4 80 34Q78 58 54 65L58 71H42L46 65Q22 58 20 34Q20 4 50 4z', R], ['M34 18Q40 11 46 12Q38 18 36 28Q32 24 34 18z', '#FF9A8A']],
  volcan: [['M4 90L38 26Q50 20 62 26L96 90z', ZO], ['M38 26Q50 20 62 26L70 42L60 38L54 48L46 38L36 46L31 40z', C], [o(56, 12, 9), C], [o(68, 8, 7), C]],
  lancha: [['M48 10H53V62H48z', M], ['M55 12L84 54H55z', C], ['M46 20L22 54H46z', A], ['M8 62H92L78 82H22z', R], [q(6, 84, 88, 5, 2), C]],
  tul: [['M28 94Q32 50 26 14L31 13Q38 50 34 94z', VO], ['M48 94Q52 44 50 10H55Q58 50 54 94z', V], ['M68 94Q68 50 76 20L81 21Q74 54 74 94z', VO], [q(23, 6, 9, 24, 4), M], [q(48, 2, 9, 26, 4), M], [q(75, 12, 9, 24, 4), M]],
  pez: [['M66 50L94 26V74z', N], [o(42, 50, 36, 24), A], ['M42 26Q54 10 66 14Q62 26 58 30z', N], ['M54 28Q66 50 54 72Q48 50 54 28z', N], [o(22, 44, 5), K], [o(21, 43, 1.6), C]],
  pino: [[q(45, 78, 10, 18), M], ['M50 4L70 32H30z', V], ['M50 20L78 56H22z', VO], ['M50 40L86 82H14z', V]],
  buho: [['M50 14Q78 12 80 48Q82 90 50 92Q18 90 20 48Q22 12 50 14z', M], ['M22 30L20 6L42 18zM78 30L80 6L58 18z', M], [o(50, 66, 20, 22), '#D9B07C'], [o(37, 38, 14), C], [o(63, 38, 14), C], [o(38, 39, 7), K], [o(62, 39, 7), K], ['M45 48H55L50 58z', N]],
  nube: [['M18 72Q2 70 6 54Q10 42 24 44Q26 22 48 24Q64 24 68 40Q92 36 94 56Q94 72 78 72z', C]],
  hongo: [['M38 50H62Q58 74 66 92H34Q42 74 38 50z', C], ['M8 54Q10 12 50 12Q90 12 92 54Q50 64 8 54z', R], [o(32, 34, 8), C], [o(58, 26, 7), C], [o(74, 44, 6), C], [o(50, 46, 5), C]],
  cerro: [['M26 92L64 14L98 92z', G], ['M2 92L34 36L66 92z', '#7F8CA6'], ['M64 14L78 46L69 42L63 52L56 42L49 45z', C], ['M34 36L46 57L38 54L33 62L28 55L22 57z', C]],
  cabana: [[q(18, 48, 64, 42), M], ['M6 52L50 16L94 52z', C], ['M12 54L50 24L88 54z', R], [q(42, 60, 17, 30), K], [q(24, 58, 12, 12), A], [q(65, 58, 12, 12), A], [q(68, 14, 9, 20), G]],
  copo: [['M47 6H53V94H47z', C], ['M10.300 30.500L13.300 25.300L89.500 69.500L86.500 74.700z', C], ['M86.500 25.300L89.500 30.500L13.300 74.700L10.300 69.500z', C], [estrella(50, 50, 20, 10, 6), C]],
  oveja: [[q(30, 70, 7, 22, 2), K], [q(60, 70, 7, 22, 2), K], [o(32, 48, 17), C], [o(52, 40, 18), C], [o(68, 50, 16), C], [o(50, 60, 20, 16), C], [o(22, 42, 13, 15), K], [o(18, 39, 2.4), C], ['M30 32L42 26L36 38z', K]],
  palmera: [['M46 94Q44 60 54 32L61 34Q54 62 58 94z', M], ['M56 34Q30 12 6 34Q32 28 56 34z', V], ['M56 34Q40 4 20 6Q44 16 56 34z', VO], ['M56 34Q72 4 92 12Q70 18 56 34z', V], ['M56 34Q86 22 96 48Q78 32 56 34z', VO], ['M56 34Q34 36 26 60Q42 42 56 34z', VO], [o(52, 38, 5), N], [o(62, 40, 5), N]],
  sombrilla: [['M48 40H53V94H48z', C], ['M50 10Q90 12 96 52Q84 42 74 52Q62 42 50 52Q38 42 26 52Q16 42 4 52Q10 12 50 10z', R], ['M50 10Q66 24 74 52Q62 42 50 52Q38 42 26 52Q34 24 50 10z', C], ['M50 10Q56 28 57 47Q50 44 43 47Q44 28 50 10z', R], ['M18 90Q50 78 84 90V96H18z', '#EBCB8B']],
  sol: [[estrella(50, 50, 48, 32, 12), N], [o(50, 50, 27), A]],
  concha: [['M50 88L10 48Q8 16 50 12Q92 16 90 48z', P], ['M50 84L28 20L34 17zM50 84L47 13H53zM50 84L66 17L72 20zM50 84L12 40L15 34zM50 84L85 34L88 40z', C], [q(38, 82, 24, 9, 3), N]],
  rueda: [['M48 50L26 96H34L50 60L66 96H74L52 50z', G], ['M50 8a42 42 0 1 0 .1 0zM50 14a36 36 0 1 1 -.1 0z', A], ['M48.500 12H51.500V88H48.500zM12 48.500H88V51.500H12zM22 24L24 22L78 76L76 78zM76 22L78 24L24 78L22 76z', C], [o(50, 10, 7), R], [o(50, 90, 7), R], [o(10, 50, 7), Z], [o(90, 50, 7), Z], [o(22, 22, 7), P], [o(78, 78, 7), P], [o(78, 22, 7), V], [o(22, 78, 7), V], [o(50, 50, 7), R]],
  carpa: [['M12 48L20 92H80L88 48z', C], ['M12 48L20 92H34L32 48zM68 48L66 92H80L88 48z', R], ['M50 14L94 46Q86 58 78 47Q70 58 61 47Q50 58 39 47Q30 58 22 47Q14 58 6 46z', A], ['M44 62H56L60 92H40z', K], [q(48.500, 2, 3, 14), M], ['M52 2L66 7L52 12z', R]],
  luces: [['M4 24Q50 66 96 24L97 27Q50 70 3 27z', C], [o(14, 40, 8, 10), R], [o(32, 54, 8, 10), A], [o(50, 60, 8, 10), Z], [o(68, 54, 8, 10), P], [o(86, 40, 8, 10), V]],
  algodon: [['M44 54H56L52 97H48z', C], [o(34, 40, 18), P], [o(66, 40, 18), P], [o(50, 22, 19), P], [o(50, 46, 19), '#F8B3CB']],
  aerostatico: [['M50 4Q86 6 84 40Q80 62 60 72H40Q20 62 16 40Q14 6 50 4z', R], ['M50 4Q66 22 62 50Q58 66 56 72H44Q42 66 38 50Q34 22 50 4z', A], ['M42 72L44 84H46L44.500 72zM58 72L56 84H54L55.500 72z', C], [q(40, 83, 20, 14, 3), M]],
  luna: [['M62 6Q22 10 20 50Q22 90 62 94Q88 92 94 74Q50 78 48 44Q48 20 62 6z', A], [estrella(78, 34, 13, 6), C]],
  estrella: [[estrella(50, 52, 46, 22), A]],
};
const cache = new Map(), via = (d) => { if (!cache.has(d)) cache.set(d, new Path2D(d)); return cache.get(d); };
/** Un dibujo de fieltro centrado en x,y, de lado t: sombra corta, piezas y puntadas en la orilla. */
export function fieltro(g, id, x, y, t, { alfa = 1 } = {}) {
  g.save(); g.translate(x - t / 2, y - t / 2); g.scale(t / 100, t / 100); g.globalAlpha *= alfa; g.lineJoin = 'round'; g.lineCap = 'round';
  g.save(); g.translate(1.6, 3.2); g.fillStyle = 'rgba(12,16,34,.30)'; for (const [d] of DIB[id]) g.fill(via(d)); g.restore();
  for (const [d, c] of DIB[id]) {
    const f = via(d); g.fillStyle = c; g.fill(f); g.save(); g.clip(f);
    g.strokeStyle = c === K || c === G ? 'rgba(255,255,255,.35)' : 'rgba(20,16,30,.30)'; g.lineWidth = 6.6; g.setLineDash([3.4, 3]); g.lineCap = 'butt'; g.stroke(f); g.setLineDash([]); g.strokeStyle = c; g.lineWidth = 4.2; g.stroke(f); g.restore();
  }
  g.restore();
}

/* ---------- Mapa ---------- */
const PASO = 42, PIE = 158, CIMA = 24;
export const altoCap = (c) => c.n * PASO - PASO + PIE + CIMA;
/** Lugar del nivel i dentro del dibujo de su capítulo c (sirve también para los vecinos). */
export function sitio(c, i, W) { const A = Math.min(W * 0.31, 150); return [W / 2 + A * Math.sin(i * 0.62 + 0.4), altoCap(c) - PIE - (i - c.ini) * PASO + (i < c.ini ? CIMA + PIE - PASO : 0) - (i >= c.ini + c.n ? CIMA + PIE - PASO : 0)]; }
const radio = (c, i) => (i === c.ini + c.n - 1 ? 24 : 17);

export function pintarCap(g, c, W, niv, { nombre, num }) {
  const H = altoCap(c), sig = capNum(c.k + 1), claro = !['bosque', 'feria', 'cielo'].includes(c.id);
  g.fillStyle = c.mapa; g.fillRect(0, 0, W, H);
  // Trama suave del fieltro.
  g.strokeStyle = claro ? 'rgba(70,40,10,.07)' : 'rgba(255,255,255,.06)'; g.lineWidth = 1; g.beginPath(); for (let k = 0; k < (W * H) / 260; k++) { const a = (k * 97.3) % W, b = (k * 61.7) % H, r = k * 2.4; g.moveTo(a, b); g.lineTo(a + Math.cos(r) * 7, b + Math.sin(r) * 7); } g.stroke();
  // Dibujos en el lado libre de cada curva.
  let v = 0; for (let i = c.ini; i < c.ini + c.n; i++) { const s = (j) => Math.sin(j * 0.62 + 0.4); if (Math.abs(s(i)) < Math.abs(s(i - 1)) || Math.abs(s(i)) < Math.abs(s(i + 1))) continue; const [x, y] = sitio(c, i, W), t = Math.min(132, W * 0.33); fieltro(g, c.dib[v++ % c.dib.length], x > W / 2 ? W * 0.21 : W * 0.79, y + 4, t); }
  // Orilla cortada en zigzag del lugar que sigue.
  g.fillStyle = 'rgba(12,16,34,.22)'; const zig = (dy) => { g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= W + 12; x += 12) { g.lineTo(x, 5 + dy); g.lineTo(x + 6, 12 + dy); } g.lineTo(W, 0); g.fill(); }; zig(3); g.fillStyle = sig.mapa; zig(-2);
  // El camino es un hilo: cosido hasta donde se llegó, tiza de ahí en adelante.
  const pts = []; for (let i = c.ini - 1; i < c.ini + c.n; i++) { if (i < 0) continue; const a = sitio(c, i, W), b = sitio(c, i + 1, W); for (let u = 0; u < 12; u++) { const e = u / 12; const s = Math.min(W * 0.31, 150) * Math.sin((i + e) * 0.62 + 0.4); pts.push([W / 2 + s, a[1] + (b[1] - a[1]) * e, i + e]); } }
  const corte = pts.findIndex((p) => p[2] >= niv), fin = corte < 0 ? pts.length - 1 : corte;
  g.setLineDash([9, 9]); g.lineCap = 'round'; g.lineWidth = 4; g.strokeStyle = claro ? 'rgba(255,255,255,.85)' : 'rgba(255,255,255,.55)'; g.beginPath(); for (let k = fin; k < pts.length; k++) g[k === fin ? 'moveTo' : 'lineTo'](pts[k][0], pts[k][1]); g.stroke(); g.setLineDash([]);
  if (fin > 0) hebra(g, pts, 0, fin, tono(c.id === 'mercado' || c.id === 'taller' ? 0 : 1), 12);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = c.ini; i < c.ini + c.n; i++) {
    const [x, y] = sitio(c, i, W), r = radio(c, i), hecho = i < niv, aqui = i === niv;
    g.fillStyle = 'rgba(12,16,34,.32)'; g.beginPath(); g.arc(x + 1, y + 3, r, 0, 7); g.fill();
    g.fillStyle = aqui ? '#E8933A' : hecho ? '#F7F1E4' : claro ? '#FFFFFF' : '#C9CFE2'; g.globalAlpha = hecho || aqui ? 1 : 0.62; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = 1;
    g.strokeStyle = hecho || aqui ? '#13213b' : 'rgba(19,33,59,.45)'; g.lineWidth = 1.4; g.setLineDash([3, 2.6]); g.beginPath(); g.arc(x, y, r - 3, 0, 7); g.stroke(); g.setLineDash([]);
    g.fillStyle = hecho || aqui ? '#13213b' : 'rgba(19,33,59,.8)'; g.font = `700 ${i > 98 ? 12.5 : 15}px Zilla`; g.fillText(i + 1, x, y + 1);
    if (r > 20 && !hecho) fieltro(g, c.dib.at(-1), x + (x > W / 2 ? -48 : 48), y - 4, 44, { alfa: aqui ? 1 : 0.8 });
  }
  // Etiqueta del lugar.
  g.font = '700 24px Zilla, Hahm, serif'; const w = Math.min(W - 24, Math.max(150, g.measureText(nombre).width + 44)), y = H - 148;
  const [xx] = sitio(c, c.ini, W), ex = Math.max(12, Math.min(W - 12 - w, xx > W / 2 ? 12 : W - 12 - w));
  g.fillStyle = 'rgba(12,16,34,.3)'; g.fillRect(ex + 1, y - 1, w, 54); g.fillStyle = '#F7F1E4'; g.fillRect(ex, y - 4, w, 54); g.strokeStyle = '#E8933A'; g.lineWidth = 2; g.setLineDash([6, 5]); g.strokeRect(ex + 5, y + 1, w - 10, 44); g.setLineDash([]);
  g.fillStyle = '#7A5A35'; g.font = '700 13px Zilla, Hahm, serif'; g.fillText(num, ex + w / 2, y + 12); g.fillStyle = '#13213b'; g.font = '700 22px Zilla, Hahm, serif'; g.fillText(nombre, ex + w / 2, y + 31);
  g.textBaseline = 'alphabetic'; void boton;
}
/** ¿Qué nivel hay en ese punto del capítulo? */
export function nivelEn(c, W, x, y) { for (let i = c.ini; i < c.ini + c.n; i++) { const p = sitio(c, i, W); if ((p[0] - x) ** 2 + (p[1] - y) ** 2 < 24 ** 2) return i; } return null; }
export { DIB };
