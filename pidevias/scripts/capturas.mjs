// Capturas para la ficha y para revisar a ojo. Uso: node scripts/capturas.mjs carpeta [idioma] (necesita dist/)
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { bloquesDe, itemsDe, numDia } from '../src/motor.ts';
import { servir } from './servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), [, , dir, idioma = 'es'] = process.argv, srv = await servir('dist'), nav = await chromium.launch(), hoy = numDia(new Date()); mkdirSync(dir, { recursive: true });
const mem = {}; bloquesDe('C').forEach((b, k) => itemsDe('C', b).slice(0, [31, 24, 9, 12, 14, 26, 8, 9, 5][k]).forEach((x, j) => { mem[x.id] = { s: 9, d: 5, u: hoy - 1, v: hoy + 8, n: 2, p: 1, c: j % 7 === 6 ? 0 : 2 }; }));
const usado = { idioma, lic: 'C', eligioLic: true, mem, racha: { n: 4, ultimo: hoy, mejor: 4 }, notas: [], examen: null, vence: null, sonido: false, avisos: false };
async function toma(nombre, estado, f) { const c = await nav.newContext({ viewport: { width: Number(process.env.ANCHO ?? 412), height: Number(process.env.ALTO ?? 824) }, deviceScaleFactor: 2, locale: { es: 'es-GT', en: 'en-US', ko: 'ko-KR' }[idioma] }); await c.clock.install({ time: new Date(new Date().setHours(10, 0, 0, 0)) }); await c.addInitScript((x) => { if (x) localStorage.setItem('pidevias:v1', x); }, estado && JSON.stringify(estado)); const p = await c.newPage(), t = (id) => p.locator(`[data-testid="${id}"]`); await p.goto(srv.url); await t(estado ? 'arrancar' : 'empezar').waitFor(); await f(t, p); await p.screenshot({ path: `${dir}/${nombre}.png` }); await c.close(); }
const entra = async (t) => { await t('empezar').click(); await t('lic-C').click(); await t('arrancar').click(); await t('seguir').or(t('op-0')).waitFor(); };
const baja = async (p, y) => { await p.mouse.move(200, 500); await p.mouse.wheel(0, y); await p.waitForTimeout(400); };
await Promise.all([
  toma('1-portada', null, async (t, p) => p.waitForTimeout(3000)),
  toma('2-nuevo', null, async (t, p) => { await t('empezar').click(); await t('lic-C').click(); await p.waitForTimeout(1300); }),
  toma('3-inicio', usado, async (t, p) => p.waitForTimeout(1500)),
  toma('4-temas', usado, async (t, p) => { await p.waitForTimeout(500); await baja(p, 420); }),
  toma('5-pregunta', null, async (t, p) => { await entra(t); await t('op-0').click(); await t('seguir').click(); await p.waitForTimeout(700); }),
  toma('6-cruce', null, async (t, p) => { await entra(t); for (const x of ['op-0', 'op-0']) { await t(x).click(); await t('seguir').click(); await p.waitForTimeout(500); } await t('auto-A').click(); await p.waitForTimeout(1600); }),
  toma('7-lista', usado, async (t, p) => { await t('ir-lista').click(); await p.waitForTimeout(600); }),
  toma('8-examen', usado, async (t, p) => { await t('ir-examen').click(); await p.waitForTimeout(300); }),
  toma('9-multas', usado, async (t, p) => { await t('ir-guantera').click(); await t('hoja-multas').click(); await p.waitForTimeout(300); }),
]);
await nav.close(); srv.cerrar();
