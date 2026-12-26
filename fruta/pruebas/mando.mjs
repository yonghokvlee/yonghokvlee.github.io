// Mando a distancia: el juego queda en pausa entre órdenes, así alguien puede jugarlo mirando cuadros.
//   node pruebas/mando.mjs servir [puerto] [ancho] [alto] [idioma]     (deja abierto; antes: npx vite preview --port 4173)
//   node pruebas/mando.mjs <puerto> "izq 0.4; salto; espera 1; der+salto 0.3; toca 180 520; ir r3a2; foto"
//   "sube 7 5 8": lo mismo en el piso 7 del árbol sin fin
//   "favores": abre la puerta del árbol sin fin con los encargos de las ocho verduras
//   "mira r3a2 10 6": un jugador automático juega ese árbol; se ven 12 cuadros de los 6 segundos que siguen al segundo 10
// Cada orden avanza el tiempo del juego; al final se guarda una tira de cuadros en /tmp/mando-<puerto>.png
import http from 'node:http'; import fs from 'node:fs';
import { createRequire } from 'node:module';
const [, , a, b, c, d, e] = process.argv;
if (a !== 'servir') {
  const r = await fetch(`http://localhost:${a}/`, { method: 'POST', body: b || 'foto' }); console.log(await r.text());
} else {
  const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
  const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const W = +(c || 360), H = +(d || 640), pg = await nav.newPage({ viewport: { width: W, height: H }, hasTouch: true, locale: e || 'es-GT' });
  const errores = []; pg.on('pageerror', (x) => errores.push(String(x)));
  await pg.goto(`${process.env.BASE || 'http://localhost:4173'}/#prueba`); await pg.waitForSelector('body[data-listo]', { timeout: 60000 });
  await pg.evaluate(() => { app.ticker.stop(); window.reloj = performance.now(); });
  // Avanza el juego a 60 cuadros por segundo sin depender de la velocidad de esta máquina
  const avanza = (s) => pg.evaluate(async (s) => { const n = Math.round(s * 60); for (let i = 0; i < n; i++) { reloj += 1000 / 60; const pinta = i === n - 1; if (!pinta) app.renderer.render = () => {}; else delete app.renderer.render; app.ticker.update(reloj); if (i % 6 === 5) await new Promise((r) => setTimeout(r, 0)); } }, s);
  const { nivelDe, ponerBosque } = await import('../src/niveles/indice.js'), { jugar, alcance } = await import('../src/motor/robot.js'), { azar } = await import('../src/niveles/salas.js'), { nueva, preparar, comer, mundoDe } = await import('../src/sinfin.js');
  const dir = new URL('../src/niveles/bosque/', import.meta.url), bosque = {}, cintas = {}; for (const f of fs.readdirSync(dir)) Object.assign(bosque, JSON.parse(fs.readFileSync(new URL(f, dir)))); ponerBosque(bosque);
  const cinta = async (id) => cintas[id] ||= (() => { const n = nivelDe(id); if (n.tipo === 'viaje') return Array.from({ length: 7200 }, (_, i) => [0, i % 75 < 14 ? 1 : 0]); return jugar(n, { azar: azar(26), tope: 200, atasco: 60, grafos: [alcance(n), alcance(n, 'coati', true)] }).cinta.map((e) => [e.x, e.salto ? 1 : 0, e.rescate]); })();
  const junta = await nav.newPage();
  http.createServer(async (q, r) => {
    let t = ''; for await (const x of q) t += x; const fotos = []; const foto = async () => fotos.push((await pg.screenshot({ type: 'jpeg', quality: 80 })).toString('base64'));
    try {
      for (const o of t.split(';').map((x) => x.trim()).filter(Boolean)) {
        const [que, x, y] = o.split(/\s+/);
        if (que === 'toca') { await pg.touchscreen.tap(+x, +y); await pg.waitForTimeout(900); await avanza(0.3); await foto(); continue; }
        if (que === 'ir') { await pg.evaluate(async (id) => { G.animal ||= 'coati'; for (let z = 1; z <= +id[1]; z++) for (const k of ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8', ...(z < +id[1] ? ['c', 'v'] : [])]) G.niveles[`r${z}${k}`] ||= { hecho: true, mejores: [], hojas: [true, false, false] }; ui.limpiar(); juego.pila = []; await juego.abrir(id); }, x); await avanza(0.3); await foto(); continue; }
        if (que === 'favores') { // la puerta del árbol sin fin, con las verduras ya conocidas
          await pg.evaluate(async () => { G.animal ||= 'coati'; for (let z = 1; z <= 8; z++) for (const k of ['a1', 'a2', 'a3', 'a4', 'c', 'v']) G.niveles[`r${z}${k}`] ||= { hecho: true, mejores: [], hojas: [true, false, false] }; ui.limpiar(); juego.pila = []; await juego.abrir('r1m'); juego.m.j.x = 130; });
          await avanza(1.5); await pg.evaluate(() => document.querySelector('.globo')?.click()); await pg.waitForTimeout(900); await avanza(0.5); await foto(); continue;
        }
        if (que === 'sube') { // un robot juega ese piso con tres platos al azar
          const c = nueva([1, 2, 3, 4, 5, 6, 7, 8], +x * 77); for (let k = 1; k < +x; k++) { preparar(c); c.piso++; } for (const k of ['brinco', 'iman', 'doble'].slice(0, +x)) comer(c, k); preparar(c); const m = mundoDe(c, 'coati'), g = [alcance(m.nivel), alcance(m.nivel, 'coati', true)], q = jugar(m.nivel, { azar: azar(26), tope: 120, atasco: 60, grafos: g, mundo: m }).cinta.map((e) => [e.x, e.salto ? 1 : 0, e.rescate]), z = +o.split(/\s+/)[3] || 6;
          await pg.evaluate(async ([c, q]) => { G.animal ||= 'coati'; ui.hablo = false; ui.limpiar(); juego.pila = []; await juego.abrir(c.id, { corrida: c }); juego.cinta = q.map(([x, s, r]) => ({ x, salto: !!s, rescate: r })); }, [c, q]);
          fotos.length = 0; await avanza(+y || 0.1); for (let k = 0; k < 12; k++) { await foto(); await avanza(z / 12); } await pg.evaluate(() => { juego.cinta = null; }); continue;
        }
        if (que === 'mira') {
          const c = await cinta(x), z = +o.split(/\s+/)[3] || 6; await pg.evaluate(async ([id, c]) => { G.animal ||= 'coati'; ui.hablo = false; ui.limpiar(); juego.pila = []; await juego.abrir(id); juego.cinta = c.map(([x, s, q]) => ({ x, salto: !!s, rescate: q })); }, [x, c]);
          fotos.length = 0; await avanza(+y || 0.1); for (let k = 0; k < 12; k++) { await foto(); await avanza(z / 12); } await pg.evaluate(() => { juego.cinta = null; }); continue;
        }
        if (que === 'foto') { await foto(); continue; }
        const ks = que.split('+'), T = +(x || (que === 'salto' ? 0.15 : 0.5));
        await pg.evaluate((ks) => { control.teclas.clear(); if (ks.includes('izq')) control.teclas.add('ArrowLeft'); if (ks.includes('der')) control.teclas.add('ArrowRight'); if (ks.includes('salto')) control.teclas.add(' '); }, ks);
        for (let k = T; k > 0.001; k -= 0.35) { await avanza(Math.min(k, 0.35)); await foto(); }
        await pg.evaluate(() => control.teclas.clear());
      }
      if (!fotos.length) await foto();
      const F = fotos.slice(-12), col = Math.min(6, F.length);
      await junta.setContent(`<body style="margin:0;background:#222;width:${col * (W * 0.62 + 6)}px;display:flex;flex-wrap:wrap;gap:6px">${F.map((f) => `<img width="${W * 0.62}" src="data:image/jpeg;base64,${f}">`).join('')}`);
      await junta.setViewportSize({ width: Math.ceil(col * (W * 0.62 + 6)), height: Math.ceil(Math.ceil(F.length / col) * (H * 0.62 + 6)) });
      await junta.screenshot({ path: `/tmp/mando-${b || 4200}.png` });
      const est = await pg.evaluate(() => juego.m && juego.escena ? { arbol: juego.m.nivel.id, segundos: +juego.m.t.toFixed(1), frutas: `${juego.m.frutas}/${juego.m.total}`, estado: juego.m.j.estado, puntos: juego.m.puntos } : { menu: true });
      r.end(JSON.stringify({ ...est, cuadros: F.length, imagen: `/tmp/mando-${b || 4200}.png`, errores: errores.splice(0) }));
    } catch (x) { r.end('ERROR ' + x.stack); }
  }).listen(+(b || 4200), () => console.log('listo'));
}
