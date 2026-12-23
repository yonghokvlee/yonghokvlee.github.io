// Lo que la simulación no cubre: actualización en línea, descarga rota, datos viejos, corregir un precio y volver a abrir.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { entrar, servir } from '../scripts/servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const base = JSON.parse(readFileSync('datos/precios.json', 'utf8')), srv = await servir('dist'), nav = await chromium.launch();
const abrir = async (cuerpo, cuando = '2026-12-23T11:00:00-06:00') => {
  const c = await nav.newContext({ reducedMotion: 'reduce', locale: 'es-GT', viewport: { width: 360, height: 740 } }), p = await c.newPage();
  await c.route((u) => u.hostname !== '127.0.0.1', (r) => (cuerpo === null ? r.abort() : r.fulfill({ body: cuerpo, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' } })));
  await p.clock.setFixedTime(new Date(cuando)); await p.goto(srv.url); await entrar(p); await p.waitForTimeout(150);
  return { c, p, texto: (s) => p.getByTestId(s).textContent(), marcar: async (n) => { for (const k of n) await p.getByTestId(`t-${k}`).click(); } };
};
const nuevo = structuredClone(base); nuevo.actualizado = '2099-01-01T00:00-06:00'; nuevo.capital['2026-12-28'] = [30.49, 27.5, 34];
let a = await abrir(JSON.stringify(nuevo), '2026-12-28T12:00:00-06:00');
assert.match(await a.texto('semana-cambio'), /^Q24\.00 más/); assert.match(await a.texto('semana-fecha'), /28 dic/); assert.match(await a.texto('semana-tanque'), /semana pasada.*\+Q2\.00/);
await a.c.close();
for (const roto of [null, '<html>', '{"version":1}']) { a = await abrir(roto); assert.match(await a.texto('semana-precio'), /^Q\d\d\.\d\d$/); await a.c.close(); }
a = await abrir(null, '2027-02-01T12:00:00-06:00'); assert.match(await a.texto('semana-tanque'), /hace \d+ días/); assert.match(await a.texto('semana-cambio'), /Sin precio nuevo/); await a.marcar('2850'); await a.p.getByTestId('primera-a').click(); await a.p.getByTestId('sin-datos').waitFor(); await a.c.close();
a = await abrir(null);
await a.marcar('8240'); await a.p.getByTestId('raro').waitFor(); await a.p.getByTestId('corregir').click();
await a.marcar('284'); await a.p.getByTestId('t-borrar').click(); await a.marcar('99'); await a.p.getByTestId('primera-a').click(); await a.p.getByTestId('respuesta').waitFor(); assert.equal(await a.texto('visor'), 'Q28.99');
await a.p.getByTestId('otro').click(); assert.equal(await a.p.getByTestId('visor').count(), 0); await a.p.getByTestId('t-0').waitFor();
await a.p.getByTestId('abrir-lugar').click(); await a.p.getByTestId('mas').click(); await a.p.getByTestId('buscar').fill('xela'); await a.p.getByTestId('mun-Quetzaltenango-Quetzaltenango').click();
await a.p.getByTestId('abrir-lugar').click(); await a.p.getByTestId('idioma-ko').click(); await a.p.getByTestId('cerrar').click(); await a.p.reload(); await entrar(a.p);
const cuerpo = await a.p.evaluate(() => document.body.innerText); assert.match(cuerpo, /Quetzaltenango/); assert.match(cuerpo, /13갤런/); assert.equal(await a.p.getByTestId('donde').count(), 0);
await a.marcar('285'); await a.p.getByTestId('t-ok').click(); assert.equal(await a.texto('visor'), 'Q28.50'); assert.equal(await a.p.getByTestId('aviso').count(), 0); await a.c.close();
a = await abrir(null, '2026-12-28T09:00:00-06:00'); await a.marcar('2850'); await a.p.getByTestId('primera-a').click(); assert.match(await a.texto('aviso'), /aproximado/);
await a.c.close();
// Anotar una carga, corregirla, borrarla y deshacer; la gráfica y la calculadora
a = await abrir(null); await a.p.getByTestId('ir-cargas').click(); await a.p.getByTestId('ir-a-revisar').click(); await a.marcar('2850'); await a.p.getByTestId('primera-a').click(); await a.p.getByTestId('anotar').click(); await a.p.getByTestId('ver-cargas').click();
assert.equal(await a.texto('mes-total'), 'Q342.00'); await a.p.getByTestId('carga-0').click(); await a.p.getByTestId('gal-menos').click(); assert.equal(await a.texto('mes-total'), 'Q327.75');
await a.p.reload(); await entrar(a.p); await a.p.getByTestId('ir-cargas').click(); assert.equal(await a.texto('mes-total'), 'Q327.75'); await a.p.getByTestId('carga-0').click(); await a.p.getByTestId('quitar').click(); await a.p.getByTestId('deshacer').click(); assert.equal(await a.texto('mes-total'), 'Q327.75');
await a.p.getByTestId('ir-precios').click(); assert.match(await a.texto('grafica-fecha'), /21 dic/); const g = await a.p.getByTestId('grafica-toque').boundingBox(); await a.p.mouse.click(g.x + 1, g.y + 60); assert.match(await a.texto('grafica-fecha'), /22 dic 2025/); assert.equal(await a.p.locator('[data-testid^=estacion-]').count(), 5);
await a.p.getByTestId('ir-calcular').click(); await a.p.getByTestId('calc-precio').fill('25'); await a.p.getByTestId('calc-dinero').fill('200'); await a.p.getByTestId('calc-rinde').fill('40'); await a.p.getByTestId('calc-viaje').fill('80'); assert.match(await a.texto('calc-galones'), /^8\.00/); assert.match(await a.texto('calc-km'), /320/); assert.equal(await a.texto('calc-costo'), 'Q50.00'); await a.c.close();
// Adivinar, y al salir el informe siguiente ver el resultado una sola vez
{ const c = await nav.newContext({ reducedMotion: 'reduce', locale: 'es-GT', viewport: { width: 360, height: 740 } }), p = await c.newPage(); let cuerpo = null; await c.route((u) => u.hostname !== '127.0.0.1', (r) => (cuerpo ? r.fulfill({ body: cuerpo, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' } }) : r.abort()));
  await p.clock.setFixedTime(new Date('2026-12-23T11:00:00-06:00')); await p.goto(srv.url); await entrar(p); await p.getByTestId('ir-precios').click(); await p.getByTestId('adivina-baja').click(); await p.getByTestId('adivina-sube').click(); assert.match(await p.getByTestId('adivina-estado').textContent(), /sube/);
  cuerpo = JSON.stringify(nuevo); await p.clock.setFixedTime(new Date('2026-12-28T18:00:00-06:00')); await p.reload(); await entrar(p); await p.getByTestId('hay-nuevo').waitFor(); await p.getByTestId('ir-precios').click(); assert.match(await p.getByTestId('resultado').textContent(), /Le atinaste.*subió Q2\.00/); assert.match(await p.getByTestId('marcador').textContent(), /1 de 1/);
  await p.getByTestId('ir-calcular').click(); assert.equal(await p.getByTestId('hay-nuevo').count(), 0); await p.getByTestId('ir-precios').click(); assert.equal(await p.getByTestId('resultado').count(), 0); await c.close(); }
// Las láminas salen solo la primera vez, cambian de idioma y no vuelven
{ const c = await nav.newContext({ reducedMotion: 'reduce', locale: 'es-GT', viewport: { width: 360, height: 740 } }), p = await c.newPage(); await c.route((u) => u.hostname !== '127.0.0.1', (r) => r.abort());
  await p.goto(srv.url); await p.getByTestId('intro').waitFor(); await p.getByTestId('idioma-ko').click(); await p.getByTestId('intro-sigue').click(); assert.match(await p.getByTestId('intro').textContent(), /시작하기/); await p.getByTestId('intro-sigue').click(); await p.getByTestId('listo').waitFor();
  await p.reload(); await p.getByTestId('listo').waitFor(); assert.equal(await p.getByTestId('intro').count(), 0); await c.close(); }
await nav.close(); srv.cerrar(); console.log('e2e: bien');
