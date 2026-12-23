// Servidor y navegador comunes a las pruebas de pantalla
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
export const { chromium } = createRequire('/')('playwright'); const raiz = new URL('../www/', import.meta.url).pathname;
const tipo = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.woff2': 'font/woff2' };
export const srv = http.createServer((q, r) => { const f = path.join(raiz, q.url === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': tipo[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
export const U = `http://localhost:${srv.address().port}/`;
export async function abrir(b, o = {}) {
  const c = await b.newContext({ viewport: { width: o.w || 360, height: o.h || 720 }, locale: o.l || 'es-GT', timezoneId: 'America/Guatemala', deviceScaleFactor: o.d || 1, hasTouch: true, reducedMotion: 'reduce', acceptDownloads: true }), p = await c.newPage(); p.fallas = [];
  // Como en un teléfono lento: lo que se deja «para el próximo instante» llega tarde
  await p.addInitScript(() => { const o = window.setTimeout; window.setTimeout = (f, ms, ...a) => o(f, ms || Math.random() * 50, ...a); });
  p.on('pageerror', e => p.fallas.push('error: ' + e.message)); p.on('console', m => ['error', 'warning'].includes(m.type()) && p.fallas.push(m.text()));
  await p.goto(U); await p.waitForSelector('.barra'); return p;
}
// De la portada a la primera hoja, saltando la presentación
export const entrar = async (p, nombre, of) => { await p.click('[data-a=intro]'); await p.click('[data-a=poner]'); if (nombre) await p.fill('#nombre', nombre); await p.click('[data-a=aoficio]'); if (of) await p.click(`[data-a=oficio][data-i=${of}]`); };
