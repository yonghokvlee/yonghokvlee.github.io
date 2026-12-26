// Pinta los platos de la merienda (arte/platos/*.webp y platos.json): node herramientas/platos.mjs
// Cada árbol de cada región tiene su plato; ninguna pareja de forma y fruta se repite en todo el juego.
import fs from 'node:fs'; import http from 'node:http'; import { createRequire } from 'node:module';
import { PLATOS } from '../src/platos.js';
const R = new URL('..', import.meta.url), { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const s = http.createServer((q, r) => { if (q.url === '/') { r.setHeader('content-type', 'text/html'); return r.end('<script type=module>import{FORMAS,COLOR,loza}from"/arte-fuente/platos.js";import{recorta}from"/arte-fuente/exporta.js";window.uno=(o,f,z)=>recorta(g=>FORMAS[o](g,f,COLOR[f],loza(z)),520,560,260,500,2/4,.9);document.title="ok"</script>'); } r.setHeader('content-type', 'text/javascript'); r.end(fs.readFileSync(new URL('.' + q.url, R))); }).listen(8799);
const b = await chromium.launch(), P = {}; fs.mkdirSync(new URL('arte/platos', R), { recursive: true });
const cola = Object.entries(PLATOS).flatMap(([z, l]) => l.map(([o, f]) => [o, f, +z]));
await Promise.all([0, 1, 2, 3].map(async () => { const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message)); await p.goto('http://localhost:8799/'); await p.waitForFunction('document.title=="ok"');
  for (let q; (q = cola.shift());) { const [o, f, z] = q, r = await p.evaluate((a) => uno(...a), q), n = `${o}_${f}`; fs.writeFileSync(new URL(`arte/platos/${n}.webp`, R), Buffer.from(r.data.split(',')[1], 'base64')); P[n] = { img: n + '.webp', w: r.w / 4, h: r.h / 4, px: -r.x / 4, py: -r.y / 4, zona: z }; } }));
fs.writeFileSync(new URL('arte/platos/platos.json', R), JSON.stringify({ unidad: '1 = 1 px del juego; imagenes a 2x', piezas: P })); console.log(Object.keys(P).length, 'platos'); await b.close(); s.close();
