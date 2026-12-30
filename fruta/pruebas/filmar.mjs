// node pruebas/filmar.mjs nivel semilla desde hasta cada [ancho alto] → fotos de una partida del robot, cuadro a cuadro
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { jugar } from '../src/motor/robot.js';
import { porId } from '../src/niveles/indice.js';
const require = createRequire('/opt/node22/lib/node_modules/'), { chromium } = require('playwright');
const [id = 'r1a1', sem = '2', a = '0', b = '20', cada = '1', w = '360', h = '640'] = process.argv.slice(2);
const azar = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const r = ['arbol', 'secreto'].includes(porId[id].tipo) ? jugar(porId[id], { azar: azar(sem * 77), tope: +b + 1 }) : { cinta: Array.from({ length: +b * 120 }, (_, i) => ({ x: 1, salto: i % 130 < 40 })), m: { t: 0 } };
console.log('robot', r.m.t.toFixed(1), r.m.terminado);
const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pg = await nav.newPage({ viewport: { width: +w, height: +h }, locale: process.env.IDIOMA || 'es-GT' });
pg.on('pageerror', (e) => console.log('ERR', e.stack.slice(0, 500))); pg.on('console', (m) => m.type() === 'error' && console.log(m.text().slice(0, 200)));
await pg.goto('http://localhost:4173/#prueba'); await pg.waitForSelector('body[data-listo]', { timeout: 40000 });
await pg.evaluate(async ([id, cinta]) => { G.animal = 'coati'; ui.limpiar(); app.ticker.stop(); app.stage.children[0].visible = false; await juego.abrir(id); juego.cinta = cinta; }, [id, r.cinta]);
const dir = process.env.DIR || '/tmp/film'; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir);
const F = 30; let n = 0;
for (let k = 0; k < b * F; k++) {
  const saca = k >= a * F && (k - a * F) % Math.max(1, Math.round(cada * F)) === 0;
  await pg.evaluate(([saca]) => { juego.cuadro(1 / 30); app.ticker.update(app.ticker.lastTime + 33); if (saca) app.render(); }, [saca]);
  if (saca) await pg.screenshot({ path: `${dir}/${String(n++).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 85 });
}
console.log(await pg.evaluate(() => JSON.stringify({ t: juego.m.t, frutas: juego.m.frutas, fin: juego.m.terminado })));
await nav.close();
