// Dedal, la gata calicó, de pie y con la ropa que se va terminando.
import { encima, dibujo } from './prendas.js';

/** Lo que no se puede llevar a la vez. */
const CHOCAN = { vestido: ['camisa', 'falda', 'pantalon', 'delantal', 'chaqueta'], camisa: ['vestido', 'delantal', 'chaqueta'], falda: ['vestido', 'pantalon', 'delantal'], pantalon: ['vestido', 'falda', 'delantal'], delantal: ['chaqueta', 'vestido'], chaqueta: ['delantal', 'vestido', 'camisa'], calcetin: ['tenis'], tenis: ['calcetin'],
  gorra: ['corona', 'mono', 'flor'], corona: ['gorra', 'mono', 'flor'], mono: ['gorra', 'corona', 'flor'], flor: ['gorra', 'corona', 'mono'], bufanda: ['collar'], collar: ['bufanda'], mochila: ['capa', 'alas', 'bolsa'], capa: ['mochila', 'alas'], alas: ['mochila', 'capa'], bolsa: ['mochila'] };

/** Pone una prenda ({ id, c: colores }) y quita las que estorban. Devuelve el conjunto nuevo. */
export function poner(puesta, prenda) {
  const q = { ...puesta, [prenda.id]: prenda }; for (const id of CHOCAN[prenda.id] || []) delete q[id]; return q;
}
export function quitar(puesta, id) { const q = { ...puesta }; delete q[id]; return q; }

// De atrás hacia adelante. Las tres primeras van detrás del cuerpo.
const DETRAS = ['capa', 'alas', 'mochila'], DELANTE = ['calcetin', 'pantalon', 'falda', 'vestido', 'camisa', 'chaqueta', 'delantal', 'tenis', 'miton', 'bolsa', 'collar', 'bufanda', 'lentes', 'gorra', 'corona', 'mono', 'flor'];
/** Pinta a la gata con los pies en x,y y en un alto h, con lugar para el gorro. Cada prenda es una foto del mismo encuadre. */
export function gataVestida(g, x, y, h, puesta, tono, { feliz = true, sombra = true, ojos = true } = {}) {
  const l = h * 1.143, X = x - l * 0.5, Y = y - l * 0.918, m = g.getTransform(), px = l * Math.hypot(m.a, m.b), va = (ids) => { for (const id of ids) if (puesta[id]) g.drawImage(encima(id, puesta[id].c, tono, px), X, Y, l, l); };
  g.save(); g.imageSmoothingQuality = 'high';
  if (sombra) { g.fillStyle = 'rgba(40,24,60,.2)'; g.beginPath(); g.ellipse(x + l * 0.02, y - l * 0.012, l * 0.25, l * 0.03, 0, 0, 7); g.fill(); }
  va(DETRAS); g.drawImage(dibujo(!ojos ? 'parpadea' : feliz ? 'feliz' : 'triste'), X, Y, l, l); va(DELANTE); g.restore();
}
