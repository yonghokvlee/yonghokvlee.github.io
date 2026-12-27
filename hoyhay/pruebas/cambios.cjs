// Cambiar, borrar, deshacer y contar: lo que falló en las pruebas con personas virtuales.
// Uso: node pruebas/cambios.cjs http://127.0.0.1:8123/   (necesita playwright)
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch(), fallas = [];
  const casa = async (comidas) => {
    const p = await (await b.newContext({ viewport: { width: 360, height: 680 }, locale: 'es', timezoneId: 'America/Guatemala' })).newPage(); p.setDefaultTimeout(4000); p.on('pageerror', (e) => fallas.push(e.message));
    let T = Date.parse('2026-12-29T16:00:00Z'); await p.clock.setFixedTime(new Date(T)); await p.goto(process.argv[2]);
    const o = { p, toca: async (s) => { await p.clock.setFixedTime(new Date(T += 1000)); await p.click(s); await p.waitForTimeout(70); }, S: () => p.evaluate(() => JSON.parse(localStorage.getItem('hoyhay2'))),
      pasa: async (h) => { T += h * 36e5; await p.clock.setFixedTime(new Date(T)); await p.reload(); }, texto: (s) => p.locator(s).first().innerText(), escribe: async (f, x) => { await p.fill(`[data-f=${f}] input`, x); await o.toca(`[data-f=${f}] button`); } };
    for (const x of comidas) await o.toca(`[data-v=${x}]`); await o.toca('[data-a=sigue]'); await o.toca(`[data-v=${comidas[0]}]`); return o;
  };
  // Lo que quedó de ayer es solo de hoy: al cambiarlo por otro día, hay que comprar lo del otro.
  let { p, toca, S, pasa, texto, escribe } = await casa(['caldo_res', 'pollo_crema', 'lentejas', 'espagueti']);
  await toca('.opcion'); const ayer = (await S()).diario['2026-12-29']; await pasa(24); await toca('[data-a=sobras]'); assert.match(await texto('.lleva'), /quedó de ayer/);
  await toca('[data-a=cambiarla]'); await toca('[data-a=trocar] >> nth=1'); assert.match(await texto('.lleva'), /Hay que comprar/);
  assert.equal(Object.entries((await S()).diario).filter(([d, x]) => d > '2026-12-29' && x === ayer).length, 0);
  // La semana entra a la lista y se puede deshacer; lo marcado se va con su plato.
  await toca('nav [data-v=semana]'); await toca('[data-a=listaSemana]'); await toca('[data-a=deshacer]'); assert.equal((await S()).pedidos.length, 1);
  await toca('nav [data-v=semana]'); await toca('[data-a=listaSemana]'); await toca('nav [data-v=semana]'); await toca('.dia button >> nth=2'); await toca('.cosa');
  const con = async () => { const s = await S(), q = s.pedidos.find((x) => x.fuera.length); return [q && s.diario[q.d], q?.d]; }, a1 = await con();
  await toca('[data-a=atras]'); await toca('[data-a=cambiar] >> nth=1'); await toca('[data-a=trocar] >> nth=3'); const a2 = await con(); assert.equal(a2[0], a1[0]); assert.notEqual(a2[1], a1[1]);
  // Quitar una comida mueve solo su día, y no vuelve como sugerencia.
  ({ p, toca, S, pasa, texto, escribe } = await casa(['caldo_res', 'pollo_crema', 'lentejas', 'espagueti', 'pollo_frito', 'carne_asada']));
  await toca('nav [data-v=semana]'); const x1 = (await S()).plan; await toca('nav [data-v=hoy]'); await toca('[data-a=nuestras]'); await toca('[data-a=nuestra][data-v=pollo_frito]');
  await p.fill('[data-f=suya] input', 'Ceviche'); await toca('[data-a=sigue]'); assert.equal((await S()).propias.length, 1, 'Listo guarda lo que estaban escribiendo');
  await toca('nav [data-v=semana]'); const x2 = (await S()).plan; assert.ok(Object.keys(x1).filter((d) => x1[d] !== x2[d]).length <= 2); assert.ok(!Object.values(x2).includes('pollo_frito'));
  // Una comida suya: se guarda al escribir, no se repite el nombre, y borrarla no toca lo que ya comieron.
  const id = (await S()).propias[0].id; await toca('nav [data-v=hoy]'); await toca('.opcion >> nth=1'); await toca('[data-a=cambiarla]'); await toca('[data-a=deEse][data-v=pescado]'); await toca(`[data-a=poner][data-v=${id}]`); await toca(`[data-a=abrir][data-v=${id}]`);
  await p.fill('[data-f=compra] input', 'harina, pata de res 3 libras, crema, 1,5 libras de pollo'); await toca('[data-a=deQue][data-v=res]'); assert.equal((await S()).propias[0].compra.length, 4);
  await escribe('nombre', 'Pizza'); assert.equal((await S()).propias[0].n, 'Ceviche'); await toca('[data-a=atras]'); await toca('nav [data-v=lista]');
  assert.match(await p.locator('.lista').innerText(), /pollo\s+1½ libras/); await toca('[data-a=gente][data-v="1"]'); assert.match(await p.locator('.lista').innerText(), /pata de res\s+Ceviche\s+4 libras/);
  await escribe('otro', 'crema, jabón'); assert.deepEqual((await S()).otros.map((x) => x.txt), ['jabón']);
  await toca('.cosa:has-text("harina")'); await toca('[data-a=limpiar]'); assert.ok(!/\bharina\b/.test(await p.locator('.cosa').allInnerTexts().then((l) => l.join(';'))));
  await pasa(24); await toca('nav [data-v=semana]'); await toca('nav [data-v=hoy]'); if (await p.locator('[data-a=regresa]').count()) await toca('[data-a=regresa]'); await toca('.ayer:not(.sigue) [data-a=cambiar]').catch(() => {}); await p.goBack(); await p.waitForTimeout(100);
  assert.equal((await S()).diario['2026-12-29'], id);
  // Lo comprado para un plato no se da por comprado en otro, "Hacerla hoy" se deshace y no pierde lo del plato que movió.
  ({ p, toca, S, pasa, texto, escribe } = await casa(['caldo_res', 'pollo_crema', 'lentejas', 'espagueti', 'pollo_frito', 'carne_asada']));
  await toca('.opcion'); await toca('nav [data-v=semana]'); await toca('[data-a=listaSemana]'); const n = (await S()).pedidos.length; await toca('nav [data-v=semana]'); await toca('.dia [data-a=abrir] >> nth=3'); await toca('[data-a=hacerla]');
  assert.equal((await S()).pedidos.length, n); assert.match(await texto('.barra'), /Deshacer/); assert.match(await texto('.lleva'), /Hay que comprar/);
  // Si ayer no fue eso, hoy ya no "quedó de ayer"; y el día sin cocinar se distingue del que falta anotar.
  ({ p, toca, S, pasa, texto, escribe } = await casa(['caldo_res', 'pollo_crema', 'lentejas', 'espagueti']));
  await toca('.opcion'); await pasa(24); await toca('[data-a=sobras]'); await toca('.ayer:not(.sigue) [data-a=cambiar]'); await toca('[data-a=nada]');
  assert.equal((await S()).diario['2026-12-30'], undefined); assert.match(await texto('.ayer:not(.sigue)'), /no cocinaron/);
  // Lo anotado a mano se corrige.
  await toca('.opcion'); await toca('nav [data-v=lista]'); await escribe('otro', '2 cartones de huevos'); await toca('[data-a=edita]'); await escribe('edita', '3 cartones de huevos'); assert.deepEqual((await S()).otros.map((x) => x.txt), ['3 cartones de huevos']);
  // Escoger para otro día no compra nada; ponerlo en la lista sí, y al llegar el día ya está decidido.
  ({ p, toca, S, pasa, texto, escribe } = await casa(['caldo_res', 'pollo_crema', 'lentejas', 'espagueti', 'pollo_frito', 'carne_asada']));
  await toca('.opcion'); const cuenta = await texto('nav i'); await toca('nav [data-v=semana]'); await toca('.dia [data-a=cambiar] >> nth=3'); await toca('[data-a=trocar] >> nth=2'); assert.equal(await texto('nav i'), cuenta);
  await toca('.dia [data-a=abrir] >> nth=1'); const plato = await texto('.titulo h1'); await toca('[data-a=alista]'); await toca('[data-a=atras]'); await toca('nav [data-v=lista]'); await toca('.cosa'); await toca('.cosa[aria-pressed=false]'); await pasa(24); await toca('nav [data-v=hoy]'); assert.equal(await texto('.dice h1'), plato); await toca('nav [data-v=lista]'); await toca('.cosa[aria-pressed=false]'); await toca('.cosa[aria-pressed=false]'); const compro = (await S()).despensa;
  // Si no la hicieron, lo comprado no se gasta y pasa a un día.
  await pasa(24); await toca('nav [data-v=lista]'); await toca('nav [data-v=hoy]'); await toca('[data-a=regresa] >> nth=1'); for (const [k, y] of Object.entries(compro)) assert.ok((await S()).despensa[k]?.q >= y.q - .01, k); assert.ok(Object.entries((await S()).pedidos).length > 0);
  // Hoy no cocinan: se ve en Hoy y en la semana.
  await toca('nav [data-v=hoy]'); if (await p.locator('[data-a=cambiarla]').count()) await toca('[data-a=cambiarla]'); else await toca('.opcion').then(() => toca('[data-a=cambiarla]')); await toca('[data-a=nada]'); assert.match(await texto('h1'), /Hoy no cocinan/); await toca('nav [data-v=semana]'); assert.match(await texto('.nadie'), /No cocinan/);
  // Con un filtro puesto, la semana enseña lo mismo que Hoy. Un día sin cocinar se ve en la semana y se puede arrepentir.
  ({ p, toca, S, pasa, texto, escribe } = await casa(['caldo_res', 'pollo_crema', 'lentejas', 'espagueti', 'pollo_frito', 'carne_asada']));
  await toca('[data-a=de][data-v=pollo]'); const uno = await texto('.opcion strong'); await toca('nav [data-v=semana]'); assert.equal(await texto('.dia strong'), uno);
  await toca('.dia [data-a=cambiar] >> nth=2'); await toca('[data-a=nada]'); assert.match(await texto('.nadie'), /No cocinan/);
  // Tocar y destocar un ingrediente comprado no lo pierde; decir que ayer no cocinaron lo regresa.
  await toca('nav [data-v=hoy]'); await toca('.opcion'); await toca('nav [data-v=lista]'); await toca('.cosa'); const [k0, y0] = Object.entries((await S()).despensa)[0]; await toca('nav [data-v=hoy]'); await toca('[data-a=abrir] >> nth=1');
  await toca(`[data-a=tengo][data-v=${k0}]`); await toca(`[data-a=tengo][data-v=${k0}]`); assert.equal((await S()).despensa[k0].q, y0.q);
  await pasa(24); await toca('nav [data-v=hoy]'); if (await p.locator('[data-a=regresa]').count()) await toca('[data-a=regresa]'); await toca('.ayer:not(.sigue) [data-a=cambiar]'); await toca('[data-a=nada]'); assert.equal((await S()).despensa[k0].q, y0.q); assert.equal((await S()).idos.length, 0);
  // La x saca de la lista sin decir que lo hay en casa. Cambiar hoy por un día sin cocinar cambia los dos.
  ({ p, toca, S, pasa, texto, escribe } = await casa(['caldo_res', 'pollo_crema', 'lentejas', 'espagueti', 'pollo_frito', 'carne_asada']));
  await toca('.opcion'); await toca('nav [data-v=lista]'); await toca('[data-a=noCompro]'); assert.match(await texto('.tenia'), /Quitaste/); assert.deepEqual(Object.keys((await S()).dijo), []); await toca('[data-a=faltaba]'); assert.equal((await S()).pedidos[0].fuera.length, 0);
  await toca('[data-a=cuantos]'); await p.fill('[data-f=cuantos] input', '40'); await p.keyboard.press('Enter'); assert.equal((await S()).gente, 40);
  await toca('nav [data-v=semana]'); const deHoy = await texto('.dia strong'); await toca('.dia [data-a=cambiar] >> nth=2'); await toca('[data-a=nada]'); await toca('.dia [data-a=cambiar] >> nth=2'); await toca('[data-a=trocar]'); assert.equal(await p.locator('.dia strong').nth(2).innerText(), deHoy); assert.match(await texto('.dia strong'), /No cocinan/);
  // Lo que tenían para un plato que al final no cocinaron sigue en casa; la semana dice qué día falta en la lista.
  ({ p, toca, S, pasa, texto, escribe } = await casa(['caldo_res', 'carne_asada', 'lentejas', 'espagueti', 'pollo_frito', 'huevos_arroz']));
  await toca('nav [data-v=semana]'); await toca('.dia [data-a=cambiar]'); await toca('[data-a=poner][data-v=carne_asada], [data-a=trocar]:has-text("Churrasco")'); await toca('nav [data-v=hoy]'); await toca('.foto'); await toca('.cosa[data-v=aguacate]'); await toca('[data-a=atras]'); await toca('nav [data-v=semana]'); await toca('[data-a=listaSemana]');
  await escribe('otro', '0 limones'); assert.match(await texto('.barra'), /cantidad es 0/);
  await pasa(24); await toca('nav [data-v=hoy]'); if (await p.locator('[data-a=regresa]').count()) await toca('[data-a=regresa]'); await toca('.ayer:not(.sigue) [data-a=cambiar]'); await toca('[data-a=nada]'); assert.ok((await S()).despensa.aguacate.q >= 1);
  await toca('nav [data-v=semana]'); assert.match(await texto('[data-a=listaSemana]'), /Poner el (lunes|martes|miércoles|jueves|viernes|sábado|domingo) en la lista/);
  // Ayer: "no cocinamos" y luego "sí, eso": lo usado se vuelve a descontar. Lo escrito igual que una receta no regresa al quitar lo comprado.
  await toca('nav [data-v=hoy]'); if (await p.locator('[data-a=regresa]').count()) await toca('[data-a=regresa]'); await toca('.ayer:not(.sigue) [data-a=cambiar]'); await toca('[data-a=poner][data-v=carne_asada], [data-a=trocar]:has-text("Churrasco")'); assert.equal((await S()).despensa.aguacate, undefined);
  ({ p, toca, S, pasa, texto, escribe } = await casa(['caldo_res', 'carne_asada', 'lentejas', 'espagueti']));
  await toca('nav [data-v=lista]'); await escribe('otro', 'zanahorias, 2 jabones'); await toca('[data-a=edita] >> nth=1'); await escribe('edita', '0 jabones'); assert.equal((await S()).otros.length, 1);
  await toca('nav [data-v=semana]'); await toca('[data-a=listaSemana]'); assert.equal(await p.locator('.cosa:has-text("zanahorias")').count(), 1); await toca('.cosa:has-text("zanahorias")'); await toca('[data-a=limpiar]'); assert.equal(await p.locator('.cosa:has-text("zanahorias")').count(), 0);
  // Una comida suya: agregar un ingrediente con otra cantidad de personas no cambia lo que ya estaba; deshacerla la quita; en gramos se suma.
  ({ p, toca, S, pasa, texto, escribe } = await casa(['caldo_res', 'carne_asada', 'lentejas', 'espagueti']));
  await toca('nav [data-v=semana]'); await toca('.dia [data-a=cambiar]'); await escribe('suya', 'Guiso raro'); await toca('[data-a=deshacer]'); assert.equal((await S()).propias.length, 0); assert.equal((await S()).comidas.length, 4);
  await toca('.dia [data-a=cambiar]'); await escribe('suya', 'Guiso raro'); await toca('[data-a=abrir]:has-text("Guiso raro")'); await escribe('compra', '4 papas, 1.000 gramos de carne molida, 2 paquetes de tallos'); for (let k = 0; k < 4; k++) await toca('[data-a=gente][data-v="1"]');
  await escribe('compra', '4 papas, 1.000 gramos de carne molida, 2 paquetes de tallos, 2 bananos'); assert.match(await texto('.cosa[data-v=papa]'), /8/);
  await toca('[data-a=atras]'); await toca('nav [data-v=lista]'); await toca('.cosa:has-text("tallos")'); await toca('[data-a=gente][data-v="1"]'); assert.equal(await p.locator('.cosa:has-text("tallos")').count(), 2);
  // Dos toques seguidos en la x quitan una sola cosa.
  const antesN = await p.locator('.fila').count(); await p.locator('[data-a=noCompro] >> nth=0').dblclick(); await p.waitForTimeout(100); assert.equal(await p.locator('.fila').count(), antesN - 1);
  // Lo que hacen comprado no pide ingredientes; + y − no se mueven de su lugar en una comida suya.
  ({ p, toca, S, pasa, texto, escribe } = await casa(['caldo_res', 'carne_asada', 'lentejas', 'espagueti']));
  await toca('nav [data-v=semana]'); await toca('.dia [data-a=cambiar]'); await escribe('suya', 'Pizza a domicilio'); assert.doesNotMatch(await texto('.barra'), /Falta/); assert.doesNotMatch(await texto('.dia'), /falta anotar/);
  await toca('.dia [data-a=cambiar]'); await escribe('suya', 'Guiso raro'); await toca('[data-a=abrir]:has-text("Guiso raro")'); await escribe('compra', '4 papas, sal'); const alto = () => p.locator('[data-a=gente] >> nth=1').evaluate((x) => x.offsetTop), y0a = await alto(); await toca('[data-a=gente][data-v="1"]'); assert.equal(await alto(), y0a);
  await toca('[data-a=atras]'); await toca('nav [data-v=lista]'); assert.match(await texto('.revisa'), /aceite y pimienta/); await toca('nav [data-v=hoy]'); await toca('[data-a=cambiarla]'); await toca('[data-a=aTrueque]'); assert.equal(await p.locator('#trueque').count(), 1);
  // Al escribir salen las que se parecen; el frijol sin decir "cocido" no se suma con el cocido; los huevos de un plato no son para otro.
  ({ p, toca, S, pasa, texto, escribe } = await casa(['caldo_res', 'carne_asada', 'huevos_arroz', 'frijol_arroz']));
  await toca('[data-a=nuestras]'); await escribe('suya', 'Caldo de gallina criolla'); await toca('[data-a=sigue]'); await toca('nav [data-v=semana]'); await toca('.dia [data-a=cambiar]'); await p.locator('[data-f=suya] input').pressSequentially('gallina'); await toca('.parecidas button'); assert.equal((await S()).propias.length, 1); assert.match(await texto('.dia strong'), /gallina/);
  await toca('[data-a=abrir]:has-text("gallina")'); await escribe('compra', '3 libras de frijol, 2 huevos'); assert.match(await texto('.cosa:has-text("frijol")'), /frijol\s+3 libras/); await toca('.cosa[data-v=huevo]'); await toca('[data-a=atras]');
  await toca('[data-a=listaSemana]'); const s9 = await S(); assert.equal(s9.pedidos.filter((x) => x.fuera.includes('huevo')).length, 1);
  assert.deepEqual(fallas, []); console.log('bien'); await b.close();
})().catch((e) => { console.log(e.stack.slice(0, 900)); process.exit(1); });
