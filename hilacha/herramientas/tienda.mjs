// Hace los gráficos de Play con la app de verdad: ícono 512, gráfico de 1024 x 500 y seis pantallas de 1080 x 1920 por idioma.
// Uso: node herramientas/tienda.mjs carpeta-de-salida
import { mkdirSync, readFileSync } from 'node:fs'; import { abrir } from '../tests/util.mjs';
const sal = process.argv[2]; mkdirSync(sal, { recursive: true });
const VISTOS = Object.fromEntries('cuento agu sinNum pinza rGlobo rCarrete rLazo rArco rTijera rOvillo gata alf alf0 oculto mas'.split(' ').map((k) => [k, 1]));
const datos = (niv, mas = {}) => ({ niv, vistos: { ...VISTOS, oro: 9 }, musica: false, sonido: false, ...mas });
const FRASES = {
  es: ['Jalá un hilo y mirá\ncómo se enrolla', 'Buscá el hilo que\nsuelta a todos', 'Terminá la ropa\ny estrenala', 'Devolvele el color\nal pueblo', 'Tijeras y globos\ncambian el plan', 'Todos los días\nllega un vecino'],
  en: ['Pull a thread and\nwatch it unwind', 'Find the one that\nfrees them all', 'Finish the outfit,\nthen try it on', 'Bring color back\nto the village', 'Scissors and balloons\nshake things up', 'A neighbor stops by\nevery day'],
  ko: ['실을 누르면\n실감개에 감겨요', '모두 풀어 줄\n실 하나를 찾아요', '완성한 옷은\n고양이가 입어요', '하얀 마을에\n색을 되찾아 주세요', '가위와 풍선으로\n더 재미있는 판', '매일 새 손님이\n찾아와요'],
};
const FONDOS = ['#A9DDF8', '#FFC9A6', '#C7E9B8', '#FFE1A0', '#D9C8FA', '#FFC4DB'], LOC = { es: 'es-GT', en: 'en-US', ko: 'ko-KR' };

async function pantallas(l) {
  const { p, errores, cerrar } = await abrir({ w: 390, h: 700, dpr: 3, lang: LOC[l], datos: datos(23) }), fotos = [];
  const foto = async () => fotos.push((await p.screenshot({ type: 'png' })).toString('base64')), espera = (ms) => p.waitForTimeout(ms);
  const poner = async (d) => { await p.evaluate((x) => localStorage.setItem('hebra1', JSON.stringify(x)), d); await p.reload(); await p.waitForFunction(() => window.hebra?.lista); await espera(900); await p.evaluate(async () => { window.N = await import('./js/nucleo.js'); }); };
  const camino = () => p.evaluate(() => { const J = hebra.J; return N.camino(J.n, J.est, J.jal, J.meta); });
  await poner(datos(11)); await p.evaluate(() => hebra.ir(11)); await espera(1800); let v = await camino(); await p.evaluate((i) => hebra.jalar(i), v[0]); await espera(700); v = await camino(); if (v?.length > 1) await p.evaluate((i) => hebra.jalar(i), v[0]); await espera(420); await foto();
  await poner(datos(43)); await p.evaluate(() => hebra.ir(43)); await espera(1800); for (v = await camino(); v?.length > 1; v = await camino()) { await p.evaluate((i) => hebra.jalar(i), v[0]); await espera(900); } await p.evaluate((i) => hebra.jalar(i), v[0]); await espera(950); await foto();
  await poner(datos(57)); await p.evaluate(() => hebra.ir(57)); await espera(1500); for (v = await camino(); v?.length; v = await camino()) { const u = v.length === 1; await p.evaluate((i) => hebra.jalar(i), v[0]); await espera(800); if (u) break; } await p.waitForFunction(() => document.querySelector('#sig'), null, { timeout: 20000 }); await espera(2600); await foto();
  await poner(datos(46)); await p.evaluate(() => hebra.mapa()); await espera(1500); await foto();
  await poner(datos(118)); await p.evaluate(() => hebra.ir(118)); await espera(1800); await foto();
  await poner(datos(30)); await p.evaluate(() => hebra.dia()); await espera(1900); await foto();
  if (errores.length) console.log(l, errores);
  const o = await p.context().newPage(); await o.setViewportSize({ width: 360, height: 640 }); // con densidad 3: 1080 x 1920
  const F = Object.fromEntries(['bagel', 'nunito'].map((f) => [f, readFileSync(new URL(`../www/fonts/${f}.woff2`, import.meta.url)).toString('base64')]));
  for (let i = 0; i < 6; i++) {
    await o.setContent(`<meta name="viewport" content="width=device-width,initial-scale=1"><style>@font-face{font-family:B;src:url(data:font/woff2;base64,${F.bagel})}*{margin:0}body{width:360px;height:640px;overflow:hidden;background:${FONDOS[i]}}h1{font:400 28px/1.14 B,"Black Han Sans",sans-serif;color:#4b2f5c;text-align:center;white-space:pre-line;height:112px;display:flex;align-items:center;justify-content:center}img{display:block;width:282px;margin:0 auto;border-radius:20px;border:4px solid #fff;box-shadow:0 5px 0 rgba(75,47,92,.18)}</style><h1><span>${FRASES[l][i]}</span></h1><img src="data:image/png;base64,${fotos[i]}">`);
    await o.evaluate(() => document.fonts.ready); await o.waitForTimeout(150); mkdirSync(`${sal}/${l}`, { recursive: true }); await o.screenshot({ path: `${sal}/${l}/${i + 1}.png` });
  }
  await cerrar();
}
async function ancho() { // el cielo y el pasto de la portada, sin las cosas con cara: que se vean los hilos
  const { p, ctx, cerrar } = await abrir({ w: 1024, h: 712, dpr: 1, lang: 'es-GT', datos: { niv: 0, vistos: {} } }), mundo = readFileSync(new URL('../www/js/mundo.js', import.meta.url), 'utf8').replace(/const ALDEA = \[.*\];/, 'const ALDEA = [];');
  await ctx.route('**/mundo.js', (r) => r.fulfill({ contentType: 'text/javascript', body: mundo })); await p.reload(); await p.waitForFunction(() => window.hebra?.lista);
  await p.addStyleTag({ content: 'body *:not(canvas){visibility:hidden!important}canvas{visibility:visible}' }); await p.waitForTimeout(500);
  await p.evaluate(async () => {
    const { hebra, boton, tono } = await import('./js/pintura.js'), { curva } = await import('./js/nucleo.js'), c = document.createElement('canvas'); c.width = innerWidth; c.height = innerHeight; c.style.cssText = 'position:fixed;left:0;top:0;z-index:99'; document.body.append(c); const g = c.getContext('2d');
    for (const [k, ...q] of [[4, 60, 250, 130, 320, 110, 410, 170, 500], [2, 40, 350, 150, 330, 270, 372, 400, 345], [0, 210, 240, 236, 330, 206, 420, 246, 505], [1, 52, 450, 160, 462, 290, 420, 414, 455], [5, 316, 270, 330, 360, 300, 440, 340, 505],
      [3, 700, 268, 716, 360, 690, 440, 722, 506], [1, 626, 350, 740, 372, 860, 330, 982, 356], [5, 826, 240, 800, 330, 842, 420, 812, 505], [2, 618, 452, 730, 425, 860, 470, 976, 440], [0, 940, 262, 900, 350, 930, 430, 896, 502]]) { const v = curva(q); hebra(g, v, 0, v.length - 1, tono(k), 25); boton(g, ...v.at(-1), 14, k); }
  }); await p.screenshot({ path: `${sal}/grafico-1024x500.png`, clip: { x: 0, y: 44, width: 1024, height: 500 } });
  const o = await p.context().newPage(); await o.setViewportSize({ width: 512, height: 512 }); const svg = readFileSync(new URL('../www/icono.svg', import.meta.url), 'utf8').replace(/ rx="\d+"/, ''); // Play redondea las esquinas
  await o.setContent(`<meta name="viewport" content="width=device-width,initial-scale=1"><style>*{margin:0}svg{display:block;width:512px;height:512px}</style>${svg}`); await o.waitForTimeout(300); await o.screenshot({ path: `${sal}/icono-512.png` }); await cerrar();
}
await ancho(); if (process.argv[3] !== "-") for (const l of process.argv[3]?.split(',') || ['es', 'en', 'ko']) await pantallas(l);
