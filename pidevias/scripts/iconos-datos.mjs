// Copia los trazos de Maki (CC0), Temaki (CC0) y Tabler Icons (MIT) a src/data/iconos.ts. Uso: node scripts/iconos-datos.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const lee = (f) => { const s = readFileSync(f, 'utf8'); return [...s.matchAll(/<path[^>]*?\sd="([^"]+)"/g)].map((m) => m[1].replace(/&#x[A9];/gi, ' ').replace(/\s+/g, ' ').trim()).filter((d) => d !== 'M0 0h24v24H0z'); };
const maki = { gasolina: 'fuel', restaurante: 'restaurant', cruz: 'hospital', avion: 'airport', silla: 'wheelchair', telefono: 'telephone', nadar: 'swimming', vaca: 'slaughterhouse', pelota: 'soccer', casa: 'home', bicicleta: 'bicycle' };
const temaki = { peaton: 'pedestrian', rocas: 'cliff_falling_rocks', bus: 'bus', carro: 'car_parked', tren: 'train', camion: 'truck' };
const tabler = ['steering-wheel', 'home', 'map-pin', 'hand-stop', 'star', 'chevron-right', 'arrow-left', 'arrow-right', 'clock', 'settings', 'share-2', 'search', 'bell', 'check', 'id', 'road', 'traffic-lights', 'tool', 'alert-triangle', 'receipt', 'flag', 'volume', 'volume-off', 'car-crash', 'phone', 'signature', 'triangle', 'camera', 'calendar', 'minus', 'plus', 'list-check', 'eye', 'eye-off', 'clipboard-check', 'first-aid-kit', 'bottle', 'users', 'engine', 'helmet', 'truck', 'refresh', 'x', 'certificate', 'dots', 'file-text', 'cards', 'bulb', 'chevron-left'];
let s = '// Generado por scripts/iconos-datos.mjs. Maki y Temaki: CC0. Tabler Icons: MIT.\nexport const PICTO: Record<string, { v: number; d: string[] }> = {\n';
for (const [k, n] of Object.entries(maki)) s += `  ${k}: ${JSON.stringify({ v: 15, d: lee(`node_modules/@mapbox/maki/icons/${n}.svg`) })},\n`;
for (const [k, n] of Object.entries(temaki)) { const f = `node_modules/@rapideditor/temaki/icons/${n}.svg`; s += `  ${k}: ${JSON.stringify({ v: Number(readFileSync(f, 'utf8').match(/viewBox="0 0 ([\d.]+)/)[1]), d: lee(f) })},\n`; }
s += '};\nexport const TRAZO = {\n';
for (const n of tabler) s += `  '${n}': ${JSON.stringify(lee(`node_modules/@tabler/icons/icons/outline/${n}.svg`))},\n`;
writeFileSync('src/data/iconos.ts', s + '};\nexport type NombreIcono = keyof typeof TRAZO;\n');
