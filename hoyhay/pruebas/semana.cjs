// Recorrido en un navegador: semana, compras, cambio de plato y de personas.
// Uso: node pruebas/semana.cjs http://127.0.0.1:8123/   (necesita playwright)
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 390, height: 780 }, locale: 'es', timezoneId: 'America/Guatemala' })).newPage();
  p.setDefaultTimeout(5000);
  const fallas = []; p.on('pageerror', (e) => fallas.push(e.message));
  let T; const hora = (t) => p.clock.setFixedTime(new Date(T = Date.parse(t)));
  const toca = async (s) => { await p.clock.setFixedTime(new Date(T += 1000)); await p.click(s); await p.waitForTimeout(60); };
  const S = () => p.evaluate(() => JSON.parse(localStorage.getItem('hoyhay1')));
  const fila = async (n) => (await p.locator('.cosa', { hasText: n }).allInnerTexts()).join('|');

  await hora('2026-12-27T17:00:00Z'); await p.goto(process.argv[2]); // domingo, 11 de la mañana
  await toca('[data-v=huevo]'); await toca('[data-v=tortilla]');
  await toca('nav [data-v=semana]'); await toca('[data-a=listaSemana]');
  assert.match(await fila('huevos'), /\d/, 'la semana pide todo, también lo que hoy hay en casa');

  // Comprar todo y pasar a 6 personas: tiene que pedir el resto.
  for (;;) { const x = p.locator('.cosa[aria-pressed=false]').first(); if (!(await x.count())) break; await toca(`.cosa[data-v="${await x.getAttribute('data-v')}"]`); }
  await toca('nav [data-v=semana]'); await toca('[data-a=abrir] >> nth=2'); await toca('[data-a=gente][data-v="1"]'); await toca('[data-a=gente][data-v="1"]');
  await toca('[data-a=atras]'); await toca('nav [data-v=lista]');
  assert.ok(await p.locator('.cosa[aria-pressed=false]').count(), 'con más personas falta comprar más');

  // Lunes: hoy es lo planeado, y ver otra receta no cambia el plan.
  await hora('2026-12-28T16:00:00Z'); await p.reload(); await toca('nav [data-v=hoy]');
  const plan = (await S()).plan['2026-12-28'];
  assert.equal((await S()).vistos['2026-12-28a'], plan);
  await toca('[data-a=otra]'); await toca('[data-a=elegir]'); await toca('[data-a=atras]');
  assert.equal((await S()).plan['2026-12-28'], plan, 'ver no es elegir');

  // Con todo comprado, cambiar dos días entre sí no pide nada nuevo.
  await toca('nav [data-v=lista]');
  for (;;) { const x = p.locator('.cosa[aria-pressed=false]').first(); if (!(await x.count())) break; await toca(`.cosa[data-v="${await x.getAttribute('data-v')}"]`); }
  await toca('nav [data-v=semana]'); await toca('[data-a=cambiar] >> nth=1'); await toca('[data-a=trocar] >> nth=2'); await toca('nav [data-v=lista]');
  assert.equal(await p.locator('.cosa[aria-pressed=false]').count(), 0, 'trocar días no hace comprar otra vez');

  // Cocinar y decir "no" no cambia lo de hoy ni agrega compras.
  await toca('nav [data-v=hoy]'); const deHoy = await p.locator('h1').innerText();
  await toca('[data-a=elegir]'); await toca('[data-a=listo]'); await toca('[data-a=gusto][data-v="0"]');
  assert.equal((await S()).plan['2026-12-28'], plan); await toca('nav [data-v=lista]');
  assert.equal(await p.locator('.cosa[aria-pressed=false]').count(), 0, `rechazar ${deHoy} no agrega compras`);

  // Atrás desde la lista vuelve a Hoy; recargar en la lista se queda en la lista.
  await toca('nav [data-v=lista]'); await p.reload(); assert.ok(await p.locator('.lista').count());
  await p.goBack(); await p.waitForTimeout(100); assert.ok(await p.locator('.casa').count(), 'atrás vuelve a Hoy');

  // Domingo en la noche la semana empieza el lunes.
  await hora('2026-12-28T01:00:00Z'); await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); await p.reload();
  await toca('nav [data-v=semana]'); assert.match(await p.locator('.dia small').first().innerText(), /Mañana/i);

  // Diez días con lo mismo en casa: ideas distintas.
  await toca('nav [data-v=hoy]'); for (const x of ['huevo', 'frijol', 'tortilla']) await toca(`.casa [data-v=${x}]`);
  const d = [];
  for (let k = 0; k < 10; k++) { await hora(new Date(Date.parse('2026-12-29T13:00:00Z') + k * 864e5).toISOString()); await p.reload(); d.push(await p.locator('h1').innerText()); }
  console.log('desayunos:', d.join(' · '));
  assert.ok(new Set(d).size >= 5); assert.ok(d.every((x, k) => x !== d[k + 1]));
  assert.deepEqual(fallas, []); console.log('bien'); await b.close();
})().catch((e) => { console.log(e.message); process.exit(1); });
