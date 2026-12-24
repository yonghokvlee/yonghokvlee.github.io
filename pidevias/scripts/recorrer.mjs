// Las 34 personas usan la app de verdad en un navegador: todas hacen dos vueltas, y se reparten el examen, la lista para leer, las señales y la guantera.
// Busca errores, textos cortados, botones chicos y cosas tapadas. Uso: node scripts/recorrer.mjs [nombres separados por coma] (necesita dist/)
import { createRequire } from 'node:module';
import { azar } from '../src/motor.ts';
import { PERSONAS } from './personas.mjs';
import { servir } from './servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), srv = await servir('dist'), nav = await chromium.launch(), malo = new Map(), tiempos = [], t0 = Date.now();
const mirar = (p) => p.evaluate(() => {
  const w = document.documentElement.clientWidth, h = innerHeight, x = [];
  if (document.documentElement.scrollWidth > w + 1) x.push('se sale a los lados');
  for (const e of document.querySelectorAll('[role=button],[role=radio]')) { const r = e.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > h) continue; if (Math.min(r.width, r.height) < (e.dataset.testid?.startsWith('auto') ? 34 : 40)) x.push(`chico: ${e.dataset.testid} ${Math.round(r.width)}x${Math.round(r.height)}`); if (!e.dataset.testid?.startsWith('auto') && (r.left < -1 || r.right > w + 1)) x.push(`cortado: ${e.dataset.testid}`); }
  for (const e of document.querySelectorAll('div[dir=auto]')) if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflow === 'hidden' && e.clientWidth) x.push(`texto cortado: ${e.textContent.slice(0, 40)}`);
  const s = document.querySelector('[data-testid=seguir]'); if (s) { const r = s.getBoundingClientRect(); if (r.bottom > h + 1) x.push('seguir fuera de la pantalla'); }
  return x;
});
async function una(p, k) {
  const r = azar(k + 5), c = await nav.newContext({ viewport: { width: p.pantalla[0], height: p.pantalla[1] - 24 }, locale: { es: 'es-GT', en: 'en-US', ko: 'ko-KR' }[p.idioma], reducedMotion: 'reduce' }), g = await c.newPage(), t = (id) => g.locator(`[data-testid="${id}"]`);
  const nota = async (d) => { for (const x of await mirar(g)) malo.set(`${d}: ${x}`, [...(malo.get(`${d}: ${x}`) ?? []), p.nombre]); };
  g.setDefaultTimeout(6000);   g.on('pageerror', (e) => malo.set(`error: ${e.message}`, [p.nombre])); g.on('console', (m) => m.type() === 'error' && malo.set(`consola: ${m.text().slice(0, 120)}`, [p.nombre]));
  const quieta = () => g.waitForFunction(() => { const b = document.querySelector('[data-testid=seguir]')?.getBoundingClientRect(), q = window.__y === b?.top; window.__y = b?.top; return q && b && b.bottom <= innerHeight + 1; }, null, { polling: 90, timeout: 4000 }).catch(() => {});
  const contesta = async () => { for (const pre of ['auto-', 'lugar-', 'op-']) { const n = await g.locator(`[data-testid^="${pre}"]`).count(); if (n) { const x = g.locator(`[data-testid^="${pre}"]`).nth(Math.floor(r() * n)); if (pre === 'auto-') { await g.waitForTimeout(550); const b = await x.boundingBox(); await g.mouse.click(b.x + b.width / 2, b.y + b.height / 2); } else await x.click(); return pre; } } if (await t('velocimetro').count()) { const b = await t('velocimetro').boundingBox(); await t('velocimetro').click({ position: { x: b.width * (0.15 + 0.7 * r()), y: b.height * 0.35 } }); if (await t('poner').count()) await t('poner').click(); return 'velo'; } };
  const vuelta = async (d) => { for (let n = 0; n < 20 && !(await t('fin').count()); n++) { if (!(await t('seguir').count())) await nota(`${d} pregunta`); const f = (await t('seguir').count()) ? 'cruce' : await contesta(); await t('seguir').waitFor(); await quieta(); await nota(`${d} ${f} explicación`); await t('seguir').click(); await g.waitForTimeout(40); } await nota(`${d} fin`); };
  const a = Date.now(); await g.goto(srv.url); await t('empezar').waitFor(); await nota('portada'); await t('empezar').click(); await t(`lic-${p.lic}`).waitFor(); await nota('escoger licencia'); await t(`lic-${p.lic}`).click(); await t('memorizadas').waitFor(); await nota('inicio nuevo'); await t('arrancar').click();
  await t('seguir').or(g.locator('[data-testid^="op-"]').first()).first().waitFor(); await contesta(); await t('seguir').waitFor(); tiempos.push(Date.now() - a);
  await vuelta('vuelta 1'); await t('listo').click(); await g.waitForTimeout(100); await nota('inicio');
  if (k % 3 === 0) { await t('ir-examen').click(); await nota('antes del examen'); await t('examen-ir').click(); for (let n = 0; n < 50; n++) { await contesta(); await nota('examen'); await t('seguir').click(); } await t('nota-examen').waitFor(); await nota('resultado'); await t('listo').click(); await t('arrancar').waitFor(); }
  if (k % 3 === 1) { await t('ir-lista').click(); await g.waitForTimeout(200); await nota('lista'); await t('tapar').click(); await t('destapar').first().click(); await t('ver-faltan').click(); await g.waitForTimeout(80); await nota('lista tapada'); await g.mouse.move(180, 500); for (let n = 0; n < 12; n++) { await g.mouse.wheel(0, 2500); await g.waitForTimeout(60); if (n % 4 === 3) await nota('lista abajo'); } await t('atras').click(); await g.locator('[data-testid^="tema-"]').nth(k % 8).click(); await nota('un tema'); await t('practicar').click(); await vuelta('vuelta de un tema'); await t('listo').click(); }
  if (k % 3 === 2) { await t('tema-vertical').click(); await t('ir-senales').click(); await nota('señales'); await t('senal-ganado').click(); await nota('señal abierta'); await t('atras').click(); await t('atras').click();
  await t('ir-guantera').click(); await nota('guantera'); for (const x of ['multas', 'choque', 'dia', 'milic']) { await t(`hoja-${x}`).click(); await g.waitForTimeout(40); await nota(x); if (x === 'multas') { await t('buscar').fill({ es: 'semaforo', en: 'helmet', ko: '헬멧' }[p.idioma]); if (!(await t('multa').count())) malo.set('multas: no encuentra', [p.nombre]); } await t('atras').click(); }
  await t('atras').click(); await t('ajustes').click(); await nota('ajustes'); for (const x of ['ir-privacidad', 'ir-licencias']) { await t(x).click(); await nota(x); await t('atras').click(); } await t('atras').click(); }
  await t('arrancar').click(); await t('salir').waitFor(); await vuelta('vuelta 2');
  await g.reload(); await t('memorizadas').waitFor(); await c.close();
}
const solo = process.argv[2]?.split(','), cola = PERSONAS.map((p, k) => [p, k]).filter(([p]) => !solo || solo.includes(p.nombre)); await Promise.all(Array.from({ length: 8 }, async () => { for (let x; (x = cola.shift()); ) await una(...x).catch((e) => malo.set(`${x[0].nombre}: ${e.message.split('\n').slice(0, 14).join(' ')}`, [x[0].nombre])); }));
await nav.close(); srv.cerrar(); tiempos.sort((a, b) => a - b);
console.log(`${PERSONAS.length} personas, ${((Date.now() - t0) / 1000).toFixed(0)} s. De abrir a la primera respuesta corregida: ${tiempos[tiempos.length >> 1]} ms (toque inmediato)`);
for (const [m, q] of malo) console.log('MAL', m, `(${q.length}: ${[...new Set(q)].slice(0, 4).join(', ')})`); if (!malo.size) console.log('Sin problemas'); process.exit(malo.size ? 1 : 0);
