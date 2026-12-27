// Dedos sin rumbo: toques, números absurdos y "atrás" al azar. La app no debe fallar ni perder el camino de regreso.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { azar } from '../tests/util.mjs';
const { chromium } = createRequire('/')('playwright'), raiz = new URL('../www/', import.meta.url).pathname, sem = +(process.argv[2] || 1), N = +(process.argv[3] || 250);
const MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
const srv = http.createServer((q, s) => fs.readFile(path.join(raiz, q.url.replace(/\/$/, '/index.html')), (e, b) => { s.writeHead(e ? 404 : 200, { 'content-type': MIME[q.url.split('.').pop()] || 'text/html' }); s.end(b); })).listen(0); await new Promise(r => srv.on('listening', r));
const b = await chromium.launch({ args: ['--disable-3d-apis'] }) /* sin 3D: aquí se prueba el camino, y el probador dibujado por la CPU lo haría lentísimo */; let mal = 0;
await Promise.all(['es-GT', 'en-US', 'ko-KR'].map(async (locale, z) => {
  const R = azar(sem * 31 + z), c = await b.newContext({ viewport: { width: 360, height: 700 }, locale }), g = await c.newPage(), rastro = [], err = [];
  g.on('pageerror', e => err.push(e.message)); g.on('console', m => m.type() === 'error' && err.push(m.text())); await g.goto(`http://127.0.0.1:${srv.address().port}/`);
  for (let i = 0; i < N && !err.length; i++) {
    const r = R(); let q;
    if (r < 0.12) { q = 'atras'; const casa = await g.evaluate(() => ['inicio', 'intro'].includes(document.querySelector('#app').className) && !document.querySelector('#hoja').className); if (!casa) { await g.goBack({ timeout: 1000 }).catch(() => {}); await g.waitForTimeout(40); } if (!g.url().startsWith('http')) { err.push('salió de la app'); break; } }
    else q = await g.evaluate(([a, v]) => { const I = document.querySelector('#hoja input:not([type=file]), .med input'); if (I && a < 0.3) { I.value = ['24', '61', '0', '', '999', 'abc', '5,5', '-3', '<b>x'][Math.floor(v * 9)]; I.dispatchEvent(new Event('input')); return 'escribe ' + I.value; } const B = [...(document.querySelector('#hoja').className ? document.querySelectorAll('#hoja button') : document.querySelectorAll('#app button'))].filter(b => !b.disabled && !['envMolde', 'impMolde', 'pliego', 'envPrueba', 'impPrueba', 'varPliego', 'varDxf'].includes(b.dataset.a) || (v < 0.05 && !b.disabled)); if (!B.length) return 'nada'; const x = B[Math.floor(v * B.length)]; x.click(); return x.dataset.a + ':' + (x.dataset.v || ''); }, [R(), R()]);
    rastro.push(q); await g.waitForTimeout(4);
    if (await g.evaluate(() => /undefined|NaN|\[object/.test(document.body.innerText) || !document.querySelector('#app').innerText.trim())) err.push('texto roto');
  }
  if (err.length) { mal++; console.log(locale, err[0], '←', rastro.slice(-8).join(' > ')); }
}));
console.log(`mono ${sem}: ${mal ? mal + ' con falla' : 'sin fallas'}`); await b.close(); srv.close(); process.exit(mal ? 1 : 0);
