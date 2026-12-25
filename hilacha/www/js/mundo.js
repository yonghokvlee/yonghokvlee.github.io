// El viaje de Dedal: diez lugares tejidos, del taller al cielo.
import { PRENDAS } from './prendas.js';
import { dibujo } from './lana.js';
import { hebra, tono } from './pintura.js';

/*
 * Cada capítulo: n niveles, fondo del mapa, tela de los niveles, dibujos, prendas y ambiente de la música.
 * El último dibujo de la lista es el recuerdo que Dedal se lleva al terminar.
 */
export const CAPS = [
  { id: 'taller', n: 6, mapa: '#E4C79B', tela: { base: [48, 98, 176] }, dib: ['maquina', 'alfiletero', 'tijeras'], mus: {} },
  { id: 'azotea', n: 10, mapa: '#EE9A70', tela: { base: [176, 78, 56], pana: 1 }, dib: ['tendedero', 'tinaco', 'casa', 'maceta'], mus: { tono: 2, vel: 80 } },
  { id: 'mercado', n: 14, mapa: '#F2C14E', tela: { base: [106, 82, 164] }, dib: ['puesto', 'sandia', 'canasta', 'pina'], ropa: ['delantal', 'falda', 'camisa', 'gorra', 'vestido', 'mochila', 'tenis', 'calcetin'], mus: { tono: 5, vel: 90, lleno: 1.2 } },
  { id: 'parque', n: 20, mapa: '#8FC27A', tela: { base: [62, 130, 76] }, dib: ['arbol', 'kiosco', 'banca', 'globo'], ropa: ['tenis', 'camisa', 'pantalon', 'mochila', 'vestido', 'calcetin', 'falda', 'chaqueta'], mus: { tono: -3, vel: 84 } },
  { id: 'lago', n: 25, mapa: '#62B4CC', tela: { base: [28, 120, 154] }, dib: ['volcan', 'lancha', 'tul', 'pez'], ropa: ['camisa', 'falda', 'pantalon', 'gorra', 'vestido', 'mochila', 'chaqueta', 'delantal'], mus: { tono: 3, vel: 66, lleno: 0.85 } },
  { id: 'bosque', n: 30, mapa: '#3E8069', tela: { base: [30, 112, 94], pana: 1 }, dib: ['pino', 'buho', 'nube', 'hongo'], ropa: ['chaqueta', 'mochila', 'pantalon', 'gorra', 'calcetin', 'tenis', 'bufanda', 'camisa'], mus: { tono: -3, vel: 64, menor: 1, lleno: 0.8 } },
  { id: 'montana', n: 40, mapa: '#9FB7DA', tela: { base: [88, 118, 186] }, dib: ['cerro', 'cabana', 'copo', 'oveja'], ropa: ['bufanda', 'miton', 'gorra', 'chaqueta', 'calcetin', 'pantalon', 'mochila'], mus: { tono: 7, vel: 60, lleno: 0.75 } },
  { id: 'playa', n: 45, mapa: '#35A39C', tela: { base: [18, 132, 138] }, dib: ['palmera', 'sombrilla', 'sol', 'concha'], ropa: ['camisa', 'vestido', 'falda', 'tenis', 'mochila', 'delantal'], mus: { tono: 0, vel: 86, lleno: 1.1 } },
  { id: 'feria', n: 50, mapa: '#8456A8', tela: { base: [150, 60, 132], pana: 1 }, dib: ['rueda', 'carpa', 'luces', 'algodon'], ropa: ['vestido', 'tenis', 'chaqueta', 'falda', 'gorra', 'camisa', 'pantalon', 'bufanda'], mus: { tono: 5, vel: 98, lleno: 1.25 } },
  { id: 'cielo', n: 60, mapa: '#25346A', tela: { base: [56, 62, 150] }, dib: ['aerostatico', 'luna', 'nube', 'estrella'], ropa: ['chaqueta', 'bufanda', 'miton', 'gorra', 'pantalon', 'vestido', 'mochila', 'calcetin'], mus: { tono: 2, vel: 62, lleno: 0.8 } },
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

/** Un dibujo tejido, centrado en x,y, de lado t. */
export function fieltro(g, id, x, y, t, { alfa = 1 } = {}) {
  const i = dibujo('d-' + id); if (!i?.naturalWidth) return; const m = g.getTransform().a;
  g.save(); g.globalAlpha *= alfa; g.imageSmoothingQuality = 'high'; g.shadowColor = 'rgba(12,16,34,.38)'; g.shadowBlur = t * 0.035 * m; g.shadowOffsetY = t * 0.03 * m; g.drawImage(i, x - t * 0.53, y - t * 0.53, t * 1.06, t * 1.06); g.restore();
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
  g.textBaseline = 'alphabetic';
}
/** ¿Qué nivel hay en ese punto del capítulo? */
export function nivelEn(c, W, x, y) { for (let i = c.ini; i < c.ini + c.n; i++) { const p = sitio(c, i, W); if ((p[0] - x) ** 2 + (p[1] - y) ** 2 < 24 ** 2) return i; } return null; }
