// Personas inventadas usan la app real en un navegador: tocan, miden con error, imprimen en su impresora imperfecta.
// Se mide sobre el papel resultante. Los segundos se calculan con supuestos de lectura y toque; no son de gente real.
import fs from 'fs'; import http from 'http'; import path from 'path'; import { createRequire } from 'module';
import PERS from './personas.mjs'; import { azar } from '../tests/util.mjs'; import { medirMolde } from '../tests/medir.mjs';
import { medidasDe, PRENDAS, cuerpo, medidasIniciales, crear, enPapel } from '../www/js/moldes.js'; import { aplicar, partir } from '../www/js/ajuste.js'; import { repartir, PRUEBA } from '../www/js/hojas.js';
const { chromium } = createRequire('/')('playwright'), raiz = new URL('../www/', import.meta.url).pathname;
const MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2', webmanifest: 'application/json' };
const semilla = +(process.argv[2] || 1), min = +(process.argv[3] || 0), salida = process.argv[4] || '';
const srv = http.createServer((q, s) => { const f = path.join(raiz, q.url.split('?')[0].replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': MIME[f.split('.').pop()] || 'text/plain' }); s.end(b); }); }).listen(0);
await new Promise(r => srv.on('listening', r)); const URLB = `http://127.0.0.1:${srv.address().port}/`;
const med = (a, f) => a.length ? a.reduce((s, x) => s + f(x), 0) / a.length : 0;

async function persona(b, P, R) {
  const joven = P.edad < 30, toque = P.edad > 55 ? 2.4 : joven ? 1.1 : 1.6, ppm = P.edad > 55 ? 110 : joven ? 220 : 170, k = { n: P.n, seg: 0, toques: 0, err: [], prendas: [] };
  const c = await b.newContext({ viewport: { width: P.vp?.[0] || 390, height: P.vp?.[1] || 780 }, locale: { es: P.papel === 'a4' ? 'es-AR' : 'es-GT', en: P.un ? 'en-US' : 'en-GB', ko: 'ko-KR' }[P.id], acceptDownloads: true, hasTouch: true });
  const g = await c.newPage(); g.setDefaultTimeout(8000); g.on('pageerror', e => k.err.push('js: ' + e.message)); g.on('console', m => m.type() === 'error' && k.err.push('consola: ' + m.text()));
  if (P.zoom) await g.addInitScript(z => addEventListener('DOMContentLoaded', () => { document.documentElement.style.zoom = z; }), P.zoom);
  const leidas = new Set();
  const leer = async () => { // lee lo nuevo que se ve en pantalla, a medias
    const t = await g.evaluate(() => [...document.querySelectorAll('h1,h2,h3,p,small,button,li,label')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.top < innerHeight && r.bottom > 0; }).map(e => [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.data).join(' ').trim()).filter(Boolean));
    let w = 0; for (const x of t) if (!leidas.has(x)) { leidas.add(x); w += P.id === 'ko' ? x.length / 3 : x.split(/\s+/).length; } k.seg += w * 0.5 / ppm * 60;
  };
  const revisar = async d => { // defectos visibles
    const e = await g.evaluate(() => { const r = []; if (document.documentElement.scrollWidth > innerWidth + 1) r.push('desborda a lo ancho'); for (const b of document.querySelectorAll('button,input')) { const q = b.getBoundingClientRect(); if (q.width && (q.height < 43 || q.width < 43)) r.push('botón chico: ' + (b.textContent || b.id).trim().slice(0, 20)); if (b.textContent.trim() && b.scrollWidth > b.clientWidth + 2) r.push('texto cortado: ' + b.textContent.trim().slice(0, 20)); } const T = document.body.innerText; if (/undefined|NaN|\{\w+\}|\[object/.test(T)) r.push('texto roto'); if (JSON.parse(localStorage.getItem('moldecabal') || '{}').un === 'in' && /\d ?cm\b(?!\s*\(\d)(?<!\(\d+ cm)/.test(T)) r.push('centímetros en modo pulgadas: ' + T.match(/.{0,18}\d ?cm\b/)[0]); return [...new Set(r)]; });
    for (const x of e) k.err.push(`${d}: ${x}`);
    if (P.id === 'ko') { const m = await g.evaluate(() => [...document.querySelectorAll('h1,h2,h3,p,small,button,li')].map(e => e.innerText).filter(t => /[a-z]{4,}/i.test(t.replace(/PDF|Letter|Oficio|Molde Cabal|Español|English/g, '')) && !/[가-힣]/.test(t))); if (m.length) k.err.push(`${d}: sin traducir ${m[0]}`); }
  };
  const tocar = async s => { await (typeof s === 'string' ? g.locator(s).first() : s).click(); k.toques++; k.seg += toque; await leer(); };
  await g.goto(URLB); await leer(); for (let i = 0; i < 3; i++) { await revisar('intro ' + i); await tocar(i < 2 ? '[data-a=introSig]' : '[data-a=introFin]'); } await revisar('inicio');
  let primera = true;
  for (const quiere of P.quiere) {
    const z = { quiere, t0: k.seg }; k.prendas.push(z);
    if (!PRENDAS[quiere] || !PRENDAS[quiere].tipos.includes(P.tipo)) { z.falta = true; continue; }
    await tocar(`[data-v="${quiere}"]`);
    if (!primera && await g.locator('[data-a=persona]').count()) await tocar('[data-a=persona]');
    else {
      const tip = g.locator(`[data-a=tipo][data-v=${P.tipo}]`); if (await tip.count() && await tip.getAttribute('aria-pressed') !== 'true') await tocar(tip);
      if (P.tipo === 'nino') { const m = P.un === 'in' ? Math.round((P.v + (R() - 0.5) * 2) / 2.54) * 2.54 : Math.round((P.v + (R() - 0.5) * 2)); await g.evaluate(v => { const e = document.querySelector('.cinta[data-cinta=v] .ventana'), c = e.parentElement; e.scrollLeft = (v - c.dataset.min) / c.dataset.paso * 14; }, m); k.seg += 2 + Math.abs(m - 110) / 12; k.toques += 1 + Math.ceil(Math.abs(m - 110) / 25); await g.waitForTimeout(160); const v = await g.evaluate(() => +document.querySelector('.cinta[data-cinta=v]').dataset.val); if (Math.abs(v - m) > 0.01) k.err.push(`estatura ${v} en vez de ${m}`); }
      else await tocar(`[data-a=talla][data-v=${P.v}]`);
    }
    z.gusto = 1 + (P.tipo === 'nino' ? 1 : 0); // ve la prenda y cómo cambia con la talla
    z.aha = k.seg - z.t0;
    if (R() < 0.7) { const te = g.locator('[data-a=tela]'); await tocar(te.nth(Math.floor(R() * await te.count()))); z.gusto++; const co = g.locator('[data-a=color]'); if (R() < 0.5 && await co.count()) { await tocar(co.nth(Math.floor(R() * await co.count()))); z.gusto++; } } await revisar(quiere);
    // cuerpo real y medidas tomadas con error de cinta
    const real = medidasIniciales(quiere, P.tipo, P.v, await g.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-a^="op:"][aria-pressed=true]')].map(b => [b.dataset.a.slice(3), b.dataset.v])))); for (const q in real) real[q] *= P.des[q] || (q === 'panza' && P.des.cadera) || 1;
    const lista = medidasDe(quiere, await g.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-a^="op:"][aria-pressed=true]')].map(b => [b.dataset.a.slice(3), b.dataset.v]))), P.tipo);
    if (primera) { await tocar('[data-a=guardar]'); await g.fill('#nom', P.id === 'ko' ? '하준' : 'Sofía'); k.seg += 5; await tocar('[data-a=guardarYa]'); await g.waitForTimeout(60); }
    if (P.taller && await g.locator('[data-a=lado]').count()) { // cambia una línea y empareja la costura que se une con ella
      await tocar('[data-a=lado][data-v="1"]');
      if (await g.locator('[data-a=editar]').count()) {
        await tocar('[data-a=editar]'); await revisar(quiere + ' editar'); const a = await g.locator('#ed .asa').first().boundingBox(), antes = await g.locator('#ed .cs').getAttribute('points');
        await g.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await g.mouse.down(); await g.mouse.move(a.x + a.width / 2 + 4, a.y + a.height / 2 + 9, { steps: 3 }); await g.mouse.up(); k.seg += 6; k.toques++;
        if (await g.locator('#ed .cs').getAttribute('points') === antes) k.err.push('el punto no se movió'); await revisar(quiere + ' editado');
        for (let i = 0; i < 3 && await g.locator('[data-a=edEmparejar]').count(); i++) await tocar('[data-a=edEmparejar]'); if (await g.locator('.desc').count()) k.err.push('no empareja'); await tocar('footer [data-a=atras]'); await g.waitForTimeout(60); z.gusto = (z.gusto || 0) + 1;
      }
    }
    await tocar('[data-a=aMedidas]'); await revisar('medidas');
    // en la primera prenda mide parte del cuerpo; en la siguiente, solo lo que falta
    const faltan = primera ? lista.slice(0, Math.round(lista.length * P.mide)) : P.mide ? await g.evaluate(() => [...document.querySelectorAll('.med:not(.mia) [data-med]')].map(b => b.dataset.med)) : [];
    for (const q of faltan) {
      const v = Math.round((real[q] + (R() - 0.5) * 1.6) * 2) / 2, i = g.locator(`[data-med=${q}]`);
      const enIn = await g.locator('[data-a=unMed][data-v=in][aria-pressed=true]').count() > 0; // al aclarar que eran pulgadas, la app ya cambió de lado de la cinta
      if (!enIn && P.id === 'es' && R() < 0.1 && v < 100) { // leyó el lado de las pulgadas
        await i.fill(String(Math.round(v / 2.54 * 8) / 8)); const o = g.locator('[data-a=otraUnidad]'); if (await o.count()) await tocar(o.first()); else k.pulg = (k.pulg || 0) + 1;
      } else await i.fill(String(enIn ? Math.round(v / 2.54 * 8) / 8 : v)); k.seg += toque * 2; await i.press('Enter');
    }
    if (primera) await revisar('medidas llenas');
    await tocar('[data-a=sacar]');
    await revisar(quiere + ' salida');
    if (P.taller && await g.locator('[data-a=irTallas]').count()) { // gente de taller: junta tallas y se lleva el DXF
      if (!await g.locator('[data-a=irTallas]').first().isVisible()) await tocar('details.mas summary'); await tocar('[data-a=irTallas]'); await revisar(quiere + ' tallas'); const d = g.waitForEvent('download'); await tocar('[data-a=varDxf]'); const s = fs.readFileSync(await (await d).path(), 'latin1'); if (!s.trimEnd().endsWith('EOF') || (s.match(/BLOCK\r\n/g) || []).length < 3) k.err.push('DXF incompleto'); await g.goBack(); await g.waitForTimeout(60); z.gusto = (z.gusto || 0) + 1;
    }
    const est = await g.evaluate(() => { const G = JSON.parse(localStorage.getItem('moldecabal')); return G; });
    const conPiezas = await g.locator('[data-a=irImprimir]').count();
    if (conPiezas && P.imp) {
      await tocar('[data-a=irImprimir]'); if (est.papel !== P.papel) await tocar(`[data-a=papel][data-v=${P.papel}]`); await revisar('impresión');
      if (await g.locator('[data-a=medirOtra].opcion').count()) await tocar('[data-a=medirOtra]'); // la línea de 10 cm no le midió bien
      if (await g.locator('[data-a=impPrueba]').count()) {
        const d = g.waitForEvent('download'); await tocar('[data-a=impPrueba]'); await d; await tocar('[data-a=aMedirPrueba]'); await revisar('medir prueba'); const un = await g.evaluate(() => JSON.parse(localStorage.getItem('moldecabal')).un);
        for (const i of [0, 1]) { // lee la cinta con ±0.5 mm
          const mm = PRUEBA[un][i] * P.imp[i] + (R() - 0.5), n = await g.evaluate(([i, cm]) => { const c = document.querySelector(`.cinta[data-cinta=l${i}]`), e = c.querySelector('.ventana'), p = +c.dataset.paso; const v = Math.round((cm - c.dataset.min) / p); e.scrollLeft = v * 14; return Math.abs((+c.dataset.min + v * p) - c.dataset.val) / p; }, [i, mm / 10]); k.seg += 3 + n * 0.25; k.toques += 2; await g.waitForTimeout(160);
          const cf = g.locator(`[data-a=confLinea][data-v="${i}"]`); if (await cf.count() && !(await cf.getAttribute('class')).includes('hecho')) await tocar(cf);
        }
      }
      if (await g.locator('[data-a=usarMedida]').count()) await tocar('[data-a=usarMedida]');
      if (!await g.locator('[data-a=impMolde]').count()) k.err.push('no deja imprimir');
      else {
        const d = g.waitForEvent('download'); await tocar('[data-a=impMolde]'); const bytes = fs.readFileSync(await (await d).path());
        const G = await g.evaluate(() => JSON.parse(localStorage.getItem('moldecabal'))), M = G.moldes[0], r = partir(aplicar(crear(M.prenda, M.m, M.o, M, G.costura), M.aj), M.cortes), s = G.esc[G.papel].s, pl = repartir(enPapel(r), G.papel, s), m = medirMolde(bytes, pl, s);
        if (m.faltan) k.err.push(`${quiere}: ${m.faltan}/${m.vistos} puntos fuera de lugar`);
        z.hojas = pl.hojas.length + 2; z.errMM = Math.max(Math.abs(P.imp[0] / s[0] - 1), Math.abs(P.imp[1] / s[1] - 1)) * 500; z.sinCorr = Math.abs(P.imp[1] - 1) * 500; z.via = 'impreso'; z.M = M; if (primera) z.gusto++;
      }
      await g.goBack(); await g.waitForTimeout(40);
    } else {
      if (conPiezas) { await tocar('[data-a=irTrazo]'); await revisar('trazo'); const n = await g.locator('tbody tr').count(); z.puntos = n; k.seg += 6; z.via = 'a mano'; } else z.via = 'con regla';
      const G = await g.evaluate(() => JSON.parse(localStorage.getItem('moldecabal'))); z.M = G.moldes[0];
      if (!primera) z.M = null;
      if (conPiezas) { await g.goBack(); await g.waitForTimeout(40); }
    }
    if (primera && R() < 0.6) { // cose, marca pasos y termina
      for (let i = 0; i < 4 && !(await g.locator('[data-a=pasos],[data-a=hecho]').count()); i++) await g.goBack(); if (await g.locator('[data-a=pasos]').count()) await tocar('[data-a=pasos]');
      const h = g.locator('[data-a=hecho]'); for (let i = 0; i < await h.count(); i++) await tocar(h.nth(i)); await tocar('[data-a=terminar]'); await revisar('final'); z.gusto += 2; await tocar('[data-a=aCasa]'); }
    // ¿le queda? comparar con el cuerpo real
    if (z.M?.prenda === quiere) { const m = z.M.m; z.queda = Object.keys(real).every(q => { const d = m[q] - real[q], T = { pecho: [-4, 7], cintura: [-3, 6], cadera: [-4, 8], panza: [-4, 8], tiro: [-1.5, 4], cuello: [-1.2, 3], espalda: [-2.5, 3.5], largo: [-3, 4], manga: [-3, 4], talle: [-2, 3], sobrePecho: [-4, 5], altoBusto: [-2, 2] }[q]; return d >= T[0] && d <= T[1]; }); if (!z.queda) z.mal = Object.keys(real).map(q => [q, +(m[q] - real[q]).toFixed(1)]).filter(a => Math.abs(a[1]) > 1.5).join(' '); }
    z.seg = k.seg - z.t0; primera = false;
    for (let i = 0; i < 4 && !(await g.locator('.prendas').count()); i++) { await g.goBack(); await g.waitForTimeout(40); }
  }
  await c.close();
  const hay = k.prendas.filter(z => !z.falta), p0 = hay[0]; k.err = [...new Set(k.err)];
  // Notas 0-100 con reglas fijas
  k.atractivo = Math.round(100 * (0.7 * hay.length / k.prendas.length + 0.3 * (k.prendas[0].falta ? 0 : 1)));
  k.aha = p0 ? Math.round(Math.max(0, Math.min(100, 100 - Math.max(0, p0.aha - 25) * 1.2))) : 0;
  k.termina = p0 ? Math.round(Math.max(0, Math.min(100, 100 - Math.max(0, p0.seg - P.pac * 0.6) / P.pac * 150))) : 0;
  const q = hay.filter(z => 'queda' in z); k.confia = p0 ? Math.round(100 * (0.5 * (q.length ? med(q, z => z.queda ? 1 : 0) : 1) + 0.3 * (p0.errMM === undefined || p0.errMM <= 2.5 ? 1 : 0) + 0.2 * (hay.every(z => !z.hojas || z.hojas <= 14) ? 1 : 0))) : 0;
  k.gusto = p0 ? Math.round(Math.min(100, 100 * med(hay, z => z.gusto || 0) / 3.5)) : 0; // momentos en que ve algo suyo: 3.5 por prenda = 100
  k.acabado = Math.max(0, 100 - 25 * k.err.length); // cada defecto visible resta 25
  k.total = Math.round(0.15 * k.atractivo + 0.15 * k.aha + 0.15 * k.termina + 0.25 * k.confia + 0.15 * k.gusto + 0.15 * k.acabado); return k;
}
const b = await chromium.launch({ args: ['--disable-3d-apis'] }) /* sin 3D: aquí se prueba el camino, y el probador dibujado por la CPU lo haría lentísimo */, fin = Date.now() + min * 60000; let vuelta = 0, todos = [];
do {
  const R0 = semilla * 1000 + vuelta, cola = [...PERS.entries()], res = [];
  await Promise.all([0, 1, 2].map(async () => { while (cola.length) { const [i, P] = cola.shift(); try { if (process.env.SOLO && !P.n.startsWith(process.env.SOLO)) continue; res.push(await persona(b, P, azar(R0 * 97 + i))); } catch (e) { res.push({ n: P.n, err: ['CAÍDA ' + e.message.split('\n').slice(0, 3).join(' ') + (e.stack.match(/simular\.mjs:\d+/) || '')], prendas: [], total: 0, aha: 0, termina: 0, confia: 0, atractivo: 0, gusto: 0, acabado: 0 }); } } }));
  const z = res.flatMap(k => k.prendas), im = z.filter(x => x.errMM !== undefined), qq = z.filter(x => 'queda' in x), er = new Map(); for (const k of res) for (const e of k.err) er.set(e, [...(er.get(e) || []), k.n]);
  const L = { hora: new Date().toISOString(), semilla: R0, total: +med(res, k => k.total).toFixed(1), atractivo: +med(res, k => k.atractivo).toFixed(1), aha: +med(res, k => k.aha).toFixed(1), termina: +med(res, k => k.termina).toFixed(1), confia: +med(res, k => k.confia).toFixed(1), gusto: +med(res, k => k.gusto).toFixed(1), acabado: +med(res, k => k.acabado).toFixed(1), segAha: +med(res.filter(k => k.prendas[0] && !k.prendas[0].falta), k => k.prendas[0].aha).toFixed(0), segFin: +med(res.filter(k => k.prendas[0]?.seg), k => k.prendas[0].seg).toFixed(0), errMM: +med(im, x => x.errMM).toFixed(2), peorMM: +Math.max(0, ...im.map(x => x.errMM)).toFixed(2), sinCorregirMM: +med(im, x => x.sinCorr).toFixed(1), quedan: `${qq.filter(x => x.queda).length}/${qq.length}`, hojas: +med(im, x => x.hojas).toFixed(1), faltan: z.filter(x => x.falta).map(x => x.quiere).reduce((a, x) => ({ ...a, [x]: (a[x] || 0) + 1 }), {}), errores: er.size, caidas: res.filter(k => k.err.some(e => e.startsWith('CAÍDA'))).length };
  if (process.env.SOLO) console.log(res.map(k => k.err)); console.log(JSON.stringify(L)); if (salida) fs.appendFileSync(salida, JSON.stringify({ ...L, detalle: [...er].map(([e, n]) => e + ' ← ' + n.length) }) + '\n');
  if (!min) { for (const [e, n] of er) console.log('  !', e, '←', n.slice(0, 3).join('; '), n.length); for (const k of res.sort((a, b) => a.total - b.total).slice(0, 8)) console.log('  ', k.total, k.n, `atr ${k.atractivo} aha ${k.aha} fin ${k.termina} conf ${k.confia} gusto ${k.gusto}`, k.prendas.map(z => z.falta ? `sin ${z.quiere}` : `${z.quiere} ${Math.round(z.seg)}s ${z.hojas || ''} ${z.mal ? 'mal: ' + z.mal : ''}`).join(' | ')); }
  vuelta++;
} while (Date.now() < fin);
await b.close(); srv.close();
