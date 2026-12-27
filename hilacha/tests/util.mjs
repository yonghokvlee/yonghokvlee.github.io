// Servidor y navegador para las pruebas de pantalla.
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/')('playwright');
const TIPO = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2', webp: 'image/webp', mp3: 'audio/mpeg' };
export async function abrir({ w = 390, h = 844, dpr = 1, lang = 'es-GT', datos = null } = {}) {
  const raiz = new URL('../www/', import.meta.url);
  const srv = createServer(async (q, r) => { try { const f = q.url.split('?')[0].slice(1) || 'index.html'; const b = await readFile(new URL(f, raiz)); r.writeHead(200, { 'content-type': TIPO[f.split('.').pop()] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } });
  await new Promise((s) => srv.listen(0, s)); const url = `http://localhost:${srv.address().port}/`;
  const nav = await chromium.launch(); const ctx = await nav.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, locale: lang, hasTouch: true, isMobile: true });
  if (datos) await ctx.addInitScript((d) => { if (!localStorage.getItem('hebra1')) localStorage.setItem('hebra1', JSON.stringify(d)); }, datos);
  const p = await ctx.newPage(), errores = []; p.on('pageerror', (e) => errores.push(String(e))); p.on('console', (m) => m.type() === 'error' && errores.push(m.text()));
  await p.goto(url); await p.evaluate(() => document.fonts.ready); await p.waitForFunction(() => window.hebra?.lista); await p.waitForTimeout(250);
  return { p, ctx, errores, cerrar: async () => { await nav.close(); srv.close(); } };
}
