// Hace los gráficos de Play con el juego de verdad: ícono 512, gráfico de 1024 x 500 y seis pantallas de 1080 x 1920 por idioma.
// Uso (con dist/ servido en una dirección): node herramientas/tienda.mjs http://127.0.0.1:4310/ carpeta [es,en,ko]
import { mkdirSync, readFileSync, copyFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import sharp from 'sharp';
const { chromium } = createRequire(import.meta.url)('playwright'); const [, , BASE, SAL, LEN = 'es,en,ko'] = process.argv; mkdirSync(SAL, { recursive: true });
const FRASES = {
  es: ['Colgate, soltate\ny ¡pluc!', 'Ojo: ese coco\nusa peluca', 'Exprimí el jugo\ny salí volando', 'Ocho regiones\npara caminar', 'Jefes de muy\nmal humor', 'Elegí a\ntu animal'],
  en: ['Hang on, let go,\nand pluck!', 'Careful: that coconut\nis wearing a wig', 'Squeeze the juice\nand take off', 'Eight regions\nto wander', 'Bosses in a\nterrible mood', 'Pick your\nanimal'],
  ko: ['매달렸다가 놓으면\n뽁!', '조심해요, 저 코코넛은\n가발을 썼어요', '주스를 짜서\n날아올라요', '걸어서 다니는\n여덟 구역', '심술 난\n채소 대장들', '마음에 드는\n동물을 골라요'],
};
const LOC = { es: 'es-GT', en: 'en-US', ko: 'ko-KR' }, FONDO = ['#1f8f8c', '#d8622b', '#7a3f8f', '#2f7a46', '#9c2f3a', '#c98a12'];
const letra = (l) => readFileSync(new URL(l === 'ko' ? '../fuentes/DongleBold.ttf' : '../fuentes/TitanOne.ttf', import.meta.url)).toString('base64');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
async function pantallas(l) {
  const c = await b.newContext({ viewport: { width: 360, height: 520 }, deviceScaleFactor: 3, hasTouch: true, locale: LOC[l] }), p = await c.newPage(), fotos = []; p.on('pageerror', (e) => console.log(l, e.message));
  const E = (f, a) => p.evaluate(f, a), av = (s, x) => E(async ([s, x]) => { for (let i = 0; i < s * 60; i++) { window.reloj += 1000 / 60; if (i < s * 60 - 1) app.renderer.render = () => {}; else delete app.renderer.render; app.ticker.update(window.reloj); if (i % 12 === 11) await new Promise((r) => setTimeout(r, 0)); } }, [s, x]);
  const listo = async () => { await p.waitForSelector('body[data-listo]', { timeout: 60000 }); await E(() => { app.ticker.stop(); window.reloj = performance.now(); }); await av(1); };
  const foto = async () => { await E(() => document.querySelectorAll('.cartel,.nota,.mano,.av').forEach((e) => { e.style.visibility = 'hidden'; })); fotos.push((await p.screenshot()).toString('base64')); };
  await p.goto(`${BASE}#prueba`); await listo();
  const entrar = async (id, s = 3) => { await E((id) => juego.abrir(id, { nuevo: true }), id); await av(s); };
  const cuelga = (n, d = 60) => E(([n, d]) => { const m = juego.m, j = m.j, f = m.colg.filter((c) => c.clase === 'fruta' && !c.dorada && !c.tomado)[n]; j.x = f.x + d; j.y = f.y + 100; j.vx = -d * 3; j.vy = -60; j.estado = 'aire'; j.sup = null; m.combo = 7; }, [n, d]);
  await entrar('r1a5'); await cuelga(5); await av(0.7); await foto();
  await entrar('r1a4'); await E(() => { const m = juego.m, j = m.j, v = m.colg.filter((c) => c.clase === 'verdura' && c.verdura === 'pepino').pop() || m.colg.find((c) => c.clase === 'verdura'), s = m.colg.filter((c) => c.clase === 'fruta').sort((a, b) => Math.hypot(a.x - v.x, a.y - v.y) - Math.hypot(b.x - v.x, b.y - v.y))[0]; j.x = s.x; j.y = s.y + 100; j.vy = -40; j.estado = 'aire'; j.sup = null; juego.escena.cam.tz = 1.35; }); await av(0.7); await E(() => { juego.escena.cam.tz = 1.35; }); await av(0.5); await foto();
  await entrar('r3a6'); await cuelga(8); await av(0.8); await E(() => { juego.m.jugo = 1; juego.pideJugo = 1; }); await av(0.9); await foto();
  await entrar('r3m'); await E(() => { const j = juego.m.j; j.x += 420; }); await av(1.5); await foto();
  await entrar('r3c', 4); await E(() => { const m = juego.m, q = m.jefe; m.j.x = q.x - 210; m.j.y = Math.min(m.j.y, q.y); m.j.invul = 0; juego.escena.cam.x = q.x - 100; juego.escena.cam.tz = 1.2; }); await av(0.35); await foto();
  await p.goto(`${BASE}?v=2#prueba`); await listo();
  for (let i = 0; i < 8 && !(await p.$('.elige')); i++) { await E(() => { const q = [...document.querySelectorAll('button')].filter((x) => x.offsetWidth && !/ico|idio/.test(x.className) && !/Español|English|한국어/.test(x.textContent)); (q.find((x) => /Saltar|Skip|건너/.test(x.textContent)) || q[0])?.click(); }); await p.waitForTimeout(700); await av(1.5); await p.waitForTimeout(700); }
  await E(() => document.querySelectorAll('.elige button')[1]?.click()); await p.waitForTimeout(1200); await av(1.5); await foto();
  const o = await (await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3 })).newPage(), F = letra(l); mkdirSync(`${SAL}/${l}`, { recursive: true });
  for (let i = 0; i < fotos.length; i++) {
    await o.setContent(`<style>@font-face{font-family:T;src:url(data:font/ttf;base64,${F})}*{margin:0}body{width:360px;height:640px;overflow:hidden;background:${FONDO[i]}}h1{font:400 ${l === 'ko' ? '46px/40px' : '29px/33px'} T;color:#fff4dc;text-align:center;height:120px;display:grid;place-content:center;white-space:pre-line}img{display:block;width:360px;height:520px}</style><h1>${FRASES[l][i]}</h1><img src="data:image/png;base64,${fotos[i]}">`);
    await o.evaluate(() => document.fonts.ready); await o.waitForTimeout(150); await o.screenshot({ path: `${SAL}/${l}/${i + 1}.png` });
  }
  await c.close();
}
await sharp(new URL('../android-extra/icono.png', import.meta.url).pathname).resize(512, 512).flatten({ background: '#35c0bd' }).png().toFile(`${SAL}/icono-512.png`); copyFileSync(new URL('../store/grafico.png', import.meta.url), `${SAL}/grafico-1024x500.png`);
for (const l of LEN.split(',')) await pantallas(l); await b.close();
