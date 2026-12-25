// Junta la app en un solo HTML para probarla sin instalar. Uso: node herramientas/vista.mjs salida.html
import { build } from 'esbuild'; import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const W = new URL('../www/', import.meta.url), lee = (f) => readFileSync(new URL(f, W), 'utf8');
const js = (await build({ entryPoints: [new URL('js/app.js', W).pathname], bundle: true, minify: true, format: 'iife', write: false, define: { 'import.meta.url': '""' } })).outputFiles[0].text;
const obrero = (await build({ entryPoints: [new URL('js/obrero.js', W).pathname], bundle: true, minify: true, format: 'iife', write: false })).outputFiles[0].text;
const imagenes = Object.fromEntries(readdirSync(new URL('img/', W)).map((f) => [f.replace('.webp', ''), 'data:image/webp;base64,' + readFileSync(new URL('img/' + f, W)).toString('base64')]));
const sonidos = Object.fromEntries(readdirSync(new URL('son/', W)).map((f) => [f.replace('.mp3', ''), 'data:audio/mpeg;base64,' + readFileSync(new URL('son/' + f, W)).toString('base64')]));
const css = lee('app.css').replace(/url\((fonts\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${readFileSync(new URL(f, W)).toString('base64')})`);
const html = lee('index.html').replace(/<link rel="icon"[^>]*>\n/, '').replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`).replace(/<script type="module"[^>]*><\/script>/, () => `<script>window.IMAGENES = ${JSON.stringify(imagenes)}; window.SONIDOS = ${JSON.stringify(sonidos)};</script><script>window.OBRERO = ${JSON.stringify(obrero).replace(/<\/script/g, '<\\/script')};</script><script>${js.replace(/<\/script/g, '<\\/script')}</script>`);
const meta = '<meta name="claude:search" content="Hilacha es un juego de rompecabezas con hilos de colores enredados sobre mezclilla. Se levanta cada hilo hasta un carrete, en el orden correcto, para coser una prenda. En español, inglés y coreano. Thread untangling puzzle game.">';
const final = html.replace('</title>', '</title>\n' + meta);
writeFileSync(process.argv[2], final); console.log(Math.round(html.length / 1024) + ' KB');
