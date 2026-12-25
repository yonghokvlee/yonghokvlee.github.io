// Dedal, la gata calicó, de pie y con la ropa que se va terminando. Caja de 200 x 300.
import { piezaDe, pintarPrenda, dibujo } from './prendas.js';

/** Lo que no se puede llevar a la vez. */
const CHOCAN = { vestido: ['camisa', 'falda', 'pantalon', 'delantal', 'chaqueta'], camisa: ['vestido', 'delantal', 'chaqueta'], falda: ['vestido', 'pantalon', 'delantal'], pantalon: ['vestido', 'falda', 'delantal'], delantal: ['chaqueta', 'vestido'], chaqueta: ['delantal', 'vestido', 'camisa'], calcetin: ['tenis'], tenis: ['calcetin'],
  gorra: ['corona', 'mono', 'flor'], corona: ['gorra', 'mono', 'flor'], mono: ['gorra', 'corona', 'flor'], flor: ['gorra', 'corona', 'mono'], bufanda: ['collar'], collar: ['bufanda'], mochila: ['capa', 'alas', 'bolsa'], capa: ['mochila', 'alas'], alas: ['mochila', 'capa'], bolsa: ['mochila'] };

/** Pone una prenda ({ id, c: colores }) y quita las que estorban. Devuelve el conjunto nuevo. */
export function poner(puesta, prenda) {
  const q = { ...puesta, [prenda.id]: prenda }; for (const id of CHOCAN[prenda.id] || []) delete q[id]; return q;
}
export function quitar(puesta, id) { const q = { ...puesta }; delete q[id]; return q; }

/** Pinta a la gata con los pies en x,y y alto h. feliz: ojos cerrados de gusto. */
export function gataVestida(g, x, y, h, puesta, tono, { feliz = true, sombra = true } = {}) {
  const e = h / 300, hay = (id) => puesta[id], capa = (n) => g.drawImage(dibujo(n), 0, 0, 200, 300);
  // Prenda en su sitio: esquina x,y, ancho y alto de la caja, y giro si va al revés.
  const ropa = (id, X, Y, a, b = a, vuelta = false) => {
    const p = hay(id); if (!p) return; const d = piezaDe(id);
    g.save(); g.translate(X, Y); g.scale(a / 100, b / 100); if (vuelta) { g.translate(100, 100); g.scale(-1, -1); }
    pintarPrenda(g, d, 0, 0, 100, p.c, tono); g.restore();
  };
  const par = (id, X, Y, a, b = a, vuelta = false) => { ropa(id, X, Y, a, b, vuelta); g.save(); g.translate(200, 0); g.scale(-1, 1); ropa(id, X, Y, a, b, vuelta); g.restore(); };
  g.save(); g.translate(x - 100 * e, y - 300 * e); g.scale(e, e); g.imageSmoothingQuality = 'high';
  if (sombra) { g.fillStyle = 'rgba(5,11,26,.35)'; g.beginPath(); g.ellipse(102, 294, 62, 9, 0, 0, 7); g.fill(); }
  capa('cola'); ropa('capa', 0, 92, 200, 190); ropa('alas', -34, 84, 268, 176); ropa('mochila', 2, 96, 196, 134); if (!hay('tenis') && !hay('calcetin')) capa('pies'); capa('cuerpo');
  par('calcetin', 84, 222, 76, 78);
  ropa('pantalon', 22, 186, 156, 98); ropa('falda', 20, 180, 160, 88); ropa('vestido', 18, 98, 164, 162);
  ropa('camisa', 16, 98, 168, 142); ropa('chaqueta', 13, 94, 174, 146); ropa('delantal', 26, 98, 148, 150);
  par('miton', -3, 172, 82, 80, true); par('tenis', 98, 238, 72, 68); ropa('bolsa', 40, 112, 128, 124); ropa('bufanda', 28, 92, 144, 104); ropa('collar', 48, 92, 104, 60);
  g.save(); if (sombra) { g.shadowColor = 'rgba(30,18,10,.35)'; const m = g.getTransform(); g.shadowBlur = 7 * m.a; g.shadowOffsetY = 4 * m.a; } capa(feliz ? 'feliz' : 'cabeza'); g.restore();
  ropa('lentes', 48, 37, 104, 80); ropa('gorra', 38, -22, 124, 88); ropa('corona', 54, -27, 92, 66); ropa('mono', 104, -3, 72, 66); ropa('flor', 116, 4, 50, 50); g.restore();
}
