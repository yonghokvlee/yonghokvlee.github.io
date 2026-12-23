// Juega los tres juegos completos en un tamaño de iPhone y revisa cada pantalla.
// Uso: node tests/e2e.mjs 375x667
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { servir } from '../scripts/servidor.mjs';
import { CATEGORIAS } from '../src/data/palabras.ts';
import { PREGUNTAS } from '../src/data/trivia.ts';
import { EN } from '../src/data/en.ts';
import { conSemilla } from '../src/logic/reto.ts';
import { atorado, empezar, gano, llamar, nivelDe, repetir, solucion } from '../src/logic/subir.ts';
import { GLOSAS_EN } from '../src/data/palabrasEn.ts';
import { KO } from '../src/data/ko.ts';
import { GLOSAS_KO } from '../src/data/palabrasKo.ts';
const CHAPINAS = Object.fromEntries(CATEGORIAS.flatMap((c) => c.palabras.map((w) => [w.t, 1]))); // las palabras chapinas no se traducen
const { chromium } = createRequire(import.meta.url)('playwright');

const [W, H] = (process.argv[2] ?? '393x852').split('x').map(Number);
const dir = `.cache/pantallas/${W}x${H}`;
mkdirSync(dir, { recursive: true });
const fallos = { C1: [], C2: [], C3: [], C4: [], C5: [], D1: [], D2: [], D3: [], D4: [], D5: [], F1: [], F3: [], F4: [], F5: [], G3: [], G4: [], H1: [], I1: [], H2: [], J2: [], J4: [], K2: [] };
const exige = (k, ok, msg) => { if (!ok) fallos[k].push(msg); };

const srv = await servir('dist');
const nav = await chromium.launch();
const ctx = await nav.newContext({ locale: 'es-GT', viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, reducedMotion: 'reduce' });
const p = await ctx.newPage();
p.setDefaultTimeout(8000);
const errores = [], externas = [];
p.on('pageerror', (x) => errores.push(String(x)));
p.on('console', (m) => m.type() === 'error' && errores.push(m.text()));
p.on('request', (r) => { if (!r.url().startsWith(srv.url) && !/^(data|blob):/.test(r.url())) externas.push(r.url()); });
await p.clock.install();
await p.goto(srv.url);
const id = (x) => p.getByTestId(x);
const lin = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);

// Revisa la pantalla arriba y, si tiene scroll, también abajo.
async function revisar(nombre) {
  await p.screenshot({ path: `${dir}/${nombre}.png` });
  await auditar(nombre);
  const bajar = (v) => p.evaluate((v) => { let s = false; for (const x of document.querySelectorAll('div')) if (/auto|scroll/.test(getComputedStyle(x).overflowY) && x.scrollHeight > x.clientHeight + 2) { x.scrollTop = v; s = true; } return s; }, v);
  if (await bajar(99999)) { await auditar(`${nombre} (abajo)`); await p.screenshot({ path: `${dir}/${nombre}-abajo.png` }); await bajar(0); }
}
async function auditar(nombre, intento = 0) {
  const aviso = () => p.getByTestId('fiesta').count(), antes = await aviso();
  const r = await p.evaluate(() => {
    const W = innerWidth, out = { botones: [], textos: [], ancho: document.documentElement.scrollWidth > W };
    for (const b of document.querySelectorAll('[role=button],button,a,input')) {
      const q = b.getBoundingClientRect();
      const f = document.querySelector('[data-testid=fiesta]'); if (f && !f.contains(b)) continue;
      if (q.width) out.botones.push({ n: (b.getAttribute('aria-label') || b.textContent || '').trim(), w: q.width, h: q.height, y: q.y, sol: getComputedStyle(b).backgroundColor === 'rgb(255, 198, 26)' && q.width > W * 0.6 && !/^op-/.test(b.dataset.testid ?? '') });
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
      // Con un festejo encima, lo de abajo no se lee.
      const enc = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2);
      const fiesta = document.querySelector('[data-testid=fiesta]'); if (fiesta && !fiesta.contains(el)) continue;
      let rota = false;
      for (const m of n.data.matchAll(/\S+/g)) { g.setStart(n, m.index); g.setEnd(n, m.index + m[0].length); if (new Set([...g.getClientRects()].map((x) => Math.round(x.top) + '|' + Math.round(x.left))).size > 1) rota = m[0]; }
      out.textos.push({ t: n.data.slice(0, 40), x: q.x, y: q.y, w: q.width, h: q.height, dibujo: !!el.closest('[data-testid=rotulo]'), color: c.color, px: parseFloat(c.fontSize), rota,
        corta: el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0, fuera: q.left < -0.5 || q.right > W + 0.5 });
    }
    return out;
  });
  // Contraste contra los píxeles reales del fondo, con el texto escondido.
  const estilo = await p.addStyleTag({ content: '*{color:transparent!important;-webkit-text-fill-color:transparent!important;caret-color:transparent!important}' });
  const foto = await p.screenshot(), despues = await aviso();
  // Si el aviso apareció o se fue entre medir y fotografiar, la medición no sirve: se repite.
  if (antes !== despues && intento < 4) { await estilo.evaluate((n) => n.remove()); return auditar(nombre, intento + 1); }
  const { data, info } = await sharp(foto).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  await estilo.evaluate((n) => n.remove());
  for (const b of r.botones) {
    exige('D1', b.w >= 43.5 && b.h >= 43.5, `${nombre}: ${b.n} ${b.w.toFixed(0)}x${b.h.toFixed(0)}`);
    exige('D4', b.n.length > 0, `${nombre}: botón sin nombre`);
  }
  // Lo de abajo del todo queda fijo: el botón que sigue siempre se ve, y solo hay uno amarillo.
  const pr = r.botones.filter((b) => b.sol);
  exige('F3', pr.length <= 1, `${nombre}: ${pr.length} botones principales`);
  exige('F3', pr.every((b) => b.y >= 0 && b.y + b.h <= H + 1), `${nombre}: el botón principal no se ve`);
  for (const t of r.textos) exige('F5', t.px >= 16 || t.dibujo, `${nombre}: "${t.t}" ${t.px}px`);
  exige('D3', !r.ancho, `${nombre}: desborde horizontal`);
  for (const t of r.textos) exige('D3', !t.corta && !t.fuera && !t.rota, `${nombre}: "${t.t}" ${t.rota ? `parte "${t.rota}"` : t.corta ? 'cortado' : 'fuera'}`);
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
const paso = async (k, f) => { try { await f(); } catch (x) { fallos[k].push(String(x.message ?? x).split('\n')[0]); await p.screenshot({ path: `${dir}/ERROR-${k}.png` }); } };
const toque = async (x) => { await id(x).click(); };
const limpio = async () => { await p.evaluate(() => localStorage.clear()); await p.reload(); await toque('subirse'); await toque('saltar'); await id('ruta-impostor').waitFor(); };
// Sale de un resultado pasando por los festejos; devuelve los títulos que salieron.
const salirDe = async (x, foto) => { await toque(x); const t = []; while (await id('fiesta').count()) { t.push(await id('fiesta-titulo').innerText(), ...await id('fiesta-otro').allInnerTexts()); await p.clock.runFor(500); if (foto) await revisar(foto); await toque('seguir-fiesta'); } return t; };
const votar = async (i) => { await toque(`voto-${i}`); await toque('acusar'); };
const aLaVista = async (x) => { const q = await id(x).boundingBox(); return !!q && q.y >= 0 && q.y + q.height <= H + 1; };
const inicio = async () => { await p.reload(); await id('ruta-impostor').waitFor(); };
const entrar = async (r) => { await toque(`ruta-${r}`); await id(r === 'trivia' ? 'viaje' : 'arrancar').waitFor(); };

// --- Primera vez: portada, una presentación que se puede saltar, y a jugar
await paso('F1', async () => {
  await id('portada').waitFor(); await p.waitForTimeout(300); await revisar('00-portada');
  exige('D5', await aLaVista('subirse'), 'el botón de la portada no se ve');
  // Desde la primera pantalla se cambia de idioma sin buscar nada.
  for (const [cod, hay] of [['ko', /[가-힣]/], ['en', /trivia and games/], ['es', /chapines/]]) { await toque(`idioma-${cod}`); await p.waitForTimeout(80); exige('J4', hay.test((await id('portada').innerText()).replace('한국어', '')), `primera pantalla sin cambiar a ${cod}`); }
  await toque('subirse'); await id('presentacion').waitFor();
  exige('D5', await aLaVista('empezar'), 'el botón de la presentación no se ve'); await p.waitForTimeout(300); await revisar('00a-presentacion'); await toque('empezar');
  await id('pregunta').waitFor(); await p.waitForTimeout(300); await revisar('00-prueba');
  exige('D5', (await p.locator('[data-testid^=op-]').count()) === 4, 'la app no abre con algo que tocar');
  for (let i = 0; i < 1; i++) {
    const q = await id('pregunta').innerText(), ok = PREGUNTAS.find((x) => x.q === q).ok;
    const ops = await p.locator('[data-testid^=op-]').evaluateAll((x) => x.map((y) => y.getAttribute('aria-label')));
    if (i === 0) { await p.clock.fastForward(60000); exige('F4', (await id('explica').count()) === 0, 'la prueba apura con reloj'); }
    await toque(`op-${ops.findIndex((o) => o === ok)}`); await toque('siguiente');
  }
  await id('bienvenida').waitFor(); await revisar('00b-bienvenida');
  await toque('con-gente'); await id('reglas').waitFor(); await revisar('00c-primera-mesa');
  for (const x of ['reglas', 'arrancar', 'jugador-0']) exige('F1', await aLaVista(x), `impostor: ${x} no se ve sin bajar`);
  exige('C3', (await p.evaluate(() => JSON.parse(localStorage.getItem('puchica:v1')))).calcomanias.includes('llanta'), 'la prueba no dio calcomanía');
  await limpio();
  for (const [j, ve] of [['frente', ['reglas', 'arrancar']], ['trivia', ['viaje', 'rapido']], ['subir', ['tablero', 'consejo']]]) { await toque(`ruta-${j}`); for (const x of ve) { await id(x).waitFor(); exige('F1', await aLaVista(x), `${j}: ${x} no se ve sin bajar`); } await toque('atras'); }
});
await id('ruta-impostor').waitFor();
await p.waitForTimeout(300);
await revisar('01-inicio');
await paso('D3', async () => { await toque('ayuda'); await id('entendido').waitFor(); await revisar('02-ayuda'); await toque('creditos'); exige('K2', /GeoPattern[\s\S]*MIT License/.test(await id('licencias').innerText()), 'faltan las licencias'); await toque('entendido'); });

// --- El Impostor
const mirar = async (n, captura) => {
  const vio = [];
  for (let i = 0; i < n; i++) {
    exige('C1', (await id('secreto').count()) === 0, 'secreto visible sin tocar');
    const c = await id('carta').boundingBox();
    await p.mouse.move(c.x + c.width / 2, c.y + c.height / 2); await p.mouse.down();
    await id('secreto').waitFor();
    vio.push(await id('secreto').innerText());
    if (captura && i < 2) await revisar(`04-secreto-${i}`);
    await p.mouse.up();
    await id('secreto').waitFor({ state: 'detached' });
    const linea = vio[i].split('\n').filter(Boolean)[1] ?? vio[i];
    exige('C1', !(await p.content()).includes(`>${linea}<`), `la palabra quedó en pantalla: ${linea}`);
    await toque('siguiente');
  }
  return vio;
};
await paso('C1', async () => {
  let toques = 1; // saltar la prueba
  await toque('ruta-impostor'); toques++;
  await id('arrancar').waitFor(); await revisar('03-mesa');
  await toque('arrancar'); toques++;
  await id('carta').waitFor(); toques++;
  exige('D5', toques <= 4, `${toques} toques`);
  let vio = await mirar(4, true);
  let imp = vio.map((v, i) => (v.includes('impostor') ? i : -1)).filter((i) => i >= 0);
  exige('C1', imp.length === 1, `impostores: ${imp.length}`);
  exige('C1', new Set(vio.filter((v) => !v.includes('impostor'))).size === 1, 'los demás no vieron lo mismo');
  await revisar('05-hablar');
  await p.clock.fastForward(61000); await p.waitForTimeout(400);
  exige('C1', /[12]:\d\d/.test(await p.locator('body').innerText()), 'el reloj no avanza');
  await toque('a-votar'); await toque('atras'); exige('F4', (await id('a-votar').count()) === 1, 'de votar no se puede volver a hablar');
  await toque('atras'); await id('seguir').waitFor(); await revisar('05c-salir'); exige('F4', (await id('dejar').count()) === 1, 'salir no pregunta'); await toque('seguir');
  await toque('a-votar'); exige('F4', /empate/.test(await p.locator('body').innerText()), 'no dice qué hacer con un empate');
  await toque(`voto-${imp[0]}`); exige('F4', (await id('palabra-final').count()) === 0 && (await id('adivino-no').count()) === 0, 'un toque ya acusó');
  await revisar('06-votar'); await votar((imp[0] + 1) % 4);
  await id('palabra-final').waitFor(); await revisar('07-final');
  exige('C1', vio[(imp[0] + 1) % 4].includes(await id('palabra-final').innerText()), 'palabra final distinta');
  const pts = async () => (await id('fila-puntos').allInnerTexts()).map((s) => Number(s.trim().split('\n').pop())).sort((a, b) => b - a).join();
  exige('C1', (await pts()) === '3,0,0,0', `puntos ronda 1: ${await pts()}`);
  await salirDe('otra');
  vio = await mirar(4); const imp2 = vio.findIndex((v) => v.includes('impostor'));
  // La segunda ronda puede traer sorpresa; los puntos dobles cambian la cuenta.
  const doble = (await id('evento').count()) && (await id('evento').innerText()).includes('dobles') ? 2 : 1;
  if (await id('evento').count()) await revisar('05b-evento');
  await toque('a-votar'); await votar(imp2); await id('adivino-no').waitFor(); await revisar('08-adivina');
  await toque('adivino-no'); await id('palabra-final').waitFor();
  const esperado = [0, 0, 0, 0]; esperado[imp[0]] += 3; esperado.forEach((_, i) => { if (i !== imp2) esperado[i] += doble; });
  exige('C1', (await pts()) === esperado.sort((a, b) => b - a).join(), `puntos ronda 2: ${await pts()}`);
  // Seis jugadores, dos impostores, un nombre largo.
  await salirDe('a-mesa'); await toque('agregar'); await toque('agregar');
  await id('jugador-0').fill('María Alejandra M'); exige('F1', (await id('reglas').count()) === 0, 'las reglas no se plegaron'); await toque('ver-reglas'); await id('reglas').waitFor(); await toque('opciones'); await toque('imp-2'); await revisar('09-mesa-seis');
  await toque('arrancar'); vio = await mirar(6);
  exige('C1', vio.filter((v) => v.includes('impostor')).length === 2, 'no hubo dos impostores');
  // Se juega hasta que alguien llega a 10; la revancha arranca de cero.
  for (let r = 0; r < 12 && !(await id('ganador').count()); r++) {
    if (r) { await salirDe('otra'); vio = await mirar(6); }
    await toque('a-votar'); await votar(vio.findIndex((v) => !v.includes('impostor'))); await id('palabra-final').waitFor();
  }
  exige('C1', (await id('ganador').count()) === 1, 'nadie llegó a la meta'); await revisar('09b-ganador');
  await salirDe('otra'); await mirar(6); await toque('a-votar'); await votar(0);
  if (await id('adivino-no').count()) await toque('adivino-no');
  await id('palabra-final').waitFor();
  exige('C1', Math.max(...(await pts()).split(',').map(Number)) <= 6, `la revancha no empezó de cero: ${await pts()}`);
});
await paso('C4', async () => {
  await inicio(); await entrar('impostor');
  exige('C4', (await id('jugador-0').inputValue()) === 'María Alejandra', `nombre: "${await id('jugador-0').inputValue()}"`);
  exige('C4', (await p.locator('[data-testid^=jugador-]').count()) === 6, 'se perdieron jugadores');
});
// Todas las palabras caben en la tarjeta del impostor.
await paso('D3', async () => {
  await toque('arrancar');
  const c = await id('carta').boundingBox();
  let nodo;
  for (let i = 0; i < 6 && !nodo; i++) {
    await p.mouse.move(c.x + c.width / 2, c.y + c.height / 2); await p.mouse.down(); await id('secreto').waitFor();
    if (!(await id('secreto').innerText()).includes('impostor')) nodo = true;
    else { await p.mouse.up(); await toque('siguiente'); }
  }
  const malas = await id('secreto').evaluate((el, ps) => {
    const n = el.children[1], t = document.createTextNode(''); n.replaceChildren(t); const g = document.createRange();
    return ps.filter((w) => { t.data = w; return [...w.matchAll(/\S+/g)].some((m) => { g.setStart(t, m.index); g.setEnd(t, m.index + m[0].length); return g.getClientRects().length > 1; }); });
  }, CATEGORIAS.flatMap((x) => x.palabras.map((y) => y.t)));
  exige('D3', malas.length === 0, `palabras partidas en tarjeta: ${malas}`);
  await p.mouse.up();
});

// --- En la Frente
await paso('C2', async () => {
  await inicio(); await entrar('frente'); await revisar('10-frente');
  await toque('arrancar'); await id('ensayo').waitFor(); await revisar('10b-ensayo');
  await toque('paso'); exige('F4', (await id('ensayo').count()) === 1, 'el ensayo aceptó el gesto equivocado');
  await toque('cabal'); await p.clock.runFor(500); await revisar('10c-ensayo'); await toque('paso'); await p.clock.runFor(500);
  await id('gestos').waitFor(); await revisar('11-cuenta');
  for (let i = 0; i < 5; i++) await p.clock.runFor(1050);
  await id('cabal').waitFor(); await revisar('12-palabra');
  const malas = await id('palabra').evaluate((el, ps) => {
    const antes = el.textContent, t = el.firstChild, zona = el.parentElement; const g = document.createRange();
    const m = ps.filter((w) => { t.data = w; return el.offsetHeight > zona.offsetHeight || [...w.matchAll(/\S+/g)].some((m) => { g.setStart(t, m.index); g.setEnd(t, m.index + m[0].length); return g.getClientRects().length > 1; }); });
    t.data = antes; return m;
  }, CATEGORIAS.flatMap((x) => x.palabras.map((y) => y.t)));
  exige('D3', malas.length === 0, `no caben en la frente: ${malas}`);
  const vistas = [];
  for (let i = 0; i < 7; i++) {
    vistas.push(await id('palabra').innerText());
    await toque(i % 3 === 2 ? 'paso' : 'cabal');
    if (i === 0) await revisar('13-cabal'); if (i === 2) await revisar('14-paso');
    await p.clock.runFor(500);
  }
  exige('C2', new Set(vistas).size === 7, `palabras repetidas: ${vistas}`);
  await p.clock.fastForward(60000); await id('total').waitFor(); await revisar('15-resultado');
  exige('C2', (await id('total').innerText()) === '5', `total ${await id('total').innerText()}`);
  exige('C2', /Próxima calcomanía/.test(await id('avance').innerText()), 'no enseña la próxima meta');
  exige('C2', (await id('res-ok').count()) === 5 && (await id('res-paso').count()) === 2, 'lista no coincide');
  await id('res-paso').first().click(); exige('F4', (await id('total').innerText()) === '6', 'no se puede corregir un error');
  await salirDe('otra'); await id('listo').waitFor(); await revisar('15b-pasar'); exige('C2', /6/.test(await id('superar').innerText()), 'no dice cuánto superar'); await toque('listo');
  exige('F1', (await id('ensayo').count()) === 0, 'el ensayo se repite'); await id('gestos').waitFor();
});

// --- Trivia
await paso('C3', async () => {
  await inicio(); await entrar('trivia'); await toque('rapido');
  const vistas = new Set();
  for (let i = 0; i < 10; i++) {
    const q = await id('pregunta').innerText(); vistas.add(q);
    const buena = PREGUNTAS.find((x) => x.q === q).ok;
    if (i === 0) await revisar('17-pregunta');
    const ops = await p.locator('[data-testid^=op-]').evaluateAll((x) => x.map((y) => y.getAttribute('aria-label')));
    if (i === 9) { await p.clock.fastForward(21000); await p.waitForTimeout(300); } // la última se deja vencer
    else await toque(`op-${ops.findIndex((o) => (i < 7) === (o === buena))}`);
    await id('explica').waitFor(); if (i === 0) await revisar('18-buena'); if (i === 7) await revisar('19-mala');
    await toque('siguiente');
  }
  exige('C3', vistas.size === 10, 'preguntas repetidas');
  await id('total').waitFor(); await revisar('20-tu-resultado');
  exige('C3', (await id('total').innerText()) === '7 de 10', `total ${await id('total').innerText()}`);
});
// --- La vuelta a Guate: ocho pasos, lo fallado regresa, estrellas y postal
// Falla los primeros `fallas` pasos con opciones y acierta lo demás. La respuesta buena se lee del juego: es la que se pinta al fallar.
const viajar = async (fallas, foto) => {
  const buenas = new Map(); let pasos = 0, k = fallas, vistos = new Set();
  while (!(await id('viaje-fin').count())) {
    if (++pasos > 40) throw new Error('el viaje no termina');
    if (await id('pares').count()) {
      if (foto && !vistos.has('pares')) { vistos.add('pares'); await foto('pares'); }
      for (let i = 0; i < 4; i++) for (let d = 0; d < 4; d++) {
        if (await id(`izq-${i}`).getAttribute('aria-disabled') === 'true') break;
        if (await id(`der-${d}`).getAttribute('aria-disabled') === 'true') continue;
        if (d !== i && !(i === 0 && d === 1)) continue; // una equivocación a propósito
        await toque(`izq-${i}`); await toque(`der-${d}`); await p.clock.runFor(600);
      }
      await toque('siguiente'); continue;
    }
    const q = await id('pregunta').innerText(), ops = await p.locator('[data-testid^=op-]').evaluateAll((x) => x.map((y) => y.getAttribute('aria-label')));
    const tipo = ops.length === 2 ? 'cierto' : 'opciones'; if (foto && !vistos.has(tipo)) { vistos.add(tipo); await foto(tipo); }
    let i = buenas.has(q) ? ops.indexOf(buenas.get(q)) : 0;
    if (!buenas.has(q)) { const pr = PREGUNTAS.find((x) => x.q === q); if (pr && k <= 0) i = ops.indexOf(pr.ok); else if (pr) i = ops.findIndex((o) => o !== pr.ok); }
    await toque(`op-${i}`); await id('explica').waitFor();
    const buena = await p.locator('[data-testid^=op-]').evaluateAll((x) => x.findIndex((y) => getComputedStyle(y).backgroundColor === 'rgb(255, 198, 26)'));
    if (buena !== i) k--;
    buenas.set(q, ops[buena]); await toque('siguiente');
  }
  return pasos;
};
await paso('C3', async () => {
  const antes = await p.evaluate(() => localStorage.getItem('puchica:v1'));
  await limpio(); await entrar('trivia'); await p.clock.runFor(200); await revisar('16-trivia'); await toque('viaje'); await p.clock.fastForward(120000);
  exige('F4', (await id('explica').count()) === 0, 'el viaje apura con reloj');
  const n = await viajar(2, (t) => revisar(`17a-${t}`)); exige('C3', n > 8 && n < 25, `pasos del viaje: ${n}`); await revisar('17b-viaje');
  const t = []; t.push(...await salirDe('otra')); await viajar(0); t.push(...await salirDe('otra')); await viajar(0); const g = await salirDe('a-mapa', '17c-fiesta'); t.push(...g);
  exige('C3', g[0] === 'Mapa en Relieve', `postal: ${g}`); exige('C3', (await id('depto-hecho').count()) === 1, `festejos: ${t}`);
  exige('C3', (await id('depto-hecho').count()) === 1, 'no avanzó de departamento'); await p.clock.runFor(200); await revisar('17d-mapa');
  await inicio(); exige('C4', (await id('ruta-trivia').innerText()).includes('Sacatepéquez'), 'el avance del mapa se perdió');
  await entrar('trivia'); await toque('repetir-0'); await viajar(0); await salirDe('a-mapa'); exige('C3', (await id('depto-hecho').count()) === 1, 'repetir un viaje movió el mapa');
  await p.evaluate((v) => localStorage.setItem('puchica:v1', v), antes);
});
// --- Reto del día, racha y calcomanías
await paso('C3', async () => {
  await inicio(); await toque('reto');
  const primera = await id('pregunta').innerText();
  const responder = async (bien) => {
    const ok = PREGUNTAS.find((x) => x.q === q).ok;
    const ops = await p.locator('[data-testid^=op-]').evaluateAll((x) => x.map((y) => y.getAttribute('aria-label')));
    await toque(`op-${ops.findIndex((o) => bien === (o === ok))}`); await toque('siguiente');
  };
  let q = primera; await responder(true);
  q = await id('pregunta').innerText(); await responder(false);
  await inicio(); await toque('reto'); // salir a medias no deja repetir
  exige('C3', (await p.locator('body').innerText()).includes('3 de 5'), 'el reto no siguió donde iba');
  for (let i = 0; i < 3; i++) { q = await id('pregunta').innerText(); exige('C3', q !== primera, 'pregunta repetida'); await responder(true); }
  await id('reto-total').waitFor(); await p.clock.runFor(4500); await p.waitForTimeout(200);
  await revisar('21-reto');
  exige('C3', (await id('reto-total').innerText()) === '4 de 5' && (await id('cuadro').count()) === 5, 'resultado del reto');
  exige('C3', (await id('racha').innerText()) === 'Racha de 1 día', 'racha inicial');
  await salirDe('atras'); await id('reto').waitFor(); await revisar('22-inicio-reto');
  await toque('reto'); exige('C3', (await id('reto-total').count()) === 1, 'dejó repetir el reto');
  await p.clock.fastForward(24 * 3600e3); await inicio(); await toque('reto');
  exige('C3', (await id('pregunta').innerText()) !== primera, 'mañana salió la misma pregunta');
  for (let i = 0; i < 5; i++) { q = await id('pregunta').innerText(); await responder(true); }
  exige('C3', (await id('racha').innerText()) === 'Racha de 2 días', `racha: ${await id('racha').innerText()}`);
  await salirDe('atras'); await toque('ayuda'); await toque('calcomanias'); await id('a-jugar').waitFor(); await p.clock.runFor(4000); await revisar('23-calcomanias');
  const n = await id('calco-si').count(); exige('C3', n >= 4 && n < 15, `calcomanías: ${n}`);
  // El aviso de calcomanía nueva, en un teléfono limpio.
  await limpio(); await toque('reto');
  for (let i = 0; i < 5; i++) { q = await id('pregunta').innerText(); await responder(true); }
  await id('reto-total').waitFor(); const f = await salirDe('atras', '24-fiesta');
  exige('C3', f.join() === 'Racha de 1 día,Primer viaje,Madrugador', `festejos: ${f}`);
  await toque('reto'); const g = await salirDe('atras'); exige('C3', !g.length, `los festejos se repiten: ${g}`);
  await toque('reto'); exige('C3', !(await salirDe('atras')).length, 'los festejos se repiten'); await entrar('trivia'); await toque('rapido');
  for (let i = 0; i < 10; i++) { await toque('op-0'); await toque('siguiente'); }
  await salirDe('otra'); await id('pregunta').waitFor(); await inicio();
});
// --- ¡Suban, suban!: tocar, trabarse, regresar, salir y seguir, el del día, el difícil y la semana
const dejar = (x) => p.evaluate((x) => localStorage.setItem('puchica:v1', JSON.stringify({ ...JSON.parse(localStorage.getItem('puchica:v1')), ...x })), x);
const guardado = () => p.evaluate(() => JSON.parse(localStorage.getItem('puchica:v1')));
const hoyN = () => p.evaluate(() => { const f = new Date(); return Math.round((Date.UTC(f.getFullYear(), f.getMonth(), f.getDate()) - Date.UTC(2026, 11, 22)) / 864e5); });
const llama = async (f) => { await id(`llamar-${f}`).click(); for (let k = 0; k < 6; k++) await p.clock.runFor(400); };
/** Una forma de llenar la parada sin que nadie más pueda subir. */
const trabar = (n) => { const r = conSemilla(5); for (let z = 0; z < 5000; z++) { let e = empezar(n); const t = []; while (!atorado(n, e) && !gano(e)) { const l = n.filas.flatMap((_, f) => (llamar(n, e, f) ? [f] : [])), f = l[Math.floor(r() * l.length)]; t.push(f); e = llamar(n, e, f).e; } if (!gano(e)) return t; } throw new Error('este nivel no se traba'); };
const pasar = async (clave, desde = []) => { const n = nivelDe(clave), { e } = repetir(n, { k: clave, t: desde, u: 0, s: 0 }); for (const f of solucion(n, e)) await llama(f); for (let k = 0; k < 6; k++) await p.clock.runFor(400); };
await paso('C3', async () => {
  await limpio(); await toque('ruta-subir'); await id('tablero').waitFor(); await revisar('26-primer-nivel');
  await llama(0); exige('C3', JSON.parse((await guardado()).partida).t.length === 1, 'no guardó el toque');
  for (const x of ['llamar-0', 'consejo', 'reiniciar']) exige('F3', await aLaVista(x), `nivel: ${x} no se ve`);
  // Se sale y se sigue donde quedó.
  await inicio(); await toque('ruta-subir'); await id('reiniciar').waitFor(); await llama(0); await id('llamar-0').click(); let tres = ''; for (let k = 0; k < 24 && !/Tres/.test(tres); k++) { await p.clock.runFor(150); if (await id('grito').count()) tres = await id('grito').innerText(); } await p.screenshot({ path: `${dir}/26-tres.png` }); exige('I1', /Tres/.test(tres), `no se celebró la cadena: ${tres}`); for (let k = 0; k < 8; k++) await p.clock.runFor(400);
  await id('logrado').waitFor(); await revisar('26a-logrado'); exige('I1', (await guardado()).nivel === 1 && (await guardado()).gente === 24, 'no pasó de nivel');
  await salirDe('otra'); await id('llamar-1').waitFor(); await revisar('26b-nivel-2');
  // Trabarse, regresar y volver a empezar.
  await dejar({ nivel: 5, partida: '' }); await inicio(); await toque('ruta-subir'); await id('canasto').first().waitFor(); await p.waitForTimeout(200); await revisar('26c-canastos'); await dejar({ nivel: 7, partida: '' }); await inicio(); await toque('ruta-subir'); await id('llamar-2').waitFor();
  const n7 = nivelDe('n7'); for (const i of trabar(n7)) await llama(i); await p.clock.runFor(4000); await id('lleno').waitFor(); await revisar('26d-lleno');
  await toque('deshacer'); await id('lleno').waitFor({ state: 'detached' }); exige('C3', JSON.parse((await guardado()).partida).u === 1, 'no regresó una jugada'); await toque('reiniciar'); exige('C3', JSON.parse((await guardado()).partida).t.length === 0, 'no empezó de nuevo');
  // El lugar que guarda Chepe sirve para una vez.
  await dejar({ sillas: 1 }); await inicio(); await toque('ruta-subir'); for (const i of trabar(n7)) await llama(i); await p.clock.runFor(4000); await revisar('26e-silla'); await toque('silla'); await id('lleno').waitFor({ state: 'detached' });
  exige('C3', (await guardado()).sillas === 0 && JSON.parse((await guardado()).partida).s === 1, 'no se gastó el lugar guardado');
  await dejar({ nivel: 9, partida: '' }); await inicio(); await toque('ruta-subir'); await id('tablero').waitFor(); await p.waitForTimeout(200); await revisar('26f-lleno-de-gente'); await dejar({ nivel: 29, partida: '' }); await inicio(); await toque('ruta-subir'); await id('tablero').waitFor(); await p.waitForTimeout(200); await revisar('26g-dificil');
  // El del día: una sola vez, su versión difícil, el tejido de la semana, y mañana otro.
  const h = await hoyN(), w = Math.floor((h + 1) / 7); await dejar({ semana: w, diasSemana: 3 }); await inicio(); await toque('diario'); await id('tablero').waitFor(); await p.waitForTimeout(200); await revisar('27a-dia'); await pasar(`d${h}`); await id('total').waitFor(); await p.clock.runFor(500); await revisar('27b-dia-fin');
  exige('C3', (await guardado()).diaEstrellas >= 2 && (await guardado()).semanas.length === 1, 'no contó el día o la semana');
  const f = await salirDe('dificil', '27c-fiesta'); exige('G4', f.includes('Semana de Navidad') || f.some((x) => /^(Semana|Feria|Quema)/.test(x)), `no celebró el tejido: ${f}`); await id('tablero').waitFor(); await p.waitForTimeout(200); await revisar('27d-dificil'); await pasar(`x${h}`); await id('total').waitFor(); await p.clock.runFor(400);
  exige('C3', (await guardado()).dificilHecho === h && (await id('dificil').count()) === 0, 'el difícil no se guardó');
  await inicio(); await revisar('27e-hecho'); await toque('diario'); exige('C3', (await id('total').count()) === 1 && (await id('tablero').count()) === 0, 'dejó repetir el del día');
  await p.clock.fastForward(24 * 3600e3); await inicio(); await toque('diario'); await id('tablero').waitFor(); exige('C3', (await id('total').count()) === 0, 'mañana no hay uno nuevo');
});
// --- Pasar un nivel ya cuenta el día, y la pantalla de inicio dice qué toca hoy
await paso('G3', async () => {
  await p.evaluate(() => localStorage.setItem('puchica:v1', JSON.stringify({ probado: true, idioma: 'es' }))); await inicio(); await toque('ruta-subir'); await id('tablero').waitFor(); await pasar('n0');
  const f = await salirDe('atras'); exige('G3', f.includes('Racha de 1 día'), `un nivel no contó el día: ${f}`); await id('ruta-impostor').waitFor(); exige('G3', (await id('racha-inicio').innerText()).includes('1') && (await guardado()).nivel === 1, 'no guardó la racha o el nivel');
});
await paso('G4', async () => {
  await limpio(); for (const x of ['reto', 'diario', 'ruta-trivia', 'ruta-subir', 'ruta-impostor', 'ruta-frente']) exige('G4', await aLaVista(x), `${x} no se ve al abrir`);
  // Simple: siete cosas que tocar en total, y una sola grande.
  const b = await p.getByRole('button').evaluateAll((l) => l.map((x) => x.dataset.testid)); exige('G4', b.length <= 7, `demasiadas cosas en el inicio: ${b}`);
  const h = await hoyN(); await toque('diario'); await id('tablero').waitFor(); await pasar(`d${h}`); await id('total').waitFor(); await salirDe('atras'); await id('diario').waitFor(); await revisar('27-hoy'); exige('G4', /★/.test(await id('diario').innerText()) && /Te falta una/.test(await id('hoy-dice').innerText()), 'inicio no dice que el del día ya está');
  // Con el del día hecho, el resultado lleva al reto; al terminar los dos hay premio, una sola vez.
  await toque('diario'); await salirDe('a-reto'); for (let i = 0; i < 5; i++) { await toque('op-0'); await toque('siguiente'); }
  const r = await salirDe('atras', '28-redondo'); exige('G4', r[0] === '¡Día redondo!', `sin premio por el día completo: ${r}`); await revisar('28-inicio-redondo');
  exige('G4', /redondo/.test(await id('hoy-dice').innerText()) && (await guardado()).sillas === 1, 'inicio no celebra el día completo');
  await toque('reto'); exige('G4', !(await salirDe('a-subir')).includes('¡Día redondo!'), 'premia dos veces el mismo día'); await id('tablero').waitFor();
});
// --- Anuncios: solo después de un resultado, nunca al jugar, y el premiado solo si se pide
await paso('H1', async () => {
  const vistos = () => p.evaluate(() => globalThis.__anuncios.vistos.join()), conAnuncios = async (premio) => { await p.evaluate((premio) => { globalThis.__anuncios = { vistos: [], premio }; }, premio); await p.clock.runFor(61e3); };
  const n7 = nivelDe('n7'), llenar = async () => { await toque('ruta-subir'); await id('tablero').waitFor(); for (const i of trabar(n7)) await llama(i); await p.clock.runFor(4000); await id('lleno').waitFor(); };
  await limpio(); await dejar({ nivel: 7, partidas: 9 }); await inicio(); await conAnuncios(true); await llenar(); await revisar('30-anuncio'); exige('H1', (await vistos()) === '', 'salió un anuncio sin pedirlo a medio nivel');
  await toque('mirar'); await id('lleno').waitFor({ state: 'detached' }); exige('H2', (await vistos()) === 'premiado' && JSON.parse((await guardado()).partida).s === 1, 'el premio no destrabó el nivel');
  // Sin ver el anuncio no se regala nada; y después del resultado va el de pantalla completa.
  await dejar({ partida: '' }); await inicio(); await conAnuncios(false); await llenar(); await toque('mirar'); await p.clock.runFor(300); exige('H2', (await id('lleno').count()) === 1 && JSON.parse((await guardado()).partida).s === 0, 'dio el premio sin ver el anuncio');
  await dejar({ partida: '' }); await inicio(); await conAnuncios(true); await toque('ruta-subir'); await id('tablero').waitFor(); await pasar('n7'); await id('logrado').waitFor(); exige('H1', (await vistos()) === '', 'el anuncio tapó el resultado');
  await p.clock.runFor(200e3); await salirDe('otra'); await id('reiniciar').waitFor({ state: 'detached' }); exige('H1', (await vistos()) === 'pantalla', `después del resultado: ${await vistos()}`);
  // Los primeros resultados de una persona nueva van limpios.
  await limpio(); await conAnuncios(true); await toque('reto'); for (let i = 0; i < 5; i++) { await toque('op-0'); await toque('siguiente'); } await p.clock.runFor(200e3); await salirDe('atras'); await id('reto').waitFor(); exige('H1', (await vistos()) === '', 'anuncio en la primera partida');
  // La racha rota se ofrece de vuelta; al día siguiente ya no.
  await limpio(); const n0 = await p.evaluate(() => { const f = new Date(); return Math.round((Date.UTC(f.getFullYear(), f.getMonth(), f.getDate()) - Date.UTC(2026, 11, 22)) / 864e5); });
  await dejar({ racha: 12, rachaMax: 12, rachaUltimo: n0 }); await p.clock.fastForward(4 * 24 * 3600e3); await inicio(); await conAnuncios(true); await toque('reto'); for (let i = 0; i < 5; i++) { await toque('op-0'); await toque('siguiente'); }
  await toque('atras'); await id('recuperar').waitFor(); await p.clock.runFor(500); await revisar('31-recuperar'); await toque('recuperar'); await id('recuperar').waitFor({ state: 'detached' }); exige('H2', (await guardado()).racha === 13, `racha recuperada: ${(await guardado()).racha}`);
});
// --- Palabras nuestras y preguntas fáciles
await paso('C1', async () => {
  await limpio(); await entrar('impostor'); await toque('nuestras');
  for (const x of ['Tía Mary', 'El Chino de la tienda', 'tía mary', 'Firulais', '외할머니', 'Don Beto', 'La seño']) { await id('propia').fill(x); await toque('agregar-propia'); }
  exige('C1', (await id('palabra-propia').count()) === 6, 'se repitió o se perdió una palabra propia'); await revisar('40-nuestras');
  await id('palabra-propia').nth(4).click(); exige('C1', (await id('palabra-propia').count()) === 5, 'no se puede quitar una palabra');
  await inicio(); await entrar('frente'); exige('C4', /5/.test(await id('nuestras').innerText()), 'las palabras propias no se guardaron');
  await dejar({ sabe: ['frente', 'impostor'] }); await inicio(); await entrar('frente'); await toque('arrancar'); for (let i = 0; i < 4; i++) await p.clock.runFor(1050);
  await id('cabal').waitFor(); exige('C2', ['Tía Mary', 'El Chino de la tienda', 'Firulais', '외할머니', 'La seño', 'Don Beto'].includes(await id('palabra').innerText()), 'la palabra propia no sale en la frente');
});
await paso('C3', async () => {
  await limpio(); await entrar('trivia'); await revisar('41-mapa'); await toque('facil'); await toque('rapido');  await id('pregunta').waitFor();
  exige('C3', (await p.locator('[data-testid^=op-]').count()) === 2, 'las fáciles no tienen dos opciones'); await p.clock.runFor(30e3);
  exige('C3', (await id('siguiente').count()) === 0, 'las fáciles tienen reloj'); await revisar('42-facil');
  await inicio(); await toque('reto'); await id('pregunta').waitFor(); exige('C3', (await p.locator('[data-testid^=op-]').count()) === 2, 'el reto fácil no tiene dos opciones');
});
// --- En inglés y en coreano: las mismas pantallas, sin español suelto y sin desbordes
for (const [cod, TEXTOS, GLOSAS] of [['en', EN, GLOSAS_EN], ['ko', KO, GLOSAS_KO]]) await paso('D3', async () => {
  const soyImpostor = TEXTOS['Sos el impostor'], cumplido = TEXTOS['Te falta una.'];
  await limpio(); await toque('ayuda'); await toque('idioma'); await revisar(`${cod}-idiomas`); await toque(`idioma-${cod}`);
  const español = new Set(Object.entries(TEXTOS).filter(([es, en]) => es !== en && es.length > 4).map(([es]) => es.trim()).filter((x) => !(x in CHAPINAS)));
  const ver = async (n) => {
    await revisar(`${cod}-${n}`);
    const t = await p.evaluate(() => { const o = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) o.push(w.currentNode.data.trim()); return o; });
    exige('D3', !t.some((x) => español.has(x)), `${cod} ${n} en español: ${t.filter((x) => español.has(x))}`);
  };
  await ver('inicio'); await toque('ayuda'); await ver('ayuda'); await toque('calcomanias'); await ver('calcomanias'); await toque('a-jugar');
  await toque('ruta-impostor'); await id('arrancar').waitFor(); await ver('mesa'); await toque('opciones'); await ver('mesa-opciones'); await toque('arrancar');
  const c = await id('carta').boundingBox(); let hecho = false;
  for (let i = 0; i < 4; i++) {
    await p.mouse.move(c.x + c.width / 2, c.y + c.height / 2); await p.mouse.down(); await id('secreto').waitFor();
    if (!hecho && !(await id('secreto').innerText()).includes(soyImpostor)) {
      hecho = true; await ver('secreto');
      const altas = await id('secreto').evaluate((el, ps) => { const n = el.children[2] ?? el.children[1], caja = el.parentElement; return ps.filter((g) => { n.textContent = g; return caja.scrollWidth > caja.clientWidth + 1 || caja.offsetHeight > 400; }); }, Object.values(GLOSAS).flat());
      exige('D3', !altas.length, `glosas que no caben: ${altas}`);
    }
    await p.mouse.up(); await toque('siguiente');
  }
  await ver('hablar'); await toque('a-votar'); await ver('votar'); await votar(0);
  if (await id('adivino-no').count()) { await ver('adivina'); await toque('adivino-no'); }
  await id('avance').waitFor(); await p.clock.runFor(4500); await ver('fin');
  await inicio(); await toque('ruta-frente'); await id('arrancar').waitFor(); await ver('frente'); await toque('opciones'); await ver('frente-opciones'); await toque('arrancar');
  await ver('ensayo'); await toque('cabal'); await p.clock.runFor(500); await ver('ensayo-2'); await toque('paso'); await p.clock.runFor(500); await ver('cuenta');
  for (let i = 0; i < 5; i++) await p.clock.runFor(1050);
  await id('cabal').waitFor(); await ver('palabra');
  const largas = await id('palabra').evaluate((el, ps) => { const z = el.parentElement; let g = z.querySelector('[data-testid=glosa]'); if (!g) { g = el.cloneNode(); g.style.fontSize = '20px'; g.style.lineHeight = '26px'; z.append(g); } return ps.filter(([w, s]) => { el.textContent = w; g.textContent = s; return el.offsetHeight + g.offsetHeight > z.offsetHeight; }).map((x) => x[0]); },
    CATEGORIAS.flatMap((x) => x.palabras.map((y, i) => [y.t, GLOSAS[x.id][i]])));
  exige('D3', !largas.length, `palabra y glosa no caben en la frente: ${largas}`);
  await inicio(); await entrar('trivia'); await p.clock.runFor(200); await ver('mapa'); await toque('viaje'); await viajar(1, (n) => ver(`viaje-${n}`)); await ver('viaje-fin'); await salirDe('a-mapa'); await toque('rapido'); await ver('pregunta'); await toque('op-0'); await ver('explica');
  await dejar({ racha: 0, rachaUltimo: -1 }); await inicio(); await toque('reto'); for (let i = 0; i < 5; i++) { await toque('op-1'); await toque('siguiente'); }
  await id('reto-total').waitFor(); await p.clock.runFor(4500); await ver('reto');
  await toque('atras'); await id('avisar').waitFor(); await p.clock.runFor(500); await ver('fiesta'); await toque('avisar'); await p.waitForTimeout(100); await ver('fiesta-aviso'); await toque('seguir-fiesta'); await id('hoy').waitFor(); exige('C4', (await p.locator('body').innerText()).includes(cumplido), 'no guardó el idioma');
  await p.evaluate((c) => localStorage.setItem('puchica:v1', JSON.stringify({ idioma: c })), cod); await p.reload(); await id('portada').waitFor(); await ver('portada'); await toque('subirse'); await id('presentacion').waitFor(); await ver('presentacion'); await toque('empezar'); await id('pregunta').waitFor(); await ver('prueba');
  await toque('op-0'); await toque('siguiente'); await ver('bienvenida'); await toque('a-solas'); await id('tablero').waitFor(); await ver('primer-viaje'); await toque('atras');
  await dejar({ nivel: 7, partida: '' }); await inicio(); await toque('ruta-subir'); await id('tablero').waitFor(); await ver('nivel'); for (const i of trabar(nivelDe('n7'))) await llama(i); await p.clock.runFor(4000); await ver('lleno'); await inicio(); await toque('diario'); await id('tablero').waitFor(); await ver('dia'); await pasar(`d${await hoyN()}`); await id('total').waitFor(); await ver('dia-fin'); await inicio(); await toque('reto'); await id('pregunta').waitFor();
  for (let i = 0; i < 5; i++) { await toque('op-1'); await toque('siguiente'); }
  await inicio(); exige('C4', (await p.locator('body').innerText()).includes(TEXTOS['¡Día redondo! Mañana hay más.']), 'el idioma se perdió al reabrir');
});
exige('C5', externas.length === 0, `externas: ${externas}`);
exige('C5', errores.length === 0, `errores: ${[...new Set(errores)].slice(0, 4)}`);
await nav.close(); srv.cerrar();
writeFileSync(`.cache/e2e-${W}x${H}.json`, JSON.stringify(fallos, null, 1));
for (const [k, v] of Object.entries(fallos)) console.log(k, v.length ? 'FALLA ' + [...new Set(v)].slice(0, 12).join(' | ') : 'ok');
