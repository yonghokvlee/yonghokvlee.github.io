// Toca botones al azar, sin pausas, y avisa con el camino completo si algo se rompe: node scripts/toques-al-azar.mjs [segundos] [semilla]
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), W = new URL('../www/', import.meta.url), segundos = +(process.argv[2] || 50), base = +(process.argv[3] || 1);
const TIPO = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png', woff2: 'font/woff2' };
const srv = createServer((q, r) => { try { const f = q.url === '/' ? 'index.html' : q.url.slice(1).split('?')[0]; r.setHeader('content-type', TIPO[f.split('.').pop()] || 'text/plain'); r.end(readFileSync(new URL(f, W))); } catch { r.statusCode = 404; r.end(); } }).listen(0);
const nav = await chromium.launch(), fin = Date.now() + segundos * 1000, vistos = new Map(); let sesiones = 0, toques = 0;
async function sesion(semilla) {
  let z = semilla * 7919 + 1; const azar = () => (z = (z * 16807) % 2147483647) / 2147483647;
  const c = await nav.newContext({ viewport: { width: 390, height: 800 }, locale: ['es-GT', 'en-US', 'ko-KR'][semilla % 3], serviceWorkers: 'block', reducedMotion: semilla % 2 ? 'reduce' : 'no-preference' }), p = await c.newPage(), camino = [];
  const mal = m => { const k = m.split('\n')[0].slice(0, 160); if (!vistos.has(k)) { vistos.set(k, 1); console.log(`FALLO semilla ${semilla}: ${m}\n  camino: ${camino.slice(-12).join(' > ')}`); } else vistos.set(k, vistos.get(k) + 1); };
  p.on('pageerror', e => mal(e.stack)); await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForTimeout(100);
  for (let i = 0; i < 90 && Date.now() < fin; i++) {
    const r = await p.evaluate(([a, b]) => {
      const raiz = document.querySelector('#hoja').className ? document.querySelector('#hoja') : document.body, ls = [...raiz.querySelectorAll('button,input:not([type=checkbox]),input[type=checkbox]')].filter(e => e.offsetParent && !e.disabled), e = ls[Math.floor(a * ls.length)]; if (!e) return null;
      if (e.matches('input[inputmode]')) { e.focus(); e.value = ['', '0', '1', '2.5', '12', '999', 'x'][Math.floor(b * 7)]; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); e.blur(); return `${e.id}=${e.value}`; }
      e.click(); return [e.dataset.a || e.dataset.c || e.className, e.dataset.k, e.dataset.v].filter(Boolean).join(':');
    }, [azar(), azar()]);
    toques++; camino.push(r); if (r === null) mal('pantalla sin botones'); if (azar() < 0.2) await p.waitForTimeout(120); if (azar() < 0.03) { camino.push('(reabrir)'); await p.reload(); }
    const tx = await p.evaluate(() => document.body.innerText.match(/.{0,30}(NaN|undefined|Infinity|\{\d\}).{0,20}/)?.[0]); if (tx) mal('texto roto: ' + tx);
  }
  sesiones++; await c.close();
}
let s = base; await Promise.all([1, 2, 3].map(async () => { while (Date.now() < fin) await sesion(s++); }));
console.log(JSON.stringify({ sesiones, toques, fallos: vistos.size })); await nav.close(); srv.close(); process.exit(vistos.size ? 1 : 0);
