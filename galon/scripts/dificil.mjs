// Simulación difícil: gente que se equivoca y días en que los datos llegan tarde, viejos o no llegan.
// Usa precios reales de la capital 2022-2026 (tests/historial.json). Uso: node scripts/dificil.mjs [semilla] [cuántos]
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { servir } from './servidor.mjs';
import { veredicto } from '../src/logica.ts';
const { chromium } = createRequire(import.meta.url)('playwright');
const hoy = JSON.parse(readFileSync('datos/precios.json', 'utf8')), hist = JSON.parse(readFileSync('tests/historial.json', 'utf8')), fechas = Object.keys(hist).sort();
let s = Number(process.argv[2] ?? 7) * 7919 + 1; const az = () => (s = (s * 48271) % 2147483647) / 2147483647, de = (a) => a[Math.floor(az() * a.length)], gauss = () => Math.sqrt(-2 * Math.log(az() + 1e-9)) * Math.cos(2 * Math.PI * az());
const mas = (f, n) => new Date(Date.parse(f) + n * 864e5).toISOString().slice(0, 10), real = (f) => hist[fechas.filter((x) => x <= f).at(-1)];
// Supuestos sobre cada tipo: ve la pregunta del lugar, cambia el servicio, revisa lo que marcó; dedo = desvío del toque en px
const TIPOS = {
  'taxista': { lugar: 0.95, servicio: 0.95, revisa: 0.95, dedo: 5, combs: [1], tanque: 11, viejo: 0.05 },
  'repartidor en moto': { lugar: 0.8, servicio: 0.8, revisa: 0.8, dedo: 9, combs: [0], tanque: 3, viejo: 0.1 },
  'diésel en provincia': { lugar: 0.8, servicio: 0.8, revisa: 0.9, dedo: 8, combs: [2], tanque: 20, viejo: 0.2 },
  'nuevo con el celular': { lugar: 0.45, servicio: 0.5, revisa: 0.6, dedo: 11, combs: [0, 1], tanque: 10, viejo: 0.25 },
  'mayor con letra grande': { lugar: 0.6, servicio: 0.6, revisa: 0.75, dedo: 10, combs: [0, 1], tanque: 12, viejo: 0.15, letra: 1.3 },
  'apurado': { lugar: 0.5, servicio: 0.6, revisa: 0.6, dedo: 8, combs: [0, 1, 2], tanque: 13, viejo: 0.05 },
};
/** Lo que se habría publicado: la capital del último lunes ya difundido; la referencia, una semana antes si aún es lunes o martes. */
function datos(dia, sabido) {
  const lunes = (f) => mas(f, -((new Date(f).getUTCDay() + 6) % 7)), l = lunes(sabido), cap = Object.fromEntries(Array.from({ length: 8 }, (_, i) => mas(l, -7 * (7 - i))).map((f) => [f, real(f)]));
  const base = real('2026-12-14'), arma = (f) => { const m = real(f).map((v, i) => v - base[i]), r = (n) => Math.round(n * 100) / 100;
    return { ref: { fecha: f, municipios: Object.fromEntries(Object.entries(hoy.referencia.municipios).map(([d, ms]) => [d, ms.map((x) => [x[0], ...x.slice(1).map((v, i) => r(v + m[i]))])])) },
      dep: Object.fromEntries(Object.entries(hoy.departamentos['2026-12-14']).map(([d, x]) => [d, { a: x.a.map((v, i) => r(v + m[i])), c: x.c.map((v, i) => (v === null ? null : r(v + m[i]))) }])) }; };
  const dow = (new Date(sabido).getUTCDay() + 6) % 7, fr = dia ? dia : dow < 2 ? mas(l, -7) : l, a = arma(fr), b = arma(mas(fr, -7));
  return { version: 1, actualizado: `${sabido}T18:00-06:00`, capital: cap, departamentos: { [mas(fr, -7)]: b.dep, [fr]: a.dep }, referencia: a.ref };
}
const N = Number(process.argv[3] ?? 240), gente = Array.from({ length: N }, (_, i) => {
  const tipo = de(Object.keys(TIPOS)), t = TIPOS[tipo], prov = az() < (tipo === 'taxista' ? 0.3 : 0.6), dep = prov ? de(Object.keys(hoy.referencia.municipios).filter((d) => d !== 'Guatemala')) : 'Guatemala';
  const dia = mas('2022-03-01', Math.floor(az() * 1750)), dow = (new Date(dia).getUTCDay() + 6) % 7;
  // Lunes por la mañana todavía no hay dato nuevo. Algunos llevan días o semanas sin internet.
  const atraso = az() < t.viejo ? de([4, 9, 15, 25, 45]) : 0, sabido = mas(dia, -atraso - (dow === 0 && !atraso && az() < 0.7 ? 1 : 0));
  return { i, tipo, ...t, prov, dep, mun: de(hoy.referencia.municipios[dep])[0], comb: de(t.combs), serv: az() < (prov ? 0.6 : 0.4) ? 'c' : 'a', dia, sabido, atraso, vuelve: de([3, 4, 7, 7, 10, 14]), extra: de([-0.3, 0, 0.1, 0.5, 1.2, 2, 3]), vp: de([[320, 640], [360, 640], [360, 740], [390, 844], [412, 915]]), idioma: az() < 0.9 ? 'es' : 'ko', az: Array.from({ length: 60 }, () => [az(), gauss(), gauss()]) };
});
mkdirSync('pruebas', { recursive: true });
const srv = await servir(process.env.DIST ?? 'dist'), nav = await chromium.launch(), out = [];
const agranda = (k) => { if (!k) return; const f = () => document.querySelectorAll('[dir=auto]').forEach((x) => { if (x.dataset.k || x.ariaHidden || x.closest('[data-testid=visor],[data-testid=semana-cambio],[data-testid=respuesta],[data-testid^="t-"],[data-testid^="idioma-"]') || x.textContent === 'Galón Justo') return; x.dataset.k = 1; const c = getComputedStyle(x); x.style.fontSize = parseFloat(c.fontSize) * k + 'px'; x.style.lineHeight = parseFloat(c.lineHeight) * k + 'px'; }); f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true }); };
const ORDEN = ['bueno', 'normal', 'algo', 'caro'];
async function uno(g) {
  let k = 0; const suerte = () => g.az[k++ % 60];
  const pub = datos(null, g.sabido), verdad = datos(g.dia, g.dia); verdad.capital[g.dia] = real(g.dia);
  const L = { dep: g.dep, mun: g.mun }, tope = veredicto(verdad, L, g.comb, g.serv, 30), precio = Math.round((Math.max(tope.justo, tope.promedio) + g.extra) * 100) / 100, cierto = veredicto(verdad, L, g.comb, g.serv, precio).nivel;
  const c = await nav.newContext({ reducedMotion: 'reduce', locale: g.idioma === 'ko' ? 'ko-KR' : 'es-GT', viewport: { width: g.vp[0], height: g.vp[1] } }); await c.route((u) => u.hostname !== '127.0.0.1', (r) => r.abort());
  await c.addInitScript((d) => { if (!localStorage.getItem('galon:datos')) localStorage.setItem('galon:datos', d); }, JSON.stringify({ ...pub, actualizado: '2098-' + pub.actualizado.slice(5) }));
  const p = await c.newPage(); p.setDefaultTimeout(4000); await p.clock.setFixedTime(new Date(`${g.dia}T10:00:00-06:00`)); await p.goto(srv.url); await p.getByTestId('listo').waitFor(); await p.waitForTimeout(60); await p.evaluate(agranda, g.letra); await p.waitForTimeout(40);
  const id = (x) => p.locator(`[data-testid="${x}"]`), hay = async (x) => (await id(x).count()) > 0; let toques = 0; const causas = [];
  const tocar = async (x) => { await id(x).scrollIntoViewIfNeeded(); const b = await id(x).boundingBox(), [, gx, gy] = suerte(); toques++; await p.mouse.click(b.x + b.width / 2 + gx * g.dedo, b.y + b.height / 2 + gy * g.dedo); await p.waitForTimeout(25); };
  const poner = async () => { if (!(await hay('buscar'))) return; await id('buscar').fill(g.mun.slice(0, 6)); await id(`mun-${g.dep}-${g.mun}`).click(); toques += 2; };
  const monto = (x) => Number((x ?? '').match(/Q([\d.]+)/)?.[1] ?? 0), inicio = monto(await id('semana-cambio').textContent()), palabras = () => p.evaluate(() => [...document.querySelectorAll('[data-testid=listo] [dir=auto]')].filter((x) => { const b = x.getBoundingClientRect(); return b.width && b.top < innerHeight - 4; }).map((x) => x.textContent).join(' ').split(/\s+/).filter((w) => /[a-záéíóúñ가-힣]{2}/i.test(w)).length), leidasTodas = await palabras(), leidas = Math.min(40, leidasTodas);
  let lugarBien = !g.prov && g.mun === 'Guatemala', servBien = g.serv === 'a';
  if (!lugarBien && suerte()[0] < g.lugar) { await tocar('abrir-lugar'); await poner(); }
  if (g.comb) for (let n = 0; n < 3 && (await id(`comb-${g.comb}`).getAttribute('aria-pressed')) !== 'true'; n++) await tocar(`comb-${g.comb}`);
  if (!servBien && (await hay('serv-c')) && suerte()[0] < g.servicio) await tocar('serv-c');
  // Si el precio termina en 0, la mitad marca solo tres cifras y espera
  const tx = precio.toFixed(2).replace('.', ''), corto = tx.endsWith('0') && suerte()[0] < 0.5; let fin = null;
  for (let intento = 0; intento < 3 && !fin; intento++) {
    for (const d of corto ? tx.slice(0, 3) : tx) { if (await hay(`t-${d}`)) await tocar(`t-${d}`); }
    if (corto && !(await hay('respuesta')) && (await hay('t-ok'))) await tocar('t-ok');
    if (await hay('lugar')) { await poner(); }
    if (await hay('primera')) {
      const lugarYa = (await p.evaluate(() => JSON.parse(localStorage.getItem('galon:prefs') ?? '{}').dep ?? 'Guatemala')) === g.dep;
      if (!lugarYa && suerte()[0] > (1 - g.lugar) * 0.3) { await tocar('confirmar-lugar'); await poner(); }
      const vid = g.tanque <= 5 ? 'moto' : g.tanque >= 17 ? 'pickup' : 'carro'; if (await hay(`auto-${vid}`) && suerte()[0] < 0.6 + 0.4 * g.lugar) await tocar(`auto-${vid}`);
      const yerra = suerte()[0] < (1 - g.servicio) * 0.3; for (let n = 0; n < 3 && (await hay('primera')); n++) await tocar(`primera-${(g.serv === 'c') !== yerra ? 'c' : 'a'}`);
    }
    const v = (await hay('visor')) ? (await id('visor').textContent()).replace(/[Q.\-–]/g, '') : '', bien = v === tx;
    if (await hay('sin-datos')) { fin = 'no se'; break; }
    if (await hay('raro')) { await tocar('corregir'); continue; }
    if (!(await hay('respuesta'))) { if (bien) break; if (corto && v === tx.slice(0, 3)) break; while ((await hay('visor')) && ((await id('visor').textContent()).match(/\d/g) ?? []).length && (await hay('t-borrar'))) { await id('t-borrar').click(); toques++; } continue; }
    if (!bien && suerte()[0] < g.revisa) { await id('otro').click(); toques++; continue; }
    fin = await p.evaluate(() => document.querySelector('[data-testid^="nivel-"]')?.dataset.testid.slice(6));
    // Solo se da cuenta parte de la gente, y toca la pregunta si de verdad había elegido mal
    if (await hay('otra-forma')) { const sv = await p.evaluate(() => JSON.parse(localStorage.getItem('galon:prefs') ?? '{}').servicio ?? 'a'); if (sv !== g.serv && suerte()[0] < 0.4 + 0.5 * g.servicio) { await id('otra-forma').click(); toques++; fin = await p.evaluate(() => document.querySelector('[data-testid^="nivel-"]')?.dataset.testid.slice(6)); } }
    if (!bien) causas.push('cifra mal marcada');
  }
  const pr = await p.evaluate(() => JSON.parse(localStorage.getItem('galon:prefs') ?? '{}'));
  if ((pr.dep ?? 'Guatemala') !== g.dep) causas.push('otro departamento'); if ((pr.servicio ?? 'a') !== g.serv) causas.push('servicio equivocado'); if ((pr.comb ?? 0) !== g.comb) causas.push('otro combustible');
  const razon = (pr.tanque ?? 12) / g.tanque, tanqueMal = razon > 1.5 || razon < 0.66;
  const aviso = await hay('aviso'), dist = fin === 'no se' ? 5 : fin ? Math.abs(ORDEN.indexOf(fin) - ORDEN.indexOf(cierto)) : 9; if (dist > 1 && fin && !causas.length) causas.push(g.atraso ? `sin internet ${g.atraso} días` : 'el dato nuevo no había salido'); if (!fin) causas.push(corto ? 'marcó tres cifras y no pasó nada' : 'sin respuesta');
  if (dist > 1 && process.env.FOTOS) await p.screenshot({ path: `pruebas/dificil-${g.i}.png` });
  // Tiempo estimado: 1.3 s por toque y 4 palabras por segundo. Momento ajá: una cifra propia (su tanque, bien configurado) de Q5 o más, o el total del año
  const final = fin && fin !== 'no se' ? await p.evaluate(() => [document.querySelector('[data-testid=tanque]')?.textContent, document.querySelector('[data-testid=anual]')?.textContent].join(' ')) : '';
  const segundos = toques * 1.3 + leidas / 4 + 3, segundosVuelta = 4 * 1.3 + 3, aja = !tanqueMal && dist <= 1 && Math.max(inicio, ...[...final.matchAll(/Q([\d.,]+)/g)].map((m) => Number(m[1].replace(',', '')))) >= 5;
  // Vuelve a cargar días después con los datos de ese día: ¿hay algo nuevo que ver y la respuesta sale con cuatro toques?
  const noticia = async () => { for (const x of ['otro', 'corregir']) if (await hay(x)) await id(x).click(); while (await hay('visor')) await id('t-borrar').click(); return (await id('semana').textContent()) + (await id('semana-fecha').textContent()); }, antes = (await hay('primera')) ? '' : await noticia(), diaV = mas(g.dia, g.vuelve), pubV = datos(null, mas(diaV, -(new Date(diaV).getUTCDay() === 1 ? 1 : 0)));
  await p.evaluate((d) => localStorage.setItem('galon:datos', d), JSON.stringify({ ...pubV, actualizado: '2099-' + pubV.actualizado.slice(5) }));
  await p.clock.setFixedTime(new Date(`${diaV}T10:00:00-06:00`)); await p.goto(srv.url); await p.getByTestId('listo').waitFor(); await p.waitForTimeout(60); await p.evaluate(agranda, g.letra); await p.waitForTimeout(40);
  const novedad = (await noticia()) !== antes, plataV = monto(await id('semana-cambio').textContent()) >= 5, cabe = await p.evaluate(() => { const b = document.querySelector('[data-testid=t-0]')?.getBoundingClientRect(); return !!b && b.bottom <= innerHeight + 1; });
  let nV = 0; for (const x of tx) { await id(`t-${x}`).click(); nV++; } const directa = nV === 4 && ((await hay('respuesta')) || (await hay('raro')) || (await hay('sin-datos')));
  // Atractivo 30: cifra propia al abrir 10, 40 palabras o menos 10, todo a la vista 10. Tiempo 30: primera respuesta en 30 s 10, al volver en 10 s 10, algo nuevo al volver 10. Momento ajá 40: al abrir 15, en total 25
  const palabrasInicio = leidasTodas, gusto = { atractivo: (inicio >= 5 ? 10 : 0) + (palabrasInicio <= 40 ? 10 : 0) + (cabe ? 10 : 0), tiempo: (segundos <= 30 ? 10 : 0) + (directa ? 10 : 0) + (novedad ? 10 : 0), aja: (inicio >= 5 ? 15 : 0) + (aja ? 25 : 0) };
  await c.close(); return { gusto, palabrasInicio, novedad, plataV, cabe, directa, segundos, aja, ajaInicio: inicio >= 5, ...g, az: 0, precio, cierto, fin, dist, aviso, toques, tanqueMal, causas };
}
let i = 0; await Promise.all(Array.from({ length: 6 }, async () => { while (i < gente.length) { const g = gente[i++]; out.push(await uno(g).catch((e) => ({ ...g, az: 0, dist: 9, causas: ['error: ' + e.message.split('\n')[0]] }))); } }));
await nav.close(); srv.cerrar();
// 100 = todos terminan con una conclusión correcta (a lo sumo un nivel de diferencia). Un error con aviso visible, o reconocer que no se sabe, cuenta la mitad.
const vale = (o) => (o.dist <= 1 ? 1 : o.fin === 'no se' || (o.fin && o.aviso) ? 0.5 : 0), pct = (a) => (100 * a.reduce((x, o) => x + vale(o), 0) / a.length).toFixed(1);
console.log(`DIFÍCIL ${pct(out)} / 100 (${N} personas, semilla ${process.argv[2] ?? 7}) | nivel exacto ${(100 * out.filter((o) => o.dist === 0).length / N).toFixed(0)}% | error dicho con seguridad ${(100 * out.filter((o) => o.dist > 1 && o.fin && o.fin !== 'no se' && !o.aviso).length / N).toFixed(1)}% | monto del tanque muy errado ${(100 * out.filter((o) => o.tanqueMal).length / N).toFixed(0)}% | ajá al abrir ${(100 * out.filter((o) => o.ajaInicio).length / N).toFixed(0)}%, ajá total ${(100 * out.filter((o) => o.aja).length / N).toFixed(0)}% | primera respuesta ${out.map((o) => o.segundos ?? 99).sort((a, b) => a - b)[N >> 1].toFixed(0)} s | toques medianos ${out.map((o) => o.toques ?? 99).sort((a, b) => a - b)[N >> 1]}`);
for (const t of Object.keys(TIPOS)) { const a = out.filter((o) => o.tipo === t); console.log(`  ${t}: ${pct(a)} (${a.length})`); }
const med = (f) => out.reduce((x, o) => x + (o.gusto ? Number(f(o)) : 0), 0) / N;
console.log(`  GUSTO ${med((o) => o.gusto.atractivo + o.gusto.tiempo + o.gusto.aja).toFixed(1)} / 100 | atractivo ${med((o) => o.gusto.atractivo).toFixed(1)}/30, tiempo ${med((o) => o.gusto.tiempo).toFixed(1)}/30, ajá ${med((o) => o.gusto.aja).toFixed(1)}/40 | palabras al abrir ${out.map((o) => o.palabrasInicio ?? 0).sort((a, b) => a - b)[N >> 1]}, teclado entero ${(100 * med((o) => o.cabe)).toFixed(0)}%, novedad al volver ${(100 * med((o) => o.novedad)).toFixed(0)}%, con Q5+ propios ${(100 * med((o) => o.plataV)).toFixed(0)}%`);
for (const t of Object.keys(TIPOS)) { const a = out.filter((o) => o.tipo === t && o.gusto); console.log(`    ${t}: atractivo ${(a.reduce((x, o) => x + o.gusto.atractivo, 0) / a.length).toFixed(1)}, tiempo ${(a.reduce((x, o) => x + o.gusto.tiempo, 0) / a.length).toFixed(1)}, ajá ${(a.reduce((x, o) => x + o.gusto.aja, 0) / a.length).toFixed(1)}, al volver Q5+ propios ${(100 * a.filter((o) => o.plataV).length / a.length).toFixed(0)}%`); }
const cs = {}; for (const o of out.filter((o) => vale(o) < 1)) for (const c of o.causas) cs[c] = (cs[c] ?? 0) + 1; console.log('causas de error:', cs);
writeFileSync('pruebas/dificil.json', JSON.stringify(out));
