// Usa la app completa en un tamaño de teléfono y revisa cada pantalla. Uso: node tests/e2e.mjs 360x640 [es|en|ko]
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { servir } from '../scripts/servidor.mjs';
import { FIJAS } from '../src/data/banco.ts';
const { chromium } = createRequire(import.meta.url)('playwright');

const tam = process.argv[2] ?? '393x852', idioma = process.argv[3] ?? 'es', [W, H] = tam.split('x').map(Number), dir = `.cache/pantallas/${tam}-${idioma}${process.env.LETRA ? '-grande' : ''}`;
mkdirSync(dir, { recursive: true });
const fallos = { D1: [], D2: [], D3: [], D4: [], D5: [], ADS: [], T3: [], H3: [], F1: [], P1: [], P3: [] };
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
      if (q.width) out.botones.push({ n: (b.getAttribute('aria-label') || b.textContent || '').trim(), w: q.width, h: q.height });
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
      out.textos.push({ t: n.data.slice(0, 40), x: q.x, y: q.y, w: q.width, h: q.height, color: c.color, px: parseFloat(c.fontSize), rota,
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
  const estilo = await p.addStyleTag({ content: '*{color:transparent!important;-webkit-text-fill-color:transparent!important;caret-color:transparent!important}' });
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
const toque = async (x) => { await id(x).click(); }, datos = () => p.evaluate(() => JSON.parse(localStorage.getItem('satis:v1')));
const buenaDe = new Map(FIJAS.map((x) => [x.q + '|' + x.ok, x.ok]));
// Contesta mirando las opciones: sabe la correcta de las fijas; en las de cálculo prueba la primera.
const contestar = async (quiere = true) => {
  const q = await id('pregunta').innerText(), ops = (await p.locator('[data-testid^=op-]').evaluateAll((x) => x.map((y) => y.getAttribute('aria-label')))).map((s) => s.slice(3));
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
const subir = async (nombre, foto) => {
  let n = 0; while (!(await id('listo').count()) && n < 200) { const c0 = nombre === '05-subida' && n === 2 ? await canche() : null; await contestar(n !== 2); await id('explica').waitFor(); if (c0 !== null && await p.locator('[data-testid^=op-][aria-label$=". Incorrecta"],[data-testid^=op-][aria-label$=". Wrong"],[data-testid^=op-][aria-label$=". 오답"]').count()) exige('F1', Math.abs(await canche() - c0) < 2, 'Canche avanza aunque se falle'); await correctaALaVista(`${nombre}-${n}`); if (foto && (n < 4 || n === 12)) await revisar(`${nombre}-${n}`); await toque('seguir'); n++; await p.waitForTimeout(20); }
  await p.clock.runFor(1500); return n;
};

await paso('bienvenida', async () => {
  await id('ver-como').waitFor(); await p.waitForTimeout(200); await revisar('01-bienvenida'); { const otro = idioma === 'ko' ? 'en' : 'ko', h = () => p.locator('[role=heading]').first().innerText(), a = await h(); await toque(`idioma-${otro}`); await p.waitForTimeout(60); exige('D5', (await h()) !== a, 'el idioma no cambia en la primera pantalla'); await toque(`idioma-${idioma}`); await p.waitForTimeout(60); exige('D5', (await h()) === a, 'el idioma no vuelve'); }
  await toque('ver-como'); await id('maya-7').waitFor(); await p.waitForTimeout(100); await revisar('01-juego'); await toque('maya-3'); exige('D5', await id('a-carrera').count() === 0, 'la portada deja pasar con una falla');
  await toque('maya-7'); await id('a-carrera').waitFor(); await p.waitForTimeout(100); await revisar('01-portada-bien'); await toque('a-carrera'); await id('carrera-Medicina').waitFor(); await revisar('02-carreras'); await toque('otra-carrera'); await id('mat-fis').waitFor(); await revisar('01b-otra'); await toque('otra-carrera'); await toque('carrera-Medicina'); await id('pregunta').waitFor(); await revisar('03-pregunta');
});
await paso('primera', async () => {
  const a = await canche(); await contestar(); await p.waitForTimeout(60); const b = await canche(); exige('F1', b > a + 8, `Canche no avanza al acertar: ${a} → ${b}`); await toque('seguir'); await contestar(); await toque('seguir'); await p.reload(); await id('subida').waitFor(); await revisar('04-a-medias');
  exige('D5', (await datos()).curso.i === 2, 'no se guardó dónde iba'); await toque('subida'); const n = await subir('05-subida', true);
  exige('D5', n >= 10, `solo ${n} preguntas`); await revisar('06-resumen'); exige('P3', await id('hallazgo').count() === 1, 'la primera subida no encuentra nada'); exige('D5', (await datos()).racha.racha === 1, 'racha distinta de 1'); exige('D5', (await datos()).curso === null, 'quedó curso abierto');
  await toque('listo'); await id('extra').waitFor(); await revisar('07-inicio-hecho'); exige('ADS', (await cortes()) === 0, 'hubo anuncio en la primera subida');
});
await paso('extra', async () => { await toque('extra'); await id('pregunta').waitFor(); await subir('extra'); exige('ADS', (await cortes()) === 0, 'anuncio antes de tiempo'); await toque('listo'); await id('extra').waitFor(); exige('D5', (await datos()).racha.racha === 1, 'la racha subió dos veces el mismo día'); });
await paso('dia2', async () => {
  await p.clock.setSystemTime(new Date('2027-02-12T08:00:00-06:00')); await p.reload(); await id('subida').waitFor(); await toque('subida'); await id('pregunta').waitFor(); const previas = Object.entries((await datos()).mem).filter(([, f]) => f.e).map(([k]) => k); await subir('dia2'); const d = await datos(), ganadas = previas.filter((k) => !d.mem[k].e).length; exige('H3', (await id('conquista').count() === 1) === ganadas > 0, `conquistas ${ganadas}, y la pantalla no coincide`); await revisar('07b-ganada');
  exige('D5', d.racha.racha === 2 && d.racha.carpas === 0, `racha con carpa: ${JSON.stringify(d.racha)}`); exige('D5', await id('al-reto').count() === 1, 'el resumen no invita al reto'); exige('T3', await id('al-reto').count() === 1, 'la subida no lleva al reto'); await toque('listo'); await id('extra').waitFor(); exige('ADS', (await cortes()) === 1, `cortes día 2: ${await cortes()}`);
});
await paso('reto', async () => { const antes = Object.values((await datos()).mem).reduce((a, x) => a + x.n, 0); await toque('reto'); for (let i = 0; i < 5; i++) { await contestar(i !== 1); await id('explica').waitFor(); if (!i) await revisar('08-reto'); await toque('seguir'); } await id('puntos').waitFor(); exige('D5', Object.values((await datos()).mem).reduce((a, x) => a + x.n, 0) === antes + 5, 'el reto no guardó lo que falta repasar'); await revisar('09-reto-fin'); exige('T3', await id('a-rafaga').count() === 1, 'el reto no lleva a la ráfaga'); exige('D5', (await id('puntos').innerText()) === '4/5', `reto ${await id('puntos').innerText()}`); await toque('listo'); await toque('reto'); await id('puntos').waitFor(); await toque('listo'); });
await paso('rafaga', async () => {
  await toque('rafaga'); await revisar('10-rafaga'); await toque('arrancar'); await id('pregunta').waitFor();
  for (let i = 0; i < 6; i++) { await contestar(i !== 3); if (i === 3) { await revisar('11-rafaga-mala'); await p.clock.runFor(1000); } await p.waitForTimeout(20); }
  await p.clock.runFor(62000); await id('puntos').waitFor(); await revisar('12-rafaga-fin'); exige('T3', await id('a-subir').count() === 1, 'la ráfaga no lleva a otra subida'); exige('D5', (await id('puntos').innerText()) === '5', `ráfaga ${await id('puntos').innerText()}`); await toque('listo'); await id('extra').waitFor(); exige('D5', (await datos()).rafaga === 5, 'récord sin guardar'); await p.waitForTimeout(50); { const d = await datos(); exige('D5', d.metas.carpa && d.racha.carpas === 1, `las tres de hoy no dieron carpa: ${JSON.stringify([d.metas, d.racha])}`); } await revisar('12b-tres-hechas');
});
await paso('simulacro', async () => {
  await toque('simulacro'); await revisar('13-simulacro'); await toque('sim-len'); await id('pregunta').waitFor();
  for (let i = 0; i < 20; i++) { await contestar(i % 4 !== 0); if (i === 1) await revisar('14-simulacro'); await toque('seguir'); await p.waitForTimeout(15); }
  await id('nota').waitFor(); await revisar('15-nota'); exige('D5', (await id('nota').innerText()) === '75', `nota ${await id('nota').innerText()}`); await toque('listo'); await id('extra').waitFor();
});
await paso('otras', async () => {
  await toque('avance'); await revisar('16-avance'); exige('P3', /61|60\.|60점/.test(await p.evaluate(() => document.body.innerText)), 'el avance no dice cómo va el simulacro'); await toque('morral'); await id('atras').waitFor(); await revisar('16c-morral'); await toque('atras'); await toque('tema-len-2'); await id('practicar').waitFor(); await revisar('16b-tema'); await toque('practicar'); await id('pregunta').waitFor(); exige('D5', (await datos()).curso.ids.length === 5, 'el tema no trae cinco'); await subir('tema'); await toque('listo'); await id('extra').waitFor(); await toque('ajustes'); await revisar('17-ajustes'); await toque('mes-2027-05'); await toque('mat-bio'); await toque('atras'); await id('extra').waitFor(); await revisar('18-inicio-prueba'); exige('D5', (await datos()).mats.length === 5, 'no guardó las pruebas');
  // El día siguiente a tres días sin subir la racha se corta.
  await p.clock.setSystemTime(new Date('2027-02-20T08:00:00-06:00')); await p.reload(); await id('subida').waitFor(); await p.waitForTimeout(100); exige('D5', /^0/.test((await id('racha').innerText()).trim()), `racha perdida se ve ${await id('racha').innerText()}`); await revisar('19-inicio-vuelve'); await toque('mas'); await id('reto').waitFor(); await revisar('20-mas-juegos');
  await p.evaluate(() => localStorage.setItem('satis:v1', '{"mats":["len","zzz"],"mem":{"a":5},"racha":7,"curso":{"ids":3}}')); await p.reload(); await id('subida').waitFor();
});
// Con movimiento encendido, lo que entra aparece de a poco.
await paso('movimiento', async () => {
  const c2 = await nav.newContext({ viewport: { width: W, height: H } }), q = await c2.newPage(); await q.goto(srv.url); await q.getByTestId('saltar').click(); await q.getByTestId('carrera-Medicina').waitFor(); await q.reload(); await q.getByTestId('carrera-Medicina').waitFor(); exige('D5', await q.getByTestId('ver-como').count() === 0 && await q.getByTestId('atras').count() === 0, 'la presentación sale otra vez'); await q.waitForTimeout(400);
  const v = await q.evaluate(async () => { document.querySelector('[data-testid="carrera-Medicina"]').click(); const l = []; for (let i = 0; i < 40; i++) { await new Promise(requestAnimationFrame); const x = document.querySelector('[data-testid="sendero"]') && document.querySelectorAll('[data-testid="entra"]'); if (x?.length) l.push(+getComputedStyle(x[0]).opacity); } return l; });
  exige('P1', v.some((o) => o < 0.9) && v.at(-1) === 1, `opacidad ${v.slice(0, 5)} … ${v.at(-1)}`); await c2.close();
});
exige('D5', !errores.length, `errores: ${[...new Set(errores)].slice(0, 3)}`); exige('D5', !externas.length, `pedidos afuera: ${externas.slice(0, 3)}`);
for (const k in fallos) fallos[k] = [...new Set(fallos[k])];
writeFileSync(`.cache/e2e-${tam}-${idioma}${process.env.LETRA ? '-grande' : ''}.json`, JSON.stringify({ ...fallos, medidas }, null, 1)); if (process.argv[4]) console.log(JSON.stringify(medidas)); console.log(tam, idioma, JSON.stringify(fallos, null, 1));
await nav.close(); srv.cerrar();
