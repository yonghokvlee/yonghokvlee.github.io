// Imágenes tejidas de www/img: se cargan una vez al abrir y se tiñen aquí.
const PRENDA = ['camisa', 'pantalon', 'vestido', 'gorra', 'calcetin', 'chaqueta', 'miton', 'bufanda', 'delantal', 'mochila', 'tenis', 'falda', 'mono', 'lentes', 'corona', 'alas', 'flor', 'capa', 'collar', 'bolsa'];
const NOMBRES = ['feliz', 'triste', 'parpadea', 'dormida', 'despierta', 'madera', 'hilo', 'caja', 'tapa', ...PRENDA.flatMap((p) => [p + '-luz', p + '-mapa', `p-${p}-luz`, `p-${p}-mapa`])];
const I = {};
/** window.IMAGENES existe en la versión de un solo archivo. */
const traer = (l) => Promise.all(l.map(async (n) => { const i = new Image(); i.src = window.IMAGENES?.[n] || `img/${n}.webp`; I[n] = i; await i.decode(); }));
export const cargar = () => traer(NOMBRES);
/** Los dibujos del mapa llegan después, sin hacer esperar a la portada. */
export const cargarMapa = (l) => traer(['suelo', ...['florecita', 'margarita', 'trebol', 'mata', ...l].flatMap((n) => ['d-' + n, 'c-' + n])]);
export const dibujo = (n) => I[n];

/** Pixeles de una imagen al lado pedido. Los mapas no se suavizan: sus números no se pueden mezclar. */
export function datos(nombre, n, suave) {
  const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = suave; g.imageSmoothingQuality = 'high'; g.drawImage(I[nombre], 0, 0, n, n); return g.getImageData(0, 0, n, n).data;
}
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rampas = new Map();
/** De brillo (0 a 255) a color: sombra honda, el color puro y su luz. */
export function rampa(t) {
  let r = rampas.get(t.base); if (r) return r; r = new Uint8ClampedArray(768); const b = rgb(t.base), s = rgb(t.oscuro), c = rgb(t.claro);
  for (let l = 0; l < 256; l++) for (let k = 0; k < 3; k++) { const v = l / 255, h = s[k] * 0.55; r[l * 3 + k] = v < 0.62 ? h + ((b[k] - h) * v) / 0.62 : b[k] + ((c[k] - b[k]) * (v - 0.62)) / 0.38; }
  rampas.set(t.base, r); return r;
}
const bobinas = new Map();
/** El hilo enrollado, teñido. */
export function bobina(t) {
  let c = bobinas.get(t.base); if (c) return c; const i = I.hilo, r = rampa(t); c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const m = g.getImageData(0, 0, c.width, c.height), d = m.data;
  for (let q = 0; q < d.length; q += 4) { const l = d[q] * 3; d[q] = r[l]; d[q + 1] = r[l + 1]; d[q + 2] = r[l + 2]; } g.putImageData(m, 0, 0); bobinas.set(t.base, c); return c;
}
