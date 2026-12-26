// Dibuja todas las piezas y las guarda en www/arte. Uso: node scripts/arte.mjs [filtro]
import { createRequire } from 'node:module';
import fs from 'node:fs';
import esbuild from 'esbuild';
import sharp from 'sharp';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const filtro = process.argv[2] || '';
const D = new URL('../', import.meta.url).pathname;
const out = D + 'www/arte/';
fs.mkdirSync(out, { recursive: true });
const js = (await esbuild.build({ entryPoints: [D + 'arte/entrada.js'], bundle: true, write: false, format: 'iife', minify: true })).outputFiles[0]
  .text;
const f = fs.readFileSync(D + 'node_modules/@fontsource/chicle/files/chicle-latin-400-normal.woff2').toString('base64');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function obrero(tareas) {
  const p = await b.newPage();
  p.on('pageerror', e => console.log('ERROR', e.message));
  await p.setContent(`<style>@font-face{font-family:Chicle;src:url(data:font/woff2;base64,${f})}</style><p style="font-family:Chicle">a</p>`);
  await p.evaluate(() => document.fonts.load('40px Chicle'));
  await p.addScriptTag({ content: js });
  for (let t; (t = tareas.shift()); ) {
    const [n, tipo, ...a] = t;
    const u = await p.evaluate(([k, a]) => window.hacer[k](...a), [tipo, a]);
    if (n === 'icono') {
      fs.writeFileSync(D + 'android-extra/icono.png', Buffer.from(u.split(',')[1], 'base64'));
      continue;
    }
    await sharp(Buffer.from(u.split(',')[1], 'base64'))
      .webp({ quality: tipo === 'calle' ? 80 : 84, alphaQuality: 90, effort: 5 })
      .toFile(out + n + '.webp');
  }
}
const p0 = await b.newPage();
await p0.addScriptTag({ content: js });
const l = await p0.evaluate(() => window.lista());
await p0.close();
const T = [
  ['calle', 'calle'],
  ['calle-lago', 'calle', 'lago', '#bfe6f5'],
  ['calle-puerto', 'calle', 'puerto', '#ffb98a'],
  ['calle-arco', 'calle', 'arco', '#a9dcf2'],
  ...l.regalos.map(c => ['r-' + c, 'regalo', c]),
  ['reja', 'reja'],
  ['mostrador', 'mostrador'],
  ['gato', 'gato'],
  ['persiana', 'persiana'],
  ['icono', 'icono'],
  ...['cafe', 'agua', 'banano', 'boquitas', 'choco'].map(c => ['c-' + c, 'cosa', c]),
  ...[
    ['rojo', '#e8392c', '#fff6e4'],
    ['verde', '#1f9a6a', '#fff6e4'],
    ['rosa', '#e0427f', '#ffd23f'],
    ['azul', '#3d63e8', '#fff6e4'],
  ].map(([n, a, b]) => ['toldo-' + n, 'toldo', a, b]),
  ['c-papas', 'fiesta', 'papas'],
  ['pinata', 'fiesta', 'pinata', 420],
  ['caja', 'fiesta', 'caja', 300],
  ['mesa', 'mesa'],
  ['banda', 'banda'],
  ['mano', 'mano'],
  ...[
    ['e0301c', 1],
    ['f0384a', 2],
    ['ffb21e', 3],
    ['ffffff', 4],
    ['8fdcff', 5],
    ['6b3f22', 6],
  ].flatMap(([c, s]) => [0, 1, 2].map(v => [`f-m${c}${v}`, 'mancha', '#' + c, s + v * 10])),
  ['orillas', 'orillas'],
  ...[
    [3, 2],
    [3, 3],
    [4, 3],
    [4, 4],
    [5, 4],
    [5, 5],
  ].flatMap(([w, h]) => [
    [`f-${w}${h}a`, 'bolsa', w, h, false],
    [`f-${w}${h}b`, 'bolsa', w, h, true],
  ]),
  ...l.compras.map(c => ['b-' + c, 'compra', c]),
  ...l.pisos.map(c => ['v-' + c, 'piso', c]),
  ...l.adornos.map(c => ['d-' + c, 'adorno', c]),
  ...l.capas.map(c => [c, 'capa', c]),
  ...l.tinas.filter(c => c !== 'cafe').map(c => ['t-' + c, 'tina', c]),
  ...l.estacion.map(c => [c, 'estacion', c]),
  ...l.dinero.map(c => [c, 'plata', c]),
  ...l.gente.flatMap(g => ['normal', 'feliz', 'apuro', 'boca', 'lleno'].map(e => [`g-${g}-${e}`, 'gente', g, e])),
].filter(t => new RegExp(filtro).test(t[0]));
console.log(T.length, 'piezas');
await Promise.all([obrero(T), obrero(T), obrero(T)]);
await b.close();
