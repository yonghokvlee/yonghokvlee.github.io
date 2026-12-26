// Capturas para Google Play (1080 x 1920) y gráfico de 1024 x 500. Usa la app real, sin retoques. Necesita dist/.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import sharp from 'sharp';
import { FIJAS, ITEMS } from '../src/data/banco.ts';
import { numDia } from '../src/logic/dias.ts';
import { servir } from './servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
mkdirSync('store/play', { recursive: true });
const srv = await servir('dist'), nav = await chromium.launch(), AHORA = new Date('2027-02-10T18:00:00-06:00'), dia = numDia(new Date(2027, 1, 10));
const mats = ['len', 'mat', 'bio'], mem = Object.fromEntries(ITEMS.filter((i, k) => mats.includes(i.m) && k % 5 < 2).map((i, k) => [i.id, { c: 2 + (k % 3), v: dia + 1 + (k % 9), n: 3 }]));
const datos = { mats, carrera: '', mem, racha: { racha: 12, mejor: 12, ultimo: dia - 1, carpas: 2, hechos: 14 }, notas: [{ m: 'len', n: 65, dia: dia - 2 }], idioma: 'es', preguntoAvisos: true, sonido: false };
const abrir = async (d) => { const c = await nav.newContext({ viewport: { width: 380, height: 700 }, deviceScaleFactor: 3, locale: 'es-GT', timezoneId: 'America/Guatemala' }); if (d) await c.addInitScript((x) => localStorage.setItem('satis:v1', JSON.stringify(x)), d); const p = await c.newPage(); await p.clock.install({ time: AHORA }); await p.goto(srv.url); await p.waitForTimeout(500); return p; };
const t = (p, x) => p.getByTestId(x).click(), buena = new Map(FIJAS.map((x) => [`${x.q}|${x.ok}`, 1]));
const contestar = async (p, bien = true) => { const q = await p.getByTestId('pregunta').innerText(), o = (await p.locator('[data-testid^=op-]').evaluateAll((x) => x.map((y) => y.getAttribute('aria-label')))).map((s) => s.slice(3)); const k = Math.max(0, o.findIndex((x) => buena.has(`${q}|${x}`))); await t(p, `op-${bien ? k : (k + 1) % 4}`); await p.waitForTimeout(80); };
const seguir = async (p) => { while (await p.getByTestId('pregunta').count()) { await contestar(p, Math.random() < 0.7); await t(p, 'seguir'); await p.waitForTimeout(40); } };
const escenas = [
  ['Contestá y mirá por dónde empezar', async () => { const p = await abrir(null); await t(p, 'ver-como'); await t(p, 'saltar'); await t(p, 'carrera-Medicina'); await t(p, 'empezar'); await t(p, 'dificil-len'); await seguir(p); await p.getByTestId('primer-tema').waitFor(); await p.waitForTimeout(500); return p.screenshot(); }],
  ['Un tema a la vez, explicado', async () => { const p = await abrir(datos); await t(p, 'materia-bio'); await t(p, 'sub-bio-2-7'); await p.getByTestId('idea').waitFor(); await p.waitForTimeout(400); return p.screenshot(); }],
  ['Fallar también enseña', async () => { const p = await abrir(datos); await t(p, 'materia-bio'); await t(p, 'sub-bio-2-7'); await t(p, 'practicar'); await contestar(p, false); await p.waitForTimeout(400); return p.screenshot(); }],
  ['Siempre sabés qué sigue', async () => { const p = await abrir(datos); return p.screenshot(); }],
  ['Probate con un simulacro', async () => { const p = await abrir(datos); await t(p, 'nota-len'); await t(p, 'empezar-sim'); for (let i = 0; i < 20; i++) { await contestar(p, i % 5 > 0); await t(p, 'seguir'); } await p.getByTestId('nota').waitFor(); await p.waitForTimeout(400); return p.screenshot(); }],
];
const letra = readFileSync('node_modules/@expo-google-fonts/barlow-condensed/700Bold/BarlowCondensed_700Bold.ttf').toString('base64');
await Promise.all(escenas.map(async ([frase, f], i) => {
  const img = (await f()).toString('base64'), m = await nav.newPage({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3 });
  await m.setContent(`<style>@font-face{font-family:B;src:url(data:font/ttf;base64,${letra})}*{box-sizing:border-box}body{margin:0;height:640px;background:#0D3B45;display:flex;flex-direction:column;align-items:center;overflow:hidden}h1{font:400 42px/1.05 B;color:#fff;text-align:center;margin:0;padding:0 24px;height:112px;flex:none;display:flex;align-items:center;text-wrap:balance}.t{zoom:.7;flex:none;border:10px solid #06222A;border-radius:52px;overflow:hidden;width:400px;height:730px;padding-top:10px;background:#06222A}img{display:block;width:380px;border-radius:40px}</style><h1>${frase}</h1><div class=t><img src="data:image/png;base64,${img}"></div>`);
  await m.evaluate(() => document.fonts.ready); await m.waitForTimeout(200);
  await sharp(await m.screenshot()).removeAlpha().png({ compressionLevel: 9, palette: true, colours: 128 }).toFile(`store/play/captura-${i + 1}.png`);
}));
const g = await nav.newPage({ viewport: { width: 1024, height: 500 } }), dib = readFileSync('assets/splash.png').toString('base64');
await g.setContent(`<style>@font-face{font-family:B;src:url(data:font/ttf;base64,${letra})}body{margin:0;width:1024px;height:500px;background:linear-gradient(#0D3B45 10%,#5E9492 62%,#F5C795);position:relative;overflow:hidden;font-family:B;color:#fff}i{position:absolute;left:0;right:0;bottom:0;height:74px;background:#0B2E2B}img{position:absolute;right:0;bottom:-42px;width:560px}b{position:absolute;left:56px;top:110px;font:400 128px/1 B}p{position:absolute;left:60px;top:232px;margin:0;font:400 40px/1.15 B;width:420px}</style><i></i><img src="data:image/png;base64,${dib}"><b>Satis</b><p>Las básicas de la U, cinco minutos al día</p>`);
await g.evaluate(() => document.fonts.ready); await g.waitForTimeout(200); await sharp(await g.screenshot()).removeAlpha().png().toFile('store/play/grafico-1024x500.png');
await nav.close(); srv.cerrar();
