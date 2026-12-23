// Capturas para la ficha y para revisar a ojo. Uso: node scripts/capturas.mjs carpeta [idioma] (necesita dist/)
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { numDia } from '../src/motor.ts';
import { servir } from './servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), [, , dir, idioma = 'es'] = process.argv, srv = await servir('dist'), nav = await chromium.launch(), hoy = numDia(new Date()); mkdirSync(dir, { recursive: true });
const mem = {}; ['x1', 's-curvas', 'x2', 'k1', 'g4', 'q1', 's-te', 'x9', 'v1', 'v2', 'r1', 'r2', 'l1', 'p1', 'c1', 'e1'].forEach((id, k) => { mem[id] = { s: 2.3, d: 5, u: hoy - 1, v: hoy + 1, n: 1, p: k % 4 ? 1 : 0 }; });
const usado = { idioma, lic: 'C', eligioLic: true, vio: true, metros: 640, km: 58, kmVisto: 58, mem, racha: { n: 4, ultimo: hoy, mejor: 4 }, record: 14, pico: 9, notas: [], examen: null, vence: null, sonido: false, avisos: false };
async function toma(nombre, estado, f) { const c = await nav.newContext({ viewport: { width: 412, height: 824 }, deviceScaleFactor: 2, locale: { es: 'es-GT', en: 'en-US', ko: 'ko-KR' }[idioma] }); await c.clock.install({ time: new Date(new Date().setHours(10, 0, 0, 0)) }); await c.addInitScript((x) => { if (x) localStorage.setItem('pidevias:v1', x); }, estado && JSON.stringify(estado)); const p = await c.newPage(), t = (id) => p.locator(`[data-testid="${id}"]`); await p.goto(srv.url); await t(estado ? 'arrancar' : 'empezar').waitFor(); await f(t, p); await p.screenshot({ path: `${dir}/${nombre}.png` }); await c.close(); }
const entra = async (t) => { await t('empezar').click(); await t('salir').click(); await t('practicar').click(); await t('lic-C').click(); await t('auto-B').waitFor(); };
await Promise.all([
  toma('1-portada', null, async (t, p) => p.waitForTimeout(900)),
  toma('2-cruce', null, async (t, p) => { await entra(t); await p.waitForTimeout(600); await t('auto-B').click(); await p.waitForTimeout(1000); }),
  toma('3-velocimetro', null, async (t, p) => { await entra(t); await p.waitForTimeout(500); await t('auto-B').click(); for (const x of ['op-0', 'auto-A']) { await t('seguir').click(); await p.waitForTimeout(500); await t(x).click(); } await t('seguir').click(); await p.waitForTimeout(500); }),
  toma('9-manejar', usado, async (t, p) => { await t('arrancar').click(); await t('manejar').waitFor(); await p.mouse.move(200, 600); await p.mouse.down(); await p.waitForTimeout(2300); }),
  toma('4-inicio', usado, async (t, p) => p.waitForTimeout(3000)),
  toma('5-hora-pico', usado, async (t, p) => { await t('ir-pico').click(); await p.waitForTimeout(900); }),
  toma('6-senales', usado, async (t, p) => { await t('ir-temas').click(); await t('tema-senales').click(); await p.waitForTimeout(300); }),
  toma('8-temas', usado, async (t, p) => { await t('ir-temas').click(); await p.waitForTimeout(300); }),
  toma('7-multas', usado, async (t, p) => { await t('ir-guantera').click(); await t('hoja-multas').click(); await p.waitForTimeout(300); }),
]);
await nav.close(); srv.cerrar();
