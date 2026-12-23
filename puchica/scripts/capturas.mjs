// Capturas para el App Store: 1320 x 2868 (iPhone de 6.9"). Usa la app real, sin retoques.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import sharp from 'sharp';
import { servir } from './servidor.mjs';
import { PREGUNTAS } from '../src/data/trivia.ts';
const { chromium } = createRequire(import.meta.url)('playwright');
mkdirSync('store/capturas', { recursive: true });
const srv = await servir('dist'), nav = await chromium.launch();
const nombres = ['Abuelita', 'Tío Beto', 'Lupita', 'Diego', 'Mamá'];
const base = { jugadores: nombres, puntos: [6, 2, 4, 3, 1], catsImpostor: ['navidad'], catsFrente: ['mimica'] };
const abrir = async () => {
  const c = await nav.newContext({ viewport: { width: 380, height: 700 }, deviceScaleFactor: 3 });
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
  ['¿Quién está mintiendo?', '#C8201A', async (p) => { await t(p, 'ruta-impostor'); await t(p, 'arrancar'); return ver(p, true); }],
  ['Tres juegos, un solo teléfono', '#005A3F', (p) => p.screenshot()],
  ['Palabras de aquí', '#17479E', async (p) => { await t(p, 'ruta-impostor'); await t(p, 'arrancar'); return ver(p, false); }],
  ['A la frente, y que actúen', '#C8201A', async (p) => { await t(p, 'ruta-frente'); await t(p, 'arrancar'); for (let i = 0; i < 3; i++) await p.clock.runFor(1050); await p.getByTestId('cabal').waitFor(); return p.screenshot(); }],
  ['¿Qué tan chapín sos?', '#005A3F', async (p) => {
    await t(p, 'ruta-trivia'); await t(p, 'arrancar');
    for (let i = 0; i < 10; i++) {
      const q = await p.getByTestId('pregunta').innerText(), ok = PREGUNTAS.find((x) => x.q === q).ok;
      const o = await p.locator('[data-testid^=op-]').evaluateAll((x) => x.map((y) => y.getAttribute('aria-label')));
      await t(p, `op-${o.findIndex((x) => (i !== 4) === (x === ok))}`); await t(p, 'siguiente');
    }
    await p.getByTestId('total').waitFor(); return p.screenshot();
  }],
  ['Todo sin internet', '#17479E', async (p) => { await t(p, 'ruta-trivia'); await t(p, 'arrancar'); const q = await p.getByTestId('pregunta').innerText(); const ok = PREGUNTAS.find((x) => x.q === q).ok; await p.getByRole('button', { name: ok, exact: true }).click(); return p.screenshot(); }],
];
const fuente = readFileSync('node_modules/@expo-google-fonts/bowlby-one/400Regular/BowlbyOne_400Regular.ttf').toString('base64');
await Promise.all(escenas.map(async ([frase, color, f], i) => {
  const p = await abrir(), img = (await f(p)).toString('base64');
  const m = await nav.newPage({ viewport: { width: 440, height: 956 }, deviceScaleFactor: 3 });
  const fondo = i === 1 ? '#C8201A' : '#FFC61A', tinta = i === 1 ? '#FFC61A' : color;
  await m.setContent(`<style>@font-face{font-family:B;src:url(data:font/ttf;base64,${fuente})}*{box-sizing:border-box}body{margin:0;height:956px;background:${fondo};display:flex;flex-direction:column;align-items:center;overflow:hidden}
    h1{font:400 38px/1.25 B;color:${tinta};text-align:center;margin:0;padding:0 22px;height:188px;display:flex;align-items:center;text-wrap:balance}
    .t{border:10px solid #17120F;border-radius:52px;overflow:hidden;width:400px;height:730px;padding-top:10px;background:#17120F}img{display:block;width:380px;border-radius:40px}</style><h1>${frase}</h1><div class=t><img src="data:image/png;base64,${img}"></div>`);
  await m.evaluate(() => document.fonts.ready); await m.waitForTimeout(200);
  await sharp(await m.screenshot()).removeAlpha().png({ compressionLevel: 9, palette: true, colours: 128 }).toFile(`store/capturas/${i + 1}.png`);
}));
await nav.close(); srv.cerrar();
