// Juega en un navegador viejo de verdad (Chrome 83, el WebView de fábrica de Android 11) y falla si la pantalla no cambia.
// Uso: CHROME=/ruta/chrome node tests/viejo.mjs [carpeta de fotos]
import { spawn } from 'node:child_process'; import { createServer } from 'node:http'; import { readFile, writeFile, mkdir } from 'node:fs/promises'; import assert from 'node:assert';
const TIPO = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2', webp: 'image/webp', mp3: 'audio/mpeg' }, raiz = new URL('../www/', import.meta.url), fotos = process.argv[2] || '/tmp/viejo-fotos';
const srv = createServer(async (q, r) => { try { const f = q.url.split('?')[0].slice(1) || 'index.html', b = await readFile(new URL(f, raiz)); r.writeHead(200, { 'content-type': TIPO[f.split('.').pop()] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise((s) => srv.listen(0, s)); await mkdir(fotos, { recursive: true });
const nav = spawn(process.env.CHROME, ['--headless', '--no-sandbox', '--disable-gpu', '--remote-debugging-port=9383', '--window-size=390,780', `--user-data-dir=/tmp/viejo-${process.pid}`, 'about:blank'], { stdio: 'ignore' });
const duerme = (ms) => new Promise((s) => setTimeout(s, ms)); let pag; for (let k = 0; k < 40 && !pag; k++) { await duerme(250); pag = await fetch('http://127.0.0.1:9383/json').then((r) => r.json()).then((l) => l.find((p) => p.type === 'page')).catch(() => null); }
const ws = new WebSocket(pag.webSocketDebuggerUrl); await new Promise((s) => { ws.onopen = s; }); let id = 0; const esp = new Map(), errores = [];
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.method === 'Runtime.exceptionThrown') errores.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); esp.get(d.id)?.(d.result); };
const pide = (method, params = {}) => new Promise((s) => { const i = ++id; esp.set(i, s); ws.send(JSON.stringify({ id: i, method, params })); });
const js = async (e) => { const r = await pide('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails)); return r.result.value; };
const foto = async (n) => { const b = Buffer.from((await pide('Page.captureScreenshot')).data, 'base64'); await writeFile(`${fotos}/${n}.png`, b); return b.toString('base64'); };
const toca = async (x, y) => { for (const type of ['mousePressed', 'mouseReleased']) await pide('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); };
let mal = null; try {
  await pide('Runtime.enable'); await pide('Page.enable'); await pide('Emulation.setDeviceMetricsOverride', { width: 390, height: 780, deviceScaleFactor: 1, mobile: true });
  await pide('Page.navigate', { url: `http://localhost:${srv.address().port}/` }); await duerme(4000); const ini = await foto('inicio'); assert.ok(await js('!!(window.hebra && hebra.lista)'), 'no arrancó: ' + errores[0]);
  await toca(195, 430); await duerme(9000); await js(`hebra.escena === 'inicio' && document.getElementById('ti').click()`); await duerme(4000); const juego = await foto('juego'); assert.equal(await js('hebra.escena'), 'juego'); assert.notEqual(ini, juego, 'PANTALLA QUIETA');
  // Todas las reglas y hojas: globo, carrete, lazo, arcoíris; un jalón malo; ganar; mapa, ropa y ajustes.
  await js(`import('./js/nucleo.js').then((N) => { window.N = N; })`);
  for (const L of [1, 21, 36, 51, 66, 90]) {
    await js(`hebra.ir(${L - 1})`); await duerme(1600); const a = await foto(`n${L}-a`);
    await js(`(() => { const J = hebra.J, m = J.n.hilos.find((h) => N.puedeJalar(J.n, J.jal, h.id) && !(J.vale[h.id] >= J.meta) && !N.camino(J.n, J.est, [h.id], J.meta)); if (m) hebra.jalar(m.id); })()`); await duerme(2200); await foto(`n${L}-mal`);
    for (let k = 0; k < 30 && !await js('!!hebra.J.fin'); k++) { await js(`(() => { const J = hebra.J, c = J.hecho ? null : N.camino(J.n, J.est, J.jal, J.meta); if (c) hebra.jalar(c[0]); })()`); await duerme(k ? 900 : 1200); if (k === 1) assert.notEqual(a, await foto(`n${L}-b`), 'PANTALLA QUIETA'); }
    assert.ok(await js('!!hebra.J.fin'), 'no terminó el nivel ' + L); await duerme(3500); await foto(`n${L}-gana`);
  }
  for (const [n, e] of [['ajustes', `document.getElementById('aj').click()`], ['mapa', 'hebra.mapa()'], ['ropa', 'hebra.vestir()']]) { await pide('Page.reload'); await duerme(4000); await js(e + ';0'); await duerme(1200); await foto(n); }
} catch (e) { mal = e; } finally { nav.kill(); srv.close(); }
if (mal || errores.length) { console.error(mal?.message, errores.slice(0, 5)); process.exit(1); } console.log('TODO BIEN en el navegador viejo'); process.exit(0);
