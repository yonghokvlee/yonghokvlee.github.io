// Pinta tela y puntadas de cruz en un canvas.
import { MOTIVOS, TELAS } from './motivos.js';
export const COL = 4, FIL = 5, POR_MANTEL = COL * FIL, ORILLA = 12;
const PASO = 17, MARGEN = 4; // puntadas por cuadro y margen para la orilla
export const ANCHO = COL * PASO + MARGEN * 2 - 2, ALTO = FIL * PASO + MARGEN * 2 - 2;

const azar = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
const oscuro = (hex, f) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');

export function tela(g, w, h, t, p) {
  g.fillStyle = t.fondo; g.fillRect(0, 0, w, h);
  g.fillStyle = t.trama; // agujeros de la trama: dan la textura de lino sin ensuciar
  const q = Math.max(1, p * .16);
  for (let y = 0; y < h; y += p) for (let x = 0; x < w; x += p) g.fillRect(x - q / 2, y - q / 2, q, q);
}
export function puntada(g, x, y, p, color) {
  const j = p * .13, a = j + azar(x, y) * p * .06, b = p - j;
  g.lineCap = 'round'; g.lineWidth = p * .30;
  g.strokeStyle = oscuro(color, .78); g.beginPath(); g.moveTo(x + b, y + a); g.lineTo(x + a, y + b); g.stroke();
  g.strokeStyle = color; g.beginPath(); g.moveTo(x + a, y + a); g.lineTo(x + b, y + b); g.stroke();
}
export const puntos = k => MOTIVOS[k].flatMap((f, y) => [...f].map((c, x) => [x, y, c])).filter(q => q[2] !== '.');
export function motivo(g, k, x0, y0, p, t, hasta = Infinity) {
  let n = 0; for (const [x, y, c] of puntos(k)) { if (n++ >= hasta) break; puntada(g, x0 + x * p, y0 + y * p, p, t[c]); }
}
function* orilla() { // zigzag de una puntada alrededor
  const z = i => i % 4 < 2 ? 0 : 1;
  for (let x = 0; x < ANCHO; x++) yield [x, z(x), x];
  for (let y = 2; y < ALTO; y++) yield [ANCHO - 1 - z(y), y, y];
  for (let x = ANCHO - 3; x >= 0; x--) yield [x, ALTO - 1 - z(x), x];
  for (let y = ALTO - 3; y >= 2; y--) yield [z(y), y, y];
}
const BORDE = [...orilla()];
// m: { tela, puestos: ['flor', ...], orilla: 0..12 }. progreso (0..1) anima el último dibujo; progOrilla, el último tramo.
export function mantel(cv, m, ancho, { progreso = 1, progOrilla = 1, siguiente = false } = {}) {
  const dpr = Math.min(3, globalThis.devicePixelRatio || 1), p = Math.floor(ancho * dpr / ANCHO * 4) / 4;
  cv.width = Math.round(p * ANCHO); cv.height = Math.round(p * ALTO); cv.style.width = cv.width / dpr + 'px'; cv.style.height = cv.height / dpr + 'px';
  const g = cv.getContext('2d'), t = TELAS[m.tela % TELAS.length]; tela(g, cv.width, cv.height, t, p);
  const lleno = m.orilla / ORILLA, antes = Math.max(0, m.orilla - 1) / ORILLA;
  const n = Math.round(BORDE.length * (antes + (lleno - antes) * progOrilla));
  BORDE.forEach(([x, y, i], k) => { if (k < n) puntada(g, x * p, y * p, p, i % 8 < 4 ? t.a : t.r); });
  m.puestos.forEach((k, i) => {
    const [x, y] = lugar(i), ult = i === m.puestos.length - 1;
    motivo(g, k, x * p, y * p, p, t, ult ? Math.ceil(puntos(k).length * progreso) : Infinity);
  });
  for (let i = m.puestos.length; i < POR_MANTEL; i++) { // lugares por bordar: hilván
    const [x, y] = lugar(i), hoy = siguiente && i === m.puestos.length;
    g.strokeStyle = hoy ? t.a : t.b; g.globalAlpha = hoy ? 1 : .22; g.lineWidth = p * (hoy ? .5 : .3); g.setLineDash([p * 1.4, p * 1.1]);
    const d = hoy ? 0 : 5; g.strokeRect((x + d) * p, (y + d) * p, (15 - 2 * d) * p, (15 - 2 * d) * p); g.setLineDash([]); g.globalAlpha = 1;
  }
}
export const lugar = i => [MARGEN + (i % COL) * PASO, MARGEN + Math.floor(i / COL) * PASO];
