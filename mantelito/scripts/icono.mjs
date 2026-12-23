// Genera los íconos a partir del bordado. Uso: node scripts/icono.mjs
import fs from 'fs'; import { MOTIVOS, TELAS } from '../www/js/motivos.js';
const T = TELAS[0], x = (k, x0, y0, p) => MOTIVOS[k].flatMap((f, j) => [...f].map((c, i) => c === '.' ? '' : `<path stroke="${T[c]}" d="M${(x0 + i * p + p * .15).toFixed(1)} ${(y0 + j * p + p * .15).toFixed(1)}l${(p * .7).toFixed(1)} ${(p * .7).toFixed(1)}m0 ${(-p * .7).toFixed(1)}l${(-p * .7).toFixed(1)} ${(p * .7).toFixed(1)}"/>`)).join('');
const svg = (dentro, fondo) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108">${fondo ? `<rect width="108" height="108" rx="${fondo}" fill="${T.fondo}"/>` : ''}<g fill="none" stroke-width="1.7" stroke-linecap="round">${dentro}</g></svg>`;
fs.writeFileSync('www/icono.svg', svg(x('quetzal', 12, 12, 5.6), 20)); fs.writeFileSync('scripts/icono-frente.svg', svg(x('quetzal', 24, 24, 4), 0));
