// La mano de las personas de prueba. El reloj del juego se detiene entre órdenes: quien mira cuadros no pierde por lento.
//   node pruebas/mano.cjs URL PUERTO CARPETA 384x760 [idioma]
//   curl -s localhost:PUERTO -d '[{"a":"juega","izq":0.8,"s":0.5},{"a":"juega","izq":0.8,"salto":1,"s":0.12},{"a":"wait","ms":600}]'
// juega: izq = pulgar izquierdo corrido (-1 a 1), salto = pulgar derecho apoyado, s = segundos. abre: va directo a un árbol (solo para quien inspecciona).
const { chromium } = require('playwright'), http = require('http'), path = require('path'), fs = require('fs');
const [, , URL_, PORT, DIR, MOV, IDIOMA] = process.argv; fs.mkdirSync(DIR, { recursive: true });
(async () => {
  let [W, H] = (MOV || '384x760').split('x').map(Number), n = 0; const av = [], dedos = new Map();
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const c = await b.newContext({ viewport: { width: W, height: H }, locale: IDIOMA || 'es-GT', timezoneId: 'America/Guatemala', hasTouch: true });
  // ESTADO: archivo con una partida guardada, para quien empieza más adelante.
  if (process.env.ESTADO) await c.addInitScript((d) => { if (!sessionStorage.puesta) { sessionStorage.puesta = 1; localStorage.fruta1 = d; } }, fs.readFileSync(process.env.ESTADO, 'utf8'));
  const p = await c.newPage(), junta = await c.newPage(), cdp = await c.newCDPSession(p); await p.bringToFront();
  p.on('pageerror', (e) => av.push('error: ' + String(e).slice(0, 200))); p.on('dialog', async (d) => { av.push('dialog: ' + d.message()); await d.accept(); });
  const listo = async () => { await p.waitForSelector('body[data-listo]', { timeout: 60000 }); await p.evaluate(() => { app.ticker.stop(); window.reloj = performance.now(); }); await avanza(0.6); };
  // Borrar todo recarga la página sola: hay que volver a parar el reloj.
  const avanza = async (s) => { if (await p.evaluate(() => typeof reloj === 'undefined').catch(() => true)) { await p.waitForSelector('body[data-listo]', { timeout: 60000 }); await p.evaluate(() => { app.ticker.stop(); window.reloj = performance.now(); }); } return corre(s); };
  const corre = (s) => p.evaluate(async (s) => { const n = Math.max(1, Math.round(s * 60)); for (let i = 0; i < n; i++) { reloj += 1000 / 60; if (i < n - 1) app.renderer.render = () => {}; else delete app.renderer.render; app.ticker.update(reloj); if (i % 6 === 5) await new Promise((r) => setTimeout(r, 0)); } }, s);
  const toca = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...dedos].map(([id, q]) => ({ id, x: q[0], y: q[1] })) });
  const pon = async (id, q) => { const habia = dedos.has(id); if (!q) { if (habia) { const d = dedos.get(id); dedos.delete(id); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: dedos.size ? [{ id, x: d[0], y: d[1] }] : [] }); } return; } /* touchEnd lleva el dedo que se levanta, no los que quedan */ dedos.set(id, q); await toca(habia ? 'touchMove' : 'touchStart'); };
  const abrir = async (h) => { await p.goto(URL_ + '#prueba'); if (h) await p.reload(); await listo(); };
  await abrir();
  const haz = async (o, tira) => {
    switch (o.a) {
      case 'juega': {
        const cx = W * 0.24, y = H * 0.82; if (o.izq) { if (!dedos.has(0)) await pon(0, [cx, y]); await pon(0, [cx + o.izq * 42, y]); } else await pon(0, null);
        if (!o.salto) await pon(1, null); else { await pon(1, null); await pon(1, [W * 0.78, y]); }
        for (let k = Math.min(o.s || 0.3, 8); k > 0.001; k -= 0.3) { await avanza(Math.min(k, 0.3)); tira.push((await p.screenshot({ type: 'jpeg', quality: 78 })).toString('base64')); } break; }
      case 'click': await p.touchscreen.tap(o.x, o.y); await p.waitForTimeout(1200); await avanza(0.5); break;
      case 'dbl': await p.touchscreen.tap(o.x, o.y); await avanza(0.2); await p.touchscreen.tap(o.x, o.y); await p.waitForTimeout(1200); await avanza(0.5); break;
      case 'drag': await pon(5, [o.x, o.y]); for (let i = 1; i <= 10; i++) { await pon(5, [o.x + (o.x2 - o.x) * i / 10, o.y + (o.y2 - o.y) * i / 10]); await avanza(0.03); } await pon(5, null); break;
      case 'key': await p.keyboard.press(o.k); await avanza(0.2); break;
      case 'type': await p.keyboard.type(o.t); break;
      case 'scroll': await p.mouse.move(W / 2, H / 2); await p.mouse.wheel(0, o.dy || 400); break;
      case 'wait': { const s = Math.min(o.ms || 1000, 6000) / 1000; await p.waitForTimeout(Math.min(s, 1.5) * 1000); await avanza(s); break; }
      case 'back': await p.keyboard.press('Escape'); await avanza(0.3); break;
      case 'reload': case 'home': await abrir(1); break;
      case 'size': W = o.w; H = o.h; await p.setViewportSize({ width: W, height: H }); await avanza(0.2); break;
      case 'abre': await p.evaluate(async (id) => { G.animal ||= 'coati'; for (let z = 1; z <= +id[1]; z++) for (const k of ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8', ...(z < +id[1] ? ['c', 'v'] : [])]) G.niveles[`r${z}${k}`] ||= { hecho: true, mejores: [], hojas: [true, false, false] }; ui.limpiar(); juego.pila = []; await juego.abrir(id); }, o.id); await avanza(0.4); break;
      case 'shot': break; default: throw 'unknown action ' + o.a;
    }
  };
  http.createServer((q, s) => { let d = ''; q.on('data', (x) => (d += x)); q.on('end', async () => {
    let r = {}; const tira = [];
    try {
      const l = JSON.parse(d || '{"a":"shot"}'); for (const o of Array.isArray(l) ? l : [l]) await haz(o, tira);
      for (const id of [...dedos.keys()]) await pon(id, null);
      await p.waitForTimeout(300); const f = path.join(DIR, String(++n).padStart(3, '0')); await p.screenshot({ path: f + '.png' }); r = { shot: f + '.png' };
      if (tira.length > 1) { const F = tira.slice(-12), col = Math.min(6, F.length), w = 210, h = Math.round(w * H / W); await junta.setViewportSize({ width: col * (w + 4), height: Math.ceil(F.length / col) * (h + 4) }); await junta.setContent(`<body style="margin:0;background:#222;display:flex;flex-wrap:wrap;gap:4px">${F.map((x) => `<img width=${w} height=${h} src="data:image/jpeg;base64,${x}">`).join('')}`); await junta.screenshot({ path: f + '-tira.jpg', type: 'jpeg', quality: 80 }); r.tira = f + '-tira.jpg'; }
      r.notes = av.splice(0);
    } catch (e) { r = { err: String(e).slice(0, 300), notes: av.splice(0) }; }
    s.end(JSON.stringify(r) + '\n'); }); }).listen(+PORT, '127.0.0.1', () => console.log('listo ' + PORT));
})();
