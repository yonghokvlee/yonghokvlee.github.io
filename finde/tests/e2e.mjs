// Recorrido real en el navegador: lo que una persona toca y lo que debe pasar.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { servir } from '../scripts/servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
mkdirSync('pruebas', { recursive: true });
const srv = await servir('dist'), nav = await chromium.launch(), agenda = JSON.parse(readFileSync('datos/eventos.json', 'utf8'));
const abrir = async ({ fecha = '2026-12-26T09:00:00-06:00', remoto = null, escala = 1, prefs = { paso: 0 }, reloj = false } = {}) => {
  const c = await nav.newContext({ reducedMotion: 'reduce', viewport: { width: 360, height: 740 }, deviceScaleFactor: escala }), errores = [], salio = [];
  await c.route((u) => u.hostname !== '127.0.0.1', (r) => {
    const u = r.request().url();
    if (u.endsWith('eventos.json')) return remoto ? r.fulfill({ json: remoto, headers: { 'access-control-allow-origin': '*' } }) : r.abort();
    salio.push(u); return r.fulfill({ body: 'ok', contentType: 'text/html' });
  });
  if (prefs) await c.addInitScript((d) => { if (!localStorage.getItem('finde:prefs')) localStorage.setItem('finde:prefs', JSON.stringify(d)); }, prefs);
  const p = await c.newPage(); p.on('pageerror', (e) => errores.push(e.message));
  await (reloj ? p.clock.install({ time: new Date(fecha) }) : p.clock.setFixedTime(new Date(fecha))); await p.goto(srv.url); await p.getByTestId('listo').waitFor();
  return { p, c, errores, salio };
};
const papeles = (p) => p.locator('[data-testid^="van-"]').getAttribute('data-testid').then((y) => +y.slice(4));
const picks = (p) => p.locator('[data-testid^="pick-"]').evaluateAll((x) => x.map((y) => y.dataset.testid.slice(5)));
const casos = {
  async 'sin configurar nada ya hay tres planes'() { const { p, errores } = await abrir({ escala: 2 }); assert.equal((await picks(p)).length, 3); assert.deepEqual(errores, []); await p.screenshot({ path: 'pruebas/inicio.png' }); },
  async 'Instagram y la publicación original abren a un toque'() {
    const { p, c, salio } = await abrir(); const id = (await picks(p))[0];
    for (const b of ['insta', 'fuente']) { const [n] = await Promise.all([c.waitForEvent('page'), p.getByTestId(`${b}-${id}`).click()]); await n.waitForLoadState(); }
    const e = agenda.eventos.find((x) => x.id === id); assert.ok(salio.includes(e.instagram) && salio.includes(e.fuente.url), salio.join());
  },
  async 'WhatsApp lleva título, fecha, lugar y fuente'() {
    const { p, c, salio } = await abrir(); const id = (await picks(p))[0], e = agenda.eventos.find((x) => x.id === id);
    const [n] = await Promise.all([c.waitForEvent('page'), p.getByTestId(`compartir-${id}`).click()]); await n.waitForLoadState();
    const t = new URL(salio.find((u) => u.startsWith('https://wa.me/'))).searchParams.get('text'); for (const x of [e.titulo.es, '26 de diciembre', e.lugar, e.fuente.url]) assert.ok(t.includes(x), x);
  },
  async 'la lluvia cambia los planes a bajo techo'() { const { p } = await abrir(); await p.getByTestId('omitir').click(); await p.getByTestId('lluvia').click(); const r = await picks(p); assert.ok(r.length && r.every((id) => agenda.eventos.find((e) => e.id === id).techo !== false)); await p.screenshot({ path: 'pruebas/lluvia.png' }); },
  async 'edad, zona y siesta se guardan al reabrir'() {
    const { p } = await abrir(); await p.getByTestId('omitir').click(); await p.getByTestId('perfil').click(); await p.getByTestId('edad-3').click(); await p.getByTestId('zona-Zona 10').click(); await p.getByTestId('siesta-13-15').click(); await p.waitForTimeout(400); await p.screenshot({ path: 'pruebas/ajustes.png' });
    await p.getByTestId('cerrar-ajustes').click(); await p.reload(); await p.getByTestId('listo').waitFor(); assert.match(await p.getByTestId('perfil').innerText(), /3 años · Z10/);
  },
  async 'guardar un plan y verlo en guardados'() { const { p } = await abrir(); const id = (await picks(p))[0]; await p.getByTestId(`guardar-${id}`).click(); await p.reload(); await p.getByTestId('guardados').click(); assert.equal(await p.getByTestId(`evento-${id}`).count(), 1); },
  async 'cambiar de día cambia los planes'() { const { p } = await abrir({ prefs: { idioma: 'es', edad: 4, zona: 'Zona 10', paso: 3 } }); const a = await picks(p); await p.getByTestId('dia-2026-12-27').click(); const b = await picks(p); assert.notDeepEqual(a, b); assert.ok(b.includes('cayaland-galletas-1227')); },
  async 'de noche muestra el plan de mañana, y a la mañana siguiente es el mismo'() {
    const { p } = await abrir({ fecha: '2026-12-27T20:00:00-06:00', prefs: { idioma: 'es', edad: 4, zona: 'Zona 10', paso: 3 } }), ids = () => p.locator('[data-testid^="pick-"]').evaluateAll((x) => x.map((y) => y.dataset.testid));
    assert.equal(await p.getByTestId('dia-2026-12-28').getAttribute('aria-pressed'), 'true'); const noche = await ids(); assert.equal(noche.length, 3); assert.equal(await p.getByTestId('manana').count(), 0);
    await p.waitForTimeout(300); await p.clock.setFixedTime(new Date('2026-12-28T08:00:00-06:00')); await p.reload(); await p.getByTestId('listo').waitFor(); assert.deepEqual(await ids(), noche);
  },
  async 'de noche se puede marcar a dónde fueron hoy'() {
    const { p } = await abrir({ fecha: '2026-12-27T09:00:00-06:00', prefs: { idioma: 'es', edad: 4, zona: 'Zona 10', paso: 3 }, escala: 2 }), [id] = await picks(p); await p.waitForTimeout(300);
    await p.getByTestId('ver-casa').click(); assert.equal(await p.getByTestId('fueron-hoy').count(), 0); await p.clock.setFixedTime(new Date('2026-12-27T20:00:00-06:00')); await p.reload(); await p.getByTestId('listo').waitFor();
    await p.getByTestId('ver-casa').click(); await p.getByTestId('fueron-hoy').scrollIntoViewIfNeeded(); await p.screenshot({ path: 'pruebas/fueron.png' }); await p.getByTestId(`fueron-${id}`).click(); assert.equal(await papeles(p), 1); assert.equal(await p.getByTestId(`fueron-${id}`).count(), 0);
  },
  async 'día flojo ofrece otro día'() { const { p } = await abrir({ fecha: '2026-12-25T10:00:00-06:00', remoto: { ...agenda, eventos: agenda.eventos.filter((e) => !e.id.startsWith('iv-') && !['irtra-petapa', 'naciones-unidas', 'erick-barrondo', 'paz-pescadito', 'campos-roosevelt'].includes(e.id)) } }); await p.getByTestId('otro-dia').waitFor(); await p.screenshot({ path: 'pruebas/navidad.png' }); await p.getByTestId('otro-dia').click(); assert.equal((await picks(p)).length, 3); },
  async 'sin nada gratis lo dice y muestra lo que cuesta'() { const { p } = await abrir({ remoto: { ...agenda, eventos: agenda.eventos.map((e) => (e.precio === 0 ? { ...e, precio: 5 } : e)) } }); await p.getByText('Q5').first().waitFor(); await p.getByTestId('omitir').click(); await p.getByTestId('gratis').click(); assert.equal(await p.getByTestId('pagados').count(), 1); assert.ok((await picks(p)).length); },
  async 'la agenda nueva llega sin actualizar la app'() {
    const e = { ...agenda.eventos[0], id: 'nuevo', titulo: { es: 'Plan nuevo', en: 'New', ko: '새 행사' }, zona: 'Zona 9', lugar: 'Otro lugar' };
    const { p } = await abrir({ remoto: { ...agenda, actualizado: '2026-12-26', eventos: [e, ...agenda.eventos] } }); await p.getByText('Plan nuevo').waitFor({ timeout: 5000 });
  },
  async 'el anuncio va debajo de los tres planes, dice Anuncio y no tapa los enlaces'() {
    const x = { es: 'Fiesta de prueba', en: 'Test party', ko: '테스트' }, p0 = { id: 'x', negocio: 'Negocio', titulo: x, texto: x, url: 'https://ejemplo.com/', desde: '2026-12-01', hasta: '2026-12-31' };
    const { p, c, salio } = await abrir({ remoto: { ...agenda, anuncios: [p0] }, escala: 2 }), a = p.getByTestId('anuncio-tres'); await a.waitFor();
    assert.match(await a.innerText(), /^Anuncio/); const ids = await picks(p); assert.equal(ids.length, 3);
    assert.ok((await a.boundingBox()).y > (await p.getByTestId(`pick-${ids[2]}`).boundingBox()).y); await a.scrollIntoViewIfNeeded(); await p.screenshot({ path: 'pruebas/anuncio.png' });
    const [n] = await Promise.all([c.waitForEvent('page'), p.getByTestId(`fuente-${ids[0]}`).click()]); await n.waitForLoadState(); assert.ok(salio.includes(agenda.eventos.find((e) => e.id === ids[0]).fuente.url));
  },
  async 'la semana se abre solo si la persona lo pide'() { const { p } = await abrir({ escala: 2 }); assert.equal(await p.locator('[data-testid^="semana-"]').count(), 0); await p.getByTestId('ver-semana').click(); await p.getByTestId('compartir-semana').scrollIntoViewIfNeeded(); assert.ok(await p.locator('[data-testid^="semana-"]').count() >= 5); await p.screenshot({ path: 'pruebas/semana.png' }); },
  async 'al abrir por primera vez dice para qué es y pide una sola cosa'() { const { p } = await abrir({ escala: 2 }); assert.match(await p.getByTestId('lema').innerText(), /dónde llevar a tu peque/); assert.equal(await p.locator('[data-testid^="dia-"]').count(), 0); await p.screenshot({ path: 'pruebas/primera.png' }); await p.getByTestId('omitir').click(); assert.equal(await p.getByTestId('lema').count(), 0); assert.ok(await p.locator('[data-testid^="dia-"]').count()); },
  async 'la primera vez se presenta en dos pantallas y no vuelve a salir'() {
    const { p, errores } = await abrir({ prefs: null, escala: 2 }); await p.getByTestId('intro').waitFor(); assert.equal((await picks(p)).length, 0); await p.screenshot({ path: 'pruebas/intro-1.png' });
    await p.getByTestId('intro-sigue').click(); await p.screenshot({ path: 'pruebas/intro-2.png' }); await p.getByTestId('intro-sigue').click(); assert.equal(await p.getByTestId('intro').count(), 0); await p.getByTestId('p-edad-3').waitFor();
    await p.reload(); await p.getByTestId('listo').waitFor(); assert.equal(await p.getByTestId('intro').count(), 0); assert.deepEqual(errores, []);
  },
  async 'la presentación se puede saltar'() { const { p } = await abrir({ prefs: null }); await p.getByTestId('intro-saltar').click(); assert.equal((await picks(p)).length, 3); },
  async 'las licencias completas se leen sin salir de la app'() { const { p, salio } = await abrir({ prefs: { idioma: 'es', edad: 4, zona: 'Zona 10', paso: 3 } }); await p.getByTestId('perfil').click(); await p.getByTestId('licencias').click(); await p.getByText('SIL OPEN FONT LICENSE').first().waitFor({ state: 'attached' }); await p.getByTestId('volver-licencias').click(); await p.getByTestId('cerrar-ajustes').click(); assert.deepEqual(salio, []); },
  async 'los ajustes enlazan la política de privacidad'() { const { p, salio } = await abrir({ prefs: { idioma: 'es', edad: 4, zona: 'Zona 10', paso: 3 } }); await p.getByTestId('perfil').click(); const [q] = await Promise.all([p.context().waitForEvent('page'), p.getByTestId('privacidad').click()]); await q.waitForLoadState(); assert.ok(salio.some((u) => u.endsWith('/finde/privacidad.html'))); },
  async 'al lanzar no hay ningún anuncio'() { const { p } = await abrir(); assert.equal(await p.locator('[data-testid^="anuncio-"]').count(), 0); assert.ok(!/Anuncio/.test(await p.getByTestId('listo').innerText())); },
  async 'el juego del día suma a la racha y se guarda'() { const { p } = await abrir({ escala: 2 }); await p.getByTestId('ver-casa').click(); assert.equal(await p.getByTestId('racha').count(), 0); await p.getByTestId('hacer-reto').click(); await p.reload(); await p.getByTestId('ir-casa').click(); await p.getByTestId('reto-hecho').waitFor(); assert.match(await p.getByTestId('racha').innerText(), /^1 día seguido$/); await p.getByTestId('reto').scrollIntoViewIfNeeded(); await p.screenshot({ path: 'pruebas/reto.png' }); },
  async 'marcar «Ya fuimos» borda su figura en la tela'() { const { p } = await abrir({ escala: 2 }); const id = (await picks(p))[0]; await p.getByTestId(`abrir-${id}`).click(); await p.getByTestId(`fuimos-${id}`).click(); await p.reload(); await p.getByTestId(`abrir-${id}`).click(); await p.getByTestId(`ver-tela-${id}`).click(); assert.equal(await papeles(p), 1); assert.match(await p.getByTestId('tela').innerText(), /1 de 12/); },
  async 'doce papeles terminan un barrilete y el siguiente empieza otro'() { const T = (n) => Array.from({ length: n }, (_, k) => `2026-11-${String(k + 1).padStart(2, '0')}|jirafa`); for (const [n, texto, viejas, puestas] of [[12, /Ya vuela/, 0, 12], [15, /Barrilete 2. 3 de 12/, 1, 3]]) { const { p } = await abrir({ escala: 2, prefs: { idioma: 'es', edad: 4, zona: 'Zona 10', tejido: T(n) } }); await p.getByTestId('ver-casa').click(); assert.match(await p.getByTestId('tela').innerText(), texto); assert.equal(await p.getByTestId('telas-viejas').count(), viejas); assert.equal(await papeles(p), puestas); await p.getByTestId('trivia').scrollIntoViewIfNeeded(); await p.screenshot({ path: `pruebas/tela-${n}.png` }); } },
  async 'el peque elige la figura del día y queda bordada'() { const { p } = await abrir({ escala: 2 }); await p.getByTestId('ver-casa').click(); await p.getByTestId('hacer-reto').click(); await p.getByTestId('figura-1').click(); await p.waitForTimeout(1100); await p.screenshot({ path: 'pruebas/tela.png' }); await p.reload(); await p.getByTestId('ver-casa').click(); assert.equal(await p.getByTestId('figura-1').count(), 0); assert.equal(await papeles(p), 1); },
  async 'el barrilete sorpresa abre un lugar que no está entre los tres'() { const { p } = await abrir({ escala: 2 }); const ids = await picks(p); await p.getByTestId('que-elija').click(); await p.waitForTimeout(400); await p.getByTestId('carta-3').click(); const salio = await p.getByTestId('salio').innerText(); assert.ok(salio); for (const id of ids) assert.notEqual(salio, agenda.eventos.find((e) => e.id === id).titulo.es); await p.waitForTimeout(300); await p.screenshot({ path: 'pruebas/sorpresa.png' }); },
  async 'más planes sale de diez en diez'() { const { p } = await abrir(); await p.getByTestId('ver-mas').click(); const n = () => p.locator('[data-testid^="evento-"]').count(); assert.equal(await n(), 10); await p.getByTestId('otra-tanda').click(); assert.equal(await n(), 20); },
  async 'el peque elige el plan tocando un dibujo'() { const { p } = await abrir({ escala: 2 }); const ids = await picks(p); await p.getByTestId('que-elija').click(); await p.waitForTimeout(400); await p.screenshot({ path: 'pruebas/sorteo.png' }); await p.getByTestId('carta-1').click(); await p.waitForTimeout(1000); await p.screenshot({ path: 'pruebas/salio.png' }); assert.equal(await p.getByTestId('salio').innerText(), agenda.eventos.find((e) => e.id === ids[1]).titulo.es); await p.getByTestId('otra-vez').click(); await p.getByTestId('cerrar-sorteo').click(); await p.waitForTimeout(400); assert.equal((await picks(p)).length, 3); },
  async 'un plan publicado con la app abierta aparece sin cerrarla'() {
    const remoto = { ...agenda, actualizado: '2026-12-26' }, e = { ...agenda.eventos.find((x) => x.precio === 0 && x.techo), id: 'nuevo-vivo', lugar: 'Lugar nuevo', zona: 'Zona 10', titulo: { es: 'Recién publicado', en: 'New', ko: '새 행사' }, cuando: [{ desde: '2026-12-26', hasta: '2026-12-26', de: '15:00' }], puntual: true, fijo: undefined };
    const { p } = await abrir({ remoto, reloj: true }); assert.equal(await p.getByText('Recién publicado').count(), 0);
    remoto.eventos = [e, ...agenda.eventos]; await p.clock.runFor(10 * 60_000 + 500); await p.getByText('Recién publicado').waitFor({ timeout: 5000 });
  },
  async 'la primera vez, tres toques y los planes dicen para quién son'() {
    const { p } = await abrir(); await p.getByTestId('p-edad-3').click(); await p.getByTestId('p-zona-Zona 10').click(); await p.getByTestId('p-siesta-13-15').click();
    assert.equal(await p.getByTestId('inicio3').count(), 0); assert.match(await p.getByTestId('titulo-dia').innerText(), /peque de 3 años/); await p.reload(); await p.getByTestId('listo').waitFor(); assert.equal(await p.getByTestId('inicio3').count(), 0);
  },
  async 'la pregunta del día se contesta una vez y queda guardada'() { const { p } = await abrir({ prefs: { idioma: 'es', edad: 4, zona: 'Zona 10' } }); await p.getByTestId('ver-casa').click(); await p.getByTestId('trivia-0').click(); await p.getByTestId('trivia-dada').waitFor(); await p.reload(); await p.getByTestId('ver-casa').click(); await p.getByTestId('trivia-dada').waitFor(); assert.equal(await p.getByTestId('trivia-0').count(), 0); },
  async 'una agenda dañada se ignora'() { const { p, errores } = await abrir({ remoto: { version: 9 } }); await p.waitForTimeout(300); assert.equal((await picks(p)).length, 3); assert.deepEqual(errores, []); },
  async 'inglés y coreano completos'() { for (const i of ['en', 'ko']) { const { p, errores } = await abrir({ escala: 2 }); await p.getByTestId(`idioma-${i}`).click(); await p.waitForTimeout(150); const t = await p.getByTestId('listo').innerText(); assert.ok(!/undefined|Gratis\b/.test(t)); assert.deepEqual(errores, []); await p.screenshot({ path: `pruebas/idioma-${i}.png` }); } },
};
let mal = 0;
await Promise.all(Object.entries(casos).map(async ([n, f]) => { try { await f(); console.log('ok  ', n); } catch (e) { mal++; console.log('MAL ', n, '\n   ', e.message.split('\n').slice(0, 4).join('\n    ')); } }));
await nav.close(); srv.cerrar(); process.exit(mal ? 1 : 0);
