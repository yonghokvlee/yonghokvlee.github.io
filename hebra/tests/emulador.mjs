// Habla con el WebView por el puerto de depuración. Uso: node tests/emulador.mjs juega|sigue|inicio
import { execFileSync } from 'node:child_process'; import assert from 'node:assert';
const pag = (await (await fetch('http://localhost:9333/json')).json()).find((p) => p.type === 'page'), ws = new WebSocket(pag.webSocketDebuggerUrl);
await new Promise((s) => { ws.onopen = s; }); let id = 0; const esp = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); esp.get(d.id)?.(d.result); };
const js = async (e) => { const i = ++id; ws.send(JSON.stringify({ id: i, method: 'Runtime.evaluate', params: { expression: e, awaitPromise: true, returnByValue: true } })); const r = await new Promise((s) => esp.set(i, s)); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails)); return r.result.value; };
const duerme = (s) => new Promise((r) => setTimeout(r, s * 1000)), tap = (x, y) => execFileSync('adb', ['shell', 'input', 'tap', String(Math.round(x)), String(Math.round(y))]);
const dpr = await js('devicePixelRatio');
const arriba = await js('Math.max(0, screen.height - innerHeight)') * 0; // la app ocupa toda la pantalla
async function nudo() { for (let k = 0; k < 40; k++) { if (await js('!!hebra.J?.fin')) return; const q = await js(`(async()=>{const N=await import('./js/nucleo.js'),J=hebra.J;if(!J||J.entrada!==null)return null;const i=N.pista(J.n,J.est,J.jal);if(i===null)return null;return hebra.aPantalla(i,J.vis[i]+20)})()`); if (q) tap(q[0] * dpr, q[1] * dpr + arriba); await duerme(1.6); } throw new Error('no terminó el nudo'); }
if (process.argv[2] === 'juega') {
  assert.equal(await js('hebra.escena'), 'inicio'); const [w, h] = await js('[innerWidth, innerHeight]'); tap(w * 0.5 * dpr, h * 0.55 * dpr);
  const p = await js('hebra.punta()'); tap(p[0] * dpr, p[1] * dpr); await duerme(9); assert.equal(await js('hebra.escena'), 'juego');
  for (let i = 0; i < 3; i++) { await nudo(); await duerme(2.5); assert.equal(await js('hebra.D.niv'), i + 1); await js(`document.getElementById('sig').click()`); await duerme(2.5); }
  const f = await js(`(async()=>{const N=await import('./js/nucleo.js'),J=hebra.J;hebra.jalar(N.pista(J.n,J.est,J.jal));const v=[];let a=performance.now();for(let i=0;i<40;i++){await new Promise(requestAnimationFrame);const b=performance.now();v.push(b-a);a=b}v.sort((a,b)=>a-b);return {medio:v[20],peor:v[39]}})()`); console.log('ms por cuadro al jalar', JSON.stringify(f));
} else if (process.argv[2] === 'sigue') {
  assert.equal(await js('hebra.D.niv'), 3); await js(`document.getElementById('ti').click()`); await duerme(9); assert.equal(await js('hebra.J.idx'), 3);
} else assert.equal(await js('hebra.escena'), 'inicio');
console.log('TODO BIEN'); process.exit(0);
