// El encabezado no crece con la letra del sistema (maxFontSizeMultiplier en App.tsx), así que aquí tampoco.
// ¿Se sigue viendo bien en teléfonos chicos, con letra grande y en los tres idiomas?
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { servir } from './servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
mkdirSync('pruebas', { recursive: true });
const srv = await servir('dist'), nav = await chromium.launch(), casos = [], filas = [];
for (const [an, al] of [[320, 568], [360, 640], [360, 740], [412, 850]]) for (const i of ['es', 'en', 'ko']) for (const letra of [1, 1.3]) casos.push({ an, al, i, letra });
const uno = async ({ an, al, i, letra }) => {
  const c = await nav.newContext({ reducedMotion: 'reduce', viewport: { width: an, height: al } }); await c.route((u) => u.hostname !== '127.0.0.1', (r) => r.abort());
  await c.addInitScript((d) => localStorage.setItem('finde:prefs', JSON.stringify(d)), { idioma: i, edad: 3, zona: 'Zona 10', siesta: '13-15', gratis: false, guardados: [] });
  const p = await c.newPage(); await p.clock.setFixedTime(new Date('2026-12-26T09:00:00-06:00')); await p.goto(srv.url); await p.getByTestId('listo').waitFor();
  // Con letra grande la app esconde la línea «qué van a hacer»; en la web no hay escala del sistema, así que se quita aquí.
  if (letra > 1.15) await p.evaluate(() => document.querySelectorAll('[data-testid^="gancho-"]').forEach((y) => y.remove()));
  if (letra !== 1) await p.evaluate((k) => document.querySelectorAll('[dir=auto]').forEach((x) => { if (x.parentElement.closest('[dir=auto],[data-testid=cabeza]')) return; for (const y of [x, ...x.querySelectorAll('[dir=auto]')]) { const s = getComputedStyle(y), f = parseFloat(s.fontSize), l = parseFloat(s.lineHeight); y.dataset.f = f * k; y.dataset.l = l * k; } }) || document.querySelectorAll('[data-f]').forEach((y) => { y.style.fontSize = y.dataset.f + 'px'; y.style.lineHeight = y.dataset.l + 'px'; }), letra);
  await p.waitForTimeout(80);
  const m = await p.evaluate(() => {
    const cs = [...document.querySelectorAll('[data-testid^="pick-"]')], corta = [];
    for (const t of document.querySelectorAll('[dir=auto]')) { const r = t.getBoundingClientRect(); if (!r.width) continue; if (t.scrollWidth > t.clientWidth + 1 && getComputedStyle(t).overflowX !== 'visible') corta.push(t.textContent); }
    // etiquetas recortadas por su contenedor
    for (const t of document.querySelectorAll('[data-testid^="pick-"] [dir=auto]')) { const q = t.parentElement, r = t.getBoundingClientRect(), z = q.getBoundingClientRect(); if (getComputedStyle(q).overflowY === 'hidden' && r.bottom > z.bottom + 1) corta.push('alto: ' + t.textContent); }
    // botones que saltan a otra línea
    const salta = cs.filter((x) => { const b = x.querySelector('[data-testid^="fuente-"]').getBoundingClientRect(), h = x.querySelector('[data-testid^="guardar-"]').getBoundingClientRect(); return h.top > b.bottom - 4; }).length;
    return { salta, enteras: cs.filter((x) => x.getBoundingClientRect().bottom <= (document.querySelector('[data-testid=barra]')?.getBoundingClientRect().top ?? innerHeight)).length, titulos: cs.filter((x) => x.querySelector('[dir=auto]').getBoundingClientRect().bottom + 24 <= (document.querySelector('[data-testid=barra]')?.getBoundingClientRect().top ?? innerHeight)).length, desborde: document.documentElement.scrollWidth > innerWidth, corta: [...new Set(corta)] };
  });
  if (letra === 1.3 && an === 360 && al === 640) await p.screenshot({ path: `pruebas/letra-${i}.png` });
  await c.close(); filas.push({ an, al, i, letra, ...m });
};
let n = 0; await Promise.all(Array.from({ length: 4 }, async () => { while (n < casos.length) await uno(casos[n++]); }));
await nav.close(); srv.cerrar();
// Nota: 60 por ver título y hora de los tres sin deslizar, 40 por no cortar textos, no desbordar y tener los botones en una línea.
const nota = filas.reduce((a, f) => a + 60 * f.titulos / 3 + (f.corta.length || f.desborde || f.salta ? 0 : 40), 0) / filas.length;
console.log('PANTALLAS', nota.toFixed(1), '/ 100'); const orden = (f) => f.an * 1e4 + f.al + f.letra;
for (const f of filas.sort((a, b) => orden(a) - orden(b)).filter((f) => f.titulos < 3 || f.corta.length || f.desborde || f.salta)) console.log(`${f.an}x${f.al} ${f.i} x${f.letra}: ${f.titulos}/3 títulos, ${f.enteras}/3 enteras${f.desborde ? ', DESBORDA' : ''}${f.salta ? `, botones en 2 líneas: ${f.salta}` : ''}${f.corta.length ? ', corta: ' + f.corta.join(' | ') : ''}`);
