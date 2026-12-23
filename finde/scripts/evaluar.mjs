// Padres simulados que usan la app real en un teléfono de 360 x 740. Mide, no opina: ver docs/evaluacion.md.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { servir } from './servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
// NUEVO=1: la persona abre la app por primera vez y no configura nada.
// ANUNCIO=despues (donde está en la app) | entre (antes del tercer plan) | completa (pantalla completa al abrir): compara lugares para la publicidad.
const ANUNCIO = process.env.ANUNCIO;
const etiqueta = process.argv[2] ?? 'actual';
const agenda = JSON.parse(readFileSync('datos/eventos.json', 'utf8'));
const porId = Object.fromEntries(agenda.eventos.map((e) => [e.id, e]));
// [nombre, edad, zona, siesta, solo gratis, llueve, fecha, hora]
const FIJOS = [
  ['Ana', 3, 'Zona 10', '13-15', false, false, '2026-12-26', '08:00'], ['Luis', 1, 'Zona 11', '12-14', false, true, '2026-12-28', '09:00'],
  ['Marta', 4, 'Mixco', null, true, false, '2026-12-27', '09:00'], ['Jorge', 6, 'Zona 18', null, true, false, '2026-12-29', '08:30'],
  ['Sofía', 2, 'Zona 14', '13-15', false, false, '2026-12-26', '10:00'], ['Pablo', 5, 'Zona 16', null, false, true, '2026-12-27', '10:00'],
  ['Karla', 3, 'Villa Nueva', '12-14', true, false, '2026-12-30', '08:00'], ['Diego', 7, 'Zona 7', null, false, false, '2026-12-23', '11:00'],
  ['Lucía', 0, 'Zona 15', '14-16', false, true, '2026-12-29', '09:30'], ['Mario', 4, 'Zona 1', null, true, true, '2027-01-02', '09:00'],
  ['Elena', 3, 'Zona 13', '13-15', false, false, '2027-01-01', '10:00'], ['Óscar', 8, 'Zona 12', null, false, false, '2027-01-03', '08:00'],
  ['Rosa', 2, 'Zona 6', '12-14', true, false, '2027-01-05', '09:00'], ['Hugo', 5, 'Zona 2', null, false, true, '2027-01-04', '14:00'],
  ['Gaby', 3, 'Carretera a El Salvador', '13-15', false, false, '2027-01-17', '09:00'], ['Iván', 9, 'Zona 5', null, false, false, '2026-12-31', '09:00'],
  ['Paola', 1, 'Zona 9', '12-14', false, false, '2026-12-27', '15:00'], ['Beto', 4, 'Zona 21', null, true, false, '2026-12-26', '14:30'],
  ['Mina', 3, 'Zona 14', '13-15', false, true, '2026-12-26', '09:00'], ['Rony', 6, 'Zona 17', null, false, false, '2026-12-28', '16:30'],
  ['Inés', 2, 'Zona 4', '14-16', false, false, '2027-01-06', '08:00'], ['Carlos', 5, 'Mixco', null, false, true, '2027-01-08', '10:00'],
  ['Wendy', 4, 'Zona 11', null, true, false, '2027-01-09', '08:30'], ['Julio', 3, 'Zona 10', '13-15', false, false, '2026-12-25', '10:00'],
].map(([nombre, edad, zona, siesta, gratis, lluvia, fecha, hora]) => ({ nombre, edad, zona, siesta, gratis, lluvia, fecha, hora, alto: [360, 740] }));
/** Grupo de control: 96 perfiles al azar (semilla fija) para comprobar que no ajustamos la app solo a los 24. */
function control(n = 96) {
  let s = 20261223; const al = (l) => { s = (s * 1103515245 + 12345) % 2147483648; return l[Math.floor(s / 2147483648 * l.length)]; };
  const zonas = [...new Set(FIJOS.map((x) => x.zona))];
  return Array.from({ length: n }, (_, i) => ({ nombre: `C${i + 1}`, edad: al([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), zona: al(zonas), siesta: al([null, null, '12-14', '13-15', '14-16']), gratis: al([true, false, false]), lluvia: al([true, false, false, false]),
    fecha: new Date(Date.parse('2026-12-26') + al([...Array(21).keys()]) * 864e5).toISOString().slice(0, 10), hora: al(['08:00', '09:00', '10:30', '13:00', '15:00']), alto: al([[360, 740], [393, 780], [412, 850]]) }));
}
const P = process.argv[3] === 'control' ? control() : FIJOS;
const PRUEBA = { id: 'prueba', negocio: 'Negocio de prueba', titulo: { es: 'Fiestas infantiles', en: 'Kids parties', ko: '생일 파티' }, texto: { es: 'Anuncio de ejemplo para medir', en: 'Sample ad', ko: '예시 광고' }, url: 'https://ejemplo.com/', desde: '2026-01-01', hasta: '2027-12-31' };
const min = (h) => +h.slice(0, 2) * 60 + +h.slice(3);
const srv = await servir('dist'), nav = await chromium.launch();
mkdirSync('pruebas', { recursive: true });
const salida = new Array(P.length);
const uno = async (p, n) => {
  const ctx = await nav.newContext({ reducedMotion: 'reduce', viewport: { width: p.alto[0], height: p.alto[1] } });
  await ctx.route((u) => u.hostname !== '127.0.0.1', (r) => (ANUNCIO && r.request().url().endsWith('eventos.json') ? r.fulfill({ json: { ...agenda, anuncios: [PRUEBA] }, headers: { 'access-control-allow-origin': '*' } }) : r.abort()));
  // Preferencias que la persona elegiría una vez; las versiones viejas solo entienden "edad".
  if (!process.env.NUEVO) await ctx.addInitScript((d) => localStorage.setItem('finde:prefs', JSON.stringify(d)), { idioma: 'es', edad: p.edad, zona: p.zona, siesta: p.siesta, gratis: p.gratis, guardados: [] });
  const g = await ctx.newPage();
  await g.clock.setFixedTime(new Date(`${p.fecha}T${p.hora}:00-06:00`));
  await g.goto(srv.url); await g.waitForSelector('[data-testid="listo"], [data-testid^="vista-"]'); await g.waitForTimeout(250);
  if (await g.getByTestId('vista-hoy').count()) await g.getByTestId('vista-hoy').click();
  if (p.lluvia && await g.getByTestId('lluvia').count()) await g.getByTestId('lluvia').click();
  if (p.gratis && await g.getByTestId('gratis').count() && !(await g.getByTestId('gratis').getAttribute('aria-pressed') === 'true')) await g.getByTestId('gratis').click();
  await g.waitForTimeout(80);
  if (ANUNCIO === 'entre') await g.evaluate(() => { const a = document.querySelector('[data-testid=anuncio-tres]'), k = document.querySelectorAll('[data-testid^="pick-"]'); if (a && k[2]) k[2].before(a); });
  if (ANUNCIO === 'completa') await g.evaluate(() => { const d = document.createElement('div'); d.dataset.testid = 'tapa'; d.style.cssText = 'position:fixed;inset:0;background:#000;z-index:99'; document.body.append(d); });
  const v = await g.evaluate(() => {
    const sel = document.querySelector('[data-testid^="pick-"]') ? '[data-testid^="pick-"]' : '[data-testid^="evento-"]';
    const cs = [...document.querySelectorAll(sel)].slice(0, 3), tapa = !!document.querySelector('[data-testid=tapa]'), alto = tapa ? 0 : (document.querySelector('[data-testid=barra]')?.getBoundingClientRect().top ?? innerHeight), an = document.querySelector('[data-testid=anuncio-tres]')?.getBoundingClientRect();
    const pulsables = [...document.querySelectorAll('[role=button],[role=tab],[role=link],a')].map((x) => x.getBoundingClientRect()).filter((r) => r.width && r.top < alto);
    const letras = [...document.querySelectorAll('[dir=auto]')].filter((x) => x.getBoundingClientRect().top < alto && x.textContent.trim()).map((x) => parseFloat(getComputedStyle(x).fontSize));
    return {
      anuncio: tapa || (!!an && Math.min(an.bottom, innerHeight) - an.top >= an.height / 2),
      ids: cs.map((c) => c.dataset.testid.replace(/^(pick|evento)-/, '')), dentro: cs.filter((c) => c.getBoundingClientRect().bottom <= alto).length,
      enlace: cs.filter((c) => { const l = c.querySelector('[data-testid^="fuente-"],[data-testid^="insta-"]'); return l && l.getBoundingClientRect().bottom <= alto; }).length,
      chicos: pulsables.filter((r) => r.height < 43.5 || r.width < 43.5).length, letraMin: letras.length ? Math.min(...letras) : 0, ancho: document.documentElement.scrollWidth <= innerWidth,
      manana: !!document.querySelector('[data-testid="otro-dia"]'),
    };
  });
  const evs = v.ids.map((id) => porId[id]), dia = new Date(p.fecha).getUTCDay();
  const per = (e) => e.cuando.find((x) => x.desde <= p.fecha && p.fecha <= x.hasta && (!x.dias || x.dias.includes(dia)) && !x.salvo?.includes(p.fecha));
  const fallas = [];
  const sirve = evs.filter((e) => {
    const x = per(e), m = [];
    if (!x) m.push('no es ese día');
    else {
      const fin = x.a ? min(x.a) - 45 : x.de && e.puntual ? min(x.de) + 15 : 24 * 60;
      if (min(p.hora) > fin) m.push('ya pasó');
      if (!x.de) m.push('sin hora');
      if (e.puntual && x.de && p.siesta) { const [a, b] = p.siesta.split('-').map((n) => n * 60); if (min(x.de) >= a && min(x.de) < b) m.push('en la siesta'); }
    }
    if (p.gratis && e.precio !== 0) m.push('no es gratis');
    if (p.lluvia && e.techo === false) m.push('al aire libre con lluvia');
    if (e.edad && (p.edad < e.edad[0] || p.edad > e.edad[1])) m.push('otra edad');
    if (p.edad < (e.desdeAntes ?? 0)) m.push('muy pequeño');
    m.forEach((y) => fallas.push(`${e.id}: ${y}`));
    return !m.length;
  }).length;
  if (v.ids.length < 3) fallas.push(`solo ${v.ids.length} planes`);
  if (v.dentro < Math.min(3, v.ids.length)) fallas.push(`solo ${v.dentro} a la vista`);
  const puntos = {
    encaja: 35 * sirve / 3, // tres planes que de verdad se pueden hacer
    vistazo: 25 * v.dentro / 3, // sin deslizar
    enlace: 15 * v.enlace / 3, // fuente o Instagram a un toque
    comodo: (v.chicos ? 0 : 5) + (v.letraMin >= 13 ? 3 : 0) + (v.ancho ? 2 : 0),
    salida: v.ids.length >= 3 || v.manana ? 5 : 0, // si el día está flojo, ofrece otro
  };
  salida[n] = { ...p, ids: v.ids, puntos, total: Object.values(puntos).reduce((a, b) => a + b, 0), fallas, medidas: v };
  if (['Ana', 'Luis', 'Julio'].includes(p.nombre)) await g.screenshot({ path: `pruebas/${etiqueta}-${p.nombre}.png` });
  await ctx.close();
};
// Cuatro a la vez: cada persona usa su propio contexto.
let sig = 0; await Promise.all(Array.from({ length: 4 }, async () => { while (sig < P.length) { const n = sig++; await uno(P[n], n); } }));
await nav.close(); srv.cerrar();
// Uso diario: cuántos de 14 días tienen 3 planes con hora publicada, para cualquiera.
let dias = 0; const flojos = [];
for (let i = 0; i < 14; i++) {
  const f = new Date(Date.parse('2026-12-26') + i * 864e5), k = f.toISOString().slice(0, 10), d = f.getUTCDay();
  const n = agenda.eventos.filter((e) => e.cuando.some((x) => x.de && x.desde <= k && k <= x.hasta && (!x.dias || x.dias.includes(d)) && !x.salvo?.includes(k))).length;
  if (n >= 3) dias++; else flojos.push(`${k} (${n})`);
}
const media = (k) => salida.reduce((a, x) => a + x.puntos[k], 0) / salida.length;
const r = Object.fromEntries(['encaja', 'vistazo', 'enlace', 'comodo', 'salida'].map((k) => [k, +media(k).toFixed(1)])); r.diario = +(10 * dias / 14).toFixed(1);
const total = +Object.values(r).reduce((a, b) => a + b, 0).toFixed(1);
const causas = {}; for (const x of salida) for (const f of x.fallas) { const c = f.includes(': ') ? f.split(': ')[1] : f; causas[c] = (causas[c] ?? 0) + 1; }
console.log(etiqueta, 'TOTAL', total, '/ 100', JSON.stringify(r)); if (ANUNCIO) console.log('anuncio a la vista sin deslizar', (100 * salida.filter((x) => x.medidas.anuncio).length / salida.length).toFixed(0) + '%'); const planes = salida.flatMap((x) => x.ids); console.log('planes con Instagram', (100 * planes.filter((id) => porId[id].instagram).length / planes.length).toFixed(0) + '%'); console.log('causas', JSON.stringify(Object.entries(causas).sort((a, b) => b[1] - a[1]))); console.log('días flojos', flojos.join(', ') || 'ninguno');
console.log(salida.filter((x) => x.total < 80).map((x) => `${x.nombre} ${x.total.toFixed(0)}: ${x.fallas.join('; ')} [${x.medidas.chicos} chicos, letra ${x.medidas.letraMin}]`).join('\n'));
writeFileSync(`pruebas/${etiqueta}.json`, JSON.stringify({ total, r, causas, flojos, salida }, null, 1));
