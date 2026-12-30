// Una postal de cada región para la pantalla de viajar, tomada del propio mapa. Con `vite preview` en 4173: node herramientas/postales.mjs
import { createRequire } from 'node:module'; import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright'), D = new URL('../arte/postales/', import.meta.url).pathname; fs.mkdirSync(D, { recursive: true });
const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), pg = await nav.newPage({ viewport: { width: 700, height: 560 } });
await pg.goto('http://localhost:4173/#prueba'); await pg.waitForSelector('body[data-listo]', { timeout: 60000 }); await pg.addStyleTag({ content: '#hud, #capa, #av { display: none !important }' });
await pg.evaluate(() => { app.ticker.stop(); window.reloj = performance.now(); G.animal = 'coati'; });
for (let z = 1; z < 9; z++) {
  await pg.evaluate(async (z) => { ui.limpiar(); await juego.abrir(`r${z}m`); ui.hudEl.style.display = 'none'; const j = juego.m.j, q = juego.m.nivel.gente[1]; j.x = q.x - 10; j.y = q.y - 5; juego.escena.cJug.children.at(-1).renderable = false; juego.escena.jug.raiz.renderable = false; for (let i = 0; i < 80; i++) { reloj += 1000 / 60; app.ticker.update(reloj); } }, z);
  await pg.screenshot({ path: `/tmp/postal${z}.png`, clip: { x: 130, y: 190, width: 460, height: 250 } }); execFileSync('python3', ['-c', `from PIL import Image; Image.open('/tmp/postal${z}.png').convert('RGB').resize((368,200),Image.LANCZOS).save('${D}r${z}.webp',quality=80)`]);
}
await nav.close();
