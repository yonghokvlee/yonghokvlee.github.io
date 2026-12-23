// Reúne los trazos de iconos libres (Temaki y Maki, CC0) que usan los barriletes y escribe src/figuras.ts. Uso: node scripts/figuras.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
const DE = { carrusel: 'amusement_park', globo: 'balloon', dona: 'donut', biblioteca: 'library', museo: 'museum', jirafa: 'zoo', trencito: 'train_kids', locomotora: 'train_steam', resbaladero: 'slide', columpio: 'swing', subibaja: 'seesaw', caballito: 'spring_rider', trampolin: 'trampoline', juegos: 'play_structure', arbol: 'tree_broadleaved', pino: 'tree_needleleaved', patinar: 'ice_skating', tractor: 'bulldozer', montana_rusa: 'roller_coaster', medalla: 'anchor_medal', hilo: 'needle_and_spool', vestido: 'dress', volcanes: 'mountain_range', jarron: 'vase', rancho: 'picnic_shelter', cuaderno: 'school', escalar: 'climbing_frame', casita: 'playhouse', arenero: 'sandbox', regalo: 'gift', teatro: 'theatre', perro: 'dog-park', pintura: 'paint', pez: 'aquarium', bicicleta: 'bicycle', bandera: 'racetrack', estrella: 'star', cuadro: 'art-gallery', pan: 'bakery', dulce: 'confectionery', picnic: 'picnic-site', laberinto: 'maze', corazon: 'heart', buzon: 'letter_box', libro: 'book_store', flor: 'florist', mano: 'hand', oso: 'pet_store', dado: 'dice', helado: 'ice-cream', musica: 'music', caballo: 'horse-riding', castillo: 'castle', palacio: 'town_hall' };
const ruta = (n) => [`node_modules/@rapideditor/temaki/icons/${n}.svg`, `node_modules/@mapbox/maki/icons/${n}.svg`].find(existsSync);
const filas = Object.entries(DE).map(([k, n]) => {
  if (!ruta(n)) throw new Error(`no está el icono ${n}`);
  const svg = readFileSync(ruta(n), 'utf8'), caja = /viewBox="([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+)"/.exec(svg), trazos = [...svg.matchAll(/\sd="([^"]+)"/g)].map((x) => x[1].replace(/&#x[0-9A-F]+;/gi, ' ').replace(/\s+/g, ' ').trim().replace(/^m/, 'M0 0m'));
  if (/transform=|fill-rule|stroke/.test(svg) || !caja || !trazos.length) throw new Error(`${n}: no son trazos simples`);
  return `  ${k}: [${caja[3]}, '${trazos.join('')}'],`;
});
writeFileSync('src/figuras.ts', `// Generado con scripts/figuras.mjs a partir de Temaki 5.13 y Maki 8.2 (CC0). Lado del dibujo y su trazo.\nexport const FIGURAS = {\n${filas.join('\n')}\n} as const satisfies Record<string, readonly [number, string]>;\nexport type Dibujo = keyof typeof FIGURAS;\n`);
console.log(filas.length, 'figuras');
