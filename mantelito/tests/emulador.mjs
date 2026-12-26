// Habla con el WebView por el puerto de depuración.
import assert from 'node:assert/strict'; import { sirven, pareja } from '../www/js/juegos.js'; const paso = process.argv[2];
const t = (await (await fetch('http://127.0.0.1:9333/json')).json()).find(x => x.type === 'page'), w = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => w.onopen = r); let n = 0;
const js = e => new Promise((ok, no) => { const id = ++n, f = m => { const d = JSON.parse(m.data); if (d.id !== id) return; w.removeEventListener('message', f); d.result.exceptionDetails ? no(new Error(JSON.stringify(d.result.exceptionDetails).slice(0, 500))) : ok(d.result.result.value); }; w.addEventListener('message', f); w.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: e, awaitPromise: true, returnByValue: true } })); });
// Un emulador lento tarda en pintar: se espera hasta 20 s a que aparezca el botón.
const zz = ms => new Promise(r => setTimeout(r, ms)), toca = async s => { let hay; for (let k = 0; k < 40 && !(hay = await js(`(()=>{const x=document.querySelector(${JSON.stringify(s)});x?.click();return !!x})()`)); k++) await zz(500); assert.ok(hay, 'no está ' + s); await zz(400); };
const S = async () => JSON.parse(await js('localStorage.mantelito'));
async function juego(rondas = 99) {
  for (let t = 0; t < 400; t++) {
    const s = await S(), e = s.sesion.juego; if (s.sesion.fase !== 'juego' || e.i >= rondas) return; const q = e.rondas[e.i]; if (!s.vistos[e.j]) { await toca('[data-a=entendido]'); continue; }
    if (q.hecho) await toca('[data-a=ronda]'); else if (q.fase === 'mira') await toca('[data-a=fase]');
    else if (e.j === 'vuelto') { const f = q.total - q.puso.reduce((a, b) => a + b, 0), m = await js("[...document.querySelectorAll('.pieza')].map(x=>+x.dataset.v)"); await toca(`.pieza[data-v="${m.filter(x => x <= f).at(-1)}"]`); }
    else if (e.j === 'cartas') { await toca(`.mesaCartas [data-v="${q.toma != null ? pareja(q, q.toma) : sirven(q)[0]}"]`); }
    else await toca(`main [data-v="${{ refran: q.i, pasos: q.orden?.[q.van], mandado: q.lista?.find(k => !q.tiene.includes(k)), alacena: q.puertas?.indexOf(q.pide?.[q.van]), cambio: q.nuevo }[e.j]}"]`);
  }
}
if (paso === 'mitad') {
  assert.equal(await js('Capacitor.isNativePlatform()'), true); console.log('voz', await js('!!Capacitor.Plugins.TextToSpeech'), 'alto', await js('innerHeight'), 'zona', await js("getComputedStyle(document.querySelector('.pano')).paddingTop"));
  await toca('[data-a=hoja]'); await toca('[data-a=hoja]'); await toca('[data-a=probar]'); await toca('[data-a=entendido]'); await toca('[data-a=oir]'); await juego(2); assert.equal((await S()).sesion.juego.i, 2);
} else {
  assert.equal((await S()).sesion.juego.i, 2, 'se perdió la partida'); await toca('[data-a=seguir]'); await juego(); await toca('[data-a=proximo]'); await juego(); await toca('[data-a=proximo]'); await juego();
  await toca('[data-a=borda]'); await zz(3200); await toca('[data-a=novela]'); await toca('[data-a=corazonada]'); await toca('[data-a=avisoSi]'); await zz(1500);
  assert.equal(await js('document.visibilityState'), 'visible', 'el aviso sacó a la persona de la app'); const n = await js('Capacitor.Plugins.LocalNotifications.getPending().then(r=>r.notifications.length)'); assert.ok(n >= 6, 'avisos ' + n); const s = await S(); assert.equal(s.dias, 1); assert.ok(s.aviso);
}
console.log(paso, 'TODO BIEN'); process.exit(0);
