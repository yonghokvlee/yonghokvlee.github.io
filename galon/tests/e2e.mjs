// Lo que la simulación no cubre: actualización en línea, descarga rota, datos viejos, corregir un precio y volver a abrir.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { entrar, servir } from '../scripts/servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const base = JSON.parse(readFileSync('datos/precios.json', 'utf8')), srv = await servir('dist'), nav = await chromium.launch();
const nueva = async (cuerpo, cuando) => {
  const c = await nav.newContext({ reducedMotion: 'reduce', locale: 'es-GT', viewport: { width: 360, height: 740 } }), p = await c.newPage();
  await c.route((u) => u.hostname !== '127.0.0.1', (r) => (cuerpo === null ? r.abort() : r.fulfill({ body: cuerpo, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' } })));
  await p.clock.setFixedTime(new Date(cuando)); await p.goto(srv.url);
  const id = (s) => p.getByTestId(s), tocar = async (...n) => { for (const k of n) { if (k === 'otro' || k.startsWith('en-')) await p.waitForTimeout(750); await id(k).click(); } };
  return { c, p, id, tocar, texto: async (s) => (await id(s).textContent()).replace('88.88', '').replaceAll('\u00a0', ' '), marcar: async (n) => { await tocar('ir-revisar'); for (const k of n) await tocar(`t-${k}`); } };
};
const abrir = async (cuerpo, cuando = '2026-12-23T11:00:00-06:00') => { const a = await nueva(cuerpo, cuando); await entrar(a.p); await a.p.waitForTimeout(150); return a; };
const nuevo = structuredClone(base); nuevo.actualizado = '2099-01-01T00:00-06:00'; nuevo.capital['2026-12-28'] = [30.49, 27.5, 34];
let a = await abrir(JSON.stringify(nuevo), '2026-12-28T12:00:00-06:00');
assert.match(await a.texto('semana'), /subió Q2\.00 el galón: Q24\.00 más/); assert.equal(await a.texto('limite'), 'Q30.69'); assert.match(await a.texto('hoy'), /28 dic/); await a.id('aviso').waitFor(); await a.c.close();
// Con 7 a 9 días habla en pasado; con 10 deja de opinar
a = await abrir(null, '2026-12-29T12:00:00-06:00'); assert.match(await a.texto('hoy'), /La semana pasada, no más de/); await a.c.close();
a = await abrir(null, '2026-12-31T12:00:00-06:00'); assert.match(await a.texto('sin-datos'), /21 dic[\s\S]*Q28\.49/); assert.match(await a.texto('eran'), /Las más baratas el 21 dic/); assert.doesNotMatch(await a.texto('eran'), /Q\d/); await a.c.grantPermissions(['geolocation']); await a.c.setGeolocation({ latitude: 14.58, longitude: -90.59 }); await a.tocar('eran-cerca'); await a.id('eran-cerca').waitFor({ state: 'detached' }); assert.match(await a.texto('era-0'), /0\.8 km/); assert.equal(await a.id('limite').count(), 0); await a.marcar('2950'); assert.match(await a.texto('contra-ultimo'), /Q1\.01 arriba/); assert.equal(await a.id('respuesta').count(), 0); await a.tocar('en-Shell', 'echo-100', 'ver-cargas'); assert.equal(await a.texto('mes-total'), 'Q100.00'); assert.equal(await a.id('mes-dif').count(), 0); await a.c.close();
for (const roto of [null, '<html>', '{"version":1}']) { a = await abrir(roto); assert.match(await a.texto('limite'), /^Q\d\d\.\d\d$/); await a.c.close(); }
// Con datos de hace más de dos semanas no da límite, ni lista, ni veredicto
// La que atiende no siempre es la más cercana, y hay que decirlo
a = await abrir(null); await a.c.grantPermissions(['geolocation']); await a.c.setGeolocation({ latitude: 14.6, longitude: -90.56 }); await a.tocar('cerca'); assert.match(await a.texto('mejor'), /La más cercana: Puma/); assert.match(await a.texto('alla-atienden'), /Texaco, Petapa, a 2\.4 km/); await a.c.close();
a = await abrir(null); await a.c.grantPermissions(['geolocation']); await a.c.setGeolocation({ latitude: 14.58, longitude: -90.59 }); await a.tocar('cerca'); assert.match(await a.texto('mejor'), /^Andá a /); assert.match(await a.texto('mas-cerca'), /0\.8 km, pero en autoservicio: /); await a.c.close();
// Sin conexión y con el dato vencido lo dice y deja probar de nuevo; al volver la red sale el límite. Si hay red y el Ministerio no publicó, no le echa la culpa a internet
{ const mes = structuredClone(base); mes.actualizado = '2099-01-01T00:00-06:00'; mes.capital['2027-01-25'] = [30.49, 27.5, 34];
a = await abrir(null, '2027-01-26T12:00:00-06:00'); assert.match(await a.texto('sin-red'), /internet/); await a.c.unrouteAll(); await a.c.route((u) => u.hostname !== '127.0.0.1', (r) => r.fulfill({ body: JSON.stringify(mes), contentType: 'application/json', headers: { 'access-control-allow-origin': '*' } })); await a.tocar('reintentar'); await a.id('limite').waitFor(); assert.equal(await a.id('sin-red').count(), 0); await a.c.close();
a = await abrir(JSON.stringify(base), '2027-01-26T12:00:00-06:00'); await a.id('sin-datos').waitFor(); assert.equal(await a.id('sin-red').count(), 0); await a.c.close(); }
a = await abrir(null, '2027-02-01T12:00:00-06:00'); assert.match(await a.texto('sin-datos'), /pasaron \d+ días/); for (const k of ['limite', 'mapa', 'baratas', 'rango', 'eran']) assert.equal(await a.id(k).count(), 0); await a.marcar('2850'); await a.id('sin-datos').waitFor(); await a.c.close();
// El límite del inicio es el mismo que usa la respuesta
a = await abrir(null); const limite = (await a.texto('limite')).replace(/\D/g, '');
await a.marcar(limite); await a.id('nivel-normal').waitFor(); await a.id('otro').click(); await a.id('nivel-normal').waitFor(); await a.tocar('otro'); await a.marcar(String(Number(limite) + 1)); await a.id('nivel-algo').waitFor(); await a.tocar('otro');
await a.marcar('08240'); await a.id('raro').waitFor(); await a.tocar('corregir');
await a.marcar('284'); await a.tocar('t-borrar', 't-9', 't-9'); await a.id('respuesta').waitFor(); assert.equal(await a.texto('visor'), 'Q28.99'); await a.tocar('otro'); assert.equal(await a.texto('visor'), 'Q--.--');
// Mapa: un rumbo filtra la lista y queda elegido; servicio completo muestra el ahorro
const filas = () => a.p.locator('[data-testid^=estacion-]').count();
await a.tocar('ir-hoy'); assert.match(await a.texto('atienden'), /12 gasolineras/); assert.equal(await filas(), 8); await a.tocar('ver-todas'); assert.ok(await filas() > 20); assert.match(await a.texto('grupo-trato'), /^Te atienden/); await a.tocar('ver-todas');
await a.tocar('cerca'); await a.id('sin-ubicacion').waitFor(); await a.c.grantPermissions(['geolocation']); await a.c.setGeolocation({ latitude: 14.5858, longitude: -90.5806 }); await a.tocar('cerca'); assert.match(await a.texto('mejor'), /La más cercana: Power Oil.*0\.1 km\. Te atienden/); await a.tocar('cerca'); assert.equal(await a.id('mejor').count(), 0);
{ const b = await abrir(null); await b.c.grantPermissions(['geolocation']); await b.c.setGeolocation({ latitude: 14.84, longitude: -91.52 }); await b.tocar('cerca'); await b.id('lejos').waitFor(); await b.tocar('cambiar-a'); assert.equal(await b.id('rango').count(), 1); assert.match(await b.texto('abrir-lugar'), /Quetzaltenango/); await b.c.close(); }
await a.tocar('serv-c'); assert.match(await a.texto('ahorro'), /Q13\.68/); await a.tocar('rumbo-petapa'); assert.match(await a.texto('baratas'), /por Petapa/); const n = await a.p.locator('[data-testid^=estacion-]').count(); assert.ok(n > 0 && n < 15);
assert.match(await a.id('estacion-0').getAttribute('href'), /^https:\/\/www\.google\.com\/maps/);
await a.p.reload(); await entrar(a.p); assert.match(await a.texto('baratas'), /por Petapa/); await a.tocar('rumbo-petapa'); assert.match(await a.texto('baratas'), /Las más baratas/);
// Otro departamento: rango en lugar de mapa, y la capital a un toque
await a.tocar('abrir-lugar'); await a.id('buscar').fill('xela'); await a.tocar('mun-Quetzaltenango-Quetzaltenango'); await a.id('rango').waitFor(); assert.equal(await a.id('mapa').count(), 0); await a.tocar('a-capital'); await a.id('mapa').waitFor(); await a.tocar('a-capital'); assert.equal(await a.id('mapa').count(), 0);
await a.tocar('abrir-ajustes', 'mas', 'idioma-ko', 'cerrar'); await a.p.reload(); await entrar(a.p); assert.match(await a.p.evaluate(() => document.body.innerText), /Quetzaltenango[\s\S]*설정/); assert.equal(await a.id('donde').count(), 0); await a.tocar('abrir-ajustes'); assert.match(await a.texto('galones'), /13갤런/); await a.tocar('cerrar', 'serv-a');
await a.marcar('285'); await a.tocar('t-ok'); assert.equal(await a.texto('visor'), 'Q28.50'); assert.equal(await a.id('aviso').count(), 0); await a.c.close();
a = await abrir(null, '2026-12-28T09:00:00-06:00'); await a.marcar('2850'); assert.match(await a.texto('aviso'), /aproximado/); await a.c.close();
// Anotar una carga, corregirla, borrarla y deshacer; la gráfica y la calculadora
a = await abrir(null); await a.tocar('ir-cargas', 'ir-a-revisar'); await a.marcar('2850'); await a.tocar('en-+', 'echo-100', 'ver-cargas'); assert.equal(await a.texto('mes-total'), 'Q100.00'); await a.tocar('carga-0', 'quitar');
await a.marcar('2850'); await a.tocar('en-Uno', 'dejarlo', 'en-Shell', 'echo-lleno'); assert.match(await a.texto('guardado'), /12 galones/); await a.tocar('ver-cargas'); assert.equal(await a.texto('mes-total'), 'Q342.00'); await a.tocar('carga-0'); await a.id('corregir-monto').fill('200'); assert.equal(await a.texto('mes-total'), 'Q200.00'); await a.id('corregir-monto').fill('99999999'); assert.equal(await a.texto('mes-total'), 'Q200.00');
await a.p.reload(); await entrar(a.p); await a.tocar('ir-cargas'); assert.equal(await a.texto('mes-total'), 'Q200.00'); await a.tocar('carga-0', 'quitar', 'deshacer'); assert.equal(await a.texto('mes-total'), 'Q200.00');
await a.tocar('ir-precios'); assert.match(await a.texto('grafica-fecha'), /21 dic/); const g = await a.id('grafica-toque').boundingBox(); await a.p.mouse.click(g.x + 1, g.y + 60); assert.match(await a.texto('grafica-fecha'), /22 dic 2025/);
await a.tocar('ir-calcular'); for (const [k, v] of [['calc-precio', '25'], ['calc-dinero', '200'], ['calc-rinde', '40'], ['calc-viaje', '80']]) await a.id(k).fill(v); assert.match(await a.texto('calc-galones'), /^8\.00/); assert.match(await a.texto('calc-km'), /320/); assert.equal(await a.texto('calc-costo'), 'Q50.00'); await a.id('calc-dinero').fill('0'); assert.equal(await a.id('calc-km').count(), 0); await a.id('falta-calc-dinero').waitFor(); assert.equal(await a.id('falta-calc-precio').count(), 0); await a.id('calc-precio').fill('0'); await a.id('falta-calc-precio').waitFor(); await a.c.close();
// En un departamento, los precios que uno marca quedan ordenados en Hoy
a = await abrir(null); await a.tocar('abrir-lugar'); await a.id('buscar').fill('escuintla'); await a.tocar('mun-Escuintla-Escuintla'); assert.match(await a.texto('mias'), /¿Cuál te sale más barata/); assert.equal(await a.id('vecinos').count(), 0); await a.tocar('abrir-lugar'); await a.id('buscar').fill('malacat'); await a.p.locator('[data-testid^="mun-San Marcos"]').first().click(); assert.match(await a.texto('vecino-0'), /RetalhuleuLlená allá\. Promedio allá: Q28\.64Q9\.12 menos/); await a.tocar('abrir-lugar'); await a.id('buscar').fill('escuintla'); await a.tocar('mun-Escuintla-Escuintla');
for (const [n, m, d] of [['2990', 'Shell', 'salida a la costa'], ['2790', 'Puma', 'parque']]) { await a.tocar('ir-hoy', 'marcar-uno'); for (const k of n) await a.tocar(`t-${k}`); await a.tocar(`en-${m}`); await a.id('en-sitio').fill(d); }
await a.p.reload(); await entrar(a.p); assert.match(await a.texto('mia-0'), /Puma, parque.*23 dic.*Q27\.90/); assert.match(await a.texto('mia-1'), /Shell.*Q29\.90/); assert.match(await a.texto('mias-gana'), /En Puma, parque llenás con Q24\.00 menos/); await a.tocar('ir-cargas'); assert.match(await a.texto('carga-0'), /autoservicio.*Precio visto/); assert.equal(await a.id('mes-total').count(), 0); await a.tocar('carga-0', 'quitar'); await a.tocar('ir-hoy'); assert.equal(await a.id('mia-1').count(), 0); await a.c.close();
// Las preguntas del principio salen solo la primera vez, cambian de idioma y lo elegido queda
a = await nueva(null, '2026-12-23T11:00:00-06:00'); await a.id('intro').waitFor(); await a.tocar('idioma-ko', 'intro-sigue', 'sitio-otro'); await a.id('buscar').fill('barrios'); await a.tocar('mun-Izabal-Puerto Barrios', 'auto-moto', 'comb-1', 'serv-c'); assert.match(await a.texto('intro'), /시작하기/); await a.tocar('intro-sigue'); await a.id('listo').waitFor();
await a.p.reload(); await a.id('rango').waitFor(); assert.equal(await a.id('intro').count(), 0); assert.equal(await a.id('donde').count(), 0); assert.equal(await a.id('serv-c').getAttribute('aria-pressed'), 'true'); await a.c.close();
await nav.close(); srv.cerrar(); console.log('e2e: bien');
