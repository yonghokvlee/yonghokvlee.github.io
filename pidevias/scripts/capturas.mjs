// Capturas para la ficha y para revisar a ojo. Uso: node scripts/capturas.mjs carpeta [idioma] (necesita dist/)
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { hojasDe, numDia } from '../src/motor.ts';
import { servir } from './servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), [, , dir, idioma = 'es'] = process.argv, srv = await servir('dist'), nav = await chromium.launch(), hoy = numDia(new Date()); mkdirSync(dir, { recursive: true });
const mem = {}; hojasDe('C').slice(0, 9).forEach((x, k) => x.preguntas.forEach((y, j) => { mem[y.id] = { s: 9, d: 5, u: hoy, v: hoy + 8, n: 2, p: 1, c: k < 4 && j % 5 ? 2 : 1 }; }));
const usado = { idioma, lic: 'C', eligioLic: true, mem, racha: { n: 4, ultimo: hoy, mejor: 4 }, notas: [], examen: null, vence: null, sonido: false, avisos: false };
async function toma(nombre, estado, f) { const c = await nav.newContext({ viewport: { width: Number(process.env.ANCHO ?? 412), height: Number(process.env.ALTO ?? 824) }, deviceScaleFactor: Number(process.env.ESCALA ?? 2), locale: { es: 'es-GT', en: 'en-US', ko: 'ko-KR' }[idioma] }); await c.clock.install({ time: new Date(new Date().setHours(10, 0, 0, 0)) }); await c.addInitScript((x) => { if (x) localStorage.setItem('pidevias:v1', x); }, estado && JSON.stringify(estado)); const p = await c.newPage(), t = (id) => p.locator(`[data-testid="${id}"]`); await p.goto(srv.url); await t(estado ? 'arrancar' : 'empezar').waitFor(); await f(t, p); await p.screenshot({ path: `${dir}/${nombre}.png` }); await c.close(); }
const entra = async (t) => { await t('empezar').click(); await t('lic-C').click(); await t('arrancar').click(); }, pasa = async (t) => { await t('tarjeta').waitFor(); while (await t('pasar').count()) await t('pasar').click(); }, tema = async (t, id) => { await t('ir-temas').click(); await t(id).click(); };
await Promise.all([
  toma('1-portada', null, async (t, p) => p.waitForTimeout(1500)),
  toma('2-licencia', null, async (t, p) => { await t('empezar').click(); await p.waitForTimeout(300); }),
  toma('3-nuevo', null, async (t, p) => { await t('empezar').click(); await t('lic-C').click(); await p.waitForTimeout(1500); }),
  toma('4-hoja', null, async (t, p) => { await entra(t); await p.waitForTimeout(500); }),
  toma('5-pregunta', null, async (t, p) => { await entra(t); await pasa(t); await t('contestar').click(); await p.waitForTimeout(500); }),
  toma('6-fallo', null, async (t, p) => { await entra(t); await pasa(t); await t('contestar').click(); for (let k = 0; k < 9 && !(await t('seguir').count()); k++) { await t('op-1').click(); await p.waitForTimeout(500); if (await t('seguir').count()) break; await p.clock.runFor(1200); } await p.waitForTimeout(500); }),
  toma('7-inicio', usado, async (t, p) => p.waitForTimeout(1500)),
  toma('8-hojas', usado, async (t, p) => { await t('ir-temas').click(); await p.waitForTimeout(500); }),
  toma('9-velocidad', usado, async (t, p) => { await tema(t, 'hoja-velocidad'); await p.waitForTimeout(400); }),
  toma('10-paso', usado, async (t, p) => { await tema(t, 'hoja-paso'); await p.waitForTimeout(700); }),
  toma('11-velocimetro', usado, async (t, p) => { await tema(t, 'hoja-velocidad'); await pasa(t); await t('contestar').click(); await p.waitForTimeout(600); }),
  toma('12-cruce', usado, async (t, p) => { await tema(t, 'hoja-paso'); await pasa(t); await t('contestar').click(); await p.waitForTimeout(900); }),
  toma('13-final', { ...usado, mem: Object.fromEntries(Object.entries(mem).filter(([k]) => k !== 'e5')) }, async (t, p) => { await tema(t, 'hoja-pintura'); await pasa(t); await t('contestar').click(); for (let k = 0; k < 9 && !(await t('fin').count()); k++) { if (await t('seguir').count()) await t('seguir').click(); else if (await t('op-0').count()) await t(`op-${k % 3}`).click(); await p.waitForTimeout(300); await p.clock.runFor(1000); } await p.clock.runFor(2500); await p.waitForTimeout(300); }),
  toma('14-luces', usado, async (t, p) => { await tema(t, 'hoja-luces'); await p.waitForTimeout(400); }),
  toma('15-pasos', usado, async (t, p) => { await t('ir-mas').click(); await t('ir-pasos').click(); await p.waitForTimeout(400); }),
  toma('16-senal', usado, async (t, p) => { await tema(t, 'hoja-mandan'); await pasa(t); await t('contestar').click(); await p.waitForTimeout(500); }),
  toma('17-memorizar', null, async (t, p) => { await entra(t); await pasa(t); await t('memorizar').click(); await p.waitForTimeout(400); }),
  toma('18-respuesta', usado, async (t, p) => { await tema(t, 'hoja-parqueo'); await pasa(t); await t('memorizar').click(); await t('ver-respuesta').click(); await p.waitForTimeout(500); }),
  toma('19-memorizar-senal', usado, async (t, p) => { await tema(t, 'hoja-giros'); await pasa(t); await t('memorizar').click(); await t('ver-respuesta').click(); await p.waitForTimeout(500); }),
  toma('20-memorizado', null, async (t, p) => { await entra(t); await pasa(t); await t('memorizar').click(); for (let k = 0; k < 40 && !(await t('fichas-fin').count()); k++) { await t('ver-respuesta').click(); await t(k % 4 ? 'si-sabia' : 'no-sabia').click(); await p.waitForTimeout(360); } await p.waitForTimeout(300); }),
  toma('21-fecha', { ...usado, examen: new Date(Date.now() + 12 * 864e5).toISOString().slice(0, 10) }, async (t, p) => { await t('ir-dia').click(); await p.waitForTimeout(300); }),
  toma('22-invita', null, async (t, p) => { await p.evaluate(() => { location.hash = '#avisos'; location.reload(); }); await t('empezar').waitFor(); await entra(t); await pasa(t); await t('contestar').click(); for (let k = 0; k < 90 && !(await t('fin').count()); k++) { if (await t('seguir').count()) await t('seguir').click(); else if (await t('op-0').count()) await t(`op-${k % 3}`).click(); await p.waitForTimeout(120); await p.clock.runFor(1000); } await p.clock.runFor(2500); await p.waitForTimeout(300); }),
  toma('23-nota', { ...usado, prueba: { lic: 'C', vez: 1, ids: hojasDe('C').flatMap((x) => x.preguntas).filter((x, k) => k % 6 === 0).slice(0, 50).map((x) => x.id), r: Array.from({ length: 49 }, (_, k) => { const ok = k % 5 !== 0 && k % 7 !== 0; return { d: ok ? 0 : 1, ok }; }) } }, async (t, p) => { await t('ir-examen').click(); await t('examen-ir').click(); await p.waitForTimeout(300); if (await t('op-0').count()) await t('op-0').click(); else await p.locator('[data-testid^="auto-"],[data-testid^="lugar-"]').first().click(); await p.clock.runFor(1500); await t('entregar').click(); await p.clock.runFor(1500); await p.waitForTimeout(400); }),
  toma('24-nuevas', { ...usado, notas: [{ n: 84, d: hoy }], prueba: { aparte: true, lic: 'C', vez: 1, ids: Array.from({ length: 20 }, (_, k) => `nueva-${k + 1}`), r: Array.from({ length: 19 }, (_, k) => ({ d: 0, ok: k % 3 !== 0 })) } }, async (t, p) => { await t('ir-examen').click(); await t('examen-ir').click(); await p.waitForTimeout(300); await t('op-0').click(); await p.clock.runFor(1500); await t('entregar').click(); await p.clock.runFor(1500); await p.waitForTimeout(400); }),
  toma('25-antes-examen', { ...usado, notas: [{ n: 84, d: hoy }] }, async (t, p) => { await t('ir-examen').click(); await p.waitForTimeout(300); }),
  toma('26-ajustes', { ...usado, avisos: true }, async (t, p) => { await p.evaluate(() => { location.hash = '#avisos'; location.reload(); }); await t('ajustes').waitFor(); await t('ajustes').click(); await p.waitForTimeout(300); }),
  toma('27-articulo', usado, async (t, p) => { await tema(t, 'hoja-parqueo'); await pasa(t); await t('contestar').click(); for (let k = 0; k < 9 && !(await t('articulo').count()) && !(await t('ver-porque').count()); k++) { await t('op-1').click(); await p.waitForTimeout(500); if (await t('seguir').count()) break; await p.clock.runFor(1200); } await p.waitForTimeout(500); if (await t('ver-porque').count()) await t('ver-porque').click(); await t('articulo').click(); await p.waitForTimeout(700); }),
  toma('28-listo-hoy', { ...usado, dia: { d: hoy, meta: 20 } }, async (t, p) => p.waitForTimeout(1200)),
  toma('29-nuevas-luego', { ...usado, notas: [{ n: 84, d: hoy }], aparte: { C: { n: 80, antes: 84, d: hoy, f: [['nueva-1', 1], ['nueva-8', 1], ['nueva-12', 2], ['nueva-15', 1]] } } }, async (t, p) => { await t('ir-examen').click(); await t('ver-aparte').click(); await p.waitForTimeout(400); }),
  toma('30-senales', usado, async (t, p) => { await t('ir-senales').click(); await p.waitForTimeout(400); }),
  toma('31-senal-grande', usado, async (t, p) => { await t('ir-senales').click(); await t('senal-alto').or(p.locator('[data-testid^=senal-]').first()).first().click(); await p.waitForTimeout(600); }),
  toma('32-multas', usado, async (t, p) => { await t('ir-mas').click(); await t('ir-guantera').click(); await t('hoja-multas').click(); await p.waitForTimeout(400); }),
  toma('34-calle', usado, async (t, p) => { await tema(t, 'hoja-calle'); await t('pasar').click(); await p.waitForTimeout(400); }),
  toma('35-manda', usado, async (t, p) => { await tema(t, 'hoja-manda'); await p.waitForTimeout(400); }),
  toma('36-motor', usado, async (t, p) => { await tema(t, 'hoja-motor'); await p.waitForTimeout(400); }),
  toma('37-hoy', { ...usado, dia: { d: hoy, meta: 20 }, mem: Object.fromEntries(Object.entries(mem).map(([k, x]) => [k, { ...x, u: hoy - 1 }])), racha: { n: 3, ultimo: hoy - 1, mejor: 3 } }, async (t, p) => p.waitForTimeout(1500)),
  toma('33-carretera', usado, async (t, p) => { await tema(t, 'hoja-carretera'); await p.waitForTimeout(400); }),
]);
await nav.close(); srv.cerrar();
