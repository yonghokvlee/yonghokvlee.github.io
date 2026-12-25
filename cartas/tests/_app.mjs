// Abre la app de verdad en Chromium. Lo usan pantalla, meses y mono.
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import * as M from '../www/js/motor.js';
const { chromium } = createRequire('/')('playwright'), raiz = new URL('../www/', import.meta.url).pathname, tp = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
export const srv = http.createServer((q, r) => { const u = q.url.split('?')[0], f = path.join(raiz, u === '/' ? 'index.html' : u); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': tp[path.extname(f)] || 'x/y' }); r.end(d); }); }).listen(0);
export const U = `http://localhost:${srv.address().port}/tests.html`, b = await chromium.launch(), cierra = async n => { await b.close(); srv.close(); process.exit(n); };
export const cont = {}; for (const l of ['es', 'en', 'ko']) cont[l] = M.leer((await import(`../www/js/tests-${l}.js`)).default, { ...await import(`../www/js/mas-${l}.js`), ...await import(`../www/js/hondo-${l}.js`) }, l);
export async function pagina(p, t, mal) {
  const c = await b.newContext({ viewport: { width: p.px[0], height: p.px[1] }, locale: p.ig, timezoneId: 'America/Guatemala', reducedMotion: 'reduce' }), g = await c.newPage(); c.setDefaultTimeout(5000);
  g.on('pageerror', e => mal(p.n + ': ' + e.message)); g.on('console', m => m.type() === 'error' && mal(p.n + ': ' + m.text())); await g.clock.install({ time: t });
  await g.addInitScript(() => { window.wa = []; window.open = u => { wa.push(u); return null; }; HTMLAnchorElement.prototype.click = function () { window.lam = this.href.length; }; }); const ir = g.goto.bind(g); g.goto = async (u, o) => { const r = await ir(u, o); await g.waitForSelector('#app > *'); if (!g.quieta && await g.locator('.v-intro').count()) await g.click('.barra [data-a=entrar]'); return r; }; return g;
}
export const gum = r => -Math.log(-Math.log(r() * .998 + .001));
// A cada quien le jala un personaje por test: es el mismo siempre, y escoge casi siempre lo que ese personaje haría.
export const suyo = (p, id) => Math.floor(M.rng('yo|' + p.n + id)() * (M.RES[id] || 6));
export const escoge = (p, t, q, r) => { const y = suyo(p, t.id), jala = i => { const v = t.q[q].v[i]; return t.ejes ? v < 0 === !!(y >> (t.ejes.length - 1 - t.q[q].eje) & 1) : v === y; }; let m = -9, k = 0; for (let i = 0; i < 4; i++) { const u = (jala(i) ? 2 : 0) + gum(r); if (u > m) { m = u; k = i; } } return k; };
