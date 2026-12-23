// Capturas para el App Store: 1320 x 2868 (iPhone de 6.9"). Usa la app real, sin retoques.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import sharp from 'sharp';
import { servir } from './servidor.mjs';
import { PREGUNTAS } from '../src/data/trivia.ts';
const { chromium } = createRequire(import.meta.url)('playwright');
mkdirSync('store/capturas', { recursive: true }); mkdirSync('store/play', { recursive: true });
const srv = await servir('dist'), nav = await chromium.launch();
const nombres = ['Abuelita', 'Tío Beto', 'Lupita', 'Diego', 'Mamá'];
const base = { probado: true, recordViaje: 1240, viaje: JSON.stringify({ g: [0,0,0,0,0,3,3,3, 0,0,0,0,0,0,4,4, 6,6,0,0,0,0,4,5, 6,6,0,0,0,0,4,5, 2,2,2,0,0,5,5,5, 1,1,1,0,3,3,3,3, 4,4,4,4,0,6,6,2, 5,5,5,1,0,6,6,2], mano: [2, 9, 20], pts: 864, filas: 31, combo: 2, tandas: 22, cambios: 1 }), sabe: ['parrilla', 'impostor', 'frente', 'trivia'], jugadores: nombres, puntos: [6, 2, 4, 3, 1], catsImpostor: ['navidad'], catsFrente: ['mimica'] };
const abrir = async () => {
  const c = await nav.newContext({ locale: 'es-GT', viewport: { width: 380, height: 700 }, deviceScaleFactor: 3 });
  await c.addInitScript((d) => localStorage.setItem('puchica:v1', JSON.stringify(d)), base);
  const p = await c.newPage(); await p.clock.install(); await p.goto(srv.url); await p.getByTestId('ruta-impostor').waitFor(); await p.waitForTimeout(400);
  return p;
};
const t = (p, x) => p.getByTestId(x).click();
const ver = async (p, quiero) => {
  for (let i = 0; i < nombres.length; i++) {
    const c = await p.getByTestId('carta').boundingBox();
    await p.mouse.move(c.x + 150, c.y + 100); await p.mouse.down(); await p.getByTestId('secreto').waitFor();
    if ((await p.getByTestId('secreto').innerText()).includes('impostor') === quiero) return p.screenshot();
    await p.mouse.up(); await t(p, 'siguiente');
  }
};
const escenas = [
  ['¿Quién está mintiendo?', async (p) => { await t(p, 'ruta-impostor'); await t(p, 'arrancar'); return ver(p, true); }],
  ['Cuatro juegos, un solo teléfono', (p) => p.screenshot()],
  ['Solo también: ¡todo cabe!', async (p) => { await t(p, 'ruta-parrilla'); await t(p, 'bulto-0'); const b = await p.getByTestId('tablero').boundingBox(); await p.clock.pauseAt(new Date(Date.now() + 60000)); await p.mouse.click(b.x + b.width * 4.5 / 8, b.y + b.height * 7 / 8); await p.getByTestId('gana').waitFor(); await p.clock.runFor(300); return p.screenshot(); }],
  ['Palabras de aquí', async (p) => { await t(p, 'ruta-impostor'); await t(p, 'arrancar'); return ver(p, false); }],
  ['A la frente, y que actúen', async (p) => { await t(p, 'ruta-frente'); await t(p, 'arrancar'); for (let i = 0; i < 3; i++) await p.clock.runFor(1050); await p.getByTestId('cabal').waitFor(); return p.screenshot(); }],
  ['¿Qué tan chapín sos?', async (p) => {
    await t(p, 'ruta-trivia'); await t(p, 'rapido');
    for (let i = 0; i < 10; i++) {
      const q = await p.getByTestId('pregunta').innerText(), ok = PREGUNTAS.find((x) => x.q === q).ok;
      const o = await p.locator('[data-testid^=op-]').evaluateAll((x) => x.map((y) => y.getAttribute('aria-label')));
      await t(p, `op-${o.findIndex((x) => (i !== 4) === (x === ok))}`); await t(p, 'siguiente');
    }
    await p.getByTestId('total').waitFor(); await p.clock.runFor(800); return p.screenshot();
  }],
  ['Todo sin internet', async (p) => { await t(p, 'ruta-trivia'); await t(p, 'rapido'); const q = await p.getByTestId('pregunta').innerText(); const ok = PREGUNTAS.find((x) => x.q === q).ok; await p.getByRole('button', { name: ok, exact: true }).click(); await p.clock.runFor(800); return p.screenshot(); }],
];
const fuente = readFileSync('node_modules/@expo-google-fonts/bowlby-one/400Regular/BowlbyOne_400Regular.ttf').toString('base64');
await Promise.all(escenas.map(async ([frase, f], i) => {
  const p = await abrir(), img = (await f(p)).toString('base64');
  const fondo = i % 2 ? '#57111B' : '#FFC61A', tinta = i % 2 ? '#FFC61A' : '#57111B';
  // Play no acepta capturas de más de 2:1, por eso lleva su propio tamaño.
  for (const [W, H, alto, k, salida] of [[440, 956, 188, 1, 'store/capturas/' + (i + 1)], [360, 640, 112, 0.7, 'store/play/captura-' + (i + 1)]]) {
  const m = await nav.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 3 });
  await m.setContent(`<style>@font-face{font-family:B;src:url(data:font/ttf;base64,${fuente})}*{box-sizing:border-box}body{margin:0;height:${H}px;background:${fondo};display:flex;flex-direction:column;align-items:center;overflow:hidden}
    h1{font:400 ${k === 1 ? 38 : 29}px/1.25 B;color:${tinta};text-align:center;margin:0;padding:0 22px;height:${alto}px;flex:none;display:flex;align-items:center;text-wrap:balance}
    .t{zoom:${k};flex:none;border:10px solid #17120F;border-radius:52px;overflow:hidden;width:400px;height:730px;padding-top:10px;background:#17120F}img{display:block;width:380px;border-radius:40px}</style><h1>${frase}</h1><div class=t><img src="data:image/png;base64,${img}"></div>`);
  await m.evaluate(() => document.fonts.ready); await m.waitForTimeout(200);
  await sharp(await m.screenshot()).removeAlpha().png({ compressionLevel: 9, palette: true, colours: 128 }).toFile(`${salida}.png`);
  await m.close();
  }
}));
// Gráfico de funciones de Play, 1024 x 500.
const g = await nav.newPage({ viewport: { width: 1024, height: 500 } });
const icono = readFileSync('assets/splash.png').toString('base64');
await g.setContent(`<style>@font-face{font-family:B;src:url(data:font/ttf;base64,${fuente})}body{margin:0;width:1024px;height:500px;background:#FFC61A;position:relative;overflow:hidden;font-family:B}i{position:absolute;left:0;right:0;bottom:0;height:62px;background:#57111B}img{position:absolute;right:36px;bottom:20px;width:440px}b{position:absolute;left:52px;top:120px;font:400 88px/1.1 B;color:#57111B}p{position:absolute;left:56px;top:228px;margin:0;font:400 31px/1.35 B;color:#1C1512;width:480px}</style><i></i><img src="data:image/png;base64,${icono}"><b>¡Púchica!</b><p>Cuatro juegos chapines, un solo teléfono</p>`);
await g.evaluate(() => document.fonts.ready); await g.waitForTimeout(200);
await sharp(await g.screenshot()).removeAlpha().png().toFile('store/play/grafico-1024x500.png');
await nav.close(); srv.cerrar();
