// Recorrido en un navegador: primera vez, decidir, semana, compras, correcciones y ocho días de uso.
// Uso: node pruebas/semana.cjs http://127.0.0.1:8123/   (necesita playwright)
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 390, height: 780 }, locale: 'es', timezoneId: 'America/Guatemala' })).newPage();
  p.setDefaultTimeout(5000);
  const fallas = []; p.on('pageerror', (e) => fallas.push(e.message));
  let T; const hora = (t) => p.clock.setFixedTime(new Date(T = Date.parse(t)));
  const toca = async (s) => { await p.clock.setFixedTime(new Date(T += 1000)); await p.click(s); await p.waitForTimeout(60); };
  const S = () => p.evaluate(() => JSON.parse(localStorage.getItem('hoyhay2')));
  const h1 = () => p.locator('h1').innerText();
  const comprarTodo = async () => { for (;;) { const x = p.locator('.cosa[aria-pressed=false]').first(); if (!(await x.count())) break; await toca(`.cosa[data-v="${await x.getAttribute('data-v')}"]`); } };

  await hora('2026-12-28T16:00:00Z'); await p.goto(process.argv[2]); // lunes, 10 de la mañana
  for (const x of ['caldo_res', 'jocon', 'pollo_frito', 'espagueti', 'carne_asada', 'pepian', 'huevos_arroz']) await toca(`[data-v=${x}]`);
  await p.fill('.agrega input', 'Pollo de mi suegra'); await toca('.agrega button');
  const suya = (await S()).propias[0]; assert.equal(suya.g, 'pollo'); assert.ok((await S()).comidas.includes(suya.id));
  await toca('[data-a=sigue]'); await toca('[data-v=pollo_frito]');
  assert.equal(await p.locator('.opcion').count(), 3);
  const una = (await S()).comidas.length; assert.equal(una, 8);

  // Decidir hoy: lo que falta ya está en la lista.
  await toca('.opciones .opcion'); const plato = (await S()).diario['2026-12-28']; assert.ok(plato);
  await toca('nav [data-v=lista]'); assert.ok(await p.locator('.cosa').count()); await comprarTodo();
  // La semana entera, sin perder lo de hoy, y con más personas falta comprar más.
  await toca('nav [data-v=semana]'); await toca('[data-a=listaSemana]'); assert.equal((await S()).diario['2026-12-28'], plato);
  assert.equal(new Set(Object.values((await S()).diario)).size >= 6, true); await comprarTodo();
  await toca('[data-a=gente][data-v="1"]'); assert.ok(await p.locator('.cosa[aria-pressed=false]').count()); await comprarTodo();
  // Cambiar un día por otro no hace comprar otra vez.
  await toca('nav [data-v=semana]'); await toca('[data-a=cambiar] >> nth=1'); await toca('[data-a=trocar] >> nth=2'); await toca('nav [data-v=lista]');
  assert.equal(await p.locator('.cosa[aria-pressed=false]').count(), 0);

  // Lo que lleva una comida suya entra en la lista.
  await toca('nav [data-v=semana]'); await toca('[data-a=cambiar] >> nth=2'); await toca(`[data-a=poner][data-v=${suya.id}], [data-a=atras]`).catch(() => {});
  if (!Object.values((await S()).diario).includes(suya.id)) throw new Error('no se pudo poner la comida suya');
  await toca(`[data-a=abrir][data-v=${suya.id}]`); await p.fill('[data-f=compra] input', 'pollo, loroco'); await toca('[data-f=compra] button'); await toca('[data-a=atras]');
  await toca('nav [data-v=lista]'); assert.ok(await p.locator('.cosa', { hasText: 'loroco' }).count());
  await p.reload(); assert.ok(await p.locator('.lista').count(), 'recargar se queda en la lista');
  await p.goBack(); await p.waitForTimeout(100);

  // El martes, lo de ayer quedó anotado y se puede corregir.
  await hora('2026-12-29T16:00:00Z'); await p.reload(); await toca('nav [data-v=hoy]'); await toca('nav [data-v=semana]');
  assert.ok(await p.locator('.cuatro button').count() >= 2);
  await toca('.cuatro button'); await toca('[data-a=poner]'); assert.notEqual((await S()).diario['2026-12-28'], plato);

  // De noche se piensa en mañana.
  await hora('2026-12-30T02:30:00Z'); await p.reload(); await toca('nav [data-v=hoy]'); assert.match(await p.locator('.hoyhay').innerText(), /Mañana/);

  // Lo que no compraron y ya pasó se avisa.
  await hora('2027-01-10T16:00:00Z'); await p.reload(); await toca('nav [data-v=lista]'); await toca('nav [data-v=hoy]');

  // Sin plan: ocho días escogiendo la nueva o la suya.
  await hora('2027-01-10T16:00:00Z'); await p.reload(); const vistas = [];
  for (let k = 0; k < 8; k++) {
    await hora(new Date(Date.parse('2027-01-10T16:00:00Z') + k * 864e5).toISOString()); await p.reload();
    if (await p.locator('[data-a=queda]').count()) await toca('[data-a=queda][data-v="1"]');
    assert.match(await h1(), /hoy/); await toca(`.opcion >> nth=${k === 1 ? 2 : 0}`); vistas.push(await h1());
    if (k === 6) { await toca('nav [data-v=lista]'); await toca('.cosa'); await toca('nav [data-v=hoy]'); } // compran una sola cosa
  }
  console.log('ocho días:', vistas.join(' · ')); assert.ok(vistas.every((x, k) => x !== vistas[k + 1] && x !== vistas[k + 2]));
  assert.equal((await S()).comidas.length, 9, 'lo que probaron se quedó');
  await toca('nav [data-v=lista]'); await toca('nav [data-v=hoy]'); assert.ok(await p.locator('[data-a=regresa]').count(), 'pregunta por lo que no compraron'); await toca('[data-a=regresa] >> nth=0');
  assert.deepEqual(fallas, []); console.log('bien'); await b.close();
})().catch((e) => { console.log(e.stack.slice(0, 900)); process.exit(1); });
