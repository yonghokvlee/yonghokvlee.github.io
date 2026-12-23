// Las personas viven con la app de verdad durante semanas: contestan según su carácter y paran cuando se les acaba la paciencia.
// Mide en pantalla lo que simular.mjs calcula solo con los textos. Uso: node tests/meses.mjs días semilla desde hasta
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import * as M from '../www/js/motor.js'; import { personas as todas } from '../scripts/personas.mjs';
// IDIOMA=en-US cambia el idioma de todos; PESIMISTA=1 les quita la mitad de la paciencia y abren dos de cada tres días.
const PES = !!process.env.PESIMISTA, personas = todas.map(p => ({ ...p, ig: process.env.IDIOMA || p.ig, min: PES ? p.min / 2 : p.min }));
const { chromium } = createRequire('/')('playwright'), raiz = new URL('../www/', import.meta.url).pathname, tp = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const u = q.url.split('?')[0], f = path.join(raiz, u === '/' ? 'index.html' : u); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': tp[path.extname(f)] || 'x/y' }); r.end(d); }); }).listen(0), U = `http://localhost:${srv.address().port}/`;
const [dias = 21, sem = 'm', desde = 0, hasta = personas.length] = process.argv.slice(2), b = await chromium.launch(), malas = new Set(), SX = [1, 1, -1, -1], SY = [1, -1, 1, -1], out = [];
const cont = {}; for (const l of ['es', 'en', 'ko']) cont[l] = M.leer((await import(`../www/js/tests-${l}.js`)).default, await import(`../www/js/mas-${l}.js`), l);
const gum = r => -Math.log(-Math.log(r() * .998 + .001));
async function vida(p) {
  const l = p.ig.slice(0, 2), C = cont[l], r = M.rng(sem + p.n), c = await b.newContext({ viewport: { width: p.px[0], height: p.px[1] }, locale: p.ig, timezoneId: 'America/Guatemala', reducedMotion: 'reduce' }), g = await c.newPage(); c.setDefaultTimeout(5000);
  g.on('pageerror', e => malas.add(p.n + ': ' + e.message)); g.on('console', m => m.type() === 'error' && malas.add(p.n + ': ' + m.text()));
  let t = new Date('2027-01-04T19:00:00-06:00').getTime(); await g.clock.install({ time: t }); await g.addInitScript(() => { window.wa = 0; window.open = () => { window.wa++; return null; }; });
  const leidas = new Set(), min = [], toques = [], mandados = []; let s = 0, tq = 0, aciertos = 0, retos = 0, sinnada = 0;
  // tiempo de lectura: solo cuenta los textos que esta persona no ha leído hoy
  const leer = async () => { const T = await g.evaluate(() => [...document.querySelectorAll('#app *')].filter(x => !x.closest('svg')).flatMap(x => [...x.childNodes].filter(n => n.nodeType === 3 && n.data.trim()).map(n => n.data.trim()))); let w = 0; for (const x of T) if (!leidas.has(x)) { leidas.add(x); w += l === 'ko' ? x.replace(/\s/g, '').length / 2.6 : x.split(/\s+/).length; } s += w / p.ppm * 60; };
  const toca = async q => { await g.locator(q).first().click(); tq++; s += 1.15; await g.clock.runFor(1300); }, hay = q => g.locator(q).count(), v = () => g.evaluate(() => history.state);
  for (let d = 0; d < dias; d++) {
    if (d) { t += 864e5; if (r() < (PES ? .35 : .12)) continue; await g.clock.setFixedTime(t); } s = 0; tq = 0; leidas.clear(); await g.goto(U); await g.waitForSelector('.lista'); await leer(); let hizo = 0, wa = 0;
    if (await hay('[data-a=dia]')) { const i = M.cartaDe(M.fecha(new Date(t))), o = p.r[C.dias[i].eje] * 1.6 + gum(r) - gum(r) > 0 ? 0 : 1; await toca(`[data-a=dia][data-i="${o}"]`); await leer(); hizo++; } else malas.add(p.n + ': un día sin pregunta');
    for (let n = 0; n < 30 && s < p.min * 60; n++) {
      const e = await v();
      if (e.v === 'hoy') { const abre = await g.evaluate(() => { const S = JSON.parse(localStorage.cartas), hoy = S.usos.at(-1), x = [...document.querySelectorAll('.lista button')].find(b => b.dataset.a === 'hacer' || (b.dataset.a === 'juego' && S.juego[hoy] == null)); return x && (x.dataset.a === 'juego' ? '.lista [data-a=juego]' : `.lista [data-a=hacer][data-i="${x.dataset.i}"]`); }); if (!abre) break; await toca(abre); }
      else if (e.v === 'test') { const T = C.T[e.id]; while (await hay('.ops .op')) { await leer(); let m = -9, k = 0; for (let i = 0; i < 4; i++) { const u = 1.5 * (SX[i] * p.r[T.ejes[0]] + SY[i] * p.r[T.ejes[1]]) + gum(r); if (u > m) { m = u; k = i; } } await toca(`.ops .op[data-i="${k}"]`); } hizo++; }
      else if (e.v === 'tabla') { await leer(); for (let i = 0; i < 12; i++) if (r() < .4) await toca(`.cas[data-i="${i}"]`); await toca('[data-a=vertabla]'); hizo++; }
      else if (e.v === 'azar') { await leer(); if (!await g.inputValue('#n1')) await g.fill('#n1', p.n); if (await hay('#n2')) await g.fill('#n2', 'Ana'); s += 6; await toca('form .bt'); hizo++; }
      else if (e.v === 'juego') { let k = 0; const J = M.juego(e.f, e.ronda); while (await hay('.cua .fic')) { const q = (await v()).r.length; await leer(); const T = C.T[J[q].id], bien = r() < .55, o = bien ? J[q].o : J[q].orden.find(x => x !== J[q].o); if (bien) k++; await toca(`.cua [data-i="${o}"]`); } aciertos += k; retos++; hizo++; }
      else if (e.v === 'res') { /* se lee abajo */ } else { malas.add(p.n + ': pantalla rara ' + e.v); break; }
      const e2 = await v(); if (e2.v === 'res' || (e2.v === 'juego' && !await hay('.cua .fic'))) { await leer(); if (r() < p.manda / 25) { await toca('.bt.wa'); wa++; } if (s >= p.min * 60) break; const sig = await hay('.cue [data-a=hacer]') ? '.cue [data-a=hacer]' : await hay('[data-a=ronda]') ? '[data-a=ronda]' : '[data-a=seguir]'; if (sig === '[data-a=ronda]' && s > p.min * 30) break; await toca(sig); }
    }
    min.push(s / 60); toques.push(tq); mandados.push(wa); if (hizo < 2) sinnada++;
  }
  const S = JSON.parse(await g.evaluate(() => localStorage.cartas)); if (S.usos.length !== min.length) malas.add(`${p.n}: ${S.usos.length} días guardados, ${min.length} usados`); await c.close();
  const pr = a => a.reduce((x, y) => x + y, 0) / a.length; out.push({ n: p.n, dias: min.length, sem1: pr(min.slice(0, 7)), desp: pr(min.slice(-7)), toques: pr(toques), mandados: pr(mandados), sinnada, hechos: Object.keys(S.tests).length, cartas: Object.keys(S.mazo).length });
}
const cola = personas.slice(+desde, +hasta); await Promise.all([0, 1, 2, 3].map(async () => { while (cola.length) { const p = cola.shift(); try { await vida(p); } catch (e) { malas.add(p.n + ': ' + e.message.split('\n')[0]); } } }));
if (process.argv.includes('tabla')) console.table(out.map(o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? +v.toFixed(1) : v]))));
console.log(`${out.length} personas, ` + ['dias', 'sem1', 'desp', 'toques', 'mandados', 'sinnada', 'hechos', 'cartas'].map(k => `${k} ${(out.reduce((a, o) => a + o[k], 0) / out.length).toFixed(2)}`).join(' | ')); console.log(malas.size ? 'MALAS\n' + [...malas].slice(0, 12).join('\n') : 'sin errores'); await b.close(); srv.close(); process.exit(malas.size ? 1 : 0);
