// Hoja de vistas: node pruebas/mirar.mjs "r2c@300,300 r4a1 r2m@900,0:es" [ancho alto] [salida]  → una foto de cada nivel, en la posición x,altura
import { createRequire } from 'node:module';
const [, , lista, w = 360, h = 640, sal = '/tmp/mirar.png'] = process.argv; const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), pg = await nav.newPage({ viewport: { width: +w, height: +h }, hasTouch: true });
const err = []; pg.on('pageerror', (x) => err.push(String(x.stack || x).slice(0, 400))); pg.on('console', (m) => m.type() === 'error' && err.push(m.text().slice(0, 200)));
await pg.goto('http://localhost:4173/#prueba'); await pg.waitForSelector('body[data-listo]', { timeout: 60000 });
await pg.evaluate(() => { app.ticker.stop(); window.reloj = performance.now(); G.animal = 'coati'; for (let z = 1; z < 9; z++) { for (let i = 1; i < 15; i++) if (i < 12 || z < 7) G.niveles[`r${z}a${i}`] = { hecho: true, mejores: [], hojas: [true, i % 2 === 0, false] }; G.niveles[`r${z}c`] = { hecho: true, mejores: [], hojas: [true, true, false] }; if (z < 8) G.niveles[`r${z}v`] = { hecho: true, mejores: [], hojas: [true, true, true] }; } });
const fotos = [];
for (const q of lista.split(/\s+/)) {
  const [id, r = ''] = q.split('@'), [pos, extra] = r.split(':'), [x, y] = pos ? pos.split(',').map(Number) : [];
  try {
    await pg.evaluate(async ([id, x, y, extra]) => {
      ui.limpiar(); await juego.abrir(id); const j = juego.m.j; if (x !== undefined && !Number.isNaN(x)) { j.x = x; j.y = -(y || 0) - 5; j.vy = 0; if (juego.m.marea) juego.m.marea.y = j.y + 330; }
      const n = extra?.startsWith('t') ? +extra.slice(1) * 60 : 70; for (let i = 0; i < n; i++) { reloj += 1000 / 60; app.renderer.render = () => {}; if (i === n - 1) delete app.renderer.render; app.ticker.update(reloj); } if (extra === 'pausa') ui.pausa(); if (extra?.startsWith('f:')) 0;
    }, [id, x, y, extra]);
    await pg.waitForTimeout(150); fotos.push([q, (await pg.screenshot({ type: 'jpeg', quality: 85 })).toString('base64')]);
  } catch (e) { err.push(id + ' ' + String(e).slice(0, 300)); }
}
await nav.close(); if (!fotos.length) { console.log(err); process.exit(1); } const nav2 = await chromium.launch(); const col = Math.min(6, fotos.length), W = Math.min(+w, 330), s = await nav2.newPage({ viewport: { width: col * (W + 6), height: Math.ceil(fotos.length / col) * ((W * h) / w + 24) | 0 } });
await s.setContent(`<body style="margin:0;background:#222;color:#fff;font:14px sans-serif;display:flex;flex-wrap:wrap;gap:4px 6px">${fotos.map(([q, f]) => `<div>${q}<br><img width="${W}" src="data:image/jpeg;base64,${f}"></div>`).join('')}`); await s.screenshot({ path: sal }); console.log(sal, err.length ? err.slice(0, 6) : 'sin errores'); await nav2.close();
