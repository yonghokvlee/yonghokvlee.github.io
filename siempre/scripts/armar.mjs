// Arma el juego completo en un solo archivo: node scripts/armar.mjs -> dist-uno/index.html
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import esbuild from 'esbuild';
import { execFileSync } from 'node:child_process';
import { creditos } from './creditos.mjs';
const D = new URL('../', import.meta.url).pathname;
const b = f => fs.readFileSync(f).toString('base64');
const js = (await esbuild.build({ entryPoints: [D + 'juego/juego.js'], bundle: true, write: false, minify: true, format: 'iife', target: 'es2020' }))
  .outputFiles[0].text;
const fuentes = fs
  .readdirSync(D + 'juego')
  .map(f => fs.readFileSync(D + 'juego/' + f, 'utf8'))
  .join('');
// Solo entran los dibujos que el juego nombra.
const arte = {};
for (const f of fs.readdirSync(D + 'www/arte')) {
  const n = f.replace('.webp', '');
  if (/^(g-.*-(normal|feliz|apuro|boca)$|f-m)/.test(n) || new RegExp(`['.]${n}\\b`).test(fuentes))
    arte[n] = 'data:image/webp;base64,' + b(D + 'www/arte/' + f);
}
const cre = creditos(D);
const letras = [...new Set((fuentes + cre + '일월화수목금토').match(/[가-힣]/g))].join('');
const ko = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'letra-')), 'ko.woff2');
execFileSync('pyftsubset', [
  D + 'node_modules/@fontsource/do-hyeon/files/do-hyeon-korean-400-normal.woff2',
  '--text=' + letras,
  '--flavor=woff2',
  '--output-file=' + ko,
]);
const latina = b(D + 'node_modules/@fontsource/poetsen-one/files/poetsen-one-latin-400-normal.woff2');
fs.mkdirSync(D + 'dist-uno', { recursive: true });
fs.writeFileSync(
  D + 'dist-uno/index.html',
  `<!DOCTYPE html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no,viewport-fit=cover"><title>¡A que sí cabe!</title><style>@font-face{font-family:DoHyeon;src:url(data:font/woff2;base64,${b(ko)})}@font-face{font-family:Poetsen;src:url(data:font/woff2;base64,${latina})}html,body{margin:0;height:100%;background:#2a1c3a;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}body{display:grid;place-items:center}canvas{display:block}</style><canvas></canvas><script>window.ARTE=${JSON.stringify(arte)}</script><script>${js.replace(/<\/script/g, '<\\/script')}</script>${cre}</html>`,
);
console.log(Object.keys(arte).length, 'dibujos', (fs.statSync(D + 'dist-uno/index.html').size / 1e6).toFixed(2), 'MB');
