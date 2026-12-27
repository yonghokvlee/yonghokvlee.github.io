// Servidor y navegador comunes a las pruebas de pantalla
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import os from 'os';
// Con WWW y CHROME83 las mismas pruebas corren sobre la copia de Android en un navegador viejo:
// WWW=/ruta/copia/ CHROME83=/ruta/chrome node tests/dinero.mjs
const pw = createRequire('/')('playwright').chromium, viejo = process.env.CHROME83; const raiz = process.env.WWW ? path.resolve(process.env.WWW) + '/' : new URL('../www/', import.meta.url).pathname;
export const chromium = { launch: o => pw.launch(viejo ? { ...o, executablePath: viejo, args: ['--headless', '--no-sandbox'] } : o) };
const tipo = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.woff2': 'font/woff2' };
export const srv = http.createServer((q, r) => { const f = path.join(raiz, q.url === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': tipo[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
export const U = `http://localhost:${srv.address().port}/`;
// Playwright no se entera de las descargas de Chrome 83: la página entrega el archivo y aquí se arma el mismo aviso
async function bajadas(p) {
  const espera = [], listas = [], orig = p.waitForEvent.bind(p);
  await p.exposeFunction('__baja', (n, s) => { const f = path.join(fs.mkdtempSync(os.tmpdir() + '/baja-'), 'x'); fs.writeFileSync(f, Buffer.from(s, 'base64')); const d = { suggestedFilename: () => n, path: async () => f, saveAs: async a => fs.copyFileSync(f, a) }; const e = espera.shift(); e ? e(d) : listas.push(d); });
  await p.addInitScript(() => { const m = new Map(), o = URL.createObjectURL; URL.createObjectURL = b => { const u = o.call(URL, b); m.set(u, b); return u; }; const c = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { const b = this.download && m.get(this.href); if (!b) return c.call(this); const r = new FileReader(); r.onload = () => window.__baja(this.download, r.result.split(',')[1] || ''); r.readAsDataURL(b); }; });
  // Lo mismo con el dedo que arrastra (la firma): se manda directo al navegador
  const cd = await p.context().newCDPSession(p); let en = [0, 0], baja = 0; const raton = (type, clickCount = 0) => cd.send('Input.dispatchMouseEvent', { type, x: en[0], y: en[1], button: baja || type === 'mouseReleased' ? 'left' : 'none', buttons: baja, clickCount });
  Object.assign(p.mouse, { move: (x, y) => { en = [x, y]; return raton('mouseMoved'); }, down: () => { baja = 1; return raton('mousePressed', 1); }, up: () => { baja = 0; return raton('mouseReleased', 1); } });
  p.waitForEvent = (e, x) => { if (e !== 'download') return orig(e, x); if (listas.length) return Promise.resolve(listas.shift()); return new Promise((si, no) => { const t = setTimeout(() => { espera.splice(espera.indexOf(f), 1); no(new Error('no llegó la descarga')); }, x?.timeout || 6000), f = d => { clearTimeout(t); si(d); }; espera.push(f); }); };
}
export async function abrir(b, o = {}) {
  const c = await b.newContext({ viewport: { width: o.w || 360, height: o.h || 720 }, locale: o.l || 'es-GT', timezoneId: o.z || 'America/Guatemala', deviceScaleFactor: o.d || 1, hasTouch: true, reducedMotion: 'reduce', acceptDownloads: true }), p = await c.newPage(); if (!o.freno) await c.addInitScript(() => { window.sinFreno = 1; }); /* aquí los toques van más rápido que un dedo */ p.fallas = [];
  // Como en un teléfono lento: lo que se deja «para el próximo instante» llega tarde
  await p.addInitScript(() => { const o = window.setTimeout; window.setTimeout = (f, ms, ...a) => o(f, ms || Math.random() * 50, ...a); });
  if (viejo) await bajadas(p);
  // Guardar el archivo no marca la hoja como enviada: aquí la persona contesta siempre «Ya lo envié». Con o.calla, no contesta
  if (!o.calla) await p.addInitScript(() => document.addEventListener('DOMContentLoaded', () => new MutationObserver(() => { const b = document.querySelector('#aviso button'); if (b && ['Ya lo envié', 'I sent it', '보냈어요'].includes(b.textContent)) b.click(); }).observe(document.querySelector('#aviso') || document.body, { childList: true, subtree: true })));
  p.on('pageerror', e => p.fallas.push('error: ' + e.message)); p.on('console', m => ['error', 'warning'].includes(m.type()) && !/interactive-widget/.test(m.text()) && p.fallas.push(m.text()));
  await p.goto(U); await p.waitForSelector('.barra'); return p;
}
// De la portada a la primera hoja. Deja puesto el nombre y, si se pide, el oficio
export const entrar = async (p, nombre, tipo = 'cot') => { await p.click('[data-a=poner]'); if (nombre) await p.fill('#nombre', nombre); await p.click(`[data-a=nuevo][data-i=${tipo}]`); };
