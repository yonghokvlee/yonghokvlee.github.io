// Lo que la simulación no cubre: arrastrar, copia ida y vuelta, deshacer, choques, segundo plano, letra grande y tamaños de botón.
import { createRequire } from 'node:module'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { sirve } from './servidor.mjs'; import { ejemplo } from './ejemplo.mjs'; import { empaca } from '../www/js/core.js';
let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const sv = await sirve(), b = await pw.chromium.launch(), HOY = '2026-12-23', ERR = []; let bien = 0;
async function abre({ l = 'es', w = 360, h = 720, equipo, vacia } = {}) {
  const cx = await b.newContext({ viewport: { width: w, height: h }, timezoneId: 'America/Guatemala', locale: 'es-GT', hasTouch: true }), p = await cx.newPage(); p.on('pageerror', e => ERR.push(e.message));
  await p.clock.install({ time: new Date(HOY + 'T11:20:00-06:00') }); const s = ejemplo(HOY, l); if (equipo) { s.eq = [{ id: 'a', n: 'Mirna' }, { id: 'b', n: 'Rosa' }]; s.cit.forEach((c, i) => { if (c.cli) c.eq = 'ab'[i % 2]; }); }
  await p.goto(sv.url); if (!vacia) { await p.evaluate(t => { localStorage.setItem('silla-a', t); localStorage.removeItem('silla-b'); }, empaca(s, new Date().toISOString())); await p.reload(); await p.waitForSelector('.cita'); }
  p.lee = () => p.evaluate(() => ['a', 'b'].map(k => localStorage.getItem('silla-' + k)).filter(Boolean).map(t => JSON.parse(JSON.parse(t).datos)).sort((a, b) => b.rev - a.rev)[0]);
  p.dedo = async (tipo, x, y) => { const c = p.cdp ||= await cx.newCDPSession(p); await c.send('Input.dispatchTouchEvent', { type: tipo, touchPoints: tipo === 'touchEnd' ? [] : [{ x, y }] }); };
  return p;
}
const caso = async (n, f) => { if (process.env.SOLO && !n.includes(process.env.SOLO)) return; try { await f(); bien++; console.log('bien:', n); } catch (e) { ERR.push(n + ': ' + e.message.split('\n').slice(0, 6).join(' ')); } };
const centro = async (p, q) => { const r = await p.locator(q).first().boundingBox(); return [r.x + r.width / 2, r.y + Math.min(20, r.height / 2)]; };

await Promise.all([
  caso('arrastrar mueve la hora y propone avisar', async () => {
    const p = await abre(), s = await p.lee(), c = s.cit.find(q => q.d === HOY && q.srv[0] === 'pedi'), q = `.cita[data-c="${c.id}"]`; await p.locator(q).scrollIntoViewIfNeeded(); const [x, y] = await centro(p, q);
    await p.dedo('touchStart', x, y); await p.clock.runFor(450); for (const d of [10, 40, 67]) await p.dedo('touchMove', x, y + d); await p.dedo('touchEnd'); await p.waitForTimeout(100);
    assert.equal((await p.lee()).cit.find(z => z.id === c.id).h, c.h + 45); assert.match(await p.innerText('#aviso'), /Avisarle del cambio/);
  }),
  caso('arrastrar encima de otra cita no la mueve; un toque corto abre la cita', async () => {
    const p = await abre(), c = (await p.lee()).cit.find(q => q.d === HOY && q.srv[0] === 'pedi'), q = `.cita[data-c="${c.id}"]`; await p.locator(q).scrollIntoViewIfNeeded(); const [x, y] = await centro(p, q);
    await p.dedo('touchStart', x, y); await p.clock.runFor(450); await p.dedo('touchMove', x, y - 60); await p.dedo('touchEnd'); await p.waitForTimeout(100); assert.equal((await p.lee()).cit.find(z => z.id === c.id).h, c.h);
    await p.tap(q, { position: { x: 40, y: 12 } }); await p.waitForSelector('.h-cita');
  }),
  caso('con equipo, arrastrar cambia de persona', async () => {
    const p = await abre({ equipo: true }), c = (await p.lee()).cit.find(z => z.d === HOY && z.h === 960), q = `.cita[data-c="${c.id}"]`; await p.locator(q).scrollIntoViewIfNeeded(); const [x, y] = await centro(p, q), a = c.eq === 'a';
    await p.dedo('touchStart', x, y); await p.clock.runFor(450); await p.dedo('touchMove', a ? x + 130 : x - 130, y); await p.dedo('touchEnd'); await p.waitForTimeout(100); assert.equal((await p.lee()).cit.find(z => z.id === c.id).eq, a ? 'b' : 'a');
  }),
  caso('desde el borde de abajo se alarga y se acorta; encima de otra no', async () => {
    const p = await abre(), c = (await p.lee()).cit.find(q => q.d === HOY && q.srv[0] === 'pedi'), q = `.cita[data-c="${c.id}"]`, dur = async () => (await p.lee()).cit.find(z => z.id === c.id).dur; await p.locator(q).evaluate(b => b.scrollIntoView({ block: 'center' }));
    const tira = async d => { const r = await p.locator(q).boundingBox(), x = r.x + 80, y = r.y + r.height - 8; await p.dedo('touchStart', x, y); await p.clock.runFor(450); for (const k of [.3, .7, 1]) await p.dedo('touchMove', x, y + d * k); await p.dedo('touchEnd'); await p.waitForTimeout(80); };
    await tira(46); assert.equal(await dur(), c.dur + 30); assert.match(await p.innerText('#aviso'), /1 h 30 min/); await p.click('[data-a=aviso]'); await p.waitForTimeout(50); assert.equal(await dur(), c.dur);
    await tira(-23); assert.equal(await dur(), c.dur - 15); await tira(300); assert.equal(await dur(), c.dur - 15); assert.match(await p.innerText('#aviso'), /otra cita/); assert.equal((await p.lee()).cit.find(z => z.id === c.id).h, c.h);
  }),
  caso('una hoja se baja desde cualquier parte y lo escrito no se pierde', async () => {
    const p = await abre(); await p.click('footer [data-a=nueva]'); await p.fill('#nom', 'Nueva Persona'); await p.click('[data-a=srv]'); await p.clock.runFor(500);
    const baja = async d => { const r = await p.locator('.cuerpo h3').first().boundingBox(), x = r.x + 30, y = r.y + 5; await p.dedo('touchStart', x, y); for (const k of [.2, .6, 1]) { await p.waitForTimeout(60); await p.dedo('touchMove', x, y + d * k); } await p.waitForTimeout(400); await p.dedo('touchEnd'); };
    await baja(50); await p.clock.runFor(500); assert.ok(await p.isVisible('.papel')); assert.equal(await p.locator('.papel').evaluate(v => v.style.transform), ''); await baja(260); await p.waitForSelector('.baja', { state: 'attached' }); await p.clock.runFor(500); assert.equal(await p.locator('.papel').count(), 0);
    assert.match(await p.innerText('#aviso'), /No se guardó/); await p.click('[data-a=aviso]'); assert.equal(await p.inputValue('#nom'), 'Nueva Persona'); assert.ok(await p.locator('[data-a=srv].si, [data-a=srv][aria-pressed=true]').count());
    await p.click('.cabeza [data-a=cerrar]'); await p.clock.runFor(500); await p.click('[data-a=ajustes]'); assert.equal(await p.locator('#aviso').getAttribute('class'), '');
  }),
  caso('copia: sale, se pierde todo, se recupera; un archivo roto no reemplaza nada', async () => {
    const p = await abre(), s = await p.lee(); await p.click('[data-a=ajustes]'); await p.click('[data-v=copia]'); const [d] = await Promise.all([p.waitForEvent('download'), p.click('[data-a=mandaCopia]')]); fs.mkdirSync('pruebas', { recursive: true }); await d.saveAs('pruebas/copia-prueba.json');
    await p.evaluate(() => localStorage.clear()); await p.reload(); await p.click('[data-a=paso][data-v="2"]'); await p.waitForSelector('.oficios');
    const trae = async f => { const [c] = await Promise.all([p.waitForEvent('filechooser'), p.click('[data-a=traer]')]); await c.setFiles(f); };
    fs.writeFileSync('pruebas/copia-rota.json', fs.readFileSync('pruebas/copia-prueba.json', 'utf8').slice(0, 900)); await trae('pruebas/copia-rota.json'); await p.waitForSelector('.papel .ojo'); await p.click('.cabeza [data-a=cerrar]'); await p.reload(); await p.click('[data-a=paso][data-v="2"]'); await p.waitForSelector('.oficios');
    await trae('pruebas/copia-prueba.json'); await p.click('[data-a=usaCopia]'); await p.waitForTimeout(100); const z = await p.lee(); assert.deepEqual([z.cit, z.cli, z.srv], [s.cit, s.cli, s.srv]);
  }),
  caso('después de cerrar, una cita nueva empieza en el siguiente día con lugar', async () => { const p = await abre({ vacia: true }); await p.click('[data-a=paso][data-v="2"]'); await p.click('[data-v=unas]'); await p.click('[data-a=empezar]'); await p.clock.setSystemTime(new Date('2026-12-26T19:30:00-06:00')); await p.click('.titulo'); await p.click('.fin [data-a=irDia]'); await p.click('footer [data-a=nueva]'); assert.equal(await p.getAttribute('.dias .si', 'data-v'), '2026-12-28'); }),
  caso('el nombre del salón se escribe en la portada y sale en la agenda y en los mensajes', async () => { const p = await abre({ vacia: true }); await p.click('[data-a=paso][data-v="2"]'); await p.fill('.letrero input', 'Uñas Karla'); await p.click('[data-a=lang][data-v=en]'); assert.equal(await p.inputValue('.letrero input'), 'Uñas Karla'); await p.click('[data-a=lang][data-v=es]'); await p.click('[data-a=empezar]'); assert.match(await p.innerText('.titulo'), /Uñas Karla/); await p.waitForTimeout(50); assert.equal((await p.lee()).cfg.negocio, 'Uñas Karla'); }),
  caso('la privacidad se lee en la app en cada idioma, con la copia de Google', async () => { const p = await abre(); for (const [l, t] of [['es', /Copia de seguridad de Google/], ['en', /Google backup/], ['ko', /Google 백업/]]) { await p.click('[data-a=ajustes]'); await p.click(`[data-a=lang][data-v=${l}]`); await p.click('[data-a=privacidad]'); await p.waitForSelector('.ley'); assert.match(await p.innerText('.ley'), t); await p.click('.cabeza [data-a=cerrar]'); await p.clock.runFor(400); } }),
  caso('la presentación sale solo la primera vez, avanza, regresa y se salta', async () => {
    const p = await abre({ vacia: true }), t = () => p.innerText('.portada h1'); assert.match(await t(), /Agenda de citas/); await p.click('.portada .b'); assert.match(await t(), /tiene espacio/); assert.match(await p.innerText('.charla'), /10:00 am y 2:30 pm/);
    const desliza = async (a, b) => { await p.dedo('touchStart', a, 300); await p.dedo('touchMove', b, 300); await p.dedo('touchEnd'); await p.waitForTimeout(60); }; await desliza(80, 280); assert.match(await t(), /Agenda de citas/); await desliza(280, 80); await desliza(280, 80); await p.waitForSelector('.letrero');
    await p.click('[data-a=empezar]'); await p.waitForTimeout(60); await p.reload(); await p.waitForSelector('.semana'); assert.equal(await p.locator('.portada').count(), 0);
  }),
  caso('almuerzo, día cerrado, anticipo y lista de precios', async () => {
    const p = await abre(); await p.click('[data-a=ajustes]'); await p.click('[data-v=horario]'); await p.click('[data-a=comida]'); assert.deepEqual((await p.lee()).cfg.comida, [780, 840]); await p.fill('[data-j="c,1"]', '14:30'); await p.waitForTimeout(40); assert.deepEqual((await p.lee()).cfg.comida, [780, 870]);
    await p.fill('[data-m=noDia]', '2026-12-31'); await p.waitForTimeout(40); assert.deepEqual((await p.lee()).cfg.no, ['2026-12-31']); await p.click('.papel [data-a=noDia]'); await p.waitForTimeout(40); assert.deepEqual((await p.lee()).cfg.no, []); await p.click('.cabeza [data-a=cerrar]'); await p.clock.runFor(400);
    await p.click('footer [data-a=nueva]'); await p.click('[data-a=aBloqueo]'); await p.click('.papel [data-a=noDia]'); await p.clock.runFor(400); assert.match(await p.innerText('#aviso'), /Ya tenía/); assert.match(await p.innerText('.tira[data-a=noDia]'), /Sí voy a atender/); await p.click('[data-a=aviso]'); await p.waitForTimeout(40); assert.deepEqual((await p.lee()).cfg.no, []);
    await p.click('footer [data-a=nueva]'); await p.fill('#nom', 'Persona Anticipo'); await p.click('[data-a=srv]'); await p.click('[data-a=mas]'); await p.fill('[data-m="c.q"]', '200'); await p.fill('[data-m="c.ant"]', '50'); await p.click('[data-a=cHora] >> nth=0'); await p.click('[data-a=guardar]'); await p.clock.runFor(400); assert.equal((await p.lee()).cit.at(-1).ant, 50); await p.click('[data-a=aviso]'); assert.match(await p.inputValue('[data-m=txt]'), /anticipo de Q50/); await p.click('.cabeza [data-a=cerrar]'); await p.clock.runFor(400);
    await p.click('footer [data-a=espacios]'); await p.click('[data-a=precios]'); assert.match(await p.inputValue('[data-m=txt]'), /Estos son mis precios:\n.*Q\d+/);
  }),
  caso('quitar y deshacer', async () => { const p = await abre(), n = (await p.lee()).cit.length; await p.click('.cita >> nth=2'); await p.click('[data-a=quitar]'); assert.equal((await p.lee()).cit.length, n - 1); await p.click('[data-a=aviso]'); await p.waitForTimeout(50); assert.equal((await p.lee()).cit.length, n); }),
  caso('cita encimada: avisa una vez y luego deja', async () => {
    const p = await abre(), n = (await p.lee()).cit.length; await p.click('footer [data-a=nueva]'); await p.fill('#nom', 'Nueva Persona'); await p.click('[data-a=srv]'); await p.fill('[data-m=hora]', '16:30'); await p.click('[data-a=guardar]'); assert.match(await p.innerText('.accion .ojo'), /ya está Sofi/); await p.click('[data-a=guardar]'); await p.waitForTimeout(50); assert.equal((await p.lee()).cit.length, n + 1);
  }),
  caso('un nombre con código se ve como texto', async () => { const p = await abre(); await p.click('footer [data-a=nueva]'); await p.fill('#nom', '<img src=x onerror=alert(1)>"\''); await p.click('[data-a=srv]'); await p.click('[data-a=cHora] >> nth=0'); await p.click('[data-a=guardar]'); await p.waitForTimeout(80); assert.equal(await p.locator('.cita img').count(), 0); assert.equal((await p.lee()).cli.at(-1).n, '<img src=x onerror=alert(1)>"\''); }),
  caso('cambiar de idioma traduce los servicios de fábrica', async () => { const p = await abre(); await p.click('[data-a=ajustes]'); await p.click('[data-a=lang][data-v=ko]'); await p.waitForTimeout(50); assert.equal((await p.lee()).srv.find(q => q.k === 'mani').n, '손 케어'); assert.equal(await p.innerText('.cabeza h2'), '설정'); }),
  caso('al volver después de un rato se abre en hoy', async () => { const p = await abre(); await p.click('.semana button >> nth=4'); await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await p.clock.setSystemTime(new Date(HOY + 'T12:20:00-06:00')); await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: false }); document.dispatchEvent(new Event('visibilitychange')); }); assert.ok(await p.locator('.semana .es-hoy.si').count()); }),
  ...['es', 'en', 'ko'].flatMap(l => [[320, 568], [412, 860]].map(([w, h]) => caso(`nada se sale ni queda chico: ${l} ${w}`, async () => {
    const p = await abre({ l, w, h }), mira = async n => { await p.waitForTimeout(20); const m = await p.evaluate(() => { const r = [], v = document.querySelector('.papel') || document.querySelector('#app'); for (const e of v.querySelectorAll('button, a, input, h1, h2, .campo')) { const q = e.getBoundingClientRect(); if (!q.width || e.closest('.dias, .dia')) continue; if (q.right > innerWidth + 1 || q.left < -1) r.push('se sale ' + (e.className || e.tagName)); if (/BUTTON|A/.test(e.tagName) && q.height < 40) r.push(`bajito ${e.dataset.a} ${Math.round(q.height)}`); } for (const e of v.querySelectorAll('.b, .chip, .liga')) if (e.scrollWidth > e.clientWidth + 1) r.push('cortado ' + e.textContent); return [...new Set(r)]; }); assert.deepEqual(m, [], n); };
    await mira('día'); for (const k of ['espacios', 'nueva', 'ajustes', 'mes', 'numeros']) { await p.locator(`[data-a=${k}]`).first().click(); await mira(k); await p.click('.cabeza [data-a=cerrar]'); await p.waitForTimeout(260); await p.clock.runFor(300); }
    await p.click('[data-a=ajustes]'); for (const k of ['servicios', 'horario', 'equipo', 'negocio', 'avisos', 'copia', 'pais', 'fuentes']) { await p.click(`[data-a=hoja][data-v=${k}]`); await mira(k); await p.click('.cabeza .ico >> nth=0'); } await p.click('.cabeza [data-a=cerrar]'); await p.clock.runFor(300); await p.click('[data-a=clientela]'); await mira('clientela'); await p.click('[data-a=persona]'); await mira('persona');
  }))),
]);
await b.close(); sv.cierra(); console.log(`${bien} bien`); if (ERR.length) { console.error(ERR.join('\n')); process.exit(1); }
