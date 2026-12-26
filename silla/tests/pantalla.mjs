// Lo que la simulación no cubre: arrastrar, copia ida y vuelta, deshacer, choques, segundo plano, letra grande y tamaños de botón.
import { createRequire } from 'node:module'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { sirve } from './servidor.mjs'; import { ejemplo } from './ejemplo.mjs'; import { empaca } from '../www/js/core.js';
let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const sv = await sirve(), b = await pw.chromium.launch(), HOY = '2026-12-23', ERR = []; let bien = 0;
async function abre({ l = 'es', w = 360, h = 720, equipo, vacia } = {}) {
  const cx = await b.newContext({ viewport: { width: w, height: h }, timezoneId: 'America/Guatemala', locale: 'es-GT', hasTouch: true }), p = await cx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => ERR.push(e.message));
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
    await p.dedo('touchStart', x, y); await p.clock.runFor(450); for (const d of [10, 30, 54]) await p.dedo('touchMove', x, y + d); await p.dedo('touchEnd'); await p.waitForTimeout(100);
    assert.equal((await p.lee()).cit.find(z => z.id === c.id).h, c.h + 45); assert.match(await p.innerText('#aviso'), /Avisarle del cambio/);
  }),
  caso('arrastrar encima de otra cita no la mueve; un toque corto abre la cita', async () => {
    const p = await abre(), c = (await p.lee()).cit.find(q => q.d === HOY && q.srv[0] === 'pedi'), q = `.cita[data-c="${c.id}"]`; await p.locator(q).scrollIntoViewIfNeeded(); const [x, y] = await centro(p, q);
    await p.dedo('touchStart', x, y); await p.clock.runFor(450); await p.dedo('touchMove', x, y - 48); await p.dedo('touchEnd'); await p.waitForTimeout(100); assert.equal((await p.lee()).cit.find(z => z.id === c.id).h, c.h);
    await p.tap(q, { position: { x: 40, y: 12 } }); await p.waitForSelector('.h-cita');
  }),
  caso('con equipo, arrastrar cambia de persona', async () => {
    const p = await abre({ equipo: true }), c = (await p.lee()).cit.find(z => z.d === HOY && z.h === 960), q = `.cita[data-c="${c.id}"]`; await p.locator(q).scrollIntoViewIfNeeded(); const [x, y] = await centro(p, q), a = c.eq === 'a';
    await p.dedo('touchStart', x, y); await p.clock.runFor(450); await p.dedo('touchMove', a ? x + 130 : x - 130, y); await p.dedo('touchEnd'); await p.waitForTimeout(100); assert.equal((await p.lee()).cit.find(z => z.id === c.id).eq, a ? 'b' : 'a');
  }),
  caso('desde el borde de abajo se alarga y se acorta; encima de otra no', async () => {
    const p = await abre(), c = (await p.lee()).cit.find(q => q.d === HOY && q.srv[0] === 'pedi'), q = `.cita[data-c="${c.id}"]`, dur = async () => (await p.lee()).cit.find(z => z.id === c.id).dur; await p.locator(q).evaluate(b => b.scrollIntoView({ block: 'center' }));
    const tira = async d => { const r = await p.locator(q).boundingBox(), x = r.x + 80, y = r.y + r.height - 8; await p.dedo('touchStart', x, y); await p.clock.runFor(450); for (const k of [.3, .7, 1]) await p.dedo('touchMove', x, y + d * k); await p.dedo('touchEnd'); await p.waitForTimeout(80); };
    await tira(37); assert.equal(await dur(), c.dur + 30); assert.match(await p.innerText('#aviso'), /1 h 30 min/); await p.click('[data-a=aviso]'); await p.waitForTimeout(50); assert.equal(await dur(), c.dur);
    await tira(-18); assert.equal(await dur(), c.dur - 15); await tira(300); assert.equal(await dur(), c.dur - 15); assert.match(await p.innerText('#aviso'), /otra cita/); assert.equal((await p.lee()).cit.find(z => z.id === c.id).h, c.h);
  }),
  caso('una hoja se baja desde cualquier parte y lo escrito no se pierde', async () => {
    const p = await abre(); await p.click('footer [data-a=nueva]'); await p.fill('#nom', 'Nueva Persona'); await p.click('[data-a=srv]'); await p.clock.runFor(500);
    const baja = async d => { await p.waitForFunction(() => !document.getAnimations().length); await p.locator('.cuerpo').evaluate(c => { c.scrollTop = 0; }); const r = await p.locator('.cuerpo .dcual').boundingBox(), x = r.x + 30, y = r.y + 5; await p.dedo('touchStart', x, y); for (const k of [.2, .6, 1]) { await p.waitForTimeout(60); await p.dedo('touchMove', x, y + d * k); } await p.waitForTimeout(400); await p.dedo('touchEnd'); };
    await baja(50); await p.clock.runFor(500); assert.ok(await p.isVisible('.papel')); assert.equal(await p.locator('.papel').evaluate(v => v.style.transform), ''); await baja(260); await p.waitForSelector('.baja', { state: 'attached' }); await p.clock.runFor(500); assert.equal(await p.locator('.papel').count(), 0);
    assert.match(await p.innerText('#aviso'), /No se guardó/); await p.click('[data-a=aviso]'); assert.equal(await p.inputValue('#nom'), 'Nueva Persona'); assert.ok(await p.locator('[data-a=srv].si, [data-a=srv][aria-pressed=true]').count());
    await p.click('.cabeza [data-a=cerrar]'); await p.clock.runFor(500); await p.click('[data-a=ajustes]'); assert.equal(await p.locator('#aviso').getAttribute('class'), '');
  }),
  caso('copia: sale, se pierde todo, se recupera; un archivo roto no reemplaza nada', async () => {
    const p = await abre(), s = await p.lee(); await p.click('[data-a=ajustes]'); await p.click('[data-v=copia]'); const [d] = await Promise.all([p.waitForEvent('download'), p.click('[data-a=mandaCopia]')]); fs.mkdirSync('pruebas', { recursive: true }); await d.saveAs('pruebas/copia-prueba.json');
    await p.evaluate(() => localStorage.clear()); await p.reload(); await p.click('[data-a=paso]'); await p.waitForSelector('.oficios');
    const trae = async f => { const [c] = await Promise.all([p.waitForEvent('filechooser'), p.click('[data-a=traer]')]); await c.setFiles(f); };
    fs.writeFileSync('pruebas/copia-rota.json', fs.readFileSync('pruebas/copia-prueba.json', 'utf8').slice(0, 900)); await trae('pruebas/copia-rota.json'); await p.waitForSelector('.papel .ojo'); await p.click('.cabeza [data-a=cerrar]'); await p.reload(); await p.click('[data-a=paso]'); await p.waitForSelector('.oficios');
    await trae('pruebas/copia-prueba.json'); await p.click('[data-a=usaCopia]'); await p.waitForTimeout(100); const z = await p.lee(); assert.deepEqual([z.cit, z.cli, z.srv], [s.cit, s.cli, s.srv]);
  }),
  caso('después de cerrar, una cita nueva empieza en el siguiente día con lugar', async () => { const p = await abre({ vacia: true }); await p.click('[data-a=paso]'); await p.click('[data-v=unas]'); await p.click('[data-a=empezar]'); await p.clock.setSystemTime(new Date('2026-12-26T19:30:00-06:00')); await p.click('.titulo'); await p.click('.fin [data-a=irDia]'); await p.click('footer [data-a=nueva]'); assert.equal(await p.getAttribute('.dias .si', 'data-v'), '2026-12-28'); }),
  caso('el nombre del salón se escribe en la portada y sale en la agenda y en los mensajes', async () => { const p = await abre({ vacia: true }); await p.click('[data-a=paso]'); await p.fill('.letrero input', 'Uñas Karla'); await p.click('[data-a=lang][data-v=en]'); assert.equal(await p.inputValue('.letrero input'), 'Uñas Karla'); await p.click('[data-a=lang][data-v=es]'); await p.click('[data-a=empezar]'); assert.match(await p.innerText('.titulo'), /Uñas Karla/); await p.waitForTimeout(50); assert.equal((await p.lee()).cfg.negocio, 'Uñas Karla'); }),
  caso('la privacidad se lee en la app en cada idioma, con la copia de Google', async () => { const p = await abre(); for (const [l, t] of [['es', /Copia de seguridad de Google/], ['en', /Google backup/], ['ko', /Google 백업/]]) { await p.click('[data-a=ajustes]'); await p.click(`[data-a=lang][data-v=${l}]`); await p.click('[data-a=privacidad]'); await p.waitForSelector('.ley'); assert.match(await p.innerText('.ley'), t); await p.click('.cabeza [data-a=cerrar]'); await p.clock.runFor(400); } }),
  caso('la presentación sale solo la primera vez, avanza, regresa y se salta', async () => {
    const p = await abre({ vacia: true }), t = () => p.innerText('.portada h1'); assert.match(await t(), /La agenda/); await p.click('[data-a=paso]'); assert.match(await t(), /Cómo se llama/);
    const desliza = async (a, b) => { await p.dedo('touchStart', a, 300); await p.dedo('touchMove', b, 300); await p.dedo('touchEnd'); await p.waitForTimeout(60); }; await desliza(80, 280); assert.match(await t(), /La agenda/); await desliza(280, 80); await desliza(280, 80); await p.waitForSelector('.letrero');
    await p.click('[data-a=empezar]'); await p.waitForTimeout(60); await p.reload(); await p.waitForSelector('.semana'); assert.equal(await p.locator('.portada').count(), 0);
  }),
  caso('almuerzo, día cerrado, anticipo y lista de precios', async () => {
    const p = await abre(); await p.click('[data-a=ajustes]'); await p.click('[data-v=horario]'); await p.click('[data-a=comida]'); assert.deepEqual((await p.lee()).cfg.comida, [780, 840]); await p.fill('[data-j="c,1"]', '14:30'); await p.waitForTimeout(40); assert.deepEqual((await p.lee()).cfg.comida, [780, 870]);
    await p.fill('[data-m=noDia]', '2026-12-31'); await p.waitForTimeout(40); assert.deepEqual((await p.lee()).cfg.no, ['2026-12-31']); await p.click('.papel [data-a=noDia]'); await p.waitForTimeout(40); assert.deepEqual((await p.lee()).cfg.no, []); await p.click('.cabeza [data-a=cerrar]'); await p.clock.runFor(400);
    await p.click('footer [data-a=nueva]'); await p.click('[data-a=aBloqueo]'); await p.click('.papel [data-a=noDia]'); await p.clock.runFor(400); assert.match(await p.innerText('#aviso'), /Ya tenía/); assert.match(await p.innerText('.tira[data-a=noDia]'), /Sí voy a atender/); await p.click('[data-a=aviso]'); await p.waitForTimeout(40); assert.deepEqual((await p.lee()).cfg.no, []);
    await p.click('footer [data-a=nueva]'); await p.fill('#nom', 'Persona Anticipo'); await p.click('[data-a=srv]'); await p.click('[data-a=mas]'); await p.fill('[data-m="c.q"]', '200'); await p.fill('[data-m="c.ant"]', '50'); await p.click('.hr:not(.oc):not(.poco) >> nth=0'); await p.click('[data-a=guardar]'); await p.clock.runFor(400); assert.equal((await p.lee()).cit.at(-1).ant, 50); await p.click('#aviso [data-v="1"]'); assert.match(await p.inputValue('[data-m=txt]'), /anticipo de Q50/); await p.click('.cabeza [data-a=cerrar]'); await p.clock.runFor(400);
    await p.click('.pie [data-a=espacios]'); await p.click('[data-a=precios]'); assert.match(await p.inputValue('[data-m=txt]'), /Estos son mis precios:\n.*Q\d+/);
  }),
  caso('borrar una cita muestra a quién ofrecerle el espacio, y al apuntarla se cuenta como lleno', async () => {
    const p = await abre(), s0 = await p.lee(), c = s0.cit.find(q => q.d === HOY && q.h === 960); await p.click(`.cita[data-c="${c.id}"]`); await p.click('.hace [data-a=quitar]'); assert.match(await p.innerText('#aviso'), /Sofi: cita cancelada/); await p.click('#aviso [data-v="1"]'); await p.waitForSelector('.h-llenar'); assert.match(await p.innerText('#ht'), /Se liberó: 4:00 pm/); assert.match(await p.innerText('.papel li >> nth=0'), /En espera/);
    await p.click('[data-a=ofrece] >> nth=0'); const m = await p.inputValue('[data-m=txt]'); assert.match(m, /Tengo un espacio hoy a las \d/); await p.click('[data-a=wa]'); await p.waitForSelector('.h-llenar'); assert.ok((await p.lee()).esp.some(q => q.av === HOY));
    await p.click('[data-a=alEstado]'); assert.match(await p.inputValue('[data-m=txt]'), /^Tengo un espacio hoy a las 4:00 pm\. ¿Quién lo quiere\?$/); await p.click('[data-a=wa]'); await p.waitForSelector('.h-llenar');
    await p.click('[data-a=llena] >> nth=0'); await p.click('[data-a=guardar]'); await p.waitForTimeout(60); assert.match(await p.innerText('#aviso'), /Espacio lleno/); assert.equal((await p.lee()).cit.at(-1).gan, 1);
  }),
  caso('sin lugar, se apunta en espera y se ve en la clientela', async () => {
    const p = await abre(); await p.click('footer [data-a=nueva]'); await p.fill('#nom', 'Persona Nueva'); await p.click('[data-a=srv]'); await p.click('.fin [data-a=aEspera]'); await p.clock.runFor(400); assert.match(await p.innerText('#aviso'), /Persona Nueva queda en espera/); assert.equal((await p.lee()).esp.length, 3);
    await p.click('[data-a=clientela]'); assert.match(await p.innerText('.lista'), /En espera[\s\S]*Persona Nueva/); await p.click('[data-a=noEspera] >> nth=2'); await p.waitForTimeout(40); assert.equal((await p.lee()).esp.length, 2);
  }),
  caso('repetir aparta la serie, el mensaje lleva todas y se borran juntas', async () => {
    const p = await abre(), n0 = (await p.lee()).cit.length; await p.click('footer [data-a=nueva]'); await p.fill('#nom', 'Persona Serie'); await p.click('[data-a=srv]'); await p.click('.hr:not(.oc):not(.poco) >> nth=0'); await p.click('[data-a=mas]'); await p.click('[data-a=rep][data-v="3"]'); assert.equal(await p.locator('.serie li').count(), 3); await p.click('[data-a=guardar]'); await p.waitForTimeout(60);
    let s = await p.lee(); assert.equal(s.cit.length, n0 + 4); assert.match(await p.innerText('#aviso'), /4 citas apuntadas/); await p.click('#aviso [data-v="1"]'); assert.equal((await p.inputValue('[data-m=txt]')).split('También le aparté:\n')[1].split('\n').length, 3); await p.click('.cabeza [data-a=cerrar]'); await p.clock.runFor(400);
    const c = s.cit.find(q => q.ser); await p.evaluate(() => 0); await p.click(`.cita[data-c="${c.id}"]`); await p.click('[data-a=quitar][data-v=serie]'); await p.waitForTimeout(60); s = await p.lee(); assert.equal(s.cit.length, n0); await p.click('[data-a=aviso]'); await p.waitForTimeout(60); assert.equal((await p.lee()).cit.length, n0 + 4);
  }),
  caso('fotos: se guarda achicada, sigue al reabrir y se borra; no entra en la copia', async () => {
    const p = await abre(), png = Buffer.from(await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 3000; c.height = 2000; const g = c.getContext('2d'); g.fillStyle = '#c33'; g.fillRect(0, 0, 3000, 2000); return c.toDataURL('image/png').split(',')[1]; }), 'base64');
    const ir = async () => { await p.click('[data-a=clientela]'); await p.click('[data-a=persona] >> nth=0'); }; await ir(); const [f] = await Promise.all([p.waitForEvent('filechooser'), p.click('[data-a=fotoMas]:not([data-v])')]); await f.setFiles({ name: 'a.png', mimeType: 'image/png', buffer: png }); await p.waitForSelector('.fotos img');
    assert.equal(await p.locator('.fotos img').evaluate(async i => { await i.decode(); return i.naturalWidth; }), 1280); assert.ok(!JSON.stringify(await p.lee()).includes('blob')); await p.reload(); await p.waitForSelector('.cita'); await ir(); await p.click('.fotos [data-a=foto]'); await p.waitForSelector('.foto'); await p.click('[data-a=fotoNo]'); await p.waitForSelector('.h-persona'); await p.waitForTimeout(150); assert.equal(await p.locator('.fotos img').count(), 0);
  }),
  caso('quitar y deshacer', async () => { const p = await abre(), n = (await p.lee()).cit.length; await p.click('.cita >> nth=2'); await p.click('.hace [data-a=quitar]'); assert.equal((await p.lee()).cit.length, n - 1); await p.click('[data-a=aviso]'); await p.waitForTimeout(50); assert.equal((await p.lee()).cit.length, n); }),
  caso('cita encimada: se ve con quién choca al tocar la hora, y guardarla es otro botón', async () => {
    const p = await abre(), n = (await p.lee()).cit.length; await p.click('footer [data-a=nueva]'); await p.fill('#nom', 'Nueva Persona'); await p.click('[data-a=srv]'); await p.click('.hr.oc:has-text("Sofi")'); assert.match(await p.innerText('.accion .ojo'), /ya está Sofi/); assert.equal((await p.lee()).cit.length, n); await p.click('.accion >> text=Apuntar encima'); await p.waitForTimeout(50); assert.equal((await p.lee()).cit.length, n + 1);
    // Si el choque aparece al guardar, un doble toque no la apunta
    await p.click('footer [data-a=nueva]'); await p.fill('#nom', 'Otra Persona'); await p.click('[data-a=srv]'); await p.click('.hr:not(.oc):not(.poco) >> nth=0'); await p.click('[data-a=mas]'); await p.fill('[data-m="c.dur"]', '400'); await p.locator('.accion [data-a=guardar]').dblclick(); await p.waitForTimeout(80); assert.equal((await p.lee()).cit.length, n + 1);
  }),
  caso('tocar la hora y un nombre deja la cita apuntada: cuatro toques, ninguna letra', async () => {
    const p = await abre(), n = (await p.lee()).cit.length; await p.click('.semana [data-d="2026-12-24"]'); await p.click('footer [data-a=nueva]'); await p.click('.hr >> text="4:00"'); await p.click('.personas button:has-text("Karla")'); await p.waitForTimeout(60);
    const s = await p.lee(), c = s.cit.at(-1); assert.equal(s.cit.length, n + 1); assert.deepEqual([c.d, c.h, c.srv[0], c.q], ['2026-12-24', 960, 'gel', 150]); assert.equal(await p.locator('.papel').count() && await p.locator('#hoja:not(.baja) .papel').count(), 0);
  }),
  caso('una línea escrita o dictada apunta la cita', async () => {
    const p = await abre(); await p.click('footer [data-a=nueva]'); await p.fill('#nom', 'karla jueves 4 pedicure'); assert.match(await p.innerText('.accion'), /Mañana, jue 24, 4:00 pm · Pedicure\s+Apuntar a Karla Méndez\s+«Karla» es otra persona/); await p.click('.accion .fuerte'); await p.waitForTimeout(60); let c = (await p.lee()).cit.at(-1); assert.deepEqual([c.d, c.h, c.srv[0]], ['2026-12-24', 960, 'pedi']);
    await p.click('footer [data-a=nueva]'); await p.fill('#nom', 'Berta Ruiz 5555 9876 el lunes a las 10'); await p.press('#nom', 'Enter'); await p.waitForTimeout(60); const s = await p.lee(); c = s.cit.at(-1); assert.deepEqual([c.d, c.h], ['2026-12-28', 600]); assert.deepEqual([s.cli.at(-1).n, s.cli.at(-1).tel], ['Berta Ruiz', '55559876']);
  }),
  caso('escribir un nombre a medias pregunta quién es, y las tocayas se distinguen por el número', async () => {
    const p = await abre(), n = (await p.lee()).cli.length, ult = async () => { const s = await p.lee(); return [s.cli.length, s.cli.find(c => c.id === s.cit.at(-1).cli).n]; }, pone = async t => { await p.click('footer [data-a=nueva]'); await p.click('.hr:not(.oc):not(.poco) >> nth=0'); await p.fill('#nom', t); };
    await pone('karla'); await p.click('.accion >> text=Apuntar a Karla Méndez'); await p.waitForTimeout(60); assert.deepEqual(await ult(), [n, 'Karla Méndez']); await pone('Karla'); await p.click('.accion >> text=es otra persona'); await p.waitForTimeout(60); assert.deepEqual(await ult(), [n + 1, 'Karla']);
    await pone('Karla'); await p.fill('[data-m=tel]', '4444 2222'); await p.click('[data-a=guardar] >> nth=0'); await p.waitForTimeout(60); await pone('Karla'); await p.click('.accion >> text=es otra persona'); await p.waitForTimeout(60); await pone('Karla'); assert.equal(await p.locator('.accion .b').count(), 2);
  }),
  caso('una frase que no se entiende no apunta nada', async () => { const p = await abre(), n = (await p.lee()).cit.length; await p.click('footer [data-a=nueva]'); await p.fill('#nom', 'Karla ayer 3 gel'); assert.match(await p.innerText('.accion'), /No entendí el día/); await p.press('#nom', 'Enter'); assert.equal(await p.locator('[data-a=guardar]').count(), 0); assert.equal((await p.lee()).cit.length, n); }),
  caso('mandar espacios empieza en el día que se está viendo', async () => { const p = await abre(); await p.click('.semana [data-d="2026-12-26"]'); await p.click('.pie [data-a=espacios]'); assert.match(await p.innerText('blockquote'), /^Tengo estos espacios:\nSábado 26/); }),
  caso('mover: tocar otra hora la pasa de una vez, y se deshace', async () => {
    const p = await abre(), c = (await p.lee()).cit.find(q => q.d === HOY && q.h === 960), es = async () => { const q = (await p.lee()).cit.find(z => z.id === c.id); return [q.d, q.h]; }; await p.click(`.cita[data-c="${c.id}"]`); await p.click('[data-a=mover]'); await p.click('[data-a=cDia][data-v="2026-12-26"]'); await p.click('.hr >> text="1:00"'); await p.waitForTimeout(60); assert.deepEqual(await es(), ['2026-12-26', 780]); await p.click('#aviso [data-v="0"]'); await p.waitForTimeout(60); assert.deepEqual(await es(), [HOY, 960]);
  }),
  caso('la semana dice quién viene cada día', async () => { const p = await abre(); await p.click('[data-a=semana]'); assert.match(await p.innerText('.sem article:nth-child(4)'), /9:00\s+Mónica Reyes/); await p.click('[data-a=semA][data-v="7"]'); assert.match(await p.innerText('.sem'), /Todo el día libre/); await p.click('[data-a=semHoy]'); await p.click('.renglon >> nth=2'); await p.waitForSelector('.h-cita'); }),
  caso('dos personas con el mismo nombre y otro número no se mezclan', async () => {
    const p = await abre(), n = (await p.lee()).cli.length; for (const [t, k] of [['5555 1111', 1], ['5555 2222', 2], ['5555 2222', 2]]) { await p.click('footer [data-a=nueva]'); await p.fill('#nom', 'Ana López'); await p.fill('[data-m=tel]', t); await p.click('.hr:not(.oc):not(.poco) >> nth=0'); await p.click('[data-a=guardar]'); await p.waitForTimeout(60); assert.equal((await p.lee()).cli.length, n + k); }
  }),
  caso('quien deja de atender conserva su columna los días con citas', async () => {
    const p = await abre({ equipo: true }); await p.click('[data-a=ajustes]'); await p.click('[data-v=equipo]'); await p.fill('#eq', 'Cata'); await p.click('[data-a=eqOk]'); await p.click('[data-a=eqNo][data-v=b]'); await p.waitForTimeout(40); assert.match(await p.innerText('#aviso'), /siguen? en su columna/); await p.click('.cabeza [data-a=cerrar]'); await p.clock.runFor(400);
    assert.deepEqual(await p.locator('.nombres b').allInnerTexts(), ['Mirna', 'Rosa', 'Cata']); await p.click('.semana [data-d="2026-12-27"]'); assert.deepEqual(await p.locator('.nombres b').allInnerTexts(), ['Mirna', 'Cata']);
  }),
  caso('salir de una edición a medias avisa y se puede seguir', async () => {
    const p = await abre(); await p.click('.cita >> nth=2'); await p.click('[data-a=editar]'); await p.fill('[data-m="c.nota"]', 'Con brillo'); await p.click('.cabeza [data-a=cerrar]'); await p.clock.runFor(400); assert.match(await p.innerText('#aviso'), /No se guardaron/); await p.click('[data-a=aviso]'); assert.equal(await p.inputValue('[data-m="c.nota"]'), 'Con brillo');
  }),
  caso('el ejemplo se ve lleno y se deja sin rastro', async () => {
    const p = await abre({ vacia: true }); await p.click('[data-a=paso]'); await p.click('[data-v=barberia]'); await p.click('[data-a=ejemplo]'); await p.waitForTimeout(60); assert.ok(await p.locator('.cita').count() > 3); assert.match(await p.innerText('.tira.demo'), /Salón de ejemplo/); const g = (await p.lee()).sig; await p.click('[data-a=mio]'); await p.click('[data-a=empezar]'); await p.waitForTimeout(60); const s = await p.lee(); assert.deepEqual([s.cit.length, s.cli.length, !!s.cfg.demo], [0, 0, false]); assert.ok(s.sig >= g); assert.equal(await p.locator('.cita').count(), 0);
  }),
  caso('dos pestañas no se pisan', async () => {
    const a = await abre(), b = await a.context().newPage(); await b.goto(sv.url); await b.waitForSelector('.cita'); const n = (await a.lee()).cit.length;
    for (const [q, l] of [[a, 'Uno Alfa'], [b, 'Dos Beta'], [b, 'Tres Gama']]) { await q.click('footer [data-a=nueva]'); await q.fill('#nom', l); await q.click('.hr:not(.oc):not(.poco) >> nth=0'); await q.click('[data-a=guardar]'); await q.waitForTimeout(120); } assert.equal((await a.lee()).cit.length, n + 3);
  }),
  caso('después de una frase manda lo último que se tocó', async () => {
    const p = await abre(), u = async () => (await p.lee()).cit.at(-1), nom = async c => (await p.lee()).cli.find(k => k.id === c.cli).n; await p.click('footer [data-a=nueva]'); await p.fill('#nom', 'Zoila jueves 5 gel');
    assert.match(await p.innerText('.dcual'), /jueves 24/i); assert.ok(await p.locator('.hr.si[data-v="1020"]').count()); await p.click('.dias [data-v="2026-12-30"]'); assert.equal(await p.inputValue('#nom'), 'Zoila'); await p.click('.hr[data-v="1020"]'); await p.click('[data-a=guardar]'); await p.waitForTimeout(80);
    let c = await u(); assert.deepEqual([c.d, c.h, c.srv[0], await nom(c)], ['2026-12-30', 1020, 'gel', 'Zoila']);
    await p.click('footer [data-a=nueva]'); await p.fill('#nom', 'Yoli lunes mani'); assert.match(await p.innerText('.dcual'), /lunes 28/i); await p.click('.hr:not(.oc):not(.poco) >> nth=0'); await p.click('[data-a=guardar]'); await p.waitForTimeout(80); c = await u(); assert.deepEqual([c.d, c.srv[0], await nom(c)], ['2026-12-28', 'mani', 'Yoli']);
    await p.click('footer [data-a=nueva]'); await p.fill('#nom', 'Xime jueves 5'); await p.fill('#nom', 'Xime'); assert.equal(await p.locator('.hr.si').count(), 0); assert.ok(!/jueves 24/i.test(await p.innerText('.dcual')) || c.d === '2026-12-24');
  }),
  caso('la lista de espera guarda el nombre, no la frase', async () => { const p = await abre(); await p.click('footer [data-a=nueva]'); await p.fill('#nom', 'Zoila jueves gel'); await p.locator('.papel [data-a=aEspera]').last().click(); const s = await p.lee(); assert.equal(s.cli.at(-1).n, 'Zoila'); assert.equal(s.esp.at(-1).srv[0], 'gel'); }),
  caso('con tres personas del mismo nombre, se pregunta cuál', async () => {
    const p = await abre(); await p.evaluate(() => { for (const k of ['silla-a', 'silla-b']) { const t = localStorage.getItem(k); if (!t) continue; localStorage.removeItem(k); window.__t = t; } }); const s = JSON.parse(JSON.parse(await p.evaluate(() => window.__t)).datos); for (const [i, tel] of [['p1', '50211111111'], ['p2', '50222222222'], ['p3', '50233333333']]) s.cli.push({ id: i, n: 'Zoila', tel, nota: '' });
    await p.evaluate(t => localStorage.setItem('silla-a', t), empaca(s, new Date().toISOString())); await p.reload(); await p.waitForSelector('.cita'); await p.click('footer [data-a=nueva]'); await p.fill('#nom', 'Zoila jueves 5 gel'); assert.equal(await p.locator('.personas button').count(), 3); assert.equal(await p.locator('[data-a=guardar]').count(), 1);
    await p.click('.personas [data-c=p3]'); await p.click('[data-a=guardar]'); await p.waitForTimeout(80); const c = (await p.lee()).cit.at(-1); assert.deepEqual([c.cli, c.d, c.h], ['p3', '2026-12-24', 1020]);
  }),
  caso('dos pestañas: editar una nota no deshace el cambio de hora hecho en la otra', async () => {
    const a = await abre(), p = await a.context().newPage(); p.setDefaultTimeout(8000); await p.clock.install({ time: new Date(HOY + 'T11:20:00-06:00') }); await p.goto(sv.url); await p.waitForSelector('.cita'); const c = (await a.lee()).cit.find(q => q.d === HOY && q.h === 960);
    await p.click(`.cita[data-c="${c.id}"]`); await p.click('[data-a=editar]'); await a.click(`.cita[data-c="${c.id}"]`); await a.click('[data-a=mover]'); await a.click('.hr:not(.oc):not(.poco):not(.si) >> nth=0'); await a.waitForTimeout(150); const h = (await a.lee()).cit.find(q => q.id === c.id).h; assert.notEqual(h, 960);
    if (!await p.locator('details[open]').count()) await p.click('summary'); await p.fill('[data-m="c.nota"]', 'corto'); await p.click('[data-a=guardar]'); await p.waitForTimeout(150); const z = (await a.lee()).cit.find(q => q.id === c.id); assert.deepEqual([z.h, z.nota], [h, 'corto']);
  }),
  caso('un deshacer del ejemplo no entra en la agenda propia, y volver a agregar a alguien del equipo no la duplica', async () => {
    const p = await abre({ vacia: true }); await p.click('.liga[data-a=paso]'); await p.click('[data-a=ejemplo]'); await p.locator('.cita:not(.bloq)').last().click(); await p.click('.papel [data-a=quitar]'); await p.waitForSelector('#aviso.si'); await p.clock.runFor(300); await p.click('[data-a=mio]'); assert.equal(await p.locator('#aviso.si').count(), 0); await p.click('[data-a=empezar]'); assert.equal((await p.lee()).cit.length, 0);
    const q = await abre({ equipo: true }); await q.click('[data-a=ajustes]'); await q.click('[data-v=equipo]'); await q.click('[data-a=eqNo][data-v=b]'); await q.fill('#eq', 'rosa'); await q.click('[data-a=eqOk]'); const e = (await q.lee()).eq; assert.equal(e.length, 2); assert.ok(!e[1].off);
  }),
  ...['es', 'en', 'ko'].map(l => caso(`la llamada de práctica se termina tocando solo lo marcado: ${l}`, async () => {
    const p = await abre({ vacia: true, w: 320, h: 568 }); await p.click(`[data-a=lang][data-v=${l}]`); await p.click('[data-a=practica]'); let n = 0; while (!await p.locator('.resumen').count() && n < 9) { assert.equal(await p.locator('.aqui').count(), 1); await p.click('.aqui', { force: false }); await p.clock.runFor(400); n++; }
    assert.equal(n, 6); await p.click('.accion [data-a=mio]'); await p.waitForSelector('.oficios'); await p.click('[data-a=empezar]'); const s = await p.lee(); assert.equal(s.cit.length + s.cli.length, 0); assert.equal(await p.locator('.guia, .aqui, .demo').count(), 0);
  })),
  caso('la agenda recién abierta dice qué hacer a cualquier hora, y la práctica devuelve la propia sin tocarla', async () => {
    const p = await abre({ vacia: true }); await p.clock.setSystemTime(new Date(HOY + 'T17:40:00-06:00')); await p.click('[data-a=paso]'); await p.click('[data-a=empezar]'); assert.ok(await p.locator('.brocha').isVisible()); await p.click('[data-a=ajustes]'); await p.click('[data-v=horario]'); await p.click('[data-a=abre][data-v="0"]'); await p.click('.cabeza [data-a=cerrar]'); await p.clock.runFor(400);
    await p.click('.estrena [data-a=practica]'); await p.click('[data-a=sinGuia]'); await p.reload(); await p.click('[data-a=mio]'); const s = await p.lee(); assert.ok(s.cfg.horas[0]); assert.equal(s.cli.length, 0); assert.ok(!s.cfg.demo); await p.click('.brocha'); assert.equal(await p.locator('.h-nueva [data-a=guardar]').count(), 0); await p.click('.hr >> nth=0'); await p.fill('#nom', 'Zoila'); await p.click('[data-a=guardar]'); await p.waitForTimeout(80); assert.equal((await p.lee()).cit.length, 1); assert.equal(await p.locator('.estrena').count(), 0);
  }),
  caso('una cita que pasa de medianoche también se ve al día siguiente', async () => {
    const p = await abre(); await p.click('footer [data-a=nueva]'); await p.fill('[data-m=hora]', '23:30'); await p.fill('#nom', 'Zoila'); await p.click('[data-a=srv][data-v=acrilico]'); await p.click('[data-a=guardar]'); await p.waitForTimeout(80); const c = (await p.lee()).cit.at(-1); assert.equal(c.h, 1410);
    await p.click('.semana [data-d="2026-12-24"]'); assert.match(await p.innerText(`.cita.ayer[data-c="${c.id}"]`), /Zoila[^]*Desde anoche/);
  }),
  caso('el precio se pone al apuntar, vale para la próxima y sale en las cuentas aunque la cita no haya pasado', async () => {
    const p = await abre({ vacia: true }); await p.click('[data-a=paso]'); await p.click('[data-a=empezar]'); await p.click('.brocha'); await p.click('.hr:not(.poco) >> nth=-1'); await p.fill('#nom', 'Zoila'); await p.click('[data-a=srv] >> nth=0'); await p.fill('[data-m="c.q"]', '90'); await p.click('[data-a=guardar]'); await p.waitForTimeout(80);
    assert.equal((await p.lee()).srv[0].q, 90); assert.match(await p.innerText('#aviso'), /^Apuntada: Zoila/); await p.click('[data-a=ajustes]'); await p.click('[data-v=numeros]'); assert.match(await p.innerText('.cuerpo'), /Por venir: 1 cita, Q90/); await p.click('.cabeza .ico >> nth=0'); await p.waitForSelector('.h-ajustes');
    await p.click('[data-v=horario]'); await p.fill('[data-j="1,1"]', '19:00'); await p.click('[data-a=todosDias]'); const h = (await p.lee()).cfg.horas; assert.ok(h.slice(1).every(q => q[1] === 1140)); assert.ok(!h[0]);
  }),
  caso('agenda dañada: lo dice, no guarda nada hasta escoger, y se puede seguir con lo leído', async () => {
    for (const l of ['es', 'ko']) {
      const p = await abre({ l, h: 568, w: 320 }), n = (await p.lee()).cit.length; await p.evaluate(() => { const t = localStorage.getItem('silla-a') || localStorage.getItem('silla-b'); localStorage.setItem('silla-a', t.slice(0, -300)); localStorage.setItem('silla-b', t.slice(0, 900)); });
      const roto = await p.evaluate(() => localStorage.getItem('silla-a')); await p.reload(); await p.waitForSelector('.rescate .opcion'); await p.click('[data-a=lang][data-v=en]'); await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.clock.runFor(61000);
      assert.match(await p.innerText('.rescate h1'), /won’t open/); assert.equal(await p.evaluate(() => localStorage.getItem('silla-a')), roto); assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 320);
      await p.click('[data-a=deCero]'); assert.ok(await p.isVisible('.rescate')); await p.click('.opcion'); await p.waitForSelector('.dia'); assert.ok((await p.lee()).cit.length >= n - 4); await p.reload(); await p.waitForSelector('.dia');
    }
  }),
  caso('el aviso no tapa ningún botón y se va al cambiar de pantalla', async () => {
    for (const h of [568, 720]) {
      const p = await abre({ h, w: 320 }); await p.click('footer [data-a=nueva]'); await p.click('.hr:not(.oc):not(.poco)'); await p.fill('#nom', 'Zoila'); await p.click('[data-a=guardar]'); await p.waitForSelector('#aviso.si'); await p.clock.runFor(700);
      const r = async q => p.locator(q).first().boundingBox(), a = await r('#aviso'), m = await r('.pie [data-a=espacios]'), v = await r('.nav'); assert.ok(m.y + m.height <= a.y + 1, `${m.y + m.height} ${a.y}`); assert.ok(a.y + a.height <= v.y + 1);
      const c = await r(`.cita[data-c="${(await p.lee()).cit.at(-1).id}"]`), pie = await r('.pie'); assert.ok(c.y + 24 < pie.y, `la cita nueva se ve ${c.y} ${pie.y}`); await p.click('.nav [data-a=clientela]'); assert.equal(await p.locator('#aviso.si').count(), 0);
    }
  }),
  caso('si no se puede guardar, queda dicho en la pantalla hasta que se guarde', async () => {
    const p = await abre(); await p.evaluate(() => { const v = Storage.prototype.setItem; window.dev = () => { Storage.prototype.setItem = v; }; Storage.prototype.setItem = () => { throw new DOMException('x', 'QuotaExceededError'); }; });
    await p.click('footer [data-a=nueva]'); await p.click('.hr:not(.oc):not(.poco)'); await p.fill('#nom', 'Zoila'); await p.click('[data-a=guardar]'); await p.waitForSelector('.tira.mala'); await p.clock.runFor(20000); assert.ok(await p.isVisible('.tira.mala'));
    await p.evaluate(() => window.dev()); await p.click('[data-a=otraVez]'); await p.waitForSelector('.tira.mala', { state: 'detached' }); assert.ok((await p.lee()).cli.some(c => c.n === 'Zoila'));
  }),
  caso('pasar el cuaderno: varias citas pegadas se revisan, se guardan juntas y se deshacen', async () => {
    const p = await abre({ vacia: true, w: 320, h: 568 }); await p.click('[data-a=paso]'); await p.click('[data-a=empezar]'); await p.click('.estrena [data-a=pegar]'); await p.fill('#pega', 'Jueves\n9 Karla gel\n9:30 Andrea\nalgo raro 77\nviernes 3 pm <b>Eva</b>');
    assert.equal(await p.locator('#pegadas .renglon').count(), 3); assert.equal(await p.locator('.nose li').count(), 1); assert.match(await p.innerText('#pegadas'), /Se cruza con|9:30/); assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 320); assert.equal((await p.lee()).cit.length, 0);
    await p.click('[data-a=pegaOk]'); await p.waitForTimeout(80); let s = await p.lee(); assert.equal(s.cit.length, 3); assert.equal(s.cli.length, 3); assert.equal(s.cit[0].d, '2026-12-24'); assert.equal(s.cit[1].h, 570);
    await p.click('#aviso [data-a=aviso]'); await p.waitForTimeout(80); s = await p.lee(); assert.equal(s.cit.length + s.cli.length, 0);
  }),
  caso('un nombre con código se ve como texto', async () => { const p = await abre(); await p.click('footer [data-a=nueva]'); await p.fill('#nom', '<img src=x onerror=alert(1)>"\''); await p.click('[data-a=srv]'); await p.click('.hr:not(.oc):not(.poco) >> nth=0'); await p.click('[data-a=guardar]'); await p.waitForTimeout(80); assert.equal(await p.locator('.cita img').count(), 0); assert.equal((await p.lee()).cli.at(-1).n, '<img src=x onerror=alert(1)>"\''); }),
  caso('cambiar de idioma traduce los servicios de fábrica', async () => { const p = await abre(); await p.click('[data-a=ajustes]'); await p.click('[data-a=lang][data-v=ko]'); await p.waitForTimeout(50); assert.equal((await p.lee()).srv.find(q => q.k === 'mani').n, '손 케어'); assert.equal(await p.innerText('.cabeza h2'), '설정'); }),
  caso('al volver después de un rato se abre en hoy', async () => { const p = await abre(); await p.click('.semana button >> nth=4'); await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await p.clock.setSystemTime(new Date(HOY + 'T12:20:00-06:00')); await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: false }); document.dispatchEvent(new Event('visibilitychange')); }); assert.ok(await p.locator('.semana .es-hoy.si').count()); }),
  ...['es', 'en', 'ko'].flatMap(l => [[320, 568], [412, 860]].map(([w, h]) => caso(`nada se sale ni queda chico: ${l} ${w}`, async () => {
    const p = await abre({ l, w, h }), mira = async n => { await p.waitForTimeout(20); const m = await p.evaluate(() => { const r = [], v = document.querySelector('.papel') || document.querySelector('#app'); for (const e of v.querySelectorAll('button, a, input, h1, h2, .campo')) { const q = e.getBoundingClientRect(); if (!q.width || e.closest('.dias, .dia')) continue; if (q.right > innerWidth + 1 || q.left < -1) r.push('se sale ' + (e.className || e.tagName)); if (/BUTTON|A/.test(e.tagName) && q.height < 40) r.push(`bajito ${e.dataset.a} ${Math.round(q.height)}`); } for (const e of v.querySelectorAll('.b, .chip, .liga')) if (e.scrollWidth > e.clientWidth + 1) r.push('cortado ' + e.textContent); return [...new Set(r)]; }); assert.deepEqual(m, [], n); };
    await mira('día'); for (const k of ['espacios', 'nueva', 'mes', 'numeros']) { await p.locator(`[data-a=${k}]`).first().click(); await mira(k); await p.click('.cabeza [data-a=cerrar]'); await p.waitForTimeout(260); await p.clock.runFor(300); }
    await p.click('[data-a=ajustes]'); for (const k of ['servicios', 'horario', 'equipo', 'negocio', 'avisos', 'copia', 'pais', 'fuentes']) { await p.click(`[data-a=hoja][data-v=${k}]`); await mira(k); await p.click('.cabeza .ico >> nth=0'); } await p.click('[data-a=hoja][data-v=numeros]'); await mira('cuentas'); await p.click('.cabeza [data-a=cerrar]'); await p.clock.runFor(300); await p.click('[data-a=semana]'); await mira('semana'); await p.click('.nav [data-a=agenda]'); await p.locator('.cita:not(.bloq)').last().click(); await mira('cita'); await p.click('[data-a=mover]'); await mira('mover'); await p.click('.cabeza [data-a=cerrar]'); await p.clock.runFor(300); await p.click('[data-a=ajustes]'); await p.click('.cabeza [data-a=cerrar]'); await p.clock.runFor(300); await p.click('[data-a=clientela]'); await mira('clientela'); await p.click('[data-a=persona]'); await mira('persona');
  }))),
]);
await b.close(); sv.cierra(); console.log(`${bien} bien`); if (ERR.length) { console.error(ERR.join('\n')); process.exit(1); }
