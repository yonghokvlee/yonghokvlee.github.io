// ¿Qué tan simple es? Palabras, botones y largo de la pantalla de inicio.
import { createRequire } from 'node:module';
import { servir } from './servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const srv = await servir('dist'), nav = await chromium.launch(), filas = [];
await Promise.all([['2026-12-26', 3], ['2026-12-28', 1], ['2027-01-12', 5], ['2027-01-16', 8]].map(async ([f, edad]) => {
  const c = await nav.newContext({ reducedMotion: 'reduce', viewport: { width: 360, height: 740 } }); await c.route((u) => u.hostname !== '127.0.0.1', (r) => r.abort());
  await c.addInitScript((edad) => localStorage.setItem('finde:prefs', JSON.stringify({ idioma: 'es', edad, zona: 'Zona 10', guardados: [] })), edad);
  const p = await c.newPage(); await p.clock.setFixedTime(new Date(`${f}T09:00:00-06:00`)); await p.goto(srv.url); await p.getByTestId('listo').waitFor(); await p.waitForTimeout(200);
  filas.push({ fecha: f, edad, ...(await p.evaluate(() => {
    const ve = (x) => { const r = x.getBoundingClientRect(); return r.width && r.top < innerHeight && r.bottom > 0 && r.left < innerWidth; }, hojas = [...document.querySelectorAll('[dir=auto]')].filter((x) => !x.parentElement.closest('[dir=auto]'));
    const pal = (l) => l.map((x) => x.textContent.trim().split(/\s+/).length).reduce((a, b) => a + b, 0), largo = Math.max(...[...document.querySelectorAll('div')].map((x) => x.scrollHeight));
    return { palabrasALaVista: pal(hojas.filter(ve)), palabrasEnTotal: pal(hojas), botonesALaVista: [...document.querySelectorAll('[role=button]')].filter(ve).length, pantallasDeLargo: +(largo / innerHeight).toFixed(1) };
  })) }); await c.close();
}));
await nav.close(); srv.cerrar(); const m = (k) => +(filas.reduce((a, x) => a + x[k], 0) / filas.length).toFixed(1);
console.log('SENCILLO', JSON.stringify(Object.fromEntries(['palabrasALaVista', 'palabrasEnTotal', 'botonesALaVista', 'pantallasDeLargo'].map((k) => [k, m(k)]))));
