// Recorrido real en el navegador: lo que una persona toca y lo que debe pasar.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { servir } from '../scripts/servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
mkdirSync('pruebas', { recursive: true });
const srv = await servir('dist'), nav = await chromium.launch(), agenda = JSON.parse(readFileSync('datos/eventos.json', 'utf8'));
const abrir = async ({ fecha = '2026-12-26T09:00:00-06:00', remoto = null, escala = 1, prefs = { paso: 3 }, reloj = false } = {}) => {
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
const picks = (p) => p.locator('[data-testid^="pick-"]').evaluateAll((x) => x.map((y) => y.dataset.testid.slice(5)));
const casos = {
  async 'la foto dice de dónde sale: del lugar, con permiso o de ambiente'() {
    const con = structuredClone(agenda), url = 'https://yonghokvlee.github.io/finde/fotos/prueba.webp', ev = (id) => con.eventos.find((e) => e.id === id);
    con.actualizado = '2026-12-31'; ev('iv-circo-1226').imagen = { url, credito: 'Centro de prueba', permiso: '2026-12-24' };
    const { p, c, salio, errores } = await abrir({ remoto: con, escala: 2, prefs: { paso: 3, guardados: ['iv-circo-1226', 'museo-ninos-fin-2026', 'cayaland-galletas-1227'] } }); await p.getByTestId('guardados').click();
    const credito = async (id) => { await p.getByTestId(`abrir-${id}`).first().click(); await p.waitForTimeout(400); const x = await p.getByTestId('credito').innerText(); if (id.startsWith('museo')) { await p.screenshot({ path: 'pruebas/lugar.png' }); const [n] = await Promise.all([c.waitForEvent('page'), p.getByTestId('credito').click()]); await n.waitForLoadState(); } await p.getByTestId('cerrar-detalle').click(); return x; };
    assert.match(await credito('iv-circo-1226'), /Foto: Centro de prueba/); assert.ok(salio.includes(url));
    assert.match(await credito('museo-ninos-fin-2026'), /Foto del lugar.*CC BY-SA 4\.0/); assert.ok(salio.some((u) => u.startsWith('https://commons.wikimedia.org/wiki/File:')));
    assert.match(await credito('cayaland-galletas-1227'), /ambiente/); assert.deepEqual(errores, []);
  },
  async 'sin configurar nada ya hay tres planes'() { const { p, errores } = await abrir({ escala: 2 }); assert.equal((await picks(p)).length, 3); assert.deepEqual(errores, []); await p.screenshot({ path: 'pruebas/inicio.png' }); },
  async 'Instagram y la publicación original abren a un toque'() {
    const { p, c, salio } = await abrir(); const id = (await picks(p)).find((x) => agenda.eventos.find((e) => e.id === x).instagram); await p.getByTestId(`abrir-${id}`).click();
    for (const b of ['insta', 'fuente']) { const [n] = await Promise.all([c.waitForEvent('page'), p.getByTestId(`${b}-${id}`).click()]); await n.waitForLoadState(); }
    const e = agenda.eventos.find((x) => x.id === id); assert.ok(salio.includes(e.instagram) && salio.includes(e.fuente.url), salio.join());
  },
  async 'WhatsApp lleva título, fecha, lugar y fuente'() {
    const { p, c, salio } = await abrir(); const id = (await picks(p))[0], e = agenda.eventos.find((x) => x.id === id); await p.getByTestId(`abrir-${id}`).click();
    const [n] = await Promise.all([c.waitForEvent('page'), p.getByTestId(`compartir-${id}`).click()]); await n.waitForLoadState();
    const t = new URL(salio.find((u) => u.startsWith('https://wa.me/'))).searchParams.get('text'); for (const x of [e.titulo.es, '26 de diciembre', e.lugar, e.fuente.url]) assert.ok(t.includes(x), x);
  },
  async 'la lluvia cambia los planes a bajo techo'() { const { p } = await abrir(); await p.getByTestId('lluvia').click(); const r = await picks(p); assert.ok(r.length && r.every((id) => agenda.eventos.find((e) => e.id === id).techo !== false)); await p.screenshot({ path: 'pruebas/lluvia.png' }); },
  async 'edad, zona y siesta se guardan al reabrir'() {
    const { p } = await abrir(); await p.getByTestId('perfil').click(); await p.getByTestId('edad-3').click(); await p.getByTestId('zona-Zona 10').click(); await p.getByTestId('siesta-13-15').click(); await p.waitForTimeout(400); await p.screenshot({ path: 'pruebas/ajustes.png' });
    await p.getByTestId('cerrar-ajustes').click(); await p.reload(); await p.getByTestId('listo').waitFor(); assert.match(await p.getByTestId('perfil').innerText(), /3 años\s·\sZ10/);
  },
  async 'guardar un plan y verlo en guardados'() { const { p } = await abrir(); const id = (await picks(p))[0]; await p.getByTestId(`guardar-${id}`).click(); await p.reload(); await p.getByTestId('guardados').click(); assert.equal(await p.getByTestId(`evento-${id}`).count(), 1); },
  async 'cambiar de día cambia los planes'() { const { p } = await abrir({ prefs: { idioma: 'es', edad: 4, zona: 'Zona 10', paso: 3 } }); const a = await picks(p); await p.getByTestId('dia-2026-12-27').click(); const b = await picks(p); assert.notDeepEqual(a, b); assert.ok(b.includes('cayaland-galletas-1227')); },
  async 'de noche muestra el plan de mañana, y a la mañana siguiente es el mismo'() {
    const { p } = await abrir({ fecha: '2026-12-27T20:00:00-06:00', prefs: { idioma: 'es', edad: 4, zona: 'Zona 10', paso: 3 } }), ids = () => p.locator('[data-testid^="pick-"]').evaluateAll((x) => x.map((y) => y.dataset.testid));
    assert.equal(await p.getByTestId('dia-2026-12-28').getAttribute('aria-pressed'), 'true'); const noche = await ids(); assert.equal(noche.length, 3);
    await p.waitForTimeout(300); await p.clock.setFixedTime(new Date('2026-12-28T08:00:00-06:00')); await p.reload(); await p.getByTestId('listo').waitFor(); assert.deepEqual(await ids(), noche);
  },
  async 'día flojo ofrece otro día'() { const { p } = await abrir({ fecha: '2026-12-25T10:00:00-06:00', remoto: { ...agenda, eventos: agenda.eventos.filter((e) => !e.id.startsWith('iv-') && !['ciudad-vieja-globos', 'zoo-aurora', 'irtra-petapa', 'naciones-unidas', 'erick-barrondo', 'paz-pescadito', 'campos-roosevelt'].includes(e.id)) } }); await p.getByTestId('otro-dia').waitFor(); await p.screenshot({ path: 'pruebas/navidad.png' }); await p.getByTestId('otro-dia').click(); assert.equal((await picks(p)).length, 3); },
  async 'sin nada gratis lo dice y muestra lo que cuesta'() { const { p } = await abrir({ remoto: { ...agenda, eventos: agenda.eventos.map((e) => (e.precio === 0 ? { ...e, precio: 5 } : e)) } }); await p.getByText('Q5').first().waitFor(); await p.getByTestId('gratis').click(); assert.equal(await p.getByTestId('pagados').count(), 1); assert.ok((await picks(p)).length); },
  async 'la agenda nueva llega sin actualizar la app'() {
    const e = { ...agenda.eventos[0], id: 'nuevo', titulo: { es: 'Plan nuevo', en: 'New', ko: '새 행사' }, zona: 'Zona 9', lugar: 'Otro lugar' };
    const { p } = await abrir({ remoto: { ...agenda, actualizado: '2026-12-27', eventos: [e, ...agenda.eventos] } }); await p.getByTestId('ver-eventos').click(); await p.getByText('Plan nuevo').waitFor({ timeout: 5000 });
  },
  async 'el anuncio va debajo de los tres planes, dice Anuncio y no tapa los enlaces'() {
    const x = { es: 'Fiesta de prueba', en: 'Test party', ko: '테스트' }, p0 = { id: 'x', negocio: 'Negocio', titulo: x, texto: x, url: 'https://ejemplo.com/', desde: '2026-12-01', hasta: '2026-12-31' };
    const { p, c, salio } = await abrir({ remoto: { ...agenda, anuncios: [p0] }, escala: 2 }), a = p.getByTestId('anuncio-tres'); await a.waitFor();
    assert.match(await a.innerText(), /^Anuncio/); const ids = await picks(p); assert.equal(ids.length, 3);
    assert.ok((await a.boundingBox()).y > (await p.getByTestId(`pick-${ids[2]}`).boundingBox()).y); await a.scrollIntoViewIfNeeded(); await p.screenshot({ path: 'pruebas/anuncio.png' });
    await p.getByTestId(`abrir-${ids[0]}`).click(); const [n] = await Promise.all([c.waitForEvent('page'), p.getByTestId(`fuente-${ids[0]}`).click()]); await n.waitForLoadState(); assert.ok(salio.includes(agenda.eventos.find((e) => e.id === ids[0]).fuente.url));
  },
  async 'las licencias completas se leen sin salir de la app'() { const { p, salio } = await abrir({ prefs: { idioma: 'es', edad: 4, zona: 'Zona 10', paso: 3 } }); await p.getByTestId('perfil').click(); await p.getByTestId('licencias').click(); await p.getByText('SIL OPEN FONT LICENSE').first().waitFor({ state: 'attached' }); await p.getByTestId('volver-licencias').click(); await p.getByTestId('cerrar-ajustes').click(); assert.deepEqual(salio, []); },
  async 'los ajustes enlazan la política de privacidad'() { const { p, salio } = await abrir({ prefs: { idioma: 'es', edad: 4, zona: 'Zona 10', paso: 3 } }); await p.getByTestId('perfil').click(); const [q] = await Promise.all([p.context().waitForEvent('page'), p.getByTestId('privacidad').click()]); await q.waitForLoadState(); assert.ok(salio.some((u) => u.endsWith('/finde/privacidad.html'))); },
  async 'al lanzar no hay ningún anuncio'() { const { p } = await abrir(); assert.equal(await p.locator('[data-testid^="anuncio-"]').count(), 0); assert.ok(!/Anuncio/.test(await p.getByTestId('listo').innerText())); },
  async 'los lugares de siempre salen de diez en diez y llenan la lista en febrero'() { const { p } = await abrir({ fecha: '2027-02-13T09:00:00-06:00', remoto: { ...agenda, actualizado: '2027-02-12', eventos: agenda.eventos.filter((e) => e.fijo) } }); await p.getByTestId('todos-eventos').click(); await p.getByTestId('sin-eventos').waitFor(); const n = () => p.getByTestId('siempre').locator('[data-testid^="evento-"]').count(); assert.equal(await n(), 10); await p.getByTestId('otra-tanda').click(); assert.equal(await n(), 20); },
  async 'otra idea cambia el primero, y lo que ya visitaron no vuelve a salir'() {
    const { p, errores } = await abrir({ prefs: { idioma: 'es', edad: 4, zona: 'Zona 10', paso: 3 } }), [a] = await picks(p); await p.getByTestId('otra').click(); assert.ok(!(await picks(p)).includes(a));
    const [b] = await picks(p); await p.getByTestId(`abrir-${b}`).click(); await p.getByTestId(`fuimos-${b}`).click(); await p.getByTestId('apartado').waitFor(); await p.getByTestId('cerrar-detalle').click(); await p.reload(); await p.getByTestId('listo').waitFor(); const v = await picks(p); assert.equal(v.length, 3); assert.ok(!v.includes(b)); assert.equal(v[0], a, 'lo que solo se saltó regresa al abrir de nuevo'); assert.deepEqual(errores, []);
  },
  async 'cómo llegar está a un toque en la primera tarjeta'() { const { p, c, salio } = await abrir(); const [id] = await picks(p); const [n] = await Promise.all([c.waitForEvent('page'), p.getByTestId(`ir-${id}`).click()]); await n.waitForLoadState(); assert.ok(salio.some((u) => u.startsWith('https://www.google.com/maps/dir/'))); },
  async 'un plan publicado con la app abierta aparece sin cerrarla'() {
    const remoto = { ...agenda, actualizado: '2026-12-27' }, e = { ...agenda.eventos.find((x) => x.precio === 0 && x.techo), id: 'nuevo-vivo', lugar: 'Lugar nuevo', zona: 'Zona 10', titulo: { es: 'Recién publicado', en: 'New', ko: '새 행사' }, cuando: [{ desde: '2026-12-26', hasta: '2026-12-26', de: '15:00' }], puntual: true, fijo: undefined };
    const { p } = await abrir({ remoto, reloj: true }); await p.getByTestId('ver-eventos').click(); assert.equal(await p.getByText('Recién publicado').count(), 0);
    remoto.eventos = [e, ...agenda.eventos]; await p.clock.runFor(10 * 60_000 + 500); await p.getByText('Recién publicado').waitFor({ timeout: 5000 });
  },
  async 'los eventos se ven por fecha y por centro comercial, con mapa e Instagram a un toque'() {
    const { p, c, salio, errores } = await abrir({ escala: 2, prefs: { idioma: 'es', edad: 4, zona: 'Zona 10', paso: 3 } }); await p.getByTestId('vienen').waitFor(); await p.getByTestId('ver-eventos').click(); await p.getByTestId('evento-iv-circo-1226').waitFor(); await p.screenshot({ path: 'pruebas/eventos.png' });
    await p.getByTestId('por-lugar').click(); await p.screenshot({ path: 'pruebas/centros.png' }); await p.getByTestId('abrir-centro-Interplaza Villalobos').click(); assert.ok(await p.locator('[data-testid^="evento-iv-"]').count() >= 9);
    for (const b of ['insta-centro-Interplaza Villalobos', 'mapa-iv-circo-1226', 'waze-iv-circo-1226']) { if (b.startsWith('mapa')) await p.getByTestId('abrir-iv-circo-1226').click(); const [n] = await Promise.all([c.waitForEvent('page'), p.getByTestId(b).click()]); await n.waitForLoadState(); }
    assert.ok(salio.includes('https://www.instagram.com/interplazavillalobos/') && salio.some((u) => u.startsWith('https://www.google.com/maps/dir/') && decodeURIComponent(u).includes('Interplaza Villalobos')) && salio.some((u) => u.startsWith('https://waze.com/ul?q=Interplaza')), salio.join());
    await p.getByTestId('cerrar-detalle').click(); await p.getByTestId('eventos-gratis').click(); assert.equal(await p.getByTestId('evento-iv-pinatas-1227').count(), 0); assert.deepEqual(errores, []);
  },
  async 'no hay juegos: solo hoy, eventos y guardados'() { const { p } = await abrir(); assert.deepEqual(await p.locator('[role=tab]').allInnerTexts(), ['Hoy', 'Eventos', 'Guardados']); for (const x of ['reto', 'trivia', 'tela', 'que-elija']) assert.equal(await p.getByTestId(x).count(), 0); },
  async 'la portada pide edad y zona en una sola pantalla y solo avanza con el botón'() {
    const { p, errores } = await abrir({ prefs: null, escala: 2 }); assert.match(await p.getByTestId('lema').innerText(), /dónde llevar a tu peque/); assert.equal((await picks(p)).length, 0); await p.screenshot({ path: 'pruebas/portada.png' });
    for (const [x, y] of [[60, 60], [180, 120], [300, 60], [100, 330]]) await p.mouse.click(x, y);
    assert.equal(await p.getByTestId('portada').count(), 1); await p.getByTestId('p-edad-3').click(); await p.getByTestId('elegir-zona').click(); await p.screenshot({ path: 'pruebas/portada-zonas.png' }); await p.getByTestId('p-zona-Zona 10').click(); assert.equal(await p.getByTestId('portada').count(), 1);
    await p.getByTestId('empezar').click(); assert.equal(await p.getByTestId('portada').count(), 0); assert.equal(await p.getByTestId('lema').count(), 0); assert.match(await p.getByTestId('titulo-dia').innerText(), /peque de 3 años/); assert.match(await p.getByTestId('perfil').innerText(), /3 años\s·\sZ10/);
    await p.reload(); await p.getByTestId('listo').waitFor(); assert.equal(await p.getByTestId('portada').count(), 0); assert.deepEqual(errores, []);
  },
  async 'sin contestar nada también se puede entrar'() { const { p } = await abrir({ prefs: null }); await p.getByTestId('empezar').click(); assert.equal((await picks(p)).length, 3); },
  async 'la hoja se abre, guarda y se cierra'() { const { p } = await abrir({ escala: 2 }); const id = (await picks(p))[0]; await p.getByTestId(`abrir-${id}`).click(); await p.waitForTimeout(400); await p.screenshot({ path: 'pruebas/hoja.png' }); await p.getByTestId(`hoja-guardar-${id}`).click(); await p.getByTestId('cerrar-detalle').click(); await p.getByTestId(`detalle-${id}`).waitFor({ state: 'detached' }); assert.equal(await p.getByTestId(`guardar-${id}`).getAttribute('aria-pressed'), 'true'); },
  async 'en pantalla ancha la lista usa más columnas y no se estira'() { const { p } = await abrir({ prefs: { paso: 3 } }); await p.setViewportSize({ width: 1500, height: 900 }); await p.getByTestId('ver-eventos').click(); await p.waitForTimeout(200); assert.ok((await p.getByTestId('eventos').boundingBox()).width <= 1040); assert.ok((await p.getByTestId('ver-eventos').boundingBox()).width < 200); await p.screenshot({ path: 'pruebas/ancha.png' }); },
  async 'la edad llega hasta antes de primaria'() { const { p } = await abrir({ prefs: null }); assert.equal(await p.getByTestId('p-edad-6').count(), 1); assert.equal(await p.getByTestId('p-edad-7').count(), 0); },
  async 'una agenda dañada se ignora'() { const { p, errores } = await abrir({ remoto: { version: 9 } }); await p.waitForTimeout(300); assert.equal((await picks(p)).length, 3); assert.deepEqual(errores, []); },
  async 'con la agenda vieja lo dice y no recomienda eventos con fecha'() {
    const { p, errores } = await abrir({ fecha: '2027-01-20T09:00:00-06:00', escala: 2, remoto: { ...agenda, actualizado: '2027-01-02' }, prefs: { idioma: 'es', edad: 3, zona: 'Zona 10', paso: 3 } });
    await p.getByTestId('agenda-vieja').getByText(/2 de enero/).waitFor({ timeout: 5000 }); assert.ok((await picks(p)).every((id) => agenda.eventos.find((e) => e.id === id).fijo)); assert.equal(await p.getByTestId('vienen').count(), 0); assert.equal(await p.getByTestId('finde').locator('[data-testid^="abrir-"]').count(), 2); await p.screenshot({ path: 'pruebas/vieja.png' });
    await p.getByTestId('ver-eventos').click(); assert.equal(await p.getByTestId('evento-blippi-0221').count(), 0); await p.getByTestId('anunciados').click(); await p.getByTestId('evento-blippi-0221').waitFor(); assert.deepEqual(errores, []);
  },
  async 'si el dato es viejo no dice abierto: dice que suele abrir y el botón es confirmar'() {
    const viejo = { ...agenda, actualizado: '2027-02-08', eventos: agenda.eventos.filter((e) => e.fijo).map((e) => ({ ...e, verificado: '2026-12-26' })) }, { p } = await abrir({ fecha: '2027-02-09T10:00:00-06:00', remoto: viejo, prefs: { idioma: 'es', edad: 3, zona: 'Zona 10', paso: 3 } });
    const [id] = await picks(p), t = await p.getByTestId('listo').innerText(); assert.match(t, /Suele abrir/); assert.doesNotMatch(t, /Abierto hasta/); await p.getByTestId(`confirmar-${id}`).waitFor(); await p.getByTestId(`ir-${id}`).waitFor();
  },
  async 'en un feriado sin datos lo admite en vez de adivinar'() { const { p } = await abrir({ fecha: '2027-05-01T09:00:00-06:00', remoto: { ...agenda, actualizado: '2027-04-30' } }); assert.match(await p.getByTestId('vacio').innerText(), /no sabemos qué abre/); },
  async 'un guardado que cambió o desapareció lo dice, y no queda como lista vacía'() {
    const id = 'sophos-cuentos-0110', remoto = structuredClone(agenda), prefs = { idioma: 'es', edad: 4, zona: 'Zona 10', paso: 3 }, { p } = await abrir({ remoto, prefs, reloj: true });
    await p.getByTestId('ver-eventos').click(); await p.getByTestId(`guardar-${id}`).click(); await p.getByTestId('guardados').click(); await p.getByTestId(`evento-${id}`).waitFor(); assert.equal(await p.getByTestId(`cambio-${id}`).count(), 0);
    const e = remoto.eventos.find((x) => x.id === id); e.cuando = [{ desde: '2027-01-09', hasta: '2027-01-09', de: '10:00' }]; await p.clock.runFor(10 * 60_000 + 500); await p.getByTestId(`cambio-${id}`).waitFor({ timeout: 5000 });
    remoto.eventos = remoto.eventos.filter((x) => x.id !== id); await p.clock.runFor(10 * 60_000 + 500); await p.getByTestId(`ido-${id}`).waitFor({ timeout: 5000 }); assert.match(await p.getByTestId(`ido-${id}`).innerText(), /Ya no está en la agenda/); await p.getByTestId(`quitar-${id}`).click(); assert.equal(await p.getByTestId(`ido-${id}`).count(), 0);
  },
  async 'la duda también va en el mensaje de WhatsApp'() {
    const { p, c, salio } = await abrir(); await p.getByTestId('ver-eventos').click(); await p.getByTestId('abrir-iv-reyes-0102').click(); const [n] = await Promise.all([c.waitForEvent('page'), p.getByTestId('compartir-iv-reyes-0102').click()]); await n.waitForLoadState();
    assert.match(new URL(salio.find((u) => u.startsWith('https://wa.me/'))).searchParams.get('text'), /2 de febrero/);
  },
  async 'en guardados lo que ya cerró pasa a su próximo día'() {
    const { p } = await abrir({ fecha: '2026-12-30T21:10:00-06:00', prefs: { paso: 3, guardados: ['zoo-aurora', 'iv-dulcero-1230', 'fraijanes-hielo'] } }); await p.getByTestId('guardados').click(); await p.getByTestId('evento-zoo-aurora').waitFor();
    const t = await p.getByTestId('listo').innerText(); assert.doesNotMatch(t, /Abierto|miércoles, 30/i); assert.match(await p.getByTestId('ido-iv-dulcero-1230').innerText(), /Ya terminó/); assert.match(await p.getByTestId('ido-fraijanes-hielo').innerText(), /No sabemos si sigue/);
  },
  async 'la hoja abierta se corrige cuando llega una agenda nueva'() {
    const remoto = structuredClone(agenda), id = 'sophos-cuentos-0110', { p } = await abrir({ remoto, reloj: true }); await p.getByTestId('ver-eventos').click(); await p.getByTestId(`abrir-${id}`).click();
    remoto.eventos.find((x) => x.id === id).cuando = [{ desde: '2027-01-09', hasta: '2027-01-09', de: '10:00' }]; await p.clock.runFor(10 * 60_000 + 500); await p.getByTestId(`detalle-${id}`).getByText(/9 de enero/).first().waitFor({ timeout: 5000 });
    remoto.eventos = remoto.eventos.filter((x) => x.id !== id); await p.clock.runFor(10 * 60_000 + 500); await p.getByTestId(`detalle-${id}`).waitFor({ state: 'detached', timeout: 5000 });
  },
  async 'al agotar las ideas lo dice y deja empezar de nuevo'() {
    const { p } = await abrir({ fecha: '2027-01-01T10:00:00-06:00', prefs: { idioma: 'es', edad: 3, zona: 'Zona 1', paso: 3 } }); for (let k = 0; k < 11 && await p.getByTestId('otra').count(); k++) await p.getByTestId('otra').click();
    if (!(await picks(p)).length) { assert.match(await p.getByTestId('vacio').innerText(), /No tenemos más ideas/); await p.getByTestId('de-nuevo').click(); } assert.ok((await picks(p)).length);
  },
  async 'atrás cierra la hoja y regresa a hoy antes de salir de la app'() {
    const { p, errores } = await abrir(), id = (await picks(p))[0], arriba = () => p.evaluate(() => location.href), url = await arriba();
    await p.getByTestId(`abrir-${id}`).click(); await p.goBack(); await p.getByTestId(`detalle-${id}`).waitFor({ state: 'detached' });
    await p.getByTestId('perfil').click(); await p.goBack(); await p.getByTestId('ajustes').waitFor({ state: 'detached' });
    await p.getByTestId('ver-eventos').click(); await p.getByTestId('abrir-iv-circo-1226').click(); await p.goBack(); await p.getByTestId('detalle-iv-circo-1226').waitFor({ state: 'detached' }); assert.equal(await p.getByTestId('eventos').count(), 1);
    await p.getByTestId('abrir-iv-circo-1226').click(); await p.getByTestId('cerrar-detalle').click(); await p.waitForTimeout(200); await p.goBack(); await p.getByTestId('titulo-dia').waitFor(); assert.equal(await arriba(), url); assert.deepEqual(errores, []);
  },
  async 'lo guardado para otro día se queda en ese día'() {
    const { p } = await abrir(); await p.getByTestId('dia-2027-01-03').click(); const id = (await picks(p)).find((x) => agenda.eventos.find((e) => e.id === x).fijo); await p.getByTestId(`guardar-${id}`).click(); await p.getByTestId('guardados').click();
    assert.match(await p.getByTestId('listo').innerText(), /Domingo, 3 de enero/); await p.reload(); await p.getByTestId('guardados').click(); assert.match(await p.getByTestId('listo').innerText(), /Domingo, 3 de enero/);
    await p.getByTestId(`guardar-${id}`).click(); assert.equal(await p.getByTestId(`evento-${id}`).count(), 0); await p.getByTestId('deshacer').click(); await p.getByTestId(`evento-${id}`).waitFor(); assert.match(await p.getByTestId('listo').innerText(), /Domingo, 3 de enero/);
  },
  async 'otra idea no se mueve de lugar y volver regresa paso a paso'() {
    const { p } = await abrir({ prefs: { idioma: 'es', edad: 3, zona: 'Zona 10', paso: 3 } }), van = [(await picks(p))[0]], sitio = async () => JSON.stringify(await p.getByTestId('otra').boundingBox()), donde = await sitio();
    for (let k = 0; k < 6; k++) { await p.getByTestId('otra').click(); van.push((await picks(p))[0]); assert.equal(await sitio(), donde); }
    for (let k = 5; k > 0; k--) await p.getByTestId('previo').click();
    assert.equal((await picks(p))[0], van[1]); assert.equal(await sitio(), donde); await p.getByTestId('previo').click(); assert.equal((await picks(p))[0], van[0]); assert.equal(await p.getByTestId('previo').count(), 0);
  },
  async 'guardar un plan para dos días no borra el otro, y deshacer alcanza para varios'() {
    const { p } = await abrir({ fecha: '2026-12-29T09:00:00-06:00', prefs: { paso: 3, guardados: ['museo-ninos-fin-2026'], fechas: { 'museo-ninos-fin-2026': '2027-01-02' } } }), id = 'museo-ninos-fin-2026', veces = () => p.getByTestId(`evento-${id}`).count();
    await p.getByTestId('ver-eventos').click(); await p.getByTestId('ev-dia-2027-01-03').click(); while (!(await veces())) await p.getByTestId('otra-tanda').click(); assert.equal(await p.getByTestId(`guardar-${id}`).getAttribute('aria-pressed'), 'false'); await p.getByTestId(`guardar-${id}`).click();
    await p.getByTestId('guardados').click(); assert.equal(await veces(), 2); await p.getByTestId(`guardar-${id}`).first().click(); assert.equal(await veces(), 1); await p.getByTestId(`guardar-${id}`).first().click(); assert.equal(await veces(), 0);
    await p.getByTestId('deshacer').click(); assert.equal(await veces(), 1); await p.getByTestId('deshacer').click(); assert.equal(await veces(), 2); assert.equal(await p.getByTestId('deshacer').count(), 0);
  },
  async 'dos toques seguidos en guardar lo dejan guardado'() {
    const { p } = await abrir(), [id] = await picks(p), b = p.getByTestId(`guardar-${id}`).first(); await b.dblclick(); await p.waitForTimeout(200); assert.equal(await b.getAttribute('aria-pressed'), 'true');
  },
  async 'la lista se puede ver por día y llega con el día que ya veían'() {
    const { p, errores } = await abrir({ escala: 2, prefs: { idioma: 'es', edad: 3, zona: 'Zona 10', paso: 3 } }); await p.getByTestId('dia-2027-01-02').click(); await p.getByTestId('ver-eventos').click(); await p.getByTestId('un-dia').getByText('Sábado, 2 de enero').waitFor(); await p.getByTestId('abrir-iv-reyes-0102').waitFor(); await p.waitForTimeout(200); await p.screenshot({ path: 'pruebas/un-dia.png' });
    await p.goBack(); assert.match(await p.getByTestId('titulo-dia').innerText(), /Sábado/); await p.goBack(); assert.match(await p.getByTestId('titulo-dia').innerText(), /Hoy/); await p.getByTestId('ver-eventos').click(); await p.getByText('Hoy, sábado, 26 de diciembre').waitFor(); assert.deepEqual(errores, []);
  },
  async 'atrás en las licencias regresa a los ajustes'() { const { p } = await abrir(); await p.getByTestId('perfil').click(); await p.getByTestId('licencias').click(); await p.getByTestId('licencias').waitFor({ state: 'detached' }); await p.goBack(); await p.getByTestId('cerrar-ajustes').waitFor(); await p.goBack(); await p.getByTestId('ajustes').waitFor({ state: 'detached' }); },
  async 'se pueden marcar varios hermanos y manda el menor'() {
    const { p, errores } = await abrir({ prefs: null, escala: 2 }); await p.getByTestId('p-edad-5').click(); await p.getByTestId('p-edad-2').click(); await p.getByTestId('empezar').click(); assert.match(await p.getByTestId('titulo-dia').innerText(), /peques de 2 y 5 años/); assert.match(await p.getByTestId('perfil').innerText(), /2 y 5 años/); assert.equal((await picks(p)).length, 3); await p.screenshot({ path: 'pruebas/hermanos.png' });
    await p.reload(); assert.match(await p.getByTestId('titulo-dia').innerText(), /2 y 5/); await p.getByTestId('perfil').click(); await p.getByTestId('edad-2').click(); await p.getByTestId('cerrar-ajustes').click(); assert.match(await p.getByTestId('titulo-dia').innerText(), /peque de 5 años/); assert.deepEqual(errores, []);
  },
  async 'si lo guardaron para otro día, la tarjeta dice para cuál'() {
    const { p } = await abrir({ fecha: '2026-12-29T09:00:00-06:00', prefs: { paso: 3, edad: 3, guardados: ['museo-ninos-fin-2026'], fechas: { 'museo-ninos-fin-2026': ['2027-01-03'] } } }), id = 'museo-ninos-fin-2026'; await p.getByTestId('ver-eventos').click(); while (!(await p.getByTestId(`evento-${id}`).count())) await p.getByTestId('otra-tanda').click();
    assert.equal(await p.getByTestId(`guardar-${id}`).getAttribute('aria-pressed'), 'false'); assert.match(await p.getByTestId(`para-${id}`).innerText(), /Dom 3/);
  },
  async 'con varios hermanos el precio suma a todos'() { const { p } = await abrir({ prefs: { idioma: 'es', edades: [3, 6], zona: 'Zona 13', paso: 3 } }); await p.getByTestId('ver-eventos').click(); assert.match(await p.getByTestId('evento-zoo-aurora').innerText(), /Q120\spara adulto \+ 2\sniños/); },
  async 'sin teléfono ni Instagram hay dónde buscar el horario'() { const { p, c, salio } = await abrir({ prefs: { paso: 3, edad: 3, guardados: ['campos-roosevelt'] } }); await p.getByTestId('guardados').click(); await p.getByTestId('abrir-campos-roosevelt').click(); const [n] = await Promise.all([c.waitForEvent('page'), p.getByTestId('buscar-campos-roosevelt').click()]); await n.waitForLoadState(); assert.ok(salio.some((u) => u.startsWith('https://www.google.com/search?'))); },
  async 'lo que apartaron tampoco sale en lo que viene, y el precio no repite lo aparte'() {
    const { p } = await abrir({ fecha: '2026-12-28T09:00:00-06:00', prefs: { idioma: 'es', edades: [2, 5], zona: 'Zona 10', paso: 3 } }), l = p.getByTestId('vienen').locator('[data-testid^="evento-"]'), id = (await l.first().getAttribute('data-testid')).slice(7);
    await p.getByTestId(`abrir-${id}`).first().click(); await p.getByTestId(`nova-${id}`).click(); await p.getByTestId('cerrar-detalle').click(); assert.equal(await p.getByTestId('vienen').getByTestId(`evento-${id}`).count(), 0);
    await p.getByTestId('ver-eventos').click(); while (!(await p.getByTestId('abrir-irtra-petapa').count())) await p.getByTestId('otra-tanda').click(); await p.getByTestId('abrir-irtra-petapa').click(); assert.equal((await p.getByTestId('detalle-irtra-petapa').innerText()).split('juegos aparte').length, 2);
  },
  async 'con un bebé lo primero es para bebés y lo de grandes va aparte'() {
    const { p } = await abrir({ fecha: '2027-01-08T09:00:00-06:00', prefs: { idioma: 'es', edades: [0], zona: 'Zona 10', paso: 3 } }); assert.equal((await picks(p))[0], 'kanajuyu');
    await p.getByTestId('ver-eventos').click(); assert.equal(await p.getByTestId('evento-skyzone-cayala').count(), 0); await p.getByTestId('abrir-mayores').click(); assert.ok(await p.getByTestId('mayores').locator('[data-testid^="evento-"]').count() > 3);
  },
  async 'al recargar con algo abierto, atrás no se queda sin hacer nada'() {
    const { p } = await abrir(); const id = (await picks(p))[0]; await p.getByTestId(`abrir-${id}`).click(); await p.waitForTimeout(100); await p.reload(); await p.getByTestId('listo').waitFor(); await p.waitForTimeout(400); assert.ok(!(await p.evaluate(() => history.state?.finde)));
  },
  async 'tocar muy rápido no saca de la app'() {
    const { p, errores } = await abrir(); await p.getByTestId('dia-2027-01-02').click(); await p.getByTestId('ver-eventos').click(); await p.getByTestId('ver-hoy').click(); await p.getByTestId('perfil').click(); await p.waitForTimeout(300);
    // Tres toques sin dejar que el navegador termine de regresar: antes dejaba la pantalla en blanco.
    await p.evaluate(async () => { for (const x of ['cerrar-ajustes', 'ver-eventos', 'abrir-']) { document.querySelector(`[data-testid^="${x}"]`)?.click(); await new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); } }).catch(() => {});
    await p.waitForTimeout(300); await p.goBack(); await p.waitForTimeout(200); await p.getByTestId('ver-eventos').click(); await p.getByTestId('guardados').click(); await p.getByTestId('ver-hoy').click(); await p.waitForTimeout(500);
    assert.ok(p.url().startsWith(srv.url)); assert.equal(await p.getByTestId('titulo-dia').count(), 1); assert.deepEqual(errores, []);
  },
  async 'con lluvia propone un día que sí tiene algo bajo techo'() { const { p } = await abrir({ fecha: '2026-12-29T10:00:00-06:00' }); await p.getByTestId('lluvia').click(); await p.getByTestId('dia-2026-12-31').click(); assert.equal((await picks(p)).length, 0); await p.getByTestId('otro-dia').click(); assert.ok((await picks(p)).length); },
  async 'por mall separa lo de grandes, y dos toques en ya fuimos no lo deshacen'() {
    const { p } = await abrir({ fecha: '2026-12-29T10:00:00-06:00', prefs: { paso: 3, edad: 1, guardados: ['zoo-aurora'] } }); await p.getByTestId('ver-eventos').click(); await p.getByTestId('por-lugar').click(); await p.getByTestId('abrir-centro-Ciudad Cayalá').click(); assert.match(await p.getByTestId('centro-Ciudad Cayalá').innerText(), /Para más grandes \([2-9]/);
    await p.getByTestId('guardados').click(); await p.getByTestId('abrir-zoo-aurora').click(); await p.getByTestId('fuimos-zoo-aurora').scrollIntoViewIfNeeded(); await p.getByTestId('fuimos-zoo-aurora').click(); await p.getByTestId('devolver-zoo-aurora').click(); await p.getByTestId('apartado').waitFor(); await p.getByTestId('cerrar-detalle').click(); assert.match(await p.getByTestId('evento-zoo-aurora').innerText(), /Ya fueron/);
  },
  async 'hoy regresa a hoy, y la lista completa se queda como la dejaron'() {
    const { p } = await abrir(), titulo = () => p.getByTestId('titulo-dia').innerText(); await p.getByTestId('dia-2027-01-02').click(); await p.getByTestId('ver-hoy').click(); assert.match(await titulo(), /Hoy/);
    await p.getByTestId('dia-2027-01-02').click(); await p.getByTestId('ver-eventos').click(); await p.getByTestId('un-dia').waitFor(); await p.getByTestId('ev-dia-todos').click(); await p.getByTestId('ver-hoy').click(); await p.getByTestId('ver-eventos').click(); assert.equal(await p.getByTestId('un-dia').count(), 0);
    await p.getByTestId('guardados').click(); await p.getByTestId('a-planes').click(); assert.match(await titulo(), /Hoy/);
  },
  async 'por mall respeta el día y lo que cae en la siesta no se propone'() {
    const { p } = await abrir({ fecha: '2027-01-02T09:30:00-06:00', prefs: { idioma: 'es', edad: 4, zona: 'Zona 10', siesta: '14-16', paso: 3 } }); assert.doesNotMatch(await p.getByTestId('listo').innerText(), /Cuentacuentos en Sophos/);
    await p.getByTestId('ver-eventos').click(); await p.getByTestId('por-lugar').click(); await p.getByTestId('ev-dia-2027-01-08').click(); await p.getByTestId('abrir-centro-Pradera Concepción').click(); const x = await p.getByTestId('centro-Pradera Concepción').innerText(); assert.match(x, /Vie 8/); assert.doesNotMatch(x, /Abierto hasta/);
  },
  async 'con lluvia y nada techado cerca se dice cuál es el más cercano'() {
    const { p, errores } = await abrir({ fecha: '2027-01-09T09:00:00-06:00', prefs: { paso: 3, edad: 3, zona: 'Jutiapa' } }); await p.getByTestId('lluvia').click();
    await p.getByTestId('techo-lejos').waitFor(); const [id] = await picks(p); await p.getByTestId(`abrir-${id}`).click(); assert.match(await p.getByRole('dialog').innerText(), /Bajo techo/); assert.deepEqual(errores, []);
  },
  async 'quien vive en otro departamento ve lo que tiene cerca o qué es lo más cercano'() {
    const { p, errores } = await abrir({ fecha: '2026-12-29T09:00:00-06:00', prefs: { paso: 0 } }); await p.getByTestId('elegir-zona').click(); await p.getByTestId('p-zona-deptos').click(); await p.getByTestId('p-zona-Cobán').scrollIntoViewIfNeeded(); await p.getByTestId('p-zona-Cobán').click(); await p.getByTestId('empezar').click();
    assert.match(await p.getByTestId('solo-capital').innerText(), /A menos de 25 km de Cobán tenemos 5 lugares/); assert.equal((await picks(p))[0], 'las-victorias');
    await p.getByTestId('perfil').click(); await p.getByTestId('zona-Salamá').click(); await p.getByTestId('cerrar-ajustes').click(); assert.match(await p.getByTestId('solo-capital').innerText(), /En Salamá todavía no tenemos/); assert.equal((await picks(p))[0], 'las-victorias');
    await p.getByTestId('abrir-las-victorias').click(); assert.equal(await p.getByTestId('viejo-las-victorias').getByText('los lunes').count(), 0); /* la duda es de lunes y fin de semana, y hoy es martes */ await p.getByTestId('cerrar-detalle').click();
    await p.getByTestId('ver-eventos').click(); await p.getByTestId('siempre').waitFor(); assert.match(await p.getByTestId('siempre').innerText(), /Las Victorias/); assert.deepEqual(errores, []);
  },
  async 'buscar trenes los encuentra, y al borrar vuelve la lista'() {
    const { p, errores } = await abrir({ fecha: '2027-01-09T09:30:00-06:00', escala: 2, prefs: { paso: 3, edades: [2, 6], zona: 'Zona 6' } }); await p.getByTestId('ver-eventos').click();
    await p.getByTestId('buscar').fill('Trenes'); await p.getByTestId('evento-pradera-trencito').waitFor(); await p.getByTestId('eventos-gratis').click(); assert.equal(await p.getByTestId('evento-pradera-trencito').count(), 0); await p.getByTestId('eventos-gratis').click();
    await p.getByTestId('buscar').fill('Trenes'); await p.getByTestId('evento-pradera-trencito').waitFor(); assert.match(await p.getByTestId('evento-ferrocarril').innerText(), /Dom 10/); assert.equal(await p.getByTestId('por-lugar').count(), 0); await p.screenshot({ path: 'pruebas/buscar.png' });
    await p.getByTestId('buscar').fill('zzzz'); assert.match(await p.getByTestId('hallados').innerText(), /No tenemos nada con «zzzz»/); await p.getByTestId('borrar-busca').click(); await p.getByTestId('por-lugar').waitFor(); assert.deepEqual(errores, []);
  },
  async 'buscar con un día elegido guarda para ese día'() {
    const { p } = await abrir({ fecha: '2027-01-24T10:00:00-06:00', escala: 2, prefs: { paso: 3, edades: [1, 5], zona: 'Zona 7' } }); await p.getByTestId('dia-2027-01-30').click(); await p.getByTestId('ver-eventos').click(); await p.getByTestId('buscar').fill('zoologico');
    assert.match(await p.getByTestId('evento-zoo-aurora').innerText(), /Sáb 30/); await p.screenshot({ path: 'pruebas/buscar-dia.png' }); await p.getByTestId('guardar-zoo-aurora').click(); await p.getByTestId('guardados').click(); await p.getByText('Sábado, 30 de enero').waitFor(); assert.equal(await p.getByTestId('mandar-2027-01-30').count(), 0);
    await p.getByTestId('ver-eventos').click(); await p.getByTestId('buscar').fill('antigua'); await p.getByTestId('guardar-cerro-cruz').click(); assert.equal(await p.getByTestId('evento-ferrocarril').count(), 0); await p.getByTestId('guardados').click(); const m = decodeURIComponent(await p.getByTestId('mandar-2027-01-30').getAttribute('href')); for (const x of ['Sábado, 30 de enero', 'Animales del zoológico', 'Cerro de la Cruz', 'google.com/maps']) assert.ok(m.includes(x), x); await p.screenshot({ path: 'pruebas/mandar.png' }); await p.getByTestId('ver-hoy').click(); await p.screenshot({ path: 'pruebas/hoy-vieja.png' });
  },
  async 'el precio suma los adultos que van'() {
    const { p } = await abrir({ fecha: '2027-01-30T09:00:00-06:00', escala: 2, prefs: { paso: 3, edades: [1, 5], zona: 'Zona 7' } }); await p.getByTestId('perfil').click(); await p.getByTestId('adultos-2').click(); await p.waitForTimeout(300); await p.screenshot({ path: 'pruebas/adultos.png' }); await p.getByTestId('cerrar-ajustes').click();
    await p.getByTestId('ver-eventos').click(); await p.getByTestId('buscar').fill('zoologico'); assert.match(await p.getByTestId('evento-zoo-aurora').innerText(), /Q180\spara 2\sadultos \+ 2\sniños/); await p.reload(); await p.getByTestId('perfil').click(); assert.equal(await p.getByTestId('adultos-2').getAttribute('aria-pressed'), 'true');
  },
  async 'los eventos de otros departamentos se avisan ese día y en la búsqueda'() {
    const { p } = await abrir({ fecha: '2027-01-03T11:00:00-06:00', escala: 2, prefs: { paso: 3, edades: [4], zona: 'Zona 11' } }); await p.getByTestId('ver-eventos').click(); await p.getByTestId('ev-dia-2027-01-06').click();
    await p.getByTestId('abrir-otros-deptos').click(); assert.match(await p.getByTestId('otros-deptos').innerText(), /Reyes/); await p.screenshot({ path: 'pruebas/otros-deptos.png' });
    await p.getByTestId('buscar').fill('reyes'); assert.match(await p.getByTestId('hallados').innerText(), /Cerca no encontramos nada/); await p.screenshot({ path: 'pruebas/busca-lejos.png' });
  },
  async 'en el detalle se dice cuántos adultos van y cambia el total'() {
    const { p } = await abrir({ fecha: '2027-01-30T09:00:00-06:00', escala: 2, prefs: { paso: 3, edades: [4], zona: 'Zona 7' } }); await p.getByTestId('ver-eventos').click(); await p.getByTestId('buscar').fill('zoologico'); await p.getByTestId('abrir-zoo-aurora').click();
    const d = p.getByTestId('detalle-zoo-aurora'); assert.match(await d.innerText(), /Q90\spara adulto \+ niño/); await p.getByTestId('van-3').click(); assert.match(await d.innerText(), /Q210\spara 3\sadultos \+ niño/); await p.screenshot({ path: 'pruebas/van.png' });
  },
  async 'desde Escuintla salen primero los de cerca, con el aviso del camino'() {
    const { p } = await abrir({ fecha: '2027-01-09T09:00:00-06:00', escala: 2, prefs: { paso: 3, edades: [2, 6], zona: 'Escuintla' } }); await p.getByTestId('dia-2027-01-10').click(); await p.waitForTimeout(300); await p.screenshot({ path: 'pruebas/escuintla.png', fullPage: true });
    assert.equal(await p.getByTestId('pick-viejo-oeste').count(), 1); await p.getByTestId('ver-eventos').click(); await p.getByTestId('buscar').fill('h2o'); await p.getByTestId('abrir-h2o-olas').click(); assert.match(await p.getByTestId('viejo-h2o-olas').innerText(), /Donde viven hay estado de sitio/); await p.getByTestId('cerrar-detalle').click();
    await p.getByTestId('guardados').click(); await p.getByTestId('ver-eventos').click(); assert.equal(await p.getByTestId('buscar').inputValue(), 'h2o');
  },
  async 'con Gratis puesto, la búsqueda dice que hay de pago'() {
    const { p } = await abrir({ fecha: '2027-01-12T13:00:00-06:00', escala: 2, prefs: { paso: 3, edades: [4], zona: 'Zona 1', gratis: true } }); await p.getByTestId('ver-eventos').click(); await p.getByTestId('eventos-gratis').click(); if ((await p.getByTestId('eventos-gratis').getAttribute('aria-pressed')) !== 'true') await p.getByTestId('eventos-gratis').click();
    await p.getByTestId('buscar').fill('museo de los niños'); await p.getByTestId('busca-sin-gratis').click(); assert.ok(await p.getByTestId('evento-museo-ninos-fin-2026').count() || /Niños/.test(await p.getByTestId('hallados').innerText()));
  },
  async 'al cerrar un detalle la lista queda donde estaba'() {
    const { p } = await abrir({ fecha: '2027-01-12T13:00:00-06:00', prefs: { paso: 3, edades: [4], zona: 'Zona 1' } }); await p.getByTestId('todos-eventos').scrollIntoViewIfNeeded(); const b = p.getByTestId('todos-eventos'), antes = (await b.boundingBox()).y, t = p.locator('[data-testid^="pick-"] [data-testid^="abrir-"]').last(), c = await t.boundingBox();
    await p.mouse.click(c.x + 40, c.y + c.height - 10); await p.getByTestId('cerrar-detalle').click(); await p.waitForTimeout(600); assert.equal((await b.boundingBox()).y, antes);
  },
  async 'otra idea cambia de tipo de lugar y confirmar está arriba del detalle'() {
    const { p } = await abrir({ fecha: '2027-01-23T08:00:00-06:00', escala: 2, prefs: { paso: 3, edades: [3, 5], zona: 'Zona 18' } }), van = []; for (let k = 0; k < 4; k++) { const [id] = await picks(p); van.push(agenda.eventos.find((e) => e.id === id).categoria); await p.getByTestId('otra').click(); await p.waitForTimeout(100); }
    assert.ok(new Set(van).size > 1 && van.some((x) => x !== van[0]) && !(van[0] === van[1] && van[1] === van[2]), van.join()); await p.getByTestId('ver-eventos').click(); await p.getByTestId('buscar').fill('h2o'); await p.getByTestId('abrir-h2o-olas').click(); await p.getByTestId('por-donde').getByTestId('buscar-h2o-olas').waitFor(); await p.waitForTimeout(300); await p.screenshot({ path: 'pruebas/por-donde.png' });
  },
  async 'al pedir otra idea a media pantalla, la nueva se ve desde arriba'() {
    const { p } = await abrir({ fecha: '2027-01-09T09:30:00-06:00', prefs: { paso: 3, edades: [2, 5], zona: 'Zona 6' } }); const tope = async () => (await p.getByTestId('titulo-dia').boundingBox()).y, antes = await tope();
    await p.getByTestId('listo').hover(); await p.mouse.wheel(0, 150); await p.waitForTimeout(200); assert.ok((await tope()) < antes); await p.getByTestId('otra').click(); await p.waitForTimeout(200); assert.equal(await tope(), antes);
  },
  async 'inglés y coreano completos'() { for (const i of ['en', 'ko']) { const { p, errores } = await abrir({ escala: 2 }); await p.getByTestId('perfil').click(); await p.getByTestId(`idioma-${i}`).click(); await p.getByTestId('cerrar-ajustes').click(); await p.waitForTimeout(150); const t = await p.getByTestId('listo').innerText(); assert.ok(!/undefined|Gratis\b/.test(t)); assert.deepEqual(errores, []); await p.screenshot({ path: `pruebas/idioma-${i}.png` }); } },
};
let mal = 0;
await Promise.all(Object.entries(casos).filter(([n]) => !process.argv[2] || n.includes(process.argv[2])).map(async ([n, f]) => { try { await f(); console.log('ok  ', n); } catch (e) { mal++; console.log('MAL ', n, '\n   ', e.message.split('\n').slice(0, 4).join('\n    ')); } }));
await nav.close(); srv.cerrar(); process.exit(mal ? 1 : 0);
