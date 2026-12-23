// Usa la app de verdad en Chromium con todas las personas: teléfono, idioma y letra de cada una.
// Busca errores, texto cortado, botones chicos, contraste bajo y cuenta toques y palabras.
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import assert from 'node:assert/strict';
import * as M from '../www/js/motor.js'; import { personas as todas } from '../scripts/personas.mjs';
// IDIOMA=ko-KR prueba los mismos teléfonos y tamaños de letra en otro idioma.
const personas = process.env.IDIOMA ? todas.map(p => ({ ...p, ig: process.env.IDIOMA })) : todas;
const { chromium } = createRequire('/')('playwright'), raiz = new URL('../www/', import.meta.url).pathname, sal = process.env.SALIDA || '/tmp/cartas'; fs.mkdirSync(sal, { recursive: true });
const tp = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const u = q.url.split('?')[0], f = path.join(raiz, u === '/' ? 'index.html' : u); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': tp[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0), U = `http://localhost:${srv.address().port}/`;
const b = await chromium.launch(), fallas = {}, medidas = [];
const falla = (k, d) => { (fallas[k] ||= new Set()).add(d); };
async function abrir(p, { url = '', t = '2027-01-04T19:00:00-06:00', estado } = {}) {
  const c = await b.newContext({ viewport: { width: p.px[0], height: p.px[1] }, locale: p.ig, timezoneId: 'America/Guatemala', reducedMotion: 'reduce' }), g = await c.newPage();
  g.on('pageerror', e => falla('error', e.message)); g.on('console', m => m.type() === 'error' && falla('error', m.text())); await g.clock.install({ time: new Date(t) });
  await g.addInitScript(() => { window.wa = []; window.open = u => { wa.push(u); return null; }; }); if (estado) await g.addInitScript(s => { if (!localStorage.cartas) localStorage.cartas = s; }, JSON.stringify(estado));
  g.letra = /letra muy grande/.test(p.nota) ? 1.5 : /letra grande/.test(p.nota) ? 1.3 : 1;
  await g.goto(U + url); await g.waitForSelector('#app > *'); await g.evaluate(() => document.fonts.ready); g.p = p; return g;
}
const espera = async g => { await g.clock.runFor(1300); await g.waitForTimeout(15); };
async function revisar(g, pant) {
  const r = await g.evaluate(k => {
    if (k > 1) document.querySelectorAll('#app *').forEach(x => { if (!x.dataset.z && [...x.childNodes].some(n => n.nodeType === 3 && n.data.trim())) { x.dataset.z = 1; x.style.fontSize = parseFloat(getComputedStyle(x).fontSize) * k + 'px'; } });
    const o = [], ve = x => { const q = x.getBoundingClientRect(); return q.width && q.height; }, lum = c => { const v = c.match(/[\d.]+/g).slice(0, 3).map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
    if (document.documentElement.scrollWidth > innerWidth) o.push(['ancho', 'la pantalla se sale a lo ancho']);
    for (const x of document.querySelectorAll('#app button,#app input,#app select')) { const q = x.getBoundingClientRect(); if (ve(x) && (q.height < 45 || q.width < 45)) o.push(['chico', `${Math.round(q.width)}x${Math.round(q.height)} ${(x.textContent || x.id).trim().slice(0, 30)}`]); }
    for (const x of document.querySelectorAll('#app *')) { if (!ve(x) || x.closest('svg') || ![...x.childNodes].some(n => n.nodeType === 3 && n.data.trim())) continue; const s = getComputedStyle(x);
      if (x.scrollWidth > x.clientWidth + 1 && s.display !== 'inline') o.push(['cortado', x.textContent.trim().slice(0, 40)]);
      let f = x; while (f && getComputedStyle(f).backgroundColor === 'rgba(0, 0, 0, 0)') f = f.parentElement; const a = lum(s.color), z = lum(f ? getComputedStyle(f).backgroundColor : 'rgb(255,255,255)'), c = (Math.max(a, z) + .05) / (Math.min(a, z) + .05), g = parseFloat(s.fontSize); if (c < (g >= 24 ? 3 : 4.5) && !x.closest('[disabled]')) o.push(['contraste', `${c.toFixed(1)} ${x.textContent.trim().slice(0, 25)}`]); }
    const alto = innerHeight, palabras = [...document.querySelectorAll('#app *')].filter(x => !x.closest('svg') && ve(x) && x.getBoundingClientRect().bottom <= alto).flatMap(x => [...x.childNodes].filter(n => n.nodeType === 3).flatMap(n => n.data.trim().split(/\s+/).filter(Boolean))).length;
    const w = document.querySelector('.bt.wa'), arte = [...document.querySelectorAll('#app .d svg,#app .carta svg')].filter(x => { const q = x.getBoundingClientRect(); return q.top >= 0 && q.bottom <= alto - 56; }).length; return { arte, o, palabras, alto: document.documentElement.scrollHeight / alto, wa: w ? w.getBoundingClientRect().bottom <= alto : null };
  }, g.letra);
  for (const [k, d] of r.o) falla(k, `${pant} ${g.p.ig} ${g.p.px[0]}${g.letra > 1 ? ' x' + g.letra : ''}: ${d}`); return r;
}
const foto = (g, n) => g.screenshot({ path: `${sal}/${n}.png` });
const cola = personas.map((p, k) => [p, k]);
async function persona(p, k) { let i = k;
  const g = await abrir(p), m = { n: p.n }; let r = await revisar(g, 'inicio'); m.palabrasInicio = r.palabras; m.arteInicio = r.arte; m.opcionVisible = await g.evaluate(() => [...document.querySelectorAll('.dia .op')].every(x => x.getBoundingClientRect().bottom < innerHeight - 58)); m.testVisible = await g.evaluate(() => document.querySelector('.lista button').getBoundingClientRect().bottom < innerHeight - 58); if (i < 3) await foto(g, `inicio-${p.px[0]}`);
  await g.click('[data-a=dia]'); r = await revisar(g, 'dia-contestada'); m.waDia = r.wa;
  const ts = M.TESTS[i++ % 12], est = JSON.parse(await g.evaluate(() => localStorage.cartas)); est.usos = [...Array(9)].map((_, k) => '2026-12-' + (10 + k)).concat('2027-01-04');
  await g.evaluate(s => { localStorage.cartas = s; }, JSON.stringify(est)); await g.goto(U + '?v=' + M.codificar(['t', M.ORDEN.indexOf(ts)])); await g.waitForSelector('.ops'); let alto = 0; while (await g.locator('.ops').count()) { const q = +await g.getAttribute('.prog', 'aria-valuenow'); r = await revisar(g, 'pregunta'); alto = Math.max(alto, r.alto); await g.click(`.ops .op:nth-child(${1 + (q + i) % 4})`); await espera(g); } m.preguntaCabe = alto <= 1.001;
  r = await revisar(g, 'resultado'); m.waResultado = r.wa; m.arteResultado = r.arte > 0; m.altoResultado = +r.alto.toFixed(1); await g.click('[data-a=wres]'); const u = decodeURIComponent((await g.evaluate(() => wa))[0]); assert.match(u, /wa\.me\/\?text=.*\n?https:\/\/yonghokvlee/s); assert.ok(!/[{}⟨⟩]|undefined/.test(u), u); if (i <= 3) await foto(g, 'resultado-' + ts);
    await g.evaluate(() => { HTMLAnchorElement.prototype.click = function () { window.lam = this.href.length; }; }); await g.click('[data-a=imagen]'); await g.waitForFunction(() => window.lam > 20000); // la lámina se dibuja
  const tb = M.TABLAS[i % 16]; await g.goto(U + '?v=' + M.codificar(['t', M.ORDEN.indexOf(tb)])); await g.waitForSelector('.tab'); r = await revisar(g, 'tabla'); m.tablaCabe = r.alto <= 1.001; for (let k = 0; k < i % 12; k++) await g.click(`.cas[data-i="${k}"]`); await g.click('[data-a=vertabla]'); r = await revisar(g, 'tabla-res'); m.waTabla = r.wa;
  const az = M.AZAR[i % 12]; await g.goto(U + '?v=' + M.codificar(['t', M.ORDEN.indexOf(az)])); await g.waitForSelector('#n1'); await g.fill('#n1', p.n); if (await g.locator('#n2').count()) await g.fill('#n2', 'María Fernanda'); await revisar(g, 'azar'); await g.click('form .bt'); r = await revisar(g, 'azar-res'); m.waAzar = r.wa;
  await g.goto(U); await g.waitForSelector('[data-a=juego]'); await g.click('[data-a=juego]'); let jc = true; for (let q = 0; q < 5; q++) { r = await revisar(g, 'juego'); jc &&= r.alto <= 1.001; if (i === 1 && q === 0) await foto(g, 'juego'); await g.click(`.cua .fic:nth-child(${1 + q % 4})`); await espera(g); } m.juegoCabe = jc; r = await revisar(g, 'juego-res'); m.waJuego = r.wa; await g.click('[data-a=wquien]'); await g.click('[data-a=atras]'); await g.click('[data-a=tab][data-i=mazo]'); await revisar(g, 'mazo'); await g.locator('.fic').first().click(); await revisar(g, 'hoja'); await g.click('[data-a=cerrar]'); await g.click('[data-a=tab][data-i=hoy]'); await g.click('[data-a=ajustes]'); await revisar(g, 'ajustes');
  // la otra persona abre el enlace que recibió
  const otra = await abrir(personas[(i + 5) % personas.length], { url: '?v=' + M.codificar(['c', M.TESTS.indexOf(ts), i % 4, p.n]) }); await revisar(otra, 'reto'); await otra.click('[data-a=aceptar]'); while (await otra.locator('.ops').count()) { await otra.click('.ops .op:nth-child(2)'); await espera(otra); } r = await revisar(otra, 'pareja'); m.waPareja = r.wa; if (i === 5) await foto(otra, 'pareja');
  await otra.click('[data-a=wpar]'); const u2 = new URL(decodeURIComponent((await otra.evaluate(() => wa))[0]).split('\n').at(-1)); assert.equal(M.decodificar(u2.searchParams.get('v')).k, 'p'); const vuelta = await abrir(p, { url: u2.search }); await revisar(vuelta, 'pareja-vuelta'); await vuelta.click('[data-a=hacer]'); await vuelta.waitForSelector('.ops');
  // ¿Quién te conoce?
  const con = await abrir(p); await con.click('[data-a=conoce]'); for (let q = 0; q < 5; q++) { await con.click('.ops .op'); await espera(con); } await revisar(con, 'conoce'); await con.fill('#fi', p.n); await con.click('[data-a=wquiz]'); const u3 = new URL(decodeURIComponent((await con.evaluate(() => wa))[0]).split('\n').at(-1)); const am = await abrir(personas[(i + 9) % personas.length], { url: u3.search }); await revisar(am, 'adivina-0'); await am.click('[data-a=adEmpieza]'); for (let q = 0; q < 5; q++) { await revisar(am, 'adivina'); await am.click(`.ops .op:nth-child(${1 + q % 2})`); await espera(am); } await revisar(am, 'adivina-res'); assert.match(await am.textContent('.t'), /3/);
  for (const x of [g, otra, vuelta, con, am]) await x.context().close(); medidas.push(m);
}
await Promise.all([0, 1, 2, 3, 4].map(async () => { while (cola.length) { const [p, k] = cola.shift(); try { await persona(p, k); } catch (e) { falla('error', p.n + ': ' + e.message.split('\n')[0]); } } }));
for (const x of fallas.error || []) console.log('ERROR', x);
if (!medidas.length) process.exit(1);
const ks = Object.keys(medidas[0]).slice(1), prom = Object.fromEntries(ks.map(k => [k, +(medidas.reduce((a, m) => a + Number(m[k]), 0) / medidas.length).toFixed(2)])); console.log(prom);
const no = k => medidas.filter(m => !m[k]).map(m => m.n).join(', '); for (const k of ks) if (typeof medidas[0][k] === 'boolean' && no(k)) console.log('NO', k + ':', no(k));
for (const k in fallas) { const a = [...fallas[k]]; console.log(`\n${k} (${a.length})`); a.slice(0, +(process.env.N || 14)).forEach(x => console.log('  ' + x)); }
fs.writeFileSync(sal + '/medidas.json', JSON.stringify({ medidas, prom, fallas: Object.fromEntries(Object.entries(fallas).map(([k, v]) => [k, v.size])) }));
await b.close(); srv.close(); process.exit((fallas.error || medidas.length < personas.length) ? 1 : 0);
