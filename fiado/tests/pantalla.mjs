// Usa la app de verdad en Chromium: cuenta toques, busca botones chicos, texto cortado y errores.
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import assert from 'node:assert/strict';
const { chromium } = createRequire('/')('playwright'); const raiz = new URL('../www/', import.meta.url).pathname, sal = process.argv[2] || '/tmp/pantallas'; fs.mkdirSync(sal, { recursive: true });
const tipo = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(raiz, q.url === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': tipo[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0); const U = `http://localhost:${srv.address().port}/`;
const b = await chromium.launch(), fallas = [];
async function sesion(o = {}) {
  const c = await b.newContext({ viewport: { width: o.w || 360, height: o.h || 720 }, locale: o.l || 'es-GT', timezoneId: 'America/Guatemala', reducedMotion: 'reduce', deviceScaleFactor: o.d || 1 }); const p = await c.newPage();
  p.on('pageerror', e => fallas.push('error: ' + e.message)); p.on('console', m => m.type() === 'error' && fallas.push('consola: ' + m.text()));
  await p.clock.install({ time: new Date(o.t || '2026-12-15T10:00:00-06:00') });
  if (o.nativo) { await p.addInitScript(o.nativo); await p.route('**/capacitor.js', r => r.fulfill({ contentType: 'text/javascript', body: '' })); }
  await p.goto(U); await p.waitForSelector('#q'); if (!o.nuevo) { await p.click('[data-a=ajustes]'); if (o.i) await p.click(`.pliego [data-i=${o.i}]`); await p.fill('#at', 'Tienda Rosita'); await p.click('[data-a=cerrar]'); await p.waitForTimeout(60); } return p;
}
const di = async (p, x) => { await p.fill('#q', x); await p.press('#q', 'Enter'); };
const pausa = p => p.waitForTimeout(60);
async function revisar(p, n) {
  await p.screenshot({ path: `${sal}/${n}.png` });
  const m = await p.evaluate(() => { const o = [], cap = document.querySelector('.pliego') || document.body; for (const x of cap.querySelectorAll('button,input')) { const r = x.getBoundingClientRect(); if (r.width && (r.height < 47.5 || r.width < 47.5)) o.push(`chico ${Math.round(r.width)}x${Math.round(r.height)} ${x.textContent || x.placeholder}`); } if (document.documentElement.scrollWidth > innerWidth) o.push('se sale a lo ancho'); for (const x of cap.querySelectorAll('.bt,.gr,.mon,.total,.wa')) if (x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).display !== 'inline') o.push('texto se sale: ' + x.textContent); return o; });
  for (const q of m) fallas.push(`${n}: ${q}`);
}
const saldo = async p => (await p.textContent('[data-t=total]'));
// 1. Fiar por texto, elegir entre parecidos, pagar, deshacer
let p = await sesion(); await revisar(p, '01-vacio');
await di(p, 'Doña Marta, dos aguas, quince quetzales'); await revisar(p, '02-confirmar'); await p.click('[data-a=apuntar]'); await pausa(p); assert.equal(await saldo(p), 'Q15');
for (const x of ['Don Chepe un cartón de huevos treinta y ocho', 'Marta López pan 12.50', 'Seño Lucky recarga 25', 'Juan el del taller tres cervezas 36']) { await di(p, x); if (await p.locator('[data-a=otro]').count()) await p.click('[data-a=otro]'); await p.click('[data-a=apuntar]'); await pausa(p); }
assert.equal(await saldo(p), 'Q126.50'); await revisar(p, '03-lista');
await di(p, 'Marta pan 5'); await revisar(p, '04-cual'); assert.equal(await p.locator('[data-a=elige]').count(), 2); await p.click('[data-a=elige]'); await pausa(p); assert.equal(await saldo(p), 'Q131.50');
await p.click('#aviso button'); assert.equal(await saldo(p), 'Q126.50');
// toques sin voz: cliente a la vista + 2 cifras + Fió = 4
await p.click('#lista [data-a=cli]'); await revisar(p, '05-cliente'); await p.click('[data-a=tec][data-i="2"]'); await p.click('[data-a=tec][data-i="0"]'); await p.click('[data-a=mov][data-i=fio]'); await pausa(p); assert.equal(await saldo(p), 'Q146.50');
await p.click('#lista [data-a=cli]'); await p.click('[data-a=mov][data-i=pago]'); await pausa(p); await revisar(p, '06-pago');
await p.click('#aviso button:nth-of-type(2)'); await revisar(p, '07-recibo'); assert.match(await p.inputValue('#mt'), /Recibí su pago/); await p.click('[data-a=cerrar]'); await pausa(p);
await p.click('[data-a=ocultar]'); assert.match(await saldo(p), /•••/); await p.click('[data-a=ocultar]');
await p.click('[data-a=ajustes]'); await revisar(p, '08-ajustes'); await p.click('.pliego [data-a=pasar]'); await p.fill('[data-l="0"][data-c=n]', 'Don Beto'); await p.fill('[data-l="0"][data-c=q]', '45'); await p.fill('[data-l="1"][data-c=n]', 'Doña Marta'); await p.fill('[data-l="1"][data-c=q]', '30'); await revisar(p, '09-cuaderno'); await p.click('[data-a=agregar]'); await pausa(p);
// datos y botón atrás
await p.click('#lista [data-a=cli]'); await p.click('[data-a=datos]'); await revisar(p, '10-datos'); await p.goBack(); await pausa(p); assert.equal(await p.locator('.pliego').count(), 0);
// recarga: no se pierde nada
const antes = await saldo(p); await p.reload(); await p.waitForSelector('[data-t=total]'); assert.equal(await saldo(p), antes);
// nombre con código no se ejecuta
await di(p, '<img src=x onerror=alert(1)> pan 5'); await p.click('[data-a=apuntar]').catch(() => { }); await pausa(p); assert.equal(await p.locator('main img').count(), 0);
// 2. Quincena: fiado del 10, cobro el 15, cola de WhatsApp
p = await sesion({ t: '2026-12-10T10:00:00-06:00' }); await p.evaluate(() => { window.abiertos = []; window.open = u => abiertos.push(u); });
for (const x of ['Doña Marta frijol 45', 'Don Chepe huevos 38']) { await di(p, x); await p.click('[data-a=apuntar]'); await pausa(p); } assert.equal(await p.locator('.cobro').count(), 0); await revisar(p, '11-antes');
await p.clock.setFixedTime(new Date('2026-12-15T10:00:00-06:00')); await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await revisar(p, '12-quincena'); assert.equal(await p.locator('.wa').count(), 2);
await p.click('.wa'); await p.fill('#mn', '5555 1234'); await revisar(p, '13-mensaje'); await p.click('[data-a=mandar]'); await pausa(p); assert.match(await p.evaluate(() => abiertos[0]), /wa\.me\/50255551234\?text=.*Q45/); assert.equal(await p.locator('.wa').count(), 1); await revisar(p, '14-seguir');
// pagó después del mensaje
await di(p, 'Doña Marta pagó 45'); await p.click('[data-a=apuntar]'); await pausa(p); assert.match(await p.textContent('#aviso'), /después de su mensaje/); await revisar(p, '14b-tras');
// Persona nueva: sin registro; pasa su cuaderno y el mismo día puede cobrar; el nombre de la tienda se pide en el mensaje
{ const p = await sesion({ nuevo: true, t: '2026-12-05T10:00:00-06:00' }); await p.evaluate(() => { window.abiertos = []; window.open = u => abiertos.push(u); }); await p.click('[data-a=pasar]'); for (const [i, n, q] of [[0, 'Doña Marta', '45'], [1, 'Don Chepe', '120'], [2, 'Beto', '15'], [3, 'Lupita', '60']]) { await p.fill(`[data-l="${i}"][data-c=n]`, n); await p.fill(`[data-l="${i}"][data-c=q]`, q); } await p.click('[data-a=agregar]'); await pausa(p); await revisar(p, '25-primer-dia'); assert.equal(await p.locator('.wa').count(), 3); await p.click('.wa'); await p.fill('#mti', 'Tienda Lupita'); await revisar(p, '26-primer-mensaje'); assert.match(await p.inputValue('#mt'), /Le saludamos de Tienda Lupita\./); await p.click('[data-a=mandar]'); await pausa(p); assert.match(decodeURIComponent(await p.evaluate(() => abiertos[0])), /Don Chepe.*Tienda Lupita.*Q120/); assert.equal(await p.locator('.wa').count(), 2); }
// 3. Cierre del día en la tarde
await p.clock.setFixedTime(new Date('2026-12-15T18:30:00-06:00')); await di(p, 'Don Beto pan 5'); await p.click('[data-a=apuntar]'); await pausa(p); await p.click('[data-a=cierre]'); await revisar(p, '15-cierre'); await p.click('[data-a=cerrar]'); await pausa(p); await p.click('[data-a=ajustes]'); await p.click('[data-a=mes]'); await pausa(p); await revisar(p, '16-mes'); await p.click('[data-a=cerrar]'); await pausa(p);
// 4. Pantalla chica, letra grande, coreano
p = await sesion({ w: 320, h: 568, i: 'ko' }); await di(p, 'Juan el del segundo nivel de la panadería cubeta de huevos 1250.75'); await revisar(p, '17-ko-chica'); await p.click('[data-a=apuntar]'); await pausa(p); await revisar(p, '18-ko-lista'); await p.click('#lista [data-a=cli]'); await revisar(p, '19-ko-cliente');
p = await sesion({ l: 'en-US', w: 412, h: 860 }); await revisar(p, '20-en');
// 5. Teléfono fingido: voz con varias versiones, foto leída, anuncios solo al cerrar el día
const nativo = () => { window.log = []; window.pruebaAnuncios = true; const mem = JSON.parse(sessionStorage.mem || '{}'); const L = (t, x, y) => ({ text: t, boundingBox: { left: x, right: x + 99, top: y, bottom: y + 20 } });
  window.Capacitor = { isNativePlatform: () => true, Plugins: { Preferences: { get: async ({ key }) => ({ value: mem[key] ?? null }), set: async ({ key, value }) => { mem[key] = value; sessionStorage.mem = JSON.stringify(mem); } }, App: { addListener() { }, exitApp() { } },
    SpeechRecognition: { available: async () => ({ available: true }), checkPermissions: async () => ({ speechRecognition: 'granted' }), start: async () => ({ matches: ['doña marta dos aguas quince quetzales', 'doña marca dos aguas'] }) },
    Camera: { getPhoto: async () => ({ path: 'x', webPath: 'icono.svg' }) }, TextRecognition: { processImage: async () => ({ blocks: [{ lines: [L('Doña Marta', 10, 100), L('Q45', 300, 103), L('Don Chepe', 10, 140)] }, { lines: [L('120.50', 300, 138), L('Hernán', 10, 180)] }] }) },
    LocalNotifications: { cancel: async () => { }, checkPermissions: async () => ({ display: 'granted' }), requestPermissions: async () => ({ display: 'granted' }), schedule: async x => { window.avisos = x.notifications.map(n => ({ ...n, at: +n.schedule.at })); } },
    AdMob: { requestConsentInfo: async () => ({ canRequestAds: true }), initialize: async () => log.push('ini'), prepareInterstitial: async () => log.push('carga'), showInterstitial: async () => log.push('pausa'), prepareRewardVideoAd: async () => { }, showRewardVideoAd: async () => log.push('premio') } } }; };
p = await sesion({ nativo, t: '2026-12-15T18:30:00-06:00' }); await p.click('.mic'); await p.waitForSelector('[data-a=apuntar]'); await p.click('[data-a=apuntar]'); await pausa(p); assert.equal(await saldo(p), 'Q15');
await p.click('[data-a=ajustes]'); await p.click('.pliego [data-a=pasar]'); await p.click('[data-a=fotoCuad]'); await pausa(p); await revisar(p, '21-foto'); assert.deepEqual(await p.$$eval('.lin input', L => L.slice(-8).map(x => x.value)), ['Doña Marta', '45', 'Don Chepe', '120.5', 'Hernán', '', '', '']); await p.click('[data-a=agregar]'); await pausa(p); assert.equal(await saldo(p), 'Q180.50');
await p.click('[data-a=cierre]'); await p.click('[data-a=cierreSi]'); await pausa(p); assert.ok(!(await p.evaluate(() => log)).includes('pausa'), 'primer día sin anuncio');
await p.clock.setFixedTime(new Date('2026-12-19T18:30:00-06:00')); await di(p, 'Don Chepe pan 5'); await p.click('[data-a=apuntar]'); await pausa(p); assert.ok(!(await p.evaluate(() => log)).includes('pausa')); await p.click('[data-a=cierre]'); await pausa(p); await p.click('[data-a=cierreSi]'); await pausa(p); assert.equal((await p.evaluate(() => log)).filter(x => x === 'pausa').length, 1);
// avisos sin nombres ni cantidades, y racha al cerrar otro día
await p.clock.setFixedTime(new Date('2026-12-20T18:30:00-06:00')); await di(p, 'Don Chepe pan 5'); await p.click('[data-a=apuntar]'); await pausa(p); await p.click('[data-a=cierre]'); await revisar(p, '22-racha'); assert.match(await p.textContent('.racha'), /\b2 días/); await p.click('[data-a=cierreSi]'); await p.clock.runFor(2000); await pausa(p); const av = await p.evaluate(() => window.avisos); assert.ok(av.length > 2); for (const a of av) assert.doesNotMatch(a.title + a.body, /Chepe|Marta|Q\d/); await revisar(p, '23-racha-inicio'); await p.click('[data-a=ajustes]'); await revisar(p, '24-ajustes');
// 6. Copia automática: se enciende, y en un teléfono nuevo el cuaderno vuelve solo
{ const disco = `${nativo}`.replace(/^\(\) => \{/, '').replace(/\}$/, '') + `; Capacitor.Plugins.Filesystem = { writeFile: async x => { sessionStorage.copia = x.data; return { uri: 'x' }; }, readFile: async () => { if (!sessionStorage.copia) throw 0; return { data: sessionStorage.copia }; } };`;
  const p = await sesion({ nativo: disco }); await di(p, 'Doña Marta pan 45'); await p.click('[data-a=apuntar]'); await pausa(p);
  await p.click('[data-a=ajustes]'); await revisar(p, '27-copia'); await p.click('#nu'); await pausa(p); assert.match(await p.evaluate(() => sessionStorage.copia), /Doña Marta/);
  await p.click('[data-a=privacidad]'); await p.waitForSelector('.priv:has-text("ML Kit")'); await revisar(p, '30-privacidad'); await p.goBack(); await pausa(p); await p.click('[data-a=ajustes]');
  await p.click('[data-a=licencias]'); await p.waitForSelector('.lic:has-text("rough-notation")'); await revisar(p, '28-licencias');
  await p.evaluate(() => { sessionStorage.mem = '{}'; }); await p.reload(); await p.waitForSelector('[data-t=total]'); assert.equal(await saldo(p), 'Q45');
  await p.click('[data-a=ajustes]'); assert.ok(await p.isChecked('#nu')); await p.click('#nu'); await pausa(p); assert.equal(await p.evaluate(() => sessionStorage.copia), '{}');
  await p.click('.ph [data-a=cerrar]'); await pausa(p); await di(p, 'Doña Marta pagó 45'); await p.click('[data-a=apuntar]'); await pausa(p); await revisar(p, '29-tachado'); assert.equal(await p.locator('svg.rough-annotation').count(), 1); }
// 7. Más que un cuaderno: el día de un vistazo, cuánto tarda en pagar, preguntas y semanas
{ const p = await sesion({ t: '2026-11-03T10:00:00-06:00' }); const en = async (f, x) => { await p.clock.setFixedTime(new Date(f)); await di(p, x); await p.click('[data-a=apuntar]'); await pausa(p); };
  await en('2026-11-03T10:00:00-06:00', 'Doña Marta frijol 90'); await en('2026-11-06T10:00:00-06:00', 'Don Chepe huevos 38'); await en('2026-11-15T10:00:00-06:00', 'Doña Marta pagó 90'); await en('2026-11-20T10:00:00-06:00', 'Doña Marta arroz 120'); await en('2026-11-30T10:00:00-06:00', 'Doña Marta pagó 120'); await en('2026-12-08T10:00:00-06:00', 'Doña Marta queso 64'); await en('2026-12-12T09:05:00-06:00', 'Don Chepe recarga 25');
  await di(p, 'Doña Marta pan 5'); await revisar(p, '31-confirmar-tarda'); assert.match(await p.textContent('.pliego'), /Suele pagar a los 11 días/); await p.click('[data-a=apuntar]'); await pausa(p); await revisar(p, '32-principal'); assert.match(await p.textContent('.dia'), /Hoy: fió Q30, le pagaron Q0/);
  await di(p, '¿Cuánto debe Doña Marta?'); await pausa(p); await revisar(p, '33-pregunta'); assert.match(await p.textContent('.pliego .ph'), /Q69/); await p.goBack(); await pausa(p);
  await p.click('.dia'); await revisar(p, '34-hoy'); assert.equal(await p.locator('.libro li').count(), 2); await p.click('.pliego [data-a=mes]'); await pausa(p); await revisar(p, '35-semanas'); assert.equal(await p.locator('.barras button').count(), 6); await p.click('.barras button:nth-child(3)'); await p.goBack(); await pausa(p);
  // Clave: se pone, tapa las cuentas al volver, deja apuntar y no enseña saldos
  const pon = async x => { for (const k of x) await p.click(`.tec [data-a=pin][data-i="${k}"]`); await p.waitForTimeout(160); }, fuera = min => p.evaluate(() => 0).then(async () => { await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await p.clock.setFixedTime(new Date(Date.parse('2026-12-12T09:05:00-06:00') + min * 6e4)); await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); });
  await p.click('[data-a=ajustes]'); await p.click('#cv'); await pausa(p); await revisar(p, '36-clave'); await pon('1234'); await pon('1235'); await pon('1234'); await pon('1234'); await pausa(p);
  await fuera(1); assert.equal(await p.locator('.puntos').count(), 0); await fuera(9); await revisar(p, '37-candado'); assert.ok(!/Q\d|Chepe/.test(await p.textContent('#app')));
  await di(p, 'Don Chepe pan 7'); await revisar(p, '38-apuntar-cerrado'); assert.ok(!/Q63|Q70|Suele/.test(await p.textContent('.pliego'))); await p.click('[data-a=apuntar]'); await pausa(p); assert.ok(!/debiendo/.test(await p.textContent('#aviso'))); assert.equal(await p.locator('.puntos').count(), 1);
  await di(p, 'cuánto debe Don Chepe'); await pausa(p); assert.equal(await p.locator('.pliego').count(), 0); await pon('9999'); assert.equal(await p.locator('.puntos').count(), 1); await pon('1234'); await pausa(p); assert.match(await p.textContent('.pliego .ph'), /Q70/); await p.goBack(); await pausa(p);
  await p.reload(); await p.waitForSelector('.puntos'); await p.click('[data-a=olvide]'); await revisar(p, '39-olvide'); await p.click('[data-a=olvideSi]'); await pausa(p); await p.clock.setFixedTime(new Date('2026-12-14T09:05:00-06:00')); await p.reload(); await p.waitForSelector('[data-t=total]'); assert.equal(await saldo(p), 'Q139'); }
for (const i of ['es', 'ko']) { const p = await sesion({ w: 320, h: 568, i }); await di(p, 'Juan el del segundo nivel de la panadería huevos 1250.75'); await p.click('[data-a=apuntar]'); await pausa(p); await revisar(p, `40-chica-${i}`); await p.click('.dia'); await revisar(p, `41-hoy-${i}`); await p.goBack(); await pausa(p); await p.click('[data-a=ajustes]'); await p.click('#cv'); for (let n = 0; n < 2; n++) { for (const k of '4321') await p.click(`.tec [data-i="${k}"]`); await p.waitForTimeout(160); } await p.reload(); await p.waitForSelector('.puntos'); await revisar(p, `42-candado-${i}`); }
await b.close(); srv.close(); console.log(fallas.length ? 'FALLAS\n' + [...new Set(fallas)].join('\n') : 'todo bien'); process.exit(fallas.length ? 1 : 0);
