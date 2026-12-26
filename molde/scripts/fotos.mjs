// Fotos de la portada: cada prenda en el probador 3D, con fondo transparente. Uso: node scripts/fotos.mjs
import { createRequire } from 'node:module'; import http from 'node:http'; import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'; import { extname } from 'node:path';
const { chromium } = createRequire('/')('playwright'), W = new URL('../www/', import.meta.url).pathname, T = { '.js': 'text/javascript', '.html': 'text/html' };
const s = http.createServer((q, r) => { try { const b = readFileSync(W + q.url.slice(1)); r.setHeader('content-type', T[extname(q.url)] || 'text/plain'); r.end(b); } catch { r.setHeader('content-type', 'text/html'); r.end('<body>'); } }).listen(8177);
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 400, height: 400 }, deviceScaleFactor: 1 });
await p.goto('http://localhost:8177/nada'); mkdirSync(W + 'img', { recursive: true });
const QUIEN = { polo: ['hombre', 'M'], camisaVestir: ['hombre', 'M'], vestidoRecto: ['mujer', 'M'], camisa: ['nino', 120], playera: ['nino', 110], capucha: ['nino', 120], paletones: ['nino', 116], pantalon: ['nino', 116], vestido: ['nino', 110], pantalonVestir: ['hombre', 'M'], gabacha: ['mujer', 'M'], jumper: ['nino', 128], chumpa: ['mujer', 'M'], chaleco: ['hombre', 'M'], licra: ['mujer', 'M'] };
const r = await p.evaluate(async QUIEN => {
  const [{ crearProbador }, M, { DEFECTO }] = await Promise.all([import('/js/probador.js'), import('/js/moldes.js'), import('/js/telas.js')]), q = crearProbador(), R = {}; q.lienzo.style.cssText = 'width:320px;height:340px;display:block'; document.body.append(q.lienzo);
  for (const g of M.ORDEN) { const [tipo, v] = QUIEN[g] || ['mujer', 'M'], o = Object.fromEntries(Object.entries(M.PRENDAS[g].opciones).map(([k, a]) => [k, a.includes('normal') ? 'normal' : a[0]])), m = M.medidasIniciales(g, tipo, v, o); q.girar(0.5); q.poner({ prenda: g, r: M.crear(g, m, o, { tipo, v }, 10), m, o, tipo, v, tela: { d: DEFECTO[g][0], c: DEFECTO[g][1] } }); await new Promise(f => setTimeout(f, 1200)); R[g] = q.foto(); }
  return R;
}, QUIEN);
for (const g in r) writeFileSync(`${W}img/${g}.webp`, Buffer.from(r[g].split(',')[1], 'base64'));
await b.close(); s.close();
