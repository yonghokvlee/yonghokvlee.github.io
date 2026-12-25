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
// En el visor de Claude un enlace de descarga no hace nada: la imagen se guarda con su propia función
const guardar = `<script>(async()=>{const d=await window.claude?.use?.('downloads').catch(()=>null);addEventListener('click',e=>{const a=e.target.closest('a[download]');if(!a||!d)return;e.preventDefault();const b=Uint8Array.from(atob(a.href.split(',')[1]),x=>x.charCodeAt(0));d.save({filename:a.download,data:new Blob([b])}).catch(()=>{});},true)})()</script>`;
const meta = 'Calculadora de materiales de construcción: un cuarto se construye a su medida y sale la lista para la ferretería: blocks, cemento, arena, hierro y lámina. Compara con lo que le pidió el albañil. Español, inglés y coreano. 건축 자재 계산기.';
writeFileSync(process.argv[2], html.replace(/<\/title>/, () => `</title><meta name="claude:search" content="${meta}">`).replace(/<\/body>/, () => `${guardar}</body>`));
