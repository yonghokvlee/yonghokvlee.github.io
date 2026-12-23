// Junta la app en un solo HTML para probarla sin instalar: node scripts/vista-previa.mjs salida.html
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const W = new URL('../www/', import.meta.url), leer = f => readFileSync(new URL(f, W));
const js = execFileSync('npx', ['--yes', 'esbuild', new URL('js/app.js', W).pathname, '--bundle', '--minify', '--format=iife', '--charset=utf8'], { maxBuffer: 1e8 }).toString();
const css = leer('app.css').toString().replace(/url\(["']?([^"')]+\.woff2)["']?\)/g, (_, f) => `url(data:font/woff2;base64,${leer(f).toString('base64')})`);
const html = leer('index.html').toString()
  .replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\s*/, '')
  .replace(/<link rel="icon"[^>]*><link rel="manifest"[^>]*><link rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`)
  .replace(/<script type="module"[^>]*><\/script>/, () => `<script>${js.replace(/<\/script/g, '<\\/script')}</script>`);
const fotos = Object.fromEntries(readdirSync(new URL('img/', W)).map(f => [f.replace('.webp', ''), `data:image/webp;base64,${leer('img/' + f).toString('base64')}`]));
writeFileSync(process.argv[2], html.replace('</head>', () => `<script>window.FOTOS=${JSON.stringify(fotos)}</script></head>`));
