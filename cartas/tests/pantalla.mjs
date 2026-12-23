// Usa la app de verdad con todas las personas: teléfono, idioma y letra de cada una.
// Busca errores, texto cortado, botones chicos y contraste bajo, y mide si lo importante cabe sin bajar.
// IDIOMA=ko-KR prueba los mismos teléfonos y tamaños de letra en otro idioma.
import fs from 'fs'; import assert from 'node:assert/strict'; import * as M from '../www/js/motor.js'; import { personas as todas } from '../scripts/personas.mjs'; import { U, pagina, cierra } from './_app.mjs';
const personas = process.env.IDIOMA ? todas.map(p => ({ ...p, ig: process.env.IDIOMA })) : todas, sal = process.env.SALIDA || '/tmp/cartas'; fs.mkdirSync(sal, { recursive: true });
const fallas = {}, medidas = [], falla = (k, d) => { (fallas[k] ||= new Set()).add(d); };
async function abrir(p, url = '', intro = false) { const g = await pagina(p, new Date('2027-01-04T19:00:00-06:00'), e => falla('error', e)); g.letra = /letra muy grande/.test(p.nota) ? 1.5 : /letra grande/.test(p.nota) ? 1.3 : 1; g.p = p; g.quieta = intro; await g.goto(U + url); await g.waitForSelector('#app > *'); await g.evaluate(() => document.fonts.ready); return g; }
const espera = async g => { await g.clock.runFor(1500); await g.waitForTimeout(15); }, liga = a => '?v=' + M.codificar(a), ultima = async g => decodeURIComponent((await g.evaluate(() => wa)).at(-1));
async function revisar(g, pant) {
  const r = await g.evaluate(k => {
    if (k > 1) document.querySelectorAll('#app *').forEach(x => { if (!x.dataset.z && [...x.childNodes].some(n => n.nodeType === 3 && n.data.trim())) { x.dataset.z = 1; x.style.fontSize = parseFloat(getComputedStyle(x).fontSize) * k + 'px'; } });
    const o = [], ve = x => { const q = x.getBoundingClientRect(); return q.width && q.height; }, lum = c => { const v = c.match(/[\d.]+/g).slice(0, 3).map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
    if (document.documentElement.scrollWidth > innerWidth) o.push(['ancho', 'la pantalla se sale a lo ancho']);
    for (const x of document.querySelectorAll('#app button,#app input,#app select')) { const q = x.getBoundingClientRect(); if (ve(x) && (q.height < 45 || q.width < 45)) o.push(['chico', `${Math.round(q.width)}x${Math.round(q.height)} ${(x.textContent || x.id).trim().slice(0, 30)}`]); }
    for (const x of document.querySelectorAll('#app *')) { if (!ve(x) || x.closest('svg') || ![...x.childNodes].some(n => n.nodeType === 3 && n.data.trim())) continue; const s = getComputedStyle(x);
      if (x.scrollWidth > x.clientWidth + 1 && s.display !== 'inline' && !x.matches('.globo')) o.push(['cortado', x.textContent.trim().slice(0, 40)]);
      let f = x; while (f && getComputedStyle(f).backgroundColor === 'rgba(0, 0, 0, 0)') f = f.parentElement; const a = lum(s.color), z = lum(f ? getComputedStyle(f).backgroundColor : 'rgb(255,255,255)'), c = (Math.max(a, z) + .05) / (Math.min(a, z) + .05), g = parseFloat(s.fontSize); if (c < (g >= 24 ? 3 : 4.5) && !x.closest('[disabled]')) o.push(['contraste', `${c.toFixed(1)} ${x.textContent.trim().slice(0, 25)}`]); }
    const alto = innerHeight, palabras = [...document.querySelectorAll('#app *')].filter(x => !x.closest('svg') && ve(x) && x.getBoundingClientRect().bottom <= alto).flatMap(x => [...x.childNodes].filter(n => n.nodeType === 3).flatMap(n => n.data.trim().split(/\s+/).filter(Boolean))).length;
    const w = document.querySelector('.bt.wa'), tapa = document.querySelector('.pie,.fijo')?.getBoundingClientRect().top ?? alto, he = document.querySelector('.heroe,.escena img')?.getBoundingClientRect(), bo = document.querySelector('.gran .bt')?.getBoundingClientRect(); return { heroe: !!he && he.top >= 0 && he.bottom <= tapa, boton: !!bo && bo.bottom <= tapa, o, palabras, alto: document.documentElement.scrollHeight / alto, wa: w ? w.getBoundingClientRect().bottom <= alto : null };
  }, g.letra);
  for (const [k, d] of r.o) falla(k, `${pant} ${g.p.ig} ${g.p.px[0]}${g.letra > 1 ? ' x' + g.letra : ''}: ${d}`); return r;
}
async function persona(p, i) {
  const g = await abrir(p, '', true), m = { n: p.n }; let r; m.introCabe = true;
  for (let k = 0; k < 3; k++) { await g.waitForSelector(`.i${k}`); await revisar(g, 'intro' + k); m.introCabe &&= await g.evaluate(() => document.querySelector('#app > .bt').getBoundingClientRect().bottom <= innerHeight); await g.click('#app > .bt'); }
  await g.waitForSelector('.gran'); r = await revisar(g, 'inicio'); m.palabrasInicio = r.palabras; m.heroeCabe = r.heroe; m.portadaCabe = r.boton; if (i < 4) await g.screenshot({ path: `${sal}/inicio-${p.px[0]}.png` });
  await g.click('[data-a=dia]'); await revisar(g, 'dia-contestada');
  const ts = M.TESTS[i % 12]; await g.goto(U + liga(['t', M.ORDEN.indexOf(ts)])); await g.waitForSelector('.ops'); let alto = 0; for (let q = 0; q < 7; q++) { r = await revisar(g, 'pregunta ' + ts); alto = Math.max(alto, r.alto); await g.click(`.ops .op:nth-child(${1 + (q + i) % 4})`); await espera(g); } m.preguntaCabe = alto <= 1.001;
  r = await revisar(g, 'resultado ' + ts); m.waResultado = r.wa; m.resultadoCabe = r.heroe; await g.click('[data-a=wres]'); const u = await ultima(g); assert.match(u, /wa\.me\/\?text=.*\n?https:\/\/yonghokvlee/s); assert.ok(!/[{}⟨⟩]|undefined/.test(u), u);
  await g.click('.todos button'); await revisar(g, 'hoja'); await g.click('[data-a=cerrar]'); await g.click('[data-a=imagen]'); await g.waitForFunction(() => window.lam > 20000);
  const tb = M.TABLAS[i % M.TABLAS.length]; await g.goto(U + liga(['t', M.ORDEN.indexOf(tb)])); await g.waitForSelector('.tab'); r = await revisar(g, 'tabla ' + tb); m.tablaCabe = r.alto <= 1.001; for (let k = 0; k < i % 12; k++) await g.click(`.cas[data-i="${k}"]`); await g.click('[data-a=vertabla]'); r = await revisar(g, 'tabla-res'); m.waTabla = r.wa;
  const az = M.AZAR[i % 4]; await g.goto(U + liga(['t', M.ORDEN.indexOf(az)])); await g.waitForSelector('#n1'); await g.fill('#n1', p.n); if (await g.locator('#n2').count()) await g.fill('#n2', 'María Fernanda'); await revisar(g, 'azar'); await g.click('form .bt'); r = await revisar(g, 'azar-res'); m.waAzar = r.wa;
  await g.goto(U); await g.waitForSelector('[data-a=juego]'); await g.click('[data-a=juego]'); let jc = true; for (let q = 0; q < 5; q++) { r = await revisar(g, 'juego'); jc &&= r.alto <= 1.001; await g.click(`.cua .quien:nth-child(${1 + q % 4})`); await espera(g); } m.juegoCabe = jc; r = await revisar(g, 'juego-res'); m.waJuego = r.wa;
  await g.goto(U); await g.click('[data-a=prefiere]'); let pc = true; for (let q = 0; q < 6; q++) { r = await revisar(g, 'prefiere'); pc &&= r.alto <= 1.001; await g.click(`[data-a=pref][data-i="${(q + i) % 2}"]`); r = await revisar(g, 'prefiere-dicho'); pc &&= r.alto <= 1.001; await g.click('.dicho'); } m.prefiereCabe = pc; r = await revisar(g, 'prefiere-fin'); m.waPrefiere = r.wa; await g.click('[data-a=wpref]'); assert.ok(!/[{}]|undefined/.test(await ultima(g)));
  await g.goto(U); await g.waitForSelector('.pie'); await revisar(g, 'inicio-usado'); await g.click('[data-a=tab][data-i=yo]'); await revisar(g, 'yo'); await g.click('[data-a=tab][data-i=hoy]'); await g.click('[data-a=ajustes]'); await revisar(g, 'ajustes');
  // la otra persona abre el enlace que recibió, y se lo devuelve
  const otra = await abrir(personas[(i + 5) % personas.length], liga(['c', i % 12, i % 6, p.n])); await revisar(otra, 'reto'); await otra.click('[data-a=aceptar]'); for (let q = 0; q < 7; q++) { await otra.click('.ops .op:nth-child(2)'); await espera(otra); } r = await revisar(otra, 'pareja'); m.waPareja = r.wa;
  await otra.click('[data-a=wpar]'); const v2 = new URL((await ultima(otra)).split('\n').at(-1)).search, vuelta = await abrir(p, v2); assert.equal(M.decodificar(new URLSearchParams(v2).get('v')).k, 'p'); await revisar(vuelta, 'pareja-vuelta'); await vuelta.click('[data-a=hacer]'); await vuelta.waitForSelector('.ops');
  // ¿Quién te conoce?
  const con = await abrir(p); await con.click('[data-a=conoce]'); for (let q = 0; q < 5; q++) { await revisar(con, 'conoce-pregunta'); await con.click('.ops .op'); await espera(con); } await revisar(con, 'conoce'); await con.fill('#fi', p.n); await con.click('[data-a=wquiz]'); const am = await abrir(personas[(i + 9) % personas.length], new URL((await ultima(con)).split('\n').at(-1)).search); await revisar(am, 'adivina-0'); await am.click('[data-a=adEmpieza]'); for (let q = 0; q < 5; q++) { await revisar(am, 'adivina'); await am.click(`.ops .op:nth-child(${1 + q % 2})`); await espera(am); } await revisar(am, 'adivina-res'); assert.match(await am.textContent('h1'), /3/);
  await g.goto(U); await g.click('[data-a=ajustes]'); await g.click('[data-a=priv]'); await g.waitForSelector('.leer'); await revisar(g, 'privacidad');
  for (const x of [g, otra, vuelta, con, am]) await x.context().close(); medidas.push(m);
}
const cola = personas.map((p, k) => [p, k]); await Promise.all([0, 1, 2, 3, 4].map(async () => { while (cola.length) { const [p, k] = cola.shift(); try { await persona(p, k); } catch (e) { falla('error', p.n + ': ' + e.message.split('\n')[0]); } } }));
for (const x of fallas.error || []) console.log('ERROR', x);
if (!medidas.length) process.exit(1);
const ks = Object.keys(medidas[0]).slice(1), prom = Object.fromEntries(ks.map(k => [k, +(medidas.reduce((a, m) => a + Number(m[k]), 0) / medidas.length).toFixed(2)])); console.log(prom);
const no = k => medidas.filter(m => !m[k]).map(m => m.n).join(', '); for (const k of ks) if (typeof medidas[0][k] === 'boolean' && no(k)) console.log('NO', k + ':', no(k));
for (const k in fallas) { const a = [...fallas[k]]; console.log(`\n${k} (${a.length})`); a.slice(0, +(process.env.N || 14)).forEach(x => console.log('  ' + x)); }
fs.writeFileSync(sal + '/medidas.json', JSON.stringify({ medidas, prom, fallas: Object.fromEntries(Object.entries(fallas).map(([k, v]) => [k, v.size])) }));
await cierra((fallas.error || medidas.length < personas.length) ? 1 : 0);
