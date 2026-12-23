// Dedal, la gata calicó, de pie y con la ropa que se va terminando. Caja de 200 x 300.
import { PRENDAS, pintarPrenda } from './prendas.js';

/** Lo que no se puede llevar a la vez. */
const CHOCAN = { vestido: ['camisa', 'falda', 'pantalon', 'delantal', 'chaqueta'], camisa: ['vestido', 'delantal', 'chaqueta'], falda: ['vestido', 'pantalon', 'delantal'], pantalon: ['vestido', 'falda', 'delantal'], delantal: ['chaqueta', 'vestido'], chaqueta: ['delantal', 'vestido'], calcetin: ['tenis'], tenis: ['calcetin'] };

/** Pone una prenda ({ id, c: colores }) y quita las que estorban. Devuelve el conjunto nuevo. */
export function poner(puesta, prenda) {
  const q = { ...puesta, [prenda.id]: prenda }; for (const id of CHOCAN[prenda.id] || []) delete q[id]; return q;
}
export function quitar(puesta, id) { const q = { ...puesta }; delete q[id]; return q; }

const B = '#F7F1E6', N = '#3A3331', O = '#E58B3C', L = '#2a2422';

/** Pinta a la gata con los pies en x,y y alto h. feliz: ojos cerrados de gusto. */
export function gataVestida(g, x, y, h, puesta, tono, { feliz = true, sombra = true } = {}) {
  const e = h / 300, hay = (id) => puesta[id];
  // Prenda en su sitio: esquina x,y, ancho y alto de la caja, y giro si va al revés.
  const ropa = (id, X, Y, a, b = a, vuelta = false) => {
    const p = hay(id); if (!p) return; const d = PRENDAS.find((q) => q.id === id);
    g.save(); g.translate(X, Y); g.scale(a / 100, b / 100); if (vuelta) { g.translate(100, 100); g.scale(-1, -1); }
    pintarPrenda(g, d, 0, 0, 100, p.c, tono, p.c.map(() => 1)); g.restore();
  };
  const par = (id, X, Y, a, b = a, vuelta = false) => { ropa(id, X, Y, a, b, vuelta); g.save(); g.translate(200, 0); g.scale(-1, 1); ropa(id, X, Y, a, b, vuelta); g.restore(); };
  g.save(); g.translate(x - 100 * e, y - 300 * e); g.scale(e, e); g.lineJoin = g.lineCap = 'round';
  if (sombra) { g.fillStyle = 'rgba(5,11,26,.35)'; g.beginPath(); g.ellipse(102, 294, 62, 9, 0, 0, 7); g.fill(); }
  const forma = (f, relleno, manchas) => { g.beginPath(); f(); g.fillStyle = relleno; g.fill(); if (manchas) { g.save(); g.clip(); manchas(); g.restore(); g.beginPath(); f(); } g.strokeStyle = L; g.lineWidth = 3; g.stroke(); };
  const mancha = (c, ...q) => { g.fillStyle = c; g.beginPath(); g.ellipse(...q, 0, 7); g.fill(); };
  // cola
  const cola = () => { g.beginPath(); g.moveTo(128, 232); g.bezierCurveTo(186, 244, 186, 190, 168, 168); };
  cola(); g.strokeStyle = L; g.lineWidth = 21; g.stroke(); g.strokeStyle = O; g.lineWidth = 15; g.stroke();
  g.strokeStyle = N; g.beginPath(); g.moveTo(174, 178); g.lineTo(168, 168); g.stroke();
  ropa('mochila', -4, 92, 208, 140);
  // patas
  for (const q of [0, 1]) forma(() => { const X = q ? 126 : 74; g.roundRect(X - 15, 214, 30, 66, 12); }, B, q ? () => mancha(N, 142, 236, 16, 14, 0) : () => mancha(O, 60, 262, 12, 16, 0));
  for (const q of [0, 1]) forma(() => g.ellipse(q ? 130 : 70, 283, 21, 11, 0, 0, 7), B);
  // brazos colgando
  for (const q of [-1, 1]) { const a = () => { g.beginPath(); g.moveTo(100 + q * 30, 132); g.quadraticCurveTo(100 + q * 54, 152, 100 + q * 56, 202); }; g.strokeStyle = L; g.lineWidth = 27; a(); g.stroke(); g.strokeStyle = q < 0 ? B : O; g.lineWidth = 21; a(); g.stroke(); g.strokeStyle = B; g.beginPath(); g.moveTo(100 + q * 56, 196); g.lineTo(100 + q * 56, 202); g.stroke(); }
  forma(() => { g.moveTo(72, 112); g.bezierCurveTo(56, 150, 54, 200, 60, 232); g.quadraticCurveTo(100, 250, 140, 232); g.bezierCurveTo(146, 200, 144, 150, 128, 112); g.closePath(); }, B, () => { mancha(O, 142, 172, 24, 34, 0.2); mancha(N, 62, 214, 20, 22, 0); });
  par('calcetin', 90, 224, 74, 74); par('miton', 14, 176, 60, 56, true);
  ropa('pantalon', 25, 184, 150, 98); ropa('falda', 23, 176, 154, 90); ropa('vestido', 22, 98, 156, 158);
  ropa('camisa', 23, 100, 154, 140); ropa('chaqueta', 19, 96, 162, 140); ropa('delantal', 28, 100, 144, 148);
  if (hay('mochila')) { const c = tono(hay('mochila').c[0]); for (const q of [-1, 1]) { g.beginPath(); g.moveTo(100 + q * 27, 114); g.quadraticCurveTo(100 + q * 22, 160, 100 + q * 38, 196); g.strokeStyle = L; g.lineWidth = 12; g.stroke(); g.strokeStyle = c.base; g.lineWidth = 8; g.stroke(); } }
  par('tenis', 109, 243, 68, 62);
  ropa('bufanda', 14, 94, 172, 118);
  // cabeza
  const oreja = (q) => forma(() => { g.moveTo(100 + q * 14, 40); g.lineTo(100 + q * 43, 8); g.lineTo(100 + q * 51, 60); g.closePath(); }, q < 0 ? N : O, () => { g.fillStyle = '#E8A0A4'; g.beginPath(); g.moveTo(100 + q * 28, 42); g.lineTo(100 + q * 41, 20); g.lineTo(100 + q * 45, 54); g.fill(); });
  oreja(-1); oreja(1);
  forma(() => g.ellipse(100, 74, 55, 45, 0, 0, 7), B, () => { mancha(N, 56, 36, 38, 29, 0.3); mancha(O, 146, 44, 34, 33, 0); });
  for (const q of [-1, 1]) {
    if (feliz) { g.strokeStyle = L; g.lineWidth = 3.6; g.beginPath(); g.arc(100 + q * 24, 80, 9, Math.PI + 0.3, -0.3); g.stroke(); }
    else { g.fillStyle = '#BFE36B'; g.beginPath(); g.arc(100 + q * 24, 76, 10.5, 0, 7); g.fill(); g.strokeStyle = L; g.lineWidth = 2.4; g.stroke(); g.fillStyle = L; g.beginPath(); g.ellipse(100 + q * 24, 76, 4, 8, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(100 + q * 24 + 3, 72, 2.4, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(42,36,34,.55)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(100 + q * 38, 92); g.lineTo(100 + q * 64, 88); g.moveTo(100 + q * 37, 97); g.lineTo(100 + q * 62, 100); g.stroke();
  }
  g.fillStyle = '#E8798B'; g.beginPath(); g.moveTo(94, 87); g.lineTo(106, 87); g.lineTo(100, 94); g.fill();
  g.strokeStyle = L; g.lineWidth = 2.6; g.beginPath(); g.moveTo(100, 94); g.quadraticCurveTo(96, 102, 88, 99); g.moveTo(100, 94); g.quadraticCurveTo(104, 102, 112, 99); g.stroke();
  if (hay('gorra')) { ropa('gorra', 40, -16, 120, 88); }
  g.restore();
}
