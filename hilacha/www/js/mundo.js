// El viaje de Dedal: diez lugares tejidos, del taller al cielo.
import { PRENDAS } from './prendas.js';
import { dibujo } from './lana.js';
import { hebra, tono } from './pintura.js';

/*
 * Cada capítulo: n niveles, fondo del mapa, tela de los niveles, dibujos, prendas y ambiente de la música.
 * El último dibujo de la lista es el recuerdo que Dedal se lleva al terminar.
 */
export const CAPS = [
  { id: 'taller', n: 6, mapa: '#E4C79B', tela: { base: [153, 207, 248] }, dib: ['maquina', 'alfiletero', 'tijeras'], mus: {} },
  { id: 'azotea', n: 10, mapa: '#EE9A70', tela: { base: [255, 195, 164], pana: 1 }, dib: ['tendedero', 'tinaco', 'casa', 'maceta'], mus: { tono: 2, vel: 80 } },
  { id: 'mercado', n: 14, mapa: '#F2C14E', tela: { base: [204, 186, 251] }, dib: ['puesto', 'sandia', 'canasta', 'pina'], ropa: ['delantal', 'falda', 'camisa', 'gorra', 'vestido', 'mochila', 'tenis', 'calcetin'], mus: { tono: 5, vel: 90, lleno: 1.2 } },
  { id: 'parque', n: 20, mapa: '#8FC27A', tela: { base: [183, 230, 172] }, dib: ['arbol', 'kiosco', 'banca', 'globo'], ropa: ['tenis', 'camisa', 'pantalon', 'mochila', 'vestido', 'calcetin', 'falda', 'chaqueta'], mus: { tono: -3, vel: 84 } },
  { id: 'lago', n: 20, mapa: '#62B4CC', tela: { base: [145, 221, 237] }, dib: ['volcan', 'lancha', 'tul', 'pez'], ropa: ['camisa', 'falda', 'pantalon', 'gorra', 'vestido', 'mochila', 'chaqueta', 'delantal'], mus: { tono: 3, vel: 66, lleno: 0.85 } },
  { id: 'bosque', n: 25, mapa: '#3E8069', tela: { base: [157, 222, 195], pana: 1 }, dib: ['pino', 'buho', 'nube', 'hongo'], ropa: ['chaqueta', 'mochila', 'pantalon', 'gorra', 'calcetin', 'tenis', 'bufanda', 'camisa'], mus: { tono: -3, vel: 64, menor: 1, lleno: 0.8 } },
  { id: 'montana', n: 25, mapa: '#9FB7DA', tela: { base: [183, 201, 251] }, dib: ['cerro', 'cabana', 'copo', 'oveja'], ropa: ['bufanda', 'miton', 'gorra', 'chaqueta', 'calcetin', 'pantalon', 'mochila'], mus: { tono: 7, vel: 60, lleno: 0.75 } },
  { id: 'playa', n: 25, mapa: '#35A39C', tela: { base: [255, 223, 154] }, dib: ['palmera', 'sombrilla', 'sol', 'concha'], ropa: ['camisa', 'vestido', 'falda', 'tenis', 'mochila', 'delantal'], mus: { tono: 0, vel: 86, lleno: 1.1 } },
  { id: 'feria', n: 25, mapa: '#8456A8', tela: { base: [255, 190, 218], pana: 1 }, dib: ['rueda', 'carpa', 'luces', 'algodon'], ropa: ['vestido', 'tenis', 'chaqueta', 'falda', 'gorra', 'camisa', 'pantalon', 'bufanda'], mus: { tono: 5, vel: 98, lleno: 1.25 } },
  { id: 'cielo', n: 30, mapa: '#25346A', tela: { base: [182, 175, 249] }, dib: ['aerostatico', 'luna', 'nube', 'estrella'], ropa: ['chaqueta', 'bufanda', 'miton', 'gorra', 'pantalon', 'vestido', 'mochila', 'calcetin'], mus: { tono: 2, vel: 62, lleno: 0.8 } },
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
  g.save(); g.globalAlpha *= alfa; g.imageSmoothingQuality = 'high'; g.shadowColor = 'rgba(75,40,95,.38)'; g.shadowBlur = t * 0.035 * m; g.shadowOffsetY = t * 0.03 * m; g.drawImage(i, x - t * 0.53, y - t * 0.53, t * 1.06, t * 1.06); g.restore();
}

/* ---------- Mapa: un pueblo de lana cruda que recupera su color ---------- */
/*
 * Cada lugar cabe en una pantalla de 100 x 140. cosas: [dibujo, x, y de la base, tamaño], en el orden en que
 * el jugador las tiñe, de abajo hacia arriba. alto: hasta dónde llega el cielo.
 */
const ESCENA = {
  taller: { alto: 62, cielo: '#AAD8F8', lejos: '#F9C286', cerca: '#FFDAAC', cosas: [['maquina', 31, 121, 46], ['alfiletero', 73, 94, 36], ['tijeras', 30, 72, 32]] },
  azotea: { alto: 60, cielo: '#FFD3A4', lejos: '#F4845B', cerca: '#FFAE88', cosas: [['maceta', 22, 125, 30], ['tendedero', 68, 119, 48], ['tinaco', 22, 90, 34], ['casa', 71, 80, 38], ['barrilete', 30, 48, 32]] },
  mercado: { alto: 56, cielo: '#B1E4FB', lejos: '#FEC44E', cerca: '#FFDB85', cosas: [['canasta', 21, 125, 29], ['puesto', 68, 122, 46], ['sandia', 21, 98, 27], ['pina', 50, 82, 25], ['elote', 82, 80, 26], ['banderines', 34, 52, 46]] },
  parque: { alto: 50, cielo: '#B6E6FB', lejos: '#7BCE73', cerca: '#A8E58C', cosas: [['banca', 23, 125, 32], ['carrito', 73, 122, 36], ['arbol', 19, 95, 36], ['fuente', 54, 96, 34], ['kiosco', 84, 82, 32], ['arbol', 40, 63, 28], ['globo', 72, 42, 21]] },
  lago: { alto: 60, cielo: '#FFD6B7', lejos: '#52BFDF', cerca: '#88DAED', cosas: [['muelle', 23, 125, 36], ['pato', 62, 122, 25], ['tul', 88, 108, 30], ['pez', 30, 95, 23], ['lancha', 63, 90, 32], ['volcan', 24, 63, 44], ['volcan', 72, 61, 36], ['nube', 46, 28, 28]] },
  bosque: { alto: 44, cielo: '#BDEBDA', lejos: '#54B78B', cerca: '#85D4A3', cosas: [['hongo', 16, 125, 21], ['fogata', 47, 124, 24], ['tienda', 81, 120, 36], ['pino', 17, 99, 36], ['buho', 49, 95, 23], ['pino', 80, 85, 34], ['pino', 28, 67, 30], ['hongo', 56, 67, 17], ['nube', 72, 36, 28]] },
  montana: { alto: 60, cielo: '#A7D2FA', lejos: '#C0D2F5', cerca: '#EDF3FF', cosas: [['trineo', 20, 125, 28], ['muneco', 52, 124, 30], ['oveja', 84, 119, 25], ['cabana', 21, 97, 35], ['oveja', 55, 92, 21], ['pino', 85, 90, 30], ['cerro', 28, 66, 42], ['pino', 56, 70, 23], ['cerro', 82, 62, 32], ['copo', 50, 34, 19]] },
  playa: { alto: 48, cielo: '#A8EDF4', lejos: '#56CFDA', cerca: '#FFDE9A', cosas: [['cubeta', 16, 125, 21], ['castillo', 48, 124, 33], ['cangrejo', 84, 120, 25], ['palmera', 16, 98, 40], ['sombrilla', 51, 95, 29], ['pelota', 81, 94, 18], ['concha', 34, 78, 15], ['palmera', 86, 72, 32], ['lancha', 50, 56, 24], ['sol', 30, 40, 27]] },
  feria: { alto: 58, cielo: '#BE9EF1', lejos: '#F38CCE', cerca: '#FFB9DF', cosas: [['helado', 14, 125, 25], ['manzana', 39, 124, 23], ['tiro', 64, 123, 26], ['algodon', 89, 120, 25], ['carrusel', 24, 95, 36], ['carpa', 67, 94, 38], ['globo', 92, 78, 17], ['rueda', 32, 63, 44], ['banderines', 74, 62, 32], ['luces', 72, 38, 30], ['estrella', 50, 26, 13]] },
  cielo: { alto: 140, cielo: '#677CDC', lejos: '#677CDC', cerca: '#8D9CEF', cosas: [['cohete', 19, 125, 31], ['nube', 52, 123, 27], ['aerostatico', 83, 119, 33], ['estrella', 43, 102, 15], ['planeta', 18, 90, 26], ['nube', 59, 86, 24], ['estrella', 87, 78, 15], ['aerostatico', 45, 72, 26], ['cometa', 76, 60, 25], ['estrella', 18, 58, 15], ['nube', 54, 42, 24], ['luna', 26, 40, 30]] },
};
/** Florecitas y matas del piso: [dibujo, x, y, tamaño] en partes de la franja de adelante. Solo donde crecen. */
const CRECE = { azotea: ['mata', 'florecita'], mercado: ['margarita', 'mata'], parque: ['margarita', 'mata', 'florecita', 'trebol'], bosque: ['trebol', 'mata', 'margarita'], feria: ['margarita', 'florecita'], aldea: ['margarita', 'mata', 'florecita', 'trebol'] };
const BROTES = [[0.03, 0.2, 1], [0.3, 0.12, 0.8], [0.36, 0.62, 0.9], [0.62, 0.3, 0.75], [0.69, 0.72, 1], [0.97, 0.1, 0.9], [0.5, 0.05, 0.7], [0.03, 0.86, 0.8], [0.97, 0.8, 0.75]];
function florecer(g, lugar, x0, y0, w, h, t, av) { const q = CRECE[lugar]; if (q) BROTES.forEach(([x, y, k], i) => tejido(g, q[i % q.length], x0 + x * w, y0 + y * h, t * k, av)); }
export const DIBUJOS = [...new Set([...CAPS.flatMap((c) => c.dib), ...Object.values(ESCENA).flatMap((e) => e.cosas.map((q) => q[0]))])];
/** Las cosas de un lugar con sus niveles: [ini, fin). */
export function cosasDe(c) { const l = ESCENA[c.id].cosas, K = l.length; return l.map(([id, x, y, t], k) => ({ id, x, y, t, k, ini: c.ini + Math.ceil((k * c.n) / K), fin: c.ini + Math.ceil(((k + 1) * c.n) / K) })); }
export const cosaDe = (i) => cosasDe(capDe(i)).find((q) => i < q.fin);
/** Cuánto color tiene una cosa cuando ya se hicieron `niv` niveles. */
/** Cuánto color tiene una cosa. A medias se queda corto a propósito: con 2 de 3 no debe parecer terminada. */
export const color = (q, niv) => { const v = Math.max(0, Math.min(1, (niv - q.ini) / (q.fin - q.ini))); return v < 1 ? v * 0.7 : 1; };
/** Orilla dentada del tejido a la altura `av` (0 abajo, 1 arriba), en partes de 1. */
export function orilla(av) { const y = 1.04 - av * 1.1, p = [[0, 1.1]]; for (let i = 0; i <= 24; i++) p.push([i / 24, y + (i % 2 ? 0.022 : -0.022)]); p.push([1, 1.1]); return p; }
export const recorte = (av) => `polygon(${orilla(av).map(([x, y]) => `${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%`).join(',')})`;
/** Lo que falta destapar de un lugar nuevo: la misma orilla, subiendo. */
export const recorteCrudo = (w) => { const p = ['0% -5%']; for (let i = 0; i <= 24; i++) p.push(`${((i / 24) * 100).toFixed(1)}% ${((1.03 - w * 1.08) * 100 + (i % 2 ? 1.2 : -1.2)).toFixed(1)}%`); p.push('100% -5%'); return `polygon(${p.join(',')})`; };
/** Una cosa a medio teñir: lana cruda arriba, color hasta donde va. */
export function tejido(g, id, x, y, t, av) {
  const a = dibujo('c-' + id), b = dibujo('d-' + id); if (!b?.naturalWidth) return; const m = t * 1.06; g.save(); g.translate(x - m / 2, y - m / 2); g.imageSmoothingQuality = 'high';
  if (av < 1 && a?.naturalWidth) g.drawImage(a, 0, 0, m, m);
  if (av > 0) { if (av < 1) { g.beginPath(); orilla(av).forEach(([u, v], i) => g[i ? 'lineTo' : 'moveTo'](u * m, v * m)); g.clip(); } g.drawImage(b, 0, 0, m, m); } g.restore();
}
const CRUDO = { cielo: '#FBF4E6', lejos: '#EADFC9', cerca: '#F4EAD6' };
/** Una capa de tejido de punto liso con su sombra. */
function lamina(g, W, H, col, traza) {
  const t = dibujo('suelo'); g.save(); g.beginPath(); traza(); g.closePath(); g.shadowColor = 'rgba(75,40,95,.28)'; g.shadowBlur = 12; g.shadowOffsetY = -2; g.fillStyle = col; g.fill(); g.shadowColor = 'transparent'; g.clip(); if (t?.naturalWidth) { const q = g.createPattern(t, 'repeat'); q.setTransform(new DOMMatrix().scale(0.5)); g.globalAlpha = 0.62; g.fillStyle = q; g.fillRect(0, 0, W, H); } g.restore();
}
/** El fondo tejido de un lugar, su camino de hilo y la sombra de cada cosa. */
export function pintarLugar(g, c, W, H, niv, crudo = niv < c.ini) {
  const e = ESCENA[c.id], p = crudo ? CRUDO : e, u = W / 100, v = H / 140, L = cosasDe(c), m = Math.min(u, v);
  const capa = (col, traza) => lamina(g, W, H, col, traza);
  capa(p.cielo, () => g.rect(0, 0, W, H));
  if (e.alto < 140) {
    capa(p.lejos, () => { g.moveTo(0, e.alto * v); g.bezierCurveTo(W * 0.25, (e.alto - 9) * v, W * 0.4, (e.alto + 5) * v, W * 0.62, (e.alto - 1) * v); g.bezierCurveTo(W * 0.8, (e.alto - 7) * v, W * 0.9, (e.alto - 2) * v, W, (e.alto + 1) * v); g.lineTo(W, H); g.lineTo(0, H); });
    capa(p.cerca, () => { const y = e.alto + 26; g.moveTo(0, (y + 3) * v); g.bezierCurveTo(W * 0.3, (y + 9) * v, W * 0.55, (y - 9) * v, W, (y + 2) * v); g.lineTo(W, H); g.lineTo(0, H); });
  }
  florecer(g, c.id, 0, (e.alto + 34) * v, W, H - (e.alto + 34) * v, 9 * m, crudo ? 0 : 1);
  // El camino: hilo hasta donde se llegó, puntadas de ahí en adelante.
  const pts = senda(c).map(([x, y, i]) => [x * u, y * v, i]), corte = pts.findIndex((q) => q[2] > niv), fin = corte < 0 ? pts.length - 1 : Math.max(0, corte - 1);
  g.lineCap = 'round'; g.setLineDash([7, 10]); for (const [w, s] of [[4.5, 'rgba(30,24,40,.16)'], [3, crudo ? '#C6B590' : 'rgba(255,252,240,.62)']]) { g.lineWidth = w; g.strokeStyle = s; g.beginPath(); for (let k = fin; k < pts.length; k++) g[k === fin ? 'moveTo' : 'lineTo'](pts[k][0], pts[k][1]); g.stroke(); } g.setLineDash([]);
  if (fin > 0 && !crudo) hebra(g, pts, 0, fin, tono(1), 11);
  for (const q of L) if (q.y > e.alto) { g.fillStyle = 'rgba(75,40,95,.22)'; g.beginPath(); g.ellipse(q.x * u, q.y * v - 1, q.t * m * 0.42, q.t * m * 0.07, 0, 0, 7); g.fill(); }
}
/** Puntos del camino con el nivel al que corresponde cada uno. */
function senda(c) {
  const L = cosasDe(c), P = [[50, 142, c.ini - 1], ...L.map((q) => [...nudoDe(q), q.ini]), [50, -4, c.ini + c.n]], s = [];
  for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], d = P[i + 1], f = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < 16; k++) { const w = k / 16, q = (j) => 0.5 * (2 * b[j] + (d[j] - a[j]) * w + (2 * a[j] - 5 * b[j] + 4 * d[j] - f[j]) * w * w + (3 * b[j] - a[j] - 3 * d[j] + f[j]) * w ** 3); s.push([Math.max(3, Math.min(97, q(0))), q(1), b[2] + (d[2] - b[2]) * w]); } }
  return s;
}
/** El botón de cada cosa va al pie, del lado del centro. */
export const nudoDe = (q) => [q.x + (q.x < 50 ? 1 : -1) * q.t * 0.3, q.y + 3];

/* ---------- Portada: el lugar que se está tiñendo, visto de frente ---------- */
const PUEBLO = { cielo: '#8DD5FA', lejos: '#6CC66B', cerca: '#9EDF7D' };
const EN_CIELO = new Set(['nube', 'sol', 'luna', 'estrella', 'globo', 'aerostatico', 'barrilete', 'cometa', 'planeta', 'cohete', 'copo', 'banderines', 'luces']);
/** Lugares de la postal: x, pie (0 el piso, 1 arriba) y tamaño, del más importante al menos. */
const SITIOS = [[0.155, 0.04, 0.29], [0.85, 0.05, 0.28], [0.135, 0.43, 0.24], [0.865, 0.43, 0.24]], AIRE = [[0.15, 0.74, 0.19], [0.86, 0.76, 0.2], [0.5, 0.82, 0.13]];
/** La aldea de la primera vez, completa: [dibujo, x, pie, tamaño]. */
const ALDEA = [['sol', 0.87, 0.74, 0.2], ['nube', 0.13, 0.8, 0.19], ['volcan', 0.24, 0.5, 0.42], ['volcan', 0.7, 0.5, 0.32], ['casa', 0.86, 0.36, 0.32], ['arbol', 0.1, 0.35, 0.3], ['oveja', 0.15, 0.1, 0.28], ['conejo', 0.86, 0.05, 0.33]];
export const DE_PORTADA = [...new Set(ALDEA.map((q) => q[0]))];
/** Lo que va en la postal y con cuánto color: en `niv` niveles, o la aldea entera si `av` viene dado. */
export function postalDe(niv, av = null, vecino = false, tinte = niv) {
  if (av !== null) return { lugar: 'aldea', av, fondo: av ? PUEBLO : CRUDO, cosas: ALDEA.map(([id, x, y, t]) => ({ id, x, y, t, av })) };
  const c = capDe(niv), L = cosasDe(c), k = L.findIndex((q) => niv < q.fin), orden = [L[k], ...L.slice(0, k).reverse(), ...L.slice(k + 1)], libres = SITIOS.filter((_, i) => i !== 1 || !vecino), aire = AIRE.slice(), cosas = [];
  for (const q of orden) { const s = (EN_CIELO.has(q.id) ? aire : libres).shift(); if (s) cosas.push({ id: q.id, x: s[0], y: s[1], t: s[2], av: color(q, tinte), actual: q === L[k] }); }
  return { lugar: c.id, av: 1, fondo: ESCENA[c.id], cosas: cosas.sort((a, b) => b.y - a.y) };
}
/** Pinta la postal de W x B; el horizonte queda a 0.5 de la altura h que hay sobre el piso. */
export function pintarPostal(g, W, B, h, { lugar, av: vivo, fondo: p, cosas }) {
  const hz = B - h * 0.5, m = Math.min(W, h * 1.05);
  lamina(g, W, B, p.cielo, () => g.rect(0, 0, W, B));
  const suelo = () => {
    lamina(g, W, B, p.lejos, () => { g.moveTo(0, hz); g.bezierCurveTo(W * 0.3, hz - h * 0.05, W * 0.6, hz + h * 0.05, W, hz - h * 0.02); g.lineTo(W, B); g.lineTo(0, B); });
    lamina(g, W, B, p.cerca, () => { g.moveTo(0, B - h * 0.24); g.bezierCurveTo(W * 0.35, B - h * 0.32, W * 0.7, B - h * 0.2, W, B - h * 0.28); g.lineTo(W, B); g.lineTo(0, B); });
    florecer(g, lugar, 0, B - h * 0.23, W, h * 0.21, m * 0.085, vivo);
  };
  let hecho = false; for (const q of cosas) {
    if (!hecho && q.y < 0.5) { suelo(); hecho = true; } const t = q.t * m, x = q.x * W, y = B - q.y * h;
    if (q.y < 0.6 && q.id !== 'volcan') { g.fillStyle = 'rgba(75,40,95,.2)'; g.beginPath(); g.ellipse(x, y - 2, t * 0.42, t * 0.065, 0, 0, 7); g.fill(); }
    tejido(g, q.id, x, y - t * 0.47, t, q.av);
  }
  if (!hecho) suelo();
}
