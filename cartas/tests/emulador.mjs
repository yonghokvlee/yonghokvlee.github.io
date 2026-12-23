// Habla con el WebView por el puerto de depuración.
import assert from 'node:assert/strict'; const paso = process.argv[2];
const t = (await (await fetch('http://127.0.0.1:9333/json')).json()).find(x => x.type === 'page'), w = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => w.onopen = r); let n = 0;
const js = e => new Promise((ok, no) => { const id = ++n, f = m => { const d = JSON.parse(m.data); if (d.id !== id) return; w.removeEventListener('message', f); d.result.exceptionDetails ? no(new Error(JSON.stringify(d.result.exceptionDetails).slice(0, 500))) : ok(d.result.result.value); }; w.addEventListener('message', f); w.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: e, awaitPromise: true, returnByValue: true } })); });
const zz = ms => new Promise(r => setTimeout(r, ms)), toca = async s => { assert.ok(await js(`(()=>{const x=document.querySelector(${JSON.stringify(s)});x?.click();return !!x})()`), 'no está ' + s); await zz(400); };
const S = async () => JSON.parse(await js('localStorage.cartas'));
if (paso === 'usar') {
  assert.equal(await js('Capacitor.isNativePlatform()'), true); console.log('zona segura arriba', await js("getComputedStyle(document.querySelector('.barra')).paddingTop"), 'ancho', await js('innerWidth'));
  await toca('[data-a=dia]'); await toca('[data-a=hacer]'); for (let i = 0; i < 7; i++) await toca('.ops .op'); assert.ok(await js("!!document.querySelector('.res .carta')")); assert.equal(Object.keys((await S()).tests).length, 1);
  await toca('[data-a=atras]'); await toca('[data-a=ajustes]'); await js("(()=>{const x=document.querySelector('#av');x.value='19';x.dispatchEvent(new Event('change',{bubbles:true}))})()"); await zz(1500); assert.equal((await S()).aviso, '19'); const p = await js("Capacitor.Plugins.LocalNotifications.getPending().then(r=>r.notifications.length)"); assert.equal(p, 7); await toca('[data-a=cerrar]'); await toca('[data-a=abrirRes]');
} else if (paso === 'volver') { const s = await S(); assert.equal(Object.keys(s.tests).length, 1); assert.equal(Object.keys(s.dias).length, 1); assert.ok(await js("!!document.querySelector('.dia .carta')")); }
else await toca('[data-a=wdia]');
console.log(paso, 'TODO BIEN'); process.exit(0);
