// Junta la app en un solo HTML para probarla sin instalar: node scripts/vista-previa.mjs salida.html
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const W = new URL('../www/', import.meta.url), leer = f => readFileSync(new URL(f, W));
const js = execFileSync('npx', ['--yes', 'esbuild', new URL('js/app.js', W).pathname, '--bundle', '--minify', '--format=iife', '--charset=utf8'], { maxBuffer: 1e8 }).toString();
const css = leer('app.css').toString().replace(/url\(["']?([^"')]+\.woff2)["']?\)/g, (_, f) => `url(data:font/woff2;base64,${leer(f).toString('base64')})`);
const datos = f => `data:image/webp;base64,${leer(f).toString('base64')}`;
const html = leer('index.html').toString()
  .replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\s*/, '')
  .replace(/<link rel="icon"[^>]*><link rel="manifest"[^>]*><link rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`)
  .replace(/<script type="module"[^>]*><\/script>/, () => `<script>window.FOTOS=${JSON.stringify(Object.fromEntries(readdirSync(new URL('img/', W)).map(f => [f.slice(0, -5), datos('img/' + f)])))};${js.replace(/<\/script/g, '<\\/script')}</script>`);
const meta = 'Calculadora de materiales de construcción: se jala un hilo para cambiar el tamaño de la pared y se ven los blocks, el cemento y la arena. También piso, columna, techo, repello y cerámica, con lista para la ferretería. Español, inglés y coreano. 건축 자재 계산기.';
writeFileSync(process.argv[2], html.replace(/<\/title>/, () => `</title><meta name="claude:search" content="${meta}">`));
