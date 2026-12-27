// Usa la app completa en un tamaño de teléfono y revisa cada pantalla. Uso: node tests/e2e.mjs 360x640 [es|en|ko]
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { servir } from '../scripts/servidor.mjs';
import { FIJAS } from '../src/data/banco.ts';
const { chromium } = createRequire(import.meta.url)('playwright');

const tam = process.argv[2] ?? '393x852', idioma = process.argv[3] ?? 'es', [W, H] = tam.split('x').map(Number), dir = `.cache/pantallas/${tam}-${idioma}${process.env.LETRA ? '-grande' : ''}`;
mkdirSync(dir, { recursive: true });
const fallos = { D1: [], D2: [], D3: [], D4: [], D5: [], ADS: [], H3: [], F1: [], P1: [] };
const medidas = {}; // palabras y botones de cada pantalla, para que no engorden
const exige = (k, ok, msg) => { if (!ok) fallos[k].push(msg); };
const srv = await servir('dist'), nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, reducedMotion: 'reduce', deviceScaleFactor: 1, locale: { es: 'es-GT', en: 'en-US', ko: 'ko-KR' }[idioma], timezoneId: 'America/Guatemala' });
// LETRA=1.3 imita la letra grande del teléfono: agranda cada texto, no los íconos ni los espacios.
if (process.env.LETRA) await ctx.addInitScript((z) => addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = `div[dir="auto"]{zoom:${z}}`; document.head.append(s); }), process.env.LETRA);
const p = await ctx.newPage(); p.setDefaultTimeout(8000);
const errores = [], externas = [];
p.on('pageerror', (x) => errores.push(String(x))); p.on('console', (m) => m.type() === 'error' && errores.push(m.text()));
p.on('request', (r) => { if (!r.url().startsWith(srv.url) && !/^(data|blob):/.test(r.url())) externas.push(r.url()); });
await p.clock.install({ time: new Date('2027-02-10T18:00:00-06:00') }); await p.goto(srv.url);
const id = (x) => p.getByTestId(x);
const lin = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);

// Revisa la pantalla arriba y, si tiene scroll, también abajo.
async function revisar(nombre) {
  await p.screenshot({ path: `${dir}/${nombre}.png` });
  medidas[nombre] = await p.evaluate(() => [document.body.innerText.split(/\s+/).filter((x) => /[\p{L}\d]/u.test(x)).length, document.querySelectorAll('[role=button]').length]);
  await auditar(nombre);
  const bajar = (v) => p.evaluate((v) => { let s = false; for (const x of document.querySelectorAll('div')) if (/auto|scroll/.test(getComputedStyle(x).overflowY) && x.scrollHeight > x.clientHeight + 2) { x.scrollTop = v; s = true; } return s; }, v);
  if (await bajar(99999)) { await auditar(`${nombre} (abajo)`); await p.screenshot({ path: `${dir}/${nombre}-abajo.png` }); await bajar(0); }
}
async function auditar(nombre) {
  const r = await p.evaluate(() => {
    const W = innerWidth, out = { botones: [], textos: [], ancho: document.documentElement.scrollWidth > W };
    for (const b of document.querySelectorAll('[role=button],button,a,input')) {
      const q = b.getBoundingClientRect();
      if (q.width && b.getAttribute('aria-disabled') !== 'true') out.botones.push({ n: (b.getAttribute('aria-label') || b.textContent || '').trim(), w: q.width, h: q.height });
    }
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) {
      const n = w.currentNode, el = n.parentElement;
      if (!n.data.trim() || ['SCRIPT', 'STYLE', 'NOSCRIPT', 'TITLE'].includes(el.tagName)) continue;
      const g = document.createRange(); g.selectNodeContents(n);
      const q = g.getBoundingClientRect(), c = getComputedStyle(el);
      if (!q.width) continue;
      // Lo tapado por el borde del scroll se revisa en la otra posición.
      let s = el; while (s && !/auto|scroll/.test(getComputedStyle(s).overflowY)) s = s.parentElement;
      if (s && s.clientHeight) { const v = s.getBoundingClientRect(); if (q.top < v.top - 1 || q.bottom > v.bottom + 1) continue; }
      let rota = false;
      for (const m of n.data.matchAll(/\S+/g)) { g.setStart(n, m.index); g.setEnd(n, m.index + m[0].length); if (new Set([...g.getClientRects()].map((x) => Math.round(x.top) + '|' + Math.round(x.left))).size > 1) rota = m[0]; }
      out.textos.push({ t: n.data.slice(0, 40), x: q.x, y: q.y, w: q.width, h: q.height, color: el.ownerSVGElement ? c.fill : c.color, px: parseFloat(c.fontSize), rota,
        corta: el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0, fuera: q.left < -0.5 || q.right > W + 0.5 });
    }
    return out;
  });
  for (const b of r.botones) {
    exige('D1', b.w >= 43.5 && b.h >= 43.5, `${nombre}: ${b.n} ${b.w.toFixed(0)}x${b.h.toFixed(0)}`);
    exige('D4', b.n.length > 0, `${nombre}: botón sin nombre`);
  }
  exige('D3', !r.ancho, `${nombre}: desborde horizontal`);
  for (const t of r.textos) exige('D3', !t.corta && !t.fuera && !t.rota, `${nombre}: "${t.t}" ${t.rota ? `parte "${t.rota}"` : t.corta ? 'cortado' : 'fuera'}`);
  // Contraste contra los píxeles reales del fondo, con el texto escondido.
  const estilo = await p.addStyleTag({ content: '*{color:transparent!important;-webkit-text-fill-color:transparent!important;caret-color:transparent!important}svg text,svg tspan{fill:transparent!important}' });
  const { data, info } = await sharp(await p.screenshot()).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  await estilo.evaluate((n) => n.remove());
  for (const t of r.textos) {
    const m = t.color.match(/[\d.]+/g).map(Number);
    let peor = 99;
    for (const fx of [0.05, 0.25, 0.5, 0.75, 0.95]) for (const fy of [0.3, 0.5, 0.7]) {
      const x = Math.round(t.x + t.w * fx), y = Math.round(t.y + t.h * fy);
      if (x < 0 || y < 0 || x >= info.width || y >= info.height) continue;
      const i = (y * info.width + x) * 3, a = lum(m), b = lum(data.subarray(i, i + 3));
      peor = Math.min(peor, (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05));
    }
    exige('D2', peor >= (t.px >= 24 ? 3 : 4.5), `${nombre}: "${t.t}" ${peor.toFixed(2)}:1`);
  }
}
const paso = async (n, f) => { try { await f(); } catch (x) { fallos.D5.push(`${n}: ${String(x.message ?? x).split('\n')[0]}`); await p.screenshot({ path: `${dir}/ERROR-${n}.png` }); } };
// Los botones que comparten lugar ignoran el segundo toque de un toque doble: aquí se toca como una persona.
const COMPARTEN = new Set(['seguir', 'no-se', 'antes', 'entregar-asi', 'contestar-faltan', 'empezar-sim']);
const toque = async (x) => { if (COMPARTEN.has(x)) { await p.waitForTimeout(460); if (x !== 'antes') for (let k = 0; k < 6 && await id('bajar').count(); k++) { await toque('bajar'); await p.waitForTimeout(460); } } else if (x.startsWith('op-')) await p.waitForTimeout(460); await id(x).click(); }, datos = () => p.evaluate(() => JSON.parse(localStorage.getItem('satis:v1')));
const buenaDe = new Map(FIJAS.map((x) => [x.q + '|' + x.ok, x.ok]));
// Contesta mirando las opciones: sabe la correcta de las fijas; en las de cálculo prueba la primera.
const contestar = async (quiere = true) => {
  const q = (await id('pregunta').innerText()).replace(/\u00a0/g, ' ').replace(/\u2011/g, '-').replace(/[\u2060\u200a]/g, ''), ops = (await p.locator('[data-testid^=op-]').evaluateAll((x) => x.map((y) => y.getAttribute('aria-label')))).map((s) => s.slice(3));
  let k = ops.findIndex((o) => buenaDe.has(`${q}|${o}`)); if (!quiere && k >= 0) k = (k + 1) % 4; await toque(`op-${Math.max(0, k)}`); return k >= 0;
};
// Al contestar, la correcta tiene que quedar a la vista sin que la persona mueva la pantalla.
const correctaALaVista = async (donde) => {
  const ve = () => p.evaluate(() => { const o = [...document.querySelectorAll('[data-testid^=op-]')].find((x) => /\. (Correcta|Correct|정답)$/.test(x.getAttribute('aria-label'))), q = o?.getBoundingClientRect(), z = o?.closest('[style*="flex"]') && [...document.querySelectorAll('div')].find((x) => /auto|scroll/.test(getComputedStyle(x).overflowY) && x.contains(o))?.getBoundingClientRect(); return q && z ? q.top >= z.top - 4 && q.bottom <= z.bottom + 4 : null; });
  let v; for (let i = 0; i < 30 && !(v = await ve()); i++) await p.waitForTimeout(40);
  // Medir solo cuando la pantalla dejó de moverse.
  const donde0 = () => p.evaluate(() => [...document.querySelectorAll('div')].reduce((a, x) => a + x.scrollTop, 0)); for (let a = -1, b = await donde0(), i = 0; a !== b && i < 15; i++) { a = b; await p.waitForTimeout(90); b = await donde0(); }
  if (!v) await p.screenshot({ path: `${dir}/tapada-${donde}.png` }); exige('D3', v, `${donde}: la respuesta correcta queda ${v === null ? 'sin marcar' : 'tapada'}`);
};
const canche = async () => (await id('canche').boundingBox()).x;
const cortes = () => p.evaluate(() => globalThis.cortesVistos ?? 0);
/** Contesta hasta el resultado. `falla` dice cuáles contestar mal. */
const hacer = async (nombre, foto, falla = (n) => n === 2) => {
  let n = 0;
  while (!(await id('subio').count()) && n < 60) {
    await id('pregunta').waitFor(); await contestar(!falla(n)); await id('explica').waitFor(); await correctaALaVista(`${nombre}-${n}`); if (foto && n < 4) await revisar(`${nombre}-${n}`);
    if (await id('paso-a-paso').count()) { await toque('paso-a-paso'); await id('paso-0').waitFor(); if (!medidas['paso-a-paso']) await revisar('paso-a-paso'); }
    await toque('seguir'); n++; await p.waitForTimeout(20);
  }
  return n;
};
/** La primera vez, el botón de la lección baja hasta que se ve todo; después empieza la práctica. */
const practicar = async () => { await p.waitForTimeout(150); for (let i = 0; i < 12 && await id('leer-mas').count(); i++) { await toque('leer-mas'); await p.waitForTimeout(350); } await p.waitForTimeout(550); await toque('practicar'); };
await paso('bienvenida', async () => {
  await id('ver-como').waitFor(); await p.waitForTimeout(200); await revisar('01-bienvenida'); { const otro = idioma === 'ko' ? 'en' : 'ko', h = () => p.locator('[role=heading]').first().innerText(), a = await h(); await toque(`idioma-${otro}`); await p.waitForTimeout(60); exige('D5', (await h()) !== a, 'el idioma no cambia en la primera pantalla'); await toque(`idioma-${idioma}`); await p.waitForTimeout(60); exige('D5', (await h()) === a, 'el idioma no vuelve'); }
  await toque('ver-como'); await id('maya-7').waitFor(); await p.waitForTimeout(100); await revisar('01-juego'); await toque('maya-3'); exige('D5', await id('a-carrera').count() === 0, 'la portada deja pasar con una falla');
  await toque('maya-7'); await id('a-carrera').waitFor(); await p.waitForTimeout(100); await revisar('01-portada-bien'); await toque('a-carrera'); await id('carrera-Medicina').waitFor(); await revisar('02-carreras');
  await toque('otra-carrera'); await id('mat-fis').waitFor(); await revisar('02b-otra'); await toque('otra-carrera'); await toque('carrera-Medicina'); await id('empezar').waitFor(); await revisar('02c-antes'); await toque('atras'); await id('carrera-Derecho').waitFor();
  await toque('carrera-Medicina'); await toque('empezar'); await id('dificil-no-se').waitFor(); await revisar('02d-dificil'); await toque('atras'); await toque('empezar'); await toque('dificil-len'); await id('pregunta').waitFor(); await revisar('03-pregunta');
});
await paso('ubicacion', async () => {
  await toque('no-se'); await id('explica').waitFor(); await correctaALaVista('no-se'); await revisar('03b-no-se'); await toque('seguir'); await contestar(); await toque('seguir'); await p.reload(); await id('subida').waitFor(); await revisar('04-a-medias'); exige('D5', (await datos()).curso.i === 2, 'no se guardó dónde iba');
  // Al otro día sigue donde iba.
  await p.clock.setSystemTime(new Date('2027-02-11T08:00:00-06:00')); await p.reload(); await toque('subida'); const n = await hacer('05-ubicacion', true, (k) => k % 2 === 1); exige('D5', n === 6, `la ubicación siguió con ${n} preguntas, no 6`);
  await revisar('06-ubicacion-fin'); exige('H3', (await id('siguiente-tema').innerText()).includes(await id('primer-tema').innerText()), 'el botón no dice el tema');
  exige('D5', (await datos()).racha.racha === 2 && (await datos()).curso === null, 'la ubicación no cerró bien'); exige('ADS', (await cortes()) === 0, 'hubo anuncio en la primera');
});
await paso('tema', async () => {
  const nombre = await id('primer-tema').innerText(); await toque('siguiente-tema'); await id('idea').waitFor(); await revisar('07-leccion'); exige('H3', await p.getByText(nombre, { exact: true }).count() > 0, 'la lección no es del tema');
  await practicar(); await id('pregunta').waitFor(); const c = (await datos()).curso, a = await canche(), sabia = await contestar(); await p.waitForTimeout(60); if (sabia) exige('F1', await canche() > a + 8, 'Canche no avanza al acertar'); await toque('seguir');
  await hacer('08-tema', true, (k) => k === 0); exige('D5', c.propias > 0 && c.ids.length - c.propias <= 3, 'demasiados repasos');
  exige('H3', await id('como-quedo').count() === 1 && await id('falladas').count() === 1, 'el final no dice cómo quedó'); await revisar('09-fin'); await toque('listo'); await id('subida').waitFor(); await p.waitForTimeout(800); await revisar('10-inicio');
  exige('D5', (await datos()).racha.racha === 2, 'la racha subió dos veces el mismo día'); exige('H3', (await id('titular').innerText()) !== nombre, 'sugiere otra vez el mismo tema');
});
await paso('dias', async () => {
  await p.clock.setSystemTime(new Date('2027-02-13T08:00:00-06:00')); await p.reload(); await id('saludo').waitFor(); const x = await id('titular').innerText(); await revisar('11-otro-dia'); await toque('subida'); await id('idea').waitFor(); exige('H3', await p.getByText(x, { exact: true }).count() > 0, 'el botón abre otro tema');
  await practicar(); await id('pregunta').waitFor(); await hacer('dias'); const d = await datos(); exige('D5', d.racha.racha === 3, `racha: ${JSON.stringify(d.racha)}`); await toque('listo'); await id('subida').waitFor();
});
await paso('segunda prueba', async () => {
  // El botón grande sigue enseñando; ubicar las otras pruebas es una opción de cada fila.
  await p.waitForTimeout(800); exige('H3', await id('ubicar-qui').count() === 1 && await id('ubicar-len').count() === 0, 'no ofrece las otras pruebas'); await revisar('12-otra-prueba'); await toque('ubicar-fis'); await id('pregunta').waitFor(); await hacer('segunda', false, (k) => k < 3); await revisar('13-segunda-fin');
  const d = await datos(); exige('D5', d.ubicadas.join() === 'len,fis', `ubicadas: ${d.ubicadas}`); await toque('otro-0'); await id('idea').waitFor(); await toque('atras'); await toque('listo'); await id('subida').waitFor();
});
await paso('simulacro', async () => {
  await toque('nota-len'); await revisar('17-simulacro'); await toque('empezar-sim'); await id('pregunta').waitFor();
  // Si el teléfono cierra la app a medio simulacro, se sigue donde iba y con el tiempo que quedaba.
  for (let i = 0; i < 3; i++) { await contestar(true); await toque('seguir'); } const quedaba = await id('reloj').innerText(); await p.reload(); await toque('nota-len'); await revisar('17b-retomar'); await toque('retomar-sim'); await id('pregunta').waitFor();
  exige('H3', (await p.getByText('4/20').count()) === 1, 'el simulacro no sigue donde iba'); exige('H3', Math.abs(parseInt(await id('reloj').innerText()) - parseInt(quedaba)) <= 1, 'el simulacro no guarda el tiempo');
  for (let i = 3; i < 20; i++) { await contestar(i % 4 !== 0 && i !== 3); if (i === 4) await revisar('18-simulacro'); await toque('seguir'); await p.waitForTimeout(15); }
  await id('nota').waitFor(); await revisar('19-nota'); exige('H3', await id('probar-falladas').count() === 1, 'no deja volver a contestar lo del simulacro'); exige('D5', (await id('nota').innerText()) === '75', `nota ${await id('nota').innerText()}`); await toque('listo'); await id('subida').waitFor(); exige('H3', (await id('nota-len').innerText()).includes('75'), 'la nota no llega al inicio'); await toque('nota-len'); exige('H3', await id('falladas').count() === 1, 'lo fallado en el simulacro no se puede volver a ver'); await revisar('19b-otra-vez'); await toque('atras'); await id('subida').waitFor();
});
await paso('resuelto', async () => {
  await toque('materia-fis'); await toque('sub-fis-2-3'); await id('letras').waitFor(); await revisar('24-letras'); while (await id('otro-paso').count()) { await toque('otro-paso'); await p.waitForTimeout(60); } await id('te-toca').waitFor(); await p.waitForTimeout(500); await revisar('24b-te-toca'); await toque('da-0'); await id('resuelto-dice').waitFor(); exige('H3', await id('resuelto-3').count() === 1, 'faltan pasos del resuelto'); await revisar('24b-resuelto'); await toque('atras'); await toque('materia-fis');
  await toque('nota-fis'); await toque('empezar-sim'); for (let i = 0; i < 20; i++) { await id('pregunta').waitFor(); if (i !== 4) await contestar(i % 3 === 0); await toque('seguir'); } await id('entregar-asi').waitFor(); await revisar('25-faltan'); await toque('contestar-faltan'); exige('H3', (await p.getByText('5/20').count()) === 1, 'no lleva a la que falta');
  await toque('seguir'); await toque('entregar-asi'); await id('vacias').waitFor(); await revisar('25b-nota-baja'); await toque('probar-falladas'); await id('pregunta').waitFor(); exige('D5', (await datos()).curso.ids.length === 10, 'no trae las falladas'); await contestar(true); await toque('seguir'); await p.goBack(); await id('subida').waitFor(); exige('D5', (await datos()).curso.i === 1, 'el botón de regresar perdió la práctica');
});
await paso('otras', async () => {
  await toque('materia-len'); await id('sub-len-2-0').waitFor(); await revisar('20-lista'); await toque('sub-len-2-0'); await id('idea').waitFor(); await toque('atras'); await id('ajustes').waitFor(); await toque('ajustes'); await revisar('21-ajustes'); await toque('mes-2027-05'); await toque('mat-bio'); await toque('atras'); await id('subida').waitFor(); await revisar('22-inicio-prueba'); exige('D5', (await datos()).mats.length === 5, 'no guardó las pruebas');
  // Después de varios días sin practicar, la racha se corta y saluda.
  const faltan = await p.evaluate(() => globalThis.sinTraducir ?? []); exige('D3', !faltan.length, `sin traducir: ${faltan}`);
  await p.clock.setSystemTime(new Date('2027-02-20T08:00:00-06:00')); await p.reload(); await id('subida').waitFor(); await p.waitForTimeout(100); exige('D5', /^(Has estudiado \d+|\d+ days? of|공부한 날 \d+)/.test((await id('racha').innerText()).trim()) && await id('saludo').count() === 1, 'volver después de días no saluda'); await revisar('23-inicio-vuelve');
  await p.evaluate(() => localStorage.setItem('satis:v1', '{"mats":["len","zzz"],"mem":{"a":5},"racha":7,"curso":{"ids":3}}')); await p.reload(); await id('subida').waitFor(); await toque('subida'); await id('pregunta').or(id('idea')).first().waitFor();
});
// Con movimiento encendido, lo que entra aparece de a poco.
await paso('movimiento', async () => {
  const c2 = await nav.newContext({ viewport: { width: W, height: H } }), q = await c2.newPage(); await q.goto(srv.url); await q.getByTestId('saltar').click(); await q.getByTestId('carrera-Medicina').waitFor(); await q.reload(); await q.getByTestId('carrera-Medicina').waitFor(); exige('D5', await q.getByTestId('ver-como').count() === 0, 'la presentación sale otra vez'); await q.waitForTimeout(400);
  const v = await q.evaluate(async () => { document.querySelector('[data-testid="carrera-Medicina"]').click(); await new Promise((r) => setTimeout(r, 300)); document.querySelector('[data-testid="empezar"]').click(); await new Promise((r) => setTimeout(r, 300)); document.querySelector('[data-testid="dificil-len"]').click(); const l = []; for (let i = 0; i < 40; i++) { await new Promise(requestAnimationFrame); const x = document.querySelector('[data-testid="diag"]') && document.querySelectorAll('[data-testid="entra"]'); if (x?.length) l.push(+getComputedStyle(x[0]).opacity); } return l; });
  exige('P1', v.some((o) => o < 0.9) && v.at(-1) === 1, `opacidad ${v.slice(0, 5)} … ${v.at(-1)}`); await c2.close();
});
exige('D5', !errores.length, `errores: ${[...new Set(errores)].slice(0, 3)}`); exige('D5', !externas.length, `pedidos afuera: ${externas.slice(0, 3)}`);
for (const k in fallos) fallos[k] = [...new Set(fallos[k])];
writeFileSync(`.cache/e2e-${tam}-${idioma}${process.env.LETRA ? '-grande' : ''}.json`, JSON.stringify({ ...fallos, medidas }, null, 1)); if (process.argv[4]) console.log(JSON.stringify(medidas)); console.log(tam, idioma, JSON.stringify(fallos, null, 1));
await nav.close(); srv.cerrar();
