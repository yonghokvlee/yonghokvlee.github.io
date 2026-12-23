// Pasa iconos libres (Temaki y Maki, CC0) a punto de cruz de 19 x 19 y escribe src/figuras.ts. Uso: node scripts/figuras.mjs
import { createRequire } from 'node:module';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const DE = { carrusel: 'amusement_park', globo: 'balloon', dona: 'donut', biblioteca: 'library', museo: 'museum', jirafa: 'zoo', trencito: 'train_kids', locomotora: 'train_steam', resbaladero: 'slide', columpio: 'swing', subibaja: 'seesaw', caballito: 'spring_rider', trampolin: 'trampoline', juegos: 'play_structure', arbol: 'tree_broadleaved', pino: 'tree_needleleaved', patinar: 'ice_skating', tractor: 'bulldozer', montana_rusa: 'roller_coaster', medalla: 'anchor_medal', hilo: 'needle_and_spool', vestido: 'dress', volcanes: 'mountain_range', jarron: 'vase', rancho: 'picnic_shelter', cuaderno: 'school', escalar: 'climbing_frame', casita: 'playhouse', arenero: 'sandbox', regalo: 'gift', teatro: 'theatre', perro: 'dog-park', pintura: 'paint', pez: 'aquarium', bicicleta: 'bicycle', bandera: 'racetrack', estrella: 'star', cuadro: 'art-gallery', pan: 'bakery', dulce: 'confectionery', picnic: 'picnic-site', laberinto: 'maze', corazon: 'heart', buzon: 'letter_box', libro: 'book_store', flor: 'florist', mano: 'hand', oso: 'pet_store', dado: 'dice', helado: 'ice-cream', musica: 'music', caballo: 'horse-riding', castillo: 'castle', palacio: 'town_hall' };
const LADO = 19, DETALLE = 8, UMBRAL = 0.45, nav = await chromium.launch(), p = await nav.newPage();
const ruta = (n) => [`node_modules/@rapideditor/temaki/icons/${n}.svg`, `node_modules/@mapbox/maki/icons/${n}.svg`].find(existsSync);
const fuente = Object.entries(DE).map(([k, n]) => { if (!ruta(n)) throw new Error(`no está el icono ${n}`); return [k, readFileSync(ruta(n), 'utf8')]; });
const filas = await p.evaluate(async ({ fuente, LADO, DETALLE, UMBRAL }) => {
  const o = {}, L = LADO * DETALLE;
  for (const [k, svg] of fuente) {
    const im = new Image(); im.src = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`; await im.decode();
    const c = document.createElement('canvas'); c.width = c.height = L; const g = c.getContext('2d'); g.drawImage(im, 0, 0, L, L); const d = g.getImageData(0, 0, L, L).data;
    o[k] = Array.from({ length: LADO }, (_, y) => { let fila = 0; for (let x = 0; x < LADO; x++) { let tinta = 0; for (let j = 0; j < DETALLE; j++) for (let q = 0; q < DETALLE; q++) tinta += d[((y * DETALLE + j) * L + x * DETALLE + q) * 4 + 3]; if (tinta / 255 / DETALLE ** 2 > UMBRAL) fila += 2 ** x; } return fila; });
  }
  return o;
}, { fuente, LADO, DETALLE, UMBRAL });
await nav.close();
writeFileSync('src/figuras.ts', `// Generado con scripts/figuras.mjs a partir de Temaki 5.13 y Maki 8.2 (CC0). Cada número es una fila de ${LADO} puntadas en binario.\nexport const LADO = ${LADO};\nexport const FIGURAS = {\n${Object.entries(filas).map(([k, f]) => `  ${k}: [${f.join(', ')}],`).join('\n')}\n} as const satisfies Record<string, readonly number[]>;\nexport type Dibujo = keyof typeof FIGURAS;\n`);
console.log(Object.keys(filas).length, 'figuras');
