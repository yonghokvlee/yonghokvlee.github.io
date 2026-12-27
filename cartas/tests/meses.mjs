// Las personas viven con la app de verdad durante semanas: contestan según su carácter y paran cuando se les acaba la paciencia.
// Uso: node tests/meses.mjs días semilla desde hasta. IDIOMA=en-US cambia el idioma de todos; PESIMISTA=1 les quita la mitad de la paciencia y abren dos de cada tres días.
import fs from 'fs'; import * as M from '../www/js/motor.js'; import { personas as todas } from '../scripts/personas.mjs'; import { U, cont, pagina, cierra, gum, escoge, suyo } from './_app.mjs';
const PES = !!process.env.PESIMISTA, personas = todas.map(p => ({ ...p, ig: process.env.IDIOMA || p.ig, min: PES ? p.min / 2 : p.min }));
const [dias = 21, sem = 'm', desde = 0, hasta = personas.length] = process.argv.slice(2), malas = new Set(), out = [];
async function vida(p) {
  const l = p.ig.slice(0, 2), C = cont[l], r = M.rng(sem + p.n); let t = new Date('2027-01-04T19:00:00-06:00').getTime(); const g = await pagina(p, t, x => malas.add(x));
  const leidas = new Set(), min = [], toques = [], mandados = []; let s = 0, tq = 0, sinnada = 0, aha1 = 0, aha2 = 0, clavo = 0, tests = 0;
  const leer = async () => { const T = await g.evaluate(() => [...document.querySelectorAll('#app *')].filter(x => !x.closest('svg') && !x.closest('.todos,.lenguas,.pie')).flatMap(x => [...x.childNodes].filter(n => n.nodeType === 3 && n.data.trim()).map(n => n.data.trim()))); let w = 0; for (const x of T) if (!leidas.has(x)) { leidas.add(x); w += l === 'ko' ? x.replace(/\s/g, '').length / 2.6 : x.split(/\s+/).length; } s += w / p.ppm * 60; };
  const portada = async () => { const w = (await g.evaluate(() => [...document.querySelectorAll('.gran,.dia')].map(x => x.innerText).join(' '))).split(/\s+/).length; s += w / p.ppm * 60; }; // al abrir lee la portada y la pregunta, no toda la lista
  const toca = async q => { await g.locator(q).first().click(); tq++; s += 1.15; await g.clock.runFor(1500); }, hay = q => g.locator(q).count(), v = () => g.evaluate(() => history.state);
  for (let d = 0; d < dias; d++) {
    if (d) { t += 864e5; if (r() < (PES ? .35 : .12)) continue; await g.clock.setFixedTime(t); } s = 0; tq = 0; leidas.clear(); await g.goto(U); await g.waitForSelector('.dia'); await portada(); let hizo = 0, wa = 0;
    const pregunta = async () => { if (await hay('[data-a=dia]')) { await toca(`[data-a=dia][data-i="${+(r() < .5)}"]`); s += 10 / p.ppm * 60; hizo++; } };
    if (d || r() < .4) await pregunta(); // el primer día la mayoría toca la portada antes que la pregunta
    for (let n = 0; n < 30 && s < p.min * 60; n++) {
      const e = await v();
      if (e.v === 'hoy') { await pregunta(); const abre = await g.evaluate(() => { const S = JSON.parse(localStorage.cartas), hoy = S.usos.at(-1), x = [...document.querySelectorAll('.gran .bt,.ficha,.lista button'), ...document.querySelectorAll('.doble')].find(b => b.dataset.a === 'hacer' || (b.dataset.a === 'juego' && S.juego[hoy] == null) || (b.dataset.a === 'prefiere' && S.pref?.f !== hoy)); return x && (x.dataset.a !== 'hacer' ? `[data-a=${x.dataset.a}]` : `[data-a=hacer][data-i="${x.dataset.i}"]`); }); if (!abre) break; await toca(abre); }
      else if (e.v === 'previa') { await leer(); await toca('[data-a=comenzar]'); continue; }
      else if (e.v === 'test') { const T = C.T[e.id]; while (await hay('.ops .op')) { await leer(); const q = (await v()).resp.length; await toca(`.ops .op[data-i="${escoge(p, T, q, r)}"]`); } hizo++; tests++; const S = JSON.parse(await g.evaluate(() => localStorage.cartas)); clavo += S.tests[e.id].r === suyo(p, e.id); s += 3.2; if (!aha1) aha1 = s; }
      else if (e.v === 'tabla') { await leer(); for (let i = 0; i < 12; i++) if (r() < .4) await toca(`.cas[data-i="${i}"]`); await toca('[data-a=vertabla]'); hizo++; }
      else if (e.v === 'azar') { await leer(); if (!await g.inputValue('#n1')) await g.fill('#n1', p.n); if (await hay('#n2')) await g.fill('#n2', 'Ana'); s += 6; await toca('form .bt'); hizo++; }
      else if (e.v === 'juego') { const J = M.juego(e.f, e.ronda); while (await hay('.cua .quien')) { const q = (await v()).r.length; await leer(); s += 1; const o = r() < .6 ? J[q].r : J[q].orden.find(x => x !== J[q].r); await toca(`.cua [data-i="${o}"]`); } hizo++; }
      else if (e.v === 'prefiere') { while (await hay('[data-a=pref]')) { await leer(); await toca(`[data-a=pref][data-i="${+(r() < .5)}"]`); await leer(); await toca('.dicho'); } hizo++; await leer(); if (r() < p.manda / 25) { await toca('.bt.wa'); wa++; } if (s < p.min * 60 * .7) await toca('[data-a=masPref]'); else break; }
      else if (e.v !== 'res') { malas.add(p.n + ': pantalla rara ' + e.v); break; }
      const e2 = await v(); if (e2.v === 'res' || (e2.v === 'juego' && !await hay('.cua .quien'))) { await leer(); if (!aha2) aha2 = s; if (r() < p.manda / 25) { await toca('.bt.wa'); wa++; } if (s >= p.min * 60) break; if (s < p.min * 60 * .8 && (e2.v === 'juego' || r() < .35) && await g.evaluate(() => { const S = JSON.parse(localStorage.cartas); return S.pref?.f !== S.usos.at(-1); })) { await toca('[data-a=atras]'); if ((await v()).v !== 'hoy') malas.add(p.n + ': atrás no llega al inicio'); await toca('.doble'); continue; } const sig = await hay('.fijo [data-a=hacer]') ? '.fijo [data-a=hacer]' : await hay('[data-a=ronda]') ? '[data-a=ronda]' : '[data-a=seguir]'; if (sig === '[data-a=ronda]' && s > p.min * 30) break; await toca(sig); }
    }
    min.push(s / 60); toques.push(tq); mandados.push(wa); if (hizo < 2) sinnada++;
  }
  const S = JSON.parse(await g.evaluate(() => localStorage.cartas)); if (S.usos.length !== min.length) malas.add(`${p.n}: ${S.usos.length} días guardados, ${min.length} usados`); await g.context().close();
  const pr = a => a.reduce((x, y) => x + y, 0) / a.length; out.push({ n: p.n, aha1, aha2, clavo: clavo / tests, dias: min.length, sem1: pr(min.slice(0, 7)), desp: pr(min.slice(-7)), toques: pr(toques), mandados: pr(mandados), sinnada, hechos: Object.keys(S.tests).length });
}
const cola = personas.slice(+desde, +hasta); await Promise.all([0, 1, 2, 3].map(async () => { while (cola.length) { const p = cola.shift(); try { await vida(p); } catch (e) { malas.add(p.n + ': ' + e.message.split('\n')[0]); } } }));
if (process.env.GUARDA) fs.writeFileSync(process.env.GUARDA, JSON.stringify(out));
console.log(`${out.length} personas, ` + ['aha1', 'aha2', 'clavo', 'dias', 'sem1', 'desp', 'toques', 'mandados', 'sinnada', 'hechos'].map(k => `${k} ${(out.reduce((a, o) => a + o[k], 0) / out.length).toFixed(2)}`).join(' | ')); console.log(malas.size ? 'MALAS\n' + [...malas].slice(0, 12).join('\n') : 'sin errores'); await cierra(malas.size ? 1 : 0);
