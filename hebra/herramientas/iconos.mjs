// Copia los íconos Tabler (MIT) que usa la app. Uso: node herramientas/iconos.mjs <carpeta outline de @tabler/icons>
import { readFileSync, writeFileSync } from 'node:fs';
const M = { deshacer: 'arrow-back-up', pista: 'bulb', otra: 'refresh', inicio: 'chevron-left', ajustes: 'settings', cerrar: 'x' };
const o = {}; for (const [k, f] of Object.entries(M)) o[k] = readFileSync(`${process.argv[2]}/${f}.svg`, 'utf8').replace(/<path stroke="none"[^>]*>/, '').replace(/\s*class="[^"]*"/, ' aria-hidden="true"').replace(/\s+/g, ' ').trim();
writeFileSync(new URL('../www/js/iconos.js', import.meta.url), `// Tabler Icons, licencia MIT.\nexport const ICONOS = ${JSON.stringify(o, null, 1)};\n`);
