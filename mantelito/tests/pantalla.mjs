// Juega en la app de verdad, con el reloj simulado, toques imprecisos y memoria limitada. Uso: node tests/pantalla.mjs [días] [semilla]
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path';
import { PERSONAS as TODAS } from '../scripts/personas.mjs'; import { azar, actual, suma, MONEDAS, sirven, pareja, libres, gemela } from '../www/js/juegos.js';
const PERSONAS = TODAS.slice(0, +(process.env.CUANTAS || TODAS.length)); // CUANTAS=6 para probar muchos días con pocas
const DIAS = +(process.argv[2] || 3), SEM = +(process.argv[3] || 1), W = new URL('../www/', import.meta.url).pathname;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.webmanifest': 'application/json', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const f = path.join(W, q.url.split('?')[0] === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': MIME[path.extname(f)] || 'text/plain' }); r.end(b); }); }).listen(0);
const URLB = `http://127.0.0.1:${srv.address().port}/`, nav = await chromium.launch(), MM = 6.3;

async function vive(p, n) {
  const r = azar(SEM * 1000 + n), gauss = () => (r() + r() + r() + r() - 2) * 1.2;
  const ctx = await nav.newContext({ viewport: { width: p.pantalla[0], height: p.pantalla[1] }, locale: { es: 'es-GT', en: 'en-US', ko: 'ko-KR' }[p.idioma], hasTouch: true, reducedMotion: n % 6 ? 'reduce' : 'no-preference' }); // las animaciones se prueban en una de cada seis personas
  const pg = await ctx.newPage(), R = { nombre: p.nombre, dias: [], toques: 0, fuera: 0, ajenos: 0, mal: 0, errores: [], chicos: new Set(), cortado: new Set(), largo: {}, vistos: {}, juegos: [], sorpresas: 0 };
  pg.on('pageerror', e => R.errores.push(e.message)); pg.on('console', m => m.type() === 'error' && R.errores.push(m.text()));
  await pg.clock.install({ time: new Date('2027-01-04T15:00:00') }); await pg.goto(URLB); await pg.waitForSelector('.btn');
  const S = () => pg.evaluate(() => JSON.parse(localStorage.mantelito)), pasa = ms => pg.clock.runFor(Math.round(ms));
  const lee = () => pg.evaluate(() => (document.querySelector('.abajo,main')?.innerText || '').split(/\s+/).length).then(n => pasa(n / p.lee * 6e4));
  async function toque(sel, seg = 1) {
    await pg.clock.runFor(Math.max(400, Math.round(seg * 1000)));
    const b = await pg.evaluate(s => {
      const e = document.querySelector(s); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); let c = e.getBoundingClientRect(); const pie = document.querySelector('.pie');
      if (pie && !pie.contains(e) && getComputedStyle(pie).position === 'sticky') { const q = pie.getBoundingClientRect(); if (c.bottom > q.top && q.height) { scrollBy(0, c.bottom - q.top + 4); c = e.getBoundingClientRect(); } }
      return { x: c.x, y: c.y, w: c.width, h: c.height };
    }, sel);
    if (!b) throw new Error(`no está ${sel} en ${await pg.evaluate(() => document.body.innerText.slice(0, 120))}`);
    if (Math.min(b.w, b.h) < 48) R.chicos.add(`${sel} ${Math.round(b.w)}x${Math.round(b.h)}`);
    for (let i = 0; i < 6; i++) {
      const x = b.x + b.w / 2 + gauss() * p.pulso * MM, y = b.y + b.h / 2 + gauss() * p.pulso * MM; R.toques++;
      const en = await pg.evaluate(([x, y, s]) => { const e = document.elementFromPoint(x, y)?.closest('[data-a]'), d = document.querySelector(s); return !e ? 'nada' : e === d ? 'si' : 'otro'; }, [x, y, sel]);
      if (en === 'si') { await pg.mouse.click(x, y); await pasa(60); return true; }
      if (en === 'nada') { R.fuera++; await pasa(900); continue; }
      R.ajenos++; if (r() < .5) { await pasa(900); continue; } // cae en el vecino: la mitad de las veces se da cuenta y no suelta
      await pg.mouse.click(x, y); await pasa(700); if (!await pg.$(sel)) return false;
    }
    return false;
  }
  const revisa = async () => { // textos cortados o fuera de la pantalla
    for (const t of await pg.evaluate(() => [...document.querySelectorAll('button,h1,b,dd,p,legend')].filter(e => e.offsetWidth && (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline' || e.getBoundingClientRect().right > innerWidth + 1)).map(e => e.className + ':' + e.textContent.slice(0, 30)))) R.cortado.add(t);
    const tapa = await pg.evaluate(() => document.documentElement.scrollHeight - innerHeight); if (tapa > 4) { const q = await pg.evaluate(() => { const s = JSON.parse(localStorage.mantelito || '{}').sesion; return (s ? '' : 'inicio') + (s?.fase || '') + '/' + (s?.fase === 'juego' ? s.juego.j : ''); }) + ' ' + p.pantalla[0] + (p.letra > 1 ? '+' : ''); R.largo[q] = Math.max(R.largo[q] || 0, tapa); }
  };
  const conocida = p.moneda === { es: 'GTQ', en: 'USD', ko: 'KRW' }[p.idioma];
  if (p.letra <= 1 && conocida && n % 4) for (const b of ['hoja', 'hoja', 'probar']) { await revisa(); await lee(); await toque(`[data-a=${b}]`); } else await toque('[data-a=saltar]');
  if (p.letra > 1) await toque('[data-a=ajustes]').then(() => toque(`[data-a=letra][data-v="${p.letra}"]`)).then(() => toque('[data-a=inicio]'));
  if (!conocida) { await toque('[data-a=ajustes]'); await toque(`[data-a=moneda][data-v=${p.moneda}]`); await toque('[data-a=inicio]'); }
  const leer = async () => pasa(await pg.evaluate(() => (document.querySelector('main')?.innerText || '').split(/\s+/).length) / p.lee * 60000);
  const recuerda = k => r() < Math.min(.98, (p.memoria + .8) / Math.max(1, k)) * .97;

  async function juego() {
    if (await pg.$('[data-a=entendido]')) { await revisa(); await leer(); await toque('[data-a=entendido]', 1); }
    let s = await S(), tope = 0, seguidos = 0;
    while (s.sesion?.fase === 'juego' && tope++ < 300) {
      const e = s.sesion.juego, q = actual(e), f0 = e.fallos; if (tope === 1) { await leer(); (R.vistos[e.j] ||= []).push(e.rondas.map(z => z.i)); R.juegos.push({ d: s.dias, tipo: s.sesion.tipo, j: e.j, nivel: s.nivel[e.j] || 1, n: e.rondas.length, fallos: 0 }); }
      await revisa();
      if (q.hecho) { if (['gato', 'gallina', 'zapato'].includes(q.nuevo)) R.sorpresas++; await toque('[data-a=ronda]', 1.2); }
      else if (e.j === 'refran') { const sabe = r() < .93 - (p.tino < .4 ? .08 : 0), l = q.op.filter(k => !q.mal.includes(k)); await toque(`.renglones [data-v="${sabe || q.mal.length ? q.i : l[Math.floor(r() * l.length)]}"]`, 22 / p.lee * 60 * .6 + 1); }
      else if (e.j === 'pasos') { const quedan = q.op.filter(k => q.orden.indexOf(k) >= q.van); await toque(`.renglones [data-v="${r() < .92 ? q.orden[q.van] : quedan[Math.floor(r() * quedan.length)]}"]`, 3 + 12 / p.lee * 60 * .5); }
      else if (q.fase === 'mira') { await toque('[data-a=fase]', 2.2 * (q.lista || q.puertas || q.antes).length); await revisa(); q.sabe = null; }
      else if (e.j === 'mandado') { const falta = q.lista.filter(k => !q.tiene.includes(k)), otros = q.puesto.filter(k => !q.lista.includes(k) && !q.mal.includes(k)); if (e.fallos - f0 > 1 || seguidos >= 2 && r() < .6) { await toque('[data-a=fase]', 2); seguidos = 0; } else await toque(`.mesa [data-v="${recuerda(q.lista.length) || !otros.length ? falta[0] : otros[Math.floor(r() * otros.length)]}"]`, 3); }
      else if (e.j === 'alacena') { const k = q.puertas.indexOf(q.pide[q.van]), l = q.puertas.map((_, i) => i).filter(i => !q.vistas.includes(i) && i !== q.mal); await toque(`.puerta[data-v="${recuerda(q.puertas.filter(Boolean).length) && k !== q.mal ? k : l[Math.floor(r() * l.length)]}"]`, 3.5); }
      else if (e.j === 'cambio') { const l = q.despues.filter(k => !q.mal.includes(k)); await toque(`.mesa [data-v="${recuerda(q.antes.length) ? q.nuevo : l[Math.floor(r() * l.length)]}"]`, 4); }
      else if (e.j === 'cartas') { const v = sirven(q), k = q.toma != null ? pareja(q, q.toma) : v[Math.floor(r() * v.length)], l = q.cols.map((c, i) => c.length ? i : -1).filter(i => i >= 0); await toque(`.mesaCartas [data-v="${r() < .95 ? k : l[Math.floor(r() * l.length)]}"]`, q.toma != null ? 1.6 : 2.6); }
      else if (e.j === 'fichas') { const l = libres(q), v = l.filter(i => l.includes(gemela(q, i))), g = q.toma != null ? gemela(q, q.toma) : -1; if (q.toma == null && r() < .06) { await toque('[data-a=pista]', 6); s = await S(); } else await toque(`.pila [data-v="${q.toma == null || g < 0 ? v[Math.floor(r() * v.length)] : l.includes(g) && r() < .93 ? g : l[Math.floor(r() * l.length)]}"]`, q.toma == null ? 1.8 + l.length * .18 / p.tino : 1.6); }
      else if (e.j === 'sopa') { const i = q.palabras.findIndex((_, i) => !q.halladas.some(h => h[2] === i)), [a, b] = q.sitios[i]; if (q.toma == null && q.pista == null && r() < .12) await toque('[data-a=pista]', 14); else if (q.toma == null) await toque(`.letras [data-v="${a}"]`, q.pista == null ? 4 + q.letras.length * .16 / Math.max(.45, p.tino) : 2); else await toque(`.letras [data-v="${r() < .92 ? b : Math.max(0, b - 1)}"]`, 2.2); }
      else if (e.j === 'parejas') { const tapadas = q.cartas.map((_, i) => i).filter(i => !q.fuera.includes(i) && !(q.arriba.length === 1 && q.arriba.includes(i)) && !(q.arriba.length === 2 && q.arriba.includes(i))); const a = q.arriba.length === 1 ? q.arriba[0] : null, g = a == null ? -1 : q.cartas.findIndex((k, i) => i !== a && k === q.cartas[a]); await toque(`.voltea [data-v="${g >= 0 && q.vistas.includes(g) && r() < Math.min(.95, p.memoria / 6) ? g : tapadas[Math.floor(r() * tapadas.length)]}"]`, a == null ? 2.6 : 2); }
      else { const falta = q.total - suma(q); if (falta < 0) await toque('[data-a=quitar]', 2); else { const m = MONEDAS[e.moneda].piezas.filter(x => x <= falta), g = m.at(-1); await toque(`.pieza[data-v="${r() < .05 ? MONEDAS[e.moneda].piezas[Math.floor(r() * 5)] : g}"]`, 2.5); } }
      const n = await S(), nf = n.sesion?.juego?.fallos ?? 0; if (nf > f0) { R.mal += nf - f0; seguidos++; R.juegos.at(-1).fallos += nf - f0; const z = n.sesion.juego.rondas[n.sesion.juego.i]; if (e.j === 'refran' || e.j === 'alacena' && !z.puertas[z.mal]) R.sorpresas++; } else seguidos = 0; s = n;
      if (seguidos > p.paciencia) { R.harto = (R.harto || 0) + 1; seguidos = 0; }
    }
    if (tope >= 300) throw new Error('juego sin fin ' + s.sesion?.juego?.j);
  }
  try {
    for (let d = 0; d < DIAS; d++) {
      const t0 = await pg.evaluate(() => Date.now()); await revisa(); await leer(); if (await pg.$('.inicio')) await toque('[data-a=empezar],[data-a=seguir]', 1.5);
      if (d === 1) { await pg.reload(); await pg.waitForSelector('.btn'); await toque('[data-a=seguir]'); } // la app se cierra a media partida
      for (let g = 0; g < 3; g++) { await juego(); const f = (await S()).sesion.fase; if (f === 'entre') { await revisa(); await toque('[data-a=proximo]', 2); for (let v = 0; (await S()).sesion.fase === 'entre'; v++) { if (v > 20) throw new Error('siguiente no responde'); await pasa(100); await new Promise(z => setTimeout(z, 50)); } } }
      await revisa(); await toque(`[data-a=borda][data-v="${r() < .5 ? 0 : 1}"]`, 5); await pasa(3000); if ((await S()).sesion.fase !== 'bordando') throw new Error('no bordó'); await revisa();
      const aha = await pg.evaluate(() => Date.now()) - t0; await toque('[data-a=novela]', 2); await pasa(300); await leer(); await revisa();
      if (await pg.$('[data-a=corazonada]')) { await toque(`[data-a=corazonada][data-v="${r() < .5 ? 0 : 1}"]`, 3); await revisa(); }
      const t1 = await pg.evaluate(() => Date.now()), h0 = R.harto || 0; let extra = 0, motivo = 'no empezó';
      // Ganas de seguir. MODELO=viejo repite el supuesto de las rondas 1 a 23: una probabilidad fija por persona. El nuevo suma y resta por lo que pasa en la pantalla.
      const base = { reto: .6, vuelto: .45, refran: .45, bordado: .5, novela: .3, compartir: .25 }[p.gusta], ultimos = [];
      const quiere = async () => { if (process.env.MODELO === 'viejo') return [base, 'probabilidad fija']; const s = await S(), min = (await pg.evaluate(() => Date.now()) - t0) / 6e4, j = ultimos.at(-1), f = { 'ganas propias': base - .5, 'le falta poco para la servilleta': s.labor?.van === 2 ? .3 : s.labor?.van === 1 ? .2 : .1, 'juego distinto': ultimos.slice(-4, -1).includes(j) ? -.15 : .12, 'se enojó': (R.harto || 0) > h0 ? -.3 : 0, 'cansancio': -.035 * Math.max(0, min - 8 - p.paciencia) }; const g = Object.values(f).reduce((a, b) => a + b, .5); return [Math.max(.02, Math.min(.95, g)), Object.entries(f).sort((a, b) => a[1] - b[1])[0][0]]; };
      if (r() < (await quiere())[0] + .25 && await pg.$('[data-a=otra]')) { await toque('[data-a=otra]', 2); for (; ;) { ultimos.push((await S()).sesion.juego.j); await juego(); extra++; await revisa(); if (extra === 3 && d === 0 && await pg.$('[data-a=postal]')) { await toque('[data-a=postal]', 2); await revisa(); await toque('[data-a=frase][data-v="1"]', 3); await toque('[data-a=inicio]', 2); } const [g, m] = await quiere(); if (r() > g || extra > 24) { motivo = m; break; } await toque(await pg.$('[data-a=uno]') && r() < .15 ? '[data-a=uno]' : '[data-a=otra]', 2); } }
      await toque('[data-a=inicio]', 2); await revisa();
      const t2 = await pg.evaluate(() => Date.now()); R.dias.push({ aha: aha / 6e4, base: (t1 - t0) / 6e4, extra, motivo, servilletas: (await S()).servilletas.length, total: (t2 - t0) / 6e4 });
      await pg.clock.fastForward(24 * 36e5 - (t2 - t0)); await pg.reload(); await pg.waitForSelector('.btn'); await pasa(300);
      const s = await S(); if (s.dias !== d + 1 || s.manteles.at(-1).puestos.length !== (d % 20) + 1) R.errores.push(`día ${d + 1}: progreso perdido`);
    }
  } catch (e) { R.errores.push('ATASCO: ' + e.message.slice(0, 260)); await pg.screenshot({ path: `/tmp/atasco-${n}.png` }); }
  await ctx.close(); return { ...R, chicos: [...R.chicos], cortado: [...R.cortado] };
}
const T = []; let k = 0; await Promise.all(Array.from({ length: +(process.env.HILOS || 4) }, async () => { while (k < PERSONAS.length) { const i = k++; T[i] = await vive(PERSONAS[i], i); } })); await nav.close(); srv.close();
const med = l => { l = [...l].sort((a, b) => a - b); return l[Math.floor(l.length / 2)] || 0; }, D = T.flatMap(t => t.dias), n1 = x => x.toFixed(1);
fs.mkdirSync('pruebas', { recursive: true }); fs.writeFileSync('pruebas/ultima.json', JSON.stringify(T));
console.log(`personas ${T.length} · días ${D.length} · toques ${T.reduce((a, t) => a + t.toques, 0)} (al vacío ${T.reduce((a, t) => a + t.fuera, 0)}, vecino ${T.reduce((a, t) => a + t.ajenos, 0)}) · equivocadas ${T.reduce((a, t) => a + t.mal, 0)} · hartazgos ${T.reduce((a, t) => a + (t.harto || 0), 0)}`);
console.log(`primer bordado ${n1(med(T.map(t => t.dias[0]?.aha || 99)))} min · sesión base ${n1(med(D.map(d => d.base)))} · con extras ${n1(med(D.map(d => d.total)))} (máx ${n1(Math.max(...D.map(d => d.total)))}) · extras ${n1(D.reduce((a, d) => a + d.extra, 0) / D.length)}`);
const Q = {}; D.forEach(d => { const k = `${d.motivo} ${d.total < 5 ? '0-5' : d.total < 10 ? '5-10' : d.total < 15 ? '10-15' : '15+'}`; Q[k] = (Q[k] || 0) + 1; }); console.log(`15 min o más: ${D.filter(d => d.total >= 15).length} de ${D.length} · mediana por día`, Array.from({ length: DIAS }, (_, i) => n1(med(T.map(t => t.dias[i]?.total || 0)))).join(' '), '· se van por', JSON.stringify(Q));
const j = c => [...new Set(T.flatMap(t => t[c].map(x => c === 'errores' ? `${t.nombre}: ${x}` : x)))]; console.log('ERRORES', j('errores')); console.log('CORTADO', j('cortado').slice(0, 25)); console.log('CHICOS', j('chicos').slice(0, 15)); const La = {}; T.forEach(t => Object.entries(t.largo).forEach(([q, v]) => La[q] = Math.max(La[q] || 0, v))); console.log('HAY QUE BAJAR (px)', Object.entries(La).sort((a, b) => b[1] - a[1]).map(x => x.join(' ')).join(' · '));
process.exit(j('errores').length ? 1 : 0);
