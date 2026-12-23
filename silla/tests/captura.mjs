// Capturas de las pantallas: node tests/captura.mjs [es|en|ko] [ancho] [alto]
import { createRequire } from 'node:module'; import fs from 'node:fs'; import { sirve } from './servidor.mjs'; import { ejemplo } from './ejemplo.mjs'; import { empaca } from '../www/js/core.js';
let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const [l = 'es', w = 360, h = 720] = process.argv.slice(2), sv = await sirve(), HOY = '2026-12-23'; fs.mkdirSync('pruebas', { recursive: true });
const b = await pw.chromium.launch(), cx = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(process.env.DPR || 1), timezoneId: 'America/Guatemala', locale: { es: 'es-GT', en: 'en-US', ko: 'ko-KR' }[l], hasTouch: true });
const p = await cx.newPage(); p.on('pageerror', e => console.log('ERROR', e.message)); p.on('console', m => m.type() === 'error' && console.log('consola', m.text()));
await p.clock.install({ time: new Date(`${HOY}T${process.env.HORA || '11:20'}:00-06:00`) });
let n = 0; const foto = async t => { await p.clock.runFor(700); await p.waitForTimeout(450); await p.screenshot({ path: `pruebas/${l}-${String(++n).padStart(2, '0')}-${t}.png`, animations: 'disabled' }); };
await p.goto(sv.url); await p.waitForSelector('.portada'); await p.waitForTimeout(2200); await foto('oficio'); await p.click('[data-a=paso]'); await p.waitForTimeout(1600); await p.screenshot({ path: `pruebas/${l}-01b-mensaje.png` }); await p.click('[data-a=paso]'); await p.waitForTimeout(700); await p.screenshot({ path: `pruebas/${l}-01c-salon.png` });
await p.click('[data-a=empezar]'); await foto('vacia');
await p.evaluate(t => { localStorage.setItem('silla-a', t); localStorage.removeItem('silla-b'); }, empaca(ejemplo(HOY, l), new Date().toISOString())); await p.reload(); await p.waitForSelector('.cita'); await foto('dia');
await p.click('.libre:not(.ido)', { position: { x: 200, y: 12 } }); await foto('nueva'); await p.click('.sug >> nth=0'); await foto('nueva-lista'); await p.click('[data-a=suelta]'); await foto('nueva-hora'); await p.click('.cabeza [data-a=cerrar]');
await p.click('.cita >> nth=2'); await foto('cita'); await p.click('.cabeza [data-a=cerrar]');
await p.click('footer [data-a=espacios]'); await foto('espacios'); await p.click('.cabeza [data-a=cerrar]');
await p.click('.toca'); await foto('toca'); await p.click('.cabeza [data-a=cerrar]');
await p.click('.semana button >> nth=3'); await foto('manana'); await p.click('.tira'); await foto('avisar'); await p.click('.cabeza [data-a=cerrar]');
await p.click('.titulo'); await foto('mes'); await p.click('.cabeza [data-a=cerrar]'); await p.click('[data-a=clientela]'); await foto('clientela'); await p.click('[data-a=persona] >> nth=0'); await foto('persona'); await p.click('.cabeza [data-a=cerrar]'); await p.click('[data-a=agenda]');
await p.click('[data-a=numeros]'); await foto('cuentas'); await p.click('.cabeza [data-a=cerrar]'); await p.click('[data-a=ajustes]'); await foto('ajustes');
for (const k of ['servicios', 'horario', 'negocio', 'avisos', 'copia', 'pais']) { await p.click(`[data-a=hoja][data-v=${k}]`); await foto(k); await p.click('.cabeza .ico >> nth=0'); }
await b.close(); sv.cierra();
